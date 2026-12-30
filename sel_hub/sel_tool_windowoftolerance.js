// ═══════════════════════════════════════════════════════════════
// sel_tool_windowoftolerance.js — Window of Tolerance
// Trauma-informed visual developed by Dan Siegel (1999). Three
// arousal zones: hyperarousal (above the window), window of
// tolerance (the regulated zone), and hypoarousal (below). The
// student maps their own personal signs of each zone, their
// triggers, and the practices that bring them back into the window.
// Registered tool ID: "windowOfTolerance"
// Category: self-regulation
// ═══════════════════════════════════════════════════════════════

(function() {
  'use strict';
  if (typeof window !== 'object' || !window) return;

  window.SelHub = (window.SelHub && typeof window.SelHub === 'object') ? window.SelHub : {
    _registry: Object.create(null), _order: [],
    registerTool: function(id, config) {
      if (typeof id !== 'string' || !id || id === '__proto__' || id === 'constructor' || id === 'prototype' || !config || typeof config !== 'object') return;
      config.id = id; config.ready = config.ready !== false; this._registry[id] = config;
      if (this._order.indexOf(id) === -1) this._order.push(id);
    },
    isRegistered: function(id) { return typeof id === 'string' && Object.prototype.hasOwnProperty.call(this._registry, id) && !!this._registry[id]; },
    renderTool: function(id, ctx) { var tool = (typeof id === 'string' && Object.prototype.hasOwnProperty.call(this._registry, id)) ? this._registry[id] : null; if (!tool || typeof tool.render !== 'function') return null; return tool.render(ctx); }
  };

  if (window.SelHub.isRegistered && window.SelHub.isRegistered('windowOfTolerance')) return;

  var _wtLocalCrisisRe = /\b(kill\s+myself|end\s+my\s+life|want\s+to\s+die|suicid(?:e|al)|hurt\s+myself|self[\s-]?harm|cut(?:ting)?\s+myself|overdose|no\s+reason\s+to\s+live|my\s+(?:dad|mom|father|mother|stepdad|stepmom|uncle|aunt|brother|sister|parent|coach|teacher|babysitter|neighbor)\s+(?:hits?|beats?|hurts?|abuses?|touches?|molests?)\s+me|being\s+(?:abused|beaten|molested|hurt)\s+at\s+home|not\s+safe\s+at\s+home|hits?\s+me\s+(?:at\s+home|every\s+day|all\s+the\s+time)|touched\s+me\s+(?:inappropriately|badly|where)|afraid\s+to\s+go\s+home|sexually\s+abused?|shoot\s+up\s+(?:the\s+|my\s+)?school|bring\s+a\s+(?:gun|knife|weapon)\s+to\s+school|bomb\s+(?:the\s+|my\s+)?school|kill\s+(?:my\s+)?(?:classmates|teacher|everyone|them)|hurt\s+(?:my\s+)?(?:classmates|teacher|everyone)|stab\s+(?:someone|my\s+classmate|him|her|them))\b/i;

  function ensureLiveRegion() {
    if (typeof document !== 'object' || !document || !document.body || typeof document.getElementById !== 'function') return null;
    var existing = document.getElementById('allo-live-wot');
    if (existing) return existing;
    var liveRegion = document.createElement('div');
    liveRegion.id = 'allo-live-wot';
    liveRegion.setAttribute('aria-live', 'polite');
    liveRegion.setAttribute('aria-atomic', 'true');
    liveRegion.setAttribute('role', 'status');
    liveRegion.className = 'sr-only';
    liveRegion.style.cssText = 'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);border:0';
    document.body.appendChild(liveRegion);
    return liveRegion;
  }
  ensureLiveRegion();

  (function() {
    if (typeof document !== 'object' || !document || !document.head || typeof document.getElementById !== 'function' || document.getElementById('allo-wot-a11y-css')) return;
    var st = document.createElement('style');
    st.id = 'allo-wot-a11y-css';
    st.textContent =
      '.selh-wot button:focus-visible, .selh-wot input:focus-visible, .selh-wot summary:focus-visible, .selh-wot a:focus-visible, .selh-wot [tabindex]:focus-visible { outline: 3px solid #14b8a6 !important; outline-offset: 2px !important; }\n' +
      '@media (prefers-reduced-motion: reduce) { .selh-wot *, .selh-wot *::before, .selh-wot *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; } }\n' +
      '@media (forced-colors: active) { .selh-wot button, .selh-wot input, .selh-wot summary { forced-color-adjust: auto; } .selh-wot button:focus-visible, .selh-wot input:focus-visible, .selh-wot summary:focus-visible, .selh-wot a:focus-visible { outline: 2px solid Highlight !important; outline-offset: 2px !important; } }\n';
    document.head.appendChild(st);
  })();

  function isImeComposing(e) {
    return !!(e && (e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || (e.nativeEvent && e.nativeEvent.keyCode === 229)));
  }

  // Suggested starters for each zone (the student picks, adds, edits)
  var STARTERS = {
    hyper: [
      'Heart racing or pounding',
      'Hard to sit still, pacing, leg bouncing',
      'Quick to anger or snap',
      'Talking fast, talking over people',
      'Thoughts racing, cannot focus',
      'Hyper-alert, scanning the room',
      'Sweating, hot face, shaky hands',
      'Feeling like I might explode'
    ],
    window: [
      'Breathing is easy',
      'I can listen to what someone is saying',
      'I can feel my body and my emotions',
      'I can think AND feel at the same time',
      'I am curious about things',
      'I can choose my next move',
      'I notice things around me',
      'I feel like myself'
    ],
    hypo: [
      'Foggy, slow to respond',
      'Disconnected from my body, floaty',
      'Numb, cannot really feel emotions',
      'Sleepy or wanting to shut down',
      'Hard to make eye contact',
      'My voice gets quiet or disappears',
      'Going through the motions, autopilot',
      'Feeling far away or behind glass'
    ],
    triggers: [
      'Loud unexpected noises',
      'Being called on without warning',
      'Group projects with people I do not trust',
      'Crowded hallways between classes',
      'Conflicts at home',
      'Not enough sleep',
      'A particular person\'s tone or face',
      'Texts I have not answered piling up',
      'Hunger, low blood sugar',
      'Sensory overload (lights, smells, fabric)',
      'Time pressure / not enough time'
    ],
    practices: [
      'Step outside, look at the sky for 30 seconds',
      'Cold water on my wrists or face',
      'Slow breathing: in for 4, out for 6',
      'Hum or sing a low note',
      'Push against a wall, isometric tension',
      'Wrap myself in a heavy blanket',
      'Text someone safe',
      '5-4-3-2-1 grounding (5 see, 4 hear, 3 touch, 2 smell, 1 taste)',
      'Walk somewhere, anywhere',
      'Take off my shoes, feel my feet',
      'Drink a full glass of water',
      'Eat a small snack',
      'Listen to my song',
      'Pet my dog / cat',
      'Step into the bathroom for 2 minutes'
    ]
  };

  function defaultState() {
    return {
      view: 'window',
      hyperSigns: [],
      windowSigns: [],
      hypoSigns: [],
      triggers: [],
      practices: [],
      currentZone: null,        // optional today's check-in
      selectedPractice: null,   // one gentle move chosen during check-in
      lastUpdated: null
    };
  }

  function todayISO() {
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var dd = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + dd;
  }

  window.SelHub.registerTool('windowOfTolerance', {
    icon: '🪟',
    label: 'Window of Tolerance',
    desc: 'Trauma-informed self-awareness visual. Three arousal zones: hyperarousal (too activated), window of tolerance (the regulated zone), and hypoarousal (shut down). Map your own personal signs of each zone, your triggers, and the practices that bring you back. Based on Dan Siegel\'s work (1999); standard tool in trauma-informed schools.',
    color: 'teal',
    category: 'self-regulation',
    render: function(ctx) {
      var __alloT = function (key, fb) { var v = null; try { v = typeof ctx.t === 'function' ? ctx.t(key) : null; } catch (e) { v = null; } return (typeof v === 'string' && v && v !== key) ? v : fb; };
      // ── Host theme remap (INVERSE: dark-base) — dark = identity, +light/high-contrast ──
      var _wtT = (ctx && ctx.theme) || {};
      var _wtHC = !!_wtT.isContrast, _wtL = !_wtHC && !_wtT.isDark;
      var _wt_BGL = {'#1e293b':'#ffffff','#0f172a':'#f8fafc'}, _wt_BGH = {'#1e293b':'#000000','#0f172a':'#000000','#fff':'#000000'};
      var _wt_FGL = {'#cbd5e1':'#334155','#5eead4':'#0f766e','#94a3b8':'#475569','#64748b':'#475569','#e2e8f0':'#1e293b','#99f6e4':'#0f766e','#fbbf24':'#854d0e','#a78bfa':'#6d28d9','#fecaca':'#b91c1c','#e9d5ff':'#581c87','#fcd34d':'#78350f','#fde68a':'#92400e','#ef4444':'#b91c1c','#14b8a6':'#0f766e','#0ea5e9':'#0369a1','#bae6fd':'#0369a1'}, _wt_FGH = {'#cbd5e1':'#ffff00','#5eead4':'#ffff00','#94a3b8':'#ffff00','#e2e8f0':'#ffff00','#64748b':'#ffff00','#99f6e4':'#ffff00','#fff':'#ffff00','#fbbf24':'#ffff00','#a78bfa':'#ffff00','#fecaca':'#ffff00','#ef4444':'#ffff00','#14b8a6':'#ffff00','#bae6fd':'#ffff00','#0ea5e9':'#ffff00','#e9d5ff':'#ffff00','#0f172a':'#ffff00','#475569':'#ffff00','#fcd34d':'#ffff00','#fde68a':'#ffff00'};
      var _wt_BDL = {'#334155':'#e2e8f0','#1e293b':'#e5e7eb','#475569':'#cbd5e1'}, _wt_BDH = {'#334155':'#ffff00','#1e293b':'#ffff00','#475569':'#ffff00','#a78bfa':'#ffff00','#14b8a6':'#ffff00','#cbd5e1':'#ffff00','#0d9488':'#ffff00','#f59e0b':'#ffff00'};
      var _wtBg = function(h){ return _wtHC ? (_wt_BGH[h]||h) : (_wtL ? (_wt_BGL[h]||h) : h); };
      var _wtFg = function(h){ return _wtHC ? (_wt_FGH[h]||h) : (_wtL ? (_wt_FGL[h]||h) : h); };
      var _wtBd = function(h){ return _wtHC ? (_wt_BDH[h]||h) : (_wtL ? (_wt_BDL[h]||h) : h); };
      // accent text on the dark shell needs the 300/400 weight (1.4.3)
      var _wtInk = function(c){ return _wtHC || _wtL ? c : ({'#6366f1':'#818cf8','#4f46e5':'#818cf8','#a855f7':'#c084fc','#9333ea':'#c084fc','#7c3aed':'#a78bfa','#8b5cf6':'#a78bfa','#3b82f6':'#60a5fa','#2563eb':'#60a5fa','#ef4444':'#f87171','#dc2626':'#f87171','#059669':'#34d399','#10b981':'#34d399','#16a34a':'#4ade80','#0891b2':'#22d3ee','#0284c7':'#38bdf8','#0d9488':'#2dd4bf','#ec4899':'#f472b6','#db2777':'#f472b6','#64748b':'#94a3b8','#475569':'#94a3b8','#a16207':'#fbbf24','#b45309':'#fbbf24'}[String(c).toLowerCase()] || c); };
      // white text needs a 700-weight fill (1.4.3)
      var _wtSolid = function(c){ return _wtHC ? '#000000' : ({'#0ea5e9':'#0369a1','#38bdf8':'#0369a1','#0284c7':'#0369a1','#f59e0b':'#b45309','#fbbf24':'#b45309','#d97706':'#b45309','#22c55e':'#15803d','#16a34a':'#15803d','#4ade80':'#15803d','#10b981':'#047857','#059669':'#047857','#ef4444':'#b91c1c','#f87171':'#b91c1c','#dc2626':'#b91c1c','#fb7185':'#be123c','#3b82f6':'#1d4ed8','#60a5fa':'#1d4ed8','#6366f1':'#4338ca','#818cf8':'#4338ca','#a855f7':'#7e22ce','#a78bfa':'#6d28d9','#8b5cf6':'#6d28d9','#ec4899':'#be185d','#f472b6':'#be185d','#14b8a6':'#0f766e','#0d9488':'#0f766e','#06b6d4':'#0e7490','#0891b2':'#0e7490','#f97316':'#c2410c'}[String(c).toLowerCase()] || c); };
      if (!ctx || typeof ctx !== 'object' || !ctx.React || typeof ctx.React.createElement !== 'function') return null;
      var React = ctx.React;
      var h = React.createElement;
      var labToolData = (ctx.toolData && typeof ctx.toolData === 'object' && !Array.isArray(ctx.toolData)) ? ctx.toolData : {};
      var setLabToolData = typeof ctx.setToolData === 'function' ? ctx.setToolData : function() {};
      var setSelHubTool = typeof ctx.setSelHubTool === 'function' ? ctx.setSelHubTool : function() {};
      var addToast = typeof ctx.addToast === 'function' ? ctx.addToast : null;
      var announceToSR = typeof ctx.announceToSR === 'function' ? ctx.announceToSR : null;
      var onSafetyFlag = typeof ctx.onSafetyFlag === 'function' ? ctx.onSafetyFlag : null;
      var _wtBand = (ctx && ctx.gradeBand) || 'middle';
      function safeList(v) { return Array.isArray(v) ? v.filter(function(item) { return typeof item === 'string'; }) : []; }

      var rawWot = labToolData.windowOfTolerance;
      var d = (rawWot && typeof rawWot === 'object' && !Array.isArray(rawWot)) ? rawWot : defaultState();
      function setWOT(patch) {
        setLabToolData(function(prev) {
          var base = (prev && typeof prev === 'object' && !Array.isArray(prev)) ? prev : {};
          var prevRaw = base.windowOfTolerance;
          var prior = (prevRaw && typeof prevRaw === 'object' && !Array.isArray(prevRaw)) ? prevRaw : defaultState();
          var resolved = typeof patch === 'function' ? patch(prior) : patch;
          if (!resolved || typeof resolved !== 'object') return base;
          var next = Object.assign({}, prior, resolved);
          if (resolved && (resolved.hyperSigns || resolved.windowSigns || resolved.hypoSigns || resolved.triggers || resolved.practices)) next.lastUpdated = todayISO();
          return Object.assign({}, base, { windowOfTolerance: next });
        });
      }
      function scanWotText(text) {
        var trimmed = String(text || '').trim();
        if (!trimmed) return false;
        var blocked = false;
        var sh = (typeof window === 'object' && window && window.SelHub) ? window.SelHub : null;
        try {
          if (sh && typeof sh.safeRehearseCheck === 'function') {
            var chk = sh.safeRehearseCheck(trimmed, { toolId: 'windowOfTolerance', onSafetyFlag: onSafetyFlag });
            if (chk && chk.action === 'block') blocked = true;
          }
          if (!blocked && sh && typeof sh.scanForCrisis === 'function') {
            var scan = sh.scanForCrisis(trimmed);
            if (scan && (scan.triggered || scan.hasCrisis)) {
              blocked = true;
              if (typeof onSafetyFlag === 'function') {
                try { onSafetyFlag({ toolId: 'windowOfTolerance', tier: 3, snippet: trimmed.slice(0, 120) }); } catch (_) {}
              }
            }
          }
          if (!blocked && !(sh && (typeof sh.safeRehearseCheck === 'function' || typeof sh.scanForCrisis === 'function')) && _wtLocalCrisisRe.test(trimmed)) {
            blocked = true;
            if (typeof onSafetyFlag === 'function') {
              try { onSafetyFlag({ toolId: 'windowOfTolerance', tier: 3, snippet: trimmed.slice(0, 120) }); } catch (_) {}
            }
          }
          if (blocked) {
            setWOT({ _crisisTier: 3 });
            if (sh && typeof sh.showCrisisModal === 'function') {
              sh.showCrisisModal({ toolName: 'Window of Tolerance', contentSnippet: trimmed });
            }
            if (announceToSR) { try { announceToSR('Support resources are shown on screen. Please reach out to a trusted adult, call or text 988, or text HOME to 741741.'); } catch (_) {} }
          }
        } catch (_) {}
        return blocked;
      }
      var WOT_VIEW_LABELS = { window: 'My Window', edit: 'Edit', checkin: 'Check in', print: 'Print view', about: 'About' };
      var view = (d.view && Object.prototype.hasOwnProperty.call(WOT_VIEW_LABELS, d.view)) ? d.view : 'window';
      function announceWOT(msg) {
        if (!msg) return;
        if (typeof announceToSR === 'function') { try { announceToSR(msg); return; } catch (_) {} }
        try {
          var lr = ensureLiveRegion();
          if (lr) { lr.textContent = ''; setTimeout(function() { try { lr.textContent = String(msg); } catch (_) {} }, 20); }
        } catch (_) {}
      }
      function goto(v) {
        v = (typeof v === 'string' && Object.prototype.hasOwnProperty.call(WOT_VIEW_LABELS, v)) ? v : 'window';
        setWOT({ view: v });
        try {
          if (typeof announceToSR === 'function') { if (announceToSR) announceToSR((WOT_VIEW_LABELS[v] || v) + ' section selected'); return; }
        } catch (_) {}
        try {
          var lr = ensureLiveRegion();
          if (lr) lr.textContent = (WOT_VIEW_LABELS[v] || v) + ' section selected';
        } catch (_) {}
      }
      function printNow() { try { if (typeof window === 'object' && window && typeof window.print === 'function') (window.SelHub && typeof window.SelHub.printCurrentPage === "function" ? window.SelHub.printCurrentPage() : window.print()); } catch (e) {} }

      function header() {
        return h('div', { className: 'no-print', style: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12, flexWrap: 'wrap' } },
          h('div', { style: { flex: 1, minWidth: 260 } },
            h('h2', { style: { margin: 0, color: _wtFg('#5eead4'), fontSize: 22, fontWeight: 900 } }, '🪟 Window of Tolerance'),
            h('div', { style: { fontSize: 12, color: _wtFg('#94a3b8'), marginTop: 4, lineHeight: 1.5 } }, 'A map of your three arousal zones and what brings you back to the window.')
          )
        );
      }

      function navTabs() {
        var tabs = [
          { id: 'window', label: 'My Window', icon: '🪟' },
          { id: 'edit', label: 'Edit', icon: '✏️' },
          { id: 'checkin', label: 'Check in', icon: '📍' },
          { id: 'print', label: 'Print view', icon: '🖨️' },
          { id: 'about', label: 'About', icon: 'ℹ️' }
        ];
        return h('div', { className: 'no-print', style: { display: 'flex', gap: 6, marginBottom: 16, flexWrap: 'wrap' } },
          h('div', {
            role: 'tablist', 'aria-label': __alloT('sel.windowoftolerance.a11y_window_of_tolerance_sections', "Window of Tolerance sections"),
            style: { display: 'flex', gap: 6, flexWrap: 'wrap' }
          },
            tabs.map(function(t) {
              var active = view === t.id;
              return h('button', {
                key: t.id,
                type: 'button',
                id: 'wot-tab-' + t.id,
                'data-wot-tab': t.id,
                'aria-label': t.label,
                'aria-controls': 'wot-tab-panel',
                role: 'tab',
                'aria-selected': active,
                tabIndex: active ? 0 : -1,
                onClick: function() { goto(t.id); },
                onKeyDown: function(e) {
                  if (isImeComposing(e)) return;
                  var currentIndex = tabs.indexOf(t);
                  var nextIndex = currentIndex;
                  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') nextIndex = (currentIndex + 1) % tabs.length;
                  else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
                  else if (e.key === 'Home') nextIndex = 0;
                  else if (e.key === 'End') nextIndex = tabs.length - 1;
                  else return;
                  e.preventDefault();
                  var nextTab = tabs[nextIndex];
                  goto(nextTab.id);
                  setTimeout(function() {
                    try {
                      if (typeof document === 'object' && document && typeof document.querySelector === 'function') {
                        var target = document.querySelector('[data-wot-tab="' + nextTab.id + '"]');
                        if (target && typeof target.focus === 'function') target.focus();
                      }
                    } catch (_) {}
                  }, 0);
                },
                style: { padding: '10px 14px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 8, border: '1px solid ' + (active ? _wtFg('#14b8a6') : _wtBd('#334155')),
                  background: active ? (_wtHC ? '#000000' : 'rgba(20,184,166,0.18)') : _wtBg('#1e293b'),
                  color: active ? _wtFg('#99f6e4') : _wtFg('#cbd5e1'), cursor: 'pointer', fontSize: 12, fontWeight: 700 }
              }, t.icon + ' ' + t.label);
            })
          )
        );
      }
      function softPointer() {
        return h('div', { className: 'no-print',
          style: { marginTop: 16, padding: '8px 12px', borderRadius: 8, background: _wtBg('#0f172a'), border: '1px solid ' + _wtBd('#334155'), fontSize: 11, color: _wtFg('#94a3b8'), lineHeight: 1.5, fontStyle: 'italic' }
        },
          'Knowing your zones helps you self-regulate; it does not replace adults who can help. If you find yourself stuck outside your window often, that is worth bringing to a counselor or school psych. Call or text 988 (Suicide and Crisis Lifeline), text HOME to 741741 (Crisis Text Line), or call 911 in immediate danger.'
        );
      }

      function windowCommandPanel() {
        var signs = ((Array.isArray(d.hyperSigns) ? d.hyperSigns : [])).length + ((Array.isArray(d.windowSigns) ? d.windowSigns : [])).length + ((Array.isArray(d.hypoSigns) ? d.hypoSigns : [])).length;
        var triggers = ((Array.isArray(d.triggers) ? d.triggers : [])).length;
        var practices = ((Array.isArray(d.practices) ? d.practices : [])).length;
        var zoneColor = d.currentZone === 'hyper' ? _wtInk(_wtFg('#ef4444')) : d.currentZone === 'hypo' ? _wtFg('#0ea5e9') : d.currentZone === 'window' ? _wtFg('#14b8a6') : _wtFg('#fbbf24');
        var zoneLabel = d.currentZone === 'hyper' ? 'Hyper' : d.currentZone === 'hypo' ? 'Hypo' : d.currentZone === 'window' ? 'In window' : 'Not checked';
        function stat(label, value, color) {
          return h('div', { style: { padding: 10, borderRadius: 8, background: _wtBg('#0f172a'), border: '1px solid ' + _wtBd('#1e293b') } },
            h('div', { style: { fontSize: 11, color: _wtFg('#94a3b8'), fontWeight: 800, textTransform: 'uppercase', marginBottom: 3 } }, label),
            h('div', { style: { fontSize: 20, color: color, fontWeight: 900 } }, value)
          );
        }
        function action(label, target, color, filled) {
          var borderColor = _wtHC ? '#ffff00' : _wtFg(color);
          var bgColor = filled ? (_wtHC ? '#000000' : color) : _wtBg('#0f172a');
          var fgColor = _wtHC ? '#ffff00' : (filled ? '#0f172a' : _wtInk(_wtFg(color)));
          return h('button', { type: 'button', onClick: function() { goto(target); }, 'aria-label': label,
            style: { padding: '10px 14px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 8, border: '1px solid ' + borderColor, background: bgColor, color: fgColor, cursor: 'pointer', fontWeight: 900, fontSize: 12 } },
            label
          );
        }
        return h('section', { className: 'no-print', 'aria-label': __alloT('sel.windowoftolerance.a11y_window_of_tolerance_workspace_summary', "Window of Tolerance workspace summary"),
          style: { padding: 14, borderRadius: 12, background: _wtHC ? '#000000' : (_wtL ? '#f8fafc' : 'linear-gradient(135deg, rgba(20,184,166,0.16) 0%, rgba(15,23,42,0.62) 70%)'), border: '1px solid ' + (_wtHC ? '#ffff00' : 'rgba(20,184,166,0.34)'), marginBottom: 14 } },
          h('div', { style: { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 12 } },
            h('div', { style: { flex: 1, minWidth: 220 } },
              h('div', { style: { fontSize: 12, color: _wtFg('#5eead4'), fontWeight: 900, textTransform: 'uppercase', marginBottom: 2 } }, 'Regulation map'),
              h('div', { style: { fontSize: 13, color: _wtFg('#e2e8f0'), lineHeight: 1.55 } }, 'Name your zones, spot what pushes you out, and keep return-to-window practices close.')
            ),
            h('div', { style: { padding: '8px 10px', borderRadius: 8, background: _wtBg('#0f172a'), border: '1px solid ' + _wtBd('#334155'), color: zoneColor, fontSize: 12, fontWeight: 900 } },
              'Today: ' + zoneLabel
            )
          ),
          h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(132px, 1fr))', gap: 8, marginBottom: 12 } },
            stat('Zone signs', String(signs), _wtFg('#14b8a6')),
            stat('Triggers', String(triggers), _wtFg('#fbbf24')),
            stat('Practices', String(practices), _wtFg('#a78bfa'))
          ),
          h('div', { style: { display: 'flex', gap: 8, flexWrap: 'wrap' } },
            action(signs ? 'Edit map' : 'Build map', 'edit', '#14b8a6', true),
            action('Check in', 'checkin', d.currentZone === 'hyper' ? '#ef4444' : d.currentZone === 'hypo' ? '#0ea5e9' : d.currentZone === 'window' ? '#14b8a6' : '#fbbf24', false),
            action('Print map', 'print', '#a78bfa', false)
          )
        );
      }

      // ═══════════════════════════════════════════════════════════
      // WINDOW — main visualization
      // ═══════════════════════════════════════════════════════════
      function renderWindow() {
        function zone(label, color, signs, blurb) {
          var borderCol = _wtHC ? '#ffff00' : (color + '66');
          return h('div', { style: { padding: 14, borderRadius: 10, background: _wtHC ? '#000000' : (color + '14'), borderTop: '1px solid ' + borderCol, borderRight: '1px solid ' + borderCol, borderBottom: '1px solid ' + borderCol, borderLeft: '4px solid ' + (_wtHC ? '#ffff00' : color), marginBottom: 8 } },
            h('div', { style: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 } },
              h('div', { style: { fontSize: 14, fontWeight: 800, color: color, textTransform: 'uppercase', letterSpacing: 0.5, flex: 1 } }, label)
            ),
            h('div', { style: { fontSize: 12, color: _wtFg('#94a3b8'), fontStyle: 'italic', marginBottom: 8 } }, blurb),
            signs.length > 0
              ? h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 6 } },
                  signs.map(function(s, i) {
                    return h('div', { key: i, style: { padding: '4px 10px', borderRadius: 14, background: _wtBg('#1e293b'), border: '1px solid ' + color + '44', fontSize: 12, color: _wtFg('#e2e8f0') } }, s);
                  })
                )
              : h('div', { style: { fontSize: 11, color: _wtFg('#94a3b8'), fontStyle: 'italic' } }, '(no signs added yet)')
          );
        }

        var totalSigns = ((Array.isArray(d.hyperSigns) ? d.hyperSigns : [])).length + ((Array.isArray(d.windowSigns) ? d.windowSigns : [])).length + ((Array.isArray(d.hypoSigns) ? d.hypoSigns : [])).length;
        if (totalSigns === 0 && ((Array.isArray(d.triggers) ? d.triggers : [])).length === 0 && ((Array.isArray(d.practices) ? d.practices : [])).length === 0) {
          return h('div', null,
            windowCommandPanel(),
            h('div', { style: { padding: 28, borderRadius: 14, background: _wtHC ? '#000000' : (_wtL ? '#f8fafc' : 'linear-gradient(135deg, rgba(20,184,166,0.18) 0%, rgba(15,23,42,0.4) 60%)'), border: '1px solid ' + (_wtHC ? '#ffff00' : 'rgba(20,184,166,0.4)'), textAlign: 'center', marginBottom: 14 } },
              h('div', { 'aria-hidden': 'true', style: { fontSize: 56, marginBottom: 8 } }, '🪟'),
              h('h3', { style: { margin: '0 0 8px', color: _wtFg('#99f6e4'), fontSize: 18 } }, 'Your Window is empty'),
              h('p', { style: { margin: '0 0 14px', color: _wtFg('#cbd5e1'), fontSize: 13.5, lineHeight: 1.65 } },
                'The Window of Tolerance is your body and brain\'s "regulated" zone. Above it: too activated (heart racing, snappy, overwhelmed). Below it: too shut down (foggy, numb, going through motions). Your personal signs of each zone are uniquely yours. Build the map.'),
              h('button', { type: 'button', onClick: function() { goto('edit'); }, 'aria-label': __alloT('sel.windowoftolerance.a11y_start_building_my_window', "Start building my Window"),
                style: { padding: '10px 22px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 10, border: _wtHC ? '1px solid #ffff00' : 'none', cursor: 'pointer', background: _wtHC ? '#000000' : 'linear-gradient(135deg, #115e59 0%, #0f766e 100%)', color: _wtFg('#fff'), fontWeight: 800, fontSize: 14 } },
                '+ Start building my Window')
            ),
            softPointer()
          );
        }

        return h('div', null,
          windowCommandPanel(),
          zone('🔺 Hyperarousal (above the window)', _wtInk(_wtFg('#ef4444')), safeList(d.hyperSigns),
            'Too activated. Fight or flight territory. Hard to think, hard to sit still, snappy, racing.'),

          zone('🪟 In the Window (the regulated zone)', _wtFg('#14b8a6'), safeList(d.windowSigns),
            'The zone where you can think and feel at the same time. You can listen, choose, learn, connect.'),

          zone('🔻 Hypoarousal (below the window)', _wtFg('#0ea5e9'), safeList(d.hypoSigns),
            'Too shut down. Freeze or collapse territory. Foggy, slow, disconnected, going through motions.'),

          h('div', { style: { padding: 14, borderRadius: 10, background: _wtBg('#0f172a'), border: '1px solid ' + _wtBd('#1e293b'), marginTop: 10, marginBottom: 8 } },
            h('div', { style: { fontSize: 13, fontWeight: 800, color: _wtFg('#fbbf24'), marginBottom: 8 } }, '⚡ Things that push me out of the window'),
            safeList(d.triggers).length > 0
              ? h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 6 } },
                  safeList(d.triggers).map(function(s, i) {
                    return h('div', { key: i, style: { padding: '4px 10px', borderRadius: 14, background: _wtBg('#1e293b'), border: '1px solid #fbbf2444', fontSize: 12, color: _wtFg('#e2e8f0') } }, s);
                  })
                )
              : h('div', { style: { fontSize: 11, color: _wtFg('#94a3b8'), fontStyle: 'italic' } }, '(no triggers added yet)')
          ),

          h('div', { style: { padding: 14, borderRadius: 10, background: _wtBg('#0f172a'), border: '1px solid ' + _wtBd('#1e293b'), marginBottom: 12 } },
            h('div', { style: { fontSize: 13, fontWeight: 800, color: _wtFg('#a78bfa'), marginBottom: 8 } }, '🛟 Things that bring me back to the window'),
            safeList(d.practices).length > 0
              ? h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 6 } },
                  safeList(d.practices).map(function(s, i) {
                    return h('div', { key: i, style: { padding: '4px 10px', borderRadius: 14, background: _wtBg('#1e293b'), border: '1px solid #a78bfa44', fontSize: 12, color: _wtFg('#e2e8f0') } }, s);
                  })
                )
              : h('div', { style: { fontSize: 11, color: _wtFg('#94a3b8'), fontStyle: 'italic' } }, '(no practices added yet)')
          ),

          h('div', { style: { display: 'flex', gap: 10, flexWrap: 'wrap' } },
            h('button', { type: 'button', onClick: function() { goto('edit'); }, 'aria-label': __alloT('sel.windowoftolerance.a11y_edit_my_window', "Edit my Window"),
              style: { padding: '10px 20px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 10, border: _wtHC ? '1px solid #ffff00' : 'none', cursor: 'pointer', background: _wtHC ? '#000000' : 'linear-gradient(135deg, #115e59 0%, #0f766e 100%)', color: _wtFg('#fff'), fontWeight: 800, fontSize: 14 } },
              '✏️ Edit'),
            h('button', { type: 'button', onClick: function() { goto('checkin'); }, 'aria-label': __alloT('sel.windowoftolerance.a11y_check_in_on_my_zone_right_now', "Check in on my zone right now"),
              style: { padding: '10px 20px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 10, border: '1px solid ' + _wtBd('#475569'), background: _wtBg('#1e293b'), color: _wtFg('#cbd5e1'), cursor: 'pointer', fontWeight: 700, fontSize: 14 } }, '📍 Check in'),
            h('button', { type: 'button', onClick: function() { goto('print'); }, 'aria-label': __alloT('sel.windowoftolerance.a11y_print', "Print"),
              style: { padding: '10px 20px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 10, border: '1px solid ' + _wtBd('#475569'), background: _wtBg('#1e293b'), color: _wtFg('#cbd5e1'), cursor: 'pointer', fontWeight: 700, fontSize: 14 } }, '🖨 Print')
          ),

          softPointer()
        );
      }

      // ═══════════════════════════════════════════════════════════
      // EDIT
      // ═══════════════════════════════════════════════════════════
      function renderEdit() {
        function addTo(key, value) {
          var trimmed = String(value || '').trim();
          if (!trimmed) { if (typeof addToast === 'function') addToast('Add a few words first, then press the button again.', 'info'); return; }
          if (scanWotText(trimmed)) return;
          setWOT(function(prior) {
            var list = safeList(prior[key]).slice();
            if (list.indexOf(trimmed) === -1) list.push(trimmed);
            var patch = {}; patch[key] = list;
            return patch;
          });
          announceWOT('Added: ' + trimmed);
        }
        function removeFrom(key, idx) {
          setWOT(function(prior) {
            var list = safeList(prior[key]).slice();
            if (idx < 0 || idx >= list.length) return prior;
            list.splice(idx, 1);
            var patch = {}; patch[key] = list;
            return patch;
          });
          announceWOT('Removed item.');
        }

        function listEditor(key, title, color, starters, blurb) {
          var items = safeList(d[key]);
          var inputId = 'wot-input-' + key;
          function submit() {
            if (typeof document !== 'object' || !document || typeof document.getElementById !== 'function') return;
            var el = document.getElementById(inputId);
            if (!el || !el.value.trim()) { if (typeof addToast === 'function') addToast('Add a few words first, then press the button again.', 'info'); return; }
            addTo(key, el.value);
            el.value = '';
          }
          return h('div', { style: { padding: 14, borderRadius: 10, background: _wtBg('#0f172a'), borderTop: '1px solid ' + _wtBd('#1e293b'), borderRight: '1px solid ' + _wtBd('#1e293b'), borderBottom: '1px solid ' + _wtBd('#1e293b'), borderLeft: '3px solid ' + color, marginBottom: 12 } },
            h('div', { style: { fontSize: 13, color: color, fontWeight: 800, marginBottom: 6 } }, title),
            h('div', { style: { fontSize: 11.5, color: _wtFg('#94a3b8'), marginBottom: 10, lineHeight: 1.55, fontStyle: 'italic' } }, blurb),

            items.length > 0
              ? h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 } },
                  items.map(function(s, i) {
                    return h('div', { key: i, style: { display: 'flex', alignItems: 'center', gap: 4, padding: '4px 8px', borderRadius: 14, background: _wtBg('#1e293b'), border: '1px solid ' + color + '44', fontSize: 12, color: _wtFg('#e2e8f0') } },
                      h('span', null, s),
                      h('button', { type: 'button', onClick: function() { removeFrom(key, i); }, 'aria-label': 'Remove ' + s,
                        style: { minWidth: 24, minHeight: 24, background: 'transparent', border: 'none', color: _wtFg('#94a3b8'), cursor: 'pointer', fontSize: 11, padding: 0 } }, '✕')
                    );
                  })
                )
              : null,

            h('div', { style: { display: 'flex', gap: 6, marginBottom: 10, flexWrap: 'wrap' } },
              h('label', { htmlFor: inputId, className: 'sr-only', style: { position: 'absolute', width: 1, height: 1, padding: 0, margin: -1, overflow: 'hidden', clip: 'rect(0,0,0,0)', border: 0 } }, 'Add to ' + title),
              h('input', { id: inputId, type: 'text',
                placeholder: __alloT('sel.windowoftolerance.a11y_type_and_press_enter_or_pick_a_starter_below', "Type and press Enter, or pick a starter below..."),
                onBlur: function(e) { scanWotText(e.target.value); },
                onKeyDown: function(e) {
                  if (isImeComposing(e)) return;
                  if (e.key === 'Enter') { e.preventDefault(); submit(); }
                  else if (e.key === 'Escape' && e.currentTarget.value) { e.preventDefault(); e.currentTarget.value = ''; announceWOT('Cleared input.'); }
                },
                style: { flex: 1, minWidth: 180, minHeight: 44, boxSizing: 'border-box', padding: 8, borderRadius: 6, border: '1px solid ' + _wtBd('#334155'), background: _wtBg('#1e293b'), color: _wtFg('#e2e8f0'), fontSize: 13 } }),
              h('button', { type: 'button', onClick: submit, 'aria-label': 'Add to ' + title,
                style: { padding: '10px 14px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 6, border: _wtHC ? '1px solid #ffff00' : 'none', cursor: 'pointer', background: _wtSolid(color), color: _wtFg('#fff'), fontWeight: 700, fontSize: 12 } }, '+ Add')
            ),

            h('details', null,
              h('summary', { style: { cursor: 'pointer', fontSize: 11.5, color: _wtFg('#94a3b8'), userSelect: 'none', minHeight: 44, display: 'flex', alignItems: 'center' } }, 'Need ideas? Tap a starter to add (you can edit after)'),
              h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 } },
                starters.map(function(s, si) {
                  var already = items.indexOf(s) !== -1;
                  return h('button', { key: si, type: 'button', onClick: function() { addTo(key, s); }, disabled: already, 'aria-label': 'Add starter: ' + s,
                    style: { padding: '8px 12px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 14, border: '1px solid ' + (_wtHC ? '#ffff00' : color + '66'), background: already ? _wtBg('#1e293b') : _wtBg('#0f172a'), color: already ? _wtFg('#94a3b8') : _wtFg('#cbd5e1'), cursor: already ? 'not-allowed' : 'pointer', fontSize: 11.5, opacity: already ? 0.6 : 1 } },
                    (already ? '✓ ' : '+ ') + s);
                })
              )
            )
          );
        }

        return h('div', null,
          listEditor('hyperSigns', '🔺 My hyperarousal signs', _wtFg('#ef4444'), STARTERS.hyper, 'Your personal signs that you are too activated. What does too-activated look like in YOU? Body, thoughts, behavior.'),
          listEditor('windowSigns', '🪟 My in-the-window signs', _wtFg('#14b8a6'), STARTERS.window, 'How you know you are in the regulated zone. What does "okay" actually feel like for you? Be specific.'),
          listEditor('hypoSigns', '🔻 My hypoarousal signs', _wtFg('#0ea5e9'), STARTERS.hypo, 'Your personal signs that you are shut down. What does shut-down look like in YOU? Body, mood, behavior.'),
          listEditor('triggers', '⚡ Things that push me out of the window', _wtFg('#fbbf24'), STARTERS.triggers, 'What tends to push you up into hyper or down into hypo? Honest specifics help; vague generalities do not.'),
          listEditor('practices', '🛟 Things that bring me back', _wtFg('#a78bfa'), STARTERS.practices, 'The actual moves that work for you. Not what should work or what someone said works; what really does. If something works for you that is not on the starter list, add it.'),

          softPointer()
        );
      }

      // ═══════════════════════════════════════════════════════════
      // CHECK IN — today's zone
      // ═══════════════════════════════════════════════════════════
      function renderCheckin() {
        function setZone(z) {
          setWOT({ currentZone: z, selectedPractice: null });
          announceWOT((z === 'hyper' ? 'Hyperarousal' : z === 'hypo' ? 'Hypoarousal' : 'In the window') + ' selected');
        }
        function choosePractice(practice) {
          setWOT({ selectedPractice: practice });
          announceWOT('Regulation practice selected: ' + practice);
        }
        var cur = d.currentZone;
        var practices = (Array.isArray(d.practices) ? d.practices : []);
        var chosenPractice = practices.indexOf(d.selectedPractice) !== -1 ? d.selectedPractice : null;
        var zoneInfo = {
          hyper: {
            label: 'Hyperarousal', title: 'High activation', icon: '⚡', color: _wtFg('#ef4444'),
            signal: 'Fast • tight • urgent', direction: 'Slow + orient',
            fallback: 'Try a longer exhale or press both feet into the floor.'
          },
          window: {
            label: 'In the window', title: 'Ready zone', icon: '🪟', color: _wtFg('#14b8a6'),
            signal: 'Present • flexible • connected', direction: 'Notice + protect',
            fallback: 'Name one thing helping you feel steady right now.'
          },
          hypo: {
            label: 'Hypoarousal', title: 'Low activation', icon: '🌙', color: _wtFg('#0ea5e9'),
            signal: 'Foggy • distant • slowed', direction: 'Warm + gently activate',
            fallback: 'Look around slowly and add one small, comfortable movement.'
          }
        };
        var activeInfo = (cur && Object.prototype.hasOwnProperty.call(zoneInfo, cur)) ? zoneInfo[cur] : null;

        function pathStep(number, label, value, color) {
          return h('div', { style: { minWidth: 0, padding: 12, borderRadius: 10, background: _wtBg('#0f172a'), border: '1px solid ' + (_wtHC ? '#ffff00' : color + '55') } },
            h('div', { style: { display: 'flex', alignItems: 'center', gap: 7, marginBottom: 6 } },
              h('span', { 'aria-hidden': 'true', style: { width: 22, height: 22, borderRadius: '50%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, background: _wtHC ? '#000000' : color + '24', border: '1px solid ' + color, color: color, fontSize: 11, fontWeight: 900 } }, String(number)),
              h('span', { style: { color: color, fontSize: 11, fontWeight: 900, textTransform: 'uppercase', letterSpacing: 0.6 } }, label)
            ),
            h('div', { style: { color: _wtFg('#e2e8f0'), fontSize: 12.5, lineHeight: 1.5, fontWeight: 650 } }, value)
          );
        }

        return h('div', null,
          h('div', { style: { padding: 16, borderRadius: 14, background: _wtHC ? '#000000' : 'linear-gradient(180deg, rgba(239,68,68,0.11) 0%, rgba(20,184,166,0.12) 49%, rgba(14,165,233,0.11) 100%)', border: '1px solid ' + (_wtHC ? '#ffff00' : 'rgba(148,163,184,0.26)'), marginBottom: 12, boxShadow: _wtHC ? 'none' : '0 18px 42px rgba(15,23,42,0.18)' } },
            h('div', { style: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 12 } },
              h('div', null,
                h('div', { style: { fontSize: 15, fontWeight: 900, color: _wtFg('#99f6e4'), marginBottom: 3 } }, '📍 Where is my nervous system right now?'),
                h('div', { style: { fontSize: 12, color: _wtFg('#cbd5e1'), lineHeight: 1.5 } }, 'Choose the closest fit. This is information, not a grade.')
              ),
              h('div', { style: { padding: '6px 9px', borderRadius: 999, background: _wtBg('#0f172a'), border: '1px solid #334155', color: _wtFg('#94a3b8'), fontSize: 10.5, fontWeight: 850, letterSpacing: 0.35 } }, '↑ MORE ACTIVATION')
            ),
            h('div', { role: 'group', 'aria-label': __alloT('sel.windowoftolerance.a11y_nervous_system_activation_continuum', "Nervous system activation continuum"), style: { display: 'flex', flexDirection: 'column', gap: 8 } },
              h('button', { type: 'button', onClick: function() { setZone('hyper'); }, 'aria-label': __alloT('sel.windowoftolerance.a11y_i_am_hyperaroused_right_now', "I am hyperaroused right now"), 'aria-pressed': cur === 'hyper',
                'data-wot-zone': 'hyper',
                style: { width: '100%', padding: 12, minHeight: 44, borderRadius: 12, border: '2px solid ' + (cur === 'hyper' ? _wtFg('#ef4444') : '#334155'), background: cur === 'hyper' ? 'rgba(239,68,68,0.22)' : _wtBg('#1e293b'), color: _wtFg('#fecaca'), cursor: 'pointer', textAlign: 'left', display: 'grid', gridTemplateColumns: '42px minmax(0, 1fr) auto', alignItems: 'center', gap: 11, boxShadow: cur === 'hyper' && !_wtHC ? '0 10px 28px rgba(239,68,68,0.16)' : 'none' } },
                h('span', { 'aria-hidden': 'true', style: { width: 40, height: 40, borderRadius: 12, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(239,68,68,0.16)', border: '1px solid rgba(239,68,68,0.45)', fontSize: 20 } }, '⚡'),
                h('span', null,
                  h('span', { style: { display: 'block', fontSize: 14, fontWeight: 900, color: _wtInk(_wtFg('#ef4444')), marginBottom: 3 } }, 'High activation · Hyperarousal'),
                  h('span', { style: { display: 'block', fontSize: 11.5, color: _wtFg('#cbd5e1'), lineHeight: 1.45 } }, 'Fast • tight • urgent — overwhelmed or ready to react')
                ),
                cur === 'hyper' ? h('span', { style: { padding: '5px 8px', borderRadius: 999, background: _wtHC ? '#000000' : 'rgba(239,68,68,0.2)', border: '1px solid ' + _wtInk(_wtFg('#ef4444')), color: _wtInk(_wtFg('#ef4444')), fontSize: 10.5, fontWeight: 900, whiteSpace: 'nowrap' } }, '● HERE') : h('span', { 'aria-hidden': 'true', style: { width: 8, height: 8, borderRadius: '50%', background: 'rgba(239,68,68,0.45)' } })
              ),
              h('button', { type: 'button', onClick: function() { setZone('window'); }, 'aria-label': __alloT('sel.windowoftolerance.a11y_i_am_in_the_window_right_now', "I am in the window right now"), 'aria-pressed': cur === 'window',
                'data-wot-zone': 'window',
                style: { width: '100%', padding: 12, minHeight: 44, borderRadius: 12, border: '2px solid ' + (cur === 'window' ? _wtFg('#14b8a6') : '#334155'), background: cur === 'window' ? 'rgba(20,184,166,0.22)' : _wtBg('#1e293b'), color: _wtFg('#99f6e4'), cursor: 'pointer', textAlign: 'left', display: 'grid', gridTemplateColumns: '42px minmax(0, 1fr) auto', alignItems: 'center', gap: 11, boxShadow: cur === 'window' && !_wtHC ? '0 10px 28px rgba(20,184,166,0.18)' : 'none' } },
                h('span', { 'aria-hidden': 'true', style: { width: 40, height: 40, borderRadius: 12, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(20,184,166,0.16)', border: '1px solid rgba(20,184,166,0.45)', fontSize: 20 } }, '🪟'),
                h('span', null,
                  h('span', { style: { display: 'block', fontSize: 14, fontWeight: 900, color: _wtFg('#14b8a6'), marginBottom: 3 } }, 'Ready zone · In the window'),
                  h('span', { style: { display: 'block', fontSize: 11.5, color: _wtFg('#cbd5e1'), lineHeight: 1.45 } }, 'Present • flexible • connected — enough room to choose')
                ),
                cur === 'window' ? h('span', { style: { padding: '5px 8px', borderRadius: 999, background: _wtHC ? '#000000' : 'rgba(20,184,166,0.2)', border: '1px solid ' + _wtFg('#14b8a6'), color: _wtFg('#14b8a6'), fontSize: 10.5, fontWeight: 900, whiteSpace: 'nowrap' } }, '● HERE') : h('span', { 'aria-hidden': 'true', style: { width: 8, height: 8, borderRadius: '50%', background: 'rgba(20,184,166,0.45)' } })
              ),
              h('button', { type: 'button', onClick: function() { setZone('hypo'); }, 'aria-label': __alloT('sel.windowoftolerance.a11y_i_am_hypoaroused_right_now', "I am hypoaroused right now"), 'aria-pressed': cur === 'hypo',
                'data-wot-zone': 'hypo',
                style: { width: '100%', padding: 12, minHeight: 44, borderRadius: 12, border: '2px solid ' + (cur === 'hypo' ? _wtFg('#0ea5e9') : '#334155'), background: cur === 'hypo' ? 'rgba(14,165,233,0.22)' : _wtBg('#1e293b'), color: _wtFg('#bae6fd'), cursor: 'pointer', textAlign: 'left', display: 'grid', gridTemplateColumns: '42px minmax(0, 1fr) auto', alignItems: 'center', gap: 11, boxShadow: cur === 'hypo' && !_wtHC ? '0 10px 28px rgba(14,165,233,0.16)' : 'none' } },
                h('span', { 'aria-hidden': 'true', style: { width: 40, height: 40, borderRadius: 12, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(14,165,233,0.16)', border: '1px solid rgba(14,165,233,0.45)', fontSize: 20 } }, '🌙'),
                h('span', null,
                  h('span', { style: { display: 'block', fontSize: 14, fontWeight: 900, color: _wtFg('#0ea5e9'), marginBottom: 3 } }, 'Low activation · Hypoarousal'),
                  h('span', { style: { display: 'block', fontSize: 11.5, color: _wtFg('#cbd5e1'), lineHeight: 1.45 } }, 'Foggy • distant • slowed — shut down or far away')
                ),
                cur === 'hypo' ? h('span', { style: { padding: '5px 8px', borderRadius: 999, background: _wtHC ? '#000000' : 'rgba(14,165,233,0.2)', border: '1px solid ' + _wtFg('#0ea5e9'), color: _wtFg('#0ea5e9'), fontSize: 10.5, fontWeight: 900, whiteSpace: 'nowrap' } }, '● HERE') : h('span', { 'aria-hidden': 'true', style: { width: 8, height: 8, borderRadius: '50%', background: 'rgba(14,165,233,0.45)' } })
              )
            ),
            h('div', { style: { textAlign: 'right', color: _wtFg('#94a3b8'), fontSize: 10.5, fontWeight: 850, letterSpacing: 0.35, marginTop: 9 } }, '↓ LESS ACTIVATION')
          ),

          // Show triggers + practices if outside the window
          activeInfo && cur !== 'window' ? h('div', { role: 'status', 'aria-live': 'polite', 'aria-label': __alloT('sel.windowoftolerance.a11y_return_to_the_window_guidance', "Return to the window guidance") },
            h('div', { style: { padding: 15, borderRadius: 12, background: _wtBg('#0f172a'), borderTop: '1px solid ' + _wtBd('#1e293b'), borderRight: '1px solid ' + _wtBd('#1e293b'), borderBottom: '1px solid ' + _wtBd('#1e293b'), borderLeft: '4px solid #a78bfa', marginBottom: 10 } },
              h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', marginBottom: 10 } },
                h('div', null,
                  h('div', { style: { fontSize: 13.5, fontWeight: 900, color: _wtFg('#a78bfa'), marginBottom: 3 } }, '🛟 Choose one gentle move'),
                  h('div', { style: { fontSize: 11.5, color: _wtFg('#94a3b8'), lineHeight: 1.45 } }, 'One familiar practice is enough. You can change your choice.')
                ),
                h('span', { style: { padding: '5px 8px', borderRadius: 999, background: _wtHC ? '#000000' : activeInfo.color + '18', border: '1px solid ' + activeInfo.color, color: activeInfo.color, fontSize: 10.5, fontWeight: 900 } }, activeInfo.direction)
              ),
              practices.length > 0
                ? h('div', { role: 'group', 'aria-label': __alloT('sel.windowoftolerance.a11y_choose_regulation_practice', "Choose regulation practice"), style: { display: 'flex', flexWrap: 'wrap', gap: 7 } },
                    practices.map(function(s, i) {
                      var selected = chosenPractice === s;
                      return h('button', { key: i, type: 'button', onClick: function() { choosePractice(s); }, 'aria-pressed': chosenPractice === s,
                        style: { padding: '8px 12px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 999, background: selected ? (_wtHC ? '#000000' : 'rgba(167,139,250,0.24)') : _wtBg('#1e293b'), border: '1px solid ' + (selected ? _wtFg('#a78bfa') : _wtBd('#475569')), fontSize: 12, color: selected ? _wtFg('#e9d5ff') : _wtFg('#cbd5e1'), fontWeight: selected ? 850 : 650, cursor: 'pointer', textAlign: 'left' } },
                        (selected ? '✓ ' : '') + s);
                    })
                  )
                : h('div', { style: { fontSize: 12, color: _wtFg('#94a3b8'), fontStyle: 'italic' } },
                    activeInfo.fallback + ' ',
                    h('button', { type: 'button', onClick: function() { goto('edit'); }, style: { minHeight: 44, padding: '8px 10px', display: 'inline-flex', alignItems: 'center', background: 'transparent', border: 'none', color: _wtFg('#a78bfa'), cursor: 'pointer', textDecoration: 'underline', fontSize: 12 } }, 'Add some.'))
            ),
            h('section', { 'aria-label': __alloT('sel.windowoftolerance.a11y_notice_choose_recheck_regulation_path', "Notice choose recheck regulation path"), style: { padding: 15, borderRadius: 12, background: _wtHC ? '#000000' : (_wtL ? '#f8fafc' : 'linear-gradient(135deg, rgba(167,139,250,0.13), rgba(15,23,42,0.58))'), border: '1px solid ' + (_wtHC ? '#ffff00' : 'rgba(167,139,250,0.34)') } },
              h('div', { style: { fontSize: 12, color: _wtFg('#e9d5ff'), fontWeight: 900, textTransform: 'uppercase', letterSpacing: 0.7, marginBottom: 9 } }, 'Notice → Choose → Recheck'),
              h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))', gap: 8 } },
                pathStep(1, 'Notice', activeInfo.title + ': ' + activeInfo.signal, activeInfo.color),
                pathStep(2, 'Choose', chosenPractice || activeInfo.fallback, _wtFg('#a78bfa')),
                pathStep(3, 'Recheck', 'After 2–3 minutes, look for even a 1% shift.', _wtFg('#14b8a6'))
              ),
              h('div', { style: { marginTop: 10, fontSize: 11.5, color: _wtFg('#cbd5e1'), lineHeight: 1.55 } }, 'You do not have to force your way into the window. If the feeling stays intense, bring in a safe person.')
            )
          ) : null,

          cur === 'window' ? h('div', { role: 'status', 'aria-live': 'polite', 'aria-label': __alloT('sel.windowoftolerance.a11y_in_window_check_in_result', "In-window check-in result"), style: { padding: 15, borderRadius: 12, background: _wtHC ? '#000000' : (_wtL ? '#f8fafc' : 'linear-gradient(135deg, rgba(20,184,166,0.16), rgba(15,23,42,0.52))'), borderTop: '1px solid ' + (_wtHC ? '#ffff00' : 'rgba(20,184,166,0.38)'), borderRight: '1px solid ' + (_wtHC ? '#ffff00' : 'rgba(20,184,166,0.38)'), borderBottom: '1px solid ' + (_wtHC ? '#ffff00' : 'rgba(20,184,166,0.38)'), borderLeft: '4px solid ' + (_wtHC ? '#ffff00' : '#14b8a6'), color: _wtFg('#99f6e4'), lineHeight: 1.65 } },
            h('div', { style: { display: 'flex', alignItems: 'center', gap: 9, marginBottom: 10 } },
              h('span', { 'aria-hidden': 'true', style: { width: 38, height: 38, borderRadius: 11, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(20,184,166,0.18)', border: '1px solid rgba(20,184,166,0.48)', fontSize: 19 } }, '🪟'),
              h('div', null,
                h('div', { style: { fontSize: 14, fontWeight: 900 } }, 'You have some room to choose.'),
                h('div', { style: { fontSize: 11.5, color: _wtFg('#cbd5e1') } }, 'Ready does not have to mean perfectly calm.')
              )
            ),
            h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))', gap: 8 } },
              pathStep(1, 'Notice', 'What does steady feel like in your body?', _wtFg('#14b8a6')),
              pathStep(2, 'Protect', 'Name one thing helping right now.', _wtFg('#a78bfa')),
              pathStep(3, 'Continue', 'Take the next demand one step at a time.', _wtFg('#fbbf24'))
            )
          ) : null,

          softPointer()
        );
      }

      // ═══════════════════════════════════════════════════════════
      // PRINT
      // ═══════════════════════════════════════════════════════════
      function renderPrintView() {
        function listBlock(title, color, list) {
          var cleanList = safeList(list);
          return h('div', { style: { marginBottom: 14, pageBreakInside: 'avoid' } },
            h('div', { style: { display: 'flex', alignItems: 'center', gap: 8, padding: '6px 10px', borderRadius: 4, marginBottom: 6, background: _wtSolid(color), border: _wtHC ? '1px solid #ffff00' : 'none', color: _wtFg('#fff') } },
              h('span', { style: { fontSize: 13, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.5 } }, title)
            ),
            cleanList.length > 0
              ? h('ul', { style: { margin: 0, padding: '0 0 0 24px', color: _wtFg('#0f172a'), fontSize: 13, lineHeight: 1.65 } },
                  cleanList.map(function(s, i) { return h('li', { key: i }, s); }))
              : h('div', { style: { fontSize: 11, color: _wtFg('#475569'), fontStyle: 'italic', paddingLeft: 10 } }, '(not filled in)')
          );
        }

        return h('div', null,
          h('div', { className: 'no-print', style: { display: 'flex', gap: 10, marginBottom: 14, flexWrap: 'wrap', padding: 12, background: _wtHC ? '#000000' : 'rgba(20,184,166,0.10)', borderRadius: 8, border: '1px solid ' + (_wtHC ? '#ffff00' : 'rgba(20,184,166,0.3)') } },
            h('div', { style: { flex: 1, minWidth: 200, fontSize: 12.5, color: _wtFg('#99f6e4'), lineHeight: 1.55 } },
              h('strong', null, '🖨 Print preview. '),
              'Use your browser\'s print dialog to print or save as PDF.'),
            h('button', { type: 'button', onClick: printNow, style: { padding: '10px 18px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 8, border: _wtHC ? '1px solid #ffff00' : 'none', cursor: 'pointer', background: _wtHC ? '#000000' : 'linear-gradient(135deg, #115e59 0%, #0f766e 100%)', color: _wtFg('#fff'), fontWeight: 800, fontSize: 13 } }, '🖨 Print / Save as PDF'),
            h('button', { type: 'button', onClick: function() { goto('window'); }, 'aria-label': __alloT('sel.windowoftolerance.a11y_back', "Back"),
              style: { padding: '10px 18px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 8, border: '1px solid ' + _wtBd('#475569'), background: _wtBg('#1e293b'), color: _wtFg('#cbd5e1'), cursor: 'pointer', fontWeight: 700, fontSize: 13 } }, '← Back')
          ),

          h('div', {
            id: 'wot-print-region',
            style: { maxWidth: 760, margin: '0 auto', padding: 32, background: _wtBg('#fff'), color: _wtFg('#0f172a'), borderRadius: 8, border: '1px solid ' + _wtBd('#cbd5e1'), fontFamily: '"Helvetica Neue", Arial, sans-serif' }
          },
            h('style', null,
              '@media print { body * { visibility: hidden !important; } ' +
              '#wot-print-region, #wot-print-region * { visibility: visible !important; } ' +
              '#wot-print-region { position: absolute; left: 0; top: 0; width: 100%; box-shadow: none !important; border: none !important; padding: 0 !important; background: #fff !important; color: #0f172a !important; } ' +
              '#wot-print-region * { background: transparent !important; color: #0f172a !important; border-color: #888 !important; } ' +
              '.no-print { display: none !important; } ' +
              '@page { margin: 0.5in; } }'
            ),

            h('div', { style: { paddingBottom: 14, marginBottom: 20, borderBottom: '3px solid #0d9488' } },
              h('div', { style: { fontSize: 10, color: _wtFg('#64748b'), textTransform: 'uppercase', letterSpacing: 1, fontWeight: 700, marginBottom: 2 } }, 'Window of Tolerance'),
              h('h3', { style: { margin: 0, fontSize: 28, fontWeight: 900 } }, 'My Window of Tolerance'),
              typeof d.lastUpdated === 'string' && d.lastUpdated ? h('div', { style: { fontSize: 12, color: _wtFg('#475569'), marginTop: 4 } }, 'Updated ' + d.lastUpdated) : null
            ),

            listBlock('Hyperarousal signs (above the window)', _wtFg('#ef4444'), d.hyperSigns),
            listBlock('In-the-window signs (regulated)', '#0d9488', d.windowSigns),
            listBlock('Hypoarousal signs (below the window)', _wtFg('#0ea5e9'), d.hypoSigns),
            listBlock('Things that push me out of the window', '#d97706', d.triggers),
            listBlock('Things that bring me back', '#7c3aed', d.practices),

            h('div', { style: { marginTop: 20, paddingTop: 12, borderTop: '1px solid #cbd5e1', fontSize: 9, color: _wtFg('#475569'), textAlign: 'center', lineHeight: 1.5 } },
              'Window of Tolerance framework from Siegel, D. J. (1999), The Developing Mind, Guilford Press. ',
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
          (typeof window === 'object' && window && window.SelHubStandards && typeof window.SelHubStandards.render === 'function' ? window.SelHubStandards.render('windowOfTolerance', h, ctx) : null),
          h('div', { style: { padding: 16, borderRadius: 12, background: _wtBg('#0f172a'), border: '1px solid #1e293b', marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _wtFg('#5eead4'), fontSize: 16 } }, 'What the Window of Tolerance is'),
            h('p', { style: { margin: '0 0 10px', color: _wtFg('#e2e8f0'), fontSize: 13.5, lineHeight: 1.7 } },
              'The Window of Tolerance is a model of arousal: the range within which a person can think and feel at the same time, take in information, make choices, and connect with other people. Above the window is hyperarousal: the body is too activated, the nervous system is in fight or flight, thinking gets impaired. Below the window is hypoarousal: the body has shut down, freeze or collapse, things feel far away or numb.'
            ),
            h('p', { style: { margin: 0, color: _wtFg('#e2e8f0'), fontSize: 13.5, lineHeight: 1.7 } },
              'The point of the model is that being outside the window is not a moral failure; it is a nervous-system response. The work is to know your own zones, know what pushes you out, and know what brings you back. The more you know, the more agency you have.'
            )
          ),

          h('div', { style: { padding: 16, borderRadius: 12, background: _wtBg('#0f172a'), border: '1px solid #1e293b', marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _wtFg('#5eead4'), fontSize: 16 } }, 'Where the model comes from'),
            h('p', { style: { margin: 0, color: _wtFg('#cbd5e1'), fontSize: 13, lineHeight: 1.7 } },
              'The Window of Tolerance was developed by Dr. Dan Siegel and presented in his 1999 book The Developing Mind. Siegel is a psychiatrist and one of the founders of the field of Interpersonal Neurobiology. The Window has become standard vocabulary in trauma-informed schools, clinical mental health, sensorimotor and somatic therapies, and the National Child Traumatic Stress Network. It is one of the most widely used self-regulation models in the field.'
            )
          ),

          // Sources
          h('div', { style: { padding: 16, borderRadius: 12, background: _wtBg('#0f172a'), border: '1px solid #1e293b', marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _wtFg('#5eead4'), fontSize: 16 } }, '📚 Sources and learn more'),
            h('div', { style: { fontSize: 12, color: _wtFg('#94a3b8'), marginBottom: 10, lineHeight: 1.55 } }, 'Authoritative resources for the Window of Tolerance.'),
            sourceCard('Siegel, D. J. (1999)', 'The Developing Mind: How Relationships and the Brain Interact to Shape Who We Are, Guilford Press', 'The original presentation of the Window of Tolerance and the founding text of Interpersonal Neurobiology.', null),
            sourceCard('Siegel, D. J. (2012)', 'Pocket Guide to Interpersonal Neurobiology: An Integrative Handbook of the Mind, W. W. Norton', 'Accessible synthesis of the Window of Tolerance and related concepts. Good practitioner reference.', null),
            sourceCard('Ogden, P., Minton, K., and Pain, C. (2006)', 'Trauma and the Body: A Sensorimotor Approach to Psychotherapy, W. W. Norton', 'Sensorimotor Psychotherapy text that operationalized the Window for trauma practice. Heavily cited.', null),
            sourceCard('The Mindsight Institute', 'mindsightinstitute.com', 'Siegel\'s training organization. Free articles and videos explaining the Window and related models.', 'https://www.mindsightinstitute.com/'),
            sourceCard('National Child Traumatic Stress Network (NCTSN)', 'nctsn.org', 'NCTSN uses the Window of Tolerance widely in trauma-informed school resources. Free practitioner materials.', 'https://www.nctsn.org/')
          ),

          // Honest limits
          h('div', { style: { padding: 16, borderRadius: 12, background: 'rgba(245,158,11,0.08)', borderTop: '1px solid rgba(245,158,11,0.3)', borderRight: '1px solid rgba(245,158,11,0.3)', borderBottom: '1px solid rgba(245,158,11,0.3)', borderLeft: '3px solid #f59e0b', marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _wtFg('#fcd34d'), fontSize: 15 } }, '⚖️ Honest limits'),
            h('ul', { style: { margin: 0, padding: '0 0 0 20px', color: _wtFg('#fde68a'), fontSize: 13, lineHeight: 1.75 } },
              h('li', null, 'The Window of Tolerance is a useful metaphor and a clinical-practice anchor. It is NOT the same kind of empirical model as, say, the Glasgow Coma Scale; the boundaries are heuristic, not measured. Useful for self-knowledge, not for clinical diagnosis.'),
              h('li', null, 'Some critique: in the wider trauma-therapy world, "Window of Tolerance" is often combined with polyvagal theory talk (ventral/dorsal/sympathetic). Polyvagal theory itself is contested in neuroscience (Grossman 2007, 2023). The Window can be used standalone without polyvagal theory; this tool does so.'),
              h('li', null, 'Knowing your zones helps you respond to your nervous system. It does not fix the situations that keep pushing you out of the window. If you are out of the window every day at the same time because of something happening in your life, the model can help you cope, but it cannot fix the source.'),
              h('li', null, 'For students with significant trauma, mapping the Window can itself be activating. Doing it with a counselor present, especially the first time, is generally safer than doing it alone.')
            )
          ),

          h('div', { style: { padding: 12, borderRadius: 10, background: 'rgba(20,184,166,0.10)', borderTop: '1px solid rgba(20,184,166,0.3)', borderRight: '1px solid rgba(20,184,166,0.3)', borderBottom: '1px solid rgba(20,184,166,0.3)', borderLeft: '3px solid #14b8a6', fontSize: 12.5, color: _wtFg('#99f6e4'), lineHeight: 1.6 } },
            h('strong', null, '📝 Notes for educators: '),
            'The Window of Tolerance is a vocabulary that can transform a classroom. A teacher who can name a student\'s zone ("I notice you\'re out of your window right now; what helps?") is doing trauma-informed practice. The vocabulary becomes useful only after students have personally built their own Window; do not impose the language without the personal work.'
          ),

          softPointer()
        );
      }

      function sourceCard(authorYear, title, blurb, url) {
        return h('div', { style: { padding: 10, borderRadius: 8, background: _wtBg('#1e293b'), border: '1px solid #334155', marginBottom: 8 } },
          h('div', { style: { fontSize: 11, color: _wtFg('#5eead4'), fontWeight: 700, marginBottom: 2 } }, authorYear),
          url
            ? h('a', { href: url, target: '_blank', rel: 'noopener noreferrer',
                style: { fontSize: 13, color: _wtFg('#99f6e4'), fontWeight: 700, textDecoration: 'underline', display: 'inline-flex', alignItems: 'center', minHeight: 44, marginBottom: 4 } }, title + ' ↗')
            : h('div', { style: { fontSize: 13, color: _wtFg('#99f6e4'), fontWeight: 700, marginBottom: 4 } }, title),
          h('div', { style: { fontSize: 12, color: _wtFg('#cbd5e1'), lineHeight: 1.55 } }, blurb)
        );
      }

      var body;
      if (view === 'edit') body = renderEdit();
      else if (view === 'checkin') body = renderCheckin();
      else if (view === 'print') body = renderPrintView();
      else if (view === 'about') body = renderAbout();
      else body = renderWindow();

      return h('div', { className: 'selh-wot', style: { maxWidth: 880, margin: '0 auto', padding: 16 }, role: 'region', 'aria-label': __alloT('sel.windowoftolerance.a11y_window_of_tolerance', "Window of Tolerance") },
        header(),
        navTabs(),
        d._crisisTier >= 3
          ? ((typeof window === 'object' && window && window.SelHub && typeof window.SelHub.renderCrisisResources === 'function')
              ? h('div', { style: { marginBottom: 12 } }, window.SelHub.renderCrisisResources(h, _wtBand))
              : h('div', { role: 'alert', style: { marginBottom: 12, padding: 12, borderRadius: 10, background: _wtHC ? '#000000' : 'rgba(239,68,68,0.12)', border: '1px solid ' + (_wtHC ? '#ffff00' : '#ef4444'), color: _wtFg('#fde68a'), fontSize: 13, lineHeight: 1.6 } },
                  'You do not have to carry this alone. Call or text 988 (Suicide and Crisis Lifeline), text HOME to 741741 (Crisis Text Line), or call 911 in immediate danger.'))
          : null,
        h('div', { id: 'wot-tab-panel', role: 'tabpanel', 'aria-labelledby': 'wot-tab-' + view }, body)
      );
    }
  });

})();
