// ═══════════════════════════════════════════════════════════════
// sel_tool_voicedetective.js — Voice Detective Plugin (v1.0)
// Vocal prosody emotion recognition training — hear voices
// expressing different emotions and identify what they feel.
// Evidence-based intervention for ASD social communication.
// Uses Gemini TTS for dynamic emotional voice generation.
// Registered tool ID: "voicedetective"
// Category: social-awareness
// Grade-adaptive: uses ctx.gradeBand for vocabulary & complexity
// ═══════════════════════════════════════════════════════════════

window.SelHub = window.SelHub || {
  _registry: {}, _order: [],
  registerTool: function(id, config) { config.id = id; config.ready = config.ready !== false; this._registry[id] = config; if (this._order.indexOf(id) === -1) this._order.push(id); },
  isRegistered: function(id) { return !!this._registry[id]; },
  renderTool: function(id, ctx) { var tool = this._registry[id]; if (!tool || !tool.render) return null; return tool.render(ctx); }
};

(function() {
  'use strict';

  // ── WCAG: Live region for screen reader announcements ──
  (function() {
    if (typeof document === 'undefined' || !document.body) return;
    if (document.getElementById('allo-live-voicedet')) return;
    var liveRegion = document.createElement('div');
    liveRegion.id = 'allo-live-voicedet';
    liveRegion.setAttribute('aria-live', 'assertive');
    liveRegion.setAttribute('aria-atomic', 'true');
    liveRegion.setAttribute('role', 'status');
    liveRegion.style.cssText = 'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);border:0';
    document.body.appendChild(liveRegion);
  })();

  // ── WCAG 2.3.3: Reduced-motion guard ──
  (function() {
    if (typeof document === 'undefined' || !document.head) return;
    if (document.getElementById('allo-voicedet-rm-css')) return;
    var st = document.createElement('style');
    st.id = 'allo-voicedet-rm-css';
    st.textContent = '@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; } }';
    document.head.appendChild(st);
  })();

  // ── WCAG 2.4.7 focus ring, touch targets, forced-colors (scoped to the tool root) ──
  (function() {
    if (typeof document === 'undefined' || !document.head) return;
    if (document.getElementById('allo-voicedet-a11y-css')) return;
    var st = document.createElement('style');
    st.id = 'allo-voicedet-a11y-css';
    st.textContent =
      '.selh-voicedet button:focus-visible, .selh-voicedet select:focus-visible, .selh-voicedet [tabindex]:focus-visible { outline: 3px solid #a855f7; outline-offset: 2px; }' +
      '.selh-voicedet button, .selh-voicedet select { touch-action: manipulation; }' +
      '@media (forced-colors: active) { .selh-voicedet button { border: 1px solid ButtonText !important; } .selh-voicedet [aria-checked="true"] { border: 3px solid Highlight !important; } .selh-voicedet :focus-visible { outline: 3px solid Highlight !important; } }';
    document.head.appendChild(st);
  })();

  // The hub is an aria-modal dialog and this tool's own live region sits outside
  // it, so prefer the host announcer (set from ctx on each render) when present.
  var _vdHostAnnounce = null;
  function announceToSR(msg) {
    if (!msg) return;
    if (typeof _vdHostAnnounce === 'function') { try { _vdHostAnnounce(msg); return; } catch (_) {} }
    if (typeof document === 'undefined') return;
    var el = document.getElementById('allo-live-voicedet');
    if (el) { el.textContent = ''; setTimeout(function() { el.textContent = msg; }, 50); }
  }

  // ── Sound Effects ──
  var _audioCtx = null;
  function getAudioCtx() { if (!_audioCtx) { try { _audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch(e) {} } return _audioCtx; }
  function playTone(freq, dur, type, vol) { var ac = getAudioCtx(); if (!ac) return; try { var osc = ac.createOscillator(); var gain = ac.createGain(); osc.type = type || 'sine'; osc.frequency.value = freq; gain.gain.setValueAtTime(vol || 0.1, ac.currentTime); gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + (dur || 0.15)); osc.connect(gain); gain.connect(ac.destination); osc.start(); osc.stop(ac.currentTime + (dur || 0.15)); } catch(e) {} }
  function sfxCorrect() { playTone(523, 0.1, 'sine', 0.08); setTimeout(function() { playTone(659, 0.1, 'sine', 0.08); }, 80); setTimeout(function() { playTone(784, 0.15, 'sine', 0.1); }, 160); }
  function sfxWrong() { playTone(330, 0.15, 'sawtooth', 0.06); setTimeout(function() { playTone(262, 0.2, 'sawtooth', 0.05); }, 100); }

  // ── Emotion Definitions ──
  var EMOTIONS_BASIC = [
    { id: 'happy', label: 'Happy', emoji: '😊', color: '#22c55e', voice: 'Kore', desc: 'Bright, upbeat, energetic' },
    { id: 'sad', label: 'Sad', emoji: '😢', color: '#3b82f6', voice: 'Charon', desc: 'Slow, quiet, low energy' },
    { id: 'angry', label: 'Angry', emoji: '😠', color: '#ef4444', voice: 'Fenrir', desc: 'Loud, sharp, forceful' },
    { id: 'scared', label: 'Scared', emoji: '😨', color: '#a855f7', voice: 'Puck', desc: 'Shaky, fast, high pitch' },
  ];
  var EMOTIONS_INTERMEDIATE = EMOTIONS_BASIC.concat([
    { id: 'surprised', label: 'Surprised', emoji: '😮', color: '#f59e0b', voice: 'Aoede', desc: 'Sudden, high, exclamatory' },
    { id: 'disgusted', label: 'Disgusted', emoji: '🤢', color: '#84cc16', voice: 'Orus', desc: 'Slow, low, pulling away' },
  ]);
  var EMOTIONS_ADVANCED = EMOTIONS_INTERMEDIATE.concat([
    { id: 'sarcastic', label: 'Sarcastic', emoji: '😏', color: '#ec4899', voice: 'Zephyr', desc: 'Flat, exaggerated, opposite meaning' },
    { id: 'nervous', label: 'Nervous', emoji: '😰', color: '#06b6d4', voice: 'Leda', desc: 'Hesitant, fast, unsteady' },
    { id: 'excited', label: 'Excited', emoji: '🤩', color: '#f97316', voice: 'Kore', desc: 'Fast, high, lots of energy' },
    { id: 'bored', label: 'Bored', emoji: '😑', color: '#94a3b8', voice: 'Charon', desc: 'Flat, slow, monotone' },
  ]);

  // Sentences that work well for emotion discrimination
  // The SAME sentence spoken in different tones sounds distinctly different
  var SENTENCES = {
    elementary: [
      "Oh, that's really nice.",
      "I can't believe it.",
      "Look at what happened.",
      "Are you coming with us?",
      "I don't want to go.",
      "That was my favorite one.",
      "Did you really do that?",
      "I have something to tell you.",
      "We're going to be late.",
      "It's finally here.",
    ],
    middle: [
      "Sure, that sounds like a great idea.",
      "I just found out the news.",
      "We need to talk about what happened.",
      "Everybody already knows about it.",
      "I wasn't expecting to see you here.",
      "So that's what they decided to do.",
      "I'm not sure that's going to work.",
      "You should have told me sooner.",
      "This changes everything, doesn't it?",
      "I've been thinking about it all day.",
    ],
    high: [
      "Well, that certainly turned out differently than I expected.",
      "I appreciate your concern, really.",
      "Apparently, nobody thought to mention it.",
      "I suppose we'll just have to figure it out ourselves.",
      "That's an interesting perspective you have there.",
      "I've heard that story before, actually.",
      "Of course, that makes perfect sense now.",
      "I'm beginning to understand the situation.",
    ],
  };

  // Emotional text modifiers — these alter the TTS prosody
  function emotionalizeText(sentence, emotionId) {
    switch (emotionId) {
      case 'happy': return sentence.replace(/\.$/, '!') + ' ';
      case 'sad': return sentence.replace(/!$/, '.').replace(/\?$/, '.') + '.. ';
      case 'angry': return sentence.toUpperCase().replace(/\.$/, '!') + ' ';
      case 'scared': return 'Oh no... ' + sentence.replace(/\.$/, '...') + ' ';
      case 'surprised': return 'Wait — ' + sentence.replace(/\.$/, '!') + ' Oh! ';
      case 'disgusted': return 'Ugh. ' + sentence + ' ';
      case 'sarcastic': return 'Oh, ' + sentence.charAt(0).toLowerCase() + sentence.slice(1).replace(/\.$/, '. Suuure.') + ' ';
      case 'nervous': return 'Um, well, ' + sentence.replace(/\.$/, '... I think.') + ' ';
      case 'excited': return 'Oh my gosh! ' + sentence.replace(/\.$/, '!!') + ' Yes! ';
      case 'bored': return sentence.replace(/!$/, '.') + '... whatever. ';
      default: return sentence;
    }
  }

  // ── Storage ──
  // STORAGE_KEY is the legacy localStorage slot. Canvas wipes localStorage
  // between sessions, so we ALSO mirror this state into the hub's
  // window.__alloflowSelToolData slot (via SelToolDataManager) which DOES
  // ride the project save JSON. On shared devices, unauthenticated Student Mode
  // defaults to ephemeral sessionStorage and purges any leftover global
  // localStorage key; signed-in students isolate state under ::learnerKey.
  var STORAGE_KEY = 'alloSelVoiceDetective';
  function _vdActiveScope() {
    try {
      if (typeof window !== 'undefined' && typeof window.__alloActiveLearnerKey === 'string') {
        return window.__alloActiveLearnerKey.trim();
      }
    } catch (e) {}
    return '';
  }
  function _vdResolveStore() {
    var scope = _vdActiveScope();
    var scopedKey = scope ? (STORAGE_KEY + '::' + scope) : STORAGE_KEY;
    var ephemeralStudent = false;
    try {
      var _vdQm = typeof window !== 'undefined' ? window.__alloQrStudentMode : null;
      var _vdQrActive = _vdQm === true || (_vdQm && typeof _vdQm === 'object' && _vdQm.active === true);
      ephemeralStudent = (typeof window !== 'undefined' && (window.__alloStudentView === true || window.__alloLearnerRoleActive === true || _vdQrActive || window.__alloIndependentMode === true));
    } catch (e) {}
    var store = null;
    if (ephemeralStudent) {
      try { if (typeof sessionStorage !== 'undefined' && sessionStorage) store = sessionStorage; } catch (e) { store = null; }
    } else {
      try { if (typeof localStorage !== 'undefined' && localStorage) store = localStorage; } catch (e) { store = null; }
    }
    try {
      if (typeof localStorage !== 'undefined' && localStorage) {
        var legacyRaw = localStorage.getItem(STORAGE_KEY);
        if (legacyRaw != null) {
          if (store && (scopedKey !== STORAGE_KEY || ephemeralStudent) && store.getItem(scopedKey) == null) {
            try { store.setItem(scopedKey, legacyRaw); } catch (e2) {}
          }
          if (scope || ephemeralStudent) {
            try { localStorage.removeItem(STORAGE_KEY); } catch (e3) {}
          }
        }
      }
    } catch (e) {}
    return { store: store, key: scopedKey, ephemeral: ephemeralStudent };
  }
  function loadData() {
    // Prefer the restored window slot (a project was just loaded) over
    // localStorage when both exist.
    try {
      if (window.SelToolDataManager) {
        var slot = window.SelToolDataManager.get('voicedetective');
        if (slot && slot._lsValue && typeof slot._lsValue === 'object') return slot._lsValue;
      }
    } catch (e) {}
    try {
      var resolved = _vdResolveStore();
      var raw = resolved.store ? resolved.store.getItem(resolved.key) : null;
      return JSON.parse(raw, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }) || {};
    } catch(e) { return {}; }
  }
  function saveData(data) {
    try {
      var resolved = _vdResolveStore();
      if (resolved.store) resolved.store.setItem(resolved.key, JSON.stringify(data));
      // Mirror into the per-tool window slot so executeSaveFile picks it up.
      if (window.SelToolDataManager) {
        window.SelToolDataManager.merge('voicedetective', { _lsKey: resolved.key, _lsValue: data });
      }
    } catch(e) {}
  }
  // Bind the legacy storage key on load so handleLoadProject can mirror
  // a restored slot back to storage (for legacy code paths that read storage
  // directly on mount).
  try {
    if (window.SelToolDataManager) {
      var _vdInit = _vdResolveStore();
      window.SelToolDataManager.bindLegacyKey('voicedetective', _vdInit.key);
    }
  } catch (e) {}

  // Listen for a project-load restore: pull the restored value back to the
  // active storage target so the next loadData() call sees fresh content.
  try {
    window.addEventListener('alloflow-sel-tooldata-restored', function () {
      try {
        if (!window.SelToolDataManager) return;
        var slot = window.SelToolDataManager.get('voicedetective');
        if (slot && slot._lsValue && typeof slot._lsValue === 'object') {
          var resolved = _vdResolveStore();
          if (resolved.store) {
            try { resolved.store.setItem(resolved.key, JSON.stringify(slot._lsValue)); } catch (e) {}
          }
        }
      } catch (e) {}
    });
  } catch (e) {}

  // ═══════════════════════════════════════════════════════════════
  // REGISTRATION
  // ═══════════════════════════════════════════════════════════════

  window.SelHub.registerTool('voicedetective', { color: 'teal',
    // Named for the Station Builder picker, which reads name || label || id
    // and was falling through to the raw id. Matches the hub card exactly.
    label: 'Voice Detective',
    title: 'Voice Detective',
    icon: '🔊',
    category: 'social-awareness',
    description: 'Listen to voices and identify emotions from tone — train your social listening skills',
    gradient: 'linear-gradient(135deg, #7c3aed, #a855f7)',
    standards: ['CASEL: Social Awareness', 'CCSS SL.1: Participate in conversations'],
    ready: true,

    render: function(ctx) {
      var __alloT = function (key, fb) { var v = null; try { v = typeof ctx.t === 'function' ? ctx.t(key) : null; } catch (e) { v = null; } return (typeof v === 'string' && v && v !== key) ? v : fb; };
      var h = ctx.React.createElement;
      var useState = ctx.React.useState;
      var useCallback = ctx.React.useCallback;
      var useRef = ctx.React.useRef;
      var useEffect = ctx.React.useEffect;

      // ── Host theme remap (consumes ctx.theme) — same pattern as Growth Mindset ──
      // Voice Detective is light-base: _vdC('#hex') returns the ORIGINAL hex on a light
      // host (light-mode byte-identical), a same-hue DARK value on .theme-dark, WCAG
      // yellow/black on high-contrast. Generic chrome + the amber/purple tinted surfaces
      // (and their text) flip together; the per-EMOTION identity hues (module-level data)
      // and vivid accent fills/gradients stay constant. Only render-body literals wrapped.
      var _vdTheme = (ctx && ctx.theme) || {};
      var _vdHC = !!_vdTheme.isContrast, _vdDark = !_vdHC && !!_vdTheme.isDark;
      var _VD_LIGHT = {
        '#94a3b8':'#475569','#9ca3af':'#4b5563',
        '#16a34a':'#166534','#dc2626':'#b91c1c','#f97316':'#c2410c'
      };
      var _VD_DARK = {
        '#1e293b':'#e2e8f0','#374151':'#cbd5e1','#475569':'#cbd5e1','#9ca3af':'#cbd5e1','#94a3b8':'#cbd5e1',
        '#fff':'#1e293b','#ffffff':'#1e293b','#f8fafc':'#0f172a','#e5e7eb':'#334155','#d1d5db':'#475569',
        '#faf5ff':'#2e1b4d','#f5f3ff':'#2a1a45','#ede9fe':'#2a1a45','#6b21a8':'#d8b4fe',
        '#fef3c7':'#3a2e12','#fef9c3':'#3a3410','#92400e':'#fde68a',
        '#f0fdf4':'#0b2e22','#eff6ff':'#0e1f3a','#1e40af':'#93c5fd','#f1f5f9':'#1e293b','#dcfce7':'#14532d','#fee2e2':'#3a1a1a',
        '#166534':'#86efac','#991b1b':'#fca5a5','#16a34a':'#4ade80','#dc2626':'#fca5a5','#f97316':'#fb923c'
      };
      var _VD_HC = {
        '#1e293b':'#ffff00','#374151':'#ffff00','#475569':'#ffff00','#9ca3af':'#ffff00','#94a3b8':'#ffff00',
        '#fff':'#000000','#ffffff':'#000000','#f8fafc':'#000000','#e5e7eb':'#ffff00','#d1d5db':'#ffff00',
        '#faf5ff':'#000000','#f5f3ff':'#000000','#ede9fe':'#000000','#6b21a8':'#ffff00',
        '#fef3c7':'#000000','#fef9c3':'#000000','#92400e':'#ffff00',
        '#f0fdf4':'#000000','#eff6ff':'#000000','#1e40af':'#ffff00','#f1f5f9':'#000000','#dcfce7':'#000000','#fee2e2':'#000000',
        '#166534':'#ffff00','#991b1b':'#ffff00','#16a34a':'#ffff00','#dc2626':'#ffff00','#f97316':'#ffff00'
      };
      var _vdC = function(hex) { if (!_vdHC && !_vdDark && _VD_LIGHT[hex]) return _VD_LIGHT[hex]; return _vdHC ? (_VD_HC[hex] || hex) : (_vdDark ? (_VD_DARK[hex] || hex) : hex); };

      // ── Ink: the same hue, readable as TEXT on this tool's dark/light/HC surface ──
      var _VD_INK = { '#6b21a8': '#c4b5fd', '#3b82f6': '#60a5fa', '#ef4444': '#f87171', '#a855f7': '#c084fc', '#7c3aed': '#c4b5fd', '#22c55e': '#4ade80', '#f59e0b': '#fbbf24', '#84cc16': '#a3e635', '#ec4899': '#f472b6', '#06b6d4': '#22d3ee', '#f97316': '#fb923c' };
      var _VD_INK_LIGHT = { '#22c55e': '#15803d', '#f59e0b': '#b45309', '#84cc16': '#4d7c0f', '#06b6d4': '#0e7490', '#f97316': '#c2410c', '#ec4899': '#be185d', '#3b82f6': '#1d4ed8', '#ef4444': '#b91c1c', '#a855f7': '#7e22ce' };
      var _vdInk = function(hex) {
        if (_vdHC) return '#ffff00';
        if (_vdDark) return _VD_INK[hex] || _vdC(hex);
        return _VD_INK_LIGHT[hex] || _vdC(hex);
      };

      var gradeBand = ctx.gradeBand || 'elementary';
      var callTTS = ctx.callTTS;
      var addToast = ctx.addToast;
      var awardXP = ctx.awardXP;
      var update = ctx.update;
      var toolData = (ctx.toolData && ctx.toolData.voicedetective) || {};
      _vdHostAnnounce = (ctx && typeof ctx.announceToSR === 'function') ? ctx.announceToSR : null;

      // Get emotion set based on difficulty
      var _difficulty = useState(toolData._difficulty || (gradeBand === 'elementary' ? 'basic' : gradeBand === 'middle' ? 'intermediate' : 'advanced'));
      var difficulty = _difficulty[0]; var setDifficulty = _difficulty[1];

      var emotions = difficulty === 'basic' ? EMOTIONS_BASIC : difficulty === 'intermediate' ? EMOTIONS_INTERMEDIATE : EMOTIONS_ADVANCED;
      var sentences = SENTENCES[gradeBand] || SENTENCES.elementary;

      // Activity state
      var _mode = useState('menu'); var mode = _mode[0]; var setMode = _mode[1];
      var _target = useState(null); var target = _target[0]; var setTarget = _target[1]; // { sentence, emotion, voice }
      var _options = useState([]); var options = _options[0]; var setOptions = _options[1];
      var _feedback = useState(null); var feedback = _feedback[0]; var setFeedback = _feedback[1];
      var _speaking = useState(false); var speaking = _speaking[0]; var setSpeaking = _speaking[1];
      var _score = useState(0); var score = _score[0]; var setScore = _score[1];
      var _total = useState(0); var total = _total[0]; var setTotal = _total[1];
      var _streak = useState(0); var streak = _streak[0]; var setStreak = _streak[1];
      var _round = useState(0); var round = _round[0]; var setRound = _round[1];
      // Mode 2 state (same words different feelings)
      var _variants = useState([]); var variants = _variants[0]; var setVariants = _variants[1];
      var _variantAnswers = useState({}); var variantAnswers = _variantAnswers[0]; var setVariantAnswers = _variantAnswers[1];
      // Mode 3 state (match the scene)
      var _scene = useState(null); var scene = _scene[0]; var setScene = _scene[1];
      var _sceneVoices = useState([]); var sceneVoices = _sceneVoices[0]; var setSceneVoices = _sceneVoices[1];
      // Stats
      var _confusionMatrix = useState(toolData._confusionMatrix || {}); var confusionMatrix = _confusionMatrix[0]; var setConfusionMatrix = _confusionMatrix[1];
      var _sessionHistory = useState([]); var sessionHistory = _sessionHistory[0]; var setSessionHistory = _sessionHistory[1];
      var audioRef = useRef(null);
      var timersRef = useRef([]);
      var aliveRef = useRef(true);
      function clearTimers() {
        while (timersRef.current.length) {
          clearTimeout(timersRef.current.pop());
        }
      }
      function scheduleTimer(fn, ms) {
        var tid = setTimeout(function() {
          timersRef.current = timersRef.current.filter(function(x) { return x !== tid; });
          if (aliveRef.current) fn();
        }, ms);
        timersRef.current.push(tid);
        return tid;
      }
      function stopAudio() {
        clearTimers();
        if (audioRef.current) { try { audioRef.current.pause(); } catch (_) {} audioRef.current = null; }
        if (typeof window !== 'undefined' && window.speechSynthesis) { try { window.speechSynthesis.cancel(); } catch (_) {} }
        if (aliveRef.current) setSpeaking(false);
      }
      useEffect(function() {
        aliveRef.current = true;
        return function() {
          aliveRef.current = false;
          clearTimers();
          if (audioRef.current) { try { audioRef.current.pause(); } catch (_) {} audioRef.current = null; }
          if (typeof window !== 'undefined' && window.speechSynthesis) { try { window.speechSynthesis.cancel(); } catch (_) {} }
        };
      }, []);

      function persistStats(updater) {
        if (typeof ctx.setToolData === 'function') {
          ctx.setToolData(function(prev) {
            var prior = (prev && prev.voicedetective) || {};
            var next = updater(prior);
            return Object.assign({}, prev, { voicedetective: Object.assign({}, prior, next) });
          });
        } else if (typeof update === 'function') {
          var next = updater(toolData || {});
          Object.keys(next).forEach(function(k) { update('voicedetective', k, next[k]); });
        }
      }
      function recordTrial(correct, matrixEntryKey) {
        persistStats(function(prior) {
          var patch = {
            _totalTrials: (prior._totalTrials || 0) + 1,
            _totalCorrect: (prior._totalCorrect || 0) + (correct ? 1 : 0),
            _difficulty: difficulty
          };
          if (matrixEntryKey) {
            var nextCm = Object.assign({}, prior._confusionMatrix || {});
            nextCm[matrixEntryKey] = (nextCm[matrixEntryKey] || 0) + 1;
            patch._confusionMatrix = nextCm;
          }
          return patch;
        });
      }

      // ── Badges ──
      var BADGES = [
        { id: 'first_try', label: 'First Listen', emoji: '🎧', desc: 'Complete your first round', check: function() { return total >= 1; } },
        { id: 'streak_3', label: 'Hot Streak', emoji: '🔥', desc: 'Get 3 correct in a row', check: function() { return streak >= 3; } },
        { id: 'streak_5', label: 'On Fire!', emoji: '💫', desc: 'Get 5 correct in a row', check: function() { return streak >= 5; } },
        { id: 'ten_correct', label: 'Sharp Ears', emoji: '👂', desc: 'Get 10 correct total', check: function() { return score >= 10; } },
        { id: 'all_modes', label: 'Mode Master', emoji: '🏆', desc: 'Try all 3 activity modes', check: function() { return (toolData._triedModes || []).length >= 3; } },
        { id: 'perfect_5', label: 'Perfect Five', emoji: '⭐', desc: 'Get 5 in a row without a mistake', check: function() { return streak >= 5 && total === score; } },
      ];
      var earnedBadges = BADGES.filter(function(b) { return b.check(); });

      // ── TTS with emotion ──
      var speakEmotion = useCallback(function(sentence, emotionId, voiceId) {
        return new Promise(function(resolve) {
          if (!aliveRef.current) { resolve(); return; }
          setSpeaking(true);
          var done = function() { if (aliveRef.current) setSpeaking(false); resolve(); };
          var isGlobalMuted = function() {
            return typeof window !== 'undefined' && (typeof window.__alloIsGlobalMuted === 'function' ? !!window.__alloIsGlobalMuted() : !!(window._alloGlobalMute || window.__alloGlobalMute || window.__alloMuted));
          };
          if (isGlobalMuted()) { done(); return; }
          var emotionalText = emotionalizeText(sentence, emotionId);
          var voice = voiceId || (emotions.find(function(em) { return em.id === emotionId; }) || {}).voice || 'Kore';
          if (callTTS) {
            callTTS(emotionalText, voice, emotionId === 'sad' || emotionId === 'bored' ? 0.85 : emotionId === 'angry' || emotionId === 'excited' ? 1.15 : 1.0)
              .then(function(url) {
                var revokeUrl = function() { try { if (url && /^blob:/i.test(String(url))) URL.revokeObjectURL(url); } catch (_) {} };
                if (!aliveRef.current || isGlobalMuted()) { revokeUrl(); done(); return; }
                if (url) {
                  var a = new Audio(url);
                  audioRef.current = a;
                  var finishAudio = function() { revokeUrl(); done(); };
                  a.onended = finishAudio;
                  a.onerror = finishAudio;
                  a.play().catch(finishAudio);
                } else { done(); }
              }).catch(done);
          } else if (window.speechSynthesis) {
            window.speechSynthesis.cancel();
            var utt = new SpeechSynthesisUtterance(emotionalText);
            utt.rate = emotionId === 'sad' || emotionId === 'bored' ? 0.75 : emotionId === 'angry' || emotionId === 'excited' ? 1.2 : 1.0;
            utt.pitch = emotionId === 'happy' || emotionId === 'excited' || emotionId === 'surprised' ? 1.3 : emotionId === 'sad' ? 0.7 : 1.0;
            if (isGlobalMuted()) { done(); return; }
            utt.onend = done;
            utt.onerror = done;
            (function(_u){try{if(typeof window!=="undefined"){if((typeof window.__alloIsGlobalMuted==="function"&&window.__alloIsGlobalMuted())||window._alloGlobalMute===true||window._alloGlobalMuted===true||window.__alloFlowMuted===true||window.__alloSoundMuted===true||(typeof window.__alloIsTtsOff==="function"&&window.__alloIsTtsOff())||(typeof window.__alloIsTtsDisabled==="function"&&window.__alloIsTtsDisabled())){try{if(_u&&typeof _u.onend==="function")_u.onend();}catch(_){}return;}try{var _rc=window.localStorage&&window.localStorage.getItem("alloflow_ai_config");if(_rc){var _pc=JSON.parse(_rc,function(k,v){return(k==="__proto__"||k==="constructor"||k==="prototype")?undefined:v;});if(_pc&&_pc.ttsProvider==="off"){try{if(_u&&typeof _u.onend==="function")_u.onend();}catch(_){}return;}}}catch(_){}if(_u){if(!_u.lang||!/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(String(_u.lang))){var _dl=(typeof document!=="undefined"&&document.documentElement&&document.documentElement.lang)||"en";_u.lang=/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(_dl)?_dl:"en";}if(typeof window.__alloVoiceVolume==="number"&&isFinite(window.__alloVoiceVolume))_u.volume=Math.max(0,Math.min(1,window.__alloVoiceVolume));if(typeof window.__alloPlaybackRate==="number"&&isFinite(window.__alloPlaybackRate)&&window.__alloPlaybackRate>0)_u.rate=Math.max(0.5,Math.min(2,window.__alloPlaybackRate));}}}catch(_){}window.speechSynthesis.speak(_u);})(utt);
          } else { done(); }
        });
      }, [callTTS, emotions]);

      // ── Pick a round (Mode 1: What Am I Feeling?) ──
      function pickRound() {
        var sentence = sentences[Math.floor(Math.random() * sentences.length)];
        var targetEmotion = emotions[Math.floor(Math.random() * emotions.length)];
        var numOptions = difficulty === 'basic' ? 3 : difficulty === 'intermediate' ? 4 : 5;
        var opts = [targetEmotion];
        while (opts.length < Math.min(numOptions, emotions.length)) {
          var r = emotions[Math.floor(Math.random() * emotions.length)];
          if (!opts.find(function(o) { return o.id === r.id; })) opts.push(r);
        }
        // Shuffle
        for (var i = opts.length - 1; i > 0; i--) {
          var j = Math.floor(Math.random() * (i + 1));
          var tmp = opts[i]; opts[i] = opts[j]; opts[j] = tmp;
        }
        setTarget({ sentence: sentence, emotion: targetEmotion, voice: targetEmotion.voice });
        setOptions(opts);
        setFeedback(null);
        setRound(function(r) { return r + 1; });
        // Auto-play
        scheduleTimer(function() { speakEmotion(sentence, targetEmotion.id, targetEmotion.voice); }, 300);
      }

      // ── Check answer (Mode 1) ──
      function checkAnswer(picked) {
        if (!target || feedback) return;
        var correct = picked.id === target.emotion.id;
        var matrixKey = target.emotion.id + '→' + picked.id;
        setTotal(function(t) { return t + 1; });
        // Update confusion matrix
        setConfusionMatrix(function(prev) {
          var n = Object.assign({}, prev);
          n[matrixKey] = (n[matrixKey] || 0) + 1;
          return n;
        });
        recordTrial(correct, matrixKey);
        setSessionHistory(function(prev) { return prev.concat([{ target: target.emotion.id, picked: picked.id, correct: correct, sentence: target.sentence }]); });
        if (correct) {
          sfxCorrect();
          setScore(function(s) { return s + 1; });
          setStreak(function(s) { return s + 1; });
          var msg = 'Correct! The voice sounds ' + target.emotion.label.toLowerCase() + ' — ' + target.emotion.desc + '.';
          setFeedback({ ok: true, msg: msg });
          announceToSR('Correct! ' + target.emotion.label + '.');
          if (awardXP) awardXP('voicedetective', 10);
          scheduleTimer(pickRound, 1500);
        } else {
          sfxWrong();
          setStreak(0);
          var msg2 = 'That was ' + target.emotion.label.toLowerCase() + ', not ' + picked.label.toLowerCase() + '. ' + target.emotion.label + ' voices sound: ' + target.emotion.desc + '.';
          setFeedback({ ok: false, msg: msg2 });
          announceToSR('Incorrect. The answer was ' + target.emotion.label + '.');
          scheduleTimer(pickRound, 3000);
        }
      }

      // ── Mode 2: Same Words, Different Feelings ──
      function pickMode2Round() {
        var sentence = sentences[Math.floor(Math.random() * sentences.length)];
        var numVariants = difficulty === 'basic' ? 2 : 3;
        var chosen = [];
        while (chosen.length < Math.min(numVariants, emotions.length)) {
          var r = emotions[Math.floor(Math.random() * emotions.length)];
          if (!chosen.find(function(c) { return c.id === r.id; })) chosen.push(r);
        }
        setVariants(chosen.map(function(em, i) { return { id: 'v' + i, emotion: em, sentence: sentence }; }));
        setVariantAnswers({});
        setFeedback(null);
        setRound(function(r) { return r + 1; });
      }

      function checkMode2() {
        if (feedback || variants.length === 0) return;
        var allCorrect = true;
        variants.forEach(function(v) {
          if (variantAnswers[v.id] !== v.emotion.id) allCorrect = false;
        });
        setTotal(function(t) { return t + 1; });
        recordTrial(allCorrect);
        if (allCorrect) {
          sfxCorrect();
          setScore(function(s) { return s + 1; });
          setStreak(function(s) { return s + 1; });
          setFeedback({ ok: true, msg: 'Perfect! You matched all the emotions correctly!' });
          if (awardXP) awardXP('voicedetective', 15);
          scheduleTimer(pickMode2Round, 2000);
        } else {
          sfxWrong();
          setStreak(0);
          var corrections = variants.map(function(v) { return 'Voice ' + (variants.indexOf(v) + 1) + ' = ' + v.emotion.label; }).join(', ');
          setFeedback({ ok: false, msg: 'Not quite. The correct answers: ' + corrections + '.' });
          scheduleTimer(pickMode2Round, 3500);
        }
      }

      // ── Mode 3: Match the Scene ──
      function pickMode3Round() {
        var targetEmotion = emotions[Math.floor(Math.random() * emotions.length)];
        var wrongEmotion = emotions.filter(function(e) { return e.id !== targetEmotion.id; })[Math.floor(Math.random() * (emotions.length - 1))];
        var scenes = {
          happy: ['Your friend just told you they\'re having a birthday party and you\'re invited!', 'You found out your team won the championship game!', 'Your teacher said your project was the best one in the class.'],
          sad: ['Your best friend is moving to another city next week.', 'Your pet goldfish didn\'t make it through the night.', 'You didn\'t get picked for the team you really wanted.'],
          angry: ['Someone cut in front of you in line after you waited for 20 minutes.', 'Your sibling broke your favorite toy and didn\'t even say sorry.', 'You got blamed for something you didn\'t do.'],
          scared: ['You hear a strange noise in the house and you\'re home alone.', 'Tomorrow is the big test and you forgot to study.', 'The roller coaster is about to go over the biggest drop.'],
          surprised: ['You walk into a dark room and everyone yells "SURPRISE!"', 'You open your lunchbox and find a note and your favorite treat.', 'Your teacher announces a field trip to the zoo tomorrow.'],
          disgusted: ['Someone shows you a container of food that\'s been in the fridge way too long.', 'You step in something slimy on the playground.'],
          sarcastic: ['Your friend says they "love" doing extra homework on weekends.', 'Someone just spilled their drink for the third time today.'],
          nervous: ['You\'re about to go on stage for the school play and the audience is huge.', 'The teacher is calling on people randomly and you didn\'t finish the reading.'],
          excited: ['You just found out you\'re going to an amusement park this weekend!', 'Your favorite author is coming to your school for a visit!'],
          bored: ['The lecture has been going on for an hour about something you already know.', 'It\'s a rainy day and there\'s nothing to do.'],
        };
        var sceneOptions = scenes[targetEmotion.id] || scenes.happy;
        var sceneText = sceneOptions[Math.floor(Math.random() * sceneOptions.length)];
        var sentence = sentences[Math.floor(Math.random() * sentences.length)];

        var voices = [
          { id: 'correct', emotion: targetEmotion, sentence: sentence },
          { id: 'wrong', emotion: wrongEmotion, sentence: sentence },
        ];
        // Shuffle
        if (Math.random() > 0.5) voices.reverse();

        setScene({ text: sceneText, targetEmotion: targetEmotion, sentence: sentence });
        setSceneVoices(voices);
        setFeedback(null);
        setRound(function(r) { return r + 1; });
      }

      function checkMode3(pickedId) {
        if (!scene || feedback) return;
        var correct = pickedId === 'correct';
        setTotal(function(t) { return t + 1; });
        recordTrial(correct);
        if (correct) {
          sfxCorrect();
          setScore(function(s) { return s + 1; });
          setStreak(function(s) { return s + 1; });
          setFeedback({ ok: true, msg: 'Yes! That voice matches someone who feels ' + scene.targetEmotion.label.toLowerCase() + '.' });
          if (awardXP) awardXP('voicedetective', 10);
          scheduleTimer(pickMode3Round, 1500);
        } else {
          sfxWrong();
          setStreak(0);
          setFeedback({ ok: false, msg: 'Not quite. In this scene, the person would feel ' + scene.targetEmotion.label.toLowerCase() + '. ' + scene.targetEmotion.label + ' voices sound ' + scene.targetEmotion.desc.toLowerCase() + '.' });
          scheduleTimer(pickMode3Round, 3500);
        }
      }

      // ── Styles ──
      var card = { background: _vdC('#fff'), borderRadius: '14px', padding: '20px', border: '1px solid ' + _vdC('#e5e7eb'), marginBottom: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' };
      var btn = function(bg, fg, dis) {
        var resolvedBg = dis ? (_vdHC ? '#000000' : _vdC('#e5e7eb')) : (_vdHC ? '#000000' : bg);
        var resolvedFg = dis ? (_vdHC ? '#ffff00' : _vdC('#9ca3af')) : (_vdHC ? '#ffff00' : fg);
        return { padding: '10px 18px', minHeight: '44px', background: resolvedBg, color: resolvedFg, border: _vdHC ? '2px solid #ffff00' : 'none', borderRadius: '12px', fontWeight: 700, fontSize: '14px', cursor: dis ? 'not-allowed' : 'pointer', opacity: (dis && _vdHC) ? 0.7 : 1, transition: 'all 0.15s' };
      };
      var PURPLE = '#7c3aed';
      var PURPLE_TEXT = _vdInk('#6b21a8');

      // ═══ RENDER ═══

      // ── Menu ──
      if (mode === 'menu') {
        var allTimeAcc = (toolData._totalTrials || 0) > 0 ? Math.round(((toolData._totalCorrect || 0) / (toolData._totalTrials || 1)) * 100) : 0;
        return h('div', { className: 'selh-voicedet', style: { maxWidth: '600px', margin: '0 auto', padding: '20px' } },
          (window.SelHubStandards && window.SelHubStandards.render ? window.SelHubStandards.render('voicedetective', h, ctx) : null),
          h('div', { style: { textAlign: 'center', marginBottom: '24px' } },
            h('div', { style: { fontSize: '48px', marginBottom: '8px' } }, '🔊'),
            h('h2', { style: { fontSize: '24px', fontWeight: 900, color: _vdC('#1e293b') } }, 'Voice Detective'),
            h('p', { style: { color: _vdC('#94a3b8'), fontSize: '14px', maxWidth: '400px', margin: '0 auto' } },
              'Listen carefully to how people say things — not just what they say. Can you tell how someone feels just from their voice?')
          ),
          // Difficulty selector
          h('div', { style: { display: 'flex', gap: '6px', justifyContent: 'center', marginBottom: '20px' }, role: 'radiogroup', 'aria-label': __alloT('sel.voicedetective.a11y_difficulty_level', "Difficulty level") },
            [['basic', '4 Emotions', '😊😢😠😨'], ['intermediate', '6 Emotions', '+ 😮🤢'], ['advanced', '10 Emotions', '+ 😏😰🤩😑']].map(function(d) {
              return h('button', { key: d[0], type: 'button', onClick: function() { setDifficulty(d[0]); },
                role: 'radio', 'aria-checked': difficulty === d[0], 'aria-label': d[1] + ' difficulty',
                // High contrast: every border and label is yellow, so the checked option inverts to stay distinguishable.
                style: { padding: '8px 16px', minHeight: '44px', borderRadius: '10px', border: '2px solid ' + (difficulty === d[0] ? (_vdHC ? '#ffff00' : PURPLE) : _vdC('#d1d5db')), background: difficulty === d[0] ? (_vdHC ? '#ffff00' : _vdC('#f5f3ff')) : _vdC('#fff'), color: difficulty === d[0] ? (_vdHC ? '#000000' : PURPLE_TEXT) : _vdC('#94a3b8'), fontWeight: 700, fontSize: '12px', cursor: 'pointer' }
              }, h('div', null, d[1]), h('div', { style: { fontSize: '16px', marginTop: '2px' } }, d[2]));
            })
          ),
          // All-time stats
          (toolData._totalTrials || 0) > 0 && h('div', { style: { display: 'flex', gap: '8px', justifyContent: 'center', marginBottom: '20px' } },
            h('div', { style: { background: _vdC('#f0fdf4'), borderRadius: '10px', padding: '10px 16px', textAlign: 'center', border: _vdHC ? '1px solid #ffff00' : 'none' } },
              h('div', { style: { fontSize: '20px', fontWeight: 900, color: _vdC('#16a34a') } }, toolData._totalCorrect || 0),
              h('div', { style: { fontSize: '0.75rem', color: _vdC('#94a3b8') } }, 'all-time correct')
            ),
            h('div', { style: { background: _vdC('#f5f3ff'), borderRadius: '10px', padding: '10px 16px', textAlign: 'center', border: _vdHC ? '1px solid #ffff00' : 'none' } },
              h('div', { style: { fontSize: '20px', fontWeight: 900, color: _vdInk(PURPLE) } }, allTimeAcc + '%'),
              h('div', { style: { fontSize: '0.75rem', color: _vdC('#94a3b8') } }, 'accuracy')
            )
          ),
          // Badges
          earnedBadges.length > 0 && h('div', { style: { display: 'flex', gap: '6px', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '16px' } },
            earnedBadges.map(function(b) {
              return h('div', { key: b.id, title: b.desc, style: { background: _vdC('#fef3c7'), borderRadius: '10px', padding: '4px 10px', border: '1px solid #fde68a', display: 'flex', alignItems: 'center', gap: '4px' } },
                h('span', { style: { fontSize: '16px' }, 'aria-hidden': 'true' }, b.emoji),
                h('span', { style: { fontSize: '0.75rem', fontWeight: 700, color: _vdC('#92400e') } }, b.label)
              );
            })
          ),
          // Prosody Cue Cards — teach what to listen for
          h('div', { style: { marginBottom: '20px', background: _vdC('#faf5ff'), border: '1px solid #e9d5ff', borderRadius: '14px', padding: '14px' } },
            h('div', { style: { fontSize: '12px', fontWeight: 700, color: _vdInk(PURPLE), marginBottom: '8px' } }, '🎓 What to Listen For'),
            h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '6px' } },
              emotions.map(function(em) {
                return h('div', { key: em.id, style: { background: _vdC('#fff'), borderRadius: '10px', padding: '8px', border: '2px solid ' + em.color + '33', textAlign: 'center' } },
                  h('div', { style: { fontSize: '24px', marginBottom: '2px' } }, em.emoji),
                  h('div', { style: { fontSize: '0.75rem', fontWeight: 700, color: _vdInk(em.color) } }, em.label),
                  h('div', { style: { fontSize: '0.75rem', color: _vdC('#94a3b8'), lineHeight: 1.3 } },
                    em.id === 'happy' ? 'Voice goes UP. Fast & bright. Smiling sound.' :
                    em.id === 'sad' ? 'Voice goes DOWN. Slow & quiet. Like sighing.' :
                    em.id === 'angry' ? 'LOUD & sharp. Words come fast. Tight sound.' :
                    em.id === 'scared' ? 'Voice SHAKES. High & fast. Breath is quick.' :
                    em.id === 'surprised' ? 'Sudden JUMP in pitch. "Oh!" "Wow!"' :
                    em.id === 'disgusted' ? 'Voice pulls BACK. Low. "Ugh" sound.' :
                    em.id === 'sarcastic' ? 'Says one thing, MEANS another. Flat & slow.' :
                    em.id === 'nervous' ? 'Voice WOBBLES. "Um" and "uh." Hesitant.' :
                    em.id === 'excited' ? 'Like happy but BIGGER. Can\'t contain it!' :
                    em.id === 'bored' ? 'Totally FLAT. No energy. Monotone.' :
                    em.desc
                  )
                );
              })
            )
          ),
          // Confusion Matrix (if has data)
          Object.keys(confusionMatrix).length > 5 && h('div', { style: { marginBottom: '20px', background: _vdC('#fff'), border: '1px solid ' + _vdC('#e5e7eb'), borderRadius: '14px', padding: '14px' } },
            h('div', { style: { fontSize: '12px', fontWeight: 700, color: _vdC('#374151'), marginBottom: '8px' } }, '📊 Your Emotion Confusion Patterns'),
            h('p', { style: { fontSize: '0.75rem', color: _vdC('#94a3b8'), marginBottom: '8px' } }, 'Shows which emotions you mix up most often. Brighter = more frequent.'),
            h('div', { style: { overflowX: 'auto' } },
              h('table', { 'aria-label': __alloT('sel.voicedetective.a11y_emotion_confusion_matrix_target_emotion_by_picked_emotio', "Emotion confusion matrix: target emotion by picked emotion"), style: { borderCollapse: 'collapse', fontSize: '0.75rem', width: '100%' } },
                h('thead', null,
                  h('tr', null,
                    h('th', { scope: 'col', style: { padding: '4px 6px', border: '1px solid ' + _vdC('#e5e7eb'), background: _vdC('#f8fafc'), fontSize: '0.75rem' } }, 'Target ↓ / Picked →'),
                    emotions.map(function(em) { return h('th', { key: em.id, scope: 'col', 'aria-label': 'Picked ' + em.label, style: { padding: '4px', border: '1px solid ' + _vdC('#e5e7eb'), background: _vdC('#f8fafc'), textAlign: 'center' } }, em.emoji); })
                  )
                ),
                h('tbody', null,
                  emotions.map(function(targetEm) {
                    return h('tr', { key: targetEm.id },
                      h('th', { scope: 'row', style: { padding: '4px 6px', border: '1px solid ' + _vdC('#e5e7eb'), fontWeight: 700, color: _vdInk(targetEm.color), textAlign: 'left' } }, targetEm.emoji + ' ' + targetEm.label),
                      emotions.map(function(pickedEm) {
                        var key = targetEm.id + '→' + pickedEm.id;
                        var count = confusionMatrix[key] || 0;
                        var isCorrect = targetEm.id === pickedEm.id;
                        var maxCount = Math.max.apply(null, Object.values(confusionMatrix).concat([1]));
                        var intensity = count / maxCount;
                        return h('td', { key: pickedEm.id, style: { padding: '4px', border: '1px solid ' + _vdC('#e5e7eb'), textAlign: 'center', fontWeight: count > 0 ? 700 : 400, color: isCorrect ? _vdC('#16a34a') : count > 0 ? _vdC('#dc2626') : _vdC('#9ca3af'), background: _vdHC ? '#000000' : (isCorrect ? 'rgba(34,197,94,' + (intensity * 0.3) + ')' : count > 0 ? 'rgba(239,68,68,' + (intensity * 0.2) + ')' : 'transparent') } }, count || '·');
                      })
                    );
                  })
                )
              )
            ),
            // Top confusions summary
            (() => {
              var confusions = Object.entries(confusionMatrix).filter(function(p) { var parts = p[0].split('→'); return parts.length === 2 && parts[0] !== parts[1] && p[1] > 0; }).sort(function(a, b) { return b[1] - a[1]; }).slice(0, 3);
              if (confusions.length === 0) return null;
              return h('div', { style: { marginTop: '8px', fontSize: '0.75rem', color: _vdC('#94a3b8') } },
                h('strong', null, 'Most common mix-ups: '),
                confusions.map(function(c, i) {
                  var parts = c[0].split('→');
                  var te = EMOTIONS_ADVANCED.find(function(e) { return e.id === parts[0]; });
                  var pe = EMOTIONS_ADVANCED.find(function(e) { return e.id === parts[1]; });
                  return (i > 0 ? ', ' : '') + (te ? te.emoji : parts[0]) + '→' + (pe ? pe.emoji : parts[1]) + ' (' + c[1] + 'x)';
                }).join('')
              );
            })()
          ),
          // Activity modes
          h('div', { style: { display: 'flex', flexDirection: 'column', gap: '10px' } },
            [
              ['identify', '🎧 What Am I Feeling?', 'Hear a voice and identify the emotion', '😊'],
              ['discriminate', '🔀 Same Words, Different Feelings', 'The same sentence spoken with different emotions — match each one', '🎭'],
              ['scene', '🎬 Match the Scene', 'Read a scenario, then pick the voice that matches how someone would feel', '🎯'],
            ].map(function(m) {
              return h('button', { key: m[0], type: 'button', onClick: function() {
                  stopAudio();
                  persistStats(function(prior) {
                    var tried = Array.isArray(prior._triedModes) ? prior._triedModes : [];
                    return tried.indexOf(m[0]) === -1 ? { _triedModes: tried.concat([m[0]]), _difficulty: difficulty } : { _difficulty: difficulty };
                  });
                  setMode(m[0]); setScore(0); setTotal(0); setStreak(0); setRound(0); setSessionHistory([]);
                  if (m[0] === 'identify') pickRound();
                  else if (m[0] === 'discriminate') pickMode2Round();
                  else if (m[0] === 'scene') pickMode3Round();
                },
                style: { display: 'flex', alignItems: 'center', gap: '14px', padding: '16px 20px', background: _vdC('#fff'), border: '2px solid ' + _vdC('#e5e7eb'), borderRadius: '14px', cursor: 'pointer', textAlign: 'left', transition: 'all 0.15s' }
              },
                h('div', { style: { fontSize: '32px' } }, m[3]),
                h('div', null,
                  h('div', { style: { fontWeight: 800, fontSize: '15px', color: _vdC('#1e293b') } }, m[1]),
                  h('div', { style: { fontSize: '12px', color: _vdC('#94a3b8'), marginTop: '2px' } }, m[2])
                )
              );
            })
          ),
          // Clinical note
          h('div', { style: { marginTop: '20px', background: _vdC('#eff6ff'), border: '1px solid ' + (_vdHC ? '#ffff00' : '#bfdbfe'), borderRadius: '10px', padding: '12px', fontSize: '0.75rem', color: _vdC('#1e40af') } },
            h('strong', null, 'Clinical note: '),
            'Voice Detective trains vocal prosody recognition — the ability to identify emotions from tone of voice. ',
            'This is a core social communication skill targeted in ASD intervention (CASEL Social Awareness). ',
            'Session records report accuracy per emotion category and confusion patterns. Treat it as informal practice data: it is not a validated measure and should not stand alone as IEP progress monitoring.'
          )
        );
      }

      // ── Score bar (shared across modes) ──
      var scoreBar = h('div', { style: { display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '16px', padding: '10px 16px', background: _vdC('#f8fafc'), borderRadius: '12px', border: '1px solid ' + _vdC('#e5e7eb') } },
        h('button', { type: 'button', onClick: function() { stopAudio(); setMode('menu'); },
          style: btn(_vdC('#f1f5f9'), _vdC('#374151'), false) }, '← Back'),
        h('span', { style: { fontWeight: 700, color: _vdC('#16a34a'), fontSize: '13px' } }, '✅ ' + score + '/' + total),
        streak >= 3 && h('span', { style: { fontWeight: 700, color: _vdC('#f97316'), fontSize: '13px' } }, '🔥 ' + streak + 'x streak'),
        h('span', { style: { fontSize: '12px', color: _vdC('#94a3b8'), marginLeft: 'auto' } }, 'Round ' + round)
      );

      var feedbackBar = feedback && h('div', { role: 'status', 'aria-live': 'assertive',
        style: { padding: '12px 16px', borderRadius: '10px', fontSize: '13px', fontWeight: 600, textAlign: 'center', marginBottom: '12px',
          background: feedback.ok ? _vdC('#dcfce7') : _vdC('#fee2e2'), color: feedback.ok ? _vdC('#166534') : _vdC('#991b1b'), border: '1px solid ' + (_vdHC ? '#ffff00' : (feedback.ok ? '#86efac' : '#fca5a5')) }
      }, feedback.msg);

      // ── Mode 1: What Am I Feeling? ──
      if (mode === 'identify' && target) {
        return h('div', { className: 'selh-voicedet', style: { maxWidth: '600px', margin: '0 auto', padding: '20px' } },
          scoreBar,
          // Audio prompt
          h('div', { style: { textAlign: 'center', padding: '24px', background: _vdHC ? '#000000' : 'linear-gradient(135deg, ' + _vdC('#f5f3ff') + ', ' + _vdC('#ede9fe') + ')', borderRadius: '16px', border: '2px solid ' + (_vdHC ? '#ffff00' : '#c4b5fd'), marginBottom: '16px' } },
            h('div', { style: { fontSize: '0.75rem', fontWeight: 600, color: _vdC('#94a3b8'), marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '1px' } }, 'Listen carefully...'),
            h('button', { type: 'button', onClick: function() { speakEmotion(target.sentence, target.emotion.id, target.voice); }, disabled: speaking, 'aria-label': __alloT('sel.voicedetective.a11y_play_voice_clip', "Play voice clip"),
              style: { padding: '16px 32px', fontSize: '28px', background: _vdHC ? '#000000' : (speaking ? _vdC('#e5e7eb') : PURPLE), color: _vdHC ? '#ffff00' : (speaking ? _vdC('#475569') : '#fff'), border: _vdHC ? '2px solid #ffff00' : 'none', borderRadius: '50%', cursor: speaking ? 'wait' : 'pointer', boxShadow: (speaking || _vdHC) ? 'none' : '0 4px 16px rgba(124,58,237,0.3)', width: '80px', height: '80px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }
            }, speaking ? '🔊' : '▶'),
            h('p', { style: { marginTop: '10px', fontSize: '12px', color: _vdInk('#7c3aed'), fontWeight: 600 } }, speaking ? 'Playing...' : 'Tap to hear again'),
            // Animated face during playback
            speaking && h('div', { style: { marginTop: '10px', fontSize: '48px', animation: 'pulse 1s infinite' }, 'aria-hidden': 'true' }, '🗣️'),
            h('p', { style: { marginTop: '6px', fontSize: '13px', color: _vdC('#475569'), fontStyle: 'italic' } }, '"' + target.sentence + '"'),
            // Listening tip for current emotion (shown after first wrong answer)
            total > 0 && score < total && h('div', { style: { marginTop: '8px', background: _vdC('#fef3c7'), borderRadius: '8px', padding: '8px 12px', fontSize: '0.75rem', color: _vdC('#92400e'), border: '1px solid ' + (_vdHC ? '#ffff00' : '#fde68a') } },
              h('strong', null, '💡 Listening tip: '),
              'Focus on the SPEED (fast or slow?), PITCH (high or low?), and VOLUME (loud or quiet?) of the voice.'
            )
          ),
          feedbackBar,
          // Emotion choices
          h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '10px' }, role: 'group', 'aria-label': __alloT('sel.voicedetective.a11y_choose_the_emotion_you_hear', "Choose the emotion you hear") },
            options.map(function(em) {
              var isCorrect = feedback && feedback.ok && em.id === target.emotion.id;
              var isWrong = feedback && !feedback.ok && em.id !== target.emotion.id;
              var isAnswer = feedback && !feedback.ok && em.id === target.emotion.id;
              return h('button', { key: em.id, type: 'button', onClick: function() { if (!feedback) checkAnswer(em); }, disabled: !!feedback,
                'aria-label': em.label + (isCorrect ? ' - correct answer' : isAnswer ? ' - this was the correct answer' : isWrong ? ' - incorrect' : ''),
                style: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', padding: '16px 12px', borderRadius: '14px', cursor: feedback ? 'default' : 'pointer',
                  border: '3px solid ' + (_vdHC ? '#ffff00' : (isCorrect || isAnswer ? '#22c55e' : isWrong ? '#fca5a5' : em.color + '66')), background: isCorrect || isAnswer ? _vdC('#dcfce7') : _vdC('#fff'),
                  opacity: isWrong ? 0.4 : 1, transform: isCorrect ? 'scale(1.05)' : 'scale(1)', transition: 'all 0.15s' }
              },
                h('span', { style: { fontSize: '32px' }, 'aria-hidden': 'true' }, em.emoji),
                h('span', { style: { fontSize: '13px', fontWeight: 700, color: _vdInk(em.color) } }, em.label),
                // Text label for correct/wrong (non-color indicator)
                isCorrect && h('span', { style: { fontSize: '0.75rem', fontWeight: 700, color: _vdC('#16a34a') } }, '✓ Correct'),
                isAnswer && h('span', { style: { fontSize: '0.75rem', fontWeight: 700, color: _vdC('#16a34a') } }, '← Answer'),
                gradeBand !== 'elementary' && !isCorrect && !isAnswer && h('span', { style: { fontSize: '0.75rem', color: _vdC('#9ca3af') } }, em.desc)
              );
            })
          )
        );
      }

      // ── Mode 2: Same Words, Different Feelings ──
      if (mode === 'discriminate' && variants.length > 0) {
        var allAnswered = variants.every(function(v) { return variantAnswers[v.id]; });
        return h('div', { className: 'selh-voicedet', style: { maxWidth: '600px', margin: '0 auto', padding: '20px' } },
          scoreBar,
          h('div', { style: { textAlign: 'center', marginBottom: '16px' } },
            h('h3', { style: { fontSize: '18px', fontWeight: 800, color: _vdC('#1e293b') } }, '🔀 Same Words, Different Feelings'),
            h('p', { style: { color: _vdC('#94a3b8'), fontSize: '13px' } }, 'Each voice says the same sentence — but with a different emotion. Match each one!')
          ),
          h('p', { style: { textAlign: 'center', fontSize: '14px', color: _vdC('#475569'), fontStyle: 'italic', marginBottom: '16px', background: _vdC('#f8fafc'), padding: '10px', borderRadius: '10px' } }, '"' + (variants[0] || {}).sentence + '"'),
          feedbackBar,
          h('div', { style: { display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '16px' } },
            variants.map(function(v, vi) {
              return h('div', { key: v.id, style: Object.assign({}, card, { display: 'flex', alignItems: 'center', gap: '12px' }) },
                h('button', { type: 'button', onClick: function() { speakEmotion(v.sentence, v.emotion.id, v.emotion.voice); }, disabled: speaking, 'aria-label': 'Play Voice ' + (vi + 1),
                  style: { width: '48px', height: '48px', borderRadius: '50%', background: _vdHC ? '#000000' : (speaking ? _vdC('#e5e7eb') : PURPLE), color: _vdHC ? '#ffff00' : (speaking ? _vdC('#475569') : '#fff'), border: _vdHC ? '2px solid #ffff00' : 'none', cursor: speaking ? 'wait' : 'pointer', fontSize: '18px', flexShrink: 0 }
                }, speaking ? '🔊' : '▶'),
                h('span', { style: { fontSize: '14px', fontWeight: 700, color: _vdC('#374151'), flexShrink: 0 } }, 'Voice ' + (vi + 1)),
                h('select', { value: variantAnswers[v.id] || '', onChange: function(ev) { setVariantAnswers(function(prev) { var n = Object.assign({}, prev); n[v.id] = ev.target.value; return n; }); },
                  style: { flex: 1, minHeight: '44px', padding: '8px 12px', borderRadius: '10px', border: '2px solid ' + _vdC('#d1d5db'), background: _vdC('#fff'), color: _vdC('#1e293b'), fontSize: '14px', fontWeight: 600 },
                  'aria-label': 'Emotion for voice ' + (vi + 1)
                },
                  h('option', { value: '' }, '— Select emotion —'),
                  emotions.map(function(em) { return h('option', { key: em.id, value: em.id }, em.emoji + ' ' + em.label); })
                )
              );
            })
          ),
          h('div', { style: { textAlign: 'center' } },
            h('button', { type: 'button', onClick: checkMode2, disabled: !allAnswered || !!feedback,
              style: btn(PURPLE, '#fff', !allAnswered || !!feedback) }, '✓ Check My Answers')
          )
        );
      }

      // ── Mode 3: Match the Scene ──
      if (mode === 'scene' && scene) {
        return h('div', { className: 'selh-voicedet', style: { maxWidth: '600px', margin: '0 auto', padding: '20px' } },
          scoreBar,
          h('div', { style: { textAlign: 'center', marginBottom: '16px' } },
            h('h3', { style: { fontSize: '18px', fontWeight: 800, color: _vdC('#1e293b') } }, '🎬 Match the Scene'),
            h('p', { style: { color: _vdC('#94a3b8'), fontSize: '13px' } }, 'Read what happened, then pick the voice that matches how the person would feel.')
          ),
          // Scene description
          h('div', { style: { background: _vdHC ? '#000000' : 'linear-gradient(135deg, ' + _vdC('#fef3c7') + ', ' + _vdC('#fef9c3') + ')', border: '2px solid ' + (_vdHC ? '#ffff00' : '#fde68a'), borderRadius: '14px', padding: '20px', marginBottom: '16px', textAlign: 'center' } },
            h('div', { style: { fontSize: '0.75rem', fontWeight: 700, color: _vdC('#92400e'), textTransform: 'uppercase', marginBottom: '6px' } }, 'The Scenario'),
            h('p', { style: { fontSize: '15px', color: _vdC('#1e293b'), lineHeight: 1.6, fontWeight: 500 } }, scene.text)
          ),
          feedbackBar,
          h('p', { style: { textAlign: 'center', fontSize: '13px', color: _vdC('#94a3b8'), marginBottom: '12px' } }, 'Which voice matches how this person would sound?'),
          h('div', { style: { display: 'flex', gap: '12px', justifyContent: 'center' } },
            sceneVoices.map(function(sv, vi) {
              return h('div', { key: sv.id, style: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' } },
                h('button', { type: 'button', onClick: function() { speakEmotion(sv.sentence, sv.emotion.id, sv.emotion.voice); }, disabled: speaking, 'aria-label': 'Play Voice ' + (vi + 1),
                  style: { width: '72px', height: '72px', borderRadius: '50%', background: _vdHC ? '#000000' : (speaking ? _vdC('#e5e7eb') : _vdC('#f1f5f9')), color: _vdHC ? '#ffff00' : _vdC('#1e293b'), border: '3px solid ' + _vdC('#d1d5db'), cursor: speaking ? 'wait' : 'pointer', fontSize: '24px', transition: 'all 0.15s' }
                }, '🔊'),
                h('span', { style: { fontSize: '13px', fontWeight: 600, color: _vdC('#374151') } }, 'Voice ' + (vi + 1)),
                h('button', { type: 'button', onClick: function() { if (!feedback) checkMode3(sv.id); }, disabled: !!feedback, 'aria-label': 'Choose Voice ' + (vi + 1),
                  style: btn(feedback ? _vdC('#e5e7eb') : PURPLE, feedback ? _vdC('#9ca3af') : '#fff', !!feedback) }, 'This one!')
              );
            })
          )
        );
      }

      // Fallback
      return h('div', { className: 'selh-voicedet', style: { textAlign: 'center', padding: '40px', color: _vdC('#94a3b8') } }, 'Loading...');
    }
  });

  console.log('[SEL] Voice Detective tool registered');
})();
