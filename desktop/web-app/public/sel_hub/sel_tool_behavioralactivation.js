// ═══════════════════════════════════════════════════════════════
// sel_tool_behavioralactivation.js — Behavioral Activation
// Behavioral Activation (BA) is one of the most-evidenced
// treatments for depression (Lewinsohn, Jacobson, Martell). The
// core observation: when mood drops, activity drops; when activity
// drops, mood drops further. BA interrupts that loop by scheduling
// activities deliberately, rated for MASTERY (felt competent) and
// PLEASURE (enjoyed). The student learns which activities lift
// mood and which deplete it.
// Registered tool ID: "behavioralActivation"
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

  if (window.SelHub.isRegistered && window.SelHub.isRegistered('behavioralActivation')) return;

  var _baLocalCrisisRe = /\b(kill\s+myself|end\s+my\s+life|want\s+to\s+die|suicid(?:e|al)|hurt\s+myself|self[\s-]?harm|cut(?:ting)?\s+myself|overdose|no\s+reason\s+to\s+live|my\s+(?:dad|mom|father|mother|stepdad|stepmom|uncle|aunt|brother|sister|parent|coach|teacher|babysitter|neighbor)\s+(?:hits?|beats?|hurts?|abuses?|touches?|molests?)\s+me|being\s+(?:abused|beaten|molested|hurt)\s+at\s+home|not\s+safe\s+at\s+home|hits?\s+me\s+(?:at\s+home|every\s+day|all\s+the\s+time)|touched\s+me\s+(?:inappropriately|badly|where)|afraid\s+to\s+go\s+home|sexually\s+abused?|shoot\s+up\s+(?:the\s+|my\s+)?school|bring\s+a\s+(?:gun|knife|weapon)\s+to\s+school|bomb\s+(?:the\s+|my\s+)?school|kill\s+(?:my\s+)?(?:classmates|teacher|everyone|them)|hurt\s+(?:my\s+)?(?:classmates|teacher|everyone)|stab\s+(?:someone|my\s+classmate|him|her|them))\b/i;

  function ensureLiveRegion() {
    if (typeof document !== 'object' || !document || !document.body || typeof document.getElementById !== 'function') return null;
    var existing = document.getElementById('allo-live-ba');
    if (existing) return existing;
    var liveRegion = document.createElement('div');
    liveRegion.id = 'allo-live-ba';
    liveRegion.setAttribute('aria-live', 'polite');
    liveRegion.setAttribute('aria-atomic', 'true');
    liveRegion.setAttribute('role', 'status');
    liveRegion.className = 'sr-only';
    liveRegion.style.cssText = 'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);border:0';
    document.body.appendChild(liveRegion);
    return liveRegion;
  }
  ensureLiveRegion();

  // Starter list of activity categories for the planning view.
  var ACTIVITY_STARTERS = {
    movement: [
      'Walk for 15 minutes',
      'Stretch / yoga',
      'Bike ride',
      'Dance to one song',
      'Play a sport with someone',
      'Swim',
      'Hike a trail'
    ],
    connection: [
      'Text a specific friend',
      'Call a family member',
      'Eat lunch with someone (not phone)',
      'Hug or pet an animal',
      'Help someone with something',
      'Have a real conversation, not just emoji'
    ],
    accomplishment: [
      'Finish one chore I have been avoiding',
      'Do 10 minutes of homework I dread',
      'Make my bed',
      'Tidy a small space',
      'Take a shower',
      'Eat a real meal'
    ],
    pleasure: [
      'Listen to a song I love',
      'Watch one episode of a comfort show',
      'Draw, paint, or doodle',
      'Cook or bake something',
      'Read for 20 minutes',
      'Play a game I enjoy',
      'Sit outside without a screen'
    ],
    meaning: [
      'Spend time with a pet',
      'Pray or sit in silence',
      'Volunteer or help someone',
      'Practice an instrument',
      'Write in a journal',
      'Be in nature'
    ]
  };
  var CAT_LABELS = {
    movement: { label: 'Movement', icon: '🏃', color: '#22c55e' },
    connection: { label: 'Connection', icon: '🤝', color: '#f59e0b' },
    accomplishment: { label: 'Accomplishment', icon: '✓', color: '#3b82f6' },
    pleasure: { label: 'Pleasure', icon: '🌟', color: '#a855f7' },
    meaning: { label: 'Meaning', icon: '🌱', color: '#16a34a' }
  };

  // Energy-matched starters keep the first choice small enough to be usable.
  var ENERGY_LEVELS = [
    { id: 'tiny', label: 'Very low', cue: 'About 1 minute', icon: '·', color: '#38bdf8' },
    { id: 'low', label: 'Low', cue: 'About 5 minutes', icon: '◔', color: '#22c55e' },
    { id: 'some', label: 'Some energy', cue: '10–15 minutes', icon: '◑', color: '#f59e0b' },
    { id: 'ready', label: 'More available', cue: 'A fuller step', icon: '●', color: '#a855f7' }
  ];
  var ENERGY_STARTERS = {
    tiny: [
      { label: 'Stand and roll my shoulders once', category: 'movement' },
      { label: 'Send one “thinking of you” text', category: 'connection' },
      { label: 'Put away one item', category: 'accomplishment' },
      { label: 'Listen to one favorite song', category: 'pleasure' },
      { label: 'Notice three things outside a window', category: 'meaning' }
    ],
    low: [
      { label: 'Stretch gently for 5 minutes', category: 'movement' },
      { label: 'Check in with one safe person', category: 'connection' },
      { label: 'Tidy one small surface', category: 'accomplishment' },
      { label: 'Sit outside for 5 minutes', category: 'pleasure' },
      { label: 'Write one honest journal sentence', category: 'meaning' }
    ],
    some: [
      { label: 'Walk for 10 minutes', category: 'movement' },
      { label: 'Call or sit with someone I trust', category: 'connection' },
      { label: 'Do 10 minutes of one avoided task', category: 'accomplishment' },
      { label: 'Draw, read, or play for 15 minutes', category: 'pleasure' },
      { label: 'Spend 10 minutes in nature', category: 'meaning' }
    ],
    ready: [
      { label: 'Take a longer walk or bike ride', category: 'movement' },
      { label: 'Share a meal or activity with someone', category: 'connection' },
      { label: 'Finish one clearly defined task', category: 'accomplishment' },
      { label: 'Cook, make, or create something', category: 'pleasure' },
      { label: 'Help with something that matters to me', category: 'meaning' }
    ]
  };

  function defaultState() {
    return {
      view: 'home',
      plannedActivities: [],   // [{id, label, category, day, done, mastery, pleasure, moodBefore, moodAfter}]
      energyLevel: null,
      focusActivityId: null,
      lastUpdated: null
    };
  }

  function todayISO() {
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var dd = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + dd;
  }

  function uid() { return 'a' + Math.random().toString(36).slice(2, 9); }

  window.SelHub.registerTool('behavioralActivation', {
    icon: '📅',
    label: 'Behavioral Activation',
    desc: 'Plan small activities, do them, rate them for mastery (felt competent) and pleasure (enjoyed). Mood follows action more than action follows mood. One of the most-evidenced treatments for low mood and depression. From Lewinsohn, Jacobson, and Martell.',
    color: 'emerald',
    category: 'self-regulation',
    render: function(ctx) {
      var __alloT = function (key, fb) { var v = null; try { v = typeof ctx.t === 'function' ? ctx.t(key) : null; } catch (e) { v = null; } return (typeof v === 'string' && v && v !== key) ? v : fb; };
      // ── Host theme remap (INVERSE: dark-base) — dark = identity, +light/high-contrast ──
      var _beaT = (ctx && ctx.theme) || {};
      var _beaHC = !!_beaT.isContrast, _beaL = !_beaHC && !_beaT.isDark;
      var _bea_BGL = {'#0f172a':'#f8fafc','#1e293b':'#ffffff'}, _bea_BGH = {'#0f172a':'#000000','#10b981':'#000000','#b45309':'#000000','#a855f7':'#000000','#1e293b':'#000000','#fff':'#000000'};
      var _bea_FGL = {'#cbd5e1':'#334155','#86efac':'#166534','#94a3b8':'#475569','#64748b':'#475569','#a7f3d0':'#047857','#fde68a':'#92400e','#e9d5ff':'#581c87','#e2e8f0':'#1e293b','#fecaca':'#b91c1c','#bfdbfe':'#1e40af','#fcd34d':'#78350f'}, _bea_FGH = {'#a855f7':'#ffff00','#cbd5e1':'#ffff00','#86efac':'#ffff00','#94a3b8':'#ffff00','#a7f3d0':'#ffff00','#fff':'#ffff00','#fde68a':'#ffff00','#e9d5ff':'#ffff00','#64748b':'#ffff00','#e2e8f0':'#ffff00','#bbf7d0':'#ffff00','#22c55e':'#ffff00','#fecaca':'#ffff00','#ef4444':'#ffff00','#bfdbfe':'#ffff00','#0f172a':'#ffff00','#475569':'#ffff00','#fcd34d':'#ffff00'};
      var _bea_BGD = {'#10b981':'#047857'}, _bea_BDL = {'#334155':'#e2e8f0','#1e293b':'#e5e7eb','#475569':'#cbd5e1'}, _bea_BDH = {'#334155':'#ffff00','#1e293b':'#ffff00','#10b981':'#ffff00','#f59e0b':'#ffff00','#a855f7':'#ffff00','#475569':'#ffff00','#22c55e':'#ffff00','#ef4444':'#ffff00','#3b82f6':'#ffff00','#cbd5e1':'#ffff00','#059669':'#ffff00'};
      var _beaBg = function(h){ return _beaHC ? (_bea_BGH[h]||h) : (_beaL ? (_bea_BGL[h]||h) : (_bea_BGD[h]||h)); };
      var _beaFg = function(h){ return _beaHC ? (_bea_FGH[h]||h) : (_beaL ? (_bea_FGL[h]||h) : h); };
      var _beaBd = function(h){ return _beaHC ? (_bea_BDH[h]||h) : (_beaL ? (_bea_BDL[h]||h) : h); };
      // white text needs a 700-weight fill (1.4.3); High Contrast uses black fill + yellow border/ink
      var _beaSolid = function(c){ return _beaHC ? '#000000' : ({'#0ea5e9':'#0369a1','#38bdf8':'#0369a1','#0284c7':'#0369a1','#f59e0b':'#b45309','#fbbf24':'#b45309','#d97706':'#b45309','#22c55e':'#15803d','#16a34a':'#15803d','#4ade80':'#15803d','#10b981':'#047857','#059669':'#047857','#ef4444':'#b91c1c','#f87171':'#b91c1c','#dc2626':'#b91c1c','#fb7185':'#be123c','#3b82f6':'#1d4ed8','#60a5fa':'#1d4ed8','#6366f1':'#4338ca','#818cf8':'#4338ca','#a855f7':'#7e22ce','#a78bfa':'#6d28d9','#8b5cf6':'#6d28d9','#ec4899':'#be185d','#f472b6':'#be185d','#14b8a6':'#0f766e','#0d9488':'#0f766e','#06b6d4':'#0e7490','#0891b2':'#0e7490','#f97316':'#c2410c'}[String(c).toLowerCase()] || c); };
      if (!ctx || typeof ctx !== 'object' || !ctx.React || typeof ctx.React.createElement !== 'function') return null;
      var React = ctx.React;
      var h = React.createElement;
      var labToolData = (ctx.toolData && typeof ctx.toolData === 'object' && !Array.isArray(ctx.toolData)) ? ctx.toolData : {};
      var setLabToolData = typeof ctx.setToolData === 'function' ? ctx.setToolData : function() {};
      var setSelHubTool = typeof ctx.setSelHubTool === 'function' ? ctx.setSelHubTool : function() {};
      var addToast = typeof ctx.addToast === 'function' ? ctx.addToast : null;
      var announceToSR = typeof ctx.announceToSR === 'function' ? ctx.announceToSR : null;
      var onSafetyFlag = typeof ctx.onSafetyFlag === 'function' ? ctx.onSafetyFlag : null;
      var _baBand = ctx.gradeBand || 'middle';

      function getCat(id) {
        return (typeof id === 'string' && Object.prototype.hasOwnProperty.call(CAT_LABELS, id))
          ? CAT_LABELS[id]
          : { label: typeof id === 'string' ? id : 'Activity', icon: '◆', color: '#64748b' };
      }
      function safeActivities(raw) {
        return Array.isArray(raw) ? raw.filter(function(a) { return a && typeof a === 'object'; }) : [];
      }
      function clampRating(v, fallback) {
        var n = typeof v === 'number' ? v : (typeof v === 'string' && v.trim() !== '' ? Number(v) : NaN);
        return Number.isFinite(n) ? Math.max(0, Math.min(10, Math.round(n))) : fallback;
      }

      var rawBa = labToolData.behavioralActivation;
      var d = (rawBa && typeof rawBa === 'object' && !Array.isArray(rawBa)) ? rawBa : defaultState();
      function setBA(patchOrFn) {
        setLabToolData(function(prev) {
          var base = (prev && typeof prev === 'object' && !Array.isArray(prev)) ? prev : {};
          var prevRaw = base.behavioralActivation;
          var prior = (prevRaw && typeof prevRaw === 'object' && !Array.isArray(prevRaw)) ? prevRaw : defaultState();
          var patch = typeof patchOrFn === 'function' ? patchOrFn(prior) : patchOrFn;
          if (!patch || typeof patch !== 'object') return base;
          var next = Object.assign({}, prior, patch);
          next.lastUpdated = todayISO();
          return Object.assign({}, base, { behavioralActivation: next });
        });
      }
      function scanBaText(text) {
        var trimmed = String(text || '').trim();
        if (!trimmed) return false;
        var blocked = false;
        try {
          var sh = (typeof window === 'object' && window && window.SelHub) ? window.SelHub : null;
          if (sh && typeof sh.safeRehearseCheck === 'function') {
            var safety = sh.safeRehearseCheck(trimmed, { toolId: 'behavioralactivation', onSafetyFlag: onSafetyFlag });
            if (safety && safety.action === 'block') blocked = true;
          }
          if (!blocked && sh && typeof sh.scanForCrisis === 'function') {
            var scan = sh.scanForCrisis(trimmed);
            if (scan && (scan.triggered || scan.hasCrisis)) {
              blocked = true;
              if (onSafetyFlag) { try { onSafetyFlag({ toolId: 'behavioralactivation', tier: 3, snippet: trimmed.slice(0, 120) }); } catch (_) {} }
            }
          }
          if (!blocked && !(sh && (typeof sh.safeRehearseCheck === 'function' || typeof sh.scanForCrisis === 'function')) && _baLocalCrisisRe.test(trimmed)) {
            blocked = true;
            if (onSafetyFlag) { try { onSafetyFlag({ toolId: 'behavioralactivation', tier: 3, snippet: trimmed.slice(0, 120) }); } catch (_) {} }
          }
          if (blocked) {
            setBA({ _crisisTier: 3 });
            if (sh && typeof sh.showCrisisModal === 'function') {
              sh.showCrisisModal({ toolName: 'Behavioral Activation', contentSnippet: trimmed });
            }
            if (typeof addToast === 'function') addToast('Support resources are shown on this screen.', 'info');
            announceBA('Support resources are shown on this screen. Call or text 988 or text HOME to 741741.');
          }
        } catch (_) {}
        return blocked;
      }
      var VALID_VIEWS = ['home', 'plan', 'log', 'patterns', 'print', 'about'];
      var view = VALID_VIEWS.indexOf(d.view) !== -1 ? d.view : 'home';
      function goto(v) { setBA({ view: VALID_VIEWS.indexOf(v) !== -1 ? v : 'home' }); }
      function printNow() { try { if (typeof window === 'object' && window && typeof window.print === 'function') (window.SelHub && typeof window.SelHub.printCurrentPage === "function" ? window.SelHub.printCurrentPage() : window.print()); } catch (e) {} }
      function isImeComposing(e) {
        return !!(e && (e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || (e.nativeEvent && e.nativeEvent.keyCode === 229)));
      }
      function announceBA(msg) {
        if (typeof announceToSR === 'function') { try { announceToSR(msg); } catch (_) {} }
        try {
          var lr = ensureLiveRegion();
          if (!lr) return;
          lr.textContent = '';
          setTimeout(function() { try { lr.textContent = String(msg || ''); } catch (_) {} }, 30);
        } catch (_) {}
      }

      function header() {
        return h('div', { className: 'no-print', style: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12, flexWrap: 'wrap' } },
          h('div', { style: { flex: 1, minWidth: 260 } },
            h('h2', { style: { margin: 0, color: _beaFg('#86efac'), fontSize: 22, fontWeight: 900 } }, '📅 Behavioral Activation'),
            h('div', { style: { fontSize: 12, color: _beaFg('#94a3b8'), marginTop: 4, lineHeight: 1.5 } }, 'Action first; mood follows.')
          )
        );
      }

      function navTabs() {
        var tabs = [
          { id: 'home', label: 'Overview', icon: '📅' },
          { id: 'plan', label: 'Plan', icon: '➕' },
          { id: 'log', label: 'Log + rate', icon: '⭐' },
          { id: 'patterns', label: 'Patterns', icon: '📈' },
          { id: 'print', label: 'Print', icon: '🖨' },
          { id: 'about', label: 'About', icon: 'ℹ' }
        ];
        return h('div', { className: 'no-print', role: 'tablist', 'aria-label': __alloT('sel.behavioralactivation.a11y_behavioral_activation_sections', "Behavioral Activation sections"),
          style: { display: 'flex', gap: 6, marginBottom: 16, flexWrap: 'wrap' } },
          tabs.map(function(t, idx) {
            var active = view === t.id;
            return h('button', {
              id: 'ba-tab-' + t.id,
              key: t.id,
              type: 'button',
              onClick: function() { goto(t.id); },
              onKeyDown: function(ev) {
                if (isImeComposing(ev) || ev.ctrlKey || ev.metaKey || ev.altKey) return;
                var nextIdx = idx;
                if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') nextIdx = (idx + 1) % tabs.length;
                else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') nextIdx = (idx - 1 + tabs.length) % tabs.length;
                else if (ev.key === 'Home') nextIdx = 0;
                else if (ev.key === 'End') nextIdx = tabs.length - 1;
                else return;
                ev.preventDefault();
                goto(tabs[nextIdx].id);
                setTimeout(function() {
                  try {
                    if (typeof document === 'object' && document && typeof document.getElementById === 'function') {
                      var nextBtn = document.getElementById('ba-tab-' + tabs[nextIdx].id);
                      if (nextBtn && typeof nextBtn.focus === 'function') nextBtn.focus();
                    }
                  } catch (_) {}
                }, 0);
              },
              role: 'tab', 'aria-selected': active, 'aria-controls': 'ba-panel-' + t.id, tabIndex: active ? 0 : -1,
              style: { padding: '10px 14px', minHeight: 44, borderRadius: 8, border: '1px solid ' + (active ? _beaBd('#10b981') : '#334155'),
                background: active ? 'rgba(16,185,129,0.18)' : _beaBg('#1e293b'),
                color: active ? _beaFg('#a7f3d0') : _beaFg('#cbd5e1'), cursor: 'pointer', fontSize: 12, fontWeight: 700 } },
              t.icon + ' ' + t.label);
          })
        );
      }

      function softPointer() {
        return h('div', { className: 'no-print',
          style: { marginTop: 16, padding: '8px 12px', borderRadius: 8, background: 'rgba(15,23,42,0.5)', border: '1px solid #334155', fontSize: 11, color: _beaFg('#94a3b8'), lineHeight: 1.5, fontStyle: 'italic' }
        },
          'Behavioral Activation helps with low mood and mild-to-moderate depression. For severe depression, suicidal thoughts, or trauma, this is NOT enough on its own; bring it to a counselor, therapist, or call 988 (Suicide and Crisis Lifeline). Crisis Text Line: text HOME to 741741.'
        );
      }

      // ═══════════════════════════════════════════════════════════
      // HOME
      // ═══════════════════════════════════════════════════════════
      function renderHome() {
        var activities = safeActivities(d.plannedActivities);
        var planned = activities.filter(function(a) { return !a.done; }).length;
        var doneCount = activities.filter(function(a) { return a.done; }).length;
        var focused = activities.filter(function(a) { return !a.done && a.id === d.focusActivityId; })[0] || null;
        var focusedCat = focused ? getCat(focused.category) : null;
        var focusedEnergy = focused ? ENERGY_LEVELS.filter(function(item) { return item.id === focused.energy; })[0] : null;

        return h('div', null,
          h('div', { style: { padding: 18, borderRadius: 14, background: 'linear-gradient(135deg, rgba(16,185,129,0.16) 0%, rgba(15,23,42,0.4) 60%)', border: '1px solid rgba(16,185,129,0.4)', marginBottom: 14 } },
            h('div', { style: { fontSize: 22, fontWeight: 900, color: _beaFg('#a7f3d0'), marginBottom: 4 } }, 'Mood follows action.'),
            h('p', { style: { margin: 0, color: _beaFg('#cbd5e1'), fontSize: 13.5, lineHeight: 1.65 } },
              'When mood is low, the body does not want to do anything, and not doing anything makes mood drop further. That loop is what Behavioral Activation interrupts. The move: do small activities you do not feel like doing, rate them, and learn what actually lifts you.'
            )
          ),

          // Stats
          h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 8, marginBottom: 12 } },
            statCard('Planned', planned, '#3b82f6'),
            statCard('Done', doneCount, _beaFg('#22c55e')),
            statCard('Total tracked', activities.length, '#a855f7')
          ),

          // One clear next action
          h('div', { style: { padding: 14, borderRadius: 10, background: _beaBg('#0f172a'), borderTop: '1px solid #1e293b', borderRight: '1px solid #1e293b', borderBottom: '1px solid #1e293b', borderLeft: '3px solid #10b981', marginBottom: 10 } },
            h('div', { style: { fontSize: 11, color: _beaFg('#94a3b8'), fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.7, marginBottom: 6 } }, focused ? 'Your next doable action' : 'Find one doable next action'),
            focused ? h('div', { style: { display: 'flex', alignItems: 'center', gap: 9, padding: 10, borderRadius: 9, background: _beaBg('#1e293b'), borderLeft: '3px solid ' + focusedCat.color, marginBottom: 10 } },
              h('span', { 'aria-hidden': true, style: { fontSize: 20 } }, focusedCat.icon),
              h('div', { style: { flex: 1, minWidth: 0 } },
                h('div', { style: { color: _beaFg('#e2e8f0'), fontWeight: 800, fontSize: 14, lineHeight: 1.35 } }, focused.label),
                h('div', { style: { color: _beaFg('#94a3b8'), fontSize: 10, marginTop: 2 } }, focusedCat.label + (focusedEnergy ? ' · ' + focusedEnergy.label + ' match' : ''))
              )
            ) : h('div', { style: { fontSize: 11.5, color: _beaFg('#94a3b8'), marginBottom: 10, lineHeight: 1.55 } }, 'Check your available energy first. The tool will narrow the library to a few realistic options.'),
            h('div', { style: { display: 'flex', gap: 8, flexWrap: 'wrap' } },
              h('button', { type: 'button', onClick: function() { goto('plan'); }, 'aria-label': focused ? 'Open action — plan activities' : 'Check energy — plan activities',
                style: { padding: '10px 16px', minHeight: 44, borderRadius: 8, border: 'none', cursor: 'pointer', background: _beaBg(_beaSolid('#10b981')), color: _beaFg('#fff'), fontWeight: 800, fontSize: 13 } }, focused ? 'Open action →' : 'Check energy →')
            )
          ),

          activities.length > 0 ? h('div', { style: { padding: 14, borderRadius: 10, background: _beaBg('#0f172a'), borderTop: '1px solid #1e293b', borderRight: '1px solid #1e293b', borderBottom: '1px solid #1e293b', borderLeft: '3px solid #f59e0b', marginBottom: 10 } },
            h('div', { style: { fontSize: 13, fontWeight: 800, color: _beaFg('#fde68a'), marginBottom: 8 } }, '⭐ Log what you have done and how it went'),
            h('button', { type: 'button', onClick: function() { goto('log'); }, 'aria-label': __alloT('sel.behavioralactivation.a11y_log_rate_completed_activities', "Log + rate completed activities"),
              style: { padding: '10px 16px', minHeight: 44, borderRadius: 8, border: 'none', cursor: 'pointer', background: _beaBg('#b45309'), color: _beaFg('#fff'), fontWeight: 800, fontSize: 13 } }, '→ Log + rate')
          ) : null,

          doneCount >= 3 ? h('div', { style: { padding: 14, borderRadius: 10, background: _beaBg('#0f172a'), borderTop: '1px solid #1e293b', borderRight: '1px solid #1e293b', borderBottom: '1px solid #1e293b', borderLeft: '3px solid #a855f7', marginBottom: 10 } },
            h('div', { style: { fontSize: 13, fontWeight: 800, color: _beaFg('#e9d5ff'), marginBottom: 8 } }, '📈 You have enough data to see patterns'),
            h('button', { type: 'button', onClick: function() { goto('patterns'); }, 'aria-label': __alloT('sel.behavioralactivation.a11y_see_patterns', "See patterns"),
              style: { padding: '10px 16px', minHeight: 44, borderRadius: 8, border: 'none', cursor: 'pointer', background: _beaBg(_beaSolid('#a855f7')), color: _beaFg('#fff'), fontWeight: 800, fontSize: 13 } }, '→ See patterns')
          ) : null,

          softPointer()
        );
      }

      function statCard(label, value, color) {
        return h('div', { style: { padding: 10, borderRadius: 8, background: _beaBg('#0f172a'), borderTop: '1px solid #1e293b', borderRight: '1px solid #1e293b', borderBottom: '1px solid #1e293b', borderLeft: '3px solid ' + color } },
          h('div', { style: { fontSize: 10, color: _beaFg('#94a3b8'), fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5 } }, label),
          h('div', { style: { fontSize: 22, color: _beaFg(color), fontWeight: 900 } }, value)
        );
      }

      // ═══════════════════════════════════════════════════════════
      // PLAN — add new activities
      // ═══════════════════════════════════════════════════════════
      function renderPlan() {
        function addActivity(label, category, energy) {
          if (!label || !String(label).trim()) { if (typeof addToast === 'function') addToast('Add a few words first, then press the button again.', 'info'); return; }
          var trimmed = String(label).trim();
          if (scanBaText(trimmed)) return;
          var entry = { id: uid(), label: trimmed, category: category, day: todayISO(), done: false, energy: energy || d.energyLevel || null };
          setBA(function(prior) {
            return { plannedActivities: safeActivities(prior.plannedActivities).concat([entry]), focusActivityId: entry.id };
          });
          if (announceToSR) announceToSR('Activity added and set as your next action.');
        }
        function removeActivity(id) {
          setBA(function(prior) {
            var patch = { plannedActivities: safeActivities(prior.plannedActivities).filter(function(a) { return a.id !== id; }) };
            if (prior.focusActivityId === id) patch.focusActivityId = null;
            return patch;
          });
          if (announceToSR) announceToSR('Activity removed.');
        }

        var planned = safeActivities(d.plannedActivities).filter(function(a) { return !a.done; });
        var energy = ENERGY_LEVELS.filter(function(item) { return item.id === d.energyLevel; })[0] || null;
        var focused = planned.filter(function(a) { return a.id === d.focusActivityId; })[0] || null;
        var focusCat = focused ? getCat(focused.category) : null;
        var focusEnergy = focused ? ENERGY_LEVELS.filter(function(item) { return item.id === focused.energy; })[0] : null;

        function finishFocused() {
          if (!focused) return;
          var nx = safeActivities(d.plannedActivities).map(function(a) {
            return a.id === focused.id ? Object.assign({}, a, {
              done: true,
              mastery: clampRating(a.mastery, 5),
              pleasure: clampRating(a.pleasure, 5)
            }) : a;
          });
          setBA({ plannedActivities: nx, focusActivityId: null, view: 'log' });
          if (announceToSR) announceToSR('Action marked done. Recheck and rate how it went.');
        }

        function renderEnergyPath() {
          var steps = [
            { n: '1', label: 'Notice', value: energy ? energy.label : 'Check available energy', done: !!energy },
            { n: '2', label: 'Choose', value: focused ? focused.label : 'Pick one small action', done: !!focused },
            { n: '3', label: 'Recheck', value: focused ? 'Notice what changed afterward' : 'After the action', done: false }
          ];
          var matches = energy ? (ENERGY_STARTERS[energy.id] || []) : [];
          return h('div', { style: { marginBottom: 14 } },
            h('section', { 'aria-labelledby': 'ba-loop-title', style: { padding: 14, borderRadius: 14, background: _beaBg('#0f172a'), border: '1px solid ' + _beaBd('#334155'), marginBottom: 10 } },
              h('div', { id: 'ba-loop-title', style: { color: _beaFg('#94a3b8'), fontSize: 10.5, fontWeight: 900, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 9 } }, 'One-action loop'),
              h('div', { role: 'list', 'aria-label': __alloT('sel.behavioralactivation.a11y_behavioral_activation_action_loop', "Behavioral activation action loop"), style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(135px, 1fr))', gap: 7 } },
                steps.map(function(step) {
                  return h('div', { key: step.n, role: 'listitem', style: { minHeight: 76, padding: 9, borderRadius: 9, background: step.done ? 'rgba(16,185,129,0.12)' : _beaBg('#1e293b'), border: '1px solid ' + (step.done ? (_beaHC ? '#ffff00' : '#10b981') : _beaBd('#334155')) } },
                    h('div', { style: { color: step.done ? _beaFg('#a7f3d0') : _beaFg('#94a3b8'), fontSize: 10, fontWeight: 900, textTransform: 'uppercase', marginBottom: 5 } }, (step.done ? '✓ ' : step.n + '. ') + step.label),
                    h('div', { style: { color: _beaFg('#e2e8f0'), fontSize: 12, fontWeight: 750, lineHeight: 1.35 } }, step.value)
                  );
                })
              )
            ),
            h('section', { 'aria-labelledby': 'ba-energy-title', style: { padding: 14, borderRadius: 12, background: 'rgba(56,189,248,0.07)', border: '1px solid ' + (_beaHC ? '#ffff00' : 'rgba(56,189,248,0.32)'), marginBottom: 10 } },
              h('div', { id: 'ba-energy-title', style: { color: _beaFg('#bfdbfe'), fontSize: 14, fontWeight: 900, marginBottom: 3 } }, '1. What energy is actually available?'),
              h('div', { style: { color: _beaFg('#94a3b8'), fontSize: 11, lineHeight: 1.5, marginBottom: 9 } }, 'Choose the closest fit right now. This is a capacity check, not a score.'),
              h('div', { role: 'group', 'aria-label': __alloT('sel.behavioralactivation.a11y_available_energy', "Available energy"), style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(112px, 1fr))', gap: 7 } },
                ENERGY_LEVELS.map(function(item) {
                  var selected = d.energyLevel === item.id;
                  return h('button', { key: item.id, type: 'button', onClick: function() { setBA({ energyLevel: item.id }); if (announceToSR) announceToSR(item.label + ' energy selected.'); }, 'aria-pressed': selected,
                    style: { minHeight: 68, padding: 8, borderRadius: 9, cursor: 'pointer', textAlign: 'left', background: selected ? (_beaHC ? '#000' : item.color + '22') : _beaBg('#1e293b'), border: '2px solid ' + (selected ? (_beaHC ? '#ffff00' : item.color) : _beaBd('#334155')), color: _beaFg('#e2e8f0') } },
                    h('div', { style: { fontSize: 12, fontWeight: 900 } }, h('span', { 'aria-hidden': true, style: { color: selected ? (_beaHC ? '#ffff00' : item.color) : _beaFg('#94a3b8'), fontSize: 16, marginRight: 5 } }, item.icon), item.label),
                    h('div', { style: { color: _beaFg('#94a3b8'), fontSize: 10, marginTop: 4 } }, item.cue)
                  );
                })
              )
            ),
            energy && !focused ? h('section', { 'aria-labelledby': 'ba-match-title', style: { padding: 14, borderRadius: 12, background: _beaBg('#0f172a'), borderLeft: '3px solid ' + energy.color, borderTop: '1px solid ' + _beaBd('#334155'), borderRight: '1px solid ' + _beaBd('#334155'), borderBottom: '1px solid ' + _beaBd('#334155'), marginBottom: 10 } },
              h('div', { id: 'ba-match-title', style: { color: _beaFg('#e2e8f0'), fontSize: 14, fontWeight: 900, marginBottom: 3 } }, '2. Choose one ' + energy.cue.toLowerCase() + ' action'),
              h('div', { style: { color: _beaFg('#94a3b8'), fontSize: 11, marginBottom: 9 } }, 'One matched idea per category. Choose only one for now.'),
              h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 7 } }, matches.map(function(s) {
                var cat = CAT_LABELS[s.category];
                return h('button', { key: s.category, type: 'button', onClick: function() { addActivity(s.label, s.category, energy.id); }, 'aria-label': 'Choose ' + s.label,
                  style: { minHeight: 64, padding: 9, borderRadius: 9, cursor: 'pointer', textAlign: 'left', background: _beaBg('#1e293b'), borderLeft: '3px solid ' + cat.color, borderTop: '1px solid ' + _beaBd('#334155'), borderRight: '1px solid ' + _beaBd('#334155'), borderBottom: '1px solid ' + _beaBd('#334155'), color: _beaFg('#e2e8f0') } },
                  h('div', { style: { color: _beaFg(cat.color), fontSize: 9.5, fontWeight: 900, textTransform: 'uppercase', marginBottom: 4 } }, cat.icon + ' ' + cat.label),
                  h('div', { style: { fontSize: 12, fontWeight: 750, lineHeight: 1.35 } }, s.label)
                );
              }))
            ) : null,
            focused ? h('section', { 'aria-labelledby': 'ba-next-title', style: { padding: 15, borderRadius: 13, background: 'linear-gradient(135deg, rgba(16,185,129,0.18), rgba(59,130,246,0.08))', border: '2px solid ' + (_beaHC ? '#ffff00' : '#10b981') } },
              h('div', { id: 'ba-next-title', style: { color: _beaFg('#a7f3d0'), fontSize: 10, fontWeight: 900, textTransform: 'uppercase', letterSpacing: 0.7, marginBottom: 6 } }, '2. Your next action'),
              h('div', { style: { display: 'flex', gap: 9, alignItems: 'center', marginBottom: 11 } }, h('span', { 'aria-hidden': true, style: { fontSize: 25 } }, focusCat.icon), h('div', null,
                h('div', { style: { color: _beaFg('#e2e8f0'), fontSize: 17, fontWeight: 900, lineHeight: 1.3 } }, focused.label),
                h('div', { style: { color: _beaFg('#94a3b8'), fontSize: 10, marginTop: 3 } }, focusCat.label + (focusEnergy ? ' · ' + focusEnergy.label + ' match' : ''))
              )),
              h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 7 } },
                h('button', { type: 'button', onClick: finishFocused, style: { padding: '10px 14px', minHeight: 44, borderRadius: 8, border: 'none', cursor: 'pointer', background: _beaBg(_beaSolid('#10b981')), color: _beaFg('#fff'), fontSize: 12, fontWeight: 900 } }, 'I did this — recheck →'),
                h('button', { type: 'button', onClick: function() { setBA({ focusActivityId: null }); }, style: { padding: '10px 12px', minHeight: 44, borderRadius: 8, border: '1px solid ' + _beaBd('#475569'), cursor: 'pointer', background: 'transparent', color: _beaFg('#cbd5e1'), fontSize: 11, fontWeight: 750 } }, 'Choose another')
              )
            ) : null
          );
        }

        return h('div', null,
          renderEnergyPath(),
          h('div', { style: { padding: 12, borderRadius: 10, background: 'rgba(16,185,129,0.08)', borderTop: '1px solid rgba(16,185,129,0.3)', borderRight: '1px solid rgba(16,185,129,0.3)', borderBottom: '1px solid rgba(16,185,129,0.3)', borderLeft: '3px solid #10b981', marginBottom: 14, fontSize: 12.5, color: _beaFg('#a7f3d0'), lineHeight: 1.65 } },
            h('strong', null, 'Build variety over time. '),
            'One action is enough for this check-in. When you want more options, open a category in the full library below.'
          ),

          // Currently planned
          planned.length > 0 ? h('details', { style: { padding: 12, borderRadius: 10, background: _beaBg('#0f172a'), border: '1px solid ' + _beaBd('#334155'), marginBottom: 14 } },
            h('summary', { style: { cursor: 'pointer', fontSize: 12, color: _beaFg('#cbd5e1'), fontWeight: 850, marginBottom: 8, minHeight: 44, display: 'flex', alignItems: 'center' } }, 'Saved plan (' + planned.length + ')'),
            planned.map(function(a) {
              var cat = getCat(a.category);
              return h('div', { key: a.id, style: { display: 'flex', alignItems: 'center', gap: 8, padding: 8, borderRadius: 6, background: _beaBg('#1e293b'), marginBottom: 4, borderLeft: '3px solid ' + cat.color } },
                h('span', { 'aria-hidden': 'true', style: { fontSize: 16 } }, cat.icon),
                h('span', { style: { flex: 1, fontSize: 13, color: _beaFg('#e2e8f0') } }, a.label),
                h('button', { type: 'button', onClick: function() { setBA({ focusActivityId: a.id }); announceBA('Next action selected.'); }, 'aria-label': 'Set ' + a.label + ' as next action', 'aria-pressed': d.focusActivityId === a.id,
                  style: { background: d.focusActivityId === a.id ? 'rgba(16,185,129,0.18)' : 'transparent', border: '1px solid ' + (d.focusActivityId === a.id ? '#10b981' : _beaBd('#475569')), color: d.focusActivityId === a.id ? _beaFg('#a7f3d0') : _beaFg('#94a3b8'), borderRadius: 6, padding: '8px 12px', minHeight: 44, cursor: 'pointer', fontSize: 11, fontWeight: 800 } }, d.focusActivityId === a.id ? 'Next' : 'Make next'),
                h('button', { type: 'button', onClick: function() { removeActivity(a.id); }, 'aria-label': 'Remove ' + a.label,
                  style: { background: 'transparent', border: '1px solid #475569', color: _beaFg('#94a3b8'), borderRadius: 6, padding: '8px 10px', minWidth: 44, minHeight: 44, cursor: 'pointer', fontSize: 12 } }, '✕')
              );
            })
          ) : null,

          // Categories with starters
          Object.keys(ACTIVITY_STARTERS).map(function(catId) {
            var cat = CAT_LABELS[catId];
            var inputId = 'ba-input-' + catId;
            function submit() {
              if (typeof document !== 'object' || !document || typeof document.getElementById !== 'function') return;
              var el = document.getElementById(inputId);
              if (!el || !el.value.trim()) { if (typeof addToast === 'function') addToast('Add a few words first, then press the button again.', 'info'); return; }
              addActivity(el.value, catId);
              el.value = '';
            }
            return h('details', { key: catId, style: { padding: 14, borderRadius: 10, background: _beaBg('#0f172a'), borderTop: '1px solid ' + _beaBd('#334155'), borderRight: '1px solid ' + _beaBd('#334155'), borderBottom: '1px solid ' + _beaBd('#334155'), borderLeft: '3px solid ' + cat.color, marginBottom: 10 } },
              h('summary', { style: { display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', marginBottom: 8, minHeight: 44 } },
                h('span', { 'aria-hidden': 'true', style: { fontSize: 22 } }, cat.icon),
                h('span', { style: { fontSize: 14, fontWeight: 800, color: _beaFg(cat.color) } }, cat.label),
                h('span', { style: { marginLeft: 'auto', color: _beaFg('#94a3b8'), fontSize: 10 } }, 'Open options')
              ),
              h('div', { style: { display: 'flex', gap: 6, marginBottom: 8, flexWrap: 'wrap' } },
                h('label', { htmlFor: inputId, className: 'sr-only', style: { position: 'absolute', width: 1, height: 1, padding: 0, margin: -1, overflow: 'hidden', clip: 'rect(0,0,0,0)', border: 0 } }, 'Add ' + cat.label + ' activity'),
                h('input', { id: inputId, type: 'text', placeholder: 'Add a small ' + cat.label.toLowerCase() + ' activity...',
                  onBlur: function(e) { scanBaText(e.target.value); },
                  onKeyDown: function(e) {
                    if (isImeComposing(e)) return;
                    if (e.key === 'Enter') { e.preventDefault(); submit(); }
                    else if (e.key === 'Escape' && e.currentTarget && e.currentTarget.value) { e.preventDefault(); e.currentTarget.value = ''; }
                  },
                  style: { flex: 1, minWidth: 180, minHeight: 44, padding: 8, borderRadius: 6, border: '1px solid #334155', background: _beaBg('#1e293b'), color: _beaFg('#e2e8f0'), fontSize: 13 } }),
                h('button', { type: 'button', onClick: submit, 'aria-label': 'Add ' + cat.label + ' activity',
                  style: { padding: '10px 16px', minHeight: 44, borderRadius: 6, border: _beaHC ? '1px solid #ffff00' : 'none', cursor: 'pointer', background: _beaSolid(cat.color), color: _beaFg('#fff'), fontWeight: 700, fontSize: 12 } }, '+ Add')
              ),
              h('details', null,
                h('summary', { style: { cursor: 'pointer', fontSize: 11, color: _beaFg('#94a3b8'), minHeight: 44, display: 'flex', alignItems: 'center' } }, 'Need ideas? Tap a starter'),
                h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 } },
                  ACTIVITY_STARTERS[catId].map(function(s, si) {
                    return h('button', { key: si, type: 'button', onClick: function() { addActivity(s, catId); }, 'aria-label': 'Add starter: ' + s,
                      style: { padding: '8px 12px', minHeight: 44, borderRadius: 22, border: '1px solid ' + cat.color + '66', background: 'rgba(15,23,42,0.6)', color: _beaFg('#cbd5e1'), cursor: 'pointer', fontSize: 12 } }, '+ ' + s);
                  })
                )
              )
            );
          }),

          softPointer()
        );
      }

      // ═══════════════════════════════════════════════════════════
      // LOG — mark done + rate mastery/pleasure
      // ═══════════════════════════════════════════════════════════
      function renderLog() {
        var activities = safeActivities(d.plannedActivities);
        if (activities.length === 0) {
          return h('div', null,
            h('div', { style: { padding: 20, borderRadius: 12, background: _beaBg('#0f172a'), border: '1px solid #1e293b', textAlign: 'center' } },
              h('div', { 'aria-hidden': 'true', style: { fontSize: 36, marginBottom: 8 } }, '➕'),
              h('div', { style: { color: _beaFg('#cbd5e1'), fontSize: 14, marginBottom: 4 } }, 'No activities planned yet'),
              h('button', { type: 'button', onClick: function() { goto('plan'); }, 'aria-label': __alloT('sel.behavioralactivation.a11y_plan_activities', "Plan activities"),
                style: { marginTop: 12, padding: '10px 16px', minHeight: 44, borderRadius: 8, border: '1px solid #10b981', background: 'rgba(16,185,129,0.18)', color: _beaFg('#a7f3d0'), cursor: 'pointer', fontWeight: 700, fontSize: 13 } }, '→ Plan activities')
            )
          );
        }

        function update(id, patch) {
          setBA(function(prior) {
            var nx = safeActivities(prior.plannedActivities).map(function(a) { return a.id === id ? Object.assign({}, a, patch) : a; });
            return { plannedActivities: nx };
          });
        }

        return h('div', null,
          h('div', { style: { padding: 12, borderRadius: 10, background: 'rgba(245,158,11,0.08)', borderTop: '1px solid rgba(245,158,11,0.3)', borderRight: '1px solid rgba(245,158,11,0.3)', borderBottom: '1px solid rgba(245,158,11,0.3)', borderLeft: '3px solid #f59e0b', marginBottom: 14, fontSize: 12.5, color: _beaFg('#fde68a'), lineHeight: 1.65 } },
            h('strong', null, '⭐ Rate each activity after you do it. '),
            'Mastery: 0-10, how competent did doing it make you feel? Pleasure: 0-10, how much did you enjoy it? Both matter; activities can score high on one and low on the other.'
          ),

          activities.map(function(a) {
            var cat = getCat(a.category);
            var masteryVal = clampRating(a.mastery, 5);
            var pleasureVal = clampRating(a.pleasure, 5);
            return h('div', { key: a.id, style: { padding: 12, borderRadius: 10, background: _beaBg('#0f172a'), borderTop: '1px solid #1e293b', borderRight: '1px solid #1e293b', borderBottom: '1px solid #1e293b', borderLeft: '3px solid ' + cat.color, marginBottom: 8 } },
              h('div', { style: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, flexWrap: 'wrap' } },
                h('span', { 'aria-hidden': 'true', style: { fontSize: 18 } }, cat.icon),
                h('span', { style: { flex: 1, minWidth: 180, fontSize: 13, color: _beaFg('#e2e8f0'), fontWeight: 700 } }, a.label),
                h('button', { type: 'button', onClick: function() {
                    var nextDone = !a.done;
                    var patch = { done: nextDone };
                    if (nextDone) {
                      if (a.mastery === undefined) patch.mastery = 5;
                      if (a.pleasure === undefined) patch.pleasure = 5;
                    }
                    update(a.id, patch);
                    announceBA(a.label + (nextDone ? ' marked done.' : ' marked not done.'));
                  }, 'aria-label': a.done ? 'Done — mark ' + a.label + ' not done' : 'Not done — mark ' + a.label + ' done', 'aria-pressed': a.done,
                  style: { padding: '8px 14px', minHeight: 44, borderRadius: 6, border: '1px solid ' + (a.done ? (_beaHC ? '#ffff00' : '#15803d') : _beaFg('#475569')), background: a.done ? (_beaHC ? '#000000' : '#15803d') : 'transparent', color: a.done ? (_beaHC ? '#ffff00' : '#ffffff') : _beaFg('#94a3b8'), cursor: 'pointer', fontSize: 12, fontWeight: 700 } }, a.done ? '✓ Done' : '○ Not done')
              ),
              a.done ? h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 8 } },
                h('div', null,
                  h('label', { htmlFor: 'ba-mastery-' + a.id, style: { display: 'block', fontSize: 10, color: _beaFg('#94a3b8'), fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 2 } }, 'Mastery: ' + masteryVal + '/10'),
                  h('input', { id: 'ba-mastery-' + a.id, type: 'range', min: 0, max: 10, value: masteryVal,
                    onChange: function(e) { update(a.id, { mastery: clampRating(e.target.value, masteryVal) }); },
                    style: { width: '100%', minHeight: 44 }, 'aria-label': 'Mastery rating for ' + (a.label || 'activity'), 'aria-valuetext': masteryVal + ' out of 10' })
                ),
                h('div', null,
                  h('label', { htmlFor: 'ba-pleasure-' + a.id, style: { display: 'block', fontSize: 10, color: _beaFg('#94a3b8'), fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 2 } }, 'Pleasure: ' + pleasureVal + '/10'),
                  h('input', { id: 'ba-pleasure-' + a.id, type: 'range', min: 0, max: 10, value: pleasureVal,
                    onChange: function(e) { update(a.id, { pleasure: clampRating(e.target.value, pleasureVal) }); },
                    style: { width: '100%', minHeight: 44 }, 'aria-label': 'Pleasure rating for ' + (a.label || 'activity'), 'aria-valuetext': pleasureVal + ' out of 10' })
                )
              ) : null
            );
          }),

          softPointer()
        );
      }

      // ═══════════════════════════════════════════════════════════
      // PATTERNS — what is lifting you, what is depleting you
      // ═══════════════════════════════════════════════════════════
      function renderPatterns() {
        var doneActs = safeActivities(d.plannedActivities).filter(function(a) {
          return a.done && clampRating(a.mastery, null) !== null && clampRating(a.pleasure, null) !== null;
        }).map(function(a) {
          return Object.assign({}, a, { mastery: clampRating(a.mastery, 0), pleasure: clampRating(a.pleasure, 0) });
        });
        if (doneActs.length < 3) {
          return h('div', null,
            h('div', { style: { padding: 20, borderRadius: 12, background: _beaBg('#0f172a'), border: '1px solid #1e293b', textAlign: 'center' } },
              h('div', { 'aria-hidden': 'true', style: { fontSize: 36, marginBottom: 8 } }, '📈'),
              h('div', { style: { color: _beaFg('#cbd5e1'), fontSize: 14, marginBottom: 4 } }, 'Need more rated activities'),
              h('div', { style: { color: _beaFg('#94a3b8'), fontSize: 12 } }, 'Complete and rate at least 3 activities to see patterns.'),
              h('button', { type: 'button', onClick: function() { goto('log'); }, 'aria-label': __alloT('sel.behavioralactivation.a11y_log_rate', "Log + rate"),
                style: { marginTop: 12, padding: '10px 16px', minHeight: 44, borderRadius: 8, border: '1px solid #f59e0b', background: 'rgba(245,158,11,0.18)', color: _beaFg('#fde68a'), cursor: 'pointer', fontWeight: 700, fontSize: 13 } }, '→ Log + rate')
            )
          );
        }

        var sortedByMastery = doneActs.slice().sort(function(a, b) { return b.mastery - a.mastery; });
        var sortedByPleasure = doneActs.slice().sort(function(a, b) { return b.pleasure - a.pleasure; });
        var sortedByBoth = doneActs.slice().sort(function(a, b) { return (b.mastery + b.pleasure) - (a.mastery + a.pleasure); });

        // Category averages
        var byCat = Object.create(null);
        doneActs.forEach(function(a) {
          var key = (typeof a.category === 'string' && a.category && a.category !== '__proto__' && a.category !== 'constructor' && a.category !== 'prototype') ? a.category : 'other';
          if (!byCat[key]) byCat[key] = { mastery: [], pleasure: [] };
          byCat[key].mastery.push(a.mastery);
          byCat[key].pleasure.push(a.pleasure);
        });

        function avg(arr) { return arr.length ? arr.reduce(function(s, n) { return s + n; }, 0) / arr.length : 0; }

        return h('div', null,
          h('div', { style: { padding: 14, borderRadius: 10, background: 'rgba(168,85,247,0.08)', borderTop: '1px solid rgba(168,85,247,0.3)', borderRight: '1px solid rgba(168,85,247,0.3)', borderBottom: '1px solid rgba(168,85,247,0.3)', borderLeft: '3px solid #a855f7', marginBottom: 14, fontSize: 13, color: _beaFg('#e9d5ff'), lineHeight: 1.65 } },
            h('strong', null, '📈 Pattern reading: '),
            'You have rated ', doneActs.length, ' activities. Below: which lifted you most (high mastery + pleasure), which were depleting, and which categories are doing the work.'
          ),

          // Top combined activities
          h('div', { style: { padding: 12, borderRadius: 10, background: _beaBg('#0f172a'), borderTop: '1px solid #1e293b', borderRight: '1px solid #1e293b', borderBottom: '1px solid #1e293b', borderLeft: '3px solid #22c55e', marginBottom: 10 } },
            h('div', { style: { fontSize: 12, fontWeight: 800, color: _beaFg('#bbf7d0'), marginBottom: 8 } }, '🌟 Most lifting (mastery + pleasure combined)'),
            sortedByBoth.slice(0, 3).map(function(a, i) {
              var cat = getCat(a.category);
              return h('div', { key: a.id || i, style: { fontSize: 13, color: _beaFg('#e2e8f0'), marginBottom: 3 } }, cat.icon + ' ' + a.label + ' · ', h('strong', { style: { color: _beaFg('#22c55e') } }, 'M:' + a.mastery + ' P:' + a.pleasure));
            })
          ),

          // Lowest (which to do less of)
          sortedByBoth.length > 3 ? h('div', { style: { padding: 12, borderRadius: 10, background: _beaBg('#0f172a'), borderTop: '1px solid #1e293b', borderRight: '1px solid #1e293b', borderBottom: '1px solid #1e293b', borderLeft: '3px solid #ef4444', marginBottom: 10 } },
            h('div', { style: { fontSize: 12, fontWeight: 800, color: _beaFg('#fecaca'), marginBottom: 8 } }, '⚠ Least lifting'),
            h('div', { style: { fontSize: 11, color: _beaFg('#94a3b8'), marginBottom: 6, fontStyle: 'italic' } }, 'Activities that scored lowest. Worth asking: are these doing depleting work that you cannot drop, or could you shift?'),
            sortedByBoth.slice(-3).reverse().map(function(a, i) {
              var cat = getCat(a.category);
              return h('div', { key: a.id || i, style: { fontSize: 13, color: _beaFg('#e2e8f0'), marginBottom: 3 } }, cat.icon + ' ' + a.label + ' · ', h('strong', { style: { color: _beaFg('#ef4444') } }, 'M:' + a.mastery + ' P:' + a.pleasure));
            })
          ) : null,

          // By category
          h('div', { style: { padding: 12, borderRadius: 10, background: _beaBg('#0f172a'), borderTop: '1px solid #1e293b', borderRight: '1px solid #1e293b', borderBottom: '1px solid #1e293b', borderLeft: '3px solid #3b82f6', marginBottom: 10 } },
            h('div', { style: { fontSize: 12, fontWeight: 800, color: _beaFg('#bfdbfe'), marginBottom: 8 } }, '📊 By category average'),
            Object.keys(byCat).map(function(catId) {
              var cat = Object.prototype.hasOwnProperty.call(CAT_LABELS, catId) ? CAT_LABELS[catId] : null;
              var m = avg(byCat[catId].mastery).toFixed(1);
              var p = avg(byCat[catId].pleasure).toFixed(1);
              return h('div', { key: catId, style: { display: 'flex', alignItems: 'center', gap: 8, padding: '4px 0' } },
                h('span', { style: { fontSize: 16 } }, cat ? cat.icon : '◆'),
                h('span', { style: { flex: 1, fontSize: 13, color: _beaFg('#e2e8f0'), fontWeight: 700 } }, cat ? cat.label : catId),
                h('span', { style: { fontSize: 12, color: _beaFg('#cbd5e1') } }, 'Mastery: ' + m + '  ·  Pleasure: ' + p),
                h('span', { style: { fontSize: 10, color: _beaFg('#94a3b8'), minWidth: 50, textAlign: 'right' } }, '(' + byCat[catId].mastery.length + ' rated)')
              );
            })
          ),

          h('div', { style: { padding: 12, borderRadius: 10, background: 'rgba(34,197,94,0.10)', borderTop: '1px solid rgba(34,197,94,0.3)', borderRight: '1px solid rgba(34,197,94,0.3)', borderBottom: '1px solid rgba(34,197,94,0.3)', borderLeft: '3px solid #22c55e', fontSize: 12.5, color: _beaFg('#bbf7d0'), lineHeight: 1.65 } },
            h('strong', null, '💡 The BA insight: '),
            'Most people discover they have been doing a lot of one category and very little of another. Often the thin category is the one that would actually lift their mood. The next move: in your next planning round, weight toward the thin categories.'
          ),

          softPointer()
        );
      }

      // ═══════════════════════════════════════════════════════════
      // PRINT
      // ═══════════════════════════════════════════════════════════
      function renderPrintView() {
        var acts = safeActivities(d.plannedActivities);
        return h('div', null,
          h('div', { className: 'no-print', style: { display: 'flex', gap: 10, marginBottom: 14, flexWrap: 'wrap', padding: 12, background: 'rgba(16,185,129,0.10)', borderRadius: 8, border: '1px solid rgba(16,185,129,0.3)' } },
            h('div', { style: { flex: 1, minWidth: 200, fontSize: 12.5, color: _beaFg('#a7f3d0'), lineHeight: 1.55 } },
              h('strong', null, '🖨 Print preview. '),
              'Use your browser\'s print dialog to print or save as PDF.'),
            h('button', { type: 'button', onClick: printNow, style: { padding: '10px 18px', minHeight: 44, borderRadius: 8, border: _beaHC ? '1px solid #ffff00' : 'none', cursor: 'pointer', background: _beaHC ? '#000000' : 'linear-gradient(135deg, #065f46 0%, #047857 100%)', color: _beaFg('#fff'), fontWeight: 800, fontSize: 13 } }, '🖨 Print / Save as PDF'),
            h('button', { type: 'button', onClick: function() { goto('home'); }, 'aria-label': __alloT('sel.behavioralactivation.a11y_back', "Back"),
              style: { padding: '10px 18px', minHeight: 44, borderRadius: 8, border: '1px solid #475569', background: _beaBg('#1e293b'), color: _beaFg('#cbd5e1'), cursor: 'pointer', fontWeight: 700, fontSize: 13 } }, '← Back')
          ),

          h('div', {
            id: 'ba-print-region',
            style: { maxWidth: 760, margin: '0 auto', padding: 32, background: _beaBg('#fff'), color: _beaFg('#0f172a'), borderRadius: 8, border: '1px solid #cbd5e1', fontFamily: '"Helvetica Neue", Arial, sans-serif' }
          },
            h('style', null,
              '@media print { body * { visibility: hidden !important; } ' +
              '#ba-print-region, #ba-print-region * { visibility: visible !important; } ' +
              '#ba-print-region { position: absolute; left: 0; top: 0; width: 100%; background: #ffffff !important; color: #0f172a !important; box-shadow: none !important; border: none !important; padding: 0 !important; } ' +
              '#ba-print-region * { background: transparent !important; color: #0f172a !important; border-color: #888 !important; } ' +
              '.no-print { display: none !important; } ' +
              '@page { margin: 0.5in; } }'
            ),

            h('div', { style: { paddingBottom: 14, marginBottom: 20, borderBottom: '3px solid #059669' } },
              h('div', { style: { fontSize: 10, color: _beaFg('#64748b'), textTransform: 'uppercase', letterSpacing: 1, fontWeight: 700, marginBottom: 2 } }, 'Behavioral Activation · Activity Log'),
              h('h1', { style: { margin: 0, fontSize: 22, fontWeight: 900 } }, 'My activities'),
              d.lastUpdated ? h('div', { style: { fontSize: 12, color: _beaFg('#475569'), marginTop: 4 } }, 'Updated ' + d.lastUpdated) : null
            ),

            Object.keys(CAT_LABELS).map(function(catId) {
              var cat = CAT_LABELS[catId];
              var inCat = acts.filter(function(a) { return a.category === catId; });
              if (inCat.length === 0) return null;
              return h('div', { key: catId, style: { marginBottom: 14, pageBreakInside: 'avoid' } },
                h('div', { style: { display: 'flex', alignItems: 'center', gap: 8, padding: '6px 12px', borderRadius: 4, marginBottom: 6, background: _beaSolid(cat.color), border: _beaHC ? '1px solid #ffff00' : 'none', color: _beaFg('#fff') } },
                  h('span', { style: { fontSize: 16 } }, cat.icon),
                  h('span', { style: { fontSize: 13, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.5 } }, cat.label)
                ),
                h('ul', { style: { margin: 0, padding: '0 0 0 24px', color: _beaFg('#0f172a'), fontSize: 12.5, lineHeight: 1.7 } },
                  inCat.map(function(a) {
                    var ratings = (a.done && (a.mastery !== undefined || a.pleasure !== undefined)) ? '  (Mastery ' + (a.mastery !== undefined ? a.mastery : '–') + ' / Pleasure ' + (a.pleasure !== undefined ? a.pleasure : '–') + ')' : '';
                    return h('li', { key: a.id }, (a.done ? '✓ ' : '☐ ') + a.label + ratings);
                  })
                )
              );
            }),

            h('div', { style: { marginTop: 20, paddingTop: 12, borderTop: '1px solid #cbd5e1', fontSize: 9, color: _beaFg('#475569'), textAlign: 'center', lineHeight: 1.5 } },
              'Behavioral Activation from Lewinsohn (1974), Jacobson et al. (1996), and Martell et al. (2010). ',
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
          (typeof window === 'object' && window && window.SelHubStandards && typeof window.SelHubStandards.render === 'function' ? window.SelHubStandards.render('behavioralActivation', h, ctx) : null),

          h('div', { style: { padding: 16, borderRadius: 12, background: _beaBg('#0f172a'), border: '1px solid #1e293b', marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _beaFg('#86efac'), fontSize: 16 } }, 'What Behavioral Activation is'),
            h('p', { style: { margin: '0 0 10px', color: _beaFg('#e2e8f0'), fontSize: 13.5, lineHeight: 1.7 } },
              'The core observation behind Behavioral Activation: when mood drops, activity drops; when activity drops, mood drops further. The body says "I do not feel like doing anything," but doing nothing is what keeps the mood down. BA interrupts the loop by doing small activities deliberately, BEFORE mood has lifted, and noticing which ones actually help.'
            ),
            h('p', { style: { margin: 0, color: _beaFg('#e2e8f0'), fontSize: 13.5, lineHeight: 1.7 } },
              'The two ratings BA uses are deliberate. Mastery captures "did I feel competent doing this?" (which lifts mood by reducing learned helplessness). Pleasure captures "did I enjoy this?" (which lifts mood by reintroducing reward). Both matter; activities can score high on one and low on the other. Over a few weeks of tracking, students discover what actually lifts them, which is often surprising.'
            )
          ),

          h('div', { style: { padding: 16, borderRadius: 12, background: _beaBg('#0f172a'), border: '1px solid #1e293b', marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _beaFg('#86efac'), fontSize: 16 } }, 'Where BA comes from'),
            h('p', { style: { margin: 0, color: _beaFg('#cbd5e1'), fontSize: 13, lineHeight: 1.7 } },
              'Behavioral Activation was developed by Peter Lewinsohn in the 1970s as a behavioral model of depression. Neil Jacobson and colleagues in the 1990s reformulated it and ran a landmark dismantling study (1996) that found BA alone was as effective as full Cognitive Behavioral Therapy for depression. Christopher Martell, Sona Dimidjian, and others further developed it as a freestanding treatment. BA is now one of the most evidence-supported treatments for depression, particularly for adolescents and adults where motivation is low and pure cognitive work feels too abstract.'
            )
          ),

          h('div', { style: { padding: 16, borderRadius: 12, background: _beaBg('#0f172a'), border: '1px solid #1e293b', marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _beaFg('#86efac'), fontSize: 16 } }, '📚 Sources and learn more'),
            h('div', { style: { fontSize: 12, color: _beaFg('#94a3b8'), marginBottom: 10, lineHeight: 1.55 } }, 'Authoritative resources for BA.'),
            sourceCard('Lewinsohn, P. M. (1974)', '"A behavioral approach to depression," in The Psychology of Depression: Contemporary Theory and Research', 'The original BA hypothesis: depression follows from a decrease in response-contingent positive reinforcement.', null),
            sourceCard('Jacobson, N. S. et al. (1996)', '"A component analysis of cognitive-behavioral treatment for depression," Journal of Consulting and Clinical Psychology, 64(2), 295-304', 'The landmark dismantling study showing BA alone was as effective as full CBT.', null),
            sourceCard('Martell, C. R., Dimidjian, S., and Herman-Dunn, R. (2010)', 'Behavioral Activation for Depression: A Clinician\'s Guide, Guilford Press', 'The standard clinical manual for BA. Widely used in training.', null),
            sourceCard('Dimidjian, S. et al. (2011)', '"The Origins and Current Status of Behavioral Activation Treatments for Depression," Annual Review of Clinical Psychology, 7, 1-38', 'Open-access review of BA outcomes and current practice.', null)
          ),

          h('div', { style: { padding: 16, borderRadius: 12, background: 'rgba(245,158,11,0.08)', borderTop: '1px solid rgba(245,158,11,0.3)', borderRight: '1px solid rgba(245,158,11,0.3)', borderBottom: '1px solid rgba(245,158,11,0.3)', borderLeft: '3px solid #f59e0b', marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _beaFg('#fcd34d'), fontSize: 15 } }, '⚖️ Honest limits'),
            h('ul', { style: { margin: 0, padding: '0 0 0 20px', color: _beaFg('#fde68a'), fontSize: 13, lineHeight: 1.75 } },
              h('li', null, 'BA is for low mood and mild-to-moderate depression. For severe depression, suicidality, or trauma, BA is part of a treatment plan, not a standalone fix. A counselor or therapist is needed.'),
              h('li', null, 'The "just do small things" framing can land hard for students who are exhausted, overwhelmed, or in genuinely hard circumstances. BA does not say "your problems are not real"; it says "doing nothing makes them feel bigger, and small action can interrupt that."'),
              h('li', null, 'Activities chosen should be actually doable. A list of "go to the gym" you never do is worse than a list of "walk for 10 minutes" you actually do.'),
              h('li', null, 'BA presumes some baseline of resources and safety. A student who has no quiet space, no autonomy over their schedule, or basic-needs insecurity cannot do BA the way the manual describes. The structural barriers matter; do not let BA imply that mood is a personal failure.'),
              h('li', null, 'Some students discover their highest-mastery activities are ones they have been told are not real "activities" (gaming, fan creative work, certain crafts). Those count. The data is what the data is.')
            )
          ),

          h('div', { style: { padding: 12, borderRadius: 10, background: 'rgba(16,185,129,0.10)', borderTop: '1px solid rgba(16,185,129,0.3)', borderRight: '1px solid rgba(16,185,129,0.3)', borderBottom: '1px solid rgba(16,185,129,0.3)', borderLeft: '3px solid #10b981', fontSize: 12.5, color: _beaFg('#a7f3d0'), lineHeight: 1.6 } },
            h('strong', null, '📝 Notes for educators: '),
            'BA works well as a 4-week individual project, often paired with a counselor or therapist. For Crew, a lighter version: each student picks one small activity from each of the 5 categories, does them across the week, reports back what was surprising. Pair with the Wheel of Life and Window of Tolerance tools for richer self-tracking.'
          ),

          softPointer()
        );
      }

      function sourceCard(authorYear, title, blurb, url) {
        return h('div', { style: { padding: 10, borderRadius: 8, background: _beaBg('#1e293b'), border: '1px solid #334155', marginBottom: 8 } },
          h('div', { style: { fontSize: 11, color: _beaFg('#86efac'), fontWeight: 700, marginBottom: 2 } }, authorYear),
          url
            ? h('a', { href: url, target: '_blank', rel: 'noopener noreferrer',
                style: { fontSize: 13, color: _beaFg('#a7f3d0'), fontWeight: 700, textDecoration: 'underline', display: 'inline-flex', alignItems: 'center', minHeight: 44, marginBottom: 4 } }, title + ' ↗')
            : h('div', { style: { fontSize: 13, color: _beaFg('#a7f3d0'), fontWeight: 700, marginBottom: 4 } }, title),
          h('div', { style: { fontSize: 12, color: _beaFg('#cbd5e1'), lineHeight: 1.55 } }, blurb)
        );
      }

      var body;
      if (view === 'plan') body = renderPlan();
      else if (view === 'log') body = renderLog();
      else if (view === 'patterns') body = renderPatterns();
      else if (view === 'print') body = renderPrintView();
      else if (view === 'about') body = renderAbout();
      else body = renderHome();

      return h('div', { 'data-sel-behavioralactivation': 'true', style: { maxWidth: 880, margin: '0 auto', padding: 16 }, role: 'region', 'aria-label': __alloT('sel.behavioralactivation.a11y_behavioral_activation', "Behavioral Activation") },
        h('style', null, '@media (prefers-reduced-motion: reduce) { [data-sel-behavioralactivation], [data-sel-behavioralactivation] * { animation-duration: 0.001ms !important; animation-iteration-count: 1 !important; transition-duration: 0.001ms !important; } }'),
        header(),
        navTabs(),
        d._crisisTier >= 3
          ? ((typeof window === 'object' && window && window.SelHub && typeof window.SelHub.renderCrisisResources === 'function')
              ? h('div', { style: { marginBottom: 12 } }, window.SelHub.renderCrisisResources(h, _baBand))
              : h('div', { role: 'alert', style: { marginBottom: 12, padding: 12, borderRadius: 10, background: _beaHC ? '#000000' : 'rgba(239,68,68,0.12)', border: '1px solid ' + (_beaHC ? '#ffff00' : '#ef4444'), color: _beaFg('#fecaca'), fontSize: 13, lineHeight: 1.6 } },
                  'You do not have to carry this alone. Call or text 988 (Suicide and Crisis Lifeline), text HOME to 741741 (Crisis Text Line), or call 911 in immediate danger.'))
          : null,
        h('div', { id: 'ba-panel-' + view, role: 'tabpanel', 'aria-labelledby': 'ba-tab-' + view }, body)
      );
    }
  });

})();
