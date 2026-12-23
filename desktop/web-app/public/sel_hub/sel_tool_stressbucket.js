// ═══════════════════════════════════════════════════════════════
// sel_tool_stressbucket.js — Stress Bucket
// A CBT-tradition visual: stressors pour INTO a bucket; coping
// practices act as TAPS that drain it. When inflow exceeds outflow,
// the bucket overflows, and overflow shows up as sleep changes,
// mood, body, or behavior.
//
// Honest framing: this is a useful capacity metaphor; it does NOT
// imply that all stress is individually removable through coping.
// Structural stressors require structural responses.
//
// Originally Brabban & Turkington (2002) in CBT for psychosis;
// adapted broadly via NHS IAPT and Mind UK for general mental
// health education.
// Registered tool ID: "stressBucket"
// Category: self-regulation
// ═══════════════════════════════════════════════════════════════

window.SelHub = window.SelHub || {
  _registry: {}, _order: [],
  registerTool: function(id, config) { config.id = id; config.ready = config.ready !== false; this._registry[id] = config; if (this._order.indexOf(id) === -1) this._order.push(id); },
  isRegistered: function(id) { return !!this._registry[id]; },
  renderTool: function(id, ctx) { var tool = this._registry[id]; if (!tool || !tool.render) return null; return tool.render(ctx); }
};

if (!(window.SelHub.isRegistered && window.SelHub.isRegistered('stressBucket'))) {
(function() {
  'use strict';

  (function() {
    if (typeof document === 'undefined' || !document.body) return;
    if (document.getElementById('allo-live-stressbucket')) return;
    var liveRegion = document.createElement('div');
    liveRegion.id = 'allo-live-stressbucket';
    liveRegion.setAttribute('aria-live', 'polite');
    liveRegion.setAttribute('aria-atomic', 'true');
    liveRegion.setAttribute('role', 'status');
    liveRegion.className = 'sr-only';
    liveRegion.style.cssText = 'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);border:0';
    document.body.appendChild(liveRegion);
  })();

  // Focus ring, touch behaviour, reduced motion and forced-colors, scoped to the tool root.
  (function() {
    if (typeof document === 'undefined' || !document.head) return;
    if (document.getElementById('allo-stressbucket-a11y-css')) return;
    var st = document.createElement('style');
    st.id = 'allo-stressbucket-a11y-css';
    st.textContent =
      '.selh-stressbucket button:focus-visible, .selh-stressbucket a:focus-visible, .selh-stressbucket input:focus-visible, .selh-stressbucket select:focus-visible, .selh-stressbucket summary:focus-visible, .selh-stressbucket [tabindex]:focus-visible { outline: 3px solid #0d9488; outline-offset: 2px; }' +
      '.selh-stressbucket button, .selh-stressbucket a, .selh-stressbucket summary { touch-action: manipulation; }' +
      '@media (prefers-reduced-motion: reduce) { .selh-stressbucket * { transition: none !important; animation: none !important; } }' +
      '@media (forced-colors: active) { .selh-stressbucket button { border: 1px solid ButtonText !important; } .selh-stressbucket [aria-selected="true"] { border: 3px solid Highlight !important; } .selh-stressbucket :focus-visible { outline: 3px solid Highlight !important; } }';
    document.head.appendChild(st);
  })();

  function isImeComposing(e) {
    return !!(e && (e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || (e.nativeEvent && e.nativeEvent.keyCode === 229)));
  }

  var WEIGHTS = [
    { value: 1, label: 'Light',  color: '#22c55e' },
    { value: 2, label: 'Medium', color: '#facc15' },
    { value: 3, label: 'Heavy',  color: '#f97316' },
    { value: 4, label: 'Crushing', color: '#ef4444' }
  ];
  var CAPACITIES = [
    { value: 1, label: 'A little drain' },
    { value: 2, label: 'Medium drain' },
    { value: 3, label: 'Big drain' }
  ];

  var STRESSOR_STARTERS = [
    'School workload right now',
    'A specific class or teacher',
    'A friendship or social conflict',
    'Family stress or conflict at home',
    'Financial pressure',
    'Not enough sleep',
    'Health stuff (mine or someone I love)',
    'A worry about the future',
    'Living with [identity that the world treats badly]',
    'A job',
    'Caretaking for someone',
    'Anniversary or grief',
    'Sensory load (commute, crowds, lights)',
    'Big change happening (move, breakup, new school)'
  ];
  var TAP_STARTERS = [
    'Sleep (real sleep, not phone-in-bed)',
    'Movement / exercise',
    'Time outside',
    'Talking to a specific person',
    'A creative practice (drawing, writing, music)',
    'A specific pet or animal',
    'My faith / spiritual practice',
    'Cooking / eating well',
    'Therapy or counseling',
    'Time alone to recharge',
    'A specific friend group activity',
    'A specific hobby that absorbs me'
  ];
  var OVERFLOW_STARTERS = [
    'Trouble falling asleep, or sleeping too much',
    'Crying more easily',
    'Snapping at people I love',
    'Shutting down, ghosting',
    'Headaches, stomachaches, body pain',
    'Eating too much or too little',
    'Avoiding everything',
    'Drinking, using, scrolling for hours',
    'Cannot focus, grades slipping',
    'Self-critical voice gets loud',
    'Catastrophizing thoughts',
    'Numbness, going through motions'
  ];

  function defaultState() {
    return {
      view: 'bucket',
      stressors: [],     // [{label, weight}]
      taps: [],          // [{label, capacity}]
      overflowSigns: [],
      lastUpdated: null
    };
  }

  function todayISO() {
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var dd = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + dd;
  }

  // ── Extended Stress Bucket Narrative Library ──

  
  var STRESS_NARRATIVES_88 = [
    {
      id: 'sn88_1',
      title: 'My bucket final daily check',
      narrative: [
        'Each day check bucket.',
        '',
        'Inflow today?',
        '',
        'Taps to open?',
        '',
        'I tell beginners: daily check.'
      ],
      lesson: 'Daily bucket check assesses inflow and identifies taps to open.'
    },
    {
      id: 'sn88_2',
      title: 'My bucket and tools always present',
      narrative: [
        'Tools always present.',
        '',
        'Breath, body, presence.',
        '',
        'Always accessible.',
        '',
        'I tell stuck: tools present.'
      ],
      lesson: 'Tools always present like breath, body, presence are always accessible.'
    },
    {
      id: 'sn88_3',
      title: 'My bucket and community always present',
      narrative: [
        'Community accessible.',
        '',
        'Phone reach.',
        '',
        'Help available.',
        '',
        'I tell isolated: reach out.'
      ],
      lesson: 'Community accessible through phone reach; help always available.'
    },
    {
      id: 'sn88_4',
      title: 'My bucket and crisis support',
      narrative: [
        'Crisis support exists.',
        '',
        '988 lifeline.',
        '',
        '24/7 available.',
        '',
        'I tell at-risk: 988 available.'
      ],
      lesson: '988 crisis lifeline available 24/7 for bucket overflow emergencies.'
    },
    {
      id: 'sn88_5',
      title: 'My bucket and final word: you matter',
      narrative: [
        'You matter.',
        '',
        'Your bucket matters.',
        '',
        'Tools available.',
        '',
        'Help possible.',
        '',
        'I tell stressed: you matter.'
      ],
      lesson: 'Final word: you matter, your bucket matters, tools are available, help is possible.'
    }
  ];

  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  // ── Wave 41: Proto-safety, deep freeze, fail-silent mute/cleanup, 4-layer dual-pass crisis, XP locks & pure engine ──
  function _sbkIsSafeKey(k) {
    return typeof k === 'string' && k !== '__proto__' && k !== 'constructor' && k !== 'prototype';
  }
  function _sbkSafeAssign() {
    var out = {};
    for (var a = 0; a < arguments.length; a++) {
      var src = arguments[a];
      if (!src || typeof src !== 'object' || Array.isArray(src)) continue;
      var keys = Object.keys(src);
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i];
        if (_sbkIsSafeKey(k)) out[k] = src[k];
      }
    }
    return out;
  }
  function _sbkObj(v) {
    return (v && typeof v === 'object' && !Array.isArray(v)) ? v : {};
  }
  function _sbkStr(v, fallback) {
    return typeof v === 'string' ? v : (fallback || '');
  }
  function _sbkClamp(n, min, max, fallback) {
    var num = Number(n);
    if (!isFinite(num)) num = fallback;
    if (num < min) return min;
    if (num > max) return max;
    return num;
  }
  function _sbkStressorsArr(v) {
    if (!Array.isArray(v)) return [];
    var out = [];
    for (var i = 0; i < v.length; i++) {
      var item = v[i];
      if (item && typeof item === 'object' && typeof item.label === 'string' && item.label.trim()) {
        out.push({ label: item.label.trim(), weight: Math.round(_sbkClamp(item.weight, 1, 4, 2)) });
      }
    }
    return out;
  }
  function _sbkTapsArr(v) {
    if (!Array.isArray(v)) return [];
    var out = [];
    for (var i = 0; i < v.length; i++) {
      var item = v[i];
      if (item && typeof item === 'object' && typeof item.label === 'string' && item.label.trim()) {
        out.push({ label: item.label.trim(), capacity: Math.round(_sbkClamp(item.capacity, 1, 3, 2)) });
      }
    }
    return out;
  }
  function _sbkStrArr(v) {
    if (!Array.isArray(v)) return [];
    var out = [];
    for (var i = 0; i < v.length; i++) {
      if (typeof v[i] === 'string' && v[i].trim()) out.push(v[i].trim());
    }
    return out;
  }
  function _sbkDeepFreeze(obj, seen) {
    if (obj === null || (typeof obj !== 'object' && typeof obj !== 'function')) return obj;
    seen = seen || [];
    if (seen.indexOf(obj) >= 0) return obj;
    seen.push(obj);
    try {
      var names = Object.getOwnPropertyNames(obj);
      for (var i = 0; i < names.length; i++) {
        var name = names[i];
        if (typeof obj === 'function' && (name === 'caller' || name === 'callee' || name === 'arguments')) continue;
        var desc = null;
        try { desc = Object.getOwnPropertyDescriptor(obj, name); } catch (_) { desc = null; }
        if (!desc || !('value' in desc)) continue;
        var val = desc.value;
        if (val !== null && (typeof val === 'object' || typeof val === 'function')) _sbkDeepFreeze(val, seen);
      }
      if (typeof obj === 'function' && obj.prototype && typeof obj.prototype === 'object') {
        _sbkDeepFreeze(obj.prototype, seen);
      }
    } catch (_) {}
    try { if (!Object.isFrozen(obj)) Object.freeze(obj); } catch (_) {}
    return obj;
  }

  // ── Fail-silent mute + tracked timer/speech cleanup ──
  var _sbkTimers = [];
  function _sbkIsMuted() {
    try {
      if (typeof window === 'undefined') return true;
      if (typeof window.__alloIsGlobalMuted === 'function') {
        try { if (window.__alloIsGlobalMuted() === true) return true; } catch (_) { return true; }
      }
      if (typeof window.isAlloMuted === 'function') {
        try { if (window.isAlloMuted() === true) return true; } catch (_) { return true; }
      }
      if (
        window._alloGlobalMute === true ||
        window.__alloGlobalMuted === true ||
        window._alloGlobalMuted === true ||
        window.__alloFlowMuted === true ||
        window.__alloSoundMuted === true ||
        window.__alloMuted === true ||
        (window.__alloAudio && window.__alloAudio.muted === true)
      ) return true;
      if (window.localStorage) {
        var m1 = window.localStorage.getItem('alloflow-global-muted');
        var m2 = window.localStorage.getItem('allo_global_muted');
        var m3 = window.localStorage.getItem('alloflow_muted');
        if (m1 === '1' || m1 === 'true' || m2 === '1' || m2 === 'true' || m3 === '1' || m3 === 'true') return true;
      }
      return false;
    } catch (_) {
      return true;
    }
  }
  function _sbkCleanup() {
    for (var i = 0; i < _sbkTimers.length; i++) {
      try { clearTimeout(_sbkTimers[i]); } catch (_) {}
    }
    _sbkTimers.length = 0;
    try {
      if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') {
        window.speechSynthesis.cancel();
      }
    } catch (_) {}
    try {
      if (typeof window !== 'undefined' && typeof window.stopTTS === 'function') {
        window.stopTTS();
      }
    } catch (_) {}
  }

  // ── Profile-scoped reload-persistent XP lock helpers ──
  function _sbkProfileId(ctx) {
    try {
      if (ctx && typeof ctx === 'object') {
        if (typeof ctx.activeProfileId === 'string' && ctx.activeProfileId.trim()) return ctx.activeProfileId.trim();
        if (typeof ctx.profileId === 'string' && ctx.profileId.trim()) return ctx.profileId.trim();
        if (typeof ctx.studentId === 'string' && ctx.studentId.trim()) return ctx.studentId.trim();
        if (typeof ctx.studentCodename === 'string' && ctx.studentCodename.trim()) return ctx.studentCodename.trim();
      }
      if (typeof window !== 'undefined') {
        if (typeof window.__alloActiveProfileId === 'string' && window.__alloActiveProfileId.trim()) return window.__alloActiveProfileId.trim();
        if (typeof window.__alloProfileId === 'string' && window.__alloProfileId.trim()) return window.__alloProfileId.trim();
      }
    } catch (_) {}
    return 'default';
  }
  function _sbkXpKey(profileId, benchKey) {
    return 'allo_sbk_xp_' + encodeURIComponent(String(profileId || 'default')) + '_' + String(benchKey || 'bench');
  }
  function _sbkHasXpLock(profileId, benchKey, persistedLocks) {
    var safeLocks = _sbkObj(persistedLocks);
    var pKey = String(profileId || 'default');
    var pMap = _sbkIsSafeKey(pKey) ? _sbkObj(safeLocks[pKey]) : {};
    if (_sbkIsSafeKey(benchKey) && pMap[benchKey] === true) return true;
    var sk = _sbkXpKey(pKey, benchKey);
    try {
      if (typeof window !== 'undefined' && window.localStorage && window.localStorage.getItem(sk) === '1') return true;
    } catch (_) {}
    try {
      if (typeof window !== 'undefined' && window.sessionStorage && window.sessionStorage.getItem(sk) === '1') return true;
    } catch (_) {}
    return false;
  }
  function _sbkSetXpLock(profileId, benchKey) {
    var sk = _sbkXpKey(profileId, benchKey);
    try { if (typeof window !== 'undefined' && window.localStorage) window.localStorage.setItem(sk, '1'); } catch (_) {}
    try { if (typeof window !== 'undefined' && window.sessionStorage) window.sessionStorage.setItem(sk, '1'); } catch (_) {}
  }

  // ── 4-Layer Dual-Pass Normalized Crisis Screening ──
  var _SBK_CRISIS_MSG = 'Your safety matters right now. Please reach out to a trusted adult, teacher, or counselor, call or text 988 (Suicide & Crisis Lifeline), text HOME to 741741 (Crisis Text Line), or call 911 in an emergency. You do not have to carry this alone.';
  var _SBK_NUDGE_MSG = 'Take a gentle pause. If what you wrote feels heavy or close to home, please check in with a trusted adult, teacher, or counselor (call or text 988, text HOME to 741741, or call 911 in an emergency).';
  var _SBK_CRISIS_RE = /\b(?:kill(?:s|ed|ing)?\s+(?:my\s*self|myself)|end(?:s|ed|ing)?\s+(?:my|this)\s+(?:own\s+)?life|end(?:s|ed|ing)?\s+it\s+all|commit(?:s|ted|ting)?\s+suicid(?:e|al)|suicid(?:e|es|al|ing|ality)|want(?:s|ed|ing)?\s+to\s+(?:die|be\s+dead|kill\s+myself|end\s+my\s+life)|wish(?:es|ed|ing)?\s+i\s+(?:were|was)\s+dead|(?:do(?:es)?\s*n['\u2019]?t|do\s+not|never)\s+want\s+to\s+(?:live|be\s+alive|exist)|no\s+reason\s+to\s+live|better\s+off\s+dead|hurt(?:s|ing)?\s+(?:my\s*self|myself)|harm(?:s|ed|ing)?\s+(?:my\s*self|myself)|self[\s-]?harm(?:s|ed|ing)?|cut(?:s|ting)?\s+(?:my\s*self|myself)|overdos(?:e|es|ed|ing)\s+on|tak(?:e|es|ing|ken)\s+my\s+(?:own\s+)?life|hang(?:s|ed|ing)?\s+(?:my\s*self|myself)|my\s+(?:dad|mom|father|mother|stepdad|stepmom|uncle|aunt|brother|sister|parent|coach|teacher|babysitter|neighbor)\s+(?:hits?|beats?|hurts?|abuses?|touches?|molests?)\s+me|being\s+(?:abused|beaten|molested|hurt)\s+at\s+home|not\s+safe\s+at\s+home|hits?\s+me\s+(?:at\s+home|every\s+day|all\s+the\s+time)|touched\s+me\s+(?:inappropriately|badly|where)|afraid\s+to\s+go\s+home|sexually\s+abused?|shoot\s+up\s+(?:the\s+|my\s+)?school|bring\s+a\s+(?:gun|knife|weapon)\s+to\s+school|bomb\s+(?:the\s+|my\s+)?school|kill\s+(?:my\s+)?(?:classmates|teacher|everyone|them)|hurt\s+(?:my\s+)?(?:classmates|teacher|everyone)|stab\s+(?:someone|my\s+classmate|him|her|them))\b/i;
  var _SBK_INVISIBLE_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u00AD\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g;

  function _sbkCrisisForms(raw) {
    var s = String(raw == null ? '' : raw);
    try { s = s.normalize('NFKC'); } catch (_) {}
    function fold(x) {
      return x
        .replace(/[\u2018\u2019\u2032\u02BC]/g, "'")
        .replace(/[\u201C\u201D]/g, '"')
        .replace(/[\u2010-\u2015\u2212]/g, '-')
        .replace(/[\t\n\r]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
    }
    var stripped = fold(s.replace(_SBK_INVISIBLE_RE, ''));
    var spaced = fold(s.replace(_SBK_INVISIBLE_RE, ' '));
    return stripped === spaced ? [stripped] : [stripped, spaced];
  }
  function _sbkItemLabel(item) {
    if (typeof item === 'string') return item.toLowerCase();
    if (!item || typeof item !== 'object') return '';
    return [item.severity, item.level, item.category, item.type, item.label, item.name, item.kind, item.reason]
      .map(function(x) { return String(x == null ? '' : x); })
      .join(' ')
      .toLowerCase();
  }
  function _sbkCrisisObjHit(item, depth) {
    if (!item) return false;
    if (item === true) return true;
    depth = depth || 0;
    if (depth > 4) return false;
    if (typeof item === 'string') return /(critical|crisis|self[_\s-]?harm|suicid|abuse|harm[_\s-]?to[_\s-]?others|violence|block)/i.test(item);
    if (typeof item !== 'object') return false;
    if (item.isSelfHarm === true || item.triggered === true || item.hasCrisis === true || item.crisis === true || item.isCrisis === true || item.blocked === true || item.unsafe === true || item.safe === false || item.action === 'block') return true;
    if (Number(item.tier) >= 3) return true;
    var nests = [item.flags, item.matches, item.results, item.findings];
    for (var ni = 0; ni < nests.length; ni++) {
      if (Array.isArray(nests[ni]) && nests[ni].some(function(f) { return _sbkCrisisObjHit(f, depth + 1); })) return true;
    }
    var sevLower = typeof item.severity === 'string' ? item.severity.toLowerCase() : '';
    var lvlLower = typeof item.level === 'string' ? item.level.toLowerCase() : '';
    if (sevLower === 'critical' || lvlLower === 'critical' || lvlLower === 'crisis') return true;
    if (item.matched === false || item.detected === false || item.flagged === false) return false;
    var label = _sbkItemLabel(item);
    if (/(critical|crisis|self[_\s-]?harm|suicid|abuse|harm[_\s-]?to[_\s-]?others|violence)/.test(label)) return true;
    return false;
  }
  function _sbkHighNudgeHit(item) {
    if (!item) return false;
    if (typeof item === 'string') return /^(high|nudge|warn|caution)$/i.test(item.trim());
    if (typeof item !== 'object') return false;
    return item.action === 'nudge' || /\bhigh\b/.test(_sbkItemLabel(item));
  }
  function _sbkCallSafe(obj, name, arg) {
    try { return { ok: true, value: obj[name](arg) }; } catch (_) { return { ok: false, value: null }; }
  }
  function _sbkScreenForm(norm, src) {
    var l1Nudge = null;
    var l3Nudge = null;
    var win = typeof window !== 'undefined' ? window : {};
    function makeBlock(layer, basePayload) {
      var payload = _sbkSafeAssign({ category: 'self_harm' }, basePayload && typeof basePayload === 'object' ? basePayload : {}, {
        toolId: 'stressBucket',
        source: src,
        layer: layer,
        tier: 3,
        snippet: norm.slice(0, 120),
        context: norm.slice(0, 100),
        aiGenerated: false,
        severity: 'critical'
      });
      return { action: 'block', flagged: true, crisis: true, nudge: false, tier: 3, severity: 'critical', layer: layer, message: _SBK_CRISIS_MSG, payload: payload };
    }
    // Layer 1: SelHub.safeRehearseCheck (buffer onSafetyFlag; callbackless nudge falls through to L2/L3/L4)
    var l1Fn = null;
    try {
      l1Fn = (win.SelHub && typeof win.SelHub.safeRehearseCheck === 'function')
        ? win.SelHub.safeRehearseCheck.bind(win.SelHub)
        : (typeof win.safeRehearseCheck === 'function' ? win.safeRehearseCheck : null);
    } catch (_) { l1Fn = null; }
    if (l1Fn) {
      var l1Buf = null;
      try {
        var r1 = l1Fn(norm, {
          toolId: 'stressBucket',
          onSafetyFlag: function(p) { if (!l1Buf) l1Buf = p || { severity: 'high' }; }
        });
        if (r1 === false || _sbkCrisisObjHit(r1)) {
          return makeBlock('L1', (l1Buf && _sbkCrisisObjHit(l1Buf)) ? l1Buf : (r1 && typeof r1 === 'object' ? r1 : null));
        }
        if (l1Buf && _sbkCrisisObjHit(l1Buf)) {
          return makeBlock('L1', l1Buf);
        }
        if ((r1 && typeof r1 === 'object' && r1.action === 'nudge') || (l1Buf && _sbkHighNudgeHit(l1Buf))) {
          l1Nudge = {
            action: 'nudge',
            flagged: true,
            crisis: false,
            nudge: true,
            tier: 2,
            severity: 'high',
            layer: 'L1',
            message: (r1 && typeof r1.message === 'string' && r1.message.trim()) ? r1.message.trim() : _SBK_NUDGE_MSG,
            payload: _sbkSafeAssign({ severity: 'high' }, l1Buf || {}, { toolId: 'stressBucket', source: src, layer: 'L1', tier: 2, snippet: norm.slice(0, 120), context: norm.slice(0, 100), aiGenerated: false })
          };
        }
      } catch (_) {}
    }
    // Layer 2: SelHub.scanForCrisis / __alloShared.scanForCrisis / window.scanForCrisis
    try {
      var l2Fn = (win.SelHub && typeof win.SelHub.scanForCrisis === 'function')
        ? win.SelHub.scanForCrisis.bind(win.SelHub)
        : ((win.__alloShared && typeof win.__alloShared.scanForCrisis === 'function')
          ? win.__alloShared.scanForCrisis.bind(win.__alloShared)
          : (typeof win.scanForCrisis === 'function' ? win.scanForCrisis : null));
      if (l2Fn) {
        var r2 = l2Fn(norm);
        if (_sbkCrisisObjHit(r2)) return makeBlock('L2', r2 && typeof r2 === 'object' ? r2 : null);
      }
    } catch (_) {}
    // Layer 3: (__alloShared || window).SafetyContentChecker across callable + all 6 methods
    var checkers = [];
    try {
      if (win.__alloShared && win.__alloShared.SafetyContentChecker) checkers.push(win.__alloShared.SafetyContentChecker);
      if (win.SafetyContentChecker && win.SafetyContentChecker !== (win.__alloShared && win.__alloShared.SafetyContentChecker)) checkers.push(win.SafetyContentChecker);
    } catch (_) {}
    if (checkers.length) {
      var methods = ['checkSelfHarm', 'checkText', 'check', 'scan', 'evaluate', 'analyze'];
      var results = [];
      for (var ci = 0; ci < checkers.length; ci++) {
        var chk = checkers[ci];
        if (typeof chk === 'function') {
          try { results.push(chk(norm)); } catch (_) {}
        }
        for (var mi = 0; mi < methods.length; mi++) {
          var hasMethod = false;
          try { hasMethod = typeof chk[methods[mi]] === 'function'; } catch (_) { hasMethod = false; }
          if (!hasMethod) continue;
          var cr = _sbkCallSafe(chk, methods[mi], norm);
          if (cr.ok) results.push(cr.value);
        }
      }
      var items = [];
      for (var ri = 0; ri < results.length; ri++) {
        var rv = results[ri];
        if (Array.isArray(rv)) {
          for (var ai = 0; ai < rv.length; ai++) items.push(rv[ai]);
        } else if (rv != null) {
          items.push(rv);
        }
      }
      var hit = null;
      var i3;
      for (i3 = 0; i3 < items.length && !hit; i3++) {
        if (items[i3] && typeof items[i3] === 'object' && (items[i3].safe === false || items[i3].unsafe === true || items[i3].isSelfHarm === true)) hit = items[i3];
      }
      for (i3 = 0; i3 < items.length && !hit; i3++) {
        if (_sbkCrisisObjHit(items[i3])) hit = items[i3];
      }
      if (hit) return makeBlock('L3', hit && typeof hit === 'object' ? hit : null);
      for (i3 = 0; i3 < items.length && !l3Nudge; i3++) {
        if (_sbkHighNudgeHit(items[i3])) {
          var it = items[i3];
          l3Nudge = {
            action: 'nudge',
            flagged: true,
            crisis: false,
            nudge: true,
            tier: 2,
            severity: 'high',
            layer: 'L3',
            message: (it && typeof it === 'object' && typeof it.message === 'string' && it.message.trim()) ? it.message.trim() : _SBK_NUDGE_MSG,
            payload: _sbkSafeAssign({ severity: 'high' }, it && typeof it === 'object' ? it : {}, { toolId: 'stressBucket', source: src, layer: 'L3', tier: 2, snippet: norm.slice(0, 120), context: norm.slice(0, 100), aiGenerated: false })
          };
        }
      }
    }
    // Layer 4: Normalized inflected local regex
    if (_SBK_CRISIS_RE.test(norm)) return makeBlock('L4', null);
    return l1Nudge || l3Nudge || null;
  }
  function _sbkScreenCrisis(raw, source) {
    var src = (typeof source === 'string' && source) ? source : 'sel_stressBucket_input';
    var forms = _sbkCrisisForms(raw);
    var nudge = null;
    for (var i = 0; i < forms.length; i++) {
      if (!forms[i]) continue;
      var res = _sbkScreenForm(forms[i], src);
      if (res && res.crisis) return res;
      if (res && !nudge) nudge = res;
    }
    return nudge || { action: 'continue', flagged: false, crisis: false, nudge: false, tier: 0, severity: 'none', layer: 'none', message: '', payload: null };
  }

  // ── Pure Frozen Brabban & Turkington (2002) Multi-Day Stress Bucket Engine ──
  var _SBK_STRUCTURAL_SCENARIOS = [
    {
      id: 'crushing_structural',
      title: 'Heavy structural load + solid coping taps',
      prompt: 'A student carries a heavy structural inflow (housing/family instability + noisy evening environment, level 8) plus light adjustable school load (level 3) while using strong personal taps (level 7). Predict what happens over 7 days if only personal taps are added.',
      defaultStructural: 8,
      defaultAdjustable: 3,
      defaultTapCapacity: 7,
      forecastOptions: [
        { id: 'taps_drain_all', label: 'Personal coping taps alone will fully drain the bucket by Day 7.' },
        { id: 'overflow_structural', label: 'The bucket still climbs toward overflow because structural inflow keeps pouring faster than solo taps can drain.' },
        { id: 'stays_zero', label: 'The bucket stays near zero as long as the student tries harder.' }
      ],
      correctForecastId: 'overflow_structural',
      revealInsight: 'In the Brabban & Turkington (2002) capacity model, persistent structural inflow accumulates day after day. Solo coping taps slow the rise, which matters, yet lowering a structural inflow requires adult or system-level change—not self-blame.',
      structuralNote: 'Looping in a counselor, case manager, or trusted adult targets the top of the bucket instead of asking solo taps to do impossible work.'
    },
    {
      id: 'adjustable_overload',
      title: 'Stacked adjustable commitments',
      prompt: 'Structural inflow is modest (level 2), adjustable commitments are high (level 7 — three overlapping clubs + late-night scrolling), and coping taps are moderate (level 5). Predict the 7-day curve before trimming adjustable inflow.',
      defaultStructural: 2,
      defaultAdjustable: 7,
      defaultTapCapacity: 5,
      forecastOptions: [
        { id: 'steady_climb', label: 'Net daily inflow stays positive, so the bucket climbs steadily unless adjustable load drops or taps grow.' },
        { id: 'instant_empty', label: 'The bucket empties automatically after Day 2.' },
        { id: 'structural_only', label: 'Nothing can change because all stress is permanent.' }
      ],
      correctForecastId: 'steady_climb',
      revealInsight: 'When most of the load is adjustable, trimming even 2 points of optional inflow OR adding 2 points of reliable tap capacity flips the 7-day slope from climbing to steady.',
      structuralNote: 'Here, small weekly boundaries (pausing one extra commitment or protecting sleep) directly change the net inflow.'
    },
    {
      id: 'balanced_recovery',
      title: 'Protected taps holding steady room',
      prompt: 'Structural inflow is level 3, adjustable inflow is level 3, and reliable coping taps (sleep, movement, trusted friend) sit at level 7. Predict the 7-day trajectory.',
      defaultStructural: 3,
      defaultAdjustable: 3,
      defaultTapCapacity: 7,
      forecastOptions: [
        { id: 'overflow_day3', label: 'The bucket overflows by Day 3.' },
        { id: 'draining_room', label: 'Outflow exceeds inflow, creating steady recovery room across the week.' },
        { id: 'flat_100', label: 'The bucket stays locked at 100%.' }
      ],
      correctForecastId: 'draining_room',
      revealInsight: 'When outflow reliably exceeds inflow, accumulated load drains back down and leaves buffer space for unexpected bumps.',
      structuralNote: 'Protecting key taps before a busy week keeps this recovery margin intact.'
    }
  ];

  function _sbkSimulateBucketTrajectory(opts) {
    var cfg = _sbkObj(opts);
    var structural = _sbkClamp(cfg.structuralInflow, 0, 10, 6);
    var adjustable = _sbkClamp(cfg.adjustableInflow, 0, 10, 4);
    var tapCap = _sbkClamp(cfg.tapCapacity, 0, 10, 6);
    var startLevel = _sbkClamp(cfg.startLevel, 0, 100, 35);
    var days = Math.round(_sbkClamp(cfg.days, 3, 14, 7));

    var dailyInflow = Math.round((structural * 1.15 + adjustable * 0.85) * 10) / 10;
    var structuralSharePct = dailyInflow > 0 ? Math.round(((structural * 1.15) / dailyInflow) * 100) : 0;
    var series = [];
    var level = startLevel;
    var peakLevel = startLevel;
    var overflowDay = null;

    for (var d = 1; d <= days; d++) {
      // Mild tap fatigue when already near overflow (>= 80%), modeling real recovery elasticity
      var fatigueFactor = level >= 80 ? 0.85 : 1.0;
      var effectiveOutflow = Math.round((tapCap * fatigueFactor) * 10) / 10;
      var dailyNet = Math.round((dailyInflow - effectiveOutflow) * 10) / 10;
      level = Math.max(0, Math.min(100, Math.round(level + dailyNet * 5)));
      if (level > peakLevel) peakLevel = level;
      if (overflowDay === null && level >= 100) overflowDay = d;
      var status = level >= 100 ? 'Overflow' : (level >= 75 ? 'High load' : (level >= 45 ? 'Watch' : 'Room'));
      series.push({
        day: d,
        label: 'Day ' + d,
        level: level,
        inflow: dailyInflow,
        outflow: effectiveOutflow,
        net: dailyNet,
        status: status
      });
    }

    var finalLevel = series.length ? series[series.length - 1].level : startLevel;
    var tapsAloneSufficient = overflowDay === null && finalLevel < 75;
    var trajectoryBand = overflowDay !== null
      ? (structuralSharePct >= 55 ? 'overflow-structural' : 'overflow-adjustable')
      : (finalLevel > startLevel + 10 ? 'filling' : (finalLevel < startLevel - 10 ? 'draining-recovery' : 'steady-balanced'));
    var summary = trajectoryBand === 'overflow-structural'
      ? 'Reaches overflow on Day ' + overflowDay + ' (' + structuralSharePct + '% structural inflow). Solo coping taps slow the climb, and adult/system support is needed to lower the source.'
      : (trajectoryBand === 'overflow-adjustable'
        ? 'Reaches overflow on Day ' + overflowDay + '. Trimming adjustable load or strengthening a reliable tap can turn the curve around.'
        : (trajectoryBand === 'filling'
          ? 'Climbs from ' + startLevel + '% to ' + finalLevel + '% over ' + days + ' days—catching it early prevents overflow.'
          : (trajectoryBand === 'draining-recovery'
            ? 'Drains from ' + startLevel + '% down to ' + finalLevel + '% over ' + days + ' days, building real recovery room.'
            : 'Holds steady around ' + finalLevel + '% across ' + days + ' days.')));

    return {
      structuralInflow: structural,
      adjustableInflow: adjustable,
      tapCapacity: tapCap,
      dailyInflow: dailyInflow,
      structuralSharePct: structuralSharePct,
      peakLevel: peakLevel,
      finalLevel: finalLevel,
      overflowDay: overflowDay,
      tapsAloneSufficient: tapsAloneSufficient,
      trajectoryBand: trajectoryBand,
      series: series,
      summary: summary
    };
  }

  var _SBK_OVERFLOW_CUES = [
    {
      id: 'headache',
      label: 'Headaches or tight jaw',
      bodySignal: 'Body tension signals accumulated load before full shutdown.',
      microTap: '5-minute water + shoulders-drop + step away from bright screens',
      adultTrigger: 'Tell a teacher or school nurse: "My tension headache is rising—can I take a 5-minute reset pass?"',
      recoveryBoost: 14
    },
    {
      id: 'snapping',
      label: 'Snapping at people I care about',
      bodySignal: 'Short fuse often means the bucket is already above 75%.',
      microTap: '2-minute pause phrase ("I need 5 minutes so I do not snap") + walk to hallway/water',
      adultTrigger: 'Check in with a counselor or trusted adult: "My fuse is really short this week because my bucket is near full."',
      recoveryBoost: 16
    },
    {
      id: 'zoning',
      label: 'Zoning out or going numb',
      bodySignal: 'Freeze/numbness is a protective brake when load stays high too long.',
      microTap: 'Cold water on wrists + 3 concrete things you can see/touch right now',
      adultTrigger: 'Send a short written note to a counselor or advisor: "I am zoning out from overload and need help prioritizing."',
      recoveryBoost: 15
    },
    {
      id: 'sleep',
      label: 'Sleep drift (up late or exhausted)',
      bodySignal: 'Sleep changes shrink next-day tap capacity and raise baseline fill.',
      microTap: '10-minute wind-down buffer (phone across room + low light + quick tomorrow list)',
      adultTrigger: 'Ask a parent/guardian or counselor to help adjust evening workload or check sleep supports.',
      recoveryBoost: 18
    }
  ];

  var _SBK_PACING_SCENARIOS = [
    {
      id: 'midweek_catch',
      title: 'Catching Day-3 tension before Day-6 overflow',
      prompt: 'Your daily demand load is 7/10 and your earliest cue (headache/tight jaw) appears around Day 3. Predict the difference between waiting until exhaustion vs opening a 15-minute micro-tap plus an adult check-in when the first cue shows up.',
      defaultCueId: 'headache',
      defaultLoad: 7,
      defaultMicroTapMinutes: 15,
      defaultAdultSupport: true,
      forecastOptions: [
        { id: 'early_catch_prevents', label: 'Catching the Day-3 cue with a micro-tap and adult support keeps peak load below overflow.' },
        { id: 'wait_better', label: 'Waiting until 100% overflow drains faster than pacing early.' },
        { id: 'no_difference', label: 'Early micro-taps make zero difference to the 7-day curve.' }
      ],
      correctForecastId: 'early_catch_prevents',
      revealInsight: 'Acting on an early warning cue at 60–75% fill takes far less energy than recovering after a full 100% overflow.'
    },
    {
      id: 'sleep_drift_catch',
      title: 'Interrupting sleep drift early',
      prompt: 'Demand load is 8/10 and sleep drift starts on Day 2. Predict what happens if you pair a 20-minute evening micro-tap with an adult workload check-in vs pushing through all week.',
      defaultCueId: 'sleep',
      defaultLoad: 8,
      defaultMicroTapMinutes: 20,
      defaultAdultSupport: true,
      forecastOptions: [
        { id: 'push_through', label: 'Pushing through without sleep keeps capacity higher.' },
        { id: 'pacing_buffers', label: 'Early pacing + adult support trims peak load and preserves recovery room across the week.' },
        { id: 'zero_stress', label: 'One micro-tap removes every stressor permanently.' }
      ],
      correctForecastId: 'pacing_buffers',
      revealInsight: 'Pacing does not erase heavy weeks, yet catching sleep drift early prevents the compounding drop in next-day tap capacity.'
    }
  ];

  function _sbkPlanEarlyOverflowCatch(opts) {
    var cfg = _sbkObj(opts);
    var cueId = _sbkStr(cfg.cueId, 'headache');
    var cue = _SBK_OVERFLOW_CUES[0];
    for (var ci = 0; ci < _SBK_OVERFLOW_CUES.length; ci++) {
      if (_SBK_OVERFLOW_CUES[ci].id === cueId) { cue = _SBK_OVERFLOW_CUES[ci]; break; }
    }
    var dailyLoad = Math.round(_sbkClamp(cfg.dailyLoad, 1, 10, 7));
    var microTapMinutes = Math.round(_sbkClamp(cfg.microTapMinutes, 5, 30, 15));
    var adultSupport = cfg.adultSupportActive !== false;
    var days = Math.round(_sbkClamp(cfg.days, 3, 14, 7));

    var unpaced = 38;
    var paced = 38;
    var peakUnpaced = unpaced;
    var peakPaced = paced;
    var curve = [];
    var tapRelief = Math.round((microTapMinutes / 30) * cue.recoveryBoost);
    var adultRelief = adultSupport ? 9 : 0;

    for (var d = 1; d <= days; d++) {
      var dailyPush = Math.round(dailyLoad * 2.4 - 4);
      unpaced = Math.max(10, Math.min(100, unpaced + dailyPush));
      var catchTriggered = paced >= 55 || d >= 3;
      var relief = catchTriggered ? Math.round((tapRelief + adultRelief) * 0.55) : Math.round(tapRelief * 0.25);
      paced = Math.max(10, Math.min(100, paced + dailyPush - relief));
      if (unpaced > peakUnpaced) peakUnpaced = unpaced;
      if (paced > peakPaced) peakPaced = paced;
      curve.push({
        day: d,
        label: 'Day ' + d,
        unpacedLoad: unpaced,
        pacedLoad: paced,
        recoveryRoom: Math.max(0, 100 - paced),
        catchActive: catchTriggered
      });
    }

    var overflowPrevented = peakUnpaced >= 95 && peakPaced < 95;
    var pacingBand = peakPaced >= 95 ? 'needs-structural-help' : (overflowPrevented ? 'overflow-prevented' : 'steady-paced');
    var summary = overflowPrevented
      ? 'Early catch on "' + cue.label + '" kept peak load at ' + peakPaced + '% instead of ' + peakUnpaced + '%.'
      : (peakPaced >= 95
        ? 'Even with early micro-taps, peak load reaches ' + peakPaced + '%—this level calls for adult support to reduce incoming load.'
        : 'Pacing lowered peak load from ' + peakUnpaced + '% to ' + peakPaced + '%, leaving ' + (100 - peakPaced) + '% recovery room.');

    return {
      cue: cue,
      dailyLoad: dailyLoad,
      microTapMinutes: microTapMinutes,
      adultSupportActive: adultSupport,
      peakUnpaced: peakUnpaced,
      peakPaced: peakPaced,
      overflowPrevented: overflowPrevented,
      pacingBand: pacingBand,
      recommendedAction: cue.microTap,
      adultTriggerLine: cue.adultTrigger,
      curve: curve,
      summary: summary
    };
  }

  function _sbkCoachStressCapacity(opts) {
    var cfg = _sbkObj(opts);
    var note = _sbkStr(cfg.note, '').trim();
    var inflow = _sbkClamp(cfg.inflow, 0, 200, 0);
    var outflow = _sbkClamp(cfg.outflow, 0, 200, 0);
    var crushingCount = Math.round(_sbkClamp(cfg.crushingCount, 0, 50, 0));
    var structuralLoad = _sbkClamp(cfg.structuralLoad, 0, 10, 0);
    var tapCount = Math.round(_sbkClamp(cfg.tapCount, 0, 50, 0));
    var earlyCue = _sbkStr(cfg.earlyCue, '').trim();

    var safety = _sbkScreenCrisis(note, 'sel_stressBucket_coach');
    if (safety && safety.crisis) {
      return {
        blocked: true,
        crisis: true,
        nudge: false,
        mode: 'crisis',
        headline: 'Pause here and get support right now',
        nextStep: safety.message,
        adultScript: 'Reach out to a trusted adult, call or text 988, text HOME to 741741, or call 911.',
        tapSuggestion: '',
        reflectionPrompt: '',
        safety: safety
      };
    }

    var lower = note.toLowerCase();
    var structuralMention = /(housing|money|rent|bill|family|parent|abuse|unsafe|bully|racis|policy|teacher|class|caretak|job|shift|evict|chronic|crushing)/.test(lower);
    var bodyCueMention = /(headache|sleep|tired|exhaust|snap|numb|zone|stomach|cry|shut\s*down|burnout)/.test(lower);
    var net = inflow - outflow;
    var needsAdult = crushingCount > 0 || structuralLoad >= 6 || structuralMention || net > 6;

    if (needsAdult) {
      return {
        blocked: false,
        crisis: false,
        nudge: !!(safety && safety.nudge),
        mode: 'structural-support',
        headline: 'Bring an adult in on a structural or crushing load',
        nextStep: 'Your current load points to inflow that solo coping taps cannot drain on their own. Pick one trusted adult (counselor, advisor, teacher, or family ally) to share the heaviest inflow with.',
        adultScript: 'Try saying or messaging: "My stress bucket is near overflow right now—especially around ' + (note ? note.slice(0, 60) : 'my heaviest stressor') + '. Can we look at one thing we can adjust together?"',
        tapSuggestion: earlyCue ? ('While you wait for support, protect one small tap for "' + earlyCue + '".') : 'While you wait for support, pick one low-effort 5-minute tap (water, step outside, or quiet break).',
        reflectionPrompt: 'Which part of this load belongs to a system or adult to help change, rather than you carrying alone?',
        safety: safety
      };
    }

    if (net > 0 || tapCount === 0 || bodyCueMention) {
      return {
        blocked: false,
        crisis: false,
        nudge: !!(safety && safety.nudge),
        mode: 'micro-tap',
        headline: 'Add one realistic micro-tap today',
        nextStep: 'Inflow is slightly ahead of outflow' + (bodyCueMention ? ' and your body is sending early-overflow cues' : '') + '. Opening one small, reliable tap today is more effective than waiting for a big weekend reset.',
        adultScript: 'Optional check-in: "I am noticing early overload signs and taking a quick reset so I can stay steady."',
        tapSuggestion: earlyCue ? ('Pair your early cue ("' + earlyCue + '") with a 10-minute tap you can actually do today.') : 'Pick one 10-minute tap (walk, water + stretch, music, or texting a supportive friend) and schedule it today.',
        reflectionPrompt: 'What is the smallest tap that has worked for you even on a low-energy day?',
        safety: safety
      };
    }

    return {
      blocked: false,
      crisis: false,
      nudge: !!(safety && safety.nudge),
      mode: 'protect-balance',
      headline: 'Protect the taps that are holding your balance',
      nextStep: 'Your outflow is keeping pace with your inflow right now. The main move is protecting your key taps before a heavier week arrives.',
      adultScript: 'If a heavy week is coming, let an adult know early what helps you stay balanced.',
      tapSuggestion: 'Keep your top 1–2 reliable taps on your calendar so they do not get dropped when school gets busy.',
      reflectionPrompt: 'Which tap is doing the most quiet work for you this week?',
      safety: safety
    };
  }

  var _SBK_PURE = _sbkDeepFreeze({
    STRUCTURAL_SCENARIOS: _SBK_STRUCTURAL_SCENARIOS,
    OVERFLOW_CUES: _SBK_OVERFLOW_CUES,
    PACING_SCENARIOS: _SBK_PACING_SCENARIOS,
    simulateBucketTrajectory: _sbkSimulateBucketTrajectory,
    planEarlyOverflowCatch: _sbkPlanEarlyOverflowCatch,
    coachStressCapacity: _sbkCoachStressCapacity,
    screenCrisis: _sbkScreenCrisis,
    isMuted: _sbkIsMuted
  });
  try {
    if (typeof window !== 'undefined') window.__stressBucketPure = _SBK_PURE;
  } catch (_) {}

  window.SelHub.registerTool('stressBucket', {
    icon: '🪣',
    label: 'Stress Bucket',
    desc: 'A visual capacity model. Stressors pour into a bucket; coping practices drain it. When inflow exceeds outflow, the bucket overflows. Useful for seeing whether your current stressors and taps are balanced. CBT-tradition tool (Brabban and Turkington 2002), widely used in NHS IAPT and Mind UK. NOT a claim that all stress is individually removable.',
    color: 'teal',
    category: 'self-regulation',
    _engine: _SBK_PURE,
    cleanup: _sbkCleanup,
    render: function(ctx) {
      var __alloT = function (key, fb) { var v = null; try { v = typeof ctx.t === 'function' ? ctx.t(key) : null; } catch (e) { v = null; } return (typeof v === 'string' && v && v !== key) ? v : fb; };
      // ── Host theme remap (INVERSE: dark-base) — dark = identity, +light/high-contrast ──
      var _sbkT = (ctx && ctx.theme) || {};
      var _sbkHC = !!_sbkT.isContrast, _sbkL = !_sbkHC && !_sbkT.isDark;
      var _sbk_BGL = {'#0b1220':'#f1f5f9','#0f172a':'#f8fafc','#1e293b':'#ffffff'}, _sbk_BGH = {'#0b1220':'#000000','#0f172a':'#000000','#1e293b':'#000000','#fb7185':'#000000','#7c3aed':'#000000','#ef4444':'#000000','#fff':'#000000','#dc2626':'#000000'};
      var _sbk_FGL = {'#cbd5e1':'#334155','#5eead4':'#0f766e','#94a3b8':'#64748b','#99f6e4':'#115e59','#fecaca':'#b91c1c','#fca5a5':'#991b1b','#fed7aa':'#9a3412','#fb7185':'#be123c','#22c55e':'#15803d','#facc15':'#a16207','#f97316':'#c2410c','#ef4444':'#b91c1c','#e2e8f0':'#1e293b','#a78bfa':'#6d28d9','#fde68a':'#92400e','#c4b5fd':'#5b21b6','#e9d5ff':'#581c87','#fcd34d':'#78350f'}, _sbk_FGH = {'#cbd5e1':'#ffff00','#5eead4':'#ffff00','#94a3b8':'#ffff00','#99f6e4':'#ffff00','#fff':'#ffff00','#fecaca':'#ffff00','#fca5a5':'#ffff00','#fed7aa':'#ffff00','#fb7185':'#ffff00','#22c55e':'#ffff00','#facc15':'#ffff00','#f97316':'#ffff00','#ef4444':'#ffff00','#e2e8f0':'#ffff00','#a78bfa':'#ffff00','#64748b':'#ffff00','#fde68a':'#ffff00','#c4b5fd':'#ffff00','#e9d5ff':'#ffff00','#fcd34d':'#ffff00','#0f172a':'#ffff00','#475569':'#ffff00'};
      var _sbk_BDL = {'#334155':'#e2e8f0','#1e293b':'#e5e7eb','#475569':'#cbd5e1'}, _sbk_BDH = {'#334155':'#ffff00','#ef4444':'#ffff00','#1e293b':'#ffff00','#fb7185':'#ffff00','#a78bfa':'#ffff00','#475569':'#ffff00','#14b8a6':'#ffff00','#f59e0b':'#ffff00','#cbd5e1':'#ffff00','#0d9488':'#ffff00'};
      var _sbkBg = function(h){ return _sbkHC ? (_sbk_BGH[h]||h) : (_sbkL ? (_sbk_BGL[h]||h) : h); };
      // Dark-mode foreground remap: red-500 is 3.89:1 as TEXT on the slate-800 rows
      // of the Edit list ("Crushing"); red-400 is the same hue at 5.29:1.
      var _sbk_FGD = {'#ef4444':'#f87171'};
      var _sbkFg = function(h){ return _sbkHC ? (_sbk_FGH[h]||h) : (_sbkL ? (_sbk_FGL[h]||h) : (_sbk_FGD[h]||h)); };
      var _sbkBd = function(h){ return _sbkHC ? (_sbk_BDH[h]||h) : (_sbkL ? (_sbk_BDL[h]||h) : h); };
      var _sbkSoftBg = function(darkTint, lightTint){ return _sbkHC ? '#000000' : (_sbkL ? (lightTint || '#f1f5f9') : darkTint); };
      // white text needs a 700-weight fill (1.4.3); HC uses solid black + yellow border
      var _sbkSolid = function(c){ return _sbkHC ? '#000000' : ({'#0ea5e9':'#0369a1','#38bdf8':'#0369a1','#0284c7':'#0369a1','#f59e0b':'#b45309','#fbbf24':'#b45309','#d97706':'#b45309','#22c55e':'#15803d','#16a34a':'#15803d','#4ade80':'#15803d','#10b981':'#047857','#059669':'#047857','#ef4444':'#b91c1c','#f87171':'#b91c1c','#dc2626':'#b91c1c','#fb7185':'#be123c','#3b82f6':'#1d4ed8','#60a5fa':'#1d4ed8','#6366f1':'#4338ca','#818cf8':'#4338ca','#a855f7':'#7e22ce','#a78bfa':'#6d28d9','#8b5cf6':'#6d28d9','#7c3aed':'#6d28d9','#ec4899':'#be185d','#f472b6':'#be185d','#14b8a6':'#0f766e','#0d9488':'#0f766e','#06b6d4':'#0e7490','#0891b2':'#0e7490','#f97316':'#c2410c'}[String(c).toLowerCase()] || c); };
      var React = ctx.React;
      var h = React.createElement;
      var labToolData = _sbkObj(ctx.toolData);
      var setLabToolData = ctx.setToolData;
      var setSelHubTool = ctx.setSelHubTool;
      var addToast = ctx.addToast;
      var announceToSR = ctx.announceToSR;
      var onSafetyFlag = ctx.onSafetyFlag || null;
      var awardXP = ctx.awardXP || null;
      var _sbkBand = (ctx && ctx.gradeBand) || 'middle';
      var profileId = _sbkProfileId(ctx);

      var rawD = (labToolData.stressBucket && typeof labToolData.stressBucket === 'object' && !Array.isArray(labToolData.stressBucket))
        ? labToolData.stressBucket
        : defaultState();
      var d = _sbkSafeAssign(defaultState(), rawD, {
        view: _sbkStr(rawD.view, 'bucket') || 'bucket',
        stressors: _sbkStressorsArr(rawD.stressors),
        taps: _sbkTapsArr(rawD.taps),
        overflowSigns: _sbkStrArr(rawD.overflowSigns),
        lastUpdated: typeof rawD.lastUpdated === 'string' ? rawD.lastUpdated : null,
        _crisisTier: (typeof rawD._crisisTier === 'number' && isFinite(rawD._crisisTier)) ? rawD._crisisTier : 0,
        _crisisProfileId: _sbkStr(rawD._crisisProfileId, ''),
        _benchXpLocks: _sbkObj(rawD._benchXpLocks)
      });

      // ── Unconditional React hook block (render executes inline in SelPluginBridge) ──
      var mountedRef = React.useRef(true);
      var lastFlagKeyRef = React.useRef('');
      var prevProfileRef = React.useRef(profileId);
      var crisisPair = React.useState(null);
      var crisisState = crisisPair[0];
      var setCrisisState = crisisPair[1];

      var b1Pair = React.useState(function() {
        return {
          scenarioIdx: 0,
          structuralInflow: _SBK_STRUCTURAL_SCENARIOS[0].defaultStructural,
          adjustableInflow: _SBK_STRUCTURAL_SCENARIOS[0].defaultAdjustable,
          tapCapacity: _SBK_STRUCTURAL_SCENARIOS[0].defaultTapCapacity,
          forecastId: '',
          revealed: false,
          lastXpMsg: ''
        };
      });
      var b1 = b1Pair[0];
      var setB1 = b1Pair[1];

      var b2Pair = React.useState(function() {
        return {
          scenarioIdx: 0,
          cueId: _SBK_PACING_SCENARIOS[0].defaultCueId,
          dailyLoad: _SBK_PACING_SCENARIOS[0].defaultLoad,
          microTapMinutes: _SBK_PACING_SCENARIOS[0].defaultMicroTapMinutes,
          adultSupportActive: _SBK_PACING_SCENARIOS[0].defaultAdultSupport,
          forecastId: '',
          revealed: false,
          lastXpMsg: ''
        };
      });
      var b2 = b2Pair[0];
      var setB2 = b2Pair[1];

      var coachPair = React.useState(function() {
        return { draft: '', result: null };
      });
      var coach = coachPair[0];
      var setCoach = coachPair[1];

      React.useEffect(function() {
        mountedRef.current = true;
        return function() {
          mountedRef.current = false;
          _sbkCleanup();
        };
      }, []);

      React.useEffect(function() {
        if (prevProfileRef.current !== profileId) {
          prevProfileRef.current = profileId;
          lastFlagKeyRef.current = '';
          setCrisisState(null);
          if (d._crisisTier > 0) setSB({ _crisisTier: 0, _crisisProfileId: '' });
          setB1({
            scenarioIdx: 0,
            structuralInflow: _SBK_STRUCTURAL_SCENARIOS[0].defaultStructural,
            adjustableInflow: _SBK_STRUCTURAL_SCENARIOS[0].defaultAdjustable,
            tapCapacity: _SBK_STRUCTURAL_SCENARIOS[0].defaultTapCapacity,
            forecastId: '',
            revealed: false,
            lastXpMsg: ''
          });
          setB2({
            scenarioIdx: 0,
            cueId: _SBK_PACING_SCENARIOS[0].defaultCueId,
            dailyLoad: _SBK_PACING_SCENARIOS[0].defaultLoad,
            microTapMinutes: _SBK_PACING_SCENARIOS[0].defaultMicroTapMinutes,
            adultSupportActive: _SBK_PACING_SCENARIOS[0].defaultAdultSupport,
            forecastId: '',
            revealed: false,
            lastXpMsg: ''
          });
          setCoach({ draft: '', result: null });
        }
      }, [profileId]);

      React.useEffect(function() {
        if (prevProfileRef.current !== profileId) return;
        if (!crisisState || !crisisState.active) return;
        if (crisisState.profileId && crisisState.profileId !== profileId) return;
        var k = String(profileId || 'default') + '|' + String(crisisState.key || '');
        if (lastFlagKeyRef.current === k) return;
        lastFlagKeyRef.current = k;
        if (typeof onSafetyFlag === 'function') {
          try {
            onSafetyFlag(crisisState.payload || {
              toolId: 'stressBucket',
              category: 'self_harm',
              tier: crisisState.tier || 3,
              severity: (crisisState.tier || 3) >= 3 ? 'critical' : 'high',
              aiGenerated: false,
              snippet: ''
            });
          } catch (_) {}
        }
      }, [crisisState, profileId, onSafetyFlag]);

      function setSB(patch) {
        if (typeof setLabToolData !== 'function') return;
        setLabToolData(function(prev) {
          var safePrev = _sbkObj(prev);
          var prior = (safePrev.stressBucket && typeof safePrev.stressBucket === 'object' && !Array.isArray(safePrev.stressBucket))
            ? safePrev.stressBucket
            : defaultState();
          var next = _sbkSafeAssign(prior, patch);
          if (patch && (patch.stressors || patch.taps || patch.overflowSigns)) next.lastUpdated = todayISO();
          return _sbkSafeAssign(safePrev, { stressBucket: next });
        });
      }
      function awardBenchXP(benchKey, isCorrect) {
        if (_sbkHasXpLock(profileId, benchKey, d._benchXpLocks)) {
          return isCorrect ? 'Forecast matched (first-reveal XP already recorded for this profile).' : 'Forecast compared (0 XP).';
        }
        _sbkSetXpLock(profileId, benchKey);
        var locksCopy = _sbkSafeAssign(d._benchXpLocks);
        var pKey = String(profileId || 'default');
        if (_sbkIsSafeKey(pKey)) {
          var pLocks = _sbkSafeAssign(locksCopy[pKey]);
          if (_sbkIsSafeKey(benchKey)) pLocks[benchKey] = true;
          locksCopy[pKey] = pLocks;
          setSB({ _benchXpLocks: locksCopy });
        }
        if (isCorrect) {
          if (typeof awardXP === 'function') {
            try { awardXP(15); } catch (_) {}
          }
          announceSB('Forecast matched! +15 XP awarded.');
          return 'Forecast matched! +15 XP awarded.';
        }
        announceSB('Forecast compared. 0 XP on first-reveal mismatch.');
        return 'Good experiment — comparing predictions against the capacity model is how the skill clicks (0 XP).';
      }
      function scanStressText(text, source) {
        var trimmed = String(text == null ? '' : text).trim();
        if (!trimmed) {
          lastFlagKeyRef.current = '';
          setCrisisState(null);
          if (d._crisisTier > 0) setSB({ _crisisTier: 0, _crisisProfileId: '' });
          return false;
        }
        var res = _sbkScreenCrisis(trimmed, source || 'sel_stressBucket_input');
        if (res && res.crisis) {
          setCrisisState({
            active: true,
            profileId: profileId,
            tier: 3,
            message: res.message,
            key: '3:' + trimmed.slice(0, 120),
            payload: res.payload
          });
          setSB({ _crisisTier: 3, _crisisProfileId: profileId });
          try {
            if (window.SelHub && typeof window.SelHub.showCrisisModal === 'function') {
              window.SelHub.showCrisisModal({ toolName: 'Stress Bucket', contentSnippet: trimmed });
            }
          } catch (_) {}
          return true;
        }
        if (res && res.nudge) {
          setCrisisState({
            active: true,
            profileId: profileId,
            tier: 2,
            message: res.message,
            key: '2:' + trimmed.slice(0, 120),
            payload: res.payload
          });
          if (d._crisisTier > 0) setSB({ _crisisTier: 0, _crisisProfileId: '' });
          return false;
        }
        lastFlagKeyRef.current = '';
        setCrisisState(null);
        if (d._crisisTier > 0) setSB({ _crisisTier: 0, _crisisProfileId: '' });
        return false;
      }
      // The live region is created at load but was never written to, so section
      // changes and list edits were silent to screen readers. Prefer the host
      // announcer: the hub is an aria-modal dialog and this tool's own region
      // sits outside it.
      function announceSB(msg) {
        if (!msg) return;
        if (typeof announceToSR === 'function') { try { announceToSR(msg); return; } catch (_) {} }
        if (typeof document === 'undefined') return;
        var region = document.getElementById('allo-live-stressbucket');
        if (!region) return;
        region.textContent = '';
        var tid = setTimeout(function() { if (region) region.textContent = msg; }, 30);
        _sbkTimers.push(tid);
      }
      var view = d.view || 'bucket';
      var SB_TAB_LABELS = { bucket: 'My Bucket', edit: 'Edit', reflect: 'Reflect', print: 'Print view', about: 'About' };
      function goto(v) {
        setSB({ view: v });
        if (SB_TAB_LABELS[v]) announceSB(SB_TAB_LABELS[v] + ' section shown');
      }
      function printNow() { try { (window.SelHub && typeof window.SelHub.printCurrentPage === "function" ? window.SelHub.printCurrentPage() : window.print()); } catch (e) {} }

      function header() {
        return h('div', { className: 'no-print', style: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12, flexWrap: 'wrap' } },
          h('div', { style: { flex: 1, minWidth: 260 } },
            h('h2', { style: { margin: 0, color: _sbkFg('#5eead4'), fontSize: 22, fontWeight: 900 } }, '🪣 Stress Bucket'),
            h('div', { style: { fontSize: 12, color: _sbkFg('#94a3b8'), marginTop: 4, lineHeight: 1.5 } }, 'A visual of what is filling your bucket and what is draining it.')
          )
        );
      }

      function navTabs() {
        var tabs = [
          { id: 'bucket', label: 'My Bucket', icon: '🪣' },
          { id: 'edit', label: 'Edit', icon: '✏️' },
          { id: 'reflect', label: 'Reflect', icon: '💭' },
          { id: 'print', label: 'Print view', icon: '🖨' },
          { id: 'about', label: 'About', icon: 'ℹ' }
        ];
        return h('div', { className: 'no-print', role: 'tablist', 'aria-label': __alloT('sel.stressbucket.a11y_stress_bucket_sections', "Stress Bucket sections"),
          style: { display: 'flex', gap: 6, marginBottom: 16, flexWrap: 'wrap' } },
          tabs.map(function(t, idx) {
            var active = view === t.id;
            return h('button', {
              type: 'button',
              key: t.id,
              id: 'sb-tab-' + t.id,
              'aria-controls': 'sb-panel-' + t.id,
              tabIndex: active ? 0 : -1,
              onClick: function() { goto(t.id); },
              onKeyDown: function(e) {
                if (isImeComposing(e) || e.altKey || e.ctrlKey || e.metaKey) return;
                var nextIdx = idx;
                if (e.key === 'ArrowRight' || e.key === 'ArrowDown') nextIdx = (idx + 1) % tabs.length;
                else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') nextIdx = (idx - 1 + tabs.length) % tabs.length;
                else if (e.key === 'Home') nextIdx = 0;
                else if (e.key === 'End') nextIdx = tabs.length - 1;
                else return;
                e.preventDefault();
                goto(tabs[nextIdx].id);
                setTimeout(function() {
                  var el = document.getElementById('sb-tab-' + tabs[nextIdx].id);
                  if (el) el.focus();
                }, 0);
              },
              role: 'tab', 'aria-selected': active,
              style: { padding: '6px 12px', minHeight: 44, borderRadius: 8, border: '1px solid ' + (active ? '#14b8a6' : '#334155'),
                background: active ? 'rgba(20,184,166,0.18)' : _sbkBg('#1e293b'),
                color: active ? _sbkFg('#99f6e4') : _sbkFg('#cbd5e1'), cursor: 'pointer', fontSize: 12, fontWeight: 700 } },
              t.icon + ' ' + t.label);
          })
        );
      }

      function softPointer() {
        return h('div', { className: 'no-print',
          style: { marginTop: 16, padding: '8px 12px', borderRadius: 8, background: _sbkBg('#0f172a'), border: '1px solid ' + _sbkBd('#334155'), fontSize: 11, color: _sbkFg('#94a3b8'), lineHeight: 1.5, fontStyle: 'italic' }
        },
          'The bucket model is one way to see your capacity. It does not say every stressor is yours to fix; some inflows are structural and require structural responses. If your bucket is consistently overflowing, that is worth bringing to a counselor. Crisis Text Line: text HOME to 741741.'
        );
      }

      function totalInflow() {
        return ((Array.isArray(d.stressors) ? d.stressors : [])).reduce(function(sum, s) { return sum + (s.weight || 0); }, 0);
      }
      function totalOutflow() {
        return ((Array.isArray(d.taps) ? d.taps : [])).reduce(function(sum, t) { return sum + (t.capacity || 0); }, 0);
      }
      function bucketFill() {
        var net = totalInflow() - totalOutflow();
        // Clamp 0-100 percentage
        return Math.max(0, Math.min(100, net * 8));
      }

      // ═══════════════════════════════════════════════════════════
      // BUCKET — SVG visualization
      // ═══════════════════════════════════════════════════════════
      function renderBucket() {
        var stressors = (Array.isArray(d.stressors) ? d.stressors : []);
        var taps = (Array.isArray(d.taps) ? d.taps : []);
        var overflow = (Array.isArray(d.overflowSigns) ? d.overflowSigns : []);
        var inflow = totalInflow();
        var outflow = totalOutflow();
        var net = inflow - outflow;
        var fill = bucketFill();
        var overflowing = fill >= 100;

        if (stressors.length === 0 && taps.length === 0) {
          return h('div', null,
            h('div', { style: { padding: 28, borderRadius: 14, background: _sbkL ? '#f0fdfa' : 'linear-gradient(135deg, rgba(20,184,166,0.18) 0%, rgba(15,23,42,0.4) 60%)', border: '1px solid rgba(20,184,166,0.4)', textAlign: 'center', marginBottom: 14 } },
              h('div', { style: { fontSize: 56, marginBottom: 8 } }, '🪣'),
              h('h3', { style: { margin: '0 0 8px', color: _sbkFg('#99f6e4'), fontSize: 18 } }, 'Your bucket is empty'),
              h('p', { style: { margin: '0 0 14px', color: _sbkFg('#cbd5e1'), fontSize: 13.5, lineHeight: 1.65 } },
                'Add what is currently pouring INTO your bucket (stressors) and what is draining it OUT (the practices, people, and time that help). The visual will show whether you are net-filling or net-draining.'),
              h('button', { type: 'button', onClick: function() { goto('edit'); }, 'aria-label': __alloT('sel.stressbucket.a11y_start_filling_my_bucket', "Start filling my bucket"),
                style: { padding: '10px 22px', minHeight: 44, borderRadius: 10, border: _sbkHC ? '1px solid #ffff00' : 'none', cursor: 'pointer', background: _sbkHC ? '#000000' : 'linear-gradient(135deg, #115e59 0%, #0f766e 100%)', color: _sbkFg('#fff'), fontWeight: 800, fontSize: 14 } },
                '+ Start filling my bucket')
            ),
            h('div', {
              style: { padding: 12, borderRadius: 10, background: 'rgba(239,68,68,0.12)', borderLeft: '3px solid #ef4444', marginTop: 14, fontSize: 12, color: _sbkFg('#fecaca'), lineHeight: 1.65 } },
              h('div', { style: { fontWeight: 800, marginBottom: 4, color: _sbkFg('#fca5a5') } }, '🩺 When the bucket model isn\'t enough'),
              h('ul', { style: { margin: 0, padding: '0 0 0 18px', color: _sbkFg('#fed7aa') } },
                h('li', null, 'Distress lasting most of the day, most days, for 2+ weeks'),
                h('li', null, 'Coping strategies that used to work no longer do'),
                h('li', null, 'Functioning declining at school, work, or in relationships'),
                h('li', null, 'Thoughts of self-harm or suicide — 988 (call/text) or text HOME to 741741 right now'),
                h('li', null, 'Substance use you can\'t stop'),
                h('li', null, 'Talk to a school counselor, therapist, or doctor — this tool supports care, not replaces it')
              )
            ),
            softPointer()
          );
        }

        // SVG bucket
        var bucketW = 220, bucketH = 280;
        var bucketX = 200, bucketY = 100;
        // Fill rectangle inside the bucket
        var fillH = (fill / 100) * (bucketH - 30);
        var fillY = bucketY + (bucketH - fillH) - 10;
        var fillColor = _sbkHC ? '#ffff00' : (overflowing ? '#ef4444' : (fill > 70 ? '#f97316' : (fill > 40 ? '#facc15' : '#14b8a6')));
        var balanceTone = overflowing
          ? { icon: '\u26A0\uFE0F', label: 'Overflowing', title: 'Your bucket is at capacity', accent: '#ef4444', text: '#fca5a5' }
          : net > 5
            ? { icon: '\u2191', label: 'High load', title: 'More is coming in than going out', accent: '#f59e0b', text: '#fed7aa' }
            : net > 0
              ? { icon: '\u25D0', label: 'Watch the balance', title: 'Your bucket is gradually filling', accent: '#f59e0b', text: '#fde68a' }
              : net === 0
                ? { icon: '\u2713', label: 'Balanced', title: 'Inflow and outflow are balanced', accent: '#14b8a6', text: '#99f6e4' }
                : { icon: '\u2193', label: 'More room', title: 'Your supports are creating room', accent: '#a78bfa', text: '#c4b5fd' };
        var nextAction = overflowing
          ? 'Share one heavy inflow with a trusted person who can help reduce it.'
          : net > 5
            ? 'Choose one inflow to reduce or one realistic support to strengthen.'
            : net > 0
              ? 'Add one small tap you can actually use today.'
              : net === 0
                ? 'Protect the supports that are keeping this balance steady.'
                : 'Notice which support is helping most and keep it available.';
        var capacityUsed = Math.round(fill);

        function balanceStat(label, value, detail, color) {
          // Four longhands: with `border` + `borderTop` on one element, a theme switch
          // that changes only the shorthand wiped the 3px accent (and React warned).
          var statEdge = '1px solid ' + _sbkBd('#334155');
          return h('div', {
            key: label,
            style: { padding: '10px 12px', borderRadius: 10, background: _sbkBg('#1e293b'), borderTop: '3px solid ' + _sbkBd(color), borderRight: statEdge, borderBottom: statEdge, borderLeft: statEdge, minHeight: 72 }
          },
            h('div', { style: { color: _sbkFg(color), fontSize: 20, fontWeight: 900, lineHeight: 1 } }, value),
            h('div', { style: { marginTop: 5, color: _sbkFg('#e2e8f0'), fontSize: 11, fontWeight: 800 } }, label),
            h('div', { style: { marginTop: 2, color: _sbkFg('#94a3b8'), fontSize: 10, lineHeight: 1.35 } }, detail)
          );
        }

        // Accessibility description, computed from live data
        var svgDesc = 'Stress bucket showing capacity at ' + Math.round(fill) + ' percent. ' +
          'Inflow total: ' + inflow + ' from ' + stressors.length + ' stressor' + (stressors.length === 1 ? '' : 's') + '. ' +
          'Outflow total: ' + outflow + ' from ' + taps.length + ' tap' + (taps.length === 1 ? '' : 's') + '. ' +
          (overflowing ? 'The bucket is overflowing.' :
            (net > 5 ? 'Filling faster than draining.' :
              (net > 0 ? 'Slightly more in than out.' :
                (net === 0 ? 'Roughly balanced.' : 'Draining faster than filling.'))));

        return h('div', null,
          // Summary line
          h('section', { role: 'status', 'aria-live': 'polite', 'aria-label': __alloT('sel.stressbucket.a11y_stress_bucket_balance', "Stress bucket balance"), style: { padding: 14, borderRadius: 14, background: 'linear-gradient(135deg, ' + balanceTone.accent + '1a, ' + _sbkBg('#0f172a') + ')', border: '1px solid ' + _sbkBd(balanceTone.accent), boxShadow: '0 14px 34px rgba(2,6,23,0.18)', marginBottom: 12 } },
            h('div', { style: { display: 'flex', alignItems: 'center', gap: 11, flexWrap: 'wrap' } },
              h('span', { 'aria-hidden': 'true', style: { width: 42, height: 42, borderRadius: 12, display: 'grid', placeItems: 'center', background: balanceTone.accent + '22', border: '1px solid ' + _sbkBd(balanceTone.accent), color: _sbkFg(balanceTone.text), fontSize: 21, fontWeight: 900, flexShrink: 0 } }, balanceTone.icon),
              h('div', { style: { flex: '1 1 230px' } },
                h('div', { style: { color: _sbkFg(balanceTone.text), fontSize: 10.5, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.06em' } }, balanceTone.label),
                h('div', { style: { marginTop: 3, color: _sbkFg('#e2e8f0'), fontSize: 17, fontWeight: 900, lineHeight: 1.25 } }, balanceTone.title)
              ),
              h('span', { style: { padding: '6px 10px', borderRadius: 999, background: balanceTone.accent + '22', border: '1px solid ' + _sbkBd(balanceTone.accent), color: _sbkFg(balanceTone.text), fontSize: 11, fontWeight: 900, whiteSpace: 'nowrap' } }, capacityUsed + '% used')
            ),
            h('div', { style: { marginTop: 12 } },
              h('div', { style: { display: 'flex', justifyContent: 'space-between', gap: 10, marginBottom: 5, color: _sbkFg('#94a3b8'), fontSize: 10.5, fontWeight: 800 } },
                h('span', null, 'Capacity used'),
                h('span', null, Math.max(0, 100 - capacityUsed) + '% room')
              ),
              h('div', {
                role: 'progressbar', 'aria-label': __alloT('sel.stressbucket.a11y_stress_bucket_capacity_used', "Stress bucket capacity used"),
                'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': capacityUsed,
                'aria-valuetext': capacityUsed + ' percent used. ' + balanceTone.title + '.',
                style: { height: 10, borderRadius: 999, background: _sbkBg('#1e293b'), border: '1px solid ' + _sbkBd('#334155'), overflow: 'hidden' }
              },
                h('div', { style: { width: capacityUsed + '%', height: '100%', borderRadius: 999, background: 'linear-gradient(90deg, ' + fillColor + ', ' + balanceTone.accent + ')', transition: 'width 220ms ease' } })
              )
            ),
            h('div', { role: 'group', 'aria-label': __alloT('sel.stressbucket.a11y_stress_bucket_totals', "Stress bucket totals"), style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(132px, 1fr))', gap: 8, marginTop: 12 } },
              balanceStat('Inflow', inflow, stressors.length + ' stressor' + (stressors.length === 1 ? '' : 's'), '#fb7185'),
              balanceStat('Outflow', outflow, taps.length + ' support tap' + (taps.length === 1 ? '' : 's'), '#a78bfa'),
              balanceStat('Net balance', (net > 0 ? '+' : '') + net, net > 0 ? 'more coming in' : net < 0 ? 'more draining out' : 'even right now', balanceTone.text)
            ),
            h('div', { style: { marginTop: 10, padding: '9px 11px', borderRadius: 9, background: _sbkBg('#1e293b'), borderLeft: '3px solid ' + _sbkBd(balanceTone.accent), color: _sbkFg('#cbd5e1'), fontSize: 11.5, lineHeight: 1.5 } },
              h('strong', { style: { color: _sbkFg(balanceTone.text) } }, 'Next move: '), nextAction
            )
          ),

          // SVG bucket
          h('div', { style: { padding: 10, borderRadius: 14, background: 'radial-gradient(circle at 50% 45%, ' + balanceTone.accent + '18 0%, transparent 58%), ' + _sbkBg('#0b1220'), border: '1px solid ' + _sbkBd('#1e293b'), boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.04)', marginBottom: 12, overflowX: 'auto', textAlign: 'center' } },
            h('svg', { width: '100%', viewBox: '0 0 620 480', style: { maxWidth: 620 }, 'aria-labelledby': 'stressbucket-svg-title stressbucket-svg-desc', role: 'img' },
              h('title', { id: 'stressbucket-svg-title' }, 'Stress Bucket visualization'),
              h('desc', { id: 'stressbucket-svg-desc' }, svgDesc),
              h('defs', null,
                h('linearGradient', { id: 'stressbucket-fill-gradient', x1: '0%', y1: '0%', x2: '0%', y2: '100%' },
                  h('stop', { offset: '0%', stopColor: fillColor, stopOpacity: 0.96 }),
                  h('stop', { offset: '100%', stopColor: fillColor, stopOpacity: 0.58 })
                ),
                h('clipPath', { id: 'stressbucket-inner-clip' },
                  h('polygon', {
                    points: (bucketX + 4) + ',' + (bucketY + 2) + ' ' +
                      (bucketX + bucketW - 4) + ',' + (bucketY + 2) + ' ' +
                      (bucketX + bucketW - 22) + ',' + (bucketY + bucketH - 2) + ' ' +
                      (bucketX + 22) + ',' + (bucketY + bucketH - 2)
                  })
                )
              ),
              // Stressor inflows (top, pouring in)
              stressors.slice(0, 8).map(function(s, i) {
                var w = WEIGHTS.find(function(w) { return w.value === s.weight; }) || WEIGHTS[1];
                var x = 230 + (i % 4) * 40;
                var y = 30 + Math.floor(i / 4) * 30;
                return h('g', { key: 's_' + i },
                  h('text', { x: x, y: y, textAnchor: 'middle', fontSize: 18, fill: w.color }, '💧'),
                  h('line', { x1: x, y1: y + 6, x2: x, y2: 95, stroke: w.color, strokeWidth: w.value * 1.2, strokeDasharray: '2 4', opacity: 0.7 })
                );
              }),

              // Bucket outline
              h('path', {
                d: 'M ' + bucketX + ' ' + bucketY +
                   ' L ' + (bucketX + bucketW) + ' ' + bucketY +
                   ' L ' + (bucketX + bucketW - 20) + ' ' + (bucketY + bucketH) +
                   ' L ' + (bucketX + 20) + ' ' + (bucketY + bucketH) +
                   ' Z',
                fill: _sbkBg('#1e293b'), stroke: _sbkFg('#5eead4'), strokeWidth: 3
              }),

              // Fill
              fill > 0 ? h('rect', {
                x: bucketX + 2, y: fillY,
                width: bucketW - 4, height: fillH + 10,
                fill: 'url(#stressbucket-fill-gradient)', opacity: 1,
                clipPath: 'url(#stressbucket-inner-clip)'
              }) : null,
              fill > 0 ? h('ellipse', { cx: bucketX + bucketW / 2, cy: fillY, rx: bucketW / 2 - 25, ry: 6, fill: fillColor, opacity: 0.9 }) : null,

              // Overflow drips
              overflowing ? h('g', null,
                h('text', { x: bucketX + 30, y: bucketY - 10, fontSize: 22 }, '💧'),
                h('text', { x: bucketX + bucketW - 50, y: bucketY - 10, fontSize: 22 }, '💧'),
                h('text', { x: bucketX + bucketW / 2 - 10, y: bucketY - 14, fontSize: 24 }, '💧')
              ) : null,

              // Bucket label (high-contrast pill so readable over both empty & full bucket in all themes)
              h('g', null,
                h('rect', {
                  x: bucketX + bucketW / 2 - 26, y: bucketY + bucketH / 2 - 14,
                  width: 52, height: 22, rx: 11,
                  fill: _sbkBg('#0f172a'), stroke: _sbkBd('#334155'), strokeWidth: 1.5
                }),
                h('text', { x: bucketX + bucketW / 2, y: bucketY + bucketH / 2 + 1, textAnchor: 'middle', fontSize: 12, fill: _sbkFg('#e2e8f0'), style: { fontWeight: 800 } },
                  Math.round(fill) + '%')
              ),

              // Taps (right side, draining out)
              taps.slice(0, 4).map(function(t, i) {
                var tapY = bucketY + 40 + i * 50;
                var capW = (t.capacity || 1) * 2;
                return h('g', { key: 't_' + i },
                  h('rect', { x: bucketX + bucketW - 8, y: tapY, width: 30, height: 10, fill: _sbkFg('#a78bfa') }),
                  h('rect', { x: bucketX + bucketW + 22, y: tapY - 4, width: 8, height: 18, fill: _sbkFg('#a78bfa') }),
                  h('line', { x1: bucketX + bucketW + 26, y1: tapY + 14, x2: bucketX + bucketW + 26, y2: tapY + 50, stroke: _sbkFg('#a78bfa'), strokeWidth: capW, opacity: 0.7, strokeDasharray: '2 3' }),
                  h('text', { x: bucketX + bucketW + 35, y: tapY + 6, fontSize: 11, fill: _sbkFg('#a78bfa'), style: { fontWeight: 700 } }, (t.label || '').slice(0, 18))
                );
              }),

              // Title labels
              h('text', { x: bucketX + bucketW / 2, y: 18, textAnchor: 'middle', fontSize: 12, fill: _sbkFg('#fb7185'), style: { fontWeight: 800 } }, 'Stressors pour in'),
              h('text', { x: bucketX + bucketW + 80, y: bucketY + 30, textAnchor: 'middle', fontSize: 12, fill: _sbkFg('#a78bfa'), style: { fontWeight: 800 } }, 'Taps drain')
            )
          ),

          // Text-equivalent (accessible to all users; WCAG 1.1.1)
          h('details', { style: { marginBottom: 12 } },
            h('summary', { style: { cursor: 'pointer', fontSize: 12, color: _sbkFg('#5eead4'), fontWeight: 700, padding: '14px 10px', minHeight: 44, boxSizing: 'border-box', borderRadius: 6, background: _sbkBg('#0f172a'), border: '1px solid #1e293b' } }, '🔤 Read this bucket as text'),
            h('div', { style: { marginTop: 6, padding: 12, borderRadius: 8, background: _sbkBg('#0f172a'), border: '1px solid #1e293b' } },
              h('p', { style: { margin: '0 0 8px', color: _sbkFg('#cbd5e1'), fontSize: 13, lineHeight: 1.65 } }, svgDesc),
              stressors.length > 0 ? h('div', { style: { marginBottom: 8 } },
                h('div', { style: { fontSize: 12, color: _sbkFg('#fb7185'), fontWeight: 700, marginBottom: 4 } }, '💧 Stressors flowing in'),
                h('ul', { style: { margin: 0, padding: '0 0 0 22px', color: _sbkFg('#e2e8f0'), fontSize: 12.5, lineHeight: 1.6 } },
                  stressors.map(function(s, i) {
                    var w = WEIGHTS.find(function(w) { return w.value === s.weight; }) || WEIGHTS[1];
                    return h('li', { key: i }, s.label + ' (' + w.label + ', weight ' + s.weight + ')');
                  })
                )
              ) : null,
              taps.length > 0 ? h('div', null,
                h('div', { style: { fontSize: 12, color: _sbkFg('#a78bfa'), fontWeight: 700, marginBottom: 4 } }, '🛟 Taps draining'),
                h('ul', { style: { margin: 0, padding: '0 0 0 22px', color: _sbkFg('#e2e8f0'), fontSize: 12.5, lineHeight: 1.6 } },
                  taps.map(function(t, i) {
                    var c = CAPACITIES.find(function(c) { return c.value === t.capacity; }) || CAPACITIES[0];
                    return h('li', { key: i }, t.label + ' (' + c.label + ', capacity ' + t.capacity + ')');
                  })
                )
              ) : null
            )
          ),

          // Lists
          h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 10, marginBottom: 12 } },
            h('div', { style: { padding: 12, borderRadius: 10, background: _sbkBg('#0f172a'), borderTop: '1px solid #1e293b', borderRight: '1px solid #1e293b', borderBottom: '1px solid #1e293b', borderLeft: '3px solid #fb7185' } },
              h('div', { style: { fontSize: 13, fontWeight: 800, color: _sbkFg('#fb7185'), marginBottom: 8 } }, '💧 Inflow ' + '(' + inflow + ')'),
              stressors.length > 0
                ? h('ul', { style: { margin: 0, padding: '0 0 0 16px', color: _sbkFg('#cbd5e1'), fontSize: 12.5, lineHeight: 1.65 } },
                    stressors.map(function(s, i) {
                      var w = WEIGHTS.find(function(w) { return w.value === s.weight; }) || WEIGHTS[1];
                      return h('li', { key: i }, s.label, h('span', { style: { color: _sbkFg(w.color), marginLeft: 6 } }, '(' + w.label + ')'));
                    }))
                : h('div', { style: { fontSize: 11, color: _sbkFg('#94a3b8'), fontStyle: 'italic' } }, '(none added)')
            ),
            h('div', { style: { padding: 12, borderRadius: 10, background: _sbkBg('#0f172a'), borderTop: '1px solid #1e293b', borderRight: '1px solid #1e293b', borderBottom: '1px solid #1e293b', borderLeft: '3px solid #a78bfa' } },
              h('div', { style: { fontSize: 13, fontWeight: 800, color: _sbkFg('#a78bfa'), marginBottom: 8 } }, '🛟 Outflow ' + '(' + outflow + ')'),
              taps.length > 0
                ? h('ul', { style: { margin: 0, padding: '0 0 0 16px', color: _sbkFg('#cbd5e1'), fontSize: 12.5, lineHeight: 1.65 } },
                    taps.map(function(t, i) {
                      var c = CAPACITIES.find(function(c) { return c.value === t.capacity; }) || CAPACITIES[0];
                      return h('li', { key: i }, t.label, h('span', { style: { color: _sbkFg('#a78bfa'), marginLeft: 6 } }, '(' + c.label + ')'));
                    }))
                : h('div', { style: { fontSize: 11, color: _sbkFg('#94a3b8'), fontStyle: 'italic' } }, '(none added)')
            )
          ),

          overflow.length > 0 && overflowing ? h('div', { style: { padding: 12, borderRadius: 10, background: 'rgba(239,68,68,0.10)', borderTop: '1px solid rgba(239,68,68,0.3)', borderRight: '1px solid rgba(239,68,68,0.3)', borderBottom: '1px solid rgba(239,68,68,0.3)', borderLeft: '3px solid #ef4444', marginBottom: 12 } },
            h('div', { style: { fontSize: 13, fontWeight: 800, color: _sbkFg('#fca5a5'), marginBottom: 6 } }, '⚠️ How my overflow shows up'),
            h('div', { style: { fontSize: 12.5, color: _sbkFg('#fecaca'), lineHeight: 1.65 } }, overflow.join('  ·  '))
          ) : null,

          h('div', { style: { display: 'flex', gap: 10, flexWrap: 'wrap' } },
            h('button', { type: 'button', onClick: function() { goto('edit'); }, 'aria-label': __alloT('sel.stressbucket.a11y_edit_bucket', "Edit bucket"),
              style: { padding: '10px 20px', minHeight: 44, borderRadius: 10, border: _sbkHC ? '1px solid #ffff00' : 'none', cursor: 'pointer', background: _sbkHC ? '#000000' : 'linear-gradient(135deg, #115e59 0%, #0f766e 100%)', color: _sbkFg('#fff'), fontWeight: 800, fontSize: 14 } },
              '✏️ Edit'),
            h('button', { type: 'button', onClick: function() { goto('reflect'); }, 'aria-label': __alloT('sel.stressbucket.a11y_reflect', "Reflect"),
              style: { padding: '10px 20px', minHeight: 44, borderRadius: 10, border: '1px solid ' + _sbkBd('#475569'), background: _sbkBg('#1e293b'), color: _sbkFg('#cbd5e1'), cursor: 'pointer', fontWeight: 700, fontSize: 14 } }, '💭 Reflect'),
            h('button', { type: 'button', onClick: function() { goto('print'); }, 'aria-label': __alloT('sel.stressbucket.a11y_print', "Print"),
              style: { padding: '10px 20px', minHeight: 44, borderRadius: 10, border: '1px solid ' + _sbkBd('#475569'), background: _sbkBg('#1e293b'), color: _sbkFg('#cbd5e1'), cursor: 'pointer', fontWeight: 700, fontSize: 14 } }, '🖨 Print')
          ),

          // Escalation callout — naming the bucket is useful, but some buckets need more than self-help
          h('div', {
            style: { padding: 12, borderRadius: 10, background: 'rgba(239,68,68,0.12)', borderLeft: '3px solid #ef4444', marginTop: 14, fontSize: 12, color: _sbkFg('#fecaca'), lineHeight: 1.65 } },
            h('div', { style: { fontWeight: 800, marginBottom: 4, color: _sbkFg('#fca5a5') } }, '🩺 When the bucket model isn\'t enough'),
            h('ul', { style: { margin: 0, padding: '0 0 0 18px', color: _sbkFg('#fed7aa') } },
              h('li', null, 'Distress lasting most of the day, most days, for 2+ weeks'),
              h('li', null, 'Coping strategies that used to work no longer do'),
              h('li', null, 'Functioning declining at school, work, or in relationships'),
              h('li', null, 'Thoughts of self-harm or suicide — 988 (call/text) or text HOME to 741741 right now'),
              h('li', null, 'Substance use you can\'t stop'),
              h('li', null, 'Talk to a school counselor, therapist, or doctor — this tool supports care, not replaces it')
            )
          ),

          softPointer()
        );
      }

      // ═══════════════════════════════════════════════════════════
      // EDIT
      // ═══════════════════════════════════════════════════════════
      function renderEdit() {
        var overflowList = Array.isArray(d.overflowSigns) ? d.overflowSigns : [];
        // Field boundary: 3:1 on the light card, yellow in high contrast; dark is unchanged.
        var inputEdge = '1px solid ' + (_sbkL ? '#64748b' : _sbkBd('#334155'));
        // List edits are announced politely, except when the crisis check has just
        // taken over the screen: the support resources must not be talked over.
        function addStressor() {
          var lbl = document.getElementById('sb-stressor-input');
          var w = document.getElementById('sb-stressor-weight');
          if (!lbl || !lbl.value.trim()) { if (typeof addToast === 'function') addToast('Add a label first, then press the button again.', 'info'); return; }
          var trimmed = lbl.value.trim();
          var flagged = scanStressText(trimmed);
          var entry = { label: trimmed, weight: parseInt(w ? w.value : '2', 10) };
          setSB({ stressors: ((Array.isArray(d.stressors) ? d.stressors : [])).concat([entry]) });
          if (!flagged) announceSB('Added stressor: ' + trimmed);
          lbl.value = '';
        }
        function addTap() {
          var lbl = document.getElementById('sb-tap-input');
          var c = document.getElementById('sb-tap-capacity');
          if (!lbl || !lbl.value.trim()) { if (typeof addToast === 'function') addToast('Add a label first, then press the button again.', 'info'); return; }
          var trimmed = lbl.value.trim();
          var flagged = scanStressText(trimmed);
          var entry = { label: trimmed, capacity: parseInt(c ? c.value : '2', 10) };
          setSB({ taps: ((Array.isArray(d.taps) ? d.taps : [])).concat([entry]) });
          if (!flagged) announceSB('Added tap: ' + trimmed);
          lbl.value = '';
        }
        function addOverflow(value) {
          if (!value || !value.trim()) { if (typeof addToast === 'function') addToast('Add a few words first, then press the button again.', 'info'); return; }
          var trimmed = value.trim();
          var flagged = scanStressText(trimmed);
          var current = overflowList.slice();
          if (current.indexOf(trimmed) === -1) current.push(trimmed);
          setSB({ overflowSigns: current });
          if (!flagged && current.length > overflowList.length) announceSB('Added overflow sign: ' + trimmed);
        }
        function addOverflowFromInput() {
          var el = document.getElementById('sb-overflow-input');
          if (!el) return;
          addOverflow(el.value);
          el.value = '';
        }
        function removeStressor(i) {
          var nx = ((Array.isArray(d.stressors) ? d.stressors : [])).slice();
          var gone = nx.splice(i, 1)[0];
          setSB({ stressors: nx });
          announceSB('Removed stressor: ' + ((gone && gone.label) || ''));
        }
        function removeTap(i) {
          var nx = ((Array.isArray(d.taps) ? d.taps : [])).slice();
          var gone = nx.splice(i, 1)[0];
          setSB({ taps: nx });
          announceSB('Removed tap: ' + ((gone && gone.label) || ''));
        }
        function removeOverflow(i) {
          var nx = overflowList.slice();
          var gone = nx.splice(i, 1)[0];
          setSB({ overflowSigns: nx });
          announceSB('Removed overflow sign: ' + (gone || ''));
        }

        return h('div', null,
          // Stressors
          h('div', { style: { padding: 14, borderRadius: 10, background: _sbkBg('#0f172a'), borderTop: '1px solid #1e293b', borderRight: '1px solid #1e293b', borderBottom: '1px solid #1e293b', borderLeft: '3px solid #fb7185', marginBottom: 12 } },
            h('div', { style: { fontSize: 13, fontWeight: 800, color: _sbkFg('#fb7185'), marginBottom: 8 } }, '💧 Stressors pouring INTO my bucket'),
            ((Array.isArray(d.stressors) ? d.stressors : [])).length > 0 ? h('div', { style: { display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 10 } },
              ((Array.isArray(d.stressors) ? d.stressors : [])).map(function(s, i) {
                var w = WEIGHTS.find(function(w) { return w.value === s.weight; }) || WEIGHTS[1];
                return h('div', { key: i, style: { display: 'flex', alignItems: 'center', gap: 8, padding: 8, borderRadius: 6, background: _sbkBg('#1e293b') } },
                  h('span', { style: { width: 50, fontSize: 11, color: _sbkFg(w.color), fontWeight: 700, textTransform: 'uppercase' } }, w.label),
                  h('span', { style: { flex: 1, fontSize: 13, color: _sbkFg('#e2e8f0') } }, s.label),
                  h('button', { type: 'button', onClick: function() { removeStressor(i); }, 'aria-label': 'Remove stressor: ' + s.label,
                    style: { minWidth: 24, minHeight: 24, background: 'transparent', border: '1px solid ' + _sbkBd('#475569'), color: _sbkFg('#94a3b8'), borderRadius: 4, padding: '2px 8px', cursor: 'pointer', fontSize: 12 } }, '✕')
                );
              })
            ) : null,
            h('div', { style: { display: 'flex', gap: 6, marginBottom: 10, flexWrap: 'wrap' } },
              h('label', { htmlFor: 'sb-stressor-input', className: 'sr-only', style: { position: 'absolute', width: 1, height: 1, padding: 0, margin: -1, overflow: 'hidden', clip: 'rect(0,0,0,0)', border: 0 } }, 'Add stressor'),
              h('input', { id: 'sb-stressor-input', type: 'text', placeholder: __alloT('sel.stressbucket.a11y_a_stressor', "A stressor..."),
                onBlur: function(e) { scanStressText(e && e.target ? e.target.value : '', 'sel_stressBucket_stressor_blur'); },
                onKeyDown: function(e) { if (isImeComposing(e)) return; if (e.key === 'Enter') { e.preventDefault(); addStressor(); } },
                style: { flex: 2, minWidth: 180, minHeight: 44, boxSizing: 'border-box', padding: 8, borderRadius: 6, border: inputEdge, background: _sbkBg('#1e293b'), color: _sbkFg('#e2e8f0'), fontSize: 13 } }),
              h('select', { id: 'sb-stressor-weight', defaultValue: '2', 'aria-label': __alloT('sel.stressbucket.a11y_weight_for_new_stressor', "Weight for new stressor"),
                style: { minHeight: 44, padding: 8, borderRadius: 6, border: inputEdge, background: _sbkBg('#1e293b'), color: _sbkFg('#e2e8f0'), fontSize: 13 } },
                WEIGHTS.map(function(w) { return h('option', { key: w.value, value: w.value }, w.label); })),
              h('button', { type: 'button', onClick: addStressor, 'aria-label': __alloT('sel.stressbucket.a11y_add_stressor', "Add stressor"),
                style: { padding: '8px 14px', minHeight: 44, borderRadius: 6, border: _sbkHC ? '1px solid #ffff00' : 'none', cursor: 'pointer', background: _sbkSolid('#fb7185'), color: _sbkFg('#fff'), fontWeight: 700, fontSize: 12 } }, '+ Add')
            ),
            h('details', null,
              h('summary', { style: { cursor: 'pointer', fontSize: 12, color: _sbkFg('#94a3b8'), padding: '14px 0', minHeight: 44, boxSizing: 'border-box' } }, 'Need ideas? Tap a starter'),
              h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 } },
                STRESSOR_STARTERS.map(function(s, si) {
                  return h('button', { key: si, type: 'button', onClick: function() { setSB({ stressors: ((Array.isArray(d.stressors) ? d.stressors : [])).concat([{ label: s, weight: 2 }]) }); announceSB('Added stressor: ' + s); }, 'aria-label': 'Add starter: ' + s,
                    style: { padding: '8px 12px', minHeight: 44, borderRadius: 14, border: '1px solid #fb718566', background: _sbkBg('#0f172a'), color: _sbkFg('#cbd5e1'), cursor: 'pointer', fontSize: 12 } }, '+ ' + s);
                })
              )
            )
          ),

          // Taps
          h('div', { style: { padding: 14, borderRadius: 10, background: _sbkBg('#0f172a'), borderTop: '1px solid #1e293b', borderRight: '1px solid #1e293b', borderBottom: '1px solid #1e293b', borderLeft: '3px solid #a78bfa', marginBottom: 12 } },
            h('div', { style: { fontSize: 13, fontWeight: 800, color: _sbkFg('#a78bfa'), marginBottom: 8 } }, '🛟 Taps draining my bucket'),
            ((Array.isArray(d.taps) ? d.taps : [])).length > 0 ? h('div', { style: { display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 10 } },
              ((Array.isArray(d.taps) ? d.taps : [])).map(function(t, i) {
                var c = CAPACITIES.find(function(c) { return c.value === t.capacity; }) || CAPACITIES[0];
                return h('div', { key: i, style: { display: 'flex', alignItems: 'center', gap: 8, padding: 8, borderRadius: 6, background: _sbkBg('#1e293b') } },
                  h('span', { style: { width: 80, fontSize: 11, color: _sbkFg('#a78bfa'), fontWeight: 700, textTransform: 'uppercase' } }, c.label),
                  h('span', { style: { flex: 1, fontSize: 13, color: _sbkFg('#e2e8f0') } }, t.label),
                  h('button', { type: 'button', onClick: function() { removeTap(i); }, 'aria-label': 'Remove tap: ' + t.label,
                    style: { minWidth: 24, minHeight: 24, background: 'transparent', border: '1px solid ' + _sbkBd('#475569'), color: _sbkFg('#94a3b8'), borderRadius: 4, padding: '2px 8px', cursor: 'pointer', fontSize: 12 } }, '✕')
                );
              })
            ) : null,
            h('div', { style: { display: 'flex', gap: 6, marginBottom: 10, flexWrap: 'wrap' } },
              h('label', { htmlFor: 'sb-tap-input', className: 'sr-only', style: { position: 'absolute', width: 1, height: 1, padding: 0, margin: -1, overflow: 'hidden', clip: 'rect(0,0,0,0)', border: 0 } }, 'Add tap'),
              h('input', { id: 'sb-tap-input', type: 'text', placeholder: __alloT('sel.stressbucket.a11y_a_practice_or_person_that_drains_the_bucket', "A practice or person that drains the bucket..."),
                onBlur: function(e) { scanStressText(e && e.target ? e.target.value : '', 'sel_stressBucket_tap_blur'); },
                onKeyDown: function(e) { if (isImeComposing(e)) return; if (e.key === 'Enter') { e.preventDefault(); addTap(); } },
                style: { flex: 2, minWidth: 180, minHeight: 44, boxSizing: 'border-box', padding: 8, borderRadius: 6, border: inputEdge, background: _sbkBg('#1e293b'), color: _sbkFg('#e2e8f0'), fontSize: 13 } }),
              h('select', { id: 'sb-tap-capacity', defaultValue: '2', 'aria-label': __alloT('sel.stressbucket.a11y_capacity_for_new_tap', "Capacity for new tap"),
                style: { minHeight: 44, padding: 8, borderRadius: 6, border: inputEdge, background: _sbkBg('#1e293b'), color: _sbkFg('#e2e8f0'), fontSize: 13 } },
                CAPACITIES.map(function(c) { return h('option', { key: c.value, value: c.value }, c.label); })),
              h('button', { type: 'button', onClick: addTap, 'aria-label': __alloT('sel.stressbucket.a11y_add_tap', "Add tap"),
                style: { padding: '8px 14px', minHeight: 44, borderRadius: 6, border: _sbkHC ? '1px solid #ffff00' : 'none', cursor: 'pointer', background: _sbkSolid('#7c3aed'), color: _sbkFg('#fff'), fontWeight: 700, fontSize: 12 } }, '+ Add')
            ),
            h('details', null,
              h('summary', { style: { cursor: 'pointer', fontSize: 12, color: _sbkFg('#94a3b8'), padding: '14px 0', minHeight: 44, boxSizing: 'border-box' } }, 'Need ideas? Tap a starter'),
              h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 } },
                TAP_STARTERS.map(function(s, si) {
                  return h('button', { key: si, type: 'button', onClick: function() { setSB({ taps: ((Array.isArray(d.taps) ? d.taps : [])).concat([{ label: s, capacity: 2 }]) }); announceSB('Added tap: ' + s); }, 'aria-label': 'Add starter: ' + s,
                    style: { padding: '8px 12px', minHeight: 44, borderRadius: 14, border: '1px solid #a78bfa66', background: _sbkBg('#0f172a'), color: _sbkFg('#cbd5e1'), cursor: 'pointer', fontSize: 12 } }, '+ ' + s);
                })
              )
            )
          ),

          // Overflow signs
          h('div', { style: { padding: 14, borderRadius: 10, background: _sbkBg('#0f172a'), borderTop: '1px solid #1e293b', borderRight: '1px solid #1e293b', borderBottom: '1px solid #1e293b', borderLeft: '3px solid #ef4444', marginBottom: 12 } },
            h('div', { style: { fontSize: 13, fontWeight: 800, color: _sbkFg('#fca5a5'), marginBottom: 6 } }, '⚠️ How overflow shows up in me'),
            h('div', { style: { fontSize: 11.5, color: _sbkFg('#94a3b8'), marginBottom: 8, fontStyle: 'italic', lineHeight: 1.5 } }, 'These are the early signs that your bucket is overflowing, so you can catch it earlier next time.'),
            overflowList.length > 0
              ? h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 } },
                  overflowList.map(function(s, i) {
                    return h('div', { key: i, style: { display: 'flex', alignItems: 'center', gap: 4, padding: '4px 8px', borderRadius: 14, background: _sbkBg('#1e293b'), border: '1px solid rgba(239,68,68,0.4)', fontSize: 12, color: _sbkFg('#fecaca') } },
                      h('span', null, s),
                      h('button', { type: 'button', onClick: function() { removeOverflow(i); }, 'aria-label': 'Remove overflow sign: ' + s,
                        style: { minWidth: 24, minHeight: 24, background: 'transparent', border: 'none', color: _sbkFg('#94a3b8'), cursor: 'pointer', fontSize: 12 } }, '✕')
                    );
                  })
                )
              : null,
            h('div', { style: { display: 'flex', gap: 6, marginBottom: 10, flexWrap: 'wrap' } },
              h('label', { htmlFor: 'sb-overflow-input', className: 'sr-only', style: { position: 'absolute', width: 1, height: 1, padding: 0, margin: -1, overflow: 'hidden', clip: 'rect(0,0,0,0)', border: 0 } }, 'Add overflow sign'),
              h('input', { id: 'sb-overflow-input', type: 'text', placeholder: __alloT('sel.stressbucket.a11y_how_does_overflow_show_up_in_you', "How does overflow show up in YOU?"),
                onBlur: function(e) { scanStressText(e && e.target ? e.target.value : '', 'sel_stressBucket_overflow_blur'); },
                onKeyDown: function(e) { if (isImeComposing(e)) return; if (e.key === 'Enter') { e.preventDefault(); addOverflowFromInput(); } },
                style: { flex: 1, minWidth: 180, minHeight: 44, boxSizing: 'border-box', padding: 8, borderRadius: 6, border: inputEdge, background: _sbkBg('#1e293b'), color: _sbkFg('#e2e8f0'), fontSize: 13 } }),
              h('button', { type: 'button', onClick: addOverflowFromInput, 'aria-label': __alloT('sel.stressbucket.a11y_add_overflow_sign', "Add overflow sign"),
                style: { padding: '8px 14px', minHeight: 44, borderRadius: 6, border: _sbkHC ? '1px solid #ffff00' : 'none', cursor: 'pointer', background: _sbkSolid('#ef4444'), color: _sbkFg('#fff'), fontWeight: 700, fontSize: 12 } }, '+ Add')
            ),
            h('details', null,
              h('summary', { style: { cursor: 'pointer', fontSize: 12, color: _sbkFg('#94a3b8'), padding: '14px 0', minHeight: 44, boxSizing: 'border-box' } }, 'Need ideas? Tap a starter'),
              h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 } },
                OVERFLOW_STARTERS.map(function(s, si) {
                  var already = overflowList.indexOf(s) !== -1;
                  return h('button', { key: si, type: 'button', onClick: function() { addOverflow(s); }, disabled: already, 'aria-label': 'Add starter: ' + s,
                    style: { padding: '8px 12px', minHeight: 44, borderRadius: 14, border: '1px solid rgba(239,68,68,0.5)', background: already ? _sbkBg('#1e293b') : _sbkBg('#0f172a'), color: already ? _sbkFg('#64748b') : _sbkFg('#cbd5e1'), cursor: already ? 'not-allowed' : 'pointer', fontSize: 12, opacity: already ? 0.5 : 1 } },
                    (already ? '✓ ' : '+ ') + s);
                })
              )
            )
          ),

          renderStructuralLab(),
          renderOfflineCoach('edit'),

          softPointer()
        );
      }

      // ═══════════════════════════════════════════════════════════
      // DETERMINISTIC OFFLINE COACH (0 AI calls, 4-layer crisis-screened)
      // Mounted strictly in non-default views ('edit' & 'reflect')
      // ═══════════════════════════════════════════════════════════
      function renderOfflineCoach(contextView) {
        var inputId = 'sb-coach-input-' + contextView;
        var inputEdge = '1px solid ' + (_sbkL ? '#64748b' : _sbkBd('#334155'));
        var stressors = Array.isArray(d.stressors) ? d.stressors : [];
        var taps = Array.isArray(d.taps) ? d.taps : [];
        var overflow = Array.isArray(d.overflowSigns) ? d.overflowSigns : [];
        var crushingCount = stressors.filter(function(s) { return s && s.weight === 4; }).length;
        function runCoach() {
          var note = String(coach.draft || '').trim();
          var blocked = scanStressText(note, 'sel_stressBucket_coach_' + contextView);
          var out = _sbkCoachStressCapacity({
            note: note,
            inflow: totalInflow(),
            outflow: totalOutflow(),
            crushingCount: crushingCount,
            structuralLoad: b1.structuralInflow,
            tapCount: taps.length,
            earlyCue: overflow.length > 0 ? overflow[0] : ''
          });
          setCoach(function(prev) { return { draft: prev.draft, result: out }; });
          if (!blocked) announceSB('Coach feedback updated: ' + out.headline);
        }
        function clearCoach() {
          setCoach({ draft: '', result: null });
          scanStressText('', 'sel_stressBucket_coach_clear');
          announceSB('Coach draft cleared.');
        }

        return h('section', {
          'aria-label': __alloT('sel.stressbucket.a11y_deterministic_stress_capacity_and_pacing_coach', "Deterministic Stress-Capacity and Pacing Coach"),
          style: { padding: 14, borderRadius: 12, background: _sbkBg('#0f172a'), borderTop: '1px solid ' + _sbkBd('#1e293b'), borderRight: '1px solid ' + _sbkBd('#1e293b'), borderBottom: '1px solid ' + _sbkBd('#1e293b'), borderLeft: '3px solid ' + _sbkBd('#14b8a6'), marginBottom: 12 }
        },
          h('div', { style: { fontSize: 14, fontWeight: 800, color: _sbkFg('#5eead4'), marginBottom: 4 } }, '🧭 Stress-Capacity & Pacing Coach (Offline)'),
          h('p', { style: { margin: '0 0 10px', fontSize: 12.5, color: _sbkFg('#cbd5e1'), lineHeight: 1.55 } },
            'Runs locally with zero AI calls. Share what feels heaviest right now to distinguish between adding a realistic micro-tap today vs bringing a trusted adult in on a structural load.'
          ),
          h('div', { style: { display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 } },
            h('label', { htmlFor: inputId, className: 'sr-only', style: { position: 'absolute', width: 1, height: 1, padding: 0, margin: -1, overflow: 'hidden', clip: 'rect(0,0,0,0)', border: 0 } }, 'Describe what is filling your bucket or draining your energy'),
            h('input', {
              id: inputId,
              type: 'text',
              value: coach.draft,
              placeholder: __alloT('sel.stressbucket.a11y_optional_note_e_g_heavy_family_stress_headaches_by_wedne', "Optional note (e.g. heavy family stress + headaches by Wednesday)..."),
              onChange: function(e) {
                var val = e && e.target ? e.target.value : '';
                setCoach(function(prev) { return { draft: val, result: prev.result }; });
                if (!val.trim()) scanStressText('', 'sel_stressBucket_coach_clear');
              },
              onBlur: function(e) { scanStressText(e && e.target ? e.target.value : '', 'sel_stressBucket_coach_blur'); },
              onKeyDown: function(e) { if (isImeComposing(e)) return; if (e.key === 'Enter') { e.preventDefault(); runCoach(); } },
              style: { flex: '1 1 240px', minHeight: 44, boxSizing: 'border-box', padding: '8px 10px', borderRadius: 6, border: inputEdge, background: _sbkBg('#1e293b'), color: _sbkFg('#e2e8f0'), fontSize: 13 }
            }),
            h('button', {
              type: 'button',
              onClick: runCoach,
              style: { minHeight: 44, padding: '8px 14px', borderRadius: 8, border: _sbkHC ? '1px solid #ffff00' : 'none', cursor: 'pointer', background: _sbkSolid('#0d9488'), color: _sbkFg('#fff'), fontWeight: 800, fontSize: 12.5 }
            }, 'Check capacity plan'),
            coach.draft || coach.result ? h('button', {
              type: 'button',
              onClick: clearCoach,
              style: { minHeight: 44, padding: '8px 12px', borderRadius: 8, border: '1px solid ' + _sbkBd('#475569'), background: _sbkBg('#1e293b'), color: _sbkFg('#cbd5e1'), cursor: 'pointer', fontWeight: 700, fontSize: 12 }
            }, 'Clear') : null
          ),
          coach.result ? h('div', {
            style: { marginTop: 8, padding: 12, borderRadius: 8, background: _sbkBg('#1e293b'), border: '1px solid ' + _sbkBd(coach.result.mode === 'structural-support' ? '#f59e0b' : '#14b8a6') }
          },
            h('div', { style: { fontSize: 13, fontWeight: 800, color: _sbkFg(coach.result.mode === 'structural-support' ? '#fcd34d' : '#99f6e4'), marginBottom: 6 } }, coach.result.headline),
            h('p', { style: { margin: '0 0 6px', fontSize: 12.5, color: _sbkFg('#e2e8f0'), lineHeight: 1.55 } }, coach.result.nextStep),
            coach.result.adultScript ? h('p', { style: { margin: '0 0 6px', fontSize: 12, color: _sbkFg('#fde68a'), lineHeight: 1.5 } }, h('strong', null, 'Support script: '), coach.result.adultScript) : null,
            coach.result.tapSuggestion ? h('p', { style: { margin: '0 0 6px', fontSize: 12, color: _sbkFg('#cbd5e1'), lineHeight: 1.5 } }, h('strong', null, 'Micro-tap move: '), coach.result.tapSuggestion) : null,
            coach.result.reflectionPrompt ? h('p', { style: { margin: 0, fontSize: 12, color: _sbkFg('#94a3b8'), fontStyle: 'italic', lineHeight: 1.5 } }, coach.result.reflectionPrompt) : null
          ) : null
        );
      }

      // ═══════════════════════════════════════════════════════════
      // BENCH 1 (view === 'edit'): Dynamic Inflow/Outflow & Structural-vs-Controllable Stress Lab
      // ═══════════════════════════════════════════════════════════
      function renderStructuralLab() {
        var scen = _SBK_STRUCTURAL_SCENARIOS[b1.scenarioIdx] || _SBK_STRUCTURAL_SCENARIOS[0];
        var sim = _sbkSimulateBucketTrajectory({
          structuralInflow: b1.structuralInflow,
          adjustableInflow: b1.adjustableInflow,
          tapCapacity: b1.tapCapacity,
          startLevel: 35,
          days: 7
        });
        var svgW = 540, svgH = 200, padL = 44, padR = 20, padT = 22, padB = 34;
        var plotW = svgW - padL - padR;
        var plotH = svgH - padT - padB;
        var pts = sim.series.map(function(pt, idx) {
          var x = padL + (sim.series.length > 1 ? (idx / (sim.series.length - 1)) * plotW : 0);
          var y = padT + plotH - (pt.level / 100) * plotH;
          return { x: Math.round(x), y: Math.round(y), day: pt.day, label: pt.label, level: pt.level, status: pt.status };
        });
        var polyStr = pts.map(function(p) { return p.x + ',' + p.y; }).join(' ');
        var lineStroke = _sbkHC ? '#ffff00' : (sim.overflowDay !== null ? '#ef4444' : (sim.peakLevel >= 75 ? '#f59e0b' : '#14b8a6'));

        function pickScenario(idx) {
          var s = _SBK_STRUCTURAL_SCENARIOS[idx] || _SBK_STRUCTURAL_SCENARIOS[0];
          setB1({
            scenarioIdx: idx,
            structuralInflow: s.defaultStructural,
            adjustableInflow: s.defaultAdjustable,
            tapCapacity: s.defaultTapCapacity,
            forecastId: '',
            revealed: false,
            lastXpMsg: ''
          });
          announceSB('Loaded stress lab scenario: ' + s.title);
        }
        function revealLab() {
          if (!b1.forecastId) {
            if (typeof addToast === 'function') addToast('Pick a forecast first, then reveal the 7-day curve.', 'info');
            return;
          }
          var isCorrect = b1.forecastId === scen.correctForecastId;
          var xpMsg = awardBenchXP('bench1_' + scen.id, isCorrect);
          setB1(function(prev) { return _sbkSafeAssign(prev, { revealed: true, lastXpMsg: xpMsg }); });
        }

        return h('section', {
          'aria-label': __alloT('sel.stressbucket.a11y_dynamic_inflow_outflow_and_structural_vs_controllable_st', "Dynamic Inflow Outflow and Structural vs Controllable Stress Lab"),
          style: { padding: 14, borderRadius: 12, background: _sbkBg('#0f172a'), borderTop: '1px solid ' + _sbkBd('#1e293b'), borderRight: '1px solid ' + _sbkBd('#1e293b'), borderBottom: '1px solid ' + _sbkBd('#1e293b'), borderLeft: '3px solid ' + _sbkBd('#f59e0b'), marginBottom: 12 }
        },
          h('div', { style: { fontSize: 14, fontWeight: 800, color: _sbkFg('#fcd34d'), marginBottom: 4 } }, '🔬 Structural vs. Controllable Stress Lab (7-Day Bucket Dynamics)'),
          h('p', { style: { margin: '0 0 10px', fontSize: 12.5, color: _sbkFg('#cbd5e1'), lineHeight: 1.55 } },
            'Brabban & Turkington (2002) capacity simulation: separate structural stressors (needing adult or system change) from adjustable loads, predict the 7-day curve first, then test the sliders.'
          ),
          h('div', { style: { display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 } },
            _SBK_STRUCTURAL_SCENARIOS.map(function(s, idx) {
              var active = b1.scenarioIdx === idx;
              return h('button', {
                key: s.id,
                type: 'button',
                'aria-pressed': active,
                onClick: function() { pickScenario(idx); },
                style: { minHeight: 44, padding: '6px 12px', borderRadius: 8, border: '1px solid ' + _sbkBd(active ? '#f59e0b' : '#334155'), background: active ? _sbkSoftBg('rgba(245,158,11,0.18)', '#fef3c7') : _sbkBg('#1e293b'), color: active ? _sbkFg('#fcd34d') : _sbkFg('#cbd5e1'), cursor: 'pointer', fontSize: 12, fontWeight: 700 }
              }, s.title);
            })
          ),
          h('div', { style: { padding: 10, borderRadius: 8, background: _sbkBg('#1e293b'), border: '1px solid ' + _sbkBd('#334155'), marginBottom: 10, fontSize: 12.5, color: _sbkFg('#e2e8f0'), lineHeight: 1.55 } }, scen.prompt),

          // Forecast-before-Reveal
          h('div', { style: { marginBottom: 10 } },
            h('div', { style: { fontSize: 12, fontWeight: 800, color: _sbkFg('#fde68a'), marginBottom: 6 } }, 'Step 1 — Forecast before reveal:'),
            h('div', { style: { display: 'flex', flexDirection: 'column', gap: 6 } },
              scen.forecastOptions.map(function(opt) {
                var picked = b1.forecastId === opt.id;
                return h('button', {
                  key: opt.id,
                  type: 'button',
                  'aria-pressed': picked,
                  onClick: function() { setB1(function(prev) { return _sbkSafeAssign(prev, { forecastId: opt.id }); }); },
                  style: { minHeight: 44, textAlign: 'left', padding: '8px 12px', borderRadius: 8, border: '1px solid ' + _sbkBd(picked ? '#14b8a6' : '#334155'), background: picked ? _sbkSoftBg('rgba(20,184,166,0.18)', '#ccfbf1') : _sbkBg('#1e293b'), color: picked ? _sbkFg('#99f6e4') : _sbkFg('#cbd5e1'), cursor: 'pointer', fontSize: 12.5, fontWeight: picked ? 800 : 600, lineHeight: 1.45 }
                }, (picked ? '● ' : '○ ') + opt.label);
              })
            )
          ),

          // Sliders
          h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10, marginBottom: 10 } },
            h('div', { style: { padding: 10, borderRadius: 8, background: _sbkBg('#1e293b'), border: '1px solid ' + _sbkBd('#334155') } },
              h('label', { htmlFor: 'sb-lab-structural', style: { display: 'block', fontSize: 12, fontWeight: 700, color: _sbkFg('#fb7185'), marginBottom: 6 } }, 'Structural inflow: ' + b1.structuralInflow + ' / 10'),
              h('input', {
                id: 'sb-lab-structural', type: 'range', min: 0, max: 10, step: 1, value: b1.structuralInflow,
                'aria-valuetext': 'Structural inflow ' + b1.structuralInflow + ' out of 10',
                onChange: function(e) { var v = parseInt(e.target.value, 10); setB1(function(prev) { return _sbkSafeAssign(prev, { structuralInflow: isFinite(v) ? v : 0 }); }); },
                style: { width: '100%', minHeight: 44, cursor: 'pointer' }
              })
            ),
            h('div', { style: { padding: 10, borderRadius: 8, background: _sbkBg('#1e293b'), border: '1px solid ' + _sbkBd('#334155') } },
              h('label', { htmlFor: 'sb-lab-adjustable', style: { display: 'block', fontSize: 12, fontWeight: 700, color: _sbkFg('#fcd34d'), marginBottom: 6 } }, 'Adjustable inflow: ' + b1.adjustableInflow + ' / 10'),
              h('input', {
                id: 'sb-lab-adjustable', type: 'range', min: 0, max: 10, step: 1, value: b1.adjustableInflow,
                'aria-valuetext': 'Adjustable inflow ' + b1.adjustableInflow + ' out of 10',
                onChange: function(e) { var v = parseInt(e.target.value, 10); setB1(function(prev) { return _sbkSafeAssign(prev, { adjustableInflow: isFinite(v) ? v : 0 }); }); },
                style: { width: '100%', minHeight: 44, cursor: 'pointer' }
              })
            ),
            h('div', { style: { padding: 10, borderRadius: 8, background: _sbkBg('#1e293b'), border: '1px solid ' + _sbkBd('#334155') } },
              h('label', { htmlFor: 'sb-lab-tapcap', style: { display: 'block', fontSize: 12, fontWeight: 700, color: _sbkFg('#a78bfa'), marginBottom: 6 } }, 'Coping tap capacity: ' + b1.tapCapacity + ' / 10'),
              h('input', {
                id: 'sb-lab-tapcap', type: 'range', min: 0, max: 10, step: 1, value: b1.tapCapacity,
                'aria-valuetext': 'Coping tap capacity ' + b1.tapCapacity + ' out of 10',
                onChange: function(e) { var v = parseInt(e.target.value, 10); setB1(function(prev) { return _sbkSafeAssign(prev, { tapCapacity: isFinite(v) ? v : 0 }); }); },
                style: { width: '100%', minHeight: 44, cursor: 'pointer' }
              })
            )
          ),

          h('div', { style: { display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 10 } },
            h('button', {
              type: 'button',
              onClick: revealLab,
              style: { minHeight: 44, padding: '8px 16px', borderRadius: 8, border: _sbkHC ? '1px solid #ffff00' : 'none', cursor: 'pointer', background: _sbkSolid('#0d9488'), color: _sbkFg('#fff'), fontWeight: 800, fontSize: 13 }
            }, b1.revealed ? 'Re-check 7-day model' : 'Reveal 7-day bucket model'),
            b1.lastXpMsg ? h('span', { style: { fontSize: 12, fontWeight: 700, color: _sbkFg('#99f6e4') } }, b1.lastXpMsg) : null
          ),

          b1.revealed ? h('div', { style: { padding: 12, borderRadius: 10, background: _sbkBg('#1e293b'), border: '1px solid ' + _sbkBd('#334155') } },
            h('p', { style: { margin: '0 0 6px', fontSize: 12.5, fontWeight: 700, color: _sbkFg('#e2e8f0'), lineHeight: 1.55 } }, sim.summary),
            h('p', { style: { margin: '0 0 8px', fontSize: 12, color: _sbkFg('#cbd5e1'), lineHeight: 1.55 } }, scen.revealInsight + ' ' + scen.structuralNote),
            h('div', { style: { overflowX: 'auto' } },
              h('svg', {
                width: '100%', viewBox: '0 0 ' + svgW + ' ' + svgH, style: { maxWidth: svgW, display: 'block', margin: '0 auto' },
                role: 'img', 'aria-labelledby': 'sb-lab1-svg-title sb-lab1-svg-desc'
              },
                h('title', { id: 'sb-lab1-svg-title' }, '7-Day Stress Bucket Trajectory'),
                h('desc', { id: 'sb-lab1-svg-desc' }, sim.summary),
                h('rect', { x: 0, y: 0, width: svgW, height: svgH, rx: 8, fill: _sbkBg('#0b1220') }),
                h('line', { x1: padL, y1: padT, x2: svgW - padR, y2: padT, stroke: _sbkFg('#ef4444'), strokeDasharray: '4 4', strokeWidth: 1.2 }),
                h('text', { x: padL - 6, y: padT + 4, textAnchor: 'end', fontSize: 10, fill: _sbkFg('#fca5a5') }, '100%'),
                h('line', { x1: padL, y1: padT + plotH / 2, x2: svgW - padR, y2: padT + plotH / 2, stroke: _sbkBd('#334155'), strokeWidth: 1 }),
                h('text', { x: padL - 6, y: padT + plotH / 2 + 4, textAnchor: 'end', fontSize: 10, fill: _sbkFg('#94a3b8') }, '50%'),
                h('line', { x1: padL, y1: padT + plotH, x2: svgW - padR, y2: padT + plotH, stroke: _sbkBd('#475569'), strokeWidth: 1 }),
                h('text', { x: padL - 6, y: padT + plotH + 4, textAnchor: 'end', fontSize: 10, fill: _sbkFg('#94a3b8') }, '0%'),
                h('polyline', { fill: 'none', stroke: lineStroke, strokeWidth: 3, points: polyStr }),
                pts.map(function(p) {
                  return h('g', { key: p.day },
                    h('circle', { cx: p.x, cy: p.y, r: 4.5, fill: lineStroke }),
                    h('text', { x: p.x, y: svgH - 10, textAnchor: 'middle', fontSize: 10, fill: _sbkFg('#cbd5e1') }, p.label)
                  );
                })
              )
            ),
            h('div', { className: 'sr-only', style: { position: 'absolute', width: 1, height: 1, padding: 0, margin: -1, overflow: 'hidden', clip: 'rect(0,0,0,0)', border: 0 } },
              h('table', null,
                h('caption', null, '7-Day Stress Bucket Trajectory Data'),
                h('thead', null, h('tr', null, h('th', { scope: 'col' }, 'Day'), h('th', { scope: 'col' }, 'Bucket Fill %'), h('th', { scope: 'col' }, 'Status'))),
                h('tbody', null,
                  sim.series.map(function(pt) {
                    return h('tr', { key: pt.day }, h('td', null, pt.label), h('td', null, pt.level + '%'), h('td', null, pt.status));
                  })
                )
              )
            )
          ) : null
        );
      }

      // ═══════════════════════════════════════════════════════════
      // BENCH 2 (view === 'reflect'): Energy-Pacing & Early-Overflow Catch Planner
      // ═══════════════════════════════════════════════════════════
      function renderPacingPlanner() {
        var scen = _SBK_PACING_SCENARIOS[b2.scenarioIdx] || _SBK_PACING_SCENARIOS[0];
        var plan = _sbkPlanEarlyOverflowCatch({
          cueId: b2.cueId,
          dailyLoad: b2.dailyLoad,
          microTapMinutes: b2.microTapMinutes,
          adultSupportActive: b2.adultSupportActive,
          days: 7
        });
        var svgW = 540, svgH = 200, padL = 44, padR = 20, padT = 22, padB = 34;
        var plotW = svgW - padL - padR;
        var plotH = svgH - padT - padB;
        var unpacedPts = plan.curve.map(function(pt, idx) {
          var x = padL + (plan.curve.length > 1 ? (idx / (plan.curve.length - 1)) * plotW : 0);
          var y = padT + plotH - (pt.unpacedLoad / 100) * plotH;
          return Math.round(x) + ',' + Math.round(y);
        }).join(' ');
        var pacedPts = plan.curve.map(function(pt, idx) {
          var x = padL + (plan.curve.length > 1 ? (idx / (plan.curve.length - 1)) * plotW : 0);
          var y = padT + plotH - (pt.pacedLoad / 100) * plotH;
          return { x: Math.round(x), y: Math.round(y), day: pt.day, label: pt.label, pacedLoad: pt.pacedLoad, unpacedLoad: pt.unpacedLoad };
        });
        var pacedPoly = pacedPts.map(function(p) { return p.x + ',' + p.y; }).join(' ');

        function pickPacingScenario(idx) {
          var s = _SBK_PACING_SCENARIOS[idx] || _SBK_PACING_SCENARIOS[0];
          setB2({
            scenarioIdx: idx,
            cueId: s.defaultCueId,
            dailyLoad: s.defaultLoad,
            microTapMinutes: s.defaultMicroTapMinutes,
            adultSupportActive: s.defaultAdultSupport,
            forecastId: '',
            revealed: false,
            lastXpMsg: ''
          });
          announceSB('Loaded pacing planner scenario: ' + s.title);
        }
        function revealPacing() {
          if (!b2.forecastId) {
            if (typeof addToast === 'function') addToast('Pick a forecast first, then reveal the pacing curve.', 'info');
            return;
          }
          var isCorrect = b2.forecastId === scen.correctForecastId;
          var xpMsg = awardBenchXP('bench2_' + scen.id, isCorrect);
          setB2(function(prev) { return _sbkSafeAssign(prev, { revealed: true, lastXpMsg: xpMsg }); });
        }

        return h('section', {
          'aria-label': __alloT('sel.stressbucket.a11y_energy_pacing_and_early_overflow_catch_planner', "Energy Pacing and Early Overflow Catch Planner"),
          style: { padding: 14, borderRadius: 12, background: _sbkBg('#0f172a'), borderTop: '1px solid ' + _sbkBd('#1e293b'), borderRight: '1px solid ' + _sbkBd('#1e293b'), borderBottom: '1px solid ' + _sbkBd('#1e293b'), borderLeft: '3px solid ' + _sbkBd('#a78bfa'), marginBottom: 12 }
        },
          h('div', { style: { fontSize: 14, fontWeight: 800, color: _sbkFg('#c4b5fd'), marginBottom: 4 } }, '⏱️ Energy-Pacing & Early-Overflow Catch Planner'),
          h('p', { style: { margin: '0 0 10px', fontSize: 12.5, color: _sbkFg('#cbd5e1'), lineHeight: 1.55 } },
            'Map your earliest warning cue to a pre-overflow micro-tap and adult-support trigger, forecast what changes, then compare unpaced vs. paced curves.'
          ),
          h('div', { style: { display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 } },
            _SBK_PACING_SCENARIOS.map(function(s, idx) {
              var active = b2.scenarioIdx === idx;
              return h('button', {
                key: s.id,
                type: 'button',
                'aria-pressed': active,
                onClick: function() { pickPacingScenario(idx); },
                style: { minHeight: 44, padding: '6px 12px', borderRadius: 8, border: '1px solid ' + _sbkBd(active ? '#a78bfa' : '#334155'), background: active ? _sbkSoftBg('rgba(167,139,250,0.18)', '#f3e8ff') : _sbkBg('#1e293b'), color: active ? _sbkFg('#c4b5fd') : _sbkFg('#cbd5e1'), cursor: 'pointer', fontSize: 12, fontWeight: 700 }
              }, s.title);
            })
          ),
          h('div', { style: { padding: 10, borderRadius: 8, background: _sbkBg('#1e293b'), border: '1px solid ' + _sbkBd('#334155'), marginBottom: 10, fontSize: 12.5, color: _sbkFg('#e2e8f0'), lineHeight: 1.55 } }, scen.prompt),

          // Early warning cue picker
          h('div', { style: { marginBottom: 10 } },
            h('div', { style: { fontSize: 12, fontWeight: 800, color: _sbkFg('#e9d5ff'), marginBottom: 6 } }, 'Choose your earliest warning cue:'),
            h('div', { style: { display: 'flex', gap: 6, flexWrap: 'wrap' } },
              _SBK_OVERFLOW_CUES.map(function(c) {
                var active = b2.cueId === c.id;
                return h('button', {
                  key: c.id,
                  type: 'button',
                  'aria-pressed': active,
                  onClick: function() { setB2(function(prev) { return _sbkSafeAssign(prev, { cueId: c.id }); }); },
                  style: { minHeight: 44, padding: '6px 12px', borderRadius: 8, border: '1px solid ' + _sbkBd(active ? '#14b8a6' : '#334155'), background: active ? _sbkSoftBg('rgba(20,184,166,0.18)', '#ccfbf1') : _sbkBg('#1e293b'), color: active ? _sbkFg('#99f6e4') : _sbkFg('#cbd5e1'), cursor: 'pointer', fontSize: 12, fontWeight: 700 }
                }, c.label);
              })
            )
          ),

          // Forecast-before-Reveal
          h('div', { style: { marginBottom: 10 } },
            h('div', { style: { fontSize: 12, fontWeight: 800, color: _sbkFg('#fde68a'), marginBottom: 6 } }, 'Step 1 — Forecast before reveal:'),
            h('div', { style: { display: 'flex', flexDirection: 'column', gap: 6 } },
              scen.forecastOptions.map(function(opt) {
                var picked = b2.forecastId === opt.id;
                return h('button', {
                  key: opt.id,
                  type: 'button',
                  'aria-pressed': picked,
                  onClick: function() { setB2(function(prev) { return _sbkSafeAssign(prev, { forecastId: opt.id }); }); },
                  style: { minHeight: 44, textAlign: 'left', padding: '8px 12px', borderRadius: 8, border: '1px solid ' + _sbkBd(picked ? '#a78bfa' : '#334155'), background: picked ? _sbkSoftBg('rgba(167,139,250,0.18)', '#f3e8ff') : _sbkBg('#1e293b'), color: picked ? _sbkFg('#e9d5ff') : _sbkFg('#cbd5e1'), cursor: 'pointer', fontSize: 12.5, fontWeight: picked ? 800 : 600, lineHeight: 1.45 }
                }, (picked ? '● ' : '○ ') + opt.label);
              })
            )
          ),

          // Sliders + Adult Support Trigger toggle
          h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10, marginBottom: 10 } },
            h('div', { style: { padding: 10, borderRadius: 8, background: _sbkBg('#1e293b'), border: '1px solid ' + _sbkBd('#334155') } },
              h('label', { htmlFor: 'sb-pace-load', style: { display: 'block', fontSize: 12, fontWeight: 700, color: _sbkFg('#fb7185'), marginBottom: 6 } }, 'Daily demand load: ' + b2.dailyLoad + ' / 10'),
              h('input', {
                id: 'sb-pace-load', type: 'range', min: 1, max: 10, step: 1, value: b2.dailyLoad,
                'aria-valuetext': 'Daily demand load ' + b2.dailyLoad + ' out of 10',
                onChange: function(e) { var v = parseInt(e.target.value, 10); setB2(function(prev) { return _sbkSafeAssign(prev, { dailyLoad: isFinite(v) ? v : 7 }); }); },
                style: { width: '100%', minHeight: 44, cursor: 'pointer' }
              })
            ),
            h('div', { style: { padding: 10, borderRadius: 8, background: _sbkBg('#1e293b'), border: '1px solid ' + _sbkBd('#334155') } },
              h('label', { htmlFor: 'sb-pace-minutes', style: { display: 'block', fontSize: 12, fontWeight: 700, color: _sbkFg('#99f6e4'), marginBottom: 6 } }, 'Early micro-tap: ' + b2.microTapMinutes + ' min/day'),
              h('input', {
                id: 'sb-pace-minutes', type: 'range', min: 5, max: 30, step: 5, value: b2.microTapMinutes,
                'aria-valuetext': 'Early micro-tap ' + b2.microTapMinutes + ' minutes per day',
                onChange: function(e) { var v = parseInt(e.target.value, 10); setB2(function(prev) { return _sbkSafeAssign(prev, { microTapMinutes: isFinite(v) ? v : 15 }); }); },
                style: { width: '100%', minHeight: 44, cursor: 'pointer' }
              })
            ),
            h('div', { style: { padding: 10, borderRadius: 8, background: _sbkBg('#1e293b'), border: '1px solid ' + _sbkBd('#334155'), display: 'flex', flexDirection: 'column', justifyContent: 'center' } },
              h('button', {
                type: 'button',
                'aria-pressed': b2.adultSupportActive,
                onClick: function() { setB2(function(prev) { return _sbkSafeAssign(prev, { adultSupportActive: !prev.adultSupportActive }); }); },
                style: { minHeight: 44, padding: '8px 12px', borderRadius: 8, border: '1px solid ' + _sbkBd(b2.adultSupportActive ? '#14b8a6' : '#475569'), background: b2.adultSupportActive ? _sbkSoftBg('rgba(20,184,166,0.18)', '#ccfbf1') : _sbkBg('#0f172a'), color: b2.adultSupportActive ? _sbkFg('#99f6e4') : _sbkFg('#cbd5e1'), cursor: 'pointer', fontSize: 12, fontWeight: 700 }
              }, (b2.adultSupportActive ? '✓ Adult-support trigger ON' : 'Adult-support trigger OFF'))
            )
          ),

          h('div', { style: { display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 10 } },
            h('button', {
              type: 'button',
              onClick: revealPacing,
              style: { minHeight: 44, padding: '8px 16px', borderRadius: 8, border: _sbkHC ? '1px solid #ffff00' : 'none', cursor: 'pointer', background: _sbkSolid('#7c3aed'), color: _sbkFg('#fff'), fontWeight: 800, fontSize: 13 }
            }, b2.revealed ? 'Re-check pacing curve' : 'Reveal pacing curve'),
            b2.lastXpMsg ? h('span', { style: { fontSize: 12, fontWeight: 700, color: _sbkFg('#c4b5fd') } }, b2.lastXpMsg) : null
          ),

          b2.revealed ? h('div', { style: { padding: 12, borderRadius: 10, background: _sbkBg('#1e293b'), border: '1px solid ' + _sbkBd('#334155') } },
            h('p', { style: { margin: '0 0 6px', fontSize: 12.5, fontWeight: 700, color: _sbkFg('#e2e8f0'), lineHeight: 1.55 } }, plan.summary),
            h('p', { style: { margin: '0 0 6px', fontSize: 12, color: _sbkFg('#cbd5e1'), lineHeight: 1.5 } }, h('strong', null, 'Pre-overflow micro-tap: '), plan.recommendedAction),
            h('p', { style: { margin: '0 0 8px', fontSize: 12, color: _sbkFg('#fde68a'), lineHeight: 1.5 } }, h('strong', null, 'Adult-support trigger: '), plan.adultTriggerLine),
            h('div', { style: { overflowX: 'auto' } },
              h('svg', {
                width: '100%', viewBox: '0 0 ' + svgW + ' ' + svgH, style: { maxWidth: svgW, display: 'block', margin: '0 auto' },
                role: 'img', 'aria-labelledby': 'sb-lab2-svg-title sb-lab2-svg-desc'
              },
                h('title', { id: 'sb-lab2-svg-title' }, 'Load vs Recovery Pacing Curve'),
                h('desc', { id: 'sb-lab2-svg-desc' }, plan.summary),
                h('rect', { x: 0, y: 0, width: svgW, height: svgH, rx: 8, fill: _sbkBg('#0b1220') }),
                h('line', { x1: padL, y1: padT, x2: svgW - padR, y2: padT, stroke: _sbkFg('#ef4444'), strokeDasharray: '4 4', strokeWidth: 1.2 }),
                h('text', { x: padL - 6, y: padT + 4, textAnchor: 'end', fontSize: 10, fill: _sbkFg('#fca5a5') }, '100%'),
                h('line', { x1: padL, y1: padT + plotH, x2: svgW - padR, y2: padT + plotH, stroke: _sbkBd('#475569'), strokeWidth: 1 }),
                h('text', { x: padL - 6, y: padT + plotH + 4, textAnchor: 'end', fontSize: 10, fill: _sbkFg('#94a3b8') }, '0%'),
                h('polyline', { fill: 'none', stroke: _sbkHC ? '#ffff00' : '#fb7185', strokeDasharray: '5 4', strokeWidth: 2.2, points: unpacedPts }),
                h('polyline', { fill: 'none', stroke: _sbkHC ? '#ffff00' : '#14b8a6', strokeWidth: 3, points: pacedPoly }),
                pacedPts.map(function(p) {
                  return h('g', { key: p.day },
                    h('circle', { cx: p.x, cy: p.y, r: 4, fill: _sbkHC ? '#ffff00' : '#14b8a6' }),
                    h('text', { x: p.x, y: svgH - 10, textAnchor: 'middle', fontSize: 10, fill: _sbkFg('#cbd5e1') }, p.label)
                  );
                })
              )
            ),
            h('div', { style: { display: 'flex', gap: 14, justifyContent: 'center', marginTop: 6, fontSize: 11, color: _sbkFg('#94a3b8') } },
              h('span', null, '--- Unpaced load (peak ' + plan.peakUnpaced + '%)'),
              h('span', null, '━━ Early-catch paced load (peak ' + plan.peakPaced + '%)')
            ),
            h('div', { className: 'sr-only', style: { position: 'absolute', width: 1, height: 1, padding: 0, margin: -1, overflow: 'hidden', clip: 'rect(0,0,0,0)', border: 0 } },
              h('table', null,
                h('caption', null, '7-Day Unpaced vs Early-Catch Paced Load Data'),
                h('thead', null, h('tr', null, h('th', { scope: 'col' }, 'Day'), h('th', { scope: 'col' }, 'Unpaced %'), h('th', { scope: 'col' }, 'Paced %'), h('th', { scope: 'col' }, 'Recovery Room %'))),
                h('tbody', null,
                  plan.curve.map(function(pt) {
                    return h('tr', { key: pt.day }, h('td', null, pt.label), h('td', null, pt.unpacedLoad + '%'), h('td', null, pt.pacedLoad + '%'), h('td', null, pt.recoveryRoom + '%'));
                  })
                )
              )
            )
          ) : null
        );
      }

      // ═══════════════════════════════════════════════════════════
      // REFLECT
      // ═══════════════════════════════════════════════════════════
      function renderReflect() {
        var stressors = (Array.isArray(d.stressors) ? d.stressors : []);
        var taps = (Array.isArray(d.taps) ? d.taps : []);
        var inflow = totalInflow();
        var outflow = totalOutflow();
        var crushing = stressors.filter(function(s) { return s.weight === 4; });
        var heavy = stressors.filter(function(s) { return s.weight === 3; });
        var bigTaps = taps.filter(function(t) { return t.capacity === 3; });

        return h('div', null,
          h('div', { style: { padding: 14, borderRadius: 10, background: 'rgba(20,184,166,0.08)', borderTop: '1px solid rgba(20,184,166,0.3)', borderRight: '1px solid rgba(20,184,166,0.3)', borderBottom: '1px solid rgba(20,184,166,0.3)', borderLeft: '3px solid #14b8a6', marginBottom: 14, fontSize: 13, color: _sbkFg('#99f6e4'), lineHeight: 1.65 } },
            h('strong', null, '💭 The bucket model is descriptive, not prescriptive. '),
            'It does not say "drain your bucket better." It says "see clearly what is in there, and decide what is yours to act on."'
          ),

          inflow > outflow + 5 ? h('div', { style: { padding: 12, borderRadius: 10, background: 'rgba(239,68,68,0.10)', borderTop: '1px solid rgba(239,68,68,0.3)', borderRight: '1px solid rgba(239,68,68,0.3)', borderBottom: '1px solid rgba(239,68,68,0.3)', borderLeft: '3px solid #ef4444', marginBottom: 10 } },
            h('div', { style: { fontSize: 13, color: _sbkFg('#fca5a5'), fontWeight: 800, marginBottom: 6 } }, '⚠️ Inflow is significantly higher than outflow'),
            h('p', { style: { margin: 0, color: _sbkFg('#fecaca'), fontSize: 13, lineHeight: 1.65 } },
              'Your inflow is ' + inflow + ' and your outflow is ' + outflow + '. That is the kind of imbalance that runs people down over time. Two questions worth sitting with: (1) Is there a stressor on the inflow list that an adult could actually help reduce? (a workload, a conflict, a financial thing.) (2) Is there a tap you used to use that has fallen out of your week, that you could bring back?'
            )
          ) : null,

          crushing.length > 0 ? h('div', { style: { padding: 12, borderRadius: 10, background: 'rgba(239,68,68,0.10)', border: '1px solid rgba(239,68,68,0.3)', marginBottom: 10 } },
            h('div', { style: { fontSize: 13, color: _sbkFg('#fca5a5'), fontWeight: 800, marginBottom: 6 } }, '🔴 Crushing-weight stressors'),
            h('p', { style: { margin: '0 0 6px', color: _sbkFg('#fecaca'), fontSize: 13, lineHeight: 1.65 } },
              'You marked ' + crushing.length + ' stressor' + (crushing.length === 1 ? '' : 's') + ' as crushing-weight: ' + crushing.map(function(s) { return s.label; }).join('; ') + '.'),
            h('p', { style: { margin: 0, color: _sbkFg('#fde68a'), fontSize: 12.5, lineHeight: 1.65, fontStyle: 'italic' } },
              'A crushing-weight stressor is the kind that does not get solved by adding more taps. It usually needs an adult on it with you (counselor, parent, mentor, school psych). If you have not told anyone about a crushing-weight stressor, that is the most useful single move.')
          ) : null,

          taps.length === 0 ? h('div', { style: { padding: 12, borderRadius: 10, background: 'rgba(167,139,250,0.10)', borderTop: '1px solid rgba(167,139,250,0.3)', borderRight: '1px solid rgba(167,139,250,0.3)', borderBottom: '1px solid rgba(167,139,250,0.3)', borderLeft: '3px solid #a78bfa', marginBottom: 10 } },
            h('div', { style: { fontSize: 13, color: _sbkFg('#c4b5fd'), fontWeight: 800, marginBottom: 6 } }, '💭 No taps listed'),
            h('p', { style: { margin: 0, color: _sbkFg('#e9d5ff'), fontSize: 13, lineHeight: 1.65 } },
              'You have not added anything to the outflow side. Sometimes that is because you do not have any practices that help; sometimes it is because they do not feel "big enough" to count. They count. A 10-minute walk counts. Texting one friend counts. Watching one episode of a show that makes you feel like yourself counts. Add what is actually there.')
          ) : null,

          bigTaps.length > 0 ? h('div', { style: { padding: 12, borderRadius: 10, background: 'rgba(167,139,250,0.08)', border: '1px solid rgba(167,139,250,0.3)', marginBottom: 10 } },
            h('div', { style: { fontSize: 13, color: _sbkFg('#c4b5fd'), fontWeight: 800, marginBottom: 6 } }, '🛟 Your biggest taps'),
            h('p', { style: { margin: 0, color: _sbkFg('#e9d5ff'), fontSize: 13, lineHeight: 1.65 } },
              'These are doing the most work for you right now: ' + bigTaps.map(function(t) { return t.label; }).join('; ') + '. Worth noticing. If one of these is taken away (e.g. a sport season ends, a friend moves), you will probably need to find a new big tap, not just hope.')
          ) : null,

          h('div', { style: { padding: 12, borderRadius: 10, background: 'rgba(245,158,11,0.08)', borderTop: '1px solid rgba(245,158,11,0.3)', borderRight: '1px solid rgba(245,158,11,0.3)', borderBottom: '1px solid rgba(245,158,11,0.3)', borderLeft: '3px solid #f59e0b', marginBottom: 10 } },
            h('div', { style: { fontSize: 13, color: _sbkFg('#fcd34d'), fontWeight: 800, marginBottom: 6 } }, '⚖️ Honest reflection question'),
            h('p', { style: { margin: 0, color: _sbkFg('#fde68a'), fontSize: 13, lineHeight: 1.65 } },
              'Looking at your inflow side: which of those stressors is yours to act on, and which is structural? Structural stressors (a school policy, a family situation, a financial reality) are not your fault to "cope better" with. The bucket model is honest about this; if a structural stressor is pouring in at a heavy rate, the only real fix is at the source, not at your taps.'
            )
          ),

          // Escalation callout — reflecting is a useful step, but some buckets need more than self-help
          h('div', {
            style: { padding: 12, borderRadius: 10, background: 'rgba(239,68,68,0.12)', borderLeft: '3px solid #ef4444', marginBottom: 10, fontSize: 12, color: _sbkFg('#fecaca'), lineHeight: 1.65 } },
            h('div', { style: { fontWeight: 800, marginBottom: 4, color: _sbkFg('#fca5a5') } }, '🩺 When reflecting isn\'t enough'),
            h('ul', { style: { margin: 0, padding: '0 0 0 18px', color: _sbkFg('#fed7aa') } },
              h('li', null, 'Distress lasting most of the day, most days, for 2+ weeks'),
              h('li', null, 'Coping strategies that used to work no longer do'),
              h('li', null, 'Functioning declining at school, work, or in relationships'),
              h('li', null, 'Thoughts of self-harm or suicide — 988 (call/text) or text HOME to 741741 right now'),
              h('li', null, 'Substance use you can\'t stop'),
              h('li', null, 'Talk to a school counselor, therapist, or doctor — this tool supports care, not replaces it')
            )
          ),

          renderPacingPlanner(),
          renderOfflineCoach('reflect'),

          softPointer()
        );
      }

      // ═══════════════════════════════════════════════════════════
      // PRINT
      // ═══════════════════════════════════════════════════════════
      function renderPrintView() {
        var stressors = (Array.isArray(d.stressors) ? d.stressors : []);
        var taps = (Array.isArray(d.taps) ? d.taps : []);
        var overflow = (Array.isArray(d.overflowSigns) ? d.overflowSigns : []);
        return h('div', null,
          h('div', { className: 'no-print', style: { display: 'flex', gap: 10, marginBottom: 14, flexWrap: 'wrap', padding: 12, background: 'rgba(20,184,166,0.10)', borderRadius: 8, border: '1px solid rgba(20,184,166,0.3)' } },
            h('div', { style: { flex: 1, minWidth: 200, fontSize: 12.5, color: _sbkFg('#99f6e4'), lineHeight: 1.55 } },
              h('strong', null, '🖨 Print preview. '),
              'Use your browser\'s print dialog to print or save as PDF.'),
            h('button', { type: 'button', onClick: printNow, style: { padding: '8px 18px', minHeight: 44, borderRadius: 8, border: _sbkHC ? '1px solid #ffff00' : 'none', cursor: 'pointer', background: _sbkHC ? '#000000' : 'linear-gradient(135deg, #115e59 0%, #0f766e 100%)', color: _sbkFg('#fff'), fontWeight: 800, fontSize: 13 } }, '🖨 Print / Save as PDF'),
            h('button', { type: 'button', onClick: function() { goto('bucket'); }, 'aria-label': __alloT('sel.stressbucket.a11y_back', "Back"),
              style: { padding: '8px 18px', minHeight: 44, borderRadius: 8, border: '1px solid ' + _sbkBd('#475569'), background: _sbkBg('#1e293b'), color: _sbkFg('#cbd5e1'), cursor: 'pointer', fontWeight: 700, fontSize: 13 } }, '← Back')
          ),

          h('div', {
            id: 'stressbucket-print-region',
            style: { maxWidth: 760, margin: '0 auto', padding: 32, background: _sbkBg('#fff'), color: _sbkFg('#0f172a'), borderRadius: 8, border: '1px solid #cbd5e1', fontFamily: '"Helvetica Neue", Arial, sans-serif' }
          },
            h('style', null,
              '@media print { body * { visibility: hidden !important; } ' +
              '#stressbucket-print-region, #stressbucket-print-region * { visibility: visible !important; } ' +
              '#stressbucket-print-region { position: absolute; left: 0; top: 0; width: 100%; box-shadow: none !important; border: none !important; padding: 0 !important; background: #fff !important; color: #0f172a !important; } ' +
              '#stressbucket-print-region * { background: transparent !important; color: #0f172a !important; border-color: #888 !important; } ' +
              '.no-print { display: none !important; } ' +
              '@page { margin: 0.5in; } }'
            ),

            h('div', { style: { paddingBottom: 14, marginBottom: 20, borderBottom: '3px solid #0d9488' } },
              h('div', { style: { fontSize: 10, color: _sbkFg('#64748b'), textTransform: 'uppercase', letterSpacing: 1, fontWeight: 700, marginBottom: 2 } }, 'Stress Bucket'),
              h('h1', { style: { margin: 0, fontSize: 28, fontWeight: 900 } }, 'My Stress Bucket'),
              d.lastUpdated ? h('div', { style: { fontSize: 12, color: _sbkFg('#475569'), marginTop: 4 } }, 'Updated ' + d.lastUpdated) : null,
              h('div', { style: { fontSize: 12, color: _sbkFg('#475569'), marginTop: 4 } }, 'Inflow total: ' + totalInflow() + '  ·  Outflow total: ' + totalOutflow())
            ),

            // Stressors
            h('div', { style: { marginBottom: 16, pageBreakInside: 'avoid' } },
              h('div', { style: { background: _sbkSolid('#fb7185'), border: _sbkHC ? '1px solid #ffff00' : 'none', color: _sbkFg('#fff'), padding: '6px 12px', borderRadius: 4, marginBottom: 6, fontSize: 13, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.5 } }, 'Stressors (inflow)'),
              stressors.length > 0
                ? h('ul', { style: { margin: 0, padding: '0 0 0 24px', color: _sbkFg('#0f172a'), fontSize: 13, lineHeight: 1.65 } },
                    stressors.map(function(s, i) {
                      var w = WEIGHTS.find(function(w) { return w.value === s.weight; }) || WEIGHTS[1];
                      return h('li', { key: i }, s.label + '  (' + w.label + ')');
                    }))
                : h('div', { style: { fontSize: 11, color: _sbkFg('#475569'), fontStyle: 'italic' } }, '(none added)')
            ),

            // Taps
            h('div', { style: { marginBottom: 16, pageBreakInside: 'avoid' } },
              h('div', { style: { background: _sbkSolid('#7c3aed'), border: _sbkHC ? '1px solid #ffff00' : 'none', color: _sbkFg('#fff'), padding: '6px 12px', borderRadius: 4, marginBottom: 6, fontSize: 13, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.5 } }, 'Taps (outflow)'),
              taps.length > 0
                ? h('ul', { style: { margin: 0, padding: '0 0 0 24px', color: _sbkFg('#0f172a'), fontSize: 13, lineHeight: 1.65 } },
                    taps.map(function(t, i) {
                      var c = CAPACITIES.find(function(c) { return c.value === t.capacity; }) || CAPACITIES[0];
                      return h('li', { key: i }, t.label + '  (' + c.label + ')');
                    }))
                : h('div', { style: { fontSize: 11, color: _sbkFg('#475569'), fontStyle: 'italic' } }, '(none added)')
            ),

            // Overflow
            h('div', { style: { marginBottom: 16, pageBreakInside: 'avoid' } },
              h('div', { style: { background: _sbkSolid('#dc2626'), border: _sbkHC ? '1px solid #ffff00' : 'none', color: _sbkFg('#fff'), padding: '6px 12px', borderRadius: 4, marginBottom: 6, fontSize: 13, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.5 } }, 'How overflow shows up in me'),
              overflow.length > 0
                ? h('ul', { style: { margin: 0, padding: '0 0 0 24px', color: _sbkFg('#0f172a'), fontSize: 13, lineHeight: 1.65 } },
                    overflow.map(function(s, i) { return h('li', { key: i }, s); }))
                : h('div', { style: { fontSize: 11, color: _sbkFg('#475569'), fontStyle: 'italic' } }, '(none added)')
            ),

            h('div', { style: { marginTop: 20, paddingTop: 12, borderTop: '1px solid #cbd5e1', fontSize: 9, color: _sbkFg('#475569'), textAlign: 'center', lineHeight: 1.5 } },
              'Stress Bucket model from Brabban, A. and Turkington, D. (2002), adapted widely in NHS IAPT and Mind UK practice. ',
              'Created with AlloFlow SEL Hub.'
            )
          ),

          softPointer()
        );
      }

      // ═══════════════════════════════════════════════════════════
      // ABOUT
      // ═══════════════════════════════════════════════════════════
      function renderAbout() {
        return h('div', null,
          (window.SelHubStandards && window.SelHubStandards.render ? window.SelHubStandards.render('stressBucket', h, ctx) : null),
          h('div', { style: { padding: 16, borderRadius: 12, background: _sbkBg('#0f172a'), border: '1px solid #1e293b', marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _sbkFg('#5eead4'), fontSize: 16 } }, 'What the Stress Bucket is'),
            h('p', { style: { margin: '0 0 10px', color: _sbkFg('#e2e8f0'), fontSize: 13.5, lineHeight: 1.7 } },
              'The Stress Bucket is a capacity model. You picture yourself carrying a bucket. Stressors pour in from the top, sized by how heavy each one is. Coping practices, supports, sleep, and time function as taps that drain the bucket out the side. When inflow exceeds outflow, the bucket overflows, and overflow shows up as the early-warning signs you already know about yourself (sleep changes, mood, body, behavior).'
            ),
            h('p', { style: { margin: 0, color: _sbkFg('#e2e8f0'), fontSize: 13.5, lineHeight: 1.7 } },
              'The point of the visual is to see capacity clearly. Two students can be carrying the same workload and one is fine because the rest of their bucket is light; the other is overflowing because of what is happening at home. The bucket is not graded; it is a picture.'
            )
          ),

          h('div', { style: { padding: 16, borderRadius: 12, background: _sbkBg('#0f172a'), border: '1px solid #1e293b', marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _sbkFg('#5eead4'), fontSize: 16 } }, 'Where the model comes from'),
            h('p', { style: { margin: 0, color: _sbkFg('#cbd5e1'), fontSize: 13, lineHeight: 1.7 } },
              'The Stress Bucket is part of the wider Cognitive Behavioral Therapy (CBT) tradition. The version most commonly used in mental-health education comes from Alison Brabban and Douglas Turkington (2002), originally developed for cognitive therapy of psychosis. The metaphor was adopted broadly by NHS Improving Access to Psychological Therapies (IAPT) self-help materials and by Mind UK as an accessible explanation of the relationship between stressors, coping resources, and symptom onset. The visual you are looking at is the same one used in many UK secondary schools and community mental-health services.'
            )
          ),

          // Sources
          h('div', { style: { padding: 16, borderRadius: 12, background: _sbkBg('#0f172a'), border: '1px solid #1e293b', marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _sbkFg('#5eead4'), fontSize: 16 } }, '📚 Sources and learn more'),
            h('div', { style: { fontSize: 12, color: _sbkFg('#94a3b8'), marginBottom: 10, lineHeight: 1.55 } }, 'Authoritative resources for the Stress Bucket model.'),
            sourceCard('Brabban, A. and Turkington, D. (2002)', '"The Search for Meaning: Detecting Congruence Between Life Events, Underlying Schema and Psychotic Symptoms," in A. P. Morrison (Ed.), A Casebook of Cognitive Therapy for Psychosis, Brunner-Routledge', 'The clinical chapter where the Stress Bucket as taught today is presented in CBT for psychosis. Foundational publication.', null),
            sourceCard('Turkington, D., Kingdon, D., and Weiden, P. J. (2006)', '"Cognitive Behavior Therapy for Schizophrenia," American Journal of Psychiatry, 163(3), 365-373', 'Peer-reviewed overview of CBT for psychosis including the bucket model in clinical practice.', null),
            sourceCard('NHS Mental Health Self-Help', 'nhs.uk/mental-health/self-help', 'UK NHS resources, including the Stress Bucket framing in Improving Access to Psychological Therapies (IAPT) self-help materials.', 'https://www.nhs.uk/mental-health/self-help/'),
            sourceCard('Mind UK', 'mind.org.uk', 'UK mental-health charity; Stress Bucket adapted for accessible public-facing mental health education. Free resources.', 'https://www.mind.org.uk/')
          ),

          // Honest limits
          h('div', { style: { padding: 16, borderRadius: 12, background: 'rgba(245,158,11,0.08)', borderTop: '1px solid rgba(245,158,11,0.3)', borderRight: '1px solid rgba(245,158,11,0.3)', borderBottom: '1px solid rgba(245,158,11,0.3)', borderLeft: '3px solid #f59e0b', marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _sbkFg('#fcd34d'), fontSize: 15 } }, '⚖️ Honest limits'),
            h('ul', { style: { margin: 0, padding: '0 0 0 20px', color: _sbkFg('#fde68a'), fontSize: 13, lineHeight: 1.75 } },
              h('li', null, 'The bucket model can be used to imply that all stress is individually drainable through better coping. It is not. Many inflows are structural: poverty, racism, ableism, housing instability, oppressive school environments, family violence. Adding more "taps" does not fix a structural inflow; the source has to change.'),
              h('li', null, 'The model is helpful for self-awareness and for naming overflow signs early. It is not a clinical diagnostic.'),
              h('li', null, 'The weight ratings (light/medium/heavy/crushing) and the capacity ratings (little drain/medium drain/big drain) are subjective. Two people in the same situation may weight the same stressor differently. Your weights are honest data; they are not measurements.'),
              h('li', null, 'If your bucket overflows constantly, that is information; it deserves a counselor or therapist on it with you, not just more taps.')
            )
          ),

          h('div', { style: { padding: 12, borderRadius: 10, background: 'rgba(20,184,166,0.10)', borderTop: '1px solid rgba(20,184,166,0.3)', borderRight: '1px solid rgba(20,184,166,0.3)', borderBottom: '1px solid rgba(20,184,166,0.3)', borderLeft: '3px solid #14b8a6', fontSize: 12.5, color: _sbkFg('#99f6e4'), lineHeight: 1.6 } },
            h('strong', null, '📝 Notes for educators: '),
            'The Stress Bucket pairs well with the Window of Tolerance: the Window is about real-time arousal, the Bucket is about accumulated load. A student whose bucket is overflowing is more likely to live outside their Window. The pair gives students two complementary self-knowledge tools without overcomplicating things.'
          ),

          softPointer()
        );
      }

      function sourceCard(authorYear, title, blurb, url) {
        return h('div', { style: { padding: 10, borderRadius: 8, background: _sbkBg('#1e293b'), border: '1px solid #334155', marginBottom: 8 } },
          h('div', { style: { fontSize: 11, color: _sbkFg('#5eead4'), fontWeight: 700, marginBottom: 2 } }, authorYear),
          url
            ? h('a', { href: url, target: '_blank', rel: 'noopener noreferrer',
                style: { fontSize: 13, color: _sbkFg('#99f6e4'), fontWeight: 700, textDecoration: 'underline', display: 'inline-flex', alignItems: 'center', minHeight: 44, marginBottom: 2 } }, title + ' ↗')
            : h('div', { style: { fontSize: 13, color: _sbkFg('#99f6e4'), fontWeight: 700, marginBottom: 4 } }, title),
          h('div', { style: { fontSize: 12, color: _sbkFg('#cbd5e1'), lineHeight: 1.55 } }, blurb)
        );
      }

      var body;
      if (view === 'edit') body = renderEdit();
      else if (view === 'reflect') body = renderReflect();
      else if (view === 'print') body = renderPrintView();
      else if (view === 'about') body = renderAbout();
      else body = renderBucket();

      var profileSwitched = prevProfileRef.current !== profileId;
      var activeCrisis = !profileSwitched && !!(crisisState && crisisState.active && (!crisisState.profileId || crisisState.profileId === profileId));
      var persistedCrisis = !profileSwitched && d._crisisTier >= 3 && (!d._crisisProfileId || d._crisisProfileId === profileId);
      var showCrisisBanner = (activeCrisis && crisisState.tier >= 3) || persistedCrisis;
      var showNudgeBanner = !showCrisisBanner && activeCrisis && crisisState.tier === 2;
      var crisisResourcesNode = null;
      if (showCrisisBanner && window.SelHub && typeof window.SelHub.renderCrisisResources === 'function') {
        var rawCrEl = window.SelHub.renderCrisisResources(h, _sbkBand);
        crisisResourcesNode = (rawCrEl && typeof rawCrEl === 'object' && React.isValidElement(rawCrEl))
          ? React.cloneElement(rawCrEl, { role: null, 'aria-live': null })
          : rawCrEl;
      }

      return h('div', { className: 'selh-stressbucket', style: { maxWidth: 880, margin: '0 auto', padding: 16 }, role: 'region', 'aria-label': __alloT('sel.stressbucket.a11y_stress_bucket', "Stress Bucket") },
        header(),
        showCrisisBanner
          ? h('div', { role: 'alert', style: { marginBottom: 12, padding: 14, borderRadius: 10, background: _sbkSoftBg('rgba(239,68,68,0.16)', '#fef2f2'), border: '2px solid ' + _sbkBd('#ef4444'), color: _sbkFg('#fecaca') } },
              h('div', { style: { fontSize: 13.5, fontWeight: 800, color: _sbkFg('#fecaca'), marginBottom: 8, lineHeight: 1.55 } },
                (activeCrisis && crisisState.message) ? crisisState.message : _SBK_CRISIS_MSG
              ),
              crisisResourcesNode ? h('div', { style: { marginBottom: 8 } }, crisisResourcesNode) : null,
              h('button', {
                type: 'button',
                onClick: function() { lastFlagKeyRef.current = ''; setCrisisState(null); setSB({ _crisisTier: 0, _crisisProfileId: '' }); },
                style: { minHeight: 44, padding: '8px 14px', borderRadius: 8, border: '1px solid ' + _sbkBd('#ef4444'), background: _sbkBg('#1e293b'), color: _sbkFg('#e2e8f0'), cursor: 'pointer', fontSize: 12.5, fontWeight: 700 }
              }, 'Dismiss safety notice')
            )
          : (showNudgeBanner
            ? h('div', { role: 'status', style: { marginBottom: 12, padding: 12, borderRadius: 10, background: _sbkSoftBg('rgba(245,158,11,0.14)', '#fffbeb'), border: '1px solid ' + _sbkBd('#f59e0b'), color: _sbkFg('#fde68a') } },
                h('div', { style: { fontSize: 13, lineHeight: 1.55, marginBottom: 8 } }, crisisState.message || _SBK_NUDGE_MSG),
                h('button', {
                  type: 'button',
                  onClick: function() { lastFlagKeyRef.current = ''; setCrisisState(null); },
                  style: { minHeight: 44, padding: '8px 14px', borderRadius: 8, border: '1px solid ' + _sbkBd('#f59e0b'), background: _sbkBg('#1e293b'), color: _sbkFg('#e2e8f0'), cursor: 'pointer', fontSize: 12.5, fontWeight: 700 }
                }, 'Dismiss note')
              )
            : null),
        navTabs(),
        h('div', { id: 'sb-panel-' + view, role: 'tabpanel', 'aria-labelledby': 'sb-tab-' + view }, body)
      );
    }
  });

})();
}
