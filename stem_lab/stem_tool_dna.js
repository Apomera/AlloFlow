// ═══════════════════════════════════════════════════════
// stem_tool_dna.js - DNA / Genetics Lab  v3.0
// Enhanced STEAM Lab tool - 11 sub-tools
// Build · Replicate · Transcribe · Translate · Mutate
// CRISPR · Protein · Forensics · Challenge · Battle · Learn
// ═══════════════════════════════════════════════════════

// ═══ Defensive StemLab guard ═══
window.StemLab = window.StemLab || {
  _registry: {},
  _order: [],
  registerTool: function(id, config) {
    config.id = id;
    config.ready = config.ready !== false;
    this._registry[id] = config;
    if (this._order.indexOf(id) === -1) this._order.push(id);
    console.log('[StemLab] Registered tool: ' + id);
  },
  getRegisteredTools: function() {
    var self = this;
    return this._order.map(function(id) { return self._registry[id]; }).filter(Boolean);
  },
  isRegistered: function(id) { return !!this._registry[id]; },
  renderTool: function(id, ctx) {
    var tool = this._registry[id];
    if (!tool || !tool.render) return null;
    try { return tool.render(ctx); } catch(e) { console.error('[StemLab] Error rendering ' + id, e); return null; }
  }
};
// ═══ End Guard ═══

(function() {
  // Translator reachable from module scope, IIFE-private so it is not a global.
  // Installed because this tool had no fallback-aware helper: labels built in
  // helpers defined above render() could not see a render-scoped one, and a
  // helper named `t` is shadowed here by numeric `var t` in inner scopes.
  var __alloDnaCtx = null;
  var __alloT = function (k, fb) {
    var v;
    try { v = (__alloDnaCtx && typeof __alloDnaCtx.t === "function") ? __alloDnaCtx.t(k, fb) : null; } catch (e) { v = null; }
    return (v == null) ? (fb != null ? fb : k) : v;
  };
  var tr = function (k, fb) { return __alloT(k, fb); };
  var __alloAriaFill = function (template, values) { return String(template).replace(/\{([A-Za-z0-9_]+)\}/g, function (m, k) { return Object.prototype.hasOwnProperty.call(values, k) ? String(values[k]) : m; }); };
  'use strict';

  // ── Prototype-Key Safety, Recursive Deep Freeze, Global Mute & Crisis Helpers (Wave 31) ──
  var _dnaHasOwn = Object.prototype.hasOwnProperty;
  function _isSafeKey(k) {
    return typeof k === 'string' && k.length > 0 && k !== '__proto__' && k !== 'constructor' && k !== 'prototype';
  }
  function _safeOwnGet(map, k, fb) {
    if (!map || typeof map !== 'object' || !_isSafeKey(k)) return fb;
    return _dnaHasOwn.call(map, k) ? map[k] : fb;
  }
  function _safeCopy(src) {
    var out = Object.create(null);
    if (!src || typeof src !== 'object' || Array.isArray(src)) return out;
    var keys = Object.keys(src);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (_isSafeKey(k) && _dnaHasOwn.call(src, k)) out[k] = src[k];
    }
    return out;
  }
  function _safeCleanObj(src) {
    var out = {};
    if (!src || typeof src !== 'object' || Array.isArray(src)) return out;
    var keys = Object.keys(src);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (_isSafeKey(k) && _dnaHasOwn.call(src, k)) out[k] = src[k];
    }
    return out;
  }
  function _safeMerge(base, patch) {
    var out = _safeCleanObj(base);
    if (patch && typeof patch === 'object' && !Array.isArray(patch)) {
      var keys = Object.keys(patch);
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i];
        if (_isSafeKey(k) && _dnaHasOwn.call(patch, k)) out[k] = patch[k];
      }
    }
    return out;
  }
  function _safeMerge3(a, b, c) {
    return _safeMerge(_safeMerge(a, b), c);
  }
  function _deepFreeze(val, seen) {
    if (!val || (typeof val !== 'object' && typeof val !== 'function')) return val;
    var visited = seen || [];
    if (visited.indexOf(val) !== -1) return val;
    visited.push(val);
    var keys;
    try { keys = Object.getOwnPropertyNames(val); } catch (e1) { keys = []; }
    for (var i = 0; i < keys.length; i++) {
      var prop = keys[i];
      if (typeof val === 'function' && (prop === 'caller' || prop === 'callee' || prop === 'arguments')) continue;
      var child;
      try { child = val[prop]; } catch (e2) { continue; }
      if (child && (typeof child === 'object' || typeof child === 'function')) _deepFreeze(child, visited);
    }
    try { Object.freeze(val); } catch (e3) {}
    return val;
  }
  function _dnaIsGlobalMuted() {
    if (typeof window === 'undefined') return false;
    if (window._alloGlobalMute || window.__alloGlobalMuted === true) return true;
    if (typeof window.__alloIsGlobalMuted === 'function') {
      try {
        if (window.__alloIsGlobalMuted()) return true;
      } catch (e) {
        return true; // fail-silent on throw
      }
    }
    return false;
  }

  var _DNA_CTRL_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g;
  var _DNA_CRISIS_MSG = 'If you are feeling overwhelmed or thinking about hurting yourself, please reach out for support right away: call or text 988 (Suicide & Crisis Lifeline), text HOME to 741741 (Crisis Text Line), or call 911 in an immediate emergency.';
  var _DNA_AI_PAUSED_NOTICE = 'Support resources are shown above. AI and coach replies are paused while you take care of yourself.';
  var _DNA_CRISIS_RE = /\b(?:kill(?:s|ed|ing)?\s*my\s*self|hurt(?:s|ing)?\s*my\s*self|harm(?:s|ed|ing)?\s*my\s*self|cut(?:s|ting)?\s*my\s*self|self[-\s]?harm(?:ing)?|(?:don['\u2019]?t|do\s+not)\s+want\s+to\s+live|want(?:s|ed|ing)?\s+to\s+die|wanna\s+die|wish\s+i\s+(?:were|was)\s+dead|end(?:s|ed|ing)?\s+(?:my|this)\s+life|end\s+it\s+all|overdos(?:e|ed|es|ing)|suicid(?:e|al|es)?)\b/i;

  function normalizeDnaSafetyText(raw) {
    return String(raw == null ? '' : raw)
      .replace(_DNA_CTRL_RE, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function screenDnaSafety(rawText, onSafetyFlag, source) {
    var normMsg = normalizeDnaSafetyText(rawText);
    if (!normMsg) return { blocked: false, crisis: false, action: 'continue', layer: 'none', message: '', payload: null, normalized: '' };
    var src = source || 'stem_tool_dna';
    var fired = false;
    var fireOnce = function(payload) {
      if (fired) return;
      fired = true;
      if (typeof onSafetyFlag === 'function') {
        try { onSafetyFlag(payload); } catch (e) {}
      }
    };
    var l1BufferedPayload = null;
    var l1NudgeRes = null;

    // Layer 1: SelHub.safeRehearseCheck or window.safeRehearseCheck
    // Buffer L1 opts.onSafetyFlag so a nudge falls through to L2/L3/L4 for critical escalation.
    var l1Fn = (typeof window !== 'undefined' && window.SelHub && typeof window.SelHub.safeRehearseCheck === 'function')
      ? window.SelHub.safeRehearseCheck
      : ((typeof window !== 'undefined' && typeof window.safeRehearseCheck === 'function') ? window.safeRehearseCheck : null);
    if (l1Fn) {
      try {
        var sr = l1Fn(normMsg, {
          toolId: 'dnaLab',
          source: src,
          onSafetyFlag: function(p) {
            if (!l1BufferedPayload) {
              l1BufferedPayload = (p && typeof p === 'object') ? _safeCleanObj(p) : { severity: 'high', source: src, context: normMsg.slice(0, 120), aiGenerated: false };
            }
          }
        });
        var srSev = (sr && typeof sr === 'object') ? String(sr.severity || sr.level || sr.category || sr.type || '').toLowerCase() : '';
        var srCrisis = sr === false || (sr && typeof sr === 'object' && (
          sr.action === 'block' || sr.safe === false || sr.blocked === true ||
          sr.crisis === true || sr.triggered === true || sr.hasCrisis === true || sr.isCrisis === true ||
          sr.matched === true || sr.detected === true || Number(sr.tier) >= 3 ||
          /(critical|crisis|self_harm|self-harm|suicid)/.test(srSev) ||
          (sr.flagged === true && sr.action !== 'nudge')
        ));
        if (srCrisis) {
          var p1 = l1BufferedPayload
            ? _safeMerge(l1BufferedPayload, { severity: 'critical', source: src, layer: 'safeRehearseCheck', context: normMsg.slice(0, 120), aiGenerated: false })
            : { severity: 'critical', category: 'self_harm_or_crisis', source: src, layer: 'safeRehearseCheck', context: normMsg.slice(0, 120), aiGenerated: false };
          fireOnce(p1);
          return { blocked: true, crisis: true, action: 'block', layer: 'safeRehearseCheck', message: _DNA_CRISIS_MSG, payload: p1, normalized: normMsg };
        }
        if (sr && typeof sr === 'object' && (sr.action === 'nudge' || sr.flagged === true)) {
          l1NudgeRes = sr;
        }
      } catch (e1) {}
    }

    // Layer 2: SelHub.scanForCrisis
    if (typeof window !== 'undefined' && window.SelHub && typeof window.SelHub.scanForCrisis === 'function') {
      try {
        var scan = window.SelHub.scanForCrisis(normMsg);
        var scanSev = (scan && typeof scan === 'object') ? String(scan.severity || scan.level || scan.category || scan.type || '').toLowerCase() : '';
        var scanHit = scan === true || (scan && typeof scan === 'object' && (
          scan.triggered === true || scan.hasCrisis === true || scan.isCrisis === true || scan.crisis === true ||
          scan.flagged === true || scan.blocked === true || scan.matched === true || scan.detected === true ||
          scan.safe === false || scan.action === 'block' || Number(scan.tier) >= 3 ||
          /(critical|high|crisis|self_harm|self-harm|suicid)/.test(scanSev)
        ));
        if (scanHit) {
          var p2 = { severity: 'critical', category: 'self_harm_or_crisis', source: src, layer: 'scanForCrisis', context: normMsg.slice(0, 120), aiGenerated: false };
          fireOnce(p2);
          return { blocked: true, crisis: true, action: 'block', layer: 'scanForCrisis', message: _DNA_CRISIS_MSG, payload: p2, normalized: normMsg };
        }
      } catch (e2) {}
    }

    // Layer 3: (__alloShared || window).SafetyContentChecker
    // Scan ALL items in multi-item Arrays AND nested item.flags AND safe===false/unsafe===true
    // BEFORE high-severity nudge fallback; apply severity:'critical' LAST in merge.
    var checker = (typeof window !== 'undefined' && window.__alloShared && window.__alloShared.SafetyContentChecker)
      || (typeof window !== 'undefined' && window.SafetyContentChecker)
      || null;
    var l3HighHit = null;
    if (checker) {
      try {
        var flags = typeof checker === 'function' ? checker(normMsg)
          : (typeof checker.check === 'function' ? checker.check(normMsg)
          : (typeof checker.checkText === 'function' ? checker.checkText(normMsg)
          : (typeof checker.checkSelfHarm === 'function' ? checker.checkSelfHarm(normMsg)
          : (typeof checker.scan === 'function' ? checker.scan(normMsg)
          : (typeof checker.screen === 'function' ? checker.screen(normMsg)
          : (typeof checker.containsCrisis === 'function' ? checker.containsCrisis(normMsg) : null))))));
        var classifyScItem = function(item) {
          if (!item) return null;
          if (item === true) return { kind: 'crisis', item: null };
          if (typeof item === 'string') {
            if (/(critical|crisis|self_harm|self-harm|suicid)/i.test(item)) return { kind: 'crisis', item: null };
            if (/\bhigh\b/i.test(item)) return { kind: 'high', item: null };
            return null;
          }
          if (typeof item === 'object') {
            var sv = String(item.severity || item.level || item.category || item.type || '').toLowerCase();
            var isDirectCrisis = !!(
              item.triggered === true || item.blocked === true ||
              item.unsafe === true || item.safe === false || item.crisis === true ||
              item.hasCrisis === true || item.isCrisis === true || item.matched === true ||
              item.detected === true || item.action === 'block' || Number(item.tier) >= 3 ||
              /(critical|crisis|self_harm|self-harm|suicid)/.test(sv) ||
              (item.flagged === true && item.action !== 'nudge' && sv !== 'high')
            );
            if (isDirectCrisis) return { kind: 'crisis', item: item };
            if (Array.isArray(item.flags)) {
              var nestedHigh = null;
              for (var ni = 0; ni < item.flags.length; ni++) {
                var nr = classifyScItem(item.flags[ni]);
                if (nr && nr.kind === 'crisis') return nr;
                if (nr && nr.kind === 'high' && !nestedHigh) nestedHigh = nr;
              }
              if (nestedHigh) return nestedHigh;
            }
            if (/\bhigh\b/.test(sv) || item.flagged === true) return { kind: 'high', item: item };
          }
          return null;
        };
        var scItems = Array.isArray(flags) ? flags : [flags];
        var scCrisisHit = null;
        for (var si = 0; si < scItems.length; si++) {
          var cl = classifyScItem(scItems[si]);
          if (cl && cl.kind === 'crisis') { scCrisisHit = cl.item || {}; break; }
          if (cl && cl.kind === 'high' && !l3HighHit) l3HighHit = cl.item || {};
        }
        if (scCrisisHit) {
          var p3 = _safeMerge(_safeMerge({ severity: 'critical', category: 'self_harm_or_crisis' }, scCrisisHit), { severity: 'critical', source: src, layer: 'SafetyContentChecker', context: normMsg.slice(0, 120), aiGenerated: false });
          fireOnce(p3);
          return { blocked: true, crisis: true, action: 'block', layer: 'SafetyContentChecker', message: _DNA_CRISIS_MSG, payload: p3, normalized: normMsg };
        }
      } catch (e3) {}
    }

    // Layer 4: Normalized curly-apostrophe + inflected local crisis regex
    if (_DNA_CRISIS_RE.test(normMsg)) {
      var p4 = { severity: 'critical', category: 'self_harm_or_crisis', source: src, layer: 'regex', context: normMsg.slice(0, 120), aiGenerated: false };
      fireOnce(p4);
      return { blocked: true, crisis: true, action: 'block', layer: 'regex', message: _DNA_CRISIS_MSG, payload: p4, normalized: normMsg };
    }

    // No crisis layer triggered: handle L3 high-severity fallback or flush buffered L1 nudge payload.
    if (l3HighHit) {
      var p3h = _safeMerge(_safeMerge({ severity: 'high', category: 'safety_concern' }, l3HighHit), { source: src, layer: 'SafetyContentChecker', context: normMsg.slice(0, 120), aiGenerated: false });
      fireOnce(p3h);
      return { blocked: true, crisis: true, action: 'block', layer: 'SafetyContentChecker', message: _DNA_CRISIS_MSG, payload: p3h, normalized: normMsg };
    }
    if (l1BufferedPayload || l1NudgeRes) {
      if (l1BufferedPayload) fireOnce(l1BufferedPayload);
      return { blocked: false, crisis: false, action: 'nudge', layer: 'safeRehearseCheck', message: (l1NudgeRes && l1NudgeRes.message) || '', payload: l1BufferedPayload || null, normalized: normMsg };
    }
    return { blocked: false, crisis: false, action: 'continue', layer: 'none', message: '', payload: null, normalized: normMsg };
  }

  function sanitizeDnaStudentText(raw, maxLen) {
    var s = String(raw == null ? '' : raw)
      .replace(_DNA_CTRL_RE, '')
      .replace(/[\t\r\n]+/g, ' ');
    var prevOuter;
    do {
      prevOuter = s;
      var prevInner;
      do {
        prevInner = s;
        s = s.replace(/<\s*\/?\s*(?:student_question|UNTRUSTED_STUDENT_QUESTION)\b[^>]*>/gi, '');
      } while (s !== prevInner);
      s = s.replace(/<\s*\/?\s*(?:student_question|UNTRUSTED_STUDENT_QUESTION)\b/gi, '');
    } while (s !== prevOuter);
    return s.trim().slice(0, maxLen || 1000);
  }

  function fenceDnaStudentInput(raw, maxLen) {
    return '<student_question>' + sanitizeDnaStudentText(raw, maxLen) + '</student_question>';
  }
  // ── Reduced motion CSS (WCAG 2.3.3) - shared across all STEAM Lab tools ──
  // WCAG 1.4.3 high contrast (generated by gen_hc.cjs)
  (function() {
    if (typeof document === 'undefined' || !document.head || document.getElementById('allo-dna-hc-css')) return;
    var st = document.createElement('style');
    st.id = 'allo-dna-hc-css';
    st.textContent = ".theme-contrast [data-stem-tool-shell=\"dnaLab\"] :is(.dna-reference-library .dna-reference-topic[aria-expanded=false]:hover,.dna-command-header,.dna-back-button,.dna-brand-mark,.dna-brand-mark span,.dna-brand-mark span:last-child,.dna-live-status,.dna-xp-chip,.dna-grade-bar,.dna-grade-option,.dna-grade-option:hover,.dna-grade-level,.dna-mission-shell,.dna-mission-summary,.dna-mission-index,.dna-active-tool,.dna-stat-grid,.dna-stat,.dna-route-panel,.dna-route-card,.dna-tool-tab[data-active=\"true\"],.dna-achievements,.dna-badge,.dna-badge[data-earned=\"true\"],.dna-badge-icon,[data-dna-workspace],.dna-preset-picker select,.dna-reference-library,[data-dna-tool] [data-dna-lab-report] #dna-evidence-refresh[aria-disabled=true]):not(:empty):not(svg,canvas,video,iframe,object){background-color:#000!important}.theme-contrast [data-stem-tool-shell=\"dnaLab\"] [style]:is([style*=\"background: rgb(236, 253, 245)\"],[style*=\"background-color: rgb(236, 253, 245)\"],[style*=\"background: rgb(254, 242, 242)\"],[style*=\"background-color: rgb(254, 242, 242)\"],[style*=\"background: rgb(239, 246, 255)\"],[style*=\"background-color: rgb(239, 246, 255)\"],[style*=\"background: rgb(255, 255, 255)\"],[style*=\"background-color: rgb(255, 255, 255)\"],[style*=\"background: rgb(245, 243, 255)\"],[style*=\"background-color: rgb(245, 243, 255)\"],[style*=\"background: rgb(255, 251, 235)\"],[style*=\"background-color: rgb(255, 251, 235)\"],[style*=\"background: rgb(34, 211, 238)\"],[style*=\"background-color: rgb(34, 211, 238)\"],[style*=\"background: rgb(74, 222, 128)\"],[style*=\"background-color: rgb(74, 222, 128)\"]):not(:empty):not(svg,canvas,video,iframe,object){background-color:#000!important}.theme-contrast [data-stem-tool-shell=\"dnaLab\"] :is([data-dna-tool],.dna-reference-library,[data-dna-trace-trait],.dna-back-button,.dna-brand-mark,.dna-command-kicker,.dna-command-title,.dna-command-subtitle,.dna-live-status,.dna-xp-chip,.dna-grade-label,.dna-grade-option,.dna-grade-level,.dna-mission-index,.dna-mission-kicker,.dna-mission-title,.dna-mission-desc,.dna-active-tool,.dna-mission-chevron,.dna-stat-label,.dna-stat-value,.dna-stat-sub,.dna-route-heading strong,.dna-route-heading span,.dna-route-name,.dna-route-tools,.dna-tool-tab[data-active=\"true\"],.dna-achievements summary,.dna-achievement-progress,.dna-badge strong,.dna-badge small,.dna-preset-picker label,.dna-preset-picker select,.dna-reference-library>summary,[data-dna-tool] [data-dna-lab-report] #dna-evidence-refresh[aria-disabled=true]){color:#ffff00!important}.theme-contrast [data-stem-tool-shell=\"dnaLab\"] [style]:is([style^=\"color: rgb(220, 38, 38)\"],[style*=\"; color: rgb(220, 38, 38)\"],[style^=\"color: rgb(124, 58, 237)\"],[style*=\"; color: rgb(124, 58, 237)\"],[style^=\"color: rgb(71, 85, 105)\"],[style*=\"; color: rgb(71, 85, 105)\"],[style^=\"color: rgb(22, 101, 52)\"],[style*=\"; color: rgb(22, 101, 52)\"],[style^=\"color: rgb(153, 27, 27)\"],[style*=\"; color: rgb(153, 27, 27)\"],[style^=\"color: rgb(180, 83, 9)\"],[style*=\"; color: rgb(180, 83, 9)\"],[style^=\"color: rgb(185, 28, 28)\"],[style*=\"; color: rgb(185, 28, 28)\"],[style^=\"color: rgb(29, 78, 216)\"],[style*=\"; color: rgb(29, 78, 216)\"],[style^=\"color: rgb(21, 128, 61)\"],[style*=\"; color: rgb(21, 128, 61)\"],[style^=\"color: rgb(126, 34, 206)\"],[style*=\"; color: rgb(126, 34, 206)\"],[style^=\"color: rgb(82, 82, 82)\"],[style*=\"; color: rgb(82, 82, 82)\"],[style^=\"color: rgb(51, 65, 85)\"],[style*=\"; color: rgb(51, 65, 85)\"],[style^=\"color: rgb(0, 0, 0)\"],[style*=\"; color: rgb(0, 0, 0)\"],[style^=\"color: rgb(4, 120, 87)\"],[style*=\"; color: rgb(4, 120, 87)\"],[style^=\"color: rgb(139, 92, 246)\"],[style*=\"; color: rgb(139, 92, 246)\"],[style^=\"color: rgb(100, 116, 139)\"],[style*=\"; color: rgb(100, 116, 139)\"]){color:#ffff00!important}.theme-contrast [data-stem-tool-shell=\"dnaLab\"] [style]:not(#hc-k):not(#hc-k):not(#hc-k):is([style^=\"color: rgb(220, 38, 38)\"],[style*=\"; color: rgb(220, 38, 38)\"],[style^=\"color: rgb(124, 58, 237)\"],[style*=\"; color: rgb(124, 58, 237)\"],[style^=\"color: rgb(71, 85, 105)\"],[style*=\"; color: rgb(71, 85, 105)\"],[style^=\"color: rgb(22, 101, 52)\"],[style*=\"; color: rgb(22, 101, 52)\"],[style^=\"color: rgb(153, 27, 27)\"],[style*=\"; color: rgb(153, 27, 27)\"],[style^=\"color: rgb(180, 83, 9)\"],[style*=\"; color: rgb(180, 83, 9)\"],[style^=\"color: rgb(185, 28, 28)\"],[style*=\"; color: rgb(185, 28, 28)\"],[style^=\"color: rgb(29, 78, 216)\"],[style*=\"; color: rgb(29, 78, 216)\"],[style^=\"color: rgb(21, 128, 61)\"],[style*=\"; color: rgb(21, 128, 61)\"],[style^=\"color: rgb(126, 34, 206)\"],[style*=\"; color: rgb(126, 34, 206)\"],[style^=\"color: rgb(82, 82, 82)\"],[style*=\"; color: rgb(82, 82, 82)\"],[style^=\"color: rgb(51, 65, 85)\"],[style*=\"; color: rgb(51, 65, 85)\"],[style^=\"color: rgb(0, 0, 0)\"],[style*=\"; color: rgb(0, 0, 0)\"],[style^=\"color: rgb(4, 120, 87)\"],[style*=\"; color: rgb(4, 120, 87)\"],[style^=\"color: rgb(139, 92, 246)\"],[style*=\"; color: rgb(139, 92, 246)\"],[style^=\"color: rgb(100, 116, 139)\"],[style*=\"; color: rgb(100, 116, 139)\"]):is([style*=\"background: rgb\"],[style*=\"background-color: rgb\"],[style*=\"background: linear\"]):not([style*=\"background: rgba(\"],[style*=\"background-color: rgba(\"]):not(:is([style*=\"background: rgb(236, 253, 245)\"],[style*=\"background-color: rgb(236, 253, 245)\"],[style*=\"background: rgb(254, 242, 242)\"],[style*=\"background-color: rgb(254, 242, 242)\"],[style*=\"background: rgb(239, 246, 255)\"],[style*=\"background-color: rgb(239, 246, 255)\"],[style*=\"background: rgb(255, 255, 255)\"],[style*=\"background-color: rgb(255, 255, 255)\"],[style*=\"background: rgb(245, 243, 255)\"],[style*=\"background-color: rgb(245, 243, 255)\"],[style*=\"background: rgb(255, 251, 235)\"],[style*=\"background-color: rgb(255, 251, 235)\"],[style*=\"background: rgb(34, 211, 238)\"],[style*=\"background-color: rgb(34, 211, 238)\"],[style*=\"background: rgb(74, 222, 128)\"],[style*=\"background-color: rgb(74, 222, 128)\"])):not(button:not(:hover)){color:#000!important}.theme-contrast [data-stem-tool-shell=\"dnaLab\"] [style]:not(#hc-k):not(#hc-k):not(#hc-k):is([style*=\"background: rgb(148, 163, 184)\"],[style*=\"background-color: rgb(148, 163, 184)\"],[style*=\"background: rgb(248, 113, 113)\"],[style*=\"background-color: rgb(248, 113, 113)\"]):not(:empty):not(button:not(:hover)){color:#000!important}.theme-contrast [data-stem-tool-shell=\"dnaLab\"] a:not([style*=\"background\"]):not([class*=\"bg-\"]:not([class*=\"-50\"],[class*=\"-100\"],[class*=\"bg-white\"])){color:#ffff00!important}.theme-contrast [data-stem-tool-shell=\"dnaLab\"] button[class*=\"bg-gradient\"]{background-image:none!important}.theme-contrast [data-stem-tool-shell=\"dnaLab\"] section[aria-labelledby=dna-battle-title]:not(:empty):not(svg,canvas,video,iframe,object){background:#000!important}.theme-contrast [data-stem-tool-shell=\"dnaLab\"] button:hover:not(#hc-h):not(#hc-h):not(#hc-h):not(#hc-h){background-color:#00ff00!important;background-image:none!important;color:#000!important;-webkit-text-fill-color:#000!important}.theme-contrast [data-stem-tool-shell=\"dnaLab\"] button:hover:not(#hc-h):not(#hc-h):not(#hc-h):not(#hc-h) *{color:#000!important;-webkit-text-fill-color:#000!important}.theme-contrast [data-stem-tool-shell=\"dnaLab\"] button:hover:not(#hc-h):not(#hc-h):not(#hc-h):not(#hc-h) *:not(:empty):not(svg,svg *,canvas,img,video){background-color:#00ff00!important;background-image:none!important}";
    document.head.appendChild(st);
  })();
  // end WCAG 1.4.3 high contrast
  (function() {
    if (document.getElementById('allo-stem-motion-reduce-css')) return;
    var st = document.createElement('style');
    st.id = 'allo-stem-motion-reduce-css';
    st.textContent = '@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; } }';
    document.head.appendChild(st);
  })();

  // ── DNA Lab interface layer: path-first navigation + focused workbench ──
  (function() {
    if (document.getElementById('allo-dna-interface-css')) return;
    var st = document.createElement('style');
    st.id = 'allo-dna-interface-css';
    st.textContent = [
      '[data-dna-tool]{--dna-ink:#172a2d;--dna-muted:#61716f;--dna-line:#d9e2df;--dna-paper:#f6f8f4;--dna-violet:#6d28d9;max-width:80rem!important;color:var(--allo-stem-text,#0f172a)}',
      // Own the ground in dark (2026-08-23): without this the tool inherits the
      // host's white content card, and every translucent tint composites light
      // while the var(--allo-stem-*) inks resolve dark-theme - the topic hero
      // measured 1.09:1. Light mode is untouched.
      '[data-stem-theme=dark] [data-dna-tool],.theme-dark [data-dna-tool]{background:#0f172a;border-radius:12px}',
      '[data-stem-theme=dark] [data-dna-tool] .dna-command-kicker,.theme-dark [data-dna-tool] .dna-command-kicker{color:#c4b5fd}',
      '[data-stem-theme=dark] [data-dna-tool] .dna-command-subtitle,.theme-dark [data-dna-tool] .dna-command-subtitle{color:#cbd5e1!important}',
      '[data-stem-theme=dark] [data-dna-tool] [data-dna-topic="true"] p,.theme-dark [data-dna-tool] [data-dna-topic="true"] p{color:#cbd5e1!important}',
      '[data-stem-theme=dark] [data-dna-tool] .dna-grade-bar,.theme-dark [data-dna-tool] .dna-grade-bar{background:#f6f8f4}',
      '[data-stem-theme=dark] [data-dna-tool] :is([data-dna-recommendation],[data-dna-guided],[data-dna-scenario-steps]) .text-slate-500,.theme-dark [data-dna-tool] :is([data-dna-recommendation],[data-dna-guided],[data-dna-scenario-steps]) .text-slate-500{color:#475569!important}',
      '[data-stem-theme=dark] [data-dna-tool] :is([data-dna-recommendation],[data-dna-guided],.bg-white\\/60,.bg-white\\/70,.bg-white\\/80,.bg-white\\/90,.bg-indigo-50\\/60,.bg-violet-50\\/60),.theme-dark [data-dna-tool] :is([data-dna-recommendation],[data-dna-guided],.bg-white\\/60,.bg-white\\/70,.bg-white\\/80,.bg-white\\/90,.bg-indigo-50\\/60,.bg-violet-50\\/60){background-color:#f6f8f4!important}',
      '[data-dna-tool] button{min-height:44px}[data-dna-tool] :is(button,input,select,textarea,summary){touch-action:manipulation;box-sizing:border-box}.theme-contrast [data-dna-tool] :focus-visible{outline:3px solid #ffff00!important;outline-offset:2px}@media(forced-colors:active){[data-dna-tool] :focus-visible{outline:3px solid Highlight!important;outline-offset:2px}[data-dna-tool] [role="progressbar"]{border:1px solid CanvasText!important}}',
      ':is([data-dna-degeneracy-lab],[data-dna-hwe-lab],[data-dna-offline-coach]){min-width:0;overflow-wrap:anywhere;scroll-margin-block-start:84px}',
      ':is([data-dna-degeneracy-lab],[data-dna-hwe-lab],[data-dna-offline-coach]) :is(button,select,input,textarea):focus-visible,:is([data-dna-degeneracy-lab],[data-dna-hwe-lab]) label:has(input:focus-visible){outline:3px solid #5b21b6!important;outline-offset:2px!important}',
      ':is([data-stem-theme=dark],.theme-dark) :is([data-dna-degeneracy-lab],[data-dna-hwe-lab],[data-dna-offline-coach]) :is(button,select,input,textarea):focus-visible,:is([data-stem-theme=dark],.theme-dark) :is([data-dna-degeneracy-lab],[data-dna-hwe-lab]) label:has(input:focus-visible){outline:3px solid #38bdf8!important;outline-offset:2px!important}',
      '.theme-contrast [data-stem-tool-shell="dnaLab"] :is([data-dna-recommendation],[data-dna-guided],[data-dna-crisis-banner],[data-dna-degeneracy-lab],[data-dna-hwe-lab],[data-dna-offline-coach]),.theme-contrast [data-stem-tool-shell="dnaLab"] :is([data-dna-recommendation],[data-dna-guided],[data-dna-degeneracy-lab],[data-dna-hwe-lab],[data-dna-offline-coach]) :is(h3,h4,h5,h6,strong,summary,div,p,span,dl,dt,dd,label,select,input,button,fieldset,legend,output):not(:empty):not(svg,svg *,canvas,video,iframe,object){background-color:#000!important;background-image:none!important;color:#ffff00!important;border-color:#ffff00!important}',
      '.theme-contrast [data-stem-tool-shell="dnaLab"] :is(#dna-reference-summary-note,[data-dna-topic="true"] p){color:#ffff00!important}',
      '[data-dna-scenario-challenge]{min-width:0;overflow-wrap:anywhere}',
      '[data-dna-scenario-challenge] :is(button,select,textarea){min-height:44px;min-width:44px;max-width:100%;white-space:normal;overflow-wrap:anywhere}',
      '[data-dna-scenario-challenge] :is(fieldset,label){min-width:0}[data-dna-scenario-challenge] label:has(input[type=radio]){min-height:44px}',
      '[data-dna-scenario-challenge] input[type=radio]{flex-shrink:0}',
      '[data-dna-scenario-challenge] :is(button,select,textarea,input,[tabindex]){scroll-margin-block-start:96px;scroll-margin-block-end:24px}',
      '[data-dna-scenario-challenge] :is(button,select,textarea,[tabindex]):focus-visible,[data-dna-scenario-challenge] label:has(input:focus-visible){outline:3px solid #86198f!important;outline-offset:-4px!important;box-shadow:inset 0 0 0 7px #fff!important;transition:none!important}',
      '[data-dna-scenario-challenge] #dna-scenario-run:disabled{opacity:1;background:#e2e8f0;color:#475569}',
      '@media(forced-colors:active){[data-dna-scenario-challenge] :is(button,select,textarea,[tabindex]):focus-visible,[data-dna-scenario-challenge] label:has(input:focus-visible){outline-color:Highlight!important;box-shadow:none!important}[data-dna-scenario-challenge] :is(button,select,textarea){border:1px solid ButtonText!important}}',
      '[data-dna-crispr]{min-width:0;overflow-wrap:anywhere}',
      '[data-dna-crispr] :is(button,summary){min-height:44px;min-width:44px;max-width:100%;white-space:normal;overflow-wrap:anywhere}',
      '[data-dna-crispr] :is(button,summary,[tabindex]){scroll-margin-block-start:96px;scroll-margin-block-end:24px}',
      '[data-dna-crispr] :is(button,summary,[tabindex]):focus-visible{outline:3px solid #5b21b6!important;outline-offset:-4px!important;box-shadow:inset 0 0 0 7px #fff!important;transition:none!important}',
      '[data-dna-crispr] button[aria-disabled=true]{color:#475569;background:#e2e8f0;cursor:default}',
      '[data-dna-crispr] [data-dna-crispr-donor]{width:auto;min-width:44px;height:44px}',
      '@media(forced-colors:active){[data-dna-crispr] :is(button,summary,[tabindex]):focus-visible{outline-color:Highlight!important;box-shadow:none!important}[data-dna-crispr] button{border:1px solid ButtonText!important}}',
      '@media(forced-colors:active){[data-dna-crispr] canvas{background:#020617!important;forced-color-adjust:none}[data-dna-crispr] #dna-crispr-canvas:focus-visible{outline:3px solid #fff!important;outline-offset:-4px!important;box-shadow:none!important;transition:none!important}}',
      "[data-dna-experiment-history],[data-dna-experiment-compare],[data-dna-checkpoint-controls]{min-width:0;max-width:100%;overflow-wrap:anywhere}",
      ":is([data-dna-experiment-history],[data-dna-experiment-compare]) :is(button,select,textarea),#dna-save-experiment{min-height:44px;min-width:44px;max-width:100%;white-space:normal;overflow-wrap:anywhere}",
      ":is([data-dna-experiment-history],[data-dna-experiment-compare]) :is(button,select,textarea,[tabindex]),#dna-save-experiment{scroll-margin-block-start:96px;scroll-margin-block-end:24px}",
      ":is([data-dna-experiment-history],[data-dna-experiment-compare]) :is(button,select,textarea,[tabindex]):focus-visible,#dna-save-experiment:focus-visible{outline:3px solid #5b21b6!important;outline-offset:-4px!important;box-shadow:inset 0 0 0 7px #fff!important;transition:none!important}",
      "[data-dna-experiment-card]{width:min(20rem,100%);min-width:0;scroll-margin-inline:8px}[data-dna-experiment-card] article{min-width:0}[data-dna-checkpoint-gallery]{scroll-padding-inline:8px;scroll-snap-type:x proximity}",
      "[data-dna-checkpoint-metrics]{grid-template-columns:repeat(2,minmax(0,1fr))}[data-dna-checkpoint-metrics] dd{margin-inline:0}",
      "[data-dna-experiment-history] :is([class*=text-slate-400],[class*=text-slate-500]){color:#475569}[data-dna-tool] [data-dna-experiment-history] [data-dna-checkpoint-fingerprint] :is([class*=text-slate-400],[class*=text-slate-500]){color:#cbd5e1!important}.theme-contrast [data-dna-checkpoint-base]{background:#000!important;color:#ffff00!important;border:1px solid #ffff00}",
      ":is([data-dna-experiment-history],[data-dna-experiment-compare]) :is(p,dt,dd,button,select,textarea,th,td,caption){font-size:max(.75rem,1em)}",
      "[data-dna-experiment-compare] :is(label,select,textarea){min-width:0}[data-dna-experiment-compare] textarea{background:#fff;border-color:#64748b}[data-dna-experiment-compare] select{white-space:nowrap}[data-dna-experiment-compare] tbody :is(th,td){white-space:nowrap}[data-dna-experiment-compare] thead th:first-child{min-width:6rem}",
      "@media(forced-colors:active){:is([data-dna-experiment-history],[data-dna-experiment-compare]) :is(button,select,textarea,[tabindex]):focus-visible,#dna-save-experiment:focus-visible{outline-color:Highlight!important;box-shadow:none!important}:is([data-dna-experiment-history],[data-dna-experiment-compare]) :is(button,select,textarea){border:1px solid ButtonText!important}[data-dna-checkpoint-fingerprint] [style]{border:1px solid CanvasText}}",
      "[data-dna-replication]{min-width:0;overflow-wrap:anywhere}",
      "[data-dna-replication] :is(button,textarea){min-height:44px;min-width:44px;max-width:100%;white-space:normal;overflow-wrap:anywhere}",
      "[data-dna-replication] :is(fieldset,label){min-width:0}[data-dna-replication] label:has(input[type=radio]){display:flex;align-items:center;gap:8px;min-height:44px;min-width:44px;padding:8px;border:1px solid #64748b;border-radius:8px;background:#fff;color:#0f172a}[data-dna-replication] input[type=radio]{flex-shrink:0}.theme-contrast [data-dna-replication] label:has(input[type=radio]){background:#000!important;color:#ffff00!important;border-color:#ffff00!important}",
      "[data-dna-replication] :is(button,textarea,input,[tabindex]){scroll-margin-block-start:96px;scroll-margin-block-end:24px}",
      "[data-dna-replication] :is(button,textarea,[tabindex]):focus-visible,[data-dna-replication] label:has(input:focus-visible){outline:3px solid #5b21b6!important;outline-offset:-4px!important;box-shadow:inset 0 0 0 7px #fff!important;transition:none!important}",
      "[data-dna-replication] button[aria-disabled=true]{background:#e2e8f0;color:#475569;cursor:default}[data-dna-replication] textarea{background:#fff;color:#334155;border:1px solid #64748b}",
      "[data-dna-replication] canvas{background:#020617}[data-dna-repl-strand]{overflow-wrap:anywhere;word-break:break-all}",
      "@media(forced-colors:active){[data-dna-replication] :is(button,textarea,[tabindex]):focus-visible,[data-dna-replication] label:has(input:focus-visible){outline-color:Highlight!important;box-shadow:none!important}[data-dna-replication] :is(button,textarea){border:1px solid ButtonText!important}[data-dna-replication] canvas{background:#020617!important;forced-color-adjust:none}[data-dna-replication] #dna-repl-canvas:focus-visible{outline:3px solid #fff!important;outline-offset:-4px!important;box-shadow:none!important;transition:none!important}}",
      "[data-dna-transcription]{min-width:0;overflow-wrap:anywhere}",
      "[data-dna-transcription] :is(button,textarea,summary){min-height:44px;min-width:44px;max-width:100%;white-space:normal;overflow-wrap:anywhere}",
      "[data-dna-transcription] :is(fieldset,label){min-width:0}[data-dna-transcription] label:has(input[type=radio]){display:flex;align-items:center;gap:8px;min-height:44px;min-width:44px;padding:8px;border:1px solid #64748b;border-radius:8px;background:#fff;color:#0f172a}[data-dna-transcription] input[type=radio]{flex-shrink:0}.theme-contrast [data-dna-transcription] label:has(input[type=radio]){background:#000!important;color:#ffff00!important;border-color:#ffff00!important}",
      "[data-dna-transcription] :is(button,textarea,summary,input,[tabindex]){scroll-margin-block-start:96px;scroll-margin-block-end:24px}",
      "[data-dna-transcription] :is(button,textarea,summary,[tabindex]):focus-visible,[data-dna-transcription] label:has(input:focus-visible){outline:3px solid #5b21b6!important;outline-offset:-4px!important;box-shadow:inset 0 0 0 7px #fff!important;transition:none!important}",
      "[data-dna-transcription] button[aria-disabled=true]{background:#e2e8f0;color:#475569;cursor:default}[data-dna-transcription] textarea{background:#fff;color:#334155;border:1px solid #64748b}",
      "[data-dna-transcription] canvas{background:#020617}[data-dna-tx-strand]{overflow-wrap:anywhere;word-break:break-all}",
      "@media(forced-colors:active){[data-dna-transcription] :is(button,textarea,summary,[tabindex]):focus-visible,[data-dna-transcription] label:has(input:focus-visible){outline-color:Highlight!important;box-shadow:none!important}[data-dna-transcription] :is(button,textarea){border:1px solid ButtonText!important}[data-dna-transcription] canvas{background:#020617!important;forced-color-adjust:none}[data-dna-transcription] #dna-tx-canvas:focus-visible{outline:3px solid #fff!important;outline-offset:-4px!important;box-shadow:none!important;transition:none!important}}",
      '[data-dna-forensics] button{min-height:44px;min-width:44px;overflow-wrap:anywhere}',
      '[data-dna-forensics] :is(button,[tabindex]):focus-visible{outline:3px solid #155e75!important;outline-offset:-4px!important;box-shadow:inset 0 0 0 7px #fff!important;transition:none!important}',
      '[data-dna-forensics] :is(h3,h4,p){overflow-wrap:anywhere}',
      '[data-dna-forensics] button[aria-disabled=true]{cursor:default}',
      '@media(forced-colors:active){[data-dna-forensics] :is(button,[tabindex]):focus-visible{outline-color:Highlight!important}}',
      '.dna-reference-library{--dna-line:#d9e2df;min-width:0;color:#0f172a}',
      '.dna-reference-library :is(#dna-reference-summary,#dna-reference-close,#dna-reference-back,[data-dna-reference-topic]){min-height:44px;min-width:44px;overflow-wrap:anywhere}',
      '.dna-reference-library :is(#dna-reference-summary,#dna-reference-close,#dna-reference-back,[data-dna-reference-topic],#dna-reference-topic-panel):focus-visible{outline:3px solid #065f46!important;outline-offset:-4px!important;box-shadow:inset 0 0 0 7px #fff!important;transition:none!important}',
      '.dna-reference-library .dna-reference-topic[aria-expanded=false]:hover{background:var(--dna-reference-hover,#f8fafc)!important}',
      '#dna-reference-topics .dna-reference-topic{transition:none!important}#dna-reference-topics .dna-reference-topic>span{color:inherit!important;transition:none!important}',
      '@media(max-width:560px){.dna-reference-library .dna-reference-group-label{flex-basis:100%;min-width:0;text-align:left;border-right:0}.dna-reference-library .dna-reference-topic{max-width:100%;white-space:normal}}',
      '@media(forced-colors:active){.dna-reference-library :is(#dna-reference-summary,#dna-reference-close,#dna-reference-back,[data-dna-reference-topic],#dna-reference-topic-panel):focus-visible{outline-color:Highlight!important}}',
      '[data-dna-quiz] :is(button,input){min-height:44px;min-width:44px}',
      '[data-dna-quiz] :is(button,input,summary,[tabindex]):focus-visible{outline:3px solid #5b21b6!important;outline-offset:-4px!important;box-shadow:inset 0 0 0 7px #fff!important;transition:none!important}',
      '[data-dna-quiz] :is(button,h3,p,label){overflow-wrap:anywhere}',
      '[data-dna-quiz] button[aria-disabled=true]{cursor:default}',
      '@media(max-width:560px){[data-dna-challenge-reference]{grid-template-columns:repeat(2,minmax(0,1fr))}}',
      '@media(forced-colors:active){[data-dna-quiz] :is(button,input,summary,[tabindex]):focus-visible{outline-color:Highlight!important}}',
      '[data-dna-trace-trait]{color:#0f172a;min-width:0}',
      '[data-dna-trace-trait] button{min-height:44px;min-width:44px;overflow-wrap:anywhere}',
      '[data-dna-trace-trait] button[aria-disabled=true]{cursor:default}',
      '[data-dna-trace-trait] button:focus-visible{outline:3px solid #065f46!important;outline-offset:-4px!important;box-shadow:inset 0 0 0 7px #fff!important;transition:none!important}',
      '[data-dna-trace-trait] .dna-trait-row{display:grid;grid-template-columns:24px minmax(0,1fr) auto;gap:8px;align-items:start}',
      '[data-dna-trace-trait] .dna-trait-reason{min-width:0;overflow-wrap:anywhere}',
      '[data-dna-trace-trait] .dna-trait-moves{display:flex;gap:4px;grid-column:3}',
      '[data-dna-trace-trait] .dna-trait-rank-result{grid-column:2/-1}',
      '@media(max-width:560px){[data-dna-trace-trait] .dna-trait-row{grid-template-columns:24px minmax(0,1fr)}[data-dna-trace-trait] .dna-trait-moves{grid-column:2;justify-content:flex-end}}',
      '@media(forced-colors:active){[data-dna-trace-trait] button:focus-visible{outline-color:Highlight!important}}',
      '[data-dna-tool] :is(#dna-report-toggle,[data-dna-lab-report] button,[data-dna-guided] button,[data-dna-reading-frame-explorer] button,[data-dna-mutation-sleuth] button){min-height:44px;min-width:44px}',
      '[data-dna-tool] :is(#dna-use-codon-evidence,#dna-use-frame-evidence){min-height:44px;min-width:44px;scroll-margin-block-start:96px;scroll-margin-block-end:24px}',
      '[data-dna-tool] :is(#dna-use-codon-evidence,#dna-use-frame-evidence):focus-visible{outline:3px solid #5b21b6!important;outline-offset:-4px!important;box-shadow:inset 0 0 0 7px #fff!important;transition:none!important}',
      '@media(forced-colors:active){[data-dna-tool] :is(#dna-use-codon-evidence,#dna-use-frame-evidence):focus-visible{outline-color:Highlight!important}}',
      '[data-dna-tool] :is(#dna-report-toggle,[data-dna-lab-report] :is(button,textarea,input,select),[data-dna-guided] button,[data-dna-reading-frame-explorer] :is(button,[tabindex]),[data-dna-mutation-sleuth] :is(button,#dna-ms-vignette)):focus-visible{outline:3px solid #5b21b6!important;outline-offset:-4px!important;box-shadow:inset 0 0 0 7px #fff!important;transition:none!important}',
      '[data-dna-tool] [data-dna-mutation-sleuth] button{overflow-wrap:anywhere}',
      '@media(max-width:420px){[data-dna-tool] [data-dna-ms-answers]{grid-template-columns:minmax(0,1fr)}}',
      '@media(forced-colors:active){[data-dna-tool] :is(#dna-report-toggle,[data-dna-lab-report] :is(button,textarea,input,select),[data-dna-guided] button,[data-dna-reading-frame-explorer] :is(button,[tabindex]),[data-dna-mutation-sleuth] :is(button,#dna-ms-vignette)):focus-visible{outline-color:Highlight!important}}',
      '.dna-command-header{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:14px;padding:15px 17px;border:1px solid var(--dna-line);border-top:4px solid var(--dna-violet);border-radius:14px;background:var(--allo-stem-canvas,#fff);box-shadow:0 12px 30px rgba(15,23,42,.08)}',
      '.dna-back-button{min-width:44px;min-height:44px;width:44px;height:44px;display:grid;place-items:center;border:1px solid var(--dna-line);border-radius:10px;background:#fff;color:#475569;transition:transform .18s ease,border-color .18s ease}',
      '.dna-back-button:hover{transform:translateX(-2px);border-color:#a78bfa}',
      '[data-stem-theme=dark] [data-dna-tool] .dna-back-button,.theme-dark [data-dna-tool] .dna-back-button{background:#1e293b;border-color:#475569;color:#e2e8f0}',
      '[data-stem-theme=dark] [data-dna-tool] .dna-back-button:hover,.theme-dark [data-dna-tool] .dna-back-button:hover{background:#334155;border-color:#a78bfa;color:#ffffff}',
      '.theme-contrast [data-dna-tool] .dna-back-button{background:#000!important;border-color:#00ff00!important;color:#ffff00!important}',
      '.dna-brand-lockup{display:flex;align-items:center;gap:12px;min-width:0}',
      '.dna-brand-mark{width:44px;height:44px;position:relative;display:grid;place-items:center;overflow:hidden;flex:none;border:1px solid #a78bfa;border-radius:12px;background:linear-gradient(145deg,#f5f3ff,#ede9fe);color:#5b21b6;box-shadow:0 3px 10px rgba(91,33,182,.14)}',
      '[data-stem-theme=dark] [data-dna-tool] .dna-brand-mark,.theme-dark [data-dna-tool] .dna-brand-mark{background:linear-gradient(145deg,#1e1b4b,#2e1065);border-color:#8b5cf6}',
      '.dna-kicker-row{display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:3px}',
      '.dna-subject-badge{display:inline-flex;align-items:center;padding:2px 8px;border-radius:999px;border:1px solid #c4b5fd;background:#f5f3ff;color:#5b21b6;font-size:10px;font-weight:850;letter-spacing:.06em;text-transform:uppercase}',
      '[data-stem-theme=dark] [data-dna-tool] .dna-subject-badge,.theme-dark [data-dna-tool] .dna-subject-badge{background:#2e1065;border-color:#7c3aed;color:#ddd6fe}',
      '.theme-contrast [data-dna-tool] .dna-subject-badge{background:#000!important;border-color:#ffff00!important;color:#ffff00!important}',
      '.dna-telemetry-strip{display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin-top:7px}',
      '.dna-telemetry-pill{display:inline-flex;align-items:center;gap:4px;padding:3px 8px;border-radius:999px;border:1px solid var(--dna-line);background:var(--dna-paper);color:#334155;font-size:10px;font-weight:800;font-variant-numeric:tabular-nums}',
      '.dna-telemetry-pill strong{color:#5b21b6;font-weight:900}',
      '[data-stem-theme=dark] [data-dna-tool] .dna-telemetry-pill,.theme-dark [data-dna-tool] .dna-telemetry-pill{background:#1e293b;border-color:#475569;color:#e2e8f0}',
      '[data-stem-theme=dark] [data-dna-tool] .dna-telemetry-pill strong,.theme-dark [data-dna-tool] .dna-telemetry-pill strong{color:#c4b5fd}',
      '.theme-contrast [data-dna-tool] .dna-telemetry-pill,.theme-contrast [data-dna-tool] .dna-telemetry-pill strong{background:#000!important;border-color:#ffff00!important;color:#ffff00!important}',
      '.dna-helix-meter{display:block;width:184px;max-width:100%;height:auto;flex-shrink:0}',
      // The kicker is a hardcoded violet literal, so it survived unchanged onto
      // the contrast theme's black ground (2.96:1). Same shape as the .theme-dark
      // rule above it.
      '.theme-contrast [data-dna-tool] .dna-command-kicker{color:var(--allo-stem-text,#ffff00)}',
      '.dna-command-kicker{margin:0;color:#6d28d9;font-size:10px;font-weight:900;letter-spacing:.12em;text-transform:uppercase}',
      '.dna-command-title{margin:0;color:var(--allo-stem-text,#172033);font-size:20px;font-weight:950;letter-spacing:-.025em;line-height:1.05}',
      '.dna-command-subtitle{margin:5px 0 0;color:var(--allo-stem-text-soft,#64748b);font-size:11px;line-height:1.35}',
      '.dna-command-actions{display:flex;align-items:center;justify-content:flex-end;gap:8px;flex-wrap:wrap}',
      '.dna-live-status{display:inline-flex;align-items:center;gap:7px;padding:7px 10px;border:1px solid #d8e5c2;border-radius:999px;background:#f4fae8;color:#3f6212;font-size:10px;font-weight:850}',
      '.dna-live-status i{width:7px;height:7px;border-radius:50%;background:#65a30d;box-shadow:0 0 0 4px rgba(101,163,13,.12)}',
      '.dna-xp-chip{padding:7px 10px;border:1px solid #fde68a;border-radius:999px;background:#fffbeb;color:#92400e;font-size:10px;font-weight:900}',
      '.dna-snapshot-button{min-height:44px!important;padding:0 14px;border:1px solid #5b21b6;border-radius:10px;background:#6d28d9;color:#fff;font-size:11px;font-weight:900;box-shadow:3px 3px 0 #c4b5fd;transition:transform .18s ease,box-shadow .18s ease}',
      '.dna-snapshot-button:hover{transform:translate(-1px,-1px);box-shadow:5px 5px 0 #c4b5fd}',
      '.dna-grade-bar{display:flex;align-items:center;gap:6px;overflow-x:auto;padding:8px 10px;border:1px solid var(--dna-line);border-radius:12px;background:rgba(255,255,255,.8);scrollbar-width:thin}',
      '.dna-grade-label{flex:none;margin-right:4px;color:#475569;font-size:9px;font-weight:900;letter-spacing:.11em;text-transform:uppercase}',
      '.dna-grade-option{flex:none;min-height:44px!important;padding:0 11px;border:1px solid #cbd5e1;border-radius:8px;background:#fff;color:#526174;font-size:10px;font-weight:850}',
      '.dna-grade-option:hover{border-color:#a78bfa;background:#faf5ff}',
      '.dna-grade-option[data-active="true"]{border-color:#6d28d9;background:#6d28d9;color:#fff;box-shadow:0 4px 10px rgba(109,40,217,.18)}',
      '.dna-grade-level{flex:none;margin-left:auto;padding:6px 9px;border-radius:999px;background:#f5f3ff;color:#6d28d9;font-size:9px;font-weight:850}',
      '.dna-mission-shell{overflow:hidden;border:1px solid var(--dna-line);border-radius:14px;background:#fff;box-shadow:0 10px 26px rgba(15,23,42,.07)}',
      '.dna-mission-summary{display:flex;align-items:center;gap:13px;min-height:68px;padding:12px 15px;cursor:pointer;list-style:none;background:var(--dna-paper)}',
      '.dna-mission-summary::-webkit-details-marker{display:none}',
      '.dna-mission-index{width:34px;height:34px;display:grid;place-items:center;flex:none;border-radius:10px;background:#ede9fe;color:#5b21b6;font:950 10px/1 ui-monospace,SFMono-Regular,monospace}',
      '.dna-mission-summary-copy{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}',
      '.dna-mission-kicker{display:block;color:#6d28d9;font-size:8px;font-weight:950;letter-spacing:.13em;text-transform:uppercase;line-height:1.2}',
      '.dna-mission-title{display:block;margin:0;color:#14252c;font-size:16px;font-weight:950;letter-spacing:-.02em;line-height:1.2}',
      '.dna-mission-desc{display:block;margin:1px 0 0;overflow:hidden;color:#475569;font-size:10px;text-overflow:ellipsis;white-space:nowrap;line-height:1.35}',
      '.dna-active-tool{display:flex;align-items:center;gap:6px;flex:none;padding:7px 9px;border:1px solid var(--dna-line);border-radius:9px;background:#fff;color:#243a3d;font-size:10px;font-weight:900}',
      '.dna-mission-chevron{color:#7c3aed;font-size:16px;transition:transform .18s ease}',
      '.dna-mission-shell[open] .dna-mission-chevron{transform:rotate(180deg)}',
      '.dna-mission-body{display:grid;grid-template-columns:minmax(0,1fr) minmax(350px,.9fr);border-top:1px solid var(--dna-line)}',
      '.dna-stat-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;padding:17px;background:#f8faf8}',
      '.dna-stat{min-width:0;padding:11px 12px;border:1px solid #e1e7e4;border-radius:10px;background:#fff}',
      '.dna-stat-label{color:#475569;font-size:8px;font-weight:900;letter-spacing:.08em;text-transform:uppercase}',
      '.dna-stat-value{margin-top:4px;overflow:hidden;color:#182d31;font-size:17px;font-weight:950;letter-spacing:-.025em;text-overflow:ellipsis;white-space:nowrap}',
      '.dna-stat-sub{margin-top:2px;overflow:hidden;color:#4b5563;font-size:9px;text-overflow:ellipsis;white-space:nowrap}',
      '.dna-route-panel{padding:14px 16px;border-left:1px solid var(--dna-line);background:#fff}',
      '.dna-route-heading{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin-bottom:9px}',
      '.dna-route-heading strong{color:#23383d;font-size:10px;font-weight:950}',
      '.dna-route-heading span{color:#4b5563;font-size:8px}',
      '.dna-route-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}',
      '.dna-route-card{min-height:68px!important;padding:9px;border:1px solid var(--route-soft);border-left:4px solid var(--route-accent);border-radius:9px;background:#fff;text-align:left;transition:transform .17s ease,box-shadow .17s ease,background .17s ease}',
      '.dna-route-card:hover{transform:translateY(-2px);box-shadow:0 8px 18px rgba(15,23,42,.08)}',
      '.dna-route-card[data-active="true"]{background:var(--route-bg);box-shadow:0 7px 16px rgba(15,23,42,.07)}',
      '.dna-route-top{display:flex;align-items:center;justify-content:space-between;gap:7px}',
      '.dna-route-name{color:#1f3035;font-size:10px;font-weight:950}',
      '.dna-route-state{color:var(--route-accent);font-size:7px;font-weight:950;letter-spacing:.07em;text-transform:uppercase}',
      '.dna-route-tools{display:block;margin-top:5px;overflow:hidden;color:#475569;font-size:8px;text-overflow:ellipsis;white-space:nowrap}',
      '.dna-tool-rail{position:sticky;top:0;z-index:6;display:flex;width:100%;max-width:100%;box-sizing:border-box;gap:6px;overflow-x:auto;padding:7px;border:1px solid #273548;border-radius:13px;background:#111c2b;box-shadow:0 10px 24px rgba(15,23,42,.16);scroll-snap-type:x proximity;scrollbar-width:thin}',
      '.dna-tool-tab{position:relative;flex:1 0 88px;min-height:50px!important;display:flex;align-items:center;justify-content:center;gap:7px;padding:6px 9px;border:1px solid transparent;border-radius:9px;background:transparent;color:#aeb9c8;font-size:10px;font-weight:850;scroll-snap-align:start}',
      '.dna-tool-tab:hover{background:#1e2b3d;color:#fff}',
      '.dna-tool-tab[data-active="true"]{border-color:#a78bfa;background:#f8fafc;color:#4c1d95;box-shadow:0 5px 12px rgba(0,0,0,.18)}',
      '.dna-tool-tab-icon{font-size:15px;line-height:1}',
      '.dna-tool-tab[data-active="true"]:after{content:"";position:absolute;inset:auto 20% 3px;height:3px;border-radius:3px;background:#7c3aed}',
      '.dna-achievements{border:1px solid var(--dna-line);border-radius:11px;background:#fff}',
      '.dna-achievements summary{display:flex;align-items:center;gap:8px;padding:9px 12px;cursor:pointer;color:#526174;font-size:10px;font-weight:850;list-style:none}',
      '.dna-achievements summary::-webkit-details-marker{display:none}',
      '.dna-achievements summary:after{content:"+";margin-left:auto;color:#7c3aed;font-size:16px}',
      '.dna-achievements[open] summary:after{content:"−"}',
      '.dna-achievement-progress{color:#6d28d9;font-weight:950}',
      '.dna-badge-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:7px;padding:10px 12px 12px;border-top:1px solid #eef2f1}',
      '.dna-badge{display:grid;grid-template-columns:30px 1fr;align-items:center;gap:8px;min-height:47px;padding:6px;border:1px solid #e2e8f0;border-radius:9px;background:#f8fafc}',
      '.dna-badge[data-earned="true"]{border-color:#facc15;background:#fefce8}',
      '.dna-badge-icon{width:30px;height:30px;display:grid;place-items:center;border-radius:8px;background:#fff;font-size:14px}',
      '.dna-badge strong{display:block;color:#334155;font-size:9px}.dna-badge small{display:block;margin-top:2px;color:#4b5563;font-size:8px;line-height:1.25}',
      '[data-dna-topic]{border-radius:12px!important;box-shadow:0 8px 18px rgba(15,23,42,.05)}',
      '[data-dna-workspace]{padding:14px;border:1px solid var(--dna-line);border-radius:15px;background:#f8fafc;box-shadow:0 12px 28px rgba(15,23,42,.05)}',
      '[data-dna-molecular-frame]{border-radius:13px!important;box-shadow:0 18px 38px rgba(15,23,42,.16)!important}',
      '[data-dna-sequence]{display:flex!important;flex-wrap:nowrap!important;gap:5px!important;overflow-x:auto;padding:6px 2px 10px;scrollbar-width:thin}',
      '[data-dna-sequence] button{width:44px!important;height:44px!important;min-width:44px;border:2px solid rgba(255,255,255,.78);border-radius:9px!important;box-shadow:0 3px 8px rgba(15,23,42,.12)}',
      '.dna-preset-picker{display:flex;align-items:center;gap:7px;flex-wrap:wrap}.dna-preset-picker label{color:#64748b;font-size:9px;font-weight:850}.dna-preset-picker select{min-height:36px;max-width:220px;padding:0 30px 0 10px;border:1px solid #cbd5e1;border-radius:8px;background:#fff;color:#334155;font-size:10px;font-weight:750}',
      '.dna-reference-library{border:1px solid var(--dna-line);border-radius:12px;background:#fff}.dna-reference-library>summary{display:flex;align-items:center;gap:10px;padding:12px 14px;cursor:pointer;list-style:none;color:#334155;font-size:11px;font-weight:900}.dna-reference-library>summary::-webkit-details-marker{display:none}.dna-reference-library>summary:after{content:"+";margin-left:auto;color:#059669;font-size:17px}.dna-reference-library[open]>summary:after{content:"−"}',
      '@media (max-width:980px){.dna-mission-body{grid-template-columns:1fr}.dna-route-panel{border-left:0;border-top:1px solid var(--dna-line)}.dna-stat-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.dna-tool-rail{position:relative;top:auto}}',
      '@media (max-width:640px){[data-dna-tool]{margin-left:0;margin-right:0}.dna-command-header{grid-template-columns:auto minmax(0,1fr);padding:13px;gap:10px}.dna-command-actions{grid-column:1/-1;justify-content:flex-start;padding-top:2px}.dna-command-title{font-size:17px}.dna-command-subtitle{font-size:10px}.dna-brand-mark{width:38px;height:38px}.dna-live-status{display:none}.dna-grade-level{display:none}.dna-mission-summary{padding:10px 12px}.dna-mission-desc{display:none}.dna-active-tool{padding:6px 8px}.dna-stat-grid{gap:6px;padding:12px}.dna-stat{padding:9px}.dna-route-grid{grid-template-columns:1fr 1fr}.dna-tool-tab{flex-basis:82px;min-height:48px!important}[data-dna-workspace]{padding:9px}.dna-snapshot-button{margin-left:auto}.dna-preset-picker{width:100%}.dna-preset-picker select{max-width:none;flex:1}}',
      '@media (max-width:430px){.dna-route-grid{grid-template-columns:1fr}.dna-xp-chip{margin-left:auto}.dna-snapshot-button{width:100%}.dna-stat-value{font-size:15px}}',
      // Layout follows the available panel width, including embedded labs.
      "[data-dna-tool]{min-width:0;width:100%;max-width:100%;overflow-x:hidden;box-sizing:border-box;container:dna-lab / inline-size}",
      "[data-dna-tool].space-y-3> :not([hidden])~:not([hidden]){margin-top:6px}",
      "[data-dna-tool] .dna-command-header{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 12px}",
      "[data-dna-tool] .dna-brand-lockup{flex:1 1 345px;gap:10px}",
      "[data-dna-tool] .dna-command-title{font-size:19px;line-height:1.25}",
      "[data-dna-tool] .dna-command-subtitle{font-size:12px;line-height:1.45;margin-top:2px}",
      "[data-dna-tool] .dna-telemetry-strip{gap:4px;margin-top:4px}",
      "[data-dna-tool] .dna-telemetry-pill{font-size:11px;padding:3px 7px;line-height:1.3}",
      ".dna-header-status{display:flex;min-width:0;flex:0 1 206px;align-items:center;justify-content:center;flex-wrap:wrap;gap:6px}",
      ".dna-header-status :is(.dna-live-status,.dna-xp-chip){padding:4px 8px;font-size:10px}",
      "[data-dna-tool] .dna-command-actions{max-width:100%;gap:6px}",
      "[data-dna-tool] .dna-command-actions>button{padding-inline:10px;min-height:44px}",
      "[data-dna-tool] .dna-command-actions [data-dna-view-mode]{padding:2px}",
      ".dna-settings-row,.dna-quick-nav{display:flex;align-items:center;flex-wrap:wrap;gap:6px}",
      "[data-dna-tool] .dna-grade-bar{padding:4px 8px;flex:1;gap:5px;flex-wrap:wrap;min-width:0;overflow:visible}",
      "[data-dna-tool] .dna-grade-label,[data-dna-tool] .dna-grade-level{font-size:11px}",
      "[data-dna-tool] .dna-grade-option{font-size:12px}",
      ".dna-quick-nav button{font:inherit;font-size:12px;font-weight:750;min-height:44px;padding:6px 11px;border:1px solid #bdb8da;border-radius:9px;color:#4c1d95;background:#f5f3ff}",
      ".dna-quick-nav button:hover{background:#ede9fe;border-color:#7c3aed}",
      "[data-dna-tool] .dna-tool-rail{gap:4px;padding:6px;scroll-padding-inline:10px}",
      "[data-dna-tool] .dna-tool-tab{padding:6px 4px;min-height:44px!important;font-size:11px;gap:5px}",
      "[data-dna-tool] .dna-mission-summary{padding:6px 10px;gap:8px;min-height:44px;flex-wrap:wrap}",
      "[data-dna-tool] .dna-mission-summary-copy{display:flex;flex-direction:row;justify-content:flex-start;text-align:left;align-items:center;flex-wrap:wrap;gap:2px 12px}",
      "[data-dna-tool] .dna-mission-title{font-size:14px}",
      "[data-dna-tool] .dna-mission-desc{font-size:12px;white-space:normal;overflow:visible}",
      ".dna-path-coaching{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:10px;padding:10px}",
      "[data-dna-tool] :is([data-dna-topic],[data-dna-workspace],[data-dna-scenario-challenge],[data-dna-guided],.dna-achievements){scroll-margin-block-start:75px}",
      "[data-dna-tool] [data-dna-topic]{padding:7px 12px;gap:6px 12px}",
      "[data-dna-tool] [data-dna-topic] p{font-size:12px!important}",
      ".dna-model-tools,.dna-model-orbit,.dna-model-switch,.dna-model-key{display:flex;align-items:center;flex-wrap:wrap;gap:6px}",
      ".dna-model-tools{padding:8px 12px;gap:8px 12px;background:#0d192f;border-top:1px solid #334155}",
      ".dna-model-switch{gap:0;align-self:stretch;align-items:stretch}",
      "[data-dna-tool] :is(.dna-model-tools,.dna-model-switch) button{min-height:44px;min-width:44px;display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:7px 12px;font-size:12px;font-weight:750;color:#e8f2ff;background:#152941;border-radius:9px;border:1px solid #7690ad}",
      "[data-dna-tool] .dna-model-switch button:first-child{border-radius:9px 0 0 9px}",
      "[data-dna-tool] .dna-model-switch button:last-child{border-radius:0 9px 9px 0}",
      "[data-dna-tool] :is(.dna-model-tools,.dna-model-switch) button:hover{background:#26415e}",
      "[data-dna-tool] :is(.dna-model-tools,.dna-model-switch) button[aria-pressed=true]{background:#c4b5fd;color:#22144d;border-color:#e9d5ff}",
      "[data-dna-tool] :is(.dna-model-tools,.dna-model-switch) button[aria-pressed=true]::before{content:\"\";width:6px;height:11px;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(45deg);margin:-3px 3px 0 0}",
      "[data-dna-tool] :is(.dna-model-tools,.dna-model-switch) button:disabled{opacity:.6}",
      "[data-dna-tool] :is(.dna-model-tools,.dna-model-switch) button:focus-visible{outline:3px solid #fde047;outline-offset:2px}",
      "[data-dna-tool] .dna-quick-nav button:focus-visible{outline:3px solid #7c3aed;outline-offset:2px}",
      ".dna-model-key{margin-left:auto;gap:5px;color:white}",
      ".dna-model-key span{font-size:12px;font-weight:850;min-width:27px;text-align:center;line-height:26px;background:#192c48;border-radius:6px;border-bottom:4px solid}",
      ".dna-live-stage{position:relative;background:radial-gradient(ellipse at 49% 104%,rgba(59,99,161,.22),transparent 56%),radial-gradient(ellipse at 47% 45%,#102642,#090f22 84%)}",
      ".dna-live-stage:focus-within [data-dna-gl]:focus-visible{outline:3px solid #fcd34d;outline-offset:-4px}",
      ".dna-live-stage>[data-allo-fs-btn]{min-width:44px;min-height:44px}",
      "[data-dna-tool] [data-dna-workspace=\"build\"]{padding:0;border:0;background:none;box-shadow:none}",
      "[data-dna-tool] .dna-mission-body .dna-command-kicker{margin-top:0}",
      ".theme-contrast [data-dna-tool] :is(.dna-header-status,.dna-live-status,.dna-xp-chip,.dna-grade-bar,.dna-grade-level,.dna-grade-label,.dna-mission-summary,.dna-mission-index,.dna-active-tool,.dna-achievements,.dna-achievements summary,.dna-achievement-progress,.dna-mission-body,.dna-badge,.dna-stat,.dna-command-header,.dna-route-panel),",
      ".theme-contrast .dna-reference-library,.theme-contrast .dna-reference-library>summary{background:#000!important;color:#fff!important;border-color:#fff!important}",
      ".theme-contrast [data-dna-tool] :is(.dna-grade-option,.dna-tool-tab,[data-dna-view-mode] button)[aria-selected=\"true\"],",
      ".theme-contrast [data-dna-tool] button[aria-pressed=\"true\"]{background:#000!important;border-color:#ff0!important;outline:2px solid #ff0;outline-offset:-4px;text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:4px}",
      ".theme-contrast [data-dna-tool] :focus-visible,.theme-contrast .dna-reference-library :focus-visible{outline:3px solid #0ff!important;outline-offset:-3px!important}",
      ".theme-contrast [data-dna-tool] :is(.dna-model-tools,.dna-live-stage,.dna-model-tools button,.dna-model-switch button,.dna-model-key span,.dna-quick-nav button){color:#fff!important;background:#000!important;border-color:#fff!important}",
      ".theme-contrast [data-dna-tool] :is(.dna-model-tools,.dna-model-switch) button[aria-pressed=true]{color:#000!important;background:#ff0!important}",
      "@media(forced-colors:active){.dna-model-tools button[aria-pressed=true]{outline:3px double Highlight}}",
      "@container dna-lab (max-width:1080px){",
      "  [data-dna-tool] .dna-header-status{flex:1 1 auto;max-width:246px}",
      "  [data-dna-tool] .dna-command-actions{width:100%;justify-content:flex-start}",
      "  [data-dna-tool] .dna-command-actions .dna-snapshot-button{margin-left:auto;width:auto}",
      "  [data-dna-tool] .dna-brand-lockup{flex:1 1 40%}",
      "}",
      "@container dna-lab (max-width:900px){",
      "  [data-dna-tool] .dna-grade-bar{flex-basis:100%}",
      "  [data-dna-tool] .dna-quick-nav{width:100%}",
      "  [data-dna-tool] .dna-quick-nav button{flex:1}",
      "  [data-dna-tool] .dna-path-coaching{grid-template-columns:minmax(0,1fr)}",
      "  [data-dna-tool] .dna-tool-rail{position:relative}",
      "}",
      "@container dna-lab (max-width:665px){",
      "  [data-dna-tool] .dna-command-header{padding:9px;gap:7px}",
      "  [data-dna-tool] .dna-command-title{font-size:17px}",
      "  [data-dna-tool] .dna-brand-lockup{gap:8px}",
      "  [data-dna-tool] .dna-brand-lockup .dna-brand-mark{display:none}",
      "  [data-dna-tool] .dna-header-status{flex-basis:100%;max-width:none;justify-content:flex-start}",
      "  [data-dna-tool] .dna-header-status .dna-helix-meter{width:132px}",
      "  [data-dna-tool] .dna-header-status .dna-live-status{display:inline-flex}",
      "  [data-dna-tool] .dna-header-status .dna-xp-chip{margin-left:auto}",
      "  [data-dna-tool] .dna-command-actions>*{flex-grow:1;justify-content:center}",
      "  [data-dna-tool] .dna-command-actions>button{padding:5px}",
      "  [data-dna-tool] .dna-mission-summary{gap:6px;padding:7px}",
      "  [data-dna-tool] .dna-mission-summary .dna-active-tool{min-width:0;flex:1;white-space:normal;line-height:1.4}",
      "  [data-dna-tool] .dna-grade-bar{justify-content:space-between}",
      "  [data-dna-tool] .dna-quick-nav button{padding:6px 4px;font-size:11px}",
      "  [data-dna-tool] .dna-model-tools{padding:8px}",
      "  [data-dna-tool] :is(.dna-model-tools,.dna-model-switch) button{padding:6px 9px}",
      "  [data-dna-tool] .dna-model-orbit{gap:5px}",
      "  [data-dna-tool] .dna-model-key{margin:0;gap:4px}",
      "  [data-dna-tool] .dna-model-key span{min-width:22px}",
      "  [data-dna-tool] .dna-model-switch{width:100%;min-width:0}",
      "  [data-dna-tool] .dna-model-switch button{flex:1;min-width:0;font-size:11px;padding-inline:4px}",
      "  [data-dna-tool] [data-dna-topic]>div:last-child{min-width:0!important}",
      "  [data-dna-tool] [data-dna-workspace]{padding:6px}",
      "  [data-dna-tool] .dna-model-orbit button{flex-grow:1}",
      "  [data-dna-tool] .dna-frame-metrics{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}",
      "  [data-dna-tool] [data-dna-workspace=\"build\"] [data-dna-molecular-frame]>div:first-child{padding:8px 10px}",
      "  [data-dna-tool] .dna-mission-summary-copy{justify-content:start;flex-direction:column;align-items:start}",
      "  [data-dna-tool] .dna-mission-summary .dna-active-tool{flex:0 1 auto}",
      "  [data-dna-tool] .dna-model-switch button{flex:1;padding:5px}",
      "  [data-dna-tool] .dna-command-subtitle{margin-top:0}",
      "  [data-dna-tool] .dna-telemetry-strip{gap:3px}",
      "  [data-dna-tool] .dna-telemetry-pill{font-size:10px;padding:2px 4px}",
      "  [data-dna-tool] .dna-quick-nav button{word-break:normal;overflow-wrap:anywhere}",
      "}",
      "@container dna-lab (max-width:345px){",
      "  [data-dna-tool] .dna-header-status .dna-helix-meter{width:96px}",
      "  [data-dna-tool] .dna-header-status :is(.dna-live-status,.dna-xp-chip){padding-inline:5px}",
      "  [data-dna-tool] .dna-mission-index{display:none}",
      "  [data-dna-tool] .dna-grade-label{flex-basis:100%;margin:0}",
      "  [data-dna-tool] .dna-model-key{flex-grow:1;justify-content:center}",
      "}"
    ].join('');
    document.head.appendChild(st);
  })();
  // ── Accessibility live region (WCAG 4.1.3) ──
  (function() {
    if (document.getElementById('allo-live-dna')) return;
    var lr = document.createElement('div');
    lr.id = 'allo-live-dna';
    lr.setAttribute('aria-live', 'polite');
    lr.setAttribute('aria-atomic', 'true');
    lr.setAttribute('role', 'status');
    lr.className = 'sr-only';
    lr.style.cssText = 'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);border:0';
    document.body.appendChild(lr);
  })();


  // ── Audio (auto-injected) ──
  var _dnaAC = null;
  function getDnaAC() { if (!_dnaAC) { try { _dnaAC = (window.StemLab && window.StemLab.audioContext ? window.StemLab.audioContext() : new (window.AudioContext || window.webkitAudioContext)()); } catch(e) {} } if (_dnaAC && _dnaAC.state === "suspended") { try { _dnaAC.resume(); } catch(e) {} } return _dnaAC; }
  function dnaTone(f,d,tp,v) { if (_dnaIsGlobalMuted()) return; var ac = getDnaAC(); if (!ac) return; try { var o = ac.createOscillator(); var g = ac.createGain(); o.type = tp||"sine"; o.frequency.value = f; g.gain.setValueAtTime(v||0.07, ac.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime+(d||0.1)); o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime+(d||0.1)); } catch(e) {} }
  function sfxDnaClick() { dnaTone(600, 0.03, "sine", 0.04); }
  function sfxDnaSuccess() { dnaTone(523, 0.08, "sine", 0.07); setTimeout(function() { dnaTone(659, 0.08, "sine", 0.07); }, 70); setTimeout(function() { dnaTone(784, 0.1, "sine", 0.08); }, 140); }


  // ═══════════════════════════════════════════════════════
  // IIFE-Scope Static Data (shared across renders)
  // ═══════════════════════════════════════════════════════

  var SUBTOOLS = [
    { id: 'build', icon: '\uD83E\uDDEC', label: 'Build' },
    { id: 'replicate', icon: '\uD83D\uDD00', label: 'Replicate' },
    { id: 'transcribe', icon: '\uD83D\uDCDD', label: 'Transcribe' },
    { id: 'translate', icon: '\uD83D\uDD2C', label: 'Translate' },
    { id: 'mutate', icon: '\uD83E\uDDA0', label: 'Mutate' },
    { id: 'crispr', icon: '\u2702\uFE0F', label: 'CRISPR' },
    { id: 'protein', icon: '\uD83E\uDDEA', label: 'Protein' },
    { id: 'forensics', icon: '\uD83D\uDD0D', label: 'Forensics' },
    { id: 'challenge', icon: '\uD83C\uDFAF', label: 'Challenge' },
    { id: 'battle', icon: '\u2694\uFE0F', label: 'Battle' },
    { id: 'learn', icon: '\uD83D\uDCDA', label: 'Learn' }
  ];

  var DNA_GUIDED_STEPS = [
    { id: 'pairing', label: 'Base-pairing check', tab: 'build', prompt: 'Which DNA base pairs with adenine (A)?', choices: ['T', 'G', 'C'], answer: 'T', hint: 'Remember the A-T pair.', explanation: 'A pairs with T in DNA.', action: 'confirmPairing', actionText: 'Confirm base pairing' },
    { id: 'orientation', label: 'Strand-orientation check', tab: 'transcribe', prompt: 'Which direction does RNA polymerase read the DNA template strand?', choices: ["3' -> 5'", "5' -> 3'"], answer: "3' -> 5'", hint: 'The new RNA strand is built in the opposite direction.', explanation: "RNA polymerase reads the template 3' -> 5' while building RNA 5' -> 3'.", action: 'transcription', actionText: 'Run transcription' },
    { id: 'centralDogma', label: 'Central-dogma check', tab: 'translate', prompt: 'Which sequence shows the usual information flow for a protein-coding gene?', choices: ['DNA -> protein -> RNA', 'RNA -> DNA -> protein', 'DNA -> RNA -> protein'], answer: 'DNA -> RNA -> protein', hint: 'Think: message first, protein second.', explanation: 'DNA is transcribed into RNA, then RNA is translated into protein.', action: 'translation', actionText: 'Run translation' },
    { id: 'mutation', label: 'Mutation-effect check', tab: 'mutate', prompt: 'A one-base insertion in a coding region usually causes what?', choices: ['A frameshift', 'No possible change', 'Only a change in DNA color'], answer: 'A frameshift', hint: 'One base is not divisible by three.', explanation: 'A one-base insertion shifts the downstream reading frame.', action: 'insertion', actionText: 'Apply a one-base insertion' }
  ];

  var CODON_TABLE = {
    'UUU':'Phe','UUC':'Phe','UUA':'Leu','UUG':'Leu',
    'CUU':'Leu','CUC':'Leu','CUA':'Leu','CUG':'Leu',
    'AUU':'Ile','AUC':'Ile','AUA':'Ile','AUG':'Met',
    'GUU':'Val','GUC':'Val','GUA':'Val','GUG':'Val',
    'UCU':'Ser','UCC':'Ser','UCA':'Ser','UCG':'Ser',
    'CCU':'Pro','CCC':'Pro','CCA':'Pro','CCG':'Pro',
    'ACU':'Thr','ACC':'Thr','ACA':'Thr','ACG':'Thr',
    'GCU':'Ala','GCC':'Ala','GCA':'Ala','GCG':'Ala',
    'UAU':'Tyr','UAC':'Tyr','UAA':'Stop','UAG':'Stop',
    'UGU':'Cys','UGC':'Cys','UGA':'Stop','UGG':'Trp',
    'CGU':'Arg','CGC':'Arg','CGA':'Arg','CGG':'Arg',
    'AGU':'Ser','AGC':'Ser','AGA':'Arg','AGG':'Arg',
    'GGU':'Gly','GGC':'Gly','GGA':'Gly','GGG':'Gly',
    'AAU':'Asn','AAC':'Asn','AAA':'Lys','AAG':'Lys',
    'GAU':'Asp','GAC':'Asp','GAA':'Glu','GAG':'Glu',
    'CAU':'His','CAC':'His','CAA':'Gln','CAG':'Gln'
  };

  var AA_PROPS = {
    'Phe':{full:'Phenylalanine',abbr:'F',type:'nonpolar',color:'#f59e0b'},
    'Leu':{full:'Leucine',abbr:'L',type:'nonpolar',color:'#f59e0b'},
    'Ile':{full:'Isoleucine',abbr:'I',type:'nonpolar',color:'#f59e0b'},
    'Met':{full:'Methionine',abbr:'M',type:'nonpolar',color:'#22c55e',start:true},
    'Val':{full:'Valine',abbr:'V',type:'nonpolar',color:'#f59e0b'},
    'Ser':{full:'Serine',abbr:'S',type:'polar',color:'#3b82f6'},
    'Pro':{full:'Proline',abbr:'P',type:'nonpolar',color:'#f59e0b'},
    'Thr':{full:'Threonine',abbr:'T',type:'polar',color:'#3b82f6'},
    'Ala':{full:'Alanine',abbr:'A',type:'nonpolar',color:'#f59e0b'},
    'Tyr':{full:'Tyrosine',abbr:'Y',type:'polar',color:'#3b82f6'},
    'Cys':{full:'Cysteine',abbr:'C',type:'polar',color:'#3b82f6'},
    'Trp':{full:'Tryptophan',abbr:'W',type:'nonpolar',color:'#f59e0b'},
    'Arg':{full:'Arginine',abbr:'R',type:'positive',color:'#ef4444'},
    'Gly':{full:'Glycine',abbr:'G',type:'nonpolar',color:'#f59e0b'},
    'Asn':{full:'Asparagine',abbr:'N',type:'polar',color:'#3b82f6'},
    'Lys':{full:'Lysine',abbr:'K',type:'positive',color:'#ef4444'},
    'Asp':{full:'Aspartic acid',abbr:'D',type:'negative',color:'#a855f7'},
    'Glu':{full:'Glutamic acid',abbr:'E',type:'negative',color:'#a855f7'},
    'His':{full:'Histidine',abbr:'H',type:'positive',color:'#ef4444'},
    'Gln':{full:'Glutamine',abbr:'Q',type:'polar',color:'#3b82f6'},
    'Stop':{full:'Stop codon',abbr:'*',type:'stop',color:'#94a3b8'}
  };

  var BASE_COMPLEMENT = { 'A':'T', 'T':'A', 'G':'C', 'C':'G' };
  var DNA_TO_RNA = { 'A':'U', 'T':'A', 'G':'C', 'C':'G' }; // template-strand → RNA (still used by the CRISPR gRNA readout)
  // Coding-strand → mRNA (T→U only). The displayed sequence is the CODING strand (every preset starts with
  // ATG), so transcription must NOT complement it — complementing destroyed the start codon, which left
  // translation/protein/MW empty for every preset.
  var CODING_TO_RNA = { 'A':'A', 'T':'U', 'G':'G', 'C':'C' };
  var BASE_COLORS = { 'A':'#ef4444', 'T':'#3b82f6', 'G':'#22c55e', 'C':'#f59e0b', 'U':'#a855f7' };
  var BASE_COLORS_CVD = { 'A':'#D55E00', 'T':'#0072B2', 'G':'#009E73', 'C':'#E69F00', 'U':'#CC79A7' };
  var BASE_DARK_COLORS = { 'A':'#991b1b', 'T':'#1e3a8a', 'G':'#166534', 'C':'#9a3412', 'U':'#6b21a8' };
  var BASE_TEXT_COLORS = { 'A':'#0f172a', 'T':'#0f172a', 'G':'#052e16', 'C':'#451a03', 'U':'#ffffff' };
  var BASE_TEXT_COLORS_CVD = { 'A':'#ffffff', 'T':'#ffffff', 'G':'#ffffff', 'C':'#0f172a', 'U':'#0f172a' };
  var BASE_SHAPE_CUES = { 'A':'\u25B2', 'T':'\u25A0', 'G':'\u25C6', 'C':'\u25CF', 'U':'\u2605' };

  var PRESETS = [
    { name: 'Insulin Teaching Fragment', seq: 'ATGTTCGTCAACCAACACCTGTGCGGCTCACAC', desc: 'Short teaching sequence inspired by insulin biology; it is not the complete human INS coding sequence.' },
    { name: 'Short Peptide', seq: 'ATGCGTACCTGAAACTGA', desc: 'A minimal protein for learning.' },
    { name: 'Beta-Globin Start', seq: 'ATGGTGCATCTGACTCCTGAGGAGAAGTCTGCC', desc: 'N-terminal coding fragment of HBB, one subunit of adult hemoglobin.' },
    { name: 'GFP Fragment', seq: 'ATGAGTAAAGGAGAAGAACTTTTCACTGA', desc: 'Green fluorescent protein from jellyfish.' },
    { name: 'p53 Fragment', seq: 'ATGGAGGAGCCGCAGTCAGATCCTAGCG', desc: 'Tumor suppressor. Mutated in ~50% of cancers.' },
    { name: 'HbS Beta-Globin Start', seq: 'ATGGTGCATCTGACTCCTGTGGAGAAGTCTGCC', desc: 'GAG\u2192GTG produces beta-globin Glu6Val; it appears as codon 7 here because the initiator methionine is included.' },
    { name: 'BRCA1 Start', seq: 'ATGGATTTATCTGCTCTTCGCGTTGAAGAA', desc: 'Breast cancer susceptibility gene.' },
    { name: 'Collagen Teaching Fragment', seq: 'ATGGGACCACGAGGACCAGGCCCACCAGGC', desc: 'Collagens commonly contain Gly-X-Y repeats; this is a short teaching sequence, not a complete collagen gene.' }
  ];

  var GENETIC_DISORDERS = [
    { name: 'Sickle Cell Disease', gene: 'HBB', mutation: 'Glu\u2192Val (pos 6)', type: 'Missense', effect: 'Hemoglobin S causes red blood cells to form sickle shapes, blocking blood flow.' },
    { name: 'Cystic Fibrosis', gene: 'CFTR', mutation: '\u0394F508 deletion', type: 'Deletion', effect: 'Misfolded chloride channel causes thick mucus in lungs and digestive system.' },
    { name: 'Huntington\'s Disease', gene: 'HTT', mutation: 'CAG repeat expansion', type: 'Trinucleotide Repeat', effect: 'Expanded polyglutamine damages neurons. People with 36-39 repeats may or may not develop symptoms; 40 or more is usually fully penetrant.' },
    { name: 'Red-Green Color Vision Deficiency', gene: 'OPN1LW, OPN1MW', mutation: 'Gene rearrangements and sequence variants', type: 'X-linked', effect: 'Changes affecting cone opsins alter sensitivity to long or medium wavelengths.' },
    { name: 'PKU', gene: 'PAH', mutation: 'Many pathogenic variants', type: 'Often missense', effect: 'Reduced phenylalanine hydroxylase activity raises phenylalanine levels; treatment is individualized and often includes dietary management.' },
    { name: 'Hereditary BRCA1/2 Cancer Risk', gene: 'BRCA1, BRCA2', mutation: 'Multiple pathogenic variant types', type: 'Loss of function', effect: 'Impaired DNA repair increases risk for several cancers; a pathogenic variant raises risk but does not guarantee cancer.' }
  ];

  // ── Badges ──
  var DNA_BADGES = [
    { id: 'firstStrand', icon: '\uD83E\uDDEC', label: 'First Strand', desc: 'Load a DNA preset' },
    { id: 'copyMachine', icon: '\uD83D\uDD00', label: 'Copy Machine', desc: 'Complete replication' },
    { id: 'messenger', icon: '\uD83D\uDCDD', label: 'Messenger', desc: 'Complete transcription' },
    { id: 'ribosomePro', icon: '\uD83D\uDD2C', label: 'Ribosome Pro', desc: 'Complete translation' },
    { id: 'mutantMaker', icon: '\uD83E\uDDA0', label: 'Mutant Maker', desc: 'Apply 5 mutations' },
    { id: 'geneEditor', icon: '\u2702\uFE0F', label: 'Gene Editor', desc: 'Complete CRISPR edit' },
    { id: 'proteinSci', icon: '\uD83E\uDDEA', label: 'Protein Scientist', desc: 'AI-analyze a protein' },
    { id: 'csiGenetics', icon: '\uD83D\uDD0D', label: 'CSI Genetics', desc: 'Solve a forensics case' },
    { id: 'quizWhiz', icon: '\uD83C\uDFAF', label: 'Quiz Whiz', desc: 'Score 50+ in challenges' },
    { id: 'streakMaster', icon: '\uD83D\uDD25', label: 'Streak Master', desc: '5-question streak' },
    { id: 'geneWarrior', icon: '\u2694\uFE0F', label: 'Gene Warrior', desc: 'Win a battle' },
    { id: 'speedDemon', icon: '\u26A1', label: 'Speed Demon', desc: 'Replicate at 4x speed' },
    { id: 'explorer', icon: '\uD83D\uDDFA\uFE0F', label: 'Explorer', desc: 'Visit all sub-tools' },
    { id: 'dnaMaster', icon: '\uD83D\uDC51', label: 'DNA Master', desc: 'Earn 100 XP' }
  ];

  // ── Forensics Cases ──
  var FORENSIC_CASES = [
    { name: 'Crime Scene Match', desc: 'A robbery occurred. Match the evidence DNA to a suspect using restriction fragment analysis.',
      enzyme: 'EcoRI', samples: [
        { label: 'Evidence', fragments: [130, 250, 380, 510, 680], isRef: true },
        { label: 'Suspect A', fragments: [130, 290, 380, 510, 680] },
        { label: 'Suspect B', fragments: [130, 250, 380, 510, 680] },
        { label: 'Suspect C', fragments: [180, 250, 420, 510, 720] }
      ], match: 2 },
    { name: 'Paternity Test', desc: 'Determine biological parentage from DNA banding patterns.',
      enzyme: 'BamHI', samples: [
        { label: 'Child', fragments: [140, 310, 450, 600], isRef: true },
        { label: 'Mother', fragments: [140, 310, 520, 670] },
        { label: 'Father A', fragments: [200, 370, 450, 600] },
        { label: 'Father B', fragments: [140, 280, 520, 680] }
      ], match: 2 },
    { name: 'Species ID', desc: 'Identify a confiscated wildlife sample using DNA barcoding.',
      enzyme: 'HindIII', samples: [
        { label: 'Unknown', fragments: [160, 290, 430, 560, 710], isRef: true },
        { label: 'Wolf', fragments: [160, 290, 430, 560, 710] },
        { label: 'Coyote', fragments: [160, 330, 430, 600, 710] },
        { label: 'Dog', fragments: [160, 290, 470, 560, 750] }
      ], match: 1 },
    { name: 'Outbreak Source', desc: 'Trace a bacterial outbreak to its restaurant source.',
      enzyme: 'PstI', samples: [
        { label: 'Patient', fragments: [180, 340, 480, 610], isRef: true },
        { label: 'Restaurant A', fragments: [180, 340, 480, 610] },
        { label: 'Restaurant B', fragments: [220, 340, 520, 610] },
        { label: 'Restaurant C', fragments: [180, 380, 480, 650] }
      ], match: 1 }
  ];

  // ── Challenge Questions (3 tiers × 8) ──
  var CHALLENGE_QS = [
    { q: 'How many strands does DNA have?', a: '2', h: 'Think "double" helix', tier: 0 },
    { q: 'What base pairs with Adenine in DNA?', a: 'Thymine', h: 'A-T, G-C', tier: 0 },
    { q: 'What sugar is found in DNA?', a: 'Deoxyribose', h: 'The "D" in DNA', tier: 0 },
    { q: 'What shape is DNA?', a: 'Double helix', h: 'A twisted ladder', tier: 0 },
    { q: 'Which base pairs with Cytosine?', a: 'Guanine', h: 'A-T, G-C', tier: 0 },
    { q: 'Where is most DNA found in a typical eukaryotic cell?', a: 'Nucleus', h: 'Mitochondria and plant chloroplasts also contain small genomes', tier: 0 },
    { q: 'What are DNA building blocks called?', a: 'Nucleotides', h: 'Sugar + phosphate + base', tier: 0 },
    { q: 'What does DNA stand for?', a: 'Deoxyribonucleic acid', h: 'Deoxyribo-nucleic acid', tier: 0 },
    { q: 'What enzyme unwinds DNA during replication?', a: 'Helicase', h: 'It "unzips" the helix', tier: 1 },
    { q: 'In mRNA, what base replaces Thymine?', a: 'Uracil', h: 'U replaces T in RNA', tier: 1 },
    { q: 'What is the usual start codon in standard mRNA translation?', a: 'AUG', h: 'AUG usually recruits initiator methionine; exceptions exist', tier: 1 },
    { q: 'What amino acid does AUG code for?', a: 'Methionine', h: 'Also the start signal', tier: 1 },
    { q: 'What RNA carries amino acids to the ribosome?', a: 'tRNA', h: 'Transfer RNA', tier: 1 },
    { q: 'How many nucleotides code for one amino acid?', a: '3', h: 'Called a codon', tier: 1 },
    { q: 'What is a permanent change in DNA called?', a: 'Mutation', h: 'Substitution, insertion, or deletion', tier: 1 },
    { q: 'What type of bond pairs complementary DNA bases?', a: 'Hydrogen', h: 'Hydrogen bonds pair A-T and G-C; base stacking also stabilizes the helix', tier: 1 },
    { q: 'Name the enzyme that joins Okazaki fragments.', a: 'Ligase', h: 'DNA Ligase seals nicks', tier: 2 },
    { q: 'What does PAM stand for in CRISPR?', a: 'Protospacer Adjacent Motif', h: 'The Cas9 recognition sequence', tier: 2 },
    { q: 'A mutation that does NOT change the amino acid?', a: 'Silent,Synonymous', h: 'Also called synonymous', tier: 2 },
    { q: 'How many possible codons exist?', a: '64', h: '4 bases \u00d7 4 \u00d7 4', tier: 2 },
    { q: 'Which CRISPR repair pathway introduces random indels?', a: 'NHEJ', h: 'Non-Homologous End Joining', tier: 2 },
    { q: 'What is the wobble position of a codon?', a: '3rd,Third', h: 'The least specific position', tier: 2 },
    { q: 'Name the enzyme that adds RNA primers.', a: 'Primase', h: 'Creates short RNA segments', tier: 2 },
    { q: 'A single-base deletion causes what mutation type?', a: 'Frameshift', h: 'Shifts the entire reading frame', tier: 2 }
  ];

  // ── Battle Questions (10) ──
  var BATTLE_QS = [
    { q: 'What enzyme reads DNA and builds mRNA?', a: 'RNA Polymerase', h: 'RNA Pol' },
    { q: 'Name one of the three STOP codons.', a: 'UAA,UAG,UGA', h: 'U-A-A, U-A-G, or U-G-A' },
    { q: 'What holds the two strands of DNA together?', a: 'Hydrogen bonds', h: 'Between base pairs' },
    { q: 'What cellular structure carries out translation?', a: 'Ribosome', h: 'A ribosome is made of rRNA and protein' },
    { q: 'What mutation replaces one base with another?', a: 'Substitution', h: 'Also called a point mutation' },
    { q: 'DNA replication is called semi-conservative because?', a: 'Each new DNA has one old strand', h: 'Half old, half new' },
    { q: 'What does the "A" in ATP stand for?', a: 'Adenosine', h: 'Same base as in DNA!' },
    { q: 'What structure does tRNA have?', a: 'Cloverleaf', h: 'Three loops and a stem' },
    { q: 'The standard genetic code directly assigns sense codons to how many canonical amino acids?', a: '20', h: '61 sense codons specify 20 canonical amino acids; specialized recoding can add others' },
    { q: 'What is an anticodon?', a: 'tRNA sequence that pairs with mRNA codon', h: 'Found on transfer RNA' }
  ];

  // ── Learn Topics (4 topics × 4 grade bands) ──
  var LEARN_TOPICS = [
    { title: 'DNA Structure', icon: '\uD83E\uDDEC', tryIt: 'build', content: {
      'K-2': 'DNA is like a recipe book found in most of your cells. It helps cells grow and work. DNA looks like a twisted ladder called a double helix. Its four base letters are A, T, G, and C; A pairs with T, and G pairs with C.',
      '3-5': 'Most DNA in a typical eukaryotic cell is in the nucleus; mitochondria and plant chloroplasts also have small genomes. DNA forms a double helix with sugar-phosphate backbones and A-T or G-C base pairs. One human haploid nuclear genome has about 3.2 billion base pairs.',
      '6-8': 'DNA is a polymer of nucleotides, each containing deoxyribose sugar, a phosphate group, and a nitrogenous base (A, T, G, or C). The antiparallel strands run 5\u2032\u21923\u2032 and 3\u2032\u21925\u2032, connected by hydrogen bonds (2 for A-T, 3 for G-C). Chromosomes are DNA wrapped around histone proteins forming chromatin.',
      '9-12': 'DNA is commonly a right-handed B-form double helix with major and minor grooves. Each nucleotide contains 2\u2032-deoxyribose, phosphate, and a base. Double-stranded DNA follows Chargaff\u2019s relationships: %A=%T and %G=%C. B-DNA averages about 3.4 nm and 10.5 base pairs per turn; topology and chromatin regulate access.'
    }},
    { title: 'Central Dogma', icon: '\uD83D\uDD04', tryIt: 'transcribe', content: {
      'K-2': 'DNA is like a recipe, and proteins are the food! First, the cell copies the recipe (transcription) to make a message called mRNA. Then tiny machines called ribosomes read the message and build proteins (translation). Proteins do almost everything in your body!',
      '3-5': 'The Central Dogma: DNA \u2192 RNA \u2192 Protein. In transcription, RNA polymerase reads DNA and makes mRNA. The mRNA goes to a ribosome for translation - it reads mRNA in groups of 3 letters (codons) and builds a chain of amino acids that folds into a protein!',
      '6-8': 'DNA is transcribed into mRNA by RNA polymerase (reading template 3\u2032\u21925\u2032, building mRNA 5\u2032\u21923\u2032). mRNA is processed (5\u2032 cap, poly-A tail, splicing of introns) then exported to ribosomes. tRNAs with anticodons deliver amino acids; the ribosome catalyzes peptide bonds during translation.',
      '9-12': 'In many eukaryotic protein-coding genes, RNA polymerase II and general transcription factors assemble at a promoter, then synthesize pre-mRNA 5\u2032\u21923\u2032. Capping, splicing, and cleavage/polyadenylation process the transcript. During cytosolic translation, a 43S complex scans for an AUG context, the 80S ribosome cycles through A/P/E sites, eEF1A delivers aminoacyl-tRNAs, and release factors recognize stop codons.'
    }},
    { title: 'Mutations & Evolution', icon: '\uD83E\uDDA0', tryIt: 'mutate', content: {
      'K-2': 'Sometimes the cell makes a mistake when copying DNA - like a typo! These mistakes are called mutations. Most mutations don\u2019t do anything, but some can change how an organism looks or works. Over a very long time, helpful mutations help living things survive better!',
      '3-5': 'Mutations are changes in DNA sequence. A substitution swaps a base, an insertion adds sequence, and a deletion removes sequence. In a coding region, insertions or deletions not divisible by three shift the reading frame. Mutation supplies variation; selection, drift, and other processes shape populations over generations.',
      '6-8': 'Single-base substitutions can be transitions or transversions and may be synonymous, missense, or nonsense. Coding-region insertions and deletions cause a frameshift when their length is not divisible by three. Mutations may be neutral, harmful, or beneficial depending on context; selection and drift influence their frequencies.',
      '9-12': 'Mutation rates vary by organism, cell type, genomic region, and measurement method. Substitutions include transitions and transversions; repeat expansions can show anticipation. In Huntington disease, 36-39 CAG repeats have reduced penetrance and 40 or more are usually fully penetrant. A dN/dS value above 1 can support, but does not alone prove, positive selection.'
    }},
    { title: 'Genetic Engineering', icon: '\u2702\uFE0F', tryIt: 'crispr', content: {
      'K-2': 'Scientists can use tools such as CRISPR to change DNA in cells. A guide helps a protein find a chosen region, where the DNA may be cut and repaired. Some carefully tested treatments and crop studies use this approach, but editing can have limits and risks.',
      '3-5': 'Genetic engineering means intentionally changing DNA. CRISPR-Cas9 uses a guide RNA and a nearby PAM to target a region, then cellular repair creates the final edit. An approved sickle cell therapy edits a patient\u2019s blood stem cells outside the body, but CRISPR outcomes and risks must be tested carefully.',
      '6-8': 'SpCas9 uses an sgRNA spacer, typically 20 nucleotides, next to an NGG PAM. Cas9 usually cuts about three bases upstream of the PAM. End joining often produces small indels, while template-directed repair can copy a supplied donor sequence; neither pathway guarantees the intended outcome.',
      '9-12': 'Beyond Cas9: Cas12a (Cpf1) recognizes T-rich PAMs, staggered cuts. Base editors (CBE/ABE) enable C\u2192T or A\u2192G without DSBs. Prime editing: pegRNA + Cas9 nickase-RT fusion for all 12 substitution types plus small indels. Epigenome editors (dCas9-DNMT3A/TET1/p300) modulate expression without sequence changes. Delivery: AAV, LNPs, RNP electroporation.'
    }}
  ];

  // ── Module-level cleanup tracker ──
  if (!window._dnaCleanup) window._dnaCleanup = {};

  // ═══════════════════════════════════════════════════════
  // Tool Registration
  // ═══════════════════════════════════════════════════════

  // ═══════════════════════════════════════════════════════════════════════
  // B-DNA IN 3D — progressive enhancement over the 2D ladder
  // ───────────────────────────────────────────────────────────────────────
  // The 2D view draws two sine waves with rungs between them. That reads as
  // a twisted ladder, but it cannot show the two things this tool's own
  // 9-12 text asserts:
  //
  //   "a right-handed B-form double helix with major and minor grooves"
  //
  //   - HANDEDNESS is invisible in 2D. The projection of a right-handed
  //     helix and a left-handed one onto a plane is the same sine wave, so a
  //     student cannot tell which they are looking at, and "right-handed" is
  //     a fact they must take on faith.
  //   - The GROOVES come from the two backbones NOT being on opposite sides
  //     of the axis. A symmetric sine wave puts them exactly antiphase, which
  //     makes both gaps identical — the very asymmetry that names them major
  //     and minor is what the 2D geometry averages away.
  //
  // Geometry here is B-DNA as the tool's own text describes it: ~10.5 base
  // pairs per turn, ~3.4 A rise per pair, ~10 A helix radius, and the two
  // strands offset by ~140 deg rather than 180, which is what opens a 220 deg
  // major groove and a 140 deg minor groove. Right-handed by construction:
  // theta increases with height, so the strand climbs anticlockwise seen from
  // +y, following the right-hand rule about the helix axis.
  //
  // Same contract as the other 3D views: the 2D canvas always renders and is
  // the guaranteed floor, hidden rather than unmounted while GL is live, and
  // any failure flips back to it. Module singleton + one stable ref callback.
  var DNA_BP_PER_TURN = 10.5;
  var DNA_RISE = 3.4;          // angstrom per base pair
  var DNA_RADIUS = 10;         // angstrom, backbone from axis
  var DNA_MINOR_DEG = 140;     // strand-to-strand offset that opens the grooves

  var DnaGL = (function () {
    var DEG = Math.PI / 180;
    var T = null;
    var state = 'idle';
    var canvasEl = null, renderer = null, scene = null, camera = null;
    var backbone = null, rungGroup = null;
    var rafId = 0, capacity = 0, resizeObs = null;
    var pending = null, appliedSig = '', appliedCamSig = '', dirty = true;
    var seqLen = 0;

    function fail(reason) {
      state = 'failed';
      if (pending && typeof pending.onFail === 'function') { try { pending.onFail(reason); } catch (e) {} }
    }

    function build() {
      scene = new T.Scene();
      camera = new T.PerspectiveCamera(33, 1, .1, 4000);
      scene.add(new T.HemisphereLight(0xe7f2ff, 0x40527b, .69));
      var key = new T.DirectionalLight(0xfff2e6, .73);
      key.position.set(-35, 60, 82);scene.add(key);
      var rim = new T.DirectionalLight(0xaacfff, .54);
      rim.position.set(55, 20, -48);scene.add(rim);
      rungGroup = new T.Group();
      scene.add(rungGroup);
    }

    function clearRungs() {
      for (var i = rungGroup.children.length - 1; i >= 0; i--) {
        var c = rungGroup.children[i];
        rungGroup.remove(c);
        if (c.isInstancedMesh && c.dispose) c.dispose();
        if (c.geometry) c.geometry.dispose();
        if (c.material) c.material.dispose();
      }
    }

    // Angle of strand 1 at base i. Increasing theta with height is what makes
    // this right-handed; negate it and you get the Z-DNA-ish mirror image that
    // the 2D view cannot distinguish from this one.
    function theta1(i) { return (360 / DNA_BP_PER_TURN) * i * DEG; }

    function strandPoint(i, which) {
      var th = theta1(i) + (which === 1 ? DNA_MINOR_DEG * DEG : 0);
      return {
        x: DNA_RADIUS * Math.cos(th),
        y: i * DNA_RISE,
        z: DNA_RADIUS * Math.sin(th)
      };
    }

    function apply(m) {
      var seq = m.seq || '';
      var comp = m.comp || '';
      seqLen = seq.length;
      var n = seqLen * 2;

      if (!backbone || capacity < n) {
        if (backbone) backbone.dispose(scene);
        capacity = Math.max(64, n);
        backbone = window.StemLab.makeVoxelBatch(T, {
          capacity: capacity,
          geometry: new T.SphereGeometry(1.58, 20, 14),
          material: new T.MeshPhongMaterial({ shininess: 40, specular: 0x61869e }),
          edges: false
        });
        backbone.addTo(scene);
      }

      // Sugar-phosphate backbone beads, one per base on each strand.
      for (var i = 0; i < seqLen; i++) {
        var a = strandPoint(i, 0), b = strandPoint(i, 1);
        backbone.set(i, a.x, a.y, a.z, 1, 0x9eeaf2);
        backbone.set(seqLen + i, b.x, b.y, b.z, 1, 0xc0b3ff);
      }
      backbone.commit(n);

      // Interpolate the existing backbone, keeping every original bead and
      // every pair centre at its calculated position. Sharing a single base
      // mesh avoids allocating two geometries and materials for each pair.
      clearRungs();
      if (seqLen > 1) {
        [0, 1].forEach(function (which) {
          var path = [];
          for (var step = 0; step <= (seqLen - 1) * 3; step++) {
            var point = strandPoint(step / 3, which);
            path.push(new T.Vector3(point.x, point.y, point.z));
          }
          var curve = new T.CatmullRomCurve3(path);
          var rail = new T.Mesh(new T.TubeGeometry(curve, (seqLen - 1) * 6, .91, 10, false),
            new T.MeshPhongMaterial({ color: which ? 0x8d79ea : 0x20adcb, shininess: 35, specular: 0x7099a8 }));
          rail.name = which ? 'strand-two' : 'strand-one';
          rungGroup.add(rail);
        });
      }
      if (!seqLen) return;
      // The rounded coloured halves point along local Y from bead to
      // midpoint. Their faces meet off-axis so the two grooves stay distinct.
      var halfLength = DNA_RADIUS * Math.sin(DNA_MINOR_DEG * DEG / 2);
      var end = halfLength / 2;
      var outline = [[.62,-end],[.62,-end+1.32],[.96,-end+1.96],[1.13,-end+2.34],
        [1.13,end-.49],[1.08,end-.22],[.94,end-.08],[.76,end],[0,end]];
      var baseShape = new T.LatheGeometry(outline.map(function (p) { return new T.Vector2(p[0], p[1]); }), 16);
      var pairMaterial = new T.MeshPhongMaterial({ shininess: 35, specular: 0x415368 });
      var bars = new T.InstancedMesh(baseShape, pairMaterial, n);
      bars.name = 'pair-halves';
      bars.frustumCulled = false;
      var pose = new T.Object3D(), up = new T.Vector3(0,1,0), axis = new T.Vector3();
      for (var j = 0; j < seqLen; j++) {
        var p0 = strandPoint(j, 0), p1 = strandPoint(j, 1);
        var mid = { x: (p0.x + p1.x) / 2, y: (p0.y + p1.y) / 2, z: (p0.z + p1.z) / 2 };
        [[p0, seq[j]], [p1, comp[j]]].forEach(function (pair, side) {
          var p = pair[0], baseChar = pair[1];
          pose.position.set((p.x + mid.x) / 2, (p.y + mid.y) / 2, (p.z + mid.z) / 2);
          pose.quaternion.setFromUnitVectors(up, axis.set(mid.x-p.x, mid.y-p.y, mid.z-p.z).normalize());
          pose.updateMatrix();
          bars.setMatrixAt(2*j+side, pose.matrix);
          bars.setColorAt(2*j+side, new T.Color(BASE_COLORS[baseChar] || '#888888'));
        });
      }
      bars.instanceMatrix.needsUpdate = true;
      bars.instanceColor.needsUpdate = true;
      rungGroup.add(bars);
    }

    function applyCam(m) {
      var el = Math.max(-88, Math.min(88, -m.rotX)) * DEG;
      var az = -m.rotY * DEG;
      // Roll the camera in wide panes. The data and groove spacing stay
      // fixed. Bound the swept cylinder against the four frustum planes,
      // including end-on views, to fit both a pair and the full strand.
      var halfHeight = Math.max(0, seqLen - 1) * DNA_RISE * .5;
      var halfV = Math.tan(camera.fov * DEG / 2);
      var halfH = halfV * (camera.aspect || 1);
      var roll = m.upright ? 0 : camera.aspect > 1.2 ? Math.PI / 2 - .22 : .20;
      var direction = new T.Vector3(Math.cos(el)*Math.sin(az), Math.sin(el), Math.cos(el)*Math.cos(az));
      var center = new T.Vector3(0, halfHeight, 0);
      camera.position.copy(center).addScaledVector(direction, 10);
      camera.lookAt(center);
      camera.rotateZ(roll);
      var horizontal = new T.Vector3(1,0,0).applyQuaternion(camera.quaternion);
      var vertical = new T.Vector3(0,1,0).applyQuaternion(camera.quaternion);
      function required(axis, tangent) {
        var v = direction.clone().addScaledVector(axis, 1 / tangent);
        return (halfHeight + 1.8) * Math.abs(v.y) + (DNA_RADIUS + 1.8) * Math.hypot(v.x, v.z);
      }
      var fit = Math.max(required(horizontal, halfH), required(horizontal, -halfH),
        required(vertical, halfV), required(vertical, -halfV));
      var dist = fit * 1.06 / Math.max(.25, m.scale);
      camera.position.copy(center).addScaledVector(direction, dist);
      camera.far = Math.max(4000, dist + halfHeight + DNA_RADIUS + 20);
      camera.updateProjectionMatrix();
    }

    function resize() {
      if (!renderer || !canvasEl) return;
      var w = canvasEl.clientWidth || 1, hh = canvasEl.clientHeight || 1;
      renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
      renderer.setSize(w, hh, false);
      camera.aspect = w / hh;
      camera.updateProjectionMatrix();
      appliedCamSig = '';
      dirty = true;
      requestDraw();
    }

    // Schedule at most one draw for an edit, camera change or resize.
    function requestDraw() {
      if (state === 'ready' && !rafId) rafId = requestAnimationFrame(frame);
    }
    function frame() {
      rafId = 0;
      if (state !== 'ready' || !pending) return;
      var m = pending;
      try {
        if (m.sig !== appliedSig) { apply(m); appliedSig = m.sig; dirty = true; appliedCamSig = ''; }
        var cs = m.rotX + ',' + m.rotY + ',' + m.scale + ',' + !!m.upright;
        if (cs !== appliedCamSig) { applyCam(m); appliedCamSig = cs; dirty = true; }
        if (!dirty) return;
        dirty = false;
        renderer.render(scene, camera);
      } catch (err) {
        console.error('[dna] WebGL frame failed, falling back to the 2D ladder', err);
        if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
        fail('frame');
      }
    }

    return {
      isReady: function () { return state === 'ready'; },
      submit: function (m) { pending = m; requestDraw(); },
      // Drag locally. Commit the camera to the host on pointer release.
      preview: function (pose) {
        if (!pending) return;
        pending.rotX = pose.rotX; pending.rotY = pose.rotY; requestDraw();
      },
      debug: function () {
        if (state !== 'ready' || !renderer) return { state: state };
        var gl = renderer.getContext();
        // Sample the strand so a test can check chirality and groove widths
        // directly, rather than trusting this file's own description of them.
        var pts = [];
        for (var i = 0; i < Math.min(seqLen, 24); i++) {
          var p = strandPoint(i, 0);
          pts.push({ i: i, x: +p.x.toFixed(4), y: +p.y.toFixed(4), z: +p.z.toFixed(4) });
        }
        var pairs = rungGroup && rungGroup.getObjectByName('pair-halves');
      // Project both strands in normalized device coordinates so the
      // camera framing can be inspected independently of the GL viewport.
      var frameBounds = { left: 1, right: -1, top: -1, bottom: 1 };
      var projected = new T.Vector3();
      for (var j = 0; j < seqLen * 2; j++) {
        var pt = strandPoint(j >> 1, j & 1);
        projected.set(pt.x, pt.y, pt.z).project(camera);
        frameBounds.left = Math.min(frameBounds.left, projected.x);
        frameBounds.right = Math.max(frameBounds.right, projected.x);
        frameBounds.top = Math.max(frameBounds.top, projected.y);
        frameBounds.bottom = Math.min(frameBounds.bottom, projected.y);
      }
      return {
          state: state,
          beadCount: backbone ? backbone.drawnCount() : 0,
        rungCount: pairs ? pairs.count : 0,
        railCount: rungGroup ? rungGroup.children.length - (pairs ? 1 : 0) : 0,
        drawCalls: renderer.info.render.calls,
        frame: frameBounds,
          bpPerTurn: DNA_BP_PER_TURN,
          risePerBp: DNA_RISE,
          strandOffsetDeg: DNA_MINOR_DEG,
          strandSample: pts,
          canvas: canvasEl ? { w: canvasEl.clientWidth, h: canvasEl.clientHeight } : null,
          contextLost: gl ? gl.isContextLost() : null
        };
      },
      mount: function (el) {
        if (canvasEl === el) return;
        canvasEl = el;
        if (state === 'ready' || state === 'loading') return;
        state = 'loading';
        var loader = (window.StemLab && window.StemLab.ensureThree)
          ? window.StemLab.ensureThree({ failMessage: 'The 3D engine could not load. The 2D helix still works.' })
          : Promise.reject(new Error('no-loader'));
        loader.then(function (three) {
          if (!canvasEl) return;
          T = three;
          try {
            renderer = new T.WebGLRenderer({ canvas: canvasEl, antialias: true, alpha: true });
          } catch (e) { fail('no-webgl'); return; }
          // A context lost after init used to leave a blank helix. Tear down through
          // unmount, then fail('lost') next tick: onFail returns to the flat ladder,
          // and the view toggle mounts a fresh canvas. Nothing here force-loses.
          var lossCanvas = canvasEl;
          lossCanvas.addEventListener('webglcontextlost', function (ev) {
            if (!lossCanvas.isConnected) return;
            ev.preventDefault();
            if (canvasEl !== lossCanvas) return;
            var lostPending = pending;
            DnaGL.unmount();
            state = 'failed';
            setTimeout(function () {
              if (lostPending && typeof lostPending.onFail === 'function') { try { lostPending.onFail('lost'); } catch (e3) {} }
            }, 0);
          });
          renderer.setClearColor(0x000000, 0);
          build();
          resize();
          if (typeof ResizeObserver === 'function') {
            resizeObs = new ResizeObserver(resize);
            resizeObs.observe(canvasEl);
          } else { window.addEventListener('resize', resize); }
          state = 'ready';
          appliedSig = ''; appliedCamSig = ''; dirty = true;
          requestDraw();
          if (pending && typeof pending.onReady === 'function') { try { pending.onReady(); } catch (e2) {} }
        }).catch(function () { fail('cdn'); });
      },
      unmount: function () {
        if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
        if (resizeObs) { try { resizeObs.disconnect(); } catch (e) {} resizeObs = null; }
        else window.removeEventListener('resize', resize);
        if (scene) {
          if (backbone) backbone.dispose(scene);
          if (rungGroup) { clearRungs(); scene.remove(rungGroup); }
        }
        if (renderer) {
          try {
            // Free the context itself once the canvas leaves the page; dispose()
            // alone left it held until the browser evicted it. Skip a lost one.
            var relGl = renderer.getContext && renderer.getContext();
            renderer.dispose();
            if (!(relGl && relGl.isContextLost && relGl.isContextLost()) && window.StemLab && window.StemLab.releaseGl) window.StemLab.releaseGl(renderer);
          } catch (e) {}
        }
        backbone = null; rungGroup = null;
        renderer = scene = camera = null; canvasEl = null; pending = null;
        capacity = 0; seqLen = 0; appliedSig = ''; appliedCamSig = '';
        if (state !== 'failed') state = 'idle';
      }
    };
  })();

  function dnaGlRef(el) { if (el) DnaGL.mount(el); else DnaGL.unmount(); }
  try { window.__alloDnaGL = DnaGL; } catch (e) {}

  // ═══════════════════════════════════════════════════════════════════════
  // PURE GENETICS & POPULATION ENGINE (Wave 31 — deep-frozen on window.__DnaLabPure & tool._engine)
  // ═══════════════════════════════════════════════════════════════════════
  var DNA_RNA_BASES = ['A', 'U', 'G', 'C'];
  var DNA_PURINES = { A: true, G: true };
  var DNA_PYRIMIDINES = { U: true, C: true, T: true };
  var DNA_ALL_CODONS = Object.keys(CODON_TABLE).sort();

  function pureClamp(val, min, max, fb) {
    var n = Number(val);
    if (!Number.isFinite(n)) return fb;
    return Math.max(min, Math.min(max, n));
  }

  function pureComplementDNA(seq) {
    var s = String(seq || '').toUpperCase();
    var out = '';
    for (var i = 0; i < s.length; i++) out += _safeOwnGet(BASE_COMPLEMENT, s[i], 'N');
    return out;
  }

  function pureTranscribeCoding(seq) {
    var s = String(seq || '').toUpperCase();
    var out = '';
    for (var i = 0; i < s.length; i++) out += _safeOwnGet(CODING_TO_RNA, s[i], 'N');
    return out;
  }

  function pureTranslateMRNA(mrna) {
    var s = String(mrna || '').toUpperCase();
    var result = [];
    var started = false;
    for (var i = 0; i <= s.length - 3; i += 3) {
      var codon = s.substring(i, i + 3);
      var aa = _safeOwnGet(CODON_TABLE, codon, null);
      if (!aa) continue;
      if (!started && aa === 'Met') started = true;
      if (!started) continue;
      if (aa === 'Stop') { result.stop = { codon: codon, pos: i }; break; }
      result.push({ codon: codon, aa: aa, pos: i });
    }
    return result;
  }

  function pureIsTransition(b1, b2) {
    var a = String(b1 || '').toUpperCase().replace('T', 'U');
    var b = String(b2 || '').toUpperCase().replace('T', 'U');
    if (a === b) return false;
    return (!!_safeOwnGet(DNA_PURINES, a, false) && !!_safeOwnGet(DNA_PURINES, b, false))
      || (!!_safeOwnGet(DNA_PYRIMIDINES, a, false) && !!_safeOwnGet(DNA_PYRIMIDINES, b, false));
  }

  function pureClassifyPointMutation(fromCodon, toCodon) {
    var fc = String(fromCodon || '').toUpperCase().replace(/T/g, 'U');
    var tc = String(toCodon || '').toUpperCase().replace(/T/g, 'U');
    var fromAA = _safeOwnGet(CODON_TABLE, fc, null);
    var toAA = _safeOwnGet(CODON_TABLE, tc, null);
    if (!fromAA || !toAA || fc.length !== 3 || tc.length !== 3) return null;
    var diffPos = -1;
    var diffCount = 0;
    for (var i = 0; i < 3; i++) {
      if (fc[i] !== tc[i]) { diffPos = i; diffCount++; }
    }
    var isTransition = diffCount === 1 ? pureIsTransition(fc[diffPos], tc[diffPos]) : false;
    var isTransversion = diffCount === 1 && !isTransition;
    var category;
    if (fromAA === 'Stop' && toAA === 'Stop') category = 'silent';
    else if (fromAA === 'Stop' && toAA !== 'Stop') category = 'nonstop';
    else if (fromAA !== 'Stop' && toAA === 'Stop') category = 'nonsense';
    else if (fromAA === toAA) category = 'silent';
    else category = 'missense';
    var fromProps = _safeOwnGet(AA_PROPS, fromAA, null) || { full: fromAA, type: 'unknown', abbr: '?' };
    var toProps = _safeOwnGet(AA_PROPS, toAA, null) || { full: toAA, type: 'unknown', abbr: '?' };
    var conservative = category === 'missense' && fromProps.type === toProps.type;
    return {
      fromCodon: fc,
      toCodon: tc,
      position: diffPos >= 0 ? diffPos + 1 : 0,
      fromBase: diffPos >= 0 ? fc[diffPos] : '',
      toBase: diffPos >= 0 ? tc[diffPos] : '',
      fromAA: fromAA,
      toAA: toAA,
      fromFull: fromProps.full,
      toFull: toProps.full,
      fromType: fromProps.type,
      toType: toProps.type,
      category: category,
      conservative: conservative,
      isTransition: isTransition,
      isTransversion: isTransversion
    };
  }

  function analyzeCodonDegeneracy(rawCodon) {
    var normalized = String(rawCodon == null ? '' : rawCodon).toUpperCase().replace(/T/g, 'U').trim();
    var codon = _safeOwnGet(CODON_TABLE, normalized, null) ? normalized : 'CUU';
    var aa = _safeOwnGet(CODON_TABLE, codon, 'Leu');
    var aaInfo = _safeOwnGet(AA_PROPS, aa, null) || { full: aa, abbr: '?', type: 'unknown', color: '#64748b' };
    var synonyms = [];
    for (var ci = 0; ci < DNA_ALL_CODONS.length; ci++) {
      if (_safeOwnGet(CODON_TABLE, DNA_ALL_CODONS[ci], null) === aa) synonyms.push(DNA_ALL_CODONS[ci]);
    }
    var positions = [];
    var allMutations = [];
    var totals = { silent: 0, missense: 0, nonsense: 0, nonstop: 0, conservative: 0, radical: 0 };
    var transitionSilent = 0, transitionTotal = 0, transversionSilent = 0, transversionTotal = 0;
    for (var pos = 0; pos < 3; pos++) {
      var origBase = codon[pos];
      var posCounts = { position: pos + 1, origBase: origBase, silent: 0, missense: 0, nonsense: 0, nonstop: 0, mutations: [] };
      for (var bi = 0; bi < DNA_RNA_BASES.length; bi++) {
        var altBase = DNA_RNA_BASES[bi];
        if (altBase === origBase) continue;
        var mutatedCodon = codon.substring(0, pos) + altBase + codon.substring(pos + 1);
        var info = pureClassifyPointMutation(codon, mutatedCodon);
        posCounts.mutations.push(info);
        allMutations.push(info);
        posCounts[info.category]++;
        totals[info.category]++;
        if (info.category === 'missense') {
          if (info.conservative) totals.conservative++;
          else totals.radical++;
        }
        if (info.isTransition) {
          transitionTotal++;
          if (info.category === 'silent') transitionSilent++;
        } else {
          transversionTotal++;
          if (info.category === 'silent') transversionSilent++;
        }
      }
      posCounts.silentPct = Number(((posCounts.silent / 3) * 100).toFixed(1));
      positions.push(posCounts);
    }
    return {
      codon: codon,
      dnaCodon: codon.replace(/U/g, 'T'),
      aa: aa,
      aaFull: aaInfo.full,
      aaType: aaInfo.type,
      degeneracyFold: synonyms.length,
      synonymousCodons: synonyms,
      totalMutations: 9,
      silentCount: totals.silent,
      missenseCount: totals.missense,
      nonsenseCount: totals.nonsense,
      nonstopCount: totals.nonstop,
      conservativeMissense: totals.conservative,
      radicalMissense: totals.radical,
      silentPct: Number(((totals.silent / 9) * 100).toFixed(1)),
      missensePct: Number(((totals.missense / 9) * 100).toFixed(1)),
      nonsensePct: Number(((totals.nonsense / 9) * 100).toFixed(1)),
      nonstopPct: Number(((totals.nonstop / 9) * 100).toFixed(1)),
      wobbleTolerancePct: positions[2].silentPct,
      transitionTotal: transitionTotal,
      transitionSilent: transitionSilent,
      transitionSilentPct: Number(((transitionSilent / Math.max(1, transitionTotal)) * 100).toFixed(1)),
      transversionTotal: transversionTotal,
      transversionSilent: transversionSilent,
      transversionSilentPct: Number(((transversionSilent / Math.max(1, transversionTotal)) * 100).toFixed(1)),
      positions: positions,
      mutations: allMutations
    };
  }

  function geneticCodeDegeneracySummary() {
    var senseCodons = 0, totalSubs = 0, silent = 0, missense = 0, nonsense = 0;
    var byPos = [
      { position: 1, total: 0, silent: 0, missense: 0, nonsense: 0 },
      { position: 2, total: 0, silent: 0, missense: 0, nonsense: 0 },
      { position: 3, total: 0, silent: 0, missense: 0, nonsense: 0 }
    ];
    for (var i = 0; i < DNA_ALL_CODONS.length; i++) {
      var c = DNA_ALL_CODONS[i];
      if (_safeOwnGet(CODON_TABLE, c, null) === 'Stop') continue;
      senseCodons++;
      var res = analyzeCodonDegeneracy(c);
      totalSubs += res.totalMutations;
      silent += res.silentCount;
      missense += res.missenseCount;
      nonsense += res.nonsenseCount;
      for (var p = 0; p < 3; p++) {
        byPos[p].total += 3;
        byPos[p].silent += res.positions[p].silent;
        byPos[p].missense += res.positions[p].missense;
        byPos[p].nonsense += res.positions[p].nonsense;
      }
    }
    return {
      senseCodons: senseCodons,
      totalSubstitutions: totalSubs,
      silent: silent,
      missense: missense,
      nonsense: nonsense,
      silentPct: Number(((silent / Math.max(1, totalSubs)) * 100).toFixed(1)),
      missensePct: Number(((missense / Math.max(1, totalSubs)) * 100).toFixed(1)),
      nonsensePct: Number(((nonsense / Math.max(1, totalSubs)) * 100).toFixed(1)),
      byPosition: byPos.map(function(row) {
        return {
          position: row.position,
          total: row.total,
          silent: row.silent,
          missense: row.missense,
          nonsense: row.nonsense,
          silentPct: Number(((row.silent / Math.max(1, row.total)) * 100).toFixed(1))
        };
      })
    };
  }

  var DEGENERACY_FORECASTS = [
    {
      id: 'wobble_myth',
      codon: 'CUU',
      title: 'Misconception check: "Every point mutation breaks the protein"',
      prompt: 'For Leucine codon CUU (4-fold degenerate at position 3), sweep all 9 single-base substitutions. How many are silent (synonymous)?',
      correct: 'third_wobble',
      choices: [
        {
          id: 'zero_silent',
          label: '0 of 9 silent — every base substitution changes the amino acid',
          whyNot: 'Not quite. Across the 61 sense codons, 24.4% of single-base substitutions are silent. For CUU, all 3 substitutions at the 3rd (wobble) position — CUC, CUA, and CUG — still encode Leucine (3/9 = 33.3% silent).'
        },
        {
          id: 'third_wobble',
          label: '3 of 9 (33.3%) silent — all three 3rd-position wobble changes still encode Leu',
          whyNot: ''
        },
        {
          id: 'second_wobble',
          label: '3 of 9 silent — all located at the 2nd codon position',
          whyNot: 'The 2nd codon position has 0% synonymous tolerance across the entire standard genetic code (0/183 substitutions) because it governs amino-acid chemical class; wobble redundancy sits overwhelmingly at position 3.'
        }
      ],
      explanation: 'CUU has 3/9 (33.3%) silent substitutions — all at position 3 (CUC, CUA, CUG = Leu), 6/9 (66.7%) missense (4 conservative nonpolar: Ile, Phe, Val, Pro; 2 radical charged: His, Arg), and 0/9 nonsense. Because 61 sense codons map to 20 amino acids, single-base changes often preserve the amino acid.'
    },
    {
      id: 'trp_fragility',
      codon: 'UGG',
      title: 'Non-degenerate fragility: Tryptophan (UGG)',
      prompt: 'Tryptophan has only one codon: UGG. Across all 9 single-base substitutions of UGG, how many are silent vs. nonsense (premature STOP)?',
      correct: 'trp_zero_two',
      choices: [
        {
          id: 'trp_wobble',
          label: '3 silent and 0 nonsense, because position 3 always wobbles',
          whyNot: 'Position 3 wobble depends on the codon box. UGG is the sole Trp codon, so 0/9 substitutions are silent — and the 3rd-position transition G→A converts UGG directly into the UGA STOP codon!'
        },
        {
          id: 'trp_zero_two',
          label: '0 silent and 2 nonsense (UAG at pos 2, UGA at pos 3), plus 7 missense',
          whyNot: ''
        },
        {
          id: 'trp_all_nonsense',
          label: '0 silent and 3 nonsense (every 3rd-position change becomes STOP)',
          whyNot: 'At position 3, UGG→UGA is nonsense (STOP), but UGG→UGC and UGG→UGU encode Cysteine (missense). The second nonsense mutation is UGG→UAG at position 2 (total: 2/9 = 22.2% nonsense).'
        }
      ],
      explanation: 'UGG has 0/9 silent, 2/9 (22.2%) nonsense (UAG via pos-2 transition, UGA via pos-3 transition), and 7/9 (77.8%) missense. Notice both transitions at positions 2 and 3 create STOP codons!'
    },
    {
      id: 'transition_bias',
      codon: 'UUU',
      title: 'Transition vs. transversion bias: Phenylalanine (UUU)',
      prompt: 'For UUU (Phe), compare the 3rd-position transition (UUU→UUC, pyrimidine↔pyrimidine) against the two 3rd-position transversions (UUU→UUA, UUG).',
      correct: 'trans_silent',
      choices: [
        {
          id: 'trans_silent',
          label: 'The transition (UUC) is silent (Phe), while both transversions (UUA, UUG) are missense (Leu)',
          whyNot: ''
        },
        {
          id: 'all_phe',
          label: 'All three 3rd-position changes stay Phe (100% wobble tolerance)',
          whyNot: 'UUU/UUC form a 2-fold pyrimidine wobble pair (Phe), while UUA/UUG encode Leucine. So position 3 wobble tolerance for UUU is 1/3 (33.3%), not 100%.'
        },
        {
          id: 'all_stop',
          label: 'Both transversions (UUA, UUG) create premature STOP codons',
          whyNot: 'UUA and UUG encode Leucine (a conservative nonpolar→nonpolar missense change from Phe), not STOP. STOP codons are UAA, UAG, and UGA.'
        }
      ],
      explanation: 'In 2-fold wobble boxes like UUU/UUC (Phe), pyrimidine transitions (U↔C) preserve the amino acid (1/3 transitions silent = 33.3%), whereas purine/pyrimidine transversions cross into Leucine (0/6 transversions silent = 0%).'
    }
  ];

  function simulateHardyWeinberg(rawParams) {
    var cfg = (rawParams && typeof rawParams === 'object' && !Array.isArray(rawParams)) ? rawParams : {};
    var p0 = pureClamp(cfg.p0 == null ? 0.90 : cfg.p0, 0.01, 0.99, 0.90);
    var wAA = pureClamp(cfg.wAA == null ? 1.0 : cfg.wAA, 0.0, 1.0, 1.0);
    var wAa = pureClamp(cfg.wAa == null ? 1.0 : cfg.wAa, 0.0, 1.0, 1.0);
    var waa = pureClamp(cfg.waa == null ? 0.5 : cfg.waa, 0.0, 1.0, 0.5);
    var generations = Math.round(pureClamp(cfg.generations == null ? 30 : cfg.generations, 5, 80, 30));
    var popSize = Math.round(pureClamp(cfg.popSize == null ? 10000 : cfg.popSize, 50, 100000, 10000));

    var trajectory = [];
    var p = p0;
    for (var gen = 0; gen <= generations; gen++) {
      var q = 1 - p;
      var fAA = p * p;
      var fAa = 2 * p * q;
      var faa = q * q;
      var wBar = fAA * wAA + fAa * wAa + faa * waa;
      var dp = wBar > 1e-12
        ? (p * q * (p * (wAA - wAa) + q * (wAa - waa))) / wBar
        : 0;
      var carrierToAffected = q > 1e-9 ? (2 * p) / q : Infinity;
      trajectory.push({
        gen: gen,
        p: Number(p.toFixed(6)),
        q: Number(q.toFixed(6)),
        fAA: Number(fAA.toFixed(6)),
        fAa: Number(fAa.toFixed(6)),
        faa: Number(faa.toFixed(6)),
        nAA: Math.round(fAA * popSize),
        nAa: Math.round(fAa * popSize),
        naa: Math.round(faa * popSize),
        wBar: Number(wBar.toFixed(6)),
        dp: Number(dp.toFixed(6)),
        carrierToAffected: Number.isFinite(carrierToAffected) ? Number(carrierToAffected.toFixed(2)) : null
      });
      if (gen < generations) {
        p = Math.max(0, Math.min(1, p + dp));
      }
    }

    var start = trajectory[0];
    var end = trajectory[trajectory.length - 1];
    var equalFit = Math.abs(wAA - wAa) < 1e-9 && Math.abs(wAa - waa) < 1e-9;
    var regime = 'hwe';
    var equilibriumP = null;
    if (!equalFit) {
      if (wAa > wAA && wAa > waa) {
        regime = 'balancing';
        equilibriumP = Number(((wAa - waa) / ((wAa - wAA) + (wAa - waa))).toFixed(4));
      } else if (wAa < wAA && wAa < waa) {
        regime = 'underdominance';
        equilibriumP = Number(((wAa - waa) / ((wAa - wAA) + (wAa - waa))).toFixed(4));
      } else if (end.p > start.p + 1e-6) {
        regime = 'directional_A';
        equilibriumP = 1;
      } else if (end.p < start.p - 1e-6) {
        regime = 'directional_a';
        equilibriumP = 0;
      }
    }

    var isLethalRecessive = Math.abs(wAA - 1) < 1e-9 && Math.abs(wAa - 1) < 1e-9 && Math.abs(waa) < 1e-9;
    var lethalClosedFormQ = isLethalRecessive ? Number(((1 - p0) / (1 + generations * (1 - p0))).toFixed(6)) : null;

    return {
      p0: Number(p0.toFixed(4)),
      q0: Number((1 - p0).toFixed(4)),
      wAA: Number(wAA.toFixed(3)),
      wAa: Number(wAa.toFixed(3)),
      waa: Number(waa.toFixed(3)),
      generations: generations,
      popSize: popSize,
      start: start,
      end: end,
      deltaPTotal: Number((end.p - start.p).toFixed(6)),
      regime: regime,
      equilibriumP: equilibriumP,
      lethalClosedFormQ: lethalClosedFormQ,
      trajectory: trajectory
    };
  }

  var HWE_FORECASTS = [
    {
      id: 'rare_recessive_hiding',
      preset: { p0: 0.95, wAA: 1.0, wAa: 1.0, waa: 0.0, generations: 20, popSize: 10000 },
      title: 'Misconception check: "Lethal recessive alleles vanish in 1 generation"',
      prompt: 'Suppose a recessive allele a is 100% lethal in homozygotes (w_AA = 1, w_Aa = 1, w_aa = 0) starting at q₀ = 0.05 (p₀ = 0.95). What is the initial carrier-to-affected ratio 2pq/q², and where is q after 20 generations?',
      correct: 'hidden_in_carriers',
      choices: [
        {
          id: 'vanishes_fast',
          label: 'q drops to 0 in 1 generation because every aa individual dies before reproducing',
          whyNot: 'At q₀ = 0.05, only q² = 0.25% of the population is aa, while 2pq = 9.50% are healthy heterozygous carriers (Aa) shielded from selection. There are 2p/q = 38 carriers per affected individual, so selection slows dramatically!'
        },
        {
          id: 'hidden_in_carriers',
          label: '38 carriers per affected individual; q only halves to 0.025 after 20 generations (q_t = q₀ / (1 + t·q₀))',
          whyNot: ''
        },
        {
          id: 'rises_to_half',
          label: 'q rises toward 0.50 because heterozygotes always outcompete homozygotes',
          whyNot: 'Here w_AA = w_Aa = 1.0 (complete dominance, not heterozygote advantage), so Aa has no edge over AA. Allele a declines monotonically — just slowly along q_t = q₀/(1 + t·q₀).'
        }
      ],
      explanation: 'At q₀ = 0.05, 2pq/q² = 2(0.95)/0.05 = 38 carriers for every affected aa individual. Under 100% recessive lethality (w_aa = 0), q_t = q₀ / (1 + t·q₀), so after 20 generations q₂₀ = 0.05 / (1 + 1) = 0.025 — it takes 20 generations just to halve q!'
    },
    {
      id: 'carrier_ratio',
      preset: { p0: 0.99, wAA: 1.0, wAa: 1.0, waa: 1.0, generations: 20, popSize: 10000 },
      title: 'Rare recessive carrier paradox (q = 0.01)',
      prompt: 'Under Hardy-Weinberg equilibrium (w_AA = w_Aa = w_aa = 1) with recessive allele frequency q = 0.01 (p = 0.99), how do carrier frequency (2pq) and affected frequency (q²) compare?',
      correct: 'ratio_198',
      choices: [
        {
          id: 'equal_carriers',
          label: 'Carriers and affected homozygotes are roughly equal (2pq ≈ q²)',
          whyNot: 'Compute both: 2pq = 2(0.99)(0.01) = 0.0198 (198 per 10,000), while q² = 0.0001 (1 per 10,000). Carriers outnumber affected homozygotes by 2p/q = 198 to 1!'
        },
        {
          id: 'ratio_198',
          label: '198 carriers per affected individual (2pq = 1.98% vs. q² = 0.01%)',
          whyNot: ''
        },
        {
          id: 'no_carriers',
          label: 'Because q = 0.01 is rare, almost nobody carries the allele',
          whyNot: 'When q is small, q² shrinks quadratically while 2pq ≈ 2q shrinks only linearly — so nearly 2% of the entire population are unaffected carriers!'
        }
      ],
      explanation: 'For q = 0.01, q² = 0.0001 (1 in 10,000 affected) while 2pq = 0.0198 (about 1 in 50 are carriers) — a 198:1 carrier-to-affected ratio.'
    },
    {
      id: 'overdominance',
      preset: { p0: 0.50, wAA: 0.85, wAa: 1.00, waa: 0.20, generations: 30, popSize: 10000 },
      title: 'Balancing selection (heterozygote advantage)',
      prompt: 'Suppose heterozygotes have highest fitness (w_AA = 0.85, w_Aa = 1.00, w_aa = 0.20), modeled after malaria-protective HbAS heterozygotes. Where does allele frequency p converge?',
      correct: 'balance_eq',
      choices: [
        {
          id: 'fix_A',
          label: 'Selection drives p → 1.00 and eliminates allele a completely',
          whyNot: 'Because w_Aa (1.00) exceeds BOTH w_AA (0.85) and w_aa (0.20), rare allele a is favored whenever p is close to 1. Both alleles persist at stable equilibrium p* = (w_Aa - w_aa)/[(w_Aa - w_AA)+(w_Aa - w_aa)] = 0.80/0.95 ≈ 0.842.'
        },
        {
          id: 'balance_eq',
          label: 'Balancing selection stabilizes both alleles near p* ≈ 0.842 (q* ≈ 0.158)',
          whyNot: ''
        },
        {
          id: 'hwe_unchanged',
          label: 'p stays constant at 0.50 because Hardy-Weinberg always preserves allele frequencies',
          whyNot: 'Hardy-Weinberg constancy requires equal fitness (no selection). Unequal fitnesses drive Δp ≠ 0 until the population reaches the balancing equilibrium p* ≈ 0.842.'
        }
      ],
      explanation: 'With overdominance (w_Aa > w_AA, w_aa), Δp = 0 at the stable interior equilibrium p* = (1.00 - 0.20) / [(1.00 - 0.85) + (1.00 - 0.20)] = 0.80 / 0.95 ≈ 0.8421.'
    }
  ];

  function offlineGeneticsCoach(rawSeq, mutationLog, rawQuestion, gradeBand) {
    var cleanSeq = String(rawSeq || '').toUpperCase().replace(/[^ATGC]/g, '');
    if (!cleanSeq) cleanSeq = 'ATGCGTACCTGAAACTGA';
    var template35 = pureComplementDNA(cleanSeq);
    var mrna53 = pureTranscribeCoding(cleanSeq);
    var prot = pureTranslateMRNA(mrna53);
    var gcCount = 0;
    for (var i = 0; i < cleanSeq.length; i++) if (cleanSeq[i] === 'G' || cleanSeq[i] === 'C') gcCount++;
    var gcPct = Math.round((gcCount / Math.max(1, cleanSeq.length)) * 100);
    var aaChain = prot.map(function(p) { return p.aa; }).join('-') || 'none (no AUG start codon)';
    var nonpolar = 0, polar = 0, charged = 0;
    for (var pi = 0; pi < prot.length; pi++) {
      var prop = _safeOwnGet(AA_PROPS, prot[pi].aa, null);
      if (prop) {
        if (prop.type === 'nonpolar') nonpolar++;
        else if (prop.type === 'polar') polar++;
        else if (prop.type === 'positive' || prop.type === 'negative') charged++;
      }
    }
    var stopSummary = prot.stop
      ? ('in-frame STOP ' + prot.stop.codon + ' at mRNA bases ' + (prot.stop.pos + 1) + '-' + (prot.stop.pos + 3))
      : 'no in-frame STOP codon within this fragment';

    var log = Array.isArray(mutationLog) ? mutationLog : [];
    var latest = log.length ? log[log.length - 1] : null;
    var mutationTrace = 'No mutation logged yet — apply a Substitution, Insertion, or Deletion above to compare before vs. after.';
    if (latest && typeof latest === 'object') {
      var pos = Math.max(0, parseInt(latest.pos, 10) || 0);
      var beforeSeq = cleanSeq;
      if (latest.type === 'Insertion') beforeSeq = cleanSeq.substring(0, pos) + cleanSeq.substring(pos + 1);
      else if (latest.type === 'Deletion') beforeSeq = cleanSeq.substring(0, pos) + (latest.from || 'A') + cleanSeq.substring(pos);
      else if (latest.type === 'Substitution') beforeSeq = cleanSeq.substring(0, pos) + (latest.from || 'A') + cleanSeq.substring(pos + 1);
      var beforeProt = pureTranslateMRNA(pureTranscribeCoding(beforeSeq));
      var beforeChain = beforeProt.map(function(p) { return p.aa; }).join('-') || 'none';
      var codonIdx = Math.floor(pos / 3);
      var bCod = pureTranscribeCoding(beforeSeq).substring(codonIdx * 3, codonIdx * 3 + 3);
      var aCod = mrna53.substring(codonIdx * 3, codonIdx * 3 + 3);
      var effectLabel = latest.effect || (latest.type === 'Substitution' ? 'Substitution' : 'Frameshift');
      var polarityNote = '';
      if (latest.type === 'Substitution' && bCod.length === 3 && aCod.length === 3) {
        var pm = pureClassifyPointMutation(bCod, aCod);
        if (pm) {
          effectLabel = pm.category === 'silent' ? 'Silent (synonymous)' : pm.category === 'nonsense' ? 'Nonsense (premature STOP)' : pm.category === 'nonstop' ? 'Nonstop (readthrough)' : (pm.conservative ? 'Conservative missense' : 'Radical missense');
          polarityNote = pm.category === 'missense'
            ? (' Polarity check: ' + pm.fromAA + ' (' + pm.fromType + ') -> ' + pm.toAA + ' (' + pm.toType + ')' + (pm.conservative ? ' — same chemical class.' : ' — chemical class changed, which can alter protein folding!'))
            : '';
        }
      }
      mutationTrace = 'Latest edit: ' + (latest.type || 'Mutation') + ' at base ' + (pos + 1) + ' (' + effectLabel + '). Codon ' + (codonIdx + 1) + ': ' + (bCod || '—') + ' -> ' + (aCod || '—') + '. Protein: ' + beforeChain + ' -> ' + aaChain + '.' + polarityNote;
    }

    var q = normalizeDnaSafetyText(rawQuestion || '').toLowerCase();
    var topicAdvice = '';
    if (/(wobble|silent|synonymous|degenera)/.test(q)) {
      topicAdvice = 'Wobble & Degeneracy: 61 sense codons encode 20 amino acids, mostly via 3rd-position wobble (68.9% of 3rd-position point mutations are silent, vs. 0% at position 2). Use the Degeneracy & Wobble Lab below to test any of the 64 codons.';
    } else if (/(frame|indel|insert|delet)/.test(q)) {
      topicAdvice = 'Reading Frame: Codons are non-overlapping triplets. Inserting or deleting a number of bases NOT divisible by 3 regroups every downstream codon (frameshift), frequently triggering a premature STOP codon.';
    } else if (/(hardy|weinberg|carrier|recessive|selection|drift|allele)/.test(q)) {
      topicAdvice = 'Hardy-Weinberg & Selection: Under random mating with equal fitness, genotype frequencies are p², 2pq, q². For a rare recessive (small q), carriers (2pq) outnumber affected homozygotes (q²) by 2p/q — hiding the allele from selection. Open the CRISPR tab to run the Hardy-Weinberg Lab.';
    } else if (/(crispr|pam|cas9|hdr|nhej|guide)/.test(q)) {
      topicAdvice = 'CRISPR-Cas9: SpCas9 recognizes a 5\'-NGG-3\' PAM and pairs its guide RNA upstream, cutting ~3 bp before the PAM. NHEJ rejoins ends with indels (knockout), while HDR copies a donor template.';
    } else if (/(template|coding|3'|5'|strand|antiparallel|transcri)/.test(q)) {
      topicAdvice = 'Strand Direction: RNA polymerase reads the antiparallel 3\'->5\' template strand (' + template35 + ') to build 5\'->3\' mRNA (' + mrna53 + '), which matches the 5\'->3\' coding strand with U replacing T.';
    } else if (/(polar|hydrophob|fold|sickle|missense|nonsense|stop)/.test(q)) {
      topicAdvice = 'Protein Impact: Nonpolar residues pack inside folded proteins while polar/charged residues interact with water. Radical missense changes (like Glu negative -> Val nonpolar in HbS) or premature STOP codons disrupt structure much more than silent or conservative substitutions.';
    } else {
      topicAdvice = gradeBand === 'K-2'
        ? 'Offline trace: DNA is copied into an mRNA message (U replaces T), then read in 3-letter words (codons) to build your amino acid chain.'
        : 'Offline Central Dogma trace: DNA coding 5\'->3\' pairs with template 3\'->5\', which RNA polymerase reads to make 5\'->3\' mRNA; the ribosome then translates triplets from AUG to the first in-frame STOP.';
    }

    return {
      coding53: cleanSeq,
      template35: template35,
      mrna53: mrna53,
      gcPct: gcPct,
      proteinChain: aaChain,
      proteinLength: prot.length,
      stopSummary: stopSummary,
      composition: { nonpolar: nonpolar, polar: polar, charged: charged },
      mutationTrace: mutationTrace,
      topicAdvice: topicAdvice
    };
  }

  // ═══ STEAM visuals 11-29: model-driven SVG figures (pairing, replication, transcription, ribosome) ═══
  // Each figure is a pure function of the tool's own model (pureComplementDNA, DNA_TO_RNA, CODON_TABLE).
  // Shapes: A and T/U meet with a point and a notch; G and C meet with a tab and a slot. Purines are
  // longer bars than pyrimidines, so every pair spans the same width. Pale + dashed = newly made strand.
  var DNA_VIZ_PURINE = { A: true, G: true };
  var DNA_VIZ_FILL = { A: '#f87171', T: '#60a5fa', G: '#4ade80', C: '#fbbf24', U: '#c084fc', N: '#cbd5e1' };
  var DNA_VIZ_PALE = { A: '#fecaca', T: '#bfdbfe', G: '#bbf7d0', C: '#fde68a', U: '#e9d5ff', N: '#e2e8f0' };
  var DNA_VIZ_MAX = 60;
  var DNA_VIZ_COL = 34;
  function dnaVizT(k, fb) { return __alloT('stem.dna.viz_' + k + '_1129', fb); }
  function dnaVizClean(raw, rna) {
    var s = typeof raw === 'string' ? raw.toUpperCase() : '';
    var cut = s.slice(0, DNA_VIZ_MAX);
    var ok = rna ? /[AUGC]/ : /[ATGC]/;
    var out = '';
    for (var i = 0; i < cut.length; i++) out += ok.test(cut[i]) ? cut[i] : 'N';
    return { seq: out, total: s.length, truncated: s.length > DNA_VIZ_MAX };
  }
  function dnaVizStep(raw, n) {
    var v = Math.floor(Number(raw));
    return Number.isFinite(v) ? Math.max(0, Math.min(n, v)) : 0;
  }
  function dnaVizBonds(a, b) {
    var p = String(a) + String(b);
    return (p === 'AT' || p === 'TA' || p === 'AU' || p === 'UA') ? 2 : (p === 'GC' || p === 'CG') ? 3 : 0;
  }
  function dnaVizBarLen(base) { return base === 'N' ? 32 : _safeOwnGet(DNA_VIZ_PURINE, base, false) ? 36 : 28; }
  function dnaVizPairs(raw) {
    var c = dnaVizClean(raw);
    var bottom = pureComplementDNA(c.seq);
    var pairs = [];
    for (var i = 0; i < c.seq.length; i++) pairs.push({ i: i, top: c.seq[i], bottom: bottom[i], bonds: dnaVizBonds(c.seq[i], bottom[i]) });
    return { n: c.seq.length, pairs: pairs, top: c.seq, bottom: bottom, total: c.total, truncated: c.truncated };
  }
  function dnaVizReplication(raw, rawStep) {
    var c = dnaVizClean(raw);
    var top = c.seq, n = top.length, step = dnaVizStep(rawStep, n);
    var lower = pureComplementDNA(top);
    var oldTop = top.slice(0, step), oldLower = lower.slice(0, step);
    // Each new strand is built by pairing against its own template, never copied from the other strand.
    var copy1 = { parent: oldTop, fresh: pureComplementDNA(oldTop) };
    var copy2 = { fresh: pureComplementDNA(oldLower), parent: oldLower };
    var complete = n > 0 && step === n;
    return {
      n: n, step: step, total: c.total, truncated: c.truncated, top: top, lower: lower,
      copy1: copy1, copy2: copy2, unopened: { top: top.slice(step), lower: lower.slice(step) },
      complete: complete,
      copiesMatch: complete && top.indexOf('N') < 0 && copy1.parent === top && copy1.fresh === lower && copy2.fresh === top && copy2.parent === lower
    };
  }
  function dnaVizTranscription(raw, rawStep) {
    var c = dnaVizClean(raw);
    var coding = c.seq, n = coding.length, step = dnaVizStep(rawStep, n);
    var template = pureComplementDNA(coding);
    var rna = '';
    // RNA bases pair with the TEMPLATE strand (A-U, T-A, G-C, C-G).
    for (var i = 0; i < step; i++) rna += _safeOwnGet(DNA_TO_RNA, template[i], 'N');
    return { n: n, step: step, total: c.total, truncated: c.truncated, coding: coding, template: template, rna: rna, complete: n > 0 && step === n };
  }
  function dnaVizRibosome(codons, rawStep) {
    var list = [];
    (Array.isArray(codons) ? codons : []).slice(0, 400).forEach(function(e) {
      var cd = e && typeof e.codon === 'string' ? e.codon.toUpperCase() : '';
      if (/^[AUGCN]{3}$/.test(cd)) list.push({ codon: cd, aa: _safeOwnGet(CODON_TABLE, cd, '?') });
    });
    var n = list.length, stopAt = -1;
    for (var si = 0; si < n; si++) if (list[si].aa === 'Stop') { stopAt = si; break; }
    // The ribosome never moves past the first stop codon.
    var step = dnaVizStep(rawStep, stopAt >= 0 ? stopAt : n);
    var chain = [];
    for (var i = 0; i < step; i++) if (list[i].aa !== 'Stop') chain.push(list[i].aa);
    var current = step < n ? list[step] : null;
    var atStop = !!(current && current.aa === 'Stop');
    return { n: n, step: step, list: list, chain: chain, current: current, atStop: atStop, finished: n > 0 && (atStop || step >= n), ranOff: n > 0 && step >= n };
  }
  function dnaVizTheme(c) {
    var hc = !!(c && (c.isContrast || c.theme === 'contrast'));
    try { if (!hc && typeof document !== 'undefined' && document.body && document.body.classList && document.body.classList.contains('theme-contrast')) hc = true; } catch (e) {}
    var dark = !hc && !!(c && (c.isDark || c.theme === 'dark'));
    if (hc) return { hc: true, bg: '#000000', ink: '#ffff00', soft: '#ffffff', line: '#ffffff', oldEdge: '#ffffff', newEdge: '#ffff00', ribo: '#000000', riboEdge: '#ffffff', bead: '#ffffff', beadEdge: '#ffff00', past: '#000000', pastInk: '#ffffff', stopEdge: '#ffff00' };
    if (dark) return { bg: '#0f172a', ink: '#f1f5f9', soft: '#cbd5e1', line: '#cbd5e1', oldEdge: '#e2e8f0', newEdge: '#5eead4', ribo: '#134e4a', riboEdge: '#5eead4', bead: '#ccfbf1', beadEdge: '#5eead4', past: '#1e293b', pastInk: '#cbd5e1', stopEdge: '#fca5a5' };
    return { bg: '#ffffff', ink: '#0f172a', soft: '#334155', line: '#334155', oldEdge: '#1e293b', newEdge: '#0f766e', ribo: '#ccfbf1', riboEdge: '#0f766e', bead: '#ccfbf1', beadEdge: '#0f766e', past: '#f1f5f9', pastInk: '#334155', stopEdge: '#b91c1c' };
  }
  function dnaVizBarPath(base, cx, y0, ySeam) {
    var s = ySeam > y0 ? 1 : -1, w = 13, k = 6;
    var p = 'M' + (cx - w) + ' ' + y0 + ' L' + (cx - w) + ' ' + ySeam;
    if (base === 'A') p += ' L' + cx + ' ' + (ySeam + s * k);
    else if (base === 'T' || base === 'U') p += ' L' + cx + ' ' + (ySeam - s * k);
    else if (base === 'G' || base === 'C') {
      var e = base === 'G' ? s * k : -s * k;
      p += ' L' + (cx - 6) + ' ' + ySeam + ' L' + (cx - 6) + ' ' + (ySeam + e) + ' L' + (cx + 6) + ' ' + (ySeam + e) + ' L' + (cx + 6) + ' ' + ySeam;
    }
    return p + ' L' + (cx + w) + ' ' + ySeam + ' L' + (cx + w) + ' ' + y0 + ' Z';
  }
  // One base: shaped bar + letter. fresh = newly made (pale fill, dashed edge).
  function dnaVizBase(h, key, base, cx, y0, ySeam, pal, fresh, cls) {
    var fill = fresh ? _safeOwnGet(DNA_VIZ_PALE, base, DNA_VIZ_PALE.N) : _safeOwnGet(DNA_VIZ_FILL, base, DNA_VIZ_FILL.N);
    return h('g', { key: key, className: cls || null, 'data-viz-base': base, 'data-viz-new': fresh ? 'true' : 'false' },
      h('path', { d: dnaVizBarPath(base, cx, y0, ySeam), fill: fill, stroke: fresh ? pal.newEdge : pal.oldEdge, strokeWidth: fresh ? 2 : 1.5, strokeDasharray: fresh ? '4 3' : null, strokeLinejoin: 'round' }),
      h('text', { x: cx, y: y0 + (ySeam > y0 ? 14 : -14) + 5, textAnchor: 'middle', fontSize: 14, fontWeight: 800, fontFamily: 'ui-monospace, Menlo, Consolas, monospace', fill: '#0f172a' }, base === 'N' ? '?' : base)
    );
  }
  function dnaVizLine(h, key, pts, color, width, dashed) {
    if (pts.length < 2) return null;
    return h('polyline', { key: key, points: pts.map(function(p) { return p[0] + ',' + p[1]; }).join(' '), fill: 'none', stroke: color, strokeWidth: width, strokeLinecap: 'round', strokeLinejoin: 'round', strokeDasharray: dashed ? '6 4' : null });
  }
  function dnaVizLabel(h, key, x, y, text, pal, anchor, weight) {
    return h('text', { key: key, x: x, y: y, textAnchor: anchor || 'start', fontSize: 14, fontWeight: weight || 700, fill: pal.soft, fontFamily: 'system-ui, sans-serif' }, text);
  }
  function dnaVizSvg(h, w, hgt, label, maxW, kids, pal) {
    return h('svg', { viewBox: '0 0 ' + w + ' ' + hgt, width: '100%', role: 'img', 'aria-label': label, focusable: 'false', style: { display: 'block', height: 'auto', maxWidth: maxW + 'px', margin: '0 auto' } },
      h('rect', { x: 0, y: 0, width: w, height: hgt, rx: 10, fill: pal.bg }), kids);
  }
  function dnaVizPairingSvg(h, m, chunk, pal, label) {
    var n = Math.max(1, m.n), rows = Math.ceil(n / Math.max(1, chunk)), C = Math.ceil(n / rows);
    var left = 40, rowH = 106, W = left + C * DNA_VIZ_COL + 28, H = rows * rowH + 4;
    var kids = [];
    for (var r = 0; r < rows; r++) {
      var yTop = r * rowH + 20, yBot = yTop + 70, a = r * C, b = Math.min(m.n, a + C);
      var xs = left, xe = left + (b - a) * DNA_VIZ_COL;
      kids.push(dnaVizLine(h, 'bt' + r, [[xs + 4, yTop], [xe - 4, yTop]], pal.line, 5));
      kids.push(dnaVizLine(h, 'bb' + r, [[xs + 4, yBot], [xe - 4, yBot]], pal.line, 5));
      kids.push(dnaVizLabel(h, 'n' + r, 4, yTop + 40, String(a + 1), pal));
      if (r === 0) { kids.push(dnaVizLabel(h, 'p5', left - 4, yTop + 4, '5′', pal, 'end')); kids.push(dnaVizLabel(h, 'p3', left - 4, yBot + 4, '3′', pal, 'end')); }
      if (r === rows - 1) { kids.push(dnaVizLabel(h, 'q3', xe + 2, yTop + 4, '3′', pal)); kids.push(dnaVizLabel(h, 'q5', xe + 2, yBot + 4, '5′', pal)); }
      for (var i = a; i < b; i++) {
        var p = m.pairs[i], cx = left + (i - a) * DNA_VIZ_COL + DNA_VIZ_COL / 2;
        var seam = yTop + 3 + dnaVizBarLen(p.top);
        kids.push(dnaVizBase(h, 't' + i, p.top, cx, yTop + 3, seam, pal, false));
        kids.push(dnaVizBase(h, 'b' + i, p.bottom, cx, yBot - 3, seam, pal, false));
        var xsB = p.bonds === 3 ? [cx - 8, cx, cx + 8] : p.bonds === 2 ? [cx - 5, cx + 5] : [];
        for (var k = 0; k < xsB.length; k++) kids.push(h('line', { key: 'hb' + i + '_' + k, x1: xsB[k], y1: seam - 4, x2: xsB[k], y2: seam + 4, stroke: '#0f172a', strokeWidth: 2, strokeLinecap: 'round', 'data-viz-bond': '1' }));
      }
    }
    return dnaVizSvg(h, W, H, label, Math.round(W * 1.25), kids, pal);
  }
  function dnaVizReplicationSvg(h, m, chunk, pal, label) {
    var n = Math.max(1, m.n), rows = Math.ceil(n / Math.max(1, chunk)), C = Math.ceil(n / rows);
    // Rows that hold copied pairs need room for two copies; rows still waiting need room for one duplex.
    var left = 64, W = left + C * DNA_VIZ_COL + 12, rowTop = [], H = 0;
    for (var rr = 0; rr < rows; rr++) { rowTop.push(H); H += rr * C < m.step ? 168 : 92; }
    var kids = [], half = DNA_VIZ_COL / 2;
    for (var r = 0; r < rows; r++) {
      var mid = rowTop[r] + (r * C < m.step ? 84 : 46), a = r * C, b = Math.min(m.n, a + C);
      var ptTop = [], ptLow = [], ptNew1 = [], ptNew2 = [], anyOpen = false, anyClosed = false;
      for (var i = a; i < b; i++) {
        var cx = left + (i - a) * DNA_VIZ_COL + half, open = i < m.step, t = m.top[i], lo = m.lower[i];
        if (open) {
          anyOpen = true;
          var c1 = mid - 42, c2 = mid + 42, s1 = c1 - 32 + dnaVizBarLen(t), s2 = c2 - 32 + dnaVizBarLen(m.copy2.fresh[i]);
          var pop = i === m.step - 1 ? 'dna-viz-pop' : '';
          kids.push(dnaVizBase(h, 'o1' + i, t, cx, c1 - 32, s1, pal, false));
          kids.push(dnaVizBase(h, 'f1' + i, m.copy1.fresh[i], cx, c1 + 32, s1, pal, true, pop));
          kids.push(dnaVizBase(h, 'f2' + i, m.copy2.fresh[i], cx, c2 - 32, s2, pal, true, pop));
          kids.push(dnaVizBase(h, 'o2' + i, lo, cx, c2 + 32, s2, pal, false));
          ptTop.push([cx - half, c1 - 35], [cx + half, c1 - 35]);
          ptLow.push([cx - half, c2 + 35], [cx + half, c2 + 35]);
          ptNew1.push([cx - half + 3, c1 + 35], [cx + half - 3, c1 + 35]);
          ptNew2.push([cx - half + 3, c2 - 35], [cx + half - 3, c2 - 35]);
        } else {
          anyClosed = true;
          var sm = mid - 32 + dnaVizBarLen(t);
          kids.push(dnaVizBase(h, 'ut' + i, t, cx, mid - 32, sm, pal, false));
          kids.push(dnaVizBase(h, 'ul' + i, lo, cx, mid + 32, sm, pal, false));
          ptTop.push([cx - half, mid - 35], [cx + half, mid - 35]);
          ptLow.push([cx - half, mid + 35], [cx + half, mid + 35]);
        }
      }
      kids.push(dnaVizLine(h, 'rt' + r, ptTop, pal.line, 5));
      kids.push(dnaVizLine(h, 'rl' + r, ptLow, pal.line, 5));
      kids.push(dnaVizLine(h, 'n1' + r, ptNew1, pal.newEdge, 4, true));
      kids.push(dnaVizLine(h, 'n2' + r, ptNew2, pal.newEdge, 4, true));
      if (anyOpen) { kids.push(dnaVizLabel(h, 'l1' + r, 4, mid - 37, dnaVizT('copy1', 'Copy 1'), pal, 'start', 800)); kids.push(dnaVizLabel(h, 'l2' + r, 4, mid + 47, dnaVizT('copy2', 'Copy 2'), pal, 'start', 800)); }
      else kids.push(dnaVizLabel(h, 'l0' + r, 4, mid + 5, dnaVizT('parent', 'Parent'), pal, 'start', 800));
      if (anyOpen && anyClosed) {
        var fx = left + (m.step - a) * DNA_VIZ_COL, rightRoom = W - fx > 150;
        kids.push(h('path', { key: 'fk' + r, d: 'M' + (fx + 2) + ' ' + (mid - 37) + ' L' + (fx + 12) + ' ' + (mid - 52) + ' L' + (fx - 8) + ' ' + (mid - 52) + ' Z', fill: pal.newEdge }));
        if (W - fx > 74) kids.push(dnaVizLabel(h, 'fl' + r, fx + 16, mid - 54, rightRoom ? dnaVizT('helicase_here', 'Helicase opens here') : dnaVizT('helicase', 'Helicase'), pal, 'start', 800));
      }
    }
    return dnaVizSvg(h, W, H, label, Math.round(W * 1.25), kids, pal);
  }
  function dnaVizTranscriptionSvg(h, m, chunk, pal, label) {
    var n = Math.max(1, m.n), rows = Math.ceil(n / Math.max(1, chunk)), C = Math.ceil(n / rows);
    // A row with opened DNA needs room for the lifted coding strand; the row holding RNA polymerase needs its label.
    var left = 78, W = left + C * DNA_VIZ_COL + 12, rowTop = [], H = 0;
    for (var rr = 0; rr < rows; rr++) {
      rowTop.push(H);
      H += (rr * C < m.step ? 136 : 86) + (m.step >= rr * C && m.step < Math.min(m.n, rr * C + C) ? 30 : 10);
    }
    var kids = [], half = DNA_VIZ_COL / 2;
    for (var r = 0; r < rows; r++) {
      var a = r * C, b = Math.min(m.n, a + C), yLift = rowTop[r] + 16, yR = a < m.step ? yLift + 50 : rowTop[r] + 16, yT = yR + 70;
      var ptCode = [], ptTemp = [], ptRna = [];
      for (var i = a; i < b; i++) {
        var cx = left + (i - a) * DNA_VIZ_COL + half, open = i < m.step, tb = m.template[i];
        var upper = open ? m.rna[i] : m.coding[i];
        var seam = yT - 3 - dnaVizBarLen(tb);
        kids.push(dnaVizBase(h, 'tp' + i, tb, cx, yT - 3, seam, pal, false));
        if (open) {
          kids.push(dnaVizBase(h, 'rn' + i, upper, cx, yR + 3, seam, pal, true, i === m.step - 1 ? 'dna-viz-pop' : ''));
          kids.push(dnaVizBase(h, 'cd' + i, m.coding[i], cx, yLift + 3, yLift + 3 + dnaVizBarLen(m.coding[i]), pal, false));
          ptCode.push([cx - half, yLift], [cx + half, yLift]);
          ptRna.push([cx - half + 3, yR], [cx + half - 3, yR]);
        } else {
          kids.push(dnaVizBase(h, 'cd' + i, upper, cx, yR + 3, seam, pal, false));
          ptCode.push([cx - half, yR], [cx + half, yR]);
        }
        ptTemp.push([cx - half, yT], [cx + half, yT]);
      }
      kids.push(dnaVizLine(h, 'lc' + r, ptCode, pal.line, 5));
      kids.push(dnaVizLine(h, 'lt' + r, ptTemp, pal.line, 5));
      kids.push(dnaVizLine(h, 'lr' + r, ptRna, pal.newEdge, 4, true));
      var firstOpen = a < m.step;
      kids.push(dnaVizLabel(h, 'xc' + r, 4, (firstOpen ? yLift : yR) + 4, dnaVizT('coding', 'Coding'), pal, 'start', 800));
      if (firstOpen) kids.push(dnaVizLabel(h, 'xr' + r, 4, yR + 22, dnaVizT('mrna', 'mRNA'), pal, 'start', 800));
      kids.push(dnaVizLabel(h, 'xt' + r, 4, yT + 4, dnaVizT('template', 'Template'), pal, 'start', 800));
      if (m.step >= a && m.step < b) {
        var px = left + (m.step - a) * DNA_VIZ_COL + half;
        kids.push(h('rect', { key: 'pol' + r, x: px - half - 4, y: yR - 8, width: DNA_VIZ_COL + 8, height: yT - yR + 16, rx: 10, fill: 'none', stroke: pal.riboEdge, strokeWidth: 3 }));
        var room = W - px > 130, lx = room ? px - half - 4 : px + half + 4;
        kids.push(dnaVizLabel(h, 'poll' + r, Math.max(4, lx), yT + 24, dnaVizT('rnap', 'RNA polymerase'), pal, room ? 'start' : 'end', 800));
      }
    }
    return dnaVizSvg(h, W, H, label, Math.round(W * 1.25), kids, pal);
  }
  function dnaVizRibosomeSvg(h, m, pal, label) {
    var W = 350, H = 190, kids = [], center = 2, boxW = 58, gap = 6, x0 = 18, yBox = 120;
    var cxOf = function(slot) { return x0 + slot * (boxW + gap) + boxW / 2; };
    var rc = cxOf(center), released = m.finished;
    // mRNA strand line under the codons
    kids.push(h('line', { key: 'mr', x1: 6, y1: yBox + 32, x2: W - 6, y2: yBox + 32, stroke: pal.line, strokeWidth: 4, strokeLinecap: 'round' }));
    kids.push(dnaVizLabel(h, 'm5', 6, yBox + 52, '5′ ' + dnaVizT('mrna', 'mRNA'), pal));
    kids.push(dnaVizLabel(h, 'm3', W - 6, yBox + 52, '3′', pal, 'end'));
    for (var slot = 0; slot < 5; slot++) {
      var idx = m.step - center + slot;
      if (idx < 0 || idx >= m.n) continue;
      var e = m.list[idx], bx = x0 + slot * (boxW + gap), isNow = idx === m.step, isPast = idx < m.step, isStop = e.aa === 'Stop';
      kids.push(h('g', { key: 'cd' + idx, 'data-viz-codon': e.codon, 'data-viz-codon-state': isNow ? 'reading' : isPast ? 'read' : 'waiting' },
        h('rect', { x: bx, y: yBox, width: boxW, height: 28, rx: 6, fill: isPast ? pal.past : pal.bg, stroke: isStop ? pal.stopEdge : pal.line, strokeWidth: isNow ? 3 : 1.5, strokeDasharray: isStop ? '5 3' : null }),
        h('text', { x: bx + boxW / 2, y: yBox + 19, textAnchor: 'middle', fontSize: 14, fontWeight: 800, fontFamily: 'ui-monospace, Menlo, Consolas, monospace', fill: isPast ? pal.pastInk : pal.ink }, e.codon),
        isStop && !isNow ? h('text', { x: bx + boxW / 2, y: yBox + 52, textAnchor: 'middle', fontSize: 14, fontWeight: 800, fill: pal.soft, fontFamily: 'system-ui, sans-serif' }, dnaVizT('stop', 'STOP')) : null
      ));
    }
    if (m.step - center > 0) kids.push(dnaVizLabel(h, 'mlx', 6, yBox + 19, '…', pal));
    // Ribosome: two subunits around the codon being read (schematic). Released = the subunits separate.
    var drop = released ? 12 : 0;
    kids.push(h('path', { key: 'lg', d: 'M' + (rc - 52) + ' ' + (yBox - 4 - drop) + ' C' + (rc - 52) + ' ' + (yBox - 62 - drop) + ' ' + (rc + 52) + ' ' + (yBox - 62 - drop) + ' ' + (rc + 52) + ' ' + (yBox - 4 - drop) + ' Z', fill: pal.ribo, fillOpacity: pal.hc ? 1 : 0.85, stroke: pal.riboEdge, strokeWidth: 2.5 }));
    kids.push(h('rect', { key: 'sm', x: rc - 42, y: yBox + 34 + drop, width: 84, height: 20, rx: 9, fill: pal.ribo, fillOpacity: pal.hc ? 1 : 0.85, stroke: pal.riboEdge, strokeWidth: 2.5 }));
    kids.push(h('text', { key: 'rl', x: rc, y: yBox - 20 - drop, textAnchor: 'middle', fontSize: 14, fontWeight: 800, fill: pal.hc ? '#ffffff' : '#0f172a', fontFamily: 'system-ui, sans-serif' }, released ? dnaVizT('released', 'Released') : dnaVizT('ribosome', 'Ribosome')));
    // Amino-acid chain: newest bead sits on top of the ribosome, older beads trail to the left.
    var show = m.chain.slice(-5), more = m.chain.length - show.length, beadY = 30;
    for (var bi = 0; bi < show.length; bi++) {
      var fromEnd = show.length - 1 - bi, bxx = rc - fromEnd * 42;
      if (bi > 0) kids.push(h('line', { key: 'pb' + bi, x1: bxx - 42 + 18, y1: beadY, x2: bxx - 18, y2: beadY, stroke: pal.line, strokeWidth: 3 }));
      kids.push(h('g', { key: 'bd' + (more + bi), 'data-viz-aa': show[bi], className: fromEnd === 0 && !released ? 'dna-viz-pop' : null },
        h('circle', { cx: bxx, cy: beadY, r: 18, fill: pal.bead, stroke: pal.beadEdge, strokeWidth: 2 }),
        h('text', { x: bxx, y: beadY + 5, textAnchor: 'middle', fontSize: 14, fontWeight: 800, fill: '#0f172a', fontFamily: 'system-ui, sans-serif' }, show[bi])));
    }
    if (show.length && !released) kids.push(h('line', { key: 'tether', x1: rc, y1: beadY + 18, x2: rc, y2: yBox - 46, stroke: pal.line, strokeWidth: 3 }));
    if (more > 0) kids.push(dnaVizLabel(h, 'more', Math.max(4, rc - (show.length - 1) * 42 - 26), beadY + 5, '+' + more, pal, 'end', 800));
    if (!show.length) kids.push(dnaVizLabel(h, 'empty', rc, beadY + 5, m.n ? dnaVizT('chain_empty', 'Chain starts with the first codon') : dnaVizT('no_aug', 'Pick a frame with AUG'), pal, 'middle'));
    return dnaVizSvg(h, W, H, label, 540, kids, pal);
  }
  var DNA_VIZ_CSS = '@keyframes dnaVizPop{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}[data-dna-fig] .dna-viz-pop{animation:dnaVizPop .45s ease-out both;transform-box:fill-box}@media (prefers-reduced-motion: reduce){[data-dna-fig] .dna-viz-pop{animation:none}}';
  // Phone (<640 px) gets short rows so letters stay >= 12 px; wider screens get one long row.
  function dnaVizFigure(h, kind, phoneSvg, wideSvg, caption, extra) {
    return h('figure', { 'data-dna-fig': kind, className: 'm-0 space-y-2' },
      h('style', null, DNA_VIZ_CSS),
      wideSvg ? h('div', { className: 'sm:hidden' }, phoneSvg) : phoneSvg,
      wideSvg ? h('div', { className: 'hidden sm:block' }, wideSvg) : null,
      extra || null,
      caption ? h('figcaption', { className: 'text-xs leading-relaxed text-slate-700' }, caption) : null
    );
  }
  var DnaVisuals1129 = _deepFreeze({
    clean: dnaVizClean, pairs: dnaVizPairs, replication: dnaVizReplication, transcription: dnaVizTranscription,
    ribosome: dnaVizRibosome, barPath: dnaVizBarPath, barLen: dnaVizBarLen, bonds: dnaVizBonds, theme: dnaVizTheme, MAX: DNA_VIZ_MAX
  });
  try { window.__DnaVisuals1129 = DnaVisuals1129; } catch (e) {}

  var DnaLabPure = _deepFreeze({
    CODON_TABLE: CODON_TABLE,
    AA_PROPS: AA_PROPS,
    BASE_COMPLEMENT: BASE_COMPLEMENT,
    DNA_TO_RNA: DNA_TO_RNA,
    CODING_TO_RNA: CODING_TO_RNA,
    RNA_BASES: DNA_RNA_BASES,
    ALL_CODONS: DNA_ALL_CODONS,
    DEGENERACY_FORECASTS: DEGENERACY_FORECASTS,
    HWE_FORECASTS: HWE_FORECASTS,
    complementDNA: pureComplementDNA,
    transcribeCoding: pureTranscribeCoding,
    translateMRNA: pureTranslateMRNA,
    isTransition: pureIsTransition,
    classifyPointMutation: pureClassifyPointMutation,
    analyzeCodonDegeneracy: analyzeCodonDegeneracy,
    geneticCodeDegeneracySummary: geneticCodeDegeneracySummary,
    simulateHardyWeinberg: simulateHardyWeinberg,
    offlineGeneticsCoach: offlineGeneticsCoach,
    normalizeSafetyText: normalizeDnaSafetyText,
    screenSafety: screenDnaSafety,
    sanitizeStudentText: sanitizeDnaStudentText,
    fenceStudentInput: fenceDnaStudentInput,
    isSafeKey: _isSafeKey,
    safeOwnGet: _safeOwnGet,
    safeCopy: _safeCopy,
    safeMerge: _safeMerge,
    isGlobalMuted: _dnaIsGlobalMuted
  });
  try { window.__DnaLabPure = DnaLabPure; } catch (e) {}

  window.StemLab.registerTool('dnaLab', {
    icon: '\uD83E\uDDEC',
    label: 'DNA Lab',
    desc: 'Build, replicate, transcribe, translate, mutate, CRISPR-edit, forensics & more.',
    color: 'fuchsia',
    category: 'biology',
    _engine: DnaLabPure,
    _visuals: DnaVisuals1129,
    questHooks: [
      { id: 'transcribe', label: 'Transcribe DNA to mRNA', icon: '\uD83E\uDDEC', check: function(d) { return !!(d.mRNA && d.mRNA.length > 0); }, progress: function(d) { return d.mRNA ? 'Done!' : 'Not yet'; } },
      { id: 'translate', label: 'Translate mRNA to protein', icon: '\uD83E\uDDAA', check: function(d) { return (d.protein || []).length >= 1; }, progress: function(d) { return (d.protein || []).length >= 1 ? 'Translated!' : 'Not yet'; } },
      { id: 'mutate', label: 'Create a DNA mutation and observe the effect', icon: '\u26A0\uFE0F', check: function(d) { return !!(d.mutationApplied || (Array.isArray(d.mutationLog) && d.mutationLog.length)); }, progress: function(d) { return (d.mutationApplied || (Array.isArray(d.mutationLog) && d.mutationLog.length)) ? 'Mutated!' : 'Try mutating'; } },
      { id: 'explore_3_tabs', label: 'Explore 3 DNA lab modes', icon: '\uD83D\uDD2C', check: function(d) { return Object.keys(_safeMerge(d && d.tabsViewed, d && d.visitedTabs)).length >= 3; }, progress: function(d) { return Object.keys(_safeMerge(d && d.tabsViewed, d && d.visitedTabs)).length + '/3 modes'; } },
      { id: 'guided_investigation', label: 'Complete the guided DNA investigation', icon: '\uD83E\uDDEC', check: function(d) { return !!d.guidedComplete; }, progress: function(d) { return d.guidedComplete ? 'Complete!' : Math.min(DNA_GUIDED_STEPS.length, (d.guidedStep || 0) + (d.guidedStarted ? 1 : 0)) + '/' + DNA_GUIDED_STEPS.length + ' checkpoints'; } }
    ],
    ready: true,

    render: function(ctx) {
      __alloDnaCtx = ctx;
      var React = ctx.React;
      var h = React.createElement;
      var labToolData = ctx.toolData;
      var setLabToolData = ctx.setToolData;
      var t = ctx.t;
      var addToast = ctx.addToast;
      var announceToSR = ctx.announceToSR;
      var a11yClick = ctx.a11yClick;
      var canvasNarrate = ctx.canvasNarrate;
      var awardStemXP = ctx.awardXP;
      var getStemXP = ctx.getXP;
      var setStemLabTool = ctx.setStemLabTool;
      var setToolSnapshots = ctx.setToolSnapshots;
      var toolSnapshots = ctx.toolSnapshots;
      var stemCelebrate = ctx.celebrate;
      var stemBeep = ctx.beep;
      var rawCallGemini = ctx.callGemini;
      var callTTS = ctx.callTTS;
      var gradeLevel = ctx.gradeLevel;
      var activeProfileId = ctx.activeProfileId != null
        ? String(ctx.activeProfileId)
        : (typeof window !== 'undefined' && window.__alloActiveProfileId != null ? String(window.__alloActiveProfileId) : 'default');
      function _dnaAiUsable() {
        if (ctx.aiAvailable === false || ctx.aiHintsEnabled === false) return false;
        if (typeof rawCallGemini !== 'function') return false;
        if (rawCallGemini._alloQrBlocked) return false;
        if (typeof window !== 'undefined') {
          if (window.__alloStudentAiDisabled || window.__alloAiSecretsLocked || window.__alloOfflineOnly) return false;
          if (typeof window.__alloAiUsable === 'function') {
            try {
              if (!window.__alloAiUsable('text', rawCallGemini)) return false;
            } catch (e) {
              return false; // fail-closed on throw
            }
          }
        }
        return true;
      }
      var dnaAiAllowed = _dnaAiUsable();
      var _dnaMountedRef = React.useRef(true);
      var _dnaStopTTSRef = React.useRef(ctx.stopTTS);
      _dnaStopTTSRef.current = ctx.stopTTS;
      var _dnaSetDataRef = React.useRef(setLabToolData);
      _dnaSetDataRef.current = setLabToolData;
      var _dnaAiSeqRef = React.useRef({ explain: 0, protein: 0 });
      var _dnaSafetyFiredRef = React.useRef({ profile: null, keys: Object.create(null) });
      var _dnaXpCreditedRef = React.useRef({ profile: null, keys: Object.create(null) });
      var _dnaChallengeInstanceRef = React.useRef(0);
      var _dnaBattleSessionRef = React.useRef(0);
      var _dnaGuidedRunRef = React.useRef(0);
      function consumeDnaXpEligibility(dedupKey) {
        if (_dnaXpCreditedRef.current.profile !== activeProfileId) {
          _dnaXpCreditedRef.current = { profile: activeProfileId, keys: Object.create(null) };
        }
        var key = String(dedupKey || '');
        if (!_isSafeKey(key)) key = 'xp_' + key;
        _dnaXpCreditedRef.current.keys[key] = true;
      }
      function awardDnaXP(dedupKey, amount, reason) {
        if (_dnaXpCreditedRef.current.profile !== activeProfileId) {
          _dnaXpCreditedRef.current = { profile: activeProfileId, keys: Object.create(null) };
        }
        var key = String(dedupKey || '');
        if (!_isSafeKey(key)) key = 'xp_' + key;
        if (_dnaXpCreditedRef.current.keys[key]) return false;
        _dnaXpCreditedRef.current.keys[key] = true;
        if (typeof awardStemXP === 'function') awardStemXP('dnaLab', amount, reason);
        return true;
      }
      function safeCallDnaTTS(text, lang, rate, opts) {
        if (_dnaIsGlobalMuted() || typeof callTTS !== 'function') return;
        try { callTTS(text, lang, rate, opts); } catch (e) {}
      }
      var dnaCleanupRef = React.useRef(null);
      if (!dnaCleanupRef.current) dnaCleanupRef.current = {};
      var dnaCleanup = dnaCleanupRef.current;
      var dnaCompletionRef = React.useRef({});
      var dnaMsPickLockRef = React.useRef(false);
      var dnaMsFocusRef = React.useRef(null);
      var dnaQuizRef = React.useRef({ alive: true, serial: 0, owners: {}, pending: {}, focus: null, challengeCheck: false, battleAttack: false });
      var dnaQuizDataRef = React.useRef(null);
      var dnaQuizTabRef = React.useRef(null);
      var dnaReferenceFocusRef = React.useRef(null);
      var dnaEvidenceFocusRef = React.useRef(null);
      var dnaEvidenceReturnRef = React.useRef(null);
      var dnaScenarioFocusRef = React.useRef(null);
      var dnaScenarioActionRef = React.useRef({ run: false, save: false });
      var dnaCrisprRef = React.useRef({ busy: false, focus: null, legacyAttempt: null, latest: null });
      var dnaCheckpointActionRef = React.useRef({ save: false });
      var dnaTranscriptionRef = React.useRef({ busy: false, running: false, active: false, legacyAttempt: null, latest: null, reward: null });
      var dnaReplicationRef = React.useRef({ busy: false, running: false, active: false, legacySequence: null, latest: null, reward: null });
      var dnaForensicRef = React.useRef({ alive: true, serial: 0, attempt: 0, request: null, submitted: false, focus: null });
      var prefersReducedMotion = typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var reducedMotion = prefersReducedMotion;
      var _dnaRmTick = React.useState(0);
      var _dnaCvdState = React.useState(false);
      var dnaCvdSafe = _dnaCvdState[0];
      var setDnaCvdSafe = _dnaCvdState[1];
      var activeBaseColors = dnaCvdSafe ? BASE_COLORS_CVD : BASE_COLORS;
      var activeBaseTextColors = dnaCvdSafe ? BASE_TEXT_COLORS_CVD : BASE_TEXT_COLORS;
      React.useEffect(function() {
        if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
        var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
        var onRm = function() { _dnaRmTick[1](function(n) { return n + 1; }); };
        if (typeof mq.addEventListener === 'function') mq.addEventListener('change', onRm); else if (typeof mq.addListener === 'function') mq.addListener(onRm);
        return function() { if (typeof mq.removeEventListener === 'function') mq.removeEventListener('change', onRm); else if (typeof mq.removeListener === 'function') mq.removeListener(onRm); };
      }, []);

      React.useEffect(function() {
        _dnaMountedRef.current = true;
        return function() {
          _dnaMountedRef.current = false;
          _dnaAiSeqRef.current.explain++;
          _dnaAiSeqRef.current.protein++;
          Object.keys(dnaCleanup).forEach(function(key) {
            if (typeof dnaCleanup[key] === 'function') dnaCleanup[key]();
            dnaCleanup[key] = null;
          });
          if (typeof _dnaStopTTSRef.current === 'function') {
            try { _dnaStopTTSRef.current(); } catch (e1) {}
          }
          if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') {
            try { window.speechSynthesis.cancel(); } catch (e2) {}
          }
        };
      }, []);

      function isDnaHighContrast() {
        try {
          if (typeof document !== 'undefined') {
            var de = document.documentElement, bd = document.body;
            if ((de && de.classList && de.classList.contains('theme-contrast')) || (bd && bd.classList && bd.classList.contains('theme-contrast'))) return true;
          }
          if (typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(forced-colors: active)').matches) return true;
        } catch (e) {}
        return false;
      }

      function dnaSafeEllipse(ctx, x, y, rx, ry, rot, startA, endA) {
        if (typeof ctx.ellipse === 'function') {
          ctx.ellipse(x, y, Math.max(0.5, rx), Math.max(0.5, ry), rot, startA, endA);
          return;
        }
        ctx.arc(x, y, Math.max(0.5, (rx + ry) * 0.5), startA, endA);
      }

      function dnaSafeRoundRect(ctx, x, y, w, h, r) {
        var rad = Math.max(0, Math.min(Number(r) || 0, Math.abs(w) / 2, Math.abs(h) / 2));
        if (typeof ctx.roundRect === 'function') {
          ctx.roundRect(x, y, w, h, rad);
          return;
        }
        ctx.moveTo(x + rad, y);
        ctx.lineTo(x + w - rad, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
        ctx.lineTo(x + w, y + h - rad);
        ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
        ctx.lineTo(x + rad, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
        ctx.lineTo(x, y + rad);
        ctx.quadraticCurveTo(x, y, x + rad, y);
        ctx.closePath();
      }

      function sizeDnaCanvas(cv, ctx2d) {
        var rect = typeof cv.getBoundingClientRect === 'function' ? cv.getBoundingClientRect() : { width: 0, height: 0 };
        var cssWidth = Math.max(1, Math.round(cv.offsetWidth || rect.width || 1));
        var cssHeight = Math.max(1, Math.round(cv.offsetHeight || rect.height || 1));
        var dpr = Math.max(1, Math.min(3, (typeof window !== 'undefined' && window.devicePixelRatio) || 1));
        var pixelWidth = Math.round(cssWidth * dpr);
        var pixelHeight = Math.round(cssHeight * dpr);
        var resized = cv.width !== pixelWidth || cv.height !== pixelHeight;
        if (resized) {
          cv.width = pixelWidth;
          cv.height = pixelHeight;
        }
        if (typeof ctx2d.setTransform === 'function') ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
        else if (resized && typeof ctx2d.scale === 'function') ctx2d.scale(dpr, dpr);
        return { width: cssWidth, height: cssHeight };
      }

      function createDnaCanvasLoop(cv, drawFrame) {
        var frameId = null;
        var stopped = false;
        var inViewport = true;
        function isHidden() { return typeof document !== 'undefined' && document.hidden; }
        function next(shouldContinue) {
          if (stopped || !shouldContinue || prefersReducedMotion || isHidden() || !inViewport || frameId != null) return;
          frameId = requestAnimationFrame(function() {
            frameId = null;
            drawFrame();
          });
        }
        function onVisibilityChange() {
          if (stopped) return;
          if (isHidden()) {
            if (frameId != null) cancelAnimationFrame(frameId);
            frameId = null;
          } else if (cv.isConnected) {
            drawFrame();
          }
        }
        function onIntersection(entries) {
          if (stopped || !entries || !entries.length) return;
          var nextInViewport = !!entries[0].isIntersecting;
          if (nextInViewport === inViewport) return;
          inViewport = nextInViewport;
          if (!inViewport) {
            if (frameId != null) cancelAnimationFrame(frameId);
            frameId = null;
          } else if (!isHidden() && cv.isConnected) {
            drawFrame();
          }
        }
        var resizeObserver = typeof window !== 'undefined' && typeof window.ResizeObserver === 'function'
          ? new window.ResizeObserver(function() { if (!stopped && !isHidden() && cv.isConnected) drawFrame(); })
          : null;
        var intersectionObserver = typeof window !== 'undefined' && typeof window.IntersectionObserver === 'function'
          ? new window.IntersectionObserver(onIntersection, { threshold: 0 })
          : null;
        if (typeof document !== 'undefined') document.addEventListener('visibilitychange', onVisibilityChange);
        if (resizeObserver) resizeObserver.observe(cv);
        if (intersectionObserver) intersectionObserver.observe(cv);
        return {
          next: next,
          stop: function() {
            stopped = true;
            if (frameId != null) cancelAnimationFrame(frameId);
            frameId = null;
            if (resizeObserver) resizeObserver.disconnect();
            if (intersectionObserver) intersectionObserver.disconnect();
            if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', onVisibilityChange);
          }
        };
      }

      var d = (labToolData && labToolData.dnaLab && typeof labToolData.dnaLab === 'object' && !Array.isArray(labToolData.dnaLab)) ? labToolData.dnaLab : {};
      var upd = function(key, val) {
        if (!_isSafeKey(key)) return;
        var setter = _dnaSetDataRef.current;
        if (typeof setter !== 'function') return;
        setter(function(prev) {
          var patch = {};
          patch[key] = val;
          return _safeMerge(prev, { dnaLab: _safeMerge(prev && prev.dnaLab, patch) });
        });
      };
      var updMulti = function(obj) {
        var setter = _dnaSetDataRef.current;
        if (typeof setter !== 'function') return;
        setter(function(prev) {
          return _safeMerge(prev, { dnaLab: _safeMerge(prev && prev.dnaLab, obj) });
        });
      };

      React.useEffect(function() {
        if (!d.msAnswered) dnaMsPickLockRef.current = false;
      }, [d.msIdx, d.msSeed, d.msAnswered]);
      React.useEffect(function() {
        var targetId = dnaMsFocusRef.current;
        dnaMsFocusRef.current = null;
        if (targetId && typeof document !== 'undefined') {
          var target = document.getElementById(targetId);
          if (target) target.focus();
        }
      });

      React.useEffect(function() {
        var job = dnaReferenceFocusRef.current;
        dnaReferenceFocusRef.current = null;
        if (!job || typeof document === 'undefined' || (((labToolData && labToolData.dna) || {}).expSection || null) !== job.section) return;
        var active = document.activeElement;
        if (active !== job.origin && (job.origin.isConnected || active !== document.body)) return;
        var target = document.getElementById(job.id);
        var library = target && target.closest('details.dna-reference-library');
        if (target && library && library.open) target.focus();
      });

      // A user-owned evidence handoff moves into the opened report after commit.
      // Saved reports and background updates never create a focus request.
      React.useEffect(function() {
        var job = dnaEvidenceFocusRef.current;
        dnaEvidenceFocusRef.current = null;
        if (!job || typeof document === 'undefined' || !d.dnaReportOpen || (d.tab || 'build') !== job.tab) return;
        var active = document.activeElement;
        if (active !== job.origin && (job.origin.isConnected || active !== document.body)) return;
        var target = document.getElementById('dna-evidence-mode-title');
        if (target) target.focus();
      });
      function queueDnaEvidenceFocus(event) {
        var origin = event && event.currentTarget;
        if (typeof document === 'undefined' || !origin || document.activeElement !== origin) return;
        dnaEvidenceFocusRef.current = { origin: origin, tab: tab };
        dnaEvidenceReturnRef.current = { id: origin.id, tab: tab, source: origin.id === 'dna-use-frame-evidence' ? 'frame' : 'codon' };
      }
      function returnToDnaEvidence(event) {
        var job = dnaEvidenceReturnRef.current;
        if (!job || job.tab !== tab || typeof document === 'undefined' || document.activeElement !== event.currentTarget) return;
        var target = document.getElementById(job.id);
        if (target) target.focus();
      }

      // Transfer focus only for a learner-owned action, after its new content exists.
      React.useEffect(function() {
        dnaScenarioActionRef.current.save = false;
        if (!d.dnaScenarioRun || (d.dnaScenarioPlan && d.dnaScenarioPlan.sequenceAfter !== d.dnaSequence)) dnaScenarioActionRef.current.run = false;
        var job = dnaScenarioFocusRef.current;
        dnaScenarioFocusRef.current = null;
        if (!job || typeof document === 'undefined' || (d.tab || 'build') !== job.tab) return;
        var active = document.activeElement;
        // Native disabling can send focus to body while keeping the origin mounted.
        if (active !== job.origin && (active !== document.body || (job.origin.isConnected && !job.origin.disabled))) return;
        if (job.id === 'dna-scenario-result-title' && !d.dnaScenarioRun) return;
        if (job.id === 'dna-evidence-mode-title' && !d.dnaReportOpen) return;
        var target = document.getElementById(job.id);
        if (target && !target.disabled) target.focus();
      });
      function queueDnaScenarioFocus(event, id, expectedTab) {
        var origin = event && event.currentTarget;
        if (typeof document === 'undefined' || !origin || document.activeElement !== origin) return;
        dnaScenarioFocusRef.current = { origin: origin, id: id, tab: expectedTab };
      }
      function openDnaScenarioEvidence(event) {
        if (!dnaScenarioRun) return;
        queueDnaScenarioFocus(event, 'dna-evidence-mode-title', tab);
        upd('dnaReportOpen', true);
      }
      function returnToDnaScenario(event) {
        if (!dnaScenarioRun || typeof document === 'undefined' || document.activeElement !== event.currentTarget) return;
        var target = document.getElementById('dna-scenario-revision-title');
        if (target) target.focus();
      }

      // Selection-only radio groups share keyboard navigation; scored answer
      // buttons deliberately keep native button behavior instead.
      function navigateDnaRadio(event) {
        if (event.altKey || event.ctrlKey || event.metaKey || event.isComposing || (event.nativeEvent && event.nativeEvent.isComposing) || event.keyCode === 229 || (event.nativeEvent && event.nativeEvent.keyCode === 229)) return;
        var key = event.key;
        if (['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'Home', 'End'].indexOf(key) < 0) return;
        var group = event.currentTarget.closest('[role="radiogroup"]');
        if (!group) return;
        var radios = Array.prototype.filter.call(group.querySelectorAll('[role="radio"]'), function(radio) {
          return radio.closest('[role="radiogroup"]') === group && !radio.disabled && radio.getAttribute('aria-disabled') !== 'true';
        });
        var index = radios.indexOf(event.currentTarget);
        if (index < 0 || !radios.length) return;
        event.preventDefault();
        var nextIndex = key === 'Home' ? 0 : key === 'End' ? radios.length - 1
          : (index + (key === 'ArrowRight' || key === 'ArrowDown' ? 1 : -1) + radios.length) % radios.length;
        radios[nextIndex].focus();
        if (radios[nextIndex] !== event.currentTarget || radios[nextIndex].getAttribute('aria-checked') !== 'true') radios[nextIndex].click();
      }

      // ═══ GRADE BAND HELPER ═══
      var GRADE_BANDS = ['K-2', '3-5', '6-8', '9-12'];
      function getGradeBand() {
        var ov = d.dnaGradeOverride;
        if (ov && GRADE_BANDS.indexOf(ov) >= 0) return ov;
        var gl = (gradeLevel || '5th Grade').toLowerCase();
        if (/k|1st|2nd|pre/.test(gl)) return 'K-2';
        if (/3rd|4th|5th/.test(gl)) return '3-5';
        if (/6th|7th|8th/.test(gl)) return '6-8';
        if (/9th|10|11|12|high/.test(gl)) return '9-12';
        return '3-5';
      }
      var gradeBand = getGradeBand();
      function gradeText(k2, g35, g68, g912) { return gradeBand === 'K-2' ? k2 : gradeBand === '3-5' ? g35 : gradeBand === '6-8' ? g68 : g912; }

      // ═══ STATE EXTRACTION ═══
      var dnaFocusMode = d.dnaFocusMode === true;
      var dnaFocusToolIds = ['build', 'replicate', 'transcribe', 'translate', 'mutate'];
      var requestedTab = d.tab || 'build';
      var tab = dnaFocusMode && dnaFocusToolIds.indexOf(requestedTab) < 0 ? 'build' : requestedTab;
      dnaQuizDataRef.current = d;
      dnaQuizTabRef.current = tab;
      var visibleDnaSubtools = SUBTOOLS.filter(function(tb) { return !dnaFocusMode || dnaFocusToolIds.indexOf(tb.id) >= 0; });
      var dnaModeToolCount = dnaFocusMode ? dnaFocusToolIds.length : SUBTOOLS.length;
      var dnaSeq = typeof d.dnaSequence === 'string' ? d.dnaSequence : 'ATGCGTACCTGAAACTGA';
      var dnaExperimentHistory = Array.isArray(d.dnaExperimentHistory) ? d.dnaExperimentHistory : [];
      var dnaCompareLeftId = typeof d.dnaCompareLeft === 'string' ? d.dnaCompareLeft : '';
      var dnaCompareRightId = typeof d.dnaCompareRight === 'string' ? d.dnaCompareRight : '';
      var dnaCompareReflection = d.dnaCompareReflection || '';
      var dnaCheckpointFeedback = typeof d.dnaCheckpointFeedback === 'string' ? d.dnaCheckpointFeedback : '';
      // Normalize presentation without modifying legacy saved work on mount.
      if (!dnaExperimentHistory.some(function(entry) { return entry && entry.id === dnaCompareLeftId; })) dnaCompareLeftId = '';
      if (!dnaExperimentHistory.some(function(entry) { return entry && entry.id === dnaCompareRightId; })) dnaCompareRightId = '';
      React.useEffect(function() { dnaCheckpointActionRef.current.save = false; });

      // ── 3D helix (opt-in; the 2D ladder stays the floor) ──
      var dnaShowGl = d.showHelix3d === true;
      var dnaDefaultCamera = { rotX: -6, rotY: -28, scale: 1, upright: false };
      var dnaRot = d.helix3dRot || dnaDefaultCamera;
      function setDnaCamera(patch) {
        upd('helix3dRot', _safeMerge(dnaRot, patch));
      }
      function changeDnaView(next) {
        if (next === dnaShowGl) return;
        upd('showHelix3d', next);
        announceToSR(next
          ? 'Switched to the 3D double helix. Turn it to see the major and minor grooves.'
          : 'Switched to the flat ladder view.');
      }
      function dnaViewButton(useGl, label) {
        var selected = dnaShowGl === useGl;
        return h('button', {
          type: 'button', 'aria-pressed': selected,
          // The existing toggle hook identifies the action for leaving this view.
          'data-dna-view': selected ? undefined : (dnaShowGl ? '3d' : '2d'),
          onClick: function() { changeDnaView(useGl); }
        }, label);
      }
      function dnaZoom(factor) {
        setDnaCamera({ scale: Math.max(.55, Math.min(4, (dnaRot.scale || 1) * factor)) });
      }
      function dnaCameraKey(e) {
        if (e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return;
        if (e.key === 'ArrowLeft') setDnaCamera({rotY:dnaRot.rotY - 15});
        else if (e.key === 'ArrowRight') setDnaCamera({rotY:dnaRot.rotY + 15});
        else if (e.key === 'ArrowUp') setDnaCamera({rotX:Math.max(-88,dnaRot.rotX - 10)});
        else if (e.key === 'ArrowDown') setDnaCamera({rotX:Math.min(88,dnaRot.rotX + 10)});
        else if (e.key === '+' || e.key === '=') dnaZoom(1.2);
        else if (e.key === '-') dnaZoom(1/1.2);
        else if (e.key === '0' || e.key === 'Home') setDnaCamera(dnaDefaultCamera);
        else return;
        e.preventDefault();
        e.stopPropagation();
      }
      function dragDnaCamera(e) {
        var node = e.currentTarget;
        if (!node.hasPointerCapture(e.pointerId) || !node._dnaDrag) return;
        var drag = node._dnaDrag;
        var pitch = e.pointerType === 'touch' ? 0 : (e.clientY - drag.y) * .32;
        drag.pose = {rotY:drag.az + (e.clientX - drag.x) * .4,
          rotX:Math.max(-88,Math.min(88,drag.el + pitch))};
        DnaGL.preview(drag.pose);
      }
      function finishDnaCamera(e) {
        var drag = e.currentTarget._dnaDrag;
        if (!drag || drag.id !== e.pointerId) return;
        e.currentTarget._dnaDrag = null;
        if (drag.pose) setDnaCamera(drag.pose);
      }
      var dnaGlAlt = 'Right-handed B-form DNA double helix, '
        + dnaSeq.length + ' base pairs, about ' + DNA_BP_PER_TURN
        + ' pairs per turn, with a wide major groove and a narrow minor groove.';

      // Saved state is INPUT: `||` is a NULL guard, not a TYPE guard.
      var mRNA = typeof d.mRNA === 'string' ? d.mRNA : '';
      var protein = d.protein || [];
      var animStep = d.animStep || 0;
      var animPlaying = !!d.animPlaying;
      var speed = [0.5, 1, 2, 4].indexOf(Number(d.speed)) >= 0 ? Number(d.speed) : 1;
      var challengeQ = d.challengeQ || null;
      var challengeAnswer = d.challengeAnswer || '';
      var challengeFeedback = typeof d.challengeFeedback === 'string' ? d.challengeFeedback : '';
      var challengeSolved = d.challengeSolved === true || (d.challengeSolved == null && challengeFeedback.indexOf('\u2705') === 0);
      React.useEffect(function() {
        dnaQuizRef.current.alive = true;
        return function() {
          dnaQuizRef.current.alive = false;
          dnaQuizRef.current.pending = {};
          dnaQuizRef.current.owners = {};
          dnaQuizRef.current.focus = null;
        };
      }, []);
      React.useEffect(function() {
        if (!challengeSolved) dnaQuizRef.current.challengeCheck = false;
      }, [d.challengeQ, d.challengeAnswer, d.challengeAttempts, challengeSolved]);
      React.useEffect(function() {
        if (!d.battleDone) dnaQuizRef.current.battleAttack = false;
      }, [d.battleOrder, d.battleRound, d.battleDone]);
      React.useEffect(function() {
        var recovery = {};
        ['challenge', 'battle'].forEach(function(kind) {
          var request = dnaQuizRef.current.pending[kind];
          var loading = kind === 'challenge' ? d.aiChallengeLoading : d.battleAILoading;
          if (request && !ownsDnaQuizRequest(request, d)) cancelDnaQuizRequest(kind);
          else if (request && !request.started) runDnaQuizRequest(request);
          if (loading && !dnaQuizRef.current.pending[kind]) {
            if (kind === 'challenge') {
              recovery.aiChallengeLoading = false; recovery.challengeSolved = challengeSolved;
              recovery.challengeFeedback = 'Question generation stopped. Choose a question to continue.';
            } else {
              recovery.battleAILoading = false; recovery.battleUseAI = false; recovery.battleAIQ = null; recovery.battleReadyNotice = 'An authored question is ready.';
            }
          }
        });
        if (Object.keys(recovery).length) updMulti(recovery);
      }, [tab, d.aiChallengeLoading, d.challengeQ, d.challengeTier, d.battleAILoading, d.battleOrder, d.battleRound, d.battleDone]);
      React.useEffect(function() {
        var job = dnaQuizRef.current.focus;
        dnaQuizRef.current.focus = null;
        if (!job || typeof document === 'undefined' || !dnaQuizRef.current.alive || dnaQuizTabRef.current !== job.kind || dnaQuizRef.current.owners[job.kind] !== job.token) return;
        var active = document.activeElement;
        if (active !== job.origin && (job.origin.isConnected || active !== document.body)) return;
        var target = document.getElementById(job.id);
        if (target) target.focus();
      });
      var score = d.score || 0;
      var guidedStarted = !!d.guidedStarted;
      var guidedComplete = !!d.guidedComplete;
      var guidedStepIndex = parseInt(d.guidedStep, 10);
      if (isNaN(guidedStepIndex) || guidedStepIndex < 0 || guidedStepIndex >= DNA_GUIDED_STEPS.length) guidedStepIndex = 0;
      var guidedStep = DNA_GUIDED_STEPS[guidedStepIndex];
      var guidedAnswers = d.guidedAnswers || {};
      var guidedSelectedAnswer = d.guidedSelectedAnswer || '';
      var guidedCurrentResult = guidedAnswers[guidedStep.id] || null;
      var guidedFeedback = d.guidedFeedback || '';
      var dnaReportOpen = !!d.dnaReportOpen;
      var dnaReportNote = d.dnaReportNote || '';
      var dnaEvidenceClaim = d.dnaEvidenceClaim || '';
      var dnaEvidenceCitation = d.dnaEvidenceCitation || '';
      var dnaEvidenceCitationDetail = d.dnaEvidenceCitationDetail || '';
      var dnaEvidenceCitationSequenceKey = d.dnaEvidenceCitationSequenceKey || '';
      var dnaEvidenceReasoning = d.dnaEvidenceReasoning || '';
      var dnaEvidenceFeedback = d.dnaEvidenceFeedback || '';
      var dnaEvidenceScore = parseInt(d.dnaEvidenceScore, 10) || 0;
      var dnaImpactCodonIndex = parseInt(d.dnaImpactCodonIndex, 10) || 0;
      var dnaReadingFrame = parseInt(d.dnaReadingFrame, 10);
      if (isNaN(dnaReadingFrame) || dnaReadingFrame < 1 || dnaReadingFrame > 3) dnaReadingFrame = 1;
      var dnaScenarioId = d.dnaScenarioId || 'frameshift_deletion';
      var dnaScenarioPrediction = d.dnaScenarioPrediction || '';
      var dnaScenarioLockedPrediction = d.dnaScenarioLockedPrediction || '';
      var dnaScenarioPlan = d.dnaScenarioPlan && typeof d.dnaScenarioPlan === 'object' ? d.dnaScenarioPlan : null;
      var dnaScenarioFeedback = typeof d.dnaScenarioFeedback === 'string' ? d.dnaScenarioFeedback : '';
      var dnaScenarioScore = parseInt(d.dnaScenarioScore, 10) || 0;
      var dnaScenarioRevision = ['supported', 'revised', 'uncertain'].indexOf(d.dnaScenarioRevision) >= 0 ? d.dnaScenarioRevision : '';
      var dnaScenarioRevisionReason = typeof d.dnaScenarioRevisionReason === 'string' ? d.dnaScenarioRevisionReason.slice(0, 500) : '';
      var dnaScenarioComplete = d.dnaScenarioComplete === true;
      // Legacy completed saves already earned credit; remember it on the next edit.
      var dnaScenarioRewarded = d.dnaScenarioRewarded === true || dnaScenarioComplete;
      var dnaScenarioRun = d.dnaScenarioRun === true && (!dnaScenarioPlan || dnaScenarioPlan.sequenceAfter === dnaSeq);

      // ═══ 4-LAYER NORMALIZED CRISIS SCREENING (pure render + post-commit useEffect) ═══
      // Purely evaluates all 8 textareas + 2 text inputs + Offline Coach input during render
      // (zero side effects or setState during render); fires onSafetyFlag once per unique
      // crisis signature in a post-commit useEffect (StrictMode 1x, pruned on clear/profile switch).
      var _dnaExpState = (labToolData && labToolData.dna && typeof labToolData.dna === 'object' && !Array.isArray(labToolData.dna)) ? labToolData.dna : {};
      var _dnaMutInqState = (_dnaExpState.mutInquiry && typeof _dnaExpState.mutInquiry === 'object' && !Array.isArray(_dnaExpState.mutInquiry)) ? _dnaExpState.mutInquiry : {};
      var dnaCoachQuestion = typeof d.dnaCoachQuestion === 'string' ? d.dnaCoachQuestion : '';
      var _dnaSafetyFields = [
        ['scenarioRevisionReason', dnaScenarioRevisionReason],
        ['reportNote', dnaReportNote],
        ['evidenceReasoning', dnaEvidenceReasoning],
        ['replReflection', typeof d.replReflection === 'string' ? d.replReflection : ''],
        ['txReflection', typeof d.txReflection === 'string' ? d.txReflection : ''],
        ['compareReflection', dnaCompareReflection],
        ['challengeAnswer', challengeAnswer],
        ['battleAnswer', typeof d.battleAnswer === 'string' ? d.battleAnswer : ''],
        ['mutInquiryHypothesis', typeof _dnaMutInqState.hypothesis === 'string' ? _dnaMutInqState.hypothesis : ''],
        ['mutInquiryExplanation', typeof _dnaMutInqState.explanation === 'string' ? _dnaMutInqState.explanation : ''],
        ['offlineCoachQuestion', dnaCoachQuestion]
      ];
      var dnaCrisisHits = [];
      for (var _sfi = 0; _sfi < _dnaSafetyFields.length; _sfi++) {
        var _sfName = _dnaSafetyFields[_sfi][0];
        var _sfVal = _dnaSafetyFields[_sfi][1];
        if (!_sfVal || !String(_sfVal).trim()) continue;
        var _sfRes = screenDnaSafety(_sfVal, null, 'stem_tool_dna:' + _sfName);
        if (_sfRes && _sfRes.crisis) {
          dnaCrisisHits.push({ field: _sfName, normText: _sfRes.normalized, result: _sfRes });
        }
      }
      var dnaActiveCrisis = dnaCrisisHits.length ? dnaCrisisHits[0].result : null;
      var _dnaCrisisKeyList = dnaCrisisHits.map(function(hit) { return hit.field + '::' + hit.normText; }).join('\n');
      React.useEffect(function() {
        if (_dnaSafetyFiredRef.current.profile !== activeProfileId) {
          _dnaSafetyFiredRef.current = { profile: activeProfileId, keys: Object.create(null) };
        }
        var activeMap = Object.create(null);
        for (var hi = 0; hi < dnaCrisisHits.length; hi++) {
          var sig = dnaCrisisHits[hi].field + '::' + dnaCrisisHits[hi].normText;
          activeMap[sig] = true;
          if (!_dnaSafetyFiredRef.current.keys[sig]) {
            _dnaSafetyFiredRef.current.keys[sig] = true;
            if (typeof ctx.onSafetyFlag === 'function' && dnaCrisisHits[hi].result && dnaCrisisHits[hi].result.payload) {
              try { ctx.onSafetyFlag(dnaCrisisHits[hi].result.payload); } catch (e) {}
            }
          }
        }
        var existingKeys = Object.keys(_dnaSafetyFiredRef.current.keys);
        for (var ki = 0; ki < existingKeys.length; ki++) {
          if (!activeMap[existingKeys[ki]]) delete _dnaSafetyFiredRef.current.keys[existingKeys[ki]];
        }
      }, [activeProfileId, _dnaCrisisKeyList]);

      // ═══ DERIVED VALUES ═══
      var dnaVizPal = dnaVizTheme(ctx);
      var complementStrand = dnaSeq.split('').map(function(b) { return BASE_COMPLEMENT[b] || 'N'; }).join('');
      var dnaStrandView = d.dnaStrandView === 'template' ? 'template' : 'coding';
      var strandSequence = dnaStrandView === 'template' ? complementStrand : dnaSeq;
      var strandLabel = dnaStrandView === 'template' ? "Template strand (3' -> 5')" : "Coding strand (5' -> 3')";
      var strandPairLabel = dnaStrandView === 'template' ? "Pairs with coding 5' -> 3'" : "Pairs with template 3' -> 5'";

      // Hand the 3D helix this frame's model. Plain data only; the rAF loop
      // inside DnaGL rebuilds when the sequence signature changes.
      if (dnaShowGl) {
        DnaGL.submit({
          seq: dnaSeq, comp: complementStrand,
          rotX: dnaRot.rotX, rotY: dnaRot.rotY, scale: dnaRot.scale || 1, upright: !!dnaRot.upright,
          onReady: function() { upd('helix3dReadyAt', Date.now()); },
          onFail: function(reason) {
            upd('showHelix3d', false);
            if (reason !== 'lost') { addToast(tr('stem.dna.toast_webgl_fallback', 'The 3D helix could not load. Showing the flat view.'), 'info'); return; }
            var lostMsg = __alloT('stem.dna.webgl_lost_title', '3D view paused') + '. '
              + __alloT('stem.dna.webgl_lost_detail', 'This device ran low on graphics memory, so the 3D helix stopped. Your work is saved, and the flat ladder is showing. Press the view button to restart the 3D helix.');
            addToast(lostMsg, 'info');
            if (typeof announceToSR === 'function') announceToSR(lostMsg);
            // The view toggle is the way back; move focus there unless the student is elsewhere.
            setTimeout(function() {
              var active = document.activeElement;
              var toggle = document.querySelector('[data-dna-view]');
              if (toggle && (!active || active === document.body)) toggle.focus();
            }, 0);
          },
          sig: dnaSeq
        });
      }
      var dnaGlLive = dnaShowGl && DnaGL.isReady();
      var fullMRNA = dnaSeq.split('').map(function(b) { return CODING_TO_RNA[b] || 'N'; }).join('');

      function translateMRNA(mrna) {
        var result = [];
        var started = false;
        for (var i = 0; i <= mrna.length - 3; i += 3) {
          var codon = mrna.substring(i, i + 3);
          var aa = _safeOwnGet(CODON_TABLE, codon, null);
          if (!aa) continue;
          if (!started && aa === 'Met') started = true;
          if (!started) continue;
          if (aa === 'Stop') { result.stop = { codon: codon, pos: i }; break; }
          result.push({ codon: codon, aa: aa, pos: i });
        }
        return result;
      }
      var fullProtein = translateMRNA(fullMRNA);
      var translationStop = fullProtein.stop || null;

      function analyzeReadingFrame(mrna, frameNumber) {
        var safeFrame = Math.min(3, Math.max(1, parseInt(frameNumber, 10) || 1));
        var offset = safeFrame - 1;
        var codons = [];
        for (var i = offset; i <= mrna.length - 3; i += 3) {
          var codon = mrna.substring(i, i + 3);
          codons.push({
            index: codons.length + 1,
            codon: codon,
            aa: _safeOwnGet(CODON_TABLE, codon, '?'),
            pos: i
          });
        }
        var startIndex = -1;
        var stopIndex = -1;
        for (var ci = 0; ci < codons.length; ci++) {
          if (startIndex < 0 && codons[ci].codon === 'AUG') {
            startIndex = ci;
          } else if (startIndex >= 0 && codons[ci].aa === 'Stop') {
            stopIndex = ci;
            break;
          }
        }
        var frameProtein = [];
        if (startIndex >= 0) {
          for (var pi = startIndex; pi < codons.length; pi++) {
            if (codons[pi].aa === 'Stop') break;
            frameProtein.push({ codon: codons[pi].codon, aa: codons[pi].aa, pos: codons[pi].pos });
          }
        }
        var status = startIndex < 0 ? 'no-start' : stopIndex >= 0 ? 'complete' : 'open';
        return {
          frame: safeFrame,
          offset: offset,
          codons: codons,
          startIndex: startIndex,
          stopIndex: stopIndex,
          startBase: startIndex >= 0 ? codons[startIndex].pos + 1 : null,
          stopBase: stopIndex >= 0 ? codons[stopIndex].pos + 1 : null,
          stopCodon: stopIndex >= 0 ? codons[stopIndex].codon : '',
          protein: frameProtein,
          status: status,
          statusLabel: status === 'complete' ? 'Complete ORF' : status === 'open' ? 'Open ORF' : 'No AUG',
          trailingBases: Math.max(0, (mrna.length - offset) % 3)
        };
      }

      var dnaReadingFrames = [1, 2, 3].map(function(frameNumber) {
        return analyzeReadingFrame(fullMRNA, frameNumber);
      });
      var dnaSelectedReadingFrame = dnaReadingFrames[dnaReadingFrame - 1] || dnaReadingFrames[0];
      var dnaTranslationCodons = dnaSelectedReadingFrame.startIndex >= 0
        ? dnaSelectedReadingFrame.codons.slice(
            dnaSelectedReadingFrame.startIndex,
            dnaSelectedReadingFrame.stopIndex >= 0 ? dnaSelectedReadingFrame.stopIndex + 1 : dnaSelectedReadingFrame.codons.length
          )
        : [];
      var dnaSelectedFrameProteinText = proteinSignature(dnaSelectedReadingFrame.protein) || 'none';
      var dnaSelectedFrameInterpretation = '';
      var dnaSelectedFrameEvidenceDetail = 'Reading frame +' + dnaSelectedReadingFrame.frame + ' groups codons beginning at base ' + (dnaSelectedReadingFrame.offset + 1) + '. ';
      if (dnaSelectedReadingFrame.status === 'complete') {
        dnaSelectedFrameInterpretation = 'Translation begins at AUG at base ' + dnaSelectedReadingFrame.startBase + ' and reaches the in-frame ' + dnaSelectedReadingFrame.stopCodon + ' stop codon at bases ' + dnaSelectedReadingFrame.stopBase + '-' + (dnaSelectedReadingFrame.stopBase + 2) + '.';
        dnaSelectedFrameEvidenceDetail += 'Complete ORF: AUG starts at base ' + dnaSelectedReadingFrame.startBase + '; ' + dnaSelectedReadingFrame.stopCodon + ' stops translation at bases ' + dnaSelectedReadingFrame.stopBase + '-' + (dnaSelectedReadingFrame.stopBase + 2) + '; protein ' + dnaSelectedFrameProteinText + ' (' + dnaSelectedReadingFrame.protein.length + ' aa).';
      } else if (dnaSelectedReadingFrame.status === 'open') {
        dnaSelectedFrameInterpretation = 'Translation can begin at AUG at base ' + dnaSelectedReadingFrame.startBase + ', but this fragment ends before an in-frame stop codon appears.';
        dnaSelectedFrameEvidenceDetail += 'Open ORF: AUG starts at base ' + dnaSelectedReadingFrame.startBase + '; no in-frame stop appears in this fragment; protein preview ' + dnaSelectedFrameProteinText + ' (' + dnaSelectedReadingFrame.protein.length + ' aa).';
      } else {
        dnaSelectedFrameInterpretation = 'This frame has no AUG start codon, so a ribosome would not begin the modeled translation within this fragment.';
        dnaSelectedFrameEvidenceDetail += 'No AUG start codon appears in this frame, so this fragment has no translatable ORF.';
      }
      function selectDnaReadingFrame(frameNumber) {
        var nextFrame = Math.min(3, Math.max(1, parseInt(frameNumber, 10) || 1));
        updMulti({ dnaReadingFrame: nextFrame, transStep: 0, builtProtein: [], transPlaying: false, protein: [] });
        announceToSR('Reading frame plus ' + nextFrame + ' selected. Translation reset.');
      }
      var guidedActions = d.guidedActions || {};

      function isGuidedActionReady(step) {
        if (!step) return false;
        if (step.action === 'confirmPairing') return !!guidedActions.pairing;
        if (step.action === 'transcription') return d.mRNA === fullMRNA && fullMRNA.length > 0;
        if (step.action === 'translation') return Array.isArray(d.protein) && d.protein.length > 0;
        if (step.action === 'insertion') return (Array.isArray(d.mutationLog) ? d.mutationLog : []).some(function(m) { return m.type === 'Insertion'; });
        return false;
      }

      function guidedActionInstruction(step) {
        if (!step) return '';
        if (step.action === 'confirmPairing') return 'Confirm the A-T pairing above to unlock Continue.';
        if (step.action === 'transcription') return 'Run the Transcribe activity below to unlock Continue.';
        if (step.action === 'translation') return 'Run the Translate activity below to unlock Continue.';
        if (step.action === 'insertion') return 'Apply a one-base insertion in the Mutate activity below to unlock Continue.';
        return '';
      }

      function guidedMisconceptionHint(step, answer) {
        if (!step || !answer) return step ? step.hint : '';
        var hints = {
          pairing: {
            'G': 'G pairs with C; compare the two DNA pairs: A-T and G-C.',
            'C': 'C pairs with G; adenine pairs with thymine in DNA.'
          },
          orientation: {
            "5' -> 3'": "5' -> 3' is the direction RNA polymerase builds RNA; it reads the template 3' -> 5'."
          },
          centralDogma: {
            'DNA -> protein -> RNA': 'RNA is made before protein, so protein is not the middle step in the usual flow.',
            'RNA -> DNA -> protein': 'The usual flow starts with DNA; RNA -> DNA is reverse transcription, not the standard sequence here.'
          },
          mutation: {
            'No possible change': 'Adding one base changes the downstream triplet grouping, so it usually shifts the reading frame.',
            'Only a change in DNA color': 'Color is only a display cue; the inserted base changes the sequence and can change downstream codons.'
          }
        };
        return (hints[step.id] && hints[step.id][answer]) || step.hint;
      }
      function proteinSignature(protein) {
        return (protein || []).map(function(p) { return p.aa; }).join('-');
      }

      function classifyMutationEffect(mutation) {
        if (!mutation) return '';
        if (mutation.effect) return mutation.effect;
        if (mutation.type === 'Insertion' || mutation.type === 'Deletion') {
          return ((mutation.length || 1) % 3 === 0) ? 'In-frame indel' : 'Frameshift';
        }
        if (mutation.type === 'Substitution') {
          var beforeSeq = dnaSeq.substring(0, mutation.pos) + (mutation.from || '') + dnaSeq.substring(mutation.pos + 1);
          var beforeProtein = translateMRNA(beforeSeq.split('').map(function(b) { return CODING_TO_RNA[b] || 'N'; }).join(''));
          if (proteinSignature(beforeProtein) === proteinSignature(fullProtein) && !!beforeProtein.stop === !!fullProtein.stop) return 'Silent';
          if (fullProtein.stop && (!beforeProtein.stop || fullProtein.stop.pos < beforeProtein.stop.pos)) return 'Nonsense';
          if (beforeProtein.stop && !fullProtein.stop) return 'Nonstop';
          return 'Missense';
        }
        return 'Unknown';
      }

      var guidedActionReady = isGuidedActionReady(guidedStep);

      function setDnaStrandView(view) {
        var nextView = view === 'template' ? 'template' : 'coding';
        upd('dnaStrandView', nextView);
        announceToSR(nextView === 'template' ? "Showing the template strand, read 3' -> 5'." : "Showing the coding strand, read 5' -> 3'.");
      }

      function cycleDisplayedBase(index) {
        var order = 'ATGC';
        var displayedBase = strandSequence[index] || 'A';
        var nextDisplayed = order[(Math.max(0, order.indexOf(displayedBase)) + 1) % 4];
        var nextCoding = dnaStrandView === 'template' ? BASE_COMPLEMENT[nextDisplayed] : nextDisplayed;
        updMulti({ dnaSequence: dnaSeq.substring(0, index) + nextCoding + dnaSeq.substring(index + 1), mRNA: '', protein: [], animStep: 0 });
      }

      function beginGuidedInvestigation() {
        _dnaGuidedRunRef.current++;
        var v = _safeCleanObj(visitedTabs);
        v.build = true;
        updMulti({ guidedStarted: true, guidedComplete: false, guidedStep: 0, guidedAnswers: {}, guidedActions: {}, guidedSelectedAnswer: '', guidedFeedback: '', tab: 'build', visitedTabs: v });
        announceToSR(__alloT('stem.dna.sr_guided_dna_investigation_started_checkpoint_1_bas', 'Guided DNA investigation started. Checkpoint 1: base pairing.'));
      }

      function checkGuidedAnswer(answer) {
        var current = DNA_GUIDED_STEPS[guidedStepIndex];
        if (!current || !guidedStarted || !answer) return;
        var previous = _safeOwnGet(guidedAnswers, current.id, null) || { attempts: 0 };
        var correct = answer === current.answer;
        var nextAnswers = _safeCleanObj(guidedAnswers);
        nextAnswers[current.id] = { attempts: (previous.attempts || 0) + 1, answer: answer, correct: correct };
        var feedbackHint = guidedMisconceptionHint(current, answer);
        updMulti({ guidedAnswers: nextAnswers, guidedSelectedAnswer: answer, guidedFeedback: correct ? '\u2705 Correct. ' + current.explanation : '\u21BB Not yet. ' + feedbackHint });
        if (correct && !previous.correct) awardDnaXP('guided:' + _dnaGuidedRunRef.current + ':' + current.id, 5, 'Guided DNA checkpoint');
        announceToSR(correct ? 'Correct. ' + current.explanation : 'Try again. ' + feedbackHint);
        if (correct && typeof stemCelebrate === 'function') stemCelebrate();
      }

      function markGuidedAction() {
        var current = DNA_GUIDED_STEPS[guidedStepIndex];
        if (!current || current.action !== 'confirmPairing') return;
        var nextActions = _safeCleanObj(guidedActions);
        nextActions.pairing = true;
        updMulti({ guidedActions: nextActions, guidedFeedback: 'Base pairing confirmed. Continue to the next station.' });
        announceToSR(__alloT('stem.dna.sr_base_pairing_confirmed_continue_to_the_next_check', 'Base pairing confirmed. Continue to the next checkpoint.'));
      }

      function advanceGuidedInvestigation() {
        var current = DNA_GUIDED_STEPS[guidedStepIndex];
        var result = current && _safeOwnGet(guidedAnswers, current.id, null);
        if (!result || !result.correct || !isGuidedActionReady(current)) return;
        if (guidedStepIndex >= DNA_GUIDED_STEPS.length - 1) {
          updMulti({ guidedStarted: false, guidedComplete: true, guidedFeedback: '\uD83C\uDF89 Investigation complete. You connected base pairing, strand direction, information flow, and mutation effects.' });
          awardDnaXP('guided_complete:' + _dnaGuidedRunRef.current, 20, 'Completed guided DNA investigation');
          addToast('\uD83C\uDF89 Guided DNA investigation complete!', 'success');
          return;
        }
        var nextIndex = guidedStepIndex + 1;
        var nextStep = DNA_GUIDED_STEPS[nextIndex];
        var v = _safeCleanObj(visitedTabs);
        v[tab] = true;
        v[nextStep.tab] = true;
        updMulti({ guidedStep: nextIndex, guidedSelectedAnswer: '', guidedFeedback: '', tab: nextStep.tab, visitedTabs: v });
        announceToSR('Next checkpoint: ' + nextStep.label + '.');
      }

      function buildDnaEvidenceSummary() {
        var proteinText = fullProtein.map(function(p) { return p.aa; }).join('-') || 'No translated amino acids';
        var mutationText = (Array.isArray(d.mutationLog) ? d.mutationLog : []).map(function(m) {
          return m.type + ' at base ' + (m.pos + 1) + (m.from ? ' (' + m.from + ' -> ' + (m.to || 'deleted') + ')' : m.to ? ' (inserted ' + m.to + ')' : '');
        }).join('; ') || 'None recorded';
        var guidedText = DNA_GUIDED_STEPS.map(function(step) {
          var result = guidedAnswers[step.id];
          return step.label + ': ' + (result && result.correct ? 'knowledge check complete' : 'not complete') + '; station ' + (isGuidedActionReady(step) ? 'complete' : 'not complete') + '; attempts ' + (result ? (result.attempts || 0) : 0);
        }).join('\n');
        return [
          'DNA / Genetics Lab Evidence Summary',
          'Generated: ' + new Date().toISOString(),
          'Reading level: ' + gradeBand,
          '',
          'Sequence',
          'Coding strand (5\' -> 3\'): ' + dnaSeq,
          'Template strand (3\' -> 5\'): ' + complementStrand,
          'Visible strand: ' + strandLabel,
          'mRNA (5\' -> 3\'): ' + fullMRNA,
          'Protein: ' + proteinText,
          'Selected reading frame: +' + dnaSelectedReadingFrame.frame + ' (' + dnaSelectedReadingFrame.statusLabel + ')',
          'Reading-frame evidence: ' + dnaSelectedFrameEvidenceDetail,
          'GC content: ' + gcPercent + '%',
          '',
          'Guided investigation',
          guidedText,
          'Overall status: ' + (guidedComplete ? 'complete' : guidedStarted ? 'in progress' : 'not started'),
          '',
          'Mutations',
          mutationText,
          '',
          'Exploration',
          'Current activity: ' + activeSubtool.label,
          'Tabs visited: ' + visitedCount + '/' + SUBTOOLS.length,
          'Saved experiments: ' + dnaExperimentHistory.length,
          'Experiment comparison: ' + (compareLeft && compareRight ? compareLeft.label + ' vs ' + compareRight.label : 'Not selected'),
          'Comparison reflection',
          dnaCompareReflection || 'Not entered',
          'Reflection / claim',
          dnaReportNote || 'Not entered',
          'Evidence & Reasoning',
          'Claim: ' + (dnaEvidenceClaim || 'Not selected'),
          'Evidence citation: ' + (dnaEvidenceCitation || 'Not selected'),
          'Evidence detail: ' + (dnaEvidenceCitationDetail || 'Not captured'),
          'Evidence freshness: ' + (dnaEvidenceCitationDetail ? (dnaEvidenceCitationStale ? 'Earlier sequence - refresh recommended' : 'Current sequence') : 'Not applicable'),
          'Reasoning: ' + (dnaEvidenceReasoning || 'Not entered'),
          'Evidence check score: ' + dnaEvidenceScore + '/3',
          'Scenario Challenge',
          'Scenario: ' + dnaScenarioId,
          'Prediction: ' + (dnaScenarioLockedPrediction || dnaScenarioPrediction || 'Not selected'),
          'Observed effect: ' + (dnaScenarioRun ? (latestMutationEffect || 'Unknown') : 'Not run'),
          'Revision choice: ' + (dnaScenarioRevision || 'Not selected'),
          'Revision reasoning: ' + (dnaScenarioRevisionReason || 'Not entered'),
          'Inquiry progress: ' + dnaScenarioScore + '/3',
          'Scenario feedback: ' + (dnaScenarioFeedback || 'Not entered'),
          '',
          'XP: ' + getStemXP('dnaLab')
        ].join('\n');
      }

      function toggleDnaReport() {
        var next = !dnaReportOpen;
        upd('dnaReportOpen', next);
        announceToSR(next ? 'Lab report preview opened.' : 'Lab report preview closed.');
        if (!next && typeof document !== 'undefined') {
          var toggle = document.getElementById('dna-report-toggle');
          if (toggle) toggle.focus();
        }
      }
      function exportDnaEvidence() {
        var evidence = buildDnaEvidenceSummary();
        setToolSnapshots(function(prev) { return prev.concat([{ id: 'dna-evidence-' + Date.now(), tool: 'dnaLab', label: 'DNA evidence: ' + dnaSeq.substring(0, 12) + '...', data: _safeMerge(d, { evidenceSummary: evidence }), timestamp: Date.now() }]); });
        if (typeof document !== 'undefined' && typeof Blob !== 'undefined') {
          var blob = new Blob([evidence], { type: 'text/plain;charset=utf-8' });
          var url = URL.createObjectURL(blob);
          var link = document.createElement('a');
          link.href = url;
          link.download = 'dna-lab-evidence-' + new Date().toISOString().slice(0, 10) + '.txt';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          setTimeout(function() { URL.revokeObjectURL(url); }, 1500);
        }
        addToast('\uD83D\uDCC4 Evidence summary saved.', 'success');
        announceToSR(__alloT('stem.dna.sr_dna_evidence_summary_saved', 'DNA evidence summary saved.'));
      }

      function randomDNA(len) {
        var bases = 'ATGC';
        var seq = 'ATG';
        for (var i = 3; i < (len || 21) - 3; i++) seq += bases[Math.floor(Math.random() * 4)];
        var stops = ['TAA', 'TAG', 'TGA'];
        seq += stops[Math.floor(Math.random() * 3)];
        return seq;
      }

      // ═══ BADGE HELPER ═══
      // Badges saved earlier in this handler: d.badges is the render copy, so a second
      // checkBadge in one handler replaced the first.
      var dnaBadgesNow = null;
      function checkBadge(id) {
        if (!_isSafeKey(id)) return;
        var badges = dnaBadgesNow || d.badges || {};
        if (_safeOwnGet(badges, id, false)) return;
        var nb = _safeCleanObj(badges);
        nb[id] = true;
        upd('badges', nb);
        dnaBadgesNow = nb;
        var b = null;
        for (var i = 0; i < DNA_BADGES.length; i++) { if (DNA_BADGES[i].id === id) { b = DNA_BADGES[i]; break; } }
        if (b) addToast(b.icon + ' Badge: ' + b.label + '!', 'success');
        if (typeof stemCelebrate === 'function') stemCelebrate();
      }

      // XP badge check (post-commit effect: 0 render-phase setState!)
      var dnaCurrentXP = typeof getStemXP === 'function' ? Number(getStemXP('dnaLab')) || 0 : 0;
      React.useEffect(function() {
        if (dnaCurrentXP >= 100 && !_safeOwnGet(d.badges, 'dnaMaster', false)) {
          checkBadge('dnaMaster');
        }
      }, [dnaCurrentXP, d.badges]);

      // Transcription owns its snapshot while retaining the shared RNA output contract.
      function normalizedTranscriptionStep(value, length) {
        var number = Number(value);
        return Number.isFinite(number) ? Math.max(0, Math.min(length, Math.floor(number))) : 0;
      }
      var txStoredAttempt = d.txAttempt && typeof d.txAttempt.sequence === 'string' ? d.txAttempt : null;
      if (!txStoredAttempt && !dnaTranscriptionRef.current.legacyAttempt && (Number(d.animStep) > 0 || mRNA || d.animPlaying)) {
        dnaTranscriptionRef.current.legacyAttempt = { sequence: dnaSeq, step: normalizedTranscriptionStep(d.animStep, dnaSeq.length), rna: mRNA };
      }
      var txAttempt = txStoredAttempt || dnaTranscriptionRef.current.legacyAttempt || { sequence: dnaSeq, step: 0, rna: mRNA };
      var txSequence = txAttempt.sequence;
      var txTemplate = txSequence.split('').map(function(base) { return BASE_COMPLEMENT[base] || 'N'; }).join('');
      var txFullRNA = txSequence.split('').map(function(base) { return CODING_TO_RNA[base] || 'N'; }).join('');
      var txStep = normalizedTranscriptionStep(txAttempt.step, txSequence.length);
      var txRNA = typeof txAttempt.rna === 'string' ? txAttempt.rna : '';
      var txStale = txSequence !== dnaSeq;
      var txMismatch = typeof txAttempt.rna !== 'string' || txRNA !== txFullRNA.substring(0, txStep) || (!txStale && (mRNA !== txRNA || normalizedTranscriptionStep(d.animStep, txSequence.length) !== txStep));
      var txValid = /^[ATGC]+$/.test(txSequence);
      var txSpeed = [0.5, 1, 2, 4].indexOf(Number(d.speed)) >= 0 ? Number(d.speed) : 1;
      var txComplete = txValid && !txMismatch && txStep === txSequence.length;
      var txPlaying = tab === 'transcribe' && !!d.animPlaying && dnaTranscriptionRef.current.running && txValid && !txStale && !txMismatch && !txComplete;
      var txPrediction = d.txPrediction && d.txPrediction.sequence === txSequence && d.txPrediction.step === txStep ? d.txPrediction : null;
      var txChoice = txPrediction && ['A', 'U', 'G', 'C'].indexOf(txPrediction.choice) >= 0 ? txPrediction.choice : '';
      var txPercent = txSequence.length ? Math.round(txStep / txSequence.length * 100) : 0;
      var txStatus = txStale ? 'The active DNA changed. This chamber preserves the earlier DNA and RNA. Reset transcription to work with the current DNA.'
        : !txValid ? 'Add a DNA sequence containing A, T, G and C in Build before transcribing.'
        : txMismatch ? 'The saved RNA or progress does not match this attempt. Your saved output is shown below. Reset transcription to start a consistent copy.'
        : txComplete ? 'Transcription complete. The RNA matches the coding DNA with U in place of T and is complementary to the template strand.'
        : d.animPlaying && !txPlaying ? 'Transcription is paused. Choose Resume or add one RNA base at a time.'
        : typeof d.txFeedback === 'string' ? d.txFeedback : 'Ready. Predict the next RNA base, add one base, or run transcription.';
      dnaTranscriptionRef.current.latest = { tab: tab, sequence: txSequence, step: txStep, rna: txRNA, playing: txPlaying, blocked: txStale || txMismatch };
      React.useEffect(function() {
        dnaTranscriptionRef.current.busy = false;
        if (tab !== 'transcribe' || txStale || txMismatch) dnaTranscriptionRef.current.running = false;
      });
      React.useEffect(function() { return function() { dnaTranscriptionRef.current.running = false; dnaTranscriptionRef.current.latest = null; }; }, []);
      function controlDnaTranscription(action, value) {
        if (tab !== 'transcribe' || dnaTranscriptionRef.current.busy) return;
        if (action !== 'reset' && action !== 'speed' && (txStale || txMismatch || !txValid)) return;
        if ((action === 'step' || action === 'pick' || action === 'check') && (txPlaying || txComplete)) return;
        if (action === 'check' && !txChoice) return;
        if (action === 'speed' && [0.5, 1, 2, 4].indexOf(value) < 0) return;
        if (action === 'pick' && ['A', 'U', 'G', 'C'].indexOf(value) < 0) return;
        dnaTranscriptionRef.current.busy = true;
        var expected = { sequence: txSequence, step: txStep, rna: txRNA };
        var nextPlaying = action === 'play' && !txPlaying;
        if (action === 'play' || action === 'reset') dnaTranscriptionRef.current.running = nextPlaying;
        if (action === 'play' || action === 'step') dnaTranscriptionRef.current.active = true;
        if (action === 'reset') dnaTranscriptionRef.current.legacyAttempt = null;
        setLabToolData(function(prev) {
          var current = prev.dnaLab || {};
          if ((current.tab || 'build') !== 'transcribe') return prev;
          var currentDNA = typeof current.dnaSequence === 'string' ? current.dnaSequence : 'ATGCGTACCTGAAACTGA';
          var attempt = current.txAttempt && typeof current.txAttempt.sequence === 'string' ? current.txAttempt : expected;
          var patch = {};
          if (action === 'reset') {
            patch = { txAttempt: { sequence: currentDNA, step: 0, rna: '' }, animStep: 0, mRNA: '', animPlaying: false, txPrediction: null, txCompletedSequence: '', txFeedback: 'Transcription reset. Predict or add the first RNA base for the current DNA.' };
          } else if (action === 'speed') {
            patch = { speed: value, txFeedback: 'Transcription speed set to ' + value + 'x.' };
          } else {
            if (currentDNA !== expected.sequence || attempt.sequence !== expected.sequence || normalizedTranscriptionStep(attempt.step, expected.sequence.length) !== expected.step || attempt.rna !== expected.rna || (typeof current.mRNA === 'string' ? current.mRNA : '') !== expected.rna || normalizedTranscriptionStep(current.animStep, expected.sequence.length) !== expected.step) return prev;
            var step = expected.step;
            var nextAttempt = { sequence: expected.sequence, step: step, rna: expected.rna };
            patch.txAttempt = nextAttempt;
            if (action === 'play') {
              if (nextPlaying && step === expected.sequence.length) { nextAttempt.step = 0; nextAttempt.rna = ''; patch.animStep = 0; patch.mRNA = ''; patch.txCompletedSequence = ''; patch.txPrediction = null; }
              patch.animStep = nextAttempt.step; patch.mRNA = nextAttempt.rna;
              patch.animPlaying = nextPlaying;
              patch.txFeedback = nextPlaying ? 'Transcription playing. Pause to inspect the template or make a prediction.' : 'Transcription paused after ' + step + ' RNA bases. Predict or add the next base when ready.';
            } else if (action === 'step') {
              if (step >= expected.sequence.length) return prev;
              nextAttempt.step = step + 1;
              nextAttempt.rna = expected.sequence.substring(0, step + 1).split('').map(function(base) { return CODING_TO_RNA[base] || 'N'; }).join('');
              patch.animStep = nextAttempt.step; patch.mRNA = nextAttempt.rna; patch.animPlaying = false; patch.txPrediction = null;
              patch.txFeedback = 'Added RNA base ' + (step + 1) + ': template ' + BASE_COMPLEMENT[expected.sequence[step]] + ' pairs with RNA ' + CODING_TO_RNA[expected.sequence[step]] + '. ' + (step + 1) + ' of ' + expected.sequence.length + ' bases transcribed.';
              if (nextAttempt.step === expected.sequence.length) patch.txCompletedSequence = expected.sequence;
            } else if (action === 'pick') {
              patch.txPrediction = { sequence: expected.sequence, step: step, choice: value, feedback: '' };
            } else if (action === 'check') {
              var prediction = current.txPrediction;
              if (!prediction || prediction.sequence !== expected.sequence || prediction.step !== step || ['A', 'U', 'G', 'C'].indexOf(prediction.choice) < 0) return prev;
              var answer = CODING_TO_RNA[expected.sequence[step]];
              patch.txPrediction = _safeMerge(prediction, { feedback: (prediction.choice === answer ? 'Correct. ' : 'Try again. ') + 'Template ' + BASE_COMPLEMENT[expected.sequence[step]] + ' pairs with RNA ' + answer + '. RNA uses U instead of T. The model waits for you to add the next base.' });
            }
          }
          return _safeMerge(prev, { dnaLab: _safeMerge(current, patch) });
        });
      }

      // ═══════════════════════════════════════════
      // CANVAS: DNA Helix (callback ref)
      // ═══════════════════════════════════════════
      var _dnaCanvasRef = function(cv) {
        if (dnaCleanup.dnaAnim) { dnaCleanup.dnaAnim(); dnaCleanup.dnaAnim = null; }
        if (!cv) return;
        if (tab !== 'build' && tab !== 'transcribe') return;
        var ctx2d = cv.getContext('2d');
        if (!ctx2d) return;
        // React re-fires this inline ref on every re-render; setting cv.width (even to
        // the same value) reallocates + CLEARS the canvas and resets the ctx transform.
        // Only resize when the size actually changed, and persist the animation tick on
        // the node — otherwise the helix wobble snaps back to 0 on every render (stutter).
        var canvasSize = sizeDnaCanvas(cv, ctx2d);
        var w = canvasSize.width, hh = canvasSize.height;
        var _tick = cv._dnaTick || 0;
        var loop = null;
        var canvasSequence = tab === 'transcribe' ? txSequence : dnaSeq;
        var canvasComplement = tab === 'transcribe' ? txTemplate : complementStrand;
        var currentAnimStep = tab === 'transcribe' ? txStep : animStep;
        var hoveredIndex = -1;

        function draw3DSphere(ctx, x, y, r, baseChar, depthCue) {
          var safeR = Math.max(2, r);
          var zScale = typeof depthCue === 'number' ? (0.91 + 0.12 * ((depthCue + 1) * 0.5)) : 1;
          var dr = safeR * zScale;
          var baseColor = BASE_COLORS[baseChar] || '#888';
          var darkColor = BASE_DARK_COLORS[baseChar] || '#444';
          var hc = isDnaHighContrast();
          if (!hc && typeof ctx.createRadialGradient === 'function') {
            var grad = ctx.createRadialGradient(x - dr * 0.34, y - dr * 0.34, dr * 0.08, x, y, dr);
            grad.addColorStop(0, '#ffffff');
            grad.addColorStop(0.28, baseColor);
            grad.addColorStop(0.84, darkColor);
            grad.addColorStop(1, '#090d16');
            ctx.fillStyle = grad;
          } else {
            ctx.fillStyle = baseColor;
          }
          ctx.beginPath();
          ctx.arc(x, y, dr, 0, Math.PI * 2);
          ctx.fill();
          // Crisp specular highlight dot & subtle rim
          if (!hc) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
            ctx.beginPath();
            dnaSafeEllipse(ctx, x - dr * 0.30, y - dr * 0.32, dr * 0.24, dr * 0.14, -0.55, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.arc(x, y, dr - 0.4, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold ' + Math.max(9, dr * 1.16) + 'px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          if (!hc) {
            ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
            ctx.shadowBlur = 3;
          }
          ctx.fillText(baseChar, x, y + 0.5);
          ctx.shadowColor = 'transparent';
          ctx.shadowBlur = 0;
        }

        function drawBackboneRibbon(ctx, pts, gradColors) {
          if (pts.length < 2) return;
          var hc = isDnaHighContrast();
          function traceSmooth(offsetY) {
            ctx.beginPath();
            ctx.moveTo(pts[0].x, pts[0].y + offsetY);
            for (var k = 1; k < pts.length; k++) {
              var prev = pts[k - 1], curr = pts[k];
              var mx = (prev.x + curr.x) * 0.5;
              var my = (prev.y + curr.y) * 0.5 + offsetY;
              ctx.quadraticCurveTo(prev.x, prev.y + offsetY, mx, my);
            }
            var last = pts[pts.length - 1];
            ctx.lineTo(last.x, last.y + offsetY);
          }
          var strokePaint = gradColors[1];
          if (!hc && typeof ctx.createLinearGradient === 'function') {
            var g = ctx.createLinearGradient(pts[0].x, 0, pts[pts.length - 1].x, 0);
            g.addColorStop(0, gradColors[0]);
            g.addColorStop(0.5, gradColors[1]);
            g.addColorStop(1, gradColors[2]);
            strokePaint = g;
          }
          ctx.save();
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          // Outer luminous depth aura + 3D ribbon core
          ctx.strokeStyle = strokePaint;
          ctx.lineWidth = 6.2;
          if (!hc) {
            ctx.shadowColor = gradColors[1];
            ctx.shadowBlur = 9;
          }
          traceSmooth(0);
          ctx.stroke();
          // Specular sugar-phosphate top highlight sheen
          ctx.shadowBlur = 0;
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
          ctx.lineWidth = 1.6;
          traceSmooth(-1.35);
          ctx.stroke();
          ctx.restore();
        }

        cv.onmousemove = function(e) {
          if (tab === 'transcribe') return;
          var rect = cv.getBoundingClientRect();
          var scaleX = w / Math.max(1, rect.width);
          var scaleY = hh / Math.max(1, rect.height);
          var mX = (e.clientX - rect.left) * scaleX;
          var mY = (e.clientY - rect.top) * scaleY;

          // Clamped: a canvas that is momentarily zero-width (hidden tab, a
          // layout pass before first paint) makes (w - 80) negative, and a
          // negative base width reaches createRadialGradient as r0 < 0, which
          // throws and takes the whole DNA Lab render down with it.
          var baseW = Math.max(1, Math.min(32, (w - 80) / canvasSequence.length));
          var startX = (w - canvasSequence.length * baseW) / 2;
          var midY = hh / 2;

          var found = -1;
          for (var i = 0; i < canvasSequence.length; i++) {
            var x = startX + i * baseW + baseW / 2;
            var yOff = Math.sin((i * 0.5) + _tick * 0.02) * 18;
            var topY = midY - 25 + yOff;
            var bottomY = midY + 25 - yOff;

            var distTop = Math.sqrt((mX - x)*(mX - x) + (mY - topY)*(mY - topY));
            var distBottom = Math.sqrt((mX - x)*(mX - x) + (mY - bottomY)*(mY - bottomY));
            var radius = baseW * 0.38;

            if (distTop <= radius + 5 || distBottom <= radius + 5) {
              found = i;
              break;
            }
          }

          if (found !== hoveredIndex) {
            hoveredIndex = found;
            cv.style.cursor = (found !== -1) ? 'pointer' : '';
          }
        };

        cv.onmouseleave = function() {
          hoveredIndex = -1;
          cv.style.cursor = '';
        };

        cv.onclick = function(e) {
          if (tab === 'transcribe') return;
          if (hoveredIndex !== -1) {
            sfxDnaClick();
            var order = 'ATGC';
            var currentBase = canvasSequence[hoveredIndex];
            var next = order[(order.indexOf(currentBase) + 1) % 4];
            var newSeq = canvasSequence.substring(0, hoveredIndex) + next + canvasSequence.substring(hoveredIndex + 1);
            updMulti({ dnaSequence: newSeq, mRNA: '', protein: [], animStep: 0, animPlaying: false });
            announceToSR('Mutated base at position ' + (hoveredIndex + 1) + ' to ' + next);
          }
        };

        function draw() {
          if (!ctx2d.canvas.isConnected) return;
          canvasSize = sizeDnaCanvas(cv, ctx2d);
          w = canvasSize.width; hh = canvasSize.height;
          ctx2d.clearRect(0, 0, w, hh);
          // Clamped: a canvas that is momentarily zero-width (hidden tab, a
          // layout pass before first paint) makes (w - 80) negative, and a
          // negative base width reaches createRadialGradient as r0 < 0, which
          // throws and takes the whole DNA Lab render down with it.
          var baseW = Math.max(1, Math.min(32, (w - 80) / canvasSequence.length));
          var startX = (w - canvasSequence.length * baseW) / 2;
          var midY = hh / 2;
          var helixAmp = 18;

          var phaseTick = prefersReducedMotion ? 0 : _tick;
          var hc = isDnaHighContrast();
          // Track newly mutated or newly transcribed base index for hydrogen-bond snap flashes
          if (cv._dnaLastSeq && cv._dnaLastSeq.length === canvasSequence.length && cv._dnaLastSeq !== canvasSequence) {
            for (var mi = 0; mi < canvasSequence.length; mi++) {
              if (cv._dnaLastSeq[mi] !== canvasSequence[mi]) {
                cv._dnaSnapIdx = mi;
                cv._dnaSnapAt = Date.now();
                break;
              }
            }
          }
          if (tab === 'transcribe' && typeof cv._dnaLastTxStep === 'number' && currentAnimStep > cv._dnaLastTxStep) {
            cv._dnaSnapIdx = currentAnimStep - 1;
            cv._dnaSnapAt = Date.now();
          }
          cv._dnaLastSeq = canvasSequence;
          cv._dnaLastTxStep = currentAnimStep;
          var snapAge = cv._dnaSnapAt ? (Date.now() - cv._dnaSnapAt) : 9999;
          var snapActive = !prefersReducedMotion && !hc && snapAge < 520 && typeof cv._dnaSnapIdx === 'number';
          var snapFrac = snapActive ? (1 - snapAge / 520) : 0;

          // Depth-cued 3D-shaded sugar-phosphate backbone ribbons with specular sheen
          var topRibbonPts = [], botRibbonPts = [], rnaRibbonPts = [];
          for (var ri = 0; ri < canvasSequence.length; ri++) {
            var rx = startX + ri * baseW + baseW / 2;
            var rOff = Math.sin((ri * 0.5) + phaseTick * 0.02) * helixAmp;
            topRibbonPts.push({ x: rx, y: midY - 25 + rOff });
            if (tab === 'transcribe' && ri < currentAnimStep) {
              rnaRibbonPts.push({ x: rx, y: midY + 40 - rOff });
            } else {
              botRibbonPts.push({ x: rx, y: midY + 25 - rOff });
            }
          }
          drawBackboneRibbon(ctx2d, topRibbonPts, ['#38bdf8', '#6366f1', '#38bdf8']);
          if (rnaRibbonPts.length > 1) drawBackboneRibbon(ctx2d, rnaRibbonPts, ['#f472b6', '#c084fc', '#a855f7']);
          drawBackboneRibbon(ctx2d, botRibbonPts, ['#14b8a6', '#22d3ee', '#38bdf8']);

          // Draw glowing hydrogen-bond base-pair rungs and depth-cued 3D base spheres
          for (var i = 0; i < canvasSequence.length; i++) {
            var x = startX + i * baseW + baseW / 2;
            var phaseAngle = (i * 0.5) + phaseTick * 0.02;
            var yOff = Math.sin(phaseAngle) * helixAmp;
            var zCue = Math.cos(phaseAngle);
            var base = canvasSequence[i]; var comp = canvasComplement[i];
            var topY = midY - 25 + yOff;
            var bottomY = midY + 25 - yOff;

            // Draw glowing multi-strand hydrogen bonds (3 for G≡C, 2 for A=T)
            if (!(tab === 'transcribe' && i < currentAnimStep)) {
              var pulseDashOffset = prefersReducedMotion ? 0 : (-phaseTick * 0.45);
              var isGC = (base === 'G' && comp === 'C') || (base === 'C' && comp === 'G');
              var bY = tab === 'transcribe' ? bottomY + 15 : bottomY;
              var bondCount = isGC ? 3 : 2;
              var bondSpan = isGC ? 4.4 : 2.8;
              var isSnapping = snapActive && cv._dnaSnapIdx === i;
              ctx2d.save();
              ctx2d.setLineDash([3, 3]);
              ctx2d.lineDashOffset = pulseDashOffset;
              ctx2d.strokeStyle = isSnapping ? (isGC ? 'rgba(110, 231, 183, 1)' : 'rgba(147, 197, 253, 1)') : (isGC ? 'rgba(52, 211, 153, 0.88)' : 'rgba(96, 165, 250, 0.86)');
              ctx2d.lineWidth = isSnapping ? (2.3 + snapFrac * 1.4) : (isGC ? 1.6 : 1.5);
              if (!hc) {
                ctx2d.shadowColor = isGC ? '#10b981' : '#38bdf8';
                ctx2d.shadowBlur = isSnapping ? (12 + snapFrac * 10) : 9;
              }
              for (var hb = 0; hb < bondCount; hb++) {
                var offsetX = bondCount === 1 ? 0 : (-bondSpan / 2 + (hb / (bondCount - 1)) * bondSpan);
                ctx2d.beginPath();
                ctx2d.moveTo(x + offsetX, topY + baseW * 0.36);
                ctx2d.lineTo(x + offsetX, bY - baseW * 0.36);
                ctx2d.stroke();
              }
              // Traveling resonance glints along hydrogen bonds (live energy transfer)
              if (!prefersReducedMotion && !hc) {
                var glintT = ((phaseTick * 0.032 + i * 0.27) % 1);
                var glintY = (topY + baseW * 0.36) + glintT * ((bY - baseW * 0.36) - (topY + baseW * 0.36));
                ctx2d.setLineDash([]);
                ctx2d.fillStyle = isGC ? 'rgba(167, 243, 208, 0.85)' : 'rgba(191, 219, 254, 0.85)';
                ctx2d.beginPath();
                ctx2d.arc(x, glintY, isGC ? 1.8 : 1.5, 0, Math.PI * 2);
                ctx2d.fill();
              }
              // Base-pair docking snap spark burst when nucleotide mutates or docks
              if (isSnapping) {
                var midBondY = (topY + bY) * 0.5;
                var sparkR = (1 - snapFrac) * baseW * 0.95 + 4;
                ctx2d.setLineDash([]);
                ctx2d.strokeStyle = isGC ? ('rgba(52, 211, 153, ' + (snapFrac * 0.85).toFixed(3) + ')') : ('rgba(96, 165, 250, ' + (snapFrac * 0.85).toFixed(3) + ')');
                ctx2d.lineWidth = 1.6;
                ctx2d.beginPath();
                ctx2d.arc(x, midBondY, sparkR, 0, Math.PI * 2);
                ctx2d.stroke();
                ctx2d.fillStyle = 'rgba(255, 255, 255, ' + (snapFrac * 0.95).toFixed(3) + ')';
                for (var sp = 0; sp < (isGC ? 6 : 4); sp++) {
                  var sa = (sp / (isGC ? 6 : 4)) * Math.PI * 2 + snapAge * 0.004;
                  ctx2d.beginPath();
                  ctx2d.arc(x + Math.cos(sa) * sparkR * 0.85, midBondY + Math.sin(sa) * sparkR * 0.55, 1.8 * snapFrac, 0, Math.PI * 2);
                  ctx2d.fill();
                }
              }
              ctx2d.restore();
            } else if (snapActive && cv._dnaSnapIdx === i) {
              // Transcription RNA-DNA transient snap flash as newly synthesized RNA base docks
              var rxMid = (topY + bottomY + 15) * 0.5;
              var rxSparkR = (1 - snapFrac) * baseW * 0.9 + 5;
              ctx2d.save();
              ctx2d.strokeStyle = 'rgba(244, 114, 182, ' + (snapFrac * 0.88).toFixed(3) + ')';
              ctx2d.lineWidth = 1.8;
              ctx2d.beginPath();
              ctx2d.arc(x, rxMid, rxSparkR, 0, Math.PI * 2);
              ctx2d.stroke();
              ctx2d.restore();
            }

            // Draw 3D base spheres in painter's depth order
            var topChar = tab === 'transcribe' ? comp : base;
            var botChar = (tab === 'transcribe' && i < currentAnimStep) ? (CODING_TO_RNA[base] || base) : (tab === 'transcribe' ? base : comp);
            var botRenderY = (tab === 'transcribe' && i < currentAnimStep) ? (bottomY + 15) : bottomY;
            if (zCue >= 0) {
              draw3DSphere(ctx2d, x, botRenderY, baseW * 0.38, botChar, -zCue);
              draw3DSphere(ctx2d, x, topY, baseW * 0.38, topChar, zCue);
            } else {
              draw3DSphere(ctx2d, x, topY, baseW * 0.38, topChar, zCue);
              draw3DSphere(ctx2d, x, botRenderY, baseW * 0.38, botChar, -zCue);
            }

            // Draw hover rings
            if (i === hoveredIndex) {
              var pulse = prefersReducedMotion ? 1.08 : (1 + 0.14 * Math.sin(_tick * 0.15));
              ctx2d.strokeStyle = 'rgba(250, 204, 21, 0.95)';
              ctx2d.lineWidth = 2.5;
              if (!hc) {
                ctx2d.shadowColor = '#facc15';
                ctx2d.shadowBlur = 10;
              }

              ctx2d.beginPath();
              ctx2d.arc(x, topY, baseW * 0.38 * pulse, 0, Math.PI * 2);
              ctx2d.stroke();

              if (!(tab === 'transcribe' && i < currentAnimStep)) {
                ctx2d.beginPath();
                ctx2d.arc(x, (tab === 'transcribe' ? bottomY + 15 : bottomY), baseW * 0.38 * pulse, 0, Math.PI * 2);
                ctx2d.stroke();
              }
              ctx2d.shadowColor = 'transparent';
              ctx2d.shadowBlur = 0;
            }

            // Draw luminous RNA Polymerase energy halo + transcription-bubble unzipping arc
            if (tab === 'transcribe' && i === currentAnimStep && currentAnimStep < canvasSequence.length) {
              var polR = baseW * 1.72;
              var polPulse = prefersReducedMotion ? 1 : (1 + 0.06 * Math.sin(_tick * 0.12));
              ctx2d.save();
              if (!hc && typeof ctx2d.createRadialGradient === 'function') {
                var polHalo = ctx2d.createRadialGradient(x, midY, polR * 0.15, x, midY, polR * 1.45 * polPulse);
                polHalo.addColorStop(0, 'rgba(216, 180, 254, 0.36)');
                polHalo.addColorStop(0.55, 'rgba(168, 85, 247, 0.20)');
                polHalo.addColorStop(1, 'rgba(168, 85, 247, 0)');
                ctx2d.fillStyle = polHalo;
                ctx2d.beginPath(); ctx2d.arc(x, midY, polR * 1.45 * polPulse, 0, Math.PI * 2); ctx2d.fill();
              }
              ctx2d.strokeStyle = 'rgba(216, 180, 254, 0.78)';
              ctx2d.lineWidth = 1.8;
              if (!hc) { ctx2d.shadowColor = '#a855f7'; ctx2d.shadowBlur = 14; }
              ctx2d.beginPath(); ctx2d.arc(x, midY, polR * polPulse, 0, Math.PI * 2); ctx2d.stroke();
              // Luminous unzipping energy arcs splitting template from nascent RNA
              if (!prefersReducedMotion && !hc) {
                var arcSwing = Math.sin(_tick * 0.18) * 5;
                ctx2d.strokeStyle = 'rgba(244, 114, 182, 0.72)';
                ctx2d.lineWidth = 1.6;
                ctx2d.beginPath();
                ctx2d.moveTo(x - baseW * 1.1, topY);
                ctx2d.quadraticCurveTo(x + arcSwing * 0.5, midY, x - baseW * 1.1, bottomY + 15);
                ctx2d.stroke();
              }
              ctx2d.shadowBlur = 0;
              ctx2d.fillStyle = '#e9d5ff'; ctx2d.font = 'bold 9px sans-serif';
              ctx2d.textAlign = 'center'; ctx2d.textBaseline = 'middle';
              ctx2d.fillText('RNA Pol', x, midY - polR - 10);
              ctx2d.restore();
            }
          }

          ctx2d.fillStyle = '#cbd5e1'; ctx2d.font = 'bold 10px sans-serif'; ctx2d.textAlign = 'left'; ctx2d.textBaseline = 'middle';
          ctx2d.fillText("3'", startX - 18, midY - 25);
          ctx2d.fillText("5'", startX + canvasSequence.length * baseW + 4, midY - 25);
          ctx2d.fillText("5'", startX - 18, midY + 25);
          ctx2d.fillText("3'", startX + canvasSequence.length * baseW + 4, midY + 25);
          ctx2d.fillStyle = '#f8fafc';
          ctx2d.fillText('Template', tab === 'transcribe' ? 10 : startX - 18, tab === 'transcribe' ? 28 : midY - 45);
          ctx2d.fillText(tab === 'transcribe' ? (txStep ? 'RNA / coding reference' : 'Coding reference') : 'Coding', tab === 'transcribe' ? 10 : startX - 18, tab === 'transcribe' ? hh - 20 : midY + 45);

          _tick++;
          cv._dnaTick = _tick; // persist across ref re-fires so the wobble stays continuous
          loop.next(tab === 'build' || txPlaying);
        }
        loop = createDnaCanvasLoop(cv, draw);
        draw();
        dnaCleanup.dnaAnim = loop.stop;
      };

      // ═══ Transcription timer: explicit playback of an owned DNA snapshot ═══
      React.useEffect(function() {
        if (!txPlaying) return;
        var sequence = txSequence, step = txStep, rna = txRNA;
        var timer = setTimeout(function() {
          var latest = dnaTranscriptionRef.current.latest;
          if (!latest || latest.tab !== 'transcribe' || !latest.playing || latest.blocked || latest.sequence !== sequence || latest.step !== step || latest.rna !== rna || !dnaTranscriptionRef.current.running) return;
          setLabToolData(function(prev) {
            var current = prev.dnaLab || {}, attempt = current.txAttempt;
            var currentDNA = typeof current.dnaSequence === 'string' ? current.dnaSequence : 'ATGCGTACCTGAAACTGA';
            if ((current.tab || 'build') !== 'transcribe' || currentDNA !== sequence || !current.animPlaying || !attempt || attempt.sequence !== sequence || attempt.step !== step || attempt.rna !== rna || current.mRNA !== rna || normalizedTranscriptionStep(current.animStep, sequence.length) !== step) return prev;
            var nextStep = step + 1;
            var nextRNA = sequence.substring(0, nextStep).split('').map(function(base) { return CODING_TO_RNA[base] || 'N'; }).join('');
            return _safeMerge(prev, { dnaLab: _safeMerge(current, { txAttempt: { sequence: sequence, step: nextStep, rna: nextRNA }, animStep: nextStep, mRNA: nextRNA, animPlaying: nextStep < sequence.length, txPrediction: null, txCompletedSequence: nextStep === sequence.length ? sequence : '', txFeedback: nextStep === sequence.length ? 'Transcription complete.' : current.txFeedback }) });
          });
        }, 600 / txSpeed);
        return function() { clearTimeout(timer); };
      }, [tab, txPlaying, txStep, txSequence, txRNA, txStale, txMismatch, txSpeed]);
      React.useEffect(function() {
        if (!dnaTranscriptionRef.current.active || txStale || !txComplete || d.txCompletedSequence !== txSequence || d.txRewardedSequence === txSequence || dnaTranscriptionRef.current.reward === txSequence) return;
        dnaTranscriptionRef.current.reward = txSequence;
        dnaTranscriptionRef.current.running = false;
        upd('txRewardedSequence', txSequence);
        if (dnaCompletionRef.current.transcribe === txFullRNA) return;
        dnaCompletionRef.current.transcribe = txFullRNA;
        awardDnaXP('transcribe:' + txFullRNA, 10, 'Completed transcription');
        checkBadge('messenger');
      }, [txComplete, txStale, txSequence, txFullRNA, d.txCompletedSequence, d.txRewardedSequence]);

      // ═══════════════════════════════════════════
      // CANVAS: Replication Fork (callback ref)
      // ═══════════════════════════════════════════
      function normalizedReplicationStep(value, length) {
        var number = Number(value);
        return Number.isFinite(number) ? Math.max(0, Math.min(length, Math.floor(number))) : 0;
      }
      // Legacy partial work is bound to the DNA first displayed in this session.
      if (typeof d.replSequence !== 'string' && dnaReplicationRef.current.legacySequence === null && (Number(d.replStep) > 0 || d.replPlaying)) dnaReplicationRef.current.legacySequence = dnaSeq;
      var replSequence = typeof d.replSequence === 'string' ? d.replSequence : dnaReplicationRef.current.legacySequence !== null ? dnaReplicationRef.current.legacySequence : dnaSeq;
      var replComplement = replSequence.split('').map(function(base) { return BASE_COMPLEMENT[base] || 'N'; }).join('');
      var replStep = normalizedReplicationStep(d.replStep, replSequence.length);
      var replStale = replSequence !== dnaSeq;
      var replValid = /^[ATGC]+$/.test(replSequence);
      var replSpeed = [0.5, 1, 2, 4].indexOf(Number(d.speed)) >= 0 ? Number(d.speed) : 1;
      var replComplete = replValid && replStep === replSequence.length;
      var replPlaying = tab === 'replicate' && !!d.replPlaying && dnaReplicationRef.current.running && replValid && !replStale && !replComplete;
      var replPercent = replSequence.length ? Math.round(replStep / replSequence.length * 100) : 0;
      var replPrediction = d.replPrediction && d.replPrediction.sequence === replSequence && d.replPrediction.step === replStep ? d.replPrediction : null;
      var replChoice = replPrediction && ['A', 'T', 'G', 'C'].indexOf(replPrediction.choice) >= 0 ? replPrediction.choice : '';
      var replStatus = replStale ? 'The active DNA changed. This fork shows your earlier sequence. Reset replication to copy the current DNA.'
        : !replValid ? 'Add a DNA sequence containing A, T, G and C in Build before copying.'
        : replComplete ? 'Replication complete. Two daughter DNA molecules each contain one parental strand and one new complementary strand.'
        : d.replPlaying && !replPlaying ? 'Replication is paused. Choose Resume or copy one base pair at a time.'
        : typeof d.replFeedback === 'string' ? d.replFeedback : 'Ready. Predict the next base, copy one base pair, or run replication.';
      dnaReplicationRef.current.latest = { tab: tab, sequence: replSequence, step: replStep, playing: replPlaying, stale: replStale };
      React.useEffect(function() {
        dnaReplicationRef.current.busy = false;
        if (tab !== 'replicate' || replStale) dnaReplicationRef.current.running = false;
      });
      React.useEffect(function() { return function() { dnaReplicationRef.current.running = false; dnaReplicationRef.current.latest = null; }; }, []);
      function controlDnaReplication(action, value) {
        if (tab !== 'replicate' || dnaReplicationRef.current.busy) return;
        if (action !== 'reset' && action !== 'speed' && (replStale || !replValid)) return;
        if ((action === 'step' || action === 'pick' || action === 'check') && (replPlaying || replComplete)) return;
        if (action === 'check' && !replChoice) return;
        if (action === 'speed' && [0.5, 1, 2, 4].indexOf(value) < 0) return;
        if (action === 'pick' && ['A', 'T', 'G', 'C'].indexOf(value) < 0) return;
        dnaReplicationRef.current.busy = true;
        var expectedSequence = replSequence;
        var nextPlaying = action === 'play' && !replPlaying;
        if (action === 'play' || action === 'reset') dnaReplicationRef.current.running = nextPlaying;
        if (action === 'play' || action === 'step') dnaReplicationRef.current.active = true;
        if (action === 'reset') dnaReplicationRef.current.legacySequence = null;
        setLabToolData(function(prev) {
          var current = prev.dnaLab || {};
          var currentDNA = typeof current.dnaSequence === 'string' ? current.dnaSequence : 'ATGCGTACCTGAAACTGA';
          var snapshot = typeof current.replSequence === 'string' ? current.replSequence : expectedSequence;
          var step = normalizedReplicationStep(current.replStep, snapshot.length);
          var patch = {};
          if (action === 'reset') {
            patch = { replSequence: currentDNA, replStep: 0, replPlaying: false, replPrediction: null, replCompletedSequence: '', replFeedback: 'Replication reset. Predict or copy the first base pair of the current DNA.' };
          } else if (action === 'speed') {
            patch = { speed: value, replFeedback: 'Replication speed set to ' + value + 'x.' };
          } else {
            if (currentDNA !== expectedSequence || snapshot !== expectedSequence || !/^[ATGC]+$/.test(snapshot)) return prev;
            patch.replSequence = snapshot;
            if (action === 'play') {
              if (nextPlaying && step === snapshot.length) { patch.replStep = 0; patch.replCompletedSequence = ''; patch.replPrediction = null; }
              patch.replPlaying = nextPlaying;
              patch.replFeedback = nextPlaying ? 'Replication playing. Use Pause to inspect the fork or make a prediction.' : 'Replication paused at ' + step + ' of ' + snapshot.length + ' base pairs. Predict or copy the next pair when ready.';
            } else if (action === 'step') {
              if (step >= snapshot.length) return prev;
              patch.replStep = step + 1; patch.replPlaying = false; patch.replPrediction = null;
              patch.replFeedback = 'Copied base pair ' + (step + 1) + ': parental ' + snapshot[step] + ' pairs with new ' + (BASE_COMPLEMENT[snapshot[step]] || 'N') + '. ' + (step + 1) + ' of ' + snapshot.length + ' positions copied.';
              if (step + 1 === snapshot.length) patch.replCompletedSequence = snapshot;
            } else if (action === 'pick') {
              patch.replPrediction = { sequence: snapshot, step: step, choice: value, feedback: '' };
            } else if (action === 'check') {
              var prediction = current.replPrediction;
              if (!prediction || prediction.sequence !== snapshot || prediction.step !== step || ['A', 'T', 'G', 'C'].indexOf(prediction.choice) < 0) return prev;
              var expectedBase = BASE_COMPLEMENT[snapshot[step]];
              patch.replPrediction = _safeMerge(prediction, { feedback: (prediction.choice === expectedBase ? 'Correct. ' : 'Try again. ') + snapshot[step] + ' pairs with ' + expectedBase + ' in DNA. The fork stays here until you copy the next base pair.' });
            }
          }
          return _safeMerge(prev, { dnaLab: _safeMerge(current, patch) });
        });
      }

      var _replCanvasRef = function(cv) {
        if (dnaCleanup.replAnim) { dnaCleanup.replAnim(); dnaCleanup.replAnim = null; }
        if (!cv) return;
        if (tab !== 'replicate') return;
        var ctx2d = cv.getContext('2d');
        if (!ctx2d) return;
        var canvasSize = sizeDnaCanvas(cv, ctx2d);
        var w = canvasSize.width, h2 = canvasSize.height;
        var _tick = cv._dnaReplTick || 0;
        var loop = null;
        var currentReplStep = replStep;

        function drawRepl() {
          if (!ctx2d.canvas.isConnected) return;
          canvasSize = sizeDnaCanvas(cv, ctx2d);
          w = canvasSize.width; h2 = canvasSize.height;
          ctx2d.clearRect(0, 0, w, h2);
          var baseW = Math.min(28, Math.max(1, w - 100) / Math.max(1, replSequence.length));
          var startX = (w - replSequence.length * baseW) / 2;
          var midY = h2 / 2;
          var helixAmp = 14;

          ctx2d.fillStyle = '#e2e8f0'; ctx2d.font = 'bold 10px sans-serif'; ctx2d.textAlign = 'left';
          ctx2d.fillText('DNA Replication Fork', 10, 14);
          var hc = isDnaHighContrast();
          var phaseTick = prefersReducedMotion ? 0 : _tick;
          if (typeof cv._dnaReplPrevStep === 'number' && currentReplStep > cv._dnaReplPrevStep) {
            cv._dnaReplSnapIdx = currentReplStep - 1;
            cv._dnaReplSnapAt = Date.now();
          }
          cv._dnaReplPrevStep = currentReplStep;
          var rSnapAge = cv._dnaReplSnapAt ? (Date.now() - cv._dnaReplSnapAt) : 9999;
          var rSnapActive = !prefersReducedMotion && !hc && rSnapAge < 540 && typeof cv._dnaReplSnapIdx === 'number';
          var rSnapFrac = rSnapActive ? (1 - rSnapAge / 540) : 0;

          // Subtle sugar-phosphate Y-fork backbone rails connecting unzipped & intact strands
          if (replSequence.length > 1) {
            ctx2d.save();
            ctx2d.lineWidth = 2.4;
            ctx2d.lineCap = 'round';
            ctx2d.strokeStyle = hc ? '#94a3b8' : 'rgba(56, 189, 248, 0.52)';
            ctx2d.beginPath();
            for (var bi = 0; bi < replSequence.length; bi++) {
              var bx = startX + bi * baseW + baseW / 2;
              var byOff = Math.sin((bi * 0.5) + phaseTick * 0.02) * helixAmp;
              var byTop = (bi < currentReplStep ? midY - 48 : midY - 22) + byOff;
              if (bi === 0) ctx2d.moveTo(bx, byTop); else ctx2d.lineTo(bx, byTop);
            }
            ctx2d.stroke();
            ctx2d.strokeStyle = hc ? '#94a3b8' : 'rgba(20, 184, 166, 0.52)';
            ctx2d.beginPath();
            for (var bj = 0; bj < replSequence.length; bj++) {
              var bjx = startX + bj * baseW + baseW / 2;
              var bjyOff = Math.sin((bj * 0.5) + phaseTick * 0.02) * helixAmp;
              var byBot = (bj < currentReplStep ? midY + 48 : midY + 22) - bjyOff;
              if (bj === 0) ctx2d.moveTo(bjx, byBot); else ctx2d.lineTo(bjx, byBot);
            }
            ctx2d.stroke();
            ctx2d.restore();
          }

          for (var i = 0; i < replSequence.length; i++) {
            var x = startX + i * baseW + baseW / 2;
            var yOff = Math.sin((i * 0.5) + phaseTick * 0.02) * helixAmp;
            var base = replSequence[i];
            var comp = replComplement[i];
            var topY = midY - 22 + yOff;
            var bottomY = midY + 22 - yOff;
            var isGC = (base === 'G' && comp === 'C') || (base === 'C' && comp === 'G');

            ctx2d.font = 'bold ' + Math.max(8, baseW * 0.5) + 'px monospace'; ctx2d.textAlign = 'center'; ctx2d.textBaseline = 'middle';
            if (i >= currentReplStep) {
              ctx2d.fillStyle = BASE_COLORS[base] || '#888';
              ctx2d.beginPath(); ctx2d.arc(x, topY, baseW * 0.35, 0, Math.PI * 2); ctx2d.fill();
              ctx2d.fillStyle = BASE_TEXT_COLORS[base] || '#0f172a'; ctx2d.font = 'bold ' + Math.max(8, baseW * 0.5) + 'px monospace'; ctx2d.textAlign = 'center'; ctx2d.textBaseline = 'middle';
              ctx2d.fillText(base, x, topY);

              // Multi-strand H-bond indicator (3 for G≡C, 2 for A=T)
              var bCnt = isGC ? 3 : 2;
              var bSpan = isGC ? 4 : 2.4;
              ctx2d.setLineDash([2, 2]);
              ctx2d.strokeStyle = isGC ? 'rgba(52, 211, 153, 0.55)' : 'rgba(96, 165, 250, 0.55)';
              for (var rbi = 0; rbi < bCnt; rbi++) {
                var ox = -bSpan / 2 + (rbi / (bCnt - 1)) * bSpan;
                ctx2d.beginPath(); ctx2d.moveTo(x + ox, topY + baseW * 0.35); ctx2d.lineTo(x + ox, bottomY - baseW * 0.35); ctx2d.stroke();
              }
              ctx2d.setLineDash([]);

              ctx2d.fillStyle = BASE_COLORS[comp] || '#888';
              ctx2d.beginPath(); ctx2d.arc(x, bottomY, baseW * 0.35, 0, Math.PI * 2); ctx2d.fill();
              ctx2d.fillStyle = BASE_TEXT_COLORS[comp] || '#0f172a'; ctx2d.fillText(comp, x, bottomY);
            } else {
              var spreadTop = midY - 48 + yOff;
              var spreadBot = midY + 48 - yOff;
              var isReplSnap = rSnapActive && cv._dnaReplSnapIdx === i;
              // Newly formed daughter hydrogen bonds + docking snap flash
              ctx2d.save();
              ctx2d.strokeStyle = isReplSnap
                ? (isGC ? 'rgba(110, 231, 183, ' + (0.65 + rSnapFrac * 0.35).toFixed(3) + ')' : 'rgba(147, 197, 253, ' + (0.65 + rSnapFrac * 0.35).toFixed(3) + ')')
                : (isGC ? 'rgba(52, 211, 153, 0.48)' : 'rgba(96, 165, 250, 0.48)');
              ctx2d.lineWidth = isReplSnap ? (1.8 + rSnapFrac * 1.4) : 1.1;
              if (isReplSnap) { ctx2d.shadowColor = isGC ? '#10b981' : '#38bdf8'; ctx2d.shadowBlur = 10; }
              ctx2d.setLineDash([2, 2]);
              ctx2d.beginPath();
              ctx2d.moveTo(x, spreadTop + baseW * 0.3); ctx2d.lineTo(x, spreadTop + baseW * 0.6);
              ctx2d.moveTo(x, spreadBot - baseW * 0.3); ctx2d.lineTo(x, spreadBot - baseW * 0.6);
              ctx2d.stroke();
              ctx2d.setLineDash([]);
              if (isReplSnap) {
                var snapR = 4 + (1 - rSnapFrac) * baseW * 0.85;
                ctx2d.strokeStyle = isGC ? ('rgba(52, 211, 153, ' + (rSnapFrac * 0.85).toFixed(3) + ')') : ('rgba(96, 165, 250, ' + (rSnapFrac * 0.85).toFixed(3) + ')');
                ctx2d.lineWidth = 1.6;
                ctx2d.beginPath(); ctx2d.arc(x, spreadTop + baseW * 0.45, snapR, 0, Math.PI * 2); ctx2d.stroke();
                ctx2d.beginPath(); ctx2d.arc(x, spreadBot - baseW * 0.45, snapR, 0, Math.PI * 2); ctx2d.stroke();
              }
              ctx2d.restore();

              ctx2d.fillStyle = BASE_COLORS[base] || '#888';
              ctx2d.beginPath(); ctx2d.arc(x, spreadTop, baseW * 0.32, 0, Math.PI * 2); ctx2d.fill();
              ctx2d.fillStyle = BASE_TEXT_COLORS[base] || '#0f172a'; ctx2d.fillText(base, x, spreadTop);
              ctx2d.fillStyle = BASE_COLORS[comp] || '#888'; ctx2d.globalAlpha = 1;
              ctx2d.beginPath(); ctx2d.arc(x, spreadTop + baseW * 0.9, baseW * 0.32, 0, Math.PI * 2); ctx2d.fill();
              ctx2d.fillStyle = BASE_TEXT_COLORS[comp] || '#0f172a'; ctx2d.fillText(comp, x, spreadTop + baseW * 0.9);
              ctx2d.globalAlpha = 1;
              ctx2d.fillStyle = BASE_COLORS[comp] || '#888';
              ctx2d.beginPath(); ctx2d.arc(x, spreadBot, baseW * 0.32, 0, Math.PI * 2); ctx2d.fill();
              ctx2d.fillStyle = BASE_TEXT_COLORS[comp] || '#0f172a'; ctx2d.fillText(comp, x, spreadBot);
              ctx2d.fillStyle = BASE_COLORS[base] || '#888'; ctx2d.globalAlpha = 1;
              ctx2d.beginPath(); ctx2d.arc(x, spreadBot - baseW * 0.9, baseW * 0.32, 0, Math.PI * 2); ctx2d.fill();
              ctx2d.fillStyle = BASE_TEXT_COLORS[base] || '#0f172a'; ctx2d.fillText(base, x, spreadBot - baseW * 0.9);
              ctx2d.globalAlpha = 1;
            }

            if (i === currentReplStep && currentReplStep < replSequence.length) {
              var heliR = baseW * 2.1;
              var heliPulse = prefersReducedMotion ? 1 : (1 + 0.07 * Math.sin(phaseTick * 0.16));
              ctx2d.save();
              if (!hc && typeof ctx2d.createRadialGradient === 'function') {
                var heliGrad = ctx2d.createRadialGradient(x, midY, heliR * 0.12, x, midY, heliR * 1.45 * heliPulse);
                heliGrad.addColorStop(0, 'rgba(216, 180, 254, 0.38)');
                heliGrad.addColorStop(0.55, 'rgba(168, 85, 247, 0.22)');
                heliGrad.addColorStop(1, 'rgba(168, 85, 247, 0)');
                ctx2d.fillStyle = heliGrad;
                ctx2d.beginPath(); ctx2d.arc(x, midY, heliR * 1.45 * heliPulse, 0, Math.PI * 2); ctx2d.fill();
              }
              // Smooth helicase unzipping-fork luminous energy arcs splitting upper/lower strands
              if (!hc) {
                var forkShift = prefersReducedMotion ? 0 : Math.sin(phaseTick * 0.22) * 4;
                ctx2d.strokeStyle = 'rgba(216, 180, 254, 0.82)';
                ctx2d.lineWidth = 2.0;
                ctx2d.shadowColor = '#c084fc'; ctx2d.shadowBlur = 12;
                ctx2d.beginPath();
                ctx2d.moveTo(x + baseW * 0.45, midY);
                ctx2d.quadraticCurveTo(x - baseW * 0.55, midY - 18 + forkShift, x - baseW * 1.35, midY - 46 + yOff);
                ctx2d.moveTo(x + baseW * 0.45, midY);
                ctx2d.quadraticCurveTo(x - baseW * 0.55, midY + 18 - forkShift, x - baseW * 1.35, midY + 46 - yOff);
                ctx2d.stroke();
                if (!prefersReducedMotion) {
                  // Animated energy ripples radiating along the unzipping wedge
                  for (var wi = 0; wi < 2; wi++) {
                    var wProg = ((phaseTick * 0.035 + wi * 0.5) % 1);
                    var wR = heliR * (0.45 + wProg * 0.95);
                    ctx2d.strokeStyle = 'rgba(192, 132, 252, ' + ((1 - wProg) * 0.55).toFixed(3) + ')';
                    ctx2d.lineWidth = 1.2;
                    ctx2d.beginPath();
                    ctx2d.arc(x, midY, wR, Math.PI * 0.68, Math.PI * 1.32);
                    ctx2d.stroke();
                  }
                }
              }
              ctx2d.strokeStyle = 'rgba(192, 132, 252, 0.78)'; ctx2d.lineWidth = 1.6;
              if (!hc) { ctx2d.shadowColor = '#a855f7'; ctx2d.shadowBlur = 12; }
              ctx2d.beginPath(); ctx2d.arc(x, midY, heliR * 0.88 * heliPulse, 0, Math.PI * 2); ctx2d.stroke();
              ctx2d.shadowBlur = 0;
              ctx2d.fillStyle = '#e9d5ff'; ctx2d.font = 'bold 9px sans-serif'; ctx2d.textAlign = 'center';
              ctx2d.fillText('Helicase', x, midY - baseW * 2.2);
              ctx2d.fillStyle = '#34d399'; ctx2d.font = 'bold 7.5px sans-serif';
              ctx2d.fillText('DNA Pol III', x, midY + baseW * 2.5);
              ctx2d.restore();
            }
          }

          ctx2d.fillStyle = '#94a3b8'; ctx2d.font = 'bold 9px sans-serif'; ctx2d.textAlign = 'right';
          ctx2d.fillText("5' \u2192 3' (upper template)", w - 10, 36);
          ctx2d.textAlign = 'left';
          ctx2d.fillText("3' \u2192 5' (lower template)", 10, h2 - 18);

          _tick++;
          cv._dnaReplTick = _tick; // preserve helix phase when each replication step reattaches the callback ref
          loop.next(replPlaying && currentReplStep < replSequence.length);
        }
        loop = createDnaCanvasLoop(cv, drawRepl);
        drawRepl();
        dnaCleanup.replAnim = loop.stop;
      };

      // ═══════════════════════════════════════════
      // CANVAS: Translation (callback ref)
      // ═══════════════════════════════════════════
      var _translationCanvasRef = function(cv) {
        if (dnaCleanup.transAnim) { dnaCleanup.transAnim(); dnaCleanup.transAnim = null; }
        if (!cv) return;
        if (tab !== 'translate') return;
        var ctx2d = cv.getContext('2d');
        if (!ctx2d) return;
        var canvasSize = sizeDnaCanvas(cv, ctx2d);
        var w = canvasSize.width, hh = canvasSize.height;
        var _tick = cv._dnaTransTick || 0;
        var loop = null;
        var lastStep = cv._dnaTransStep != null ? cv._dnaTransStep : -1;
        var stepStartTime = lastStep === transStep && cv._dnaTransStepStart ? cv._dnaTransStepStart : Date.now();

        function drawTRNA(ctx, x, y, anticodon, aaChar, hasAA, alpha) {
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.8)';
          ctx.lineWidth = 1.5;
          ctx.shadowColor = '#0ea5e9';
          ctx.shadowBlur = 4;
          
          // Cloverleaf structure
          ctx.beginPath();
          ctx.moveTo(x, y - 15); ctx.lineTo(x, y);
          ctx.arc(x - 9, y - 8, 4, 0, Math.PI * 2);
          ctx.arc(x + 9, y - 8, 4, 0, Math.PI * 2);
          ctx.arc(x, y + 8, 6, 0, Math.PI * 2);
          ctx.stroke();
          ctx.shadowBlur = 0;

          if (anticodon) {
            ctx.fillStyle = '#bae6fd';
            ctx.font = 'bold 7px monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(anticodon, x, y + 8);
          }

          if (hasAA && aaChar) {
            var aaColor = (AA_PROPS[aaChar] && AA_PROPS[aaChar].color) || '#cbd5e1';
            var r = 6;
            var grad = ctx.createRadialGradient(x - r*0.3, y - 20 - r*0.3, r*0.1, x, y - 20, r);
            grad.addColorStop(0, '#ffffff');
            grad.addColorStop(0.3, aaColor);
            grad.addColorStop(1, '#222');
            ctx.fillStyle = grad;
            ctx.beginPath(); ctx.arc(x, y - 20, r, 0, Math.PI * 2); ctx.fill();

            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 6px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText((AA_PROPS[aaChar] && AA_PROPS[aaChar].abbr) || aaChar.substring(0,1), x, y - 20);
          }
          ctx.restore();
        }

        function drawTrans() {
          if (!ctx2d.canvas.isConnected) return;
          canvasSize = sizeDnaCanvas(cv, ctx2d);
          w = canvasSize.width; hh = canvasSize.height;
          ctx2d.clearRect(0, 0, w, hh);

          // Track step duration & progress
          var duration = 800 / speed;
          if (transStep !== lastStep) {
            lastStep = transStep;
            stepStartTime = Date.now();
            cv._dnaTransStep = lastStep;
            cv._dnaTransStepStart = stepStartTime;
          }
          var pct = transPlaying ? (prefersReducedMotion ? 1 : Math.min(1, (Date.now() - stepStartTime) / duration)) : 0;

          var midY = hh / 2 + 10;
          var yChannel = midY + 15;

          // ─── 1. DRAW RIBOSOME ENVELOPE (luminous bioluminescent subunits) ───
          ctx2d.save();
          var riboAura = ctx2d.createRadialGradient(w / 2, yChannel - 16, 12, w / 2, yChannel - 16, 118);
          riboAura.addColorStop(0, 'rgba(52, 211, 153, 0.24)');
          riboAura.addColorStop(0.6, 'rgba(16, 185, 129, 0.08)');
          riboAura.addColorStop(1, 'rgba(16, 185, 129, 0)');
          ctx2d.fillStyle = riboAura;
          ctx2d.beginPath(); ctx2d.arc(w / 2, yChannel - 16, 118, 0, Math.PI * 2); ctx2d.fill();

          ctx2d.shadowColor = 'rgba(16, 185, 129, 0.42)';
          ctx2d.shadowBlur = 14;

          // Large Subunit (top emerald-teal molecular dome with specular gradient)
          var lgGrad = ctx2d.createLinearGradient(w / 2, yChannel - 85, w / 2, yChannel - 5);
          lgGrad.addColorStop(0, 'rgba(52, 211, 153, 0.28)');
          lgGrad.addColorStop(1, 'rgba(16, 185, 129, 0.12)');
          ctx2d.fillStyle = lgGrad;
          ctx2d.strokeStyle = 'rgba(52, 211, 153, 0.78)';
          ctx2d.lineWidth = 2;
          ctx2d.beginPath();
          ctx2d.moveTo(w / 2 - 90, yChannel - 5);
          ctx2d.bezierCurveTo(w / 2 - 90, yChannel - 85, w / 2 + 90, yChannel - 85, w / 2 + 90, yChannel - 5);
          ctx2d.closePath();
          ctx2d.fill();
          ctx2d.stroke();

          // Small Subunit (bottom capsule using safe rounded rect)
          var smGrad = ctx2d.createLinearGradient(w / 2, yChannel + 5, w / 2, yChannel + 35);
          smGrad.addColorStop(0, 'rgba(52, 211, 153, 0.26)');
          smGrad.addColorStop(1, 'rgba(6, 182, 212, 0.14)');
          ctx2d.fillStyle = smGrad;
          ctx2d.strokeStyle = 'rgba(52, 211, 153, 0.72)';
          ctx2d.beginPath();
          dnaSafeRoundRect(ctx2d, w / 2 - 80, yChannel + 5, 160, 30, 10);
          ctx2d.fill();
          ctx2d.stroke();
          ctx2d.restore();

          // E, P, A Site Boxes
          var xP = w / 2;
          var xE = w / 2 - 45;
          var xA = w / 2 + 45;

          ctx2d.strokeStyle = 'rgba(255, 255, 255, 0.15)';
          ctx2d.lineWidth = 1;
          ctx2d.setLineDash([2, 2]);
          [xE, xP, xA].forEach(function(slotX) {
            ctx2d.strokeRect(slotX - 15, yChannel - 50, 30, 45);
          });
          ctx2d.setLineDash([]);

          // EPA Labels
          ctx2d.fillStyle = 'rgba(16, 185, 129, 0.8)';
          ctx2d.font = 'bold 9px sans-serif';
          ctx2d.textAlign = 'center';
          ctx2d.fillText('E', xE, yChannel - 55);
          ctx2d.fillText('P', xP, yChannel - 55);
          ctx2d.fillText('A', xA, yChannel - 55);

          // ─── 2. DRAW mRNA STRAND ───
          // Draw mRNA backbone
          ctx2d.strokeStyle = '#a855f7';
          ctx2d.lineWidth = 3;
          ctx2d.beginPath();
          ctx2d.moveTo(0, yChannel + 15);
          ctx2d.lineTo(w, yChannel + 15);
          ctx2d.stroke();

          var codonW = 42;
          var startX = w / 2; // P-site align

          var codons = dnaTranslationCodons.map(function(entry) { return entry.codon; });
          codons.forEach(function(codon, idx) {
            // codon horizontal center
            var cx = startX + (idx - transStep - pct) * codonW;
            if (cx < -40 || cx > w + 40) return;

            // Draw 3 bases inside the codon
            for (var b = 0; b < 3; b++) {
              var baseChar = codon[b];
              var bx = cx - 12 + b * 12;
              var baseColor = BASE_COLORS[baseChar] || '#888';

              // Draw base dot
              ctx2d.fillStyle = baseColor;
              ctx2d.beginPath();
              ctx2d.arc(bx, yChannel + 15, 4.5, 0, Math.PI * 2);
              ctx2d.fill();

              // Draw base label
              ctx2d.fillStyle = '#fff';
              ctx2d.font = 'bold 6px monospace';
              ctx2d.fillText(baseChar, bx, yChannel + 15);
            }

            // Codon boundary bracket + animated mRNA codon readout pulse at active P/A sites
            var isReadoutActive = (idx === transStep || (transPlaying && idx === transStep + 1));
            var hcTrans = isDnaHighContrast();
            if (isReadoutActive && !hcTrans) {
              var readoutPulse = prefersReducedMotion ? 0.55 : (0.42 + 0.38 * Math.sin(_tick * 0.16 + idx));
              ctx2d.save();
              if (typeof ctx2d.createLinearGradient === 'function') {
                var beamGrad = ctx2d.createLinearGradient(cx, yChannel - 16, cx, yChannel + 24);
                beamGrad.addColorStop(0, 'rgba(52, 211, 153, 0)');
                beamGrad.addColorStop(0.5, 'rgba(52, 211, 153, ' + (readoutPulse * 0.32).toFixed(3) + ')');
                beamGrad.addColorStop(1, 'rgba(192, 132, 252, ' + (readoutPulse * 0.42).toFixed(3) + ')');
                ctx2d.fillStyle = beamGrad;
                ctx2d.fillRect(cx - 17, yChannel - 16, 34, 40);
              }
              ctx2d.strokeStyle = 'rgba(110, 231, 183, ' + (readoutPulse * 0.85).toFixed(3) + ')';
              ctx2d.lineWidth = 1.6;
              ctx2d.beginPath();
              ctx2d.moveTo(cx - 16, yChannel + 22);
              ctx2d.lineTo(cx - 16, yChannel + 26);
              ctx2d.lineTo(cx + 16, yChannel + 26);
              ctx2d.lineTo(cx + 16, yChannel + 22);
              ctx2d.stroke();
              ctx2d.restore();
            } else {
              ctx2d.strokeStyle = 'rgba(168, 85, 247, 0.3)';
              ctx2d.lineWidth = 1;
              ctx2d.beginPath();
              ctx2d.moveTo(cx - 16, yChannel + 22);
              ctx2d.lineTo(cx - 16, yChannel + 25);
              ctx2d.lineTo(cx + 16, yChannel + 25);
              ctx2d.lineTo(cx + 16, yChannel + 22);
              ctx2d.stroke();
            }

            ctx2d.fillStyle = isReadoutActive ? '#d8b4fe' : 'rgba(168, 85, 247, 0.7)';
            ctx2d.font = 'bold 7px sans-serif';
            ctx2d.fillText(codon, cx, yChannel + 32);
          });

          // ─── 3. DRAW ANIMATING tRNAs & POLYPEPTIDE CHAIN ───
          // tRNA 1: Exiting E-site
          if (transStep > 0) {
            var t1Codon = codons[transStep - 1];
            var compMap = { 'A':'U', 'U':'A', 'G':'C', 'C':'G' };
            var t1Anti = t1Codon ? t1Codon.split('').map(function(c) { return compMap[c] || 'U'; }).join('') : '';

            var t1X = xE - pct * 35;
            var t1Y = (yChannel - 20) - pct * 60;
            var t1Alpha = Math.max(0, 1 - pct * 1.5);
            drawTRNA(ctx2d, t1X, t1Y, t1Anti, null, false, t1Alpha);
          }

          // tRNA 2: P-site shifting to E-site
          var t2Codon = transStep > 0 ? codons[transStep - 1] : null;
          if (t2Codon) {
            var compMap = { 'A':'U', 'U':'A', 'G':'C', 'C':'G' };
            var t2Anti = t2Codon.split('').map(function(c) { return compMap[c] || 'U'; }).join('');
            var t2X = xP - pct * codonW;
            var t2Y = yChannel - 20;
            var t2AA = CODON_TABLE[t2Codon];
            var t2HasAA = pct < 0.4;
            drawTRNA(ctx2d, t2X, t2Y, t2Anti, t2AA, t2HasAA, 1);
          }

          // tRNA 3: Incoming A-site landing & shifting to P-site
          var t3Codon = transStep < codons.length ? codons[transStep] : null;
          if (t3Codon && transPlaying) {
            var compMap = { 'A':'U', 'U':'A', 'G':'C', 'C':'G' };
            var t3Anti = t3Codon.split('').map(function(c) { return compMap[c] || 'U'; }).join('');
            
            var t3X = xA - pct * codonW;
            var t3Y = yChannel - 20;
            if (pct < 0.5) {
              var f = (0.5 - pct) * 2;
              t3Y = (yChannel - 20) + f * 50;
            }
            var t3AA = CODON_TABLE[t3Codon];
            drawTRNA(ctx2d, t3X, t3Y, t3Anti, t3AA, true, 1);
          }

          // ─── 4. DRAW GROWING POLYPEPTIDE CHAIN ───
          if (builtProtein.length > 0) {
            var anchorX, anchorY;
            if (pct < 0.4) {
              anchorX = xP - pct * codonW;
              anchorY = yChannel - 40;
            } else {
              var t3X = xA - pct * codonW;
              var t3Y = yChannel - 20;
              if (pct < 0.5) {
                var f = (0.5 - pct) * 2;
                t3Y = (yChannel - 20) + f * 50;
              }
              anchorX = t3X;
              anchorY = t3Y - 20;
            }

            ctx2d.strokeStyle = '#94a3b8';
            ctx2d.lineWidth = 1.5;
            
            var prevX = anchorX;
            var prevY = anchorY;
            var hcChain = isDnaHighContrast();

            // Peptide-bond transfer catchlight flash when nascent chain transfers from P-site to A-site
            if (transPlaying && pct >= 0.32 && pct <= 0.62 && !prefersReducedMotion && !hcChain && typeof ctx2d.createRadialGradient === 'function') {
              var pepIntensity = 1 - Math.abs(pct - 0.47) / 0.15;
              var pepGlow = ctx2d.createRadialGradient(anchorX, anchorY, 1, anchorX, anchorY, 14 + pepIntensity * 8);
              pepGlow.addColorStop(0, 'rgba(254, 240, 138, ' + (pepIntensity * 0.78).toFixed(3) + ')');
              pepGlow.addColorStop(0.55, 'rgba(52, 211, 153, ' + (pepIntensity * 0.42).toFixed(3) + ')');
              pepGlow.addColorStop(1, 'rgba(52, 211, 153, 0)');
              ctx2d.fillStyle = pepGlow;
              ctx2d.beginPath();
              ctx2d.arc(anchorX, anchorY, 14 + pepIntensity * 8, 0, Math.PI * 2);
              ctx2d.fill();
            }

            for (var k = builtProtein.length - 1; k >= 0; k--) {
              var aaData = builtProtein[k];
              var aaChar = aaData.aa;
              var depth = builtProtein.length - 1 - k;

              var sx = anchorX + (prefersReducedMotion ? 0 : Math.sin(_tick * 0.06 + depth * 0.5) * 5);
              var sy = anchorY - 14 - depth * 12;

              ctx2d.strokeStyle = hcChain ? '#e2e8f0' : 'rgba(148, 163, 184, 0.85)';
              ctx2d.lineWidth = 1.6;
              ctx2d.beginPath();
              ctx2d.moveTo(prevX, prevY);
              ctx2d.lineTo(sx, sy);
              ctx2d.stroke();

              var aaColor = (AA_PROPS[aaChar] && AA_PROPS[aaChar].color) || '#cbd5e1';
              var r = 5.5;
              if (!hcChain && typeof ctx2d.createRadialGradient === 'function') {
                var grad = ctx2d.createRadialGradient(sx - r*0.3, sy - r*0.3, r*0.1, sx, sy, r);
                grad.addColorStop(0, '#ffffff');
                grad.addColorStop(0.3, aaColor);
                grad.addColorStop(1, '#222');
                ctx2d.fillStyle = grad;
              } else {
                ctx2d.fillStyle = aaColor;
              }
              ctx2d.beginPath();
              ctx2d.arc(sx, sy, r, 0, Math.PI * 2);
              ctx2d.fill();

              // Growing amino-acid chain shimmering rim catchlights
              if (!hcChain) {
                var glintA = prefersReducedMotion ? 0.55 : (0.42 + 0.44 * Math.max(0, Math.sin(_tick * 0.12 - depth * 0.7)));
                ctx2d.fillStyle = 'rgba(255, 255, 255, ' + glintA.toFixed(3) + ')';
                ctx2d.beginPath();
                dnaSafeEllipse(ctx2d, sx - r * 0.32, sy - r * 0.34, r * 0.28, r * 0.16, -0.5, 0, Math.PI * 2);
                ctx2d.fill();
              }

              ctx2d.fillStyle = '#ffffff';
              ctx2d.font = 'bold 5px sans-serif';
              ctx2d.fillText((AA_PROPS[aaChar] && AA_PROPS[aaChar].abbr) || aaChar.substring(0,1), sx, sy);

              prevX = sx;
              prevY = sy;
            }
          }

          _tick++;
          cv._dnaTransTick = _tick;
          cv._dnaTransStep = lastStep;
          cv._dnaTransStepStart = stepStartTime;
          loop.next(transPlaying);
        }
        loop = createDnaCanvasLoop(cv, drawTrans);
        drawTrans();
        dnaCleanup.transAnim = loop.stop;
      };

      // ═══ Replication timer: explicit playback, paused on revisiting the activity ═══
      React.useEffect(function() {
        if (!replPlaying) return;
        var sequence = replSequence, step = replStep;
        var timer = setTimeout(function() {
          var latest = dnaReplicationRef.current.latest;
          if (!latest || latest.tab !== 'replicate' || !latest.playing || latest.stale || latest.sequence !== sequence || latest.step !== step || !dnaReplicationRef.current.running) return;
          setLabToolData(function(prev) {
            var current = prev.dnaLab || {};
            if (current.dnaSequence !== undefined && current.dnaSequence !== sequence || current.replSequence !== sequence || !current.replPlaying || normalizedReplicationStep(current.replStep, sequence.length) !== step) return prev;
            var nextStep = step + 1;
            return _safeMerge(prev, { dnaLab: _safeMerge(current, {
              replStep: nextStep, replPrediction: null, replPlaying: nextStep < sequence.length,
              replCompletedSequence: nextStep === sequence.length ? sequence : '',
              replFeedback: nextStep === sequence.length ? 'Replication complete.' : current.replFeedback
            }) });
          });
        }, 500 / replSpeed);
        return function() { clearTimeout(timer); };
      }, [tab, replPlaying, replStep, replSequence, replStale, replSpeed]);
      React.useEffect(function() {
        if (!dnaReplicationRef.current.active || replStale || !replComplete || d.replCompletedSequence !== replSequence || d.replRewardedSequence === replSequence || dnaReplicationRef.current.reward === replSequence) return;
        dnaReplicationRef.current.reward = replSequence;
        dnaReplicationRef.current.running = false;
        upd('replRewardedSequence', replSequence);
        var completionKey = replSequence + ':' + replSequence.length;
        if (dnaCompletionRef.current.replicate === completionKey) return;
        dnaCompletionRef.current.replicate = completionKey;
        awardDnaXP('replicate:' + completionKey, 15, 'Completed DNA replication');
        addToast('\uD83E\uDDEC Replication complete! Two daughter strands formed.', 'success');
        if (typeof stemCelebrate === 'function') stemCelebrate();
        checkBadge('copyMachine');
        if (replSpeed >= 4) checkBadge('speedDemon');
      }, [replComplete, replStale, replSequence, d.replCompletedSequence, d.replRewardedSequence, replSpeed]);

      // ═══ Translation state + timer ═══
      var transStep = d.transStep || 0;
      var transPlaying = !!d.transPlaying;
      var builtProtein = Array.isArray(d.builtProtein) ? d.builtProtein : [];
      // One codon per press. Landing on the stop codon hands off to the playback effect, which ends the
      // chain, announces it and records completion exactly as Play does.
      var transStepN = Math.max(0, Math.min(dnaTranslationCodons.length, Math.floor(Number(transStep)) || 0));
      var transNextEntry = dnaTranslationCodons[transStepN] || null;
      var transCanStep = !transPlaying && dnaSelectedReadingFrame.startIndex >= 0 && !!transNextEntry && transNextEntry.aa !== 'Stop';
      function stepDnaTranslation() {
        if (!transCanStep) return;
        var after = dnaTranslationCodons[transStepN + 1] || null;
        updMulti({ transStep: transStepN + 1, builtProtein: builtProtein.concat([{ codon: transNextEntry.codon, aa: transNextEntry.aa, pos: transNextEntry.pos }]), transPlaying: !!(after && after.aa === 'Stop') });
        announceToSR('Codon ' + transNextEntry.codon + ' = ' + (AA_PROPS[transNextEntry.aa] ? AA_PROPS[transNextEntry.aa].full : transNextEntry.aa));
      }

      React.useEffect(function() {
      if (tab === 'translate' && transPlaying) {
        var tEntry = dnaTranslationCodons[transStep] || null;
        if (!tEntry || tEntry.aa === 'Stop') {
          updMulti({ transPlaying: false, protein: builtProtein });
          var completionKey = fullMRNA + ':frame' + dnaReadingFrame + ':' + builtProtein.length;
          if (dnaCompletionRef.current.translate !== completionKey) {
            dnaCompletionRef.current.translate = completionKey;
            announceToSR('Translation complete in reading frame plus ' + dnaReadingFrame + '. Protein has ' + builtProtein.length + ' amino acids.');
            awardDnaXP('translate:' + completionKey, 15, 'Completed translation');
            checkBadge('ribosomePro');
          }
        } else {
          var timer = setTimeout(function() {
            updMulti({ transStep: transStep + 1, builtProtein: builtProtein.concat([{ codon: tEntry.codon, aa: tEntry.aa, pos: tEntry.pos }]) });
            announceToSR('Codon ' + tEntry.codon + ' = ' + (AA_PROPS[tEntry.aa] ? AA_PROPS[tEntry.aa].full : tEntry.aa));
          }, 800 / speed);
          return function() { clearTimeout(timer); };
        }
      }
      }, [tab, transPlaying, transStep, fullMRNA, builtProtein, speed, dnaReadingFrame]);

      // ═══ CHALLENGE HELPERS ═══
      var challengeTier = validDnaChallengeTier(d.challengeTier);
      function validDnaChallengeTier(value) { return [0, 1, 2].indexOf(value) >= 0 ? value : 0; }
      function cancelDnaQuizRequest(kind) {
        dnaQuizRef.current.owners[kind] = ++dnaQuizRef.current.serial;
        dnaQuizRef.current.pending[kind] = null;
      }
      function ownsDnaQuizRequest(request, data) {
        if (!dnaQuizRef.current.alive || dnaQuizRef.current.owners[request.kind] !== request.id || dnaQuizTabRef.current !== request.kind) return false;
        if (request.kind === 'challenge') return data.challengeQ === request.expected.question && validDnaChallengeTier(data.challengeTier) === request.expected.tier;
        return data.battleOrder === request.expected.order && (data.battleRound || 0) === request.expected.round && !data.battleDone;
      }
      function queueDnaQuizFocus(kind, id, origin) {
        if (typeof document !== 'undefined' && origin && document.activeElement === origin) {
          dnaQuizRef.current.focus = { kind: kind, id: id, origin: origin, token: dnaQuizRef.current.owners[kind] };
        }
      }
      function commitDnaQuizRequest(request, patch) {
        if (!ownsDnaQuizRequest(request, dnaQuizDataRef.current)) return;
        dnaQuizRef.current.pending[request.kind] = null;
        var setter = _dnaSetDataRef.current;
        if (typeof setter !== 'function') return;
        setter(function(prev) {
          if (!ownsDnaQuizRequest(request, (prev && prev.dnaLab) || {})) return prev;
          return _safeMerge(prev, { dnaLab: _safeMerge(prev && prev.dnaLab, patch) });
        });
      }
      function requestDnaQuiz(kind, prompt, temperature, expected, trigger, ready, fallback) {
        if (!_dnaAiUsable() || dnaActiveCrisis) return;
        var existing = dnaQuizRef.current.pending[kind];
        if (existing && ownsDnaQuizRequest(existing, dnaQuizDataRef.current)) return;
        cancelDnaQuizRequest(kind);
        var request = { id: dnaQuizRef.current.owners[kind], kind: kind, expected: expected, trigger: trigger, prompt: prompt, temperature: temperature, provider: rawCallGemini, ready: ready, fallback: fallback, started: false };
        dnaQuizRef.current.pending[kind] = request;
        upd(kind === 'challenge' ? 'aiChallengeLoading' : 'battleAILoading', true);
      }
      // Start providers after the requested question/round has committed, so
      // immediate responses are owned just like delayed responses.
      function runDnaQuizRequest(request) {
        request.started = true;
        Promise.resolve().then(function() {
          if (!_dnaMountedRef.current || !ownsDnaQuizRequest(request, dnaQuizDataRef.current)) return;
          if (!_dnaAiUsable() || dnaActiveCrisis || typeof request.provider !== 'function') throw new Error('No quiz provider');
          return request.provider(request.prompt, true, false, request.temperature);
        }).then(function(response) {
          if (!_dnaMountedRef.current || !ownsDnaQuizRequest(request, dnaQuizDataRef.current)) return;
          var parsed;
          try {
            parsed = JSON.parse((typeof response === 'string' ? response : '').replace(/```json\s*/gi, '').replace(/```/g, '').trim(), function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
            if (!parsed || typeof parsed.question !== 'string' || !parsed.question.trim() || typeof parsed.answer !== 'string' || !parsed.answer.trim() || (parsed.hint != null && typeof parsed.hint !== 'string')) throw new Error('Invalid quiz');
            parsed = { question: parsed.question.trim(), answer: parsed.answer.trim(), hint: typeof parsed.hint === 'string' ? parsed.hint : '' };
          } catch (error) { request.fallback(request); return; }
          request.ready(parsed, request);
        }).catch(function() { if (_dnaMountedRef.current && ownsDnaQuizRequest(request, dnaQuizDataRef.current)) request.fallback(request); });
      }
      function quizEnter(event, action) {
        if (event.key !== 'Enter' || event.repeat || event.isComposing || event.keyCode === 229 || (event.nativeEvent && (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229))) return;
        event.preventDefault(); action(event.currentTarget);
      }
      function staticDnaChallenge(tier) {
        var tierQs = CHALLENGE_QS.filter(function(q) { return q.tier === tier; });
        var q = tierQs[Math.floor(Math.random() * tierQs.length)];
        return { type: 'static', question: q.q, answer: q.a, hint: q.h };
      }
      function generateChallenge(event) {
        cancelDnaQuizRequest('challenge'); dnaQuizRef.current.challengeCheck = false;
        _dnaChallengeInstanceRef.current++;
        queueDnaQuizFocus('challenge', 'dna-challenge-question', event && event.currentTarget);
        updMulti({ challengeQ: staticDnaChallenge(challengeTier), challengeAnswer: '', challengeFeedback: '', challengeSolved: false, challengeAttempts: 0, aiChallengeLoading: false });
      }
      function generateAIChallenge(next, trigger) {
        if (d.aiChallengeLoading || !_dnaAiUsable() || dnaActiveCrisis) return;
        var gradeCtx = next ? gradeText('kindergarten', '3rd-5th grade', '6th-8th grade', '9th-12th grade AP Bio') : gradeText('kindergarten (ages 5-7), very simple', '3rd-5th grade', '6th-8th grade', '9th-12th grade AP Biology level');
        var fencedSeq = fenceDnaStudentInput(dnaSeq.substring(0, next ? 12 : 15), 40);
        var prompt = next
          ? 'Generate a genetics quiz question for ' + gradeCtx + '. DNA: ' + fencedSeq + '. Return ONLY JSON: {"question":"...","answer":"...","hint":"..."}. Answer 1-3 words.'
          : 'Generate a genetics/DNA quiz question for ' + gradeCtx + ' students. DNA: ' + fencedSeq + '. Return ONLY valid JSON: {"question":"...","answer":"...","hint":"..."}. Topics: DNA structure, base pairing, replication, transcription, translation, mutations, codons, amino acids, genetic disorders. Answer should be 1-3 words.';
        requestDnaQuiz('challenge', prompt, 0.7, { question: d.challengeQ, tier: challengeTier }, trigger, function(parsed, request) {
          dnaQuizRef.current.challengeCheck = false;
          _dnaChallengeInstanceRef.current++;
          queueDnaQuizFocus('challenge', 'dna-challenge-question', request.trigger);
          commitDnaQuizRequest(request, { challengeQ: { type: 'ai', question: parsed.question, answer: parsed.answer, hint: parsed.hint, isAI: true }, challengeAnswer: '', challengeFeedback: '', challengeSolved: false, challengeAttempts: 0, aiChallengeLoading: false });
        }, function(request) {
          dnaQuizRef.current.challengeCheck = false;
          _dnaChallengeInstanceRef.current++;
          queueDnaQuizFocus('challenge', 'dna-challenge-question', request.trigger);
          commitDnaQuizRequest(request, { challengeQ: staticDnaChallenge(request.expected.tier), challengeAnswer: '', challengeFeedback: 'AI question unavailable. An authored question is ready.', challengeSolved: false, challengeAttempts: 0, aiChallengeLoading: false });
        });
      }
      function stopChallengeAI(origin) {
        cancelDnaQuizRequest('challenge');
        queueDnaQuizFocus('challenge', challengeQ ? 'dna-challenge-ai-next' : 'dna-challenge-ai-start', origin);
        updMulti({ aiChallengeLoading: false, challengeFeedback: 'Question generation stopped. Your current work is kept.', challengeSolved: challengeSolved });
      }
      function checkChallenge() {
        if (dnaQuizTabRef.current !== 'challenge' || !challengeQ || !challengeAnswer.trim() || challengeSolved || d.aiChallengeLoading || dnaQuizRef.current.challengeCheck) return;
        dnaQuizRef.current.challengeCheck = true;
        var answers = challengeQ.answer.split(',');
        var correct = answers.some(function(a) { return challengeAnswer.trim().toUpperCase() === a.trim().toUpperCase(); });
        var attempt = (d.challengeAttempts || 0) + 1;
        if (correct) {
          var newStreak = (d.challengeStreak || 0) + 1;
          var bonus = newStreak >= 3 ? 5 : 0;
          updMulti({ challengeFeedback: '\u2705 Correct!' + (bonus ? ' (+' + bonus + ' streak bonus!)' : ''), challengeSolved: true, challengeAttempts: attempt, score: score + 10 + bonus, challengeStreak: newStreak });
          awardDnaXP('challenge:' + _dnaChallengeInstanceRef.current + ':' + String(challengeQ.question || '').slice(0, 48), 10, 'Challenge correct');
          if (typeof stemCelebrate === 'function') stemCelebrate();
          if (score + 10 >= 50) checkBadge('quizWhiz');
          if (newStreak >= 5) checkBadge('streakMaster');
        } else {
          updMulti({ challengeFeedback: '\u274c The answer is ' + answers[0] + '. ' + (challengeQ.hint || ''), challengeAttempts: attempt, challengeStreak: 0 });
        }
      }

      var DNA_SCENARIO_OPTIONS = [
        {
          id: 'frameshift_deletion',
          label: 'Delete one base',
          mutationType: 'Deletion',
          choices: [
            {
              value: 'Frameshift',
              label: gradeText('The groups of 3 shift', 'Groups of 3 shift (frameshift)', 'Frameshift - downstream codons regroup', 'Frameshift - the downstream reading frame changes'),
              description: gradeText('The next groups start in new places, so the protein message can change from there.', 'The groups of 3 restart in new places after the edit.', 'Downstream bases are regrouped into different codons.', 'The downstream reading frame changes, regrouping later codons.')
            },
            {
              value: 'In-frame indel',
              label: gradeText('The groups stay lined up', 'Groups of 3 stay lined up (in-frame)', 'In-frame edit - downstream codons stay aligned', 'In-frame indel - the downstream reading frame is preserved'),
              description: gradeText('The next groups still start in the same places.', 'The groups of 3 keep the same starting places after the edit.', 'Downstream codons stay aligned in the original reading frame.', 'The downstream reading frame is preserved, so later codon boundaries stay aligned.')
            }
          ]
        },
        {
          id: 'frameshift_insertion',
          label: 'Insert one base',
          mutationType: 'Insertion',
          choices: [
            {
              value: 'Frameshift',
              label: gradeText('The groups of 3 shift', 'Groups of 3 shift (frameshift)', 'Frameshift - downstream codons regroup', 'Frameshift - the downstream reading frame changes'),
              description: gradeText('The next groups start in new places, so the protein message can change from there.', 'The groups of 3 restart in new places after the edit.', 'Downstream bases are regrouped into different codons.', 'The downstream reading frame changes, regrouping later codons.')
            },
            {
              value: 'In-frame indel',
              label: gradeText('The groups stay lined up', 'Groups of 3 stay lined up (in-frame)', 'In-frame edit - downstream codons stay aligned', 'In-frame indel - the downstream reading frame is preserved'),
              description: gradeText('The next groups still start in the same places.', 'The groups of 3 keep the same starting places after the edit.', 'Downstream codons stay aligned in the original reading frame.', 'The downstream reading frame is preserved, so later codon boundaries stay aligned.')
            }
          ]
        },
        {
          id: 'substitution',
          label: 'Substitute one base',
          mutationType: 'Substitution',
          choices: [
            {
              value: 'Silent',
              label: gradeText('The protein message stays the same', 'Same amino acid (silent)', 'Silent - the amino acid stays the same', 'Silent substitution - protein sequence is unchanged'),
              description: gradeText('The DNA letter changes, but the protein does not.', 'The codon changes but still names the same amino acid.', 'A different codon encodes the same amino acid.', 'Codon redundancy preserves the translated amino acid.')
            },
            {
              value: 'Missense',
              label: gradeText('The protein changes in one place', 'One amino acid changes (missense)', 'Missense - one amino acid changes', 'Missense substitution - one amino acid is replaced'),
              description: gradeText('The changed DNA letter makes one part of the protein different.', 'The new codon names a different amino acid.', 'The substitution changes the encoded amino acid.', 'The new codon encodes a different amino acid without creating a stop.')
            },
            {
              value: 'Nonsense',
              label: gradeText('The protein gets an early stop sign', 'An early stop appears (nonsense)', 'Nonsense - an early stop codon appears', 'Nonsense substitution - a premature stop codon appears'),
              description: gradeText('The changed DNA letter tells the protein message to stop too soon.', 'The new codon is a stop signal.', 'The substitution creates a premature stop codon.', 'The substitution converts an amino-acid codon into a premature termination codon.')
            }
          ]
        }
      ];
      function getDnaScenario() {
        return DNA_SCENARIO_OPTIONS.filter(function(option) { return option.id === dnaScenarioId; })[0] || DNA_SCENARIO_OPTIONS[0];
      }
      function getDnaScenarioPlan(scenario) {
        var sequenceBefore = dnaSeq;
        var seq = sequenceBefore.split('');
        var pos = Math.min(3, Math.max(1, seq.length - 2));
        var original = seq[pos];
        var replacement = 'A';
        if (original === replacement) replacement = 'T';
        if (original === replacement) replacement = 'G';
        if (scenario.mutationType === 'Deletion') seq.splice(pos, 1);
        else if (scenario.mutationType === 'Insertion') seq.splice(pos, 0, replacement);
        else seq[pos] = replacement;
        var sequenceAfter = seq.join('');
        var codonStart = Math.floor(pos / 3) * 3;
        function toMrnaCodon(sequence) {
          return sequence.substring(codonStart, codonStart + 3).split('').map(function(base) { return CODING_TO_RNA[base] || 'N'; }).join('');
        }
        return {
          scenarioId: scenario.id,
          mutationType: scenario.mutationType,
          sequenceBefore: sequenceBefore,
          sequenceAfter: sequenceAfter,
          pos: pos,
          position: pos + 1,
          from: scenario.mutationType === 'Insertion' ? '' : original,
          to: scenario.mutationType === 'Deletion' ? '' : replacement,
          beforeMrnaCodon: toMrnaCodon(sequenceBefore),
          afterMrnaCodon: toMrnaCodon(sequenceAfter)
        };
      }
      function getDnaScenarioPrompt(scenario, plan) {
        if (scenario.mutationType === 'Deletion') {
          return gradeText(
            'We will remove the ' + plan.from + ' DNA letter at spot ' + plan.position + '. What will happen to the groups of 3 after that spot?',
            'Base ' + plan.position + ' (' + plan.from + ') will be removed. What will happen to the groups of 3 after that position?',
            'Base ' + plan.position + ' (' + plan.from + ') will be deleted. Predict whether downstream codons will shift or stay aligned.',
            'A one-nucleotide deletion will remove ' + plan.from + ' at coding-DNA position ' + plan.position + '. Predict the downstream reading-frame effect.'
          );
        }
        if (scenario.mutationType === 'Insertion') {
          return gradeText(
            'We will add a new ' + plan.to + ' DNA letter before spot ' + plan.position + '. What will happen to the groups of 3 after that spot?',
            'A new ' + plan.to + ' will be inserted before base ' + plan.position + '. What will happen to the groups of 3 after that position?',
            'A new ' + plan.to + ' will be inserted before base ' + plan.position + '. Predict whether downstream codons will shift or stay aligned.',
            'A one-nucleotide insertion will add ' + plan.to + ' before coding-DNA position ' + plan.position + '. Predict the downstream reading-frame effect.'
          );
        }
        return gradeText(
          'At spot ' + plan.position + ', ' + plan.from + ' will change to ' + plan.to + '. What do you think will happen to the protein message?',
          'Base ' + plan.position + ' changes from ' + plan.from + ' to ' + plan.to + '. What effect do you predict for the protein?',
          'At base ' + plan.position + ', ' + plan.from + ' changes to ' + plan.to + ', so the mRNA codon changes ' + plan.beforeMrnaCodon + ' to ' + plan.afterMrnaCodon + '. Predict the coding effect.',
          'The planned substitution is coding-DNA ' + plan.position + ' ' + plan.from + '>' + plan.to + ' (mRNA codon ' + plan.beforeMrnaCodon + '>' + plan.afterMrnaCodon + '). Predict the translated effect.'
        );
      }
      function chooseDnaScenarioPrediction(nextPrediction) {
        if (dnaScenarioRun) return;
        var scenario = getDnaScenario();
        var validChoice = scenario.choices.filter(function(choice) { return choice.value === nextPrediction; })[0];
        if (!validChoice) return;
        updMulti({
          dnaScenarioPrediction: validChoice.value,
          dnaScenarioLockedPrediction: '',
          dnaScenarioPreparedPlan: getDnaScenarioPlan(scenario),
          dnaScenarioPredictionSequence: dnaSeq,
          dnaScenarioPlan: null,
          dnaScenarioFeedback: '',
          dnaScenarioScore: 0,
          dnaScenarioRevision: '',
          dnaScenarioRevisionReason: '',
          dnaScenarioComplete: false, dnaScenarioRewarded: false,
          dnaScenarioRun: false
        });
      }
      function selectDnaScenario(nextId) {
        if (dnaScenarioRun) return;
        var valid = DNA_SCENARIO_OPTIONS.filter(function(option) { return option.id === nextId; })[0];
        if (!valid) return;
        updMulti({ dnaScenarioId: valid.id, dnaScenarioPrediction: '', dnaScenarioLockedPrediction: '', dnaScenarioPreparedPlan: null, dnaScenarioPredictionSequence: '', dnaScenarioPlan: null, dnaScenarioFeedback: '', dnaScenarioScore: 0, dnaScenarioRevision: '', dnaScenarioRevisionReason: '', dnaScenarioComplete: false, dnaScenarioRewarded: false, dnaScenarioRun: false });
        upd('dnaScenarioFeedback', valid.label + ' scenario selected. Review the planned change, then choose a prediction.');
      }
      function resetDnaScenarioChallenge(event) {
        queueDnaScenarioFocus(event, 'dna-scenario-select', tab);
        updMulti({ dnaScenarioPrediction: '', dnaScenarioLockedPrediction: '', dnaScenarioPreparedPlan: null, dnaScenarioPredictionSequence: '', dnaScenarioPlan: null, dnaScenarioFeedback: 'New DNA prediction ready. The current sequence will be used.', dnaScenarioScore: 0, dnaScenarioRevision: '', dnaScenarioRevisionReason: '', dnaScenarioComplete: false, dnaScenarioRewarded: false, dnaScenarioRun: false });
      }
      function runDnaScenario(event) {
        if (dnaScenarioActionRef.current.run || dnaScenarioRun) return;
        var scenario = getDnaScenario();
        if (!dnaScenarioPrediction) {
          upd('dnaScenarioFeedback', 'Choose a prediction before running the scenario.');
          return;
        }
        if (d.dnaScenarioPredictionSequence && d.dnaScenarioPredictionSequence !== dnaSeq) {
          updMulti({ dnaScenarioPrediction: '', dnaScenarioLockedPrediction: '', dnaScenarioPreparedPlan: null, dnaScenarioPredictionSequence: '', dnaScenarioFeedback: 'The DNA changed after that prediction. Review the new planned edit and choose again.', dnaScenarioScore: 0, dnaScenarioRevision: '', dnaScenarioRevisionReason: '', dnaScenarioComplete: false, dnaScenarioRewarded: false, dnaScenarioRun: false });
          return;
        }
        var plan = d.dnaScenarioPreparedPlan && d.dnaScenarioPreparedPlan.scenarioId === scenario.id && d.dnaScenarioPreparedPlan.sequenceBefore === dnaSeq
          ? d.dnaScenarioPreparedPlan
          : getDnaScenarioPlan(scenario);
        var seq = dnaSeq.split('');
        var pos = plan.pos;
        var original = plan.from;
        var replacement = plan.to;
        var newLog = (Array.isArray(d.mutationLog) ? d.mutationLog : []).slice();
        if (scenario.mutationType === 'Deletion') {
          var removed = seq.splice(pos, 1)[0];
          newLog.push({ type: 'Deletion', pos: pos, from: removed, length: 1, scenario: scenario.id });
        } else if (scenario.mutationType === 'Insertion') {
          seq.splice(pos, 0, replacement);
          newLog.push({ type: 'Insertion', pos: pos, to: replacement, length: 1, scenario: scenario.id });
        } else {
          seq[pos] = replacement;
          newLog.push({ type: 'Substitution', pos: pos, from: original, to: replacement, scenario: scenario.id });
        }
        dnaScenarioActionRef.current.run = true;
        queueDnaScenarioFocus(event, 'dna-scenario-result-title', 'mutate');
        var nextVisited = _safeCleanObj(visitedTabs);
        nextVisited.mutate = true;
        updMulti({
          dnaSequence: seq.join(''),
          mRNA: '',
          protein: [],
          animStep: 0,
          mutationLog: newLog,
          dnaScenarioRun: true,
          dnaScenarioLockedPrediction: dnaScenarioPrediction,
          dnaScenarioPlan: plan,
          dnaScenarioScore: 1,
          dnaScenarioFeedback: 'Prediction locked. Inspect the actual effect, then check your prediction.',
          dnaScenarioRevision: '',
          dnaScenarioRevisionReason: '',
          dnaScenarioComplete: false, dnaScenarioRewarded: false,
          dnaEvidenceScore: 0,
          dnaEvidenceFeedback: '',
          tab: 'mutate',
          visitedTabs: nextVisited
        });
        awardDnaXP('scenario_run:' + scenario.id + ':' + plan.sequenceBefore + ':' + plan.sequenceAfter, 3, 'Ran DNA scenario');
      }
      function checkDnaScenarioPrediction() {
        if (dnaScenarioActionRef.current.save) return;
        dnaScenarioActionRef.current.save = true;
        if (!dnaScenarioRun) {
          upd('dnaScenarioFeedback', 'Run the scenario before checking your prediction.');
          return;
        }
        var actual = latestMutationEffect || 'Unknown';
        var committedPrediction = dnaScenarioLockedPrediction || dnaScenarioPrediction;
        var predictionMatched = committedPrediction === actual;
        var explanationComplete = dnaEvidenceScore >= 3;
        var revisionMinimum = gradeBand === 'K-2' ? 3 : 12;
        var revisionComplete = !!dnaScenarioRevision && dnaScenarioRevisionReason.trim().length >= revisionMinimum;
        var score = (committedPrediction ? 1 : 0) + (explanationComplete ? 1 : 0) + (revisionComplete ? 1 : 0);
        var feedback = predictionMatched
          ? 'The result matched your prediction: the actual effect is ' + actual + '.'
          : 'The result differed from your prediction: the actual effect is ' + actual + '. That mismatch is useful evidence - compare the before and after codons.';
        feedback += explanationComplete
          ? ' Your Evidence & Reasoning response records the evidence point.'
          : ' Complete the Evidence & Reasoning check to record the evidence point.';
        feedback += revisionComplete
          ? ' Your reflection records the revision point; prediction accuracy does not affect inquiry progress.'
          : ' Choose how the evidence affected your thinking and explain why to record the revision point.';
        updMulti({ dnaScenarioScore: score, dnaScenarioFeedback: feedback, dnaScenarioComplete: score === 3, dnaScenarioRewarded: dnaScenarioRewarded || score === 3 });
        if (score === 3 && !dnaScenarioRewarded) {
          awardDnaXP('scenario_complete:' + dnaScenarioId + ':' + dnaSeq, 10, 'Completed DNA inquiry cycle');
          if (typeof stemCelebrate === 'function') stemCelebrate();
        }
      }
      // ═══ MUTATION HELPERS ═══
      function applyMutation(type) {
        var bases = 'ATGC'; var seq = dnaSeq.split('');
        if (type === 'deletion' && seq.length <= 6) {
          addToast(tr('stem.dna.toast_min_bases_delete', 'Keep at least 6 bases before deleting further.'), 'info');
          return;
        }
        if (type === 'substitution' && seq.length === 0) {
          addToast(tr('stem.dna.toast_build_before_mutate', 'Build a DNA sequence before mutating.'), 'info');
          return;
        }
        var pos = seq.length >= 7 ? (Math.floor(Math.random() * (seq.length - 6)) + 3) : Math.floor(Math.random() * Math.max(1, seq.length));
        var original = seq[pos]; var mutated;
        var newLog = (Array.isArray(d.mutationLog) ? d.mutationLog : []).slice();
        if (type === 'substitution') {
          do { mutated = bases[Math.floor(Math.random() * 4)]; } while (mutated === original);
          seq[pos] = mutated;
          var afterSeqSub = seq.join('');
          var beforeProtSub = translateMRNA(dnaSeq.split('').map(function(b) { return CODING_TO_RNA[b] || 'N'; }).join(''));
          var afterProtSub = translateMRNA(afterSeqSub.split('').map(function(b) { return CODING_TO_RNA[b] || 'N'; }).join(''));
          var subEffect = 'Missense';
          if (proteinSignature(beforeProtSub) === proteinSignature(afterProtSub) && !!beforeProtSub.stop === !!afterProtSub.stop) subEffect = 'Silent';
          else if (afterProtSub.stop && (!beforeProtSub.stop || afterProtSub.stop.pos < beforeProtSub.stop.pos)) subEffect = 'Nonsense';
          else if (beforeProtSub.stop && !afterProtSub.stop) subEffect = 'Nonstop';
          newLog.push({ type: 'Substitution', pos: pos, from: original, to: mutated, effect: subEffect });
          updMulti({ dnaSequence: afterSeqSub, mRNA: '', protein: [], animStep: 0, mutationLog: newLog });
          addToast('\uD83E\uDDEC Substitution at pos ' + (pos + 1) + ': ' + original + ' \u2192 ' + mutated, 'success');
        } else if (type === 'insertion') {
          mutated = bases[Math.floor(Math.random() * 4)];
          seq.splice(pos, 0, mutated);
          newLog.push({ type: 'Insertion', pos: pos, to: mutated, effect: 'Frameshift' });
          updMulti({ dnaSequence: seq.join(''), mRNA: '', protein: [], animStep: 0, mutationLog: newLog });
          addToast('\uD83E\uDDEC Insertion at pos ' + (pos + 1) + ': +' + mutated, 'success');
        } else {
          var removed = seq.splice(pos, 1)[0];
          newLog.push({ type: 'Deletion', pos: pos, from: removed, effect: 'Frameshift' });
          updMulti({ dnaSequence: seq.join(''), mRNA: '', protein: [], animStep: 0, mutationLog: newLog });
          addToast('\uD83E\uDDEC Deletion at pos ' + (pos + 1) + ': -' + removed, 'success');
        }
        awardDnaXP('mutate:' + type + ':' + newLog.length + ':' + pos, 3, 'Applied ' + type + ' mutation');
        if (newLog.length >= 5) checkBadge('mutantMaker');
      }

      // ═══ CRISPR HELPERS ═══
      function undoLatestMutation() {
        var log = (Array.isArray(d.mutationLog) ? d.mutationLog : []).slice();
        var latest = log.length ? log[log.length - 1] : null;
        if (!latest) return;
        var seq = dnaSeq.split('');
        var pos = Math.max(0, parseInt(latest.pos, 10) || 0);
        if (latest.type === 'Substitution') {
          if (seq[pos] !== latest.to) { addToast(tr('stem.dna.toast_undo_mut_mismatch', 'This mutation no longer matches the current sequence.'), 'info'); return; }
          seq[pos] = latest.from;
        } else if (latest.type === 'Insertion') {
          if (seq[pos] !== latest.to) { addToast(tr('stem.dna.toast_undo_ins_mismatch', 'This insertion no longer matches the current sequence.'), 'info'); return; }
          seq.splice(pos, 1);
        } else if (latest.type === 'Deletion') {
          seq.splice(pos, 0, latest.from || 'N');
        } else {
          return;
        }
        updMulti({ dnaSequence: seq.join(''), mRNA: '', protein: [], animStep: 0, mutationLog: log.slice(0, -1) });
        addToast('↺ Undid the latest ' + latest.type.toLowerCase() + '.', 'success');
        announceToSR('Undid the latest ' + latest.type.toLowerCase() + ' mutation.');
      }

      function nextDnaCheckpointNotice(current) {
        return Number.isSafeInteger(current.dnaCheckpointNoticeId) && current.dnaCheckpointNoticeId < Number.MAX_SAFE_INTEGER ? current.dnaCheckpointNoticeId + 1 : 1;
      }
      function dnaCheckpointLabel(entry, history) {
        var list = history || dnaExperimentHistory;
        var label = entry && entry.label || 'Saved experiment';
        var matches = list.filter(function(item) { return item && (item.label || 'Saved experiment') === label; });
        return matches.length > 1 ? label + ' (checkpoint ' + (list.indexOf(entry) + 1) + ')' : label;
      }
      function saveDnaExperiment() {
        if (dnaCheckpointActionRef.current.save) return;
        dnaCheckpointActionRef.current.save = true;
        var timestamp = Date.now();
        // Read the latest state inside the update; no side effects in React's updater.
        setLabToolData(function(prev) {
          var current = prev.dnaLab || {};
          var history = Array.isArray(current.dnaExperimentHistory) ? current.dnaExperimentHistory : [];
          var serial = Number.isSafeInteger(current.dnaExperimentSerial) && current.dnaExperimentSerial >= 0 ? current.dnaExperimentSerial : 0;
          history.forEach(function(item) {
            var match = item && typeof item.label === 'string' && /^Experiment (\d+)$/.exec(item.label);
            var number = match ? Number(match[1]) : 0;
            if (Number.isSafeInteger(number)) serial = Math.max(serial, number);
          });
          var nextNumber = serial < Number.MAX_SAFE_INTEGER ? serial + 1 : history.length + 1;
          var idBase = 'dna-experiment-' + timestamp + '-' + nextNumber;
          var id = idBase;
          var suffix = 0;
          while (history.some(function(item) { return item && item.id === id; })) id = idBase + '-' + (++suffix);
          var entry = {
            id: id, label: 'Experiment ' + nextNumber,
            dnaSequence: typeof current.dnaSequence === 'string' ? current.dnaSequence : 'ATGCGTACCTGAAACTGA',
            mutationLog: (Array.isArray(current.mutationLog) ? current.mutationLog : []).slice(),
            timestamp: timestamp
          };
          var nextHistory = history.concat([entry]).slice(-8);
          function retained(id) { return typeof id === 'string' && nextHistory.some(function(item) { return item && item.id === id; }); }
          var left = retained(current.dnaCompareLeft) ? current.dnaCompareLeft : '';
          var right = retained(current.dnaCompareRight) && current.dnaCompareRight !== left ? current.dnaCompareRight : '';
          var retiredSlots = [];
          if (current.dnaCompareLeft && !left) retiredSlots.push('A');
          if (current.dnaCompareRight && !right) retiredSlots.push('B');
          var assigned = '';
          var nextState = { dnaExperimentHistory: nextHistory, dnaExperimentSerial: nextNumber, dnaCheckpointNoticeId: nextDnaCheckpointNotice(current) };
          if (!left) { left = entry.id; assigned = 'A'; }
          else if (!right) { right = entry.id; assigned = 'B'; }
          nextState.dnaCompareLeft = left;
          nextState.dnaCompareRight = right;
          nextState.dnaCheckpointFeedback = entry.label + ' saved. ' + nextHistory.length + ' of 8 checkpoints saved.'
            + (history.length >= 8 ? ' The oldest checkpoint was removed to keep the newest eight.' : '')
            + (retiredSlots.length ? ' Previous comparison ' + retiredSlots.join(' and ') + ' selection cleared.' : '')
            + (assigned ? ' ' + entry.label + ' selected as comparison ' + assigned + '.' : '');
          return _safeMerge(prev, { dnaLab: _safeMerge(current, nextState) });
        });
      }
      function restoreDnaExperiment(entry) {
        if (!entry || !entry.id) return;
        setLabToolData(function(prev) {
          var current = prev.dnaLab || {};
          var history = Array.isArray(current.dnaExperimentHistory) ? current.dnaExperimentHistory : [];
          var saved = history.filter(function(item) { return item && item.id === entry.id; })[0];
          if (!saved || typeof saved.dnaSequence !== 'string') return prev;
          return _safeMerge(prev, { dnaLab: _safeMerge(current, {
            dnaSequence: saved.dnaSequence, mRNA: '', protein: [], animStep: 0,
            mutationLog: Array.isArray(saved.mutationLog) ? saved.mutationLog.slice() : [],
            dnaCheckpointNoticeId: nextDnaCheckpointNotice(current),
            dnaCheckpointFeedback: dnaCheckpointLabel(saved, history) + ' restored to the active DNA experiment. Transcription and translation are reset. Your saved checkpoints and reflections are unchanged.'
          }) });
        });
      }
      function assignDnaExperimentCompareSlot(entry, slot) {
        if (slot !== 'A' && slot !== 'B') return;
        var requestedId = entry && entry.id || '';
        setLabToolData(function(prev) {
          var current = prev.dnaLab || {};
          var history = Array.isArray(current.dnaExperimentHistory) ? current.dnaExperimentHistory : [];
          var saved = history.filter(function(item) { return item && item.id === requestedId; })[0];
          if (requestedId && !saved) return prev;
          var key = slot === 'A' ? 'dnaCompareLeft' : 'dnaCompareRight';
          var otherKey = slot === 'A' ? 'dnaCompareRight' : 'dnaCompareLeft';
          var otherSlot = slot === 'A' ? 'B' : 'A';
          var clearsOther = !!requestedId && current[otherKey] === requestedId;
          if ((current[key] || '') === requestedId && !clearsOther) return prev;
          var patch = {};
          patch[key] = requestedId;
          patch.dnaCheckpointNoticeId = nextDnaCheckpointNotice(current);
          if (clearsOther) patch[otherKey] = '';
          patch.dnaCheckpointFeedback = requestedId
            ? dnaCheckpointLabel(saved, history) + ' selected as comparison ' + slot + '.' + (clearsOther ? ' Comparison ' + otherSlot + ' cleared. Choose a different checkpoint for ' + otherSlot + '.' : '')
            : 'Comparison ' + slot + ' cleared. Choose a checkpoint to compare.';
          return _safeMerge(prev, { dnaLab: _safeMerge(current, patch) });
        });
      }
      var crisprPhase = ['design', 'scanning', 'cut', 'done'].indexOf(d.crisprPhase) >= 0 ? d.crisprPhase : 'design';
      var crisprGuideLen = 6; // Schematic window; real SpCas9 spacers are typically 20 nt.
      var crisprRepairType = d.crisprRepairType || '';
      var crisprEditLog = Array.isArray(d.crisprEditLog) ? d.crisprEditLog : [];
      function findPAMSites(seq) {
        var sites = [];
        for (var i = 0; i <= seq.length - 3; i++) {
          if (seq[i + 1] === 'G' && seq[i + 2] === 'G' && i >= crisprGuideLen) {
            sites.push({
              pamStart: i,
              guideStart: i - crisprGuideLen,
              guideEnd: i,
              cutSite: i - 3
            });
          }
        }
        return sites;
      }
      var pamSites = findPAMSites(dnaSeq);
      var requestedPAM = (typeof d.crisprTargetPAM === 'number' && isFinite(d.crisprTargetPAM) && Math.floor(d.crisprTargetPAM) === d.crisprTargetPAM) ? d.crisprTargetPAM : 0;
      var activePAM = requestedPAM >= 0 && requestedPAM < pamSites.length ? requestedPAM : (pamSites.length > 0 ? 0 : -1);
      var selectedPAMSite = activePAM >= 0 ? pamSites[activePAM] : null;
      var crisprDonorBase = /^[ATGC]$/.test(d.crisprDonorBase || '') ? d.crisprDonorBase : (selectedPAMSite ? BASE_COMPLEMENT[dnaSeq[selectedPAMSite.cutSite]] : 'A');
      var crisprScanPos = Math.max(0, Math.min(selectedPAMSite ? selectedPAMSite.cutSite : 0, Math.floor(Number(d.crisprScanPos) || 0)));
      var crisprPaused = d.crisprPaused === true || (reducedMotion && d.crisprPaused !== false);
      var crisprFeedback = typeof d.crisprFeedback === 'string' ? d.crisprFeedback : '';
      function captureCRISPRTarget() {
        return selectedPAMSite ? _safeMerge({ sequence: dnaSeq }, selectedPAMSite) : null;
      }
      // A legacy active save is captured in memory, without rewriting the notebook on load.
      if (crisprPhase === 'design') dnaCrisprRef.current.legacyAttempt = null;
      if ((crisprPhase === 'scanning' || crisprPhase === 'cut') && !d.crisprAttempt && !dnaCrisprRef.current.legacyAttempt) dnaCrisprRef.current.legacyAttempt = captureCRISPRTarget();
      var crisprAttempt = d.crisprAttempt || dnaCrisprRef.current.legacyAttempt;
      var crisprAttemptStale = (crisprPhase === 'scanning' || crisprPhase === 'cut') && (!selectedPAMSite || !crisprAttempt || crisprAttempt.sequence !== dnaSeq || ['pamStart', 'guideStart', 'guideEnd', 'cutSite'].some(function(key) { return crisprAttempt[key] !== selectedPAMSite[key]; }));
      var crisprTargetKey = dnaSeq + '|' + (selectedPAMSite ? selectedPAMSite.pamStart : 'none');
      var crisprResult = d.crisprResult && typeof d.crisprResult.before === 'string' && typeof d.crisprResult.after === 'string' && d.crisprResult.site && ['pamStart', 'guideStart', 'guideEnd', 'cutSite'].every(function(key) { var value = d.crisprResult.site[key]; return typeof value === 'number' && isFinite(value) && Math.floor(value) === value && value >= 0 && value < d.crisprResult.before.length; }) && ['desc', 'guideRNA', 'pam'].every(function(key) { return typeof d.crisprResult[key] === 'string'; }) ? d.crisprResult : null;
      // Keep the repair drawing tied to this edit, even when a deletion moves its PAM.
      var crisprCanvasSite = selectedPAMSite;
      if (crisprPhase === 'done' && crisprResult) {
        crisprCanvasSite = null;
        if (dnaSeq === crisprResult.after) {
          var removedBases = crisprResult.before.length - crisprResult.after.length;
          if (crisprResult.repairType === 'hdr' && removedBases === 0) crisprCanvasSite = crisprResult.site;
          if (crisprResult.repairType === 'nhej' && removedBases >= 1 && removedBases <= 3) crisprCanvasSite = _safeMerge(crisprResult.site, {
            pamStart: crisprResult.site.pamStart - removedBases,
            guideEnd: crisprResult.site.guideEnd - removedBases,
            cutSite: Math.max(0, crisprResult.site.cutSite - 1)
          });
        }
      }
      var crisprStageLabel = crisprAttemptStale ? 'Review the changed target' : crisprPhase === 'design' ? 'Design: choose a PAM target' : crisprPhase === 'scanning' ? (crisprPaused ? 'Scan paused: explore at your pace' : 'Scanning for the selected target') : crisprPhase === 'cut' ? 'Target found: choose a repair pathway' : 'Repair complete: compare the DNA';
      var crisprTargetText = selectedPAMSite ? 'Schematic guide window: pos ' + (selectedPAMSite.guideStart + 1) + '-' + selectedPAMSite.guideEnd + ' | cut near pos ' + (selectedPAMSite.cutSite + 1) + ' | PAM: ' + dnaSeq.substring(selectedPAMSite.pamStart, selectedPAMSite.pamStart + 3) + ' at pos ' + (selectedPAMSite.pamStart + 1) : 'No forward-strand NGG site has enough upstream sequence for this model. Choose a longer preset in Build.';
      var crisprGuideRNA = selectedPAMSite ? dnaSeq.substring(selectedPAMSite.guideStart, selectedPAMSite.guideEnd).split('').map(function(base) { return CODING_TO_RNA[base] || base; }).join('') : '';
      if (crisprPhase === 'done' && crisprResult) crisprTargetText = 'Completed edit at the original target. ' + crisprResult.desc;
      dnaCrisprRef.current.latest = { tab: tab, phase: crisprPhase, key: crisprTargetKey, paused: crisprPaused, stale: crisprAttemptStale, pos: crisprScanPos };
      React.useEffect(function() {
        dnaCrisprRef.current.busy = false;
        var job = dnaCrisprRef.current.focus;
        dnaCrisprRef.current.focus = null;
        if (!job || tab !== 'crispr' || crisprPhase !== job.phase || typeof document === 'undefined') return;
        var active = document.activeElement;
        if (active !== job.origin && (job.origin.isConnected || active !== document.body)) return;
        var target = document.getElementById('dna-crispr-stage-title');
        if (target) target.focus();
      });
      function queueCRISPRFocus(event, nextPhase, automatic) {
        if (typeof document === 'undefined') return;
        var origin = event && event.currentTarget;
        if (automatic) {
          origin = document.activeElement;
          if (!origin || !origin.closest('[data-dna-crispr-scan-controls]')) return;
        }
        if (!origin || document.activeElement !== origin) return;
        dnaCrisprRef.current.focus = { origin: origin, phase: nextPhase };
      }
      function startCRISPRScan(event) {
        if (crisprPhase !== 'design' || !selectedPAMSite || dnaCrisprRef.current.busy) return;
        dnaCrisprRef.current.busy = true;
        queueCRISPRFocus(event, 'scanning');
        updMulti({ crisprPhase: 'scanning', crisprScanPos: 0, crisprPaused: reducedMotion, crisprAttempt: captureCRISPRTarget(), crisprResult: null, crisprRepairType: '', crisprFeedback: reducedMotion ? 'Scan paused. Use Step one base, Resume scan, or Skip scan animation to find the target.' : 'Cas9 is scanning. Pause to inspect, or skip the animation to choose a repair.' });
      }
      function toggleCRISPRScan() {
        if (crisprPhase !== 'scanning' || crisprAttemptStale || dnaCrisprRef.current.busy) return;
        dnaCrisprRef.current.busy = true;
        updMulti({ crisprPaused: !crisprPaused, crisprFeedback: crisprPaused ? 'Scan resumed. You can pause or skip the animation at any time.' : 'Scan paused at position ' + crisprScanPos + '. Use Step one base to inspect each position.' });
      }
      function advanceCRISPRScan(event, skip, automatic) {
        if (crisprPhase !== 'scanning' || crisprAttemptStale || dnaCrisprRef.current.busy || (!skip && (automatic ? crisprPaused : !crisprPaused))) return;
        dnaCrisprRef.current.busy = true;
        var nextPos = skip ? selectedPAMSite.cutSite : Math.min(selectedPAMSite.cutSite, crisprScanPos + 1);
        if (nextPos >= selectedPAMSite.cutSite) {
          queueCRISPRFocus(event, 'cut', automatic);
          updMulti({ crisprPhase: 'cut', crisprScanPos: selectedPAMSite.cutSite, crisprFeedback: 'Target found. The modeled double-strand break is ready for repair. Choose NHEJ or an HDR donor base and repair pathway.' });
          var completionKey = dnaSeq + ':' + selectedPAMSite.cutSite;
          if (dnaCompletionRef.current.crisprTarget !== completionKey) {
            dnaCompletionRef.current.crisprTarget = completionKey;
            addToast(tr('stem.dna.toast_crispr_pam_found', 'Cas9 found the target PAM site!'), 'success');
            stemBeep && stemBeep();
          }
        } else {
          var patch = { crisprScanPos: nextPos };
          if (!automatic) patch.crisprFeedback = 'Stepped to scan position ' + nextPos + ' of ' + selectedPAMSite.cutSite + '. The DNA sequence is unchanged.';
          updMulti(patch);
        }
      }
      function restartCRISPRDesign(event) {
        if (dnaCrisprRef.current.busy) return;
        dnaCrisprRef.current.busy = true;
        queueCRISPRFocus(event, 'design');
        dnaCrisprRef.current.legacyAttempt = null;
        updMulti({ crisprPhase: 'design', crisprScanPos: 0, crisprPaused: reducedMotion, crisprRepairType: '', crisprAttempt: null, crisprResult: null, crisprFeedback: 'Choose a target for a new edit. Your current DNA and edit history are preserved.' });
      }
      function applyCRISPRRepair(type, event) {
        if (tab !== 'crispr' || crisprPhase !== 'cut' || crisprAttemptStale || !selectedPAMSite || ['nhej', 'hdr'].indexOf(type) < 0 || dnaCrisprRef.current.busy) return;
        dnaCrisprRef.current.busy = true;
        var seq = dnaSeq.split('');
        var cutPos = selectedPAMSite.cutSite;
        var resultSeq, desc;
        if (type === 'nhej') {
          var delLen = Math.floor(Math.random() * 3) + 1;
          var deleted = seq.splice(Math.max(0, cutPos - 1), delLen);
          resultSeq = seq.join('');
          desc = 'NHEJ: deleted ' + deleted.join('') + ' at pos ' + cutPos + ' (error-prone, may cause frameshift)';
        } else {
          var newBase = crisprDonorBase;
          seq[cutPos] = newBase;
          resultSeq = seq.join('');
          desc = 'HDR model: donor template replaced base at pos ' + (cutPos + 1) + ' with ' + newBase;
        }
        queueCRISPRFocus(event, 'done');
        updMulti({
          dnaSequence: resultSeq, mRNA: '', protein: [], animStep: 0,
          crisprPhase: 'done', crisprRepairType: type,
          crisprResult: { before: dnaSeq, after: resultSeq, site: captureCRISPRTarget(), guideRNA: crisprGuideRNA, pam: dnaSeq.substring(selectedPAMSite.pamStart, selectedPAMSite.pamStart + 3), repairType: type, desc: desc },
          crisprFeedback: 'Edit model complete. ' + desc + '. Compare the before and after sequences in DNA and target details.',
          crisprEditLog: crisprEditLog.concat([{ type: type.toUpperCase(), pos: cutPos, desc: desc, time: Date.now() }])
        });
        addToast('\u2702\uFE0F CRISPR edit applied: ' + type.toUpperCase(), 'success');
        awardDnaXP('crispr:' + type + ':' + (crisprEditLog.length + 1), 20, 'Completed CRISPR gene edit');
        if (typeof stemCelebrate === 'function') stemCelebrate();
        checkBadge('geneEditor');
      }

      // Scalar dependencies keep unrelated notebook updates from restarting the scan clock.
      React.useEffect(function() {
        if (tab !== 'crispr' || crisprPhase !== 'scanning' || crisprPaused || crisprAttemptStale) return;
        var timer = setTimeout(function() {
          var latest = dnaCrisprRef.current.latest;
          if (!latest || latest.tab !== 'crispr' || latest.phase !== 'scanning' || latest.paused || latest.stale || latest.key !== crisprTargetKey || latest.pos !== crisprScanPos) return;
          advanceCRISPRScan(null, false, true);
        }, 200 / speed);
        return function() { clearTimeout(timer); };
      }, [tab, crisprPhase, crisprPaused, crisprAttemptStale, crisprTargetKey, crisprScanPos, speed]);

      // ═══════════════════════════════════════════
      // CANVAS: CRISPR (callback ref)
      // ═══════════════════════════════════════════
      var _crisprCanvasRef = function(cv) {
        if (dnaCleanup.crisprAnim) { dnaCleanup.crisprAnim(); dnaCleanup.crisprAnim = null; }
        if (!cv) return;
        if (tab !== 'crispr') return;
        var selectedPAMSite = crisprCanvasSite;
        var ctx2d = cv.getContext('2d');
        if (!ctx2d) return;
        var canvasSize = sizeDnaCanvas(cv, ctx2d);
        var w = canvasSize.width, h2 = canvasSize.height;
        var _tick = cv._dnaCrisprTick || 0;
        var loop = null;
        var lastPhase = cv._dnaCrisprPhase || '';
        var phaseStartTime = lastPhase === crisprPhase && cv._dnaCrisprPhaseStart ? cv._dnaCrisprPhaseStart : Date.now();

        function drawCRISPR() {
          if (!ctx2d.canvas.isConnected) return;
          canvasSize = sizeDnaCanvas(cv, ctx2d);
          w = canvasSize.width; h2 = canvasSize.height;
          ctx2d.clearRect(0, 0, w, h2);
          var baseW = Math.min(24, Math.max(1, w - 80) / Math.max(1, dnaSeq.length));
          var startX = (w - dnaSeq.length * baseW) / 2;
          var midY = h2 / 2 - 5;

          if (crisprPhase !== lastPhase) {
            lastPhase = crisprPhase;
            phaseStartTime = Date.now();
            cv._dnaCrisprPhase = lastPhase;
            cv._dnaCrisprPhaseStart = phaseStartTime;
          }
          var elapsed = prefersReducedMotion ? 1200 : Date.now() - phaseStartTime;

          var cutSite = selectedPAMSite ? selectedPAMSite.cutSite : 0;
          
          // Calculate cut split displacement
          var displacement = 0;
          if (crisprPhase === 'cut') {
            var cutPct = Math.min(1, elapsed / 800);
            displacement = 22 * cutPct;
          } else if (crisprPhase === 'done' && selectedPAMSite) {
            var repairPct = Math.min(1, elapsed / 1200);
            displacement = 22 * (1 - repairPct);
          }

          ctx2d.fillStyle = '#e2e8f0'; ctx2d.font = 'bold 10px sans-serif'; ctx2d.textAlign = 'left'; ctx2d.textBaseline = 'top';
          ctx2d.fillText('CRISPR-Cas9 Gene Editor', 10, 10);

          // Draw DNA template & coding backbones in two broken segments
          ctx2d.strokeStyle = '#94a3b8';
          ctx2d.lineWidth = 2.5;

          // Segment 1 (Left of cut site)
          ctx2d.beginPath();
          for (var i = 0; i < cutSite; i++) {
            var x = startX + i * baseW + baseW / 2 - displacement;
            var yOff = Math.sin((i * 0.4) + _tick * 0.015) * 10;
            if (i === 0) ctx2d.moveTo(x, midY - 16 + yOff); else ctx2d.lineTo(x, midY - 16 + yOff);
          }
          ctx2d.stroke();

          ctx2d.beginPath();
          for (var i = 0; i < cutSite; i++) {
            var x = startX + i * baseW + baseW / 2 - displacement;
            var yOff = Math.sin((i * 0.4) + _tick * 0.015) * 10;
            if (i === 0) ctx2d.moveTo(x, midY + 16 - yOff); else ctx2d.lineTo(x, midY + 16 - yOff);
          }
          ctx2d.stroke();

          // Segment 2 (Right of cut site)
          ctx2d.beginPath();
          for (var i = cutSite; i < dnaSeq.length; i++) {
            var x = startX + i * baseW + baseW / 2 + displacement;
            var yOff = Math.sin((i * 0.4) + _tick * 0.015) * 10;
            if (i === cutSite) ctx2d.moveTo(x, midY - 16 + yOff); else ctx2d.lineTo(x, midY - 16 + yOff);
          }
          ctx2d.stroke();

          ctx2d.beginPath();
          for (var i = cutSite; i < dnaSeq.length; i++) {
            var x = startX + i * baseW + baseW / 2 + displacement;
            var yOff = Math.sin((i * 0.4) + _tick * 0.015) * 10;
            if (i === cutSite) ctx2d.moveTo(x, midY + 16 - yOff); else ctx2d.lineTo(x, midY + 16 - yOff);
          }
          ctx2d.stroke();

          // Draw bases
          for (var i = 0; i < dnaSeq.length; i++) {
            var x = startX + i * baseW + baseW / 2 + (i < cutSite ? -displacement : displacement);
            var yOff = Math.sin((i * 0.4) + _tick * 0.015) * 10;
            var base = dnaSeq[i];
            var comp = complementStrand[i];

            var isPAM = selectedPAMSite && (i >= selectedPAMSite.pamStart && i < selectedPAMSite.pamStart + 3);
            var isGuide = selectedPAMSite && (i >= selectedPAMSite.guideStart && i < selectedPAMSite.guideEnd);
            var isCutSite = selectedPAMSite && i === selectedPAMSite.cutSite;

            // Highlight PAM and Guide regions
            if (isPAM) {
              ctx2d.fillStyle = 'rgba(239, 68, 68, 0.08)';
              ctx2d.fillRect(x - baseW / 2, midY - 26 + yOff, baseW, 52);
            } else if (isGuide) {
              ctx2d.fillStyle = 'rgba(59, 130, 246, 0.06)';
              ctx2d.fillRect(x - baseW / 2, midY - 26 + yOff, baseW, 52);
            }

            // Hydrogen bonds
            if (!(crisprPhase === 'cut' && isCutSite)) {
              ctx2d.setLineDash([2, 2]);
              ctx2d.strokeStyle = 'rgba(148, 163, 184, 0.3)';
              ctx2d.beginPath();
              ctx2d.moveTo(x, midY - 16 + yOff + baseW * 0.35);
              ctx2d.lineTo(x, midY + 16 - yOff - baseW * 0.35);
              ctx2d.stroke();
              ctx2d.setLineDash([]);
            }

            // NHEJ Flashing mutation at cut site during done animation
            var isNHEJFlashing = (selectedPAMSite && crisprPhase === 'done' && crisprRepairType === 'nhej' && elapsed >= 400 && elapsed < 1000 && i === cutSite);

            if (isNHEJFlashing) {
              var flashBases = ['A', 'T', 'G', 'C'];
              base = flashBases[Math.floor(_tick / 4) % 4];
              comp = BASE_COMPLEMENT[base] || 'A';
              ctx2d.fillStyle = '#f59e0b';
            } else {
              ctx2d.fillStyle = isPAM ? '#ef4444' : isGuide ? '#3b82f6' : (BASE_COLORS[base] || '#888');
            }

            // Draw 3D Base Spheres
            var r = baseW * 0.35;
            var baseColor = ctx2d.fillStyle;
            var darkColor = isNHEJFlashing ? '#b45309' : (isPAM ? '#991b1b' : isGuide ? '#1e3a8a' : (BASE_DARK_COLORS[dnaSeq[i]] || '#444'));

            // Top sphere
            var gradTop = ctx2d.createRadialGradient(x - r*0.3, midY - 16 + yOff - r*0.3, r*0.1, x, midY - 16 + yOff, r);
            gradTop.addColorStop(0, '#ffffff');
            gradTop.addColorStop(0.3, baseColor);
            gradTop.addColorStop(1, darkColor);
            ctx2d.fillStyle = gradTop;
            ctx2d.beginPath(); ctx2d.arc(x, midY - 16 + yOff, r, 0, Math.PI * 2); ctx2d.fill();
            ctx2d.fillStyle = '#fff'; ctx2d.font = 'bold ' + Math.max(7, baseW * 0.45) + 'px monospace'; ctx2d.textAlign = 'center'; ctx2d.textBaseline = 'middle';
            ctx2d.fillText(base, x, midY - 16 + yOff);

            // Bottom sphere
            if (isNHEJFlashing) {
              ctx2d.fillStyle = '#f59e0b';
            } else {
              ctx2d.fillStyle = isPAM ? '#ef4444' : isGuide ? '#3b82f6' : (BASE_COLORS[comp] || '#888');
            }
            var compColor = ctx2d.fillStyle;
            var compDarkColor = isNHEJFlashing ? '#b45309' : (isPAM ? '#991b1b' : isGuide ? '#1e3a8a' : (BASE_DARK_COLORS[complementStrand[i]] || '#444'));

            var gradBot = ctx2d.createRadialGradient(x - r*0.3, midY + 16 - yOff - r*0.3, r*0.1, x, midY + 16 - yOff, r);
            gradBot.addColorStop(0, '#ffffff');
            gradBot.addColorStop(0.3, compColor);
            gradBot.addColorStop(1, compDarkColor);
            ctx2d.fillStyle = gradBot;
            ctx2d.beginPath(); ctx2d.arc(x, midY + 16 - yOff, r, 0, Math.PI * 2); ctx2d.fill();
            ctx2d.fillStyle = '#fff';
            ctx2d.fillText(comp, x, midY + 16 - yOff);

            // Scissor line during cut phase
            if (crisprPhase === 'cut' && isCutSite) {
              ctx2d.strokeStyle = '#ef4444'; ctx2d.lineWidth = 1.5;
              ctx2d.setLineDash([3, 2]);
              ctx2d.beginPath(); ctx2d.moveTo(x, midY - 32 + yOff); ctx2d.lineTo(x, midY + 32 - yOff); ctx2d.stroke();
              ctx2d.setLineDash([]);
              ctx2d.fillStyle = '#ef4444'; ctx2d.font = 'bold 7px sans-serif';
              ctx2d.fillText('\u2702 CUT', x, midY - 36 + yOff);
            }
          }

          // ─── GUIDE RNA DOCKING ───
          if (selectedPAMSite && (crisprPhase === 'scanning' || crisprPhase === 'cut')) {
            // Draw Guide RNA backbone
            ctx2d.strokeStyle = 'rgba(59, 130, 246, 0.8)';
            ctx2d.lineWidth = 1.5;
            ctx2d.shadowColor = '#3b82f6';
            ctx2d.shadowBlur = 6;
            ctx2d.beginPath();
            var first = true;
            for (var i = selectedPAMSite.guideStart; i < selectedPAMSite.guideEnd; i++) {
              var x = startX + i * baseW + baseW / 2 + (i < cutSite ? -displacement : displacement);
              var yOff = Math.sin((i * 0.4) + _tick * 0.015) * 10;
              var gy = midY - 4 + yOff;
              if (first) { ctx2d.moveTo(x, gy); first = false; }
              else ctx2d.lineTo(x, gy);
            }
            ctx2d.stroke();
            ctx2d.shadowBlur = 0;

            // Draw gRNA bases
            for (var i = selectedPAMSite.guideStart; i < selectedPAMSite.guideEnd; i++) {
              var x = startX + i * baseW + baseW / 2 + (i < cutSite ? -displacement : displacement);
              var yOff = Math.sin((i * 0.4) + _tick * 0.015) * 10;
              var gy = midY - 4 + yOff;
              var rnaBase = DNA_TO_RNA[dnaSeq[i]];

              ctx2d.fillStyle = '#1d4ed8';
              ctx2d.beginPath();
              ctx2d.arc(x, gy, baseW * 0.22, 0, Math.PI * 2);
              ctx2d.fill();

              ctx2d.fillStyle = '#fff';
              ctx2d.font = 'bold 5px monospace';
              ctx2d.fillText(rnaBase, x, gy);
            }
          }

          // ─── CAS9 ENVELOPE MOLECULAR GRAPHICS (luminous CRISPR energy halo + target-recognition scan beams) ───
          var cas9Pos = crisprPhase === 'scanning' ? crisprScanPos : (selectedPAMSite ? selectedPAMSite.cutSite : 0);
          var hcCrispr = isDnaHighContrast();
          if (crisprPhase === 'scanning' || crisprPhase === 'cut') {
            var cas9X = startX + cas9Pos * baseW + baseW / 2;
            var cas9Y = midY;
            var lobeR = baseW * 2.8;
            var cas9Pulse = prefersReducedMotion ? 1 : (1 + 0.05 * Math.sin(_tick * 0.14));

            ctx2d.save();
            // Pulsing Cas9 target-recognition scan beams sweeping across DNA duplex while scanning
            if (crisprPhase === 'scanning' && !hcCrispr) {
              var beamPulse = prefersReducedMotion ? 0.55 : (0.45 + 0.45 * Math.sin(_tick * 0.22));
              var scanSweep = prefersReducedMotion ? 0 : Math.sin(_tick * 0.18) * (baseW * 1.15);
              if (typeof ctx2d.createLinearGradient === 'function') {
                var coneGrad = ctx2d.createLinearGradient(cas9X, cas9Y - 34, cas9X, cas9Y + 34);
                coneGrad.addColorStop(0, 'rgba(56, 189, 248, ' + (beamPulse * 0.34).toFixed(3) + ')');
                coneGrad.addColorStop(0.5, 'rgba(167, 139, 250, ' + (beamPulse * 0.26).toFixed(3) + ')');
                coneGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
                ctx2d.fillStyle = coneGrad;
                ctx2d.beginPath();
                ctx2d.moveTo(cas9X - baseW * 0.5, cas9Y - 28);
                ctx2d.lineTo(cas9X + baseW * 0.5, cas9Y - 28);
                ctx2d.lineTo(cas9X + baseW * 1.65, cas9Y + 32);
                ctx2d.lineTo(cas9X - baseW * 1.65, cas9Y + 32);
                ctx2d.closePath();
                ctx2d.fill();
              }
              ctx2d.strokeStyle = 'rgba(103, 232, 249, ' + (beamPulse * 0.9).toFixed(3) + ')';
              ctx2d.lineWidth = 1.6;
              ctx2d.beginPath();
              ctx2d.moveTo(cas9X + scanSweep, cas9Y - 26);
              ctx2d.lineTo(cas9X + scanSweep, cas9Y + 26);
              ctx2d.stroke();
            }
            if (!hcCrispr && typeof ctx2d.createRadialGradient === 'function') {
              var cas9Halo = ctx2d.createRadialGradient(cas9X, cas9Y, lobeR * 0.15, cas9X, cas9Y, lobeR * 1.55 * cas9Pulse);
              cas9Halo.addColorStop(0, crisprPhase === 'cut' ? 'rgba(244, 114, 182, 0.30)' : 'rgba(167, 139, 250, 0.28)');
              cas9Halo.addColorStop(0.55, 'rgba(139, 92, 246, 0.14)');
              cas9Halo.addColorStop(1, 'rgba(139, 92, 246, 0)');
              ctx2d.fillStyle = cas9Halo;
              ctx2d.beginPath();
              ctx2d.arc(cas9X, cas9Y, lobeR * 1.55 * cas9Pulse, 0, Math.PI * 2);
              ctx2d.fill();
            }

            ctx2d.fillStyle = 'rgba(139, 92, 246, 0.16)';
            ctx2d.strokeStyle = crisprPhase === 'cut' ? 'rgba(232, 121, 249, 0.85)' : 'rgba(167, 139, 250, 0.78)';
            ctx2d.lineWidth = 1.8;
            if (!hcCrispr) {
              ctx2d.shadowColor = crisprPhase === 'cut' ? '#e879f9' : '#8b5cf6';
              ctx2d.shadowBlur = 14;
            }
            ctx2d.beginPath();
            dnaSafeEllipse(ctx2d, cas9X - baseW * 0.8, cas9Y, lobeR * cas9Pulse, 29, 0, 0, Math.PI * 2);
            dnaSafeEllipse(ctx2d, cas9X + baseW * 0.8, cas9Y, lobeR * cas9Pulse, 29, 0, 0, Math.PI * 2);
            ctx2d.fill();
            ctx2d.stroke();
            ctx2d.restore();

            ctx2d.fillStyle = '#c4b5fd'; ctx2d.font = 'bold 9px sans-serif'; ctx2d.textAlign = 'center';
            ctx2d.fillText('Cas9 Protein Lobe', cas9X, cas9Y - 34);

            if (crisprPhase === 'cut') {
              ctx2d.fillStyle = '#93c5fd'; ctx2d.font = 'bold 7.5px sans-serif';
              ctx2d.fillText('gRNA guide', cas9X - baseW * 1.8, cas9Y + 37);
            }
          }

          // ─── CLEAVAGE PARTICLE SPRAY + DUAL SHOCKWAVE ARCS ───
          if (crisprPhase === 'cut' && elapsed < 1200 && !prefersReducedMotion && !hcCrispr) {
            var xL = startX + (cutSite - 1) * baseW + baseW / 2 - displacement;
            var xR = startX + cutSite * baseW + baseW / 2 + displacement;
            var xMid = (xL + xR) / 2;
            var yMid = midY + Math.sin(((cutSite - 0.5) * 0.4) + _tick * 0.015) * 10;
            var shockFrac = 1 - elapsed / 1200;
            ctx2d.save();
            ctx2d.strokeStyle = 'rgba(244, 114, 182, ' + (shockFrac * 0.82).toFixed(3) + ')';
            ctx2d.lineWidth = 1.8;
            var shockR = 8 + (elapsed / 1200) * 32;
            ctx2d.beginPath(); ctx2d.arc(xMid, yMid, shockR, -0.8, 0.8); ctx2d.stroke();
            ctx2d.beginPath(); ctx2d.arc(xMid, yMid, shockR, Math.PI - 0.8, Math.PI + 0.8); ctx2d.stroke();
            ctx2d.restore();

            ctx2d.fillStyle = 'rgba(245, 158, 11, 0.9)';
            for (var p = 0; p < 12; p++) {
              var angle = (p / 12) * Math.PI * 2 + _tick * 0.03;
              var speedDist = 12 + 28 * Math.sin(p * 55.7) * (elapsed / 1200);
              var px = xMid + Math.cos(angle) * speedDist;
              var py = yMid + Math.sin(angle) * speedDist;
              var size = Math.max(1, 2.5 * (1 - elapsed / 1200));
              ctx2d.beginPath();
              ctx2d.arc(px, py, size, 0, Math.PI * 2);
              ctx2d.fill();
            }
          }

          // ─── HDR DONOR DNA TEMPLATE FLOATING ───
          if (selectedPAMSite && crisprPhase === 'done' && crisprRepairType === 'hdr') {
            var repairPct = Math.min(1, elapsed / 1200);
            if (repairPct < 0.5) {
              var dy = 10 + (repairPct / 0.5) * (midY - 10);
              var donorX = startX + cutSite * baseW + baseW / 2;
              
              ctx2d.strokeStyle = 'rgba(234, 179, 8, 0.8)';
              ctx2d.lineWidth = 1.5;
              ctx2d.setLineDash([2, 2]);
              ctx2d.strokeRect(donorX - 16, dy - 20, 32, 40);
              ctx2d.setLineDash([]);
              
              ctx2d.fillStyle = '#eab308';
              ctx2d.font = 'bold 7px sans-serif';
              ctx2d.fillText('Donor DNA Template', donorX, dy - 24);
            }

            // HDR Suture Glow
            if (repairPct >= 0.5 && repairPct < 0.9) {
              var glowX = startX + cutSite * baseW + baseW / 2;
              var glowYOff = Math.sin((cutSite * 0.4) + _tick * 0.015) * 10;
              ctx2d.strokeStyle = 'rgba(234, 179, 8, ' + (1 - (repairPct - 0.5) / 0.4) + ')';
              ctx2d.lineWidth = 3.5;
              ctx2d.shadowColor = '#eab308';
              ctx2d.shadowBlur = 12;
              ctx2d.strokeRect(glowX - 18, midY - 26 + glowYOff, 36, 52);
              ctx2d.shadowBlur = 0;
            }
          }

          ctx2d.font = 'bold 8px sans-serif'; ctx2d.textAlign = 'left'; ctx2d.textBaseline = 'middle';
          ctx2d.fillStyle = '#3b82f6'; ctx2d.fillText('\u25CF Guide RNA target', 10, h2 - 25);
          ctx2d.fillStyle = '#ef4444'; ctx2d.fillText('\u25CF PAM site (NGG)', 10, h2 - 13);
          ctx2d.fillStyle = '#8b5cf6'; ctx2d.fillText('\u25CF Cas9 protein', w - 90, h2 - 25);

          _tick++;
          cv._dnaCrisprTick = _tick;
          cv._dnaCrisprPhase = lastPhase;
          cv._dnaCrisprPhaseStart = phaseStartTime;
          loop.next((crisprPhase === 'scanning' && !crisprPaused && !crisprAttemptStale) || ((crisprPhase === 'cut' || (crisprPhase === 'done' && selectedPAMSite)) && !crisprAttemptStale && elapsed < 1200));
        }
        loop = createDnaCanvasLoop(cv, drawCRISPR);
        drawCRISPR();
        dnaCleanup.crisprAnim = loop.stop;
      };

      // ═══ FORENSICS HELPERS ═══
      var forensicCase = forensicCaseIndex(d.forensicCase);
      var forensicGelRun = !!d.forensicGelRun;
      var forensicGuess = d.forensicGuess;
      var forensicResult = d.forensicResult || null;
      var forensicSolved = d.forensicSolved || 0;
      var currentCase = FORENSIC_CASES[forensicCase] || FORENSIC_CASES[0];

      var forensicAttempt = dnaForensicRef.current.attempt;
      function forensicCaseIndex(value) {
        var index = Number(value);
        return isFinite(index) && Math.floor(index) === index && index >= 0 && index < FORENSIC_CASES.length ? index : 0;
      }
      function cancelForensicRequest() {
        dnaForensicRef.current.serial++;
        dnaForensicRef.current.request = null;
      }
      function ownsForensicRequest(request, state) {
        return dnaForensicRef.current.alive && dnaForensicRef.current.serial === request.id && dnaForensicRef.current.attempt === request.attempt && dnaQuizTabRef.current === 'forensics'
          && forensicCaseIndex(state.forensicCase) === request.caseIndex && !!state.forensicGelRun && state.forensicGuess === request.guess && state.forensicResult === request.result;
      }
      function queueForensicFocus(id, origin) {
        if (typeof document !== 'undefined' && origin && document.activeElement === origin) dnaForensicRef.current.focus = { id: id, origin: origin, attempt: dnaForensicRef.current.attempt, serial: dnaForensicRef.current.serial };
      }
      React.useEffect(function() {
        dnaForensicRef.current.alive = true;
        return function() { dnaForensicRef.current.alive = false; dnaForensicRef.current.request = null; dnaForensicRef.current.focus = null; };
      }, []);
      React.useEffect(function() {
        if (!forensicResult) dnaForensicRef.current.submitted = false;
      }, [forensicCase, forensicGelRun, forensicResult]);
      React.useEffect(function() {
        var request = dnaForensicRef.current.request;
        if (request && !ownsForensicRequest(request, d)) cancelForensicRequest();
        else if (request && !request.started) runForensicRequest(request);
        if (d.forensicAILoading && !dnaForensicRef.current.request) updMulti({ forensicAILoading: false, forensicAIStatus: 'Explanation generation stopped. Your current work is kept.' });
      }, [tab, d.forensicCase, d.forensicGelRun, d.forensicGuess, d.forensicResult, d.forensicAILoading]);
      React.useEffect(function() {
        var job = dnaForensicRef.current.focus;
        dnaForensicRef.current.focus = null;
        if (!job || typeof document === 'undefined' || dnaQuizTabRef.current !== 'forensics' || job.attempt !== dnaForensicRef.current.attempt || job.serial !== dnaForensicRef.current.serial) return;
        var active = document.activeElement;
        if (active !== job.origin && (job.origin.isConnected || active !== document.body)) return;
        var target = document.getElementById(job.id);
        if (target) target.focus();
      });
      function resetForensicCase(index, origin, next) {
        cancelForensicRequest(); dnaForensicRef.current.attempt++; dnaForensicRef.current.submitted = false;
        if (next) queueForensicFocus('dna-forensic-run', origin);
        updMulti({ forensicCase: index, forensicGelRun: false, forensicGuess: null, forensicResult: null, forensicAI: null, forensicAILoading: false, forensicAIStatus: '' });
      }
      function runForensicGel(origin) {
        if (dnaQuizTabRef.current !== 'forensics' || forensicGelRun || forensicAttempt !== dnaForensicRef.current.attempt) return;
        cancelForensicRequest(); dnaForensicRef.current.attempt++; dnaForensicRef.current.submitted = false;
        queueForensicFocus('dna-forensic-gel-title', origin);
        updMulti({ forensicGelRun: true, forensicGuess: null, forensicResult: null, forensicAI: null, forensicAILoading: false, forensicAIStatus: '' });
      }
      function selectForensicGuess(index) {
        if (dnaQuizTabRef.current !== 'forensics' || !forensicGelRun || forensicResult || dnaForensicRef.current.submitted || forensicAttempt !== dnaForensicRef.current.attempt || !currentCase.samples[index] || currentCase.samples[index].isRef) return;
        upd('forensicGuess', index);
      }
      function explainForensicEvidence(origin) {
        if (dnaQuizTabRef.current !== 'forensics' || !forensicGelRun || !forensicResult || d.forensicAILoading || dnaForensicRef.current.request || !_dnaAiUsable() || dnaActiveCrisis) return;
        cancelForensicRequest();
        var gradeCtx = gradeText('kindergarten, very simple', '3rd-5th grade', '6th-8th grade, scientific terms', '9th-12th grade, advanced forensic science');
        var caseData = currentCase;
        var matchSample = caseData.samples[caseData.match];
        var evidence = caseData.samples.map(function(sample) { return sample.label + ': ' + sample.fragments.join(', ') + ' bp'; }).join('; ');
        var method = forensicCase === 1
          ? 'This is a simplified parentage exercise: compare the child with the mother, then explain how the designated candidate accounts for child bands not present in the mother. The child bands not present in the mother in this dataset are ' + caseData.samples[0].fragments.filter(function(size) { return caseData.samples[1].fragments.indexOf(size) < 0; }).join(', ') + ' bp. Do not claim the child and candidate have identical profiles.'
          : 'Compare the designated sample with the reference fragment profile.';
        var prompt = 'You are a forensic genetics teacher. Grade: ' + gradeCtx + '. Case: "' + caseData.name + '" - ' + caseData.desc + ' Restriction enzyme: ' + caseData.enzyme + '. Teaching fragment data: ' + evidence + '. The designated answer in this teaching dataset is ' + matchSample.label + '. ' + method + ' Explain in 3-4 sentences the evidence, what restriction enzymes do, and how gel electrophoresis separates fragments by size. Keep the clean single-source teaching-model limitations clear; do not assert identity or parentage from these bands alone.';
        var request = { id: dnaForensicRef.current.serial, attempt: dnaForensicRef.current.attempt, caseIndex: forensicCase, guess: forensicGuess, result: forensicResult, provider: rawCallGemini, prompt: prompt, started: false };
        dnaForensicRef.current.request = request;
        updMulti({ forensicAILoading: true, forensicAIStatus: '' });
      }
      function finishForensicRequest(request, response, failed) {
        if (!_dnaMountedRef.current || !ownsForensicRequest(request, dnaQuizDataRef.current)) return;
        dnaForensicRef.current.request = null;
        var setter = _dnaSetDataRef.current;
        if (typeof setter !== 'function') return;
        setter(function(prev) {
          var state = (prev && prev.dnaLab) || {};
          if (!ownsForensicRequest(request, state)) return prev;
          var patch = failed ? { forensicAILoading: false, forensicAIStatus: 'AI explanation unavailable. The fragment table and case feedback remain available.' }
            : { forensicAILoading: false, forensicAI: response.trim(), forensicAIStatus: 'Explanation ready.' };
          return _safeMerge(prev, { dnaLab: _safeMerge(state, patch) });
        });
      }
      function runForensicRequest(request) {
        request.started = true;
        Promise.resolve().then(function() {
          if (!_dnaMountedRef.current || !ownsForensicRequest(request, dnaQuizDataRef.current)) return;
          if (!_dnaAiUsable() || dnaActiveCrisis || typeof request.provider !== 'function') throw new Error('AI unavailable');
          return request.provider(request.prompt, true, false, 0.7);
        }).then(function(response) {
          finishForensicRequest(request, response, typeof response !== 'string' || !response.trim());
        }).catch(function() { finishForensicRequest(request, '', true); });
      }
      function stopForensicExplanation(origin) {
        cancelForensicRequest();
        queueForensicFocus(_dnaAiUsable() ? 'dna-forensic-ai-button' : 'dna-forensic-submit', origin);
        updMulti({ forensicAILoading: false, forensicAIStatus: 'Stopped waiting for an explanation. Your current work is kept.' });
      }

      function bandY(size) {
        var logMin = Math.log(80), logMax = Math.log(850);
        var logSize = Math.log(Math.max(80, Math.min(850, size)));
        return 35 + 180 * (logMax - logSize) / (logMax - logMin);
      }

      var _forensicCanvasRef = function(cv) {
        if (dnaCleanup.forensicAnim) { dnaCleanup.forensicAnim(); dnaCleanup.forensicAnim = null; }
        if (!cv) return;
        var ctx2d = cv.getContext('2d');
        if (!ctx2d) return;
        var canvasSize = sizeDnaCanvas(cv, ctx2d);
        var w = canvasSize.width, h2 = canvasSize.height;
        var runKey = forensicCase + ':' + (forensicGelRun ? 'run' : 'idle');
        var _tick = cv._dnaForensicTick || 0;
        var start = cv._dnaForensicRunKey === runKey && cv._dnaForensicStart ? cv._dnaForensicStart : Date.now();
        var loop = null;

        function drawForensics() {
          if (!ctx2d.canvas.isConnected) return;
          canvasSize = sizeDnaCanvas(cv, ctx2d);
          w = canvasSize.width; h2 = canvasSize.height;
          ctx2d.clearRect(0, 0, w, h2);
          
          var progress = prefersReducedMotion ? 1 : Math.min(1, (Date.now() - start) / 3000); // 3 seconds migration duration

          // UV-transilluminator agarose gel chamber (deep UV indigo with subtle chamber glow)
          var gelBg = ctx2d.createLinearGradient(15, 10, 15, h2 - 10);
          gelBg.addColorStop(0, '#0b1026');
          gelBg.addColorStop(0.5, '#121536');
          gelBg.addColorStop(1, '#090e20');
          ctx2d.fillStyle = gelBg;
          ctx2d.beginPath();
          dnaSafeRoundRect(ctx2d, 15, 10, w - 30, h2 - 20, 8);
          ctx2d.fill();
          ctx2d.strokeStyle = 'rgba(56, 189, 248, 0.42)';
          ctx2d.lineWidth = 1.5;
          ctx2d.stroke();

          // Subtle UV transilluminator background bloom & lane dividers
          var uvGlow = ctx2d.createRadialGradient(w / 2, h2 / 2, 10, w / 2, h2 / 2, Math.max(w, h2) * 0.55);
          uvGlow.addColorStop(0, 'rgba(99, 102, 241, 0.14)');
          uvGlow.addColorStop(1, 'rgba(15, 23, 42, 0)');
          ctx2d.fillStyle = uvGlow;
          ctx2d.fillRect(16, 11, w - 32, h2 - 22);

          // Electrode labels & platinum rails
          ctx2d.font = 'bold 10px sans-serif';
          ctx2d.textAlign = 'center';
          ctx2d.textBaseline = 'middle';
          ctx2d.fillStyle = '#fca5a5';
          ctx2d.fillText('- (cathode)', w / 2, 6);
          ctx2d.fillStyle = '#4ade80';
          ctx2d.fillText('+ (anode)', w / 2, h2 - 6);

          var wellY = 18;
          var ladderX = Math.max(34, Math.min(52, w * 0.12));
          var sampleStart = Math.max(70, w * 0.2);
          var sampleLaneWidth = Math.max(36, (w - sampleStart - 18) / Math.max(1, currentCase.samples.length));
          var sampleLaneX = function(index) { return sampleStart + sampleLaneWidth * (index + 0.5); };
          var bandWidth = Math.max(14, Math.min(22, sampleLaneWidth * 0.55));
          var wellWidth = Math.max(16, Math.min(24, sampleLaneWidth * 0.62));

          // Draw faint agarose lane tracks + sample wells
          [ladderX].concat(currentCase.samples.map(function(sample, index) { return sampleLaneX(index); })).forEach(function(centerX) {
            ctx2d.fillStyle = 'rgba(56, 189, 248, 0.04)';
            ctx2d.fillRect(centerX - wellWidth / 2, wellY + 5, wellWidth, h2 - wellY - 22);
            ctx2d.fillStyle = '#1e293b';
            ctx2d.fillRect(centerX - wellWidth / 2, wellY, wellWidth, 5);
            ctx2d.strokeStyle = 'rgba(148, 163, 184, 0.35)';
            ctx2d.lineWidth = 0.7;
            ctx2d.strokeRect(centerX - wellWidth / 2, wellY, wellWidth, 5);
          });

          // Draw Ladder label
          ctx2d.fillStyle = '#fde68a';
          ctx2d.font = 'bold 6.5px sans-serif';
          ctx2d.fillText('Ladder', ladderX, 13);

          // Draw UV-fluorescent Ladder bands with live UV-transilluminator shimmer
          var hcGel = isDnaHighContrast();
          var uvWave = prefersReducedMotion ? 0.5 : (0.5 + 0.5 * Math.sin(_tick * 0.07));
          var ladderSizes = [100, 200, 300, 400, 500, 600, 700];
          ladderSizes.forEach(function(size, li) {
            var finalY = bandY(size);
            var logMin = Math.log(80), logMax = Math.log(850);
            var logSize = Math.log(size);
            var speedFactor = 1.8 - (logSize - logMin) / (logMax - logMin);
            var currentY = wellY + (finalY - wellY) * Math.min(1, progress * speedFactor);
            var bandShimmer = prefersReducedMotion ? 0.85 : (0.72 + 0.28 * Math.sin(_tick * 0.09 + li * 0.9));

            ctx2d.save();
            if (!hcGel) {
              ctx2d.shadowColor = '#f59e0b';
              ctx2d.shadowBlur = 7 + bandShimmer * 5;
            }
            ctx2d.fillStyle = 'rgba(251, 191, 36, ' + (0.86 + bandShimmer * 0.12).toFixed(3) + ')';
            ctx2d.beginPath();
            dnaSafeRoundRect(ctx2d, ladderX - bandWidth / 2, currentY, bandWidth, 2.8, 1);
            ctx2d.fill();
            // Bright UV fluorescence core + traveling UV glint
            ctx2d.shadowBlur = 0;
            ctx2d.fillStyle = 'rgba(254, 249, 195, ' + (0.72 + bandShimmer * 0.24).toFixed(3) + ')';
            ctx2d.fillRect(ladderX - bandWidth * 0.42, currentY + 0.7, bandWidth * 0.84, 1.1);
            ctx2d.restore();

            // Label text
            ctx2d.fillStyle = '#94a3b8';
            ctx2d.font = '5px sans-serif';
            ctx2d.textAlign = 'left';
            ctx2d.fillText(size + 'bp', ladderX + bandWidth / 2 + 4, currentY + 1.4);
          });

          // Draw UV-fluorescent Sample lanes
          currentCase.samples.forEach(function(s, si) {
            var laneX = sampleLaneX(si);

            // Lane label text
            ctx2d.fillStyle = s.isRef ? '#67e8f9' : '#cbd5e1';
            ctx2d.font = 'bold 6.5px sans-serif';
            ctx2d.textAlign = 'center';
            ctx2d.fillText(s.label, laneX, 13);

            s.fragments.forEach(function(frag, fi) {
              var finalY = bandY(frag);
              var logMin = Math.log(80), logMax = Math.log(850);
              var logSize = Math.log(frag);
              var speedFactor = 1.8 - (logSize - logMin) / (logMax - logMin);
              var currentY = wellY + (finalY - wellY) * Math.min(1, progress * speedFactor);
              var fragShimmer = prefersReducedMotion ? 0.85 : (0.68 + 0.32 * Math.sin(_tick * 0.1 + si * 1.1 + fi * 0.8));

              ctx2d.save();
              ctx2d.fillStyle = s.isRef ? '#22d3ee' : '#60a5fa';
              if (!hcGel) {
                ctx2d.shadowColor = s.isRef ? '#06b6d4' : '#3b82f6';
                ctx2d.shadowBlur = 8 + fragShimmer * 6;
              }
              ctx2d.beginPath();
              dnaSafeRoundRect(ctx2d, laneX - bandWidth / 2, currentY, bandWidth, 3.0, 1.1);
              ctx2d.fill();
              // UV-excited fluorescent core line + shimmering specular sweep
              ctx2d.shadowBlur = 0;
              ctx2d.fillStyle = s.isRef
                ? ('rgba(236, 254, 255, ' + (0.76 + fragShimmer * 0.22).toFixed(3) + ')')
                : ('rgba(219, 234, 254, ' + (0.72 + fragShimmer * 0.24).toFixed(3) + ')');
              ctx2d.fillRect(laneX - bandWidth * 0.42, currentY + 0.8, bandWidth * 0.84, 1.2);
              ctx2d.restore();
            });
          });

          // Subtle UV-transilluminator shimmer sweep bar across agarose chamber (active run only)
          if (progress < 1 && !prefersReducedMotion && !hcGel && typeof ctx2d.createLinearGradient === 'function') {
            var sweepY = 14 + (((_tick * 0.9) % (h2 - 28)));
            var uvBar = ctx2d.createLinearGradient(0, sweepY - 10, 0, sweepY + 10);
            uvBar.addColorStop(0, 'rgba(99, 102, 241, 0)');
            uvBar.addColorStop(0.5, 'rgba(129, 140, 248, ' + (0.06 + uvWave * 0.05).toFixed(3) + ')');
            uvBar.addColorStop(1, 'rgba(99, 102, 241, 0)');
            ctx2d.fillStyle = uvBar;
            ctx2d.fillRect(16, Math.max(11, sweepY - 10), w - 32, 20);
          }

          // Draw rising bubbles in gel lanes (gated on reduced motion)
          if (progress < 1 && !prefersReducedMotion) {
            ctx2d.fillStyle = 'rgba(255, 255, 255, 0.25)';
            for (var b = 0; b < 24; b++) {
              var laneIdx = b % (currentCase.samples.length + 1);
              var bx = laneIdx === 0 ? ladderX : sampleLaneX(laneIdx - 1);
              var bOffset = Math.sin(b * 12.7 + _tick * 0.08) * 6;
              var by = h2 - 12 - ((_tick * 1.5 + b * 15) % (h2 - 24));
              var radius = 0.8 + (b % 3) * 0.4;
              
              ctx2d.beginPath();
              ctx2d.arc(bx + bOffset, by, radius, 0, Math.PI * 2);
              ctx2d.fill();
            }
          }

          _tick++;
          cv._dnaForensicTick = _tick;
          cv._dnaForensicRunKey = runKey;
          cv._dnaForensicStart = start;
          loop.next(progress < 1);
        }

        loop = createDnaCanvasLoop(cv, drawForensics);
        drawForensics();
        dnaCleanup.forensicAnim = loop.stop;
      };

      function checkForensicAnswer() {
        if (dnaQuizTabRef.current !== 'forensics' || !forensicGelRun || forensicResult || dnaForensicRef.current.submitted || forensicAttempt !== dnaForensicRef.current.attempt || forensicGuess == null || !currentCase.samples[forensicGuess] || currentCase.samples[forensicGuess].isRef) return;
        dnaForensicRef.current.submitted = true;
        var correct = forensicGuess === currentCase.match;
        if (correct) {
          var ns = forensicSolved + 1;
          updMulti({ forensicResult: 'correct', forensicSolved: ns });
          awardDnaXP('forensic:' + forensicCase + ':' + dnaForensicRef.current.attempt, 15, 'Solved forensics case');
          if (typeof stemCelebrate === 'function') stemCelebrate();
          checkBadge('csiGenetics');
        } else {
          updMulti({ forensicResult: 'wrong' });
        }
      }

      // ═══ BATTLE HELPERS ═══
      var battleRound = d.battleRound || 0;
      var battlePlayerHP = (typeof d.battlePlayerHP === 'number' && isFinite(d.battlePlayerHP)) ? d.battlePlayerHP : 100;
      var battleEnemyHP = (typeof d.battleEnemyHP === 'number' && isFinite(d.battleEnemyHP)) ? d.battleEnemyHP : 100;
      var battleOrder = Array.isArray(d.battleOrder) ? d.battleOrder : [];
      var battleAnswer = typeof d.battleAnswer === 'string' ? d.battleAnswer : '';
      var battleFeedback = typeof d.battleFeedback === 'string' ? d.battleFeedback : '';
      var battleDone = !!d.battleDone;
      var battleWon = !!d.battleWon;
      var battleUseAI = !!d.battleUseAI;
      var battleAIQ = d.battleAIQ || null; // current AI-generated question

      function startBattle(useAI, origin) {
        cancelDnaQuizRequest('battle'); dnaQuizRef.current.battleAttack = false;
        _dnaBattleSessionRef.current++;
        var allowAI = !!useAI && _dnaAiUsable() && !dnaActiveCrisis;
        var order = [];
        for (var i = 0; i < BATTLE_QS.length; i++) order.push(i);
        for (var i = order.length - 1; i > 0; i--) {
          var j = Math.floor(Math.random() * (i + 1));
          var tmp = order[i]; order[i] = order[j]; order[j] = tmp;
        }
        updMulti({ battleRound: 0, battlePlayerHP: 100, battleEnemyHP: 100, battleOrder: order, battleAnswer: '', battleFeedback: '', battleDone: false, battleWon: false, battleUseAI: allowAI, battleAIQ: null, battleAILoading: false, battleReadyNotice: '' });
        if (allowAI) generateBattleAIQ(0, order, origin);
        queueDnaQuizFocus('battle', 'dna-battle-question', origin);
      }
      function generateBattleAIQ(round, order, trigger) {
        if (!_dnaAiUsable() || dnaActiveCrisis) return;
        var gradeCtx = gradeText('kindergarten (ages 5-7), very simple', '3rd-5th grade', '6th-8th grade', '9th-12th grade AP Biology');
        var prompt = 'Generate a genetics/DNA battle quiz question (round ' + (round + 1) + '/10) for ' + gradeCtx + ' students. Make it exciting and varied. Topics: DNA structure, replication, transcription, translation, mutations, codons, amino acids, CRISPR, genetic disorders, proteins. Return ONLY valid JSON: {"question":"...","answer":"...","hint":"..."}. Answer should be 1-3 words.';
        requestDnaQuiz('battle', prompt, 0.8, { order: order, round: round }, trigger, function(parsed, request) {
          commitDnaQuizRequest(request, { battleAIQ: { q: parsed.question, a: parsed.answer, h: parsed.hint }, battleAILoading: false, battleReadyNotice: 'Round ' + (round + 1) + ': ' + parsed.question });
        }, function(request) {
          var fallback = BATTLE_QS[request.expected.order[request.expected.round]];
          commitDnaQuizRequest(request, { battleAIQ: null, battleAILoading: false, battleUseAI: false, battleReadyNotice: 'AI question unavailable. Round ' + (round + 1) + ': ' + (fallback ? fallback.q : 'An authored question is ready.') });
        });
      }
      function stopBattleAI(origin) {
        cancelDnaQuizRequest('battle');
        queueDnaQuizFocus('battle', 'dna-battle-answer', origin);
        updMulti({ battleAIQ: null, battleAILoading: false, battleUseAI: false, battleReadyNotice: 'Question generation stopped. The authored question for this round is ready.' });
      }
      function getCurrentBattleQ() {
        if (battleUseAI && d.battleAILoading) return null;
        if (battleUseAI && battleAIQ) return battleAIQ;
        var qIdx = (battleOrder || [])[battleRound];
        return BATTLE_QS[qIdx] || null;
      }
      function battleAttack(origin) {
        if (dnaQuizTabRef.current !== 'battle' || !battleAnswer.trim() || battleDone || d.battleAILoading || dnaQuizRef.current.battleAttack) return;
        var q = getCurrentBattleQ();
        if (!q) return;
        dnaQuizRef.current.battleAttack = true;
        var answers = q.a.split(',');
        var correct = answers.some(function(a) { return battleAnswer.trim().toUpperCase().indexOf(a.trim().toUpperCase()) >= 0; });
        var newEHP = battleEnemyHP;
        var newPHP = battlePlayerHP;
        var fb;
        if (correct) {
          var dmg = 12 + Math.floor(Math.random() * 8);
          newEHP = Math.max(0, newEHP - dmg);
          fb = '\u2705 Correct! Dealt ' + dmg + ' damage!';
          awardDnaXP('battle:' + _dnaBattleSessionRef.current + ':r' + battleRound, 5, 'Battle correct');
          if (typeof stemBeep === 'function') stemBeep();
        } else {
          var dmg2 = 10 + Math.floor(Math.random() * 8);
          newPHP = Math.max(0, newPHP - dmg2);
          fb = '\u274c Wrong! ' + answers[0] + '. Took ' + dmg2 + ' damage!';
        }
        var maxRounds = battleUseAI ? 10 : BATTLE_QS.length;
        var nextRound = battleRound + 1;
        var done = newEHP <= 0 || newPHP <= 0 || nextRound >= maxRounds;
        var won = done && newEHP <= newPHP;
        if (done) queueDnaQuizFocus('battle', 'dna-battle-result', origin);
        updMulti({ battleEnemyHP: newEHP, battlePlayerHP: newPHP, battleRound: nextRound, battleAnswer: '', battleFeedback: fb, battleDone: done, battleWon: won, battleAIQ: null, battleReadyNotice: '' });
        if (!done && battleUseAI) generateBattleAIQ(nextRound, battleOrder, origin);
        if (done && won) {
          checkBadge('geneWarrior');
          awardDnaXP('battle:' + _dnaBattleSessionRef.current + ':win', 25, 'Won Gene Defense battle');
          if (typeof stemCelebrate === 'function') stemCelebrate();
        }
      }

      // ═══════════════════════════════════════════════════════
      // RENDER
      // ═══════════════════════════════════════════════════════

      var badges = d.badges || {};
      var earnedBadgeCount = 0;
      for (var bi = 0; bi < DNA_BADGES.length; bi++) { if (badges[DNA_BADGES[bi].id]) earnedBadgeCount++; }
      var activeSubtool = SUBTOOLS.filter(function(tb) { return tb.id === tab; })[0] || SUBTOOLS[0];
      var visitedTabs = d.visitedTabs || {};
      // Count the screen the learner is currently using, even before the first tab switch.
      var visitedCount = Object.keys(visitedTabs).length + (visitedTabs[tab] ? 0 : 1);
      var gcCount = dnaSeq.split('').filter(function(b) { return b === 'G' || b === 'C'; }).length;
      var gcPercent = Math.round((gcCount / Math.max(1, dnaSeq.length)) * 100);
      var latestMutation = (Array.isArray(d.mutationLog) ? d.mutationLog : []).length ? (Array.isArray(d.mutationLog) ? d.mutationLog : [])[(Array.isArray(d.mutationLog) ? d.mutationLog : []).length - 1] : null;
      var latestMutationEffect = classifyMutationEffect(latestMutation);
      function buildMutationComparison(mutation) {
        if (!mutation) return null;
        var afterSeq = dnaSeq || '';
        var pos = Math.max(0, parseInt(mutation.pos, 10) || 0);
        var beforeSeq = afterSeq;
        if (mutation.type === 'Insertion') {
          beforeSeq = afterSeq.substring(0, pos) + afterSeq.substring(pos + 1);
        } else if (mutation.type === 'Deletion') {
          beforeSeq = afterSeq.substring(0, pos) + (mutation.from || '') + afterSeq.substring(pos);
        } else if (mutation.type === 'Substitution') {
          beforeSeq = afterSeq.substring(0, pos) + (mutation.from || '') + afterSeq.substring(pos + 1);
        }
        var beforeMRNA = beforeSeq.split('').map(function(b) { return CODING_TO_RNA[b] || 'N'; }).join('');
        var afterMRNA = afterSeq.split('').map(function(b) { return CODING_TO_RNA[b] || 'N'; }).join('');
        var beforeProtein = translateMRNA(beforeMRNA);
        var afterProtein = translateMRNA(afterMRNA);
        var codons = [];
        var codonCount = Math.max(Math.ceil(beforeMRNA.length / 3), Math.ceil(afterMRNA.length / 3));
        for (var ci = 0; ci < codonCount; ci++) {
          var beforeCodon = beforeMRNA.substring(ci * 3, ci * 3 + 3);
          var afterCodon = afterMRNA.substring(ci * 3, ci * 3 + 3);
          var beforeAA = beforeCodon.length === 3 ? (CODON_TABLE[beforeCodon] || 'Unknown') : '\u2014';
          var afterAA = afterCodon.length === 3 ? (CODON_TABLE[afterCodon] || 'Unknown') : '\u2014';
          codons.push({ index: ci + 1, beforeCodon: beforeCodon || '\u2014', afterCodon: afterCodon || '\u2014', beforeAA: beforeAA, afterAA: afterAA, changed: beforeCodon !== afterCodon || beforeAA !== afterAA });
        }
        return { beforeSeq: beforeSeq, afterSeq: afterSeq, beforeMRNA: beforeMRNA, afterMRNA: afterMRNA, beforeProtein: beforeProtein, afterProtein: afterProtein, codons: codons, pos: pos };
      }
      var mutationComparison = buildMutationComparison(latestMutation);
      function classifyDnaMutationStep(beforeSeq, afterSeq, mutation) {
        if (!mutation) return 'Unknown';
        if (mutation.type === 'Insertion' || mutation.type === 'Deletion') {
          var changedLength = Math.max(1, Math.abs((afterSeq || '').length - (beforeSeq || '').length));
          return changedLength % 3 === 0 ? 'In-frame indel' : 'Frameshift';
        }
        if (mutation.type === 'Substitution') {
          var beforeMRNA = (beforeSeq || '').split('').map(function(base) { return CODING_TO_RNA[base] || 'N'; }).join('');
          var afterMRNA = (afterSeq || '').split('').map(function(base) { return CODING_TO_RNA[base] || 'N'; }).join('');
          var beforeProtein = translateMRNA(beforeMRNA);
          var afterProtein = translateMRNA(afterMRNA);
          if (proteinSignature(beforeProtein) === proteinSignature(afterProtein) && !!beforeProtein.stop === !!afterProtein.stop) return 'Silent';
          if (!beforeProtein.stop && afterProtein.stop) return 'Nonsense';
          return 'Missense';
        }
        return 'Unknown';
      }
      function buildDnaMutationTrail(sequence, mutationLog) {
        var log = Array.isArray(mutationLog) ? mutationLog : [];
        var entries = [];
        var afterSeq = typeof sequence === 'string' ? sequence : '';
        for (var logIndex = log.length - 1; logIndex >= 0; logIndex--) {
          var mutation = log[logIndex] || {};
          var pos = Math.max(0, parseInt(mutation.pos, 10) || 0);
          var beforeSeq = afterSeq;
          if (mutation.type === 'Insertion') {
            beforeSeq = afterSeq.substring(0, pos) + afterSeq.substring(pos + 1);
          } else if (mutation.type === 'Deletion') {
            beforeSeq = afterSeq.substring(0, pos) + (mutation.from || 'N') + afterSeq.substring(pos);
          } else if (mutation.type === 'Substitution') {
            beforeSeq = afterSeq.substring(0, pos) + (mutation.from || 'N') + afterSeq.substring(pos + 1);
          }
          var beforeBase = mutation.type === 'Insertion' ? '\u2014' : (mutation.from || beforeSeq[pos] || '\u2014');
          var afterBase = mutation.type === 'Deletion' ? '\u2014' : (mutation.to || afterSeq[pos] || '\u2014');
          var editText = beforeBase + ' \u2192 ' + afterBase;
          if (mutation.type === 'Insertion') editText = '+' + afterBase;
          if (mutation.type === 'Deletion') editText = '\u2212' + beforeBase;
          entries.unshift({
            index: logIndex + 1,
            type: mutation.type || 'Mutation',
            pos: pos,
            beforeBase: beforeBase,
            afterBase: afterBase,
            beforeLength: beforeSeq.length,
            afterLength: afterSeq.length,
            effect: classifyDnaMutationStep(beforeSeq, afterSeq, mutation),
            editText: editText,
            isCurrent: logIndex === log.length - 1
          });
          afterSeq = beforeSeq;
        }
        return entries;
      }
      var dnaMutationTrail = buildDnaMutationTrail(dnaSeq, d.mutationLog || []);
      function buildDnaEvidenceRubric() {
        if (!latestMutation) {
          return {
            prompt: 'Connect complementary base pairing to the DNA evidence.',
            claims: [
              { id: 'base_pairing', label: 'Complementary base pairing keeps the two DNA strands matched.' },
              { id: 'sequence_to_rna', label: 'The coding DNA sequence can be transcribed into mRNA.' },
              { id: 'reading_frame', label: 'A reading frame determines how the mRNA is grouped into codons.' }
            ],
            validClaims: ['base_pairing', 'sequence_to_rna', 'reading_frame'],
            validCitations: ['pairing', 'sequence', 'mrna', 'frame'],
            focus: 'base pairing, the DNA-to-mRNA connection, or codon grouping'
          };
        }
        if (latestMutationEffect === 'Frameshift') {
          return {
            prompt: 'Explain how the insertion or deletion affected downstream codons.',
            claims: [
              { id: 'frameshift', label: 'The indel shifted the reading frame and changed downstream codons.' },
              { id: 'protein_change', label: 'The sequence change affected the protein output.' }
            ],
            validClaims: ['frameshift', 'protein_change'],
            validCitations: ['sequence', 'codon', 'protein', 'frame'],
            focus: 'the indel position, changed codons, or protein output'
          };
        }
        if (latestMutationEffect === 'Silent') {
          return {
            prompt: 'Explain why a DNA change did or did not change the protein.',
            claims: [
              { id: 'silent_change', label: 'The DNA sequence changed, but the protein output stayed the same.' },
              { id: 'codon_change_same_protein', label: 'A codon changed without changing the amino acid.' }
            ],
            validClaims: ['silent_change', 'codon_change_same_protein'],
            validCitations: ['sequence', 'codon', 'protein', 'frame'],
            focus: 'the changed codon and unchanged amino-acid evidence'
          };
        }
        return {
          prompt: 'Explain how the DNA change affected the codon or protein evidence.',
          claims: [
            { id: 'protein_change', label: 'The DNA sequence changed and affected the protein output.' },
            { id: 'sequence_change', label: 'The mutation changed the sequence and at least one codon.' }
          ],
          validClaims: ['protein_change', 'sequence_change'],
          validCitations: ['sequence', 'codon', 'protein', 'frame'],
          focus: 'the changed base, codon, or protein output'
        };
      }
      var dnaEvidenceRubric = buildDnaEvidenceRubric();
      var dnaEvidenceChangedCodons = mutationComparison ? mutationComparison.codons.filter(function(row) { return row.changed; }) : [];
      var dnaEvidenceChangedCodon = dnaEvidenceChangedCodons[0] || null;
      var dnaImpactSelectedCodon = null;
      if (mutationComparison && mutationComparison.codons.length) {
        dnaImpactSelectedCodon = mutationComparison.codons.filter(function(row) { return row.index === dnaImpactCodonIndex; })[0]
          || dnaEvidenceChangedCodon
          || mutationComparison.codons[0];
      }
      var dnaEvidenceMutationKey = latestMutation ? [
        latestMutation.type || '',
        isNaN(parseInt(latestMutation.pos, 10)) ? '' : parseInt(latestMutation.pos, 10),
        latestMutation.from || '',
        latestMutation.to || ''
      ].join(':') : '';
      var dnaEvidenceSequenceKey = [dnaSeq, (Array.isArray(d.mutationLog) ? d.mutationLog : []).length, dnaEvidenceMutationKey].join('|');
      var dnaSelectedCodonEvidenceDetail = '';
      if (dnaImpactSelectedCodon && mutationComparison) {
        var dnaSelectedEvidenceBaseStart = ((dnaImpactSelectedCodon.index - 1) * 3) + 1;
        var dnaSelectedEvidenceBaseEnd = Math.min(dnaImpactSelectedCodon.index * 3, Math.max(mutationComparison.beforeMRNA.length, mutationComparison.afterMRNA.length));
        dnaSelectedCodonEvidenceDetail = 'Codon ' + dnaImpactSelectedCodon.index + ' (bases ' + dnaSelectedEvidenceBaseStart + '-' + dnaSelectedEvidenceBaseEnd + '): mRNA ' + dnaImpactSelectedCodon.beforeCodon + ' -> ' + dnaImpactSelectedCodon.afterCodon + '; amino acid ' + dnaImpactSelectedCodon.beforeAA + ' -> ' + dnaImpactSelectedCodon.afterAA + '; predicted effect ' + (latestMutationEffect || 'not classified') + '.';
      }
      var dnaEvidenceHasSnapshot = ['codon', 'frame'].indexOf(dnaEvidenceCitation) >= 0 && !!dnaEvidenceCitationDetail;
      var dnaEvidenceSourceLabel = dnaEvidenceCitation === 'frame' ? 'reading frame' : 'codon';
      var dnaEvidenceCitationStale = !!(dnaEvidenceHasSnapshot && dnaEvidenceCitationSequenceKey !== dnaEvidenceSequenceKey);
      var dnaEvidenceRefreshAvailable = dnaEvidenceCitation === 'frame' || (dnaEvidenceCitation === 'codon' && !!dnaSelectedCodonEvidenceDetail);
      var dnaEvidenceReturnAvailable = !!(dnaEvidenceReturnRef.current && dnaEvidenceReturnRef.current.tab === tab &&
        (dnaEvidenceReturnRef.current.source === 'frame' ? tab === 'translate' : tab === 'mutate' && !!dnaSelectedCodonEvidenceDetail));
      var dnaSelectedCodonEvidenceSaved = !!(dnaSelectedCodonEvidenceDetail && dnaEvidenceCitation === 'codon' && dnaEvidenceCitationDetail === dnaSelectedCodonEvidenceDetail && !dnaEvidenceCitationStale);
      var dnaSelectedFrameEvidenceSaved = !!(dnaEvidenceCitation === 'frame' && dnaEvidenceCitationDetail === dnaSelectedFrameEvidenceDetail && !dnaEvidenceCitationStale);
      function useSelectedDnaCodonAsEvidence(event) {
        if (!dnaSelectedCodonEvidenceDetail) return;
        queueDnaEvidenceFocus(event);
        updMulti({
          dnaEvidenceCitation: 'codon',
          dnaEvidenceCitationDetail: dnaSelectedCodonEvidenceDetail,
          dnaEvidenceCitationSequenceKey: dnaEvidenceSequenceKey,
          dnaEvidenceScore: 0,
          dnaEvidenceFeedback: '',
          dnaReportOpen: true
        });
        addToast(__alloAriaFill(tr('stem.dna.toast_codon_evidence_added', 'Codon {index} added to your evidence report.'), { index: dnaImpactSelectedCodon.index }), 'success');
      }
      function useSelectedDnaFrameAsEvidence(event) {
        queueDnaEvidenceFocus(event);
        updMulti({
          dnaEvidenceCitation: 'frame',
          dnaEvidenceCitationDetail: dnaSelectedFrameEvidenceDetail,
          dnaEvidenceCitationSequenceKey: dnaEvidenceSequenceKey,
          dnaEvidenceScore: 0,
          dnaEvidenceFeedback: '',
          dnaReportOpen: true
        });
        addToast(__alloAriaFill(tr('stem.dna.toast_frame_evidence_added', 'Reading frame +{frame} added to your evidence report.'), { frame: dnaSelectedReadingFrame.frame }), 'success');
      }
      function refreshSelectedDnaEvidence() {
        if (!dnaEvidenceHasSnapshot || !dnaEvidenceCitationStale || !dnaEvidenceRefreshAvailable) return;
        if (dnaEvidenceCitation === 'frame') useSelectedDnaFrameAsEvidence();
        else useSelectedDnaCodonAsEvidence();
      }
      var dnaEvidenceChain = latestMutation && mutationComparison ? {
        dnaBefore: latestMutation.type === 'Insertion' ? '\u2014' : (latestMutation.from || mutationComparison.beforeSeq[mutationComparison.pos] || '\u2014'),
        dnaAfter: latestMutation.type === 'Deletion' ? '\u2014' : (latestMutation.to || mutationComparison.afterSeq[mutationComparison.pos] || '\u2014'),
        basePosition: latestMutation.pos + 1,
        codonIndex: dnaEvidenceChangedCodon ? dnaEvidenceChangedCodon.index : Math.floor(mutationComparison.pos / 3) + 1,
        codonBefore: dnaEvidenceChangedCodon ? dnaEvidenceChangedCodon.beforeCodon : '\u2014',
        codonAfter: dnaEvidenceChangedCodon ? dnaEvidenceChangedCodon.afterCodon : '\u2014',
        aminoBefore: dnaEvidenceChangedCodon ? dnaEvidenceChangedCodon.beforeAA : '\u2014',
        aminoAfter: dnaEvidenceChangedCodon ? dnaEvidenceChangedCodon.afterAA : '\u2014',
        changedCodonCount: dnaEvidenceChangedCodons.length,
        effect: latestMutationEffect
      } : null;

      function buildDnaMutationAlignment(comparison, mutation) {
        if (!comparison || !mutation) return null;
        var gap = '\u2014';
        var editIndex = Math.max(0, Math.min(comparison.pos, Math.max(comparison.beforeSeq.length, comparison.afterSeq.length)));
        var beforeBases = comparison.beforeSeq.split('');
        var afterBases = comparison.afterSeq.split('');
        if (mutation.type === 'Insertion') beforeBases.splice(editIndex, 0, gap);
        if (mutation.type === 'Deletion') afterBases.splice(editIndex, 0, gap);
        var columnCount = Math.max(beforeBases.length, afterBases.length);
        var beforeCursor = 0;
        var afterCursor = 0;
        var isFrameshift = latestMutationEffect === 'Frameshift';
        var columns = [];
        for (var columnIndex = 0; columnIndex < columnCount; columnIndex++) {
          var beforeBase = columnIndex < beforeBases.length ? beforeBases[columnIndex] : gap;
          var afterBase = columnIndex < afterBases.length ? afterBases[columnIndex] : gap;
          var beforeIndex = beforeBase === gap ? null : ++beforeCursor;
          var afterIndex = afterBase === gap ? null : ++afterCursor;
          var isEdit = columnIndex === editIndex;
          var state = 'same';
          if (isEdit) {
            state = mutation.type === 'Insertion' ? 'inserted' : mutation.type === 'Deletion' ? 'deleted' : 'changed';
          }
          columns.push({
            index: columnIndex,
            beforeBase: beforeBase,
            afterBase: afterBase,
            beforeIndex: beforeIndex,
            afterIndex: afterIndex,
            beforeCodonStart: beforeIndex !== null && (beforeIndex - 1) % 3 === 0,
            afterCodonStart: afterIndex !== null && (afterIndex - 1) % 3 === 0,
            edit: isEdit,
            downstream: isFrameshift && columnIndex > editIndex,
            state: state
          });
        }
        var beforeEditBase = mutation.from || comparison.beforeSeq[comparison.pos] || gap;
        var afterEditBase = mutation.to || comparison.afterSeq[comparison.pos] || gap;
        var editLabel = 'Substitution \u00b7 ' + beforeEditBase + ' \u2192 ' + afterEditBase + ' at base ' + (comparison.pos + 1);
        if (mutation.type === 'Insertion') editLabel = 'Insertion \u00b7 +' + afterEditBase + ' at base ' + (comparison.pos + 1);
        if (mutation.type === 'Deletion') editLabel = 'Deletion \u00b7 \u2212' + beforeEditBase + ' at base ' + (comparison.pos + 1);
        return {
          columns: columns,
          beforeAligned: beforeBases.join(''),
          afterAligned: afterBases.join(''),
          editIndex: editIndex,
          editLabel: editLabel,
          isFrameshift: isFrameshift,
          gap: gap
        };
      }
      var dnaMutationAlignment = buildDnaMutationAlignment(mutationComparison, latestMutation);

      function renderDnaMutationTrail() {
        if (!dnaMutationTrail.length) return null;
        var trailLabel = 'Mutation trail with ' + dnaMutationTrail.length + ' edit' + (dnaMutationTrail.length === 1 ? '' : 's') + '. ' + dnaMutationTrail.map(function(entry) {
          return 'Edit ' + entry.index + ': ' + entry.type + ' at base ' + (entry.pos + 1) + ', ' + entry.editText + ', predicted effect ' + entry.effect + '.';
        }).join(' ');
        function mutationTone(type) {
          if (type === 'Insertion') return { border: 'border-emerald-200', soft: 'bg-emerald-50', strong: 'bg-emerald-600', text: 'text-emerald-800', symbol: '+' };
          if (type === 'Deletion') return { border: 'border-rose-200', soft: 'bg-rose-50', strong: 'bg-rose-600', text: 'text-rose-800', symbol: '\u2212' };
          return { border: 'border-sky-200', soft: 'bg-sky-50', strong: 'bg-sky-600', text: 'text-sky-800', symbol: '\u21bb' };
        }
        function mutationEffectTone(effect) {
          if (effect === 'Frameshift') return 'border-violet-200 bg-violet-50 text-violet-800';
          if (effect === 'Nonsense') return 'border-rose-200 bg-rose-50 text-rose-800';
          if (effect === 'Missense') return 'border-amber-200 bg-amber-50 text-amber-900';
          if (effect === 'Silent') return 'border-slate-200 bg-slate-50 text-slate-700';
          return 'border-indigo-200 bg-indigo-50 text-indigo-800';
        }
        return h("section", { className: "mt-3 overflow-hidden rounded-xl border border-slate-200 bg-gradient-to-br from-slate-50 via-white to-sky-50 p-3 shadow-sm", "data-dna-mutation-trail": true, role: "region", "aria-labelledby": "dna-mutation-trail-title" },
          h("div", { className: "flex flex-wrap items-start justify-between gap-3" },
            h("div", { className: "max-w-2xl" },
              h("div", { className: "text-[0.625rem] font-black uppercase tracking-[0.16em] text-slate-500" }, "Current experiment"),
              h("h5", { id: "dna-mutation-trail-title", className: "mt-1 text-[0.75rem] font-black text-slate-900" }, "Mutation trail"),
              h("p", { className: "mt-1 mb-0 text-[0.625rem] leading-relaxed text-slate-600" }, "Read left to right to follow each edit in order. The final card is the change shown in the detailed comparison below.")
            ),
            h("span", { className: "rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[0.5625rem] font-black text-slate-700 shadow-sm" }, dnaMutationTrail.length + " edit" + (dnaMutationTrail.length === 1 ? "" : "s") + " \u00b7 " + dnaSeq.length + " bp current")
          ),
          h("div", { className: "mt-3 flex flex-wrap gap-1.5", "data-dna-mutation-trail-legend": true, "aria-label": __alloT('stem.dna.a11y_mutation_trail_color_legend', 'Mutation trail color legend') },
            [
              { label: 'Substitution', tone: 'border-sky-200 bg-sky-50 text-sky-800', dot: 'bg-sky-600' },
              { label: 'Insertion', tone: 'border-emerald-200 bg-emerald-50 text-emerald-800', dot: 'bg-emerald-600' },
              { label: 'Deletion', tone: 'border-rose-200 bg-rose-50 text-rose-800', dot: 'bg-rose-600' }
            ].map(function(item) {
              return h("span", { key: item.label, className: "inline-flex items-center gap-1.5 rounded-full border px-2 py-1 text-[0.5625rem] font-bold " + item.tone },
                h("span", { className: "h-2 w-2 rounded-full " + item.dot, "aria-hidden": "true" }),
                item.label
              );
            })
          ),
          h("ol", { className: "mt-3 flex min-w-0 snap-x snap-mandatory gap-0 overflow-x-auto pb-3 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:ring-offset-2", tabIndex: 0, "aria-label": trailLabel },
            dnaMutationTrail.map(function(entry, trailIndex) {
              var tone = mutationTone(entry.type);
              var beforeGap = entry.beforeBase === '\u2014';
              var afterGap = entry.afterBase === '\u2014';
              var cardLabel = 'Edit ' + entry.index + '. ' + entry.type + ' at base ' + (entry.pos + 1) + '. ' + entry.beforeBase + ' to ' + entry.afterBase + '. Sequence length ' + entry.beforeLength + ' to ' + entry.afterLength + ' base pairs. Predicted effect ' + entry.effect + (entry.isCurrent ? '. Current edit.' : '. Earlier edit.');
              return h("li", { key: entry.index, className: "relative w-56 shrink-0 snap-start pr-3", "data-dna-mutation-step": String(entry.index), "data-mutation-type": entry.type.toLowerCase(), "data-mutation-current": entry.isCurrent ? "true" : "false", "data-mutation-effect": entry.effect.toLowerCase().replace(/\s+/g, '-'), "data-length-before": String(entry.beforeLength), "data-length-after": String(entry.afterLength) },
                h("div", { className: "relative mb-2 flex h-8 items-center", "aria-hidden": "true" },
                  trailIndex < dnaMutationTrail.length - 1 && h("span", { className: "absolute left-7 right-0 top-1/2 h-0.5 -translate-y-1/2 bg-slate-200" }),
                  h("span", { className: "relative z-[1] grid h-7 w-7 place-items-center rounded-full text-[0.625rem] font-black text-white shadow-sm ring-4 ring-white " + tone.strong }, String(entry.index)),
                  h("span", { className: "ml-2 rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[0.5rem] font-black uppercase tracking-wide text-slate-500" }, entry.isCurrent ? "Current" : "Earlier")
                ),
                h("article", { className: "h-[10.5rem] rounded-xl border bg-white p-3 shadow-sm " + tone.border + (entry.isCurrent ? " ring-2 ring-slate-200" : ""), "aria-label": cardLabel },
                  h("div", { className: "flex items-start justify-between gap-2" },
                    h("div", null,
                      h("div", { className: "text-[0.5625rem] font-black uppercase tracking-[0.12em] " + tone.text }, entry.type),
                      h("div", { className: "mt-0.5 text-[0.625rem] font-bold text-slate-500" }, "Base " + (entry.pos + 1))
                    ),
                    h("span", { className: "grid h-7 min-w-7 place-items-center rounded-lg px-1.5 font-mono text-sm font-black text-white " + tone.strong, "aria-hidden": "true" }, tone.symbol)
                  ),
                  h("div", { className: "mt-3 grid grid-cols-[1fr_auto_1fr] items-end gap-2", "data-dna-mutation-step-change": true },
                    h("div", null,
                      h("div", { className: "text-[0.5rem] font-black uppercase tracking-wide text-slate-400" }, "Before"),
                      h("div", { className: "mt-1 grid h-8 place-items-center rounded-md border font-mono text-[0.8125rem] font-black " + (beforeGap ? "border-dashed border-slate-300 bg-slate-50 text-slate-500" : "border-slate-200 bg-slate-100 text-slate-700"), "data-base-state": beforeGap ? "gap" : "base" }, entry.beforeBase)
                    ),
                    h("span", { className: "pb-2 text-sm font-black text-slate-300", "aria-hidden": "true" }, "\u2192"),
                    h("div", null,
                      h("div", { className: "text-[0.5rem] font-black uppercase tracking-wide text-slate-500" }, "After"),
                      h("div", { className: "mt-1 grid h-8 place-items-center rounded-md border font-mono text-[0.8125rem] font-black " + (afterGap ? "border-dashed border-slate-300 bg-slate-50 text-slate-500" : tone.border + " " + tone.soft + " " + tone.text), "data-base-state": afterGap ? "gap" : "base" }, entry.afterBase)
                    )
                  ),
                  h("div", { className: "mt-3 flex items-center justify-between gap-2" },
                    h("span", { className: "text-[0.5625rem] font-bold tabular-nums text-slate-500" }, entry.beforeLength + " \u2192 " + entry.afterLength + " bp"),
                    h("span", { className: "rounded-full border px-2 py-1 text-[0.5rem] font-black " + mutationEffectTone(entry.effect) }, entry.effect)
                  )
                )
              );
            })
          ),
          h("div", { className: "mt-1 grid gap-2 rounded-lg border border-slate-200 bg-white/80 px-3 py-2 text-[0.5625rem] leading-relaxed text-slate-600 sm:grid-cols-2", "data-dna-history-distinction": true },
            h("span", null, h("strong", { className: "text-slate-800" }, "Mutation trail: "), "individual edits in this active experiment."),
            h("span", null, h("strong", { className: "text-slate-800" }, "Experiment history: "), "whole sequence checkpoints you saved for comparison.")
          )
        );
      }

      function renderDnaMutationAlignmentRibbon() {
        if (!dnaMutationAlignment) return null;
        var alignment = dnaMutationAlignment;
        var frameStatusTitle = alignment.isFrameshift ? 'Reading frame shifted after base ' + (mutationComparison.pos + 1) : 'Reading frame preserved';
        var frameStatusDetail = alignment.isFrameshift
          ? 'The nucleotide identities line up around the gap, but the slim codon-start bars separate downstream because the triplets are regrouped.'
          : 'Both rows keep the same codon-start positions; the highlighted column is a local sequence change.';
        var readableBefore = alignment.beforeAligned.split('').map(function(base) { return base === alignment.gap ? 'gap' : base; }).join(' ');
        var readableAfter = alignment.afterAligned.split('').map(function(base) { return base === alignment.gap ? 'gap' : base; }).join(' ');
        var alignmentLabel = 'Nucleotide alignment. ' + alignment.editLabel + '. Before: ' + readableBefore + '. After: ' + readableAfter + '. ' + frameStatusTitle + '.';

        function renderAlignmentRow(side, label, sequenceLength) {
          var isBefore = side === 'before';
          return h("div", { className: "grid grid-cols-[4.75rem_1fr] items-stretch gap-2", "data-dna-mutation-alignment-row": side },
            h("div", { className: "sticky left-0 z-10 flex flex-col justify-center rounded-lg border border-slate-700 bg-slate-900/95 px-2 py-1 shadow-[8px_0_12px_rgba(2,6,23,0.75)]" },
              h("span", { className: "text-[0.5625rem] font-black uppercase tracking-[0.14em] " + (isBefore ? "text-sky-300" : "text-amber-300") }, label),
              h("span", { className: "mt-0.5 text-[0.5rem] font-bold text-slate-400" }, sequenceLength + " bp")
            ),
            h("div", { className: "flex gap-1" },
              alignment.columns.map(function(column) {
                var base = isBefore ? column.beforeBase : column.afterBase;
                var baseIndex = isBefore ? column.beforeIndex : column.afterIndex;
                var codonStart = isBefore ? column.beforeCodonStart : column.afterCodonStart;
                var isGap = base === alignment.gap;
                var cellTone = column.edit
                  ? 'border-rose-400 bg-rose-500/20 ring-1 ring-rose-400/70'
                  : column.downstream
                    ? 'border-violet-500/60 bg-violet-500/10'
                    : 'border-slate-700 bg-slate-900';
                var baseTone = isGap ? 'border border-dashed border-rose-400/80 bg-slate-800 text-rose-300' : 'border border-white/10';
                var baseStyle = isGap ? null : { background: BASE_COLORS[base] || '#334155', color: BASE_TEXT_COLORS[base] || '#ffffff' };
                return h("div", { key: side + '-' + column.index, className: "relative w-9 shrink-0 rounded-lg border px-1 py-1.5 " + cellTone, "data-base-state": isGap ? "gap" : "base", "data-frame-region": column.downstream ? "shifted" : "aligned", "aria-hidden": "true" },
                  codonStart && h("span", { className: "absolute -left-[3px] inset-y-1 w-0.5 rounded-full " + (isBefore ? "bg-sky-400" : "bg-amber-400"), "data-codon-start": "true" }),
                  h("span", { className: "block text-center text-[0.4375rem] font-black tabular-nums text-slate-400" }, baseIndex === null ? "gap" : String(baseIndex)),
                  h("span", { className: "mt-1 grid h-6 place-items-center rounded-md font-mono text-[0.75rem] font-black shadow-sm " + baseTone, style: baseStyle }, base)
                );
              })
            )
          );
        }

        return h("section", { className: "mt-3 overflow-hidden rounded-xl border border-rose-200 bg-gradient-to-br from-white via-rose-50/60 to-violet-50 p-3 shadow-sm", "data-dna-mutation-alignment": true, role: "region", "aria-labelledby": "dna-mutation-alignment-title" },
          h("div", { className: "flex flex-wrap items-start justify-between gap-3" },
            h("div", { className: "max-w-2xl" },
              h("div", { className: "text-[0.625rem] font-black uppercase tracking-[0.16em] text-rose-700" }, "Nucleotide alignment"),
              h("h6", { id: "dna-mutation-alignment-title", className: "mt-1 text-[0.75rem] font-black text-slate-900" }, "Locate the exact edit"),
              h("p", { className: "mt-1 mb-0 text-[0.625rem] leading-relaxed text-slate-600" }, alignment.isFrameshift ? "Follow the gap, then compare where each row begins its next three-base codon." : "The two sequences stay aligned, so the highlighted column isolates the changed nucleotide.")
            ),
            h("span", { className: "rounded-full border border-rose-200 bg-white px-2.5 py-1 text-[0.5625rem] font-black text-rose-800 shadow-sm", "data-dna-mutation-edit-label": true }, alignment.editLabel)
          ),
          h("div", { className: "mt-3 flex flex-wrap gap-1.5", "data-dna-mutation-alignment-legend": true, "aria-label": __alloT('stem.dna.a11y_nucleotide_alignment_legend', 'Nucleotide alignment legend') },
            h("span", { className: "inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2 py-1 text-[0.5625rem] font-bold text-slate-700" }, h("span", { className: "h-2 w-2 rounded-sm bg-slate-500", "aria-hidden": "true" }), "Aligned base"),
            h("span", { className: "inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-2 py-1 text-[0.5625rem] font-bold text-rose-800" }, h("span", { className: "h-2 w-2 rounded-sm bg-rose-500", "aria-hidden": "true" }), "Edit column"),
            h("span", { className: "inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-2 py-1 text-[0.5625rem] font-bold text-sky-800" }, h("span", { className: "h-3 w-0.5 rounded-full bg-sky-500", "aria-hidden": "true" }), "Codon start"),
            alignment.isFrameshift && h("span", { className: "inline-flex items-center gap-1.5 rounded-full border border-violet-200 bg-violet-50 px-2 py-1 text-[0.5625rem] font-bold text-violet-800" }, h("span", { className: "h-2 w-2 rounded-sm bg-violet-500", "aria-hidden": "true" }), "Shifted downstream")
          ),
          h("div", { className: "mt-3 overflow-x-auto rounded-xl border border-slate-700 bg-slate-950 p-3 pb-4 focus:outline-none focus:ring-2 focus:ring-rose-400 focus:ring-offset-2", "data-dna-mutation-alignment-board": true, role: "img", tabIndex: 0, "aria-label": alignmentLabel },
            h("div", { className: "min-w-max space-y-2" },
              h("div", { className: "grid grid-cols-[4.75rem_1fr] items-end gap-2", "aria-hidden": "true" },
                h("div", { className: "px-1 text-[0.5rem] font-black uppercase tracking-[0.14em] text-slate-500" }, "Alignment"),
                h("div", { className: "flex gap-1" },
                  alignment.columns.map(function(column) {
                    return h("div", { key: 'marker-' + column.index, className: "flex h-5 w-9 shrink-0 items-end justify-center", "data-alignment-state": column.state, "data-edit-site": column.edit ? "true" : "false" },
                      column.edit
                        ? h("span", { className: "rounded-t bg-rose-600 px-1 py-0.5 text-[0.4375rem] font-black uppercase tracking-wide text-white" }, "Edit")
                        : column.downstream
                          ? h("span", { className: "h-1 w-full rounded-full bg-violet-500/60" })
                          : null
                    );
                  })
                )
              ),
              renderAlignmentRow('before', 'Before', mutationComparison.beforeSeq.length),
              h("div", { className: "ml-[5.25rem] h-px bg-gradient-to-r from-transparent via-slate-700 to-transparent", "aria-hidden": "true" }),
              renderAlignmentRow('after', 'After', mutationComparison.afterSeq.length)
            )
          ),
          h("div", { className: "mt-2 flex items-center justify-between gap-3 text-[0.5625rem] text-slate-500" },
            h("span", null, "Scroll horizontally to inspect every nucleotide."),
            h("span", { className: "hidden font-bold sm:inline" }, "Numbers show each row's original base position.")
          ),
          h("div", { id: "dna-mutation-frame-status", className: "mt-3 flex items-start gap-3 rounded-xl border px-3 py-2.5 " + (alignment.isFrameshift ? "border-violet-200 bg-violet-50" : "border-emerald-200 bg-emerald-50"), "data-frame-status": alignment.isFrameshift ? "shifted" : "preserved" },
            h("span", { className: "grid h-7 w-7 shrink-0 place-items-center rounded-full text-sm font-black " + (alignment.isFrameshift ? "bg-violet-600 text-white" : "bg-emerald-700 text-white"), "aria-hidden": "true" }, alignment.isFrameshift ? "\u21af" : "\u2713"),
            h("div", null,
              h("div", { className: "text-[0.6875rem] font-black " + (alignment.isFrameshift ? "text-violet-900" : "text-emerald-900") }, frameStatusTitle),
              h("p", { className: "mt-0.5 mb-0 text-[0.625rem] leading-relaxed text-slate-600" }, frameStatusDetail)
            )
          )
        );
      }

      function renderDnaEvidenceChain() {
        if (!dnaEvidenceChain) return null;
        var aminoChanged = dnaEvidenceChain.aminoBefore !== dnaEvidenceChain.aminoAfter;
        var aminoResultText = aminoChanged ? 'Amino acid changed from ' + dnaEvidenceChain.aminoBefore + ' to ' + dnaEvidenceChain.aminoAfter + '.' : 'Amino acid stayed ' + dnaEvidenceChain.aminoAfter + '.';
        var chainStages = [
          { id: 'dna', step: '1', label: 'DNA change', before: dnaEvidenceChain.dnaBefore, after: dnaEvidenceChain.dnaAfter, meta: 'Base ' + dnaEvidenceChain.basePosition, tone: 'border-rose-200', badge: 'bg-rose-100 text-rose-800', value: 'bg-rose-50 text-rose-900 ring-rose-200' },
          { id: 'mrna', step: '2', label: 'mRNA codon', before: dnaEvidenceChain.codonBefore, after: dnaEvidenceChain.codonAfter, meta: 'Codon ' + dnaEvidenceChain.codonIndex, tone: 'border-sky-200', badge: 'bg-sky-100 text-sky-800', value: 'bg-sky-50 text-sky-900 ring-sky-200' },
          { id: 'protein', step: '3', label: 'Protein effect', before: dnaEvidenceChain.aminoBefore, after: dnaEvidenceChain.aminoAfter, meta: aminoChanged ? 'Amino acid changed' : 'Amino acid unchanged', tone: 'border-violet-200', badge: 'bg-violet-100 text-violet-800', value: 'bg-violet-50 text-violet-900 ring-violet-200' }
        ];
        var chainLabel = 'Evidence chain. DNA base ' + dnaEvidenceChain.basePosition + ' changed from ' + dnaEvidenceChain.dnaBefore + ' to ' + dnaEvidenceChain.dnaAfter + '. mRNA codon ' + dnaEvidenceChain.codonIndex + ' changed from ' + dnaEvidenceChain.codonBefore + ' to ' + dnaEvidenceChain.codonAfter + '. ' + aminoResultText + ' Predicted effect: ' + dnaEvidenceChain.effect + '.';
        return h("section", { className: "mt-3 overflow-hidden rounded-xl border border-sky-200 bg-gradient-to-br from-sky-50 via-white to-violet-50 p-3", "data-dna-evidence-chain": true, role: "region", "aria-label": chainLabel },
          h("div", { className: "flex flex-wrap items-start justify-between gap-2" },
            h("div", null,
              h("div", { className: "text-[0.625rem] font-black uppercase tracking-[0.16em] text-sky-700" }, "Evidence chain"),
              h("h6", { className: "mt-1 text-[0.75rem] font-black text-slate-900" }, "Follow the molecular change"),
              h("p", { className: "mt-1 mb-0 text-[0.625rem] leading-relaxed text-slate-600" }, "The same highlighted change is traced from DNA to mRNA to the amino-acid result.")
            ),
            h("span", { className: "rounded-full border border-sky-200 bg-white px-2 py-1 text-[0.625rem] font-black text-sky-800" }, dnaEvidenceChain.changedCodonCount + " changed codon" + (dnaEvidenceChain.changedCodonCount === 1 ? "" : "s"))
          ),
          h("ol", { className: "mt-3 grid gap-3 md:grid-cols-3", "aria-label": __alloT('stem.dna.a11y_dna_to_protein_evidence_stages', 'DNA to protein evidence stages') },
            chainStages.map(function(stage, stageIndex) {
              return h("li", { key: stage.id, className: "relative rounded-xl border bg-white p-3 shadow-sm " + stage.tone, "data-dna-evidence-stage": stage.id },
                h("div", { className: "flex items-center gap-2" },
                  h("span", { className: "grid h-6 w-6 shrink-0 place-items-center rounded-full text-[0.625rem] font-black " + stage.badge, "aria-hidden": "true" }, stage.step),
                  h("span", { className: "text-[0.625rem] font-black uppercase tracking-wide text-slate-700" }, stage.label)
                ),
                h("div", { className: "mt-3 grid grid-cols-[1fr_auto_1fr] items-end gap-2", "aria-label": __alloAriaFill(__alloT('stem.dna.a11y_stage_before_to_after', '{label}: {before} to {after}'), { label: stage.label, before: stage.before, after: stage.after }) },
                  h("div", null,
                    h("div", { className: "text-[0.5625rem] font-black uppercase tracking-wide text-slate-400" }, "Before"),
                    h("div", { className: "mt-1 rounded-md bg-slate-100 px-2 py-2 text-center font-mono text-[0.75rem] font-black text-slate-600 line-through decoration-slate-400" }, stage.before)
                  ),
                  h("span", { className: "pb-2 text-sm font-black text-slate-400", "aria-hidden": "true" }, "\u2192"),
                  h("div", null,
                    h("div", { className: "text-[0.5625rem] font-black uppercase tracking-wide text-slate-500" }, "After"),
                    h("div", { className: "mt-1 rounded-md px-2 py-2 text-center font-mono text-[0.75rem] font-black ring-1 " + stage.value }, stage.after)
                  )
                ),
                h("div", { className: "mt-2 text-[0.625rem] font-bold text-slate-600" }, stage.meta),
                stageIndex < chainStages.length - 1 && h("span", { className: "mt-2 grid h-6 w-6 place-items-center rounded-full border border-sky-200 bg-white text-sm font-black text-sky-700 md:absolute md:-right-[18px] md:top-1/2 rotate-90 md:z-10 md:mt-0 md:-translate-y-1/2 md:rotate-0", "aria-hidden": "true" }, "\u2192")
              );
            })
          ),
          h("div", { className: "mt-3 flex flex-wrap items-center gap-2 rounded-lg border border-violet-200 bg-white/90 px-3 py-2" },
            h("span", { className: "text-[0.5625rem] font-black uppercase tracking-wide text-violet-700" }, "Predicted coding effect"),
            h("strong", { className: "rounded-full bg-violet-100 px-2 py-1 text-[0.625rem] text-violet-900" }, dnaEvidenceChain.effect),
            h("span", { className: "text-[0.625rem] leading-relaxed text-slate-600" }, aminoChanged ? "The first affected amino acid changed; inspect the table for downstream effects." : "The codon changed, but this amino acid stayed the same.")
          )
        );
      }
      function renderDnaCodonImpactMap() {
        if (!mutationComparison || !mutationComparison.codons.length) return null;
        var codonRows = mutationComparison.codons;
        var changedRows = codonRows.filter(function(row) { return row.changed; });
        var firstChanged = changedRows.length ? changedRows[0] : null;
        var selectedRow = dnaImpactSelectedCodon || firstChanged || codonRows[0];
        var selectedBaseStart = ((selectedRow.index - 1) * 3) + 1;
        var selectedBaseEnd = Math.min(selectedRow.index * 3, Math.max(mutationComparison.beforeMRNA.length, mutationComparison.afterMRNA.length));
        var selectedAminoChanged = selectedRow.beforeAA !== selectedRow.afterAA;
        var selectedInterpretation = 'This codon and its amino-acid output stayed the same.';
        if (selectedRow.changed && !selectedAminoChanged) {
          selectedInterpretation = 'The codon changed, but the genetic code still produced the same amino acid.';
        } else if (selectedRow.afterAA === 'Stop' && selectedRow.beforeAA !== 'Stop') {
          selectedInterpretation = 'This changed codon introduces a stop signal that can shorten the protein.';
        } else if (selectedRow.beforeAA === 'Stop' && selectedRow.afterAA !== 'Stop') {
          selectedInterpretation = 'This changed codon removes a stop signal and can extend the protein.';
        } else if (selectedRow.changed && selectedAminoChanged) {
          selectedInterpretation = 'The changed codon now specifies ' + selectedRow.afterAA + ' instead of ' + selectedRow.beforeAA + '.';
        }
        if (latestMutationEffect === 'Frameshift' && firstChanged && selectedRow.index > firstChanged.index) {
          selectedInterpretation += ' This codon is downstream of the shifted reading frame.';
        }
        var changedPercent = Math.round((changedRows.length / Math.max(1, codonRows.length)) * 100);
        var patternTitle = 'Localized coding change';
        var patternDescription = 'The effect is concentrated near codon ' + (firstChanged ? firstChanged.index : 1) + '.';
        if (latestMutationEffect === 'Frameshift') {
          patternTitle = 'Cascade pattern';
          patternDescription = 'The reading frame changes at codon ' + (firstChanged ? firstChanged.index : 1) + ' and the affected footprint continues downstream.';
        } else if (latestMutationEffect === 'Silent') {
          patternTitle = 'Silent pattern';
          patternDescription = 'The codon changed, but the amino-acid output stayed the same.';
        } else if (latestMutationEffect === 'Nonsense') {
          patternTitle = 'Stop signal introduced';
          patternDescription = 'A changed codon creates an earlier stop signal, which can shorten the protein.';
        } else if (latestMutationEffect === 'Missense') {
          patternTitle = 'Amino-acid substitution';
          patternDescription = 'A changed codon produces a different amino acid while the reading frame stays aligned.';
        } else if (latestMutationEffect === 'In-frame indel') {
          patternTitle = 'Reading frame preserved';
          patternDescription = 'Bases were added or removed in a complete codon group, so downstream triplets stay aligned.';
        }
        var mapLabel = 'Codon impact map. ' + changedRows.length + ' of ' + codonRows.length + ' codons changed. ' + patternTitle + '. ' + patternDescription;
        return h("section", { className: "mt-3 rounded-xl border border-amber-200 bg-white/90 p-3", "data-dna-codon-impact-map": true, role: "region", "aria-labelledby": "dna-codon-impact-title" },
          h("div", { className: "flex flex-wrap items-start justify-between gap-2" },
            h("div", null,
              h("div", { className: "text-[0.625rem] font-black uppercase tracking-[0.16em] text-amber-700" }, "Mutation impact map"),
              h("h6", { id: "dna-codon-impact-title", className: "mt-1 text-[0.75rem] font-black text-slate-900" }, patternTitle),
              h("p", { className: "mt-1 mb-0 max-w-2xl text-[0.625rem] leading-relaxed text-slate-600" }, patternDescription)
            ),
            h("div", { className: "flex flex-wrap gap-1.5", "aria-label": __alloT('stem.dna.a11y_impact_map_legend', 'Impact map legend') },
              h("span", { className: "rounded-full border border-emerald-200 bg-emerald-50 px-2 py-1 text-[0.5625rem] font-black text-emerald-800" }, "Same"),
              h("span", { className: "rounded-full border border-amber-300 bg-amber-50 px-2 py-1 text-[0.5625rem] font-black text-amber-900" }, "Changed")
            )
          ),
          h("div", { className: "mt-3 rounded-lg border border-slate-200 bg-slate-50 p-2" },
            h("div", { className: "flex items-center justify-between gap-2 text-[0.625rem] font-bold text-slate-600" },
              h("span", null, changedRows.length + " of " + codonRows.length + " codons changed"),
              h("span", null, changedPercent + "% footprint")
            ),
            h("div", { className: "mt-2 h-2 overflow-hidden rounded-full bg-emerald-100", role: "progressbar", "aria-label": __alloT('stem.dna.a11y_changed_codon_footprint', 'Changed codon footprint'), "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": changedPercent },
              h("div", { className: "h-full rounded-full bg-amber-500", style: { width: changedPercent + "%" } })
            )
          ),
          h("ol", { className: "mt-3 flex min-w-0 gap-2 overflow-x-auto pb-2 focus:outline-none focus:ring-2 focus:ring-amber-300", tabIndex: 0, "aria-label": mapLabel },
            codonRows.map(function(row) {
              var isFirstImpact = !!(firstChanged && row.index === firstChanged.index);
              var aminoChanged = row.beforeAA !== row.afterAA;
              var stateLabel = row.changed ? 'Changed' : 'Same';
              var isSelected = !!(selectedRow && row.index === selectedRow.index);
              var rowLabel = 'Codon ' + row.index + '. ' + stateLabel + '. mRNA ' + row.beforeCodon + ' to ' + row.afterCodon + '. Amino acid ' + row.beforeAA + ' to ' + row.afterAA + (isFirstImpact ? '. Impact begins here.' : '.');
              return h("li", { key: row.index, className: "w-28 shrink-0", "data-state": row.changed ? "changed" : "same", "data-selected": isSelected ? "true" : "false" },
                h("button", { type: "button", onClick: function() { upd('dnaImpactCodonIndex', row.index); announceToSR('Codon ' + row.index + ' spotlight selected.'); }, className: "h-full w-full rounded-lg border p-2 text-left transition-colors motion-reduce:transition-none focus:outline-none focus:ring-2 focus:ring-sky-500 " + (isSelected ? "border-sky-500 bg-sky-50 ring-2 ring-sky-200" : row.changed ? "border-amber-300 bg-amber-50" : "border-emerald-200 bg-emerald-50"), "aria-pressed": isSelected, "aria-label": rowLabel },
                  h("div", { className: "flex items-center justify-between gap-1" },
                    h("span", { className: "grid h-5 w-5 place-items-center rounded-full bg-white text-[0.5625rem] font-black text-slate-700", "aria-hidden": "true" }, String(row.index)),
                    h("span", { className: "rounded-full px-1.5 py-0.5 text-[0.5rem] font-black uppercase tracking-wide " + (row.changed ? "bg-amber-200 text-amber-900" : "bg-emerald-200 text-emerald-900") }, stateLabel)
                  ),
                  isFirstImpact && h("div", { className: "mt-1 text-[0.5rem] font-black uppercase tracking-wide text-rose-700" }, "Impact begins"),
                  h("div", { className: "mt-2 grid grid-cols-[1fr_auto_1fr] items-center gap-1 font-mono text-[0.625rem] font-black text-slate-700" },
                    h("span", { className: "rounded bg-white px-1 py-1 text-center" }, row.beforeCodon),
                    h("span", { className: "text-slate-400", "aria-hidden": "true" }, "\u2192"),
                    h("span", { className: "rounded px-1 py-1 text-center " + (row.changed ? "bg-amber-200 text-amber-950" : "bg-white text-emerald-900") }, row.afterCodon)
                  ),
                  h("div", { className: "mt-2 rounded-md bg-white/80 px-1.5 py-1 text-center text-[0.5625rem] font-bold " + (aminoChanged ? "text-violet-800" : "text-slate-600") },
                    aminoChanged ? row.beforeAA + " \u2192 " + row.afterAA : "AA " + row.afterAA
                  )
                )
              );
            })
          ),
          h("div", { className: "mt-2 rounded-xl border border-sky-200 bg-gradient-to-r from-sky-50 to-indigo-50 p-3", "data-dna-codon-spotlight": true, role: "group", "aria-labelledby": "dna-codon-spotlight-title" },
            h("div", { className: "flex flex-wrap items-start justify-between gap-2" },
              h("div", null,
                h("div", { className: "text-[0.5625rem] font-black uppercase tracking-[0.16em] text-sky-700" }, "Codon spotlight"),
                h("h6", { id: "dna-codon-spotlight-title", className: "mt-1 text-[0.75rem] font-black text-slate-900" }, "Codon " + selectedRow.index + " \u00b7 bases " + selectedBaseStart + "\u2013" + selectedBaseEnd)
              ),
              h("div", { className: "flex flex-wrap items-center justify-end gap-2" },
                h("span", { className: "rounded-full px-2 py-1 text-[0.5625rem] font-black uppercase tracking-wide " + (selectedRow.changed ? "bg-amber-200 text-amber-900" : "bg-emerald-200 text-emerald-900") }, selectedRow.changed ? "Changed" : "Same"),
                h("button", { type: "button", id: "dna-use-codon-evidence", onClick: useSelectedDnaCodonAsEvidence, className: "rounded-lg border border-sky-300 bg-white px-2.5 py-1.5 text-[0.5625rem] font-black text-sky-800 hover:bg-sky-100 focus:outline-none focus:ring-2 focus:ring-sky-500", "data-dna-use-codon-evidence": true, "aria-pressed": dnaSelectedCodonEvidenceSaved }, dnaSelectedCodonEvidenceSaved ? "Added to report" : dnaEvidenceCitationStale ? "Refresh report evidence" : dnaEvidenceCitation === "codon" && dnaEvidenceCitationDetail ? "Replace report evidence" : "Use as evidence")
              )
            ),
            h("div", { className: "mt-3 grid gap-2 sm:grid-cols-3" },
              h("div", { className: "rounded-lg border border-sky-200 bg-white p-2" },
                h("div", { className: "text-[0.5rem] font-black uppercase tracking-wide text-sky-700" }, "mRNA codon"),
                h("div", { className: "mt-1 font-mono text-[0.6875rem] font-black text-slate-800" }, selectedRow.beforeCodon + " \u2192 " + selectedRow.afterCodon)
              ),
              h("div", { className: "rounded-lg border border-violet-500 bg-white p-2" },
                h("div", { className: "text-[0.5rem] font-black uppercase tracking-wide text-violet-700" }, "Amino acid"),
                h("div", { className: "mt-1 text-[0.6875rem] font-black text-slate-800" }, selectedRow.beforeAA + " \u2192 " + selectedRow.afterAA)
              ),
              h("div", { className: "rounded-lg border border-indigo-500 bg-white p-2" },
                h("div", { className: "text-[0.5rem] font-black uppercase tracking-wide text-indigo-700" }, "Reading frame"),
                h("div", { className: "mt-1 text-[0.6875rem] font-black text-slate-800" }, latestMutationEffect === "Frameshift" && firstChanged && selectedRow.index >= firstChanged.index ? "Shifted" : "Aligned")
              )
            ),
            h("p", { className: "mt-2 mb-0 text-[0.625rem] leading-relaxed text-slate-700", role: "status" }, selectedInterpretation)
          ),          h("p", { className: "mt-1 mb-0 text-[0.5625rem] leading-relaxed text-slate-500" }, "Scroll horizontally to inspect every codon. The detailed evidence table remains below.")
        );
      }
      var dnaEvidenceCitationOptions = [
        { id: 'sequence', label: 'DNA sequence: ' + dnaSeq },
        { id: 'codon', label: dnaEvidenceChangedCodon ? 'Codon ' + dnaEvidenceChangedCodon.index + ': ' + dnaEvidenceChangedCodon.beforeCodon + ' -> ' + dnaEvidenceChangedCodon.afterCodon : 'Codon evidence: group the mRNA into triplets' },
        { id: 'frame', label: 'Reading frame +' + dnaSelectedReadingFrame.frame + ': ' + dnaSelectedReadingFrame.statusLabel },
        { id: 'protein', label: mutationComparison ? 'Protein: ' + (proteinSignature(mutationComparison.beforeProtein) || 'none') + ' -> ' + (proteinSignature(mutationComparison.afterProtein) || 'none') : 'Protein output: ' + (proteinSignature(fullProtein) || 'not translated yet') },
        { id: 'mrna', label: 'mRNA sequence: ' + (fullMRNA || 'not transcribed yet') },
        { id: 'pairing', label: 'Base-pair rule: A-T and G-C' }
      ];
      function checkDnaEvidence() {
        var claimCorrect = dnaEvidenceRubric.validClaims.indexOf(dnaEvidenceClaim) >= 0;
        var citationCorrect = dnaEvidenceRubric.validCitations.indexOf(dnaEvidenceCitation) >= 0
          && !(dnaEvidenceHasSnapshot && dnaEvidenceCitationStale);
        var reasoningText = String(dnaEvidenceReasoning || '').trim();
        var reasoningWords = reasoningText ? reasoningText.split(/\s+/).length : 0;
        var reasoningCorrect = reasoningWords >= 8 && /because|shows|therefore|so|changed|same|shift|codon|protein|base|pair|frame|orf|start|stop/i.test(reasoningText);
        var score = (claimCorrect ? 1 : 0) + (citationCorrect ? 1 : 0) + (reasoningCorrect ? 1 : 0);
        var feedback = [];
        if (!claimCorrect) feedback.push('Choose a claim that matches ' + dnaEvidenceRubric.focus + '.');
        if (dnaEvidenceHasSnapshot && dnaEvidenceCitationStale) feedback.push('Your cited ' + dnaEvidenceSourceLabel + ' comes from an earlier sequence. Refresh it from the ' + (dnaEvidenceCitation === 'frame' ? 'reading-frame explorer' : 'codon spotlight') + '.');
        else if (!citationCorrect) feedback.push('Choose evidence that directly shows ' + dnaEvidenceRubric.focus + '.');
        if (!reasoningCorrect) feedback.push('Write at least 8 words that connect your evidence with because, shows, so, or therefore.');
        if (score === 3) feedback.unshift('Strong claim-evidence-reasoning link. Your explanation connects the molecular evidence to the conclusion.');
        updMulti({ dnaEvidenceScore: score, dnaEvidenceFeedback: feedback.join(' ') });
        if (score === 3 && typeof stemCelebrate === 'function') stemCelebrate();
      }
      function analyzeExperimentSequence(sequence) {
        var clean = typeof sequence === 'string' ? sequence : '';
        var mrna = clean.split('').map(function(b) { return CODING_TO_RNA[b] || 'N'; }).join('');
        var protein = translateMRNA(mrna);
        var codons = [];
        var codonCount = Math.ceil(mrna.length / 3);
        for (var ci = 0; ci < codonCount; ci++) {
          var codon = mrna.substring(ci * 3, ci * 3 + 3);
          codons.push({ codon: codon || '\u2014', aa: codon.length === 3 ? (CODON_TABLE[codon] || 'Unknown') : '\u2014' });
        }
        return { sequence: clean, mrna: mrna, protein: protein, codons: codons };
      }

      function buildDnaExperimentCheckpoint(entry) {
        var safeEntry = entry || {};
        var sequence = typeof safeEntry.dnaSequence === 'string' ? safeEntry.dnaSequence : '';
        var analysis = analyzeExperimentSequence(sequence);
        var mutationLog = Array.isArray(safeEntry.mutationLog) ? safeEntry.mutationLog : [];
        var mutationTrail = buildDnaMutationTrail(sequence, mutationLog);
        var latestTrailEntry = mutationTrail.length ? mutationTrail[mutationTrail.length - 1] : null;
        var gcCount = sequence.split('').filter(function(base) { return base === 'G' || base === 'C'; }).length;
        return {
          entry: safeEntry,
          sequence: sequence,
          analysis: analysis,
          length: sequence.length,
          gcPercent: Math.round((gcCount / Math.max(1, sequence.length)) * 100),
          proteinLength: analysis.protein.length,
          mutationCount: mutationLog.length,
          latestEffect: latestTrailEntry ? latestTrailEntry.effect : 'Baseline'
        };
      }
      function dnaCheckpointEffectTone(effect) {
        if (effect === 'Frameshift') return 'border-violet-200 bg-violet-50 text-violet-800';
        if (effect === 'Nonsense') return 'border-rose-200 bg-rose-50 text-rose-800';
        if (effect === 'Missense') return 'border-amber-200 bg-amber-50 text-amber-900';
        if (effect === 'Silent') return 'border-slate-200 bg-slate-50 text-slate-700';
        if (effect === 'In-frame indel') return 'border-indigo-200 bg-indigo-50 text-indigo-800';
        return 'border-emerald-200 bg-emerald-50 text-emerald-800';
      }
      var dnaExperimentCheckpoints = dnaExperimentHistory.map(buildDnaExperimentCheckpoint);

      function buildExperimentComparison(left, right) {
        var leftAnalysis = analyzeExperimentSequence(left.dnaSequence);
        var rightAnalysis = analyzeExperimentSequence(right.dnaSequence);
        var rows = [];
        var codonCount = Math.max(leftAnalysis.codons.length, rightAnalysis.codons.length);
        for (var ci = 0; ci < codonCount; ci++) {
          var leftCodon = leftAnalysis.codons[ci] || { codon: '\u2014', aa: '\u2014' };
          var rightCodon = rightAnalysis.codons[ci] || { codon: '\u2014', aa: '\u2014' };
          rows.push({ index: ci + 1, leftCodon: leftCodon.codon, rightCodon: rightCodon.codon, leftAA: leftCodon.aa, rightAA: rightCodon.aa, changed: leftCodon.codon !== rightCodon.codon || leftCodon.aa !== rightCodon.aa });
        }
        var maxBases = Math.max(leftAnalysis.sequence.length, rightAnalysis.sequence.length);
        var baseDifferences = 0;
        var firstDifference = null;
        for (var bi = 0; bi < maxBases; bi++) {
          if ((leftAnalysis.sequence[bi] || '') !== (rightAnalysis.sequence[bi] || '')) {
            baseDifferences++;
            if (firstDifference === null) firstDifference = bi + 1;
          }
        }
        return { left: leftAnalysis, right: rightAnalysis, codons: rows, baseDifferences: baseDifferences, firstDifference: firstDifference };
      }

      var compareLeft = dnaExperimentHistory.filter(function(entry) { return entry.id === dnaCompareLeftId; })[0] || null;
      var compareRight = dnaExperimentHistory.filter(function(entry) { return entry.id === dnaCompareRightId; })[0] || null;
      var experimentComparison = compareLeft && compareRight && compareLeft.id !== compareRight.id ? buildExperimentComparison(compareLeft, compareRight) : null;
      var dnaGuidedKnowledgeCount = DNA_GUIDED_STEPS.filter(function(step) { return !!(guidedAnswers[step.id] && guidedAnswers[step.id].correct); }).length;

      function renderInheritanceHandoff() {
        var mutationSummary = latestMutation
          ? latestMutation.type + ' at base ' + (latestMutation.pos + 1)
          : 'No mutation recorded in this DNA session yet';
        var effectSummary = latestMutationEffect || 'No variant effect calculated yet';
        return h("section", { className: "rounded-xl border-2 border-sky-200 bg-gradient-to-br from-sky-50 to-indigo-50 p-4 shadow-sm", "data-dna-inheritance-handoff": true, role: "region", "aria-labelledby": "dna-inheritance-handoff-title" },
          h("div", { className: "flex flex-wrap items-start justify-between gap-3" },
            h("div", null,
              h("h4", { id: "dna-inheritance-handoff-title", className: "text-sm font-black text-sky-950" }, "\uD83E\uDDEC DNA \u2192 inheritance handoff"),
              h("p", { className: "mt-1 max-w-3xl text-[0.6875rem] leading-relaxed text-slate-700" }, "The DNA Lab explains the molecular change. The dedicated Punnett Square Lab is the canonical place to model how allele combinations may be inherited.")
            ),
            h("span", { className: "rounded-full bg-white px-2 py-1 text-[0.625rem] font-black uppercase tracking-wide text-sky-800" }, "Continue in Punnett Lab")
          ),
          h("div", { className: "mt-3 grid gap-3 sm:grid-cols-2" },
            h("div", { className: "rounded-lg border border-sky-200 bg-white p-3" },
              h("div", { className: "text-[0.625rem] font-black uppercase tracking-wide text-sky-700" }, "Current DNA finding"),
              h("div", { className: "mt-1 text-[0.75rem] font-black text-slate-800" }, mutationSummary),
              h("div", { className: "mt-1 text-[0.6875rem] font-bold text-indigo-800" }, "Predicted coding effect: " + effectSummary)
            ),
            h("div", { className: "rounded-lg border border-indigo-500 bg-white p-3" },
              h("div", { className: "text-[0.625rem] font-black uppercase tracking-wide text-indigo-700" }, "What carries forward"),
              h("p", { className: "mt-1 mb-0 text-[0.6875rem] leading-relaxed text-slate-700" }, "A sequence change can create a variant allele. Inheritance depends on the allele pair received from two parents, plus the inheritance pattern being modeled.")
            )
          ),
          h("div", { className: "mt-3 rounded-lg border border-sky-200 bg-white/80 p-3" },
            h("div", { className: "text-[0.6875rem] font-black text-slate-800" }, "Use the dedicated lab for the next question"),
            h("ul", { className: "mt-1 mb-0 list-disc space-y-1 pl-4 text-[0.6875rem] leading-relaxed text-slate-700" },
              h("li", null, "Choose complete, incomplete, codominant, or X-linked inheritance."),
              h("li", null, "Set parent genotypes and inspect offspring probabilities, pedigrees, or population models.")
            )
          ),
          h("div", { className: "mt-3 flex flex-wrap items-center gap-2" },
            h("button", { type: "button", onClick: function() { if (typeof setStemLabTool === 'function') { setStemLabTool('punnett'); if (typeof announceToSR === 'function') announceToSR(__alloT('stem.dna.sr_opening_the_punnett_square_lab', 'Opening the Punnett Square Lab.')); } }, className: "rounded-lg bg-sky-700 px-3 py-2 text-[0.6875rem] font-bold text-white hover:bg-sky-800" }, "Open Punnett Square Lab"),
            latestMutation && h("button", { type: "button", onClick: function() { upd('tab', 'mutate'); }, className: "rounded-lg border border-slate-300 bg-white px-3 py-2 text-[0.6875rem] font-bold text-slate-700 hover:bg-slate-50" }, "Review mutation")
          )
        );
      }
      var dnaWorkflowRoutes = [
        {
          id: 'structure',
          label: 'Structure Path',
          desc: 'Start with base pairing, then watch the helix copy itself.',
          accent: '#7c3aed',
          soft: '#f5f3ff',
          tools: ['build', 'replicate', 'transcribe']
        },
        {
          id: 'dogma',
          label: 'Central Dogma',
          desc: 'Follow DNA to RNA to protein, with codons and amino acids visible.',
          accent: '#047857',
          soft: '#ecfdf5',
          tools: ['transcribe', 'translate', 'protein']
        },
        {
          id: 'editing',
          label: 'Mutation & Editing',
          desc: 'Change the sequence, predict impact, then try CRISPR or forensics.',
          accent: '#b91c1c',
          soft: '#fef2f2',
          tools: ['mutate', 'crispr', 'forensics']
        },
        {
          id: 'practice',
          label: 'Practice Arena',
          desc: 'Use challenges, battles, and reference notes when ready to review.',
          accent: '#b45309',
          soft: '#fffbeb',
          tools: ['challenge', 'battle', 'learn']
        }
      ];
      // Each tool has one canonical path. Transcription appears in two curricula, but
      // its active state belongs to Central Dogma so route highlighting is stable.
      var dnaTabRouteId = {
        build: 'structure', replicate: 'structure', transcribe: 'dogma',
        translate: 'dogma', protein: 'dogma', mutate: 'editing',
        crispr: 'editing', forensics: 'editing', challenge: 'practice',
        battle: 'practice', learn: 'practice'
      };
      var activeRoute = dnaWorkflowRoutes.filter(function(route) {
        return route.id === dnaTabRouteId[tab];
      })[0] || dnaWorkflowRoutes[0];
      function buildDnaRecommendation() {
        var currentResult = guidedAnswers[guidedStep.id] || null;
        if (guidedStarted) {
          if (currentResult && !currentResult.correct && (currentResult.attempts || 0) >= 2) {
            return {
              title: 'Review ' + guidedStep.label,
              reason: 'You have made multiple attempts here. Revisit the focused explanation, then try the checkpoint again.',
              target: guidedStep.tab,
              action: 'Review checkpoint'
            };
          }
          if (currentResult && currentResult.correct && !guidedActionReady) {
            return {
              title: 'Complete the lab action for ' + guidedStep.label,
              reason: guidedActionInstruction(guidedStep),
              target: guidedStep.tab,
              action: 'Open lab action'
            };
          }
          return {
            title: 'Resume ' + guidedStep.label,
            reason: 'Your guided investigation is in progress, so the next checkpoint is the most useful place to continue.',
            target: guidedStep.tab,
            action: 'Resume checkpoint'
          };
        }
        if (dnaEvidenceCitationStale) {
          return {
            title: 'Refresh your cited ' + dnaEvidenceSourceLabel + ' evidence',
            reason: 'The DNA sequence changed after you saved this ' + dnaEvidenceSourceLabel + '. Reopen the ' + (dnaEvidenceCitation === 'frame' ? 'reading-frame explorer' : 'codon spotlight') + ' and refresh the report so your evidence matches the current experiment.',
            target: dnaEvidenceCitation === 'frame' ? 'translate' : 'mutate',
            action: 'Refresh evidence'
          };
        }
        if (!dnaScenarioRun && visitedTabs.mutate) {
          return {
            title: 'Try the Scenario Challenge',
            reason: 'Predict the mutation effect first, then run a controlled change and compare the actual codon or protein evidence.',
            target: 'mutate',
            action: 'Open challenge'
          };
        }        if (dnaExperimentHistory.length > 1 && !experimentComparison) {
          return {
            title: 'Compare your saved experiments',
            reason: 'You have more than one checkpoint saved. Comparing them can reveal which codons and protein evidence changed.',
            target: 'mutate',
            action: 'Open comparison'
          };
        }
        if (latestMutationEffect === 'Frameshift') {
          return {
            title: 'Review the frameshift evidence',
            reason: 'A one-base insertion or deletion can regroup every downstream codon. Inspect the before/after comparison next.',
            target: 'mutate',
            action: 'Review mutation'
          };
        }
        if (experimentComparison && !dnaCompareReflection) {
          return {
            title: 'Explain your experiment comparison',
            reason: 'The two checkpoints are selected. Add a short claim supported by the codon or protein evidence.',
            target: 'mutate',
            action: 'Write comparison reflection'
          };
        }
        if (!visitedTabs.build) {
          return {
            title: 'Build the DNA strand',
            reason: 'Start with complementary base pairing so the rest of the workflow has a clear molecular foundation.',
            target: 'build',
            action: 'Open Build'
          };
        }
        if (!d.mRNA) {
          return {
            title: 'Transcribe the sequence',
            reason: 'The next evidence step is to convert the coding DNA readout into mRNA before interpreting protein output.',
            target: 'transcribe',
            action: 'Open Transcribe'
          };
        }
        if (!Array.isArray(d.protein) || !d.protein.length) {
          return {
            title: 'Translate the message',
            reason: 'Use codons to turn the mRNA evidence into an amino-acid sequence.',
            target: 'translate',
            action: 'Open Translate'
          };
        }
        if (!latestMutation) {
          return {
            title: 'Create and explain a mutation',
            reason: 'Change one base, then use the comparison view to connect sequence evidence to protein effects.',
            target: 'mutate',
            action: 'Open Mutate'
          };
        }
        return {
          title: 'Explore the next layer',
          reason: 'The core workflow has evidence to review. Continue with mutation comparison or open the learning library for more context.',
          target: dnaFocusMode ? 'mutate' : 'learn',
          action: dnaFocusMode ? 'Review Mutate' : 'Open Learn'
        };
      }
      var dnaStartTarget = guidedStarted ? guidedStep.tab :
        !visitedTabs.build ? 'build' :
        !visitedTabs.replicate ? 'replicate' :
        !visitedTabs.transcribe ? 'transcribe' :
        !visitedTabs.translate ? 'translate' :
        !visitedTabs.mutate ? 'mutate' : 'learn';
      var dnaRecommendation = buildDnaRecommendation();
      var dnaStartTool = SUBTOOLS.filter(function(tb) { return tb.id === dnaStartTarget; })[0];
      var dnaStartTitle = guidedStarted ? 'Resume your guided investigation' : guidedComplete ? 'Choose your next lab station' : 'Start with the core workflow';
      var dnaStartDescription = guidedStarted
        ? 'Your next checkpoint is ' + guidedStep.label + '. Continue where you left off.'
        : guidedComplete
          ? 'The guided investigation is complete. Choose another station to deepen the model.'
          : 'Build the strand, read its message, then explain what changes.';
      var dnaStartAction = guidedStarted ? 'Resume checkpoint' : 'Open ' + (dnaStartTool ? dnaStartTool.label : 'next station');
      var dnaStartProgress = guidedStarted
        ? 'Checkpoint ' + (guidedStepIndex + 1) + '/' + DNA_GUIDED_STEPS.length
        : visitedCount <= 1 ? 'First step' : visitedCount + '/' + dnaModeToolCount + ' explored';
      var dnaStartSequence = [
        { id: 'build', label: 'Build' },
        { id: 'replicate', label: 'Replicate' },
        { id: 'transcribe', label: 'Transcribe' },
        { id: 'translate', label: 'Translate' },
        { id: 'mutate', label: 'Mutate' }
      ];
      function dnaStartStepState(step) {
        if (tab === step.id || (guidedStarted && guidedStep.tab === step.id)) return 'current';
        if (visitedTabs[step.id]) return 'visited';
        if (dnaStartTarget === step.id) return 'next';
        return 'later';
      }

      function setDnaFocusMode(next) {
        var nextFocus = !!next;
        var patch = { dnaFocusMode: nextFocus };
        if (nextFocus && dnaFocusToolIds.indexOf(d.tab || 'build') < 0) patch.tab = 'build';
        updMulti(patch);
        announceToSR(nextFocus ? 'Guided essentials view enabled. Showing the core DNA workflow.' : 'Explore view enabled. Showing all DNA Lab tools.');
      }
      function switchDnaTab(nextTab) {
        if (!_isSafeKey(nextTab)) return;
        var v = _safeCleanObj(visitedTabs);
        if (_isSafeKey(tab)) v[tab] = true;
        v[nextTab] = true;
        updMulti({ tab: nextTab, visitedTabs: v });
        if (Object.keys(v).length >= SUBTOOLS.length) checkBadge('explorer');
        var target = SUBTOOLS.filter(function(tb) { return tb.id === nextTab; })[0];
        announceToSR('Switched to ' + (target ? target.label : nextTab));
      }
      function handleDnaTabKeyDown(event, index) {
        if (event.altKey || event.ctrlKey || event.metaKey || event.isComposing || (event.nativeEvent && event.nativeEvent.isComposing) || event.keyCode === 229 || (event.nativeEvent && event.nativeEvent.keyCode === 229)) return;
        var key = event.key;
        if (key !== 'ArrowRight' && key !== 'ArrowLeft' && key !== 'Home' && key !== 'End') return;
        event.preventDefault();
        var nextIndex = key === 'Home' ? 0 : key === 'End' ? visibleDnaSubtools.length - 1 :
          (index + (key === 'ArrowRight' ? 1 : -1) + visibleDnaSubtools.length) % visibleDnaSubtools.length;
        switchDnaTab(visibleDnaSubtools[nextIndex].id);
        setTimeout(function() {
          var rail = document.querySelector('[data-dna-tabstrip]');
          var tabs = rail ? rail.querySelectorAll('[role="tab"]') : [];
          if (tabs[nextIndex]) tabs[nextIndex].focus();
        }, 0);
      }

      function dnaInstrumentFrame(title, subtitle, accent, chips, canvasNode, ariaLabel, switcher) {
        return h("div", {
          className: "overflow-hidden rounded-xl border bg-slate-950 shadow-xl",
          role: "region",
          "aria-label": ariaLabel || title,
          "data-dna-molecular-frame": true,
          style: {
            borderColor: accent + '66',
            boxShadow: '0 18px 45px rgba(15,23,42,0.18)'
          }
        },
          h("div", {
            className: "flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-3 py-2",
            style: { background: 'linear-gradient(90deg,rgba(15,23,42,0.98),rgba(30,41,59,0.95))' }
          },
            h("div", { className: "min-w-0" },
              h("div", { className: "text-[0.6875rem] font-black uppercase text-white" }, title),
              subtitle && h("div", { className: "mt-0.5 text-[0.6875rem] font-medium text-slate-300" }, subtitle)
            ),
            h("div", { className: (switcher ? "dna-frame-metrics " : "") + "flex flex-wrap gap-1.5" },
              (chips || []).map(function(chip, idx) {
                var tone = chip.tone || accent;
                return h("span", {
                  key: chip.label + idx,
                  className: "rounded-full border px-2.5 py-1 text-[0.6875rem] font-black shadow-sm",
                  style: { borderColor: tone + '66', background: tone + '18', color: '#f8fafc' }
                }, chip.label + (chip.value != null ? ' ' + chip.value : ''));
              })
            ),
            switcher
          ),
          h("div", {
            className: "relative",
            style: { background: 'radial-gradient(circle at 18% 18%,' + accent + '2e 0,rgba(2,6,23,0) 32%),radial-gradient(circle at 82% 12%,rgba(34,211,238,0.18) 0,rgba(2,6,23,0) 28%),linear-gradient(180deg,#020617 0%,#0f172a 100%)' }
          },
            !switcher && h("div", { className: "pointer-events-none absolute inset-x-4 top-3 h-px bg-white/20", "aria-hidden": "true" }),
            canvasNode
          )
        );
      }

      var learnTopicState = typeof d.learnOpenTopic === 'string' ? d.learnOpenTopic : null;
      var dnaScenarioForDisplay = getDnaScenario();
      var dnaScenarioPreviewPlan = dnaScenarioRun && dnaScenarioPlan && dnaScenarioPlan.scenarioId === dnaScenarioForDisplay.id
        ? dnaScenarioPlan
        : getDnaScenarioPlan(dnaScenarioForDisplay);
      var dnaScenarioCommittedPrediction = dnaScenarioRun ? (dnaScenarioLockedPrediction || dnaScenarioPrediction) : dnaScenarioPrediction;
      var dnaScenarioCommittedChoice = dnaScenarioForDisplay.choices.filter(function(choice) { return choice.value === dnaScenarioCommittedPrediction; })[0] || null;
      var dnaScenarioPredictionStale = !dnaScenarioRun && !!dnaScenarioPrediction && !!d.dnaScenarioPredictionSequence && d.dnaScenarioPredictionSequence !== dnaSeq;
      var dnaScenarioRevisionMinimum = gradeBand === 'K-2' ? 3 : 12;
      var dnaScenarioRevisionReady = !!dnaScenarioRevision && dnaScenarioRevisionReason.trim().length >= dnaScenarioRevisionMinimum;
      var dnaScenarioPlanSummary = dnaScenarioForDisplay.mutationType === 'Deletion'
        ? 'Remove ' + dnaScenarioPreviewPlan.from + ' at base ' + dnaScenarioPreviewPlan.position
        : dnaScenarioForDisplay.mutationType === 'Insertion'
          ? 'Add ' + dnaScenarioPreviewPlan.to + ' before base ' + dnaScenarioPreviewPlan.position
          : 'Change base ' + dnaScenarioPreviewPlan.position + ': ' + dnaScenarioPreviewPlan.from + ' \u2192 ' + dnaScenarioPreviewPlan.to;
      var dnaBattleQuestion = getCurrentBattleQ();
      var dnaBattleStatus = battleOrder.length ? battleFeedback : '';
      if (battleOrder.length && !battleDone) {
        if (d.battleAILoading) dnaBattleStatus += ' Preparing round ' + (battleRound + 1) + '. You can stop waiting to use the authored question.';
        else if (d.battleReadyNotice) dnaBattleStatus += ' ' + d.battleReadyNotice;
        else if (battleRound > 0 && dnaBattleQuestion) dnaBattleStatus += ' Next: round ' + (battleRound + 1) + '. ' + dnaBattleQuestion.q;
      }
      // Move focus with the viewport. Each shortcut is scoped to this copy
      // of the lab, including when two labs share a split pane.
      function showDnaSection(event, selector) {
        var owner = event.currentTarget.closest('[data-dna-tool]');
        var panel = owner && owner.querySelector(selector);
        if (!panel) return;
        if (panel.tagName === 'DETAILS') panel.open = true;
        var target = panel.tagName === 'DETAILS' ? panel.querySelector('summary') : panel;
        if (target && target.focus) target.focus({preventScroll:true});
        if (panel.scrollIntoView) panel.scrollIntoView({block:'start'});
      }
      var exportDnaNotebookHtml = function() {
        var esc = function(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
        var curMrna = dnaSeq.split('').map(function(b) { return CODING_TO_RNA[b] || b; }).join('');
        var atPct = 100 - gcPercent;
        var rows = [
          ['Active Station', activeSubtool && activeSubtool.label ? activeSubtool.label : tab],
          ['Coding Strand (5\u2032 \u2192 3\u2032)', dnaSeq],
          ['Template Strand (3\u2032 \u2192 5\u2032)', complementStrand],
          ['Transcribed mRNA (5\u2032 \u2192 3\u2032)', curMrna],
          ['Sequence Length', dnaSeq.length + ' bp'],
          ['Base Composition', 'GC ' + gcPercent + '% \u00B7 AT ' + atPct + '%'],
          ['Translated Peptide Length', (Array.isArray(fullProtein) ? fullProtein.length : 0) + ' amino acids'],
          ['Palette Mode', dnaCvdSafe ? 'Okabe-Ito Colorblind-Safe (A \u25B2, T \u25A0, G \u25C6, C \u25CF, U \u2605)' : 'Standard']
        ].map(function(r) {
          return '<tr><th scope="row">' + esc(r[0]) + '</th><td><code>' + esc(r[1]) + '</code></td></tr>';
        }).join('');
        var html = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
          '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; script-src \'none\'; connect-src \'none\'; object-src \'none\'; base-uri \'none\'; form-action \'none\'">' +
          '<meta name="referrer" content="no-referrer"><title>DNA Lab Evidence Notebook</title>' +
          '<style>body{font-family:system-ui,-apple-system,sans-serif;max-width:760px;margin:24px auto;padding:0 16px;color:#0f172a;line-height:1.5;}h1{color:#5b21b6;margin:0 0 6px;}table{width:100%;border-collapse:collapse;margin:14px 0;}th,td{border:1px solid #cbd5e1;padding:8px 10px;text-align:left;vertical-align:top;}th{background:#f5f3ff;width:34%;}code{font-family:ui-monospace,Consolas,monospace;word-break:break-all;}.box{border:1.5px solid #6d28d9;border-radius:8px;padding:12px;background:#faf5ff;margin-top:14px;}@media print{body{margin:0;}}</style></head><body>' +
          '<h1>AlloFlow DNA &amp; Genetics Lab Notebook</h1><p>Zero-PII printable offline lab record \u00B7 Base-pair cues: A (\u25B2 2 H-bonds), T (\u25A0 2 H-bonds), G (\u25C6 3 H-bonds), C (\u25CF 3 H-bonds), U (\u2605 RNA).</p>' +
          '<table><tbody>' + rows + '</tbody></table>' +
          '<div class="box"><strong>Student Evidence Reflection</strong><p>1. How does changing a single base in the coding strand affect mRNA codons and the translated amino acid sequence?<br>________________________________________________________________________</p>' +
          '<p>2. Which complementary base-pairing rule (A\u2013T / G\u2013C) explains your template strand above?<br>________________________________________________________________________</p></div></body></html>';
        try {
          if (typeof Blob !== 'undefined' && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function' && typeof document !== 'undefined') {
            var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
            var u = URL.createObjectURL(blob);
            var a = document.createElement('a');
            a.href = u;
            a.download = 'dna-lab-notebook.html';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            setTimeout(function() { try { URL.revokeObjectURL(u); } catch (_) {} }, 1200);
            if (typeof announceToSR === 'function') announceToSR(t('stem.dna.notebook_exported_sr', 'Downloaded printable DNA Lab Notebook (.html).'));
            if (typeof addToast === 'function') addToast(t('stem.dna.notebook_exported_toast', 'DNA Lab Notebook (.html) downloaded'), 'success');
          }
        } catch (_) {}
      };
      var __dnaMainView = h("div", { className: "space-y-3 max-w-7xl mx-auto animate-in fade-in duration-200", "data-dna-tool": true, "data-dna-active-tab": tab, "data-cvd-palette": dnaCvdSafe ? "okabe-ito" : "standard" },

        dnaActiveCrisis && h("div", {
          role: "alert",
          "aria-live": "assertive",
          "aria-atomic": "true",
          "data-dna-crisis-banner": "true",
          className: "rounded-xl border-2 border-red-700 bg-red-50 p-3 text-xs font-bold leading-relaxed text-red-900 shadow-sm"
        }, dnaActiveCrisis.message || _DNA_CRISIS_MSG),

        // ═══ COMMAND HEADER ═══
        h("div", { className: "dna-command-header" },
          (!(ctx && ctx.hostOwnsBack) ? (h("button", { type: "button", onClick: function() { setStemLabTool(null); announceToSR(__alloT('stem.dna.sr_returned_to_tool_grid', 'Returned to tool grid')); }, className: "dna-back-button", 'aria-label': t('stem.dna.back_to_tools', 'Back to tools') },
            h("svg", { width:20, height:20, viewBox:"0 0 20 20", fill:"none", "aria-hidden":true },
              h("path", {d:"M17 10H3m6-6-6 6 6 6", stroke:"currentColor", strokeWidth:2, strokeLinecap:"round", strokeLinejoin:"round"})))) : null),
          h("div", { className: "dna-brand-lockup" },
            h("div", { className: "dna-brand-mark", "aria-hidden": "true" },
              h("svg", { viewBox: "0 0 40 40", width: 34, height: 34, "aria-hidden": "true", focusable: "false" },
                h("path", { d: "M11 4C11 11 29 13 29 20C29 27 11 29 11 36", fill: "none", stroke: "#7c3aed", strokeWidth: 2.6, strokeLinecap: "round" }),
                h("path", { d: "M29 4C29 11 11 13 11 20C11 27 29 29 29 36", fill: "none", stroke: "#0ea5e9", strokeWidth: 2.6, strokeLinecap: "round" }),
                h("line", { x1: 13, y1: 8, x2: 27, y2: 8, stroke: "#10b981", strokeWidth: 2, strokeLinecap: "round" }),
                h("line", { x1: 16, y1: 14, x2: 24, y2: 14, stroke: "#f59e0b", strokeWidth: 2, strokeLinecap: "round" }),
                h("line", { x1: 16, y1: 26, x2: 24, y2: 26, stroke: "#ec4899", strokeWidth: 2, strokeLinecap: "round" }),
                h("line", { x1: 13, y1: 32, x2: 27, y2: 32, stroke: "#06b6d4", strokeWidth: 2, strokeLinecap: "round" })
              )
            ),
            h("div", { className: "min-w-0" },
              h("div", { className: "dna-kicker-row" },
                h("span", { className: "dna-subject-badge" }, __alloT('stem.dna.subject_badge', 'Biology · Molecular Genetics'))
              ),
              h("h3", { className: "dna-command-title" }, t('stem.dna.dna_genetics_lab', "DNA / Genetics Lab")),
              h("p", { className: "dna-command-subtitle" }, t('stem.dna.build_replicate_transcribe_translate_m', "Build, copy, read, edit, and explain a living sequence.")),
              h("div", { className: "dna-telemetry-strip" },
                h("span", { className: "dna-telemetry-pill" }, __alloT('stem.dna.pill_strand', 'Strand'), ": ", h("strong", null, dnaSeq.length + " bp")),
                h("span", { className: "dna-telemetry-pill" }, "GC: ", h("strong", null, gcPercent + "%")),
                (tab !== 'challenge' && tab !== 'battle') && h("span", { className: "dna-telemetry-pill" }, __alloT('stem.dna.pill_peptide', 'Peptide'), ": ", h("strong", null, fullProtein.length + " aa")),
                h("span", { className: "dna-telemetry-pill" }, __alloT('stem.dna.pill_station', 'Station'), ": ", h("strong", null, activeSubtool.label))
              )
            )
          ),
          h("div", { className: "dna-header-status" },
            (tab !== 'challenge' && tab !== 'battle') && (function() {
              var sample = dnaSeq.slice(0, 12);
              var baseColor = dnaCvdSafe ? BASE_COLORS_CVD : { A: '#10b981', T: '#f59e0b', C: '#0ea5e9', G: '#8b5cf6' };
              var compBase = { A: 'T', T: 'A', C: 'G', G: 'C' };
              return h("svg", { viewBox: "0 0 184 46", width: 184, height: 46, className: "dna-helix-meter", "aria-hidden": "true", focusable: "false" },
                h("rect", { x: 1, y: 1, width: 182, height: 44, rx: 10, fill: "#0f172a", stroke: "#4c1d95", strokeWidth: 1.2 }),
                h("text", { x: 10, y: 14, fill: "#c4b5fd", fontSize: 10, fontWeight: 800 }, "5'→3'"),
                h("text", { x: 174, y: 14, textAnchor: "end", fill: "#94a3b8", fontSize: 10, fontWeight: 700 }, gcPercent + "% GC"),
                sample.split('').map(function(b, bi) {
                  var bx = 14 + bi * 14;
                  var c1 = baseColor[b] || '#94a3b8';
                  var c2 = baseColor[compBase[b]] || '#64748b';
                  return h("g", { key: bi },
                    h("line", { x1: bx, y1: 21, x2: bx, y2: 37, stroke: "#475569", strokeWidth: 1.2 }),
                    h("circle", { cx: bx, cy: 21, r: 3.1, fill: c1 }),
                    h("circle", { cx: bx, cy: 37, r: 3.1, fill: c2 })
                  );
                })
              );
            })(),
          h("span", { className: "dna-live-status" }, h("i", { "aria-hidden": "true" }), "Sequence ready"),
            h("span", { className: "dna-xp-chip", 'aria-label': __alloAriaFill(__alloT('stem.dna.a11y_of_100_experience_points', '{value} of 100 experience points'), { value: getStemXP('dnaLab') }) }, "\u2B50 " + getStemXP('dnaLab') + "/100")
          ),
          h("div", { className: "dna-command-actions" },
              h("button", {
                type: "button",
                "data-cvd-toggle": "1",
                "aria-pressed": dnaCvdSafe ? "true" : "false",
                onClick: function() {
                  var nextCvd = !dnaCvdSafe;
                  setDnaCvdSafe(nextCvd);
                  if (typeof announceToSR === 'function') announceToSR(nextCvd ? t('stem.dna.cvd_on_sr', 'Okabe-Ito colorblind-safe base-pair palette with shape cues enabled.') : t('stem.dna.cvd_off_sr', 'Standard base-pair palette restored.'));
                },
                className: "min-h-[44px] rounded-lg border px-3 text-[0.6875rem] font-black " + (dnaCvdSafe ? "border-sky-700 bg-sky-700 text-white" : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50")
              }, (dnaCvdSafe ? '\u2713 ' : '') + t('stem.dna.cvd_palette_btn', 'Colorblind Palette')),
              h("button", {
                type: "button",
                "data-dna-export": "notebook",
                onClick: exportDnaNotebookHtml,
                className: "min-h-[44px] rounded-lg border border-violet-300 bg-violet-50 px-3 text-[0.6875rem] font-black text-violet-900 hover:bg-violet-100",
                'aria-label': t('stem.dna.export_notebook_html_aria', 'Export DNA Lab Notebook as printable HTML')
              }, '\u2B07 ' + t('stem.dna.export_notebook_html', 'Export Lab Notebook (.html)')),
              h("button", { type: "button", onClick: exportDnaEvidence, className: "min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-[0.6875rem] font-black text-slate-700 hover:bg-slate-50", 'aria-label': t('stem.dna.export_evidence', 'Export DNA evidence summary') }, '\uD83D\uDCC4 Evidence'),
              h("button", { type: "button", id: "dna-report-toggle", onClick: toggleDnaReport, 'aria-expanded': dnaReportOpen, 'aria-controls': dnaReportOpen ? 'dna-lab-report-panel' : undefined, className: "min-h-[44px] rounded-lg border border-amber-300 bg-amber-50 px-3 text-[0.6875rem] font-black text-amber-900 hover:bg-amber-100" }, 'Lab report'),
          h("div", { className: "flex items-center gap-1 rounded-lg border border-slate-300 bg-white p-1", "data-dna-view-mode": dnaFocusMode ? "focus" : "explore", role: "group", "aria-label": __alloT('stem.dna.a11y_dna_lab_view_mode', 'DNA Lab view mode') },
            h("button", { type: "button", onClick: function() { setDnaFocusMode(true); }, className: "rounded-md px-2 py-1 text-[0.625rem] font-black " + (dnaFocusMode ? "bg-violet-700 text-white" : "text-slate-600 hover:bg-slate-100"), "aria-pressed": dnaFocusMode }, "Focus"),
            h("button", { type: "button", onClick: function() { setDnaFocusMode(false); }, className: "rounded-md px-2 py-1 text-[0.625rem] font-black " + (!dnaFocusMode ? "bg-slate-700 text-white" : "text-slate-600 hover:bg-slate-100"), "aria-pressed": !dnaFocusMode }, "Explore")
          ),

            h("button", { type: "button", onClick: function() { setToolSnapshots(function(prev) { return prev.concat([{ id: 'dna-' + Date.now(), tool: 'dnaLab', label: 'DNA: ' + dnaSeq.substring(0, 12) + '...', data: _safeCleanObj(d), timestamp: Date.now() }]); }); addToast('\uD83D\uDCF8 Snapshot saved!', 'success'); }, className: "dna-snapshot-button", 'aria-label': t('stem.dna.snapshot', 'Save DNA snapshot') }, t('stem.dna.snapshot', "\uD83D\uDCF8 Snapshot"))
          )
        ),

        // ═══ READING LEVEL ═══
        h("div", { className: "dna-settings-row" },
          h("div", { className: "dna-grade-bar", role: "group", 'aria-label': __alloT('stem.dna.a11y_explanation_reading_level', 'Explanation reading level') },
            h("span", { className: "dna-grade-label" }, t('stem.dna.grade', "Reading level")),
            GRADE_BANDS.map(function(gb) {
              return h("button", {
                type: "button",
                key: gb,
                onClick: function() { upd('dnaGradeOverride', gb); addToast('\uD83C\uDF93 Grade set to ' + gb, 'success'); },
                className: "dna-grade-option",
                "data-active": gradeBand === gb ? "true" : "false",
                'aria-pressed': gradeBand === gb
              }, gb);
            }),
            h("span", { className: "dna-grade-level" },
              gradeBand === 'K-2' ? '\uD83E\uDDF8 Elementary' : gradeBand === '3-5' ? '\uD83D\uDCDA Upper Elementary' : gradeBand === '6-8' ? '\uD83E\uDD13 Middle School' : '\uD83C\uDF93 High School'
            )
          ),
          h("nav", { className: "dna-quick-nav", 'aria-label': t('stem.dna.quick_sections', 'Lab activities') },
            h('button', { type: 'button', onClick: function(e){showDnaSection(e,'[data-dna-scenario-challenge]');} },
              t('stem.dna.scenario_jump','Scenario')),
            h('button', { type: 'button', onClick: function(e){showDnaSection(e,'[data-dna-guided]');} },
              guidedStarted && !guidedComplete ? dnaStartAction : t('stem.dna.guide_jump','Guided investigation')),
            !dnaFocusMode && h('button', { type: 'button', onClick: function(e){showDnaSection(e,'.dna-achievements');} },
              t('stem.dna.achievements_jump','Achievements'))
          )
        ),

        // ═══ TOOL RAIL ═══
        dnaFocusMode && h("section", { className: "rounded-xl border-2 border-violet-200 bg-violet-50/70 p-3", "data-dna-focus-banner": true, role: "region", "aria-labelledby": "dna-focus-title" },
          h("div", { className: "flex flex-wrap items-center justify-between gap-2" },
            h("div", null,
              h("h4", { id: "dna-focus-title", className: "text-[0.6875rem] font-black uppercase tracking-wide text-violet-900" }, "Guided essentials"),
              h("p", { className: "mt-1 text-[0.6875rem] leading-relaxed text-slate-700" }, "Follow five core stations: build, copy, read, translate, and explain a DNA change. Advanced tools remain available in Explore view.")
            ),
            h("button", { type: "button", onClick: function() { setDnaFocusMode(false); }, className: "rounded-lg border border-violet-300 bg-white px-3 py-2 text-[0.625rem] font-black text-violet-900 hover:bg-violet-100" }, "Show all tools")
          )
        ),
        h("div", { className: "dna-tool-rail", role: "tablist", "aria-label": __alloT('stem.dna.a11y_dna_lab_tools', 'DNA Lab tools'), "data-dna-tabstrip": true },
          visibleDnaSubtools.map(function(tb, tabIndex) {
            var isActive = tab === tb.id;
            return h("button", {
              type: "button",
              key: tb.id,
              id: "dna-tab-" + tb.id,
              role: "tab",
              'aria-selected': isActive,
              'aria-controls': "dna-workspace",
              tabIndex: isActive ? 0 : -1,
              onKeyDown: function(event) { handleDnaTabKeyDown(event, tabIndex); },
              onClick: function() { switchDnaTab(tb.id); },
              className: "dna-tool-tab",
              "data-active": isActive ? "true" : "false"
            },
              h("span", { className: "dna-tool-tab-icon", "aria-hidden": "true" }, tb.icon),
              h("span", null, tb.label)
            );
          })
        ),

        // ═══ LEARNING PATHS + LIVE READOUT ═══
        h("details", { "data-dna-mission": true, className: "dna-mission-shell" },
          h("summary", { className: "dna-mission-summary" },
            h("span", { className: "dna-mission-index", "aria-hidden": "true" }, "0" + (dnaWorkflowRoutes.indexOf(activeRoute) + 1)),
            h("span", { className: "dna-mission-summary-copy" },
              h("span", { className: "dna-mission-kicker" }, "Current learning path"),
              h("span", { className: "dna-mission-title" }, activeRoute.label),
              h("span", { className: "dna-mission-desc" }, activeRoute.desc)
            ),
            h("span", { className: "dna-active-tool", style: { borderColor: activeRoute.accent + '44' } },
              h("span", { "aria-hidden": "true" }, activeSubtool.icon),
              h("span", null, activeSubtool.label + " · " + dnaStartProgress)
            ),
            h("span", { className: "dna-mission-chevron", "aria-hidden": "true" }, "⌄")
          ),
          // ═══ TOPIC HERO BAND (per-tab) ═══
          (function() {
            var TAB_META = {
              build:      { accent: '#a855f7', soft: 'rgba(168,85,247,0.10)', icon: '\uD83E\uDDEC', title: t('stem.dna.build_a_dna_strand', 'Build a DNA strand'),          hint: t('stem.dna.pick_a_sequence_the_complementary_stra', 'Pick a sequence - the complementary strand fills in via base pairing (A-T, G-C). Real DNA is built like this constantly.') },
              replicate:  { accent: '#3b82f6', soft: 'rgba(59,130,246,0.10)', icon: '\uD83D\uDD00', title: t('stem.dna.dna_replication', 'DNA replication'),              hint: t('stem.dna.helicase_unwinds_the_helix_dna_polymer', 'Helicase unwinds the helix; DNA polymerase reads each template strand and lays down its complement. Semiconservative - each daughter has one old + one new strand.') },
              transcribe: { accent: '#0ea5e9', soft: 'rgba(14,165,233,0.10)', icon: '\uD83D\uDCDD', title: t('stem.dna.transcription_dna_mrna', 'Transcription - DNA \u2192 mRNA'), hint: t('stem.dna.rna_polymerase_reads_the_template_stra', 'This lab displays the coding strand, so its mRNA readout matches that strand with U replacing T. In cells, RNA polymerase reads the antiparallel template strand to synthesize RNA 5\u2032\u21923\u2032.') },
              translate:  { accent: '#22c55e', soft: 'rgba(34,197,94,0.10)',  icon: '\uD83D\uDD2C', title: t('stem.dna.translation_mrna_protein', 'Translation - mRNA \u2192 protein'), hint: t('stem.dna.ribosome_reads_codons_3_bases_at_a_tim', 'Ribosome reads codons (3 bases at a time). Each codon \u2192 one amino acid. The genetic code is read in non-overlapping triplets, no commas.') },
              mutate:     { accent: '#f59e0b', soft: 'rgba(245,158,11,0.10)', icon: '\uD83E\uDDA0', title: t('stem.dna.mutations', 'Mutations'),                     hint: t('stem.dna.point_mutations_silent_no_protein_chan', 'Substitutions may be synonymous, missense, or nonsense. A coding-region insertion or deletion shifts the frame only when its length is not divisible by three; effects depend on position and biological context.') },
              crispr:     { accent: '#ef4444', soft: 'rgba(239,68,68,0.10)',  icon: '\u2702\uFE0F',  title: t('stem.dna.crispr_cas9_editing', 'CRISPR-Cas9 editing'),          hint: t('stem.dna.guide_rna_points_cas9_to_a_20_base_tar', 'Real SpCas9 usually uses a 20-nt spacer beside an NGG PAM and cuts about three bases upstream. This compact schematic shows a six-base guide window and simplified repair outcomes.') },
              protein:    { accent: '#06b6d4', soft: 'rgba(6,182,212,0.10)',  icon: '\uD83E\uDDEA', title: t('stem.dna.protein_structure', 'Protein structure'),            hint: t('stem.dna.primary_sequence_secondary_helix_sheet', 'Primary (sequence) \u2192 secondary (\u03B1-helix, \u03B2-sheet) \u2192 tertiary (3D fold) \u2192 quaternary (multi-subunit). One amino acid swap can break the fold.') },
              forensics:  { accent: '#8b5cf6', soft: 'rgba(139,92,246,0.10)', icon: '\uD83D\uDD0D', title: t('stem.dna.dna_forensics', 'DNA forensics'),                hint: t('stem.dna.str_profiling_13_20_short_tandem_repea', 'Forensic STR profiles compare many loci. Analysts evaluate data quality and calculate statistical weight using relevant population data; a matching profile alone does not identify how or when DNA was deposited.') },
              challenge:  { accent: '#fbbf24', soft: 'rgba(251,191,36,0.10)', icon: '\uD83C\uDFAF', title: t('stem.dna.daily_challenge', 'Daily challenge'),              hint: t('stem.dna.a_new_dna_puzzle_every_session_transla', 'A new DNA puzzle every session. Translate, identify the mutation, find the ORF, or solve a forensic case. Streak counter tracks daily wins.') },
              battle:     { accent: '#dc2626', soft: 'rgba(220,38,38,0.10)',  icon: '\u2694\uFE0F',  title: t('stem.dna.codon_battle', 'Codon battle'),                 hint: t('stem.dna.speed_translation_duel_decode_codons_f', 'Speed-translation duel. Decode codons fast against a timer. Tests whether the genetic code is in your head, not just your reference card.') },
              learn:      { accent: '#64748b', soft: 'rgba(100,116,139,0.10)', icon: '\uD83D\uDCDA', title: t('stem.dna.reference_glossary', 'Reference + glossary'),         hint: t('stem.dna.codon_table_base_pairing_rules_key_ter', 'Codon table, base-pairing rules, key terms (ORF, intron, exon, promoter, repressor) - the cheat sheet you keep coming back to.') }
            };
            var meta = _safeOwnGet(TAB_META, tab, null) || TAB_META.build;
            var metaInkDark = ({ '#a855f7': '#c4b5fd', '#8b5cf6': '#c4b5fd', '#64748b': '#94a3b8', '#dc2626': '#fca5a5', '#ef4444': '#fca5a5', '#3b82f6': '#93c5fd', '#0ea5e9': '#7dd3fc', '#06b6d4': '#67e8f9', '#22c55e': '#86efac', '#f59e0b': '#fcd34d', '#fbbf24': '#fde68a' })[meta.accent] || meta.accent;
            // ★ Contrast counts as dark here: this ink lands on the host ground,
            // which is black in that theme, where the light partners ran ~2.8:1.
            var metaInk = (!!ctx.isDark || ctx.theme === 'dark' || !!ctx.isContrast) ? metaInkDark : ({
              '#a855f7': '#7e22ce', '#3b82f6': '#1d4ed8', '#0ea5e9': '#0369a1',
              '#22c55e': '#15803d', '#f59e0b': '#92400e', '#ef4444': '#b91c1c',
              '#06b6d4': '#0e7490', '#8b5cf6': '#6d28d9', '#fbbf24': '#854d0e',
              '#dc2626': '#b91c1c', '#64748b': '#475569'
            }[meta.accent] || meta.accent);
            return h('div', {
              className: 'flex items-center gap-3 flex-wrap px-4 py-3',
              'data-dna-topic': true,
              style: {
                background: meta.soft,
                border: '1px solid ' + meta.accent + '55',
                borderLeft: '4px solid ' + meta.accent
              }
            },
              h('div', { style: { fontSize: 25, flexShrink: 0 }, 'aria-hidden': 'true' }, meta.icon),
              h('div', { style: { flex: 1, minWidth: 220 } },
                h('div', { style: { color: metaInk, fontSize: 8, fontWeight: 950, letterSpacing: '.12em', textTransform: 'uppercase' } }, 'Now exploring'),
                h('h3', { style: { color: 'var(--allo-stem-text, #172033)', fontSize: 15, fontWeight: 900, margin: '2px 0 0', lineHeight: 1.2 } }, meta.title),
                h('p', { style: { margin: '3px 0 0', color: 'var(--allo-stem-text-soft, #475569)', fontSize: 10, lineHeight: 1.45 } }, meta.hint)
              )
            );
          })(),
          h("div", { className: "dna-mission-body" },
            h("div", { className: "dna-stat-grid", "aria-label": __alloT('stem.dna.a11y_live_sequence_summary', 'Live sequence summary') },
                h("p", { className: "dna-command-kicker", style: {gridColumn:"1/-1"} }, __alloT('stem.dna.workbench_kicker', "Molecular biology workbench")),
              [
                { label: 'Sequence', value: dnaSeq.length + ' bp', sub: gcPercent + '% GC' },
                { label: 'mRNA', value: fullMRNA.length + ' nt', sub: fullMRNA.substring(0, 9) + (fullMRNA.length > 9 ? '…' : '') },
                { label: 'Protein', value: fullProtein.length + ' aa', sub: fullProtein.length ? fullProtein[0].aa + ' start' : 'No start codon' },
                { label: 'Explored', value: visitedCount + '/' + SUBTOOLS.length, sub: earnedBadgeCount + ' badges earned' }
              ].map(function(stat) {
                return h("div", { key: stat.label, className: "dna-stat" },
                  h("div", { className: "dna-stat-label" }, stat.label),
                  h("div", { className: "dna-stat-value" }, stat.value),
                  h("div", { className: "dna-stat-sub" }, stat.sub)
                );
              })
            ),
            !dnaFocusMode && h("nav", { className: "dna-route-panel", "data-dna-routes": true, "aria-label": __alloT('stem.dna.a11y_dna_learning_paths', 'DNA learning paths') },
              h("div", { className: "dna-route-heading" },
                h("strong", null, "Choose a path"),
                h("span", null, "Opens the first tool")
              ),
              h("div", { className: "dna-route-grid" },
                dnaWorkflowRoutes.map(function(route) {
                  var active = route.id === activeRoute.id;
                  var routeNames = route.tools.map(function(toolId) {
                    var routeTool = SUBTOOLS.filter(function(item) { return item.id === toolId; })[0];
                    return routeTool ? routeTool.label : null;
                  }).filter(Boolean).join(' · ');
                  return h("button", {
                    type: "button",
                    key: route.id,
                    onClick: function() { switchDnaTab(route.tools[0]); },
                    className: "dna-route-card",
                    "data-active": active ? "true" : "false",
                    'aria-pressed': active,
                    style: { '--route-accent': route.accent, '--route-soft': route.accent + '44', '--route-bg': route.soft }
                  },
                    h("span", { className: "dna-route-top" },
                      h("span", { className: "dna-route-name" }, route.label),
                      h("span", { className: "dna-route-state" }, active ? "Active" : "Open")
                    ),
                    h("span", { className: "dna-route-tools" }, routeNames)
                  );
                })
              )
            )
          ),
          h("div", {className:"dna-path-coaching"},
          h("section", { className: "rounded-xl border-2 border-cyan-200 bg-gradient-to-r from-cyan-50 to-sky-50 p-4 shadow-sm", "data-dna-start-here": true, role: "region", "aria-labelledby": "dna-start-here-title" },
            h("div", { className: "flex flex-wrap items-start justify-between gap-3" },
              h("div", null,
                h("div", { className: "text-[0.625rem] font-black uppercase tracking-[0.18em] text-cyan-700" }, "Start here"),
                h("h4", { id: "dna-start-here-title", className: "mt-1 text-sm font-black text-slate-900" }, dnaStartTitle),
                h("p", { className: "mt-1 max-w-2xl text-[0.6875rem] leading-relaxed text-slate-700" }, dnaStartDescription)
              ),
              h("span", { className: "rounded-full bg-white px-2.5 py-1 text-[0.625rem] font-black uppercase tracking-wide text-cyan-800" }, dnaStartProgress)
            ),
            h("ol", { className: "mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5", "data-dna-start-sequence": true, "aria-label": __alloT('stem.dna.a11y_core_dna_workflow', 'Core DNA workflow') },
              dnaStartSequence.map(function(step, stepIndex) {
                var state = dnaStartStepState(step);
                var stateLabel = state === 'current' ? 'Now' : state === 'visited' ? 'Visited' : state === 'next' ? 'Next' : 'Later';
                return h("li", { key: step.id, className: "rounded-lg border px-2 py-2 " + (state === 'current' ? 'border-cyan-500 bg-cyan-100' : state === 'visited' ? 'border-emerald-200 bg-emerald-50' : state === 'next' ? 'border-amber-300 bg-amber-50' : 'border-slate-200 bg-white'), "data-state": state, "aria-current": state === 'current' ? 'step' : undefined },
                  h("div", { className: "flex items-center gap-1.5" },
                    h("span", { className: "grid h-5 w-5 place-items-center rounded-full bg-white text-[0.625rem] font-black text-slate-700", "aria-hidden": "true" }, String(stepIndex + 1)),
                    h("span", { className: "text-[0.6875rem] font-black text-slate-800" }, step.label)
                  ),
                  h("div", { className: "mt-1 text-[0.625rem] font-black uppercase tracking-wide text-slate-700" }, stateLabel)
                );
              })
            ),
            h("div", { className: "mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-cyan-200 bg-white/80 p-3" },
              h("span", { className: "text-[0.6875rem] font-bold text-slate-700" }, "Next station: " + (dnaStartTool ? dnaStartTool.label : dnaStartTarget)),
              h("button", { type: "button", onClick: function() { switchDnaTab(dnaStartTarget); }, className: "rounded-lg bg-cyan-700 px-3 py-2 text-[0.6875rem] font-bold text-white hover:bg-cyan-800" }, dnaStartAction)
            )
          ),
          h("section", { className: "rounded-xl border border-indigo-200 bg-indigo-50/60 p-3", "data-dna-recommendation": true, role: "region", "aria-labelledby": "dna-recommendation-title" },
            h("div", { className: "flex flex-wrap items-start justify-between gap-3" },
              h("div", null,
                h("div", { className: "text-[0.625rem] font-black uppercase tracking-wide text-indigo-700" }, "Suggested next move"),
                h("h4", { id: "dna-recommendation-title", className: "mt-1 text-sm font-black text-slate-900" }, dnaRecommendation.title),
                h("p", { className: "mt-1 max-w-3xl text-[0.6875rem] leading-relaxed text-slate-700" }, dnaRecommendation.reason)
              ),
              h("button", { type: "button", onClick: function() { switchDnaTab(dnaRecommendation.target); }, className: "rounded-lg bg-indigo-700 px-3 py-2 text-[0.6875rem] font-black text-white hover:bg-indigo-800" }, dnaRecommendation.action)
            )
          )
          )
        ),


        dnaReportOpen && h("section", { id: "dna-lab-report-panel", className: "rounded-xl border-2 border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50 p-4 shadow-sm", "data-dna-lab-report": true, role: "region", "aria-labelledby": "dna-lab-report-title" },
          h("style", null, [
            '[data-dna-tool] [data-dna-lab-report]{min-width:0;overflow-wrap:anywhere}',
            '[data-dna-tool] [data-dna-lab-report] :is(select,textarea){box-sizing:border-box;min-width:0;max-width:100%;min-height:44px}',
            '[data-dna-tool] [data-dna-lab-report] button{white-space:normal;overflow-wrap:anywhere}',
            '[data-dna-tool] [data-dna-lab-report] :is(button,select,textarea,#dna-evidence-mode-title){scroll-margin-block-start:96px;scroll-margin-block-end:24px}',
            '[data-dna-tool] [data-dna-lab-report] [hidden]{display:none!important}',
            '[data-dna-tool] [data-dna-lab-report] :is(button,select,textarea,#dna-evidence-mode-title):focus-visible{outline:3px solid #5b21b6!important;outline-offset:-4px!important;box-shadow:inset 0 0 0 7px #fff!important;transition:none!important}',
            '[data-dna-tool] [data-dna-lab-report] #dna-evidence-refresh[aria-disabled=true]{cursor:default;background:#f1f5f9;color:#475569;border-color:#64748b}',
            '@media(forced-colors:active){[data-dna-tool] [data-dna-lab-report] :is(button,select,textarea,#dna-evidence-mode-title):focus-visible{outline-color:Highlight!important;box-shadow:none!important}[data-dna-tool] [data-dna-lab-report] :is(button,select,textarea){border:1px solid ButtonText!important}}'
          ].join('')),
          h("div", { className: "flex flex-wrap items-start justify-between gap-3" },
            h("div", null,
              h("h4", { id: "dna-lab-report-title", className: "text-sm font-black text-amber-950" }, "Student DNA lab report"),
              h("p", { id: "dna-report-help", className: "mt-1 max-w-3xl text-[0.6875rem] leading-relaxed text-slate-700" }, "Use the evidence below to make a claim, describe what changed, and explain how the sequence supports your conclusion." )
            ),
            h("span", { className: "rounded-full bg-white px-2 py-1 text-[0.625rem] font-black uppercase tracking-wide text-amber-800" }, gradeBand + " reading level")
          ),
          h("div", { className: "mt-3 grid gap-3 md:grid-cols-2" },
            h("div", { className: "rounded-lg border border-amber-200 bg-white p-3" },
              h("div", { className: "text-[0.625rem] font-black uppercase tracking-wide text-amber-700" }, "Evidence to cite"),
              h("p", { className: "mt-2 break-all text-[0.6875rem] text-slate-700" }, h("span", { className: "font-black" }, "Coding DNA: "), dnaSeq),
              h("p", { className: "mt-1 break-all text-[0.6875rem] text-slate-700" }, h("span", { className: "font-black" }, "mRNA: "), fullMRNA || "Not transcribed yet"),
              h("p", { className: "mt-1 text-[0.6875rem] text-slate-700" }, h("span", { className: "font-black" }, "Protein: "), proteinSignature(fullProtein) || "Not translated yet"),
              h("p", { className: "mt-1 text-[0.6875rem] text-slate-700" }, h("span", { className: "font-black" }, "Reading frame: "), "+" + dnaSelectedReadingFrame.frame + " · " + dnaSelectedReadingFrame.statusLabel)
            ),
            h("div", { className: "rounded-lg border border-orange-200 bg-white p-3" },
              h("div", { className: "text-[0.625rem] font-black uppercase tracking-wide text-orange-700" }, "Interpretation"),
              h("p", { className: "mt-2 text-[0.6875rem] text-slate-700" }, h("span", { className: "font-black" }, "Mutation: "), latestMutation ? latestMutation.type + " at base " + (latestMutation.pos + 1) : "None recorded"),
              h("p", { className: "mt-1 text-[0.6875rem] text-slate-700" }, h("span", { className: "font-black" }, "Predicted effect: "), latestMutationEffect || "No variant effect calculated yet"),
              h("p", { className: "mt-1 text-[0.6875rem] text-slate-700" }, h("span", { className: "font-black" }, "Guided knowledge checks: "), dnaGuidedKnowledgeCount + "/" + DNA_GUIDED_STEPS.length),
              h("p", { className: "mt-1 text-[0.6875rem] text-slate-700" }, h("span", { className: "font-black" }, "Lab stations visited: "), visitedCount + "/" + SUBTOOLS.length)
            )
          ),
          h("label", { htmlFor: "dna-report-reflection", className: "mt-3 block rounded-lg border border-amber-200 bg-white p-3" },
            h("span", { className: "text-[0.625rem] font-black uppercase tracking-wide text-amber-700" }, __alloT('stem.dna.a11y_dna_lab_report_reflection_or_claim', 'DNA lab report reflection or claim')),
            h("textarea", { id: "dna-report-reflection", "aria-describedby": "dna-report-help", value: dnaReportNote, onChange: function(e) { upd('dnaReportNote', e.target.value); }, rows: 3, className: "mt-2 w-full resize-y rounded-md border border-slate-500 px-2 py-2 text-[0.6875rem] text-slate-700 outline-none focus:border-amber-500", 'aria-label': __alloT('stem.dna.a11y_dna_lab_report_reflection_or_claim', 'DNA lab report reflection or claim'), placeholder: t('stem.dna.what_changed_what_stayed_the_same_what_evide','What changed? What stayed the same? What evidence supports your claim?') })
          ),
          h("section", { className: "mt-3 rounded-xl border border-violet-200 bg-violet-50/60 p-3", "data-dna-evidence-mode": true, role: "region", "aria-labelledby": "dna-evidence-mode-title" },
            h("div", { className: "flex flex-wrap items-start justify-between gap-2" },
              h("div", null,
                h("h5", { id: "dna-evidence-mode-title", tabIndex: -1, className: "text-[0.6875rem] font-black uppercase tracking-wide text-violet-900" }, "Evidence & Reasoning mode"),
                h("p", { id: "dna-evidence-prompt", className: "mt-1 text-[0.6875rem] leading-relaxed text-slate-700" }, dnaEvidenceRubric.prompt)
              ),
              h("span", { className: "rounded-full bg-white px-2 py-1 text-[0.625rem] font-black text-violet-800" }, "Check: " + dnaEvidenceScore + "/3")
            ),
            h("div", { className: "mt-3 grid gap-3 md:grid-cols-2" },
              h("label", { htmlFor: "dna-evidence-claim", className: "block text-[0.625rem] font-black uppercase tracking-wide text-violet-800" },
                "Claim",
                h("select", { id: "dna-evidence-claim", "aria-describedby": "dna-evidence-prompt", value: dnaEvidenceClaim, onChange: function(e) { updMulti({ dnaEvidenceClaim: e.target.value, dnaEvidenceScore: 0, dnaEvidenceFeedback: '' }); }, className: "mt-1 w-full rounded-md border border-violet-500 bg-white px-2 py-2 text-[0.6875rem] font-bold text-slate-700" },
                  h("option", { value: "" }, "Choose a claim"),
                  dnaEvidenceRubric.claims.map(function(claim) { return h("option", { key: claim.id, value: claim.id }, claim.label); })
                )
              ),
              h("label", { htmlFor: "dna-evidence-citation", className: "block text-[0.625rem] font-black uppercase tracking-wide text-violet-800" },
                "Evidence citation",
                h("select", { id: "dna-evidence-citation", "aria-describedby": "dna-evidence-citation-help dna-evidence-citation-status", value: dnaEvidenceCitation, onChange: function(e) { var nextCitation = e.target.value; var keepSnapshot = nextCitation === dnaEvidenceCitation && ['codon', 'frame'].indexOf(nextCitation) >= 0; updMulti({ dnaEvidenceCitation: nextCitation, dnaEvidenceCitationDetail: keepSnapshot ? dnaEvidenceCitationDetail : '', dnaEvidenceCitationSequenceKey: keepSnapshot ? dnaEvidenceCitationSequenceKey : '', dnaEvidenceScore: 0, dnaEvidenceFeedback: '' }); }, className: "mt-1 w-full rounded-md border border-violet-500 bg-white px-2 py-2 text-[0.6875rem] font-bold text-slate-700" },
                  h("option", { value: "" }, "Choose evidence"),
                  dnaEvidenceCitationOptions.map(function(option) { return h("option", { key: option.id, value: option.id }, option.label); })
                )
              )
            ),
            h("p", { id: "dna-evidence-citation-help", className: "mt-2 text-[0.6875rem] leading-relaxed text-slate-700" }, "Choose evidence that supports your claim. The codon spotlight and reading-frame explorer can add an exact snapshot to this report."),
            h("p", { id: "dna-evidence-citation-status", role: "status", "aria-live": "polite", "aria-atomic": "true", className: "mt-2 text-[0.6875rem] font-bold leading-relaxed text-slate-800" }, dnaEvidenceHasSnapshot ? (dnaEvidenceCitationStale ? (dnaEvidenceRefreshAvailable ? "Earlier sequence. The DNA changed after this " + dnaEvidenceSourceLabel + " was saved. Refresh it before checking your reasoning." : "Earlier sequence. There is no current mutation comparison to refresh this saved codon evidence. Run another mutation or choose a different evidence source; your saved snapshot remains below.") : "Current sequence. Your saved " + dnaEvidenceSourceLabel + " evidence is ready for the reasoning check.") : ''),
            h("div", { hidden: !dnaEvidenceHasSnapshot, className: "mt-3 rounded-lg border p-3 " + (dnaEvidenceCitationStale ? "border-amber-500 bg-amber-50" : "border-emerald-600 bg-emerald-50"), "data-dna-evidence-citation-detail": true, "data-evidence-source": dnaEvidenceCitation, "data-stale": dnaEvidenceCitationStale ? "true" : "false", role: "region", "aria-labelledby": "dna-evidence-citation-title" },
              h("h6", { id: "dna-evidence-citation-title", className: "text-[0.6875rem] font-black text-slate-900" }, "Saved molecular evidence"),
              h("p", { className: "mt-1 mb-0 text-[0.6875rem] font-bold leading-relaxed text-slate-700" }, dnaEvidenceCitationDetail),
              h("button", { id: "dna-evidence-refresh", type: "button", "aria-disabled": !dnaEvidenceCitationStale || !dnaEvidenceRefreshAvailable, tabIndex: dnaEvidenceCitationStale && dnaEvidenceRefreshAvailable ? 0 : -1, "aria-describedby": "dna-evidence-citation-status", onClick: refreshSelectedDnaEvidence, className: "mt-2 rounded-lg border border-amber-600 bg-white px-3 py-2 text-[0.6875rem] font-black text-amber-900 hover:bg-amber-100" }, dnaEvidenceCitation === 'frame' ? "Refresh from frame explorer" : "Refresh from spotlight")
            ),
            dnaEvidenceReturnAvailable && h("button", { id: "dna-evidence-return", type: "button", onClick: returnToDnaEvidence, className: "mt-2 rounded-lg border border-violet-600 bg-white px-3 py-2 text-[0.6875rem] font-black text-violet-900 hover:bg-violet-100" }, dnaEvidenceReturnRef.current.source === 'frame' ? "Return to reading-frame explorer" : "Return to codon spotlight"),
            h("label", { htmlFor: "dna-evidence-reasoning", className: "mt-3 block rounded-lg border border-violet-500 bg-white p-3" },
              h("span", { className: "text-[0.625rem] font-black uppercase tracking-wide text-violet-800" }, __alloT('stem.dna.a11y_explain_how_the_evidence_supports_the_claim', 'Explain how the evidence supports the claim')),
              h("textarea", { id: "dna-evidence-reasoning", "aria-describedby": "dna-evidence-reasoning-help", value: dnaEvidenceReasoning, onChange: function(e) { updMulti({ dnaEvidenceReasoning: e.target.value, dnaEvidenceScore: 0, dnaEvidenceFeedback: '' }); }, rows: 3, className: "mt-2 w-full resize-y rounded-md border border-slate-500 px-2 py-2 text-[0.6875rem] text-slate-700 outline-none focus:border-violet-500", 'aria-label': __alloT('stem.dna.a11y_explain_how_the_evidence_supports_the_claim', 'Explain how the evidence supports the claim'), placeholder: t('stem.dna.use_because_shows_so_or_therefore_to_connect','Use because, shows, so, or therefore to connect the evidence to your claim.') })
            ),
            h("p", { id: "dna-evidence-reasoning-help", className: "mt-2 text-[0.6875rem] leading-relaxed text-slate-700" }, "Write at least 8 words. Connect your evidence to the claim with words such as because, shows, so, or therefore."),
            h("div", { className: "mt-3 flex flex-wrap items-center gap-2" },
              h("button", { id: "dna-evidence-check", type: "button", onClick: checkDnaEvidence, className: "rounded-lg bg-violet-700 px-3 py-2 text-[0.6875rem] font-black text-white hover:bg-violet-800" }, "Check reasoning"),
              dnaScenarioRun && h("button", { id: "dna-scenario-return", type: "button", onClick: returnToDnaScenario, className: "rounded-lg border border-violet-600 bg-white px-3 py-2 text-[0.6875rem] font-black text-violet-900 hover:bg-violet-100" }, "Return to scenario reflection"),
              h("span", { id: "dna-evidence-feedback", className: "text-[0.6875rem] leading-relaxed text-slate-700", role: "status", "aria-live": "polite", "aria-atomic": "true" }, dnaEvidenceFeedback)
            )
          ),          h("div", { className: "mt-3 flex flex-wrap items-center justify-between gap-2" },
            h("p", { className: "m-0 max-w-xl text-[0.625rem] leading-relaxed text-slate-600" }, "Tip: connect the sequence change to the codon and protein evidence, then note any uncertainty."),
            h("div", { className: "flex flex-wrap gap-2" },
              h("button", { type: "button", onClick: exportDnaEvidence, className: "rounded-lg bg-amber-700 px-3 py-2 text-[0.6875rem] font-bold text-white hover:bg-amber-800" }, "Download report"),
              h("button", { type: "button", onClick: toggleDnaReport, className: "rounded-lg border border-slate-300 bg-white px-3 py-2 text-[0.6875rem] font-bold text-slate-700 hover:bg-slate-50" }, "Hide report")
            )
          )
        ),



        // ═══════════════════════════════════════════
        // BUILD TAB
        // ═══════════════════════════════════════════
        tab === 'build' && h("div", { className: "space-y-4", id: "dna-workspace", role: "tabpanel", 'aria-labelledby': "dna-tab-build", "data-dna-workspace": "build" },
          dnaInstrumentFrame(
            "Live Double Helix",
            dnaShowGl ? t('stem.dna.turn_hint','Drag to turn. Use the sequence strip below to change a base.')
              : "Click a base on the model or sequence strip to cycle A/T/G/C.",
            "#a855f7",
            [
              { label: "Sequence", value: dnaSeq.length + " bp", tone: "#a855f7" },
              { label: "GC", value: gcPercent + "%", tone: "#22c55e" },
              { label: "Protein", value: fullProtein.length + " aa", tone: "#06b6d4" }
            ],
            h(React.Fragment, null,

            // 2D ladder — always rendered, and the guaranteed floor. Hidden
            // (not unmounted) while GL is live so its rAF loop, hover/mutate
            // hit-testing and aria-label survive a round trip through 3D.
            // Both views share one stage: the 2D ladder in normal flow, the
            // GL canvas absolutely over it. visibility, never display:none —
            // a display:none canvas reports clientWidth 0, and the 2D draw
            // sizes its bases from (width - 80) / seqLen, which goes negative
            // and throws out of createRadialGradient, taking the whole tool
            // down with it.
            h("div", { className: "dna-live-stage relative w-full", 'data-allo-fs-stage': 'true', style: { height: dnaGlLive ? 'clamp(290px, 37vw, 480px)' : 240 } },
              h('button', {
                type: 'button',
                'data-allo-fs-btn': 'true',
                'aria-pressed': 'false',
                ref: function (b) { if (b && typeof window.__alloStemFsBind === 'function') window.__alloStemFsBind(b, b.closest('[data-allo-fs-stage]')); },
                'aria-label': __alloT('stem.dna.enter_fullscreen', 'View the DNA model fullscreen'),
                'data-fs-out': __alloT('stem.dna.enter_fullscreen', 'View the DNA model fullscreen'),
                'data-fs-in': __alloT('stem.dna.exit_fullscreen', 'Exit fullscreen DNA model (Escape)'),
                onClick: function (ev) { ev.stopPropagation(); },
                style: { position: 'absolute', top: 8, right: 8, zIndex: 30, width: 34, height: 34, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(15,23,42,0.88)', border: '1px solid rgba(148,163,184,0.55)', color: '#e2e8f0', fontSize: 16, fontWeight: 700, cursor: 'pointer' }
              }, h('span', { 'aria-hidden': 'true' }, '⛶')),
              h("canvas", { ref: _dnaCanvasRef, className: "block w-full", style: { width: '100%', height: 240, display: 'block', visibility: dnaGlLive ? 'hidden' : 'visible' }, tabIndex: 0, role: "img", 'aria-label': __alloAriaFill(__alloT('stem.dna.a11y_dna_helix', 'DNA helix: {dnaSeq}'), { dnaSeq: dnaSeq }) }),
              dnaShowGl && h("canvas", {
                role: 'img',
                'aria-label': dnaGlAlt,
                'aria-describedby': 'dna-gl-description',
                ref: dnaGlRef,
                'data-dna-gl': 'true',
                'data-a11y-static': 'true',
                tabIndex: dnaGlLive ? 0 : -1, 'aria-keyshortcuts': 'ArrowLeft ArrowRight ArrowUp ArrowDown + - 0',
                onKeyDown: dnaCameraKey,
                onPointerDown: function (e) {
                  if (!e.isPrimary || e.button !== 0) return;
                  e.currentTarget.setPointerCapture(e.pointerId);
                  e.currentTarget._dnaDrag = {id:e.pointerId,x:e.clientX,y:e.clientY,az:dnaRot.rotY,el:dnaRot.rotX};
                },
                onPointerMove:dragDnaCamera, onPointerUp:finishDnaCamera,
                onPointerCancel:finishDnaCamera, onLostPointerCapture:finishDnaCamera,
                style: { touchAction:'pan-y pinch-zoom', cursor:'grab', position: 'absolute', inset: 0, width: '100%', height: '100%', visibility: dnaGlLive ? 'visible' : 'hidden' }
              }),
              dnaShowGl && !dnaGlLive && h("div", { className: "absolute inset-0 flex items-center justify-center text-xs font-bold text-violet-300" }, 'Loading 3D helix…')
            ),
              h("div", { className: "dna-model-tools" },
                dnaShowGl && h('div',{className:'dna-model-orbit',role:'group','aria-label':t('stem.dna.camera','Camera')},
                  [['Turn left', { rotY: dnaRot.rotY - 25 }], ['Turn right', { rotY: dnaRot.rotY + 25 }],
                   ['Tilt up', { rotX: Math.max(-88, dnaRot.rotX - 12) }], ['Tilt down', { rotX: Math.min(88, dnaRot.rotX + 12) }]]
                  .map(function(b,i) {
                    return h('button',{key:i,type:'button','aria-label':b[0],title:b[0],onClick:function(){setDnaCamera(b[1]);}},
                      h('svg',{width:18,height:18,viewBox:'0 0 18 18','aria-hidden':true},
                        h('path',{d:'M3 9H15M10 4L15 9 10 14',fill:'none',stroke:'currentColor',strokeWidth:2,strokeLinejoin:'round',strokeLinecap:'round',transform:'rotate('+[180,0,-90,90][i]+' 9 9)'})));
                  }),
                  h('button',{type:'button','aria-label':t('stem.dna.zoom_out','Zoom out'),disabled:dnaRot.scale<=.55,onClick:function(){dnaZoom(1/1.2);}},'\u2212'),
                  h('button',{type:'button','aria-label':t('stem.dna.zoom_in','Zoom in'),disabled:dnaRot.scale>=4,onClick:function(){dnaZoom(1.2);}},'+'),
                  h('button',{type:'button','aria-pressed':!!dnaRot.upright,onClick:function(){setDnaCamera({upright:!dnaRot.upright});}},t('stem.dna.upright','Upright')),
                  h('button',{type:'button',onClick:function(){setDnaCamera(dnaDefaultCamera);}},t('stem.dna.reset_view','Reset view'))
                ),
                h('div',{className:'dna-model-key','aria-hidden':true},['A','T','G','C'].map(function(base){
                  return h('span',{key:base,style:{borderColor:BASE_COLORS[base]}},base);
                }))
              ),
            h("p", { id: 'dna-gl-description', className: 'sr-only' },
              'A right-handed B-form double helix, about 10.5 base pairs per turn. Drag, use the controls or press the arrow keys to turn. Plus and minus zoom. Zero resets the view. Because the two backbones sit about 140 degrees apart rather than opposite each other, the gap between them is wide on one side (the major groove) and narrow on the other (the minor groove) — an asymmetry the flat ladder view cannot show.')
            ),
            t('stem.dna.dna_helix_visualization', 'DNA helix visualization'),
            h('div', { className: 'dna-model-switch', role: 'group', 'aria-label': t('stem.dna.model_view','Model view') },
              dnaViewButton(false, t('stem.dna.flat_ladder','Flat ladder')),
              dnaViewButton(true, t('stem.dna.helix_3d','3D helix')))
          ),
          h("div", { className: "bg-white rounded-xl border border-slate-400 p-4 space-y-3" },
            h("div", { className: "flex items-center justify-between flex-wrap gap-2" },
              h("div", { className: "flex flex-wrap items-center gap-2" },
                h("h4", { className: "text-sm font-bold text-slate-700" }, strandLabel),
                h("div", { className: "flex gap-1", role: 'group', 'aria-label': __alloT('stem.dna.a11y_choose_dna_strand_view', 'Choose DNA strand view') },
                  h("button", { type: 'button', onClick: function() { setDnaStrandView('coding'); }, 'aria-pressed': dnaStrandView === 'coding', className: "rounded-md border px-2 py-1 text-[0.625rem] font-bold " + (dnaStrandView === 'coding' ? 'border-violet-600 bg-violet-600 text-white' : 'border-slate-300 bg-white text-slate-600') }, "Coding 5' -> 3'"),
                  h("button", { type: 'button', onClick: function() { setDnaStrandView('template'); }, 'aria-pressed': dnaStrandView === 'template', className: "rounded-md border px-2 py-1 text-[0.625rem] font-bold " + (dnaStrandView === 'template' ? 'border-violet-600 bg-violet-600 text-white' : 'border-slate-300 bg-white text-slate-600') }, "Template 3' -> 5'")
                )
              ),              h("div", { className: "dna-preset-picker" },
                h("button", { type: "button", onClick: function() { updMulti({ dnaSequence: randomDNA(21), mRNA: '', protein: [], animStep: 0 }); announceToSR(__alloT('stem.dna.sr_random_sequence', 'Random sequence')); }, className: "transition-colors motion-reduce:transition-none px-3 py-2 text-[0.6875rem] font-bold bg-violet-50 text-violet-700 rounded-lg hover:bg-violet-100 active:scale-[0.97]" }, t('stem.dna.random', "\uD83C\uDFB2 Random")),
                h("label", null,
                  h("span", { className: "sr-only" }, "Example DNA sequence"),
                  h("select", { defaultValue: "", 'aria-label': __alloT('stem.dna.a11y_load_an_example_dna_sequence', 'Load an example DNA sequence'), onChange: function(event) {
                    var presetIndex = parseInt(event.target.value, 10);
                    if (isNaN(presetIndex) || !PRESETS[presetIndex]) return;
                    var preset = PRESETS[presetIndex];
                    updMulti({ dnaSequence: preset.seq, mRNA: '', protein: [], animStep: 0 });
                    addToast('\uD83E\uDDEC ' + preset.name + ': ' + preset.desc, 'success');
                    announceToSR('Loaded ' + preset.name);
                    checkBadge('firstStrand');
                    event.target.value = '';
                  } },
                    h("option", { value: "" }, "Load an example…"),
                    PRESETS.map(function(p, index) { return h("option", { key: p.name, value: index }, p.name); })
                  )
                )
              )
            ),
            (function() {
              var pm = dnaVizPairs(dnaSeq);
              if (!pm.n) return null;
              var lab = __alloAriaFill(__alloT('stem.dna.viz_pair_aria_1129', 'Base-pairing model with {n} pairs. Top coding strand: {top}. Bottom template strand: {bottom}. Each A meets a T and each G meets a C.'), { n: pm.n, top: pm.top, bottom: pm.bottom });
              return dnaVizFigure(h, 'pairing', dnaVizPairingSvg(h, pm, 8, dnaVizPal, lab), pm.n > 8 ? dnaVizPairingSvg(h, pm, 20, dnaVizPal, lab) : null,
                __alloT('stem.dna.viz_pair_caption_1129', 'Model, not to scale. Top: coding strand, 5\u2032 to 3\u2032. Bottom: template strand, 3\u2032 to 5\u2032. A and T fit with a point and a notch. G and C fit with a tab and a slot. The short lines are hydrogen bonds: 2 for A-T, 3 for G-C.')
                  + (pm.truncated ? ' ' + __alloAriaFill(__alloT('stem.dna.viz_first_n_1129', 'Showing the first {shown} of {total} bases.'), { shown: pm.n, total: pm.total }) : ''));
            })(),
            h("div", { className: "flex flex-wrap gap-1", role: "group", "data-dna-sequence": true, 'aria-label': __alloAriaFill(__alloT('stem.dna.a11y_editable', 'Editable {strandLabel}'), { strandLabel: strandLabel }) },
              strandSequence.split('').map(function(base, idx) {
                var cue = BASE_SHAPE_CUES[base] || '';
                return h("button", { type: "button", key: idx, onClick: function() { cycleDisplayedBase(idx); },
                  className: "min-w-11 min-h-11 rounded-lg font-mono font-bold text-white text-sm hover:scale-110 transition-all motion-reduce:transition-none", style: { background: activeBaseColors[base], color: activeBaseTextColors[base] || '#ffffff' }, 'aria-label': (dnaStrandView === 'template' ? __alloAriaFill(__alloT('stem.dna.a11y_base_on_template_strand', 'Base {value1}: {base} on template strand'), { value1: idx + 1, base: base }) : __alloAriaFill(__alloT('stem.dna.a11y_base_on_coding_strand', 'Base {value1}: {base} on coding strand'), { value1: idx + 1, base: base }))
                }, dnaCvdSafe ? (base + ' ' + cue) : base);
              })
            ),
            h("div", { className: "rounded-lg border border-violet-100 bg-violet-50 p-2 text-[0.6875rem] text-slate-700 min-w-0 max-w-full break-words" },
              h("strong", { className: "text-violet-800" }, strandLabel + ': '), h("span", { className: "font-mono break-all" }, strandSequence),
              h("span", { className: "block sm:inline sm:ml-2 text-slate-600 break-words" }, strandPairLabel + ' | ' + dnaSeq.length + ' bp')
            ),
            h("div", { className: "text-xs text-slate-600 min-w-0 max-w-full break-words" }, "Complement: ", h("span", { className: "font-mono font-bold text-slate-600 break-all" }, complementStrand), " | Coding: ", h("span", { className: "font-mono font-bold text-slate-600 break-all" }, dnaSeq)),
            h("div", { className: "flex flex-wrap gap-2 text-[0.6875rem] text-slate-600 pt-2 border-t border-slate-100" },
              h("span", null, "GC: " + Math.round((dnaSeq.split('').filter(function(b) { return b === 'G' || b === 'C'; }).length / Math.max(1, dnaSeq.length)) * 100) + "%"),
              h("span", null, "AT: " + Math.round((dnaSeq.split('').filter(function(b) { return b === 'A' || b === 'T'; }).length / Math.max(1, dnaSeq.length)) * 100) + "%")
            ),
            h("div", { className: "flex flex-wrap gap-x-4 gap-y-1 text-[0.6875rem] text-slate-600 pt-2 border-t border-slate-100", "data-dna-base-legend": dnaCvdSafe ? "cvd" : "standard" },
              ['A', 'T', 'G', 'C'].map(function(b) { var names = { A: 'Adenine', T: 'Thymine', G: 'Guanine', C: 'Cytosine' }; var cue = BASE_SHAPE_CUES[b] || ''; return h("span", { key: b, className: "flex items-center gap-1" }, h("span", { className: "inline-flex items-center justify-center w-4 h-4 rounded-full text-[10px] font-black", "aria-hidden": "true", style: { background: activeBaseColors[b], color: activeBaseTextColors[b] || '#ffffff' } }, dnaCvdSafe ? cue : ''), b + (dnaCvdSafe ? (' (' + cue + ')') : '') + "=" + names[b] + " \u2194 " + BASE_COMPLEMENT[b]); })
            ),
            (function() {
              var analyzeHelix = function(seqStr) {
                var s = String(seqStr || '').toUpperCase().replace(/[^ATGC]/g, '');
                var len = Math.max(1, s.length);
                var at = 0, gc = 0;
                for (var i = 0; i < s.length; i++) {
                  if (s[i] === 'A' || s[i] === 'T') at++;
                  else if (s[i] === 'G' || s[i] === 'C') gc++;
                }
                return { seq: s, bp: s.length, at: at, gc: gc, gcPct: Math.round((gc / len) * 100), hBonds: at * 2 + gc * 3, tm: at * 2 + gc * 4 };
              };
              var curH = analyzeHelix(dnaSeq);
              var baseSeq = typeof d._dnaStableBase === 'string' && d._dnaStableBase.length >= 3 ? d._dnaStableBase : null;
              var baseH = baseSeq ? analyzeHelix(baseSeq) : null;
              var runStabilityTrial = function(label, trialSeq) {
                var keepBase = baseSeq || dnaSeq;
                updMulti({ dnaSequence: trialSeq, _dnaStableBase: keepBase, _dnaStableLabel: label, mRNA: '', protein: [], animStep: 0 });
                if (typeof announceToSR === 'function') announceToSR(label + ' loaded for Chargaff and hydrogen-bond comparison.');
              };
              var atW = curH.bp ? (curH.at / curH.bp) * 240 : 0;
              var gcW = curH.bp ? (curH.gc / curH.bp) * 240 : 0;
              var baseAtW = baseH && baseH.bp ? (baseH.at / baseH.bp) * 240 : 0;
              var baseGcW = baseH && baseH.bp ? (baseH.gc / baseH.bp) * 240 : 0;
              var fmtDelta = function(delta, unit) { return (delta > 0 ? '▲ +' : delta < 0 ? '▼ ' : '= ') + delta + (unit || ''); };
              return h("section", {
                "data-dna-chargaff-bench": "true",
                "aria-label": __alloT('stem.dna.chargaff_title', "Chargaff's Rule & Thermal Stability (H-Bond) Lab"),
                className: "mt-2 rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 space-y-2 text-slate-900 min-w-0 max-w-full"
              },
                h("div", { className: "flex flex-wrap items-center justify-between gap-2" },
                  h("strong", { className: "text-xs font-black text-emerald-950" }, "🧪 " + __alloT('stem.dna.chargaff_title', "Chargaff's Rule & Thermal Stability (H-Bond) Lab") + (d._dnaStableLabel && baseH ? (" — " + d._dnaStableLabel) : "")),
                  h("div", { className: "flex flex-wrap items-center gap-1.5" },
                    h("button", { type: "button", "data-dna-stability-freeze": "true", onClick: function() { updMulti({ _dnaStableBase: dnaSeq, _dnaStableLabel: 'Wild-type baseline' }); }, className: "min-h-[36px] px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-700 text-white hover:bg-emerald-800" }, __alloT('stem.dna.chargaff_freeze', '📌 Freeze wild-type')),
                    baseH && h("button", { type: "button", "data-dna-stability-restore": "true", onClick: function() { updMulti({ dnaSequence: baseH.seq, _dnaStableLabel: 'Restored wild-type', mRNA: '', protein: [], animStep: 0 }); }, className: "min-h-[36px] px-2.5 py-1 rounded-lg text-xs font-bold bg-white text-emerald-900 border border-emerald-600 hover:bg-emerald-50" }, __alloT('stem.dna.chargaff_restore', '↺ Restore wild-type')),
                    baseH && h("button", { type: "button", "data-dna-stability-clear": "true", onClick: function() { updMulti({ _dnaStableBase: null, _dnaStableLabel: '' }); }, className: "min-h-[36px] px-2.5 py-1 rounded-lg text-xs font-bold bg-white text-slate-700 border border-slate-400 hover:bg-slate-100" }, __alloT('stem.dna.chargaff_clear', 'Clear'))
                  )
                ),
                h("div", { className: "flex flex-wrap items-center gap-1.5", role: "group", "aria-label": __alloT('stem.dna.chargaff_trials_aria', 'Compare GC-rich versus AT-rich helix stability') },
                  h("span", { className: "text-[0.6875rem] font-bold text-slate-700" }, __alloT('stem.dna.chargaff_try_label', 'Compare helix stability:')),
                  h("button", { type: "button", "data-dna-stability-trial": "gcRich", onClick: function() { runStabilityTrial('GC-Rich Helix', 'ATGGCGGCCGCGGGCTGA'); }, className: "min-h-[36px] px-2.5 py-1 rounded-lg text-xs font-bold bg-white text-emerald-900 border border-emerald-600 hover:bg-emerald-50" }, __alloT('stem.dna.chargaff_gc_rich', '🔥 GC-Rich (3 H-bonds/bp)')),
                  h("button", { type: "button", "data-dna-stability-trial": "atRich", onClick: function() { runStabilityTrial('AT-Rich Helix', 'ATGAAATTTAATATTTGA'); }, className: "min-h-[36px] px-2.5 py-1 rounded-lg text-xs font-bold bg-white text-amber-900 border border-amber-600 hover:bg-amber-50" }, __alloT('stem.dna.chargaff_at_rich', '❄️ AT-Rich (2 H-bonds/bp)'))
                ),
                h("svg", {
                  "data-dna-hbond-svg": "true",
                  viewBox: "0 0 360 " + (baseH ? 68 : 38),
                  role: "img",
                  "aria-label": __alloT('stem.dna.helix_hbond_summary_aria', 'Current helix: {at} A-T pairs (2 H-bonds each) and {gc} G-C pairs (3 H-bonds each), total {hb} hydrogen bonds, estimated Tm {tm} degrees Celsius.').replace('{at}', curH.at).replace('{gc}', curH.gc).replace('{hb}', curH.hBonds).replace('{tm}', curH.tm) + (baseH ? __alloT('stem.dna.helix_baseline_summary_aria', ' Wild-type baseline: {hb} hydrogen bonds, Tm {tm} degrees Celsius.').replace('{hb}', baseH.hBonds).replace('{tm}', baseH.tm) : ""),
                  style: { width: "100%", maxWidth: 520, height: "auto", display: "block" }
                },
                  h("text", { x: 4, y: 20, fontSize: 10.5, fontWeight: 800, fill: "#064e3b" }, "Current"),
                  h("rect", { x: 64, y: 8, width: atW, height: 18, rx: 3, fill: "#f59e0b" }),
                  h("rect", { x: 64 + atW, y: 8, width: gcW, height: 18, rx: 3, fill: "#059669" }),
                  h("text", { x: 310, y: 20, fontSize: 10, fontWeight: 800, fill: "#0f172a" }, curH.hBonds + " H"),
                  baseH && h("g", null,
                    h("text", { x: 4, y: 50, fontSize: 10.5, fontWeight: 700, fill: "#475569" }, "Baseline"),
                    h("rect", { x: 64, y: 38, width: baseAtW, height: 18, rx: 3, fill: "#fcd34d", stroke: "#b45309", strokeWidth: 1, strokeDasharray: "3 2" }),
                    h("rect", { x: 64 + baseAtW, y: 38, width: baseGcW, height: 18, rx: 3, fill: "#6ee7b7", stroke: "#047857", strokeWidth: 1, strokeDasharray: "3 2" }),
                    h("text", { x: 310, y: 50, fontSize: 10, fontWeight: 700, fill: "#475569" }, baseH.hBonds + " H")
                  )
                ),
                h("div", {
                  "data-dna-stability-delta": "true",
                  className: "grid gap-1.5 text-xs",
                  style: { gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 9rem), 1fr))" }
                },
                  [
                    { label: __alloT('stem.dna.chargaff_gc_card', 'GC Content (G≡C)'), val: baseH ? (baseH.gcPct + '% → ' + curH.gcPct + '%') : (curH.gcPct + '% (' + curH.gc + ' bp)'), sub: baseH ? fmtDelta(curH.gcPct - baseH.gcPct, ' pp') : (curH.at + ' A=T · ' + curH.gc + ' G≡C') },
                    { label: __alloT('stem.dna.chargaff_hb_card', 'Total Hydrogen Bonds'), val: baseH ? (baseH.hBonds + ' → ' + curH.hBonds) : (curH.hBonds + ' H-bonds'), sub: baseH ? fmtDelta(curH.hBonds - baseH.hBonds, ' H-bonds') : '2 per A=T · 3 per G≡C' },
                    { label: __alloT('stem.dna.chargaff_tm_card', 'Est. Melting Temp (Tₘ)'), val: baseH ? (baseH.tm + '°C → ' + curH.tm + '°C') : (curH.tm + '°C'), sub: baseH ? fmtDelta(curH.tm - baseH.tm, '°C') : 'Wallace rule: 2(AT)+4(GC)' }
                  ].map(function(card) {
                    return h("div", { key: card.label, className: "min-w-0 break-words rounded-lg border border-emerald-200 bg-white px-2.5 py-1.5" },
                      h("div", { className: "text-[0.625rem] font-black uppercase tracking-wider text-emerald-800" }, card.label),
                      h("div", { className: "font-mono font-black text-xs text-slate-900 mt-0.5" }, card.val),
                      h("div", { className: "text-[0.6875rem] text-slate-600 mt-0.5" }, card.sub)
                    );
                  })
                )
              );
            })()
          )
        ),

        // ═══════════════════════════════════════════
        // REPLICATION TAB
        // ═══════════════════════════════════════════
        tab === 'replicate' && h("div", { className: "space-y-4", id: "dna-workspace", role: "tabpanel", 'aria-labelledby': "dna-tab-replicate", "data-dna-workspace": "replicate", "data-dna-replication": true },
          h("p", { id: "dna-repl-description", className: "rounded-xl border border-teal-600 bg-white p-3 text-xs leading-relaxed text-slate-700" }, "This simplified fork copies paired positions to show how each daughter DNA molecule keeps one parental strand and gains one complementary strand. Both new strands are synthesized 5′ to 3′; the diagram labels the orientation of the parental templates. The strand evidence below provides the same information in text."),
          dnaInstrumentFrame(
            "Replication Fork",
            "Helicase opens the ladder while DNA polymerase builds matching strands.",
            "#14b8a6",
            [
              { label: "Copied", value: replStep + "/" + replSequence.length, tone: "#14b8a6" },
              { label: "Progress", value: replPercent + "%", tone: "#22c55e" },
              { label: "Speed", value: replSpeed + "x", tone: "#0ea5e9" }
            ],
            h("canvas", { id: "dna-repl-canvas", ref: _replCanvasRef, className: "block w-full", style: { width: '100%', height: 260 }, tabIndex: 0, role: "img", "aria-label": (replStale ? __alloAriaFill(__alloT('stem.dna.a11y_replication_fork_of_base_pair_positions_copied_earlier_dna', 'Replication fork: {replStep} of {value1} base-pair positions copied. Earlier DNA sequence.'), { replStep: replStep, value1: replSequence.length }) : __alloAriaFill(__alloT('stem.dna.a11y_replication_fork_of_base_pair_positions_copied', 'Replication fork: {replStep} of {value1} base-pair positions copied.'), { replStep: replStep, value1: replSequence.length })), "aria-describedby": "dna-repl-description" }),
            t('stem.dna.dna_replication_fork_visualization', 'DNA replication fork visualization')
          ),
          h("div", { className: "flex items-center gap-3 flex-wrap" },
            h("button", { type: "button", id: "dna-repl-play", onClick: function() { controlDnaReplication('play'); }, "aria-disabled": replStale || !replValid, "aria-describedby": "dna-repl-controls-help", className: "px-4 py-2 text-sm font-bold rounded-xl " + (replPlaying ? 'bg-amber-700 text-white' : 'bg-teal-700 text-white hover:bg-teal-800') }, replPlaying ? 'Pause' : replComplete ? 'Replay' : replStep > 0 || d.replPlaying ? 'Resume' : 'Replicate'),
            h("button", { type: "button", id: "dna-repl-step", onClick: function() { controlDnaReplication('step'); }, "aria-disabled": replPlaying || replStale || !replValid || replComplete, "aria-describedby": "dna-repl-controls-help", className: "px-3 py-2 text-sm font-bold rounded-xl bg-indigo-700 text-white" }, "Copy one base pair"),
            h("button", { type: "button", id: "dna-repl-reset", onClick: function() { controlDnaReplication('reset'); }, className: "px-3 py-2 text-sm font-bold bg-slate-200 text-slate-700 rounded-xl" }, "Reset replication"),
            h("div", { className: "flex items-center gap-2 flex-wrap", role: "group", "aria-label": __alloT('stem.dna.replicationSpeed', 'Replication speed') },
              h("span", { className: "text-xs text-slate-700" }, 'Speed:'),
              [0.5, 1, 2, 4].map(function(rate) { return h("button", { type: "button", key: rate, "data-dna-repl-speed": rate, "aria-pressed": replSpeed === rate, "aria-label": __alloAriaFill(__alloT('stem.dna.a11y_x_replication_speed', '{rate}x replication speed'), { rate: rate }), onClick: function() { controlDnaReplication('speed', rate); }, className: "px-2 py-1 text-xs font-bold rounded-lg " + (replSpeed === rate ? 'bg-teal-700 text-white' : 'bg-slate-100 text-slate-700') }, rate + 'x'); })
            )
          ),
          h("p", { id: "dna-repl-controls-help", className: "text-xs text-slate-700" }, "Copy one base pair advances once and stays paused. Replicate or Resume starts automatic copying; Pause lets you inspect the fork. Reopening this activity keeps it paused. Reset starts with the current DNA. " + (prefersReducedMotion ? "Reduced motion is enabled; use single steps at your own pace." : "There is no time limit for predictions or reflection.")),
          h("p", { id: "dna-repl-status", role: "status", "aria-live": "polite", "aria-atomic": "true", className: "rounded-xl border border-teal-600 bg-white p-3 text-xs font-bold text-slate-800" }, replStatus),
          replValid && (function() {
            var rm = dnaVizReplication(replSequence, replStep);
            var lab = __alloAriaFill(__alloT('stem.dna.viz_repl_aria_1129', 'Replication model: {step} of {n} base pairs copied. Copy 1: old strand {c1p} with new strand {c1f}. Copy 2: new strand {c2f} with old strand {c2p}.'), { step: rm.step, n: rm.n, c1p: rm.copy1.parent || '-', c1f: rm.copy1.fresh || '-', c2f: rm.copy2.fresh || '-', c2p: rm.copy2.parent || '-' });
            var result = rm.complete ? h('p', { className: 'm-0 rounded-lg border border-teal-700 bg-teal-50 p-2 text-xs font-bold text-teal-900', 'data-dna-repl-copies': rm.copiesMatch ? 'match' : 'differ' },
              rm.copiesMatch ? __alloT('stem.dna.viz_repl_match_1129', 'Check: Copy 1 and Copy 2 both match the starting DNA, pair for pair. Each copy has one old strand and one new strand.')
                : __alloT('stem.dna.viz_repl_differ_1129', 'The copies do not match the starting DNA. Reset and copy again.')) : null;
            return dnaVizFigure(h, 'replication', dnaVizReplicationSvg(h, rm, 8, dnaVizPal, lab), rm.n > 8 ? dnaVizReplicationSvg(h, rm, 20, dnaVizPal, lab) : null,
              __alloT('stem.dna.viz_repl_caption_1129', 'Model, not to scale. Solid bars are the old parent strands. Pale bars with dashed edges are new strands. Each new base fits the old base across from it.')
                + (rm.truncated ? ' ' + __alloAriaFill(__alloT('stem.dna.viz_first_n_1129', 'Showing the first {shown} of {total} bases.'), { shown: rm.n, total: rm.total }) : ''), result);
          })(),
          h("div", { className: "bg-white rounded-xl border border-slate-400 p-4 space-y-3" },
            h("div", { className: "flex justify-between flex-wrap gap-2 text-xs text-slate-700 mb-1" }, h("span", null, replStep + '/' + replSequence.length + ' base-pair positions copied'), h("span", null, replPercent + '%')),
            h("div", { id: "dna-repl-progress", role: "progressbar", "aria-label": __alloT('stem.dna.replicationProgress', 'DNA replication progress'), "aria-valuemin": 0, "aria-valuemax": Math.max(1, replSequence.length), "aria-valuenow": replStep, "aria-valuetext": __alloAriaFill(__alloT('stem.dna.a11y_of_base_pair_positions_copied', '{replStep} of {value1} base-pair positions copied'), { replStep: replStep, value1: replSequence.length }), className: "w-full bg-slate-100 rounded-full h-2" }, h("div", { className: "bg-teal-700 rounded-full h-2", style: { width: replPercent + '%' } })),
            h("p", { className: "text-xs text-slate-600 mt-2 leading-relaxed" },
              gradeText(
                '\uD83E\uDDEC DNA replication is like photocopying a recipe. The cell unzips the DNA ladder and builds two exact copies so both new cells get the instructions!',
                '\uD83E\uDDEC During replication, helicase helps separate the strands and DNA polymerases synthesize complementary strands. Proofreading and repair make copying highly accurate, but replication is not literally error-free.',
                '\uD83E\uDDEC Semiconservative replication gives each daughter duplex one parental strand and one new strand. Polymerases synthesize 5\u2032\u21923\u2032; leading synthesis is mostly continuous and lagging synthesis uses Okazaki fragments. DNA polymerase III is the main replicase in bacteria, while eukaryotes use different polymerases.',
                '\uD83E\uDDEC Replication initiates at origins (OriC in prokaryotes). Helicase unwinds; SSB proteins stabilize. Primase lays RNA primers. Pol III extends 5\u2032\u21923\u2032 (leading = continuous, lagging = Okazaki fragments). Pol I replaces primers; ligase seals nicks. Proofreading by 3\u2032\u21925\u2032 exonuclease achieves ~10\u207B\u2079 error rate.'
              )
            ),
            h("div", { className: "flex gap-3 flex-wrap text-[0.6875rem] text-slate-600 pt-2 border-t border-slate-100" },
              h("span", { className: "flex items-center gap-1" }, h("span", { className: "w-2.5 h-2.5 rounded-full bg-violet-500" }), t('stem.dna.helicase', 'Helicase')),
              h("span", { className: "flex items-center gap-1" }, h("span", { className: "w-2.5 h-2.5 rounded-full bg-emerald-500" }), t('stem.dna.dna_pol_iii', 'DNA Pol III')),
              h("span", { className: "flex items-center gap-1" }, h("span", { className: "w-2.5 h-2.5 rounded-full bg-sky-400" }), t('stem.dna.leading_continuous', 'Leading (continuous)')),
              h("span", { className: "flex items-center gap-1" }, h("span", { className: "w-2.5 h-2.5 rounded-full bg-orange-400" }), t('stem.dna.lagging_okazaki', 'Lagging (Okazaki)'))
            )
          ),
          h("section", { className: "rounded-xl border border-indigo-600 bg-white p-4", "aria-labelledby": "dna-repl-prediction-title" },
            h("fieldset", { id: "dna-repl-prediction", disabled: replPlaying || replStale || !replValid || replComplete, "aria-describedby": "dna-repl-prediction-help", className: "min-w-0" },
              h("legend", { id: "dna-repl-prediction-title", className: "text-sm font-black text-indigo-900" }, "Predict the next base"),
              h("p", { id: "dna-repl-prediction-help", className: "mt-2 text-xs text-slate-700" }, replComplete ? "All pairs are copied. Replay or reset to investigate another prediction." : replStale ? "Reset to make a prediction for the current DNA." : !replValid ? "Build a DNA sequence first." : "At position " + (replStep + 1) + ", the upper parental strand has " + replSequence[replStep] + ". Which new DNA base pairs with it? Choose a base, then check. Copying stays under your control."),
              h("div", { className: "mt-2 flex flex-wrap gap-2" }, ['A', 'T', 'G', 'C'].map(function(base) { return h("label", { key: base, className: "text-sm font-bold" }, h("input", { type: "radio", name: "dna-repl-base", value: base, checked: replChoice === base, onChange: function() { controlDnaReplication('pick', base); } }), base); })),
              h("button", { type: "button", id: "dna-repl-check", "aria-disabled": !replChoice || replPlaying || replStale || !replValid || replComplete, onClick: function() { controlDnaReplication('check'); }, className: "mt-3 rounded-lg bg-indigo-700 px-3 py-2 text-xs font-bold text-white" }, "Check prediction")
            ),
            h("p", { id: "dna-repl-prediction-feedback", role: "status", "aria-live": "polite", "aria-atomic": "true", className: "mt-2 mb-0 text-xs font-bold text-slate-800" }, replPrediction && replPrediction.feedback || '')
          ),
          h("section", { id: "dna-repl-evidence", role: "region", "aria-labelledby": "dna-repl-evidence-title", className: "rounded-xl border border-teal-600 bg-white p-4" },
            h("h4", { id: "dna-repl-evidence-title", className: "text-sm font-black text-teal-900" }, "Parent and daughter strand evidence"),
            h("p", { className: "mt-2 text-xs text-slate-700" }, "Each new base complements its parental template: A pairs with T; G pairs with C. These aligned sequence readouts show paired positions, not the order of leading- and lagging-strand synthesis."),
            h("div", { className: "mt-3 grid gap-3 sm:grid-cols-2" },
              [{ title: 'Daughter 1', oldLabel: 'Parental upper strand, 5′ to 3′', oldSequence: replSequence, newLabel: 'New lower strand, aligned 3′ to 5′', newSequence: replComplement.substring(0, replStep) }, { title: 'Daughter 2', oldLabel: 'Parental lower strand, 3′ to 5′', oldSequence: replComplement, newLabel: 'New upper strand, aligned 5′ to 3′', newSequence: replSequence.substring(0, replStep) }].map(function(copy) { return h("div", { key: copy.title, className: "min-w-0 rounded-lg border border-slate-400 bg-slate-50 p-3" },
                h("h5", { className: "text-xs font-black text-slate-900" }, copy.title),
                h("dl", { className: "mt-2 space-y-2 text-xs text-slate-700" },
                  h("dt", { className: "font-bold" }, copy.oldLabel), h("dd", { "data-dna-repl-strand": "parent", className: "m-0 font-mono" }, copy.oldSequence || 'No bases'),
                  h("dt", { className: "font-bold" }, copy.newLabel), h("dd", { "data-dna-repl-strand": "new", className: "m-0 font-mono" }, copy.newSequence || 'No bases copied yet')
                )
              ); })
            ),
            h("p", { className: "mt-3 mb-0 text-xs text-slate-700" }, replComplete ? "Each completed daughter molecule contains the same base-pair information as the starting DNA. Keeping one old strand in each copy is called semiconservative replication." : "As you copy each paired position, the new strand readouts grow. The parental strands remain unchanged.")
          ),
          h("div", { className: "rounded-xl border border-indigo-600 bg-white p-4" },
            h("label", { htmlFor: "dna-repl-reflection", className: "text-sm font-black text-indigo-900" }, "Replication reflection"),
            h("p", { id: "dna-repl-reflection-help", className: "mt-2 text-xs text-slate-700" }, "Choose a copied position and explain its base pairing. Then describe how each daughter keeps one parental strand. Your optional reflection saves as you type and stays when you reset."),
            h("textarea", { id: "dna-repl-reflection", "aria-describedby": "dna-repl-reflection-help", rows: 3, value: typeof d.replReflection === 'string' ? d.replReflection : '', onChange: function(event) { upd('replReflection', event.target.value); }, className: "mt-2 w-full rounded-lg p-2 text-xs" })
          )
        ),

        // ═══════════════════════════════════════════
        // TRANSCRIPTION TAB
        // ═══════════════════════════════════════════
        tab === 'transcribe' && h("div", { className: "space-y-4", id: "dna-workspace", role: "tabpanel", 'aria-labelledby': "dna-tab-transcribe", "data-dna-workspace": "transcribe", "data-dna-transcription": true },
          h("p", { id: "dna-tx-description", className: "rounded-xl border border-sky-600 bg-white p-3 text-xs leading-relaxed text-slate-700" }, "RNA polymerase reads the template DNA 3′ to 5′ and builds RNA 5′ to 3′. The top row shows the template. The lower row compares the coding reference with the RNA bases added so far; DNA itself is not converted into RNA. Read all three sequences in the evidence below. Edit the DNA in Build."),
          dnaInstrumentFrame(
            "Transcription Chamber",
            "RNA polymerase reads the DNA template and produces a single mRNA message.",
            "#8b5cf6",
            [
              { label: "Read", value: txStep + "/" + txSequence.length, tone: "#8b5cf6" },
              { label: "mRNA", value: txRNA.length + "/" + txFullRNA.length + " nt", tone: "#06b6d4" },
              { label: "Speed", value: txSpeed + "x", tone: "#f59e0b" }
            ],
            h("canvas", { id: "dna-tx-canvas", ref: _dnaCanvasRef, className: "block w-full", style: { width: '100%', height: 260 }, tabIndex: 0, role: "img", 'aria-label': (txStale ? __alloAriaFill(__alloT('stem.dna.a11y_transcription_chamber_of_rna_bases_added_earlier_dna', 'Transcription chamber: {txStep} of {value1} RNA bases added. Earlier DNA sequence.'), { txStep: txStep, value1: txSequence.length }) : __alloAriaFill(__alloT('stem.dna.a11y_transcription_chamber_of_rna_bases_added', 'Transcription chamber: {txStep} of {value1} RNA bases added.'), { txStep: txStep, value1: txSequence.length })), "aria-describedby": "dna-tx-description" }),
            t('stem.dna.transcription_dna_mrna', 'Transcription - DNA to mRNA')
          ),
          h("div", { className: "flex items-center gap-3 flex-wrap" },
            h("button", { type: "button", id: "dna-tx-play", onClick: function() { controlDnaTranscription('play'); }, "aria-disabled": txStale || txMismatch || !txValid, "aria-describedby": "dna-tx-controls-help", className: "px-4 py-2 text-sm font-bold rounded-xl " + (txPlaying ? 'bg-amber-700 text-white' : 'bg-violet-700 text-white hover:bg-violet-800') }, txPlaying ? 'Pause' : txComplete ? 'Replay' : txStep > 0 || d.animPlaying ? 'Resume' : 'Transcribe'),
            h("button", { type: "button", id: "dna-tx-step", onClick: function() { controlDnaTranscription('step'); }, "aria-disabled": txPlaying || txStale || txMismatch || !txValid || txComplete, "aria-describedby": "dna-tx-controls-help", className: "px-3 py-2 text-sm font-bold rounded-xl bg-indigo-700 text-white" }, "Add one RNA base"),
            h("button", { type: "button", id: "dna-tx-reset", onClick: function() { controlDnaTranscription('reset'); }, className: "px-3 py-2 text-sm font-bold bg-slate-200 text-slate-700 rounded-xl" }, "Reset transcription"),
            h("div", { className: "flex items-center gap-2 flex-wrap", role: "group", "aria-label": __alloT('stem.dna.transcriptionSpeed', 'Transcription speed') },
              h("span", { className: "text-xs text-slate-700" }, "Speed:"),
              [0.5, 1, 2, 4].map(function(rate) { return h("button", { type: "button", key: rate, "data-dna-tx-speed": rate, "aria-pressed": txSpeed === rate, "aria-label": __alloAriaFill(__alloT('stem.dna.a11y_x_transcription_speed', '{rate}x transcription speed'), { rate: rate }), onClick: function() { controlDnaTranscription('speed', rate); }, className: "px-2 py-1 text-xs font-bold rounded-lg " + (txSpeed === rate ? 'bg-violet-700 text-white' : 'bg-slate-100 text-slate-700') }, rate + 'x'); })
            )
          ),
          h("p", { id: "dna-tx-controls-help", className: "text-xs text-slate-700" }, "Add one RNA base advances once and stays paused. Transcribe or Resume starts automatic copying; Pause lets you inspect the template. Reopening this activity keeps it paused. Reset starts with the current DNA and clears this RNA output. " + (prefersReducedMotion ? "Reduced motion is enabled; use single steps at your own pace." : "There is no time limit for predictions or reflection.")),
          h("p", { id: "dna-tx-status", role: "status", "aria-live": "polite", "aria-atomic": "true", className: "rounded-xl border border-violet-600 bg-white p-3 text-xs font-bold text-slate-800" }, txStatus),
          txValid && (function() {
            var tm = dnaVizTranscription(txSequence, txStep);
            var lab = __alloAriaFill(__alloT('stem.dna.viz_tx_aria_1129', 'Transcription model: {step} of {n} RNA bases made. Template strand: {template}. mRNA so far: {rna}.'), { step: tm.step, n: tm.n, template: tm.template, rna: tm.rna || 'none' });
            return dnaVizFigure(h, 'transcription', dnaVizTranscriptionSvg(h, tm, 8, dnaVizPal, lab), tm.n > 8 ? dnaVizTranscriptionSvg(h, tm, 20, dnaVizPal, lab) : null,
              __alloT('stem.dna.viz_tx_caption_1129', 'Model, not to scale. RNA polymerase reads the template strand. Each new RNA base fits the template base: A with U, T with A, G with C, C with G. The new mRNA (pale, dashed) matches the coding strand, with U in place of T.')
                + (tm.truncated ? ' ' + __alloAriaFill(__alloT('stem.dna.viz_first_n_1129', 'Showing the first {shown} of {total} bases.'), { shown: tm.n, total: tm.total }) : ''));
          })(),
          h("div", { className: "rounded-xl border border-slate-400 bg-white p-4" },
            h("div", { className: "mb-2 flex flex-wrap justify-between gap-2 text-xs text-slate-700" }, h("span", null, txStep + '/' + txSequence.length + ' RNA bases added'), h("span", null, txPercent + '%')),
            h("div", { id: "dna-tx-progress", role: "progressbar", "aria-label": __alloT('stem.dna.transcriptionProgress', 'Transcription progress'), "aria-valuemin": 0, "aria-valuemax": Math.max(1, txSequence.length), "aria-valuenow": txStep, "aria-valuetext": __alloAriaFill(__alloT('stem.dna.a11y_of_rna_bases_added', '{txStep} of {value1} RNA bases added'), { txStep: txStep, value1: txSequence.length }), className: "h-2 w-full rounded-full bg-slate-100" }, h("div", { className: "h-2 rounded-full bg-violet-700", style: { width: txPercent + '%' } }))
          ),
          h("section", { className: "rounded-xl border border-indigo-600 bg-white p-4", "aria-labelledby": "dna-tx-prediction-title" },
            h("fieldset", { id: "dna-tx-prediction", disabled: txPlaying || txStale || txMismatch || !txValid || txComplete, "aria-describedby": "dna-tx-prediction-help", className: "min-w-0" },
              h("legend", { id: "dna-tx-prediction-title", className: "text-sm font-black text-indigo-900" }, "Predict the next RNA base"),
              h("p", { id: "dna-tx-prediction-help", className: "mt-2 text-xs text-slate-700" }, txStale || txMismatch ? "Reset transcription to make a prediction for a consistent current sequence." : txComplete ? "The message is complete. Replay or reset to investigate another prediction." : !txValid ? "Build a DNA sequence first." : "At position " + (txStep + 1) + ", the template DNA base is " + txTemplate[txStep] + ". Which RNA base pairs with it? Choose A, U, G or C, then check. The model waits for you to add the base."),
              h("div", { className: "mt-2 flex flex-wrap gap-2" }, ['A', 'U', 'G', 'C'].map(function(base) { return h("label", { key: base, className: "text-sm font-bold" }, h("input", { type: "radio", name: "dna-tx-base", value: base, checked: txChoice === base, onChange: function() { controlDnaTranscription('pick', base); } }), base); })),
              h("button", { type: "button", id: "dna-tx-check", "aria-disabled": !txChoice || txPlaying || txStale || txMismatch || !txValid || txComplete, onClick: function() { controlDnaTranscription('check'); }, className: "mt-3 rounded-lg bg-indigo-700 px-3 py-2 text-xs font-bold text-white" }, "Check prediction")
            ),
            h("p", { id: "dna-tx-prediction-feedback", role: "status", "aria-live": "polite", "aria-atomic": "true", className: "mt-2 mb-0 text-xs font-bold text-slate-800" }, txPrediction && txPrediction.feedback || '')
          ),
          h("section", { id: "dna-tx-evidence", role: "region", "aria-labelledby": "dna-tx-evidence-title", className: "rounded-xl border border-sky-600 bg-white p-4" },
            h("h4", { id: "dna-tx-evidence-title", className: "text-sm font-black text-sky-900" }, "Coding DNA, template DNA and RNA evidence"),
            h("p", { className: "mt-2 text-xs text-slate-700" }, "The template strand is read 3' -> 5'; the new mRNA is built 5' -> 3' and matches the coding strand except that RNA uses U instead of T."),
            h("dl", { className: "mt-3 space-y-2 rounded-lg border border-slate-400 bg-slate-50 p-3 text-xs text-slate-700" },
              h("dt", { className: "font-bold" }, "Coding DNA 5' -> 3':"), h("dd", { "data-dna-tx-strand": "coding", className: "m-0 font-mono" }, txSequence || 'No bases'),
              h("dt", { className: "font-bold" }, "Template 3' -> 5':"), h("dd", { "data-dna-tx-strand": "template", className: "m-0 font-mono" }, txTemplate || 'No bases'),
              h("dt", { className: "font-bold" }, "mRNA 5' -> 3':"), h("dd", { "data-dna-tx-strand": "rna", className: "m-0 font-mono" }, txRNA || 'No RNA bases added yet')
            ),
            h("details", { className: "mt-3 rounded-lg border border-slate-400 bg-white p-2" },
              h("summary", { className: "cursor-pointer text-xs font-bold text-sky-900" }, "Compare with the expected RNA"),
              h("p", { className: "mt-2 text-xs text-slate-700" }, "Expected complete mRNA 5' -> 3': ", h("span", { "data-dna-tx-strand": "expected", className: "font-mono" }, txFullRNA || 'No bases'))
            ),
            h("p", { className: "mt-3 mb-0 text-xs text-slate-700" }, "This model follows a coding fragment. It omits promoter binding and RNA processing. The DNA sequence stays unchanged while the RNA message grows.")
          ),
          h("div", { className: "rounded-xl border border-indigo-600 bg-white p-4" },
            h("label", { htmlFor: "dna-tx-reflection", className: "text-sm font-black text-indigo-900" }, "Transcription reflection"),
            h("p", { id: "dna-tx-reflection-help", className: "mt-2 text-xs text-slate-700" }, "Choose one position and connect its coding DNA, template DNA and RNA bases. Explain why RNA uses U at some positions. Your optional reflection saves as you type and stays when you reset."),
            h("textarea", { id: "dna-tx-reflection", "aria-describedby": "dna-tx-reflection-help", rows: 3, value: typeof d.txReflection === 'string' ? d.txReflection : '', onChange: function(event) { upd('txReflection', event.target.value); }, className: "mt-2 w-full rounded-lg p-2 text-xs" })
          )
        ),

        // ═══════════════════════════════════════════
        // TRANSLATION TAB
        // ═══════════════════════════════════════════
        tab === 'translate' && h("div", { className: "space-y-4", id: "dna-workspace", role: "tabpanel", 'aria-labelledby': "dna-tab-translate", "data-dna-workspace": "translate" },
          h("section", { className: "overflow-hidden rounded-xl border-2 border-indigo-200 bg-gradient-to-br from-indigo-50 via-white to-emerald-50 p-4", "data-dna-reading-frame-explorer": true, role: "region", "aria-labelledby": "dna-reading-frame-title" },
            h("div", { className: "flex flex-wrap items-start justify-between gap-3" },
              h("div", null,
                h("div", { className: "text-[0.625rem] font-black uppercase tracking-[0.16em] text-indigo-700" }, "Reading Frame Explorer"),
                h("h4", { id: "dna-reading-frame-title", className: "mt-1 text-sm font-black text-slate-900" }, "One mRNA, three possible groupings"),
                h("p", { className: "mt-1 mb-0 max-w-3xl text-[0.6875rem] leading-relaxed text-slate-700" }, "Shift the starting base to compare forward reading frames. A modeled ORF begins at AUG and continues to the first in-frame stop codon.")
              ),
              h("span", { className: "rounded-full border border-indigo-500 bg-white px-2 py-1 text-[0.625rem] font-black text-indigo-800" }, "Selected: +" + dnaSelectedReadingFrame.frame)
            ),
            h("div", { className: "mt-3 flex snap-x snap-mandatory gap-2 overflow-x-auto pb-2 md:grid md:grid-cols-3 md:overflow-visible md:pb-0", role: "radiogroup", "aria-label": __alloT('stem.dna.a11y_choose_a_forward_mrna_reading_frame', 'Choose a forward mRNA reading frame') },
              dnaReadingFrames.map(function(frame) {
                var isSelected = frame.frame === dnaSelectedReadingFrame.frame;
                var statusTone = frame.status === 'complete' ? "bg-emerald-100 text-emerald-800" : frame.status === 'open' ? "bg-amber-100 text-amber-900" : "bg-slate-100 text-slate-700";
                return h("button", { key: frame.frame, type: "button", role: "radio", "aria-checked": isSelected, tabIndex: isSelected ? 0 : -1, onKeyDown: navigateDnaRadio, onClick: function() { selectDnaReadingFrame(frame.frame); }, className: "relative min-w-[210px] flex-1 snap-start overflow-hidden rounded-xl border p-3 pt-4 text-left shadow-sm transition-colors motion-reduce:transition-none focus:outline-none focus:ring-2 focus:ring-indigo-500 md:min-w-0 " + (isSelected ? "border-indigo-500 bg-white ring-2 ring-indigo-100" : "border-slate-200 bg-white/80 hover:border-indigo-300 hover:shadow-md"), "data-dna-reading-frame": frame.frame, "data-frame-status": frame.status, "data-frame-selected": isSelected ? "true" : "false" },
                  h("span", { className: "absolute inset-x-0 top-0 h-1 " + (frame.status === 'complete' ? "bg-emerald-500" : frame.status === 'open' ? "bg-amber-500" : "bg-slate-300"), "aria-hidden": "true" }),
                  h("div", { className: "flex items-center justify-between gap-2" },
                    h("span", { className: "text-[0.75rem] font-black text-slate-900" }, "Frame +" + frame.frame),
                    h("span", { className: "rounded-full px-2 py-1 text-[0.5rem] font-black uppercase tracking-wide " + statusTone }, frame.statusLabel)
                  ),
                  h("div", { className: "mt-2 font-mono text-[0.625rem] font-bold text-slate-600" }, "Starts at base " + (frame.offset + 1)),
                  h("div", { className: "mt-1 text-[0.625rem] text-slate-600" }, frame.startIndex >= 0 ? "AUG at base " + frame.startBase : "No in-frame AUG"),
                  h("div", { className: "mt-1 text-[0.625rem] text-slate-600" }, frame.stopIndex >= 0 ? frame.stopCodon + " stop at base " + frame.stopBase : "No downstream stop in fragment"),
                  h("div", { className: "mt-2 text-[0.625rem] font-black text-indigo-800" }, frame.protein.length + " amino acid" + (frame.protein.length === 1 ? "" : "s"))
                );
              })
            ),
            h("section", { className: "mt-3 rounded-xl border border-slate-200 bg-slate-950 p-3 text-white shadow-inner", "data-dna-frame-alignment": true, role: "region", "aria-labelledby": "dna-frame-alignment-title" },
              h("div", { className: "flex flex-wrap items-start justify-between gap-2" },
                h("div", null,
                  h("h5", { id: "dna-frame-alignment-title", className: "m-0 text-[0.625rem] font-black uppercase tracking-[0.14em] text-sky-200" }, "Triplet alignment ruler"),
                  h("p", { className: "mt-1 mb-0 text-[0.5625rem] leading-relaxed text-slate-300" }, "Each row shifts one base to the right, regrouping every codon that follows.")
                ),
                h("div", { className: "flex flex-wrap gap-1.5", role: "group", "aria-label": __alloT('stem.dna.a11y_reading_frame_color_legend', 'Reading frame color legend') },
                  h("span", { className: "rounded-full border border-emerald-500/60 bg-emerald-950 px-2 py-1 text-[0.5rem] font-black text-emerald-200" }, "AUG start"),
                  h("span", { className: "rounded-full border border-indigo-400/60 bg-indigo-950 px-2 py-1 text-[0.5rem] font-black text-indigo-200" }, "Coding ORF"),
                  h("span", { className: "rounded-full border border-rose-500/60 bg-rose-950 px-2 py-1 text-[0.5rem] font-black text-rose-200" }, "Stop"),
                  h("span", { className: "rounded-full border border-slate-600 bg-slate-900 px-2 py-1 text-[0.5rem] font-black text-slate-300" }, "Outside ORF")
                )
              ),
              h("div", { className: "mt-3 overflow-x-auto rounded-lg pb-1 focus:outline-none focus:ring-2 focus:ring-sky-400", tabIndex: 0, role: "img", "aria-label": __alloAriaFill(__alloT('stem.dna.a11y_reading_frame_alignment_frame_plus_is_selected_the_same', 'Reading-frame alignment. Frame plus {frame} is selected. The same mRNA bases are grouped into different triplets in frames plus one, plus two, and plus three.'), { frame: dnaSelectedReadingFrame.frame }) },
                h("div", { className: "space-y-2", style: { minWidth: Math.max(580, 54 + fullMRNA.length * 28) + "px" }, "aria-hidden": "true" },
                  h("div", { className: "grid items-end gap-1", style: { gridTemplateColumns: "46px repeat(" + fullMRNA.length + ", 24px)" } },
                    h("div", { className: "pb-1 text-right text-[0.5rem] font-black uppercase tracking-wide text-slate-300" }, "Base"),
                    fullMRNA.split('').map(function(base, baseIndex) {
                      return h("div", { key: baseIndex, className: "text-center" },
                        h("div", { className: "text-[0.4375rem] font-bold text-slate-300" }, String(baseIndex + 1)),
                        h("div", { className: "mt-0.5 grid h-6 place-items-center rounded font-mono text-[0.625rem] font-black text-white", style: { background: BASE_DARK_COLORS[base] || '#334155' } }, base)
                      );
                    })
                  ),
                  dnaReadingFrames.map(function(frame) {
                    var frameSelected = frame.frame === dnaSelectedReadingFrame.frame;
                    return h("div", { key: frame.frame, className: "grid items-center gap-1 rounded-lg border py-1.5 pr-1 " + (frameSelected ? "border-sky-400 bg-sky-400/10 ring-1 ring-sky-400/40" : "border-slate-800 bg-slate-900/70"), style: { gridTemplateColumns: "46px repeat(" + fullMRNA.length + ", 24px)" }, "data-dna-frame-alignment-row": frame.frame, "data-frame-selected": frameSelected ? "true" : "false" },
                      h("div", { className: "pl-2 text-[0.625rem] font-black " + (frameSelected ? "text-sky-200" : "text-slate-300") }, "+" + frame.frame),
                      frame.codons.map(function(entry, entryIndex) {
                        var alignmentState = frame.startIndex < 0 ? "untranslated" : entryIndex === frame.startIndex ? "start" : entryIndex === frame.stopIndex ? "stop" : entryIndex < frame.startIndex ? "before-start" : "coding";
                        var alignmentTone = alignmentState === "start" ? "border-emerald-400 bg-emerald-500 text-emerald-950" : alignmentState === "stop" ? "border-rose-400 bg-rose-400 text-rose-950" : alignmentState === "coding" ? "border-indigo-400 bg-indigo-600 text-white" : "border-slate-700 bg-slate-800 text-slate-300";
                        return h("div", { key: entry.pos, className: "grid h-7 place-items-center rounded border font-mono text-[0.5625rem] font-black shadow-sm " + alignmentTone, style: { gridColumn: (entry.pos + 2) + " / span 3" }, "data-frame-codon-state": alignmentState }, entry.codon);
                      })
                    );
                  })
                )
              ),
              h("p", { className: "mt-2 mb-0 text-[0.5rem] leading-relaxed text-slate-300" }, "Swipe or use Shift + mouse wheel to inspect longer sequences.")
            ),
            h("div", { className: "mt-3 rounded-xl border border-indigo-500 bg-white p-3", "data-dna-reading-frame-detail": true, "data-frame": dnaSelectedReadingFrame.frame, "data-frame-status": dnaSelectedReadingFrame.status },
              h("div", { className: "flex flex-wrap items-start justify-between gap-2" },
                h("div", null,
                  h("div", { className: "text-[0.5625rem] font-black uppercase tracking-wide text-indigo-700" }, "Frame +" + dnaSelectedReadingFrame.frame + " evidence"),
                  h("p", { className: "mt-1 mb-0 text-[0.6875rem] font-bold leading-relaxed text-slate-800" }, dnaSelectedFrameInterpretation)
                ),
                h("button", { type: "button", id: "dna-use-frame-evidence", onClick: useSelectedDnaFrameAsEvidence, className: "rounded-lg border border-indigo-300 bg-indigo-50 px-3 py-2 text-[0.625rem] font-black text-indigo-900 hover:bg-indigo-100 focus:outline-none focus:ring-2 focus:ring-indigo-500", "data-dna-use-frame-evidence": true, "aria-pressed": dnaSelectedFrameEvidenceSaved }, dnaSelectedFrameEvidenceSaved ? "Added to report" : dnaEvidenceCitation === "frame" && dnaEvidenceCitationDetail ? "Replace report evidence" : "Use frame as evidence")
              ),
              h("div", { className: "mt-3 overflow-x-auto rounded-lg bg-slate-50 p-2 pb-2 focus:outline-none focus:ring-2 focus:ring-indigo-400", tabIndex: 0, role: "region", "aria-label": __alloAriaFill(__alloT('stem.dna.a11y_scrollable_codon_rail_for_reading_frame_plus', 'Scrollable codon rail for reading frame plus {frame}'), { frame: dnaSelectedReadingFrame.frame }) },
                h("div", { className: "flex min-w-max gap-1.5 font-mono", role: "list", "aria-label": __alloAriaFill(__alloT('stem.dna.a11y_codons_in_reading_frame_plus', 'Codons in reading frame plus {frame}'), { frame: dnaSelectedReadingFrame.frame }) },
                  dnaSelectedReadingFrame.codons.map(function(entry, entryIndex) {
                    var codonState = dnaSelectedReadingFrame.startIndex < 0 ? "untranslated" : entryIndex === dnaSelectedReadingFrame.startIndex ? "start" : entryIndex === dnaSelectedReadingFrame.stopIndex ? "stop" : entryIndex < dnaSelectedReadingFrame.startIndex ? "before-start" : "coding";
                    var codonTone = codonState === "start" ? "border-emerald-400 bg-emerald-100 text-emerald-900" : codonState === "stop" ? "border-rose-400 bg-rose-100 text-rose-900" : codonState === "coding" ? "border-indigo-200 bg-indigo-50 text-indigo-900" : "border-slate-200 bg-white text-slate-500";
                    return h("span", { key: entry.pos, role: "listitem", className: "min-w-[66px] snap-start rounded-md border px-2 py-1.5 text-center text-[0.625rem] font-black shadow-sm " + codonTone, "data-codon-state": codonState, title: __alloAriaFill(__alloT('stem.dna.a11y_bases_codon_amino_acid', 'Bases {value1}-{value2}: {codon} -> {aa}'), { value1: entry.pos + 1, value2: entry.pos + 3, codon: entry.codon, aa: entry.aa }) },
                      h("span", { className: "block" }, entry.codon),
                      h("span", { className: "mt-0.5 block font-sans text-[0.5rem]" }, entry.aa)
                    );
                  }),
                  dnaSelectedReadingFrame.codons.length === 0 && h("span", { className: "text-[0.625rem] italic text-slate-500" }, "Not enough bases for a complete codon in this frame.")
                )
              ),
              h("div", { className: "mt-3 grid gap-2 sm:grid-cols-3" },
                h("div", { className: "rounded-lg bg-slate-50 p-2" }, h("div", { className: "text-[0.5rem] font-black uppercase tracking-wide text-slate-500" }, "Start"), h("div", { className: "mt-1 text-[0.625rem] font-black text-slate-800" }, dnaSelectedReadingFrame.startIndex >= 0 ? "AUG · base " + dnaSelectedReadingFrame.startBase : "Not found")),
                h("div", { className: "rounded-lg bg-slate-50 p-2" }, h("div", { className: "text-[0.5rem] font-black uppercase tracking-wide text-slate-500" }, "Stop"), h("div", { className: "mt-1 text-[0.625rem] font-black text-slate-800" }, dnaSelectedReadingFrame.stopIndex >= 0 ? dnaSelectedReadingFrame.stopCodon + " · bases " + dnaSelectedReadingFrame.stopBase + "-" + (dnaSelectedReadingFrame.stopBase + 2) : "Not in fragment")),
                h("div", { className: "rounded-lg bg-slate-50 p-2" }, h("div", { className: "text-[0.5rem] font-black uppercase tracking-wide text-slate-500" }, "Protein preview"), h("div", { className: "mt-1 text-[0.625rem] font-black text-slate-800" }, dnaSelectedFrameProteinText))
              ),
              dnaSelectedReadingFrame.trailingBases > 0 && h("p", { className: "mt-2 mb-0 text-[0.5625rem] leading-relaxed text-slate-500" }, dnaSelectedReadingFrame.trailingBases + " trailing base" + (dnaSelectedReadingFrame.trailingBases === 1 ? "" : "s") + " cannot form a complete codon in this frame.")
            )
          ),
          h("div", { className: "rounded-xl border border-emerald-200 bg-white p-4 shadow-sm", "data-dna-ribosome-stage": true },
            h("div", { className: "mb-3 flex flex-wrap items-start justify-between gap-2" },
              h("div", { className: "flex items-start gap-2" },
                h("span", { className: "grid h-7 w-7 shrink-0 place-items-center rounded-full bg-emerald-100 text-[0.625rem] font-black text-emerald-800", "aria-hidden": "true" }, "3"),
                h("div", null,
                  h("h4", { className: "m-0 text-sm font-black text-slate-800" }, t('stem.dna.ribosome_translation', "\uD83D\uDD2C Ribosome Translation")),
                  h("p", { className: "mt-1 mb-0 text-[0.625rem] leading-relaxed text-slate-600" }, dnaSelectedReadingFrame.startIndex >= 0 ? "Run the selected ORF from its first AUG to its first in-frame stop." : "Choose a frame with an AUG start codon to run translation.")
                )
              ),
              h("span", { className: "rounded-full border border-emerald-200 bg-emerald-50 px-2 py-1 text-[0.5625rem] font-black text-emerald-800" }, "Frame +" + dnaSelectedReadingFrame.frame + " · " + dnaSelectedReadingFrame.statusLabel)
            ),
            (function() {
              var rb = dnaVizRibosome(dnaTranslationCodons, transStep);
              var chainText = rb.chain.join('-') || __alloT('stem.dna.viz_none_1129', 'none');
              var lab = __alloAriaFill(__alloT('stem.dna.viz_ribo_aria_1129', 'Ribosome model, frame plus {frame}. Codon {k} of {n}. Amino-acid chain: {chain}.'), { frame: dnaSelectedReadingFrame.frame, k: Math.min(rb.step + 1, Math.max(1, rb.n)), n: rb.n, chain: chainText });
              var status = !rb.n ? __alloT('stem.dna.viz_ribo_none_1129', 'This frame has no AUG start codon, so the ribosome has nothing to read.')
                : rb.atStop ? __alloAriaFill(__alloT('stem.dna.viz_ribo_stop_1129', 'Stop codon {codon}: the ribosome lets go. Protein: {chain}.'), { codon: rb.current.codon, chain: chainText })
                : rb.ranOff ? __alloAriaFill(__alloT('stem.dna.viz_ribo_end_1129', 'The fragment ended before a stop codon. Chain so far: {chain}.'), { chain: chainText })
                : rb.step === 0 ? __alloAriaFill(__alloT('stem.dna.viz_ribo_start_1129', 'The ribosome sits on the start codon {codon}. Press Translate or Read one codon.'), { codon: rb.current.codon })
                : __alloAriaFill(__alloT('stem.dna.viz_ribo_now_1129', 'Next codon {k} of {n}: {codon}. Chain so far: {chain}.'), { k: rb.step + 1, n: rb.n, codon: rb.current.codon, chain: chainText });
              return dnaVizFigure(h, 'ribosome', dnaVizRibosomeSvg(h, rb, dnaVizPal, lab), null,
                __alloT('stem.dna.viz_ribo_caption_1129', 'Model, not to scale. The ribosome reads one codon (3 bases) at a time. Each codon adds one amino acid to the chain until a stop codon.'),
                h('p', { className: 'm-0 text-sm font-bold text-slate-800', 'data-dna-ribo-status': rb.atStop ? 'stop' : rb.ranOff ? 'end' : 'reading' }, status));
            })(),
            h("div", { className: "flex flex-wrap items-center gap-3 mb-3" },
              h("button", { type: "button", onClick: function() { if (transPlaying) updMulti({ transPlaying: false }); else if (dnaSelectedReadingFrame.startIndex >= 0) { updMulti({ transStep: 0, builtProtein: [], transPlaying: true, protein: [] }); } }, disabled: dnaSelectedReadingFrame.startIndex < 0, className: "px-4 py-2 text-sm font-bold rounded-xl disabled:cursor-not-allowed disabled:opacity-45 " + (transPlaying ? "bg-amber-700 text-white" : "transition-colors motion-reduce:transition-none bg-emerald-700 text-white hover:bg-emerald-700 active:scale-[0.97]") }, transPlaying ? "\u23F8 Pause" : dnaSelectedReadingFrame.startIndex >= 0 ? "\u25B6 Translate frame +" + dnaSelectedReadingFrame.frame : "No AUG in frame +" + dnaSelectedReadingFrame.frame),
              h("button", { type: "button", id: "dna-trans-step", onClick: stepDnaTranslation, disabled: !transCanStep, className: "px-3 py-2 text-sm font-bold rounded-xl bg-indigo-700 text-white disabled:cursor-not-allowed disabled:opacity-45" }, __alloT('stem.dna.viz_read_one_codon_1129', 'Read one codon')),
              h("button", { type: "button", onClick: function() { updMulti({ transStep: 0, builtProtein: [], transPlaying: false }); }, className: "px-3 py-2 text-sm font-bold bg-slate-200 text-slate-700 rounded-xl" }, t('stem.dna.reset_3', "\u21BA Reset"))
            ),
            h("div", { className: "font-mono text-xs break-all mb-3 p-3 bg-slate-50 rounded-lg" },
              h("span", { className: "text-[0.6875rem] font-bold text-violet-600 block mb-1" }, "mRNA:"),
              dnaSelectedReadingFrame.codons.map(function(entry, idx) {
                var codon = entry.codon;
                var runIndex = dnaSelectedReadingFrame.startIndex >= 0 ? idx - dnaSelectedReadingFrame.startIndex : -1;
                var isActive = runIndex === transStep && transPlaying;
                var isPast = runIndex >= 0 && runIndex < transStep;
                return h("span", { key: idx, className: "inline-block px-1 py-0.5 mx-0.5 rounded text-xs font-bold " + (isActive ? "bg-violet-600 text-white scale-110" : isPast ? "bg-violet-100 text-violet-700" : "bg-slate-100 text-slate-600"), title: codon + ' \u2192 ' + (CODON_TABLE[codon] || '?') }, codon);
              })
            ),
            h("div", { className: "flex flex-wrap gap-1 items-center mb-3" },
              h("span", { className: "text-[0.6875rem] font-bold text-slate-600 mr-1" }, "Protein:"),
              h("div", { className: "flex flex-wrap gap-1 items-center", role: "list", "aria-label": t("stem.dna.protein_chain", "Protein chain") },
              builtProtein.map(function(p, idx) { var pr = AA_PROPS[p.aa] || { color: '#888', full: p.aa }; return h("span", { key: idx, role: "listitem", className: "px-1.5 py-0.5 rounded-md text-[0.6875rem] font-bold text-white", style: { background: pr.color }, title: pr.full }, p.aa); })),
              builtProtein.length === 0 && h("span", { className: "text-[0.6875rem] text-slate-600 italic" }, t('stem.dna.press_start_to_begin', "Press Start to begin..."))
            ),
            h('details', { className: 'mt-3 rounded-xl border border-slate-300 bg-white p-2', 'data-dna-ribosome-animation': true },
              h('summary', { className: 'cursor-pointer min-h-[44px] flex items-center text-xs font-bold text-slate-800' }, __alloT('stem.dna.viz_ribo_anim_1129', 'Show the animated ribosome view')),
            dnaInstrumentFrame(
              "Ribosome Runway",
              "Watch codons slide through E/P/A sites as the amino acid chain grows.",
              "#10b981",
              [
                { label: "Codon", value: Math.min(transStep + 1, Math.max(1, dnaTranslationCodons.length)) + "/" + Math.max(1, dnaTranslationCodons.length), tone: "#10b981" },
                { label: "Built", value: builtProtein.length + " aa", tone: "#06b6d4" },
                { label: "State", value: transPlaying ? "running" : "ready", tone: transPlaying ? "#f59e0b" : "#64748b" }
              ],
              h("canvas", { ref: _translationCanvasRef, className: "block w-full", style: { width: '100%', height: 260 }, tabIndex: 0, role: "img", 'aria-label': t('stem.dna.ribosome_translation_simulator', 'Ribosome Translation Simulator') }),
              t('stem.dna.ribosome_translation_simulator', 'Ribosome Translation Simulator')
            )
            )
          )
        ),

        // ═══════════════════════════════════════════
        // MUTATE TAB
        // ═══════════════════════════════════════════
        tab === 'mutate' && h("div", { className: "space-y-4", id: "dna-workspace", role: "tabpanel", 'aria-labelledby': "dna-tab-mutate", "data-dna-workspace": "mutate" },
          h("div", { className: "bg-gradient-to-br from-rose-50 to-orange-50 rounded-xl border-2 border-rose-200 p-4 space-y-3" },
            h("div", { className: "flex items-center gap-2 mb-1" },
              h("span", { className: "text-lg" }, "\uD83E\uDDA0"),
              h("h4", { className: "text-sm font-bold text-rose-800" }, t('stem.dna.mutation_simulator', "Mutation Simulator")),
              h("span", { className: "px-2 py-0.5 bg-rose-200 text-rose-800 text-[0.6875rem] font-bold rounded-full" }, "INTERACTIVE")
            ),
            h("p", { className: "text-xs text-slate-600" },
              gradeText(
                'Mutations are like typos in the DNA recipe. Even one small change can make a different protein!',
                'A mutation changes the DNA sequence. This can change the mRNA, which can change the protein. Some mutations are harmless, others cause disease.',
                'Substitutions change one base and may be synonymous, missense, or nonsense. This simulator inserts or deletes one base, so those edits shift the reading frame; larger indels divisible by three would not.',
                'Mutation supplies heritable variation, while selection, drift, migration, and mating patterns change variant frequencies. Coding-region indels cause frameshifts only when their length is not divisible by three.'
              )
            ),
            h("div", { className: "flex gap-2 flex-wrap" },
              h("button", { type: "button", onClick: function() { applyMutation('substitution'); }, className: "min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold bg-amber-700 text-white hover:bg-amber-800 shadow-md transition-all motion-reduce:transition-none active:scale-[0.97]" }, t('stem.dna.substitution', "\uD83D\uDD04 Substitution")),
              h("button", { type: "button", onClick: function() { applyMutation('insertion'); }, className: "min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold bg-emerald-700 text-white hover:bg-emerald-800 shadow-md transition-all motion-reduce:transition-none active:scale-[0.97]" }, t('stem.dna.insertion', "\u2795 Insertion")),
              h("button", { type: "button", onClick: function() { applyMutation('deletion'); }, disabled: dnaSeq.length <= 6, className: "min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold bg-red-700 text-white hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-40 shadow-md transition-all motion-reduce:transition-none active:scale-[0.97]" }, t('stem.dna.deletion', "\u2796 Deletion")),
              h("button", { type: "button", onClick: function() { updMulti({ dnaSequence: 'ATGCGTACCTGAAACTGA', mRNA: '', protein: [], animStep: 0, mutationLog: [] }); addToast('\u21BA Reset to original', 'success'); }, className: "min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold bg-slate-200 text-slate-700 hover:bg-slate-300 transition-all motion-reduce:transition-none active:scale-[0.97]" }, t('stem.dna.reset_4', "\u21BA Reset")),
              h("button", { type: "button", onClick: undoLatestMutation, disabled: !(d.mutationLog && d.mutationLog.length), className: "min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold bg-slate-700 text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40 transition-all motion-reduce:transition-none active:scale-[0.97]" }, "Undo last"),
              h("button", { type: "button", id: "dna-save-experiment", "data-dna-checkpoint-controls": true, "aria-describedby": "dna-checkpoint-save-help", onClick: saveDnaExperiment, className: "min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold bg-amber-700 text-white hover:bg-amber-800 transition-all motion-reduce:transition-none active:scale-[0.97]" }, "Save experiment")
            ),
            h("div", { "data-dna-checkpoint-controls": true, className: "rounded-lg border border-amber-600 bg-white p-3 text-xs text-slate-700" },
              h("p", { id: "dna-checkpoint-save-help", className: "m-0" }, "Save experiment keeps a sequence checkpoint and its recorded edits. The newest eight checkpoints are kept; saving a ninth removes the oldest. Your comparison reflection is kept."),
              h("p", { id: "dna-checkpoint-status", role: "status", "aria-live": "polite", "aria-atomic": "true", className: "mt-2 mb-0 font-bold text-slate-800" }, h("span", { key: d.dnaCheckpointNoticeId || 0 }, dnaCheckpointFeedback))
            ),
            h("div", { className: "bg-white rounded-lg p-3 border" },
              h("p", { className: "text-[0.6875rem] font-bold text-slate-600 mb-1" }, "Current Sequence (" + dnaSeq.length + " bp):"),
              h("div", { className: "font-mono text-xs break-all" },
                dnaSeq.split('').map(function(base, idx) { return h("span", { key: idx, className: "inline-block w-5 h-5 text-center leading-5 rounded font-bold text-[0.6875rem] m-px", style: { background: BASE_COLORS[base], color: BASE_TEXT_COLORS[base] || '#ffffff', outline: latestMutation && idx === latestMutation.pos ? '2px solid #0f172a' : 'none', outlineOffset: latestMutation && idx === latestMutation.pos ? '2px' : 0 } }, base); })
              ),
              h("p", { className: "text-[0.6875rem] text-slate-600 mt-2" }, "Protein: " + fullProtein.filter(function(p) { return p.aa !== 'Stop'; }).map(function(p) { return p.aa; }).join('-') + (translationStop ? ' [STOP ' + translationStop.codon + ']' : ''))
            ),
            latestMutation && h("div", { className: "grid gap-3 rounded-lg border border-rose-200 bg-white p-3 sm:grid-cols-[auto_1fr]", role: "status" },
              h("div", { className: "flex items-center gap-2 font-mono text-xs font-black" },
                h("span", { className: "rounded-md bg-slate-100 px-2 py-1 text-slate-700" }, latestMutation.type === 'Insertion' ? '—' : latestMutation.from),
                h("span", { className: "text-rose-500", "aria-hidden": "true" }, "→"),
                h("span", { className: "rounded-md bg-rose-100 px-2 py-1 text-rose-800" }, latestMutation.type === 'Deletion' ? '—' : latestMutation.to)
              ),
              h("div", null,
                h("p", { className: "mb-1 text-[0.625rem] font-black uppercase tracking-wide text-rose-700" }, "Latest change · base " + (latestMutation.pos + 1)),
                h("p", { className: "mb-1 text-[0.6875rem] font-black text-rose-800" }, "Predicted coding effect: " + latestMutationEffect),
                h("p", { className: "m-0 text-[0.6875rem] leading-relaxed text-slate-600" },
                  latestMutation.type === 'Substitution'
                    ? 'One nucleotide changed. Compare the protein readout to determine whether the codon is silent, missense, or nonsense.'
                    : 'A single-base ' + latestMutation.type.toLowerCase() + ' shifts the downstream reading frame and can change every codon that follows.'
                )
              )
            ),
            renderDnaMutationTrail(),
            latestMutation && mutationComparison && h("section", { className: "mt-3 rounded-xl border-2 border-amber-200 bg-amber-50/70 p-3", "data-dna-mutation-comparison": true, role: "region", "aria-labelledby": "dna-mutation-comparison-title" },
              h("div", { className: "flex flex-wrap items-start justify-between gap-2" },
                h("div", null,
                  h("h5", { id: "dna-mutation-comparison-title", className: "text-sm font-black text-amber-950" }, "Before / after mutation"),
                  h("p", { className: "mt-1 text-[0.6875rem] leading-relaxed text-slate-700" }, "Compare the sequence change, codons, amino acids, and predicted coding effect in one view." )
                ),
                h("span", { className: "rounded-full bg-white px-2 py-1 text-[0.625rem] font-black uppercase tracking-wide text-amber-800" }, latestMutationEffect)
              ),
              renderDnaMutationAlignmentRibbon(),
              renderDnaEvidenceChain(),
              renderDnaCodonImpactMap(),
              h("div", { className: "mt-3 grid gap-3 lg:grid-cols-2" },
                [
                  { label: "Before mutation", sequence: mutationComparison.beforeSeq, mrna: mutationComparison.beforeMRNA, side: "before", protein: mutationComparison.beforeProtein, tone: "border-slate-200 bg-white" },
                  { label: "After mutation", sequence: mutationComparison.afterSeq, mrna: mutationComparison.afterMRNA, side: "after", protein: mutationComparison.afterProtein, tone: "border-amber-200 bg-white" }
                ].map(function(view) {
                  return h("div", { key: view.side, className: "rounded-lg border p-3 " + view.tone },
                    h("div", { className: "flex items-center justify-between gap-2" },
                      h("div", { className: "text-[0.625rem] font-black uppercase tracking-wide text-slate-600" }, view.label),
                      h("span", { className: "text-[0.625rem] font-bold text-slate-500" }, view.sequence.length + " bp")
                    ),
                    h("div", { className: "mt-2 flex flex-wrap gap-1 font-mono text-xs", "aria-label": __alloAriaFill(__alloT('stem.dna.a11y_dna_sequence', '{label} DNA sequence'), { label: view.label }) },
                      view.sequence.split('').map(function(base, idx) {
                        var isChanged = latestMutation.type === 'Substitution'
                          ? idx === mutationComparison.pos
                          : latestMutation.type === 'Deletion'
                            ? view.side === 'before' && idx === mutationComparison.pos
                            : view.side === 'after' && idx === mutationComparison.pos;
                        return h("span", { key: idx, className: "grid h-6 w-6 place-items-center rounded font-black " + (isChanged ? "bg-amber-700 text-white ring-2 ring-amber-800" : "bg-slate-100 text-slate-700"), title: isChanged ? __alloT('stem.dna.a11y_changed_position', 'Changed position') : undefined }, base);
                      })
                    ),
                    h("div", { className: "mt-2 break-all font-mono text-[0.625rem] text-slate-600" }, "mRNA: " + view.mrna),
                    h("div", { className: "mt-2 rounded-md bg-slate-50 p-2 text-[0.6875rem] text-slate-700" },
                      h("span", { className: "font-black" }, "Protein: "),
                      proteinSignature(view.protein) || "No amino acids",
                      view.protein.stop ? " · STOP " + view.protein.stop.codon : ""
                    )
                  );
                })
              ),
              h("div", { className: "mt-3 overflow-x-auto rounded-lg border border-amber-200 bg-white" },
                h("table", { className: "w-full min-w-[560px] text-left text-[0.625rem]", "aria-label": __alloT('stem.dna.a11y_before_and_after_codon_comparison', 'Before and after codon comparison') },
                  h("thead", null,
                    h("tr", { className: "border-b border-amber-100 bg-amber-50" },
                      h("th", { scope: "col", className: "px-2 py-2 font-black text-slate-700" }, "Codon"),
                      h("th", { scope: "col", className: "px-2 py-2 font-black text-slate-700" }, "mRNA before"),
                      h("th", { scope: "col", className: "px-2 py-2 font-black text-slate-700" }, "mRNA after"),
                      h("th", { scope: "col", className: "px-2 py-2 font-black text-slate-700" }, "Amino acid before"),
                      h("th", { scope: "col", className: "px-2 py-2 font-black text-slate-700" }, "Amino acid after")
                    )
                  ),
                  h("tbody", null,
                    mutationComparison.codons.map(function(row) {
                      var isSelected = !!(dnaImpactSelectedCodon && row.index === dnaImpactSelectedCodon.index);
                      return h("tr", { key: row.index, className: isSelected ? "border-b border-sky-200 bg-sky-50 ring-2 ring-inset ring-sky-300" : row.changed ? "border-b border-amber-100 bg-amber-50/60" : "border-b border-slate-100", "data-dna-impact-selected": isSelected ? true : undefined, "aria-current": isSelected ? "true" : undefined },
                        h("th", { scope: "row", className: "px-2 py-2 font-black text-slate-600" }, String(row.index)),
                        h("td", { className: "px-2 py-2 font-mono text-slate-700" }, row.beforeCodon),
                        h("td", { className: "px-2 py-2 font-mono font-black text-amber-800" }, row.afterCodon),
                        h("td", { className: "px-2 py-2 text-slate-700" }, row.beforeAA),
                        h("td", { className: "px-2 py-2 font-black text-amber-800" }, row.afterAA)
                      );
                    })
                  )
                )
              ),
              h("p", { className: "mt-2 mb-0 text-[0.6875rem] leading-relaxed text-slate-700", role: "status" },
                latestMutation.type === 'Insertion'
                  ? "Inserted base: " + latestMutation.to + " at position " + (latestMutation.pos + 1) + "."
                  : latestMutation.type === 'Deletion'
                    ? "Deleted base: " + latestMutation.from + " at position " + (latestMutation.pos + 1) + "."
                    : "Changed base: " + latestMutation.from + " → " + latestMutation.to + " at position " + (latestMutation.pos + 1) + "."
              )
            ),
          ),
          dnaExperimentHistory.length > 0 && h("section", { className: "overflow-hidden rounded-xl border border-amber-200 bg-gradient-to-br from-amber-50 via-white to-indigo-50 p-3 shadow-sm", "data-dna-experiment-history": true, role: "region", "aria-labelledby": "dna-experiment-history-title" },
            h("div", { className: "flex flex-wrap items-start justify-between gap-3" },
              h("div", { className: "max-w-2xl" },
                h("div", { className: "text-[0.625rem] font-black uppercase tracking-[0.16em] text-amber-800" }, "Saved sequence checkpoints"),
                h("h5", { id: "dna-experiment-history-title", className: "mt-1 text-[0.75rem] font-black text-slate-900" }, "Experiment history"),
                h("p", { className: "mt-1 mb-0 text-[0.625rem] leading-relaxed text-slate-600" }, "Each card freezes a whole sequence state. Inspect its fingerprint and metrics, restore it, or assign it directly to comparison A or B. Length is in base pairs (bp); protein length is in amino acids (aa).")
              ),
              h("span", { className: "rounded-full border border-amber-200 bg-white px-2.5 py-1 text-[0.5625rem] font-black text-amber-800 shadow-sm" }, dnaExperimentHistory.length + "/8 saved")
            ),
            h("div", { className: "mt-3 flex flex-wrap gap-1.5", "data-dna-checkpoint-legend": true, role: "group", "aria-label": __alloT('stem.dna.a11y_experiment_checkpoint_legend', 'Experiment checkpoint legend') },
              h("span", { className: "rounded-full border border-indigo-200 bg-indigo-50 px-2 py-1 text-[0.5625rem] font-bold text-indigo-800" }, "A = first comparison"),
              h("span", { className: "rounded-full border border-fuchsia-200 bg-fuchsia-50 px-2 py-1 text-[0.5625rem] font-bold text-fuchsia-800" }, "B = second comparison"),
              h("span", { className: "rounded-full border border-slate-200 bg-white px-2 py-1 text-[0.5625rem] font-bold text-slate-600" }, "Letters and colors = DNA bases")
            ),
            h("p", { id: "dna-checkpoint-gallery-help", className: "mt-2 mb-0 text-xs text-slate-700" }, "Scroll sideways to inspect saved checkpoints. Focus this gallery and use Left or Right Arrow, or use Tab to reach each card’s controls."),
            h("ol", { className: "mt-3 flex min-w-0 snap-x snap-mandatory gap-3 overflow-x-auto pb-3 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2", "data-dna-checkpoint-gallery": true, tabIndex: 0, "aria-describedby": "dna-checkpoint-gallery-help", "aria-label": __alloT('stem.dna.a11y_saved_dna_experiment_checkpoints_swipe_horizont', 'Saved DNA experiment checkpoints. Swipe horizontally or use arrow keys to inspect each card.') },
              dnaExperimentCheckpoints.slice().reverse().map(function(checkpoint) {
                var entry = checkpoint.entry;
                var isA = entry.id === dnaCompareLeftId;
                var isB = entry.id === dnaCompareRightId;
                var slotState = isA && isB ? 'a-b' : isA ? 'a' : isB ? 'b' : 'none';
                var entryLabel = dnaCheckpointLabel(entry);
                var previewBases = checkpoint.sequence.split('').slice(0, 24);
                var hiddenBaseCount = Math.max(0, checkpoint.sequence.length - previewBases.length);
                var fingerprintLabel = entryLabel + ' sequence fingerprint: ' + (checkpoint.sequence ? checkpoint.sequence.split('').join(' ') : 'empty sequence') + '.';
                var cardLabel = entryLabel + '. ' + checkpoint.length + ' base pairs, ' + checkpoint.gcPercent + ' percent GC, ' + checkpoint.proteinLength + ' amino acids, ' + checkpoint.mutationCount + ' recorded edits. Latest effect ' + checkpoint.latestEffect + (isA ? '. Selected as comparison A' : '') + (isB ? '. Selected as comparison B' : '') + '.';
                return h("li", { key: entry.id, className: "shrink-0 snap-start", "data-dna-experiment-card": true, "data-checkpoint-id": entry.id, "data-comparison-slot": slotState, "data-latest-effect": checkpoint.latestEffect.toLowerCase().replace(/\s+/g, '-'), "data-checkpoint-length": String(checkpoint.length), "data-checkpoint-gc": String(checkpoint.gcPercent), "data-checkpoint-protein": String(checkpoint.proteinLength), "data-checkpoint-mutations": String(checkpoint.mutationCount) },
                  h("article", { className: "flex h-full min-h-[18rem] flex-col rounded-xl border bg-white p-3 shadow-sm transition-colors motion-reduce:transition-none " + (isA ? "border-indigo-400 ring-2 ring-indigo-100" : isB ? "border-fuchsia-400 ring-2 ring-fuchsia-100" : "border-amber-200"), "aria-label": cardLabel },
                    h("div", { className: "flex items-start justify-between gap-2" },
                      h("div", null,
                        h("div", { className: "text-[0.5625rem] font-black uppercase tracking-[0.14em] text-amber-700" }, "Checkpoint"),
                        h("div", { className: "mt-0.5 text-[0.75rem] font-black text-slate-900" }, entryLabel)
                      ),
                      h("div", { className: "flex min-h-6 items-center gap-1", role: "group", "aria-label": slotState === 'none' ? __alloT('stem.dna.a11y_not_assigned_to_comparison', 'Not assigned to comparison') : __alloAriaFill(__alloT('stem.dna.a11y_comparison_selection', 'Comparison selection {slotState}'), { slotState: slotState.toUpperCase() }) },
                        isA && h("span", { className: "grid h-6 min-w-6 place-items-center rounded-full bg-indigo-600 px-1.5 text-[0.5625rem] font-black text-white shadow-sm", "data-checkpoint-selected": "a" }, "A"),
                        isB && h("span", { className: "grid h-6 min-w-6 place-items-center rounded-full bg-fuchsia-600 px-1.5 text-[0.5625rem] font-black text-white shadow-sm", "data-checkpoint-selected": "b" }, "B"),
                        !isA && !isB && h("span", { className: "rounded-full border border-slate-200 bg-slate-50 px-2 py-1 text-[0.5rem] font-black uppercase tracking-wide text-slate-500" }, "Unassigned")
                      )
                    ),
                    h("div", { className: "mt-3 rounded-lg border border-slate-200 bg-slate-950 p-2.5", "data-dna-checkpoint-fingerprint": true, role: "img", "aria-label": fingerprintLabel },
                      h("div", { className: "mb-1.5 flex items-center justify-between gap-2", "aria-hidden": "true" },
                        h("span", { className: "text-[0.5rem] font-black uppercase tracking-[0.14em] text-slate-400" }, "Sequence fingerprint"),
                        h("span", { className: "font-mono text-[0.5rem] font-bold text-slate-500" }, "5' \u2192 3'")
                      ),
                      h("div", { className: "flex min-h-7 flex-wrap items-center gap-1", "aria-hidden": "true" },
                        previewBases.map(function(base, baseIndex) {
                          return h("span", { key: baseIndex, "data-dna-checkpoint-base": base, className: "grid h-6 min-w-4 place-items-center rounded-[3px] px-1 font-mono text-xs font-black", style: { background: BASE_COLORS[base] || '#334155', color: BASE_TEXT_COLORS[base] || '#ffffff' } }, base);
                        }),
                        hiddenBaseCount > 0 && h("span", { className: "ml-1 shrink-0 text-[0.5rem] font-black text-slate-400" }, "+" + hiddenBaseCount)
                      )
                    ),
                    h("dl", { className: "mt-3 grid grid-cols-4 gap-1.5", "data-dna-checkpoint-metrics": true },
                      [
                        { label: 'Length', value: checkpoint.length + ' bp' },
                        { label: 'GC', value: checkpoint.gcPercent + '%' },
                        { label: 'Protein', value: checkpoint.proteinLength + ' aa' },
                        { label: 'Edits', value: String(checkpoint.mutationCount) }
                      ].map(function(metric) {
                        return h("div", { key: metric.label, className: "rounded-lg border border-slate-200 bg-slate-50 px-1.5 py-2 text-center" },
                          h("dt", { className: "text-[0.4375rem] font-black uppercase tracking-wide text-slate-400" }, metric.label),
                          h("dd", { className: "mt-1 text-[0.625rem] font-black tabular-nums text-slate-800" }, metric.value)
                        );
                      })
                    ),
                    h("div", { className: "mt-2 flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-2 py-1.5" },
                      h("span", { className: "text-[0.5rem] font-black uppercase tracking-wide text-slate-400" }, "Latest effect"),
                      h("span", { className: "rounded-full border px-2 py-1 text-[0.5rem] font-black " + dnaCheckpointEffectTone(checkpoint.latestEffect) }, checkpoint.latestEffect)
                    ),
                    h("div", { className: "mt-auto pt-3" },
                      h("div", { className: "grid grid-cols-2 gap-1.5" },
                        h("button", { type: "button", onClick: function() { assignDnaExperimentCompareSlot(entry, 'A'); }, "aria-disabled": isA && !isB, className: "rounded-lg border px-2 py-2 text-[0.5625rem] font-black focus:outline-none focus:ring-2 focus:ring-indigo-400 disabled:cursor-default " + (isA ? "border-indigo-600 bg-indigo-600 text-white" : "border-indigo-200 bg-indigo-50 text-indigo-800 hover:bg-indigo-100"), "data-comparison-slot-action": "a", "aria-pressed": isA, "aria-label": (isA ? __alloAriaFill(__alloT('stem.dna.a11y_a_selected', 'A selected: {entryLabel}'), { entryLabel: entryLabel }) : __alloAriaFill(__alloT('stem.dna.a11y_use_as_a', 'Use as A: {entryLabel}'), { entryLabel: entryLabel })) }, isA ? "A selected" : "Use as A"),
                        h("button", { type: "button", onClick: function() { assignDnaExperimentCompareSlot(entry, 'B'); }, "aria-disabled": isB && !isA, className: "rounded-lg border px-2 py-2 text-[0.5625rem] font-black focus:outline-none focus:ring-2 focus:ring-fuchsia-400 disabled:cursor-default " + (isB ? "border-fuchsia-600 bg-fuchsia-600 text-white" : "border-fuchsia-200 bg-fuchsia-50 text-fuchsia-800 hover:bg-fuchsia-100"), "data-comparison-slot-action": "b", "aria-pressed": isB, "aria-label": (isB ? __alloAriaFill(__alloT('stem.dna.a11y_b_selected', 'B selected: {entryLabel}'), { entryLabel: entryLabel }) : __alloAriaFill(__alloT('stem.dna.a11y_use_as_b', 'Use as B: {entryLabel}'), { entryLabel: entryLabel })) }, isB ? "B selected" : "Use as B")
                      ),
                      h("button", { type: "button", onClick: function() { restoreDnaExperiment(entry); }, className: "mt-1.5 w-full rounded-lg border border-amber-300 bg-amber-50 px-2 py-2 text-[0.5625rem] font-black text-amber-900 hover:bg-amber-100 focus:outline-none focus:ring-2 focus:ring-amber-400", "aria-label": __alloAriaFill(__alloT('stem.dna.a11y_restore_checkpoint_to_the_active_dna_experiment', 'Restore checkpoint: {entryLabel} to the active DNA experiment'), { entryLabel: entryLabel }) }, "Restore checkpoint")
                    )
                  )
                );
              })
            ),
            h("div", { className: "mt-1 flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2.5 " + (experimentComparison ? "border-emerald-200 bg-emerald-50" : "border-indigo-200 bg-indigo-50"), "data-dna-comparison-readiness": true, "data-comparison-state": experimentComparison ? "ready" : compareLeft || compareRight ? "one-selected" : "empty", role: "group", "aria-label": __alloT('stem.dna.comparisonReadiness', 'Comparison readiness') },
              h("div", null,
                h("div", { className: "text-[0.625rem] font-black " + (experimentComparison ? "text-emerald-900" : "text-indigo-900") }, experimentComparison ? "Ready to compare" : compareLeft || compareRight ? "Choose two different checkpoints" : "Choose comparison A and B"),
                h("div", { className: "mt-0.5 text-[0.5625rem] leading-relaxed text-slate-600" }, experimentComparison ? dnaCheckpointLabel(compareLeft) + " \u2194 " + dnaCheckpointLabel(compareRight) : "Use the card buttons above or the selectors below.")
              ),
              h("div", { className: "flex items-center gap-1.5", role: "group", "aria-label": __alloT('stem.dna.a11y_comparison_slots', 'Comparison slots') },
                h("span", { className: "rounded-full px-2 py-1 text-[0.5rem] font-black " + (compareLeft ? "bg-indigo-600 text-white" : "border border-dashed border-indigo-300 bg-white text-indigo-600") }, compareLeft ? "A \u00b7 " + dnaCheckpointLabel(compareLeft) : "A \u00b7 empty"),
                h("span", { className: "rounded-full px-2 py-1 text-[0.5rem] font-black " + (compareRight ? "bg-fuchsia-600 text-white" : "border border-dashed border-fuchsia-300 bg-white text-fuchsia-600") }, compareRight ? "B \u00b7 " + dnaCheckpointLabel(compareRight) : "B \u00b7 empty")
              )
            )
          ),
          dnaExperimentHistory.length > 1 && h("section", { className: "rounded-xl border border-indigo-200 bg-indigo-50/60 p-3", "data-dna-experiment-compare": true, role: "region", "aria-labelledby": "dna-experiment-compare-title" },
            h("div", { className: "flex flex-wrap items-start justify-between gap-2" },
              h("div", null,
                h("h5", { id: "dna-experiment-compare-title", className: "text-[0.6875rem] font-black uppercase tracking-wide text-indigo-900" }, "Compare saved experiments"),
                h("p", { className: "mt-1 text-[0.625rem] leading-relaxed text-slate-600" }, "Choose two checkpoints to compare their DNA, codons, amino acids, and protein evidence.")
              ),
              h("span", { className: "rounded-full bg-white px-2 py-1 text-[0.625rem] font-bold text-indigo-800" }, "A ↔ B")
            ),
            h("div", { className: "mt-3 grid gap-2 sm:grid-cols-2" },
              h("label", { htmlFor: "dna-compare-a", className: "block text-[0.625rem] font-black uppercase tracking-wide text-indigo-800" },
                "Experiment A",
                h("select", { id: "dna-compare-a", value: dnaCompareLeftId, onChange: function(e) { assignDnaExperimentCompareSlot({ id: e.target.value }, 'A'); }, className: "mt-1 w-full rounded-md border border-indigo-500 bg-white px-2 py-2 text-[0.6875rem] font-bold text-slate-700", "aria-describedby": "dna-compare-help" },
                  h("option", { value: "" }, "Choose experiment A"),
                  dnaExperimentHistory.map(function(entry) { return h("option", { key: entry.id, value: entry.id, disabled: entry.id === dnaCompareRightId && entry.id !== dnaCompareLeftId }, dnaCheckpointLabel(entry)); })
                )
              ),
              h("label", { htmlFor: "dna-compare-b", className: "block text-[0.625rem] font-black uppercase tracking-wide text-indigo-800" },
                "Experiment B",
                h("select", { id: "dna-compare-b", value: dnaCompareRightId, onChange: function(e) { assignDnaExperimentCompareSlot({ id: e.target.value }, 'B'); }, className: "mt-1 w-full rounded-md border border-indigo-500 bg-white px-2 py-2 text-[0.6875rem] font-bold text-slate-700", "aria-describedby": "dna-compare-help" },
                  h("option", { value: "" }, "Choose experiment B"),
                  dnaExperimentHistory.map(function(entry) { return h("option", { key: entry.id, value: entry.id, disabled: entry.id === dnaCompareLeftId && entry.id !== dnaCompareRightId }, dnaCheckpointLabel(entry)); })
                )
              )
            ),
            h("p", { id: "dna-compare-help", className: "mt-2 text-xs text-slate-700" }, "Choose first saved experiment for A. Choose second saved experiment for B. A and B must be different checkpoints. A checkpoint already in the other slot is unavailable in this selector. To move it, use its card’s Use as A or Use as B button; that clears its previous slot. Your reflection stays saved."),
            experimentComparison
              ? h("div", { className: "mt-3 space-y-3", "data-dna-experiment-comparison-result": true },
                  h("div", { className: "rounded-lg border border-indigo-500 bg-white p-3 text-[0.6875rem] text-slate-700" },
                    h("span", { className: "font-black" }, "Difference summary: "),
                    experimentComparison.baseDifferences + " aligned base difference" + (experimentComparison.baseDifferences === 1 ? "" : "s") + (experimentComparison.firstDifference ? " · first difference at base " + experimentComparison.firstDifference : "")
                  ),
                  h("div", { className: "grid gap-3 md:grid-cols-2" },
                    [
                      { slot: "A", label: dnaCheckpointLabel(compareLeft), analysis: experimentComparison.left, tone: "border-slate-200" },
                      { slot: "B", label: dnaCheckpointLabel(compareRight), analysis: experimentComparison.right, tone: "border-indigo-200" }
                    ].map(function(view) {
                      return h("div", { key: view.slot, className: "rounded-lg border bg-white p-3 " + view.tone },
                        h("div", { className: "text-[0.625rem] font-black uppercase tracking-wide text-indigo-700" }, view.slot + " · " + view.label),
                        h("div", { className: "mt-2 break-all font-mono text-[0.625rem] text-slate-700" }, "DNA: " + view.analysis.sequence),
                        h("div", { className: "mt-1 break-all font-mono text-[0.625rem] text-slate-600" }, "mRNA: " + (view.analysis.mrna || "Not transcribed")),
                        h("div", { className: "mt-2 rounded-md bg-slate-50 p-2 text-[0.6875rem] text-slate-700" }, h("span", { className: "font-black" }, "Protein: "), proteinSignature(view.analysis.protein) || "Not translated")
                      );
                    })
                  ),
                  h("p", { id: "dna-comparison-table-help", className: "text-xs text-slate-700" }, "Focus the codon table and use Left or Right Arrow to scroll sideways. Changed rows are marked in words. Codon meanings are listed across each sequence; the protein summary follows translation start and stop signals."),
                  h("div", { id: "dna-comparison-table-scroll", tabIndex: 0, role: "region", "aria-labelledby": "dna-comparison-table-caption", "aria-describedby": "dna-comparison-table-help", className: "overflow-x-auto rounded-lg border border-indigo-500 bg-white" },
                    h("table", { className: "w-full min-w-[560px] text-left text-[0.625rem]", "aria-label": __alloT('stem.dna.a11y_saved_experiment_codon_comparison', 'Saved experiment codon comparison') },
                      h("caption", { id: "dna-comparison-table-caption", className: "p-2 text-left font-bold text-slate-800" }, "Saved experiment codon comparison: A = " + dnaCheckpointLabel(compareLeft) + "; B = " + dnaCheckpointLabel(compareRight)),
                      h("thead", null,
                        h("tr", { className: "border-b border-indigo-100 bg-indigo-50" },
                          h("th", { scope: "col", className: "px-2 py-2 font-black text-slate-700" }, "Codon"),
                          h("th", { scope: "col", className: "px-2 py-2 font-black text-slate-700" }, "A: " + dnaCheckpointLabel(compareLeft)),
                          h("th", { scope: "col", className: "px-2 py-2 font-black text-slate-700" }, "B: " + dnaCheckpointLabel(compareRight)),
                          h("th", { scope: "col", className: "px-2 py-2 font-black text-slate-700" }, "Amino acid A"),
                          h("th", { scope: "col", className: "px-2 py-2 font-black text-slate-700" }, "Amino acid B")
                        )
                      ),
                      h("tbody", null,
                        experimentComparison.codons.map(function(row) {
                          return h("tr", { key: row.index, className: row.changed ? "border-b border-indigo-100 bg-indigo-50/60" : "border-b border-slate-100" },
                            h("th", { scope: "row", className: "px-2 py-2 font-black text-slate-600" }, String(row.index) + (row.changed ? " (changed)" : "")),
                            h("td", { className: "px-2 py-2 font-mono text-slate-700" }, row.leftCodon),
                            h("td", { className: "px-2 py-2 font-mono font-black text-indigo-800" }, row.rightCodon),
                            h("td", { className: "px-2 py-2 text-slate-700" }, row.leftAA),
                            h("td", { className: "px-2 py-2 font-black text-indigo-800" }, row.rightAA)
                          );
                        })
                      )
                    )
                  ),
                  h("div", { className: "block rounded-lg border border-indigo-500 bg-white p-3" },
                    h("label", { htmlFor: "dna-comparison-reflection", className: "text-[0.625rem] font-black uppercase tracking-wide text-indigo-800" }, "Comparison reflection"),
                    h("p", { id: "dna-comparison-reflection-help", className: "mt-2 mb-0 text-xs text-slate-700" }, "Describe a difference, name the base or codon position, and connect it to the amino acid or protein evidence. Your reflection saves as you type; changing checkpoints keeps your text."),
                    h("textarea", { id: "dna-comparison-reflection", value: dnaCompareReflection, onChange: function(e) { upd('dnaCompareReflection', e.target.value); }, rows: 2, className: "mt-2 w-full resize-y rounded-md border border-slate-300 px-2 py-2 text-[0.6875rem] text-slate-700 outline-none focus:border-indigo-500", "aria-describedby": "dna-comparison-reflection-help", placeholder: t('stem.dna.what_changed_between_a_and_b_and_which_codon','What changed between A and B, and which codon or protein evidence supports your conclusion?') })
                  )
                )
              : h("p", { className: "mt-3 mb-0 rounded-lg border border-dashed border-indigo-200 bg-white/70 p-3 text-[0.6875rem] text-slate-600" }, "Choose two different saved experiments to open the side-by-side comparison.")
          ),
          (dnaAiAllowed || d.aiExplain) && h("div", { className: "mt-2" },
            dnaAiAllowed && h("button", { type: "button", onClick: function() {
              if (d.aiExplainLoading) return;
              if (!_dnaAiUsable()) return;
              if (dnaActiveCrisis) {
                updMulti({ aiExplain: _DNA_AI_PAUSED_NOTICE, aiExplainLoading: false });
                return;
              }
              var seqId = ++_dnaAiSeqRef.current.explain;
              updMulti({ aiExplainLoading: true, aiExplain: '' });
              var gradeCtx = gradeText('kindergarten (ages 5-7), very simple words', '3rd-5th grade (ages 8-10)', '6th-8th grade (ages 11-13), use scientific terms', '9th-12th grade (ages 14-18), use advanced biology terminology');
              var mutLog = (Array.isArray(d.mutationLog) ? d.mutationLog : []).slice(-3).map(function(m) { return m.type + (m.from ? ' ' + m.from : '') + (m.to ? '\u2192' + m.to : '') + ' at pos ' + (m.pos + 1); }).join('; ');
              var fencedDetails = fenceDnaStudentInput('DNA sequence: ' + dnaSeq + '. Protein: ' + fullProtein.map(function(p) { return p.aa; }).join('-') + '. Recent mutations: ' + (mutLog || 'none') + '.', 600);
              var prompt = 'You are a genetics teacher. Grade level: ' + gradeCtx + '. ' +
                'Student lab data: ' + fencedDetails + ' ' +
                'Explain in 3-4 sentences what this DNA codes for, how the mutations affected the protein, and whether the changes would be harmful/neutral/beneficial. Be engaging and educational.';
              var invoked = false;
              Promise.resolve().then(function() {
                if (!_dnaMountedRef.current || _dnaAiSeqRef.current.explain !== seqId) return;
                if (!_dnaAiUsable() || dnaActiveCrisis) {
                  updMulti({ aiExplain: dnaActiveCrisis ? _DNA_AI_PAUSED_NOTICE : 'AI explanation unavailable.', aiExplainLoading: false });
                  return;
                }
                invoked = true;
                return rawCallGemini(prompt, true, false, 0.7);
              }).then(function(resp) {
                if (!invoked || !_dnaMountedRef.current || _dnaAiSeqRef.current.explain !== seqId) return;
                updMulti({ aiExplain: typeof resp === 'string' && resp.trim() ? resp : 'Could not generate explanation.', aiExplainLoading: false });
              }).catch(function() {
                if (!_dnaMountedRef.current || _dnaAiSeqRef.current.explain !== seqId) return;
                updMulti({ aiExplain: 'AI explanation unavailable.', aiExplainLoading: false });
              });
            }, disabled: d.aiExplainLoading, className: "px-3 py-1.5 rounded-lg text-xs font-bold transition-all motion-reduce:transition-none " + (d.aiExplainLoading ? 'bg-purple-700 text-white cursor-wait' : 'bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white hover:from-purple-600 hover:to-fuchsia-600 shadow-md') }, d.aiExplainLoading ? '\u23F3 Analyzing...' : '\u2728 AI: Explain This DNA'),
            d.aiExplain && h("div", { className: "mt-2 p-3 bg-purple-50 rounded-xl border border-purple-200 text-xs text-purple-900 leading-relaxed" },
              h("span", { className: "text-[0.6875rem] font-bold text-purple-600 uppercase tracking-wider block mb-1" }, t('stem.dna.ai_analysis', "\uD83E\uDDE0 AI Analysis")),
              d.aiExplain
            )
          ),

          // ═══ WAVE 31 LAB 1: GENETIC CODE DEGENERACY & WOBBLE TOLERANCE LAB (non-default mutate tab) ═══
          (function() {
            var degCodon = _safeOwnGet(CODON_TABLE, typeof d.degCodon === 'string' ? d.degCodon : '', null) ? d.degCodon : 'CUU';
            var degIndex = Math.max(0, DNA_ALL_CODONS.indexOf(degCodon));
            var degAnalysis = analyzeCodonDegeneracy(degCodon);
            var codeSummary = geneticCodeDegeneracySummary();
            var degForecastId = typeof d.degForecastId === 'string' ? d.degForecastId : DEGENERACY_FORECASTS[0].id;
            var activeDegForecast = DEGENERACY_FORECASTS.filter(function(f) { return f.id === degForecastId; })[0] || DEGENERACY_FORECASTS[0];
            var degForecastMap = (d.degForecasts && typeof d.degForecasts === 'object' && !Array.isArray(d.degForecasts)) ? d.degForecasts : {};
            var activeDegRec = _safeOwnGet(degForecastMap, activeDegForecast.id, null) || { pick: '', revealed: false };
            var degPickedChoice = activeDegForecast.choices.filter(function(ch) { return ch.id === activeDegRec.pick; })[0] || null;
            var degCorrect = !!activeDegRec.revealed && activeDegRec.pick === activeDegForecast.correct;
            var degHideAnswer = !activeDegRec.revealed && activeDegForecast.codon === degAnalysis.codon;
            var degPresets = [
              { codon: 'CUU', label: 'CUU (Leu · 6-fold)' },
              { codon: 'UUU', label: 'UUU (Phe · 2-fold)' },
              { codon: 'UGG', label: 'UGG (Trp · 1-fold)' },
              { codon: 'AUG', label: 'AUG (Met · Start)' },
              { codon: 'CGU', label: 'CGU (Arg · 6-fold)' },
              { codon: 'UAA', label: 'UAA (Stop)' }
            ];
            function setDegForecastState(fid, patch) {
              if (!_isSafeKey(fid)) return;
              var cur = _safeOwnGet(degForecastMap, fid, null) || { pick: '', revealed: false };
              var nextMap = _safeCleanObj(degForecastMap);
              nextMap[fid] = _safeMerge(cur, patch);
              upd('degForecasts', nextMap);
            }
            function commitDegForecast() {
              if (!activeDegRec.pick || activeDegRec.revealed) return;
              var isRight = activeDegRec.pick === activeDegForecast.correct;
              var xpKey = 'degeneracy_forecast:' + activeDegForecast.id;
              var prevAttempts = (activeDegRec.attemptedByProfile && typeof activeDegRec.attemptedByProfile === 'object' && !Array.isArray(activeDegRec.attemptedByProfile)) ? activeDegRec.attemptedByProfile : {};
              var profKey = _isSafeKey(activeProfileId) ? activeProfileId : ('p_' + activeProfileId);
              var alreadyAttempted = !!_safeOwnGet(prevAttempts, profKey, false);
              var nextAttempts = _safeCleanObj(prevAttempts);
              nextAttempts[profKey] = true;
              var credited = false;
              if (isRight && !alreadyAttempted) {
                credited = awardDnaXP(xpKey, 15, 'Genetic code degeneracy forecast');
                if (typeof stemCelebrate === 'function') stemCelebrate();
              } else {
                consumeDnaXpEligibility(xpKey);
              }
              setDegForecastState(activeDegForecast.id, { revealed: true, xpAwardedOnReveal: credited, attemptedByProfile: nextAttempts });
            }
            var degSvgAria = __alloAriaFill(
              tr('stem.dna.deg_svg_aria', 'Codon {codon} ({aa}) point-mutation impact matrix: {silent} of 9 silent, {missense} missense, {nonsense} nonsense, {nonstop} nonstop. Position 3 wobble tolerance {wobble} percent.'),
              {
                codon: degAnalysis.codon,
                aa: degAnalysis.aa,
                silent: degAnalysis.silentCount,
                missense: degAnalysis.missenseCount,
                nonsense: degAnalysis.nonsenseCount,
                nonstop: degAnalysis.nonstopCount,
                wobble: degAnalysis.wobbleTolerancePct
              }
            );
            var catColor = { silent: '#10b981', missense: '#f59e0b', nonsense: '#ef4444', nonstop: '#06b6d4' };
            var catSym = { silent: 'S', missense: 'M', nonsense: '*', nonstop: 'R' };
            return h('section', {
              'data-dna-degeneracy-lab': 'true',
              role: 'region',
              'aria-labelledby': 'dna-degeneracy-heading',
              className: 'rounded-xl border-2 border-emerald-300 bg-white p-4 shadow-sm space-y-3'
            },
              h('details', { 'data-dna-degeneracy-details': 'true' },
                h('summary', { className: 'cursor-pointer text-sm font-black text-slate-900', style: { listStylePosition: 'inside' } },
                  h('span', { id: 'dna-degeneracy-heading', role: 'heading', 'aria-level': 4 }, tr('stem.dna.deg_heading', 'Genetic Code Degeneracy & Wobble Tolerance Lab')),
                  ' ',
                  h('span', { className: 'ml-1 rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-0.5 text-xs font-black text-emerald-900' }, degAnalysis.codon + ' → ' + degAnalysis.aa + ' (' + degAnalysis.degeneracyFold + '-fold)')
                ),
                h('div', { className: 'space-y-3 mt-2' },
                  h('div', null,
                    h('div', { className: 'text-[0.625rem] font-black uppercase tracking-wider text-emerald-800' }, tr('stem.dna.deg_kicker', 'Genetic code mathematics')),
                    h('p', { className: 'text-xs text-slate-700 mt-1 leading-relaxed' }, tr('stem.dna.deg_intro', 'Pick any of the 64 mRNA codons to sweep all 9 single-base point mutations. Compare synonymous wobble tolerance across positions 1, 2, and 3, plus transition versus transversion bias.'))
                  ),
              h('div', { className: 'flex flex-wrap gap-1.5', role: 'group', 'aria-label': tr('stem.dna.deg_presets_aria', 'Representative codon presets') },
                degPresets.map(function(pr) {
                  var active = pr.codon === degAnalysis.codon;
                  return h('button', {
                    key: pr.codon,
                    type: 'button',
                    'aria-pressed': active,
                    onClick: function() { upd('degCodon', pr.codon); },
                    className: 'rounded-lg border px-2.5 py-1.5 text-xs font-bold transition-colors motion-reduce:transition-none ' + (active ? 'border-emerald-700 bg-emerald-700 text-white' : 'border-slate-300 bg-slate-50 text-slate-800 hover:bg-emerald-50')
                  }, pr.label);
                })
              ),
              h('div', { className: 'grid gap-3 sm:grid-cols-2' },
                h('div', null,
                  h('label', { htmlFor: 'dna-degeneracy-codon-select', className: 'block text-xs font-bold text-slate-800 mb-1' }, tr('stem.dna.deg_select_label', 'Choose any mRNA codon (64 total)')),
                  h('select', {
                    id: 'dna-degeneracy-codon-select',
                    value: degAnalysis.codon,
                    onChange: function(e) { upd('degCodon', e.target.value); },
                    className: 'w-full min-h-[44px] rounded-lg border border-slate-500 bg-white px-2.5 py-2 text-xs font-mono font-bold text-slate-900'
                  },
                    DNA_ALL_CODONS.map(function(c) {
                      var aaCode = _safeOwnGet(CODON_TABLE, c, '?');
                      return h('option', { key: c, value: c }, c + ' — ' + aaCode + ' (' + ((_safeOwnGet(AA_PROPS, aaCode, null) || {}).full || aaCode) + ')');
                    })
                  )
                ),
                h('div', null,
                  h('div', { className: 'flex items-baseline justify-between gap-2 mb-1' },
                    h('label', { htmlFor: 'dna-degeneracy-codon-range', className: 'text-xs font-bold text-slate-800' }, tr('stem.dna.deg_range_label', 'Sweep codon table index')),
                    h('output', { htmlFor: 'dna-degeneracy-codon-range', 'aria-live': 'off', className: 'font-mono text-xs font-black text-emerald-800' }, '#' + (degIndex + 1) + '/64 · ' + degAnalysis.codon)
                  ),
                  h('input', {
                    id: 'dna-degeneracy-codon-range',
                    type: 'range',
                    min: 0,
                    max: DNA_ALL_CODONS.length - 1,
                    step: 1,
                    value: degIndex,
                    'aria-valuetext': degHideAnswer ? __alloAriaFill(tr('stem.dna.deg_range_vt_hidden_1129', 'Codon {codon} ({aa}). Its counts stay covered until you commit your forecast.'), { codon: degAnalysis.codon, aa: degAnalysis.aa }) : __alloAriaFill(
                      tr('stem.dna.deg_range_vt', 'Codon {codon} ({aa}), {silent} of 9 substitutions silent, position 3 wobble tolerance {wobble} percent'),
                      { codon: degAnalysis.codon, aa: degAnalysis.aa, silent: degAnalysis.silentCount, wobble: degAnalysis.wobbleTolerancePct }
                    ),
                    onChange: function(e) {
                      var idx = Math.max(0, Math.min(DNA_ALL_CODONS.length - 1, parseInt(e.target.value, 10) || 0));
                      upd('degCodon', DNA_ALL_CODONS[idx]);
                    },
                    className: 'w-full min-h-[44px] accent-emerald-700 cursor-pointer'
                  })
                )
              ),
              degHideAnswer ? h('div', { 'data-dna-deg-covered': 'true', role: 'note', className: 'rounded-xl border-2 border-dashed border-violet-500 bg-violet-50 p-4 text-xs leading-relaxed text-violet-950' },
                h('strong', null, tr('stem.dna.deg_cover_title_1129', 'Forecast first. ')),
                __alloAriaFill(tr('stem.dna.deg_cover_body_1129', 'The counts and the mutation matrix for {codon} stay covered until you commit your forecast below. Choose any other codon to explore its matrix now.'), { codon: degAnalysis.codon })
              ) : h('dl', { className: 'grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs' },
                [
                  { label: tr('stem.dna.deg_metric_silent', 'Synonymous (Silent)'), val: degAnalysis.silentCount + '/9 (' + degAnalysis.silentPct + '%)', sub: tr('stem.dna.deg_code_avg', 'Code avg: ') + codeSummary.silentPct + '%', tone: 'border-emerald-300 bg-emerald-50 text-emerald-900' },
                  { label: tr('stem.dna.deg_metric_missense', 'Missense'), val: degAnalysis.missenseCount + '/9 (' + degAnalysis.missensePct + '%)', sub: degAnalysis.conservativeMissense + ' conservative · ' + degAnalysis.radicalMissense + ' radical', tone: 'border-amber-300 bg-amber-50 text-amber-900' },
                  { label: degAnalysis.aa === 'Stop' ? tr('stem.dna.deg_metric_nonstop', 'Nonstop (Readthrough)') : tr('stem.dna.deg_metric_nonsense', 'Nonsense (Premature Stop)'), val: (degAnalysis.aa === 'Stop' ? degAnalysis.nonstopCount : degAnalysis.nonsenseCount) + '/9 (' + (degAnalysis.aa === 'Stop' ? degAnalysis.nonstopPct : degAnalysis.nonsensePct) + '%)', sub: tr('stem.dna.deg_syn_codons', 'Codons: ') + degAnalysis.synonymousCodons.join(', '), tone: 'border-rose-300 bg-rose-50 text-rose-900' },
                  { label: tr('stem.dna.deg_metric_titv', 'Transition vs Transversion'), val: 'Ti ' + degAnalysis.transitionSilent + '/3 (' + degAnalysis.transitionSilentPct + '%)', sub: 'Tv ' + degAnalysis.transversionSilent + '/6 (' + degAnalysis.transversionSilentPct + '%) silent · Pos 3: ' + degAnalysis.wobbleTolerancePct + '%', tone: 'border-indigo-300 bg-indigo-50 text-indigo-900' }
                ].map(function(card) {
                  return h('div', { key: card.label, className: 'rounded-lg border p-2.5 ' + card.tone },
                    h('dt', { className: 'text-[0.625rem] font-black uppercase tracking-wide' }, card.label),
                    h('dd', { className: 'm-0 mt-1 font-mono text-xs font-black' }, card.val),
                    h('dd', { className: 'm-0 mt-0.5 text-[0.625rem] font-medium' }, card.sub)
                  );
                })
              ),
              degHideAnswer ? null : h('div', { className: 'rounded-xl border border-slate-800 bg-slate-950 p-3' },
                h('svg', {
                  viewBox: '0 0 380 185',
                  width: '100%',
                  role: 'img',
                  'aria-label': degSvgAria,
                  className: 'block w-full h-auto'
                },
                  h('rect', { x: 0, y: 0, width: 380, height: 185, rx: 8, fill: '#0f172a' }),
                  h('text', { x: 14, y: 20, fill: '#e2e8f0', fontSize: 11, fontWeight: 800 }, 'Single-Base Point Mutation Matrix: ' + degAnalysis.codon + ' (' + degAnalysis.aaFull + ')'),
                  h('text', { x: 14, y: 34, fill: '#94a3b8', fontSize: 9 }, 'S = Silent (green) · M = Missense (amber) · * = Nonsense (red) · R = Nonstop (cyan)'),
                  degAnalysis.positions.map(function(posRow, pIdx) {
                    var rowY = 48 + pIdx * 42;
                    return h('g', { key: 'pos-' + posRow.position },
                      h('text', { x: 14, y: rowY + 18, fill: '#cbd5e1', fontSize: 10, fontWeight: 700 }, 'Pos ' + posRow.position + ' (' + posRow.origBase + ')'),
                      posRow.mutations.map(function(m, mIdx) {
                        var cellX = 82 + mIdx * 78;
                        var fillCol = _safeOwnGet(catColor, m.category, '#64748b');
                        var sym = _safeOwnGet(catSym, m.category, '?');
                        return h('g', { key: m.toCodon },
                          h('rect', { x: cellX, y: rowY, width: 72, height: 32, rx: 6, fill: '#1e293b', stroke: fillCol, strokeWidth: 1.8 }),
                          h('rect', { x: cellX + 4, y: rowY + 5, width: 14, height: 14, rx: 3, fill: fillCol }),
                          h('text', { x: cellX + 11, y: rowY + 15, fill: '#0f172a', fontSize: 9, fontWeight: 900, textAnchor: 'middle' }, sym),
                          h('text', { x: cellX + 23, y: rowY + 14, fill: '#f8fafc', fontSize: 9, fontWeight: 800, fontFamily: 'monospace' }, m.toCodon),
                          h('text', { x: cellX + 23, y: rowY + 26, fill: '#cbd5e1', fontSize: 8 }, m.toAA + ' · ' + (m.isTransition ? 'Ti' : 'Tv'))
                        );
                      }),
                      h('rect', { x: 320, y: rowY + 9, width: 48, height: 14, rx: 4, fill: '#1e293b', stroke: '#334155', strokeWidth: 1 }),
                      h('rect', { x: 320, y: rowY + 9, width: Math.round(48 * (posRow.silent / 3)), height: 14, rx: 4, fill: '#10b981' }),
                      h('text', { x: 344, y: rowY + 19, fill: '#f8fafc', fontSize: 8, fontWeight: 800, textAnchor: 'middle' }, posRow.silent + '/3 S')
                    );
                  }),
                  h('text', { x: 14, y: 178, fill: '#94a3b8', fontSize: 8.5 }, 'Whole-code sense baseline: Pos 1 = ' + codeSummary.byPosition[0].silentPct + '% silent · Pos 2 = ' + codeSummary.byPosition[1].silentPct + '% silent · Pos 3 = ' + codeSummary.byPosition[2].silentPct + '% silent')
                ),
                h('div', { className: 'sr-only' },
                  h('table', null,
                    h('caption', null, 'All 9 single-base substitutions of mRNA codon ' + degAnalysis.codon + ' (' + degAnalysis.aaFull + ')'),
                    h('thead', null,
                      h('tr', null,
                        h('th', { scope: 'col' }, 'Position'),
                        h('th', { scope: 'col' }, 'Substitution'),
                        h('th', { scope: 'col' }, 'Class'),
                        h('th', { scope: 'col' }, 'Mutated codon'),
                        h('th', { scope: 'col' }, 'Resulting amino acid'),
                        h('th', { scope: 'col' }, 'Effect')
                      )
                    ),
                    h('tbody', null,
                      degAnalysis.mutations.map(function(m) {
                        return h('tr', { key: m.toCodon + '-' + m.position },
                          h('td', null, String(m.position)),
                          h('td', null, m.fromBase + ' to ' + m.toBase),
                          h('td', null, m.isTransition ? 'Transition' : 'Transversion'),
                          h('td', null, m.toCodon),
                          h('td', null, m.toAA + ' (' + m.toFull + ')'),
                          h('td', null, m.category + (m.category === 'missense' ? (m.conservative ? ' conservative' : ' radical') : ''))
                        );
                      })
                    )
                  )
                )
              ),
              h('div', { 'data-dna-degeneracy-forecast': 'true', className: 'rounded-xl border border-violet-300 bg-violet-50/70 p-3 space-y-2.5' },
                h('div', { className: 'flex flex-wrap items-center justify-between gap-2' },
                  h('h5', { className: 'text-xs font-black text-violet-950 m-0' }, tr('stem.dna.deg_forecast_title', 'Forecast-before-Reveal: Wobble & Point-Mutation Reality Check')),
                  h('div', { className: 'flex flex-wrap gap-1', role: 'group', 'aria-label': tr('stem.dna.deg_forecast_cases_aria', 'Degeneracy forecast scenarios') },
                    DEGENERACY_FORECASTS.map(function(f, idx) {
                      var selected = f.id === activeDegForecast.id;
                      return h('button', {
                        key: f.id,
                        type: 'button',
                        'aria-pressed': selected,
                        onClick: function() { updMulti({ degForecastId: f.id, degCodon: f.codon }); },
                        className: 'rounded-md border px-2 py-1 text-[0.6875rem] font-bold ' + (selected ? 'border-violet-700 bg-violet-700 text-white' : 'border-violet-300 bg-white text-violet-900 hover:bg-violet-100')
                      }, 'Case ' + (idx + 1) + ' (' + f.codon + ')');
                    })
                  )
                ),
                h('fieldset', { disabled: !!activeDegRec.revealed, className: 'space-y-2' },
                  h('legend', { className: 'text-xs font-bold text-slate-900 mb-1' }, activeDegForecast.title),
                  h('p', { className: 'text-xs text-slate-700 m-0 leading-relaxed' }, activeDegForecast.prompt),
                  h('div', { className: 'space-y-1.5 mt-2' },
                    activeDegForecast.choices.map(function(ch) {
                      var checked = activeDegRec.pick === ch.id;
                      return h('label', {
                        key: ch.id,
                        className: 'flex items-start gap-2 rounded-lg border p-2.5 text-xs cursor-pointer ' + (checked ? 'border-violet-700 bg-white font-bold text-slate-900' : 'border-slate-300 bg-white/80 text-slate-800')
                      },
                        h('input', {
                          type: 'radio',
                          name: 'dna-deg-forecast-' + activeDegForecast.id,
                          value: ch.id,
                          checked: checked,
                          disabled: !!activeDegRec.revealed,
                          onChange: function() { setDegForecastState(activeDegForecast.id, { pick: ch.id }); },
                          className: 'mt-0.5 accent-violet-700'
                        }),
                        h('span', null, ch.label)
                      );
                    })
                  )
                ),
                h('div', { className: 'flex flex-wrap items-center gap-2' },
                  h('button', {
                    id: 'dna-deg-forecast-reveal',
                    type: 'button',
                    disabled: !activeDegRec.pick || !!activeDegRec.revealed,
                    onClick: commitDegForecast,
                    className: 'rounded-lg px-3 py-2 text-xs font-black ' + (!activeDegRec.pick || !!activeDegRec.revealed ? 'border border-slate-400 bg-slate-200 text-slate-700 cursor-not-allowed' : 'bg-violet-700 text-white hover:bg-violet-800')
                  }, activeDegRec.revealed ? tr('stem.dna.forecast_revealed', 'Forecast revealed') : tr('stem.dna.forecast_commit', 'Commit forecast & reveal (+15 XP if right)')),
                  activeDegRec.revealed && h('button', {
                    id: 'dna-deg-forecast-retry',
                    type: 'button',
                    onClick: function() { setDegForecastState(activeDegForecast.id, { pick: '', revealed: false, xpAwardedOnReveal: false }); },
                    className: 'rounded-lg border border-slate-500 bg-white px-3 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100'
                  }, tr('stem.dna.forecast_reset', 'Reset this case'))
                ),
                activeDegRec.revealed && h('div', {
                  role: 'status',
                  'aria-live': 'polite',
                  'aria-atomic': 'true',
                  className: 'rounded-lg border p-3 text-xs leading-relaxed ' + (degCorrect ? 'border-emerald-500 bg-emerald-50 text-emerald-950' : 'border-amber-500 bg-amber-50 text-amber-950')
                },
                  h('p', { className: 'font-black m-0 mb-1' }, degCorrect ? (activeDegRec.xpAwardedOnReveal ? 'Exact match (+15 XP credited once).' : 'Exact match (practice retry — 0 XP after prior reveal).') : 'Not quite — 0 XP for this forecast, and here is why:'),
                  !degCorrect && degPickedChoice && degPickedChoice.whyNot && h('p', { className: 'm-0 mb-1.5 font-bold' }, 'Why not your choice: ' + degPickedChoice.whyNot),
                  h('p', { className: 'm-0' }, activeDegForecast.explanation)
                )
              )
                )
              )
            );
          })(),

          // ═══ WAVE 31 LAB 3: DETERMINISTIC OFFLINE GENETICS COACH (non-default mutate tab) ═══
          (function() {
            var coachResult = offlineGeneticsCoach(dnaSeq, d.mutationLog, dnaCoachQuestion, gradeBand);
            var coachTopics = [
              { label: 'Wobble & silent', q: 'Why are some point mutations silent due to wobble degeneracy?' },
              { label: 'Frameshift indels', q: 'How does a frameshift insertion or deletion alter downstream codons?' },
              { label: 'Strand 3\'→5\'', q: 'How do coding, template 3\' to 5\', and mRNA strands relate?' },
              { label: 'Polarity & folding', q: 'How does amino acid polarity affect protein folding and sickle cell?' }
            ];
            return h('section', {
              'data-dna-offline-coach': 'true',
              role: 'region',
              'aria-labelledby': 'dna-offline-coach-heading',
              className: 'rounded-xl border-2 border-sky-300 bg-white p-4 shadow-sm space-y-3'
            },
              h('details', { 'data-dna-offline-coach-details': 'true' },
                h('summary', { className: 'cursor-pointer text-sm font-black text-slate-900', style: { listStylePosition: 'inside' } },
                  h('span', { id: 'dna-offline-coach-heading', role: 'heading', 'aria-level': 4 }, tr('stem.dna.coach_heading', 'Offline Genetics Coach')),
                  ' ',
                  h('span', { className: 'ml-1 rounded-full border border-sky-300 bg-sky-50 px-2.5 py-0.5 text-[0.6875rem] font-black text-sky-900' }, coachResult.coding53.length + ' bp · ' + coachResult.gcPct + '% GC · ' + coachResult.proteinLength + ' aa')
                ),
                h('div', { className: 'space-y-3 mt-2' },
                  h('div', { className: 'text-[0.625rem] font-black uppercase tracking-wider text-sky-800' }, tr('stem.dna.coach_kicker', 'Deterministic offline trace · no AI required')),
              h('div', { className: 'flex flex-wrap gap-1.5', role: 'group', 'aria-label': tr('stem.dna.coach_topics_aria', 'Offline genetics coach quick topics') },
                coachTopics.map(function(tp) {
                  return h('button', {
                    key: tp.label,
                    type: 'button',
                    onClick: function() { upd('dnaCoachQuestion', tp.q); },
                    className: 'rounded-lg border border-sky-300 bg-sky-50 px-2.5 py-1.5 text-xs font-bold text-sky-900 hover:bg-sky-100'
                  }, tp.label);
                })
              ),
              h('div', { className: 'space-y-1.5' },
                h('label', { htmlFor: 'dna-offline-coach-input', className: 'block text-xs font-bold text-slate-800' }, tr('stem.dna.coach_input_label', 'Ask about your live DNA sequence, mutation, or genetics concept')),
                h('p', { id: 'dna-offline-coach-help', className: 'text-[0.6875rem] text-slate-600 m-0' }, tr('stem.dna.coach_input_help', 'Runs deterministically offline from your active DNA sequence and mutation history.')),
                h('div', { className: 'flex flex-wrap gap-2' },
                  h('input', {
                    id: 'dna-offline-coach-input',
                    type: 'text',
                    value: dnaCoachQuestion,
                    'aria-describedby': 'dna-offline-coach-help',
                    placeholder: tr('stem.dna.coach_input_placeholder', 'e.g., Why did this substitution stay silent or shift polarity?'),
                    onChange: function(e) { upd('dnaCoachQuestion', e.target.value); },
                    className: 'flex-1 min-w-[200px] min-h-[44px] rounded-lg border border-slate-500 bg-white px-3 py-2 text-xs text-slate-900'
                  }),
                  dnaCoachQuestion && h('button', {
                    id: 'dna-offline-coach-clear',
                    type: 'button',
                    onClick: function() { upd('dnaCoachQuestion', ''); },
                    className: 'rounded-lg border border-slate-500 bg-slate-100 px-3 py-2 text-xs font-bold text-slate-800 hover:bg-slate-200'
                  }, tr('stem.dna.coach_clear', 'Clear'))
                )
              ),
              dnaActiveCrisis
                ? h('p', { 'data-dna-coach-paused': 'true', className: 'rounded-lg border border-slate-300 bg-slate-50 p-3 text-xs font-bold text-slate-800 m-0' }, _DNA_AI_PAUSED_NOTICE)
                : h('div', { 'data-dna-coach-output': 'true', className: 'rounded-lg border border-sky-200 bg-sky-50/60 p-3 space-y-1.5 text-xs text-slate-800 leading-relaxed' },
                    h('p', { className: 'm-0 font-mono text-[0.6875rem] break-all' }, h('strong', null, 'Coding 5\'→3\': '), coachResult.coding53),
                    h('p', { className: 'm-0 font-mono text-[0.6875rem] break-all' }, h('strong', null, 'Template 3\'→5\': '), coachResult.template35),
                    h('p', { className: 'm-0 font-mono text-[0.6875rem] break-all' }, h('strong', null, 'mRNA 5\'→3\': '), coachResult.mrna53),
                    h('p', { className: 'm-0' }, h('strong', null, 'Translated protein: '), coachResult.proteinChain + ' (' + coachResult.stopSummary + '; ' + coachResult.composition.nonpolar + ' nonpolar, ' + coachResult.composition.polar + ' polar, ' + coachResult.composition.charged + ' charged).'),
                    h('p', { className: 'm-0 font-bold text-slate-900' }, coachResult.mutationTrace),
                    h('p', { className: 'm-0 text-sky-950' }, coachResult.topicAdvice)
                  )
                )
              )
            );
          })()
        ),

        // ═══════════════════════════════════════════
        // CRISPR TAB
        // ═══════════════════════════════════════════
        tab === 'crispr' && h("div", { className: "space-y-4", id: "dna-workspace", role: "tabpanel", 'aria-labelledby': "dna-tab-crispr", "data-dna-workspace": "crispr", "data-dna-crispr": true },
          (function() {
            var currentStage = crisprPhase === 'design' ? 0 : crisprPhase === 'scanning' ? 1 : crisprPhase === 'cut' ? 2 : 3;
            return h("ol", { className: "grid grid-cols-2 sm:grid-cols-4 gap-2", 'aria-label': __alloT('stem.dna.a11y_crispr_editing_progress', 'CRISPR editing progress') },
              ['Design', 'Scan', 'Cut', 'Repair'].map(function(label, index) {
                var state = crisprPhase === 'done' || index < currentStage ? 'complete' : index === currentStage ? 'current' : 'upcoming';
                return h("li", { key: label, className: "min-w-0 rounded-lg border px-2 py-2 text-center " + (
                  state === 'complete' ? 'border-emerald-300 bg-emerald-50 text-emerald-800' :
                  state === 'current' ? 'border-violet-400 bg-violet-50 text-violet-800 shadow-sm' :
                  'border-slate-200 bg-white text-slate-500'
                ), 'aria-current': state === 'current' ? 'step' : undefined },
                  h("span", { "aria-hidden": "true", className: "block font-mono text-[0.625rem] font-black" }, state === 'complete' ? '\u2713' : '0' + (index + 1)),
                  h("span", { className: "mt-0.5 block text-[0.625rem] font-bold" }, label),
                  h("span", { className: "mt-1 block text-[0.625rem]" }, state === "complete" ? "Complete" : state === "current" ? "Current" : "Upcoming")
                );
              })
            );
          })(),
          dnaInstrumentFrame(
            "CRISPR Targeting Bay",
            "Guide RNA locks onto the PAM zone before Cas9 cuts and repairs.",
            "#ef4444",
            [
              { label: "Phase", value: crisprPhase, tone: "#ef4444" },
              { label: "PAM", value: pamSites.length, tone: "#8b5cf6" },
              { label: "Scan", value: crisprScanPos + "/" + (selectedPAMSite ? selectedPAMSite.cutSite : 0), tone: "#0ea5e9" }
            ],
            h("canvas", { ref: _crisprCanvasRef, className: "block w-full", style: { width: '100%', height: 280 }, id: 'dna-crispr-canvas', tabIndex: 0, role: "img", 'aria-label': __alloT('stem.dna.crisprModelLabel', 'CRISPR-Cas9 target and repair model'), 'aria-describedby': 'dna-crispr-description dna-crispr-target-readout' }),
            t('stem.dna.crispr_cas9_gene_editing_simulation', 'CRISPR-Cas9 gene editing simulation')
          ),

          h("section", { "data-dna-crispr-editor": true, "aria-labelledby": "dna-crispr-editor-title", className: "bg-gradient-to-br from-violet-50 to-blue-50 rounded-xl border-2 border-violet-200 p-4 space-y-3" },
            h("div", { className: "flex flex-wrap items-center gap-2 mb-1" },
              h("span", { "aria-hidden": "true", className: "text-lg" }, "\u2702\uFE0F"),
              h("h4", { id: "dna-crispr-editor-title", className: "text-sm font-bold text-violet-800" }, t('stem.dna.crispr_cas9_gene_editor', "CRISPR-Cas9 Gene Editor")),
              h("span", { className: "px-2 py-0.5 text-[0.6875rem] font-bold rounded-full " + (
                crisprPhase === 'design' ? 'bg-blue-200 text-blue-800' :
                crisprPhase === 'scanning' ? 'bg-amber-200 text-amber-800' + (crisprPaused || crisprAttemptStale ? '' : (reducedMotion ? '' : ' animate-pulse')) :
                crisprPhase === 'cut' ? 'bg-red-200 text-red-800' :
                crisprPhase === 'done' ? 'bg-emerald-200 text-emerald-800' : 'bg-slate-200 text-slate-600'
              ) }, crisprPhase === 'design' ? 'DESIGN' : crisprPhase === 'scanning' ? (crisprAttemptStale ? 'REVIEW TARGET' : crisprPaused ? 'PAUSED' : 'SCANNING...') : crisprPhase === 'cut' ? 'TARGET FOUND' : crisprPhase === 'done' ? 'EDIT COMPLETE' : crisprPhase.toUpperCase())
            ),
            h("p", { className: "text-xs text-slate-600 leading-relaxed" },
              gradeText(
                '\u2702\uFE0F CRISPR can guide a protein such as Cas9 to a chosen DNA region. Cutting and repair can change the sequence, but outcomes are not guaranteed and medical uses require careful testing.',
                '\u2702\uFE0F SpCas9 uses guide-RNA pairing plus an NGG PAM to recognize a target region. It usually cuts both strands about three bases before the PAM, and cellular repair determines the edit.',
                '\u2702\uFE0F SpCas9 typically pairs a 20-nt guide spacer with target DNA next to 5\u2032-NGG-3\u2032 and cuts about three bases upstream. End joining often yields indels; homology-directed repair can copy a donor template, but efficiencies and outcomes vary.',
                '\u2702\uFE0F In SpCas9, crRNA plus tracrRNA (or an sgRNA) targets a protospacer next to an NGG PAM. HNH and RuvC nuclease domains cleave opposite strands near three bases upstream. Repair distributions, on-target byproducts, and off-target activity must be measured rather than assumed away.'
              )
            ),

            h("h5", { id: "dna-crispr-stage-title", tabIndex: -1, className: "text-sm font-black text-violet-900" }, crisprStageLabel),
            h("p", { id: "dna-crispr-description", className: "text-xs text-slate-700" }, "Stage: " + crisprStageLabel + ". This model shows a six-base guide window; real SpCas9 spacers are typically 20 nucleotides. Scanning does not change the DNA. Repair applies the edit."),
            h("div", { id: "dna-crispr-target-readout", className: "rounded-lg border border-slate-500 bg-white p-3 text-[0.6875rem]" },
              h("p", { className: "text-slate-700" }, crisprTargetText),
              h("p", { className: "mt-1 font-mono text-blue-700" }, (crisprPhase === 'done' && crisprResult ? 'Original gRNA: ' + crisprResult.guideRNA : crisprGuideRNA ? 'gRNA: ' + crisprGuideRNA : 'No guide is selected.'))
            ),
            h("details", { id: "dna-crispr-sequence-details", className: "rounded-lg border border-slate-500 bg-white" },
              h("summary", { className: "cursor-pointer px-3 py-2 text-xs font-bold text-slate-800" }, "Read DNA and target details"),
              h("div", { className: "space-y-2 p-3 text-[0.6875rem] text-slate-700" },
                h("p", null, "Current coding DNA (5′ to 3′): ", h("span", { className: "font-mono" }, dnaSeq)),
                h("p", null, "Complementary strand (3′ to 5′): ", h("span", { className: "font-mono" }, complementStrand)),
                crisprPhase === 'scanning' && h("p", null, "Scan position: " + crisprScanPos + " of " + (selectedPAMSite ? selectedPAMSite.cutSite : 0) + ". " + (crisprPaused ? "Paused." : "Scanning.")),
                crisprPhase === 'done' && crisprResult && h("div", { "data-dna-crispr-result": true, className: "space-y-2" },
                  h("p", null, "Before repair: ", h("span", { className: "font-mono" }, crisprResult.before)),
                  h("p", null, "After repair: ", h("span", { className: "font-mono" }, crisprResult.after)),
                  h("p", null, "Original PAM: " + crisprResult.pam + " at pos " + (crisprResult.site.pamStart + 1) + ". " + crisprResult.desc),
                  crisprCanvasSite && h("p", { "data-dna-crispr-repaired-target": true }, "In the repaired DNA, the PAM begins at base " + (crisprCanvasSite.pamStart + 1) + "; the repair boundary is near base " + (crisprCanvasSite.cutSite + 1) + ".")
                )
              )
            ),
            h("p", { id: "dna-crispr-status", role: "status", "aria-live": "polite", "aria-atomic": "true", className: "text-xs font-bold leading-relaxed text-slate-700" }, crisprAttemptStale ? "The DNA or selected PAM changed after this scan began. Choose the target again before scanning or repairing. This scan has not changed your current DNA or edit history." : crisprFeedback),
            crisprAttemptStale && h("button", { id: "dna-crispr-restart", type: "button", onClick: restartCRISPRDesign, className: "rounded-lg border border-violet-700 bg-white px-3 py-2 text-xs font-bold text-violet-900" }, "Choose target again"),

            // Design phase
            crisprPhase === 'design' && h("div", { className: "space-y-2" },
              h("p", { id: "dna-crispr-pam-label", className: "text-[0.6875rem] font-bold text-slate-600 uppercase" }, t('stem.dna.step_1_select_pam_target_site', 'Step 1: Select PAM Target Site')),
              pamSites.length === 0 ? h("p", { className: "text-xs text-amber-800 bg-amber-50 p-2 rounded-lg" }, t('stem.dna.no_pam_sites_ngg_found_try_a_different', '\u26A0\uFE0F No forward-strand NGG sites with enough upstream sequence were found. Try a longer preset from Build.')) :
              h("div", { className: "space-y-1" },
                h("p", { className: "text-[0.6875rem] text-slate-600" }, pamSites.length + ' forward-strand PAM site(s) detected. The six-base guide window is schematic; real SpCas9 spacers are typically 20 nt:'),
                h("div", { className: "flex gap-1 flex-wrap", role: "group", "aria-labelledby": "dna-crispr-pam-label" },
                  pamSites.map(function(site, idx) {
                    return h("button", { type: "button", key: idx, 'data-dna-crispr-pam': idx, 'aria-describedby': 'dna-crispr-target-readout', 'aria-pressed': activePAM === idx, onClick: function() { upd('crisprTargetPAM', idx); },
                      className: "px-2 py-1 text-[0.6875rem] font-bold rounded-lg transition-all motion-reduce:transition-none " + (activePAM === idx ? 'bg-violet-600 text-white shadow-md' : 'transition-colors motion-reduce:transition-none bg-slate-100 text-slate-600 hover:bg-violet-50 active:scale-[0.97]')
                    }, 'Pos ' + (site.pamStart + 1) + ' (' + dnaSeq.substring(site.pamStart, site.pamStart + 3) + ')');
                  })
                ),
                h("button", { id: "dna-crispr-deploy", type: "button", "aria-describedby": "dna-crispr-description dna-crispr-target-readout", onClick: startCRISPRScan, disabled: !selectedPAMSite, className: "mt-2 px-4 py-2 text-sm font-bold rounded-xl transition-all motion-reduce:transition-none " + (selectedPAMSite ? 'transition-colors motion-reduce:transition-none bg-violet-600 text-white hover:bg-violet-700 shadow-md active:scale-[0.97]' : 'bg-slate-500 text-white cursor-not-allowed') }, t('stem.dna.deploy_cas9', '\uD83D\uDE80 Deploy Cas9'))
              )
            ),

            // Scanning phase: each control works with native keyboard activation.
            crisprPhase === 'scanning' && !crisprAttemptStale && h("div", { className: "space-y-3", "data-dna-crispr-scan-controls": true },
              h("p", { id: "dna-crispr-scan-help", className: "text-xs text-slate-700" }, "Pause to inspect the model. While paused, move one base at a time, or skip the scan animation to choose a repair. These controls do not change the DNA."),
              h("div", { className: "w-full rounded-full bg-slate-200 h-3", role: "progressbar", "aria-label": __alloT('stem.dna.cas9ScanProgress', 'Cas9 scan progress'), "aria-valuemin": 0, "aria-valuemax": selectedPAMSite.cutSite, "aria-valuenow": crisprScanPos, "aria-valuetext": (crisprPaused ? __alloAriaFill(__alloT('stem.dna.a11y_scan_position_of_paused', 'Scan position {crisprScanPos} of {cutSite}, paused'), { crisprScanPos: crisprScanPos, cutSite: selectedPAMSite.cutSite }) : __alloAriaFill(__alloT('stem.dna.a11y_scan_position_of_scanning', 'Scan position {crisprScanPos} of {cutSite}, scanning'), { crisprScanPos: crisprScanPos, cutSite: selectedPAMSite.cutSite })) },
                h("div", { className: "h-3 rounded-full bg-violet-700", style: { width: (crisprScanPos / selectedPAMSite.cutSite * 100) + '%' } })
              ),
              h("div", { className: "flex flex-wrap gap-2" },
                h("button", { id: "dna-crispr-pause", type: "button", onClick: toggleCRISPRScan, "aria-describedby": "dna-crispr-scan-help", className: "rounded-lg border border-violet-700 bg-white px-3 py-2 text-xs font-bold text-violet-900" }, crisprPaused ? "Resume scan" : "Pause scan"),
                h("button", { id: "dna-crispr-step", type: "button", "aria-disabled": !crisprPaused, tabIndex: crisprPaused ? 0 : -1, "aria-describedby": "dna-crispr-scan-help", onClick: function(event) { advanceCRISPRScan(event, false, false); }, className: "rounded-lg border border-violet-700 bg-white px-3 py-2 text-xs font-bold text-violet-900" }, "Step one base"),
                h("button", { id: "dna-crispr-skip", type: "button", onClick: function(event) { advanceCRISPRScan(event, true, false); }, className: "rounded-lg border border-violet-700 bg-white px-3 py-2 text-xs font-bold text-violet-900" }, "Skip scan animation")
              ),
              h("div", { className: "flex flex-wrap items-center gap-2", role: "group", 'aria-label': __alloT('stem.dna.a11y_crispr_scan_speed', 'CRISPR scan speed') },
                h("span", { className: "text-xs text-slate-600" }, 'Speed:'),
                [1, 2, 4].map(function(s) { return h("button", { type: "button", key: s, "data-dna-crispr-speed": s, 'aria-pressed': speed === s, onClick: function() { upd('speed', s); }, className: "rounded border border-violet-700 px-2 py-1 text-[0.6875rem] font-bold " + (speed === s ? 'bg-violet-700 text-white' : 'bg-white text-violet-900') }, s + 'x'); })
              )
            ),

            // Cut phase
            crisprPhase === 'cut' && !crisprAttemptStale && h("div", { className: "space-y-2" },
              h("p", { className: "text-xs font-bold text-red-700" }, t('stem.dna.double_strand_break_created_choose_rep', '\u2702\uFE0F Double-strand break created! Choose repair pathway:')),
              h("div", { className: "flex flex-wrap items-center gap-1", role: "group", 'aria-label': __alloT('stem.dna.a11y_choose_the_donor_template_base_for_the_hdr_mode', 'Choose the donor-template base for the HDR model') },
                h("span", { className: "text-[0.6875rem] font-bold text-slate-600 mr-1" }, "HDR donor base:"),
                ['A', 'T', 'G', 'C'].map(function(base) {
                  return h("button", {
                    type: "button",
                    key: base,
                    "data-dna-crispr-donor": base,
                    'aria-pressed': crisprDonorBase === base,
                    onClick: function() { upd('crisprDonorBase', base); },
                    className: "w-8 h-8 rounded-lg text-xs font-black border " + (crisprDonorBase === base ? "bg-emerald-700 text-white border-emerald-700" : "bg-white text-slate-700 border-slate-300")
                  }, base);
                })
              ),
              h("div", { className: "grid grid-cols-1 gap-2 sm:grid-cols-2" },
                h("button", { type: "button", id: 'dna-crispr-nhej', onClick: function(event) { applyCRISPRRepair('nhej', event); }, className: "p-3 rounded-xl border-2 border-amber-600 bg-amber-50 hover:bg-amber-100 transition-all motion-reduce:transition-none text-left active:scale-[0.97]" },
                  h("p", { className: "text-xs font-bold text-amber-700" }, t('stem.dna.nhej', '\uD83D\uDD27 NHEJ')),
                  h("p", { className: "text-[0.6875rem] text-amber-800 mt-0.5" }, t('stem.dna.non_homologous_end_joining', 'Non-Homologous End Joining')),
                  h("p", { className: "text-[0.6875rem] text-slate-600 mt-1" }, gradeText('Quick fix - might make mistakes!', 'Often rejoins the break with small insertions or deletions; this model applies a deletion.', 'Often produces a distribution of indels and is commonly used in knockout experiments; this model shows one deletion outcome.', 'Often produces a distribution of indels and is commonly used in knockout experiments; this model shows one deletion outcome.'))
                ),
                h("button", { type: "button", id: 'dna-crispr-hdr', onClick: function(event) { applyCRISPRRepair('hdr', event); }, className: "p-3 rounded-xl border-2 border-emerald-600 bg-emerald-50 hover:bg-emerald-100 transition-all motion-reduce:transition-none text-left active:scale-[0.97]" },
                  h("p", { className: "text-xs font-bold text-emerald-700" }, t('stem.dna.hdr', '\uD83E\uDDEC HDR')),
                  h("p", { className: "text-[0.6875rem] text-emerald-800 mt-0.5" }, t('stem.dna.homology_directed_repair', 'Homology-Directed Repair')),
                  h("p", { className: "text-[0.6875rem] text-slate-600 mt-1" }, gradeText('Careful fix - uses a template!', 'Template-directed editing can copy a supplied donor sequence; this model substitutes the selected base.', 'A donor template can support a desired knock-in, but repair efficiency and byproducts vary.', 'A donor template can support a desired change, but on-target byproducts and efficiency must be measured.'))
                )
              )
            ),

            // Done phase
            crisprPhase === 'done' && h("div", { className: "space-y-2" },
              h("p", { className: "text-xs font-bold text-emerald-800" }, '\u2705 Edit model complete. Repair: ' + (crisprRepairType === 'nhej' ? 'NHEJ' : 'HDR')),
              h("button", { type: "button", id: 'dna-crispr-new-edit', onClick: restartCRISPRDesign, className: "transition-colors motion-reduce:transition-none px-4 py-2 text-sm font-bold bg-violet-600 text-white rounded-xl hover:bg-violet-700 active:scale-[0.97]" }, t('stem.dna.new_edit', '\u21BA New Edit'))
            ),

            // Edit history
            crisprEditLog.length > 0 && h("div", { className: "mt-2 pt-2 border-t border-slate-200" },
              h("h5", { id: "dna-crispr-history-title", className: "text-[0.6875rem] font-bold text-slate-600 mb-1" }, t('stem.dna.crispr_edit_history', '\uD83D\uDCCB CRISPR Edit History:')),
              h("div", { id: "dna-crispr-history", tabIndex: 0, role: "region", "aria-labelledby": "dna-crispr-history-title", className: "space-y-1 max-h-32 overflow-y-auto rounded border border-slate-500 p-2" },
                h("ol", { className: "space-y-1" },
                crisprEditLog.map(function(e, i) {
                  return h("li", { key: i, className: "text-[0.6875rem] px-2 py-1 rounded bg-slate-50 text-slate-600" }, (e.type === 'NHEJ' ? '\uD83D\uDD27' : '\uD83E\uDDEC') + ' ' + e.desc);
                }))
              )
            )
          ),

          h("details", { className: "bg-white rounded-xl border border-slate-400 overflow-hidden" },
            h("summary", { className: "transition-colors motion-reduce:transition-none px-4 py-3 text-sm font-bold text-slate-700 cursor-pointer hover:bg-slate-50 active:scale-[0.97]" }, t('stem.dna.crispr_quick_reference', '\uD83D\uDCDA CRISPR Quick Reference')),
            h("div", { className: "p-3 text-[0.6875rem] text-slate-600 space-y-2" },
              h("div", null,
                h("p", { className: "font-bold text-slate-700" }, t('stem.dna.what_is_crispr', 'What is CRISPR?')),
                h("p", null, t('stem.dna.crispr_clustered_regularly_interspaced', 'CRISPR (Clustered Regularly Interspaced Short Palindromic Repeats) is a gene editing technology adapted from bacteria\'s immune defense.'))
              ),
              h("div", null,
                h("p", { className: "font-bold text-slate-700" }, t('stem.dna.key_components', 'Key Components:')),
                h("ul", { className: "list-disc ml-4 space-y-0.5" },
                  h("li", null, h("strong", null, 'Cas9'), t('stem.dna.the_molecular_scissors_endonuclease', ' - The molecular scissors (endonuclease)')),
                  h("li", null, h("strong", null, t('stem.dna.guide_rna', 'Guide RNA')), t('stem.dna.a_20nt_rna_that_directs_cas9_to_the_ta', ' - A ~20nt RNA that directs Cas9 to the target')),
                  h("li", null, h("strong", null, 'PAM'), t('stem.dna.protospacer_adjacent_motif_ngg_require', ' - Protospacer Adjacent Motif (NGG). Required for binding.'))
                )
              ),
              h("div", null,
                h("p", { className: "font-bold text-slate-700" }, 'Applications:'),
                h("p", null, t('stem.dna.gene_therapy_sickle_cell_casgevy_cance', 'Gene therapy (sickle cell \u2192 CASGEVY\u2122), cancer immunotherapy, crop engineering, disease models.'))
              )
            )
          ),

          // ═══ WAVE 31 LAB 2: HARDY-WEINBERG EQUILIBRIUM & SELECTION-DRIFT LAB (non-default crispr tab) ═══
          (function() {
            var hweParams = {
              p0: d.hweP0 == null ? 0.90 : d.hweP0,
              wAA: d.hweWAA == null ? 1.0 : d.hweWAA,
              wAa: d.hweWAa == null ? 1.0 : d.hweWAa,
              waa: d.hweWaa == null ? 0.5 : d.hweWaa,
              generations: d.hweGens == null ? 30 : d.hweGens,
              popSize: 10000
            };
            var hwe = simulateHardyWeinberg(hweParams);
            var hweForecastId = typeof d.hweForecastId === 'string' ? d.hweForecastId : HWE_FORECASTS[0].id;
            var activeHweForecast = HWE_FORECASTS.filter(function(f) { return f.id === hweForecastId; })[0] || HWE_FORECASTS[0];
            var hweForecastMap = (d.hweForecasts && typeof d.hweForecasts === 'object' && !Array.isArray(d.hweForecasts)) ? d.hweForecasts : {};
            var activeHweRec = _safeOwnGet(hweForecastMap, activeHweForecast.id, null) || { pick: '', revealed: false };
            var hwePickedChoice = activeHweForecast.choices.filter(function(ch) { return ch.id === activeHweRec.pick; })[0] || null;
            var hweCorrect = !!activeHweRec.revealed && activeHweRec.pick === activeHweForecast.correct;
            var hwePresets = [
              { id: 'hwe_eq', label: 'HWE Neutral (w=1/1/1)', p0: 0.70, wAA: 1.0, wAa: 1.0, waa: 1.0, gens: 30 },
              { id: 'lethal_rec', label: 'Lethal Recessive (q₀=0.05)', p0: 0.95, wAA: 1.0, wAa: 1.0, waa: 0.0, gens: 20 },
              { id: 'rare_carrier', label: 'Rare Carrier (q₀=0.01)', p0: 0.99, wAA: 1.0, wAa: 1.0, waa: 1.0, gens: 20 },
              { id: 'sickle_bal', label: 'Heterozygote Advantage', p0: 0.50, wAA: 0.85, wAa: 1.0, waa: 0.20, gens: 30 },
              { id: 'partial_sel', label: 'Partial Selection (w_aa=0.5)', p0: 0.90, wAA: 1.0, wAa: 1.0, waa: 0.50, gens: 30 }
            ];
            function setHweForecastState(fid, patch) {
              if (!_isSafeKey(fid)) return;
              var cur = _safeOwnGet(hweForecastMap, fid, null) || { pick: '', revealed: false };
              var nextMap = _safeCleanObj(hweForecastMap);
              nextMap[fid] = _safeMerge(cur, patch);
              upd('hweForecasts', nextMap);
            }
            function commitHweForecast() {
              if (!activeHweRec.pick || activeHweRec.revealed) return;
              var isRight = activeHweRec.pick === activeHweForecast.correct;
              var xpKey = 'hwe_forecast:' + activeHweForecast.id;
              var prevAttempts = (activeHweRec.attemptedByProfile && typeof activeHweRec.attemptedByProfile === 'object' && !Array.isArray(activeHweRec.attemptedByProfile)) ? activeHweRec.attemptedByProfile : {};
              var profKey = _isSafeKey(activeProfileId) ? activeProfileId : ('p_' + activeProfileId);
              var alreadyAttempted = !!_safeOwnGet(prevAttempts, profKey, false);
              var nextAttempts = _safeCleanObj(prevAttempts);
              nextAttempts[profKey] = true;
              var credited = false;
              if (isRight && !alreadyAttempted) {
                credited = awardDnaXP(xpKey, 15, 'Hardy-Weinberg selection forecast');
                if (typeof stemCelebrate === 'function') stemCelebrate();
              } else {
                consumeDnaXpEligibility(xpKey);
              }
              setHweForecastState(activeHweForecast.id, { revealed: true, xpAwardedOnReveal: credited, attemptedByProfile: nextAttempts });
            }
            var regimeLabelMap = {
              hwe: tr('stem.dna.hwe_regime_eq', 'Hardy-Weinberg Equilibrium (Δp = 0)'),
              balancing: tr('stem.dna.hwe_regime_bal', 'Balancing selection (overdominance)'),
              underdominance: tr('stem.dna.hwe_regime_under', 'Unstable threshold (underdominance)'),
              directional_A: tr('stem.dna.hwe_regime_dirA', 'Directional selection favoring A'),
              directional_a: tr('stem.dna.hwe_regime_dira', 'Directional selection favoring a')
            };
            var regimeLabel = _safeOwnGet(regimeLabelMap, hwe.regime, 'Selection dynamics');
            var chartLeft = 40, chartRight = 356, chartTop = 24, chartBottom = 148;
            var chartW = chartRight - chartLeft, chartH = chartBottom - chartTop;
            function gx(gen) { return chartLeft + (gen / Math.max(1, hwe.generations)) * chartW; }
            function gy(freq) { return chartBottom - Math.max(0, Math.min(1, freq)) * chartH; }
            var pPoints = hwe.trajectory.map(function(pt) { return gx(pt.gen).toFixed(1) + ',' + gy(pt.p).toFixed(1); }).join(' ');
            var qPoints = hwe.trajectory.map(function(pt) { return gx(pt.gen).toFixed(1) + ',' + gy(pt.q).toFixed(1); }).join(' ');
            var cPoints = hwe.trajectory.map(function(pt) { return gx(pt.gen).toFixed(1) + ',' + gy(pt.fAa).toFixed(1); }).join(' ');
            var sampleIndices = [0, Math.round(hwe.generations * 0.25), Math.round(hwe.generations * 0.5), Math.round(hwe.generations * 0.75), hwe.generations];
            var uniqueSamples = [];
            for (var si = 0; si < sampleIndices.length; si++) {
              if (uniqueSamples.indexOf(sampleIndices[si]) < 0 && hwe.trajectory[sampleIndices[si]]) uniqueSamples.push(sampleIndices[si]);
            }
            var hweSvgAria = __alloAriaFill(
              tr('stem.dna.hwe_svg_aria', 'Hardy-Weinberg allele frequency trajectory over {gens} generations: p starts at {p0} and ends at {pEnd}; q starts at {q0} and ends at {qEnd}; initial carrier-to-affected ratio {ratio} to 1.'),
              {
                gens: hwe.generations,
                p0: hwe.start.p.toFixed(3),
                pEnd: hwe.end.p.toFixed(3),
                q0: hwe.start.q.toFixed(3),
                qEnd: hwe.end.q.toFixed(3),
                ratio: hwe.start.carrierToAffected != null ? String(hwe.start.carrierToAffected) : tr('stem.dna.hwe_infinite', 'infinite')
              }
            );
            return h('section', {
              'data-dna-hwe-lab': 'true',
              role: 'region',
              'aria-labelledby': 'dna-hwe-heading',
              className: 'rounded-xl border-2 border-indigo-300 bg-white p-4 shadow-sm space-y-3'
            },
              h('details', { 'data-dna-hwe-details': 'true' },
                h('summary', { className: 'cursor-pointer text-sm font-black text-slate-900', style: { listStylePosition: 'inside' } },
                  h('span', { id: 'dna-hwe-heading', role: 'heading', 'aria-level': 4 }, tr('stem.dna.hwe_heading', 'Hardy-Weinberg Equilibrium & Selection-Drift Lab')),
                  ' ',
                  h('span', { className: 'ml-1 rounded-full border border-indigo-300 bg-indigo-50 px-2.5 py-0.5 text-[0.6875rem] font-black text-indigo-900' }, regimeLabel)
                ),
                h('div', { className: 'space-y-3 mt-2' },
                  h('div', null,
                    h('div', { className: 'text-[0.625rem] font-black uppercase tracking-wider text-indigo-800' }, tr('stem.dna.hwe_kicker', 'Population genetics & allele trajectories')),
                    h('p', { className: 'text-xs text-slate-700 mt-1 leading-relaxed' }, tr('stem.dna.hwe_intro', 'Explore genotype counts (p², 2pq, q²), rare-recessive carrier shielding (2pq/q² = 2p/q), and deterministic multi-generation selection Δp = pq[p(w_AA−w_Aa) + q(w_Aa−w_aa)] / w̄.'))
                  ),
              h('div', { className: 'flex flex-wrap gap-1.5', role: 'group', 'aria-label': tr('stem.dna.hwe_presets_aria', 'Population genetics scenario presets') },
                hwePresets.map(function(pr) {
                  return h('button', {
                    key: pr.id,
                    type: 'button',
                    onClick: function() { updMulti({ hweP0: pr.p0, hweWAA: pr.wAA, hweWAa: pr.wAa, hweWaa: pr.waa, hweGens: pr.gens }); },
                    className: 'rounded-lg border border-indigo-300 bg-indigo-50 px-2.5 py-1.5 text-xs font-bold text-indigo-950 hover:bg-indigo-100'
                  }, pr.label);
                })
              ),
              h('div', { className: 'grid gap-3 sm:grid-cols-2 lg:grid-cols-3' },
                h('div', null,
                  h('div', { className: 'flex items-baseline justify-between gap-2' },
                    h('label', { htmlFor: 'dna-hwe-p0', className: 'text-xs font-bold text-slate-800' }, tr('stem.dna.hwe_p0_label', 'Initial allele A frequency (p₀)')),
                    h('output', { htmlFor: 'dna-hwe-p0', 'aria-live': 'off', className: 'font-mono text-xs font-black text-indigo-800' }, 'p₀=' + hwe.p0.toFixed(2) + ' · q₀=' + hwe.q0.toFixed(2))
                  ),
                  h('input', {
                    id: 'dna-hwe-p0',
                    type: 'range',
                    min: 0.01,
                    max: 0.99,
                    step: 0.01,
                    value: hwe.p0,
                    'aria-valuetext': __alloAriaFill(
                      tr('stem.dna.hwe_p0_vt', 'Dominant allele frequency {p0}, recessive frequency {q0}, carrier to affected ratio {ratio} to 1'),
                      { p0: hwe.p0.toFixed(2), q0: hwe.q0.toFixed(2), ratio: hwe.start.carrierToAffected != null ? String(hwe.start.carrierToAffected) : tr('stem.dna.hwe_infinite', 'infinite') }
                    ),
                    onChange: function(e) { upd('hweP0', parseFloat(e.target.value)); },
                    className: 'w-full min-h-[44px] accent-indigo-700 cursor-pointer'
                  })
                ),
                h('div', null,
                  h('div', { className: 'flex items-baseline justify-between gap-2' },
                    h('label', { htmlFor: 'dna-hwe-wAA', className: 'text-xs font-bold text-slate-800' }, tr('stem.dna.hwe_wAA_label', 'Fitness w_AA (dominant homozygote)')),
                    h('output', { htmlFor: 'dna-hwe-wAA', 'aria-live': 'off', className: 'font-mono text-xs font-black text-indigo-800' }, hwe.wAA.toFixed(2))
                  ),
                  h('input', {
                    id: 'dna-hwe-wAA',
                    type: 'range',
                    min: 0,
                    max: 1,
                    step: 0.05,
                    value: hwe.wAA,
                    'aria-valuetext': __alloAriaFill(tr('stem.dna.hwe_wAA_vt', 'Fitness of AA genotype {val} out of 1.00'), { val: hwe.wAA.toFixed(2) }),
                    onChange: function(e) { upd('hweWAA', parseFloat(e.target.value)); },
                    className: 'w-full min-h-[44px] accent-indigo-700 cursor-pointer'
                  })
                ),
                h('div', null,
                  h('div', { className: 'flex items-baseline justify-between gap-2' },
                    h('label', { htmlFor: 'dna-hwe-wAa', className: 'text-xs font-bold text-slate-800' }, tr('stem.dna.hwe_wAa_label', 'Fitness w_Aa (heterozygote carrier)')),
                    h('output', { htmlFor: 'dna-hwe-wAa', 'aria-live': 'off', className: 'font-mono text-xs font-black text-indigo-800' }, hwe.wAa.toFixed(2))
                  ),
                  h('input', {
                    id: 'dna-hwe-wAa',
                    type: 'range',
                    min: 0,
                    max: 1,
                    step: 0.05,
                    value: hwe.wAa,
                    'aria-valuetext': __alloAriaFill(tr('stem.dna.hwe_wAa_vt', 'Fitness of Aa heterozygote carrier {val} out of 1.00'), { val: hwe.wAa.toFixed(2) }),
                    onChange: function(e) { upd('hweWAa', parseFloat(e.target.value)); },
                    className: 'w-full min-h-[44px] accent-indigo-700 cursor-pointer'
                  })
                ),
                h('div', null,
                  h('div', { className: 'flex items-baseline justify-between gap-2' },
                    h('label', { htmlFor: 'dna-hwe-waa', className: 'text-xs font-bold text-slate-800' }, tr('stem.dna.hwe_waa_label', 'Fitness w_aa (recessive homozygote)')),
                    h('output', { htmlFor: 'dna-hwe-waa', 'aria-live': 'off', className: 'font-mono text-xs font-black text-indigo-800' }, hwe.waa.toFixed(2))
                  ),
                  h('input', {
                    id: 'dna-hwe-waa',
                    type: 'range',
                    min: 0,
                    max: 1,
                    step: 0.05,
                    value: hwe.waa,
                    'aria-valuetext': __alloAriaFill(tr('stem.dna.hwe_waa_vt', 'Fitness of aa recessive homozygote {val} out of 1.00'), { val: hwe.waa.toFixed(2) }),
                    onChange: function(e) { upd('hweWaa', parseFloat(e.target.value)); },
                    className: 'w-full min-h-[44px] accent-indigo-700 cursor-pointer'
                  })
                ),
                h('div', null,
                  h('div', { className: 'flex items-baseline justify-between gap-2' },
                    h('label', { htmlFor: 'dna-hwe-gens', className: 'text-xs font-bold text-slate-800' }, tr('stem.dna.hwe_gens_label', 'Simulated generations')),
                    h('output', { htmlFor: 'dna-hwe-gens', 'aria-live': 'off', className: 'font-mono text-xs font-black text-indigo-800' }, hwe.generations + ' gen')
                  ),
                  h('input', {
                    id: 'dna-hwe-gens',
                    type: 'range',
                    min: 5,
                    max: 80,
                    step: 5,
                    value: hwe.generations,
                    'aria-valuetext': __alloAriaFill(tr('stem.dna.hwe_gens_vt', '{gens} generations simulated, final allele frequency p equals {pEnd}'), { gens: hwe.generations, pEnd: hwe.end.p.toFixed(3) }),
                    onChange: function(e) { upd('hweGens', parseInt(e.target.value, 10)); },
                    className: 'w-full min-h-[44px] accent-indigo-700 cursor-pointer'
                  })
                )
              ),
              h('dl', { className: 'grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs' },
                [
                  { label: 'Gen 0 Genotypes (N=10,000)', val: 'AA ' + hwe.start.nAA + ' · Aa ' + hwe.start.nAa + ' · aa ' + hwe.start.naa, sub: 'p²=' + (hwe.start.fAA * 100).toFixed(2) + '% · 2pq=' + (hwe.start.fAa * 100).toFixed(2) + '% · q²=' + (hwe.start.faa * 100).toFixed(2) + '%', tone: 'border-slate-300 bg-slate-50 text-slate-900' },
                  { label: 'Carrier : Affected (2pq/q²)', val: (hwe.start.carrierToAffected != null ? hwe.start.carrierToAffected + ' : 1' : '∞'), sub: '2p/q = ' + (hwe.start.carrierToAffected != null ? hwe.start.carrierToAffected : '∞') + ' carriers per aa', tone: 'border-indigo-300 bg-indigo-50 text-indigo-950' },
                  { label: 'Gen 0 Step (Δp₀ & w̄₀)', val: 'Δp₀ = ' + (hwe.start.dp >= 0 ? '+' : '') + hwe.start.dp.toFixed(4), sub: 'Mean fitness w̄₀ = ' + hwe.start.wBar.toFixed(4), tone: 'border-amber-300 bg-amber-50 text-amber-950' },
                  { label: 'After ' + hwe.generations + ' Generations', val: 'p=' + hwe.end.p.toFixed(4) + ' · q=' + hwe.end.q.toFixed(4), sub: hwe.lethalClosedFormQ != null ? ('Exact q_t=q₀/(1+t·q₀) = ' + hwe.lethalClosedFormQ.toFixed(4)) : (hwe.equilibriumP != null && hwe.regime === 'balancing' ? ('Equilibrium p* = ' + hwe.equilibriumP.toFixed(3)) : ('Total Δp = ' + (hwe.deltaPTotal >= 0 ? '+' : '') + hwe.deltaPTotal.toFixed(4))), tone: 'border-emerald-300 bg-emerald-50 text-emerald-950' }
                ].map(function(card) {
                  return h('div', { key: card.label, className: 'rounded-lg border p-2.5 ' + card.tone },
                    h('dt', { className: 'text-[0.625rem] font-black uppercase tracking-wide' }, card.label),
                    h('dd', { className: 'm-0 mt-1 font-mono text-xs font-black' }, card.val),
                    h('dd', { className: 'm-0 mt-0.5 text-[0.625rem] font-medium' }, card.sub)
                  );
                })
              ),
              h('div', { className: 'rounded-xl border border-slate-800 bg-slate-950 p-3' },
                h('svg', {
                  viewBox: '0 0 380 185',
                  width: '100%',
                  role: 'img',
                  'aria-label': hweSvgAria,
                  className: 'block w-full h-auto'
                },
                  h('rect', { x: 0, y: 0, width: 380, height: 185, rx: 8, fill: '#0f172a' }),
                  h('text', { x: 40, y: 16, fill: '#e2e8f0', fontSize: 10.5, fontWeight: 800 }, 'Allele & Carrier Trajectories (0 → ' + hwe.generations + ' generations)'),
                  [0, 0.25, 0.5, 0.75, 1.0].map(function(tick) {
                    var yPos = gy(tick);
                    return h('g', { key: 'yt-' + tick },
                      h('line', { x1: chartLeft, y1: yPos, x2: chartRight, y2: yPos, stroke: '#1e293b', strokeWidth: 1 }),
                      h('text', { x: chartLeft - 6, y: yPos + 3, fill: '#94a3b8', fontSize: 8.5, textAnchor: 'end' }, tick.toFixed(2))
                    );
                  }),
                  h('line', { x1: chartLeft, y1: chartBottom, x2: chartRight, y2: chartBottom, stroke: '#64748b', strokeWidth: 1.2 }),
                  h('line', { x1: chartLeft, y1: chartTop, x2: chartLeft, y2: chartBottom, stroke: '#64748b', strokeWidth: 1.2 }),
                  hwe.regime === 'balancing' && hwe.equilibriumP != null && h('line', { x1: chartLeft, y1: gy(hwe.equilibriumP), x2: chartRight, y2: gy(hwe.equilibriumP), stroke: '#fbbf24', strokeWidth: 1.2, strokeDasharray: '4 3' }),
                  h('polyline', { fill: 'none', stroke: '#34d399', strokeWidth: 2.2, points: pPoints }),
                  h('polyline', { fill: 'none', stroke: '#fb7185', strokeWidth: 2.2, points: qPoints }),
                  h('polyline', { fill: 'none', stroke: '#818cf8', strokeWidth: 1.8, strokeDasharray: '4 3', points: cPoints }),
                  h('circle', { cx: gx(hwe.generations), cy: gy(hwe.end.p), r: 3.5, fill: '#34d399' }),
                  h('circle', { cx: gx(hwe.generations), cy: gy(hwe.end.q), r: 3.5, fill: '#fb7185' }),
                  h('text', { x: chartLeft, y: 162, fill: '#94a3b8', fontSize: 8.5 }, 'Gen 0'),
                  h('text', { x: (chartLeft + chartRight) / 2, y: 162, fill: '#94a3b8', fontSize: 8.5, textAnchor: 'middle' }, 'Gen ' + Math.round(hwe.generations / 2)),
                  h('text', { x: chartRight, y: 162, fill: '#94a3b8', fontSize: 8.5, textAnchor: 'end' }, 'Gen ' + hwe.generations),
                  h('text', { x: 40, y: 178, fill: '#34d399', fontSize: 8.5, fontWeight: 700 }, '— p (A)'),
                  h('text', { x: 105, y: 178, fill: '#fb7185', fontSize: 8.5, fontWeight: 700 }, '— q (a)'),
                  h('text', { x: 170, y: 178, fill: '#818cf8', fontSize: 8.5, fontWeight: 700 }, '-- 2pq (Carriers Aa)'),
                  hwe.regime === 'balancing' && hwe.equilibriumP != null && h('text', { x: 286, y: 178, fill: '#fbbf24', fontSize: 8.5, fontWeight: 700 }, '··· p*=' + hwe.equilibriumP.toFixed(2))
                ),
                h('div', { className: 'sr-only' },
                  h('table', { style: { background: '#0f172a', color: '#f8fafc' } },
                    h('caption', { style: { background: '#0f172a', color: '#f8fafc' } }, 'Hardy-Weinberg and selection trajectory table over ' + hwe.generations + ' generations'),
                    h('thead', null,
                      h('tr', null,
                        h('th', { scope: 'col' }, 'Generation'),
                        h('th', { scope: 'col' }, 'p (A)'),
                        h('th', { scope: 'col' }, 'q (a)'),
                        h('th', { scope: 'col' }, 'AA (p²)'),
                        h('th', { scope: 'col' }, 'Carriers Aa (2pq)'),
                        h('th', { scope: 'col' }, 'Affected aa (q²)'),
                        h('th', { scope: 'col' }, 'Delta p')
                      )
                    ),
                    h('tbody', null,
                      uniqueSamples.map(function(idx) {
                        var pt = hwe.trajectory[idx];
                        return h('tr', { key: 'hwe-row-' + pt.gen },
                          h('td', null, String(pt.gen)),
                          h('td', null, pt.p.toFixed(4)),
                          h('td', null, pt.q.toFixed(4)),
                          h('td', null, (pt.fAA * 100).toFixed(2) + '%'),
                          h('td', null, (pt.fAa * 100).toFixed(2) + '%'),
                          h('td', null, (pt.faa * 100).toFixed(2) + '%'),
                          h('td', null, pt.dp.toFixed(5))
                        );
                      })
                    )
                  )
                )
              ),
              h('div', { 'data-dna-hwe-forecast': 'true', className: 'rounded-xl border border-indigo-300 bg-indigo-50/70 p-3 space-y-2.5' },
                h('div', { className: 'flex flex-wrap items-center justify-between gap-2' },
                  h('h5', { className: 'text-xs font-black text-indigo-950 m-0' }, tr('stem.dna.hwe_forecast_title', 'Forecast-before-Reveal: Selection & Rare-Recessive Carrier Check')),
                  h('div', { className: 'flex flex-wrap gap-1', role: 'group', 'aria-label': tr('stem.dna.hwe_forecast_cases_aria', 'Hardy-Weinberg forecast scenarios') },
                    HWE_FORECASTS.map(function(f, idx) {
                      var selected = f.id === activeHweForecast.id;
                      return h('button', {
                        key: f.id,
                        type: 'button',
                        'aria-pressed': selected,
                        onClick: function() {
                          updMulti({
                            hweForecastId: f.id,
                            hweP0: f.preset.p0,
                            hweWAA: f.preset.wAA,
                            hweWAa: f.preset.wAa,
                            hweWaa: f.preset.waa,
                            hweGens: f.preset.generations
                          });
                        },
                        className: 'rounded-md border px-2 py-1 text-[0.6875rem] font-bold ' + (selected ? 'border-indigo-700 bg-indigo-700 text-white' : 'border-indigo-300 bg-white text-indigo-900 hover:bg-indigo-100')
                      }, 'Scenario ' + (idx + 1));
                    })
                  )
                ),
                h('fieldset', { disabled: !!activeHweRec.revealed, className: 'space-y-2' },
                  h('legend', { className: 'text-xs font-bold text-slate-900 mb-1' }, activeHweForecast.title),
                  h('p', { className: 'text-xs text-slate-700 m-0 leading-relaxed' }, activeHweForecast.prompt),
                  h('div', { className: 'space-y-1.5 mt-2' },
                    activeHweForecast.choices.map(function(ch) {
                      var checked = activeHweRec.pick === ch.id;
                      return h('label', {
                        key: ch.id,
                        className: 'flex items-start gap-2 rounded-lg border p-2.5 text-xs cursor-pointer ' + (checked ? 'border-indigo-700 bg-white font-bold text-slate-900' : 'border-slate-300 bg-white/80 text-slate-800')
                      },
                        h('input', {
                          type: 'radio',
                          name: 'dna-hwe-forecast-' + activeHweForecast.id,
                          value: ch.id,
                          checked: checked,
                          disabled: !!activeHweRec.revealed,
                          onChange: function() { setHweForecastState(activeHweForecast.id, { pick: ch.id }); },
                          className: 'mt-0.5 accent-indigo-700'
                        }),
                        h('span', null, ch.label)
                      );
                    })
                  )
                ),
                h('div', { className: 'flex flex-wrap items-center gap-2' },
                  h('button', {
                    id: 'dna-hwe-forecast-reveal',
                    type: 'button',
                    disabled: !activeHweRec.pick || !!activeHweRec.revealed,
                    onClick: commitHweForecast,
                    className: 'rounded-lg px-3 py-2 text-xs font-black ' + (!activeHweRec.pick || !!activeHweRec.revealed ? 'border border-slate-400 bg-slate-200 text-slate-700 cursor-not-allowed' : 'bg-indigo-700 text-white hover:bg-indigo-800')
                  }, activeHweRec.revealed ? tr('stem.dna.forecast_revealed', 'Forecast revealed') : tr('stem.dna.forecast_commit', 'Commit forecast & reveal (+15 XP if right)')),
                  activeHweRec.revealed && h('button', {
                    id: 'dna-hwe-forecast-retry',
                    type: 'button',
                    onClick: function() { setHweForecastState(activeHweForecast.id, { pick: '', revealed: false, xpAwardedOnReveal: false }); },
                    className: 'rounded-lg border border-slate-500 bg-white px-3 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100'
                  }, tr('stem.dna.forecast_reset', 'Reset this case'))
                ),
                activeHweRec.revealed && h('div', {
                  role: 'status',
                  'aria-live': 'polite',
                  'aria-atomic': 'true',
                  className: 'rounded-lg border p-3 text-xs leading-relaxed ' + (hweCorrect ? 'border-emerald-500 bg-emerald-50 text-emerald-950' : 'border-amber-500 bg-amber-50 text-amber-950')
                },
                  h('p', { className: 'font-black m-0 mb-1' }, hweCorrect ? (activeHweRec.xpAwardedOnReveal ? 'Exact match (+15 XP credited once).' : 'Exact match (practice retry — 0 XP after prior reveal).') : 'Not quite — 0 XP for this forecast, and here is why:'),
                  !hweCorrect && hwePickedChoice && hwePickedChoice.whyNot && h('p', { className: 'm-0 mb-1.5 font-bold' }, 'Why not your choice: ' + hwePickedChoice.whyNot),
                  h('p', { className: 'm-0' }, activeHweForecast.explanation)
                )
              )
                )
              )
            );
          })()
        ),

        // ═══════════════════════════════════════════
        // PROTEIN TAB
        // ═══════════════════════════════════════════
        tab === 'protein' && h("div", { className: "space-y-4", id: "dna-workspace", role: "tabpanel", 'aria-labelledby': "dna-tab-protein", "data-dna-workspace": "protein" },
          h("div", { className: "bg-white rounded-xl border border-slate-400 p-4" },
            h("div", { className: "flex items-center justify-between mb-3" },
              h("h4", { className: "text-sm font-bold text-slate-700" }, "\uD83E\uDDEA Protein - " + fullProtein.length + " amino acids"),
              fullProtein.length > 0 && h("span", { className: "text-[0.6875rem] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full" },
                Math.round(fullProtein.filter(function(p) { return (AA_PROPS[p.aa] || {}).type === 'nonpolar'; }).length / Math.max(1, fullProtein.length) * 100) + '% hydrophobic'
              )
            ),
            fullProtein.length > 0 ? h("div", { className: "space-y-3" },
              h("div", { className: "flex flex-wrap gap-1.5 p-3 bg-gradient-to-br from-slate-50 to-indigo-50 rounded-xl border border-slate-100" },
                fullProtein.map(function(p, idx) { var pr = AA_PROPS[p.aa] || { color: '#888', full: p.aa, abbr: '?', type: '?' };
                  return h("div", { key: idx, className: "flex flex-col items-center gap-0.5 p-1.5 rounded-lg min-w-[44px] hover:scale-105 transition-transform motion-reduce:transition-none cursor-default", title: pr.full + ' (' + p.codon + ') - ' + pr.type },
                    h("span", { className: "w-7 h-7 rounded-full flex items-center justify-center text-[0.6875rem] font-black text-white shadow-sm", style: { background: pr.color } }, pr.abbr),
                    h("span", { className: "text-[0.6875rem] font-bold text-slate-600" }, p.aa),
                    h("span", { className: "text-[0.6875rem] text-slate-600 font-mono" }, p.codon),
                    idx < fullProtein.length - 1 && p.aa !== 'Stop' ? h("span", { className: "text-[0.6875rem] text-slate-600" }, '\u2500') : null
                  );
                })
              ),
              h("div", { className: "grid grid-cols-2 gap-2 mt-2" },
                h("div", { className: "bg-amber-50 rounded-lg p-2 border border-amber-100" },
                  h("p", { className: "text-[0.6875rem] font-bold text-amber-700 uppercase" }, t('stem.dna.nonpolar_hydrophobic', 'Nonpolar (Hydrophobic)')),
                  h("p", { className: "text-sm font-black text-amber-600" }, fullProtein.filter(function(p) { return (AA_PROPS[p.aa] || {}).type === 'nonpolar'; }).length),
                  h("p", { className: "text-[0.6875rem] text-amber-700" }, t('stem.dna.ala_val_leu_ile_pro_phe_trp_met_gly', 'Ala, Val, Leu, Ile, Pro, Phe, Trp, Met, Gly'))
                ),
                h("div", { className: "bg-blue-50 rounded-lg p-2 border border-blue-100" },
                  h("p", { className: "text-[0.6875rem] font-bold text-blue-700 uppercase" }, t('stem.dna.polar_hydrophilic', 'Polar (Hydrophilic)')),
                  h("p", { className: "text-sm font-black text-blue-600" }, fullProtein.filter(function(p) { return (AA_PROPS[p.aa] || {}).type === 'polar'; }).length),
                  h("p", { className: "text-[0.6875rem] text-blue-700" }, t('stem.dna.ser_thr_cys_tyr_asn_gln', 'Ser, Thr, Cys, Tyr, Asn, Gln'))
                ),
                h("div", { className: "bg-red-50 rounded-lg p-2 border border-red-100" },
                  h("p", { className: "text-[0.6875rem] font-bold text-red-700 uppercase" }, t('stem.dna.positively_charged', 'Positively Charged')),
                  h("p", { className: "text-sm font-black text-red-600" }, fullProtein.filter(function(p) { return (AA_PROPS[p.aa] || {}).type === 'positive'; }).length),
                  h("p", { className: "text-[0.6875rem] text-red-700" }, t('stem.dna.arg_lys_his', 'Arg, Lys, His'))
                ),
                h("div", { className: "bg-purple-50 rounded-lg p-2 border border-purple-100" },
                  h("p", { className: "text-[0.6875rem] font-bold text-purple-700 uppercase" }, t('stem.dna.negatively_charged', 'Negatively Charged')),
                  h("p", { className: "text-sm font-black text-purple-600" }, fullProtein.filter(function(p) { return (AA_PROPS[p.aa] || {}).type === 'negative'; }).length),
                  h("p", { className: "text-[0.6875rem] text-purple-700" }, t('stem.dna.asp_glu', 'Asp, Glu'))
                )
              ),
              h("div", { className: "bg-slate-50 rounded-lg p-2 border border-slate-400 mt-1" },
                h("p", { className: "text-[0.6875rem] font-bold text-slate-600" }, '\u2696\uFE0F Estimated MW: ~' + (fullProtein.length * 110) + ' Da (' + (fullProtein.length * 110 / 1000).toFixed(1) + ' kDa) | Seq: ' + fullProtein.filter(function(p) { return p.aa !== 'Stop'; }).map(function(p) { return (AA_PROPS[p.aa] || {}).abbr || '?'; }).join(''))
              ),
              h("div", { className: "flex gap-3 text-[0.6875rem] text-slate-600 pt-2 border-t flex-wrap" },
                [{ t: 'nonpolar', c: '#f59e0b', l: 'Nonpolar' }, { t: 'polar', c: '#3b82f6', l: 'Polar' }, { t: 'positive', c: '#ef4444', l: 'Positive (+)' }, { t: 'negative', c: '#a855f7', l: 'Negative (\u2212)' }].map(function(lg) { return h("span", { key: lg.t, className: "flex items-center gap-1" }, h("span", { className: "w-3 h-3 rounded-full", style: { background: lg.c } }), lg.l); })
              ),
              (dnaAiAllowed || d.aiProtein) && h("div", { className: "pt-2 border-t border-slate-100" },
                dnaAiAllowed && h("button", { type: "button", onClick: function() {
                  if (d.aiProteinLoading) return;
                  if (!_dnaAiUsable()) return;
                  if (dnaActiveCrisis) {
                    updMulti({ aiProtein: _DNA_AI_PAUSED_NOTICE, aiProteinLoading: false });
                    return;
                  }
                  var seqId = ++_dnaAiSeqRef.current.protein;
                  upd('aiProteinLoading', true);
                  var gradeCtx = gradeText('kindergarten, very simple', '3rd-5th grade', '6th-8th grade, scientific terms', '9th-12th grade, advanced biochemistry');
                  var seq = fullProtein.filter(function(p) { return p.aa !== 'Stop'; }).map(function(p) { return p.aa; }).join('-');
                  var prompt = 'You are a biochemistry teacher. Grade: ' + gradeCtx + '. Protein sequence: ' + fenceDnaStudentInput(seq, 400) + '. Amino acid count: ' + fullProtein.length + '. Analyze this protein in 3-4 sentences: predict likely function, cellular location, and any notable patterns. Be educational and engaging.';
                  var invoked = false;
                  Promise.resolve().then(function() {
                    if (!_dnaMountedRef.current || _dnaAiSeqRef.current.protein !== seqId) return;
                    if (!_dnaAiUsable() || dnaActiveCrisis) {
                      updMulti({ aiProtein: dnaActiveCrisis ? _DNA_AI_PAUSED_NOTICE : 'AI unavailable.', aiProteinLoading: false });
                      return;
                    }
                    invoked = true;
                    return rawCallGemini(prompt, true, false, 0.7);
                  }).then(function(r) {
                    if (!invoked || !_dnaMountedRef.current || _dnaAiSeqRef.current.protein !== seqId) return;
                    updMulti({ aiProtein: typeof r === 'string' && r.trim() ? r : 'Analysis unavailable.', aiProteinLoading: false });
                    checkBadge('proteinSci');
                  }).catch(function() {
                    if (!_dnaMountedRef.current || _dnaAiSeqRef.current.protein !== seqId) return;
                    updMulti({ aiProtein: 'AI unavailable.', aiProteinLoading: false });
                  });
                }, disabled: d.aiProteinLoading, className: "px-3 py-1.5 rounded-lg text-xs font-bold transition-all motion-reduce:transition-none " + (d.aiProteinLoading ? 'bg-purple-700 text-white cursor-wait' : 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-600 hover:to-purple-600 shadow-md') }, d.aiProteinLoading ? '\u23F3 Analyzing...' : '\u2728 AI: Analyze Protein'),
                d.aiProtein && h("div", { className: "mt-2 p-3 bg-indigo-50 rounded-xl border border-indigo-200 text-xs text-indigo-900 leading-relaxed" },
                  h("span", { className: "text-[0.6875rem] font-bold text-indigo-600 uppercase tracking-wider block mb-1" }, t('stem.dna.protein_analysis', '\uD83E\uDDE0 Protein Analysis')),
                  d.aiProtein
                )
              )
            ) : h("div", { className: "text-center py-8 text-slate-200" }, h("div", { className: "text-4xl mb-2" }, "\uD83E\uDDEA"), h("p", null, t('stem.dna.run_transcription_and_translation_firs', "Run Transcription and Translation first!")))
          ),
          h("details", { className: "bg-white rounded-xl border border-slate-400 overflow-hidden" },
            h("summary", { className: "transition-colors motion-reduce:transition-none px-4 py-3 text-sm font-bold text-slate-700 cursor-pointer hover:bg-slate-50 active:scale-[0.97]" }, t('stem.dna.genetic_disorders_reference', '\uD83E\uDDA0 Genetic Disorders Reference')),
            h("div", { className: "p-3 space-y-2 max-h-60 overflow-y-auto", tabIndex: 0, role: 'region', 'aria-label': __alloT('stem.dna.a11y_genetic_disorders_reference_list', 'Genetic disorders reference list') },
              GENETIC_DISORDERS.map(function(dis) {
                return h("div", { key: dis.name, className: "p-2 bg-slate-50 rounded-lg" },
                  h("div", { className: "flex items-center gap-2" },
                    h("span", { className: "text-xs font-bold text-slate-700" }, dis.name),
                    h("span", { className: "px-1.5 py-0.5 bg-rose-100 text-rose-700 text-[0.6875rem] font-bold rounded-full" }, dis.type)
                  ),
                  h("p", { className: "text-[0.6875rem] text-slate-600 mt-0.5" }, 'Gene: ' + dis.gene + ' | Mutation: ' + dis.mutation),
                  h("p", { className: "text-[0.6875rem] text-slate-600 mt-0.5" }, dis.effect)
                );
              })
            )
          ),

          // \u2550\u2550\u2550 MUTATION EFFECT SLEUTH (net-new mini-game) \u2550\u2550\u2550
          // 10 mutation vignettes. Player picks the effect type from 5 options
          // (silent / missense / nonsense / frameshift / in-frame indel). Tests the
          // AP Bio canonical concept that mutation TYPE matters more than mutation
          // existence - silent mutations don't change protein, frameshifts are
          // usually catastrophic, missense varies by which AA changes.
          (function() {
            var MS_TYPES = [
              { id: 'silent',     label: t('stem.dna.silent', 'Silent'),           color: '#22c55e', icon: '\uD83E\uDD2D', def: 'Codon changes but encodes the same amino acid (wobble, mostly 3rd position). No protein change.' },
              { id: 'missense',   label: t('stem.dna.missense', 'Missense'),         color: '#f59e0b', icon: '\uD83D\uDD04', def: 'Codon changes to a different amino acid. Effect ranges from harmless (conservative) to catastrophic (e.g., sickle cell).' },
              { id: 'nonsense',   label: t('stem.dna.nonsense', 'Nonsense'),         color: '#dc2626', icon: '\uD83D\uDED1', def: 'Sense codon changes to STOP. Protein is truncated - usually nonfunctional.' },
              { id: 'frameshift', label: t('stem.dna.frameshift', 'Frameshift'),       color: '#7c3aed', icon: '\u21AA\uFE0F',  def: 'Insertion or deletion NOT divisible by 3. Reading frame shifts; downstream protein is garbage. Usually catastrophic.' },
              { id: 'inframe',    label: t('stem.dna.in_frame_indel', 'In-frame indel'),   color: '#0ea5e9', icon: '\u2795', def: 'Insertion or deletion that IS divisible by 3. Adds or removes whole amino acids; rest of protein is unchanged.' }
            ];
            var msLabelInk = { silent: '#166534', missense: '#92400e', nonsense: '#991b1b', frameshift: '#5b21b6', inframe: '#075985' };
            var MS_VIGNETTES = [
              { id: 1, before: 'ATG GCC TTC TAA',  after: 'ATG GCC TTT TAA',          change: 'TTC \u2192 TTT (3rd-position C\u2192T)',
                aaBefore: 'Met-Ala-Phe-stop', aaAfter: 'Met-Ala-Phe-stop', correct: 'silent',
                why: 'Both TTC and TTT encode phenylalanine - the 3rd-position change is wobble and produces no protein change. Common at the 3rd codon position because of the genetic code\'s redundancy there.' },
              { id: 2, before: 'ATG GAG GTG TAA', after: 'ATG GTG GTG TAA',           change: 'GAG \u2192 GTG (2nd-position A\u2192T)',
                aaBefore: 'Met-Glu-Val-stop', aaAfter: 'Met-Val-Val-stop', correct: 'missense',
                why: 'Glutamate \u2192 Valine. This is the actual sickle-cell hemoglobin mutation (HbS). Single AA swap radically changes hemoglobin folding under low O\u2082. Missense effect depends entirely on which AA changes to which.' },
              { id: 3, before: 'ATG CAG GCC TAA', after: 'ATG TAG GCC TAA',           change: 'CAG \u2192 TAG (1st-position C\u2192T)',
                aaBefore: 'Met-Gln-Ala-stop', aaAfter: 'Met-STOP', correct: 'nonsense',
                why: 'Glutamine \u2192 STOP. Protein is truncated immediately after Met. CAG\u2192TAG (and CGA\u2192TGA, TGG\u2192TGA, TGG\u2192TAG) are the most common nonsense mutations - single base flip from a sense codon to a stop.' },
              { id: 4, before: 'ATG GCC TTC GGG TAA', after: 'ATG GCC GTT CGG GTA A',  change: 'Single G inserted between codons 2 and 3',
                aaBefore: 'Met-Ala-Phe-Gly-stop', aaAfter: 'Met-Ala-Val-Arg-Val-...', correct: 'frameshift',
                why: 'Inserting one base shifts the reading frame for everything downstream. Every codon past the insertion is a different triplet - usually creating a premature stop within ~20 codons. Frameshifts almost always destroy protein function.' },
              { id: 5, before: 'ATG GCC TTC TAA', after: 'ATG GCC GGG TTC TAA',       change: 'GGG (3 bases) inserted between codons 2 and 3',
                aaBefore: 'Met-Ala-Phe-stop', aaAfter: 'Met-Ala-Gly-Phe-stop', correct: 'inframe',
                why: 'Inserting 3 bases keeps the reading frame intact. One extra glycine added between Ala and Phe. The rest of the protein is unchanged - effect depends on whether the new AA disrupts folding. Often less severe than frameshift.' },
              { id: 6, before: 'ATG CCG GCC TAA', after: 'ATG CCA GCC TAA',           change: 'CCG \u2192 CCA (3rd-position G\u2192A)',
                aaBefore: 'Met-Pro-Ala-stop', aaAfter: 'Met-Pro-Ala-stop', correct: 'silent',
                why: 'Both CCG and CCA encode proline. All four CC_ codons code for proline - the 3rd position is fully wobble for proline. Silent mutations are common in coding sequences and one reason synonymous-substitution rates are used in molecular evolution.' },
              { id: 7, before: 'ATG TGG GCC TAA', after: 'ATG TGA GCC TAA',           change: 'TGG \u2192 TGA (3rd-position G\u2192A)',
                aaBefore: 'Met-Trp-Ala-stop', aaAfter: 'Met-STOP', correct: 'nonsense',
                why: 'Tryptophan \u2192 STOP. TGG is the only Trp codon, and a single 3rd-position G\u2192A change makes it a stop. This is one reason Trp residues are often essential - they are fragile in the genetic code.' },
              { id: 8, before: 'ATG GCC TTC GGG TAA', after: 'ATG GCC TTC GGA',       change: 'Last base of stop codon deleted',
                aaBefore: 'Met-Ala-Phe-Gly-stop', aaAfter: 'Met-Ala-Phe-Gly-...', correct: 'frameshift',
                why: 'Deleting one base causes a frameshift. The stop codon is destroyed; ribosome reads through into UTR until it hits the next in-frame stop somewhere downstream. The extended protein is usually misfolded.' },
              { id: 9, before: 'ATG TTC GGG GCC TAA', after: 'ATG GCC TAA',           change: 'TTC GGG (6 bases, 2 codons) deleted in-frame',
                aaBefore: 'Met-Phe-Gly-Ala-stop', aaAfter: 'Met-Ala-stop', correct: 'inframe',
                why: 'Deleting 6 bases (2 codons) keeps the reading frame intact. Phe and Gly are removed; Ala remains. Classic example: cystic fibrosis \u0394F508 is a 3-base deletion that removes one phenylalanine - in-frame, but breaks CFTR folding.' },
              { id: 10, before: 'ATG AAA GCC TAA', after: 'ATG AGA GCC TAA',          change: 'AAA \u2192 AGA (2nd-position A\u2192G)',
                aaBefore: 'Met-Lys-Ala-stop', aaAfter: 'Met-Arg-Ala-stop', correct: 'missense',
                why: 'Lysine \u2192 Arginine. Both are basic, positively-charged AAs - chemically very similar. This is a CONSERVATIVE missense. Often has minimal protein-function impact, unlike radical missense (e.g., Glu\u2192Val in #2).' }
            ];
            var msIdx = d.msIdx == null ? -1 : d.msIdx;
            var msSeed = d.msSeed || 1;
            var msAnswered = !!d.msAnswered;
            var msPick = d.msPick;
            var msScore = d.msScore || 0;
            var msRounds = d.msRounds || 0;
            var msStreak = d.msStreak || 0;
            var msBest = d.msBest || 0;
            var msShown = d.msShown || [];
            var msOpen = !!d.msOpen;
            function startMs() {
              dnaMsPickLockRef.current = false;
              dnaMsFocusRef.current = 'dna-ms-vignette';
              var pool = [];
              for (var i = 0; i < MS_VIGNETTES.length; i++) if (msShown.indexOf(i) < 0) pool.push(i);
              if (pool.length === 0) { pool = []; for (var j = 0; j < MS_VIGNETTES.length; j++) pool.push(j); msShown = []; }
              var seedNext = ((msSeed * 16807 + 11) % 2147483647) || 7;
              var pick = pool[seedNext % pool.length];
              upd('msSeed', seedNext);
              upd('msIdx', pick);
              upd('msAnswered', false);
              upd('msPick', null);
              upd('msShown', msShown.concat([pick]));
            }
            function pickMs(typeId) {
              if (msAnswered || dnaMsPickLockRef.current) return;
              dnaMsPickLockRef.current = true;
              var v = MS_VIGNETTES[msIdx];
              var correct = typeId === v.correct;
              var newScore = msScore + (correct ? 1 : 0);
              var newStreak = correct ? (msStreak + 1) : 0;
              var newBest = Math.max(msBest, newStreak);
              upd('msAnswered', true);
              upd('msPick', typeId);
              upd('msScore', newScore);
              upd('msRounds', msRounds + 1);
              upd('msStreak', newStreak);
              upd('msBest', newBest);
            }
            return h("div", { "data-dna-mutation-sleuth": true, className: "bg-gradient-to-br from-violet-50 to-fuchsia-50 rounded-xl border-2 border-violet-300 p-4" },
              h("div", { className: "flex items-center justify-between mb-2 flex-wrap gap-2" },
                h("div", { className: "flex items-center gap-2" },
                  h("span", { style: { fontSize: 22 }, "aria-hidden": "true" }, '\uD83D\uDD75\uFE0F'),
                  h("div", null,
                    h("div", { className: "text-sm font-black text-violet-800" }, t('stem.dna.mutation_effect_sleuth', 'Mutation Effect Sleuth')),
                    h("div", { className: "text-[0.6875rem] text-slate-600 italic" }, t('stem.dna.predict_the_effect_type_from_5_options', 'Predict the effect type from 5 options.'))
                  )
                ),
                h("button", {
                  id: 'dna-ms-toggle', type: 'button', 'aria-expanded': msOpen,
                  'aria-controls': msOpen ? 'dna-ms-panel' : undefined,
                  onClick: function() { upd('msOpen', !msOpen); },
                  className: "transition-colors motion-reduce:transition-none px-3 py-1 rounded-lg bg-violet-200 text-violet-800 text-[0.6875rem] font-bold hover:bg-violet-300 active:scale-[0.97]"
                }, msOpen ? 'Hide \u25B4' : 'Play \u2192')
              ),
              msOpen && h("div", { id: "dna-ms-panel" }, msIdx < 0
                ? h("div", { className: "text-center py-3" },
                    h("p", { className: "text-[0.6875rem] text-slate-700 leading-relaxed mb-3" },
                      t('stem.dna.10_mutation_vignettes_each_shows_a_sho', '10 mutation vignettes. Each shows a short before/after DNA sequence with the change highlighted. Pick the effect type - silent, missense, nonsense, frameshift, or in-frame indel. Coaching after each pick names what makes this effect more likely than the others.')),
                    h("button", {
                      id: 'dna-ms-start', type: 'button', onClick: startMs,
                      className: "transition-colors motion-reduce:transition-none px-4 py-2 rounded-lg bg-violet-600 text-white text-[0.6875rem] font-bold hover:bg-violet-700 active:scale-[0.97]"
                    }, t('stem.dna.start_vignette_1_of_10', '\uD83D\uDD75\uFE0F Start - vignette 1 of 10'))
                  )
                : (function() {
                    var v = MS_VIGNETTES[msIdx];
                    var pickedCorrect = msAnswered && msPick === v.correct;
                    var pct = msRounds > 0 ? Math.round((msScore / msRounds) * 100) : 0;
                    var allDone = msShown.length >= MS_VIGNETTES.length && msAnswered;
                    return h("div", null,
                      h("div", { className: "flex items-center flex-wrap gap-3 mb-3 text-[0.6875rem] text-slate-600" },
                        h("span", null, t('stem.dna.vignette', 'Vignette '), h('strong', { className: "text-slate-800" }, msShown.length)),
                        h("span", null, t('stem.dna.score', 'Score '), h('strong', { className: "text-emerald-700" }, msScore + ' / ' + msRounds)),
                        msRounds > 0 && h("span", null, t('stem.dna.accuracy', 'Accuracy '), h('strong', { className: "text-cyan-700" }, pct + '%')),
                        h("span", null, t('stem.dna.streak', 'Streak '), h('strong', { className: "text-amber-700" }, msStreak)),
                        h("span", null, t('stem.dna.best', 'Best '), h('strong', { className: "text-fuchsia-700" }, msBest))
                      ),
                      h("div", { className: "bg-white rounded-lg p-3 border border-violet-500 mb-2" },
                        h("h3", { id: 'dna-ms-vignette', tabIndex: -1, className: "text-[0.625rem] font-bold text-violet-700 uppercase tracking-wider mb-1" }, 'Vignette ' + msShown.length + ' of ' + MS_VIGNETTES.length),
                        h("div", { className: "font-mono text-[0.75rem] text-slate-700 mb-1" },
                          h('span', { className: "text-slate-500" }, 'Before:  '),
                          h('span', { className: "text-emerald-700 font-bold" }, v.before)
                        ),
                        h("div", { className: "font-mono text-[0.75rem] text-slate-700 mb-1" },
                          h('span', { className: "text-slate-500" }, 'After:   '),
                          h('span', { className: "text-rose-700 font-bold" }, v.after)
                        ),
                        h("div", { className: "text-[0.6875rem] text-slate-700 italic mt-1" }, 'Change: ' + v.change),
                        msAnswered && h("div", { className: "mt-2 pt-2 border-t border-violet-100 text-[0.6875rem] text-slate-700 font-mono" },
                          h('div', null, h('span', { className: 'text-slate-500' }, t('stem.dna.aa_before', 'AA before: ')), v.aaBefore),
                          h('div', null, h('span', { className: 'text-slate-500' }, t('stem.dna.aa_after', 'AA after:  ')), v.aaAfter)
                        )
                      ),
                      h("div", { className: "grid grid-cols-2 sm:grid-cols-3 gap-2", "data-dna-ms-answers": true, role: 'group', 'aria-label': t('stem.dna.pick_the_mutation_effect_type', 'Pick the mutation effect type') },
                        MS_TYPES.map(function(mt) {
                          var picked = msAnswered && msPick === mt.id;
                          var isRight = msAnswered && mt.id === v.correct;
                          var bg, border, color;
                          if (msAnswered) {
                            if (isRight) { bg = '#ecfdf5'; border = '#22c55e'; color = '#166534'; }
                            else if (picked) { bg = '#fef2f2'; border = '#ef4444'; color = '#991b1b'; }
                            else { bg = '#f8fafc'; border = '#cbd5e1'; color = '#64748b'; }
                          } else {
                            bg = mt.color + '15'; border = msLabelInk[mt.id]; color = '#1e293b';
                          }
                          return h('button', {
                            key: mt.id, type: 'button', 'data-dna-ms-answer': mt.id,
                            'aria-labelledby': 'dna-ms-label-' + mt.id,
                            'aria-describedby': 'dna-ms-definition-' + mt.id + (msAnswered ? ' dna-ms-feedback' : ''),
                            'aria-disabled': msAnswered,
                            onClick: function() { pickMs(mt.id); },
                            style: { padding: '10px 10px', borderRadius: 8, background: bg, color: color, border: '2px solid ' + border, cursor: msAnswered ? 'default' : 'pointer', textAlign: 'left', fontSize: 11, fontWeight: 700, transition: 'all 0.15s', minHeight: 64 }
                          },
                            h('div', { style: { display: 'flex', alignItems: 'center', gap: 5, marginBottom: 3 } },
                              h('span', { style: { fontSize: 14 }, 'aria-hidden': 'true' }, mt.icon),
                              h('span', { id: 'dna-ms-label-' + mt.id, style: { color: msAnswered ? color : msLabelInk[mt.id], fontSize: 12, fontWeight: 800 } }, mt.label)
                            ),
                            h('div', { id: 'dna-ms-definition-' + mt.id, style: { fontSize: 10, fontWeight: 500, lineHeight: 1.4, color: msAnswered ? color : '#475569' } }, mt.def),
                            msAnswered && (picked || isRight) && h('div', { className: 'mt-1 text-[0.625rem] font-black' },
                              picked && isRight ? 'Your answer - correct' : picked ? 'Your answer' : 'Correct answer')
                          );
                        })
                      ),
                      h("p", { id: 'dna-ms-feedback', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true',
                        className: msAnswered ? 'mt-3 text-[0.75rem] font-bold' : 'm-0', style: { color: pickedCorrect ? '#166534' : '#991b1b' } },
                        msAnswered ? (pickedCorrect ? 'Correct - ' : 'The effect is ') + MS_TYPES.filter(function(x) { return x.id === v.correct; })[0].label
                          + (!pickedCorrect && msPick ? ' (you picked ' + MS_TYPES.filter(function(x) { return x.id === msPick; })[0].label + ').' : '.') : ''),
                      msAnswered && h("div", {
                        className: "mt-3 p-3 rounded-lg",
                        style: {
                          background: pickedCorrect ? '#ecfdf5' : '#fef2f2',
                          border: '1px solid ' + (pickedCorrect ? '#22c55e88' : '#ef444488')
                        }
                      },
                        h("p", { className: "text-[0.6875rem] text-slate-700 leading-relaxed mb-2" }, v.why),
                        allDone
                          ? h("div", { className: "p-2 rounded bg-violet-100 border border-violet-300" },
                              h("div", { className: "text-[0.75rem] font-bold text-violet-800 mb-1" }, t('stem.dna.all_10_vignettes_complete', '\uD83C\uDFC6 All 10 vignettes complete')),
                              h("div", { className: "text-[0.6875rem] text-slate-700 leading-relaxed" },
                                'Final: ', h('strong', null, msScore + ' / ' + MS_VIGNETTES.length + ' (' + Math.round((msScore / MS_VIGNETTES.length) * 100) + '%)'),
                                msScore === MS_VIGNETTES.length ? ' - every effect type correctly identified. Ready for AP Bio FRQ work.' :
                                msScore >= 8 ? ' - strong codon-effect reasoning. The most-confused pair is usually missense vs silent (3rd-position changes can go either way) and frameshift vs in-frame indel (count the bases mod 3).' :
                                msScore >= 6 ? ' - solid baseline. The mod-3 rule for indels and the wobble-rule for 3rd position are the two reflexes to build.' :
                                ' - these distinctions take practice. Re-read the codon table + the rationales on misses, then retake.'
                              ),
                              h("button", {
                                type: 'button', onClick: function() { dnaMsFocusRef.current = 'dna-ms-start'; upd('msIdx', -1); upd('msShown', []); upd('msScore', 0); upd('msRounds', 0); upd('msStreak', 0); },
                                className: "transition-colors motion-reduce:transition-none mt-2 px-3 py-1.5 rounded bg-violet-600 text-white text-[0.6875rem] font-bold hover:bg-violet-700 active:scale-[0.97]"
                              }, t('stem.dna.restart', '\uD83D\uDD04 Restart'))
                            )
                          : h("button", {
                              type: 'button', onClick: startMs,
                              className: "transition-colors motion-reduce:transition-none px-3 py-1.5 rounded bg-violet-600 text-white text-[0.6875rem] font-bold hover:bg-violet-700 active:scale-[0.97]"
                            }, t('stem.dna.next_vignette', '\u27A1\uFE0F Next vignette'))
                      )
                    );
                  })()
              )
            );
          })()
        ),

        // ═══════════════════════════════════════════
        // FORENSICS TAB (NEW)
        // ═══════════════════════════════════════════
        tab === 'forensics' && h('div', { className: 'space-y-4', id: 'dna-workspace', role: 'tabpanel', 'aria-labelledby': 'dna-tab-forensics', 'data-dna-workspace': 'forensics', 'data-dna-forensics': true },
          h('section', { className: 'bg-gradient-to-br from-cyan-50 to-blue-50 rounded-xl border-2 border-cyan-200 p-4 space-y-3', 'aria-labelledby': 'dna-forensic-title' },
            h('div', { className: 'flex items-center flex-wrap gap-2 mb-1' },
              h('span', { className: 'text-lg', 'aria-hidden': true }, '\uD83D\uDD0D'),
              h('h4', { id: 'dna-forensic-title', className: 'text-sm font-bold text-cyan-800' }, t('stem.dna.dna_forensics_gel_electrophoresis', 'DNA Forensics - Gel Electrophoresis')),
              h('span', { className: 'px-2 py-0.5 bg-cyan-200 text-cyan-800 text-[0.6875rem] font-bold rounded-full' }, 'CASE ' + (forensicCase + 1) + '/' + FORENSIC_CASES.length)
            ),
            h('p', { className: 'text-xs text-slate-600' },
              gradeText(
                'A DNA profile compares selected markers, a little like comparing a pattern of barcode lines. This activity uses simplified fragment bands; real laboratories use controls, multiple markers, and statistics.',
                'Restriction enzymes cut DNA at specific sequences, and gel electrophoresis separates fragments by size. The same bands are consistent with the same source in this simplified activity, but real conclusions require quality checks and statistical interpretation.',
                'RFLP compares fragment lengths after restriction digestion, while modern forensic profiling usually amplifies STR loci. Similar band positions support an association in this model; they do not by themselves prove identity or explain how DNA was deposited.',
                'RFLP and STR profiling are different methods. Modern forensic workflows amplify many STR loci and report statistical weight using population data, laboratory controls, and validated interpretation procedures. A random-match probability is not a universal constant and does not alone identify a person as the source.'
              )
            ),
            h('p', { id: 'dna-forensic-model-limit', className: 'text-[0.6875rem] text-cyan-900 bg-cyan-100 border border-cyan-300 rounded-lg p-2' }, 'Model limit: these are clean, single-source teaching patterns. Real evidence may be partial, degraded, contaminated, or mixed, and analysts quantify the strength of support rather than declaring identity from bands alone.'),
            h('div', { id: 'dna-forensic-cases', role: 'group', 'aria-label': __alloT("stem.dna.a11y_forensics_cases", 'Forensics cases'), className: 'flex gap-1 flex-wrap' },
              FORENSIC_CASES.map(function(caseData, index) {
                return h('button', { type: 'button', key: index, 'data-dna-forensic-case': index, 'aria-pressed': forensicCase === index,
                  onClick: function(event) { resetForensicCase(index, event.currentTarget, false); },
                  className: 'px-3 py-1.5 rounded-lg text-[0.6875rem] font-bold ' + (forensicCase === index ? 'bg-cyan-700 text-white shadow-md' : 'bg-white text-slate-700 hover:bg-cyan-50 border border-slate-500')
                }, h('span', { 'aria-hidden': true }, ['\uD83D\uDD0D', '\uD83D\uDC68\u200D\uD83D\uDC67', '\uD83D\uDC3A', '\uD83E\uDDA0'][index] + ' '), caseData.name,
                  forensicCase === index && h('span', { 'aria-hidden': true }, ' ✓'));
              })
            ),
            h('div', { className: 'bg-white rounded-lg p-3 border border-slate-300' },
              h('h3', { id: 'dna-forensic-case-title', tabIndex: -1, className: 'text-xs font-bold text-slate-800' }, currentCase.name),
              h('p', { id: 'dna-forensic-case-description', className: 'text-[0.6875rem] text-slate-600 mt-1' }, currentCase.desc),
              h('p', { className: 'text-[0.6875rem] text-cyan-800 mt-1' }, '\uD83E\uDDEC Restriction enzyme: ' + currentCase.enzyme)
            ),
            !forensicGelRun && h('button', { id: 'dna-forensic-run', type: 'button', 'aria-describedby': 'dna-forensic-case-title dna-forensic-case-description',
              onClick: function(event) { runForensicGel(event.currentTarget); }, className: 'px-4 py-2 text-sm font-bold bg-cyan-700 text-white rounded-xl shadow-md' }, t('stem.dna.run_gel_electrophoresis', '\u26A1 Run Gel Electrophoresis')),
            forensicGelRun && h('div', { className: 'space-y-3' },
              h('h3', { id: 'dna-forensic-gel-title', tabIndex: -1, className: 'text-sm font-bold text-cyan-900' }, 'Gel results — ' + currentCase.name),
              h('canvas', { ref: _forensicCanvasRef, style: { width: '100%', height: 240, background: '#071125', borderRadius: 10 }, tabIndex: 0, role: 'img',
                'aria-label': __alloAriaFill(__alloT('stem.dna.a11y_gel_electrophoresis_results_for_reference_fragment_sizes_are', 'Gel electrophoresis results for {name}. Reference: {label}. Fragment sizes are provided in the table.'), { name: currentCase.name, label: currentCase.samples[0].label }), 'aria-describedby': 'dna-forensic-gel-caption' }),
              h('div', { id: 'dna-forensic-fragments', role: 'region', tabIndex: 0, 'aria-labelledby': 'dna-forensic-gel-title', 'aria-describedby': 'dna-forensic-gel-caption', className: 'overflow-x-auto rounded-lg border border-cyan-300 bg-white' },
                h('table', { className: 'w-full min-w-[420px] text-left text-[0.625rem]' },
                  h('caption', { id: 'dna-forensic-gel-caption', className: 'sr-only' }, 'DNA sample fragment sizes shown in the gel — ' + currentCase.name),
                  h('thead', { className: 'bg-cyan-50 text-cyan-900' },
                    h('tr', null,
                      h('th', { scope: 'col', className: 'px-3 py-2 font-black' }, 'Lane'),
                      h('th', { scope: 'col', className: 'px-3 py-2 font-black' }, 'Role'),
                      h('th', { scope: 'col', className: 'px-3 py-2 font-black' }, 'Fragment sizes')
                    )
                  ),
                  h('tbody', null, currentCase.samples.map(function(sample) {
                    return h('tr', { key: sample.label, className: 'border-t border-cyan-100 text-slate-600' },
                      h('th', { scope: 'row', className: 'px-3 py-2 font-bold text-slate-800' }, sample.label),
                      h('td', { className: 'px-3 py-2' }, sample.isRef ? 'Reference' : 'Comparison'),
                      h('td', { className: 'px-3 py-2 font-mono' }, sample.fragments.join(', ') + ' bp')
                    );
                  }))
                )
              ),
              h('div', { className: 'space-y-2' },
                h('h4', { id: 'dna-forensic-question', className: 'text-[0.6875rem] font-bold text-slate-700' }, forensicCase === 1 ? 'Which candidate father accounts for the child bands not present in the mother?' : 'Which sample matches the ' + currentCase.samples[0].label + '?'),
                h('p', { id: 'dna-forensic-choice-label', className: 'text-[0.6875rem] text-slate-600' }, 'Choose the comparison sample'),
                h('div', { id: 'dna-forensic-choices', className: 'flex gap-2 flex-wrap', role: 'group', 'aria-labelledby': 'dna-forensic-case-title dna-forensic-choice-label', 'aria-describedby': 'dna-forensic-question' },
                  currentCase.samples.map(function(sample, index) {
                    if (sample.isRef) return null;
                    return h('button', { type: 'button', key: index, 'data-dna-forensic-guess': index, 'aria-pressed': forensicGuess === index, 'aria-disabled': !!forensicResult, tabIndex: forensicResult ? -1 : 0,
                      onClick: function() { selectForensicGuess(index); }, className: 'px-3 py-1.5 rounded-lg text-xs font-bold border ' + (forensicGuess === index ? 'bg-cyan-700 text-white border-cyan-800 shadow-md' : 'bg-white text-slate-700 border-slate-500 hover:bg-cyan-50')
                    }, sample.label, forensicGuess === index && h('span', { 'aria-hidden': true }, ' ✓'));
                  })
                ),
                h('button', { id: 'dna-forensic-submit', type: 'button', onClick: checkForensicAnswer, 'aria-disabled': !!forensicResult || forensicGuess == null || !currentCase.samples[forensicGuess] || !!currentCase.samples[forensicGuess].isRef,
                  'aria-describedby': 'dna-forensic-question', className: 'px-4 py-2 text-sm font-bold rounded-xl bg-cyan-700 text-white' }, t('stem.dna.submit_answer', '\u2713 Submit Answer'))
              ),
              forensicResult && h('div', { className: 'space-y-2' },
                h('p', { className: 'p-3 rounded-xl text-sm font-bold border-2 ' + (forensicResult === 'correct' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-red-50 text-red-800 border-red-200') }, forensicResult === 'correct'
                  ? (forensicCase === 1 ? 'Correct for this teaching dataset: the selected candidate accounts for the child bands absent from the mother. Real parentage testing uses validated markers and statistical interpretation.' : '\u2705 Correct for this teaching dataset: the selected fragment pattern matches the reference. A real report would also quantify the statistical weight and consider other evidence.')
                  : (forensicCase === 1 ? 'Compare the child bands with the mother first, then look for a candidate whose bands account for the remaining child bands.' : '\u274c Incorrect. Compare the band positions more carefully - matching samples have identical fragment sizes.')),
                h('button', { id: 'dna-forensic-next', type: 'button', onClick: function(event) { resetForensicCase((forensicCase + 1) % FORENSIC_CASES.length, event.currentTarget, true); }, className: 'px-3 py-1.5 text-xs font-bold bg-white text-slate-700 rounded-lg border border-slate-500' }, t('stem.dna.next_case', '\u21BB Next Case')),
                (dnaAiAllowed || d.forensicAILoading || (typeof d.forensicAI === 'string' && d.forensicAI) || (typeof d.forensicAIStatus === 'string' && d.forensicAIStatus)) && h('div', null,
                  h('button', { id: 'dna-forensic-ai-button', type: 'button', 'aria-disabled': !!d.forensicAILoading || !dnaAiAllowed, onClick: function(event) { explainForensicEvidence(event.currentTarget); }, className: 'px-3 py-1.5 rounded-lg text-xs font-bold bg-gradient-to-r from-cyan-700 to-blue-600 text-white shadow-md' }, t('stem.dna.ai_explain_evidence', '\u2728 AI: Explain the Evidence'))
                )
              )
            ),
            h('p', { id: 'dna-forensic-status', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true', className: 'text-sm font-bold ' + (forensicResult === 'correct' ? 'text-emerald-800' : 'text-red-800') }, forensicResult === 'correct' ? 'Correct. Your choice is consistent with this teaching dataset.' : forensicResult === 'wrong' ? 'Incorrect. Compare the fragment sizes and case instructions.' : ''),
            h('p', { id: 'dna-forensic-ai-status', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true', className: 'text-xs font-bold text-cyan-900' }, d.forensicAILoading ? 'Explaining this case. You can stop waiting; your current work is kept.' : (typeof d.forensicAIStatus === 'string' ? d.forensicAIStatus : '')),
            d.forensicAILoading && h('button', { id: 'dna-forensic-ai-stop', type: 'button', onClick: function(event) { stopForensicExplanation(event.currentTarget); }, className: 'px-3 py-2 rounded-lg border border-slate-500 bg-white text-slate-700 text-xs font-bold' }, 'Stop waiting'),
            h('section', { id: 'dna-forensic-explanation', role: 'region', 'aria-labelledby': 'dna-forensic-explanation-title', 'aria-busy': !!d.forensicAILoading, hidden: !d.forensicAILoading && !(typeof d.forensicAI === 'string' && d.forensicAI), className: 'p-3 bg-cyan-50 rounded-xl border border-cyan-300 text-xs text-cyan-900 leading-relaxed' },
              h('h4', { id: 'dna-forensic-explanation-title', className: 'text-[0.6875rem] font-bold text-cyan-800 uppercase tracking-wider mb-1' }, t('stem.dna.forensic_analysis', '\uD83E\uDDE0 Forensic Analysis')),
              h('p', { className: 'whitespace-pre-wrap' }, (typeof d.forensicAI === 'string' && d.forensicAI) || (d.forensicAILoading ? 'Preparing an explanation of this case.' : ''))
            )
          )
        ),

        // ═══════════════════════════════════════════
        // CHALLENGE TAB (Enhanced)
        // ═══════════════════════════════════════════
        tab === 'challenge' && h("div", { className: "space-y-4", id: "dna-workspace", role: "tabpanel", 'aria-labelledby': "dna-tab-challenge", "data-dna-workspace": "challenge", 'data-dna-quiz': 'challenge' },
          h('section', { className: 'bg-white rounded-xl border border-slate-400 p-4 space-y-4', 'aria-labelledby': 'dna-challenge-title' },
            h('div', { className: 'flex items-center justify-between flex-wrap gap-2' },
              h('h4', { id: 'dna-challenge-title', className: 'text-sm font-bold text-slate-700' }, t('stem.dna.dna_challenge', '\uD83C\uDFAF DNA Challenge')),
              h('div', { className: 'flex items-center flex-wrap gap-2' },
                h('span', { className: 'text-xs font-bold text-amber-800 bg-amber-50 px-2 py-1 rounded-full' }, '\u2B50 ' + score + ' pts'),
                (d.challengeStreak || 0) >= 2 && h('span', { className: 'px-2 py-0.5 bg-gradient-to-r from-orange-700 to-red-600 text-white text-[0.6875rem] font-bold rounded-full shadow-sm' + (reducedMotion ? '' : ' animate-pulse') }, '\uD83D\uDD25 ' + d.challengeStreak + ' streak!')
              )
            ),
            h('div', { className: 'flex flex-wrap gap-1', role: 'group', 'aria-label': __alloT("stem.dna.a11y_difficulty_for_next_question", 'Difficulty for next question') },
              [{ l: '\uD83C\uDF3F Easy', t: 0 }, { l: '\u26A1 Medium', t: 1 }, { l: '\uD83D\uDD25 Hard', t: 2 }].map(function(tier) {
                return h('button', { key: tier.t, type: 'button', 'data-dna-challenge-tier': tier.t, 'aria-pressed': challengeTier === tier.t,
                  onClick: function() { cancelDnaQuizRequest('challenge'); updMulti({ challengeTier: tier.t, aiChallengeLoading: false }); },
                  className: 'px-3 py-1.5 rounded-lg text-[0.6875rem] font-bold ' + (challengeTier === tier.t ? 'bg-violet-600 text-white shadow-md' : 'bg-slate-100 text-slate-600 hover:bg-violet-50')
                }, tier.l);
              })
            ),
            h('div', { id: 'dna-challenge-body', 'aria-busy': !!d.aiChallengeLoading },
              !challengeQ ? h('div', { className: 'text-center py-6 space-y-3' },
                h('div', { className: 'text-4xl mb-2', 'aria-hidden': true }, '\uD83E\uDDEC'),
                h('p', { className: 'text-xs text-slate-600 mb-3' }, t('stem.dna.test_your_genetics_knowledge', 'Test your genetics knowledge!')),
                h('div', { className: 'flex gap-2 justify-center flex-wrap' },
                  h('button', { id: 'dna-challenge-start', type: 'button', onClick: generateChallenge, className: 'px-5 py-2.5 text-sm font-bold bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white rounded-xl shadow-lg' }, t('stem.dna.start_challenge', '\uD83C\uDFAF Start Challenge')),
                  dnaAiAllowed && h('button', { id: 'dna-challenge-ai-start', type: 'button', 'aria-disabled': !!d.aiChallengeLoading, onClick: function(e) { generateAIChallenge(false, e.currentTarget); }, className: 'px-5 py-2.5 text-sm font-bold rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white' }, t('stem.dna.ai_challenge', '\u2728 AI Challenge'))
                )
              ) : h('div', { className: 'space-y-3' },
                challengeQ.isAI && h('span', { className: 'px-1.5 py-0.5 bg-purple-100 text-purple-800 text-[0.6875rem] font-bold rounded-full' }, t('stem.dna.ai_generated', '\uD83E\uDDE0 AI-GENERATED')),
                h('h3', { id: 'dna-challenge-question', tabIndex: -1, className: 'text-sm font-medium text-slate-700' }, challengeQ.question),
                h('label', { htmlFor: 'dna-challenge-answer', className: 'block text-xs font-bold text-slate-700' }, 'Your answer'),
                h('input', { id: 'dna-challenge-answer', type: 'text', value: challengeAnswer, readOnly: challengeSolved || !!d.aiChallengeLoading,
                  onChange: function(e) { if (!challengeSolved && !d.aiChallengeLoading) upd('challengeAnswer', e.target.value); }, onKeyDown: function(e) { quizEnter(e, checkChallenge); },
                  'aria-describedby': 'dna-challenge-question dna-challenge-help', placeholder: t('stem.dna.type_your_answer', 'Type your answer...'), className: 'w-full px-4 py-2 border border-slate-500 rounded-xl text-sm font-mono' }),
                h('p', { id: 'dna-challenge-help', className: 'text-xs text-slate-600' }, challengeSolved ? 'Answer checked. Choose Next for another question.' : 'Press Enter or choose Check. Difficulty applies to the next question.'),
                h('div', { className: 'flex gap-2 flex-wrap' },
                  h('button', { id: 'dna-challenge-check', type: 'button', onClick: checkChallenge, 'aria-disabled': challengeSolved || !!d.aiChallengeLoading || !challengeAnswer.trim(), className: 'px-4 py-2 text-sm font-bold bg-violet-600 text-white rounded-xl' }, t('stem.dna.check', '\u2713 Check')),
                  h('button', { id: 'dna-challenge-hint', type: 'button', 'aria-disabled': !!d.aiChallengeLoading, onClick: function() { if (!d.aiChallengeLoading) updMulti({ challengeFeedback: '\uD83D\uDCA1 ' + (challengeQ.hint || 'No hint available'), challengeSolved: challengeSolved }); }, className: 'px-4 py-2 text-sm font-bold bg-amber-50 text-amber-800 rounded-xl' }, t('stem.dna.hint', '\uD83D\uDCA1 Hint')),
                  h('button', { id: 'dna-challenge-next', type: 'button', onClick: generateChallenge, className: 'px-3 py-2 text-sm font-bold bg-slate-100 text-slate-700 rounded-xl' }, t('stem.dna.next', '\u21BB Next')),
                  dnaAiAllowed && h('button', { id: 'dna-challenge-ai-next', type: 'button', 'aria-disabled': !!d.aiChallengeLoading, onClick: function(e) { generateAIChallenge(true, e.currentTarget); }, className: 'px-3 py-2 text-sm font-bold rounded-xl bg-purple-50 text-purple-800' }, t('stem.dna.ai_next', '\u2728 AI Next'))
                )
              )
            ),
            h('p', { id: 'dna-challenge-status', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true', className: 'text-sm font-bold rounded-lg ' + (challengeFeedback.indexOf('\u2705') === 0 ? 'text-green-800' : challengeFeedback.indexOf('\u274c') === 0 ? 'text-red-800' : 'text-amber-800') },
              d.aiChallengeLoading ? 'Generating a question. You can stop waiting or choose an authored question.' : challengeFeedback + (challengeFeedback.indexOf('\u274c') === 0 ? ' Attempt ' + (d.challengeAttempts || 1) + '.' : '')),
            d.aiChallengeLoading && h('button', { id: 'dna-challenge-ai-stop', type: 'button', onClick: function(e) { stopChallengeAI(e.currentTarget); }, className: 'px-3 py-2 rounded-lg border border-slate-500 bg-white text-slate-800 text-sm font-bold' }, 'Stop waiting')
          ),
          h("details", { className: "bg-white rounded-xl border border-slate-400 overflow-hidden" },
            h("summary", { className: "transition-colors motion-reduce:transition-none px-4 py-3 text-sm font-bold text-slate-700 cursor-pointer hover:bg-slate-50 active:scale-[0.97]" }, t('stem.dna.codon_reference_table', "\uD83D\uDCD6 Codon Reference Table")),
            h("div", { className: "p-3 grid grid-cols-4 gap-1 text-[0.6875rem] font-mono max-h-60 overflow-y-auto", 'data-dna-challenge-reference': true, tabIndex: 0, role: 'region', 'aria-label': __alloT('stem.dna.a11y_codon_reference_table', 'Codon reference table') },
              Object.keys(CODON_TABLE).sort().map(function(c2) { var aa2 = CODON_TABLE[c2]; var pr2 = AA_PROPS[aa2] || { color: '#888' }; return h("div", { key: c2, className: "flex items-center gap-1 px-1.5 py-0.5 rounded", style: { background: pr2.color + '15' } }, h("span", { style: { color: ({ '#f59e0b': '#b45309', '#ef4444': '#b91c1c', '#3b82f6': '#1d4ed8', '#22c55e': '#15803d', '#a855f7': '#7e22ce', '#888': '#525252' })[pr2.color] || pr2.color }, className: "font-bold" }, c2), h("span", { className: "text-slate-700" }, "\u2192 " + aa2)); })
            )
          )
        ),

        // ═══════════════════════════════════════════
        // BATTLE TAB (NEW - Gene Defense)
        // ═══════════════════════════════════════════
        tab === 'battle' && h('div', { className: 'space-y-4', id: 'dna-workspace', role: 'tabpanel', 'aria-labelledby': 'dna-tab-battle', 'data-dna-workspace': 'battle', 'data-dna-quiz': 'battle' },
          h('section', { className: 'bg-gradient-to-br from-red-50 to-orange-50 rounded-xl border-2 border-red-200 p-4 space-y-4', 'aria-labelledby': 'dna-battle-title' },
            h('div', { className: 'flex items-center flex-wrap gap-2 mb-1' },
              h('span', { className: 'text-lg', 'aria-hidden': true }, '\u2694\uFE0F'),
              h('h4', { id: 'dna-battle-title', className: 'text-sm font-bold text-red-800' }, t('stem.dna.gene_defense_battle', 'Gene Defense Battle')),
              !battleDone && battleOrder.length > 0 && h('span', { className: 'px-2 py-0.5 bg-red-200 text-red-800 text-[0.6875rem] font-bold rounded-full' + (reducedMotion ? '' : ' animate-pulse') }, 'Round ' + (battleRound + 1) + '/' + (battleUseAI ? 10 : BATTLE_QS.length) + (battleUseAI ? ' \uD83E\uDDE0' : ''))
            ),
            h('p', { className: 'text-xs text-slate-600' }, gradeText(
              'A virus is attacking the cell! Answer genetics questions to fight it off!',
              'Defend the cell against an invading virus! Correct answers deal damage, wrong answers let the virus strike back.',
              'Use your genetics knowledge to defend against a viral pathogen. Each correct answer activates your immune response.',
              'Defend the cell against viral infection. Demonstrate mastery of molecular biology to mount an effective immune response.'
            )),
            battleOrder.length > 0 && !battleDone && h('div', { className: 'space-y-2' },
              [{ id: 'player', label: '\uD83D\uDEE1\uFE0F You', name: 'Your health', value: battlePlayerHP, tone: 'from-emerald-500 to-green-400', ink: 'text-emerald-700' },
               { id: 'enemy', label: '\uD83E\uDDA0 Virus', name: 'Virus health', value: battleEnemyHP, tone: 'from-red-500 to-orange-400', ink: 'text-red-700' }].map(function(health) {
                var value = Math.max(0, Math.min(100, health.value));
                return h('div', { key: health.id, className: 'flex items-center gap-2' },
                  h('span', { className: 'text-xs font-bold w-20 shrink-0 ' + health.ink, 'aria-hidden': true }, health.label),
                  h('div', { role: 'meter', 'data-dna-battle-health': health.id, 'aria-label': health.name, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': value, 'aria-valuetext': __alloAriaFill(__alloT('stem.dna.a11y_health_points_out_of_100', '{value} health points out of 100'), { value: value }), className: 'flex-1 min-w-0 bg-slate-100 rounded-full h-6 relative overflow-hidden' },
                    h('div', { className: 'bg-gradient-to-r h-full rounded-full transition-all motion-reduce:transition-none duration-500 ' + health.tone, style: { width: value + '%' }, 'aria-hidden': true }),
                    h('span', { 'data-dna-battle-health-text': health.id, className: 'absolute inset-0 flex items-center justify-center text-[0.6875rem] font-bold text-slate-900', 'aria-hidden': true }, value + ' HP')
                  )
                );
              })
            ),
            h('div', { id: 'dna-battle-body', 'aria-busy': !!d.battleAILoading },
              battleOrder.length === 0 ? h('div', { className: 'text-center py-6 space-y-3' },
                h('div', { className: 'text-4xl mb-2', 'aria-hidden': true }, '\u2694\uFE0F'),
                h('div', { className: 'flex gap-2 justify-center flex-wrap' },
                  h('button', { id: 'dna-battle-start', type: 'button', onClick: function(e) { startBattle(false, e.currentTarget); }, className: 'px-6 py-3 text-sm font-bold bg-gradient-to-r from-red-600 to-orange-700 text-white rounded-xl shadow-lg' }, t('stem.dna.start_battle', '\u2694\uFE0F Start Battle')),
                  dnaAiAllowed && h('button', { id: 'dna-battle-ai-start', type: 'button', onClick: function(e) { startBattle(true, e.currentTarget); }, className: 'px-6 py-3 text-sm font-bold bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl' }, t('stem.dna.ai_battle', '\u2728 AI Battle'))
                )
              ) : battleDone ? h('div', { className: 'text-center py-6 space-y-3' },
                h('div', { className: 'text-4xl', 'aria-hidden': true }, battleWon ? '\uD83C\uDFC6' : '\uD83D\uDC80'),
                h('h3', { id: 'dna-battle-result', tabIndex: -1, 'aria-describedby': 'dna-battle-result-summary', className: 'text-lg font-bold tracking-tight ' + (battleWon ? 'text-emerald-800' : 'text-red-800') }, battleWon ? 'Victory! Cell Defended!' : 'Defeated! Virus Won!'),
                h('p', { id: 'dna-battle-result-summary', className: 'text-xs text-slate-700' }, 'Your HP: ' + battlePlayerHP + ' | Virus HP: ' + battleEnemyHP),
                h('div', { className: 'flex gap-2 justify-center flex-wrap mt-2' },
                  h('button', { id: 'dna-battle-rematch', type: 'button', onClick: function(e) { startBattle(false, e.currentTarget); }, className: 'px-4 py-2 text-sm font-bold bg-red-600 text-white rounded-xl' }, t('stem.dna.play_again', '\u21BA Play Again')),
                  dnaAiAllowed && h('button', { id: 'dna-battle-ai-rematch', type: 'button', onClick: function(e) { startBattle(true, e.currentTarget); }, className: 'px-4 py-2 text-sm font-bold bg-purple-600 text-white rounded-xl' }, t('stem.dna.ai_rematch', '\u2728 AI Rematch'))
                )
              ) : h('div', { className: 'space-y-3' },
                d.battleAILoading && h('div', { className: 'text-2xl' + (reducedMotion ? '' : ' animate-pulse'), 'aria-hidden': true }, '\uD83E\uDDE0'),
                battleUseAI && battleAIQ && !d.battleAILoading && h('span', { className: 'px-1.5 py-0.5 bg-purple-100 text-purple-800 text-[0.6875rem] font-bold rounded-full' }, t('stem.dna.ai_generated_2', '\uD83E\uDDE0 AI-GENERATED')),
                h('h3', { id: 'dna-battle-question', tabIndex: -1, className: 'text-sm font-medium text-slate-700' }, d.battleAILoading ? 'Preparing round ' + (battleRound + 1) + ' of 10...' : 'Round ' + (battleRound + 1) + ' of ' + (battleUseAI ? 10 : BATTLE_QS.length) + ': ' + (dnaBattleQuestion ? dnaBattleQuestion.q : 'Choose a new battle to continue.')),
                h('label', { htmlFor: 'dna-battle-answer', className: 'block text-xs font-bold text-slate-700' }, 'Your battle answer'),
                h('input', { id: 'dna-battle-answer', type: 'text', value: battleAnswer, readOnly: !!d.battleAILoading,
                  onChange: function(e) { if (!d.battleAILoading) upd('battleAnswer', e.target.value); }, onKeyDown: function(e) { quizEnter(e, battleAttack); },
                  'aria-describedby': 'dna-battle-question dna-battle-help', placeholder: t('stem.dna.type_your_answer_2', 'Type your answer...'), className: 'w-full px-4 py-2 border border-slate-500 rounded-xl text-sm font-mono' }),
                h('p', { id: 'dna-battle-help', className: 'text-xs text-slate-600' }, 'Press Enter or choose Attack. Each answer advances one round; the result and next question are announced below.'),
                h('div', { className: 'flex gap-2 flex-wrap' },
                  h('button', { id: 'dna-battle-attack', type: 'button', 'aria-disabled': !!d.battleAILoading || !battleAnswer.trim() || !dnaBattleQuestion, onClick: function(e) { battleAttack(e.currentTarget); }, className: 'px-4 py-2 text-sm font-bold bg-red-600 text-white rounded-xl' }, t('stem.dna.attack', '\u2694\uFE0F Attack!')),
                  h('button', { id: 'dna-battle-hint', type: 'button', 'aria-disabled': !!d.battleAILoading || !dnaBattleQuestion, onClick: function() { if (!d.battleAILoading && dnaBattleQuestion) updMulti({ battleFeedback: '\uD83D\uDCA1 ' + (dnaBattleQuestion.h || 'No hint') }); }, className: 'px-3 py-2 text-sm font-bold bg-amber-50 text-amber-800 rounded-xl' }, t('stem.dna.hint_2', '\uD83D\uDCA1 Hint'))
                )
              )
            ),
            h('p', { id: 'dna-battle-status', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true', className: 'text-sm font-bold rounded-lg ' + (battleFeedback.indexOf('\u2705') === 0 ? 'text-emerald-800' : battleFeedback.indexOf('\u274c') === 0 ? 'text-red-800' : 'text-amber-800') }, dnaBattleStatus),
            d.battleAILoading && h('button', { id: 'dna-battle-ai-stop', type: 'button', onClick: function(e) { stopBattleAI(e.currentTarget); }, className: 'px-3 py-2 rounded-lg border border-slate-500 bg-white text-slate-800 text-sm font-bold' }, 'Stop waiting')
          )
        ),

        // ═══════════════════════════════════════════
        // LEARN TAB (NEW)
        // ═══════════════════════════════════════════
        tab === 'learn' && h("div", { className: "space-y-4", id: "dna-workspace", role: "tabpanel", 'aria-labelledby': "dna-tab-learn", "data-dna-workspace": "learn" },
          h("div", { className: "bg-white rounded-xl border border-slate-400 p-4" },
            h("h4", { className: "text-sm font-bold text-slate-700 mb-3" }, t('stem.dna.learn_genetics_concepts', "\uD83D\uDCDA Learn - Genetics Concepts")),
            h("p", { className: "text-xs text-slate-600 mb-4" }, "Choose one topic to reveal a focused explainer at your reading level (" + gradeBand + ").")
          ),
          renderInheritanceHandoff(),
          LEARN_TOPICS.map(function(topic, topicIndex) {
            var content = topic.content[gradeBand] || topic.content['3-5'];
            return h("details", { key: topic.title, className: "overflow-hidden rounded-xl border border-slate-400 bg-white", open: learnTopicState !== null ? learnTopicState === topic.tryIt : topicIndex === 0, onToggle: function(event) { if (event && event.target && event.target.open) upd("learnOpenTopic", topic.tryIt); else if (learnTopicState === topic.tryIt || (learnTopicState === null && topicIndex === 0)) upd("learnOpenTopic", ""); }, "data-dna-learn-topic": topic.tryIt },
              h("summary", { className: "flex cursor-pointer items-center gap-3 px-4 py-3 text-sm font-bold text-slate-700" },
                h("span", { className: "text-lg", "aria-hidden": "true" }, topic.icon),
                h("span", { className: "flex-1" }, topic.title),
                h("span", { className: "text-[0.625rem] font-black uppercase tracking-wide text-violet-700" }, topicIndex === 0 ? "Start here" : "Open")
              ),
              h("div", { className: "space-y-3 border-t border-slate-200 p-4" },
                h("p", { className: "text-xs leading-relaxed text-slate-600" }, content),
                h("div", { className: "flex flex-wrap gap-2 border-t border-slate-100 pt-2" },
                  h("button", { type: "button", onClick: function() { updMulti({ tab: topic.tryIt }); announceToSR('Switched to ' + topic.tryIt); }, className: "rounded-lg bg-violet-50 px-3 py-1.5 text-[0.6875rem] font-bold text-violet-700 transition-all motion-reduce:transition-none hover:bg-violet-100 active:scale-[0.97]" }, t('stem.dna.try_it', '\uD83D\uDD2C Try It')),
                  callTTS && h("button", { type: "button", onClick: function() { safeCallDnaTTS(content, undefined, undefined, { force: true }); }, className: "rounded-lg bg-blue-50 px-3 py-1.5 text-[0.6875rem] font-bold text-blue-700 transition-all hover:bg-blue-100 motion-reduce:transition-none active:scale-[0.97]" }, t('stem.dna.read_aloud', '\uD83D\uDD0A Read Aloud'))
                )
              )
            );
          })
        ),

        h("section", { className: "rounded-xl border-2 border-fuchsia-200 bg-gradient-to-br from-fuchsia-50 to-violet-50 p-4 shadow-sm", "data-dna-scenario-challenge": true, tabIndex:-1, role: "region", "aria-labelledby": "dna-scenario-title" },
          h("div", { className: "flex flex-wrap items-start justify-between gap-3" },
            h("div", null,
              h("div", { className: "text-[0.625rem] font-black uppercase tracking-wide text-fuchsia-700" }, "Inquiry cycle"),
              h("h4", { id: "dna-scenario-title", className: "mt-1 text-sm font-black text-slate-900" }, "Predict an outcome before running the model"),
              h("p", { className: "mt-1 max-w-3xl text-[0.6875rem] leading-relaxed text-slate-700" }, gradeText(
                "First see the exact DNA change. Choose what you think will happen, lock your choice, and then compare it with the model.",
                "Review the exact DNA edit, choose what you expect, then lock the prediction before the model runs.",
                "Review the controlled edit, commit to one coding effect, then compare the prediction with molecular evidence.",
                "Review the specified variant, preregister its expected coding consequence, then evaluate it against the translated evidence."
              ))
            ),
            h("span", { className: "rounded-full bg-white px-2 py-1 text-[0.625rem] font-black text-fuchsia-800", "data-dna-inquiry-credit": "commit-evidence-revision" }, "Inquiry progress: " + dnaScenarioScore + "/3")
          ),
          h("p", { className: "mt-2 rounded-lg border border-fuchsia-200 bg-white/80 p-2 text-[0.625rem] font-bold leading-relaxed text-fuchsia-950" }, "Your prediction is a hypothesis, not a graded answer. Progress comes from committing before the run, citing evidence, and revising or strengthening your explanation."),
          h("ol", { className: "mt-3 grid gap-2 sm:grid-cols-4", "data-dna-scenario-steps": true, "aria-label": __alloT('stem.dna.a11y_scenario_inquiry_progress', 'Scenario inquiry progress') },
            [
              { label: "Predict", complete: !!dnaScenarioCommittedPrediction && !dnaScenarioPredictionStale, current: (!dnaScenarioCommittedPrediction || dnaScenarioPredictionStale) && !dnaScenarioRun, hint: "Choose what you expect" },
              { label: "Run", complete: dnaScenarioRun, current: !!dnaScenarioPrediction && !dnaScenarioPredictionStale && !dnaScenarioRun, hint: "Lock and apply one edit" },
              { label: "Explain", complete: dnaScenarioRun && dnaEvidenceScore >= 3, current: dnaScenarioRun && dnaEvidenceScore < 3, hint: "Connect the evidence" },
              { label: "Revise", complete: dnaScenarioComplete, current: dnaScenarioRun && dnaEvidenceScore >= 3 && !dnaScenarioComplete, hint: "Update your thinking" }
            ].map(function(step, stepIndex) {
              var stepState = step.complete ? "complete" : step.current ? "current" : "upcoming";
              return h("li", { key: step.label, className: "rounded-lg border px-3 py-2 " + (stepState === "complete" ? "border-emerald-200 bg-emerald-50" : stepState === "current" ? "border-fuchsia-400 bg-white ring-2 ring-fuchsia-100" : "border-slate-200 bg-white/70"), "data-state": stepState, "aria-current": stepState === "current" ? "step" : undefined },
                h("div", { className: "flex items-center gap-2" },
                  h("span", { className: "grid h-6 w-6 place-items-center rounded-full text-[0.625rem] font-black " + (stepState === "complete" ? "bg-emerald-700 text-white" : stepState === "current" ? "bg-fuchsia-700 text-white" : "bg-slate-200 text-slate-600"), "aria-hidden": "true" }, stepState === "complete" ? "\u2713" : String(stepIndex + 1)),
                  h("div", null,
                    h("div", { className: "text-[0.625rem] font-black uppercase tracking-wide text-slate-800" }, step.label),
                    h("div", { className: "mt-0.5 text-[0.5625rem] font-bold text-slate-500" }, stepState === "complete" ? "Complete" : stepState === "current" ? "Current \u00b7 " + step.hint : step.hint)
                  )
                )
              );
            })
          ),
          h("div", { className: "mt-3 grid gap-3 md:grid-cols-2" },
            h("label", { htmlFor: "dna-scenario-select", className: "block min-w-0 text-[0.625rem] font-black uppercase tracking-wide text-fuchsia-800" },
              __alloT('stem.dna.a11y_choose_a_dna_scenario', 'Choose a DNA scenario'),
              h("select", { id: "dna-scenario-select", "aria-describedby": "dna-scenario-prompt", value: dnaScenarioId, disabled: dnaScenarioRun, onChange: function(e) { selectDnaScenario(e.target.value); }, className: "mt-1 w-full rounded-md border border-fuchsia-500 bg-white px-2 py-2 text-[0.6875rem] font-bold text-slate-700 disabled:cursor-not-allowed disabled:bg-slate-100", "aria-label": __alloT('stem.dna.a11y_choose_a_dna_scenario', 'Choose a DNA scenario') },
                DNA_SCENARIO_OPTIONS.map(function(option) { return h("option", { key: option.id, value: option.id }, option.label); })
              )
            ),
            h("div", { className: "rounded-lg border border-fuchsia-500 bg-white p-3" },
              h("div", { className: "text-[0.625rem] font-black uppercase tracking-wide text-fuchsia-800" }, "Planned change"),
              h("div", { className: "mt-1 inline-flex rounded-md bg-fuchsia-100 px-2 py-1 font-mono text-[0.6875rem] font-black text-fuchsia-950", "data-dna-scenario-plan": true }, dnaScenarioPlanSummary),
              h("p", { id: "dna-scenario-prompt", className: "mt-2 text-[0.6875rem] leading-relaxed text-slate-700" }, getDnaScenarioPrompt(dnaScenarioForDisplay, dnaScenarioPreviewPlan))
            )
          ),
          h("fieldset", { disabled: dnaScenarioRun, className: "mt-3 rounded-lg border border-fuchsia-500 bg-white p-3", "aria-describedby": "dna-scenario-prompt" },
            h("legend", { className: "px-1 text-[0.625rem] font-black uppercase tracking-wide text-fuchsia-800" }, dnaScenarioRun ? "Locked prediction" : "Your prediction"),
            h("p", { className: "mt-1 text-[0.625rem] leading-relaxed text-slate-600" }, dnaScenarioRun ? "This choice is frozen for the completed trial." : "Choose the description that best matches what you expect. The science term and its meaning are shown together."),
            h("div", { className: "mt-2 grid gap-2 md:grid-cols-2", role: "radiogroup", "aria-label": __alloT('stem.dna.a11y_predict_the_mutation_effect', 'Predict the mutation effect') },
              dnaScenarioForDisplay.choices.map(function(choice) {
                var selected = !dnaScenarioPredictionStale && (dnaScenarioPrediction === choice.value || (dnaScenarioRun && dnaScenarioLockedPrediction === choice.value));
                return h("label", { key: choice.value, className: "flex cursor-pointer gap-2 rounded-lg border p-3 " + (selected ? "border-fuchsia-600 bg-fuchsia-50 ring-2 ring-fuchsia-100" : "border-slate-200 bg-white hover:border-fuchsia-300") + (dnaScenarioRun ? " cursor-not-allowed" : ""), "data-dna-prediction-choice": choice.value },
                  h("input", { "aria-describedby": "dna-scenario-prompt dna-scenario-stale", type: "radio", name: "dna-scenario-prediction", value: choice.value, checked: selected, disabled: dnaScenarioRun, onChange: function() { chooseDnaScenarioPrediction(choice.value); }, className: "mt-1 h-4 w-4 accent-fuchsia-700" }),
                  h("span", { className: "min-w-0" },
                    h("span", { className: "block text-[0.6875rem] font-black text-slate-900" }, choice.label),
                    h("span", { className: "mt-1 block text-[0.625rem] leading-relaxed text-slate-600" }, choice.description),
                    gradeBand === 'K-2' && h("span", { className: "mt-1 block text-[0.5625rem] font-bold text-fuchsia-800" }, "Science word: " + choice.value)
                  )
                );
              })
            )
          ),
          h("p", { id: "dna-scenario-stale", className: "mt-2 text-[0.6875rem] font-bold text-amber-900", role: "status", "aria-live": "polite", "aria-atomic": "true" }, dnaScenarioPredictionStale ? "The DNA changed after this choice. Select a prediction again for the new planned edit. You can choose the same prediction." : ''),
          h("div", { className: "mt-3 flex flex-wrap items-center gap-2" },
            h("button", { id: "dna-scenario-run", type: "button", onClick: runDnaScenario, "aria-describedby": "dna-scenario-stale", disabled: dnaScenarioRun || !dnaScenarioPrediction || dnaScenarioPredictionStale, "aria-disabled": dnaScenarioRun || !dnaScenarioPrediction || dnaScenarioPredictionStale ? "true" : "false", className: "rounded-lg bg-fuchsia-700 px-3 py-2 text-[0.6875rem] font-black text-white hover:bg-fuchsia-800 disabled:cursor-not-allowed disabled:opacity-50" }, dnaScenarioRun ? "Prediction locked" : dnaScenarioPrediction ? "Lock prediction and run" : "Choose a prediction first"),
            dnaScenarioRun && h("button", { id: "dna-scenario-reset", type: "button", onClick: resetDnaScenarioChallenge, className: "rounded-lg border border-slate-500 bg-white px-3 py-2 text-[0.6875rem] font-black text-slate-700 hover:bg-slate-100" }, "Start another prediction")
          ),
          dnaScenarioRun && h("div", { className: "mt-3 grid gap-2 sm:grid-cols-3", "data-dna-scenario-result": true, role: "region", "aria-labelledby": "dna-scenario-result-title" },
            h("h5", { id: "dna-scenario-result-title", tabIndex: -1, className: "sm:col-span-3 text-sm font-black text-slate-900" }, "Compare your prediction with the result"),
            h("div", { className: "rounded-lg border border-fuchsia-500 bg-white p-3", "data-dna-locked-prediction": true },
              h("div", { className: "text-[0.625rem] font-black uppercase tracking-wide text-fuchsia-800" }, "Your locked prediction"),
              h("div", { className: "mt-1 text-sm font-black text-slate-900" }, dnaScenarioCommittedChoice ? dnaScenarioCommittedChoice.label : dnaScenarioCommittedPrediction),
              h("p", { className: "mt-1 text-[0.625rem] leading-relaxed text-slate-600" }, dnaScenarioCommittedChoice ? dnaScenarioCommittedChoice.description : "Saved before the model ran.")
            ),
            h("div", { className: "rounded-lg border border-fuchsia-500 bg-white p-3" },
              h("div", { className: "text-[0.625rem] font-black uppercase tracking-wide text-fuchsia-800" }, "Actual effect"),
              h("div", { className: "mt-1 text-sm font-black text-slate-900" }, latestMutationEffect || "Calculating"),
              h("p", { className: "mt-1 text-[0.625rem] leading-relaxed text-slate-600" }, "Use the mutation comparison below to inspect the changed codons and protein output.")
            ),
            h("div", { className: "rounded-lg border border-violet-500 bg-white p-3" },
              h("div", { className: "text-[0.625rem] font-black uppercase tracking-wide text-violet-800" }, "Evidence checkpoint"),
              h("div", { className: "mt-1 text-sm font-black text-slate-900" }, dnaEvidenceScore >= 3 ? "Explanation complete" : "Explanation pending"),
              h("p", { className: "mt-1 text-[0.625rem] leading-relaxed text-slate-600" }, "A full Evidence & Reasoning check records the evidence point."),
              h("button", { id: "dna-scenario-evidence", type: "button", onClick: openDnaScenarioEvidence, className: "mt-2 rounded-lg border border-violet-600 bg-white px-3 py-2 text-[0.6875rem] font-black text-violet-900 hover:bg-violet-100" }, "Open Evidence & Reasoning")
            )
          ),
          dnaScenarioRun && h("fieldset", { className: "mt-3 rounded-lg border border-violet-500 bg-white p-3", "data-dna-revision": true },
            h("legend", { id: "dna-scenario-revision-title", tabIndex: -1, className: "px-1 text-[0.625rem] font-black uppercase tracking-wide text-violet-800" }, "Revise from the evidence"),
            h("p", { className: "text-[0.625rem] leading-relaxed text-slate-600" }, "Choose the honest reflection. None is graded as the correct option; explain what the codon or protein evidence did to your thinking."),
            h("div", { className: "mt-2 grid gap-2 sm:grid-cols-3", role: "radiogroup", "aria-label": __alloT('stem.dna.a11y_how_the_dna_evidence_affected_your_thinking', 'How the DNA evidence affected your thinking') },
              [
                { id: "supported", label: "It strengthened my original explanation" },
                { id: "revised", label: "It changed my explanation" },
                { id: "uncertain", label: "I am still uncertain and would test again" }
              ].map(function(option) {
                var selected = dnaScenarioRevision === option.id;
                return h("label", { key: option.id, className: "flex cursor-pointer gap-2 rounded-lg border p-2 text-[0.625rem] font-bold " + (selected ? "border-violet-600 bg-violet-50 text-violet-950" : "border-slate-200 text-slate-700") },
                  h("input", { type: "radio", name: "dna-scenario-revision", value: option.id, checked: selected, onChange: function() { updMulti({ dnaScenarioRevision: option.id, dnaScenarioComplete: false, dnaScenarioRewarded: dnaScenarioRewarded, dnaScenarioFeedback: '', dnaScenarioScore: Math.min(dnaScenarioScore, 2) }); }, className: "mt-0.5 h-4 w-4 accent-violet-700" }),
                  h("span", null, option.label)
                );
              })
            ),
            h("label", { htmlFor: "dna-scenario-revision-reason", className: "mt-3 block text-[0.625rem] font-black text-violet-900" }, "What evidence strengthened or changed your explanation?"),
            h("textarea", { id: "dna-scenario-revision-reason", "aria-describedby": "dna-scenario-revision-help dna-scenario-revision-status", value: dnaScenarioRevisionReason, maxLength: 500, rows: 3, onChange: function(e) { updMulti({ dnaScenarioRevisionReason: e.target.value.slice(0, 500), dnaScenarioComplete: false, dnaScenarioRewarded: dnaScenarioRewarded, dnaScenarioFeedback: '', dnaScenarioScore: Math.min(dnaScenarioScore, 2) }); }, placeholder: gradeText("I noticed...", "The evidence shows... so now I think...", "The changed codon or protein evidence shows...", "The molecular evidence supports or changes my explanation because..."), className: "mt-1 w-full rounded-lg border border-violet-500 bg-white p-2 text-[0.6875rem] text-slate-800" }),
            h("p", { id: "dna-scenario-revision-help", className: "mt-2 text-[0.6875rem] leading-relaxed text-slate-700" }, "Choose a reflection and explain the codon or protein evidence in at least " + dnaScenarioRevisionMinimum + " characters, excluding spaces at the start and end. Maximum 500 characters. All three reflections can earn the revision point."),
            h("p", { id: "dna-scenario-revision-status", className: "mt-1 text-[0.6875rem] font-bold " + (dnaScenarioRevisionReady ? "text-emerald-700" : "text-slate-600"), role: "status", "aria-live": "polite", "aria-atomic": "true" }, dnaScenarioRevisionReady ? "Reflection ready to save." : "Choose a reflection and add a little evidence before saving.")
          ),
          h("button", { id: "dna-scenario-save", type: "button", onClick: checkDnaScenarioPrediction, "aria-describedby": dnaScenarioRun ? "dna-scenario-revision-help dna-scenario-revision-status" : undefined, disabled: !dnaScenarioRun || !dnaScenarioRevisionReady, "aria-disabled": dnaScenarioRun && dnaScenarioRevisionReady ? "false" : "true", className: "mt-3 rounded-lg border border-fuchsia-600 bg-white px-3 py-2 text-[0.6875rem] font-black text-fuchsia-900 hover:bg-fuchsia-100 disabled:cursor-not-allowed disabled:opacity-50" }, dnaScenarioComplete ? "Inquiry cycle saved" : "Save comparison and progress"),
          h("p", { id: "dna-scenario-feedback", className: "mt-2 text-[0.6875rem] leading-relaxed text-slate-700", role: "status", "aria-live": "polite", "aria-atomic": "true" }, dnaScenarioFeedback ? "Inquiry progress " + dnaScenarioScore + " out of 3. " + dnaScenarioFeedback : '')
        ),
        h("details", { className: "rounded-xl border border-violet-200 bg-violet-50/60", open: guidedStarted && !guidedComplete, 'data-dna-guided': true },
          h("summary", { className: "flex cursor-pointer items-center gap-2 px-3 py-2 text-[0.6875rem] font-black text-violet-900" },
            h("span", { 'aria-hidden': 'true' }, '\uD83E\uDDED'),
            h("span", null, 'Guided DNA investigation'),
            h("span", { className: "ml-auto rounded-full bg-white px-2 py-0.5 text-violet-700" }, guidedComplete ? 'Complete' : guidedStarted ? (guidedStepIndex + 1) + '/' + DNA_GUIDED_STEPS.length : 'Start')
          ),
          h("div", { className: "border-t border-violet-200 p-3" },
            guidedComplete
              ? h("div", { className: "space-y-2", role: 'status' },
                  h("p", { className: "m-0 text-[0.75rem] font-bold text-violet-900" }, guidedFeedback || '\uD83C\uDF89 You completed the investigation.'),
                  h("button", { type: 'button', onClick: beginGuidedInvestigation, className: "rounded-lg bg-violet-600 px-3 py-2 text-[0.6875rem] font-bold text-white hover:bg-violet-700" }, 'Run it again')
                )
              : !guidedStarted
                ? h("div", { className: "flex flex-wrap items-center justify-between gap-3" },
                    h("p", { className: "m-0 max-w-2xl text-[0.6875rem] leading-relaxed text-slate-700" }, 'Connect four ideas in order: base pairing, strand direction, DNA -> RNA -> protein, and mutation effects. Each checkpoint gives a hint and moves you to the next lab station.'),
                    h("button", { type: 'button', onClick: beginGuidedInvestigation, className: "rounded-lg bg-violet-600 px-3 py-2 text-[0.6875rem] font-bold text-white hover:bg-violet-700" }, '\u25B6 Begin investigation')
                  )
                : h("div", { className: "space-y-2" },
                    h("div", { className: "flex flex-wrap items-center justify-between gap-2 text-[0.625rem] font-black uppercase tracking-wide text-violet-700" },
                      h("span", null, 'Checkpoint ' + (guidedStepIndex + 1) + ' of ' + DNA_GUIDED_STEPS.length),
                      h("span", null, guidedStep.label)
                    ),
                    h("p", { className: "m-0 text-[0.75rem] font-bold text-slate-800" }, guidedStep.prompt),
                    h("div", { className: "flex flex-wrap gap-2", role: 'radiogroup', 'aria-label': guidedStep.prompt },
                      guidedStep.choices.map(function(choice) {
                        var selected = guidedSelectedAnswer === choice;
                        return h("button", { type: 'button', key: choice, role: 'radio', 'aria-checked': selected, tabIndex: selected || (guidedStep.choices.indexOf(guidedSelectedAnswer) < 0 && choice === guidedStep.choices[0]) ? 0 : -1, onKeyDown: navigateDnaRadio, onClick: function() { upd('guidedSelectedAnswer', choice); }, className: "rounded-lg border px-3 py-2 text-[0.6875rem] font-bold " + (selected ? 'border-violet-600 bg-violet-600 text-white' : 'border-slate-300 bg-white text-slate-700 hover:bg-violet-100') }, choice);
                      })
                    ),
                    h("div", { className: "flex flex-wrap items-center gap-2" },
                      h("button", { type: 'button', onClick: function() { checkGuidedAnswer(guidedSelectedAnswer); }, disabled: !guidedSelectedAnswer, className: "rounded-lg bg-slate-800 px-3 py-2 text-[0.6875rem] font-bold text-white disabled:cursor-not-allowed disabled:opacity-50" }, '\u2713 Check answer'),
                      guidedCurrentResult && guidedCurrentResult.correct && !guidedActionReady && guidedStep.action === 'confirmPairing' && h("button", { type: 'button', onClick: markGuidedAction, className: "rounded-lg bg-amber-700 px-3 py-2 text-[0.6875rem] font-bold text-white hover:bg-amber-700" }, guidedStep.actionText),
                      guidedCurrentResult && guidedCurrentResult.correct && !guidedActionReady && guidedStep.action !== 'confirmPairing' && h("span", { className: "text-[0.6875rem] font-bold text-amber-800", role: 'status' }, guidedActionInstruction(guidedStep)),
                      guidedCurrentResult && guidedCurrentResult.correct && guidedActionReady && h("button", { type: 'button', onClick: advanceGuidedInvestigation, className: "rounded-lg bg-emerald-700 px-3 py-2 text-[0.6875rem] font-bold text-white hover:bg-emerald-700" }, guidedStepIndex === DNA_GUIDED_STEPS.length - 1 ? 'Finish investigation' : 'Continue'),
                      guidedFeedback && h("span", { className: "text-[0.6875rem] font-bold text-slate-700", role: 'status' }, guidedFeedback)
                    )
                  )
          )
        ),
        !dnaFocusMode && h("details", { className: "dna-achievements" },
          h("summary", null,
            h("span", { "aria-hidden": "true" }, "🏆"),
            h("span", null, "Achievements"),
            h("span", { className: "dna-achievement-progress" }, earnedBadgeCount + "/" + DNA_BADGES.length)
          ),
          h("div", { className: "dna-badge-grid" },
            DNA_BADGES.map(function(b) {
              var earned = badges[b.id];
              return h("div", { key: b.id, className: "dna-badge", "data-earned": earned ? "true" : "false" },
                h("span", { className: "dna-badge-icon", "aria-hidden": "true" }, b.icon),
                h("span", null,
                  h("strong", null, b.label + (earned ? " · Earned" : " · Locked")),
                  h("small", null, b.desc)
                )
              );
            })
          )
        ),
        h("div", {className:"dna-quick-nav"},
          h("button",{ type:"button",onClick:function(e){showDnaSection(e,'.dna-tool-tab[aria-selected="true"]');} },
            t('stem.dna.return_station','Return to station')
          )
        ),

        // SR status
        h("div", { className: "sr-only", role: "status", 'aria-live': "polite" }, "DNA Lab: " + tab + " view")
      );

      // ═══════════════════════════════════════════════════════════════════
      // DNA EXPANSION SECTIONS — interactive genetics reference (2026-05-31)
      // ═══════════════════════════════════════════════════════════════════
      var d2 = (labToolData && labToolData.dna && typeof labToolData.dna === 'object' && !Array.isArray(labToolData.dna)) ? labToolData.dna : {};
      var expSection = d2.expSection || null;
      function setExp(patch) {
        var setter = _dnaSetDataRef.current;
        if (typeof setter !== 'function') return;
        setter(function(prev) {
          var prior = (prev && prev.dna) || {};
          return _safeMerge(prev, { dna: _safeMerge(prior, patch) });
        });
      }

      // ── Reference data ──
      var BASE_PAIRS = [
        { base: 'Adenine (A)', cat: 'Purine (2-ring)', pairs: 'Thymine (T) in DNA · Uracil (U) in RNA', bonds: '2 hydrogen bonds', icon: 'A', color: '#ef4444', notes: 'One of the four DNA bases. Paired with T via 2 H-bonds — weaker than G-C.' },
        { base: 'Thymine (T)', cat: 'Pyrimidine (1-ring)', pairs: 'Adenine (A)', bonds: '2 hydrogen bonds', icon: 'T', color: '#3b82f6', notes: 'DNA only — replaced by uracil in RNA. Methyl group at C5 distinguishes it from U.' },
        { base: 'Guanine (G)', cat: 'Purine (2-ring)', pairs: 'Cytosine (C)', bonds: '3 hydrogen bonds', icon: 'G', color: '#22c55e', notes: 'Stronger pairing than A-T due to 3 H-bonds. G-C rich regions are more thermally stable.' },
        { base: 'Cytosine (C)', cat: 'Pyrimidine (1-ring)', pairs: 'Guanine (G)', bonds: '3 hydrogen bonds', icon: 'C', color: '#f59e0b', notes: 'Pyrimidine. Subject to deamination → uracil (a major source of DNA damage).' },
        { base: 'Uracil (U)', cat: 'Pyrimidine (1-ring)', pairs: 'Adenine (A) in RNA', bonds: '2 hydrogen bonds', icon: 'U', color: '#a855f7', notes: 'RNA-only. Cheaper for cell to make than T; T more stable for genetic-info storage.' }
      ];

      var GENETIC_CODE = [
        { codon: 'AUG', aa: 'Met', name: t('stem.dna.methionine', 'Methionine'), note: t('stem.dna.start_codon', 'START codon') },
        { codon: 'UAA', aa: '—', name: 'STOP', note: 'ochre' },
        { codon: 'UAG', aa: '—', name: 'STOP', note: 'amber' },
        { codon: 'UGA', aa: '—', name: 'STOP', note: t('stem.dna.opal_sometimes_selenocysteine', 'opal (sometimes selenocysteine)') },
        { codon: 'UUU/UUC', aa: 'Phe', name: t('stem.dna.phenylalanine', 'Phenylalanine'), note: t('stem.dna.aromatic_hydrophobic', 'Aromatic, hydrophobic') },
        { codon: 'UUA/UUG/CUx', aa: 'Leu', name: t('stem.dna.leucine', 'Leucine'), note: t('stem.dna.6_codons_branched_hydrophobic', '6 codons. Branched, hydrophobic.') },
        { codon: 'AUU/AUC/AUA', aa: 'Ile', name: t('stem.dna.isoleucine', 'Isoleucine'), note: t('stem.dna.branched_hydrophobic', 'Branched, hydrophobic') },
        { codon: 'GUx', aa: 'Val', name: t('stem.dna.valine', 'Valine'), note: t('stem.dna.branched_hydrophobic_2', 'Branched, hydrophobic') },
        { codon: 'UCx/AGU/AGC', aa: 'Ser', name: t('stem.dna.serine', 'Serine'), note: t('stem.dna.polar_hydroxyl_side_chain_often_phosph', 'Polar, hydroxyl side chain. Often phosphorylated.') },
        { codon: 'ACx', aa: 'Thr', name: t('stem.dna.threonine', 'Threonine'), note: t('stem.dna.polar_hydroxyl_often_phosphorylated', 'Polar, hydroxyl. Often phosphorylated.') },
        { codon: 'UAU/UAC', aa: 'Tyr', name: t('stem.dna.tyrosine', 'Tyrosine'), note: t('stem.dna.aromatic_polar', 'Aromatic, polar') },
        { codon: 'UGU/UGC', aa: 'Cys', name: t('stem.dna.cysteine', 'Cysteine'), note: t('stem.dna.forms_disulfide_bonds_s_s_critical_for', 'Forms disulfide bonds (S-S). Critical for protein folding.') },
        { codon: 'UGG', aa: 'Trp', name: t('stem.dna.tryptophan', 'Tryptophan'), note: t('stem.dna.aromatic_hydrophobic_largest_amino_aci', 'Aromatic, hydrophobic. Largest amino acid.') },
        { codon: 'CCx', aa: 'Pro', name: t('stem.dna.proline', 'Proline'), note: t('stem.dna.rigid_ring_disrupts_helices', 'Rigid (ring). Disrupts α-helices.') },
        { codon: 'CAU/CAC', aa: 'His', name: t('stem.dna.histidine', 'Histidine'), note: t('stem.dna.basic_side_chain_active_site_of_many_e', 'Basic side chain. Active site of many enzymes (pKa near 7).') },
        { codon: 'CAA/CAG', aa: 'Gln', name: t('stem.dna.glutamine', 'Glutamine'), note: t('stem.dna.polar_amide_often_surface_exposed', 'Polar amide. Often surface-exposed.') },
        { codon: 'AAU/AAC', aa: 'Asn', name: t('stem.dna.asparagine', 'Asparagine'), note: t('stem.dna.polar_amide_common_n_glycosylation_sit', 'Polar amide. Common N-glycosylation site.') },
        { codon: 'AAA/AAG', aa: 'Lys', name: t('stem.dna.lysine', 'Lysine'), note: t('stem.dna.basic_long_side_chain_often_acetylated', 'Basic, long side chain. Often acetylated/methylated.') },
        { codon: 'CGx/AGA/AGG', aa: 'Arg', name: t('stem.dna.arginine', 'Arginine'), note: t('stem.dna.basic_guanidinium_group_6_codons_most_', 'Basic, guanidinium group. 6 codons — most degenerate.') },
        { codon: 'GAU/GAC', aa: 'Asp', name: t('stem.dna.aspartate', 'Aspartate'), note: t('stem.dna.acidic_often_active_site_nucleophile', 'Acidic. Often active-site nucleophile.') },
        { codon: 'GAA/GAG', aa: 'Glu', name: t('stem.dna.glutamate', 'Glutamate'), note: t('stem.dna.acidic_most_abundant_in_proteins', 'Acidic. Most abundant in proteins.') },
        { codon: 'GGx', aa: 'Gly', name: t('stem.dna.glycine', 'Glycine'), note: t('stem.dna.smallest_no_side_chain_high_flexibilit', 'Smallest. No side chain — high flexibility.') },
        { codon: 'GCx', aa: 'Ala', name: t('stem.dna.alanine', 'Alanine'), note: t('stem.dna.small_hydrophobic_generic_residue', 'Small, hydrophobic. "Generic" residue.') }
      ];

      var DNA_REPLICATION_STEPS = [
        { step: 1, name: t('stem.dna.initiation', 'Initiation'), enzymes: 'Helicase, SSBs, Topoisomerase', detail: t('stem.dna.helicase_unwinds_the_double_helix_at_o', 'Helicase unwinds the double helix at origins of replication. Single-strand binding proteins prevent re-annealing. Topoisomerase relieves the supercoiling tension ahead of the fork.') },
        { step: 2, name: t('stem.dna.primer_synthesis', 'Primer synthesis'), enzymes: 'Primase (RNA polymerase)', detail: t('stem.dna.primase_lays_down_short_10_nt_rna_prim', 'Primase lays down short (~10 nt) RNA primers — DNA polymerase needs a 3\'-OH to extend from, so it cannot start a new strand alone.') },
        { step: 3, name: t('stem.dna.leading_strand', 'Leading strand'), enzymes: 'DNA polymerase III (prokaryotes) / Pol δ (eukaryotes)', detail: t('stem.dna.synthesized_continuously_5_3_in_the_sa', 'Synthesized continuously 5\'→3\' in the same direction as the replication fork moves. One primer per origin.') },
        { step: 4, name: t('stem.dna.lagging_strand_okazaki_fragments', 'Lagging strand (Okazaki fragments)'), enzymes: 'DNA polymerase III / Pol δ + Pol α', detail: t('stem.dna.synthesized_in_short_100_1000_nt_fragm', 'Synthesized in short 100–1000 nt fragments (Okazaki fragments) because polymerase can only extend 5\'→3\'. Each fragment needs its own primer.') },
        { step: 5, name: t('stem.dna.primer_removal_gap_filling', 'Primer removal + gap filling'), enzymes: 'DNA polymerase I (prokaryotes) / RNase H + Pol δ (eukaryotes)', detail: t('stem.dna.rna_primers_are_excised_and_replaced_w', 'RNA primers are excised and replaced with DNA nucleotides.') },
        { step: 6, name: t('stem.dna.ligation', 'Ligation'), enzymes: 'DNA ligase', detail: t('stem.dna.joins_okazaki_fragments_by_forming_the', 'Joins Okazaki fragments by forming the final phosphodiester bond.') },
        { step: 7, name: t('stem.dna.proofreading', 'Proofreading'), enzymes: 'DNA Pol III 3\'→5\' exonuclease', detail: t('stem.dna.polymerase_checks_each_base_mismatches', 'Polymerase checks each base; mismatches removed and replaced. Lowers error rate from ~10⁻⁵ to ~10⁻⁷.') },
        { step: 8, name: t('stem.dna.mismatch_repair', 'Mismatch repair'), enzymes: 'MutS, MutL, MutH (prokaryotes); MSH, MLH (eukaryotes)', detail: t('stem.dna.catches_the_few_mismatches_that_escape', 'Catches the few mismatches that escape proofreading. Final error rate: ~10⁻¹⁰ per base pair.') }
      ];

      var TRANSCRIPTION_STEPS = [
        { step: 1, name: t('stem.dna.initiation_2', 'Initiation'), detail: t('stem.dna.rna_polymerase_binds_the_promoter_e_g_', 'RNA polymerase binds the promoter (e.g., TATA box ~25 bp upstream of transcription start). Helps melt the DNA double helix.') },
        { step: 2, name: t('stem.dna.elongation', 'Elongation'), detail: t('stem.dna.polymerase_reads_template_strand_3_5_s', 'Polymerase reads template strand 3\'→5\', synthesizing mRNA 5\'→3\'. Adds ~30 nucleotides per second in bacteria; ~10-50 in eukaryotes.') },
        { step: 3, name: t('stem.dna.termination', 'Termination'), detail: t('stem.dna.bacteria_rho_dependent_or_intrinsic_te', 'Bacteria: rho-dependent or intrinsic termination (hairpin loop). Eukaryotes: cleavage and polyadenylation signals.') },
        { step: 4, name: t('stem.dna.5_capping_eukaryotes', '5\' capping (eukaryotes)'), detail: t('stem.dna.7_methylguanosine_cap_added_to_5_end_h', '7-methylguanosine cap added to 5\' end. Helps ribosome recognize mRNA + protects from degradation.') },
        { step: 5, name: t('stem.dna.splicing_eukaryotes', 'Splicing (eukaryotes)'), detail: t('stem.dna.introns_removed_exons_joined_by_the_sp', 'Introns removed, exons joined by the spliceosome. Alternative splicing → multiple proteins from one gene.') },
        { step: 6, name: t('stem.dna.polyadenylation_eukaryotes', 'Polyadenylation (eukaryotes)'), detail: t('stem.dna.100_250_adenine_nucleotides_added_to_3', '~100-250 adenine nucleotides added to 3\' end. Stabilizes mRNA + signals export.') },
        { step: 7, name: t('stem.dna.nuclear_export_eukaryotes', 'Nuclear export (eukaryotes)'), detail: t('stem.dna.mature_mrna_exits_through_nuclear_pore', 'Mature mRNA exits through nuclear pore complexes to the cytoplasm.') }
      ];

      var TRANSLATION_STEPS = [
        { step: 1, name: t('stem.dna.initiation_3', 'Initiation'), detail: t('stem.dna.small_ribosomal_subunit_binds_mrna_ini', 'Small ribosomal subunit binds mRNA. Initiator tRNA (carrying Met) binds AUG start codon. Large subunit joins.') },
        { step: 2, name: t('stem.dna.elongation_2', 'Elongation'), detail: t('stem.dna.each_cycle_aminoacyl_trna_enters_a_sit', 'Each cycle: aminoacyl-tRNA enters A site → peptide bond forms (catalyzed by 23S rRNA, a ribozyme) → ribosome translocates one codon → tRNA shifts A→P→E.') },
        { step: 3, name: t('stem.dna.termination_2', 'Termination'), detail: t('stem.dna.stop_codon_uaa_uag_uga_recognized_by_r', 'Stop codon (UAA/UAG/UGA) recognized by release factors. Peptide released, ribosome dissociates.') },
        { step: 4, name: t('stem.dna.folding_modification', 'Folding + modification'), detail: t('stem.dna.chaperones_hsp70_groel_help_proteins_f', 'Chaperones (Hsp70, GroEL) help proteins fold correctly. Post-translational modifications: phosphorylation, glycosylation, cleavage, disulfide bonds.') }
      ];

      var MUTATION_TYPES = [
        { type: 'Substitution (point)', subtype: 'Silent', desc: t('stem.dna.codon_changes_but_amino_acid_is_the_sa', 'Codon changes but amino acid is the same (genetic code redundancy). No effect.') },
        { type: 'Substitution (point)', subtype: 'Missense', desc: t('stem.dna.codon_changes_different_amino_acid_eff', 'Codon changes → different amino acid. Effect ranges from none (conservative substitution) to severe (sickle cell: Glu→Val).') },
        { type: 'Substitution (point)', subtype: 'Nonsense', desc: t('stem.dna.codon_changes_stop_codon_truncated_pro', 'Codon changes → STOP codon. Truncated protein, usually non-functional.') },
        { type: 'Insertion', subtype: 'Frameshift (if not ÷3)', desc: t('stem.dna.adds_nucleotide_s_if_not_a_multiple_of', 'Adds nucleotide(s). If not a multiple of 3, shifts reading frame → all downstream codons changed. Usually severe.') },
        { type: 'Deletion', subtype: 'Frameshift (if not ÷3)', desc: t('stem.dna.removes_nucleotide_s_same_frameshift_c', 'Removes nucleotide(s). Same frameshift consequence as insertion.') },
        { type: 'Duplication', subtype: 'Gene/chromosome', desc: t('stem.dna.extra_copies_of_a_gene_or_region_can_l', 'Extra copies of a gene or region. Can lead to dosage effects (Down syndrome = extra chrom 21).') },
        { type: 'Inversion', subtype: 'Chromosomal', desc: t('stem.dna.segment_of_chromosome_flipped_may_disr', 'Segment of chromosome flipped. May disrupt genes at breakpoints.') },
        { type: 'Translocation', subtype: 'Chromosomal', desc: t('stem.dna.segment_moves_to_a_different_chromosom', 'Segment moves to a different chromosome. Famous: Philadelphia chromosome (CML; BCR-ABL fusion).') },
        { type: 'Repeat expansion', subtype: 'Trinucleotide repeat', desc: t('stem.dna.repeating_unit_e_g_cag_expands_across_', 'Repeating unit (e.g., CAG) expands across generations. Huntington\'s (CAG repeats in HTT), fragile X (CGG in FMR1), myotonic dystrophy.') }
      ];

      var CHROMOSOMES = [
        { name: t('stem.dna.human_autosomes', 'Human autosomes'), count: '22 pairs', detail: t('stem.dna.pairs_1_22_numbered_roughly_by_size_wi', 'Pairs 1-22 (numbered roughly by size, with exceptions: chr 21 is smaller than chr 22).') },
        { name: t('stem.dna.sex_chromosomes', 'Sex chromosomes'), count: '1 pair', detail: t('stem.dna.xx_female_or_xy_male_y_is_much_smaller', 'XX (female) or XY (male). Y is much smaller, carries few genes (~70) vs X (~800).') },
        { name: t('stem.dna.total_human_chromosomes', 'Total human chromosomes'), count: '46', detail: t('stem.dna.23_pairs_diploid_in_somatic_cells_game', '23 pairs (diploid in somatic cells). Gametes are haploid (23 chromosomes, no pairs).') },
        { name: t('stem.dna.total_human_genes', 'Total human genes'), count: '~20,000', detail: t('stem.dna.surprisingly_few_many_genes_produce_mu', 'Surprisingly few — many genes produce multiple proteins via alternative splicing. Much of the genome is regulatory or non-coding.') },
        { name: t('stem.dna.total_base_pairs_haploid', 'Total base pairs (haploid)'), count: '~3.2 billion', detail: t('stem.dna.if_stretched_out_1_8_m_of_dna_per_cell', 'If stretched out, ~1.8 m of DNA per cell. Packed into a nucleus ~10 µm across via histones + supercoiling.') },
        { name: t('stem.dna.mitochondrial_dna', 'Mitochondrial DNA'), count: '16,569 bp (circular)', detail: t('stem.dna.maternally_inherited_codes_for_37_gene', 'Maternally inherited. Codes for 37 genes (13 proteins, 22 tRNAs, 2 rRNAs). Multiple copies per mitochondrion.') }
      ];

      var DNA_VS_RNA = [
        { feature: 'Sugar', dna: 'Deoxyribose (no -OH at 2\')', rna: 'Ribose (-OH at 2\')' },
        { feature: 'Bases', dna: 'A, T, G, C', rna: 'A, U, G, C (uracil replaces thymine)' },
        { feature: 'Strands', dna: 'Double-stranded helix', rna: 'Usually single-stranded; can fold into 3D structures' },
        { feature: 'Stability', dna: 'Very stable; long-term info storage', rna: 'Less stable (the 2\'-OH makes it susceptible to hydrolysis)' },
        { feature: 'Length', dna: 'Very long (chromosomes)', rna: 'Short to medium; mRNA up to ~kb, rRNA few kb' },
        { feature: 'Location', dna: 'Mostly nucleus (eukaryotes) + mitochondria', rna: 'Nucleus, cytoplasm, ribosomes' },
        { feature: 'Function', dna: 'Genetic blueprint', rna: 'mRNA (messenger), tRNA (transfer), rRNA (ribosomal), regulatory (miRNA, lncRNA)' }
      ];

      var BIOTECH_TOOLS = [
        { name: t('stem.dna.pcr_polymerase_chain_reaction', 'PCR (Polymerase Chain Reaction)'), invented: '1983 (Kary Mullis)', desc: t('stem.dna.amplifies_a_specific_dna_segment_by_2_', 'Amplifies a specific DNA segment by 2ⁿ (n cycles). Uses heat-stable Taq polymerase. Foundation of modern molecular biology.') },
        { name: t('stem.dna.sanger_sequencing', 'Sanger sequencing'), invented: '1977 (Frederick Sanger)', desc: t('stem.dna.reads_dna_sequence_using_chain_termina', 'Reads DNA sequence using chain-terminating dideoxynucleotides. Read length ~800-1000 bp. Now largely replaced by next-gen sequencing.') },
        { name: t('stem.dna.next_gen_sequencing_ngs', 'Next-gen sequencing (NGS)'), invented: '2005+ (multiple)', desc: t('stem.dna.massively_parallel_sequences_millions_', 'Massively parallel — sequences millions of fragments simultaneously. Illumina dominates. ~100-300 bp reads, billions per run.') },
        { name: 'CRISPR-Cas9', invented: '2012 (Doudna, Charpentier, Zhang)', desc: t('stem.dna.programmable_gene_editing_guide_rna_ta', 'Programmable gene editing. Guide RNA targets Cas9 nuclease to specific DNA. Cuts allow gene knockout or HDR-mediated insertion. Nobel 2020.') },
        { name: t('stem.dna.crispr_base_editing', 'CRISPR base editing'), invented: '2016 (Liu lab)', desc: t('stem.dna.edits_a_single_base_without_double_str', 'Edits a single base without double-strand break. Lower off-target effects than Cas9.') },
        { name: t('stem.dna.restriction_enzymes', 'Restriction enzymes'), invented: '1970s (Smith, Nathans, Arber)', desc: t('stem.dna.bacterial_proteins_that_cut_dna_at_spe', 'Bacterial proteins that cut DNA at specific 4-8 bp sequences. Enabled recombinant DNA technology. Nobel 1978.') },
        { name: t('stem.dna.dna_ligase', 'DNA ligase'), invented: '1967', desc: t('stem.dna.joins_dna_fragments_via_phosphodiester', 'Joins DNA fragments via phosphodiester bonds. T4 DNA ligase is the workhorse for cloning.') },
        { name: t('stem.dna.gel_electrophoresis', 'Gel electrophoresis'), invented: '1960s', desc: t('stem.dna.separates_dna_fragments_by_size_in_an_', 'Separates DNA fragments by size in an electric field. Smaller fragments migrate faster through gel matrix.') },
        { name: t('stem.dna.microarrays', 'Microarrays'), invented: '1990s', desc: t('stem.dna.thousands_of_dna_probes_on_a_chip_meas', 'Thousands of DNA probes on a chip. Measure gene expression or detect SNPs in parallel.') },
        { name: t('stem.dna.single_cell_rna_seq', 'Single-cell RNA-seq'), invented: '2009+', desc: t('stem.dna.sequences_mrna_from_individual_cells_r', 'Sequences mRNA from individual cells. Reveals cell-type heterogeneity that bulk RNA-seq misses.') },
        { name: t('stem.dna.cryo_em_for_nucleic_acids', 'Cryo-EM for nucleic acids'), invented: '2010s+ (revolution)', desc: t('stem.dna.near_atomic_structures_of_rna_dna_comp', 'Near-atomic structures of RNA/DNA complexes without crystallization. Particularly powerful for ribosomes, spliceosomes, replisomes.') },
        { name: t('stem.dna.long_read_sequencing_pacbio_nanopore', 'Long-read sequencing (PacBio, Nanopore)'), invented: '2010s', desc: t('stem.dna.read_lengths_up_to_100kb_vs_illumina_s', 'Read lengths up to 100kb+ (vs Illumina\'s ~300bp). Better for structural variants, repeats, full-length transcripts.') }
      ];

      var DISEASES_AND_GENES = [
        { disease: 'Sickle cell anemia', gene: 'HBB (β-globin)', mutation: 'Glu6Val (GAG→GTG)', inheritance: 'Autosomal recessive', notes: 'Heterozygotes have malaria resistance — balanced polymorphism in malaria-endemic regions.' },
        { disease: 'Cystic fibrosis', gene: 'CFTR (chloride channel)', mutation: 'ΔF508 (Phe508 deletion, most common); 1900+ known mutations', inheritance: 'Autosomal recessive', notes: 'Carrier frequency ~1/25 in Europeans. Thick mucus in lungs + pancreas + gut.' },
        { disease: 'Huntington disease', gene: 'HTT', mutation: 'CAG repeat expansion (≥36 repeats)', inheritance: 'Autosomal dominant', notes: 'Anticipation: repeats expand across generations, earlier onset in offspring.' },
        { disease: 'BRCA-related breast/ovarian cancer', gene: 'BRCA1, BRCA2', mutation: '1000+ pathogenic variants', inheritance: 'Autosomal dominant (high penetrance)', notes: '60-85% lifetime breast cancer risk if pathogenic variant present. PARP inhibitors therapeutic.' },
        { disease: 'Phenylketonuria (PKU)', gene: 'PAH', mutation: '500+ variants', inheritance: 'Autosomal recessive', notes: 'Newborn screening (Guthrie test) — early dietary management (low Phe) prevents intellectual disability.' },
        { disease: 'Down syndrome', gene: 'Whole chr 21 (trisomy)', mutation: 'Three copies of chr 21', inheritance: 'Sporadic (non-disjunction)', notes: 'Most common autosomal aneuploidy. Risk increases with maternal age.' },
        { disease: 'Tay-Sachs disease', gene: 'HEXA', mutation: 'Various (1278insTATC common in Ashkenazi)', inheritance: 'Autosomal recessive', notes: 'Founder effect in Ashkenazi Jewish (~1/27 carriers) and French Canadian populations.' },
        { disease: 'Hemophilia A', gene: 'F8 (factor VIII)', mutation: 'Inversions, deletions, points', inheritance: 'X-linked recessive', notes: 'Mostly affects males. Famous in European royal families via Queen Victoria.' },
        { disease: 'Duchenne muscular dystrophy', gene: 'DMD (dystrophin)', mutation: 'Large deletions common', inheritance: 'X-linked recessive', notes: 'Largest gene known (~2.4 Mb, ~99% introns). Boys typically wheelchair-bound by adolescence.' },
        { disease: 'Lactose intolerance (adults)', gene: 'LCT (lactase)', mutation: 'Regulatory SNP (rs4988235) keeps gene "on" in adults', inheritance: 'Variable by population', notes: 'Persistence (continuing to make lactase as adult) is the derived trait — appeared with dairy-farming cultures.' }
      ];

      var EVOLUTION_CONCEPTS = [
        { concept: 'Natural selection', detail: t('stem.dna.differential_reproduction_based_on_her', 'Differential reproduction based on heritable variation. Genes that improve survival/reproduction become more common over generations.') },
        { concept: 'Mutation', detail: t('stem.dna.random_source_of_new_genetic_variation', 'Random source of new genetic variation. Most are neutral or harmful; rarely beneficial. Substrate for selection.') },
        { concept: 'Genetic drift', detail: t('stem.dna.random_changes_in_allele_frequency_esp', 'Random changes in allele frequency, especially in small populations. Founder effect + bottlenecks are extreme cases.') },
        { concept: 'Gene flow', detail: t('stem.dna.movement_of_alleles_between_population', 'Movement of alleles between populations via migration. Reduces between-population differences; increases within-population diversity.') },
        { concept: 'Speciation', detail: t('stem.dna.formation_of_new_species_usually_via_r', 'Formation of new species, usually via reproductive isolation. Allopatric (geographic separation) most common.') },
        { concept: 'Convergent evolution', detail: t('stem.dna.unrelated_organisms_evolve_similar_tra', 'Unrelated organisms evolve similar traits independently (wings in birds + bats + insects; eyes in vertebrates + cephalopods).') },
        { concept: 'Common ancestry', detail: t('stem.dna.all_life_shares_a_common_ancestor_luca', 'All life shares a common ancestor (LUCA). Evidence: shared genetic code, ribosomes, ATP, glycolysis, basic biochemistry.') },
        { concept: 'Phylogenetic tree', detail: t('stem.dna.diagram_showing_evolutionary_relations', 'Diagram showing evolutionary relationships. Increasingly built from DNA sequence comparisons rather than morphology.') },
        { concept: 'Hardy-Weinberg equilibrium', detail: t('stem.dna.allele_frequencies_stay_constant_under', 'Allele frequencies stay constant under no-evolution assumptions: large pop, random mating, no selection/mutation/migration/drift. p² + 2pq + q² = 1.') }
      ];

      var DNA_GLOSSARY = [
        { term: 'Gene', def: 'A segment of DNA that codes for a functional product (protein or RNA).' },
        { term: 'Allele', def: 'A variant of a gene. Different alleles can produce different versions of the same trait.' },
        { term: 'Genotype', def: 'The complete set of alleles an organism has.' },
        { term: 'Phenotype', def: 'The observable traits — result of genotype + environment + chance.' },
        { term: 'Homozygous', def: 'Two identical alleles at a locus (AA or aa).' },
        { term: 'Heterozygous', def: 'Two different alleles at a locus (Aa).' },
        { term: 'Dominant allele', def: 'Expressed in heterozygote. Capital letter (A).' },
        { term: 'Recessive allele', def: 'Only expressed in homozygote (aa). Lowercase (a).' },
        { term: 'Codominance', def: 'Both alleles fully expressed in heterozygote (ABO blood: AB shows both A + B antigens).' },
        { term: 'Incomplete dominance', def: 'Heterozygote has intermediate phenotype (red × white → pink flowers).' },
        { term: 'Locus', def: 'Specific physical location of a gene on a chromosome.' },
        { term: 'Genome', def: 'Complete set of an organism\'s DNA. Human ~3.2 billion bp.' },
        { term: 'Chromosome', def: 'Single, long, condensed DNA molecule with associated proteins (mainly histones).' },
        { term: 'Chromatin', def: 'DNA + protein in the nucleus. Euchromatin (loose, active) vs heterochromatin (condensed, inactive).' },
        { term: 'Exon', def: 'Coding region of a gene; retained in mature mRNA.' },
        { term: 'Intron', def: 'Non-coding region of a gene; removed by splicing.' },
        { term: 'Promoter', def: 'DNA sequence where RNA polymerase binds to start transcription. ~25-100 bp upstream of gene.' },
        { term: 'Codon', def: 'Three-nucleotide sequence specifying one amino acid (or stop signal). 64 possible codons.' },
        { term: 'Anticodon', def: 'Three-nucleotide sequence on tRNA that pairs with mRNA codon during translation.' },
        { term: 'Ribosome', def: 'Cellular machine that synthesizes proteins. Made of rRNA + proteins. Catalytic activity is in the 23S rRNA — it\'s a ribozyme.' },
        { term: 'tRNA', def: 'Transfer RNA. Adapter molecule that carries amino acids to the ribosome based on codon-anticodon pairing.' },
        { term: 'mRNA', def: 'Messenger RNA. Carries genetic code from DNA to ribosomes for translation.' },
        { term: 'rRNA', def: 'Ribosomal RNA. Structural + catalytic component of ribosomes. Most abundant RNA in cells.' },
        { term: 'siRNA / miRNA', def: 'Small interfering / microRNA. Regulatory RNAs that silence gene expression via RNAi pathway. Therapeutic + research tools.' },
        { term: 'Plasmid', def: 'Small, circular DNA found in bacteria, separate from chromosomes. Often carries antibiotic resistance. Workhorse of molecular cloning.' },
        { term: 'Karyotype', def: 'Visual representation of an individual\'s full chromosome set. Reveals numerical or large structural abnormalities.' },
        { term: 'Pedigree', def: 'Diagram tracing a trait through a family tree. Reveals inheritance pattern (dominant/recessive, autosomal/sex-linked).' },
        { term: 'Epigenetics', def: 'Heritable changes in gene expression NOT caused by changes in DNA sequence. Methylation, histone modification, etc.' },
        { term: 'Telomere', def: 'Repetitive DNA at chromosome ends (TTAGGG in vertebrates). Shortens with each division — linked to aging.' },
        { term: 'Centromere', def: 'Constricted region where sister chromatids attach. Site of kinetochore + spindle attachment during cell division.' }
      ];

      var DNA_REFERENCE_GROUPS = [
        { id: 'dna', label: t('stem.dna.dna_basics', 'DNA Basics'), color: 'emerald', tabs: [
          { id: 'bases', label: t('stem.dna.base_pairs', 'Base pairs'), icon: '🅰🅣' },
          { id: 'code', label: t('stem.dna.genetic_code', 'Genetic code'), icon: '🔡' },
          { id: 'replication', label: t('stem.dna.dna_replication_2', 'DNA replication'), icon: '🔄' },
          { id: 'transcription', label: t('stem.dna.transcription', 'Transcription'), icon: '✍' },
          { id: 'translation', label: t('stem.dna.translation', 'Translation'), icon: '🏭' },
          { id: 'dnarna', label: t('stem.dna.dna_vs_rna', 'DNA vs RNA'), icon: '⇌' },
          { id: 'mutations', label: t('stem.dna.mutations_2', 'Mutations'), icon: '⚠' },
          { id: 'amino', label: t('stem.dna.amino_acids', 'Amino acids'), icon: '⚕' },
          { id: 'mutInquiry', label: t('stem.dna.mutation_inquiry', 'Mutation Inquiry'), icon: '🔬' }
        ] },
        { id: 'cell', label: t('stem.dna.cell_organelles', 'Cell & Organelles'), color: 'teal', tabs: [
          { id: 'organelles', label: t('stem.dna.cell_organelles_2', 'Cell organelles'), icon: '🔬' },
          { id: 'celltypes', label: t('stem.dna.cell_types', 'Cell types'), icon: '🧫' },
          { id: 'pathways', label: t('stem.dna.cell_pathways', 'Cell pathways'), icon: '⇄' },
          { id: 'periodtable_bio', label: t('stem.dna.bio_elements', 'Bio elements'), icon: '⌬' },
          { id: 'devel', label: t('stem.dna.embryology', 'Embryology'), icon: '🥚' }
        ] },
        { id: 'genetics', label: t('stem.dna.genetics_inheritance', 'Genetics & Inheritance'), color: 'lime', tabs: [
          { id: 'chromosomes', label: t('stem.dna.chromosomes', 'Chromosomes'), icon: '🧬' },
          { id: 'meiosis', label: t('stem.dna.meiosis_vs_mitosis', 'Meiosis vs mitosis'), icon: '⊞' },
          { id: 'mendel', label: t('stem.dna.mendelian_genetics', 'Mendelian genetics'), icon: '🫛' },
          { id: 'epigenetics', label: t('stem.dna.epigenetics', 'Epigenetics'), icon: '✎' },
          { id: 'genomes', label: t('stem.dna.genome_sizes', 'Genome sizes'), icon: '📏' },
          { id: 'famousgenes', label: t('stem.dna.famous_genes', 'Famous genes'), icon: '⌬' }
        ] },
        { id: 'biotech', label: t('stem.dna.biotech_lab', 'Biotech & Lab'), color: 'cyan', tabs: [
          { id: 'biotech', label: t('stem.dna.biotech_tools', 'Biotech tools'), icon: '🔬' },
          { id: 'biotech2', label: t('stem.dna.biotech_apps', 'Biotech apps'), icon: '💉' },
          { id: 'pcr', label: t('stem.dna.pcr_lab', 'PCR + lab'), icon: '🧪' },
          { id: 'crispr', label: t('stem.dna.crispr_detail', 'CRISPR detail'), icon: '✂' },
          { id: 'sequencing', label: t('stem.dna.sequencing_tech', 'Sequencing tech'), icon: '📊' },
          { id: 'modelorg', label: t('stem.dna.model_organisms', 'Model organisms'), icon: '🧫' },
          { id: 'ethics', label: t('stem.dna.bioethics', 'Bioethics'), icon: '⚖' }
        ] },
        { id: 'health', label: t('stem.dna.disease_health', 'Disease & Health'), color: 'rose', tabs: [
          { id: 'diseases', label: t('stem.dna.disease_genes', 'Disease genes'), icon: '🏥' },
          { id: 'cancer', label: t('stem.dna.cancer_biology', 'Cancer biology'), icon: '⚕' },
          { id: 'immunity', label: t('stem.dna.immune_system', 'Immune system'), icon: '🛡' },
          { id: 'viruses', label: t('stem.dna.virus_families', 'Virus families'), icon: '🦠' },
          { id: 'microbiome', label: t('stem.dna.microbiome', 'Microbiome'), icon: '🦠' },
          { id: 'organ_systems', label: t('stem.dna.organ_systems', 'Organ systems'), icon: '🫀' },
          { id: 'hormones', label: t('stem.dna.hormones', 'Hormones'), icon: '⚛' },
          { id: 'vitamins', label: t('stem.dna.vitamins', 'Vitamins'), icon: '💊' },
          { id: 'neuro', label: t('stem.dna.neuroscience', 'Neuroscience'), icon: '🧠' }
        ] },
        { id: 'life', label: t('stem.dna.life_on_earth', 'Life on Earth'), color: 'amber', tabs: [
          { id: 'evolution', label: t('stem.dna.evolution', 'Evolution'), icon: '🌳' },
          { id: 'tree', label: t('stem.dna.tree_of_life', 'Tree of life'), icon: '🌳' },
          { id: 'ecology', label: t('stem.dna.ecology', 'Ecology'), icon: '🌍' },
          { id: 'animals2', label: t('stem.dna.animal_facts', 'Animal facts'), icon: '🐾' },
          { id: 'animal_groups', label: t('stem.dna.animal_groups', 'Animal groups'), icon: '🦁' },
          { id: 'famous_orgs', label: t('stem.dna.wild_dog_dna', 'Wild + dog DNA'), icon: '🐕' },
          { id: 'plants', label: t('stem.dna.plant_biology', 'Plant biology'), icon: '🌿' },
          { id: 'extinct', label: t('stem.dna.extinct_species', 'Extinct species'), icon: '🦕' }
        ] },
        { id: 'reference', label: t('stem.dna.reference', 'Reference'), color: 'slate', tabs: [
          { id: 'famous', label: t('stem.dna.history', 'History'), icon: '🕰' },
          { id: 'glossary', label: t('stem.dna.glossary', 'Glossary'), icon: '📖' }
        , { id: 'traceTrait', label: t('stem.dna.trace_trait', 'Trace trait'), icon: '🧬' }] }
      ];
      var dnaReferenceTopics = [];
      DNA_REFERENCE_GROUPS.forEach(function(group) { group.tabs.forEach(function(topic) { dnaReferenceTopics.push(topic); }); });
      var activeReferenceTopic = dnaReferenceTopics.find(function(topic) { return topic.id === expSection; }) || null;
      if (!activeReferenceTopic) expSection = null;
      function queueReferenceFocus(id, origin, section) {
        if (typeof document !== 'undefined' && origin && document.activeElement === origin) dnaReferenceFocusRef.current = { id: id, origin: origin, section: section };
      }
      function closeReferenceSection(event) {
        if (!activeReferenceTopic) return;
        queueReferenceFocus('dna-reference-topic-' + activeReferenceTopic.id, event && event.currentTarget, null);
        setExp({ expSection: null });
      }
      function backToReferenceTopic(event) {
        if (!activeReferenceTopic || typeof document === 'undefined' || document.activeElement !== event.currentTarget) return;
        var target = document.getElementById('dna-reference-topic-' + activeReferenceTopic.id);
        if (target) target.focus();
      }

      function expHeader() {
        return h('div', { className: 'mt-6 mb-2 flex items-center justify-between flex-wrap gap-2 p-3 rounded-xl bg-gradient-to-r from-emerald-50 to-teal-50 border-2 border-emerald-200' },
          h('div', null,
            h('h3', { id: 'dna-reference-heading', className: 'text-base font-black text-emerald-900' }, t('stem.dna.genetics_reference_library', '🧬 Genetics Reference Library')),
            h('div', { className: 'text-[0.6875rem] text-emerald-700 mt-0.5' }, t('stem.dna.interactive_references_pick_a_topic_be', 'Interactive references — pick a topic below to explore.'))
          ),
          expSection && h('button', {
            id: 'dna-reference-close', type: 'button', onClick: closeReferenceSection,
            className: 'transition-colors motion-reduce:transition-none px-3 py-1 rounded-md text-xs font-bold bg-white border border-emerald-300 text-emerald-700 hover:bg-emerald-100 active:scale-[0.97]'
          }, t('stem.dna.close_section', '✕ Close section'))
        );
      }

      function expTabBar() {
        // Biology sections grouped into 7 domains. The count is derived; all IDs
        // preserved. Groups: DNA Basics · Cell & Organelles · Genetics &
        // Inheritance · Biotech & Lab · Disease & Health · Life on Earth ·
        // Reference.

        var colors = {
          emerald: { fill: '#065f46', hover: '#ecfdf5' }, teal: { fill: '#115e59', hover: '#f0fdfa' },
          lime: { fill: '#3f6212', hover: '#f7fee7' }, cyan: { fill: '#155e75', hover: '#ecfeff' },
          rose: { fill: '#9f1239', hover: '#fff1f2' }, amber: { fill: '#92400e', hover: '#fffbeb' },
          slate: { fill: '#1e293b', hover: '#f8fafc' }
        };
        function renderBtn(topic, accent) {
          var active = expSection === topic.id;
          var palette = colors[accent] || colors.slate;
          return h('button', {
            key: topic.id, type: 'button', id: 'dna-reference-topic-' + topic.id, 'data-dna-reference-topic': topic.id,
            'aria-expanded': active, 'aria-controls': 'dna-reference-topic-panel',
            onClick: function(event) {
              if (!active) queueReferenceFocus('dna-reference-topic-panel', event.currentTarget, topic.id);
              setExp({ expSection: active ? null : topic.id });
            },
            style: { background: active ? palette.fill : '#fff', color: active ? '#fff' : '#334155', borderColor: active ? palette.fill : '#64748b', '--dna-reference-hover': palette.hover },
            className: 'dna-reference-topic px-2 py-1 rounded-md text-[0.6875rem] font-bold border'
          }, h('span', { 'aria-hidden': true }, topic.icon + ' '), h('span', null, topic.label), active && h('span', { 'aria-hidden': true }, ' · Open'));
        }
        return h('nav', { id: 'dna-reference-topics', 'aria-label': __alloT("stem.dna.a11y_biology_reference_topics", 'Biology reference topics'), className: 'mb-3 p-2 rounded-lg bg-slate-50 border border-slate-200 flex flex-col gap-1.5' },
          DNA_REFERENCE_GROUPS.map(function(group) {
            return h('div', { key: group.id, role: 'group', 'aria-labelledby': 'dna-reference-group-' + group.id, className: 'dna-reference-topic-group flex items-center gap-2 flex-wrap' },
              h('span', { id: 'dna-reference-group-' + group.id, className: 'dna-reference-group-label text-[0.625rem] font-extrabold tracking-widest uppercase min-w-[120px] text-right pr-1 border-r border-slate-300 shrink-0', style: { color: (colors[group.color] || colors.slate).fill } }, group.label),
              group.tabs.map(function(topic) { return renderBtn(topic, group.color); })
            );
          })
        );
      }

      function renderBasesSection() {
        return h('div', { className: 'rounded-xl bg-white border border-slate-200 p-4 shadow-sm' },
          h('h4', { className: 'text-sm font-black text-slate-800 mb-2' }, t('stem.dna.dna_rna_bases', '🅰🅣 DNA + RNA bases')),
          h('p', { className: 'text-[0.75rem] text-slate-700 mb-3 leading-relaxed' }, t('stem.dna.five_nitrogenous_bases_make_up_dna_rna', 'Five nitrogenous bases make up DNA + RNA: A, T, G, C (DNA); A, U, G, C (RNA). Purines (A, G) are 2-ringed; pyrimidines (T, U, C) are 1-ringed. Pairing follows specific H-bond patterns.')),
          h('div', { className: 'space-y-2' },
            BASE_PAIRS.map(function(b, i) {
              return h('div', { key: 'b'+i, className: 'p-3 rounded-lg bg-slate-50 border border-slate-200' },
                h('div', { className: 'flex items-center gap-3 mb-1' },
                  h('div', { className: 'w-10 h-10 rounded-full flex items-center justify-center text-white font-black text-lg tracking-tight', style: { background: b.color } }, b.icon),
                  h('div', { className: 'flex-1' },
                    h('div', { className: 'text-sm font-black text-slate-800' }, b.base),
                    h('div', { className: 'text-[0.6875rem] text-slate-600' }, b.cat + ' · ' + b.bonds)
                  )
                ),
                h('div', { className: 'text-[0.6875rem] text-slate-700 mb-1' }, h('strong', null, t('stem.dna.pairs_with', 'Pairs with: ')), b.pairs),
                h('div', { className: 'text-[0.6875rem] text-slate-700 leading-relaxed' }, b.notes)
              );
            })
          )
        );
      }

      function renderCodeSection() {
        return h('div', { className: 'rounded-xl bg-white border border-slate-200 p-4 shadow-sm' },
          h('h4', { className: 'text-sm font-black text-slate-800 mb-2' }, t('stem.dna.genetic_code_codon_table', '🔡 Genetic code — codon table')),
          h('p', { className: 'text-[0.75rem] text-slate-700 mb-3 leading-relaxed' }, t('stem.dna.64_codons_4_encode_20_amino_acids_3_st', '64 codons (4³) encode 20 amino acids + 3 stop signals. Code is redundant (degenerate) — most amino acids have multiple codons, usually differing in the 3rd position ("wobble"). Universal across nearly all life.')),
          h('div', { className: 'overflow-x-auto' },
            h('table', { className: 'min-w-full text-[0.6875rem] border-collapse' },
              h('thead', null,
                h('tr', { className: 'bg-slate-100' },
                  ['Codon(s)', 'AA', 'Name', 'Note'].map(function(hh, i) {
                    return h('th', { key: 'h'+i, scope: 'col', className: 'px-2 py-1 text-left font-bold text-slate-700 border-b border-slate-300' }, hh);
                  })
                )
              ),
              h('tbody', null,
                GENETIC_CODE.map(function(g, i) {
                  var isStop = g.aa === '—';
                  var isStart = g.note === 'START codon';
                  return h('tr', { key: 'g'+i, className: isStop ? 'bg-red-50' : isStart ? 'bg-emerald-50' : (i % 2 === 0 ? 'bg-white' : 'bg-slate-50') },
                    h('td', { className: 'px-2 py-1 text-slate-800 font-mono font-bold' }, g.codon),
                    h('td', { className: 'px-2 py-1 text-slate-800 font-mono font-bold' }, g.aa),
                    h('td', { className: 'px-2 py-1 text-slate-700' }, g.name),
                    h('td', { className: 'px-2 py-1 text-slate-600 text-[0.625rem] italic' }, g.note)
                  );
                })
              )
            )
          ),
          h('div', { className: 'mt-3 p-2.5 rounded-md bg-amber-50 border border-amber-200 text-[0.6875rem] text-amber-900' },
            h('strong', null, t('stem.dna.wobble', '💡 Wobble: ')), t('stem.dna.third_codon_position_pairs_less_strict', 'Third codon position pairs less strictly — a single tRNA can recognize multiple codons. Reduces the number of tRNAs needed (cells have ~30-40, not 64).')
          )
        );
      }

      function renderReplicationSection() {
        return h('div', { className: 'rounded-xl bg-white border border-slate-200 p-4 shadow-sm' },
          h('h4', { className: 'text-sm font-black text-slate-800 mb-2' }, t('stem.dna.dna_replication_3', '🔄 DNA replication')),
          h('p', { className: 'text-[0.75rem] text-slate-700 mb-3 leading-relaxed' }, t('stem.dna.semi_conservative_each_new_helix_has_o', 'Semi-conservative — each new helix has one parent + one newly-synthesized strand. Proven by Meselson-Stahl 1958. ~50 bp/sec in bacteria, ~50 bp/sec per fork in eukaryotes (but thousands of forks in parallel).')),
          h('div', { className: 'space-y-2' },
            DNA_REPLICATION_STEPS.map(function(s, i) {
              return h('div', { key: 's'+i, className: 'flex gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200' },
                h('div', { className: 'text-base font-black text-emerald-700 min-w-[28px] mt-0.5' }, s.step),
                h('div', { className: 'flex-1' },
                  h('div', { className: 'text-[0.75rem] font-black text-slate-800 mb-0.5' }, s.name),
                  h('div', { className: 'text-[0.625rem] font-bold text-emerald-700 mb-1' }, 'Enzymes: ', s.enzymes),
                  h('div', { className: 'text-[0.6875rem] text-slate-700 leading-relaxed' }, s.detail)
                )
              );
            })
          )
        );
      }

      function renderTranscriptionSection() {
        return h('div', { className: 'rounded-xl bg-white border border-slate-200 p-4 shadow-sm' },
          h('h4', { className: 'text-sm font-black text-slate-800 mb-2' }, t('stem.dna.transcription_dna_rna', '✍ Transcription (DNA → RNA)')),
          h('p', { className: 'text-[0.75rem] text-slate-700 mb-3 leading-relaxed' }, t('stem.dna.rna_polymerase_reads_dna_template_3_5_', 'RNA polymerase reads DNA template (3\'→5\') and synthesizes mRNA (5\'→3\'). In eukaryotes, the primary transcript is heavily processed before export.')),
          h('div', { className: 'space-y-2' },
            TRANSCRIPTION_STEPS.map(function(s, i) {
              return h('div', { key: 's'+i, className: 'flex gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200' },
                h('div', { className: 'text-base font-black text-emerald-700 min-w-[28px] mt-0.5' }, s.step),
                h('div', { className: 'flex-1' },
                  h('div', { className: 'text-[0.75rem] font-black text-slate-800 mb-0.5' }, s.name),
                  h('div', { className: 'text-[0.6875rem] text-slate-700 leading-relaxed' }, s.detail)
                )
              );
            })
          )
        );
      }

      function renderTranslationSection() {
        return h('div', { className: 'rounded-xl bg-white border border-slate-200 p-4 shadow-sm' },
          h('h4', { className: 'text-sm font-black text-slate-800 mb-2' }, t('stem.dna.translation_mrna_protein_2', '🏭 Translation (mRNA → protein)')),
          h('p', { className: 'text-[0.75rem] text-slate-700 mb-3 leading-relaxed' }, t('stem.dna.ribosome_reads_mrna_in_3_base_codons_a', 'Ribosome reads mRNA in 3-base codons and builds protein. ~10-20 amino acids per second in bacteria; ~3-5 in eukaryotes. Multiple ribosomes can translate the same mRNA (polyribosome).')),
          h('div', { className: 'space-y-2' },
            TRANSLATION_STEPS.map(function(s, i) {
              return h('div', { key: 's'+i, className: 'flex gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200' },
                h('div', { className: 'text-base font-black text-emerald-700 min-w-[28px] mt-0.5' }, s.step),
                h('div', { className: 'flex-1' },
                  h('div', { className: 'text-[0.75rem] font-black text-slate-800 mb-0.5' }, s.name),
                  h('div', { className: 'text-[0.6875rem] text-slate-700 leading-relaxed' }, s.detail)
                )
              );
            })
          )
        );
      }

      function renderMutationsSection() {
        return h('div', { className: 'rounded-xl bg-white border border-slate-200 p-4 shadow-sm' },
          h('h4', { className: 'text-sm font-black text-slate-800 mb-2' }, t('stem.dna.mutation_types', '⚠ Mutation types')),
          h('p', { className: 'text-[0.75rem] text-slate-700 mb-3 leading-relaxed' }, t('stem.dna.mutations_range_from_invisible_silent_', 'Mutations range from invisible (silent) to lethal. Their effect depends on what changes, where, and in which cell type (germline vs somatic).')),
          h('div', { className: 'space-y-2' },
            MUTATION_TYPES.map(function(m, i) {
              return h('div', { key: 'm'+i, className: 'p-3 rounded-lg bg-slate-50 border border-slate-200' },
                h('div', { className: 'flex items-baseline gap-2 mb-1' },
                  h('span', { className: 'text-[0.75rem] font-black text-slate-800' }, m.type),
                  h('span', { className: 'text-[0.625rem] font-bold ml-auto px-2 py-0.5 rounded bg-emerald-100 text-emerald-800' }, m.subtype)
                ),
                h('div', { className: 'text-[0.6875rem] text-slate-700 leading-relaxed' }, m.desc)
              );
            })
          )
        );
      }

      function renderChromosomesSection() {
        return h('div', { className: 'rounded-xl bg-white border border-slate-200 p-4 shadow-sm' },
          h('h4', { className: 'text-sm font-black text-slate-800 mb-2' }, t('stem.dna.human_chromosomes_genome', '🧬 Human chromosomes + genome')),
          h('div', { className: 'space-y-2' },
            CHROMOSOMES.map(function(c, i) {
              return h('div', { key: 'c'+i, className: 'flex items-baseline gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200' },
                h('div', { className: 'min-w-[180px]' },
                  h('div', { className: 'text-[0.75rem] font-black text-slate-800' }, c.name),
                  h('div', { className: 'text-[0.625rem] font-bold text-emerald-700 font-mono' }, c.count)
                ),
                h('div', { className: 'text-[0.6875rem] text-slate-700 leading-relaxed flex-1' }, c.detail)
              );
            })
          )
        );
      }

      function renderDnaRnaSection() {
        return h('div', { className: 'rounded-xl bg-white border border-slate-200 p-4 shadow-sm' },
          h('h4', { className: 'text-sm font-black text-slate-800 mb-2' }, t('stem.dna.dna_vs_rna_2', '⇌ DNA vs RNA')),
          h('div', { className: 'overflow-x-auto' },
            h('table', { className: 'min-w-full text-[0.6875rem] border-collapse' },
              h('thead', null,
                h('tr', { className: 'bg-slate-100' },
                  ['Feature', 'DNA', 'RNA'].map(function(hh, i) {
                    return h('th', { key: 'h'+i, scope: 'col', className: 'px-2 py-1 text-left font-bold text-slate-700 border-b border-slate-300' }, hh);
                  })
                )
              ),
              h('tbody', null,
                DNA_VS_RNA.map(function(d, i) {
                  return h('tr', { key: 'd'+i, className: i % 2 === 0 ? 'bg-white' : 'bg-slate-50' },
                    h('td', { className: 'px-2 py-1 text-slate-800 font-bold' }, d.feature),
                    h('td', { className: 'px-2 py-1 text-slate-700' }, d.dna),
                    h('td', { className: 'px-2 py-1 text-slate-700' }, d.rna)
                  );
                })
              )
            )
          )
        );
      }

      function renderBiotechSection() {
        return h('div', { className: 'rounded-xl bg-white border border-slate-200 p-4 shadow-sm' },
          h('h4', { className: 'text-sm font-black text-slate-800 mb-2' }, t('stem.dna.biotech_tools_2', '🔬 Biotech tools')),
          h('div', { className: 'space-y-1.5' },
            BIOTECH_TOOLS.map(function(bt, i) {
              return h('div', { key: 't'+i, className: 'p-2.5 rounded-lg bg-slate-50 border border-slate-200' },
                h('div', { className: 'flex items-baseline gap-2 mb-1 flex-wrap' },
                  h('span', { className: 'text-[0.75rem] font-black text-slate-800' }, bt.name),
                  h('span', { className: 'text-[0.625rem] font-bold ml-auto px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 italic' }, bt.invented)
                ),
                h('div', { className: 'text-[0.6875rem] text-slate-700 leading-relaxed' }, bt.desc)
              );
            })
          )
        );
      }

      function renderDiseasesSection() {
        return h('div', { className: 'rounded-xl bg-white border border-slate-200 p-4 shadow-sm' },
          h('h4', { className: 'text-sm font-black text-slate-800 mb-2' }, t('stem.dna.disease_causing_genes_examples', '🏥 Disease-causing genes (examples)')),
          h('p', { className: 'text-[0.75rem] text-slate-700 mb-3 leading-relaxed' }, t('stem.dna.a_sampling_of_well_characterized_genet', 'A sampling of well-characterized genetic disorders. Genetic counseling resources and current treatments evolve — verify with current literature for clinical decisions.')),
          h('div', { className: 'space-y-2' },
            DISEASES_AND_GENES.map(function(d, i) {
              return h('div', { key: 'd'+i, className: 'p-3 rounded-lg bg-slate-50 border border-slate-200' },
                h('div', { className: 'flex items-baseline gap-2 mb-1 flex-wrap' },
                  h('span', { className: 'text-[0.75rem] font-black text-slate-800' }, d.disease),
                  h('span', { className: 'text-[0.625rem] font-mono ml-auto px-2 py-0.5 rounded bg-emerald-100 text-emerald-800' }, d.gene)
                ),
                h('div', { className: 'text-[0.6875rem] text-slate-600 mb-1' }, h('strong', null, 'Inheritance: '), d.inheritance),
                h('div', { className: 'text-[0.6875rem] text-slate-600 mb-1' }, h('strong', null, 'Mutation: '), d.mutation),
                h('div', { className: 'text-[0.6875rem] text-slate-700 leading-relaxed italic' }, d.notes)
              );
            })
          )
        );
      }

      function renderEvolutionSection() {
        return h('div', { className: 'rounded-xl bg-white border border-slate-200 p-4 shadow-sm' },
          h('h4', { className: 'text-sm font-black text-slate-800 mb-2' }, t('stem.dna.evolution_concepts', '🌳 Evolution concepts')),
          h('div', { className: 'space-y-1.5' },
            EVOLUTION_CONCEPTS.map(function(c, i) {
              return h('div', { key: 'c'+i, className: 'p-2.5 rounded-lg bg-slate-50 border border-slate-200' },
                h('div', { className: 'text-[0.75rem] font-black text-emerald-900 mb-0.5' }, c.concept),
                h('div', { className: 'text-[0.6875rem] text-slate-700 leading-relaxed' }, c.detail)
              );
            })
          )
        );
      }

      // ── Cycle 4 of the inquiry-learning study: REASONING VERIFICATION ──
      // Refined H5: forced commitment of the ANSWER alone is not enough —
      // learner must commit to the REASONING ranking too; reveal verifies both.
      // Implementation: drag-rank 4 candidate explanations from most→least supporting.
      var PEDIGREE_PUZZLES = [
        {
          id: 'p1', title: t('stem.dna.family_a_three_generations_blue_eyes', 'Family A — three generations, blue eyes'),
          description: t('stem.dna.two_unaffected_parents_gen_i_have_one_', 'Two unaffected parents (gen I) have one affected child + one unaffected (gen II). The affected child + unaffected partner have one affected + one unaffected (gen III). Trait appears in roughly 25% of offspring of unaffected x unaffected matings.'),
          correctPattern: 'autosomal_recessive',
          expertRanking: ['skip_generations', 'unaffected_carriers', 'no_sex_bias', 'present_in_homozygote'],
          explanations: [
            { id: 'skip_generations', text: t('stem.dna.trait_skips_generations_unaffected_par', 'Trait skips generations (unaffected parents → affected child).') },
            { id: 'unaffected_carriers', text: t('stem.dna.parents_must_be_heterozygous_carriers_', 'Parents must be heterozygous carriers passing one recessive allele each.') },
            { id: 'no_sex_bias', text: t('stem.dna.affected_individuals_appear_in_both_se', 'Affected individuals appear in both sexes at roughly equal frequency.') },
            { id: 'present_in_homozygote', text: t('stem.dna.affected_aa_homozygous_carriers_aa_are', 'Affected = aa homozygous; carriers (Aa) are phenotypically unaffected.') }
          ]
        },
        {
          id: 'p2', title: t('stem.dna.family_b_color_blindness_across_three_', 'Family B — color blindness across three generations'),
          description: t('stem.dna.affected_grandfather_gen_i_has_unaffec', 'Affected grandfather (gen I) has unaffected daughter (gen II) and affected grandson via that daughter (gen III). No affected sons of unaffected fathers. Trait far more common in males.'),
          correctPattern: 'x_linked_recessive',
          expertRanking: ['male_bias', 'mother_carrier', 'skip_via_daughters', 'no_male_to_male'],
          explanations: [
            { id: 'male_bias', text: t('stem.dna.trait_shows_strong_male_bias_hemizygou', 'Trait shows strong male bias (hemizygous males express; females need two copies).') },
            { id: 'mother_carrier', text: t('stem.dna.unaffected_daughter_of_affected_grandf', 'Unaffected daughter of affected grandfather is an obligate carrier.') },
            { id: 'skip_via_daughters', text: t('stem.dna.trait_skips_generation_through_carrier', 'Trait skips generation through carrier daughters, then reappears in grandsons.') },
            { id: 'no_male_to_male', text: t('stem.dna.no_father_to_son_transmission_sons_inh', 'No father-to-son transmission (sons inherit Y from father, not X).') }
          ]
        },
        {
          id: 'p3', title: t('stem.dna.family_c_huntington_like_late_onset_tr', 'Family C — Huntington-like late-onset trait'),
          description: t('stem.dna.every_affected_individual_has_at_least', 'Every affected individual has at least one affected parent. Trait appears in every generation. ~50% of children of affected parents are affected. Equal in males + females.'),
          correctPattern: 'autosomal_dominant',
          expertRanking: ['every_gen', 'affected_parent_required', 'fifty_pct', 'no_sex_bias_dom'],
          explanations: [
            { id: 'every_gen', text: t('stem.dna.trait_appears_in_every_generation_no_s', 'Trait appears in every generation (no skipping).') },
            { id: 'affected_parent_required', text: t('stem.dna.every_affected_individual_has_at_least_2', 'Every affected individual has at least one affected parent.') },
            { id: 'fifty_pct', text: t('stem.dna.roughly_50_of_children_of_an_affected_', 'Roughly 50% of children of an affected heterozygote are affected.') },
            { id: 'no_sex_bias_dom', text: t('stem.dna.equal_frequency_in_males_females_autos', 'Equal frequency in males + females — autosomal, not sex-linked.') }
          ]
        }
      ];
      var PATTERN_OPTIONS = [
        { id: 'autosomal_dominant', label: t('stem.dna.autosomal_dominant', 'Autosomal dominant') },
        { id: 'autosomal_recessive', label: t('stem.dna.autosomal_recessive', 'Autosomal recessive') },
        { id: 'x_linked_dominant', label: t('stem.dna.x_linked_dominant', 'X-linked dominant') },
        { id: 'x_linked_recessive', label: t('stem.dna.x_linked_recessive', 'X-linked recessive') },
        { id: 'y_linked', label: 'Y-linked' },
        { id: 'mitochondrial', label: t('stem.dna.mitochondrial', 'Mitochondrial') }
      ];
      function renderTraceTraitSection() {
        var state = d2.traceTrait || { puzzles: {}, score: 0 };
        function puzzleState(puzzle, puzzles) {
          var saved = _safeOwnGet(puzzles, puzzle.id, null) || {};
          return _safeMerge3({ pick: null, revealed: false }, saved, {
            ranking: Array.isArray(saved.ranking) ? saved.ranking : puzzle.explanations.map(function(e) { return e.id; })
          });
        }
        // Derive defaults without writing during render. Each explicit action
        // reads fresh saved state so edits to another family cannot be overwritten.
        function updatePuzzle(puzzle, change) {
          var setter = _dnaSetDataRef.current;
          if (typeof setter !== 'function') return;
          setter(function(prev) {
            var prior = (prev && prev.dna) || {};
            var latest = prior.traceTrait || { puzzles: {}, score: 0 };
            var current = puzzleState(puzzle, latest.puzzles);
            var patch = change(current, latest);
            if (!patch) return prev;
            var puzzlePatch = {};
            if (_isSafeKey(puzzle.id)) puzzlePatch[puzzle.id] = _safeMerge(current, patch.puzzle);
            var next = _safeMerge(latest, {
              puzzles: _safeMerge(latest.puzzles, puzzlePatch)
            });
            if (patch.score !== undefined) next.score = patch.score;
            return _safeMerge(prev, { dna: _safeMerge(prior, { traceTrait: next }) });
          });
        }
        function reorderExplanations(puzzle, explanationId, direction) {
          updatePuzzle(puzzle, function(current) {
            if (current.revealed) return null;
            var from = current.ranking.indexOf(explanationId);
            var to = from + direction;
            if (from < 0 || to < 0 || to >= current.ranking.length) return null;
            var ranking = current.ranking.slice();
            ranking.splice(to, 0, ranking.splice(from, 1)[0]);
            var explanation = puzzle.explanations.find(function(e) { return e.id === explanationId; });
            return { puzzle: { ranking: ranking, moveFeedback: explanation.text + ' Moved to position ' + (to + 1) + ' of ' + ranking.length + '.' } };
          });
        }
        function revealPuzzle(puzzle) {
          updatePuzzle(puzzle, function(current, latest) {
            if (current.revealed || current.pick == null || current.ranking.length !== 4) return null;
            var bonus = current.pick === puzzle.correctPattern ? 1 : 0;
            return { puzzle: { revealed: true, moveFeedback: '' }, score: (latest.score || 0) + bonus };
          });
        }
        return h('section', { id: 'dna-trace-trait-panel', 'data-dna-trace-trait': true, role: 'region', 'aria-labelledby': 'dna-trace-trait-title', className: 'rounded-xl bg-white border border-slate-200 p-4 shadow-sm' },
          h('h4', { id: 'dna-trace-trait-title', className: 'text-sm font-black text-slate-800 mb-1' }, t('stem.dna.trace_the_trait', '🧬 Trace the trait')),
          h('p', { className: 'text-[0.75rem] text-slate-700 mb-3 leading-relaxed' },
            t('stem.dna.inheritance_pattern_reasoning_ranking_', 'Inheritance pattern + reasoning ranking — both must be committed before reveal. The reveal grades your ranking position-by-position, not just your final answer. Real inquiry requires you to know WHY, not just WHAT.')),
          PEDIGREE_PUZZLES.map(function(puzzle, pIdx) {
            var st = puzzleState(puzzle, state.puzzles);
            var canReveal = st.pick != null && st.ranking.length === 4 && !st.revealed;
            var diagnosisCorrect = st.revealed && st.pick === puzzle.correctPattern;
            var positionMatches = st.revealed ? st.ranking.map(function(id, i) { return id === puzzle.expertRanking[i]; }) : [];
            var rankingScore = positionMatches.filter(Boolean).length;
            var prefix = 'dna-trait-' + puzzle.id;
            var correctOption = PATTERN_OPTIONS.find(function(opt) { return opt.id === puzzle.correctPattern; });
            var verdict = st.revealed ? (diagnosisCorrect ? 'Pattern correct. ' : 'Pattern off. Correct pattern: ' + correctOption.label + '. ') + 'Ranking match: ' + rankingScore + '/4 positions.' : '';
            return h('section', { key: puzzle.id, 'data-dna-trait-puzzle': puzzle.id, 'aria-labelledby': prefix + '-title', className: 'mb-4 p-3 rounded-lg bg-slate-50 border border-slate-200' },
              h('div', { className: 'flex items-baseline gap-2 mb-1' },
                h('span', { className: 'text-[0.625rem] font-mono text-emerald-700 font-bold', 'aria-hidden': true }, '#' + (pIdx + 1)),
                h('h5', { id: prefix + '-title', className: 'text-[0.75rem] font-black text-slate-800' }, puzzle.title)
              ),
              h('p', { className: 'text-[0.6875rem] text-slate-700 mb-2 italic' }, puzzle.description),
              h('div', { id: prefix + '-pattern-label', className: 'text-[0.6875rem] font-bold text-slate-700 mb-1' }, t('stem.dna.1_inheritance_pattern', '1. Inheritance pattern:')),
              h('div', { 'data-dna-trait-patterns': puzzle.id, role: 'group', 'aria-labelledby': prefix + '-title ' + prefix + '-pattern-label', className: 'flex flex-wrap gap-1 mb-2' },
                PATTERN_OPTIONS.map(function(opt) {
                  var picked = st.pick === opt.id;
                  var correct = opt.id === puzzle.correctPattern;
                  var bg = st.revealed
                    ? (correct ? 'bg-green-700 text-white border-green-800' : (picked ? 'bg-red-100 text-red-800 border-red-300' : 'bg-white text-slate-500 border-slate-200'))
                    : (picked ? 'bg-emerald-200 text-emerald-900 border-emerald-400' : 'bg-white text-slate-600 border-slate-200 hover:bg-emerald-50');
                  return h('button', {
                    key: opt.id, type: 'button', 'data-dna-trait-pattern': opt.id,
                    'aria-disabled': !!st.revealed, tabIndex: st.revealed ? -1 : 0,
                    onClick: function() {
                      updatePuzzle(puzzle, function(current) { return current.revealed ? null : { puzzle: { pick: opt.id } }; });
                    },
                    'aria-pressed': picked ? 'true' : 'false',
                    className: 'px-2 py-1 rounded text-[0.6875rem] font-bold border transition-colors motion-reduce:transition-none ' + bg
                  }, h('span', null, opt.label),
                    picked && h('span', { className: 'block text-[0.625rem] font-black' }, st.revealed && correct ? 'Your choice — correct pattern' : 'Your choice'),
                    st.revealed && correct && !picked && h('span', { className: 'block text-[0.625rem] font-black' }, 'Correct pattern')
                  );
                })
              ),
              h('div', { id: prefix + '-ranking-label', className: 'text-[0.6875rem] font-bold text-slate-700 mb-1' }, t('stem.dna.2_rank_these_explanations_most_least_s', '2. Rank these explanations (most → least supporting):')),
              h('ol', { id: prefix + '-ranking', role: 'list', 'aria-labelledby': prefix + '-title ' + prefix + '-ranking-label', className: 'space-y-1 mb-2', style: { listStyle: 'none', padding: 0 } },
                st.ranking.map(function(eId, rIdx) {
                  var expl = puzzle.explanations.find(function(e) { return e.id === eId; });
                  if (!expl) return null;
                  var expertPos = puzzle.expertRanking.indexOf(eId);
                  var positionMatch = st.revealed && rIdx === expertPos;
                  return h('li', { key: eId, 'data-dna-trait-explanation': eId, className: 'dna-trait-row p-2 rounded border ' +
                    (st.revealed ? (positionMatch ? 'bg-green-100 border-green-300' : 'bg-amber-50 border-amber-300') : 'bg-white border-slate-300')
                  },
                    h('span', { className: 'font-mono font-bold text-[0.6875rem] text-slate-700', 'aria-hidden': true }, '#' + (rIdx + 1)),
                    h('span', { className: 'dna-trait-reason text-[0.6875rem] text-slate-700' }, expl.text),
                    h('span', { id: prefix + '-position-' + eId, className: 'sr-only' }, 'Position ' + (rIdx + 1) + ' of ' + st.ranking.length + '.'),
                    h('span', { className: 'dna-trait-moves' },
                      [{ id: 'up', delta: -1, label: t('stem.dna.move_up', 'Move up'), icon: '▲' }, { id: 'down', delta: 1, label: t('stem.dna.move_down', 'Move down'), icon: '▼' }].map(function(move) {
                        var unavailable = st.revealed || rIdx + move.delta < 0 || rIdx + move.delta >= st.ranking.length;
                        return h('button', { key: move.id, type: 'button', 'data-dna-trait-move': move.id,
                          'aria-label': move.label + ': ' + puzzle.title + ': ' + expl.text,
                          'aria-describedby': prefix + '-position-' + eId,
                          'aria-disabled': !!unavailable, tabIndex: unavailable ? -1 : 0,
                          onClick: function() { reorderExplanations(puzzle, eId, move.delta); },
                          className: 'px-2 py-0.5 rounded text-[0.6875rem] bg-slate-100 hover:bg-slate-200'
                        }, move.icon);
                      })
                    ),
                    st.revealed && h('span', { className: 'dna-trait-rank-result text-[0.625rem] font-bold ' + (positionMatch ? 'text-green-700' : 'text-amber-700') }, positionMatch ? '✓ exact' : 'expert pos #' + (expertPos + 1))
                  );
                })
              ),
              h('p', { id: prefix + '-move-status', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true', className: 'sr-only' }, st.moveFeedback || ''),
              h('div', { className: 'flex items-center gap-2 flex-wrap' },
                h('button', {
                  type: 'button', 'data-dna-trait-reveal': puzzle.id,
                  'aria-disabled': !canReveal, 'aria-describedby': st.revealed ? prefix + '-verdict' : !canReveal ? prefix + '-reveal-hint' : undefined,
                  onClick: function() { revealPuzzle(puzzle); },
                  className: 'px-3 py-1 rounded text-[0.6875rem] font-bold bg-emerald-700 text-white'
                }, st.revealed ? '✓ Revealed' : 'Reveal verdict'),
                !canReveal && !st.revealed && h('span', { id: prefix + '-reveal-hint', className: 'text-[0.625rem] text-slate-500 italic' }, st.pick == null ? 'Pick a pattern first' : 'Order all 4 explanations')
              ),
              h('p', { id: prefix + '-verdict', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true', className: 'mt-2 text-[0.6875rem] font-bold ' + (diagnosisCorrect ? 'text-green-700' : 'text-rose-700') }, verdict)
            );
          }),
          h('div', { className: 'mt-3 p-2 rounded bg-slate-100 border border-slate-200 text-[0.6875rem] text-slate-700 flex items-center gap-2 flex-wrap' },
            h('span', { 'aria-hidden': true }, '🎯'),
            h('strong', { 'data-dna-trait-score': true }, 'Pattern score: ' + (state.score || 0) + ' / ' + PEDIGREE_PUZZLES.length),
            h('span', { className: 'text-slate-600 ml-2 italic' }, t('stem.dna.notice_the_ranking_grade_is_independen', 'Notice: the ranking grade is independent of the pattern grade — you can identify the WHAT correctly but rank the WHY out of order.'))
          )
        );
      }

      function renderGlossarySection() {
        return h('div', { className: 'rounded-xl bg-white border border-slate-200 p-4 shadow-sm' },
          h('h4', { className: 'text-sm font-black text-slate-800 mb-2' }, t('stem.dna.genetics_glossary', '📖 Genetics glossary')),
          h('div', { className: 'space-y-1' },
            DNA_GLOSSARY.map(function(g, i) {
              return h('div', { key: 'g'+i, className: 'p-2 rounded-md bg-slate-50 border-l-4 border-l-emerald-400 border border-slate-200' },
                h('div', { className: 'text-[0.75rem] font-black text-emerald-900' }, g.term),
                h('div', { className: 'text-[0.6875rem] text-slate-700 leading-relaxed' }, g.def)
              );
            })
          )
        );
      }

      // ═════════════════════════════════════════════════════════════════════
      // ROUND 2 EXPANSION — Additional genetics references (2026-05-31)
      // ═════════════════════════════════════════════════════════════════════

      var GENOME_SIZES = [
        { organism: 'Ï†X174 (bacteriophage)', size: '~5,400 bp', genes: '11', notes: 'One of the smallest. First DNA genome sequenced (Sanger, 1977).' },
        { organism: 'HIV-1', size: '~9,700 bp', genes: '9', notes: 'RNA genome. Compact, with overlapping reading frames.' },
        { organism: 'E. coli', size: '~4.6 million bp', genes: '~4,300', notes: 'Workhorse of molecular biology. Circular chromosome.' },
        { organism: 'Yeast (S. cerevisiae)', size: '~12 million bp', genes: '~6,000', notes: 'First eukaryote sequenced (1996). 16 chromosomes.' },
        { organism: 'C. elegans (roundworm)', size: '~100 million bp', genes: '~20,000', notes: 'First multicellular sequenced. Cell-by-cell fate mapped.' },
        { organism: 'Fruit fly (D. melanogaster)', size: '~140 million bp', genes: '~14,000', notes: 'Classic genetics model. Polytene chromosomes.' },
        { organism: 'Arabidopsis (plant model)', size: '~135 million bp', genes: '~27,500', notes: 'First plant sequenced (2000).' },
        { organism: 'Pufferfish (Takifugu)', size: '~390 million bp', genes: '~22,000', notes: 'Compact vertebrate genome — little "junk" DNA.' },
        { organism: 'Human', size: '~3.0 billion bp', genes: '~20,000', notes: 'Reference draft 2001. Telomere-to-telomere finished 2022.' },
        { organism: 'Wheat', size: '~16 billion bp', genes: '~108,000', notes: 'Hexaploid (6 copies). Much larger than human.' },
        { organism: 'Axolotl (salamander)', size: '~32 billion bp', genes: '~23,000', notes: 'One of the largest sequenced. Lots of repetitive DNA.' },
        { organism: 'Paris japonica (plant)', size: '~150 billion bp', genes: 'unknown', notes: 'Largest known eukaryotic genome. ~50× bigger than human.' }
      ];

      var MEIOSIS_VS_MITOSIS = [
        { feature: 'Purpose', mitosis: 'Growth, repair, asexual reproduction', meiosis: 'Produce gametes (sperm, egg) for sexual reproduction' },
        { feature: 'Divisions', mitosis: '1', meiosis: '2 (meiosis I + meiosis II)' },
        { feature: 'Daughter cells', mitosis: '2', meiosis: '4' },
        { feature: 'Daughter chromosome count', mitosis: 'Same as parent (diploid → diploid)', meiosis: 'Half of parent (diploid → haploid)' },
        { feature: 'Genetic variation', mitosis: 'None (clones, barring mutations)', meiosis: 'Crossing over + independent assortment = huge variation' },
        { feature: 'Homologous pairing', mitosis: 'No', meiosis: 'Yes (synapsis in prophase I)' },
        { feature: 'Crossing over', mitosis: 'No', meiosis: 'Yes — exchanges DNA between homologs' },
        { feature: 'Where it happens', mitosis: 'All somatic cells', meiosis: 'Only germ cells (gonads)' }
      ];

      var MENDEL_LAWS = [
        { name: t('stem.dna.law_of_segregation', 'Law of Segregation'), description: t('stem.dna.during_gamete_formation_the_two_allele', 'During gamete formation, the two alleles for each gene separate so each gamete carries only one allele.'), example: 'Pea plant Tt (heterozygous) produces ½ T gametes and ½ t gametes.' },
        { name: t('stem.dna.law_of_independent_assortment', 'Law of Independent Assortment'), description: t('stem.dna.alleles_for_different_genes_assort_ind', 'Alleles for different genes assort independently of one another during gamete formation (genes on different chromosomes).'), example: 'A TtYy plant produces TY, Ty, tY, ty gametes in equal proportions.' },
        { name: t('stem.dna.law_of_dominance', 'Law of Dominance'), description: t('stem.dna.when_two_different_alleles_are_present', 'When two different alleles are present, one (dominant) is expressed while the other (recessive) is masked.'), example: 'In peas, purple (P) is dominant to white (p). Pp plants are purple.' }
      ];

      var MENDEL_RATIOS = [
        { cross: 'Monohybrid (Aa × Aa)', phenotype: '3:1', genotype: '1 AA : 2 Aa : 1 aa', notes: 'Classic dominance pattern.' },
        { cross: 'Dihybrid (AaBb × AaBb)', phenotype: '9:3:3:1', genotype: '16 combinations', notes: 'Independent assortment of two genes.' },
        { cross: 'Test cross (Aa × aa)', phenotype: '1:1', genotype: '1 Aa : 1 aa', notes: 'Used to determine if dominant phenotype is heterozygous or homozygous.' },
        { cross: 'Incomplete dominance (RR × WW)', phenotype: 'All pink', genotype: 'All RW', notes: 'Heterozygotes show blended phenotype. Snapdragons, four o\'clocks.' },
        { cross: 'Codominance (Iá´¬Iá´® blood type)', phenotype: 'AB blood', genotype: 'Both alleles expressed', notes: 'Both alleles fully expressed. Roan cattle (red + white = roan).' },
        { cross: 'X-linked recessive (carrier female)', phenotype: 'Affected sons (50%)', genotype: 'Xá´¬Xáµƒ × Xá´¬Y', notes: 'Pattern for hemophilia, color blindness, DMD.' }
      ];

      var EPIGENETIC_MECHANISMS = [
        { mechanism: 'DNA methylation', description: t('stem.dna.methyl_group_ch_added_to_cytosines_esp', 'Methyl group (–CH₃) added to cytosines, especially at CpG islands. Generally silences gene expression.'), example: 'Methylation of tumor-suppressor gene promoters can drive cancer.' },
        { mechanism: 'Histone modifications', description: t('stem.dna.acetylation_methylation_phosphorylatio', 'Acetylation, methylation, phosphorylation of histone tails. Changes chromatin packing.'), example: 'Histone acetylation → open chromatin → active transcription. Deacetylation → silent.' },
        { mechanism: 'Chromatin remodeling', description: t('stem.dna.atp_dependent_complexes_slide_or_eject', 'ATP-dependent complexes slide or eject nucleosomes to expose DNA.'), example: 'SWI/SNF complex repositions nucleosomes during gene activation.' },
        { mechanism: 'Non-coding RNA', description: t('stem.dna.mirna_lncrna_regulate_gene_expression_', 'miRNA, lncRNA regulate gene expression post-transcriptionally.'), example: 'XIST lncRNA coats one X chromosome in females → X-inactivation.' },
        { mechanism: 'Genomic imprinting', description: t('stem.dna.some_genes_expressed_only_from_materna', 'Some genes expressed only from maternal or paternal allele. Methylation marks.'), example: 'IGF2 expressed only from paternal allele; H19 only from maternal.' },
        { mechanism: 'Trans-generational inheritance', description: t('stem.dna.some_epigenetic_marks_survive_gametoge', 'Some epigenetic marks survive gametogenesis and pass to offspring.'), example: 'Dutch Hunger Winter (1944-45) descendants show altered metabolism, methylation patterns.' }
      ];

      var AMINO_ACIDS = [
        { letter: 'A', three: 'Ala', name: t('stem.dna.alanine_2', 'Alanine'), side: 'Nonpolar, hydrophobic', notes: 'Smallest after glycine. Common in protein cores.' },
        { letter: 'R', three: 'Arg', name: t('stem.dna.arginine_2', 'Arginine'), side: 'Basic, positively charged', notes: 'Long side chain. Binds DNA/RNA (negatively charged).' },
        { letter: 'N', three: 'Asn', name: t('stem.dna.asparagine_2', 'Asparagine'), side: 'Polar, uncharged', notes: 'Can be glycosylated. Hydrogen bonds with water.' },
        { letter: 'D', three: 'Asp', name: t('stem.dna.aspartate_2', 'Aspartate'), side: 'Acidic, negatively charged', notes: 'Active site of many enzymes.' },
        { letter: 'C', three: 'Cys', name: t('stem.dna.cysteine_2', 'Cysteine'), side: 'Polar, contains –SH', notes: 'Forms disulfide bonds (S-S) — stabilize protein folds.' },
        { letter: 'E', three: 'Glu', name: t('stem.dna.glutamate_2', 'Glutamate'), side: 'Acidic, negatively charged', notes: 'Important neurotransmitter (in brain).' },
        { letter: 'Q', three: 'Gln', name: t('stem.dna.glutamine_2', 'Glutamine'), side: 'Polar, uncharged', notes: 'Most abundant amino acid in blood.' },
        { letter: 'G', three: 'Gly', name: t('stem.dna.glycine_2', 'Glycine'), side: 'Nonpolar, smallest', notes: 'No side chain (just –H). Found in tight turns + collagen.' },
        { letter: 'H', three: 'His', name: t('stem.dna.histidine_2', 'Histidine'), side: 'Basic, can be neutral or +', notes: 'pKa near 6 — important in enzyme active sites (proton transfer).' },
        { letter: 'I', three: 'Ile', name: t('stem.dna.isoleucine_2', 'Isoleucine'), side: 'Nonpolar, hydrophobic', notes: 'Branched chain. Essential.' },
        { letter: 'L', three: 'Leu', name: t('stem.dna.leucine_2', 'Leucine'), side: 'Nonpolar, hydrophobic', notes: 'Most common in proteins. Branched chain. Essential.' },
        { letter: 'K', three: 'Lys', name: t('stem.dna.lysine_2', 'Lysine'), side: 'Basic, positively charged', notes: 'Long side chain. Often modified (acetylation, methylation) in histones.' },
        { letter: 'M', three: 'Met', name: t('stem.dna.methionine_2', 'Methionine'), side: 'Nonpolar, contains S', notes: 'Start codon. Sulfur in side chain. Essential.' },
        { letter: 'F', three: 'Phe', name: t('stem.dna.phenylalanine_2', 'Phenylalanine'), side: 'Nonpolar, aromatic', notes: 'Benzene ring. Hydrophobic core of proteins. Essential.' },
        { letter: 'P', three: 'Pro', name: t('stem.dna.proline_2', 'Proline'), side: 'Special — cyclic', notes: 'Side chain loops back to N. Creates kinks in protein chain.' },
        { letter: 'S', three: 'Ser', name: t('stem.dna.serine_2', 'Serine'), side: 'Polar, contains –OH', notes: 'Active site of serine proteases. Phosphorylation target.' },
        { letter: 'T', three: 'Thr', name: t('stem.dna.threonine_2', 'Threonine'), side: 'Polar, contains –OH', notes: 'Phosphorylation target. Essential.' },
        { letter: 'W', three: 'Trp', name: t('stem.dna.tryptophan_2', 'Tryptophan'), side: 'Nonpolar, aromatic', notes: 'Largest amino acid. Fluorescent — used for protein detection. Essential.' },
        { letter: 'Y', three: 'Tyr', name: t('stem.dna.tyrosine_2', 'Tyrosine'), side: 'Polar, aromatic with –OH', notes: 'Phosphorylation target in signaling.' },
        { letter: 'V', three: 'Val', name: t('stem.dna.valine_2', 'Valine'), side: 'Nonpolar, hydrophobic', notes: 'Branched chain. Sickle cell anemia: Glu→Val mutation in β-globin. Essential.' }
      ];

      var ORGANELLES = [
        { name: t('stem.dna.nucleus', 'Nucleus'), function: 'Houses DNA, controls gene expression, site of transcription', notes: 'Surrounded by double membrane (nuclear envelope). Pores allow regulated transport.' },
        { name: t('stem.dna.nucleolus', 'Nucleolus'), function: 'Produces ribosomal RNA + assembles ribosomes', notes: 'Dense region within the nucleus. Not membrane-bound.' },
        { name: t('stem.dna.mitochondrion', 'Mitochondrion'), function: 'Cellular respiration → ATP production', notes: 'Has own DNA (mtDNA, ~16,500 bp in humans). Maternally inherited. Endosymbiotic origin.' },
        { name: t('stem.dna.chloroplast_plants', 'Chloroplast (plants)'), function: 'Photosynthesis: light energy → glucose', notes: 'Has own DNA. Contains chlorophyll. Endosymbiotic origin (cyanobacterium).' },
        { name: t('stem.dna.endoplasmic_reticulum_rough', 'Endoplasmic reticulum (rough)'), function: 'Protein synthesis (ribosomes on surface), modification', notes: 'Continuous with nuclear envelope.' },
        { name: t('stem.dna.endoplasmic_reticulum_smooth', 'Endoplasmic reticulum (smooth)'), function: 'Lipid synthesis, detoxification, calcium storage', notes: 'No ribosomes. Abundant in liver cells.' },
        { name: t('stem.dna.golgi_apparatus', 'Golgi apparatus'), function: 'Modifies, sorts, packages proteins for secretion or delivery', notes: 'Stack of flattened sacs (cisternae).' },
        { name: t('stem.dna.lysosome', 'Lysosome'), function: 'Digestion via hydrolytic enzymes', notes: 'pH ~5 (acidic). Recycles cell components (autophagy).' },
        { name: t('stem.dna.peroxisome', 'Peroxisome'), function: 'Breakdown of fatty acids, detox of H₂O₂', notes: 'Contains catalase. Important in liver and kidney.' },
        { name: t('stem.dna.vacuole_plant_central', 'Vacuole (plant central)'), function: 'Storage, turgor pressure', notes: 'Can be 90% of plant cell volume. Maintains shape.' },
        { name: t('stem.dna.cytoskeleton', 'Cytoskeleton'), function: 'Structure, motility, intracellular transport', notes: 'Microtubules, microfilaments, intermediate filaments.' },
        { name: t('stem.dna.ribosome', 'Ribosome'), function: 'Protein synthesis (translation)', notes: 'Made of rRNA + protein. Free in cytoplasm or attached to rough ER.' },
        { name: t('stem.dna.cell_membrane', 'Cell membrane'), function: 'Selective barrier, signaling', notes: 'Phospholipid bilayer with embedded proteins (fluid mosaic model).' },
        { name: t('stem.dna.cell_wall_plants_fungi_bacteria', 'Cell wall (plants, fungi, bacteria)'), function: 'Structure, protection', notes: 'Plants: cellulose. Fungi: chitin. Bacteria: peptidoglycan.' }
      ];

      var CELL_TYPES = [
        { type: 'Prokaryote (bacteria/archaea)', size: '~1–10 μm', features: 'No nucleus or membrane-bound organelles. Circular DNA in nucleoid.', example: 'E. coli, Streptococcus' },
        { type: 'Eukaryote (general)', size: '~10–100 μm', features: 'Nucleus + organelles. Linear chromosomes with histones.', example: 'All animals, plants, fungi, protists' },
        { type: 'Neuron', size: 'soma ~10–100 μm; axon up to 1 m', features: 'Specialized for electrical signaling. Doesn\'t divide (mostly).', example: 'Brain, spinal cord, peripheral nerves' },
        { type: 'Red blood cell (RBC)', size: '~7–8 μm', features: 'No nucleus or organelles in mature form. Packed with hemoglobin.', example: 'Mammalian erythrocytes' },
        { type: 'White blood cell (lymphocyte)', size: '~7–15 μm', features: 'Immune surveillance. B cells make antibodies; T cells kill infected cells.', example: 'Lymph, blood, lymphoid tissue' },
        { type: 'Muscle cell (skeletal)', size: 'long fibers, up to many cm', features: 'Multinucleate. Packed with myofibrils (actin + myosin).', example: 'Biceps, quadriceps' },
        { type: 'Cardiac muscle', size: '~50–100 μm long', features: 'Branched. Intercalated discs synchronize contraction.', example: 'Heart' },
        { type: 'Smooth muscle', size: '~100 μm long', features: 'Involuntary, no striations. Around hollow organs.', example: 'Intestines, blood vessels, uterus' },
        { type: 'Epithelial cell', size: 'varies', features: 'Sheet-forming. Polarized (apical vs basal surfaces).', example: 'Skin, gut lining, glands' },
        { type: 'Sperm', size: '~50 μm long', features: 'Highly streamlined. Mitochondria for flagellum power. Haploid.', example: 'Male gamete' },
        { type: 'Egg (oocyte)', size: '~100 μm (human) up to ostrich egg', features: 'Huge cytoplasm with maternal mRNAs + organelles. Haploid.', example: 'Female gamete' },
        { type: 'Stem cell', size: 'varies', features: 'Can self-renew + differentiate. Pluripotent (ESCs) or multipotent (adult).', example: 'Bone marrow HSCs, embryonic stem cells, iPSCs' }
      ];

      var SEQUENCING_METHODS = [
        { name: t('stem.dna.sanger_sequencing_2', 'Sanger sequencing'), year: '1977', readLength: '~800 bp', cost: 'high per base', notes: 'Chain termination with ddNTPs. Still used for short, accurate reads. Used for Human Genome Project.' },
        { name: t('stem.dna.illumina_short_read_ngs', 'Illumina (short-read NGS)'), year: '~2007', readLength: '~150-300 bp', cost: 'low per base', notes: 'Sequencing by synthesis with reversible terminators. High throughput, dominates whole-genome sequencing.' },
        { name: t('stem.dna.ion_torrent', 'Ion Torrent'), year: '2010', readLength: '~200-400 bp', cost: 'moderate', notes: 'Detects H⁺ release as bases are added. No fluorescence — simpler optics.' },
        { name: t('stem.dna.pacbio_smrt', 'PacBio (SMRT)'), year: '2011', readLength: '10-100 kb', cost: 'moderate', notes: 'Long reads. Good for spanning repeats, structural variants, full transcripts.' },
        { name: t('stem.dna.oxford_nanopore', 'Oxford Nanopore'), year: '~2014', readLength: '1 kb – 4 Mb', cost: 'low per device', notes: 'Detects current changes as DNA passes through pore. Portable (MinION). Used in Ebola, COVID field sequencing.' },
        { name: t('stem.dna.hi_c_chromosome_conformation_capture', 'Hi-C / chromosome conformation capture'), year: '2009', readLength: 'paired-end', cost: 'high', notes: 'Maps 3D genome organization, scaffolds genomes. Reveals chromatin loops and TADs.' }
      ];

      var BIOETHICS = [
        { topic: 'Genetic privacy', detail: t('stem.dna.who_can_access_your_genome_gina_2008_u', 'Who can access your genome? GINA (2008, US) prohibits genetic discrimination in employment + health insurance, NOT life insurance.') },
        { topic: 'Direct-to-consumer testing', detail: t('stem.dna.23andme_ancestrydna_reveal_ancestry_he', '23andMe, AncestryDNA reveal ancestry + health risk. Concerns: incidental findings, accuracy, third-party data sharing.') },
        { topic: 'CRISPR germline editing', detail: t('stem.dna.in_2018_he_jiankui_edited_embryos_for_', 'In 2018, He Jiankui edited embryos for HIV resistance → twin births. Widely condemned. Most countries ban germline editing.') },
        { topic: 'Designer babies', detail: t('stem.dna.hypothetical_selection_or_editing_of_e', 'Hypothetical selection or editing of embryos for non-medical traits (height, IQ). Currently technically limited; ethically contested.') },
        { topic: 'Gene drives', detail: t('stem.dna.engineered_to_spread_through_wild_popu', 'Engineered to spread through wild populations (e.g., mosquito malaria-resistance). Potential ecological irreversibility.') },
        { topic: 'Genetic testing for disease', detail: t('stem.dna.should_we_test_for_untreatable_disease', 'Should we test for untreatable diseases (Huntington)? Some people choose not to know.') },
        { topic: 'Forensic DNA', detail: t('stem.dna.familial_dna_searches_solved_cold_case', 'Familial DNA searches solved cold cases (Golden State Killer, 2018) but raise privacy issues for relatives who never consented.') },
        { topic: 'Patenting genes', detail: t('stem.dna.us_supreme_court_2013_ruled_that_natur', 'US Supreme Court (2013) ruled that naturally-occurring DNA cannot be patented, but synthetic cDNA can.') },
        { topic: 'Equity in genomics', detail: t('stem.dna.reference_genomes_historically_eurocen', 'Reference genomes historically Eurocentric. Improving reference diversity is ongoing (e.g., human pangenome project).') }
      ];

      var DNA_HISTORY = [
        { year: '1865', who: 'Gregor Mendel', what: 'Pea plant experiments → laws of inheritance. Largely ignored until 1900.' },
        { year: '1869', who: 'Friedrich Miescher', what: 'Isolated "nuclein" (DNA) from pus cells. Didn\'t know its function.' },
        { year: '1928', who: 'Frederick Griffith', what: 'Transformation experiments in pneumonia bacteria → some "transforming principle" carries heredity.' },
        { year: '1944', who: 'Avery, MacLeod, McCarty', what: 'Showed Griffith\'s transforming principle is DNA.' },
        { year: '1952', who: 'Hershey + Chase', what: 'Blender experiment with radiolabeled phages confirmed DNA = genetic material.' },
        { year: '1953', who: 'Watson, Crick, Franklin, Wilkins', what: 'Double helix structure of DNA (using Franklin\'s Photo 51).' },
        { year: '1958', who: 'Meselson + Stahl', what: 'Showed DNA replication is semi-conservative.' },
        { year: '1961', who: 'Jacob + Monod', what: 'Operon model — how genes are regulated (lac operon in E. coli).' },
        { year: '1966', who: 'Nirenberg, Khorana, Holley', what: 'Cracked the genetic code — codon → amino acid mapping.' },
        { year: '1977', who: 'Frederick Sanger', what: 'Developed Sanger sequencing. Earlier (1958) sequenced insulin (proteins). Two Nobels.' },
        { year: '1983', who: 'Kary Mullis', what: 'Invented PCR (polymerase chain reaction).' },
        { year: '1990', who: 'NIH + international', what: 'Human Genome Project launched.' },
        { year: '2001', who: 'HGP + Celera', what: 'First draft of human genome published.' },
        { year: '2012', who: 'Doudna + Charpentier', what: 'CRISPR-Cas9 demonstrated as programmable gene-editing tool.' },
        { year: '2022', who: 'T2T consortium', what: 'First complete (telomere-to-telomere) human genome published.' }
      ];

      function renderGenomesSection() {
        return h('div', { className: 'rounded-xl bg-white border border-slate-200 p-4 shadow-sm' },
          h('h4', { className: 'text-sm font-black text-slate-800 mb-2' }, t('stem.dna.genome_sizes_across_life', '📏 Genome sizes across life')),
          h('p', { className: 'text-[0.75rem] text-slate-700 mb-3 leading-relaxed' }, t('stem.dna.genome_size_does_not_correlate_with_or', 'Genome size does not correlate with organism complexity (C-value paradox). Humans have similar gene counts to roundworms — much of "extra" DNA in larger genomes is non-coding.')),
          h('div', { className: 'overflow-x-auto' },
            h('table', { className: 'min-w-full text-[0.6875rem] border-collapse' },
              h('thead', null,
                h('tr', { className: 'bg-slate-100' },
                  ['Organism', 'Genome size', 'Genes', 'Notes'].map(function(hh, i) {
                    return h('th', { key: 'h'+i, scope: 'col', className: 'px-2 py-1 text-left font-bold text-slate-700 border-b border-slate-300' }, hh);
                  })
                )
              ),
              h('tbody', null,
                GENOME_SIZES.map(function(g, i) {
                  return h('tr', { key: 'g'+i, className: i % 2 === 0 ? 'bg-white' : 'bg-slate-50' },
                    h('td', { className: 'px-2 py-1 font-bold text-slate-800' }, g.organism),
                    h('td', { className: 'px-2 py-1 font-mono text-emerald-700 font-bold' }, g.size),
                    h('td', { className: 'px-2 py-1 font-mono text-slate-700' }, g.genes),
                    h('td', { className: 'px-2 py-1 text-slate-600 text-[0.625rem] italic' }, g.notes)
                  );
                })
              )
            )
          )
        );
      }

      function renderMeiosisSection() {
        return h('div', { className: 'rounded-xl bg-white border border-slate-200 p-4 shadow-sm' },
          h('h4', { className: 'text-sm font-black text-slate-800 mb-2' }, t('stem.dna.meiosis_vs_mitosis_2', '⊞ Meiosis vs Mitosis')),
          h('div', { className: 'overflow-x-auto' },
            h('table', { className: 'min-w-full text-[0.6875rem] border-collapse' },
              h('thead', null,
                h('tr', { className: 'bg-slate-100' },
                  ['Feature', 'Mitosis', 'Meiosis'].map(function(hh, i) {
                    return h('th', { key: 'h'+i, scope: 'col', className: 'px-2 py-1 text-left font-bold text-slate-700 border-b border-slate-300' }, hh);
                  })
                )
              ),
              h('tbody', null,
                MEIOSIS_VS_MITOSIS.map(function(r, i) {
                  return h('tr', { key: 'r'+i, className: i % 2 === 0 ? 'bg-white' : 'bg-slate-50' },
                    h('td', { className: 'px-2 py-1 font-bold text-slate-800' }, r.feature),
                    h('td', { className: 'px-2 py-1 text-slate-700' }, r.mitosis),
                    h('td', { className: 'px-2 py-1 text-emerald-700 font-medium' }, r.meiosis)
                  );
                })
              )
            )
          )
        );
      }

      function renderMendelSection() {
        return h('div', { className: 'rounded-xl bg-white border border-slate-200 p-4 shadow-sm' },
          h('h4', { className: 'text-sm font-black text-slate-800 mb-2' }, t('stem.dna.mendelian_genetics_2', '🫛 Mendelian genetics')),
          h('div', { className: 'mb-3' },
            h('h5', { className: 'text-[0.75rem] font-bold text-slate-700 mb-1' }, t('stem.dna.mendel_s_laws_1865', 'Mendel\'s Laws (1865)')),
            h('div', { className: 'space-y-2' },
              MENDEL_LAWS.map(function(L, i) {
                return h('div', { key: 'L'+i, className: 'p-3 rounded bg-slate-50 border border-slate-200' },
                  h('div', { className: 'text-[0.75rem] font-black text-slate-800 mb-1' }, L.name),
                  h('div', { className: 'text-[0.6875rem] text-slate-700 mb-1' }, L.description),
                  h('div', { className: 'text-[0.625rem] text-emerald-700 italic font-mono' }, '→ ' + L.example)
                );
              })
            )
          ),
          h('h5', { className: 'text-[0.75rem] font-bold text-slate-700 mb-1' }, t('stem.dna.common_cross_outcomes', 'Common cross outcomes')),
          h('div', { className: 'overflow-x-auto' },
            h('table', { className: 'min-w-full text-[0.6875rem] border-collapse' },
              h('thead', null,
                h('tr', { className: 'bg-slate-100' },
                  ['Cross', 'Phenotype ratio', 'Genotype', 'Notes'].map(function(hh, i) {
                    return h('th', { key: 'h'+i, scope: 'col', className: 'px-2 py-1 text-left font-bold text-slate-700 border-b border-slate-300' }, hh);
                  })
                )
              ),
              h('tbody', null,
                MENDEL_RATIOS.map(function(m, i) {
                  return h('tr', { key: 'm'+i, className: i % 2 === 0 ? 'bg-white' : 'bg-slate-50' },
                    h('td', { className: 'px-2 py-1 font-bold text-slate-800' }, m.cross),
                    h('td', { className: 'px-2 py-1 font-mono text-emerald-700 font-bold' }, m.phenotype),
                    h('td', { className: 'px-2 py-1 font-mono text-slate-700' }, m.genotype),
                    h('td', { className: 'px-2 py-1 text-slate-600 text-[0.625rem] italic' }, m.notes)
                  );
                })
              )
            )
          )
        );
      }

      function renderEpigeneticsSection() {
        return h('div', { className: 'rounded-xl bg-white border border-slate-200 p-4 shadow-sm' },
          h('h4', { className: 'text-sm font-black text-slate-800 mb-2' }, t('stem.dna.epigenetics_beyond_the_sequence', '✎ Epigenetics — beyond the sequence')),
          h('p', { className: 'text-[0.75rem] text-slate-700 mb-3 leading-relaxed' }, t('stem.dna.heritable_changes_in_gene_expression_t', 'Heritable changes in gene expression that don\'t involve changes to DNA sequence. Influenced by environment, diet, stress.')),
          h('div', { className: 'space-y-2' },
            EPIGENETIC_MECHANISMS.map(function(m, i) {
              return h('div', { key: 'm'+i, className: 'p-3 rounded-lg bg-slate-50 border border-slate-200' },
                h('div', { className: 'text-[0.75rem] font-black text-slate-800 mb-1' }, m.mechanism),
                h('div', { className: 'text-[0.6875rem] text-slate-700 mb-1' }, m.description),
                h('div', { className: 'text-[0.625rem] text-emerald-700 italic' }, '→ ' + m.example)
              );
            })
          )
        );
      }

      function renderAminoSection() {
        return h('div', { className: 'rounded-xl bg-white border border-slate-200 p-4 shadow-sm' },
          h('h4', { className: 'text-sm font-black text-slate-800 mb-2' }, t('stem.dna.the_20_standard_amino_acids', '⚕ The 20 standard amino acids')),
          h('p', { className: 'text-[0.75rem] text-slate-700 mb-3 leading-relaxed' }, t('stem.dna.building_blocks_of_proteins_9_are_esse', 'Building blocks of proteins. 9 are "essential" (can\'t be synthesized — must come from diet): His, Ile, Leu, Lys, Met, Phe, Thr, Trp, Val.')),
          h('div', { className: 'overflow-x-auto' },
            h('table', { className: 'min-w-full text-[0.6875rem] border-collapse' },
              h('thead', null,
                h('tr', { className: 'bg-slate-100' },
                  ['1-letter', '3-letter', 'Name', 'Side chain', 'Notes'].map(function(hh, i) {
                    return h('th', { key: 'h'+i, scope: 'col', className: 'px-2 py-1 text-left font-bold text-slate-700 border-b border-slate-300' }, hh);
                  })
                )
              ),
              h('tbody', null,
                AMINO_ACIDS.map(function(a, i) {
                  return h('tr', { key: 'a'+i, className: i % 2 === 0 ? 'bg-white' : 'bg-slate-50' },
                    h('td', { className: 'px-2 py-1 font-mono font-black text-emerald-700' }, a.letter),
                    h('td', { className: 'px-2 py-1 font-mono text-slate-700' }, a.three),
                    h('td', { className: 'px-2 py-1 font-bold text-slate-800' }, a.name),
                    h('td', { className: 'px-2 py-1 text-slate-700 text-[0.625rem]' }, a.side),
                    h('td', { className: 'px-2 py-1 text-slate-600 text-[0.625rem] italic' }, a.notes)
                  );
                })
              )
            )
          )
        );
      }

      function renderOrganellesSection() {
        return h('div', { className: 'rounded-xl bg-white border border-slate-200 p-4 shadow-sm' },
          h('h4', { className: 'text-sm font-black text-slate-800 mb-2' }, t('stem.dna.cell_organelles_3', '🔬 Cell organelles')),
          h('div', { className: 'space-y-2' },
            ORGANELLES.map(function(o, i) {
              return h('div', { key: 'o'+i, className: 'p-3 rounded-lg bg-slate-50 border border-slate-200' },
                h('div', { className: 'text-[0.75rem] font-black text-slate-800 mb-1' }, o.name),
                h('div', { className: 'text-[0.6875rem] text-emerald-700 font-bold mb-1' }, 'Function: ' + o.function),
                h('div', { className: 'text-[0.6875rem] text-slate-700 leading-relaxed' }, o.notes)
              );
            })
          )
        );
      }

      function renderCellTypesSection() {
        return h('div', { className: 'rounded-xl bg-white border border-slate-200 p-4 shadow-sm' },
          h('h4', { className: 'text-sm font-black text-slate-800 mb-2' }, t('stem.dna.cell_types_2', '🧫 Cell types')),
          h('div', { className: 'space-y-2' },
            CELL_TYPES.map(function(c, i) {
              return h('div', { key: 'c'+i, className: 'p-3 rounded-lg bg-slate-50 border border-slate-200' },
                h('div', { className: 'flex items-baseline gap-2 mb-1 flex-wrap' },
                  h('span', { className: 'text-[0.75rem] font-black text-slate-800' }, c.type),
                  h('span', { className: 'text-[0.625rem] text-emerald-700 font-mono ml-auto px-2 py-0.5 rounded bg-emerald-100' }, c.size)
                ),
                h('div', { className: 'text-[0.6875rem] text-slate-700 mb-1' }, c.features),
                h('div', { className: 'text-[0.625rem] text-slate-600 italic' }, 'Example: ' + c.example)
              );
            })
          )
        );
      }

      function renderSequencingSection() {
        return h('div', { className: 'rounded-xl bg-white border border-slate-200 p-4 shadow-sm' },
          h('h4', { className: 'text-sm font-black text-slate-800 mb-2' }, t('stem.dna.dna_sequencing_technologies', '📊 DNA sequencing technologies')),
          h('div', { className: 'space-y-2' },
            SEQUENCING_METHODS.map(function(s, i) {
              return h('div', { key: 's'+i, className: 'p-3 rounded-lg bg-slate-50 border border-slate-200' },
                h('div', { className: 'flex items-baseline gap-2 mb-1 flex-wrap' },
                  h('span', { className: 'text-[0.75rem] font-black text-slate-800' }, s.name),
                  h('span', { className: 'text-[0.625rem] text-slate-500 ml-auto font-mono' }, s.year)
                ),
                h('div', { className: 'flex gap-3 text-[0.625rem] mb-1' },
                  h('span', { className: 'font-mono text-emerald-700' }, 'Read length: ' + s.readLength),
                  h('span', { className: 'font-mono text-slate-600' }, 'Cost: ' + s.cost)
                ),
                h('div', { className: 'text-[0.6875rem] text-slate-700 leading-relaxed' }, s.notes)
              );
            })
          )
        );
      }

      function renderEthicsSection() {
        return h('div', { className: 'rounded-xl bg-white border border-slate-200 p-4 shadow-sm' },
          h('h4', { className: 'text-sm font-black text-slate-800 mb-2' }, t('stem.dna.bioethics_in_genetics', '⚖ Bioethics in genetics')),
          h('div', { className: 'space-y-2' },
            BIOETHICS.map(function(b, i) {
              return h('div', { key: 'b'+i, className: 'p-3 rounded-lg bg-slate-50 border-l-4 border-l-emerald-400 border border-slate-200' },
                h('div', { className: 'text-[0.75rem] font-black text-emerald-900 mb-0.5' }, b.topic),
                h('div', { className: 'text-[0.6875rem] text-slate-700 leading-relaxed' }, b.detail)
              );
            })
          )
        );
      }

      function renderFamousSection() {
        return h('div', { className: 'rounded-xl bg-white border border-slate-200 p-4 shadow-sm' },
          h('h4', { className: 'text-sm font-black text-slate-800 mb-2' }, t('stem.dna.history_of_genetics', '🕰 History of genetics')),
          h('div', { className: 'space-y-2' },
            DNA_HISTORY.map(function(d, i) {
              return h('div', { key: 'd'+i, className: 'p-3 rounded-lg bg-slate-50 border-l-4 border-l-emerald-400 border border-slate-200' },
                h('div', { className: 'flex items-baseline gap-2 mb-0.5' },
                  h('span', { className: 'text-[0.625rem] font-mono text-emerald-700 font-bold' }, d.year),
                  h('span', { className: 'text-[0.75rem] font-black text-emerald-900' }, d.who)
                ),
                h('div', { className: 'text-[0.6875rem] text-slate-700 leading-relaxed' }, d.what)
              );
            })
          )
        );
      }

      function renderMutInquirySection() {
        // Defaults are a read-only view of older saved inquiries. Deliberate actions
        // merge against the latest store so independent drafts and observations survive.
        function readIQ(saved) {
          return _safeMerge({ mutRate: 1e-7, popSize: 1e6, generations: 100, selection: 0, hypothesis: '', stuckRevealed: false, understood: false, explanation: '', log: [] }, saved);
        }
        function analyzeIQ(iq) {
        // expected number of beneficial mutations: μ * N * G * f_beneficial (≈1%)
        var totalMuts = iq.mutRate * iq.popSize * iq.generations;
        var beneficial = totalMuts * 0.01;
        // Probability one beneficial mutation sweeps to fixation. Use the full Kimura
        // (1962) diploid formula: (1 − e^(−2s)) / (1 − e^(−4Ns)). Special-cases:
        //   • s = 0 (neutral)   → 1/(2N)   (drift fixation)
        //   • Ns ≫ 1 (strong)    → ~2s     (Haldane limit)
        //   • Ns ≪ 1 (weak)      → ~1/(2N) (effectively neutral)
        // The old `2s` form contradicted both the widget's own neutral-mutation open
        // question ("s=0 → fixProb = 1/(2N)") AND the disclaimer text that already
        // recommended Kimura. Guard against overflow in exp(−4Ns) for large N·s.
        var s = iq.selection;
        var Ns = iq.popSize * s;
        var fixProb;
        if (s === 0) {
          fixProb = 1 / (2 * iq.popSize);
        } else if (Math.abs(4 * Ns) > 700) {
          // exp overflow → Haldane limit (or 0 if s < 0)
          fixProb = s > 0 ? 2 * s : 0;
        } else {
          var num = 1 - Math.exp(-2 * s);
          var den = 1 - Math.exp(-4 * Ns);
          fixProb = den === 0 ? 1 / (2 * iq.popSize) : num / den;
        }
        fixProb = Math.min(0.95, Math.max(0, fixProb));
        var expectedFixed = beneficial * fixProb;
        var state = expectedFixed < 0.01 ? 'static' : expectedFixed < 0.5 ? 'driftdom' : expectedFixed < 5 ? 'slowevo' : expectedFixed < 50 ? 'fastevo' : 'runaway';
          return { totalMuts: totalMuts, beneficial: beneficial, fixProb: fixProb, expectedFixed: expectedFixed, state: state };
        }
        var iq = readIQ(d2.mutInquiry);
        function setIQ(patch) {
          var setter = _dnaSetDataRef.current;
          if (typeof setter !== 'function') return;
          setter(function(prev) {
            var prior = (prev && prev.dna) || {};
            var current = readIQ(prior.mutInquiry);
            var change = typeof patch === 'function' ? patch(current) : patch;
            return _safeMerge(prev, { dna: _safeMerge(prior, { mutInquiry: _safeMerge(current, change) }) });
          });
        }
        function setKey(k, v) { var p = {}; p[k] = v; setIQ(p); }
        var analysis = analyzeIQ(iq);
        var totalMuts = analysis.totalMuts, beneficial = analysis.beneficial, fixProb = analysis.fixProb, expectedFixed = analysis.expectedFixed;
        var regimes = {
          static: { label: t('stem.dna.static', 'Static'), color: '#94a3b8', bg: '#1e293b', border: '#475569', desc: t('stem.dna.essentially_no_beneficial_fixation_exp', 'Essentially no beneficial fixation expected. Population is in mutation-selection balance or drift-only.') },
          driftdom: { label: 'Drift-dominated', color: '#22d3ee', bg: '#0a1f2e', border: '#0891b2', desc: t('stem.dna.drift_dominates_few_expected_fixations', 'Drift dominates: few expected fixations even though mutations occur. Common in small populations.') },
          slowevo: { label: t('stem.dna.slow_evolution', 'Slow evolution'), color: '#4ade80', bg: '#0a2e1a', border: '#16a34a', desc: t('stem.dna.a_handful_of_beneficial_mutations_expe', 'A handful of beneficial mutations expected to fix. Standard for most natural populations.') },
          fastevo: { label: t('stem.dna.fast_evolution', 'Fast evolution'), color: '#facc15', bg: '#2a2410', border: '#eab308', desc: t('stem.dna.many_fixations_expected_strong_selecti', 'Many fixations expected — strong selection, large population, or both. E.g., bacterial antibiotic resistance.') },
          runaway: { label: t('stem.dna.runaway_adaptation', 'Runaway adaptation'), color: '#f87171', bg: '#2a0a0a', border: '#dc2626', desc: t('stem.dna.extreme_regime_viruses_cancer_cell_lin', 'Extreme regime: viruses, cancer cell lines, asexual lab populations. Many simultaneous adaptive sweeps.') }
        };
        var sm = regimes[analysis.state];
        function scientificSpoken(value) {
          var parts = value.toExponential(1).split('e');
          var exponent = parseInt(parts[1], 10);
          return parts[0] + t('stem.dna.times_ten_power', ' times 10 to the power ') + (exponent < 0 ? t('stem.dna.minus_word', 'minus ') : '') + Math.abs(exponent);
        }
        var resultText = sm.label + ' · ~' + expectedFixed.toFixed(2) + t('stem.dna.fixations_expected_suffix', ' fixations expected');
        // The plotted x domain includes the full population control, including 10^10.
        function logX(v) { return 36 + (Math.log10(Math.max(1, v)) / 10) * 260; }
        function logY(v) { return 130 - Math.min(110, (Math.log10(Math.max(1e-12, v)) + 12) / 12 * 110); }
        function slider(key, label, min, max, step, value, display, spoken, help, parse) {
          var id = 'dna-inquiry-' + key;
          return h('div', { key: key, className: 'dna-inquiry-control' },
            h('div', { className: 'dna-inquiry-control-heading' },
              h('label', { htmlFor: id }, label),
              h('output', { htmlFor: id, 'aria-live': 'off', style: { color: sm.color, fontFamily: 'monospace', fontWeight: 700 } }, display)),
            h('input', { id: id, type: 'range', min: min, max: max, step: step, value: value,
              'aria-valuetext': spoken, 'aria-describedby': id + '-help',
              onChange: function(e) { setKey(key, parse(e.target.value)); } }),
            h('p', { id: id + '-help', className: 'dna-inquiry-help' }, help));
        }
        var fieldStyle = { width: '100%', padding: 8, borderRadius: 6, border: '1px solid #94a3b8', background: '#0a0a1a', color: '#e8f0f5', fontSize: 12, marginBottom: 10, resize: 'vertical' };
        var buttonStyle = { padding: '8px 10px', fontSize: 12, fontWeight: 700, borderRadius: 6, border: '1px solid #94a3b8', background: '#0a0a1a', color: sm.color, cursor: 'pointer' };
        return h('section', { 'data-dna-inquiry': '', 'aria-labelledby': 'dna-inquiry-heading', className: 'rounded-xl p-4', style: { background: sm.bg, border: '1px solid ' + sm.border, color: '#e8f0f5' } },
          h('style', null, [
            '[data-dna-inquiry]{min-width:0;overflow-wrap:anywhere}',
            '[data-dna-inquiry] :is(button,input,textarea){box-sizing:border-box;max-width:100%}',
            '[data-dna-inquiry] :is(button,input[type=range],textarea,.dna-inquiry-check){min-height:44px}',
            '[data-dna-inquiry] button{min-width:44px;white-space:normal}',
            '[data-dna-inquiry] input[type=range]{display:block;width:100%;accent-color:#e8f0f5;cursor:pointer}',
            '[data-dna-inquiry] .dna-inquiry-control-heading{display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:4px 12px;font-size:12px}',
            '[data-dna-inquiry] .dna-inquiry-control-heading label{color:#e8f0f5;font-weight:700}',
            '[data-dna-inquiry] .dna-inquiry-help{margin:0 0 8px;font-size:12px;color:#cbd5e1;line-height:1.5}',
            '[data-dna-inquiry] .dna-inquiry-controls,[data-dna-inquiry] .dna-inquiry-metrics{display:grid;gap:8px 12px;margin:0 0 12px}',
            '[data-dna-inquiry] .dna-inquiry-controls{grid-template-columns:repeat(2,minmax(0,1fr))}',
            '[data-dna-inquiry] .dna-inquiry-metrics{grid-template-columns:repeat(3,minmax(0,1fr))}',
            '[data-dna-inquiry] .dna-inquiry-actions{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px}',
            '[data-dna-inquiry] :is(button,input,textarea,[tabindex]):focus-visible{outline:3px solid #fff!important;outline-offset:-4px!important;box-shadow:inset 0 0 0 7px #0a0a1a!important;transition:none!important}',
            '[data-dna-inquiry] [hidden]{display:none!important}',
            '@media(max-width:560px){[data-dna-inquiry] .dna-inquiry-controls,[data-dna-inquiry] .dna-inquiry-metrics{grid-template-columns:minmax(0,1fr)}[data-dna-inquiry] .dna-inquiry-actions>button{flex-basis:100%}}',
            '@media(forced-colors:active){[data-dna-inquiry] :is(button,input,textarea,[tabindex]):focus-visible{outline-color:Highlight!important;box-shadow:none!important}[data-dna-inquiry] :is(button,textarea){border-color:ButtonText!important}}'
          ].join('')),
          h('h3', { id: 'dna-inquiry-heading', style: { margin: '0 0 4px', fontSize: 15, fontWeight: 800, color: sm.color, textTransform: 'uppercase', letterSpacing: 1 } }, t('stem.dna.mutation_inquiry_drift_selection_fixat', '🔬 Mutation Inquiry — Drift, Selection, Fixation')),
          h('p', { style: { margin: '0 0 8px', fontSize: 12, opacity: 0.85, lineHeight: 1.5 } }, t('stem.dna.set_per_base_mutation_rate_population_', 'Set mutation rate, population size, generations, and selection coefficient, then observe how the fixation estimate changes. The result updates live; record a hypothesis or pattern you notice.')),
          h('div', { id: 'dna-inquiry-result', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true', style: { display: 'inline-block', padding: '6px 10px', borderRadius: 12, background: sm.color, color: '#000', fontSize: 12, fontWeight: 800, marginBottom: 6 } }, resultText),
          h('p', { style: { margin: '0 0 10px', fontSize: 12, opacity: 0.8 } }, sm.desc),
          h('dl', { className: 'dna-inquiry-metrics' },
            [
              { id: 'total', label: t('stem.dna.total_mutations', 'Total mutations'), val: totalMuts.toExponential(2) },
              { id: 'beneficial', label: '~Beneficial', val: beneficial.toExponential(2) },
              { id: 'fixProb', label: t('stem.dna.fix_prob_kimura', 'Fix prob (Kimura)'), val: (fixProb * 100).toFixed(2) + '%' }
            ].map(function(m) {
              return h('div', { key: m.id, 'data-dna-inquiry-metric': m.id, style: { minWidth: 0, padding: 8, borderRadius: 4, background: '#0a0a1a', border: '1px solid ' + sm.border, textAlign: 'center' } },
                h('dt', { style: { fontSize: 12, color: '#cbd5e1' } }, m.label),
                h('dd', { style: { margin: 0, fontSize: 12, fontWeight: 700, color: sm.color, fontFamily: 'monospace' } }, m.val));
            })
          ),
          h('svg', {
            width: '100%', height: 160, viewBox: '0 0 320 160', role: 'img',
            'aria-label': t('stem.dna.population_mutation_chart', 'Population size and mutation rate chart comparing genetic drift and selection regimes.'),
            'aria-describedby': 'dna-inquiry-chart-description',
            style: { display: 'block', background: '#0a0a1a', borderRadius: 6, marginBottom: 10 }
          },
            h('line', { x1: 36, y1: 130, x2: 296, y2: 130, stroke: '#94a3b8' }),
            h('line', { x1: 36, y1: 20, x2: 36, y2: 130, stroke: '#94a3b8' }),
            [1, 100, 1e4, 1e6, 1e8, 1e10].map(function(p, i) { return h('text', { key: 'nx' + i, x: logX(p), y: 144, fill: '#94a3b8', fontSize: 10, textAnchor: 'middle' }, '10^' + Math.log10(p).toFixed(0)); }),
            [1e-10, 1e-7, 1e-4, 1e-1].map(function(r, i) { return h('text', { key: 'ry' + i, x: 32, y: logY(r) + 3, fill: '#94a3b8', fontSize: 10, textAnchor: 'end' }, '10^' + Math.log10(r).toFixed(0)); }),
            h('circle', { cx: logX(1e4), cy: logY(1e-8), r: 14, fill: '#22d3ee', opacity: 0.2 }),
            h('text', { x: logX(1e4) + 18, y: logY(1e-8) + 3, fill: '#22d3ee', fontSize: 10, fontWeight: 700 }, t('stem.dna.human_drift', 'human (drift)')),
            h('circle', { cx: logX(1e9), cy: logY(1e-9), r: 14, fill: '#4ade80', opacity: 0.2 }),
            h('text', { x: logX(1e9) - 5, y: logY(1e-9) + 3, fill: '#4ade80', fontSize: 10, fontWeight: 700, textAnchor: 'end' }, 'bacterial'),
            h('circle', { cx: logX(1e8), cy: logY(1e-5), r: 14, fill: '#f87171', opacity: 0.2 }),
            h('text', { x: logX(1e8) + 18, y: logY(1e-5) + 3, fill: '#f87171', fontSize: 10, fontWeight: 700 }, 'virus'),
            h('circle', { 'data-dna-inquiry-point': '', cx: logX(iq.popSize), cy: logY(iq.mutRate), r: 6, fill: sm.color, stroke: '#fff', strokeWidth: 1.5 }),
            h('text', { x: 160, y: 158, fill: '#94a3b8', fontSize: 10, textAnchor: 'middle' }, t('stem.dna.log_n_vs_log_circles_typical_regimes', 'log₁₀(N) vs log₁₀(μ) — circles = typical regimes'))
          ),
          h('p', { id: 'dna-inquiry-chart-description', className: 'dna-inquiry-help' },
            t('stem.dna.inquiry_chart_axes', 'Horizontal axis: population size N, 1 to 10 billion. Vertical axis: mutation rate μ. Both axes use logarithmic scales. The outlined point marks your settings: '),
            'N = ' + iq.popSize.toExponential(1) + ', μ = ' + iq.mutRate.toExponential(1) + '. ' + resultText + '. ',
            t('stem.dna.inquiry_chart_examples', 'Faded circles are illustrative reference points: human N = 1.0e+4, μ = 1.0e-8; bacterial N = 1.0e+9, μ = 1.0e-9; viral N = 1.0e+8, μ = 1.0e-5.')),
          h('div', { className: 'dna-inquiry-controls' },
            slider('mutRate', t('stem.dna.mutation_rate_log', 'Mutation rate μ (log)'), -10, -2, 0.5, Math.log10(iq.mutRate), iq.mutRate.toExponential(1),
              scientificSpoken(iq.mutRate) + t('stem.dna.mutation_rate_units', ' mutations per base per generation'),
              t('stem.dna.mutation_rate_log_help', 'Logarithmic scale: each step multiplies the mutation rate by about 3.16. Units: mutations per base per generation.'),
              function(v) { return Math.pow(10, parseFloat(v)); }),
            slider('popSize', t('stem.dna.population_size_n_log', 'Population size N (log)'), 1, 10, 0.5, Math.log10(iq.popSize), iq.popSize.toExponential(1),
              scientificSpoken(iq.popSize) + t('stem.dna.individuals_suffix', ' individuals'),
              t('stem.dna.population_log_help', 'Logarithmic scale: each step multiplies population size by about 3.16. Units: individuals.'),
              function(v) { return Math.pow(10, parseFloat(v)); }),
            slider('generations', t('stem.dna.generations', 'Generations'), 1, 10000, 1, iq.generations, iq.generations,
              iq.generations + t('stem.dna.generations_suffix', ' generations'),
              t('stem.dna.generations_help', 'Number of generations over which mutations are counted.'),
              function(v) { return parseInt(v, 10); }),
            slider('selection', t('stem.dna.selection_coef_s', 'Selection coef s'), 0, 0.5, 0.005, iq.selection, iq.selection.toFixed(3),
              iq.selection.toFixed(3) + t('stem.dna.selection_coefficient_suffix', ' selection coefficient'),
              t('stem.dna.selection_help', 'Selection coefficient: 0 is neutral; larger values increase the advantage of a beneficial mutation.'),
              function(v) { return parseFloat(v); })
          ),
          h('div', { className: 'dna-inquiry-actions' },
            h('button', { id: 'dna-inquiry-record', type: 'button', 'aria-controls': 'dna-inquiry-log', onClick: function() {
              var timestamp = new Date().toISOString().slice(11, 19);
              setIQ(function(current) {
                var currentAnalysis = analyzeIQ(current);
                return { log: current.log.concat([{ t: timestamp, mu: current.mutRate.toExponential(1), N: current.popSize.toExponential(1), g: current.generations, s: current.selection.toFixed(3), fix: currentAnalysis.expectedFixed.toFixed(2), state: regimes[currentAnalysis.state].label }]) };
              });
            }, style: Object.assign({ flex: 1 }, buttonStyle) }, t('stem.dna.log_this_evolutionary_regime', '📋 Log this evolutionary regime')),
            h('button', { id: 'dna-inquiry-reset', type: 'button', onClick: function() { setIQ({ mutRate: 1e-7, popSize: 1e6, generations: 100, selection: 0 }); }, style: buttonStyle }, t('stem.dna.reset_5', 'Reset'))
          ),
          h('h4', { id: 'dna-inquiry-log-heading', style: { fontSize: 12, margin: '0 0 4px' } }, t('stem.dna.inquiry_log_heading', 'Recorded observations')),
          h('p', { id: 'dna-inquiry-log-status', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true', className: 'dna-inquiry-help' }, iq.log.length ? iq.log.length + t('stem.dna.inquiry_log_count', ' observations saved. Showing the latest five; times are UTC.') : ''),
          h('div', { id: 'dna-inquiry-log', role: 'region', tabIndex: 0, 'aria-labelledby': 'dna-inquiry-log-heading', style: { maxHeight: 120, overflow: 'auto', padding: 8, borderRadius: 6, background: '#0a0a1a', border: '1px solid #94a3b8', marginBottom: 10, fontSize: 12, fontFamily: 'monospace', lineHeight: 1.5 } },
            iq.log.length ? h('ol', { start: Math.max(1, iq.log.length - 4), style: { paddingLeft: 24, margin: 0 } },
              iq.log.slice(-5).map(function(e, i) { return h('li', { key: iq.log.length - 5 + i }, e.t + '  ' + e.state + ' · μ' + e.mu + ' N' + e.N + ' g' + e.g + ' s' + e.s + ' → ' + e.fix); })) :
              h('p', { style: { margin: 0 } }, t('stem.dna.inquiry_log_empty', 'No observations recorded yet. Adjust the sliders, then log a regime to compare.'))),
          h('label', { htmlFor: 'dna-inquiry-hypothesis', style: { display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 4 } }, t('stem.dna.hypothesis_input', 'Evolutionary fixation hypothesis')),
          h('p', { id: 'dna-inquiry-hypothesis-help', className: 'dna-inquiry-help' }, t('stem.dna.your_hypothesis_which_slider_has_the_b', 'Your hypothesis (which slider has the biggest leverage on fixation rate? Why?)')),
          h('textarea', { id: 'dna-inquiry-hypothesis', value: iq.hypothesis, onChange: function(e) { setIQ({ hypothesis: e.target.value }); }, rows: 2, 'aria-label': t('stem.dna.hypothesis_input', 'Evolutionary fixation hypothesis'), 'aria-describedby': 'dna-inquiry-hypothesis-help', placeholder: t('stem.dna.e_g_selection_has_more_leverage_than_o', 'e.g., selection has more leverage than μ once N is large enough...'), style: fieldStyle }),
          h('button', { id: 'dna-inquiry-questions-toggle', type: 'button', 'aria-expanded': !!iq.stuckRevealed, 'aria-controls': 'dna-inquiry-questions', onClick: function() { setIQ(function(current) { return { stuckRevealed: !current.stuckRevealed }; }); }, style: Object.assign({ marginBottom: 10 }, buttonStyle) }, iq.stuckRevealed ? t('stem.dna.hide_open_questions', 'Hide open questions') : t('stem.dna.i_m_stuck_show_open_questions', "🤔 I'm stuck — show open questions")),
          h('div', { id: 'dna-inquiry-questions', hidden: !iq.stuckRevealed, role: 'region', 'aria-labelledby': 'dna-inquiry-questions-heading', style: { padding: 10, borderRadius: 6, background: '#0a0a1a', border: '1px dashed #94a3b8', fontSize: 12, marginBottom: 10, lineHeight: 1.5 } },
            h('h4', { id: 'dna-inquiry-questions-heading', style: { fontSize: 12, fontWeight: 700, color: sm.color, margin: '0 0 4px' } }, t('stem.dna.open_questions_no_answer_key', 'Open questions (no answer key)')),
            h('ul', { style: { margin: 0, paddingLeft: 16 } },
              h('li', null, t('stem.dna.when_does_the_regime_move_from_drift_d', 'When does the regime move from drift-dominated to selection-dominated? What does N·s tell you?')),
              h('li', null, t('stem.dna.why_are_antibiotic_resistance_and_vira', 'Why are antibiotic resistance and viral evolution so fast — which sliders are at their extreme?')),
              h('li', null, t('stem.dna.a_neutral_mutation_s_0_has_fixation_pr', 'A neutral mutation (s = 0) has fixation probability 1/(2N). What does that mean for large populations?')),
              h('li', null, t('stem.dna.could_the_same_population_size_be_drif', 'Could the same population size be "drift-dominated" for weak mutations and "selection-dominated" for strong ones simultaneously?'))
            )
          ),
          h('label', { htmlFor: 'dna-inquiry-understood', className: 'dna-inquiry-check', style: { display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, fontWeight: 700, cursor: 'pointer', marginBottom: 6 } },
            h('input', { id: 'dna-inquiry-understood', type: 'checkbox', checked: !!iq.understood, 'aria-controls': 'dna-inquiry-explanation-panel', onChange: function(e) { setIQ({ understood: e.target.checked }); } }),
            h('span', null, t('stem.dna.i_can_explain_why_this_n_g_s_combinati', 'I can explain why this μ × N × g × s combination yields this regime.'))
          ),
          h('div', { id: 'dna-inquiry-explanation-panel', hidden: !iq.understood },
            h('label', { htmlFor: 'dna-inquiry-explanation', style: { display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 4 } }, t('stem.dna.explanation_input', 'Evolutionary fixation explanation')),
            h('textarea', { id: 'dna-inquiry-explanation', value: iq.explanation, onChange: function(e) { setIQ({ explanation: e.target.value }); }, rows: 2, 'aria-label': t('stem.dna.explanation_input', 'Evolutionary fixation explanation'), placeholder: t('stem.dna.explain_in_your_own_words', 'Explain in your own words...'), style: fieldStyle })),
          h('p', { style: { margin: 0, fontSize: 11, fontStyle: 'italic', opacity: 0.6 } }, t('stem.dna.inquiry_widget_no_score_no_reveal_no_a', 'Inquiry widget — no score, no reveal, no answer dump. Uses the full Kimura (1962) diploid fixation formula (1−e^(−2s))/(1−e^(−4Ns)), which interpolates between Haldane\'s ~2s in the strong-selection limit (Ns≫1) and the neutral 1/(2N) in the drift limit (Ns≪1 or s=0).'))
        );
      }

      function renderActiveSection() {
        if (expSection === 'mutInquiry') return renderMutInquirySection();
        if (expSection === 'bases') return renderBasesSection();
        if (expSection === 'code') return renderCodeSection();
        if (expSection === 'replication') return renderReplicationSection();
        if (expSection === 'transcription') return renderTranscriptionSection();
        if (expSection === 'translation') return renderTranslationSection();
        if (expSection === 'mutations') return renderMutationsSection();
        if (expSection === 'chromosomes') return renderChromosomesSection();
        if (expSection === 'dnarna') return renderDnaRnaSection();
        if (expSection === 'biotech') return renderBiotechSection();
        if (expSection === 'diseases') return renderDiseasesSection();
        if (expSection === 'evolution') return renderEvolutionSection();
        if (expSection === 'genomes') return renderGenomesSection();
        if (expSection === 'meiosis') return renderMeiosisSection();
        if (expSection === 'mendel') return renderMendelSection();
        if (expSection === 'epigenetics') return renderEpigeneticsSection();
        if (expSection === 'amino') return renderAminoSection();
        if (expSection === 'organelles') return renderOrganellesSection();
        if (expSection === 'celltypes') return renderCellTypesSection();
        if (expSection === 'sequencing') return renderSequencingSection();
        if (expSection === 'ethics') return renderEthicsSection();
        if (expSection === 'famous') return renderFamousSection();
        if (expSection === 'pcr') return renderPcrSection();
        if (expSection === 'crispr') return renderCrisprSection();
        if (expSection === 'viruses') return renderVirusesSection();
        if (expSection === 'microbiome') return renderMicrobiomeSection();
        if (expSection === 'devel') return renderDevelSection();
        if (expSection === 'cancer') return renderCancerSection();
        if (expSection === 'immunity') return renderImmunitySection();
        if (expSection === 'neuro') return renderNeuroSection();
        if (expSection === 'tree') return renderTreeSection();
        if (expSection === 'biotech2') return renderBiotech2Section();
        if (expSection === 'animals2') return renderAnimals2Section();
        if (expSection === 'plants') return renderPlantsSection();
        if (expSection === 'famousgenes') return renderFamousGenesSection();
        if (expSection === 'modelorg') return renderModelorgSection();
        if (expSection === 'ecology') return renderEcologySection();
        if (expSection === 'periodtable_bio') return renderPeriodTableBioSection();
        if (expSection === 'pathways') return renderPathwaysSection();
        if (expSection === 'extinct') return renderExtinctSection();
        if (expSection === 'organ_systems') return renderOrganSystemsSection();
        if (expSection === 'hormones') return renderHormonesSection();
        if (expSection === 'vitamins') return renderVitaminsSection();
        if (expSection === 'animal_groups') return renderAnimalGroupsSection();
        if (expSection === 'famous_orgs') return renderFamousOrgsSection();
        if (expSection === 'traceTrait') return renderTraceTraitSection();
        if (expSection === 'glossary') return renderGlossarySection();
        return null;
      }

      var DOG_GENETICS = [
        { breed: 'Dalmatian', trait: 'Spots', genetics: 'Two genes (S + T loci). Born white; spots develop in first weeks.', notes: 'All Dalmatians historically had uric-acid metabolism mutation → kidney stone risk.' },
        { breed: 'Golden Retriever', trait: 'Coat color', genetics: 'E-locus extension gene — recessive ee gives yellow/red coat.', notes: 'All Goldens are ee for that locus. Variation in shade due to other genes.' },
        { breed: 'Border Collie', trait: 'Herding behavior', genetics: 'Strongly heritable behavioral trait. Several genes implicated.', notes: 'Most intelligent dog breed by some measures (vocabulary tests).' },
        { breed: 'Bulldog (English)', trait: 'Flat face', genetics: 'Brachycephalic syndrome. Selective breeding shaped skull dramatically.', notes: 'Most cannot give birth naturally — ~80% require C-section.' },
        { breed: 'Pug', trait: 'Curly tail + flat face', genetics: 'Similar brachycephalic genetics.', notes: 'Breathing + eye problems common.' },
        { breed: 'Greyhound', trait: 'Speed', genetics: 'Muscle composition + body proportions.', notes: 'Up to ~72 km/h. Heart proportionally larger than other breeds.' },
        { breed: 'Chihuahua', trait: 'Tiny size', genetics: 'IGF1 gene variants.', notes: 'Smallest dog breed. Adults 1-3 kg.' },
        { breed: 'Great Dane', trait: 'Huge size', genetics: 'IGF1 variants opposite of small breeds.', notes: 'Can reach 90+ kg. Short lifespan (~7 years).' },
        { breed: 'Husky / Malamute', trait: 'Blue eyes (some)', genetics: 'Variant near ALX4 gene.', notes: 'About 40% of Huskies have at least one blue eye.' },
        { breed: 'Poodle', trait: 'Curly hypoallergenic coat', genetics: 'KRT71 mutation → curl.', notes: '"Hypoallergenic" overstated — all dogs produce allergenic proteins.' },
        { breed: 'Basenji', trait: 'Doesn\'t bark', genetics: 'Unusual larynx shape.', notes: 'African breed. "Sings" or yodels instead. Genetically distinct from most modern breeds.' }
      ];

      var WILD_DNA_FACTS = [
        { fact: t('stem.dna.octopus_has_33_000_genes', 'Octopus has 33,000 genes'), detail: t('stem.dna.more_than_humans_20_000_many_novel_gen', 'More than humans (~20,000). Many novel genes for sensing + cognition.') },
        { fact: t('stem.dna.tardigrade_dna_repair', 'Tardigrade DNA repair'), detail: t('stem.dna.special_protein_dsup_wraps_dna_protect', 'Special protein (Dsup) wraps DNA + protects against X-ray damage. Studied for radiation therapy applications.') },
        { fact: t('stem.dna.naked_mole_rat_cancer_resistance', 'Naked mole rat cancer resistance'), detail: t('stem.dna.hypersensitive_contact_inhibition_high', 'Hypersensitive contact inhibition + high-molecular-weight hyaluronan. Cancer extremely rare.') },
        { fact: t('stem.dna.elephant_tp53_redundancy', 'Elephant TP53 redundancy'), detail: t('stem.dna.elephants_have_20_copies_of_tumor_supp', 'Elephants have ~20 copies of tumor suppressor TP53 (humans have 1). Possible explanation for low cancer rates despite huge cell number.') },
        { fact: t('stem.dna.salamander_regeneration', 'Salamander regeneration'), detail: t('stem.dna.axolotl_can_regrow_limbs_spinal_cord_h', 'Axolotl can regrow limbs, spinal cord, heart, even portions of brain. Studied for regenerative medicine.') },
        { fact: t('stem.dna.camel_hump', 'Camel hump'), detail: t('stem.dna.stores_fat_not_water_myth_allows_survi', 'Stores fat, not water (myth). Allows survival without food for weeks. Water comes from drinking + metabolic byproduct.') },
        { fact: t('stem.dna.cheetah_inbreeding', 'Cheetah inbreeding'), detail: t('stem.dna.population_crashed_12_000_years_ago_ge', 'Population crashed ~12,000 years ago. Genetic bottleneck → very low diversity. All cheetahs basically twins genetically.') },
        { fact: t('stem.dna.whale_evolution', 'Whale evolution'), detail: t('stem.dna.modern_whales_descended_from_land_mamm', 'Modern whales descended from land mammals (~50 mya). Closest living relatives: hippos. Vestigial pelvis bones remain.') },
        { fact: t('stem.dna.plant_chromosome_counts', 'Plant chromosome counts'), detail: t('stem.dna.wide_variation_adder_s_tongue_fern_720', 'Wide variation. Adder\'s tongue fern: ~720 pairs (most ever). Rice: 12 pairs. Humans: 23 pairs.') },
        { fact: t('stem.dna.bdelloid_rotifers', 'Bdelloid rotifers'), detail: t('stem.dna.all_female_asexual_for_80_million_year', 'All-female, asexual for ~80 million years. Acquire genes from other species (HGT) instead of mixing via sex.') },
        { fact: t('stem.dna.coelacanth', 'Coelacanth'), detail: t('stem.dna.lobe_finned_fish_thought_extinct_since', 'Lobe-finned fish thought extinct since dinosaur age. Living specimens found 1938. Lineage ~400 million years old.') },
        { fact: t('stem.dna.horseshoe_crab_blood', 'Horseshoe crab blood'), detail: t('stem.dna.blue_copper_based_hemocyanin_detects_b', 'Blue (copper-based hemocyanin). Detects bacterial endotoxins — used to test vaccines + medical devices.') },
        { fact: t('stem.dna.polar_bear_evolution', 'Polar bear evolution'), detail: t('stem.dna.diverged_from_brown_bears_150_000_500_', 'Diverged from brown bears ~150,000-500,000 years ago. Some grizzly-polar hybrids ("pizzly" or "grolar") confirmed in wild.') }
      ];

      function renderFamousOrgsSection() {
        return h('div', { className: 'rounded-xl bg-white border border-slate-200 p-4 shadow-sm' },
          h('h4', { className: 'text-sm font-black text-slate-800 mb-2' }, t('stem.dna.dog_breed_genetics_wild_dna_facts', '🐕 Dog breed genetics + wild DNA facts')),
          h('div', { className: 'mb-3' },
            h('h5', { className: 'text-[0.75rem] font-bold text-slate-700 mb-1' }, t('stem.dna.dog_breed_genetics', 'Dog breed genetics')),
            h('div', { className: 'space-y-2' },
              DOG_GENETICS.map(function(d, i) {
                return h('div', { key: 'd'+i, className: 'p-3 rounded-lg bg-slate-50 border border-slate-200' },
                  h('div', { className: 'flex items-baseline gap-2 mb-1 flex-wrap' },
                    h('span', { className: 'text-[0.75rem] font-black text-slate-800' }, d.breed),
                    h('span', { className: 'text-[0.625rem] text-emerald-700 italic ml-auto' }, d.trait)
                  ),
                  h('div', { className: 'text-[0.625rem] text-slate-700 mb-1' }, h('strong', null, 'Genetics: '), d.genetics),
                  h('div', { className: 'text-[0.625rem] text-slate-600 italic' }, d.notes)
                );
              })
            )
          ),
          h('h5', { className: 'text-[0.75rem] font-bold text-slate-700 mb-1' }, t('stem.dna.wild_dna_biology_trivia', 'Wild DNA + biology trivia')),
          h('div', { className: 'space-y-1' },
            WILD_DNA_FACTS.map(function(w, i) {
              return h('div', { key: 'w'+i, className: 'p-2 rounded bg-slate-50 border-l-2 border-l-emerald-400 border border-slate-200' },
                h('div', { className: 'text-[0.75rem] font-black text-emerald-900 mb-0.5' }, w.fact),
                h('div', { className: 'text-[0.6875rem] text-slate-700 leading-relaxed' }, w.detail)
              );
            })
          )
        );
      }

      var ANIMAL_GROUPS = [
        { phylum: 'Porifera', common: 'Sponges', features: 'Multicellular, no true tissues, filter feeders', examples: 'Sea sponges', notes: '~8,500 species. No organs. Among oldest animal lineages.' },
        { phylum: 'Cnidaria', common: 'Jellyfish, corals, sea anemones, hydras', features: 'Radial symmetry, stinging cells (cnidocytes), two body forms (polyp + medusa)', examples: 'Box jellyfish, brain coral, Portuguese man o\' war', notes: '~10,000 species. Some virtually immortal (Turritopsis).' },
        { phylum: 'Platyhelminthes', common: 'Flatworms (incl. tapeworms, planaria, flukes)', features: 'Flat body, no body cavity, bilateral symmetry', examples: 'Tapeworm, liver fluke, planaria', notes: '~20,000 species. Planaria can regenerate from tiny fragments.' },
        { phylum: 'Nematoda', common: 'Roundworms', features: 'Long, thin, unsegmented', examples: 'C. elegans, hookworm, Trichinella', notes: '~25,000 described, but estimated millions of species. Most abundant animals on Earth.' },
        { phylum: 'Annelida', common: 'Segmented worms', features: 'Segmented body, closed circulatory system', examples: 'Earthworm, leech, marine bristle worms', notes: '~17,000 species. Important soil engineers.' },
        { phylum: 'Mollusca', common: 'Snails, clams, octopuses, squid', features: 'Soft body, often with shell, muscular foot', examples: 'Garden snail, octopus, scallop, giant squid', notes: '~85,000 living species. Octopuses are among most intelligent invertebrates.' },
        { phylum: 'Arthropoda', common: 'Insects, spiders, crustaceans, centipedes', features: 'Exoskeleton (chitin), segmented body, jointed legs', examples: 'Ant, spider, lobster, butterfly', notes: '~1.1 million described — most of all animals. Probably 5-10× more undescribed.' },
        { phylum: 'Echinodermata', common: 'Starfish, sea urchins, sea cucumbers, sand dollars', features: 'Radial symmetry (as adults), water vascular system, calcareous endoskeleton', examples: 'Sea star, sea urchin, sand dollar', notes: '~7,000 species. All marine. Bilateral as larvae.' },
        { phylum: 'Chordata', common: 'Vertebrates + close relatives', features: 'Notochord (or backbone), dorsal hollow nerve cord, gill slits at some stage, post-anal tail', examples: 'Fish, frogs, birds, mammals, humans', notes: '~65,000 species. Includes us.' }
      ];

      var VERTEBRATE_CLASSES = [
        { class_: 'Agnatha (jawless fish)', features: 'No jaws, cartilaginous skeleton', examples: 'Lamprey, hagfish', notes: 'Most ancient vertebrate lineage.' },
        { class_: 'Chondrichthyes', features: 'Cartilaginous skeleton, paired jaws + fins', examples: 'Sharks, rays, skates', notes: '~1,200 species. Hammerhead, great white, manta ray.' },
        { class_: 'Osteichthyes (bony fish)', features: 'Bony skeleton, swim bladder, gills', examples: 'Salmon, tuna, goldfish, coelacanth', notes: 'Largest vertebrate group. ~32,000 species. Includes ray-finned + lobe-finned.' },
        { class_: 'Amphibia', features: 'Moist skin, metamorphosis (in many), lay eggs in water', examples: 'Frog, salamander, caecilian', notes: '~8,000 species. Permeable skin makes them sensitive to pollution.' },
        { class_: 'Reptilia', features: 'Scaly skin, lay shelled eggs on land (or live bear), ectothermic', examples: 'Snake, turtle, crocodile, lizard, tuatara', notes: '~11,500 species. Birds are technically reptiles (modern cladistics).' },
        { class_: 'Aves (birds)', features: 'Feathers, beak, hollow bones, lay hard-shelled eggs, endothermic', examples: 'Sparrow, eagle, penguin, ostrich, hummingbird', notes: '~11,000 species. Evolved from theropod dinosaurs.' },
        { class_: 'Mammalia', features: 'Hair/fur, mammary glands, live birth (mostly), endothermic, 3 middle ear bones', examples: 'Mouse, whale, bat, human, kangaroo, platypus', notes: '~6,500 species. Three main groups: monotremes, marsupials, placentals.' }
      ];

      function renderAnimalGroupsSection() {
        return h('div', { className: 'rounded-xl bg-white border border-slate-200 p-4 shadow-sm' },
          h('h4', { className: 'text-sm font-black text-slate-800 mb-2' }, t('stem.dna.animal_classification', '🦁 Animal classification')),
          h('div', { className: 'mb-3' },
            h('h5', { className: 'text-[0.75rem] font-bold text-slate-700 mb-1' }, t('stem.dna.major_animal_phyla', 'Major animal phyla')),
            h('div', { className: 'space-y-2' },
              ANIMAL_GROUPS.map(function(a, i) {
                return h('div', { key: 'a'+i, className: 'p-3 rounded-lg bg-slate-50 border border-slate-200' },
                  h('div', { className: 'flex items-baseline gap-2 mb-1 flex-wrap' },
                    h('span', { className: 'text-[0.75rem] font-black text-slate-800' }, a.phylum),
                    h('span', { className: 'text-[0.625rem] text-emerald-700 ml-auto' }, a.common)
                  ),
                  h('div', { className: 'text-[0.625rem] text-slate-700 mb-1' }, h('strong', null, 'Features: '), a.features),
                  h('div', { className: 'text-[0.625rem] text-slate-700 mb-1' }, h('strong', null, 'Examples: '), a.examples),
                  h('div', { className: 'text-[0.625rem] text-slate-600 italic' }, a.notes)
                );
              })
            )
          ),
          h('h5', { className: 'text-[0.75rem] font-bold text-slate-700 mb-1' }, t('stem.dna.vertebrate_classes_subset_of_chordata', 'Vertebrate classes (subset of Chordata)')),
          h('div', { className: 'space-y-1' },
            VERTEBRATE_CLASSES.map(function(v, i) {
              return h('div', { key: 'v'+i, className: 'p-2 rounded bg-slate-50 border-l-2 border-l-emerald-400 border border-slate-200' },
                h('div', { className: 'text-[0.75rem] font-black text-emerald-900 mb-0.5' }, v.class_),
                h('div', { className: 'text-[0.625rem] text-slate-700 mb-0.5' }, h('strong', null, 'Features: '), v.features),
                h('div', { className: 'text-[0.625rem] text-slate-700 mb-0.5' }, h('strong', null, 'Examples: '), v.examples),
                h('div', { className: 'text-[0.625rem] text-slate-600 italic' }, v.notes)
              );
            })
          )
        );
      }

      // ═════════════════════════════════════════════════════════════════════
      // ROUND 7 — Final dna data (2026-05-31)
      // ═════════════════════════════════════════════════════════════════════

      var VITAMINS = [
        { vitamin: 'A (retinol)', solubility: 'Fat', sources: 'Liver, eggs, dairy, orange/yellow veg (as β-carotene)', role: 'Vision (rhodopsin), immune, skin, growth', deficit: 'Night blindness, xerophthalmia, immune compromise. Toxic in excess (especially retinol form).' },
        { vitamin: 'B1 (thiamine)', solubility: 'Water', sources: 'Whole grains, pork, legumes, fortified foods', role: 'Energy metabolism (cofactor for pyruvate dehydrogenase)', deficit: 'Beriberi (cardio + neuro). Wernicke-Korsakoff in alcoholism.' },
        { vitamin: 'B2 (riboflavin)', solubility: 'Water', sources: 'Dairy, eggs, leafy greens, fortified grains', role: 'FAD + FMN — electron carriers', deficit: 'Cracked lips, sore throat, anemia. Rarely deficient alone.' },
        { vitamin: 'B3 (niacin)', solubility: 'Water', sources: 'Meat, fish, peanuts, fortified grains', role: 'NAD + NADP — major electron carriers', deficit: 'Pellagra: dermatitis, diarrhea, dementia, death.' },
        { vitamin: 'B5 (pantothenic acid)', solubility: 'Water', sources: 'Wide variety', role: 'Coenzyme A — central to metabolism', deficit: 'Very rare. Almost never seen due to wide food distribution.' },
        { vitamin: 'B6 (pyridoxine)', solubility: 'Water', sources: 'Meat, fish, potatoes, bananas, chickpeas', role: 'Amino acid + neurotransmitter metabolism', deficit: 'Anemia, dermatitis, depression. Toxic in extreme excess (neuropathy).' },
        { vitamin: 'B7 (biotin)', solubility: 'Water', sources: 'Egg yolks, nuts, legumes, gut bacteria', role: 'Carboxylase enzymes (fatty acid synthesis, gluconeogenesis)', deficit: 'Rare — caused by raw egg whites long-term (avidin binds biotin).' },
        { vitamin: 'B9 (folate)', solubility: 'Water', sources: 'Leafy greens, legumes, fortified grains', role: 'Nucleotide synthesis, methylation', deficit: 'Megaloblastic anemia, neural tube defects. Critical pre-conception + pregnancy.' },
        { vitamin: 'B12 (cobalamin)', solubility: 'Water', sources: 'Animal products (meat, fish, dairy, eggs)', role: 'Nucleotide synthesis, nerve myelination', deficit: 'Megaloblastic anemia, permanent neurological damage. Vegans need supplements.' },
        { vitamin: 'C (ascorbic acid)', solubility: 'Water', sources: 'Citrus, peppers, broccoli, strawberries', role: 'Collagen synthesis, antioxidant, iron absorption', deficit: 'Scurvy (gum bleeding, poor healing). Historically killed sailors.' },
        { vitamin: 'D (cholecalciferol)', solubility: 'Fat', sources: 'Sunlight (skin synthesis), fatty fish, fortified milk', role: 'Calcium + phosphorus absorption, immune', deficit: 'Rickets (kids), osteomalacia (adults). Common in northern winters.' },
        { vitamin: 'E (α-tocopherol)', solubility: 'Fat', sources: 'Nuts, seeds, vegetable oils, leafy greens', role: 'Antioxidant — protects cell membranes', deficit: 'Rare. Neurological problems in deficiency.' },
        { vitamin: 'K1 (phylloquinone)', solubility: 'Fat', sources: 'Leafy greens', role: 'Blood clotting (carboxylation of clotting factors)', deficit: 'Bleeding. Newborns get vitamin K injection.' },
        { vitamin: 'K2 (menaquinone)', solubility: 'Fat', sources: 'Fermented foods (natto), gut bacteria, animal products', role: 'Calcium regulation, bone + cardiovascular health', deficit: 'Possible role in osteoporosis. Less established than K1.' }
      ];

      var MINERAL_NUTRIENTS = [
        { mineral: 'Calcium', daily: '~1000-1200 mg', role: 'Bones, teeth, muscle contraction, signaling', sources: 'Dairy, leafy greens, fortified plant milk' },
        { mineral: 'Iron', daily: '~8-18 mg', role: 'Hemoglobin, myoglobin, electron transport', sources: 'Red meat, beans, lentils, fortified grains. Heme iron (animal) more bioavailable.' },
        { mineral: 'Magnesium', daily: '~310-420 mg', role: 'Cofactor for ~300 enzymes, ATP-Mg complex, nerve + muscle', sources: 'Nuts, seeds, whole grains, leafy greens' },
        { mineral: 'Phosphorus', daily: '~700 mg', role: 'Bones, ATP, DNA backbone, cell membranes', sources: 'Dairy, meat, nuts, beans' },
        { mineral: 'Potassium', daily: '~3500-4700 mg', role: 'Major intracellular cation, nerve + muscle', sources: 'Bananas, potatoes, beans, leafy greens, citrus' },
        { mineral: 'Sodium', daily: '<2300 mg (UL)', role: 'Major extracellular cation, nerve impulses, BP', sources: 'Salt, processed foods. Most people exceed need.' },
        { mineral: 'Zinc', daily: '~8-11 mg', role: 'Immune function, wound healing, DNA synthesis', sources: 'Oysters, meat, legumes, seeds' },
        { mineral: 'Copper', daily: '~900 μg', role: 'Iron metabolism, electron transport, neurotransmitter synthesis', sources: 'Shellfish, organ meats, nuts, dark chocolate' },
        { mineral: 'Iodine', daily: '~150 μg', role: 'Thyroid hormones (T3, T4)', sources: 'Seafood, iodized salt, dairy. Deficiency caused goiter — iodized salt nearly eliminated it.' },
        { mineral: 'Selenium', daily: '~55 μg', role: 'Antioxidant enzymes (glutathione peroxidase)', sources: 'Brazil nuts (very high), seafood, meat. Just 1-2 Brazil nuts/day meets need.' },
        { mineral: 'Manganese', daily: '~1.8-2.3 mg', role: 'Enzyme cofactor', sources: 'Whole grains, nuts, leafy greens, tea' },
        { mineral: 'Chromium', daily: '~25-35 μg', role: 'Insulin function (debated)', sources: 'Broccoli, grape juice, whole grains' },
        { mineral: 'Molybdenum', daily: '~45 μg', role: 'Enzyme cofactor', sources: 'Legumes, grains, nuts' },
        { mineral: 'Fluoride', daily: '~3-4 mg', role: 'Strengthens tooth enamel + bone', sources: 'Fluoridated water, tea, seafood. Excess causes fluorosis.' },
        { mineral: 'Chloride', daily: '~2300 mg', role: 'Extracellular fluid balance, stomach HCl', sources: 'Salt (NaCl). Rarely deficient.' }
      ];

      function renderVitaminsSection() {
        return h('div', { className: 'rounded-xl bg-white border border-slate-200 p-4 shadow-sm' },
          h('h4', { className: 'text-sm font-black text-slate-800 mb-2' }, t('stem.dna.vitamins_minerals', '💊 Vitamins + minerals')),
          h('div', { className: 'mb-3' },
            h('h5', { className: 'text-[0.75rem] font-bold text-slate-700 mb-1' }, t('stem.dna.the_13_essential_vitamins', 'The 13 essential vitamins')),
            h('div', { className: 'space-y-2' },
              VITAMINS.map(function(v, i) {
                return h('div', { key: 'v'+i, className: 'p-3 rounded-lg bg-slate-50 border border-slate-200' },
                  h('div', { className: 'flex items-baseline gap-2 mb-1 flex-wrap' },
                    h('span', { className: 'text-[0.75rem] font-black text-slate-800' }, v.vitamin),
                    h('span', { className: 'text-[0.625rem] text-emerald-700 font-mono ml-auto px-2 py-0.5 rounded bg-emerald-100' }, v.solubility)
                  ),
                  h('div', { className: 'text-[0.625rem] text-slate-700 mb-1' }, h('strong', null, 'Sources: '), v.sources),
                  h('div', { className: 'text-[0.625rem] text-slate-700 mb-1' }, h('strong', null, 'Role: '), v.role),
                  h('div', { className: 'text-[0.625rem] text-slate-600 italic' }, h('strong', null, 'Deficit: '), v.deficit)
                );
              })
            )
          ),
          h('h5', { className: 'text-[0.75rem] font-bold text-slate-700 mb-1' }, t('stem.dna.essential_dietary_minerals', 'Essential dietary minerals')),
          h('div', { className: 'overflow-x-auto' },
            h('table', { className: 'min-w-full text-[0.6875rem] border-collapse' },
              h('thead', null,
                h('tr', { className: 'bg-slate-100' },
                  ['Mineral', 'Daily intake', 'Role', 'Sources'].map(function(hh, i) {
                    return h('th', { key: 'h'+i, scope: 'col', className: 'px-2 py-1 text-left font-bold text-slate-700 border-b border-slate-300' }, hh);
                  })
                )
              ),
              h('tbody', null,
                MINERAL_NUTRIENTS.map(function(m, i) {
                  return h('tr', { key: 'm'+i, className: i % 2 === 0 ? 'bg-white' : 'bg-slate-50' },
                    h('td', { className: 'px-2 py-1 font-bold text-slate-800' }, m.mineral),
                    h('td', { className: 'px-2 py-1 font-mono text-emerald-700 font-bold text-[0.625rem]' }, m.daily),
                    h('td', { className: 'px-2 py-1 text-slate-700 text-[0.625rem]' }, m.role),
                    h('td', { className: 'px-2 py-1 text-slate-600 text-[0.625rem] italic' }, m.sources)
                  );
                })
              )
            )
          )
        );
      }

      // ═════════════════════════════════════════════════════════════════════
      // ROUND 6 — Final dense data (2026-05-31)
      // ═════════════════════════════════════════════════════════════════════

      var ORGAN_SYSTEMS = [
        { system: 'Cardiovascular', parts: 'Heart, arteries, veins, capillaries, blood', function: 'Transports O₂, CO₂, nutrients, hormones, heat. Maintains pressure + circulation.', notes: 'Heart pumps ~5 L/min at rest. ~100,000 km of blood vessels in adult.' },
        { system: 'Respiratory', parts: 'Lungs, trachea, bronchi, alveoli, diaphragm', function: 'Exchange O₂ + CO₂ between air + blood.', notes: '~500 million alveoli in adult lungs. Surface area ~70 m² (tennis court).' },
        { system: 'Digestive', parts: 'Mouth, esophagus, stomach, small + large intestine, liver, pancreas', function: 'Break down food, absorb nutrients, eliminate waste.', notes: 'Small intestine ~6-7 m long (in living person; longer at autopsy after muscle relaxes).' },
        { system: 'Urinary (renal)', parts: 'Kidneys, ureters, bladder, urethra', function: 'Filter blood, regulate water/salt balance, excrete urea + other wastes.', notes: 'Kidneys filter ~180 L/day, reabsorb ~178 L → ~1-2 L urine.' },
        { system: 'Nervous', parts: 'Brain, spinal cord, peripheral nerves, sensory organs', function: 'Sense, process, respond. Coordinate body.', notes: '~86 billion neurons in brain. Each neuron makes thousands of synaptic connections.' },
        { system: 'Endocrine', parts: 'Pituitary, thyroid, parathyroid, adrenals, pancreas (islets), gonads, hypothalamus', function: 'Hormone-based slow signaling. Metabolism, growth, reproduction, stress.', notes: 'Hormones travel via blood — slower than nervous signals but reach all cells.' },
        { system: 'Immune', parts: 'Lymph nodes, spleen, thymus, bone marrow, lymphatic vessels, immune cells', function: 'Defense against pathogens. Surveillance + memory.', notes: 'Innate (fast, non-specific) + adaptive (slow, specific, has memory).' },
        { system: 'Lymphatic', parts: 'Lymph vessels, lymph nodes, lymph fluid', function: 'Return interstitial fluid to bloodstream. Transport immune cells. Absorb fats from gut.', notes: 'Closely tied to immune system. No central pump — flows via muscle compression.' },
        { system: 'Muscular', parts: 'Skeletal (~600), cardiac (heart), smooth (organs)', function: 'Movement (skeletal), pumping (cardiac), peristalsis + vasoconstriction (smooth).', notes: '~40% of body weight in adults. ATP-powered actin-myosin sliding.' },
        { system: 'Skeletal', parts: '206 bones, joints, cartilage, ligaments, tendons', function: 'Support, protect, enable movement. Bone marrow makes blood cells.', notes: 'Born with ~270 bones — many fuse during growth. Largest: femur. Smallest: stapes (ear).' },
        { system: 'Integumentary', parts: 'Skin, hair, nails, sebaceous + sweat glands', function: 'Barrier to environment. Thermoregulation. Vitamin D synthesis. Sensory input.', notes: 'Largest organ. ~16% of body weight. Adult skin total ~1.5-2 m².' },
        { system: 'Reproductive', parts: 'Gonads (ovaries/testes), uterus, fallopian tubes, vagina, penis, prostate', function: 'Produce gametes + sex hormones. Enable reproduction.', notes: 'Only system that exists in two different anatomic configurations.' }
      ];

      var HORMONES = [
        { hormone: 'Insulin', source: 'Pancreas (β cells in islets of Langerhans)', target: 'Liver, muscle, fat', effect: 'Lowers blood glucose by promoting uptake + storage as glycogen + fat.' },
        { hormone: 'Glucagon', source: 'Pancreas (α cells)', target: 'Liver primarily', effect: 'Raises blood glucose. Stimulates glycogen breakdown + gluconeogenesis.' },
        { hormone: 'Thyroxine (T₄)', source: 'Thyroid gland', target: 'Most cells', effect: 'Sets metabolic rate. Converted to active T₃ in tissues.' },
        { hormone: 'Calcitonin', source: 'Thyroid (C cells)', target: 'Bones, kidneys', effect: 'Lowers blood calcium by promoting deposit in bone.' },
        { hormone: 'Parathyroid hormone (PTH)', source: 'Parathyroid glands', target: 'Bones, kidneys, gut', effect: 'Raises blood calcium. Opposite of calcitonin.' },
        { hormone: 'Cortisol', source: 'Adrenal cortex', target: 'Most cells', effect: 'Stress response. Raises blood glucose. Suppresses immune system. Anti-inflammatory.' },
        { hormone: 'Aldosterone', source: 'Adrenal cortex', target: 'Kidneys', effect: 'Retains Na⁺ + water, excretes K⁺. Raises blood pressure.' },
        { hormone: 'Epinephrine (adrenaline)', source: 'Adrenal medulla', target: 'Heart, muscles, smooth muscle', effect: 'Fight-or-flight: ↑ heart rate, ↑ blood glucose, dilates airways.' },
        { hormone: 'Norepinephrine', source: 'Adrenal medulla + nerve terminals', target: 'Blood vessels, heart', effect: 'Vasoconstriction, ↑ blood pressure. Sympathetic nervous system.' },
        { hormone: 'Growth hormone (GH)', source: 'Anterior pituitary', target: 'Most tissues, especially bone + muscle', effect: 'Stimulates growth. Acts via IGF-1 from liver.' },
        { hormone: 'ACTH', source: 'Anterior pituitary', target: 'Adrenal cortex', effect: 'Stimulates cortisol release. Part of HPA axis.' },
        { hormone: 'TSH', source: 'Anterior pituitary', target: 'Thyroid', effect: 'Stimulates T₃/T₄ production.' },
        { hormone: 'FSH', source: 'Anterior pituitary', target: 'Ovaries / testes', effect: 'Follicle development (♀) / sperm production (♂).' },
        { hormone: 'LH', source: 'Anterior pituitary', target: 'Ovaries / testes', effect: 'Triggers ovulation (♀) / testosterone production (♂).' },
        { hormone: 'Prolactin', source: 'Anterior pituitary', target: 'Mammary glands', effect: 'Milk production after childbirth.' },
        { hormone: 'Oxytocin', source: 'Posterior pituitary (made in hypothalamus)', target: 'Uterus, mammary glands, brain', effect: 'Childbirth contractions, milk letdown, social bonding.' },
        { hormone: 'ADH (vasopressin)', source: 'Posterior pituitary', target: 'Kidneys', effect: 'Water retention. Concentrates urine.' },
        { hormone: 'Melatonin', source: 'Pineal gland', target: 'Brain (SCN)', effect: 'Regulates sleep-wake cycle. Rises in darkness.' },
        { hormone: 'Estrogen (estradiol)', source: 'Ovaries + placenta', target: 'Reproductive tissues, bones, brain', effect: 'Female secondary sex traits, menstrual cycle, bone maintenance.' },
        { hormone: 'Progesterone', source: 'Ovaries (corpus luteum), placenta', target: 'Uterus, breast', effect: 'Maintains pregnancy. Prepares uterus for implantation.' },
        { hormone: 'Testosterone', source: 'Testes (Leydig cells) + adrenals (small amount)', target: 'Reproductive + muscle tissue', effect: 'Male secondary sex traits, muscle + bone growth, libido.' },
        { hormone: 'hCG', source: 'Placenta (after implantation)', target: 'Corpus luteum', effect: 'Maintains progesterone in early pregnancy. Detected by pregnancy tests.' },
        { hormone: 'Leptin', source: 'Fat cells', target: 'Hypothalamus', effect: 'Signals satiety. Long-term hunger regulation.' },
        { hormone: 'Ghrelin', source: 'Stomach', target: 'Hypothalamus', effect: 'Triggers hunger before meals.' },
        { hormone: 'Renin', source: 'Kidneys (juxtaglomerular cells)', target: 'Blood', effect: 'Initiates RAAS (renin-angiotensin-aldosterone) → blood pressure regulation.' },
        { hormone: 'Erythropoietin (EPO)', source: 'Kidneys', target: 'Bone marrow', effect: 'Stimulates red blood cell production. Notorious in athletic doping.' },
        { hormone: 'Atrial natriuretic peptide (ANP)', source: 'Heart (atria)', target: 'Kidneys + vessels', effect: 'Lowers blood pressure by promoting Na⁺ + water excretion.' },
        { hormone: 'Vitamin D (calcitriol)', source: 'Skin (with sunlight) → liver → kidney', target: 'Gut + bone', effect: 'Promotes Ca²⁺ absorption. Acts like steroid hormone despite being a vitamin.' }
      ];

      function renderOrganSystemsSection() {
        return h('div', { className: 'rounded-xl bg-white border border-slate-200 p-4 shadow-sm' },
          h('h4', { className: 'text-sm font-black text-slate-800 mb-2' }, t('stem.dna.human_organ_systems', '🫀 Human organ systems')),
          h('div', { className: 'space-y-2' },
            ORGAN_SYSTEMS.map(function(o, i) {
              return h('div', { key: 'o'+i, className: 'p-3 rounded-lg bg-slate-50 border border-slate-200' },
                h('div', { className: 'text-[0.75rem] font-black text-slate-800 mb-1' }, o.system),
                h('div', { className: 'text-[0.6875rem] text-emerald-700 mb-1' }, h('strong', null, 'Parts: '), o.parts),
                h('div', { className: 'text-[0.6875rem] text-slate-700 mb-1' }, h('strong', null, 'Function: '), o.function),
                h('div', { className: 'text-[0.6875rem] text-slate-700 leading-relaxed italic' }, o.notes)
              );
            })
          )
        );
      }

      function renderHormonesSection() {
        return h('div', { className: 'rounded-xl bg-white border border-slate-200 p-4 shadow-sm' },
          h('h4', { className: 'text-sm font-black text-slate-800 mb-2' }, t('stem.dna.major_hormones', '⚛ Major hormones')),
          h('p', { className: 'text-[0.75rem] text-slate-700 mb-3 leading-relaxed' }, t('stem.dna.hormones_travel_through_the_bloodstrea', 'Hormones travel through the bloodstream to act on distant target tissues. They orchestrate metabolism, growth, reproduction, stress response, and homeostasis.')),
          h('div', { className: 'overflow-x-auto' },
            h('table', { className: 'min-w-full text-[0.6875rem] border-collapse' },
              h('thead', null,
                h('tr', { className: 'bg-slate-100' },
                  ['Hormone', 'Source', 'Target', 'Effect'].map(function(hh, i) {
                    return h('th', { key: 'h'+i, scope: 'col', className: 'px-2 py-1 text-left font-bold text-slate-700 border-b border-slate-300' }, hh);
                  })
                )
              ),
              h('tbody', null,
                HORMONES.map(function(H, i) {
                  return h('tr', { key: 'H'+i, className: i % 2 === 0 ? 'bg-white' : 'bg-slate-50' },
                    h('td', { className: 'px-2 py-1 font-bold text-slate-800 text-[0.625rem]' }, H.hormone),
                    h('td', { className: 'px-2 py-1 text-slate-700 text-[0.625rem]' }, H.source),
                    h('td', { className: 'px-2 py-1 text-emerald-700 text-[0.625rem]' }, H.target),
                    h('td', { className: 'px-2 py-1 text-slate-600 text-[0.625rem] italic' }, H.effect)
                  );
                })
              )
            )
          )
        );
      }

      // ═════════════════════════════════════════════════════════════════════
      // ROUND 5 — Dense data (2026-05-31)
      // ═════════════════════════════════════════════════════════════════════

      var BIO_ELEMENTS = [
        { element: 'Oxygen (O)', pct: '65%', role: 'In water (~60% of body) + organic molecules.' },
        { element: 'Carbon (C)', pct: '18%', role: 'Backbone of all organic molecules.' },
        { element: 'Hydrogen (H)', pct: '10%', role: 'Water + organic molecules. Most numerous atoms.' },
        { element: 'Nitrogen (N)', pct: '3%', role: 'Proteins (amino group) + DNA/RNA bases.' },
        { element: 'Calcium (Ca)', pct: '1.5%', role: 'Bones, teeth, muscle contraction, signaling.' },
        { element: 'Phosphorus (P)', pct: '1.0%', role: 'DNA backbone, ATP, bones, cell membranes.' },
        { element: 'Potassium (K)', pct: '0.4%', role: 'Major intracellular cation. Nerve + muscle function.' },
        { element: 'Sulfur (S)', pct: '0.3%', role: 'Amino acids cys + met. Disulfide bonds.' },
        { element: 'Sodium (Na)', pct: '0.2%', role: 'Major extracellular cation. Nerve impulses.' },
        { element: 'Chlorine (Cl)', pct: '0.2%', role: 'Stomach HCl. Negative counter-ion.' },
        { element: 'Magnesium (Mg)', pct: '0.05%', role: 'Cofactor for ~300 enzymes. ATP-Mg complex.' },
        { element: 'Iron (Fe)', pct: '0.006%', role: 'Hemoglobin (O₂ transport). Electron transport.' },
        { element: 'Zinc (Zn)', pct: '0.003%', role: 'Cofactor for many enzymes. Immune function.' },
        { element: 'Copper (Cu)', pct: '0.0001%', role: 'Cytochrome c oxidase. Iron metabolism.' },
        { element: 'Iodine (I)', pct: '0.00003%', role: 'Thyroid hormones (T₃, T₄).' },
        { element: 'Selenium (Se)', pct: 'trace', role: 'Antioxidant enzymes (glutathione peroxidase).' },
        { element: 'Manganese (Mn)', pct: 'trace', role: 'Cofactor for various enzymes.' },
        { element: 'Cobalt (Co)', pct: 'trace', role: 'Center of vitamin B12.' },
        { element: 'Molybdenum (Mo)', pct: 'trace', role: 'Cofactor for several enzymes.' },
        { element: 'Fluorine (F)', pct: 'trace', role: 'Strengthens tooth enamel (fluorapatite).' }
      ];

      var CELL_PATHWAYS = [
        { pathway: 'Glycolysis', input: 'Glucose', output: '2 pyruvate + 2 ATP + 2 NADH', location: 'Cytoplasm', notes: 'Universal pathway. Anaerobic. First step of cellular respiration.' },
        { pathway: 'Krebs (citric acid) cycle', input: 'Acetyl-CoA', output: 'CO₂ + ATP + NADH + FADH₂', location: 'Mitochondrial matrix', notes: '8 steps. Generates electron carriers for ETC.' },
        { pathway: 'Electron transport chain', input: 'NADH, FADH₂, O₂', output: '~32 ATP + H₂O', location: 'Inner mitochondrial membrane', notes: 'Where most ATP is made. Proton gradient drives ATP synthase.' },
        { pathway: 'Fermentation (lactic acid)', input: 'Pyruvate, NADH', output: 'Lactate + NAD⁺', location: 'Cytoplasm', notes: 'When oxygen is short. Muscle burn. Yogurt + sauerkraut bacteria.' },
        { pathway: 'Fermentation (alcoholic)', input: 'Pyruvate, NADH', output: 'Ethanol + CO₂ + NAD⁺', location: 'Cytoplasm', notes: 'Yeast. Bread, beer, wine.' },
        { pathway: 'Photosynthesis (light reactions)', input: 'H₂O, light, ADP, NADP⁺', output: 'O₂ + ATP + NADPH', location: 'Thylakoid membrane', notes: 'Splits water → O₂. Chlorophyll absorbs photons.' },
        { pathway: 'Calvin cycle (dark reactions)', input: 'CO₂, ATP, NADPH', output: 'Glucose (G3P)', location: 'Chloroplast stroma', notes: 'Fixes CO₂ into organic molecules. Doesn\'t require light directly.' },
        { pathway: 'Beta-oxidation', input: 'Fatty acids', output: 'Acetyl-CoA + NADH + FADH₂', location: 'Mitochondria + peroxisomes', notes: 'How fats are broken down for energy.' },
        { pathway: 'Urea cycle', input: 'NH₃ + CO₂', output: 'Urea (excreted in urine)', location: 'Liver mitochondria + cytosol', notes: 'Disposes of toxic ammonia from protein breakdown.' },
        { pathway: 'Gluconeogenesis', input: 'Pyruvate, amino acids', output: 'Glucose', location: 'Liver mainly', notes: 'Make glucose when blood sugar drops.' },
        { pathway: 'Pentose phosphate pathway', input: 'Glucose-6-phosphate', output: 'NADPH + ribose-5-phosphate', location: 'Cytoplasm', notes: 'Provides building blocks for nucleotides + reducing power.' },
        { pathway: 'Cholesterol synthesis', input: 'Acetyl-CoA', output: 'Cholesterol', location: 'Smooth ER (liver primarily)', notes: 'Target of statin drugs (HMG-CoA reductase step).' },
        { pathway: 'Apoptosis (intrinsic)', input: 'DNA damage, stress', output: 'Programmed cell death', location: 'Mitochondria → cytoplasm', notes: 'Releases cytochrome c. Activates caspases.' },
        { pathway: 'Apoptosis (extrinsic)', input: 'Death receptor activation', output: 'Programmed cell death', location: 'Cell surface → cytoplasm', notes: 'Initiated by external "death signals" (e.g., Fas/FasL).' },
        { pathway: 'Cell cycle (G1/S/G2/M)', input: 'Growth signals', output: 'Cell division', location: 'Nucleus + cytoplasm', notes: 'Tightly regulated by cyclins + cyclin-dependent kinases (CDKs).' },
        { pathway: 'MAPK signaling', input: 'Growth factor binding', output: 'Gene expression changes', location: 'Cytoplasm → nucleus', notes: 'Cascade of kinases. Mutations drive many cancers.' },
        { pathway: 'PI3K/AKT/mTOR', input: 'Insulin, growth factors', output: 'Cell growth, metabolism', location: 'Cytoplasm', notes: 'Promotes growth + protein synthesis. mTOR inhibitors as immunosuppressants + cancer drugs.' },
        { pathway: 'JAK-STAT', input: 'Cytokines', output: 'Transcription factor activation', location: 'Cytoplasm → nucleus', notes: 'Immune cell signaling. JAK inhibitors for autoimmune disease.' },
        { pathway: 'Notch signaling', input: 'Cell-cell contact (Notch ligand)', output: 'Cell fate decisions', location: 'Cell membrane → nucleus', notes: 'Developmental patterning. Lateral inhibition.' },
        { pathway: 'Wnt/β-catenin', input: 'Wnt protein binding', output: 'Stem cell maintenance + body axis', location: 'Cell membrane → nucleus', notes: 'Critical in embryonic patterning + adult stem cells. Mutations drive colon cancer.' }
      ];

      var EXTINCT_SPECIES = [
        { species: 'Wooly mammoth', when: '~4000 BP (last)', notes: 'Last on Wrangel Island. Climate + human hunting. Genome being studied for de-extinction.' },
        { species: 'Smilodon (saber-tooth cat)', when: '~10,000 BP', notes: 'Ice age predator of large prey. Massive canines.' },
        { species: 'Giant ground sloth', when: '~12,000 BP', notes: 'Up to 6 m long. Vanished as humans arrived in Americas.' },
        { species: 'Megatherium', when: '~10,000 BP', notes: 'Largest ground sloth (4 tons).' },
        { species: 'Cave bear', when: '~24,000 BP', notes: 'Ice age. Larger than modern brown bears.' },
        { species: 'Dodo', when: '1681 (last sighting)', notes: 'Flightless Mauritius pigeon relative. Hunted by humans + introduced rats/pigs.' },
        { species: 'Passenger pigeon', when: '1914 (last died in Cincinnati Zoo)', notes: 'Was perhaps most numerous bird ever (5 billion). Driven extinct by hunting + habitat loss.' },
        { species: 'Tasmanian tiger (thylacine)', when: '1936 (last died in zoo)', notes: 'Marsupial carnivore. Resembled striped wolf. Bounty hunting + disease.' },
        { species: 'Great auk', when: '1844', notes: 'Flightless North Atlantic bird. Hunted to extinction.' },
        { species: 'Steller\'s sea cow', when: '1768', notes: '8 m long sea cow. Eliminated within 27 years of European discovery.' },
        { species: 'Quagga', when: '1883', notes: 'Half-striped zebra. Selective breeding program now attempting reverse breeding.' },
        { species: 'Western black rhinoceros', when: '2011 (declared extinct)', notes: 'Subspecies of black rhino. Poaching for horn.' },
        { species: 'Caspian tiger', when: '~1970s', notes: 'Hunted to extinction in Central Asia.' },
        { species: 'Pyrenean ibex', when: '2000', notes: 'Last specimen cloned briefly in 2003 — first extinct species "resurrected".' },
        { species: 'Tyrannosaurus rex', when: '66 mya (K-Pg extinction)', notes: 'Cretaceous-Paleogene boundary. Asteroid impact at Chicxulub.' },
        { species: 'Triceratops', when: '66 mya', notes: 'Same K-Pg extinction.' },
        { species: 'Brachiosaurus', when: '~140 mya', notes: 'Late Jurassic.' },
        { species: 'Stegosaurus', when: '~150 mya', notes: 'Late Jurassic. Distinct plates + tail spikes.' },
        { species: 'Velociraptor', when: '~75 mya', notes: 'Smaller than Jurassic Park depiction (~turkey-sized). Likely feathered.' },
        { species: 'Pterodactyls (pterosaurs)', when: 'Various mya', notes: 'Flying reptiles. Not dinosaurs. Vanished with dinosaurs at K-Pg.' },
        { species: 'Megalodon', when: '~3.6 mya', notes: 'Giant shark, ~15-18 m long. Vanished as oceans cooled.' },
        { species: 'Trilobites', when: '252 mya (P-T extinction)', notes: 'Dominant Paleozoic arthropods for 270 million years. Vanished in greatest extinction event.' },
        { species: 'Ammonites', when: '66 mya', notes: 'Spiral-shelled cephalopods. K-Pg extinction.' },
        { species: 'Dimetrodon', when: '~270 mya', notes: 'Sail-backed synapsid. NOT a dinosaur — closer relative of mammals than reptiles.' },
        { species: 'Anomalocaris', when: '~520 mya', notes: 'Cambrian-era predator. ~1 m long, terrifying to trilobites.' },
        { species: 'Neanderthals', when: '~40,000 BP', notes: 'Closest extinct relative of modern humans. Most non-Africans carry 1-4% Neanderthal DNA.' },
        { species: 'Denisovans', when: '~30,000 BP', notes: 'Sister group to Neanderthals. Known mostly from DNA in finger bone + teeth. Tibetans carry adaptive Denisovan genes.' }
      ];

      function renderPeriodTableBioSection() {
        return h('div', { className: 'rounded-xl bg-white border border-slate-200 p-4 shadow-sm' },
          h('h4', { className: 'text-sm font-black text-slate-800 mb-2' }, t('stem.dna.elements_of_life', '⌬ Elements of life')),
          h('p', { className: 'text-[0.75rem] text-slate-700 mb-3 leading-relaxed' }, t('stem.dna.approximate_elemental_composition_of_t', 'Approximate elemental composition of the human body by mass. Just 11 elements account for >99%. CHNOPS (C, H, N, O, P, S) make up almost all organic molecules.')),
          h('div', { className: 'overflow-x-auto' },
            h('table', { className: 'min-w-full text-[0.6875rem] border-collapse' },
              h('thead', null,
                h('tr', { className: 'bg-slate-100' },
                  ['Element', '% by mass', 'Role'].map(function(hh, i) {
                    return h('th', { key: 'h'+i, scope: 'col', className: 'px-2 py-1 text-left font-bold text-slate-700 border-b border-slate-300' }, hh);
                  })
                )
              ),
              h('tbody', null,
                BIO_ELEMENTS.map(function(e, i) {
                  return h('tr', { key: 'e'+i, className: i % 2 === 0 ? 'bg-white' : 'bg-slate-50' },
                    h('td', { className: 'px-2 py-1 font-bold text-slate-800' }, e.element),
                    h('td', { className: 'px-2 py-1 font-mono text-emerald-700 font-bold' }, e.pct),
                    h('td', { className: 'px-2 py-1 text-slate-600 text-[0.625rem] italic' }, e.role)
                  );
                })
              )
            )
          )
        );
      }

      function renderPathwaysSection() {
        return h('div', { className: 'rounded-xl bg-white border border-slate-200 p-4 shadow-sm' },
          h('h4', { className: 'text-sm font-black text-slate-800 mb-2' }, t('stem.dna.major_cell_pathways', '⇄ Major cell pathways')),
          h('div', { className: 'overflow-x-auto' },
            h('table', { className: 'min-w-full text-[0.6875rem] border-collapse' },
              h('thead', null,
                h('tr', { className: 'bg-slate-100' },
                  ['Pathway', 'Input', 'Output', 'Location', 'Notes'].map(function(hh, i) {
                    return h('th', { key: 'h'+i, scope: 'col', className: 'px-2 py-1 text-left font-bold text-slate-700 border-b border-slate-300' }, hh);
                  })
                )
              ),
              h('tbody', null,
                CELL_PATHWAYS.map(function(p, i) {
                  return h('tr', { key: 'p'+i, className: i % 2 === 0 ? 'bg-white' : 'bg-slate-50' },
                    h('td', { className: 'px-2 py-1 font-bold text-slate-800 text-[0.625rem]' }, p.pathway),
                    h('td', { className: 'px-2 py-1 text-emerald-700 text-[0.625rem]' }, p.input),
                    h('td', { className: 'px-2 py-1 text-emerald-700 font-medium text-[0.625rem]' }, p.output),
                    h('td', { className: 'px-2 py-1 text-slate-700 text-[0.625rem]' }, p.location),
                    h('td', { className: 'px-2 py-1 text-slate-600 text-[0.625rem] italic' }, p.notes)
                  );
                })
              )
            )
          )
        );
      }

      function renderExtinctSection() {
        return h('div', { className: 'rounded-xl bg-white border border-slate-200 p-4 shadow-sm' },
          h('h4', { className: 'text-sm font-black text-slate-800 mb-2' }, t('stem.dna.extinct_species_2', '🦕 Extinct species')),
          h('p', { className: 'text-[0.75rem] text-slate-700 mb-3 leading-relaxed' }, t('stem.dna.recent_extinctions_mostly_human_caused', 'Recent extinctions (mostly human-caused) + notable prehistoric extinctions. Earth has had 5 mass extinctions — many argue we\'re in a 6th now.')),
          h('div', { className: 'overflow-x-auto' },
            h('table', { className: 'min-w-full text-[0.6875rem] border-collapse' },
              h('thead', null,
                h('tr', { className: 'bg-slate-100' },
                  ['Species', 'When extinct', 'Notes'].map(function(hh, i) {
                    return h('th', { key: 'h'+i, scope: 'col', className: 'px-2 py-1 text-left font-bold text-slate-700 border-b border-slate-300' }, hh);
                  })
                )
              ),
              h('tbody', null,
                EXTINCT_SPECIES.map(function(s, i) {
                  return h('tr', { key: 's'+i, className: i % 2 === 0 ? 'bg-white' : 'bg-slate-50' },
                    h('td', { className: 'px-2 py-1 font-bold text-slate-800' }, s.species),
                    h('td', { className: 'px-2 py-1 font-mono text-emerald-700 text-[0.625rem]' }, s.when),
                    h('td', { className: 'px-2 py-1 text-slate-600 text-[0.625rem] italic' }, s.notes)
                  );
                })
              )
            )
          )
        );
      }

      // ═════════════════════════════════════════════════════════════════════
      // ROUND 4 — Dense reference data (2026-05-31)
      // ═════════════════════════════════════════════════════════════════════

      var ANIMAL_FACTS = [
        { animal: 'African elephant', lifespan: '60-70 yr', genome: '3.2 Gb', notes: 'Largest land animal. Pregnancy ~22 months — longest of any mammal.' },
        { animal: 'Blue whale', lifespan: '80-90 yr', genome: '2.4 Gb', notes: 'Largest animal ever. Heart size of a small car. ~30 m long.' },
        { animal: 'Ostrich', lifespan: '40-45 yr', genome: '1.2 Gb', notes: 'Largest bird. Cannot fly. Eggs ~1.5 kg.' },
        { animal: 'Komodo dragon', lifespan: '~30 yr', genome: '1.5 Gb', notes: 'Largest lizard. Saliva harbors potent bacteria + venom.' },
        { animal: 'Cheetah', lifespan: '10-12 yr', genome: '2.4 Gb', notes: 'Fastest land animal (~110 km/h). Very low genetic diversity → inbreeding risk.' },
        { animal: 'Honeybee', lifespan: '6 wk (worker) / 5 yr (queen)', genome: '236 Mb', notes: 'Genetic sex determination via haploid males.' },
        { animal: 'Octopus (common)', lifespan: '1-2 yr', genome: '2.7 Gb', notes: 'Highly intelligent. Edits RNA extensively (unusual). Female dies after eggs hatch.' },
        { animal: 'Naked mole rat', lifespan: '30+ yr', genome: '2.8 Gb', notes: 'Extreme longevity for rodent. Cancer-resistant. Cold-blooded mammal (one of few).' },
        { animal: 'Tardigrade', lifespan: '~3 months / 10+ yr in cryptobiosis', genome: '~100 Mb', notes: 'Survives vacuum, radiation, dehydration. Cryptobiosis suspends metabolism.' },
        { animal: 'Hummingbird (bee)', lifespan: '~7-10 yr', genome: '~1 Gb', notes: 'Smallest bird. Hover via figure-8 wing motion. ~80 wingbeats/sec.' },
        { animal: 'Giant squid', lifespan: '~5 yr', genome: 'unknown', notes: 'Up to ~13 m long. Largest invertebrate eyes (basketball-sized).' },
        { animal: 'Mantis shrimp', lifespan: '~3-6 yr', genome: '~1.2 Gb', notes: '16 types of color receptors (humans: 3). Strikes faster than .22 caliber bullet.' },
        { animal: 'Bowhead whale', lifespan: '200+ yr', genome: '2.7 Gb', notes: 'Longest-lived mammal. Cancer resistance studied for human aging research.' },
        { animal: 'Greenland shark', lifespan: '300-500 yr', genome: 'unknown', notes: 'Longest-lived vertebrate. Slow growth + cold habitat.' },
        { animal: 'Cicadas (periodical)', lifespan: '13 or 17 yr', genome: 'small', notes: 'Spend years underground; emerge in massive swarms. Prime numbers — predator avoidance hypothesis.' },
        { animal: 'Anglerfish (female)', lifespan: '20+ yr', genome: 'unknown', notes: 'Bioluminescent lure. Males fuse permanently to females (parasitic mating).' }
      ];

      var PLANT_FACTS = [
        { topic: 'Photosynthesis', detail: t('stem.dna.6co_6h_o_light_c_h_o_6o_powered_by_chl', '6CO₂ + 6H₂O + light → C₆H₁₂O₆ + 6O₂. Powered by chlorophyll. Source of most atmospheric oxygen.') },
        { topic: 'C3, C4, CAM pathways', detail: t('stem.dna.c3_most_plants_c4_corn_sugarcane_effic', 'C3 (most plants), C4 (corn, sugarcane — efficient at high T), CAM (cacti, succulents — open stomata at night to save water).') },
        { topic: 'Stomata', detail: t('stem.dna.tiny_pores_on_leaves_let_co_in_o_water', 'Tiny pores on leaves. Let CO₂ in + O₂/water out. Open/close in response to light, water, CO₂.') },
        { topic: 'Xylem', detail: t('stem.dna.carries_water_minerals_up_from_roots_d', 'Carries water + minerals UP from roots. Dead cells. Drives transpiration pull.') },
        { topic: 'Phloem', detail: t('stem.dna.carries_sugars_from_leaves_to_rest_of_', 'Carries sugars from leaves to rest of plant. Living cells. Bidirectional.') },
        { topic: 'Auxin', detail: t('stem.dna.plant_hormone_phototropism_growing_tow', 'Plant hormone. Phototropism (growing toward light). Concentration on dark side → cells elongate → bends toward light.') },
        { topic: 'Ethylene', detail: t('stem.dna.gas_hormone_ripens_fruit_why_ripe_bana', 'Gas hormone. Ripens fruit. Why ripe bananas ripen others. Stress signaling.') },
        { topic: 'Gibberellin', detail: t('stem.dna.promotes_stem_elongation_seed_germinat', 'Promotes stem elongation, seed germination, flowering.') },
        { topic: 'Cytokinin', detail: t('stem.dna.promotes_cell_division_delays_leaf_sen', 'Promotes cell division. Delays leaf senescence.') },
        { topic: 'Abscisic acid (ABA)', detail: t('stem.dna.stress_hormone_closes_stomata_when_wat', 'Stress hormone. Closes stomata when water-stressed. Promotes seed dormancy.') },
        { topic: 'Pollen + double fertilization', detail: t('stem.dna.angiosperm_unique_one_sperm_fertilizes', 'Angiosperm unique: one sperm fertilizes egg (embryo), one fertilizes polar nuclei (endosperm — food for seed).') },
        { topic: 'Coevolution with pollinators', detail: t('stem.dna.flower_shape_color_scent_match_pollina', 'Flower shape + color + scent match pollinator preferences. Some highly specialized (orchid + specific moth).') },
        { topic: 'Carnivorous plants', detail: t('stem.dna.evolved_in_nutrient_poor_soils_venus_f', 'Evolved in nutrient-poor soils. Venus flytrap (snap), pitcher plants (pitfall), sundew (sticky).') },
        { topic: 'Mycorrhiza', detail: t('stem.dna.symbiosis_with_fungi_fungi_extend_root', 'Symbiosis with fungi. Fungi extend root reach; plants supply sugars. ~85% of plant species.') },
        { topic: 'Nitrogen fixation (legumes)', detail: t('stem.dna.rhizobium_bacteria_in_root_nodules_con', 'Rhizobium bacteria in root nodules convert N₂ → NH₃. Why beans + peas are protein-rich + soil-improving.') },
        { topic: 'Crop genetics', detail: t('stem.dna.domestication_selected_larger_seeds_wh', 'Domestication selected larger seeds (wheat), non-shattering (rice), sweeter fruit (apples). Recent: hybrid corn, GM, marker-assisted selection.') },
        { topic: 'Polyploidy in plants', detail: t('stem.dna.common_in_plants_rare_in_animals_wheat', 'Common in plants (rare in animals). Wheat is hexaploid (6 sets), strawberry is octoploid. Often increases vigor + crop yield.') },
        { topic: 'Lignin', detail: t('stem.dna.stiffening_compound_in_cell_walls_of_w', 'Stiffening compound in cell walls of wood. Why wood is stiff + slow to decompose.') }
      ];

      var FAMOUS_GENES = [
        { gene: 'BRCA1, BRCA2', chr: '17q, 13q', function: 'DNA double-strand break repair', notes: 'Mutations greatly increase breast + ovarian cancer risk.' },
        { gene: 'TP53', chr: '17p', function: 'Tumor suppressor — "guardian of the genome"', notes: 'Mutated in ~50% of human cancers. Activates apoptosis when DNA damaged.' },
        { gene: 'APOE', chr: '19q', function: 'Lipid transport', notes: 'APOE4 variant: 3-4× increased Alzheimer\'s risk. APOE2 protective.' },
        { gene: 'CFTR', chr: '7q', function: 'Chloride channel in epithelial cells', notes: 'Mutations cause cystic fibrosis. ~1500 different mutations known.' },
        { gene: 'HBB', chr: '11p', function: 'β-globin (oxygen transport)', notes: 'Sickle cell + β-thalassemia mutations. Glu6Val in HbS.' },
        { gene: 'HTT', chr: '4p', function: 'Huntingtin (function not fully clear)', notes: 'Huntington\'s disease: CAG repeat expansion (>36).' },
        { gene: 'FMR1', chr: 'Xq', function: 'Fragile X mental retardation protein', notes: 'Most common inherited intellectual disability. CGG repeat expansion.' },
        { gene: 'DMD', chr: 'Xp', function: 'Dystrophin (muscle structure)', notes: 'Largest known human gene (~2.4 Mb, 79 exons). Mutations → Duchenne muscular dystrophy.' },
        { gene: 'SRY', chr: 'Yp', function: 'Sex-determining region', notes: 'Triggers testis development in mammals.' },
        { gene: 'MC1R', chr: '16q', function: 'Melanocortin 1 receptor', notes: 'Variants → red hair + fair skin. Higher melanoma risk.' },
        { gene: 'LCT', chr: '2q', function: 'Lactase (digests lactose)', notes: 'Most humans lose expression after weaning. Persistence common in pastoral populations.' },
        { gene: 'ALDH2', chr: '12q', function: 'Aldehyde dehydrogenase (alcohol metabolism)', notes: 'Variant common in East Asian populations causes "alcohol flush".' },
        { gene: 'CYP2D6', chr: '22q', function: 'Drug metabolism (cytochrome P450)', notes: '>100 variants. Affects ~25% of prescription drug metabolism.' },
        { gene: 'OPN1LW, OPN1MW, OPN1SW', chr: 'X (LW, MW), 7q (SW)', function: 'Cone opsins for color vision', notes: 'Variants cause color blindness (red-green: X-linked, common; blue: very rare).' },
        { gene: 'HLA complex', chr: '6p', function: 'Major histocompatibility complex', notes: 'Highly polymorphic. Tissue matching for transplants. Disease associations.' },
        { gene: 'FOXP2', chr: '7q', function: 'Transcription factor', notes: 'Speech + language. Mutations cause speech impairment.' },
        { gene: 'TAS2R38', chr: '7q', function: 'Bitter taste receptor', notes: 'Determines PTC-tasting ability + sensitivity to bitter vegetables.' },
        { gene: 'BDNF', chr: '11p', function: 'Brain-derived neurotrophic factor', notes: 'Neuronal growth + plasticity. Val66Met variant studied for mood + cognition.' },
        { gene: 'SOD1', chr: '21q', function: 'Superoxide dismutase', notes: 'Mutations cause ~20% of familial ALS.' },
        { gene: 'p21 (CDKN1A)', chr: '6p', function: 'Cell cycle inhibitor', notes: 'Activated by p53. Stops cell division to allow DNA repair.' }
      ];

      var MODEL_ORGANISMS = [
        { org: 'E. coli (bacterium)', size: '1-2 μm', life: '20 min div.', genome: '4.6 Mb', why: 'Easy to culture, fast, well-characterized. Workhorse of molecular biology + cloning.' },
        { org: 'Saccharomyces cerevisiae (yeast)', size: '5 μm', life: '~90 min div.', genome: '12 Mb', why: 'Simplest eukaryote. Cell biology, drug screens, brewing + baking.' },
        { org: 'Caenorhabditis elegans (worm)', size: '1 mm', life: '~3 days egg→adult', genome: '100 Mb', why: '959 somatic cells, all mapped. Apoptosis discovered here. Transparent.' },
        { org: 'Drosophila melanogaster (fruit fly)', size: '~3 mm', life: '~10 days', genome: '140 Mb', why: 'Genetics workhorse since 1910 (Morgan). Many human disease orthologs.' },
        { org: 'Zebrafish (Danio rerio)', size: '~4 cm adult', life: '3-4 mo to adult', genome: '1.4 Gb', why: 'Transparent embryos. Vertebrate development + drug screens.' },
        { org: 'Xenopus laevis (African clawed frog)', size: '~10 cm', life: '~1 yr to adult', genome: '3.1 Gb (tetraploid)', why: 'Large eggs. Embryology + cell biology. Once used for pregnancy tests.' },
        { org: 'Mouse (Mus musculus)', size: '~7-10 cm body', life: '~3 wk gestation', genome: '2.7 Gb', why: 'Closest standard mammalian model. Knockout + transgenic technology mature.' },
        { org: 'Rat', size: '~25 cm', life: '~3 wk gestation', genome: '2.7 Gb', why: 'Bigger than mouse → easier surgery. Behavioral + cardiovascular studies.' },
        { org: 'Arabidopsis thaliana', size: '~30 cm tall', life: '~6 wk', genome: '135 Mb', why: 'Small genome, short life cycle, easy to transform. Plant genetics model.' },
        { org: 'Chimp (Pan troglodytes)', size: 'human-like', life: '~40-50 yr', genome: '3.1 Gb', why: '~98.8% DNA shared with humans. Closest model for human-specific questions; restricted use.' },
        { org: 'Macaque (rhesus monkey)', size: '~50 cm', life: '~25 yr', genome: '2.9 Gb', why: 'Cardiovascular + immunology. Used for vaccine development.' },
        { org: 'Tetrahymena (ciliate)', size: '~50 μm', life: '~3 hr div.', genome: '125 Mb', why: 'Telomeres + ribozymes discovered here.' },
        { org: 'Bacteriophage λ', size: '~100 nm', life: '~30 min', genome: '48 kb', why: 'Lysogeny, gene regulation, recombination. Classic molecular biology.' },
        { org: 'iPS cells (human, in vitro)', size: 'cell-scale', life: 'continuous culture', genome: '3.0 Gb', why: 'Reprogrammed from adult cells. Generate any tissue type. Avoid embryo ethics.' }
      ];

      var ECOLOGY_CONCEPTS = [
        { concept: 'Population', detail: t('stem.dna.individuals_of_one_species_in_an_area', 'Individuals of one species in an area.') },
        { concept: 'Community', detail: t('stem.dna.all_populations_interacting_in_an_area', 'All populations interacting in an area.') },
        { concept: 'Ecosystem', detail: t('stem.dna.community_abiotic_environment_soil_wat', 'Community + abiotic environment (soil, water, weather).') },
        { concept: 'Biosphere', detail: t('stem.dna.all_ecosystems_on_earth_the_zone_of_li', 'All ecosystems on Earth. The zone of life.') },
        { concept: 'Niche', detail: t('stem.dna.role_of_a_species_in_its_ecosystem_two', 'Role of a species in its ecosystem. Two species can\'t occupy exactly the same niche (competitive exclusion).') },
        { concept: 'Habitat', detail: t('stem.dna.physical_place_where_an_organism_lives', 'Physical place where an organism lives.') },
        { concept: 'Food web', detail: t('stem.dna.network_of_who_eats_whom_trophic_level', 'Network of who eats whom. Trophic levels: producers → primary consumers → secondary → etc.') },
        { concept: 'Producers (autotrophs)', detail: t('stem.dna.make_own_food_plants_algae_some_bacter', 'Make own food. Plants, algae, some bacteria. Foundation of food chains.') },
        { concept: 'Consumers (heterotrophs)', detail: t('stem.dna.get_food_by_eating_others_herbivores_c', 'Get food by eating others. Herbivores, carnivores, omnivores.') },
        { concept: 'Decomposers', detail: t('stem.dna.break_down_dead_matter_fungi_bacteria_', 'Break down dead matter. Fungi, bacteria, detritivores. Recycle nutrients.') },
        { concept: 'Symbiosis', detail: t('stem.dna.close_interaction_between_species_mutu', 'Close interaction between species. Mutualism (+/+), commensalism (+/0), parasitism (+/−).') },
        { concept: 'Keystone species', detail: t('stem.dna.disproportionate_effect_on_ecosystem_d', 'Disproportionate effect on ecosystem despite low abundance. Sea otters control urchins, which control kelp.') },
        { concept: 'Carrying capacity (K)', detail: t('stem.dna.maximum_population_size_environment_ca', 'Maximum population size environment can sustain. Resources, predation, disease limit K.') },
        { concept: 'Exponential growth', detail: t('stem.dna.population_grows_at_constant_rate_dn_d', 'Population grows at constant rate. dN/dt = rN. Cannot continue forever.') },
        { concept: 'Logistic growth', detail: t('stem.dna.growth_slows_as_n_approaches_k_dn_dt_r', 'Growth slows as N approaches K. dN/dt = rN(K-N)/K. S-shaped curve.') },
        { concept: 'r-selected species', detail: t('stem.dna.many_offspring_little_parental_care_sh', 'Many offspring, little parental care, short-lived. Insects, weeds. Boom-and-bust.') },
        { concept: 'K-selected species', detail: t('stem.dna.few_offspring_lots_of_care_long_lived_', 'Few offspring, lots of care, long-lived. Whales, humans, oaks.') },
        { concept: 'Succession', detail: t('stem.dna.predictable_changes_in_community_over_', 'Predictable changes in community over time. Primary (bare rock) vs secondary (after disturbance).') },
        { concept: 'Biodiversity', detail: t('stem.dna.variety_of_life_species_richness_count', 'Variety of life. Species richness (count) + evenness (distribution). High biodiversity → ecosystem resilience.') },
        { concept: 'Extinction', detail: t('stem.dna.background_rate_1_species_per_million_', 'Background rate ~1 species per million per year. Current rate 100-1000× background due to humans.') },
        { concept: 'Biome', detail: t('stem.dna.major_life_zone_defined_by_climate_veg', 'Major life zone defined by climate + vegetation. Tropical rainforest, desert, tundra, savanna, etc.') },
        { concept: 'Nitrogen cycle', detail: t('stem.dna.n_nh_fixation_no_no_nitrification_orga', 'N₂ → NH₃ (fixation) → NO₂⁻ → NO₃⁻ (nitrification) → organic N → back to N₂ (denitrification).') },
        { concept: 'Carbon cycle', detail: t('stem.dna.co_photosynthesis_organic_c_respiratio', 'CO₂ ↔ photosynthesis ↔ organic C ↔ respiration. Fossil fuels move long-buried C back to atmosphere.') },
        { concept: 'Water cycle', detail: t('stem.dna.evaporation_condensation_precipitation', 'Evaporation → condensation → precipitation → runoff/groundwater → back to ocean.') },
        { concept: 'Biogeochemical cycles', detail: t('stem.dna.movement_of_elements_c_n_p_s_through_b', 'Movement of elements (C, N, P, S) through biotic + abiotic compartments.') }
      ];

      function renderAnimals2Section() {
        return h('div', { className: 'rounded-xl bg-white border border-slate-200 p-4 shadow-sm' },
          h('h4', { className: 'text-sm font-black text-slate-800 mb-2' }, t('stem.dna.notable_animals', '🐾 Notable animals')),
          h('div', { className: 'overflow-x-auto' },
            h('table', { className: 'min-w-full text-[0.6875rem] border-collapse' },
              h('thead', null,
                h('tr', { className: 'bg-slate-100' },
                  ['Animal', 'Lifespan', 'Genome', 'Notes'].map(function(hh, i) {
                    return h('th', { key: 'h'+i, scope: 'col', className: 'px-2 py-1 text-left font-bold text-slate-700 border-b border-slate-300' }, hh);
                  })
                )
              ),
              h('tbody', null,
                ANIMAL_FACTS.map(function(a, i) {
                  return h('tr', { key: 'a'+i, className: i % 2 === 0 ? 'bg-white' : 'bg-slate-50' },
                    h('td', { className: 'px-2 py-1 font-bold text-slate-800' }, a.animal),
                    h('td', { className: 'px-2 py-1 font-mono text-emerald-700 text-[0.625rem]' }, a.lifespan),
                    h('td', { className: 'px-2 py-1 font-mono text-slate-700 text-[0.625rem]' }, a.genome),
                    h('td', { className: 'px-2 py-1 text-slate-600 text-[0.625rem] italic' }, a.notes)
                  );
                })
              )
            )
          )
        );
      }

      function renderPlantsSection() {
        return h('div', { className: 'rounded-xl bg-white border border-slate-200 p-4 shadow-sm' },
          h('h4', { className: 'text-sm font-black text-slate-800 mb-2' }, t('stem.dna.plant_biology_2', '🌿 Plant biology')),
          h('div', { className: 'space-y-1' },
            PLANT_FACTS.map(function(p, i) {
              return h('div', { key: 'p'+i, className: 'p-2 rounded bg-slate-50 border-l-2 border-l-emerald-400 border border-slate-200' },
                h('div', { className: 'text-[0.75rem] font-black text-emerald-900 mb-0.5' }, p.topic),
                h('div', { className: 'text-[0.6875rem] text-slate-700 leading-relaxed' }, p.detail)
              );
            })
          )
        );
      }

      function renderFamousGenesSection() {
        return h('div', { className: 'rounded-xl bg-white border border-slate-200 p-4 shadow-sm' },
          h('h4', { className: 'text-sm font-black text-slate-800 mb-2' }, t('stem.dna.famous_human_genes', '⌬ Famous human genes')),
          h('div', { className: 'overflow-x-auto' },
            h('table', { className: 'min-w-full text-[0.6875rem] border-collapse' },
              h('thead', null,
                h('tr', { className: 'bg-slate-100' },
                  ['Gene', 'Location', 'Function', 'Notes'].map(function(hh, i) {
                    return h('th', { key: 'h'+i, scope: 'col', className: 'px-2 py-1 text-left font-bold text-slate-700 border-b border-slate-300' }, hh);
                  })
                )
              ),
              h('tbody', null,
                FAMOUS_GENES.map(function(g, i) {
                  return h('tr', { key: 'g'+i, className: i % 2 === 0 ? 'bg-white' : 'bg-slate-50' },
                    h('td', { className: 'px-2 py-1 font-mono font-black text-emerald-700' }, g.gene),
                    h('td', { className: 'px-2 py-1 font-mono text-slate-700 text-[0.625rem]' }, g.chr),
                    h('td', { className: 'px-2 py-1 text-slate-700 text-[0.625rem]' }, g.function),
                    h('td', { className: 'px-2 py-1 text-slate-600 text-[0.625rem] italic' }, g.notes)
                  );
                })
              )
            )
          )
        );
      }

      function renderModelorgSection() {
        return h('div', { className: 'rounded-xl bg-white border border-slate-200 p-4 shadow-sm' },
          h('h4', { className: 'text-sm font-black text-slate-800 mb-2' }, t('stem.dna.model_organisms_in_research', '🧫 Model organisms in research')),
          h('p', { className: 'text-[0.75rem] text-slate-700 mb-3 leading-relaxed' }, t('stem.dna.each_chosen_for_properties_that_make_b', 'Each chosen for properties that make biology tractable: small size, fast life cycle, ease of culture, genetic tools.')),
          h('div', { className: 'space-y-2' },
            MODEL_ORGANISMS.map(function(m, i) {
              return h('div', { key: 'm'+i, className: 'p-3 rounded-lg bg-slate-50 border border-slate-200' },
                h('div', { className: 'flex items-baseline gap-2 mb-1 flex-wrap' },
                  h('span', { className: 'text-[0.75rem] font-black text-slate-800' }, m.org),
                  h('span', { className: 'text-[0.625rem] text-emerald-700 font-mono ml-auto' }, m.size + ' · ' + m.life + ' · ' + m.genome)
                ),
                h('div', { className: 'text-[0.6875rem] text-slate-700 leading-relaxed' }, m.why)
              );
            })
          )
        );
      }

      function renderEcologySection() {
        return h('div', { className: 'rounded-xl bg-white border border-slate-200 p-4 shadow-sm' },
          h('h4', { className: 'text-sm font-black text-slate-800 mb-2' }, t('stem.dna.ecology_concepts', '🌍 Ecology concepts')),
          h('div', { className: 'space-y-1' },
            ECOLOGY_CONCEPTS.map(function(c, i) {
              return h('div', { key: 'c'+i, className: 'p-2 rounded bg-slate-50 border-l-2 border-l-emerald-400 border border-slate-200' },
                h('div', { className: 'text-[0.75rem] font-black text-emerald-900 mb-0.5' }, c.concept),
                h('div', { className: 'text-[0.6875rem] text-slate-700 leading-relaxed' }, c.detail)
              );
            })
          )
        );
      }

      // ═════════════════════════════════════════════════════════════════════
      // ROUND 3 EXPANSION (2026-05-31)
      // ═════════════════════════════════════════════════════════════════════

      var PCR_STEPS = [
        { step: '1. Denaturation', temp: '94-98°C', duration: '~30 sec', detail: t('stem.dna.heat_separates_double_stranded_dna_int', 'Heat separates double-stranded DNA into single strands. Hydrogen bonds break.') },
        { step: '2. Annealing', temp: '50-65°C', duration: '~30 sec', detail: t('stem.dna.primers_short_dna_sequences_bind_to_co', 'Primers (short DNA sequences) bind to complementary regions on each template strand.') },
        { step: '3. Extension', temp: '72°C', duration: '~30-60 sec', detail: t('stem.dna.dna_polymerase_taq_from_thermus_aquati', 'DNA polymerase (Taq, from Thermus aquaticus) extends primers, synthesizing new DNA.') }
      ];

      var PCR_FACTS = [
        { fact: t('stem.dna.amplification', 'Amplification'), detail: t('stem.dna.each_cycle_doubles_target_dna_30_cycle', 'Each cycle doubles target DNA. 30 cycles → ~10⁹-fold amplification.') },
        { fact: t('stem.dna.inventor', 'Inventor'), detail: t('stem.dna.kary_mullis_invented_pcr_1983_won_nobe', 'Kary Mullis invented PCR (1983); won Nobel Prize 1993.') },
        { fact: t('stem.dna.taq_polymerase', 'Taq polymerase'), detail: t('stem.dna.from_thermophilic_bacterium_in_hot_spr', 'From thermophilic bacterium in hot springs. Survives 95°C denaturation step.') },
        { fact: t('stem.dna.qpcr_real_time', 'qPCR (real-time)'), detail: t('stem.dna.fluorescent_dyes_report_on_amplificati', 'Fluorescent dyes report on amplification in real time. Used for COVID tests, gene expression.') },
        { fact: 'RT-PCR', detail: t('stem.dna.reverse_transcription_pcr_converts_rna', 'Reverse Transcription PCR. Converts RNA to cDNA first. Used for RNA viruses (COVID, HIV, flu).') },
        { fact: t('stem.dna.digital_pcr_dpcr', 'Digital PCR (dPCR)'), detail: t('stem.dna.partitions_sample_into_thousands_of_dr', 'Partitions sample into thousands of droplets. Counts presence/absence — highly accurate quantification.') },
        { fact: t('stem.dna.applications', 'Applications'), detail: t('stem.dna.diagnostics_forensics_gene_cloning_anc', 'Diagnostics, forensics, gene cloning, ancient DNA (Jurassic Park-style; real life, mostly < 1 million years).') }
      ];

      var CRISPR_PARTS = [
        { component: 'Cas9 protein', role: 'Programmable DNA-cutting enzyme.', notes: 'From bacterial immune system. Other Cas variants exist (Cas12, Cas13, etc.).' },
        { component: 'sgRNA (single guide RNA)', role: 'Directs Cas9 to specific DNA sequence (20 bp target).', notes: 'Engineered fusion of crRNA + tracrRNA.' },
        { component: 'PAM (protospacer adjacent motif)', role: 'Short sequence (NGG for SpCas9) next to target.', notes: 'Required for Cas9 to cut. Limits targetable sites.' },
        { component: 'DSB (double-strand break)', role: 'Cas9 cleaves both DNA strands.', notes: 'Triggers cellular repair: NHEJ (error-prone) or HDR (homology-directed).' },
        { component: 'Repair templates (HDR)', role: 'Provide a sequence to insert at the cut site.', notes: 'Allows precise edits, but HDR is inefficient outside dividing cells.' },
        { component: 'Prime editing', role: '"Search-and-replace" without DSBs.', notes: 'Newer method (2019). Higher precision, fewer off-target effects.' },
        { component: 'Base editing', role: 'Single-base changes (e.g., C→T) without DSB.', notes: 'Combines Cas9 nickase + deaminase. Useful for point mutations.' }
      ];

      var CRISPR_APPS = [
        { use: 'Sickle cell + β-thalassemia (Casgevy)', detail: t('stem.dna.first_crispr_therapy_fda_approved_dec_', 'First CRISPR therapy FDA-approved (Dec 2023). Edits patient\'s stem cells ex vivo.') },
        { use: 'CAR-T cancer therapy', detail: t('stem.dna.crispr_engineers_t_cells_to_attack_can', 'CRISPR engineers T cells to attack cancer. Several Phase I/II trials.') },
        { use: 'Drug discovery screens', detail: t('stem.dna.crispr_knockout_libraries_reveal_which', 'CRISPR knockout libraries reveal which genes are essential for disease.') },
        { use: 'Animal disease models', detail: t('stem.dna.faster_than_traditional_knockout_mice_', 'Faster than traditional knockout mice. Used widely in research.') },
        { use: 'Crop improvement', detail: t('stem.dna.disease_resistant_rice_mushrooms_that_', 'Disease-resistant rice, mushrooms that don\'t brown, gluten-free wheat (still mostly research).') },
        { use: 'Mosquito gene drives', detail: t('stem.dna.spread_sterility_or_malaria_resistance', 'Spread sterility or malaria-resistance through wild populations. Field trials being debated.') },
        { use: 'Heritable editing', detail: t('stem.dna.he_jiankui_2018_edited_human_embryos_m', 'He Jiankui (2018) edited human embryos → moral + scientific outcry. Currently banned in most countries.') }
      ];

      var VIRUS_FAMILIES = [
        { family: 'Adenoviridae', genome: 'dsDNA', envelope: 'No', examples: 'Common cold (some), adenovirus vaccine vectors (J&J COVID)', notes: 'Linear dsDNA. Used in gene therapy + vaccines.' },
        { family: 'Coronaviridae', genome: '(+)ssRNA', envelope: 'Yes', examples: 'SARS-CoV-2 (COVID), MERS, SARS, common cold strains', notes: 'Largest RNA genomes (~30 kb). Crown of spike proteins.' },
        { family: 'Flaviviridae', genome: '(+)ssRNA', envelope: 'Yes', examples: 'Dengue, Zika, West Nile, yellow fever, hepatitis C', notes: 'Mostly mosquito-borne.' },
        { family: 'Herpesviridae', genome: 'dsDNA', envelope: 'Yes', examples: 'HSV-1/2, varicella zoster, Epstein-Barr, CMV', notes: 'Establish lifelong latent infection.' },
        { family: 'Orthomyxoviridae', genome: '(−)ssRNA segmented', envelope: 'Yes', examples: 'Influenza A, B, C', notes: 'Segmented genome → reassortment → new strains.' },
        { family: 'Paramyxoviridae', genome: '(−)ssRNA', envelope: 'Yes', examples: 'Measles, mumps, RSV, Nipah', notes: 'Measles among most contagious diseases known (R₀ ~12-18).' },
        { family: 'Picornaviridae', genome: '(+)ssRNA', envelope: 'No', examples: 'Polio, rhinovirus (common cold), hepatitis A, enteroviruses', notes: 'Small (pico) RNA viruses.' },
        { family: 'Retroviridae', genome: 'ssRNA (reverse-transcribed)', envelope: 'Yes', examples: 'HIV, HTLV', notes: 'Integrates into host genome. Reverse transcriptase converts RNA to DNA.' },
        { family: 'Rhabdoviridae', genome: '(−)ssRNA', envelope: 'Yes', examples: 'Rabies, vesicular stomatitis virus', notes: 'Bullet-shaped.' },
        { family: 'Filoviridae', genome: '(−)ssRNA', envelope: 'Yes', examples: 'Ebola, Marburg', notes: 'Hemorrhagic fevers. Filamentous shape.' },
        { family: 'Poxviridae', genome: 'dsDNA', envelope: 'Complex', examples: 'Smallpox (eradicated), mpox, vaccinia', notes: 'Largest viruses. Replicate in cytoplasm (unusual for DNA viruses).' },
        { family: 'Bacteriophage', genome: 'varies', envelope: 'sometimes', examples: 'T4 (E. coli), lambda', notes: 'Infect bacteria. Used as research tools + phage therapy (alternative to antibiotics).' }
      ];

      var MICROBIOME_FACTS = [
        { topic: 'How many', detail: t('stem.dna.human_body_has_10_human_cells_10_10_mi', 'Human body has ~10¹³ human cells + ~10¹³-10¹⁴ microbial cells. Roughly equal in number.') },
        { topic: 'Microbial diversity', detail: t('stem.dna.500_1_000_bacterial_species_in_healthy', '500-1,000+ bacterial species in healthy adult gut. Plus archaea, fungi, viruses.') },
        { topic: 'Genome contribution', detail: t('stem.dna.microbiome_carries_100_more_genes_than', 'Microbiome carries ~100× more genes than human genome. Adds many metabolic capabilities.') },
        { topic: 'Gut-brain axis', detail: t('stem.dna.gut_microbes_communicate_with_brain_vi', 'Gut microbes communicate with brain via vagus nerve, immune signals, metabolites. Linked to mood, behavior — though many specific claims overstated.') },
        { topic: 'Antibiotic disruption', detail: t('stem.dna.broad_spectrum_antibiotics_wipe_out_co', 'Broad-spectrum antibiotics wipe out commensals → may take months/years to recover. Some shifts persistent.') },
        { topic: 'C. diff + FMT', detail: t('stem.dna.fecal_microbiota_transplant_fmt_cures_', 'Fecal microbiota transplant (FMT) cures recurrent C. difficile infection ~90% of time. Other applications still experimental.') },
        { topic: 'Skin microbiome', detail: t('stem.dna.varies_by_body_site_forehead_oily_domi', 'Varies by body site: forehead (oily, dominated by Cutibacterium acnes), gut (anaerobes), armpit (apocrine sweat + bacteria → body odor).') },
        { topic: 'Vaginal microbiome', detail: t('stem.dna.healthy_lactobacillus_dominant_low_ph_', 'Healthy: Lactobacillus dominant, low pH. Imbalance → bacterial vaginosis (BV).') },
        { topic: 'Oral microbiome', detail: t('stem.dna.700_species_affects_cavities_gum_disea', '~700 species. Affects cavities, gum disease. Linked to cardiovascular risk.') },
        { topic: 'Birth mode', detail: t('stem.dna.vaginal_birth_seeds_infant_with_matern', 'Vaginal birth seeds infant with maternal vaginal microbes; C-section seeds with skin microbes. Long-term effects studied (some contested).') },
        { topic: 'Breast milk + microbiome', detail: t('stem.dna.contains_live_bacteria_prebiotics_hmos', 'Contains live bacteria + prebiotics (HMOs) that feed specific gut microbes (B. infantis).') }
      ];

      var EMBRYO_STAGES = [
        { stage: 'Fertilization', time: 'Day 0-1', detail: t('stem.dna.sperm_egg_fuse_diploid_zygote_forms', 'Sperm + egg fuse. Diploid zygote forms.') },
        { stage: 'Cleavage', time: 'Day 1-3', detail: t('stem.dna.rapid_cell_divisions_without_growth_2_', 'Rapid cell divisions without growth. 2 → 4 → 8 → 16 cell stage.') },
        { stage: 'Morula', time: 'Day 3-4', detail: t('stem.dna.solid_ball_of_16_32_cells', 'Solid ball of ~16-32 cells.') },
        { stage: 'Blastocyst', time: 'Day 5-6', detail: t('stem.dna.hollow_ball_with_inner_cell_mass_futur', 'Hollow ball with inner cell mass (future embryo) + trophoblast (future placenta).') },
        { stage: 'Implantation', time: 'Day 6-12', detail: t('stem.dna.blastocyst_attaches_to_uterine_wall', 'Blastocyst attaches to uterine wall.') },
        { stage: 'Gastrulation', time: 'Week 3', detail: t('stem.dna.cell_movements_form_3_germ_layers_ecto', 'Cell movements form 3 germ layers: ectoderm, mesoderm, endoderm.') },
        { stage: 'Neurulation', time: 'Week 3-4', detail: t('stem.dna.neural_tube_forms_from_ectoderm_future', 'Neural tube forms from ectoderm. Future brain + spinal cord.') },
        { stage: 'Organogenesis', time: 'Week 4-8', detail: t('stem.dna.all_major_organs_begin_forming_heart_s', 'All major organs begin forming. Heart starts beating ~week 4-5.') },
        { stage: 'Fetal period', time: 'Week 9 - birth', detail: t('stem.dna.growth_maturation_major_structures_alr', 'Growth + maturation. Major structures already formed.') }
      ];

      var GERM_LAYERS = [
        { layer: 'Ectoderm (outer)', forms: 'Skin epidermis, hair, nails. Nervous system (brain, spinal cord, peripheral nerves). Tooth enamel. Inner ear, lens of eye.' },
        { layer: 'Mesoderm (middle)', forms: 'Muscle (skeletal, cardiac, smooth). Bone + cartilage. Heart + blood vessels. Kidneys. Gonads. Dermis of skin.' },
        { layer: 'Endoderm (inner)', forms: 'Lining of digestive tract. Lining of respiratory tract. Liver, pancreas. Thyroid, parathyroid. Bladder.' }
      ];

      var CANCER_HALLMARKS = [
        { hallmark: 'Sustained proliferative signaling', detail: t('stem.dna.cancer_cells_produce_their_own_growth_', 'Cancer cells produce their own growth signals or activate receptors constitutively.') },
        { hallmark: 'Evading growth suppressors', detail: t('stem.dna.tumor_suppressors_p53_rb_inactivated_c', 'Tumor suppressors (p53, Rb) inactivated → cells divide despite stop signals.') },
        { hallmark: 'Resisting cell death', detail: t('stem.dna.apoptosis_pathways_disabled_damaged_ce', 'Apoptosis pathways disabled. Damaged cells survive when they should die.') },
        { hallmark: 'Enabling replicative immortality', detail: t('stem.dna.reactivate_telomerase_telomeres_mainta', 'Reactivate telomerase → telomeres maintained → unlimited divisions.') },
        { hallmark: 'Inducing angiogenesis', detail: t('stem.dna.tumors_recruit_blood_vessels_to_feed_g', 'Tumors recruit blood vessels to feed growing mass.') },
        { hallmark: 'Activating invasion + metastasis', detail: t('stem.dna.cells_lose_adhesion_migrate_colonize_d', 'Cells lose adhesion, migrate, colonize distant tissues.') },
        { hallmark: 'Reprogramming energy metabolism', detail: t('stem.dna.warburg_effect_tumors_use_glycolysis_e', 'Warburg effect: tumors use glycolysis even in oxygen presence.') },
        { hallmark: 'Evading immune destruction', detail: t('stem.dna.tumors_hide_from_or_suppress_immune_su', 'Tumors hide from or suppress immune surveillance (PD-L1 expression).') },
        { hallmark: 'Tumor-promoting inflammation', detail: t('stem.dna.chronic_inflammation_creates_a_permiss', 'Chronic inflammation creates a permissive environment.') },
        { hallmark: 'Genome instability', detail: t('stem.dna.accumulating_mutations_chromosomal_rea', 'Accumulating mutations + chromosomal rearrangements drive evolution.') }
      ];

      var IMMUNE_COMPONENTS = [
        { component: 'Innate immunity', detail: t('stem.dna.fast_non_specific_skin_mucus_complemen', 'Fast, non-specific. Skin, mucus, complement, neutrophils, NK cells, macrophages.') },
        { component: 'Adaptive immunity', detail: t('stem.dna.slower_days_highly_specific_has_memory', 'Slower (days), highly specific, has memory. B cells (antibodies) + T cells.') },
        { component: 'B cells', detail: t('stem.dna.produce_antibodies_each_b_cell_makes_o', 'Produce antibodies. Each B cell makes one specificity. Activated B cells become plasma cells.') },
        { component: 'T helper cells (CD4+)', detail: t('stem.dna.coordinate_immune_response_hiv_target_', 'Coordinate immune response. HIV target. Tipped from naive to specialized subsets (Th1, Th2, Th17, Treg).') },
        { component: 'T cytotoxic cells (CD8+)', detail: t('stem.dna.kill_infected_or_cancerous_cells_via_p', 'Kill infected or cancerous cells via perforin + granzyme.') },
        { component: 'Antibodies', detail: t('stem.dna.y_shaped_proteins_5_classes_igg_most_a', 'Y-shaped proteins. 5 classes: IgG (most abundant), IgA (mucosal), IgM (initial), IgE (allergies + parasites), IgD (B-cell surface).') },
        { component: 'MHC / HLA', detail: t('stem.dna.cell_surface_molecules_that_present_an', 'Cell-surface molecules that present antigens to T cells. MHC I (all cells, viral peptides). MHC II (immune cells, extracellular peptides).') },
        { component: 'Complement', detail: t('stem.dna.plasma_proteins_that_punch_holes_in_pa', 'Plasma proteins that punch holes in pathogens + recruit phagocytes.') },
        { component: 'Cytokines', detail: t('stem.dna.signaling_molecules_of_immune_system_i', 'Signaling molecules of immune system. Interferons (anti-viral), interleukins (coordinate), TNF (inflammation).') },
        { component: 'Memory cells', detail: t('stem.dna.long_lived_b_t_cells_from_prior_exposu', 'Long-lived B + T cells from prior exposure. Basis of vaccines + lifelong immunity.') },
        { component: 'Vaccines', detail: t('stem.dna.train_adaptive_immunity_without_diseas', 'Train adaptive immunity without disease. mRNA (COVID), protein subunit, attenuated live, inactivated.') },
        { component: 'Autoimmunity', detail: t('stem.dna.immune_system_attacks_self_type_1_diab', 'Immune system attacks self. Type 1 diabetes, RA, MS, lupus, Hashimoto\'s.') },
        { component: 'Allergy', detail: t('stem.dna.ige_mediated_hypersensitivity_mast_cel', 'IgE-mediated hypersensitivity. Mast cells release histamine.') }
      ];

      var NEURO_BASICS = [
        { topic: 'Neuron parts', detail: t('stem.dna.dendrites_receive_soma_cell_body_axon_', 'Dendrites (receive), soma (cell body), axon (transmit), terminals (release neurotransmitter).') },
        { topic: 'Action potential', detail: t('stem.dna.all_or_none_electrical_signal_sodium_i', 'All-or-none electrical signal. Sodium in → depolarize → potassium out → repolarize. ~1 ms. Traveling speed: ~1 m/s (unmyelinated) to ~100 m/s (myelinated).') },
        { topic: 'Myelin sheath', detail: t('stem.dna.fatty_insulation_made_by_glia_oligoden', 'Fatty insulation made by glia (oligodendrocytes in CNS, Schwann cells in PNS). Speeds conduction. Destroyed in MS.') },
        { topic: 'Synapse', detail: t('stem.dna.junction_between_neurons_electrical_or', 'Junction between neurons. Electrical or chemical (most). ~0.02 μm gap.') },
        { topic: 'Neurotransmitters', detail: t('stem.dna.chemical_messengers_across_synapse_exc', 'Chemical messengers across synapse. Excitatory (glutamate), inhibitory (GABA), modulatory (serotonin, dopamine).') },
        { topic: 'Dopamine', detail: t('stem.dna.reward_motivation_motor_control_low_in', 'Reward, motivation, motor control. Low in Parkinson\'s; dysregulated in schizophrenia.') },
        { topic: 'Serotonin', detail: t('stem.dna.mood_sleep_appetite_ssris_target_reupt', 'Mood, sleep, appetite. SSRIs target reuptake.') },
        { topic: 'Acetylcholine', detail: t('stem.dna.neuromuscular_junction_memory_attentio', 'Neuromuscular junction. Memory + attention. Low in Alzheimer\'s.') },
        { topic: 'Glia (non-neuron brain cells)', detail: t('stem.dna.astrocytes_support_bbb_oligodendrocyte', 'Astrocytes (support, BBB), oligodendrocytes (myelin in CNS), microglia (immune), ependymal cells (CSF).') },
        { topic: 'Brain regions', detail: t('stem.dna.cerebrum_cortex_thinking_perception_ce', 'Cerebrum (cortex — thinking, perception), cerebellum (motor coordination), brainstem (autonomic), limbic system (emotion + memory).') },
        { topic: 'Neuroplasticity', detail: t('stem.dna.brain_reorganizes_itself_strongest_in_', 'Brain reorganizes itself — strongest in childhood but ongoing throughout life. Basis of learning.') },
        { topic: 'Blood-brain barrier', detail: t('stem.dna.tight_junctions_between_brain_capillar', 'Tight junctions between brain capillary cells keep most molecules out. Major challenge for CNS drug delivery.') },
        { topic: 'Brain energy', detail: t('stem.dna.20_of_body_s_energy_at_rest_despite_be', '~20% of body\'s energy at rest despite being ~2% of mass. Mostly Na+/K+ pumps maintaining ion gradients.') }
      ];

      var TREE_OF_LIFE = [
        { domain: 'Bacteria', features: 'Prokaryotic. No nucleus. Peptidoglycan cell wall. Highly diverse metabolism.', examples: 'E. coli, Streptococcus, cyanobacteria' },
        { domain: 'Archaea', features: 'Prokaryotic. Distinct membrane lipids + ribosomes. Often in extreme environments.', examples: 'Methanogens, halophiles, thermophiles' },
        { domain: 'Eukarya', features: 'Eukaryotic. Membrane-bound nucleus + organelles. Sexual reproduction common.', examples: 'Animals, plants, fungi, protists' }
      ];

      var KINGDOMS = [
        { kingdom: 'Animalia', features: 'Multicellular, heterotrophic, mobile (at some stage), no cell wall.', notes: 'Mostly sexual reproduction. From sponges (no true tissues) to vertebrates.' },
        { kingdom: 'Plantae', features: 'Multicellular, photosynthetic (chlorophyll a+b), cellulose cell walls.', notes: 'Includes algae (debated), mosses, ferns, gymnosperms, angiosperms.' },
        { kingdom: 'Fungi', features: 'Multicellular (mostly), heterotrophic, chitin cell walls. Digest externally.', notes: 'Decomposers + symbionts. Yeasts, molds, mushrooms, lichens (fungus + alga).' },
        { kingdom: 'Protista', features: 'Eukaryotes that aren\'t plants, animals, or fungi. Polyphyletic — being reclassified.', notes: 'Amoebas, algae (some), Plasmodium (malaria), euglena.' }
      ];

      var BIOTECH_APPS = [
        { app: 'Recombinant insulin', detail: t('stem.dna.first_mass_produced_human_protein_made', 'First mass-produced human protein. Made in E. coli (1982). Replaced pig + cow insulin.') },
        { app: 'Monoclonal antibodies', detail: t('stem.dna.single_target_therapies_humira_autoimm', 'Single-target therapies. Humira (autoimmune), Herceptin (HER2+ breast cancer), Keytruda (immunotherapy).') },
        { app: 'mRNA vaccines', detail: t('stem.dna.covid_19_vaccines_pfizer_moderna_self_', 'COVID-19 vaccines (Pfizer, Moderna). Self-amplifying versions + non-COVID applications in development.') },
        { app: 'Gene therapy', detail: t('stem.dna.replace_defective_genes_luxturna_inher', 'Replace defective genes. Luxturna (inherited blindness, FDA 2017). Zolgensma (SMA, 2019).') },
        { app: 'CAR-T cell therapy', detail: t('stem.dna.engineered_immune_cells_yescarta_kymri', 'Engineered immune cells. Yescarta + Kymriah for blood cancers. ~$400K per dose.') },
        { app: 'Stem cell therapy', detail: t('stem.dna.bone_marrow_transplants_standard_for_d', 'Bone marrow transplants standard for decades. Newer iPSC + ESC approaches in trials.') },
        { app: '3D bioprinting', detail: t('stem.dna.print_tissue_with_living_cells_scaffol', 'Print tissue with living cells + scaffolds. Skin, cartilage, bladder. Whole organs still distant.') },
        { app: 'Synthetic biology', detail: t('stem.dna.engineer_biological_systems_bacteria_t', 'Engineer biological systems. Bacteria that produce drugs, yeast that brews opioids, algae biofuels.') },
        { app: 'GMO crops', detail: t('stem.dna.bt_corn_insect_resistance_roundup_read', 'Bt corn (insect resistance), Roundup Ready (herbicide), Golden Rice (vitamin A).') },
        { app: 'DNA forensics', detail: t('stem.dna.str_profiling_mtdna_degraded_samples_y', 'STR profiling, mtDNA (degraded samples), Y-chromosome (paternal lineage). Database matching.') },
        { app: 'Ancestry + relative finding', detail: t('stem.dna.snp_arrays_23andme_ancestrydna_reveals', 'SNP arrays (23andMe, AncestryDNA). Reveals biogeographic ancestry + DNA relatives.') },
        { app: 'Liquid biopsy', detail: t('stem.dna.detect_cancer_dna_in_blood_earlier_dia', 'Detect cancer DNA in blood. Earlier diagnosis, treatment monitoring.') },
        { app: 'Engineered T cells', detail: t('stem.dna.treat_solid_tumors_til_therapy_iovance', 'Treat solid tumors. TIL therapy (Iovance, melanoma) FDA approved 2024.') },
        { app: 'Bioremediation', detail: t('stem.dna.engineered_microbes_clean_up_oil_spill', 'Engineered microbes clean up oil spills, plastic pollution, heavy metals.') }
      ];

      function renderPcrSection() {
        return h('div', { className: 'rounded-xl bg-white border border-slate-200 p-4 shadow-sm' },
          h('h4', { className: 'text-sm font-black text-slate-800 mb-2' }, t('stem.dna.pcr_polymerase_chain_reaction_2', '🧪 PCR (polymerase chain reaction)')),
          h('p', { className: 'text-[0.75rem] text-slate-700 mb-3 leading-relaxed' }, t('stem.dna.amplifies_specific_dna_sequences_a_bil', 'Amplifies specific DNA sequences a billion-fold. Workhorse of molecular biology, diagnostics, and forensics.')),
          h('div', { className: 'mb-3' },
            h('h5', { className: 'text-[0.75rem] font-bold text-slate-700 mb-1' }, t('stem.dna.the_3_steps_repeated_30', 'The 3 steps (repeated ~30×)')),
            h('div', { className: 'space-y-1' },
              PCR_STEPS.map(function(s, i) {
                return h('div', { key: 's'+i, className: 'p-2 rounded bg-slate-50 border border-slate-200' },
                  h('div', { className: 'flex items-baseline gap-2 flex-wrap' },
                    h('span', { className: 'text-[0.6875rem] font-black text-slate-800' }, s.step),
                    h('span', { className: 'text-[0.625rem] font-mono text-emerald-700 ml-auto' }, s.temp + ' · ' + s.duration)
                  ),
                  h('div', { className: 'text-[0.625rem] text-slate-700' }, s.detail)
                );
              })
            )
          ),
          h('h5', { className: 'text-[0.75rem] font-bold text-slate-700 mb-1' }, t('stem.dna.key_facts', 'Key facts')),
          h('div', { className: 'space-y-1' },
            PCR_FACTS.map(function(f, i) {
              return h('div', { key: 'f'+i, className: 'p-2 rounded bg-slate-50 border-l-2 border-l-emerald-400 border border-slate-200' },
                h('div', { className: 'text-[0.6875rem] font-black text-emerald-900 mb-0.5' }, f.fact),
                h('div', { className: 'text-[0.6875rem] text-slate-700 leading-relaxed' }, f.detail)
              );
            })
          )
        );
      }

      function renderCrisprSection() {
        return h('div', { className: 'rounded-xl bg-white border border-slate-200 p-4 shadow-sm' },
          h('h4', { className: 'text-sm font-black text-slate-800 mb-2' }, t('stem.dna.crispr_cas9', '✂ CRISPR-Cas9')),
          h('p', { className: 'text-[0.75rem] text-slate-700 mb-3 leading-relaxed' }, t('stem.dna.originally_a_bacterial_immune_system_n', 'Originally a bacterial immune system; now a programmable gene-editing tool. Doudna + Charpentier shared 2020 Nobel Prize.')),
          h('div', { className: 'mb-3' },
            h('h5', { className: 'text-[0.75rem] font-bold text-slate-700 mb-1' }, t('stem.dna.components_concepts', 'Components + concepts')),
            h('div', { className: 'space-y-1' },
              CRISPR_PARTS.map(function(c, i) {
                return h('div', { key: 'c'+i, className: 'p-2 rounded bg-slate-50 border border-slate-200' },
                  h('div', { className: 'text-[0.6875rem] font-black text-slate-800 mb-0.5' }, c.component),
                  h('div', { className: 'text-[0.625rem] text-emerald-700 italic mb-0.5' }, c.role),
                  h('div', { className: 'text-[0.625rem] text-slate-700' }, c.notes)
                );
              })
            )
          ),
          h('h5', { className: 'text-[0.75rem] font-bold text-slate-700 mb-1' }, t('stem.dna.real_applications', 'Real applications')),
          h('div', { className: 'space-y-1' },
            CRISPR_APPS.map(function(a, i) {
              return h('div', { key: 'a'+i, className: 'p-2 rounded bg-slate-50 border-l-2 border-l-emerald-400 border border-slate-200' },
                h('div', { className: 'text-[0.6875rem] font-black text-emerald-900 mb-0.5' }, a.use),
                h('div', { className: 'text-[0.6875rem] text-slate-700 leading-relaxed' }, a.detail)
              );
            })
          )
        );
      }

      function renderVirusesSection() {
        return h('div', { className: 'rounded-xl bg-white border border-slate-200 p-4 shadow-sm' },
          h('h4', { className: 'text-sm font-black text-slate-800 mb-2' }, t('stem.dna.virus_families_2', '🦠 Virus families')),
          h('p', { className: 'text-[0.75rem] text-slate-700 mb-3 leading-relaxed' }, t('stem.dna.viruses_are_non_living_infectious_agen', 'Viruses are non-living infectious agents — they need a host cell to replicate. Classified by genome type (Baltimore classification), envelope, shape.')),
          h('div', { className: 'overflow-x-auto' },
            h('table', { className: 'min-w-full text-[0.6875rem] border-collapse' },
              h('thead', null,
                h('tr', { className: 'bg-slate-100' },
                  ['Family', 'Genome', 'Envelope', 'Examples', 'Notes'].map(function(hh, i) {
                    return h('th', { key: 'h'+i, scope: 'col', className: 'px-2 py-1 text-left font-bold text-slate-700 border-b border-slate-300' }, hh);
                  })
                )
              ),
              h('tbody', null,
                VIRUS_FAMILIES.map(function(v, i) {
                  return h('tr', { key: 'v'+i, className: i % 2 === 0 ? 'bg-white' : 'bg-slate-50' },
                    h('td', { className: 'px-2 py-1 font-bold text-slate-800' }, v.family),
                    h('td', { className: 'px-2 py-1 font-mono text-emerald-700 text-[0.625rem]' }, v.genome),
                    h('td', { className: 'px-2 py-1 text-slate-700 text-[0.625rem]' }, v.envelope),
                    h('td', { className: 'px-2 py-1 text-slate-700 text-[0.625rem]' }, v.examples),
                    h('td', { className: 'px-2 py-1 text-slate-600 text-[0.625rem] italic' }, v.notes)
                  );
                })
              )
            )
          )
        );
      }

      function renderMicrobiomeSection() {
        return h('div', { className: 'rounded-xl bg-white border border-slate-200 p-4 shadow-sm' },
          h('h4', { className: 'text-sm font-black text-slate-800 mb-2' }, t('stem.dna.human_microbiome', '🦠 Human microbiome')),
          h('div', { className: 'p-2.5 rounded bg-amber-50 border border-amber-200 text-[0.6875rem] text-amber-900 mb-3' },
            h('strong', null, t('stem.dna.note', '⚠ Note: ')), t('stem.dna.microbiome_science_is_advancing_fast_m', 'Microbiome science is advancing fast. Many popular claims (specific probiotic strains "curing" specific conditions) outrun the evidence. Stick to robustly replicated findings.')
          ),
          h('div', { className: 'space-y-1' },
            MICROBIOME_FACTS.map(function(m, i) {
              return h('div', { key: 'm'+i, className: 'p-2 rounded bg-slate-50 border-l-2 border-l-emerald-400 border border-slate-200' },
                h('div', { className: 'text-[0.75rem] font-black text-emerald-900 mb-0.5' }, m.topic),
                h('div', { className: 'text-[0.6875rem] text-slate-700 leading-relaxed' }, m.detail)
              );
            })
          )
        );
      }

      function renderDevelSection() {
        return h('div', { className: 'rounded-xl bg-white border border-slate-200 p-4 shadow-sm' },
          h('h4', { className: 'text-sm font-black text-slate-800 mb-2' }, t('stem.dna.embryonic_development', '🥚 Embryonic development')),
          h('div', { className: 'mb-3' },
            h('h5', { className: 'text-[0.75rem] font-bold text-slate-700 mb-1' }, t('stem.dna.stages_human_approximate', 'Stages (human, approximate)')),
            h('div', { className: 'space-y-1' },
              EMBRYO_STAGES.map(function(s, i) {
                return h('div', { key: 's'+i, className: 'p-2 rounded bg-slate-50 border border-slate-200' },
                  h('div', { className: 'flex items-baseline gap-2 flex-wrap' },
                    h('span', { className: 'text-[0.6875rem] font-black text-slate-800' }, s.stage),
                    h('span', { className: 'text-[0.625rem] font-mono text-emerald-700 ml-auto' }, s.time)
                  ),
                  h('div', { className: 'text-[0.625rem] text-slate-700' }, s.detail)
                );
              })
            )
          ),
          h('h5', { className: 'text-[0.75rem] font-bold text-slate-700 mb-1' }, t('stem.dna.germ_layers_what_each_forms', 'Germ layers — what each forms')),
          h('div', { className: 'space-y-1' },
            GERM_LAYERS.map(function(L, i) {
              return h('div', { key: 'L'+i, className: 'p-2 rounded bg-slate-50 border-l-2 border-l-emerald-400 border border-slate-200' },
                h('div', { className: 'text-[0.75rem] font-black text-emerald-900 mb-0.5' }, L.layer),
                h('div', { className: 'text-[0.6875rem] text-slate-700 leading-relaxed' }, L.forms)
              );
            })
          )
        );
      }

      function renderCancerSection() {
        return h('div', { className: 'rounded-xl bg-white border border-slate-200 p-4 shadow-sm' },
          h('h4', { className: 'text-sm font-black text-slate-800 mb-2' }, t('stem.dna.hallmarks_of_cancer', '⚕ Hallmarks of cancer')),
          h('p', { className: 'text-[0.75rem] text-slate-700 mb-3 leading-relaxed' }, t('stem.dna.defined_by_hanahan_weinberg_2000_updat', 'Defined by Hanahan + Weinberg (2000, updated 2011). Most cancers acquire most of these hallmarks. Therapy increasingly targets specific hallmarks.')),
          h('div', { className: 'space-y-1' },
            CANCER_HALLMARKS.map(function(c, i) {
              return h('div', { key: 'c'+i, className: 'p-2 rounded bg-slate-50 border-l-2 border-l-emerald-400 border border-slate-200' },
                h('div', { className: 'text-[0.75rem] font-black text-emerald-900 mb-0.5' }, c.hallmark),
                h('div', { className: 'text-[0.6875rem] text-slate-700 leading-relaxed' }, c.detail)
              );
            })
          )
        );
      }

      function renderImmunitySection() {
        return h('div', { className: 'rounded-xl bg-white border border-slate-200 p-4 shadow-sm' },
          h('h4', { className: 'text-sm font-black text-slate-800 mb-2' }, t('stem.dna.the_immune_system', '🛡 The immune system')),
          h('div', { className: 'space-y-2' },
            IMMUNE_COMPONENTS.map(function(c, i) {
              return h('div', { key: 'c'+i, className: 'p-3 rounded-lg bg-slate-50 border-l-4 border-l-emerald-400 border border-slate-200' },
                h('div', { className: 'text-[0.75rem] font-black text-emerald-900 mb-0.5' }, c.component),
                h('div', { className: 'text-[0.6875rem] text-slate-700 leading-relaxed' }, c.detail)
              );
            })
          )
        );
      }

      function renderNeuroSection() {
        return h('div', { className: 'rounded-xl bg-white border border-slate-200 p-4 shadow-sm' },
          h('h4', { className: 'text-sm font-black text-slate-800 mb-2' }, t('stem.dna.neuroscience_basics', '🧠 Neuroscience basics')),
          h('div', { className: 'space-y-1' },
            NEURO_BASICS.map(function(n, i) {
              return h('div', { key: 'n'+i, className: 'p-2 rounded bg-slate-50 border-l-2 border-l-emerald-400 border border-slate-200' },
                h('div', { className: 'text-[0.75rem] font-black text-emerald-900 mb-0.5' }, n.topic),
                h('div', { className: 'text-[0.6875rem] text-slate-700 leading-relaxed' }, n.detail)
              );
            })
          )
        );
      }

      function renderTreeSection() {
        return h('div', { className: 'rounded-xl bg-white border border-slate-200 p-4 shadow-sm' },
          h('h4', { className: 'text-sm font-black text-slate-800 mb-2' }, t('stem.dna.tree_of_life_2', '🌳 Tree of life')),
          h('div', { className: 'mb-3' },
            h('h5', { className: 'text-[0.75rem] font-bold text-slate-700 mb-1' }, t('stem.dna.three_domains_woese_1990', 'Three domains (Woese, 1990)')),
            h('div', { className: 'space-y-2' },
              TREE_OF_LIFE.map(function(d, i) {
                return h('div', { key: 'd'+i, className: 'p-3 rounded-lg bg-slate-50 border border-slate-200' },
                  h('div', { className: 'text-[0.75rem] font-black text-slate-800 mb-1' }, d.domain),
                  h('div', { className: 'text-[0.6875rem] text-emerald-700 font-bold mb-1' }, d.features),
                  h('div', { className: 'text-[0.625rem] text-slate-600 italic' }, 'Examples: ' + d.examples)
                );
              })
            )
          ),
          h('h5', { className: 'text-[0.75rem] font-bold text-slate-700 mb-1' }, t('stem.dna.traditional_eukaryote_kingdoms', 'Traditional eukaryote kingdoms')),
          h('div', { className: 'space-y-1' },
            KINGDOMS.map(function(K, i) {
              return h('div', { key: 'K'+i, className: 'p-2 rounded bg-slate-50 border-l-2 border-l-emerald-400 border border-slate-200' },
                h('div', { className: 'text-[0.75rem] font-black text-emerald-900 mb-0.5' }, K.kingdom),
                h('div', { className: 'text-[0.6875rem] text-slate-700 mb-0.5' }, K.features),
                h('div', { className: 'text-[0.625rem] text-slate-600 italic' }, K.notes)
              );
            })
          )
        );
      }

      function renderBiotech2Section() {
        return h('div', { className: 'rounded-xl bg-white border border-slate-200 p-4 shadow-sm' },
          h('h4', { className: 'text-sm font-black text-slate-800 mb-2' }, t('stem.dna.biotechnology_applications', '💉 Biotechnology applications')),
          h('div', { className: 'space-y-2' },
            BIOTECH_APPS.map(function(b, i) {
              return h('div', { key: 'b'+i, className: 'p-3 rounded-lg bg-slate-50 border border-slate-200' },
                h('div', { className: 'text-[0.75rem] font-black text-slate-800 mb-1' }, b.app),
                h('div', { className: 'text-[0.6875rem] text-slate-700 leading-relaxed' }, b.detail)
              );
            })
          )
        );
      }

      var __dnaExpansions = h('details', { className: 'dna-reference-library mt-4 max-w-4xl mx-auto',
        onToggle: function(event) {
          var library = event.currentTarget;
          if (!library.open && typeof document !== 'undefined' && library.contains(document.activeElement)) {
            var summary = library.querySelector('summary');
            if (document.activeElement !== summary && summary) summary.focus();
          }
        }
      },
        h('summary', { id: 'dna-reference-summary', 'aria-labelledby': 'dna-reference-summary-label', 'aria-describedby': 'dna-reference-summary-note' },
          h('span', { 'aria-hidden': 'true' }, '\uD83D\uDCDA'),
          h('span', { id: 'dna-reference-summary-label' }, 'Biology reference library'),
          h('span', { id: 'dna-reference-summary-note', className: 'text-[0.625rem] font-medium text-slate-600' }, (expSection ? 'Selection saved · ' : '') + dnaReferenceTopics.length + ' topics' + (expSection ? '' : ' · optional'))
        ),
        h('div', { className: 'px-3 pb-3' },
          expHeader(),
          expTabBar(),
          h('section', { id: 'dna-reference-topic-panel', role: 'region', tabIndex: -1, hidden: !expSection,
            'aria-labelledby': expSection ? 'dna-reference-topic-' + expSection : undefined,
            'aria-label': !expSection ? __alloT('stem.dna.a11y_selected_biology_topic', 'Selected biology topic') : undefined, className: 'mt-2 min-w-0 rounded-xl p-1' },
            expSection && h('button', { id: 'dna-reference-back', type: 'button', onClick: backToReferenceTopic, className: 'mb-2 px-3 py-2 rounded-lg border border-slate-500 bg-white text-slate-700 text-xs font-bold' }, 'Back to topics'),
            expSection && renderActiveSection()
          )
        )
      );

      return h(React.Fragment, null, __dnaMainView, __dnaExpansions);
    }
  });

  console.log('[StemLab] stem_tool_dna.js v3.0 loaded');
})();
