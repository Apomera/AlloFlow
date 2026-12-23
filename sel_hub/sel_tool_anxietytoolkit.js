// ═══════════════════════════════════════════════════════════════
// sel_tool_anxietytoolkit.js — Anxiety Toolkit
// CBT-based anxiety self-help: psychoeducation (what anxiety
// actually is vs. what it feels like), the worry tree (productive
// vs unproductive worry), scheduled worry time, decatastrophizing,
// grounding skills, and a self-inventory of personal anxiety
// patterns.
// Sources: Beck Institute, AACAP, Anxiety and Depression
// Association of America (ADAA), NICE adolescent anxiety guidance.
// Registered tool ID: "anxietyToolkit"
// Category: self-regulation
// ═══════════════════════════════════════════════════════════════

window.SelHub = window.SelHub || {
  _registry: {}, _order: [],
  registerTool: function(id, config) { config.id = id; config.ready = config.ready !== false; this._registry[id] = config; if (this._order.indexOf(id) === -1) this._order.push(id); },
  isRegistered: function(id) { return !!this._registry[id]; },
  renderTool: function(id, ctx) { var tool = this._registry[id]; if (!tool || !tool.render) return null; return tool.render(ctx); }
};

if (!(window.SelHub.isRegistered && window.SelHub.isRegistered('anxietyToolkit'))) {
(function() {
  'use strict';

  (function() {
    if (typeof document === 'undefined') return;
    if (document.head && !document.getElementById('allo-anxiety-a11y-css')) {
      var st = document.createElement('style');
      st.id = 'allo-anxiety-a11y-css';
      st.textContent =
        '.selh-anxiety button, .selh-anxiety a, .selh-anxiety input, .selh-anxiety textarea, .selh-anxiety summary { touch-action: manipulation; }\n' +
        '.selh-anxiety button:focus-visible, .selh-anxiety a:focus-visible, .selh-anxiety input:focus-visible, .selh-anxiety textarea:focus-visible, .selh-anxiety summary:focus-visible, .selh-anxiety [tabindex="0"]:focus-visible { outline: 3px solid #06b6d4 !important; outline-offset: 2px !important; }\n' +
        '.selh-anxiety button:not(:disabled):hover { filter: brightness(1.06); }\n' +
        '@media (prefers-reduced-motion: reduce) { .selh-anxiety *, .selh-anxiety *::before, .selh-anxiety *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; } }\n' +
        '@media (forced-colors: active) { .selh-anxiety button, .selh-anxiety [role="tab"], .selh-anxiety input, .selh-anxiety textarea { border: 1px solid ButtonText !important; } .selh-anxiety [role="tab"][aria-selected="true"] { background: Highlight !important; color: HighlightText !important; forced-color-adjust: none; } }';
      document.head.appendChild(st);
    }
    if (!document.body || document.getElementById('allo-live-anxiety')) return;
    var liveRegion = document.createElement('div');
    liveRegion.id = 'allo-live-anxiety';
    liveRegion.setAttribute('aria-live', 'polite');
    liveRegion.setAttribute('aria-atomic', 'true');
    liveRegion.setAttribute('role', 'status');
    liveRegion.className = 'sr-only';
    liveRegion.style.cssText = 'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);border:0';
    document.body.appendChild(liveRegion);
  })();

  function isImeComposing(e) {
    return !!(e && (e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || (e.nativeEvent && e.nativeEvent.keyCode === 229)));
  }

  var ANXIETY_GUIDANCE = {
    elementary: {
      homeTitle: 'Anxiety is a body alarm, not a flaw.',
      homeIntro: 'Worry can show up as big body feelings, stomach feelings, or what-if thoughts. Try one small skill, and ask a trusted adult to help when the alarm feels too big.',
      support: 'If worry keeps getting in the way of school, sleep, eating, play, or relationships, tell a trusted adult and ask for help. This toolkit is a companion, not therapy.'
    },
    middle: {
      homeTitle: 'Anxiety is a body alarm, not a flaw.',
      homeIntro: 'Anxiety can show up in your body, thoughts, choices, and relationships. Learn to notice the alarm, choose a skill, and ask for support when it starts taking over.',
      support: 'If anxiety keeps interfering with school, sleep, eating, or relationships for more than a few weeks, tell a trusted adult or clinician. This toolkit is a companion, not therapy.'
    },
    high: {
      homeTitle: 'Anxiety is a body alarm, not a flaw.',
      homeIntro: 'Anxiety is an alarm system designed to protect you. This toolkit helps you notice when the alarm is too loud, choose a skill, and connect with human support when anxiety starts taking over.',
      support: 'If anxiety significantly interferes with school, sleep, eating, or relationships for more than a few weeks, talk with a trusted adult or clinician. This toolkit is a companion, not therapy.'
    }
  };
  function defaultState() {
    return {
      view: 'triage',
      // Triage gate
      skippedTriage: false,        // remembered: returning users skip the gate
      triageSuicidal: null,        // 'yes' | 'no' | 'prefer-not'
      triageIntensity: 5,          // 1-10 slider
      triageBasicNeeds: null,      // 'yes' | 'somewhat' | 'no'
      // Worry tree state
      worryItem: '',
      worryActionable: null,    // true/false
      worryAction: '',
      worryLetGoNotes: '',
      // Worry time
      parkedWorries: [],        // [{text, date}]
      worryTimeStart: '17:00',  // default 5pm
      worryTimeMinutes: 20,
      // Decatastrophizing
      catastrophe: '',
      worstCase: '',
      bestCase: '',
      mostLikely: '',
      copingPlan: '',
      // Personal patterns
      myTriggers: [],
      myBodySigns: [],
      mySigsThoughts: [],
      myWhatHelps: [],
      lastUpdated: null
    };
  }

  function todayISO() {
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var dd = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + dd;
  }

  // ── Extended Anxiety Content Library ──

  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  // ── Wave 40: Proto-safety, deep freeze, fail-silent mute/cleanup, 4-layer dual-pass crisis, XP locks & pure engine ──
  function _anxIsSafeKey(k) {
    return typeof k === 'string' && k !== '__proto__' && k !== 'constructor' && k !== 'prototype';
  }
  function _anxSafeAssign() {
    var out = {};
    for (var a = 0; a < arguments.length; a++) {
      var src = arguments[a];
      if (!src || typeof src !== 'object' || Array.isArray(src)) continue;
      var keys = Object.keys(src);
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i];
        if (_anxIsSafeKey(k)) out[k] = src[k];
      }
    }
    return out;
  }
  function _anxObj(v) {
    return (v && typeof v === 'object' && !Array.isArray(v)) ? v : {};
  }
  function _anxStr(v, fallback) {
    return typeof v === 'string' ? v : (fallback || '');
  }
  function _anxStrArr(v) {
    if (!Array.isArray(v)) return [];
    var out = [];
    for (var i = 0; i < v.length; i++) {
      if (typeof v[i] === 'string') out.push(v[i]);
    }
    return out;
  }
  function _anxParkedArr(v) {
    if (!Array.isArray(v)) return [];
    var out = [];
    for (var i = 0; i < v.length; i++) {
      var item = v[i];
      if (item && typeof item === 'object' && typeof item.text === 'string') {
        out.push({ text: item.text, date: typeof item.date === 'string' ? item.date : '' });
      }
    }
    return out;
  }
  function _anxDeepFreeze(obj, seen) {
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
        if (val !== null && (typeof val === 'object' || typeof val === 'function')) _anxDeepFreeze(val, seen);
      }
      if (typeof obj === 'function' && obj.prototype && typeof obj.prototype === 'object') {
        _anxDeepFreeze(obj.prototype, seen);
      }
    } catch (_) {}
    try { if (!Object.isFrozen(obj)) Object.freeze(obj); } catch (_) {}
    return obj;
  }

  // ── Fail-silent mute + tracked timer/speech cleanup ──
  var _anxTimers = [];
  function _anxIsMuted() {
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
  function _anxCleanup() {
    for (var i = 0; i < _anxTimers.length; i++) {
      try { clearTimeout(_anxTimers[i]); } catch (_) {}
    }
    _anxTimers.length = 0;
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
  function _anxProfileId(ctx) {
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
  function _anxXpKey(profileId, benchKey) {
    return 'allo_anx_xp_' + encodeURIComponent(String(profileId || 'default')) + '_' + String(benchKey || 'bench');
  }
  function _anxHasXpLock(profileId, benchKey, persistedLocks) {
    var safeLocks = _anxObj(persistedLocks);
    var pKey = String(profileId || 'default');
    var pMap = _anxIsSafeKey(pKey) ? _anxObj(safeLocks[pKey]) : {};
    if (_anxIsSafeKey(benchKey) && pMap[benchKey] === true) return true;
    var sk = _anxXpKey(pKey, benchKey);
    try {
      if (typeof window !== 'undefined' && window.localStorage && window.localStorage.getItem(sk) === '1') return true;
    } catch (_) {}
    try {
      if (typeof window !== 'undefined' && window.sessionStorage && window.sessionStorage.getItem(sk) === '1') return true;
    } catch (_) {}
    return false;
  }
  function _anxSetXpLock(profileId, benchKey) {
    var sk = _anxXpKey(profileId, benchKey);
    try { if (typeof window !== 'undefined' && window.localStorage) window.localStorage.setItem(sk, '1'); } catch (_) {}
    try { if (typeof window !== 'undefined' && window.sessionStorage) window.sessionStorage.setItem(sk, '1'); } catch (_) {}
  }

  // ── 4-Layer Dual-Pass Normalized Crisis Screening ──
  var _ANX_CRISIS_MSG = 'Your safety matters right now. Please reach out to a trusted adult, teacher, or counselor, call or text 988 (Suicide & Crisis Lifeline), text HOME to 741741 (Crisis Text Line), or call 911 in an emergency. You do not have to carry this alone.';
  var _ANX_NUDGE_MSG = 'Take a gentle pause. If what you wrote feels heavy or close to home, please check in with a trusted adult, teacher, or counselor (call or text 988, text HOME to 741741, or call 911 in an emergency).';
  var _ANX_CRISIS_RE = /\b(?:kill(?:s|ed|ing)?\s+(?:my\s*self|myself)|end(?:s|ed|ing)?\s+(?:my|this)\s+(?:own\s+)?life|end(?:s|ed|ing)?\s+it\s+all|commit(?:s|ted|ting)?\s+suicid(?:e|al)|suicid(?:e|es|al|ing|ality)|want(?:s|ed|ing)?\s+to\s+(?:die|be\s+dead|kill\s+myself|end\s+my\s+life)|wish(?:es|ed|ing)?\s+i\s+(?:were|was)\s+dead|(?:do(?:es)?\s*n['\u2019]?t|do\s+not|never)\s+want\s+to\s+(?:live|be\s+alive|exist)|no\s+reason\s+to\s+live|better\s+off\s+dead|hurt(?:s|ing)?\s+(?:my\s*self|myself)|harm(?:s|ed|ing)?\s+(?:my\s*self|myself)|self[\s-]?harm(?:s|ed|ing)?|cut(?:s|ting)?\s+(?:my\s*self|myself)|overdos(?:e|es|ed|ing)\s+on|tak(?:e|es|ing|ken)\s+my\s+(?:own\s+)?life|hang(?:s|ed|ing)?\s+(?:my\s*self|myself)|my\s+(?:dad|mom|father|mother|stepdad|stepmom|uncle|aunt|brother|sister|parent|coach|teacher|babysitter|neighbor)\s+(?:hits?|beats?|hurts?|abuses?|touches?|molests?)\s+me|being\s+(?:abused|beaten|molested|hurt)\s+at\s+home|not\s+safe\s+at\s+home|hits?\s+me\s+(?:at\s+home|every\s+day|all\s+the\s+time)|touched\s+me\s+(?:inappropriately|badly|where)|afraid\s+to\s+go\s+home|sexually\s+abused?|shoot\s+up\s+(?:the\s+|my\s+)?school|bring\s+a\s+(?:gun|knife|weapon)\s+to\s+school|bomb\s+(?:the\s+|my\s+)?school|kill\s+(?:my\s+)?(?:classmates|teacher|everyone|them)|hurt\s+(?:my\s+)?(?:classmates|teacher|everyone)|stab\s+(?:someone|my\s+classmate|him|her|them))\b/i;
  var _ANX_INVISIBLE_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u00AD\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g;

  function _anxCrisisForms(raw) {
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
    var stripped = fold(s.replace(_ANX_INVISIBLE_RE, ''));
    var spaced = fold(s.replace(_ANX_INVISIBLE_RE, ' '));
    return stripped === spaced ? [stripped] : [stripped, spaced];
  }
  function _anxItemLabel(item) {
    if (typeof item === 'string') return item.toLowerCase();
    if (!item || typeof item !== 'object') return '';
    return [item.severity, item.level, item.category, item.type, item.label, item.name, item.kind, item.reason]
      .map(function(x) { return String(x == null ? '' : x); })
      .join(' ')
      .toLowerCase();
  }
  function _anxCrisisObjHit(item, depth) {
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
      if (Array.isArray(nests[ni]) && nests[ni].some(function(f) { return _anxCrisisObjHit(f, depth + 1); })) return true;
    }
    var sevLower = typeof item.severity === 'string' ? item.severity.toLowerCase() : '';
    var lvlLower = typeof item.level === 'string' ? item.level.toLowerCase() : '';
    if (sevLower === 'critical' || lvlLower === 'critical' || lvlLower === 'crisis') return true;
    if (item.matched === false || item.detected === false || item.flagged === false) return false;
    var label = _anxItemLabel(item);
    if (/(critical|crisis|self[_\s-]?harm|suicid|abuse|harm[_\s-]?to[_\s-]?others|violence)/.test(label)) return true;
    return false;
  }
  function _anxHighNudgeHit(item) {
    if (!item) return false;
    if (typeof item === 'string') return /^(high|nudge|warn|caution)$/i.test(item.trim());
    if (typeof item !== 'object') return false;
    return item.action === 'nudge' || /\bhigh\b/.test(_anxItemLabel(item));
  }
  function _anxCallSafe(obj, name, arg) {
    try { return { ok: true, value: obj[name](arg) }; } catch (_) { return { ok: false, value: null }; }
  }
  function _anxScreenForm(norm, src) {
    var l1Nudge = null;
    var l3Nudge = null;
    var win = typeof window !== 'undefined' ? window : {};
    function makeBlock(layer, basePayload) {
      var payload = _anxSafeAssign({ category: 'self_harm' }, basePayload && typeof basePayload === 'object' ? basePayload : {}, {
        toolId: 'anxietyToolkit',
        source: src,
        layer: layer,
        tier: 3,
        snippet: norm.slice(0, 120),
        context: norm.slice(0, 100),
        aiGenerated: false,
        severity: 'critical'
      });
      return { action: 'block', flagged: true, crisis: true, nudge: false, tier: 3, severity: 'critical', layer: layer, message: _ANX_CRISIS_MSG, payload: payload };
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
          toolId: 'anxietytoolkit',
          onSafetyFlag: function(p) { if (!l1Buf) l1Buf = p || { severity: 'high' }; }
        });
        if (r1 === false || _anxCrisisObjHit(r1)) {
          return makeBlock('L1', (l1Buf && _anxCrisisObjHit(l1Buf)) ? l1Buf : (r1 && typeof r1 === 'object' ? r1 : null));
        }
        if (l1Buf && _anxCrisisObjHit(l1Buf)) {
          return makeBlock('L1', l1Buf);
        }
        if ((r1 && typeof r1 === 'object' && r1.action === 'nudge') || (l1Buf && _anxHighNudgeHit(l1Buf))) {
          l1Nudge = {
            action: 'nudge',
            flagged: true,
            crisis: false,
            nudge: true,
            tier: 2,
            severity: 'high',
            layer: 'L1',
            message: (r1 && typeof r1.message === 'string' && r1.message.trim()) ? r1.message.trim() : _ANX_NUDGE_MSG,
            payload: _anxSafeAssign({ severity: 'high' }, l1Buf || {}, { toolId: 'anxietyToolkit', source: src, layer: 'L1', tier: 2, snippet: norm.slice(0, 120), context: norm.slice(0, 100), aiGenerated: false })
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
        if (_anxCrisisObjHit(r2)) return makeBlock('L2', r2 && typeof r2 === 'object' ? r2 : null);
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
          var cr = _anxCallSafe(chk, methods[mi], norm);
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
        if (_anxCrisisObjHit(items[i3])) hit = items[i3];
      }
      if (hit) return makeBlock('L3', hit && typeof hit === 'object' ? hit : null);
      for (i3 = 0; i3 < items.length && !l3Nudge; i3++) {
        if (_anxHighNudgeHit(items[i3])) {
          var it = items[i3];
          l3Nudge = {
            action: 'nudge',
            flagged: true,
            crisis: false,
            nudge: true,
            tier: 2,
            severity: 'high',
            layer: 'L3',
            message: (it && typeof it === 'object' && typeof it.message === 'string' && it.message.trim()) ? it.message.trim() : _ANX_NUDGE_MSG,
            payload: _anxSafeAssign({ severity: 'high' }, it && typeof it === 'object' ? it : {}, { toolId: 'anxietyToolkit', source: src, layer: 'L3', tier: 2, snippet: norm.slice(0, 120), context: norm.slice(0, 100), aiGenerated: false })
          };
        }
      }
    }
    // Layer 4: Normalized inflected local regex
    if (_ANX_CRISIS_RE.test(norm)) return makeBlock('L4', null);
    return l1Nudge || l3Nudge || null;
  }
  function _anxScreenCrisis(raw, source) {
    var src = (typeof source === 'string' && source) ? source : 'sel_anxietyToolkit_input';
    var forms = _anxCrisisForms(raw);
    var nudge = null;
    for (var i = 0; i < forms.length; i++) {
      if (!forms[i]) continue;
      var res = _anxScreenForm(forms[i], src);
      if (res && res.crisis) return res;
      if (res && !nudge) nudge = res;
    }
    return nudge || { action: 'continue', flagged: false, crisis: false, nudge: false, tier: 0, severity: 'none', layer: 'none', message: '', payload: null };
  }

  // ── Pure Frozen CBT Anxiety Engine (Butler & Hope Worry Tree + Sympathetic Arousal Wave) ──
  var _ANX_WORRY_SCENARIOS = [
    {
      id: 'presentation',
      title: 'Class presentation in 3 days',
      prompt: 'Fictional practice: "My 5-minute slide presentation is Thursday and my mind keeps replaying forgetting my lines."',
      defaultControl: 75,
      defaultTimeframe: 3,
      correctForecast: 'sort_and_act',
      mythNote: 'Butler & Hope (2007) distinguish practical problems from hypothetical loops: worrying harder does not rehearse your slides — one concrete 15-minute run-through does.'
    },
    {
      id: 'tryout-wait',
      title: 'Waiting on tryout results next week',
      prompt: 'Fictional practice: "Auditions are already over, and the list posts in 6 days. I keep checking my phone every ten minutes."',
      defaultControl: 15,
      defaultTimeframe: 6,
      correctForecast: 'park_and_ground',
      mythNote: 'When the event is already done, extra worrying cannot change the outcome — parking the loop and grounding your body protects your energy while you wait.'
    },
    {
      id: 'future-highschool',
      title: 'What if next semester is too hard?',
      prompt: 'Fictional practice: "Next semester starts in 25 days and I keep imagining failing every class before I even see the syllabus."',
      defaultControl: 30,
      defaultTimeframe: 25,
      correctForecast: 'park_and_ground',
      mythNote: 'Far-off hypothetical worries carry high uncertainty. Naming one small check-in date and parking the rest keeps today livable.'
    }
  ];

  var _ANX_WAVE_SCENARIOS = [
    {
      id: 'hallway-surge',
      title: 'Sudden wave before speaking up',
      prompt: 'Fictional practice: Heart speeds up and palms sweat right before raising a hand in class.',
      defaultPeak: 8,
      correctForecast: 'ride_habituates'
    },
    {
      id: 'late-night-spiral',
      title: 'Late-night what-if surge',
      prompt: 'Fictional practice: A sudden spike of stomach knots and racing what-ifs while trying to wind down.',
      defaultPeak: 7,
      correctForecast: 'ride_habituates'
    },
    {
      id: 'social-text',
      title: 'Unanswered message spike',
      prompt: 'Fictional practice: A friend has not replied for two hours and chest tightness rises fast.',
      defaultPeak: 6,
      correctForecast: 'ride_habituates'
    }
  ];

  var _ANX_GROUNDING_MODES = [
    { id: 'feet-floor', label: 'Feet on floor & chair weight', cue: 'Press both heels into the floor for 10 seconds and notice the solid surface holding you.', dropBonus: 0.9 },
    { id: 'sensory-54321', label: '5-4-3-2-1 neutral objects', cue: 'Spot 3 ordinary colors and 2 steady sounds in the room without judging them.', dropBonus: 1.0 },
    { id: 'cold-splash', label: 'Cool water on hands or wrists', cue: 'Run cool water over your hands or hold a cool bottle to signal your nervous system to slow down.', dropBonus: 1.1 },
    { id: 'paced-exhale', label: 'Optional longer-exhale pacing', cue: 'Only if breath work feels comfortable: breathe in gently, then let the exhale last a beat longer. Skip anytime.', dropBonus: 0.95 }
  ];

  function _anxScoreWorryActionability(controlPct, timeframeDays) {
    var ctrl = Math.max(0, Math.min(100, Math.round(Number(controlPct) || 0)));
    var days = Math.max(1, Math.min(30, Math.round(Number(timeframeDays) || 1)));
    var highControl = ctrl >= 50;
    var nearTime = days <= 7;
    var quadrant, routeLabel, recommendedMove;
    if (highControl && nearTime) {
      quadrant = 'act_now';
      routeLabel = 'Concrete First Step Now';
      recommendedMove = 'Pick one 10-to-15 minute concrete action you can do today, put it on your calendar, then close the worry loop.';
    } else if (highControl && !nearTime) {
      quadrant = 'schedule_step';
      routeLabel = 'Schedule Prep Step & Park';
      recommendedMove = 'Choose one small prep date later this week and park the rest of the worry until that scheduled slot.';
    } else if (!highControl && nearTime) {
      quadrant = 'ride_ground';
      routeLabel = 'Ride the Wave & Body-First Grounding';
      recommendedMove = 'Because control is low right now, shift from problem-solving to body-first grounding and riding out the alarm.';
    } else {
      quadrant = 'park_let_go';
      routeLabel = 'Park for Worry Time & Redirect';
      recommendedMove = 'Write it in your scheduled worry time box and redirect attention to one grounding or enjoyable activity right now.';
    }
    var actionabilityScore = Math.max(0, Math.min(100, Math.round((ctrl * 0.72) + ((31 - days) / 30 * 28))));
    var uncertaintyLoad = 100 - actionabilityScore;
    var forecastMatch = (quadrant === 'act_now' || quadrant === 'schedule_step') ? 'sort_and_act' : 'park_and_ground';
    return {
      controlPct: ctrl,
      timeframeDays: days,
      quadrant: quadrant,
      routeLabel: routeLabel,
      recommendedMove: recommendedMove,
      actionabilityScore: actionabilityScore,
      uncertaintyLoad: uncertaintyLoad,
      forecastMatch: forecastMatch,
      mythCheck: 'Worrying harder feels protective, yet CBT worry-tree practice shows that repeating an unsolvable loop raises exhaustion without preventing bad outcomes.',
      matrixPoint: {
        x: Math.round(48 + (ctrl / 100) * 244),
        y: Math.round(32 + ((days - 1) / 29) * 136)
      }
    };
  }

  function _anxSimulateAnxietyWave(peakIntensity, groundingId) {
    var peak = Math.max(3, Math.min(10, Math.round(Number(peakIntensity) || 7)));
    var mode = _ANX_GROUNDING_MODES[0];
    for (var gi = 0; gi < _ANX_GROUNDING_MODES.length; gi++) {
      if (_ANX_GROUNDING_MODES[gi].id === groundingId) { mode = _ANX_GROUNDING_MODES[gi]; break; }
    }
    var mins = [0, 2, 4, 6, 8, 10, 12, 15, 20, 25];
    var avoidCurve = [0.68, 0.92, 1.0, 0.62, 0.78, 0.94, 0.72, 0.85, 0.88, 0.84];
    var rideCurve = [0.68, 0.92, 1.0, 0.93, 0.81, 0.67, 0.55, 0.43, 0.32, 0.25];
    var points = [];
    for (var i = 0; i < mins.length; i++) {
      var av = Math.max(1, Math.min(10, Number((peak * avoidCurve[i]).toFixed(1))));
      var grRaw = peak * rideCurve[i] * (i >= 4 ? (1 / Math.max(0.85, mode.dropBonus)) : 1);
      var gr = Math.max(1, Math.min(10, Number(grRaw.toFixed(1))));
      points.push({ min: mins[i], avoidance: av, grounded: gr });
    }
    var endAvoid = points[points.length - 1].avoidance;
    var endGround = points[points.length - 1].grounded;
    return {
      peak: peak,
      groundingId: mode.id,
      groundingLabel: mode.label,
      groundingCue: mode.cue,
      points: points,
      peakMin: 4,
      endAvoidance: endAvoid,
      endGrounded: endGround,
      habituationDrop: Number(Math.max(0, peak - endGround).toFixed(1)),
      summary: 'Avoidance or repeated reassurance gives a brief dip at minute 6, then rebounds to ' + endAvoid + '/10. Riding the wave with ' + mode.label.toLowerCase() + ' lets the sympathetic surge crest naturally and settle toward ' + endGround + '/10.'
    };
  }

  function _anxCoachWorryAndGrounding(draftText, contextObj) {
    var text = String(draftText == null ? '' : draftText).trim();
    var ctxObj = _anxObj(contextObj);
    var lower = text.toLowerCase();
    var pattern = 'general_loop';
    var patternLabel = 'Open worry loop';
    var likelihoodCheck = 'Ask: what is the messy, middle-ground outcome that happens most often — neither perfect nor disaster?';
    var groundingPick = _ANX_GROUNDING_MODES[0];
    var nextStep = 'Name one 5-minute action if controllable today, or park the rest for your scheduled worry window.';

    if (/\b(always|never|ruin(?:ed)?|worst|disaster|catastroph|fail(?:ing)?\s+everything|everyone\s+hates|doom)\b/i.test(lower)) {
      pattern = 'catastrophizing';
      patternLabel = 'Catastrophizing (jumping to worst-case)';
      likelihoodCheck = '1-step likelihood check: write one realistic middle outcome and one concrete thing you would do next even if it went badly.';
      groundingPick = _ANX_GROUNDING_MODES[1];
      nextStep = 'Zoom out from all-or-nothing words ("always", "ruined") to one specific fact you know right now.';
    } else if (/\b(what\s+if|are\s+you\s+sure|check\s+again|make\s+sure|prove|guarantee|certain|definitely)\b/i.test(lower)) {
      pattern = 'reassurance_loop';
      patternLabel = 'Reassurance / certainty-chasing loop';
      likelihoodCheck = '1-step likelihood check: notice whether checking one more time brings lasting calm or only a 2-minute pause before the next "what if."';
      groundingPick = _ANX_GROUNDING_MODES[0];
      nextStep = 'Practice postponing one check for 10 minutes while shifting attention to a physical anchor.';
    } else if (/\b(heart|breath|chest|dizzy|shak(?:e|ing)|sweat|stomach|panic|tight|racing)\b/i.test(lower)) {
      pattern = 'body_alarm';
      patternLabel = 'High body alarm (sympathetic surge)';
      likelihoodCheck = '1-step body check: a loud body alarm feels urgent, yet sympathetic adrenaline waves naturally crest and fall when you stop fighting them.';
      groundingPick = _ANX_GROUNDING_MODES[2];
      nextStep = 'Use a 30-second body-first anchor before trying to argue with anxious thoughts.';
    } else if (ctxObj.mode === 'decat') {
      groundingPick = _ANX_GROUNDING_MODES[1];
    }

    return {
      hasInput: text.length > 0,
      pattern: pattern,
      patternLabel: patternLabel,
      likelihoodCheck: likelihoodCheck,
      groundingId: groundingPick.id,
      groundingLabel: groundingPick.label,
      groundingCue: groundingPick.cue,
      nextStep: nextStep
    };
  }

  var _ANX_PURE = _anxDeepFreeze({
    WORRY_SCENARIOS: _ANX_WORRY_SCENARIOS,
    WAVE_SCENARIOS: _ANX_WAVE_SCENARIOS,
    GROUNDING_MODES: _ANX_GROUNDING_MODES,
    scoreWorryActionability: _anxScoreWorryActionability,
    simulateAnxietyWave: _anxSimulateAnxietyWave,
    coachWorryAndGrounding: _anxCoachWorryAndGrounding,
    screenCrisis: _anxScreenCrisis,
    isMuted: _anxIsMuted
  });
  try {
    if (typeof window !== 'undefined') window.__anxietyToolkitPure = _ANX_PURE;
  } catch (_) {}

  window.SelHub.registerTool('anxietyToolkit', {
    icon: '🫧',
    label: 'Anxiety Toolkit',
    desc: 'CBT-based tools for working with anxiety: psychoeducation (what it is, what it is not), the worry tree (productive vs unproductive worry), scheduled worry time, decatastrophizing, grounding skills, and a personal pattern inventory. From Beck Institute, AACAP, ADAA. Pairs with Window of Tolerance and Stress Bucket.',
    color: 'cyan',
    category: 'self-regulation',
    _engine: _ANX_PURE,
    cleanup: _anxCleanup,
    render: function(ctx) {
      var __alloT = function (key, fb) { var v = null; try { v = typeof ctx.t === 'function' ? ctx.t(key) : null; } catch (e) { v = null; } return (typeof v === 'string' && v && v !== key) ? v : fb; };
      // ── Host theme remap (INVERSE: dark-base) — dark = identity, +light/high-contrast ──
      var _anxT = (ctx && ctx.theme) || {};
      var _anxHC = !!_anxT.isContrast, _anxL = !_anxHC && !_anxT.isDark;
      var _anx_BGL = {'#0f172a':'#f8fafc','#1e293b':'#ffffff'}, _anx_BGH = {'#0f172a':'#000000','#1e293b':'#000000','#b45309':'#000000','#fff':'#000000','#ef4444':'#000000','#a855f7':'#000000','#15803d':'#000000','#7c3aed':'#000000','#0ea5e9':'#000000','#0369a1':'#000000'};
      var _anx_FGL = {'#cbd5e1':'#334155','#67e8f9':'#155e75','#94a3b8':'#475569','#64748b':'#475569','#e2e8f0':'#1e293b','#7dd3fc':'#075985','#bae6fd':'#075985','#bbf7d0':'#166534','#a5f3fc':'#155e75','#fecaca':'#b91c1c','#fef2f2':'#991b1b','#fde68a':'#92400e','#fef3c7':'#78350f','#e9d5ff':'#581c87','#fee2e2':'#991b1b','#c4b5fd':'#5b21b6','#fca5a5':'#991b1b','#fbcfe8':'#9d174d','#fcd34d':'#78350f'}, _anx_FGH = {'#cbd5e1':'#ffff00','#67e8f9':'#ffff00','#94a3b8':'#ffff00','#bae6fd':'#ffff00','#e2e8f0':'#ffff00','#7dd3fc':'#ffff00','#fecaca':'#ffff00','#fde68a':'#ffff00','#e9d5ff':'#ffff00','#fee2e2':'#ffff00','#fef2f2':'#ffff00','#fff':'#ffff00','#fef3c7':'#ffff00','#bbf7d0':'#ffff00','#a5f3fc':'#ffff00','#c4b5fd':'#ffff00','#fca5a5':'#ffff00','#fbcfe8':'#ffff00','#fcd34d':'#ffff00','#0f172a':'#ffff00','#64748b':'#ffff00','#475569':'#ffff00'};
      var _anx_BDL = {'#334155':'#cbd5e1','#1e293b':'#e2e8f0','#475569':'#94a3b8','#06b6d4':'#0e7490','#0ea5e9':'#0369a1','#22c55e':'#15803d','#f59e0b':'#b45309','#a855f7':'#7e22ce','#ec4899':'#be185d','#ef4444':'#b91c1c'}, _anx_BDH = {'#334155':'#ffff00','#1e293b':'#ffff00','#ef4444':'#ffff00','#f59e0b':'#ffff00','#a855f7':'#ffff00','#fca5a5':'#ffff00','#475569':'#ffff00','#fcd34d':'#ffff00','#06b6d4':'#ffff00','#22c55e':'#ffff00','#0ea5e9':'#ffff00','#ec4899':'#ffff00','#cbd5e1':'#ffff00','#0891b2':'#ffff00'};
      var _anx_ACL = {'#06b6d4':'#0e7490','#0ea5e9':'#0369a1','#22c55e':'#15803d','#f59e0b':'#b45309','#a855f7':'#7e22ce','#ec4899':'#be185d','#ef4444':'#b91c1c'};
      var _anxBg = function(h){ return _anxHC ? (_anx_BGH[h]||h) : (_anxL ? (_anx_BGL[h]||h) : h); };
      var _anxFg = function(h){ return _anxHC ? (_anx_FGH[h]||h) : (_anxL ? (_anx_FGL[h]||h) : h); };
      var _anxBd = function(h){ return _anxHC ? (_anx_BDH[h]||h) : (_anxL ? (_anx_BDL[h]||h) : h); };
      var _anxSoftBg = function(darkTint, lightTint){ return _anxHC ? '#000000' : (_anxL ? (lightTint || '#f1f5f9') : darkTint); };
      var _anxAccentInk = function(c){ return _anxHC ? '#ffff00' : (_anxL ? (_anx_ACL[String(c || '').toLowerCase()] || c) : c); };
      var _anxBtnFill = function(c){
        if (_anxHC) return '#000000';
        return ({ '#f59e0b': '#b45309', '#22c55e': '#15803d', '#ef4444': '#b91c1c', '#a855f7': '#7e22ce', '#0ea5e9': '#0369a1' }[String(c || '').toLowerCase()] || c);
      };
      var React = ctx.React;
      var h = React.createElement;
      var labToolData = _anxObj(ctx.toolData);
      var setLabToolData = ctx.setToolData;
      var setSelHubTool = ctx.setSelHubTool;
      var addToast = ctx.addToast;
      var announceToSR = ctx.announceToSR;
      var onSafetyFlag = ctx.onSafetyFlag;
      var awardXP = ctx.awardXP;

      var rawD = (labToolData.anxietyToolkit && typeof labToolData.anxietyToolkit === 'object' && !Array.isArray(labToolData.anxietyToolkit))
        ? labToolData.anxietyToolkit
        : defaultState();
      var d = _anxSafeAssign(defaultState(), rawD, {
        view: _anxStr(rawD.view, 'triage'),
        skippedTriage: !!rawD.skippedTriage,
        triageSuicidal: (rawD.triageSuicidal === 'yes' || rawD.triageSuicidal === 'no' || rawD.triageSuicidal === 'prefer-not') ? rawD.triageSuicidal : null,
        triageIntensity: (typeof rawD.triageIntensity === 'number' && isFinite(rawD.triageIntensity)) ? Math.max(1, Math.min(10, Math.round(rawD.triageIntensity))) : 5,
        triageBasicNeeds: (rawD.triageBasicNeeds === 'yes' || rawD.triageBasicNeeds === 'somewhat' || rawD.triageBasicNeeds === 'no') ? rawD.triageBasicNeeds : null,
        worryItem: _anxStr(rawD.worryItem, ''),
        worryActionable: (rawD.worryActionable === true || rawD.worryActionable === false) ? rawD.worryActionable : null,
        worryAction: _anxStr(rawD.worryAction, ''),
        worryLetGoNotes: _anxStr(rawD.worryLetGoNotes, ''),
        parkedWorries: _anxParkedArr(rawD.parkedWorries),
        worryTimeStart: _anxStr(rawD.worryTimeStart, '17:00') || '17:00',
        worryTimeMinutes: rawD.worryTimeMinutes === '' ? '' : ((typeof rawD.worryTimeMinutes === 'number' && isFinite(rawD.worryTimeMinutes)) ? rawD.worryTimeMinutes : 20),
        catastrophe: _anxStr(rawD.catastrophe, ''),
        worstCase: _anxStr(rawD.worstCase, ''),
        bestCase: _anxStr(rawD.bestCase, ''),
        mostLikely: _anxStr(rawD.mostLikely, ''),
        copingPlan: _anxStr(rawD.copingPlan, ''),
        myTriggers: _anxStrArr(rawD.myTriggers),
        myBodySigns: _anxStrArr(rawD.myBodySigns),
        mySigsThoughts: _anxStrArr(rawD.mySigsThoughts),
        myWhatHelps: _anxStrArr(rawD.myWhatHelps),
        myGrounding: _anxStrArr(rawD.myGrounding),
        lastUpdated: typeof rawD.lastUpdated === 'string' ? rawD.lastUpdated : null,
        _crisisTier: (typeof rawD._crisisTier === 'number' && isFinite(rawD._crisisTier)) ? rawD._crisisTier : 0,
        _crisisProfileId: _anxStr(rawD._crisisProfileId, ''),
        _benchXpLocks: _anxObj(rawD._benchXpLocks)
      });
      var _anxBand = (ctx && ctx.gradeBand) || 'high';
      var _anxGuidance = ANXIETY_GUIDANCE[_anxBand] || ANXIETY_GUIDANCE.high;
      var profileId = _anxProfileId(ctx);
      var reduceMotion = !!(_anxT && _anxT.reduceMotion);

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
          control: _ANX_WORRY_SCENARIOS[0].defaultControl,
          timeframe: _ANX_WORRY_SCENARIOS[0].defaultTimeframe,
          forecastId: '',
          revealed: false,
          lastXpMsg: '',
          coachDraft: '',
          coachResult: null
        };
      });
      var b1 = b1Pair[0];
      var setB1 = b1Pair[1];

      var b2Pair = React.useState(function() {
        return {
          scenarioIdx: 0,
          peak: _ANX_WAVE_SCENARIOS[0].defaultPeak,
          groundingId: _ANX_GROUNDING_MODES[0].id,
          forecastId: '',
          revealed: false,
          lastXpMsg: '',
          coachDraft: '',
          coachResult: null
        };
      });
      var b2 = b2Pair[0];
      var setB2 = b2Pair[1];

      React.useEffect(function() {
        mountedRef.current = true;
        return function() {
          mountedRef.current = false;
          _anxCleanup();
        };
      }, []);

      React.useEffect(function() {
        if (prevProfileRef.current !== profileId) {
          prevProfileRef.current = profileId;
          lastFlagKeyRef.current = '';
          setCrisisState(null);
          if (d._crisisTier > 0) setA({ _crisisTier: 0, _crisisProfileId: '' });
          setB1({
            scenarioIdx: 0,
            control: _ANX_WORRY_SCENARIOS[0].defaultControl,
            timeframe: _ANX_WORRY_SCENARIOS[0].defaultTimeframe,
            forecastId: '',
            revealed: false,
            lastXpMsg: '',
            coachDraft: '',
            coachResult: null
          });
          setB2({
            scenarioIdx: 0,
            peak: _ANX_WAVE_SCENARIOS[0].defaultPeak,
            groundingId: _ANX_GROUNDING_MODES[0].id,
            forecastId: '',
            revealed: false,
            lastXpMsg: '',
            coachDraft: '',
            coachResult: null
          });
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
              toolId: 'anxietyToolkit',
              category: 'self_harm',
              tier: crisisState.tier || 3,
              severity: (crisisState.tier || 3) >= 3 ? 'critical' : 'high',
              aiGenerated: false,
              snippet: ''
            });
          } catch (_) {}
        }
      }, [crisisState, profileId, onSafetyFlag]);

      function setA(patch) {
        if (typeof setLabToolData !== 'function') return;
        setLabToolData(function(prev) {
          var safePrev = _anxObj(prev);
          var prior = (safePrev.anxietyToolkit && typeof safePrev.anxietyToolkit === 'object' && !Array.isArray(safePrev.anxietyToolkit))
            ? safePrev.anxietyToolkit
            : defaultState();
          var next = _anxSafeAssign(prior, patch);
          next.lastUpdated = todayISO();
          return _anxSafeAssign(safePrev, { anxietyToolkit: next });
        });
      }
      function awardBenchXP(benchKey, isCorrect) {
        if (_anxHasXpLock(profileId, benchKey, d._benchXpLocks)) {
          return isCorrect ? 'Forecast matched (first-reveal XP already recorded for this profile).' : 'Forecast compared (0 XP).';
        }
        _anxSetXpLock(profileId, benchKey);
        var locksCopy = _anxSafeAssign(d._benchXpLocks);
        var pKey = String(profileId || 'default');
        if (_anxIsSafeKey(pKey)) {
          var pLocks = _anxSafeAssign(locksCopy[pKey]);
          if (_anxIsSafeKey(benchKey)) pLocks[benchKey] = true;
          locksCopy[pKey] = pLocks;
          setA({ _benchXpLocks: locksCopy });
        }
        if (isCorrect) {
          if (typeof awardXP === 'function') {
            try { awardXP(15); } catch (_) {}
          }
          announceANX('Forecast matched! +15 XP awarded.');
          return 'Forecast matched! +15 XP awarded.';
        }
        announceANX('Forecast compared. 0 XP on first-reveal mismatch.');
        return 'Good experiment — comparing predictions against the CBT model is how the skill clicks (0 XP).';
      }
      function announceANX(msg) {
        if (!msg) return;
        if (typeof announceToSR === 'function') { try { announceToSR(msg); } catch (_) {} }
        if (typeof document !== 'undefined') {
          var lr = document.getElementById('allo-live-anxiety');
          if (lr) {
            lr.textContent = '';
            var tid = setTimeout(function() { if (lr) lr.textContent = msg; }, 25);
            _anxTimers.push(tid);
          }
        }
      }
      function scanAnxietyText(text, source) {
        var trimmed = String(text == null ? '' : text).trim();
        if (!trimmed) {
          lastFlagKeyRef.current = '';
          setCrisisState(null);
          if (d._crisisTier > 0) setA({ _crisisTier: 0, _crisisProfileId: '' });
          return false;
        }
        var res = _anxScreenCrisis(trimmed, source || 'sel_anxietyToolkit_input');
        if (res && res.crisis) {
          setCrisisState({
            active: true,
            profileId: profileId,
            tier: 3,
            message: res.message,
            key: '3:' + trimmed.slice(0, 120),
            payload: res.payload
          });
          setA({ _crisisTier: 3, _crisisProfileId: profileId });
          try {
            if (window.SelHub && typeof window.SelHub.showCrisisModal === 'function') {
              window.SelHub.showCrisisModal({ toolName: 'Anxiety Toolkit', contentSnippet: trimmed });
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
          if (d._crisisTier > 0) setA({ _crisisTier: 0, _crisisProfileId: '' });
          return false;
        }
        lastFlagKeyRef.current = '';
        setCrisisState(null);
        if (d._crisisTier > 0) setA({ _crisisTier: 0, _crisisProfileId: '' });
        return false;
      }
      // Triage gate: first-time visitors land on 'triage'; returning users (who explicitly
      // skipped or completed it) go to their last view or 'home'. Persisted d.skippedTriage
      // ensures returning users are never re-gated.
      var initialView = (d.view && !(d.view === 'triage' && d.skippedTriage)) ? d.view : (d.skippedTriage ? 'home' : 'triage');
      var view = initialView;
      var ANX_VIEW_LABELS = { home: 'What is anxiety', tree: 'Worry tree', parking: 'Worry time', decat: 'Decatastrophize', ground: 'Grounding', patterns: 'My patterns', print: 'Print', about: 'About', triage: 'Check-in' };
      function goto(v) {
        setA({ view: v });
        announceANX((ANX_VIEW_LABELS[v] || v) + ' section shown.');
      }
      function printNow() { try { (window.SelHub && typeof window.SelHub.printCurrentPage === "function" ? window.SelHub.printCurrentPage() : window.print()); } catch (e) {} }

      function header() {
        return h('div', { className: 'no-print', style: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12, flexWrap: 'wrap' } },
          h('div', { style: { flex: 1, minWidth: 260 } },
            h('h2', { style: { margin: 0, color: _anxFg('#67e8f9'), fontSize: 22, fontWeight: 900 } }, '🫧 Anxiety Toolkit'),
            h('div', { style: { fontSize: 12, color: _anxFg('#94a3b8'), marginTop: 4, lineHeight: 1.5 } }, 'CBT-based skills for working with anxiety.')
          )
        );
      }

      function navTabs() {
        var tabs = [
          { id: 'home', label: 'What is anxiety', icon: '🫧' },
          { id: 'tree', label: 'Worry tree', icon: '🌳' },
          { id: 'parking', label: 'Worry time', icon: '🅿️' },
          { id: 'decat', label: 'Decatastrophize', icon: '🪜' },
          { id: 'ground', label: 'Grounding', icon: '🌍' },
          { id: 'patterns', label: 'My patterns', icon: '🔍' },
          { id: 'print', label: 'Print', icon: '🖨' },
          { id: 'about', label: 'About', icon: 'ℹ' }
        ];
        return h('div', { className: 'no-print', role: 'tablist', 'aria-label': __alloT('sel.anxietytoolkit.a11y_anxiety_toolkit_sections', "Anxiety Toolkit sections"),
          style: { display: 'flex', gap: 6, marginBottom: 16, flexWrap: 'wrap' } },
          tabs.map(function(t, idx) {
            var active = view === t.id;
            return h('button', {
              id: 'anx-tab-' + t.id,
              key: t.id,
              type: 'button',
              onClick: function() { goto(t.id); },
              onKeyDown: function(ev) {
                if (isImeComposing(ev) || ev.altKey || ev.ctrlKey || ev.metaKey) return;
                var nextIdx = idx;
                if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') nextIdx = (idx + 1) % tabs.length;
                else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') nextIdx = (idx - 1 + tabs.length) % tabs.length;
                else if (ev.key === 'Home') nextIdx = 0;
                else if (ev.key === 'End') nextIdx = tabs.length - 1;
                else return;
                ev.preventDefault();
                goto(tabs[nextIdx].id);
                setTimeout(function() {
                  var nextBtn = document.getElementById('anx-tab-' + tabs[nextIdx].id);
                  if (nextBtn) nextBtn.focus();
                }, 0);
              },
              role: 'tab', 'aria-selected': active, 'aria-controls': 'anx-panel-' + t.id, tabIndex: active ? 0 : -1,
              style: { minHeight: 44, display: 'inline-flex', alignItems: 'center', padding: '10px 14px', borderRadius: 8, border: '1px solid ' + _anxBd(active ? '#06b6d4' : '#334155'),
                background: active ? _anxSoftBg('rgba(6,182,212,0.18)', '#ecfeff') : _anxBg('#1e293b'),
                color: active ? _anxFg('#a5f3fc') : _anxFg('#cbd5e1'), cursor: 'pointer', fontSize: 12.5, fontWeight: 700 } },
              t.icon + ' ' + t.label);
          })
        );
      }

      function softPointer() {
        return h('div', {
          style: { marginTop: 16, padding: '8px 12px', borderRadius: 8, background: _anxSoftBg('rgba(15,23,42,0.5)', '#f1f5f9'), border: '1px solid ' + _anxBd('#334155'), fontSize: 11.5, color: _anxFg('#94a3b8'), lineHeight: 1.5, fontStyle: 'italic' }
        },
          _anxGuidance.support + ' If you might hurt yourself or feel unsafe, use crisis support now.'
        );
      }

      // ═══════════════════════════════════════════════════════════
      // TRIAGE — clinical safety gate (NOT an assessment)
      // ═══════════════════════════════════════════════════════════
      function anxietyMetric(label, value, hint, color) {
        var accent = _anxAccentInk(color);
        return h('div', {
          style: {
            minHeight: 76,
            padding: 12,
            borderRadius: 10,
            background: _anxBg('#0f172a'),
            borderTop: '1px solid ' + _anxBd('#1e293b'),
            borderRight: '1px solid ' + _anxBd('#1e293b'),
            borderBottom: '1px solid ' + _anxBd('#1e293b'),
            borderLeft: '4px solid ' + accent
          }
        },
          h('div', { style: { fontSize: 11, color: _anxFg('#94a3b8'), fontWeight: 800, textTransform: 'uppercase', marginBottom: 4 } }, label),
          h('div', { style: { fontSize: 20, color: accent, fontWeight: 900, lineHeight: 1.1 } }, value),
          h('div', { style: { fontSize: 11, color: _anxFg('#cbd5e1'), marginTop: 5, lineHeight: 1.35 } }, hint)
        );
      }

      function anxietyRouteCard(title, blurb, actionLabel, onClick, color) {
        var accent = _anxAccentInk(color);
        return h('button', {
          type: 'button',
          onClick: onClick,
          'aria-label': actionLabel + ': ' + title,
          style: {
            minHeight: 128,
            padding: 14,
            borderRadius: 12,
            borderTop: '1px solid ' + _anxBd('#1e293b'),
            borderRight: '1px solid ' + _anxBd('#1e293b'),
            borderBottom: '1px solid ' + _anxBd('#1e293b'),
            borderLeft: '4px solid ' + accent,
            background: _anxBg('#0f172a'),
            color: _anxFg('#e2e8f0'),
            cursor: 'pointer',
            textAlign: 'left',
            display: 'flex',
            flexDirection: 'column',
            gap: 6
          }
        },
          h('div', { style: { fontSize: 14, fontWeight: 900, color: accent, lineHeight: 1.2 } }, title),
          h('div', { style: { flex: 1, fontSize: 12, color: _anxFg('#cbd5e1'), lineHeight: 1.5 } }, blurb),
          h('div', { style: { fontSize: 11, fontWeight: 900, color: accent, textTransform: 'uppercase' } }, actionLabel)
        );
      }

      function anxietyCommandPanel() {
        var parkedCount = (d.parkedWorries || []).length;
        var patternCount = (d.myTriggers || []).length + (d.myBodySigns || []).length + (d.mySigsThoughts || []).length + (d.myWhatHelps || []).length;
        var intensity = (typeof d.triageIntensity === 'number') ? d.triageIntensity : 5;
        var planStatus = d.copingPlan ? 'Ready' : (d.catastrophe || d.worstCase || d.mostLikely ? 'In progress' : 'Not started');
        return h('section', {
          role: 'region',
          'aria-label': __alloT('sel.anxietytoolkit.a11y_anxiety_toolkit_quick_start_dashboard', "Anxiety Toolkit quick start dashboard"),
          style: {
            marginBottom: 16,
            padding: 14,
            borderRadius: 14,
            background: _anxSoftBg('linear-gradient(135deg, rgba(8,145,178,0.14) 0%, rgba(15,23,42,0.42) 100%)', '#ecfeff'),
            border: '1px solid ' + (_anxHC ? '#ffff00' : (_anxL ? '#67e8f9' : 'rgba(6,182,212,0.35)'))
          }
        },
          h('div', { style: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 12 } },
            h('div', { style: { flex: 1, minWidth: 220 } },
              h('h3', { style: { margin: 0, color: _anxFg('#a5f3fc'), fontSize: 16, fontWeight: 900 } }, 'Choose the next useful move'),
              h('p', { style: { margin: '4px 0 0', color: _anxFg('#cbd5e1'), fontSize: 12.5, lineHeight: 1.55 } },
                'Start with the part that matches this moment: body alarm, worry loop, future worry, or personal patterns.')
            ),
            h('button', {
              type: 'button',
              onClick: function() { goto('print'); },
              'aria-label': __alloT('sel.anxietytoolkit.a11y_open_printable_anxiety_toolkit_summary', "Open printable anxiety toolkit summary"),
              style: { minHeight: 44, display: 'inline-flex', alignItems: 'center', padding: '10px 14px', borderRadius: 8, border: '1px solid ' + _anxBd('#334155'), background: _anxBg('#1e293b'), color: _anxFg('#cbd5e1'), cursor: 'pointer', fontSize: 12.5, fontWeight: 800 }
            }, 'Print summary')
          ),
          h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(132px, 1fr))', gap: 10, marginBottom: 12 } },
            anxietyMetric('Intensity', intensity + '/10', intensity >= 8 ? 'Use body-first support.' : 'Use the skill that fits.', '#06b6d4'),
            anxietyMetric('Parked', String(parkedCount), parkedCount ? 'Saved for worry time.' : 'No worries parked yet.', '#f59e0b'),
            anxietyMetric('Plan', planStatus, 'Decatastrophizing progress.', '#a855f7'),
            anxietyMetric('Patterns', String(patternCount), patternCount ? 'Personal map started.' : 'Build your map.', '#ec4899')
          ),
          h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 } },
            anxietyRouteCard('Calm the body first', 'Use grounding when the alarm is already loud and thinking is hard.', 'Open grounding', function() { goto('ground'); }, '#0ea5e9'),
            anxietyRouteCard('Sort the worry', 'Separate solvable worries from loops so the next step is clearer.', 'Open worry tree', function() { goto('tree'); }, '#22c55e'),
            anxietyRouteCard('Park it for later', 'Contain repeat worries in a scheduled worry window.', 'Open worry time', function() { goto('parking'); }, '#f59e0b'),
            anxietyRouteCard('Map my patterns', 'Save triggers, body signs, thoughts, and what actually helps.', 'Open patterns', function() { goto('patterns'); }, '#ec4899')
          )
        );
      }

      // This is a "you might need more than this tool" gate, shown
      // before users drop into interactive anxiety content. It is
      // skippable, and the choice is remembered (d.skippedTriage)
      // so returning users are never re-gated.
      // ═══════════════════════════════════════════════════════════
      function renderTriage() {
        var suicidal = d.triageSuicidal;
        var intensity = (typeof d.triageIntensity === 'number') ? d.triageIntensity : 5;
        var basicNeeds = d.triageBasicNeeds;

        // Determine which routing card to show. Only show after enough
        // is answered to avoid premature/false-positive routing.
        var answeredEnough = suicidal !== null && basicNeeds !== null;
        var crisisRoute = suicidal === 'yes';
        var softRoute = !crisisRoute && answeredEnough && (intensity >= 8 || basicNeeds === 'no');

        // Leaving the triage clears the Q1 answer: the project should not keep
        // a record of a self-harm disclosure once it has done its routing job.
        function continueToToolkit() {
          // Mark triage as completed/skipped so the user is never re-gated,
          // then route to the psychoeducation home view.
          setA({ skippedTriage: true, triageSuicidal: null, view: 'home' });
        }

        function skipTriage() {
          setA({ skippedTriage: true, triageSuicidal: null, view: 'home' });
        }

        function openCrisisCompanion() {
          // Persist skip so they don't see triage again next time they return.
          setA({ skippedTriage: true, triageSuicidal: null, view: 'home' });
          if (setSelHubTool) setSelHubTool('crisiscompanion');
        }

        function openTipp() {
          setA({ skippedTriage: true, triageSuicidal: null, view: 'home' });
          if (setSelHubTool) setSelHubTool('tipp');
        }

        // A "yes" to Q1 is an explicit risk disclosure, so it goes through the
        // same on-device flag pipeline as the SEL coaches (sel_safety_layer.js).
        // Only the fact of the answer is recorded, never free text; per the
        // safety layer, no adult is alerted automatically in any mode.
        function pickSuicidal(v) {
          setA({ triageSuicidal: v });
          if (v === 'yes' && suicidal !== 'yes' && typeof onSafetyFlag === 'function') {
            try {
              onSafetyFlag({
                category: 'self_harm',
                match: 'Anxiety Toolkit check-in: answered yes to thoughts of suicide or self-harm',
                severity: 'critical',
                source: 'sel_anxietyToolkit_triage',
                context: 'triage question 1',
                timestamp: new Date().toISOString(),
                aiGenerated: false,
                confidence: 1
              });
            } catch (_) { /* flag is best-effort; the crisis card still shows */ }
          }
        }

        // Yes/No/Prefer button — accessible, high-contrast
        function choiceBtn(label, value, current, onPick, color) {
          var active = current === value;
          var accentColor = _anxAccentInk(color);
          return h('button', {
            key: value,
            type: 'button',
            onClick: function() { onPick(value); },
            'aria-pressed': active,
            'aria-label': label,
            style: {
              flex: 1, minWidth: 120, minHeight: 44, padding: '12px 14px', borderRadius: 8,
              border: '2px solid ' + (active ? accentColor : _anxBd('#475569')),
              background: active ? _anxSoftBg('rgba(255,255,255,0.06)', '#f1f5f9') : _anxBg('#1e293b'),
              color: active ? _anxFg('#e2e8f0') : _anxFg('#cbd5e1'),
              cursor: 'pointer', fontSize: 14, fontWeight: 700,
              boxShadow: active ? ('0 0 0 1px ' + accentColor + ' inset') : 'none'
            }
          }, label);
        }

        return h('div', null,
          // Intro — gentle, non-alarming framing
          h('div', { style: { padding: 18, borderRadius: 14, background: _anxSoftBg('linear-gradient(135deg, rgba(14,165,233,0.14) 0%, rgba(15,23,42,0.4) 60%)', '#f0f9ff'), border: '1px solid ' + (_anxHC ? '#ffff00' : (_anxL ? '#7dd3fc' : 'rgba(14,165,233,0.4)')), marginBottom: 14 } },
            h('div', { style: { fontSize: 20, fontWeight: 900, color: _anxFg('#bae6fd'), marginBottom: 6 } }, 'Before we start — a quick check-in.'),
            h('p', { style: { margin: 0, color: _anxFg('#e2e8f0'), fontSize: 13.5, lineHeight: 1.7 } },
              'Three questions, takes about 30 seconds. This is not an assessment — it just helps us point you to the right place. If you have used this tool before, you can ',
              h('button', {
                type: 'button',
                onClick: skipTriage,
                'aria-label': __alloT('sel.anxietytoolkit.a11y_skip_this_triage_i_have_used_this_tool_before', "Skip this triage — I have used this tool before"),
                style: { background: 'none', border: 'none', padding: '4px 2px', color: _anxFg('#7dd3fc'), textDecoration: 'underline', cursor: 'pointer', fontSize: 13.5, fontFamily: 'inherit', fontWeight: 700 }
              }, 'skip this'),
              '.'
            )
          ),

          // Q1 — suicidality
          h('div', { style: { padding: 14, borderRadius: 10, background: _anxBg('#0f172a'), borderTop: '1px solid ' + _anxBd('#1e293b'), borderRight: '1px solid ' + _anxBd('#1e293b'), borderBottom: '1px solid ' + _anxBd('#1e293b'), borderLeft: '3px solid ' + _anxBd('#ef4444'), marginBottom: 10 } },
            h('div', { id: 'triage-q1', style: { fontSize: 14, fontWeight: 800, color: _anxFg('#fecaca'), marginBottom: 10, lineHeight: 1.5 } },
              '1. Are you having thoughts of suicide or hurting yourself right now?'),
            h('div', { role: 'group', 'aria-labelledby': 'triage-q1', style: { display: 'flex', gap: 8, flexWrap: 'wrap' } },
              choiceBtn('Yes', 'yes', suicidal, pickSuicidal, '#ef4444'),
              choiceBtn('No', 'no', suicidal, pickSuicidal, '#22c55e'),
              choiceBtn('Prefer not to say', 'prefer-not', suicidal, pickSuicidal, _anxFg('#64748b'))
            )
          ),

          // Q2 — intensity 1-10
          h('div', { style: { padding: 14, borderRadius: 10, background: _anxBg('#0f172a'), borderTop: '1px solid ' + _anxBd('#1e293b'), borderRight: '1px solid ' + _anxBd('#1e293b'), borderBottom: '1px solid ' + _anxBd('#1e293b'), borderLeft: '3px solid ' + _anxBd('#f59e0b'), marginBottom: 10 } },
            h('label', { htmlFor: 'triage-intensity', style: { display: 'block', fontSize: 14, fontWeight: 800, color: _anxFg('#fde68a'), marginBottom: 10, lineHeight: 1.5 } },
              '2. On a scale of 1-10, how intense is your anxiety right now?'),
            h('input', {
              id: 'triage-intensity',
              type: 'range', min: 1, max: 10, step: 1, value: intensity,
              'aria-valuemin': 1, 'aria-valuemax': 10, 'aria-valuenow': intensity,
              'aria-valuetext': intensity + ' out of 10',
              onChange: function(e) { setA({ triageIntensity: parseInt(e.target.value, 10) }); },
              style: { width: '100%', minHeight: 44, accentColor: '#f59e0b', cursor: 'pointer' }
            }),
            h('div', { style: { display: 'flex', justifyContent: 'space-between', fontSize: 11, color: _anxFg('#94a3b8'), marginTop: 4 } },
              h('span', null, '1 — calm'),
              h('span', { style: { color: _anxFg('#fde68a'), fontWeight: 800, fontSize: 14 } }, String(intensity)),
              h('span', null, '10 — overwhelming')
            )
          ),

          // Q3 — basic needs
          h('div', { style: { padding: 14, borderRadius: 10, background: _anxBg('#0f172a'), borderTop: '1px solid ' + _anxBd('#1e293b'), borderRight: '1px solid ' + _anxBd('#1e293b'), borderBottom: '1px solid ' + _anxBd('#1e293b'), borderLeft: '3px solid ' + _anxBd('#a855f7'), marginBottom: 14 } },
            h('div', { id: 'triage-q3', style: { fontSize: 14, fontWeight: 800, color: _anxFg('#e9d5ff'), marginBottom: 10, lineHeight: 1.5 } },
              '3. Have you been able to sleep, eat, and care for basic needs this week?'),
            h('div', { role: 'group', 'aria-labelledby': 'triage-q3', style: { display: 'flex', gap: 8, flexWrap: 'wrap' } },
              choiceBtn('Yes', 'yes', basicNeeds, function(v) { setA({ triageBasicNeeds: v }); }, '#22c55e'),
              choiceBtn('Somewhat', 'somewhat', basicNeeds, function(v) { setA({ triageBasicNeeds: v }); }, '#f59e0b'),
              choiceBtn('No', 'no', basicNeeds, function(v) { setA({ triageBasicNeeds: v }); }, '#ef4444')
            )
          ),

          // Routing card — CRISIS (Q1 = yes)
          crisisRoute ? h('div', { role: 'alert',
            style: { padding: 18, borderRadius: 12, background: _anxSoftBg('linear-gradient(135deg, rgba(239,68,68,0.16) 0%, rgba(15,23,42,0.5) 70%)', '#fef2f2'), border: '2px solid ' + _anxBd('#ef4444'), marginBottom: 12 }
          },
            h('div', { style: { fontSize: 18, fontWeight: 900, color: _anxFg('#fecaca'), marginBottom: 8 } }, 'What you are feeling matters.'),
            h('p', { style: { margin: '0 0 10px', color: _anxFg('#fee2e2'), fontSize: 14, lineHeight: 1.7 } },
              'Please reach out NOW. You do not have to be in a "bad enough" place to call — these lines are for exactly this moment.'),
            // The shared crisis block (988, Crisis Text Line, trusted adult) so
            // this card picks up any change to the canonical resources; the
            // local list is the fallback when the safety layer has not loaded.
            // Its own role="alert" is dropped because this whole card is
            // already the alert; nesting them would announce it twice.
            (window.SelHub && typeof window.SelHub.renderCrisisResources === 'function')
              ? h('div', { style: { margin: '0 0 12px' } }, React.cloneElement(window.SelHub.renderCrisisResources(h, _anxBand), { role: null, 'aria-live': null }))
              : h('ul', { style: { margin: '0 0 12px', padding: '0 0 0 22px', color: _anxFg('#fef2f2'), fontSize: 14, lineHeight: 1.9 } },
                  h('li', null, h('strong', null, '988'), ' — call or text (Suicide & Crisis Lifeline, US)'),
                  h('li', null, 'Text ', h('strong', null, 'HOME'), ' to ', h('strong', null, '741741'), ' (Crisis Text Line)')
                ),
            h('p', { style: { margin: '0 0 12px', color: _anxFg('#fee2e2'), fontSize: 13, lineHeight: 1.65 } },
              'Opening the Crisis Companion tool in this app is also a good step — it has a safety plan template and grounding skills designed for right now.'),
            h('div', { style: { display: 'flex', gap: 8, flexWrap: 'wrap' } },
              h('button', { type: 'button', onClick: openCrisisCompanion, 'aria-label': __alloT('sel.anxietytoolkit.a11y_open_crisis_companion_tool', "Open Crisis Companion tool"),
                style: { minHeight: 44, padding: '10px 16px', borderRadius: 8, border: _anxHC ? '1px solid #ffff00' : 'none', background: _anxHC ? '#000000' : 'linear-gradient(135deg, #b91c1c 0%, #dc2626 100%)', color: _anxFg('#fff'), cursor: 'pointer', fontSize: 14, fontWeight: 800 } },
                'Open Crisis Companion'),
              h('button', { type: 'button', onClick: openTipp, 'aria-label': __alloT('sel.anxietytoolkit.a11y_open_tipp_tool', "Open TIPP tool"),
                style: { minHeight: 44, padding: '10px 16px', borderRadius: 8, border: '1px solid ' + _anxBd('#fca5a5'), background: _anxSoftBg('rgba(239,68,68,0.18)', '#fee2e2'), color: _anxFg('#fee2e2'), cursor: 'pointer', fontSize: 14, fontWeight: 700 } },
                'Open TIPP'),
              h('button', { type: 'button', onClick: continueToToolkit, 'aria-label': __alloT('sel.anxietytoolkit.a11y_i_am_not_in_crisis_continue_to_toolkit', "I am not in crisis — continue to toolkit"),
                style: { minHeight: 44, padding: '10px 16px', borderRadius: 8, border: '1px solid ' + _anxBd('#475569'), background: _anxBg('#1e293b'), color: _anxFg('#cbd5e1'), cursor: 'pointer', fontSize: 13, fontWeight: 700 } },
                'I am not in crisis — continue to toolkit')
            )
          ) : null,

          // Routing card — SOFT (high intensity or basic needs unmet)
          softRoute ? h('div', { role: 'status',
            style: { padding: 16, borderRadius: 12, background: _anxSoftBg('rgba(245,158,11,0.10)', '#fffbeb'), border: '1px solid ' + (_anxHC ? '#ffff00' : (_anxL ? '#fcd34d' : 'rgba(245,158,11,0.5)')), marginBottom: 12 }
          },
            h('div', { style: { fontSize: 16, fontWeight: 900, color: _anxFg('#fde68a'), marginBottom: 6 } }, 'It sounds like you are carrying a lot.'),
            h('p', { style: { margin: '0 0 12px', color: _anxFg('#fef3c7'), fontSize: 13.5, lineHeight: 1.7 } },
              'This toolkit can help, AND it is worth thinking about getting human support too — a counselor, a trusted adult, or 24/7 free support (call or text 988, or text HOME to 741741). You do not have to handle this alone.'),
            h('div', { style: { display: 'flex', gap: 8, flexWrap: 'wrap' } },
              h('button', { type: 'button', onClick: openCrisisCompanion, 'aria-label': __alloT('sel.anxietytoolkit.a11y_open_crisis_companion_tool', "Open Crisis Companion tool"),
                style: { minHeight: 44, padding: '10px 16px', borderRadius: 8, border: '1px solid ' + _anxBd('#fcd34d'), background: _anxSoftBg('rgba(245,158,11,0.22)', '#fef3c7'), color: _anxFg('#fef3c7'), cursor: 'pointer', fontSize: 14, fontWeight: 700 } },
                'Open Crisis Companion'),
              h('button', { type: 'button', onClick: continueToToolkit, 'aria-label': __alloT('sel.anxietytoolkit.a11y_continue_to_toolkit', "Continue to toolkit"),
                style: { minHeight: 44, padding: '10px 16px', borderRadius: 8, border: _anxHC ? '1px solid #ffff00' : 'none', background: _anxHC ? '#000000' : 'linear-gradient(135deg, #155e75 0%, #0e7490 100%)', color: _anxFg('#fff'), cursor: 'pointer', fontSize: 14, fontWeight: 800 } },
                'Continue to toolkit')
            )
          ) : null,

          // Default continue — once enough answered and no routing card shown
          (answeredEnough && !crisisRoute && !softRoute) ? h('div', {
            style: { padding: 14, borderRadius: 10, background: _anxSoftBg('rgba(34,197,94,0.10)', '#f0fdf4'), border: '1px solid ' + (_anxHC ? '#ffff00' : (_anxL ? '#86efac' : 'rgba(34,197,94,0.4)')), marginBottom: 12, display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }
          },
            h('div', { style: { flex: 1, minWidth: 200, fontSize: 13, color: _anxFg('#bbf7d0'), lineHeight: 1.6 } },
              'Thanks for the check-in. The toolkit is a good fit for what you described.'),
            h('button', { type: 'button', onClick: continueToToolkit, 'aria-label': __alloT('sel.anxietytoolkit.a11y_continue_to_toolkit', "Continue to toolkit"),
              style: { minHeight: 44, padding: '10px 18px', borderRadius: 8, border: _anxHC ? '1px solid #ffff00' : 'none', background: _anxHC ? '#000000' : 'linear-gradient(135deg, #166534 0%, #15803d 100%)', color: _anxFg('#fff'), cursor: 'pointer', fontSize: 14, fontWeight: 800 } },
              'Continue to toolkit →')
          ) : null,

          // Always-visible skip link at bottom for users who don't want to answer
          h('div', { style: { marginTop: 6, textAlign: 'center' } },
            h('button', {
              type: 'button',
              onClick: skipTriage,
              style: { minHeight: 44, padding: '10px 14px', background: 'none', border: 'none', color: _anxFg('#94a3b8'), textDecoration: 'underline', cursor: 'pointer', fontSize: 12.5, fontFamily: 'inherit' }
            }, 'Skip — I have used this tool before')
          )
        );
      }

      // ═══════════════════════════════════════════════════════════
      // HOME — psychoeducation
      // ═══════════════════════════════════════════════════════════
      function renderHome() {
        return h('div', null,
          h('div', { style: { padding: 18, borderRadius: 14, background: _anxSoftBg('linear-gradient(135deg, rgba(6,182,212,0.16) 0%, rgba(15,23,42,0.4) 60%)', '#ecfeff'), border: '1px solid ' + (_anxHC ? '#ffff00' : (_anxL ? '#67e8f9' : 'rgba(6,182,212,0.4)')), marginBottom: 14 } },
            h('div', { style: { fontSize: 22, fontWeight: 900, color: _anxFg('#a5f3fc'), marginBottom: 4 } }, _anxGuidance.homeTitle),
            h('p', { style: { margin: 0, color: _anxFg('#cbd5e1'), fontSize: 13.5, lineHeight: 1.7 } },
              _anxGuidance.homeIntro
            )
          ),

          anxietyCommandPanel(),

          // What anxiety actually is
          h('div', { style: { padding: 14, borderRadius: 10, background: _anxBg('#0f172a'), borderTop: '1px solid ' + _anxBd('#1e293b'), borderRight: '1px solid ' + _anxBd('#1e293b'), borderBottom: '1px solid ' + _anxBd('#1e293b'), borderLeft: '3px solid ' + _anxBd('#06b6d4'), marginBottom: 10 } },
            h('div', { style: { fontSize: 13, fontWeight: 800, color: _anxFg('#67e8f9'), marginBottom: 10 } }, '🧠 The fight-flight-freeze response, in plain English'),
            h('p', { style: { margin: '0 0 8px', color: _anxFg('#e2e8f0'), fontSize: 13.5, lineHeight: 1.7 } },
              'When your brain perceives a threat, it sends a signal that prepares your body to either FIGHT (face the threat), FLEE (escape the threat), or FREEZE (play dead, hope it passes). This happens before you can think.'),
            h('p', { style: { margin: '0 0 8px', color: _anxFg('#cbd5e1'), fontSize: 13, lineHeight: 1.7 } },
              'What you feel as "anxiety" is actually the BODY part of that response: heart racing, breathing fast, muscles tight, stomach churning, sweating, vision narrowing, mind racing. These are not signs something is wrong with you. They are signs your body is doing what it was built to do.'),
            h('p', { style: { margin: 0, color: _anxFg('#cbd5e1'), fontSize: 13, lineHeight: 1.7 } },
              'The trick is: the body cannot tell the difference between a real tiger and a math test. The same response fires for both. CBT and the tools in this kit help you work with the response, not against it.')
          ),

          // Worry vs Anxiety vs Fear
          h('div', { style: { padding: 14, borderRadius: 10, background: _anxBg('#0f172a'), borderTop: '1px solid ' + _anxBd('#1e293b'), borderRight: '1px solid ' + _anxBd('#1e293b'), borderBottom: '1px solid ' + _anxBd('#1e293b'), borderLeft: '3px solid ' + _anxBd('#a855f7'), marginBottom: 10 } },
            h('div', { style: { fontSize: 13, fontWeight: 800, color: _anxFg('#c4b5fd'), marginBottom: 10 } }, '🔍 These three are not the same thing'),
            h('ul', { style: { margin: 0, padding: '0 0 0 22px', color: _anxFg('#e2e8f0'), fontSize: 13, lineHeight: 1.85 } },
              h('li', null, h('strong', { style: { color: _anxFg('#c4b5fd') } }, 'Fear'), ' is the response to something present and real. A growling dog. A car coming at you. The response is appropriate.'),
              h('li', null, h('strong', { style: { color: _anxFg('#c4b5fd') } }, 'Anxiety'), ' is the response to something IMAGINED. The test next week. What might happen at the party. The kid you don\'t like seeing you in the hallway. Your body responds AS IF the thing is happening now.'),
              h('li', null, h('strong', { style: { color: _anxFg('#c4b5fd') } }, 'Worry'), ' is the THINKING part: the mental loop of "what if, what if, what if." Worry can be useful (planning) or unhelpful (going in circles).')
            )
          ),

          // Roadmap
          h('div', { style: { fontSize: 11, color: _anxFg('#94a3b8'), fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8, marginTop: 14 } }, 'Skills in this toolkit'),
          stepCard('🌳 The worry tree', 'Is this worry productive (something I can act on) or unproductive (going in circles)? Different worries need different moves.', function() { goto('tree'); }, '#22c55e'),
          stepCard('🅿️ Worry time (parking lot)', 'Park your worries to a scheduled 15-20 minutes per day. Frees the rest of your day from running mental loops.', function() { goto('parking'); }, '#f59e0b'),
          stepCard('🪜 Decatastrophize', 'When the worry is "what if the worst happens?" — walk down the ladder: worst case, best case, MOST LIKELY case, and what you would actually do.', function() { goto('decat'); }, '#a855f7'),
          stepCard('🌍 Grounding skills', 'When anxiety has already taken over, body-based skills (5-4-3-2-1, paced breathing, cold water) bring you back.', function() { goto('ground'); }, '#0ea5e9'),
          stepCard('🔍 My patterns', 'Identify YOUR triggers, body signs, common worry thoughts, and what actually helps you. The kit becomes personalized.', function() { goto('patterns'); }, '#ec4899'),

          softPointer()
        );
      }

      function stepCard(title, blurb, onClick, color) {
        var accent = _anxAccentInk(color);
        return h('button', { type: 'button', onClick: onClick, 'aria-label': title,
          style: { width: '100%', minHeight: 52, textAlign: 'left', padding: 14, borderRadius: 10, borderTop: '1px solid ' + _anxBd('#1e293b'), borderRight: '1px solid ' + _anxBd('#1e293b'), borderBottom: '1px solid ' + _anxBd('#1e293b'), borderLeft: '4px solid ' + accent, background: _anxBg('#0f172a'), cursor: 'pointer', marginBottom: 8, color: _anxFg('#e2e8f0') } },
          h('div', { style: { fontSize: 14, fontWeight: 800, color: accent, marginBottom: 4 } }, title),
          h('div', { style: { fontSize: 12, color: _anxFg('#94a3b8'), lineHeight: 1.55 } }, blurb)
        );
      }

      // ═══════════════════════════════════════════════════════════
      // WORRY TREE
      // ═══════════════════════════════════════════════════════════
      function renderTree() {
        var greenEdge = _anxHC ? '#ffff00' : (_anxL ? '#86efac' : 'rgba(34,197,94,0.3)');
        var purpleEdge = _anxHC ? '#ffff00' : (_anxL ? '#d8b4fe' : 'rgba(168,85,247,0.3)');
        return h('div', null,
          h('div', { style: { padding: 14, borderRadius: 10, background: _anxSoftBg('rgba(34,197,94,0.10)', '#f0fdf4'), borderTop: '1px solid ' + greenEdge, borderRight: '1px solid ' + greenEdge, borderBottom: '1px solid ' + greenEdge, borderLeft: '3px solid ' + _anxBd('#22c55e'), marginBottom: 14, fontSize: 13, color: _anxFg('#bbf7d0'), lineHeight: 1.7 } },
            h('strong', null, '🌳 The Worry Tree '),
            'is a practical CBT tool for sorting worry. The basic question: is this worry SOLVABLE right now, or am I just spinning? If it is solvable, make a plan. If it is not solvable right now, the worry is not doing useful work — that\'s when other skills kick in.'
          ),

          // The worry
          h('div', { style: { padding: 14, borderRadius: 10, background: _anxBg('#0f172a'), borderTop: '1px solid ' + _anxBd('#1e293b'), borderRight: '1px solid ' + _anxBd('#1e293b'), borderBottom: '1px solid ' + _anxBd('#1e293b'), borderLeft: '3px solid ' + _anxBd('#22c55e'), marginBottom: 10 } },
            h('label', { htmlFor: 'a-worry', style: { display: 'block', fontSize: 12, color: _anxFg('#bbf7d0'), fontWeight: 800, marginBottom: 6 } }, 'What is the worry?'),
            h('textarea', { id: 'a-worry', value: d.worryItem || '',
              placeholder: __alloT('sel.anxietytoolkit.a11y_be_specific_not_school_but_the_math_test_on_tuesday', "Be specific. Not \"school,\" but \"the math test on Tuesday.\""),
              onChange: function(e) { setA({ worryItem: e.target.value }); },
              onBlur: function(e) { scanAnxietyText(e.target.value); },
              style: { width: '100%', boxSizing: 'border-box', minHeight: 70, padding: 10, borderRadius: 6, border: '1px solid ' + _anxBd('#334155'), background: _anxBg('#1e293b'), color: _anxFg('#e2e8f0'), fontSize: 13.5, fontFamily: 'inherit', lineHeight: 1.65, resize: 'vertical' } })
          ),

          d.worryItem ? h('div', null,
            // The fork
            h('div', { style: { padding: 14, borderRadius: 10, background: _anxBg('#0f172a'), borderTop: '1px solid ' + _anxBd('#1e293b'), borderRight: '1px solid ' + _anxBd('#1e293b'), borderBottom: '1px solid ' + _anxBd('#1e293b'), borderLeft: '3px solid ' + _anxBd('#22c55e'), marginBottom: 10 } },
              h('div', { style: { fontSize: 13, color: _anxFg('#bbf7d0'), fontWeight: 800, marginBottom: 10 } }, 'Is there something I can DO about this right now (today or this week)?'),
              h('div', { style: { display: 'flex', gap: 10, flexWrap: 'wrap' } },
                h('button', { type: 'button', onClick: function() { setA({ worryActionable: true }); announceANX('Marked as actionable. Make a concrete plan below.'); }, 'aria-pressed': d.worryActionable === true,
                  style: { flex: 1, minWidth: 140, minHeight: 44, padding: 12, borderRadius: 8, border: '2px solid ' + (d.worryActionable === true ? _anxAccentInk('#22c55e') : _anxBd('#475569')), background: d.worryActionable === true ? _anxSoftBg('rgba(34,197,94,0.18)', '#f0fdf4') : _anxBg('#1e293b'), color: d.worryActionable === true ? _anxFg('#bbf7d0') : _anxFg('#cbd5e1'), cursor: 'pointer', fontSize: 14, fontWeight: 700 } }, '✓ Yes — there is something I can do'),
                h('button', { type: 'button', onClick: function() { setA({ worryActionable: false }); announceANX('Marked as not actionable right now. Redirect options shown below.'); }, 'aria-pressed': d.worryActionable === false,
                  style: { flex: 1, minWidth: 140, minHeight: 44, padding: 12, borderRadius: 8, border: '2px solid ' + (d.worryActionable === false ? _anxAccentInk('#a855f7') : _anxBd('#475569')), background: d.worryActionable === false ? _anxSoftBg('rgba(168,85,247,0.18)', '#faf5ff') : _anxBg('#1e293b'), color: d.worryActionable === false ? _anxFg('#e9d5ff') : _anxFg('#cbd5e1'), cursor: 'pointer', fontSize: 14, fontWeight: 700 } }, '✕ No — nothing I can do right now')
              )
            ),

            // Branch: actionable
            d.worryActionable === true ? h('div', { style: { padding: 14, borderRadius: 10, background: _anxSoftBg('rgba(34,197,94,0.10)', '#f0fdf4'), borderTop: '1px solid ' + greenEdge, borderRight: '1px solid ' + greenEdge, borderBottom: '1px solid ' + greenEdge, borderLeft: '3px solid ' + _anxBd('#22c55e'), marginBottom: 10 } },
              h('label', { htmlFor: 'a-worry-action', style: { display: 'block', fontSize: 13, fontWeight: 800, color: _anxFg('#bbf7d0'), marginBottom: 8 } }, '✓ Make a plan'),
              h('div', { style: { fontSize: 12, color: _anxFg('#94a3b8'), marginBottom: 8, fontStyle: 'italic', lineHeight: 1.55 } }, 'What is the next concrete step? Not "study more"; "spend 20 minutes on practice problems #5-10 after dinner tonight."'),
              h('textarea', { id: 'a-worry-action', value: d.worryAction || '',
                placeholder: __alloT('sel.anxietytoolkit.a11y_the_next_concrete_step_is', "The next concrete step is..."),
                onChange: function(e) { setA({ worryAction: e.target.value }); },
                onBlur: function(e) { scanAnxietyText(e.target.value); },
                style: { width: '100%', boxSizing: 'border-box', minHeight: 90, padding: 10, borderRadius: 6, border: '1px solid ' + _anxBd('#334155'), background: _anxBg('#1e293b'), color: _anxFg('#e2e8f0'), fontSize: 13, fontFamily: 'inherit', lineHeight: 1.65, resize: 'vertical' } }),
              d.worryAction ? h('div', { style: { padding: 10, borderRadius: 6, background: _anxSoftBg('rgba(34,197,94,0.18)', '#dcfce7'), marginTop: 8, fontSize: 12.5, color: _anxFg('#bbf7d0'), lineHeight: 1.6 } },
                h('strong', null, '🎯 The CBT move: '),
                'Once you\'ve made the plan, the worry has done its job. If the same worry comes back, your move is to remind yourself "I have a plan; I will execute it at [time]" — and then redirect attention. The worry is not allowed to keep working when the action is already scheduled.'
              ) : null
            ) : null,

            // Branch: not actionable
            d.worryActionable === false ? h('div', { style: { padding: 14, borderRadius: 10, background: _anxSoftBg('rgba(168,85,247,0.10)', '#faf5ff'), borderTop: '1px solid ' + purpleEdge, borderRight: '1px solid ' + purpleEdge, borderBottom: '1px solid ' + purpleEdge, borderLeft: '3px solid ' + _anxBd('#a855f7'), marginBottom: 10 } },
              h('label', { htmlFor: 'a-worry-redirect', style: { display: 'block', fontSize: 13, fontWeight: 800, color: _anxFg('#e9d5ff'), marginBottom: 8 } }, '⤴ Let it go (for now)'),
              h('div', { style: { fontSize: 12, color: _anxFg('#94a3b8'), marginBottom: 8, fontStyle: 'italic', lineHeight: 1.55 } }, 'If there is nothing you can do RIGHT NOW, more worrying will not make you safer or smarter; it will just make you exhausted. The move is to redirect. Park it for worry time later (if you want), or use a grounding skill.'),
              h('textarea', { id: 'a-worry-redirect', value: d.worryLetGoNotes || '',
                placeholder: __alloT('sel.anxietytoolkit.a11y_what_will_you_redirect_to_a_specific_activity_a_coping_s', "What will you redirect to? A specific activity, a coping skill, a person to text."),
                onChange: function(e) { setA({ worryLetGoNotes: e.target.value }); },
                onBlur: function(e) { scanAnxietyText(e.target.value); },
                style: { width: '100%', boxSizing: 'border-box', minHeight: 70, padding: 10, borderRadius: 6, border: '1px solid ' + _anxBd('#334155'), background: _anxBg('#1e293b'), color: _anxFg('#e2e8f0'), fontSize: 13, fontFamily: 'inherit', lineHeight: 1.65, resize: 'vertical' } }),
              h('div', { style: { display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' } },
                h('button', { type: 'button', onClick: function() {
                  if (d.worryItem) {
                    if (scanAnxietyText(d.worryItem)) return;
                    var parked = (d.parkedWorries || []).concat([{ text: d.worryItem, date: todayISO() }]);
                    setA({ parkedWorries: parked });
                    announceANX('Worry parked for worry time.');
                    if (addToast) addToast('Worry parked. Use worry time later.', 'info');
                  }
                }, style: { minHeight: 44, display: 'inline-flex', alignItems: 'center', padding: '10px 14px', borderRadius: 6, border: '1px solid ' + _anxBd('#f59e0b'), background: _anxSoftBg('rgba(245,158,11,0.18)', '#fef3c7'), color: _anxFg('#fde68a'), cursor: 'pointer', fontSize: 12.5, fontWeight: 700 } }, '🅿️ Park it for worry time'),
                h('button', { type: 'button', onClick: function() { goto('ground'); }, 'aria-label': __alloT('sel.anxietytoolkit.a11y_use_a_grounding_skill', "Use a grounding skill"),
                  style: { minHeight: 44, display: 'inline-flex', alignItems: 'center', padding: '10px 14px', borderRadius: 6, border: '1px solid ' + _anxBd('#0ea5e9'), background: _anxSoftBg('rgba(14,165,233,0.18)', '#e0f2fe'), color: _anxFg('#bae6fd'), cursor: 'pointer', fontSize: 12.5, fontWeight: 700 } }, '🌍 Use a grounding skill')
              )
            ) : null
          ) : null,

          // ── Wave 40 Bench 1: Worry-Actionability & Uncertainty-Tolerance Sorter (non-default view === 'tree') ──
          (function() {
            var scen = _ANX_WORRY_SCENARIOS[b1.scenarioIdx] || _ANX_WORRY_SCENARIOS[0];
            var scored = _anxScoreWorryActionability(b1.control, b1.timeframe);
            var forecastOpts = [
              { id: 'sort_and_act', label: 'Pick one concrete prep step and close the loop' },
              { id: 'park_and_ground', label: 'Park the worry for later and use body-first grounding' },
              { id: 'worry_harder', label: 'Keep replaying every detail so nothing bad happens' }
            ];
            var coachOut = b1.coachResult;
            var px = scored.matrixPoint.x;
            var py = scored.matrixPoint.y;
            return h('section', {
              'aria-label': __alloT('sel.anxietytoolkit.a11y_worry_actionability_and_uncertainty_tolerance_sorter', "Worry-Actionability and Uncertainty-Tolerance Sorter"),
              style: { marginTop: 16, padding: 14, borderRadius: 12, background: _anxBg('#0f172a'), borderTop: '1px solid ' + _anxBd('#1e293b'), borderRight: '1px solid ' + _anxBd('#1e293b'), borderBottom: '1px solid ' + _anxBd('#1e293b'), borderLeft: '4px solid ' + _anxBd('#22c55e') }
            },
              h('h3', { style: { margin: '0 0 6px', fontSize: 15, fontWeight: 900, color: _anxFg('#bbf7d0') } }, 'Worry-Actionability & Uncertainty-Tolerance Sorter'),
              h('p', { style: { margin: '0 0 10px', fontSize: 12.5, color: _anxFg('#cbd5e1'), lineHeight: 1.6 } },
                'Practice sorting fictional worries with the Butler & Hope (2007) CBT Worry Tree. Predict the best route before revealing the model.'
              ),
              h('div', { style: { display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }, role: 'group', 'aria-label': __alloT('sel.anxietytoolkit.a11y_practice_worry_scenarios', "Practice worry scenarios") },
                _ANX_WORRY_SCENARIOS.map(function(s, idx) {
                  var active = b1.scenarioIdx === idx;
                  return h('button', {
                    key: s.id,
                    type: 'button',
                    'aria-pressed': active,
                    onClick: function() {
                      setB1(function(prev) {
                        return _anxSafeAssign(prev, { scenarioIdx: idx, control: s.defaultControl, timeframe: s.defaultTimeframe, forecastId: '', revealed: false, lastXpMsg: '' });
                      });
                    },
                    style: { minHeight: 44, padding: '8px 12px', borderRadius: 8, border: '1px solid ' + _anxBd(active ? '#22c55e' : '#334155'), background: active ? _anxSoftBg('rgba(34,197,94,0.18)', '#dcfce7') : _anxBg('#1e293b'), color: active ? _anxFg('#bbf7d0') : _anxFg('#cbd5e1'), cursor: 'pointer', fontSize: 12, fontWeight: 700 }
                  }, s.title);
                })
              ),
              h('div', { style: { padding: 10, borderRadius: 8, background: _anxBg('#1e293b'), border: '1px solid ' + _anxBd('#334155'), fontSize: 12.5, color: _anxFg('#e2e8f0'), lineHeight: 1.55, marginBottom: 10 } }, scen.prompt),
              h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10, marginBottom: 10 } },
                h('div', null,
                  h('label', { htmlFor: 'a-bench-control', style: { display: 'block', fontSize: 12, fontWeight: 700, color: _anxFg('#a5f3fc'), marginBottom: 4 } }, 'How much control do I have right now? (' + scored.controlPct + '%)'),
                  h('input', {
                    id: 'a-bench-control',
                    type: 'range', min: 0, max: 100, step: 5, value: b1.control,
                    'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': scored.controlPct,
                    'aria-valuetext': scored.controlPct + ' percent control',
                    onChange: function(e) {
                      var v = parseInt(e.target.value, 10);
                      setB1(function(prev) { return _anxSafeAssign(prev, { control: isFinite(v) ? v : 50 }); });
                    },
                    style: { width: '100%', minHeight: 44, accentColor: '#22c55e', cursor: 'pointer' }
                  })
                ),
                h('div', null,
                  h('label', { htmlFor: 'a-bench-timeframe', style: { display: 'block', fontSize: 12, fontWeight: 700, color: _anxFg('#fde68a'), marginBottom: 4 } }, 'How soon does this happen? (' + scored.timeframeDays + ' ' + (scored.timeframeDays === 1 ? 'day' : 'days') + ')'),
                  h('input', {
                    id: 'a-bench-timeframe',
                    type: 'range', min: 1, max: 30, step: 1, value: b1.timeframe,
                    'aria-valuemin': 1, 'aria-valuemax': 30, 'aria-valuenow': scored.timeframeDays,
                    'aria-valuetext': scored.timeframeDays + ' days away',
                    onChange: function(e) {
                      var v = parseInt(e.target.value, 10);
                      setB1(function(prev) { return _anxSafeAssign(prev, { timeframe: isFinite(v) ? v : 5 }); });
                    },
                    style: { width: '100%', minHeight: 44, accentColor: '#f59e0b', cursor: 'pointer' }
                  })
                )
              ),
              h('div', { style: { marginBottom: 10 } },
                h('div', { id: 'a-b1-forecast-lbl', style: { fontSize: 12, fontWeight: 800, color: _anxFg('#e2e8f0'), marginBottom: 6 } }, 'Step 1 — Forecast before revealing: which move helps most here?'),
                h('div', { role: 'group', 'aria-labelledby': 'a-b1-forecast-lbl', style: { display: 'flex', flexDirection: 'column', gap: 6 } },
                  forecastOpts.map(function(opt) {
                    var picked = b1.forecastId === opt.id;
                    return h('button', {
                      key: opt.id,
                      type: 'button',
                      'aria-pressed': picked,
                      onClick: function() { setB1(function(prev) { return _anxSafeAssign(prev, { forecastId: opt.id }); }); },
                      style: { minHeight: 44, textAlign: 'left', padding: '10px 12px', borderRadius: 8, border: '1px solid ' + _anxBd(picked ? '#06b6d4' : '#334155'), background: picked ? _anxSoftBg('rgba(6,182,212,0.18)', '#ecfeff') : _anxBg('#1e293b'), color: picked ? _anxFg('#a5f3fc') : _anxFg('#cbd5e1'), cursor: 'pointer', fontSize: 12.5, fontWeight: 700 }
                    }, opt.label);
                  })
                )
              ),
              h('div', { style: { display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 } },
                h('button', {
                  type: 'button',
                  disabled: !b1.forecastId,
                  onClick: function() {
                    if (!b1.forecastId) return;
                    var isCorrect = b1.forecastId === scored.forecastMatch;
                    var msg = awardBenchXP('worry_tree_bench', isCorrect);
                    setB1(function(prev) { return _anxSafeAssign(prev, { revealed: true, lastXpMsg: msg }); });
                  },
                  style: { minHeight: 44, padding: '10px 16px', borderRadius: 8, border: _anxHC ? '1px solid #ffff00' : 'none', background: !b1.forecastId ? _anxBg('#1e293b') : _anxBtnFill('#22c55e'), color: !b1.forecastId ? _anxFg('#94a3b8') : _anxFg('#fff'), cursor: !b1.forecastId ? 'not-allowed' : 'pointer', fontSize: 13, fontWeight: 800 }
                }, 'Reveal Worry-Tree Route')
              ),
              b1.revealed ? h('div', { style: { padding: 12, borderRadius: 10, background: _anxSoftBg('rgba(34,197,94,0.12)', '#f0fdf4'), border: '1px solid ' + _anxBd('#22c55e'), marginBottom: 12 } },
                h('div', { style: { fontSize: 13.5, fontWeight: 900, color: _anxFg('#bbf7d0'), marginBottom: 4 } }, 'Route: ' + scored.routeLabel + ' (Actionability ' + scored.actionabilityScore + '/100)'),
                h('p', { style: { margin: '0 0 6px', fontSize: 12.5, color: _anxFg('#e2e8f0'), lineHeight: 1.55 } }, scored.recommendedMove),
                h('p', { style: { margin: '0 0 6px', fontSize: 12, color: _anxFg('#fde68a'), lineHeight: 1.55 } }, scen.mythNote),
                b1.lastXpMsg ? h('div', { style: { fontSize: 12, fontWeight: 700, color: _anxFg('#a5f3fc') } }, b1.lastXpMsg) : null
              ) : null,
              // Accessible 2x2 SVG certainty/control matrix + sr-only table
              h('div', { style: { marginBottom: 12 } },
                h('svg', {
                  role: 'img',
                  'aria-label': '2 by 2 worry control and timeframe matrix showing current worry at ' + scored.controlPct + ' percent control and ' + scored.timeframeDays + ' days away in quadrant ' + scored.routeLabel,
                  viewBox: '0 0 320 200',
                  style: { width: '100%', maxWidth: 420, height: 'auto', display: 'block', borderRadius: 8, background: _anxBg('#1e293b'), border: '1px solid ' + _anxBd('#334155') }
                },
                  h('rect', { x: 44, y: 24, width: 126, height: 74, fill: _anxHC ? '#000000' : (_anxL ? '#fef3c7' : 'rgba(245,158,11,0.12)'), stroke: _anxBd('#334155') }),
                  h('rect', { x: 170, y: 24, width: 126, height: 74, fill: _anxHC ? '#000000' : (_anxL ? '#dcfce7' : 'rgba(34,197,94,0.14)'), stroke: _anxBd('#334155') }),
                  h('rect', { x: 44, y: 98, width: 126, height: 74, fill: _anxHC ? '#000000' : (_anxL ? '#f3e8ff' : 'rgba(168,85,247,0.12)'), stroke: _anxBd('#334155') }),
                  h('rect', { x: 170, y: 98, width: 126, height: 74, fill: _anxHC ? '#000000' : (_anxL ? '#e0f2fe' : 'rgba(14,165,233,0.12)'), stroke: _anxBd('#334155') }),
                  h('text', { x: 107, y: 44, textAnchor: 'middle', fill: _anxFg('#fde68a'), fontSize: 10, fontWeight: 700 }, 'Ride & Ground'),
                  h('text', { x: 233, y: 44, textAnchor: 'middle', fill: _anxFg('#bbf7d0'), fontSize: 10, fontWeight: 700 }, 'Act Now'),
                  h('text', { x: 107, y: 158, textAnchor: 'middle', fill: _anxFg('#e9d5ff'), fontSize: 10, fontWeight: 700 }, 'Park & Redirect'),
                  h('text', { x: 233, y: 158, textAnchor: 'middle', fill: _anxFg('#bae6fd'), fontSize: 10, fontWeight: 700 }, 'Schedule & Park'),
                  h('text', { x: 170, y: 190, textAnchor: 'middle', fill: _anxFg('#cbd5e1'), fontSize: 10 }, 'Control (0% to 100%)'),
                  h('text', { x: 14, y: 100, textAnchor: 'middle', fill: _anxFg('#cbd5e1'), fontSize: 10, transform: 'rotate(-90 14 100)' }, 'Soon to Far'),
                  h('circle', { cx: px, cy: py, r: 8, fill: _anxAccentInk('#06b6d4'), stroke: _anxFg('#e2e8f0'), strokeWidth: 2 })
                ),
                h('div', { className: 'sr-only', style: { position: 'absolute', width: 1, height: 1, padding: 0, margin: -1, overflow: 'hidden', clip: 'rect(0,0,0,0)', border: 0 } },
                  h('table', null,
                    h('caption', null, 'Worry-Actionability 2 by 2 Matrix Summary'),
                    h('thead', null, h('tr', null, h('th', { scope: 'col' }, 'Metric'), h('th', { scope: 'col' }, 'Value'))),
                    h('tbody', null,
                      h('tr', null, h('td', null, 'Control'), h('td', null, scored.controlPct + '%')),
                      h('tr', null, h('td', null, 'Timeframe'), h('td', null, scored.timeframeDays + ' days')),
                      h('tr', null, h('td', null, 'Actionability Score'), h('td', null, scored.actionabilityScore + '/100')),
                      h('tr', null, h('td', null, 'Uncertainty Load'), h('td', null, scored.uncertaintyLoad + '/100')),
                      h('tr', null, h('td', null, 'Recommended Route'), h('td', null, scored.routeLabel))
                    )
                  )
                )
              ),
              // Deterministic Offline CBT Worry Coach (0 AI calls, 4-layer crisis-screened)
              h('div', { style: { padding: 12, borderRadius: 10, background: _anxBg('#1e293b'), border: '1px solid ' + _anxBd('#334155') } },
                h('label', { htmlFor: 'a-tree-coach-input', style: { display: 'block', fontSize: 12.5, fontWeight: 800, color: _anxFg('#a5f3fc'), marginBottom: 6 } }, 'Offline CBT Worry & Grounding Coach (100% on-device)'),
                h('div', { style: { display: 'flex', gap: 8, flexWrap: 'wrap' } },
                  h('input', {
                    id: 'a-tree-coach-input',
                    type: 'text',
                    value: b1.coachDraft,
                    placeholder: __alloT('sel.anxietytoolkit.a11y_type_a_worry_thought_e_g_what_if_i_ruin_my_presentation', "Type a worry thought (e.g., \"What if I ruin my presentation?\")..."),
                    onChange: function(e) { var val = e.target.value; setB1(function(prev) { return _anxSafeAssign(prev, { coachDraft: val }); }); },
                    onBlur: function(e) { scanAnxietyText(e.target.value, 'sel_anxietyToolkit_tree_coach'); },
                    onKeyDown: function(e) {
                      if (isImeComposing(e)) return;
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        if (scanAnxietyText(b1.coachDraft, 'sel_anxietyToolkit_tree_coach')) { setB1(function(prev) { return _anxSafeAssign(prev, { coachResult: null }); }); return; }
                        var r = _anxCoachWorryAndGrounding(b1.coachDraft, { mode: 'tree' });
                        setB1(function(prev) { return _anxSafeAssign(prev, { coachResult: r }); });
                      }
                    },
                    style: { flex: 1, minWidth: 200, minHeight: 44, boxSizing: 'border-box', padding: '10px 12px', borderRadius: 6, border: '1px solid ' + _anxBd('#334155'), background: _anxBg('#0f172a'), color: _anxFg('#e2e8f0'), fontSize: 13 }
                  }),
                  h('button', {
                    type: 'button',
                    onClick: function() {
                      if (scanAnxietyText(b1.coachDraft, 'sel_anxietyToolkit_tree_coach')) { setB1(function(prev) { return _anxSafeAssign(prev, { coachResult: null }); }); return; }
                      var r = _anxCoachWorryAndGrounding(b1.coachDraft, { mode: 'tree' });
                      setB1(function(prev) { return _anxSafeAssign(prev, { coachResult: r }); });
                      announceANX('Offline worry coach feedback ready.');
                    },
                    style: { minHeight: 44, padding: '10px 14px', borderRadius: 6, border: _anxHC ? '1px solid #ffff00' : 'none', background: _anxBtnFill('#0ea5e9'), color: _anxFg('#fff'), cursor: 'pointer', fontSize: 12.5, fontWeight: 800 }
                  }, 'Check pattern')
                ),
                coachOut ? h('div', { style: { marginTop: 10, padding: 10, borderRadius: 8, background: _anxBg('#0f172a'), border: '1px solid ' + _anxBd('#06b6d4'), fontSize: 12.5, color: _anxFg('#e2e8f0'), lineHeight: 1.55 } },
                  h('div', { style: { fontWeight: 800, color: _anxFg('#67e8f9'), marginBottom: 4 } }, 'Pattern: ' + coachOut.patternLabel),
                  h('div', { style: { marginBottom: 4 } }, coachOut.likelihoodCheck),
                  h('div', { style: { color: _anxFg('#bbf7d0') } }, 'Body-first pick: ' + coachOut.groundingLabel + ' — ' + coachOut.groundingCue)
                ) : null
              )
            );
          })(),

          softPointer()
        );
      }
      // ═══════════════════════════════════════════════════════════
      function renderParking() {
        var amberEdge = _anxHC ? '#ffff00' : (_anxL ? '#fcd34d' : 'rgba(245,158,11,0.3)');
        function parkInput() {
          if (typeof document === 'undefined') return;
          var el = document.getElementById('a-park-input');
          if (!el || !el.value.trim()) { if (typeof addToast === 'function') addToast('Write something first, then press the button again.', 'info'); return; }
          var text = el.value.trim();
          if (scanAnxietyText(text)) { el.value = ''; return; }
          var parked = (d.parkedWorries || []).concat([{ text: text, date: todayISO() }]);
          setA({ parkedWorries: parked });
          el.value = '';
          announceANX('Worry parked.');
        }
        function removeWorry(i) {
          var w = (d.parkedWorries || []).slice();
          w.splice(i, 1);
          setA({ parkedWorries: w });
          announceANX('Worry removed.');
        }

        return h('div', null,
          h('div', { style: { padding: 14, borderRadius: 10, background: _anxSoftBg('rgba(245,158,11,0.10)', '#fffbeb'), borderTop: '1px solid ' + amberEdge, borderRight: '1px solid ' + amberEdge, borderBottom: '1px solid ' + amberEdge, borderLeft: '3px solid ' + _anxBd('#f59e0b'), marginBottom: 14, fontSize: 13, color: _anxFg('#fde68a'), lineHeight: 1.7 } },
            h('strong', null, '🅿️ Scheduled worry time '),
            'is a counterintuitive CBT technique. You set aside 15-20 minutes a day (often before dinner) to deliberately worry. The rest of the day, when a worry pops up, you "park" it — write it down, knowing you will get to it later. This DOES NOT make worries go away. It contains them so they stop running all day.'
          ),

          // Settings
          h('div', { style: { padding: 14, borderRadius: 10, background: _anxBg('#0f172a'), borderTop: '1px solid ' + _anxBd('#1e293b'), borderRight: '1px solid ' + _anxBd('#1e293b'), borderBottom: '1px solid ' + _anxBd('#1e293b'), borderLeft: '3px solid ' + _anxBd('#f59e0b'), marginBottom: 10 } },
            h('div', { style: { fontSize: 12, color: _anxFg('#fde68a'), fontWeight: 800, marginBottom: 8 } }, 'My worry time'),
            h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 10 } },
              h('div', null,
                h('label', { htmlFor: 'a-worry-time', style: { display: 'block', fontSize: 11, color: _anxFg('#94a3b8'), fontWeight: 700, marginBottom: 4 } }, 'When'),
                h('input', { id: 'a-worry-time', type: 'time', value: d.worryTimeStart || '17:00',
                  onChange: function(e) { setA({ worryTimeStart: e.target.value }); },
                  style: { width: '100%', boxSizing: 'border-box', minHeight: 44, padding: '10px 12px', borderRadius: 6, border: '1px solid ' + _anxBd('#334155'), background: _anxBg('#1e293b'), color: _anxFg('#e2e8f0'), fontSize: 13 } })
              ),
              h('div', null,
                h('label', { htmlFor: 'a-worry-mins', style: { display: 'block', fontSize: 11, color: _anxFg('#94a3b8'), fontWeight: 700, marginBottom: 4 } }, 'How many minutes'),
                h('input', { id: 'a-worry-mins', type: 'number', min: 5, max: 60, value: d.worryTimeMinutes === '' ? '' : (Number.isFinite(Number(d.worryTimeMinutes)) ? Number(d.worryTimeMinutes) : 20),
                  onChange: function(e) {
                    var raw = e.target.value;
                    if (raw === '') { setA({ worryTimeMinutes: '' }); return; }
                    var n = parseInt(raw, 10);
                    if (Number.isFinite(n)) setA({ worryTimeMinutes: n });
                  },
                  onBlur: function(e) {
                    var n = parseInt(e.target.value, 10);
                    setA({ worryTimeMinutes: Number.isFinite(n) ? Math.max(5, Math.min(60, n)) : 20 });
                  },
                  style: { width: '100%', boxSizing: 'border-box', minHeight: 44, padding: '10px 12px', borderRadius: 6, border: '1px solid ' + _anxBd('#334155'), background: _anxBg('#1e293b'), color: _anxFg('#e2e8f0'), fontSize: 13 } })
              )
            )
          ),

          // Park new
          h('div', { style: { padding: 14, borderRadius: 10, background: _anxBg('#0f172a'), borderTop: '1px solid ' + _anxBd('#1e293b'), borderRight: '1px solid ' + _anxBd('#1e293b'), borderBottom: '1px solid ' + _anxBd('#1e293b'), borderLeft: '3px solid ' + _anxBd('#f59e0b'), marginBottom: 10 } },
            h('div', { style: { fontSize: 12, color: _anxFg('#fde68a'), fontWeight: 800, marginBottom: 8 } }, '+ Park a worry'),
            h('div', { style: { display: 'flex', gap: 6, flexWrap: 'wrap' } },
              h('label', { htmlFor: 'a-park-input', className: 'sr-only', style: { position: 'absolute', width: 1, height: 1, padding: 0, margin: -1, overflow: 'hidden', clip: 'rect(0,0,0,0)', border: 0 } }, 'Park a worry'),
              h('input', { id: 'a-park-input', type: 'text', placeholder: __alloT('sel.anxietytoolkit.a11y_the_thing_my_brain_wants_to_keep_thinking_about', "The thing my brain wants to keep thinking about..."),
                onBlur: function(e) { scanAnxietyText(e.target.value, 'sel_anxietyToolkit_park'); },
                onKeyDown: function(e) {
                  if (isImeComposing(e)) return;
                  if (e.key === 'Enter') { e.preventDefault(); parkInput(); }
                  else if (e.key === 'Escape' && e.currentTarget && e.currentTarget.value) { e.preventDefault(); e.currentTarget.value = ''; }
                },
                style: { flex: 1, minWidth: 200, minHeight: 44, boxSizing: 'border-box', padding: '10px 12px', borderRadius: 6, border: '1px solid ' + _anxBd('#334155'), background: _anxBg('#1e293b'), color: _anxFg('#e2e8f0'), fontSize: 13 } }),
              h('button', { type: 'button', onClick: parkInput, 'aria-label': __alloT('sel.anxietytoolkit.a11y_park_worry', "Park worry"),
                style: { minHeight: 44, display: 'inline-flex', alignItems: 'center', padding: '10px 16px', borderRadius: 6, border: _anxHC ? '1px solid #ffff00' : 'none', cursor: 'pointer', background: _anxBtnFill('#f59e0b'), color: _anxFg('#fff'), fontWeight: 700, fontSize: 12.5 } }, '+ Park')
            )
          ),

          // Parked worries
          (d.parkedWorries || []).length > 0 ? h('div', { style: { padding: 14, borderRadius: 10, background: _anxBg('#0f172a'), border: '1px solid ' + _anxBd('#1e293b'), marginBottom: 10 } },
            h('div', { style: { fontSize: 12, color: _anxFg('#fde68a'), fontWeight: 800, marginBottom: 8 } }, 'Parked (' + d.parkedWorries.length + ')'),
            d.parkedWorries.map(function(w, i) {
              return h('div', { key: i, style: { padding: 8, borderRadius: 6, background: _anxBg('#1e293b'), marginBottom: 4, display: 'flex', alignItems: 'center', gap: 8 } },
                h('span', { style: { fontSize: 10, color: _anxFg('#94a3b8'), fontFamily: 'ui-monospace, monospace', minWidth: 75 } }, w.date),
                h('span', { style: { flex: 1, fontSize: 13, color: _anxFg('#e2e8f0') } }, w.text),
                h('button', { type: 'button', onClick: function() { removeWorry(i); }, 'aria-label': 'Remove worry: ' + w.text,
                  style: { minWidth: 24, minHeight: 24, background: 'transparent', border: '1px solid ' + _anxBd('#475569'), color: _anxFg('#94a3b8'), borderRadius: 6, padding: '10px 12px', cursor: 'pointer', fontSize: 11 } }, '✕')
              );
            })
          ) : null,

          // How to do worry time
          h('div', { style: { padding: 14, borderRadius: 10, background: _anxSoftBg('rgba(245,158,11,0.08)', '#fffbeb'), borderTop: '1px solid ' + amberEdge, borderRight: '1px solid ' + amberEdge, borderBottom: '1px solid ' + amberEdge, borderLeft: '3px solid ' + _anxBd('#f59e0b'), marginBottom: 10, fontSize: 12.5, color: _anxFg('#fde68a'), lineHeight: 1.7 } },
            h('strong', null, '🕔 How to do worry time:'),
            h('ol', { style: { margin: '6px 0 0', padding: '0 0 0 22px' } },
              h('li', null, 'Sit somewhere private with your parked list.'),
              h('li', null, 'Set a timer for your chosen minutes.'),
              h('li', null, 'For each worry: ask "is this productive (run it through the worry tree) or unproductive (acknowledge, let it sit)?"'),
              h('li', null, 'When the timer goes off, you STOP worrying — even if you didn\'t finish. Worry time is OVER for today.'),
              h('li', null, 'Move into something else: a walk, a meal, a show, time with someone.')
            )
          ),

          softPointer()
        );
      }

      // ═══════════════════════════════════════════════════════════
      // DECATASTROPHIZE
      // ═══════════════════════════════════════════════════════════
      function renderDecat() {
        var purpleEdge = _anxHC ? '#ffff00' : (_anxL ? '#d8b4fe' : 'rgba(168,85,247,0.3)');
        return h('div', null,
          h('div', { style: { padding: 14, borderRadius: 10, background: _anxSoftBg('rgba(168,85,247,0.10)', '#faf5ff'), borderTop: '1px solid ' + purpleEdge, borderRight: '1px solid ' + purpleEdge, borderBottom: '1px solid ' + purpleEdge, borderLeft: '3px solid ' + _anxBd('#a855f7'), marginBottom: 14, fontSize: 13, color: _anxFg('#e9d5ff'), lineHeight: 1.7 } },
            h('strong', null, '🪜 Decatastrophizing '),
            'is a CBT skill for when the worry is "what if the WORST happens?" The technique walks the worst case down the ladder so it becomes manageable. NOTE: this is NOT "stop being negative." It is taking the catastrophe seriously enough to think it through.'
          ),

          h('div', { style: { padding: 14, borderRadius: 10, background: _anxBg('#0f172a'), borderTop: '1px solid ' + _anxBd('#1e293b'), borderRight: '1px solid ' + _anxBd('#1e293b'), borderBottom: '1px solid ' + _anxBd('#1e293b'), borderLeft: '3px solid ' + _anxBd('#a855f7'), marginBottom: 10 } },
            h('label', { htmlFor: 'a-catastrophe', style: { display: 'block', fontSize: 12, color: _anxFg('#c4b5fd'), fontWeight: 800, marginBottom: 6 } }, 'The worry'),
            h('textarea', { id: 'a-catastrophe', value: d.catastrophe || '',
              placeholder: __alloT('sel.anxietytoolkit.a11y_what_is_the_catastrophe_you_are_worried_about', "What is the catastrophe you are worried about?"),
              onChange: function(e) { setA({ catastrophe: e.target.value }); },
              onBlur: function(e) { scanAnxietyText(e.target.value); },
              style: { width: '100%', boxSizing: 'border-box', minHeight: 70, padding: 10, borderRadius: 6, border: '1px solid ' + _anxBd('#334155'), background: _anxBg('#1e293b'), color: _anxFg('#e2e8f0'), fontSize: 13.5, fontFamily: 'inherit', lineHeight: 1.65, resize: 'vertical' } })
          ),

          h('div', { style: { padding: 14, borderRadius: 10, background: _anxBg('#0f172a'), borderTop: '1px solid ' + _anxBd('#1e293b'), borderRight: '1px solid ' + _anxBd('#1e293b'), borderBottom: '1px solid ' + _anxBd('#1e293b'), borderLeft: '3px solid ' + _anxBd('#ef4444'), marginBottom: 10 } },
            h('label', { htmlFor: 'a-worst', style: { display: 'block', fontSize: 12, color: _anxFg('#fca5a5'), fontWeight: 800, marginBottom: 6 } }, '⬇ Worst case: if EVERYTHING went wrong'),
            h('div', { style: { fontSize: 11, color: _anxFg('#94a3b8'), marginBottom: 6, fontStyle: 'italic', lineHeight: 1.5 } }, 'Be specific. Often the "worst case" in your head is vague; spelling it out actually makes it less scary.'),
            h('textarea', { id: 'a-worst', value: d.worstCase || '',
              placeholder: __alloT('sel.anxietytoolkit.a11y_if_everything_went_wrong_what_would_specifically_happen', "If everything went wrong, what would specifically happen?"),
              onChange: function(e) { setA({ worstCase: e.target.value }); },
              onBlur: function(e) { scanAnxietyText(e.target.value); },
              style: { width: '100%', boxSizing: 'border-box', minHeight: 70, padding: 10, borderRadius: 6, border: '1px solid ' + _anxBd('#334155'), background: _anxBg('#1e293b'), color: _anxFg('#e2e8f0'), fontSize: 13, fontFamily: 'inherit', lineHeight: 1.65, resize: 'vertical' } })
          ),

          h('div', { style: { padding: 14, borderRadius: 10, background: _anxBg('#0f172a'), borderTop: '1px solid ' + _anxBd('#1e293b'), borderRight: '1px solid ' + _anxBd('#1e293b'), borderBottom: '1px solid ' + _anxBd('#1e293b'), borderLeft: '3px solid ' + _anxBd('#22c55e'), marginBottom: 10 } },
            h('label', { htmlFor: 'a-best', style: { display: 'block', fontSize: 12, color: _anxFg('#bbf7d0'), fontWeight: 800, marginBottom: 6 } }, '⬆ Best case: if it went GREAT'),
            h('div', { style: { fontSize: 11, color: _anxFg('#94a3b8'), marginBottom: 6, fontStyle: 'italic', lineHeight: 1.5 } }, 'Useful to consider for balance. The mind has been stuck on worst-case; expanding the range helps.'),
            h('textarea', { id: 'a-best', value: d.bestCase || '',
              placeholder: __alloT('sel.anxietytoolkit.a11y_if_it_went_great_what_would_happen', "If it went great, what would happen?"),
              onChange: function(e) { setA({ bestCase: e.target.value }); },
              onBlur: function(e) { scanAnxietyText(e.target.value); },
              style: { width: '100%', boxSizing: 'border-box', minHeight: 60, padding: 10, borderRadius: 6, border: '1px solid ' + _anxBd('#334155'), background: _anxBg('#1e293b'), color: _anxFg('#e2e8f0'), fontSize: 13, fontFamily: 'inherit', lineHeight: 1.65, resize: 'vertical' } })
          ),

          h('div', { style: { padding: 14, borderRadius: 10, background: _anxBg('#0f172a'), borderTop: '1px solid ' + _anxBd('#1e293b'), borderRight: '1px solid ' + _anxBd('#1e293b'), borderBottom: '1px solid ' + _anxBd('#1e293b'), borderLeft: '3px solid ' + _anxBd('#0ea5e9'), marginBottom: 10 } },
            h('label', { htmlFor: 'a-likely', style: { display: 'block', fontSize: 12, color: _anxFg('#7dd3fc'), fontWeight: 800, marginBottom: 6 } }, '➡ MOST LIKELY: realistic, honest'),
            h('div', { style: { fontSize: 11, color: _anxFg('#94a3b8'), marginBottom: 6, fontStyle: 'italic', lineHeight: 1.5 } }, 'This is the key one. Most of the time, the most-likely outcome is somewhere in the messy middle — not great, not terrible, manageable.'),
            h('textarea', { id: 'a-likely', value: d.mostLikely || '',
              placeholder: __alloT('sel.anxietytoolkit.a11y_realistically_what_is_most_likely_to_actually_happen', "Realistically, what is most likely to actually happen?"),
              onChange: function(e) { setA({ mostLikely: e.target.value }); },
              onBlur: function(e) { scanAnxietyText(e.target.value); },
              style: { width: '100%', boxSizing: 'border-box', minHeight: 70, padding: 10, borderRadius: 6, border: '1px solid ' + _anxBd('#334155'), background: _anxBg('#1e293b'), color: _anxFg('#e2e8f0'), fontSize: 13, fontFamily: 'inherit', lineHeight: 1.65, resize: 'vertical' } })
          ),

          h('div', { style: { padding: 14, borderRadius: 10, background: _anxBg('#0f172a'), borderTop: '1px solid ' + _anxBd('#1e293b'), borderRight: '1px solid ' + _anxBd('#1e293b'), borderBottom: '1px solid ' + _anxBd('#1e293b'), borderLeft: '3px solid ' + _anxBd('#f59e0b'), marginBottom: 10 } },
            h('label', { htmlFor: 'a-cope', style: { display: 'block', fontSize: 12, color: _anxFg('#fde68a'), fontWeight: 800, marginBottom: 6 } }, '🛠 If the worst case did happen — what would I actually DO?'),
            h('div', { style: { fontSize: 11, color: _anxFg('#94a3b8'), marginBottom: 6, fontStyle: 'italic', lineHeight: 1.5 } }, 'The most powerful question in decatastrophizing. The brain catastrophizes by imagining the bad thing — and stopping there. The work is to keep going: if it happened, what would I do next?'),
            h('textarea', { id: 'a-cope', value: d.copingPlan || '',
              placeholder: __alloT('sel.anxietytoolkit.a11y_if_the_worst_case_happened_my_next_steps_would_be', "If the worst case happened, my next steps would be..."),
              onChange: function(e) { setA({ copingPlan: e.target.value }); },
              onBlur: function(e) { scanAnxietyText(e.target.value); },
              style: { width: '100%', boxSizing: 'border-box', minHeight: 100, padding: 10, borderRadius: 6, border: '1px solid ' + _anxBd('#334155'), background: _anxBg('#1e293b'), color: _anxFg('#e2e8f0'), fontSize: 13, fontFamily: 'inherit', lineHeight: 1.65, resize: 'vertical' } })
          ),

          // ── Wave 40 Bench 2: Anxiety Wave & Body-First Grounding Matcher (non-default view === 'decat') ──
          (function() {
            var scen = _ANX_WAVE_SCENARIOS[b2.scenarioIdx] || _ANX_WAVE_SCENARIOS[0];
            var sim = _anxSimulateAnxietyWave(b2.peak, b2.groundingId);
            var forecastOpts = [
              { id: 'ride_habituates', label: 'Riding the wave with grounding peaks, then settles much lower by minute 25' },
              { id: 'avoid_cures', label: 'Avoiding or repeatedly seeking reassurance keeps anxiety low for the full 25 minutes' },
              { id: 'stays_max', label: 'Without escaping, anxiety climbs past 10 and stays maxed out forever' }
            ];
            var avoidPts = sim.points.map(function(p) {
              var x = Math.round(36 + (p.min / 25) * 264);
              var y = Math.round(164 - ((p.avoidance - 1) / 9) * 134);
              return x + ',' + y;
            }).join(' ');
            var groundPts = sim.points.map(function(p) {
              var x = Math.round(36 + (p.min / 25) * 264);
              var y = Math.round(164 - ((p.grounded - 1) / 9) * 134);
              return x + ',' + y;
            }).join(' ');
            var coachOut = b2.coachResult;
            return h('section', {
              'aria-label': __alloT('sel.anxietytoolkit.a11y_anxiety_wave_and_body_first_grounding_matcher', "Anxiety Wave and Body-First Grounding Matcher"),
              style: { marginTop: 16, padding: 14, borderRadius: 12, background: _anxBg('#0f172a'), borderTop: '1px solid ' + _anxBd('#1e293b'), borderRight: '1px solid ' + _anxBd('#1e293b'), borderBottom: '1px solid ' + _anxBd('#1e293b'), borderLeft: '4px solid ' + _anxBd('#a855f7') }
            },
              h('h3', { style: { margin: '0 0 6px', fontSize: 15, fontWeight: 900, color: _anxFg('#e9d5ff') } }, 'Anxiety Wave & Body-First Grounding Matcher'),
              h('p', { style: { margin: '0 0 10px', fontSize: 12.5, color: _anxFg('#cbd5e1'), lineHeight: 1.6 } },
                'Compare an avoidance/reassurance spike against riding a sympathetic arousal wave with a body-first anchor. Breathing cues are always optional — choose whatever feels steadier for your body.' + (reduceMotion ? ' Reduced motion is active.' : '')
              ),
              h('div', { style: { display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }, role: 'group', 'aria-label': __alloT('sel.anxietytoolkit.a11y_anxiety_wave_practice_scenarios', "Anxiety wave practice scenarios") },
                _ANX_WAVE_SCENARIOS.map(function(s, idx) {
                  var active = b2.scenarioIdx === idx;
                  return h('button', {
                    key: s.id,
                    type: 'button',
                    'aria-pressed': active,
                    onClick: function() {
                      setB2(function(prev) { return _anxSafeAssign(prev, { scenarioIdx: idx, peak: s.defaultPeak, forecastId: '', revealed: false, lastXpMsg: '' }); });
                    },
                    style: { minHeight: 44, padding: '8px 12px', borderRadius: 8, border: '1px solid ' + _anxBd(active ? '#a855f7' : '#334155'), background: active ? _anxSoftBg('rgba(168,85,247,0.18)', '#f3e8ff') : _anxBg('#1e293b'), color: active ? _anxFg('#e9d5ff') : _anxFg('#cbd5e1'), cursor: 'pointer', fontSize: 12, fontWeight: 700 }
                  }, s.title);
                })
              ),
              h('div', { style: { padding: 10, borderRadius: 8, background: _anxBg('#1e293b'), border: '1px solid ' + _anxBd('#334155'), fontSize: 12.5, color: _anxFg('#e2e8f0'), lineHeight: 1.55, marginBottom: 10 } }, scen.prompt),
              h('div', { style: { marginBottom: 10 } },
                h('label', { htmlFor: 'a-wave-peak', style: { display: 'block', fontSize: 12, fontWeight: 700, color: _anxFg('#fde68a'), marginBottom: 4 } }, 'Starting wave peak intensity: ' + sim.peak + '/10'),
                h('input', {
                  id: 'a-wave-peak',
                  type: 'range', min: 3, max: 10, step: 1, value: b2.peak,
                  'aria-valuemin': 3, 'aria-valuemax': 10, 'aria-valuenow': sim.peak,
                  'aria-valuetext': sim.peak + ' out of 10 peak intensity',
                  onChange: function(e) {
                    var v = parseInt(e.target.value, 10);
                    setB2(function(prev) { return _anxSafeAssign(prev, { peak: isFinite(v) ? v : 7 }); });
                  },
                  style: { width: '100%', minHeight: 44, accentColor: '#a855f7', cursor: 'pointer' }
                })
              ),
              h('div', { style: { marginBottom: 10 } },
                h('div', { id: 'a-b2-ground-lbl', style: { fontSize: 12, fontWeight: 800, color: _anxFg('#bae6fd'), marginBottom: 6 } }, 'Choose a body-first anchor (non-coercive; breath pacing optional):'),
                h('div', { role: 'group', 'aria-labelledby': 'a-b2-ground-lbl', style: { display: 'flex', gap: 6, flexWrap: 'wrap' } },
                  _ANX_GROUNDING_MODES.map(function(gm) {
                    var active = b2.groundingId === gm.id;
                    return h('button', {
                      key: gm.id,
                      type: 'button',
                      'aria-pressed': active,
                      onClick: function() { setB2(function(prev) { return _anxSafeAssign(prev, { groundingId: gm.id }); }); },
                      style: { minHeight: 44, padding: '8px 12px', borderRadius: 8, border: '1px solid ' + _anxBd(active ? '#0ea5e9' : '#334155'), background: active ? _anxSoftBg('rgba(14,165,233,0.18)', '#e0f2fe') : _anxBg('#1e293b'), color: active ? _anxFg('#bae6fd') : _anxFg('#cbd5e1'), cursor: 'pointer', fontSize: 12, fontWeight: 700 }
                    }, gm.label);
                  })
                )
              ),
              h('div', { style: { marginBottom: 10 } },
                h('div', { id: 'a-b2-forecast-lbl', style: { fontSize: 12, fontWeight: 800, color: _anxFg('#e2e8f0'), marginBottom: 6 } }, 'Step 1 — Forecast before revealing: what happens over 25 minutes?'),
                h('div', { role: 'group', 'aria-labelledby': 'a-b2-forecast-lbl', style: { display: 'flex', flexDirection: 'column', gap: 6 } },
                  forecastOpts.map(function(opt) {
                    var picked = b2.forecastId === opt.id;
                    return h('button', {
                      key: opt.id,
                      type: 'button',
                      'aria-pressed': picked,
                      onClick: function() { setB2(function(prev) { return _anxSafeAssign(prev, { forecastId: opt.id }); }); },
                      style: { minHeight: 44, textAlign: 'left', padding: '10px 12px', borderRadius: 8, border: '1px solid ' + _anxBd(picked ? '#a855f7' : '#334155'), background: picked ? _anxSoftBg('rgba(168,85,247,0.18)', '#f3e8ff') : _anxBg('#1e293b'), color: picked ? _anxFg('#e9d5ff') : _anxFg('#cbd5e1'), cursor: 'pointer', fontSize: 12.5, fontWeight: 700 }
                    }, opt.label);
                  })
                )
              ),
              h('div', { style: { display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 } },
                h('button', {
                  type: 'button',
                  disabled: !b2.forecastId,
                  onClick: function() {
                    if (!b2.forecastId) return;
                    var isCorrect = b2.forecastId === scen.correctForecast;
                    var msg = awardBenchXP('anxiety_wave_bench', isCorrect);
                    setB2(function(prev) { return _anxSafeAssign(prev, { revealed: true, lastXpMsg: msg }); });
                  },
                  style: { minHeight: 44, padding: '10px 16px', borderRadius: 8, border: _anxHC ? '1px solid #ffff00' : 'none', background: !b2.forecastId ? _anxBg('#1e293b') : _anxBtnFill('#a855f7'), color: !b2.forecastId ? _anxFg('#94a3b8') : _anxFg('#fff'), cursor: !b2.forecastId ? 'not-allowed' : 'pointer', fontSize: 13, fontWeight: 800 }
                }, 'Reveal Wave Trajectory')
              ),
              b2.revealed ? h('div', { style: { padding: 12, borderRadius: 10, background: _anxSoftBg('rgba(168,85,247,0.12)', '#faf5ff'), border: '1px solid ' + _anxBd('#a855f7'), marginBottom: 12 } },
                h('div', { style: { fontSize: 13.5, fontWeight: 900, color: _anxFg('#e9d5ff'), marginBottom: 4 } }, 'Wave comparison (25 min): Avoidance ' + sim.endAvoidance + '/10 vs Grounded ' + sim.endGrounded + '/10'),
                h('p', { style: { margin: '0 0 6px', fontSize: 12.5, color: _anxFg('#e2e8f0'), lineHeight: 1.55 } }, sim.summary),
                h('p', { style: { margin: '0 0 6px', fontSize: 12, color: _anxFg('#bae6fd'), lineHeight: 1.55 } }, 'Try now: ' + sim.groundingCue),
                b2.lastXpMsg ? h('div', { style: { fontSize: 12, fontWeight: 700, color: _anxFg('#bbf7d0') } }, b2.lastXpMsg) : null
              ) : null,
              // Accessible SVG arousal-wave trajectory + sr-only table
              h('div', { style: { marginBottom: 12 } },
                h('svg', {
                  role: 'img',
                  'aria-label': 'Anxiety wave trajectory over 25 minutes: avoidance rebounds to ' + sim.endAvoidance + ' out of 10 while riding the wave with ' + sim.groundingLabel + ' settles to ' + sim.endGrounded + ' out of 10',
                  viewBox: '0 0 320 190',
                  style: { width: '100%', maxWidth: 440, height: 'auto', display: 'block', borderRadius: 8, background: _anxBg('#1e293b'), border: '1px solid ' + _anxBd('#334155') }
                },
                  h('line', { x1: 36, y1: 164, x2: 300, y2: 164, stroke: _anxBd('#475569'), strokeWidth: 1 }),
                  h('line', { x1: 36, y1: 30, x2: 36, y2: 164, stroke: _anxBd('#475569'), strokeWidth: 1 }),
                  h('polyline', { fill: 'none', stroke: _anxAccentInk('#ef4444'), strokeWidth: 2.5, strokeDasharray: '5 4', points: avoidPts }),
                  h('polyline', { fill: 'none', stroke: _anxAccentInk('#22c55e'), strokeWidth: 3, points: groundPts }),
                  h('text', { x: 42, y: 20, fill: _anxFg('#fca5a5'), fontSize: 10, fontWeight: 700 }, 'Dashed: Avoidance / Reassurance'),
                  h('text', { x: 196, y: 20, fill: _anxFg('#bbf7d0'), fontSize: 10, fontWeight: 700 }, 'Solid: Ride + Ground'),
                  h('text', { x: 168, y: 182, textAnchor: 'middle', fill: _anxFg('#cbd5e1'), fontSize: 10 }, 'Minutes (0 to 25)'),
                  h('text', { x: 14, y: 100, textAnchor: 'middle', fill: _anxFg('#cbd5e1'), fontSize: 10, transform: 'rotate(-90 14 100)' }, 'Arousal (1-10)')
                ),
                h('div', { className: 'sr-only', style: { position: 'absolute', width: 1, height: 1, padding: 0, margin: -1, overflow: 'hidden', clip: 'rect(0,0,0,0)', border: 0 } },
                  h('table', null,
                    h('caption', null, 'Simulated Anxiety Wave Trajectory (Avoidance vs Grounded Wave-Riding)'),
                    h('thead', null, h('tr', null, h('th', { scope: 'col' }, 'Minute'), h('th', { scope: 'col' }, 'Avoidance / Reassurance'), h('th', { scope: 'col' }, 'Grounded Wave-Riding'))),
                    h('tbody', null,
                      sim.points.map(function(pt) {
                        return h('tr', { key: pt.min },
                          h('td', null, pt.min + ' min'),
                          h('td', null, pt.avoidance + '/10'),
                          h('td', null, pt.grounded + '/10')
                        );
                      })
                    )
                  )
                )
              ),
              // Deterministic Offline CBT Grounding Coach (0 AI calls, 4-layer crisis-screened)
              h('div', { style: { padding: 12, borderRadius: 10, background: _anxBg('#1e293b'), border: '1px solid ' + _anxBd('#334155') } },
                h('label', { htmlFor: 'a-decat-coach-input', style: { display: 'block', fontSize: 12.5, fontWeight: 800, color: _anxFg('#e9d5ff'), marginBottom: 6 } }, 'Offline CBT Grounding & Likelihood Coach (100% on-device)'),
                h('div', { style: { display: 'flex', gap: 8, flexWrap: 'wrap' } },
                  h('input', {
                    id: 'a-decat-coach-input',
                    type: 'text',
                    value: b2.coachDraft,
                    placeholder: __alloT('sel.anxietytoolkit.a11y_type_a_worst_case_thought_or_body_cue_e_g_my_heart_is_ra', "Type a worst-case thought or body cue (e.g., \"My heart is racing, I will fail everything\")..."),
                    onChange: function(e) { var val = e.target.value; setB2(function(prev) { return _anxSafeAssign(prev, { coachDraft: val }); }); },
                    onBlur: function(e) { scanAnxietyText(e.target.value, 'sel_anxietyToolkit_decat_coach'); },
                    onKeyDown: function(e) {
                      if (isImeComposing(e)) return;
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        if (scanAnxietyText(b2.coachDraft, 'sel_anxietyToolkit_decat_coach')) { setB2(function(prev) { return _anxSafeAssign(prev, { coachResult: null }); }); return; }
                        var r = _anxCoachWorryAndGrounding(b2.coachDraft, { mode: 'decat' });
                        setB2(function(prev) { return _anxSafeAssign(prev, { coachResult: r }); });
                      }
                    },
                    style: { flex: 1, minWidth: 200, minHeight: 44, boxSizing: 'border-box', padding: '10px 12px', borderRadius: 6, border: '1px solid ' + _anxBd('#334155'), background: _anxBg('#0f172a'), color: _anxFg('#e2e8f0'), fontSize: 13 }
                  }),
                  h('button', {
                    type: 'button',
                    onClick: function() {
                      if (scanAnxietyText(b2.coachDraft, 'sel_anxietyToolkit_decat_coach')) { setB2(function(prev) { return _anxSafeAssign(prev, { coachResult: null }); }); return; }
                      var r = _anxCoachWorryAndGrounding(b2.coachDraft, { mode: 'decat' });
                      setB2(function(prev) { return _anxSafeAssign(prev, { coachResult: r }); });
                      announceANX('Offline grounding coach feedback ready.');
                    },
                    style: { minHeight: 44, padding: '10px 14px', borderRadius: 6, border: _anxHC ? '1px solid #ffff00' : 'none', background: _anxBtnFill('#a855f7'), color: _anxFg('#fff'), cursor: 'pointer', fontSize: 12.5, fontWeight: 800 }
                  }, 'Match grounding')
                ),
                coachOut ? h('div', { style: { marginTop: 10, padding: 10, borderRadius: 8, background: _anxBg('#0f172a'), border: '1px solid ' + _anxBd('#a855f7'), fontSize: 12.5, color: _anxFg('#e2e8f0'), lineHeight: 1.55 } },
                  h('div', { style: { fontWeight: 800, color: _anxFg('#e9d5ff'), marginBottom: 4 } }, 'Pattern: ' + coachOut.patternLabel),
                  h('div', { style: { marginBottom: 4 } }, coachOut.likelihoodCheck),
                  h('div', { style: { color: _anxFg('#bae6fd') } }, 'Body-first pick: ' + coachOut.groundingLabel + ' — ' + coachOut.groundingCue)
                ) : null
              )
            );
          })(),

          softPointer()
        );
      }
      // ═══════════════════════════════════════════════════════════
      function renderGround() {
        var skyEdge = _anxHC ? '#ffff00' : (_anxL ? '#7dd3fc' : 'rgba(14,165,233,0.3)');
        return h('div', null,
          h('div', { style: { padding: 14, borderRadius: 10, background: _anxSoftBg('rgba(14,165,233,0.10)', '#f0f9ff'), borderTop: '1px solid ' + skyEdge, borderRight: '1px solid ' + skyEdge, borderBottom: '1px solid ' + skyEdge, borderLeft: '3px solid ' + _anxBd('#0ea5e9'), marginBottom: 14, fontSize: 13, color: _anxFg('#bae6fd'), lineHeight: 1.7 } },
            h('strong', null, '🌍 Grounding skills '),
            'are body-first techniques for when anxiety has already taken over and thinking is hard. They work by pulling your attention out of the mental loop and into the physical present moment. They take 30 seconds to 5 minutes.'
          ),

          // 5-4-3-2-1
          h('div', { style: { padding: 14, borderRadius: 10, background: _anxBg('#0f172a'), borderTop: '1px solid ' + _anxBd('#1e293b'), borderRight: '1px solid ' + _anxBd('#1e293b'), borderBottom: '1px solid ' + _anxBd('#1e293b'), borderLeft: '3px solid ' + _anxBd('#0ea5e9'), marginBottom: 10 } },
            h('div', { style: { fontSize: 14, fontWeight: 800, color: _anxFg('#7dd3fc'), marginBottom: 8 } }, '👀 5-4-3-2-1 Senses'),
            h('p', { style: { margin: '0 0 8px', color: _anxFg('#cbd5e1'), fontSize: 13, lineHeight: 1.65 } }, 'Look around and name:'),
            h('ul', { style: { margin: 0, padding: '0 0 0 22px', color: _anxFg('#e2e8f0'), fontSize: 13, lineHeight: 1.85 } },
              h('li', null, '5 things you can SEE'),
              h('li', null, '4 things you can HEAR'),
              h('li', null, '3 things you can TOUCH'),
              h('li', null, '2 things you can SMELL'),
              h('li', null, '1 thing you can TASTE')
            )
          ),

          // Paced breathing
          h('div', { style: { padding: 14, borderRadius: 10, background: _anxBg('#0f172a'), borderTop: '1px solid ' + _anxBd('#1e293b'), borderRight: '1px solid ' + _anxBd('#1e293b'), borderBottom: '1px solid ' + _anxBd('#1e293b'), borderLeft: '3px solid ' + _anxBd('#0ea5e9'), marginBottom: 10 } },
            h('div', { style: { fontSize: 14, fontWeight: 800, color: _anxFg('#7dd3fc'), marginBottom: 8 } }, '🫁 Paced breathing'),
            h('p', { style: { margin: '0 0 8px', color: _anxFg('#cbd5e1'), fontSize: 13, lineHeight: 1.65 } },
              'Breathe in for 4 counts, hold for 4, out for 6-8, repeat for 1-2 minutes. The LONGER EXHALE is the active ingredient — it activates your parasympathetic system (the "calm down" branch).'),
            h('p', { style: { margin: 0, color: _anxFg('#94a3b8'), fontSize: 12, lineHeight: 1.6, fontStyle: 'italic' } },
              'See the TIPP tool in this SEL Hub for the full version.')
          ),

          // Cold
          h('div', { style: { padding: 14, borderRadius: 10, background: _anxBg('#0f172a'), borderTop: '1px solid ' + _anxBd('#1e293b'), borderRight: '1px solid ' + _anxBd('#1e293b'), borderBottom: '1px solid ' + _anxBd('#1e293b'), borderLeft: '3px solid ' + _anxBd('#0ea5e9'), marginBottom: 10 } },
            h('div', { style: { fontSize: 14, fontWeight: 800, color: _anxFg('#7dd3fc'), marginBottom: 8 } }, '❄ Cold water'),
            h('p', { style: { margin: '0 0 8px', color: _anxFg('#cbd5e1'), fontSize: 13, lineHeight: 1.65 } },
              'Splash cold water on your face, hold a cold pack on your eyes for 15-30 seconds, or hold ice cubes in your hands. Cold on the face triggers the mammalian dive reflex, which physiologically slows your heart rate.'),
            h('p', { style: { margin: 0, color: _anxFg('#94a3b8'), fontSize: 12, lineHeight: 1.6, fontStyle: 'italic' } },
              'AVOID if you have a heart condition or eating disorder. See TIPP for cautions.')
          ),

          // Body scan
          h('div', { style: { padding: 14, borderRadius: 10, background: _anxBg('#0f172a'), borderTop: '1px solid ' + _anxBd('#1e293b'), borderRight: '1px solid ' + _anxBd('#1e293b'), borderBottom: '1px solid ' + _anxBd('#1e293b'), borderLeft: '3px solid ' + _anxBd('#0ea5e9'), marginBottom: 10 } },
            h('div', { style: { fontSize: 14, fontWeight: 800, color: _anxFg('#7dd3fc'), marginBottom: 8 } }, '👟 Feet on floor'),
            h('p', { style: { margin: '0 0 8px', color: _anxFg('#cbd5e1'), fontSize: 13, lineHeight: 1.65 } },
              'Press your feet firmly into the floor. Notice the contact. Feel the weight of your body in the chair, the temperature of the room, the texture of what you\'re wearing. The point is to come back into your body.')
          ),

          // The cube
          h('div', { style: { padding: 14, borderRadius: 10, background: _anxBg('#0f172a'), borderTop: '1px solid ' + _anxBd('#1e293b'), borderRight: '1px solid ' + _anxBd('#1e293b'), borderBottom: '1px solid ' + _anxBd('#1e293b'), borderLeft: '3px solid ' + _anxBd('#0ea5e9'), marginBottom: 10 } },
            h('div', { style: { fontSize: 14, fontWeight: 800, color: _anxFg('#7dd3fc'), marginBottom: 8 } }, '🔢 The cube (categories)'),
            h('p', { style: { margin: '0 0 8px', color: _anxFg('#cbd5e1'), fontSize: 13, lineHeight: 1.65 } },
              'Name 5 things in a category that occupies your thinking. 5 colors. 5 capitals. 5 favorite songs. 5 dog breeds. The point is to occupy the verbal part of your brain with something neutral.')
          ),

          softPointer()
        );
      }

      // ═══════════════════════════════════════════════════════════
      // PATTERNS — personalized inventory
      // ═══════════════════════════════════════════════════════════
      function renderPatterns() {
        var TRIGGER_STARTERS = ['Tests and grades', 'Social situations', 'Family arguments', 'Health worries', 'Future / college / career', 'Sleep deprivation', 'Caffeine', 'Phone notifications', 'News / world events', 'Money', 'Specific person'];
        var BODY_STARTERS = ['Heart racing', 'Tight chest', 'Shallow breathing', 'Stomach churning', 'Sweating', 'Cold hands', 'Headache', 'Muscle tension', 'Restless / pacing', 'Lightheaded'];
        var THOUGHT_STARTERS = ['What if...', 'I cannot handle this', 'Everyone is judging me', 'Something bad is going to happen', 'I am going to fail', 'I am letting people down', 'It is my fault'];
        var HELP_STARTERS = ['Paced breathing', 'Movement / walk', 'Talking to a specific person', 'Cold water', 'My music', 'A specific show', 'Time with my pet', 'Writing', 'Calling a specific number', 'A specific routine'];
        var pinkEdge = _anxHC ? '#ffff00' : (_anxL ? '#f9a8d4' : 'rgba(236,72,153,0.3)');

        function listEditor(key, title, color, starters, blurb) {
          var items = d[key] || [];
          var accent = _anxAccentInk(color);
          function addItem(value) {
            if (!value || !value.trim()) { if (typeof addToast === 'function') addToast('Add a few words first, then press the button again.', 'info'); return; }
            var trimmed = value.trim();
            if (scanAnxietyText(trimmed)) return;
            var list = items.slice();
            if (list.indexOf(trimmed) === -1) list.push(trimmed);
            var patch = {}; patch[key] = list;
            setA(patch);
            announceANX('Added item: ' + trimmed);
          }
          function removeItem(i) {
            var list = items.slice();
            list.splice(i, 1);
            var patch = {}; patch[key] = list;
            setA(patch);
            announceANX('Item removed.');
          }
          var inputId = 'a-pat-' + key;
          function submit() {
            if (typeof document === 'undefined') return;
            var el = document.getElementById(inputId);
            if (!el || !el.value.trim()) { if (typeof addToast === 'function') addToast('Write something first, then press the button again.', 'info'); return; }
            addItem(el.value);
            el.value = '';
          }

          return h('div', { style: { padding: 14, borderRadius: 10, background: _anxBg('#0f172a'), borderTop: '1px solid ' + _anxBd('#1e293b'), borderRight: '1px solid ' + _anxBd('#1e293b'), borderBottom: '1px solid ' + _anxBd('#1e293b'), borderLeft: '3px solid ' + accent, marginBottom: 10 } },
            h('div', { style: { fontSize: 13, color: accent, fontWeight: 800, marginBottom: 6 } }, title),
            h('div', { style: { fontSize: 11.5, color: _anxFg('#94a3b8'), marginBottom: 10, lineHeight: 1.55, fontStyle: 'italic' } }, blurb),

            items.length > 0 ? h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 } },
              items.map(function(s, i) {
                return h('div', { key: i, style: { display: 'flex', alignItems: 'center', gap: 4, padding: '4px 8px', borderRadius: 14, background: _anxBg('#1e293b'), border: '1px solid ' + (_anxHC ? '#ffff00' : accent + '44'), fontSize: 12, color: _anxFg('#e2e8f0') } },
                  h('span', null, s),
                  h('button', { type: 'button', onClick: function() { removeItem(i); }, 'aria-label': 'Remove grounding item: ' + s,
                    style: { minWidth: 24, minHeight: 24, padding: '8px 10px', background: 'transparent', border: 'none', color: _anxFg('#94a3b8'), cursor: 'pointer', fontSize: 11 } }, '✕')
                );
              })
            ) : null,

            h('div', { style: { display: 'flex', gap: 6, marginBottom: 8, flexWrap: 'wrap' } },
              h('label', { htmlFor: inputId, className: 'sr-only', style: { position: 'absolute', width: 1, height: 1, padding: 0, margin: -1, overflow: 'hidden', clip: 'rect(0,0,0,0)', border: 0 } }, title),
              h('input', { id: inputId, type: 'text', placeholder: __alloT('sel.anxietytoolkit.a11y_type_and_enter_to_add', "Type and Enter to add..."),
                onBlur: function(e) { scanAnxietyText(e.target.value, 'sel_anxietyToolkit_pattern'); },
                onKeyDown: function(e) {
                  if (isImeComposing(e)) return;
                  if (e.key === 'Enter') { e.preventDefault(); submit(); }
                  else if (e.key === 'Escape' && e.currentTarget && e.currentTarget.value) { e.preventDefault(); e.currentTarget.value = ''; }
                },
                style: { flex: 1, minWidth: 180, minHeight: 44, boxSizing: 'border-box', padding: '10px 12px', borderRadius: 6, border: '1px solid ' + _anxBd('#334155'), background: _anxBg('#1e293b'), color: _anxFg('#e2e8f0'), fontSize: 13 } }),
              h('button', { type: 'button', onClick: submit, 'aria-label': 'Add to ' + title,
                style: { minHeight: 44, display: 'inline-flex', alignItems: 'center', padding: '10px 16px', borderRadius: 6, border: _anxHC ? '1px solid #ffff00' : 'none', cursor: 'pointer', background: _anxBtnFill(color), color: _anxFg('#fff'), fontWeight: 700, fontSize: 12.5 } }, '+ Add')
            ),
            h('details', null,
              h('summary', { style: { minHeight: 44, display: 'flex', alignItems: 'center', cursor: 'pointer', fontSize: 12, color: _anxFg('#94a3b8'), fontWeight: 600 } }, 'Need ideas? Tap a starter'),
              h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 } },
                starters.map(function(s, si) {
                  var already = items.indexOf(s) !== -1;
                  return h('button', { key: si, type: 'button', onClick: function() { addItem(s); }, disabled: already, 'aria-label': 'Add starter: ' + s,
                    style: { minHeight: 44, display: 'inline-flex', alignItems: 'center', padding: '8px 12px', borderRadius: 16, border: '1px solid ' + (_anxHC ? '#ffff00' : accent + '66'), background: already ? _anxBg('#1e293b') : _anxSoftBg('rgba(15,23,42,0.6)', '#f8fafc'), color: already ? _anxFg('#64748b') : _anxFg('#cbd5e1'), cursor: already ? 'not-allowed' : 'pointer', fontSize: 12, fontWeight: 600, opacity: already ? 0.5 : 1 } },
                    (already ? '✓ ' : '+ ') + s);
                })
              )
            )
          );
        }

        return h('div', null,
          h('div', { style: { padding: 12, borderRadius: 10, background: _anxSoftBg('rgba(236,72,153,0.10)', '#fdf2f8'), borderTop: '1px solid ' + pinkEdge, borderRight: '1px solid ' + pinkEdge, borderBottom: '1px solid ' + pinkEdge, borderLeft: '3px solid ' + _anxBd('#ec4899'), marginBottom: 14, fontSize: 12.5, color: _anxFg('#fbcfe8'), lineHeight: 1.65 } },
            h('strong', null, '🔍 Your anxiety has patterns. '),
            'The more you know YOUR specific triggers, body signs, common thoughts, and what helps YOU, the faster you can intervene next time. This inventory is private to this device.'
          ),

          listEditor('myTriggers', '⚡ My common triggers', '#f59e0b', TRIGGER_STARTERS,
            'What tends to set off your anxiety? Specific situations, people, times of day.'),
          listEditor('myBodySigns', '🫀 How anxiety shows up in MY body', '#ef4444', BODY_STARTERS,
            'Your specific physical signs. Knowing these helps you catch anxiety earlier.'),
          listEditor('mySigsThoughts', '💭 My common anxious thoughts', '#a855f7', THOUGHT_STARTERS,
            'The specific thoughts that loop when you\'re anxious. Naming them weakens their grip.'),
          listEditor('myWhatHelps', '🛟 What ACTUALLY helps me', '#22c55e', HELP_STARTERS,
            'Not what should help; what really does. Be honest with yourself.'),

          softPointer()
        );
      }

      // ═══════════════════════════════════════════════════════════
      // ABOUT
      // ═══════════════════════════════════════════════════════════
      function renderAbout() {
        var amberEdge = _anxHC ? '#ffff00' : (_anxL ? '#fcd34d' : 'rgba(245,158,11,0.3)');
        var cyanEdge = _anxHC ? '#ffff00' : (_anxL ? '#67e8f9' : 'rgba(6,182,212,0.3)');
        return h('div', null,
          (window.SelHubStandards && window.SelHubStandards.render ? window.SelHubStandards.render('anxietyToolkit', h, ctx) : null),

          h('div', { style: { padding: 16, borderRadius: 12, background: _anxBg('#0f172a'), border: '1px solid ' + _anxBd('#1e293b'), marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _anxFg('#67e8f9'), fontSize: 16 } }, 'What this toolkit is'),
            h('p', { style: { margin: '0 0 10px', color: _anxFg('#e2e8f0'), fontSize: 13.5, lineHeight: 1.7 } },
              'A collection of evidence-based CBT skills for working with anxiety, designed to be used outside of therapy. The skills are well-documented and widely taught in cognitive-behavioral therapy for anxiety disorders, including for adolescents.'
            ),
            h('p', { style: { margin: 0, color: _anxFg('#e2e8f0'), fontSize: 13.5, lineHeight: 1.7 } },
              'Anxiety is the most common adolescent mental health concern. Roughly 1 in 3 US adolescents will meet criteria for an anxiety disorder before age 18. Most students never get clinical treatment. These tools are not a substitute for treatment when treatment is warranted, but they are real skills that work.'
            )
          ),

          h('div', { style: { padding: 16, borderRadius: 12, background: _anxBg('#0f172a'), border: '1px solid ' + _anxBd('#1e293b'), marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _anxFg('#67e8f9'), fontSize: 16 } }, 'When anxiety needs a clinician'),
            h('p', { style: { margin: '0 0 8px', color: _anxFg('#cbd5e1'), fontSize: 13, lineHeight: 1.7 } }, 'Signs that self-help is not enough:'),
            h('ul', { style: { margin: 0, padding: '0 0 0 22px', color: _anxFg('#cbd5e1'), fontSize: 13, lineHeight: 1.85 } },
              h('li', null, 'Anxiety significantly interferes with school, sleep, eating, or relationships for more than a few weeks.'),
              h('li', null, 'You\'re avoiding things that matter to you because of anxiety (school, friends, activities).'),
              h('li', null, 'Panic attacks (sudden intense anxiety with strong body symptoms — racing heart, hyperventilation, feeling like you\'re dying or going crazy).'),
              h('li', null, 'Anxiety + significant depression or substance use.'),
              h('li', null, 'Specific intense fears (heights, social situations, contamination) that disrupt life.'),
              h('li', null, 'Anxiety that started after a traumatic event (likely trauma-layered, needs trauma-informed therapy).')
            ),
            h('p', { style: { margin: '8px 0 0', color: _anxFg('#fde68a'), fontSize: 13, lineHeight: 1.7 } },
              h('strong', null, 'The good news: '),
              'evidence-based therapy (especially CBT and CBT with exposure) is very effective for adolescent anxiety. Most teens who get good treatment improve substantially within 12-16 sessions. It works.'
            )
          ),

          h('div', { style: { padding: 16, borderRadius: 12, background: _anxBg('#0f172a'), border: '1px solid ' + _anxBd('#1e293b'), marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _anxFg('#67e8f9'), fontSize: 16 } }, '📚 Sources and learn more'),
            sourceCard('Beck, A. T., Emery, G., and Greenberg, R. L. (2005)', 'Anxiety Disorders and Phobias: A Cognitive Perspective, Basic Books', 'Foundational CBT-for-anxiety text.', null),
            sourceCard('AACAP (American Academy of Child & Adolescent Psychiatry)', 'aacap.org / Anxiety Disorders Resource Center', 'Evidence-based clinical guidance for adolescent anxiety.', 'https://www.aacap.org/AACAP/Families_and_Youth/Resource_Centers/Anxiety_Disorders_Resource_Center/Home.aspx'),
            sourceCard('Anxiety and Depression Association of America', 'adaa.org', 'Patient-facing resource hub. Free guides and clinician finder.', 'https://adaa.org/'),
            sourceCard('Walkup, J. T. et al. (2008)', '"Cognitive Behavioral Therapy, Sertraline, or a Combination in Childhood Anxiety," New England Journal of Medicine, 359, 2753-2766', 'Major RCT showing CBT effectiveness for adolescent anxiety.', null),
            sourceCard('Greenberger, D. and Padesky, C. A. (2015)', 'Mind Over Mood: Change How You Feel by Changing the Way You Think (2nd ed.), Guilford Press', 'The most-used CBT self-help workbook; includes worry skills.', null),
            sourceCard('Tolin, D. F. (2012)', 'Face Your Fears: A Proven Plan to Beat Anxiety, Panic, Phobias, and Obsessions, Wiley', 'Accessible CBT-for-anxiety workbook including exposure-based approaches.', null)
          ),

          h('div', { style: { padding: 16, borderRadius: 12, background: _anxSoftBg('rgba(245,158,11,0.08)', '#fffbeb'), borderTop: '1px solid ' + amberEdge, borderRight: '1px solid ' + amberEdge, borderBottom: '1px solid ' + amberEdge, borderLeft: '3px solid ' + _anxBd('#f59e0b'), marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _anxFg('#fcd34d'), fontSize: 15 } }, '⚖️ Honest limits'),
            h('ul', { style: { margin: 0, padding: '0 0 0 20px', color: _anxFg('#fde68a'), fontSize: 13, lineHeight: 1.75 } },
              h('li', null, 'These skills help with everyday anxiety and mild-to-moderate anxious symptoms. For diagnosable anxiety disorders, they work BEST as part of treatment with a clinician, not instead of one.'),
              h('li', null, 'Exposure therapy is the gold-standard CBT technique for specific phobias and social anxiety. This toolkit does NOT include exposure work because it requires careful clinical structuring — for that, a CBT therapist is the right move.'),
              h('li', null, 'Anxiety that is actually a SIGNAL about an unsafe environment is not a thinking problem. If your anxiety is appropriate to the situation (an actually unsafe home, an actually unjust school, real medical concerns), the work is on the situation, not on your thoughts.'),
              h('li', null, 'For students with significant trauma history, some of these tools (especially exposure-adjacent thinking) can backfire. Pair with a trauma-informed clinician.')
            )
          ),

          h('div', { style: { padding: 12, borderRadius: 10, background: _anxSoftBg('rgba(6,182,212,0.10)', '#ecfeff'), borderTop: '1px solid ' + cyanEdge, borderRight: '1px solid ' + cyanEdge, borderBottom: '1px solid ' + cyanEdge, borderLeft: '3px solid ' + _anxBd('#06b6d4'), fontSize: 12.5, color: _anxFg('#a5f3fc'), lineHeight: 1.6 } },
            h('strong', null, '📝 Notes for educators: '),
            'Anxiety Toolkit pairs naturally with Window of Tolerance, Stress Bucket, and the CBT Thought Record. For school psych practice: the patterns inventory is useful intake data; the worry tree is teachable in one session; worry time is a 1-2 week practice. For Crew: walk students through the worry tree on a low-stakes worry as a first lesson.'
          ),

          softPointer()
        );
      }

      function sourceCard(authorYear, title, blurb, url) {
        return h('div', { style: { padding: 10, borderRadius: 8, background: _anxBg('#1e293b'), border: '1px solid ' + _anxBd('#334155'), marginBottom: 8 } },
          h('div', { style: { fontSize: 11, color: _anxFg('#67e8f9'), fontWeight: 700, marginBottom: 2 } }, authorYear),
          url
            ? h('a', { href: url, target: '_blank', rel: 'noopener noreferrer',
                style: { minHeight: 44, display: 'inline-flex', alignItems: 'center', fontSize: 13, color: _anxFg('#a5f3fc'), fontWeight: 700, textDecoration: 'underline', marginBottom: 4 } }, title + ' ↗')
            : h('div', { style: { fontSize: 13, color: _anxFg('#a5f3fc'), fontWeight: 700, marginBottom: 4 } }, title),
          h('div', { style: { fontSize: 12, color: _anxFg('#cbd5e1'), lineHeight: 1.55 } }, blurb)
        );
      }

      // ═══════════════════════════════════════════════════════════
      // PRINT — patterns + decatastrophizing + parked worries
      // ═══════════════════════════════════════════════════════════
      function renderPrintView() {
        var parked = d.parkedWorries || [];
        var cyanEdge = _anxHC ? '#ffff00' : (_anxL ? '#67e8f9' : 'rgba(6,182,212,0.3)');
        return h('div', null,
          h('div', { className: 'no-print', style: { display: 'flex', gap: 10, marginBottom: 14, flexWrap: 'wrap', alignItems: 'center', padding: 12, background: _anxSoftBg('rgba(6,182,212,0.10)', '#ecfeff'), borderRadius: 8, border: '1px solid ' + cyanEdge } },
            h('div', { style: { flex: 1, minWidth: 200, fontSize: 12.5, color: _anxFg('#a5f3fc'), lineHeight: 1.55 } },
              h('strong', null, '🖨 Print preview. '),
              'Patterns + decatastrophizing + parked worries — useful for a therapist or counselor conversation.'),
            h('button', { type: 'button', onClick: printNow, style: { minHeight: 44, display: 'inline-flex', alignItems: 'center', padding: '10px 18px', borderRadius: 8, border: _anxHC ? '1px solid #ffff00' : 'none', cursor: 'pointer', background: _anxHC ? '#000000' : 'linear-gradient(135deg, #155e75 0%, #0e7490 100%)', color: _anxFg('#fff'), fontWeight: 800, fontSize: 13 } }, '🖨 Print / Save as PDF'),
            h('button', { type: 'button', onClick: function() { goto('home'); }, 'aria-label': __alloT('sel.anxietytoolkit.a11y_back', "Back"),
              style: { minHeight: 44, display: 'inline-flex', alignItems: 'center', padding: '10px 18px', borderRadius: 8, border: '1px solid ' + _anxBd('#475569'), background: _anxBg('#1e293b'), color: _anxFg('#cbd5e1'), cursor: 'pointer', fontWeight: 700, fontSize: 13 } }, '← Back')
          ),

          h('div', {
            id: 'anxiety-print-region',
            style: { maxWidth: 760, margin: '0 auto', padding: 32, background: _anxBg('#fff'), color: _anxFg('#0f172a'), borderRadius: 8, border: '1px solid ' + _anxBd('#cbd5e1'), fontFamily: '"Helvetica Neue", Arial, sans-serif' }
          },
            h('style', null,
              '@media print { :root { color-scheme: light !important; } body { background: #fff !important; color: #0f172a !important; } body * { visibility: hidden !important; } ' +
              '#anxiety-print-region, #anxiety-print-region * { visibility: visible !important; color: #0f172a !important; background-color: transparent !important; border-color: #94a3b8 !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; } ' +
              '#anxiety-print-region { position: absolute; left: 0; top: 0; width: 100%; background: #ffffff !important; box-shadow: none !important; border: none !important; padding: 0 !important; } ' +
              '.no-print { display: none !important; } ' +
              '@page { margin: 0.5in; } }'
            ),

            h('div', { style: { paddingBottom: 14, marginBottom: 20, borderBottom: '3px solid ' + _anxBd('#0891b2') } },
              h('div', { style: { fontSize: 10, color: _anxFg('#64748b'), textTransform: 'uppercase', letterSpacing: 1, fontWeight: 700, marginBottom: 2 } }, 'Anxiety Toolkit · My Patterns'),
              h('h1', { style: { margin: 0, fontSize: 22, fontWeight: 900 } }, 'My anxiety patterns'),
              d.lastUpdated ? h('div', { style: { fontSize: 12, color: _anxFg('#475569'), marginTop: 4 } }, 'Updated ' + d.lastUpdated) : null
            ),

            // My patterns
            (d.myTriggers || []).length > 0 ? h('div', { style: { marginBottom: 12, pageBreakInside: 'avoid' } },
              h('div', { style: { background: _anxBtnFill('#f59e0b'), border: _anxHC ? '1px solid #ffff00' : 'none', color: _anxFg('#fff'), padding: '6px 12px', borderRadius: 4, marginBottom: 6, fontSize: 12, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.5 } }, '⚡ My common triggers'),
              h('ul', { style: { margin: 0, padding: '0 0 0 24px', color: _anxFg('#0f172a'), fontSize: 12.5, lineHeight: 1.8 } },
                d.myTriggers.map(function(t, i) { return h('li', { key: i }, t); })
              )
            ) : null,

            (d.myBodySigns || []).length > 0 ? h('div', { style: { marginBottom: 12, pageBreakInside: 'avoid' } },
              h('div', { style: { background: _anxBtnFill('#ef4444'), border: _anxHC ? '1px solid #ffff00' : 'none', color: _anxFg('#fff'), padding: '6px 12px', borderRadius: 4, marginBottom: 6, fontSize: 12, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.5 } }, '🫀 How anxiety shows up in my body'),
              h('ul', { style: { margin: 0, padding: '0 0 0 24px', color: _anxFg('#0f172a'), fontSize: 12.5, lineHeight: 1.8 } },
                d.myBodySigns.map(function(t, i) { return h('li', { key: i }, t); })
              )
            ) : null,

            (d.mySigsThoughts || []).length > 0 ? h('div', { style: { marginBottom: 12, pageBreakInside: 'avoid' } },
              h('div', { style: { background: _anxBtnFill('#a855f7'), border: _anxHC ? '1px solid #ffff00' : 'none', color: _anxFg('#fff'), padding: '6px 12px', borderRadius: 4, marginBottom: 6, fontSize: 12, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.5 } }, '💭 My common anxious thoughts'),
              h('ul', { style: { margin: 0, padding: '0 0 0 24px', color: _anxFg('#0f172a'), fontSize: 12.5, lineHeight: 1.8 } },
                d.mySigsThoughts.map(function(t, i) { return h('li', { key: i }, t); })
              )
            ) : null,

            (d.myWhatHelps || []).length > 0 ? h('div', { style: { marginBottom: 12, pageBreakInside: 'avoid' } },
              h('div', { style: { background: _anxBtnFill('#22c55e'), border: _anxHC ? '1px solid #ffff00' : 'none', color: _anxFg('#fff'), padding: '6px 12px', borderRadius: 4, marginBottom: 6, fontSize: 12, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.5 } }, '🛟 What actually helps me'),
              h('ul', { style: { margin: 0, padding: '0 0 0 24px', color: _anxFg('#0f172a'), fontSize: 12.5, lineHeight: 1.8 } },
                d.myWhatHelps.map(function(t, i) { return h('li', { key: i }, t); })
              )
            ) : null,

            // Recent decatastrophizing work
            (d.catastrophe || d.worstCase || d.mostLikely || d.copingPlan) ? h('div', { style: { marginBottom: 12, pageBreakInside: 'avoid' } },
              h('div', { style: { background: _anxBtnFill('#7c3aed'), border: _anxHC ? '1px solid #ffff00' : 'none', color: _anxFg('#fff'), padding: '6px 12px', borderRadius: 4, marginBottom: 6, fontSize: 12, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.5 } }, '🪜 Recent decatastrophizing work'),
              d.catastrophe ? h('div', { style: { marginBottom: 6, padding: '4px 12px' } },
                h('div', { style: { fontSize: 10, color: _anxFg('#64748b'), textTransform: 'uppercase', fontWeight: 700, marginBottom: 2 } }, 'The worry'),
                h('div', { style: { fontSize: 12.5, color: _anxFg('#0f172a'), lineHeight: 1.6, whiteSpace: 'pre-wrap' } }, d.catastrophe)
              ) : null,
              d.worstCase ? h('div', { style: { marginBottom: 6, padding: '4px 12px' } },
                h('div', { style: { fontSize: 10, color: _anxFg('#64748b'), textTransform: 'uppercase', fontWeight: 700, marginBottom: 2 } }, 'Worst case'),
                h('div', { style: { fontSize: 12.5, color: _anxFg('#0f172a'), lineHeight: 1.6, whiteSpace: 'pre-wrap' } }, d.worstCase)
              ) : null,
              d.mostLikely ? h('div', { style: { marginBottom: 6, padding: '4px 12px' } },
                h('div', { style: { fontSize: 10, color: _anxFg('#64748b'), textTransform: 'uppercase', fontWeight: 700, marginBottom: 2 } }, 'Most likely (realistic)'),
                h('div', { style: { fontSize: 12.5, color: _anxFg('#0f172a'), lineHeight: 1.6, whiteSpace: 'pre-wrap' } }, d.mostLikely)
              ) : null,
              d.copingPlan ? h('div', { style: { marginBottom: 6, padding: '4px 12px' } },
                h('div', { style: { fontSize: 10, color: _anxFg('#64748b'), textTransform: 'uppercase', fontWeight: 700, marginBottom: 2 } }, 'If the worst happened, I would'),
                h('div', { style: { fontSize: 12.5, color: _anxFg('#0f172a'), lineHeight: 1.6, whiteSpace: 'pre-wrap' } }, d.copingPlan)
              ) : null
            ) : null,

            // Parked worries
            parked.length > 0 ? h('div', { style: { marginBottom: 12 } },
              h('div', { style: { background: _anxBtnFill('#0369a1'), border: _anxHC ? '1px solid #ffff00' : 'none', color: _anxFg('#fff'), padding: '6px 12px', borderRadius: 4, marginBottom: 6, fontSize: 12, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.5 } }, '🅿️ Recent parked worries (' + parked.length + ')'),
              h('ul', { style: { margin: 0, padding: '0 0 0 24px', color: _anxFg('#0f172a'), fontSize: 12, lineHeight: 1.75 } },
                parked.slice(-10).map(function(w, i) { return h('li', { key: i }, h('span', { style: { color: _anxFg('#64748b'), fontFamily: 'ui-monospace, monospace', fontSize: 10 } }, w.date + '  '), w.text); })
              )
            ) : null,

            h('div', { style: { marginTop: 20, paddingTop: 12, borderTop: '1px solid ' + _anxBd('#cbd5e1'), fontSize: 9, color: _anxFg('#475569'), textAlign: 'center', lineHeight: 1.5 } },
              'CBT-for-anxiety: Beck Institute · Padesky · AACAP. ',
              'Created with AlloFlow SEL Hub.'
            )
          ),

          softPointer()
        );
      }

      var body;
      if (view === 'triage') body = renderTriage();
      else if (view === 'tree') body = renderTree();
      else if (view === 'parking') body = renderParking();
      else if (view === 'decat') body = renderDecat();
      else if (view === 'ground') body = renderGround();
      else if (view === 'patterns') body = renderPatterns();
      else if (view === 'print') body = renderPrintView();
      else if (view === 'about') body = renderAbout();
      else body = renderHome();

      // Hide section nav tabs while the user is on the triage gate — the gate
      // is a focused, single-purpose screen and the tabs would let users bypass
      // it sideways before they have made a choice.
      var showNav = view !== 'triage';

      var activeCrisis = !!(crisisState && crisisState.active && (!crisisState.profileId || crisisState.profileId === profileId));
      var persistedCrisis = d._crisisTier >= 3 && (!d._crisisProfileId || d._crisisProfileId === profileId);
      var showCrisisBanner = view !== 'triage' && ((activeCrisis && crisisState.tier >= 3) || persistedCrisis);
      var showNudgeBanner = view !== 'triage' && !showCrisisBanner && activeCrisis && crisisState.tier === 2;

      return h('div', { className: 'selh-anxiety', style: { maxWidth: 880, margin: '0 auto', padding: 16 }, role: 'region', 'aria-label': __alloT('sel.anxietytoolkit.a11y_anxiety_toolkit', "Anxiety Toolkit") },
        header(),
        showCrisisBanner
          ? h('div', { role: 'alert', style: { marginBottom: 12, padding: 14, borderRadius: 10, background: _anxSoftBg('rgba(239,68,68,0.16)', '#fef2f2'), border: '2px solid ' + _anxBd('#ef4444'), color: _anxFg('#fee2e2') } },
              h('div', { style: { fontSize: 13.5, fontWeight: 800, color: _anxFg('#fecaca'), marginBottom: 8, lineHeight: 1.55 } },
                (activeCrisis && crisisState.message) ? crisisState.message : _ANX_CRISIS_MSG
              ),
              (window.SelHub && typeof window.SelHub.renderCrisisResources === 'function')
                ? h('div', { style: { marginBottom: 8 } }, React.cloneElement(window.SelHub.renderCrisisResources(h, _anxBand), { role: null, 'aria-live': null }))
                : null,
              h('button', {
                type: 'button',
                onClick: function() { lastFlagKeyRef.current = ''; setCrisisState(null); setA({ _crisisTier: 0, _crisisProfileId: '' }); },
                style: { minHeight: 44, padding: '8px 14px', borderRadius: 8, border: '1px solid ' + _anxBd('#fca5a5'), background: _anxBg('#1e293b'), color: _anxFg('#e2e8f0'), cursor: 'pointer', fontSize: 12.5, fontWeight: 700 }
              }, 'Dismiss safety notice')
            )
          : (showNudgeBanner
            ? h('div', { role: 'status', style: { marginBottom: 12, padding: 12, borderRadius: 10, background: _anxSoftBg('rgba(245,158,11,0.14)', '#fffbeb'), border: '1px solid ' + _anxBd('#f59e0b'), color: _anxFg('#fde68a') } },
                h('div', { style: { fontSize: 13, lineHeight: 1.55, marginBottom: 8 } }, crisisState.message || _ANX_NUDGE_MSG),
                h('button', {
                  type: 'button',
                  onClick: function() { lastFlagKeyRef.current = ''; setCrisisState(null); },
                  style: { minHeight: 44, padding: '8px 14px', borderRadius: 8, border: '1px solid ' + _anxBd('#f59e0b'), background: _anxBg('#1e293b'), color: _anxFg('#e2e8f0'), cursor: 'pointer', fontSize: 12.5, fontWeight: 700 }
                }, 'Dismiss note')
              )
            : null),
        showNav ? navTabs() : null,
        showNav ? h('div', { id: 'anx-panel-' + view, role: 'tabpanel', 'aria-labelledby': 'anx-tab-' + view, tabIndex: 0 }, body) : body
      );
    }
  });

})();
}
