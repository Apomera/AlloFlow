// ═══════════════════════════════════════════════════════════════
// sel_tool_wheeloflife.js — Wheel of Life
// A spider/radar chart of 8 life domains, each rated 1-10. A
// coaching tradition tool (commonly attributed to Paul J. Meyer,
// Success Motivation Institute, 1960s); standardized in Co-Active
// Coaching. Heuristic, not a validated psychometric.
// Registered tool ID: "wheelOfLife"
// Category: self-awareness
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

  if (window.SelHub.isRegistered && window.SelHub.isRegistered('wheelOfLife')) return;

  var _wlLocalCrisisRe = /\b(kill\s+myself|end\s+my\s+life|want\s+to\s+die|suicid(?:e|al)|hurt\s+myself|self[\s-]?harm|cut(?:ting)?\s+myself|overdose|no\s+reason\s+to\s+live|my\s+(?:dad|mom|father|mother|stepdad|stepmom|uncle|aunt|brother|sister|parent|coach|teacher|babysitter|neighbor)\s+(?:hits?|beats?|hurts?|abuses?|touches?|molests?)\s+me|being\s+(?:abused|beaten|molested|hurt)\s+at\s+home|not\s+safe\s+at\s+home|hits?\s+me\s+(?:at\s+home|every\s+day|all\s+the\s+time)|touched\s+me\s+(?:inappropriately|badly|where)|afraid\s+to\s+go\s+home|sexually\s+abused?|shoot\s+up\s+(?:the\s+|my\s+)?school|bring\s+a\s+(?:gun|knife|weapon)\s+to\s+school|bomb\s+(?:the\s+|my\s+)?school|kill\s+(?:my\s+)?(?:classmates|teacher|everyone|them)|hurt\s+(?:my\s+)?(?:classmates|teacher|everyone)|stab\s+(?:someone|my\s+classmate|him|her|them))\b/i;

  function ensureLiveRegion() {
    if (typeof document !== 'object' || !document || !document.body || typeof document.getElementById !== 'function') return null;
    var existing = document.getElementById('allo-live-wol');
    if (existing) return existing;
    var liveRegion = document.createElement('div');
    liveRegion.id = 'allo-live-wol';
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
    if (typeof document !== 'object' || !document || !document.head || typeof document.getElementById !== 'function' || document.getElementById('allo-wol-a11y-css')) return;
    var st = document.createElement('style');
    st.id = 'allo-wol-a11y-css';
    st.textContent =
      '.selh-wol button:focus-visible, .selh-wol textarea:focus-visible, .selh-wol summary:focus-visible, .selh-wol a:focus-visible, .selh-wol [tabindex]:focus-visible { outline: 3px solid #f59e0b !important; outline-offset: 2px !important; }\n' +
      '@media (prefers-reduced-motion: reduce) { .selh-wol *, .selh-wol *::before, .selh-wol *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; } }\n' +
      '@media (forced-colors: active) { .selh-wol button, .selh-wol textarea, .selh-wol summary { forced-color-adjust: auto; } .selh-wol button:focus-visible, .selh-wol textarea:focus-visible, .selh-wol summary:focus-visible, .selh-wol a:focus-visible { outline: 2px solid Highlight !important; outline-offset: 2px !important; } }\n';
    document.head.appendChild(st);
  })();

  function isImeComposing(e) {
    return !!(e && (e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || (e.nativeEvent && e.nativeEvent.keyCode === 229)));
  }

  // 8 life domains (the most common Wheel of Life set).
  var DOMAINS = [
    { id: 'health',     icon: '🏃', label: 'Health and body',      color: '#ef4444' },
    { id: 'family',     icon: '👨‍👩‍👧', label: 'Family and home',      color: '#f59e0b' },
    { id: 'friends',    icon: '🤝', label: 'Friends and social',   color: '#22c55e' },
    { id: 'romance',    icon: '💛', label: 'Romance and partnership', color: '#ec4899' },
    { id: 'learning',   icon: '📚', label: 'Learning and growth',  color: '#0ea5e9' },
    { id: 'work',       icon: '🎯', label: 'Work and school',      color: '#6366f1' },
    { id: 'fun',        icon: '🎮', label: 'Fun and recreation',   color: '#a855f7' },
    { id: 'money',      icon: '💰', label: 'Money and resources',  color: '#eab308' }
  ];

  function defaultState() {
    return {
      view: 'wheel',
      ratings: {},        // domainId -> 1-10
      notes: {},          // domainId -> string
      focusDomain: null,  // one intentionally chosen area
      nextStep: '',       // one small move connected to that area
      lastUpdated: null
    };
  }

  function todayISO() {
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var dd = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + dd;
  }

  window.SelHub.registerTool('wheelOfLife', {
    icon: '🛞',
    label: 'Wheel of Life',
    desc: 'A spider chart of 8 life domains, each rated 1-10. Shows where your life is fuller and where it is thinner right now. From the coaching tradition (Meyer, 1960s; Co-Active Coaching). Useful self-portrait; not a validated psychometric.',
    color: 'amber',
    category: 'self-awareness',
    render: function(ctx) {
      var __alloT = function (key, fb) { var v = null; try { v = typeof ctx.t === 'function' ? ctx.t(key) : null; } catch (e) { v = null; } return (typeof v === 'string' && v && v !== key) ? v : fb; };
      // ── Host theme remap (INVERSE: dark-base) — dark = identity, +light/high-contrast ──
      var _wlT = (ctx && ctx.theme) || {};
      var _wlHC = !!_wlT.isContrast, _wlL = !_wlHC && !_wlT.isDark;
      var _wl_BGL = {'#0b1220':'#f1f5f9','#0f172a':'#f8fafc','#1e293b':'#ffffff'}, _wl_BGH = {'#0b1220':'#000000','#0f172a':'#000000','#1e293b':'#000000','#fff':'#000000','#f8fafc':'#000000'};
      var _wl_FGL = {'#cbd5e1':'#334155','#fcd34d':'#78350f','#94a3b8':'#475569','#64748b':'#475569','#fde68a':'#92400e','#e2e8f0':'#1e293b','#fecaca':'#b91c1c','#c7d2fe':'#312e81','#bbf7d0':'#166534'}, _wl_FGH = {'#cbd5e1':'#ffff00','#fcd34d':'#ffff00','#94a3b8':'#ffff00','#fde68a':'#ffff00','#fff':'#ffff00','#e2e8f0':'#ffff00','#bbf7d0':'#ffff00','#fecaca':'#ffff00','#c7d2fe':'#ffff00','#0f172a':'#ffff00','#64748b':'#ffff00','#475569':'#ffff00'};
      var _wl_BDL = {'#334155':'#e2e8f0','#1e293b':'#e5e7eb','#475569':'#cbd5e1'}, _wl_BDH = {'#334155':'#ffff00','#1e293b':'#ffff00','#475569':'#ffff00','#f59e0b':'#ffff00','#22c55e':'#ffff00','#ef4444':'#ffff00','#6366f1':'#ffff00','#cbd5e1':'#ffff00','#d97706':'#ffff00'};
      var _wlBg = function(h){ return _wlHC ? (_wl_BGH[h]||h) : (_wlL ? (_wl_BGL[h]||h) : h); };
      var _wlFg = function(h){ return _wlHC ? (_wl_FGH[h]||h) : (_wlL ? (_wl_FGL[h]||h) : h); };
      var _wlBd = function(h){ return _wlHC ? (_wl_BDH[h]||h) : (_wlL ? (_wl_BDL[h]||h) : h); };
      // accent text on the dark shell needs the 300/400 weight (1.4.3)
      var _wlInk = function(c){ return _wlHC || _wlL ? c : ({'#6366f1':'#818cf8','#4f46e5':'#818cf8','#a855f7':'#c084fc','#9333ea':'#c084fc','#7c3aed':'#a78bfa','#8b5cf6':'#a78bfa','#3b82f6':'#60a5fa','#2563eb':'#60a5fa','#ef4444':'#f87171','#dc2626':'#f87171','#059669':'#34d399','#10b981':'#34d399','#16a34a':'#4ade80','#0891b2':'#22d3ee','#0284c7':'#38bdf8','#0d9488':'#2dd4bf','#ec4899':'#f472b6','#db2777':'#f472b6','#64748b':'#94a3b8','#475569':'#94a3b8','#a16207':'#fbbf24','#b45309':'#fbbf24'}[String(c).toLowerCase()] || c); };
      var _wl_DOMAIN_LIGHT = {'#ef4444':'#b91c1c','#f59e0b':'#92400e','#22c55e':'#166534','#ec4899':'#be185d','#0ea5e9':'#0369a1','#6366f1':'#4338ca','#a855f7':'#7e22ce','#eab308':'#854d0e'};
      var _wlDomain = function(h){ return _wlHC ? '#ffff00' : (_wlL ? (_wl_DOMAIN_LIGHT[h] || h) : h); };
      var _wl_SHORT_LABEL = { romance: 'Romance & love', money: 'Money & finances', friends: 'Friends & social', learning: 'Learning & growth', fun: 'Fun & recreation' };
      if (!ctx || typeof ctx !== 'object' || !ctx.React || typeof ctx.React.createElement !== 'function') return null;
      var React = ctx.React;
      var h = React.createElement;
      var labToolData = (ctx.toolData && typeof ctx.toolData === 'object' && !Array.isArray(ctx.toolData)) ? ctx.toolData : {};
      var setLabToolData = typeof ctx.setToolData === 'function' ? ctx.setToolData : function() {};
      var setSelHubTool = typeof ctx.setSelHubTool === 'function' ? ctx.setSelHubTool : function() {};
      var addToast = typeof ctx.addToast === 'function' ? ctx.addToast : null;
      var announceToSR = typeof ctx.announceToSR === 'function' ? ctx.announceToSR : null;
      var onSafetyFlag = typeof ctx.onSafetyFlag === 'function' ? ctx.onSafetyFlag : null;
      var _wlBand = (ctx && ctx.gradeBand) || 'high';

      var rawWl = labToolData.wheelOfLife;
      var d = (rawWl && typeof rawWl === 'object' && !Array.isArray(rawWl)) ? rawWl : defaultState();
      function setWOL(patch) {
        setLabToolData(function(prev) {
          var base = (prev && typeof prev === 'object' && !Array.isArray(prev)) ? prev : {};
          var prior = (base.wheelOfLife && typeof base.wheelOfLife === 'object' && !Array.isArray(base.wheelOfLife)) ? base.wheelOfLife : defaultState();
          var resolved = typeof patch === 'function' ? patch(prior) : patch;
          if (!resolved || typeof resolved !== 'object') return base;
          var next = Object.assign({}, prior, resolved);
          if (resolved && (resolved.ratings || resolved.notes || resolved.focusDomain !== undefined || resolved.nextStep !== undefined)) next.lastUpdated = todayISO();
          return Object.assign({}, base, { wheelOfLife: next });
        });
      }
      function scanWheelText(text) {
        var trimmed = String(text || '').trim();
        if (!trimmed) return false;
        var blocked = false;
        var sh = (typeof window === 'object' && window && window.SelHub) ? window.SelHub : null;
        try {
          if (sh && typeof sh.safeRehearseCheck === 'function') {
            var chk = sh.safeRehearseCheck(trimmed, { toolId: 'wheelOfLife', onSafetyFlag: onSafetyFlag });
            if (chk && chk.action === 'block') blocked = true;
          }
          if (!blocked && sh && typeof sh.scanForCrisis === 'function') {
            var scan = sh.scanForCrisis(trimmed);
            if (scan && (scan.triggered || scan.hasCrisis)) {
              blocked = true;
              if (typeof onSafetyFlag === 'function') {
                try { onSafetyFlag({ toolId: 'wheelOfLife', tier: 3, snippet: trimmed.slice(0, 120) }); } catch (_) {}
              }
            }
          }
          if (!blocked && !(sh && (typeof sh.safeRehearseCheck === 'function' || typeof sh.scanForCrisis === 'function')) && _wlLocalCrisisRe.test(trimmed)) {
            blocked = true;
            if (typeof onSafetyFlag === 'function') {
              try { onSafetyFlag({ toolId: 'wheelOfLife', tier: 3, snippet: trimmed.slice(0, 120) }); } catch (_) {}
            }
          }
          if (blocked) {
            setWOL({ _crisisTier: 3 });
            if (sh && typeof sh.showCrisisModal === 'function') {
              sh.showCrisisModal({ toolName: 'Wheel of Life', contentSnippet: trimmed });
            }
            announceWOL('Support resources are shown on this screen. Call or text 988 or text HOME to 741741.');
          }
        } catch (_) {}
        return blocked;
      }
      var VALID_VIEWS = ['wheel', 'rate', 'reflect', 'print', 'about'];
      var view = VALID_VIEWS.indexOf(d.view) !== -1 ? d.view : 'wheel';
      function announceWOL(msg) {
        if (!msg) return;
        if (typeof announceToSR === 'function') { try { announceToSR(msg); return; } catch (_) {} }
        try {
          var lr = ensureLiveRegion();
          if (lr) { lr.textContent = ''; setTimeout(function() { try { lr.textContent = String(msg); } catch (_) {} }, 20); }
        } catch (_) {}
      }
      function goto(v) { setWOL({ view: VALID_VIEWS.indexOf(v) !== -1 ? v : 'wheel' }); }
      function printNow() { try { if (typeof window === 'object' && window && typeof window.print === 'function') (window.SelHub && typeof window.SelHub.printCurrentPage === "function" ? window.SelHub.printCurrentPage() : window.print()); } catch (e) {} }

      function header() {
        return h('div', { className: 'no-print', style: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12, flexWrap: 'wrap' } },
          h('div', { style: { flex: 1, minWidth: 260 } },
            h('h2', { style: { margin: 0, color: _wlFg('#fcd34d'), fontSize: 22, fontWeight: 900 } }, '🛞 Wheel of Life'),
            h('div', { style: { fontSize: 12, color: _wlFg('#94a3b8'), marginTop: 4, lineHeight: 1.5 } }, 'A self-portrait of 8 life domains, each rated 1 to 10.')
          )
        );
      }

      function navTabs() {
        var tabs = [
          { id: 'wheel', label: 'My Wheel', icon: '🛞' },
          { id: 'rate', label: 'Rate', icon: '✏️' },
          { id: 'reflect', label: 'Reflect', icon: '💭' },
          { id: 'print', label: 'Print view', icon: '🖨' },
          { id: 'about', label: 'About', icon: 'ℹ' }
        ];
        function onTabKeyDown(e, idx) {
          if (isImeComposing(e)) return;
          var nextIdx = null;
          if (e.key === 'ArrowRight' || e.key === 'ArrowDown') nextIdx = (idx + 1) % tabs.length;
          else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') nextIdx = (idx - 1 + tabs.length) % tabs.length;
          else if (e.key === 'Home') nextIdx = 0;
          else if (e.key === 'End') nextIdx = tabs.length - 1;
          if (nextIdx === null) return;
          e.preventDefault();
          var target = tabs[nextIdx];
          goto(target.id);
          setTimeout(function() {
            try {
              var el = (typeof document === 'object' && document && typeof document.getElementById === 'function') ? document.getElementById('wol-tab-' + target.id) : null;
              if (el && typeof el.focus === 'function') el.focus();
            } catch (_) {}
          }, 0);
        }
        return h('div', { className: 'no-print', role: 'tablist', 'aria-label': __alloT('sel.wheeloflife.a11y_wheel_of_life_sections', "Wheel of Life sections"),
          style: { display: 'flex', gap: 6, marginBottom: 16, flexWrap: 'wrap' } },
          tabs.map(function(t, idx) {
            var active = view === t.id;
            return h('button', { key: t.id, type: 'button', id: 'wol-tab-' + t.id, 'aria-controls': 'wol-tabpanel', onClick: function() { goto(t.id); },
              onKeyDown: function(e) { onTabKeyDown(e, idx); },
              role: 'tab', 'aria-selected': active, tabIndex: active ? 0 : -1,
              style: { padding: '10px 14px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 8, border: '1px solid ' + _wlBd(active ? '#f59e0b' : '#334155'),
                background: active ? (_wlHC ? '#000000' : 'rgba(245,158,11,0.18)') : _wlBg('#1e293b'),
                color: active ? _wlFg('#fde68a') : _wlFg('#cbd5e1'), cursor: 'pointer', fontSize: 12, fontWeight: 700 } },
              t.icon + ' ' + t.label);
          })
        );
      }

      function softPointer() {
        return h('div', { className: 'no-print',
          style: { marginTop: 16, padding: '8px 12px', borderRadius: 8, background: _wlHC ? '#000000' : (_wlL ? '#f1f5f9' : 'rgba(15,23,42,0.5)'), border: '1px solid ' + _wlBd('#334155'), fontSize: 11, color: _wlFg('#94a3b8'), lineHeight: 1.5, fontStyle: 'italic' }
        },
          'A low score on a domain is information, not a failure. The Wheel is a snapshot of right now; in three months your shape will look different. Call or text 988 (Suicide and Crisis Lifeline), text HOME to 741741 (Crisis Text Line), or call 911 in immediate danger.'
        );
      }

      function ratingOf(id) {
        var raw = (d.ratings && typeof d.ratings === 'object' && !Array.isArray(d.ratings) && Object.prototype.hasOwnProperty.call(d.ratings, id)) ? d.ratings[id] : 0;
        var n = typeof raw === 'number' ? raw : (typeof raw === 'string' && raw.trim() !== '' ? Number(raw) : NaN);
        if (!isFinite(n) || n <= 0) return 0;
        return Math.max(0, Math.min(10, Math.round(n)));
      }
      function noteOf(id) {
        var raw = (d.notes && typeof d.notes === 'object' && !Array.isArray(d.notes) && Object.prototype.hasOwnProperty.call(d.notes, id)) ? d.notes[id] : '';
        return typeof raw === 'string' ? raw : '';
      }
      function safeNextStep() {
        return typeof d.nextStep === 'string' ? d.nextStep : '';
      }

      // ═══════════════════════════════════════════════════════════
      // WHEEL — SVG radar chart
      // ═══════════════════════════════════════════════════════════
      function renderWheel() {
        var hasAny = DOMAINS.some(function(d2) { return ratingOf(d2.id) > 0; });
        if (!hasAny) {
          return h('div', null,
            h('div', { style: { padding: 28, borderRadius: 14, background: _wlHC ? '#000000' : (_wlL ? 'linear-gradient(135deg, rgba(245,158,11,0.14) 0%, #f8fafc 65%)' : 'linear-gradient(135deg, rgba(245,158,11,0.18) 0%, rgba(15,23,42,0.4) 60%)'), border: '1px solid ' + (_wlHC ? '#ffff00' : 'rgba(245,158,11,0.4)'), textAlign: 'center', marginBottom: 14 } },
              h('div', { style: { fontSize: 56, marginBottom: 8 } }, '🛞'),
              h('h3', { style: { margin: '0 0 8px', color: _wlFg('#fde68a'), fontSize: 18 } }, 'Your Wheel is empty'),
              h('p', { style: { margin: '0 0 14px', color: _wlFg('#cbd5e1'), fontSize: 13.5, lineHeight: 1.65 } },
                'Rate each of the 8 life domains from 1 (very thin) to 10 (very full). The shape of your wheel will show you where life is rich and where it is hungry right now. There are no right answers.'),
              h('button', { type: 'button', onClick: function() { goto('rate'); }, 'aria-label': __alloT('sel.wheeloflife.a11y_start_rating', "Start rating"),
                style: { padding: '10px 22px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 10, border: _wlHC ? '2px solid #ffff00' : 'none', cursor: 'pointer', background: _wlHC ? '#000000' : 'linear-gradient(135deg, #92400e 0%, #b45309 100%)', color: _wlFg('#fff'), fontWeight: 800, fontSize: 14 } },
                '+ Start rating')
            ),
            softPointer()
          );
        }

        // Radar chart points
        var cx = 280, cy = 280, maxR = 220;
        var n = DOMAINS.length;
        function pointFor(idx, value) {
          var angle = (idx / n) * Math.PI * 2 - Math.PI / 2;
          var r = (value / 10) * maxR;
          return { x: cx + Math.cos(angle) * r, y: cy + Math.sin(angle) * r };
        }
        function labelPoint(idx) {
          var angle = (idx / n) * Math.PI * 2 - Math.PI / 2;
          var r = maxR + 40;
          return { x: cx + Math.cos(angle) * r, y: cy + Math.sin(angle) * r };
        }

        // Build the polygon path
        var poly = DOMAINS.map(function(dom, i) {
          var p = pointFor(i, ratingOf(dom.id));
          return p.x + ',' + p.y;
        }).join(' ');

        // Accessibility description
        var ratedDomains = DOMAINS.filter(function(dom) { return ratingOf(dom.id) > 0; });
        var avg = ratedDomains.length > 0 ? (ratedDomains.reduce(function(sum, dom) { return sum + ratingOf(dom.id); }, 0) / ratedDomains.length).toFixed(1) : '0';
        var sortedRated = ratedDomains.slice().sort(function(a, b) { return ratingOf(b.id) - ratingOf(a.id); });
        var fullest = sortedRated[0] || null;
        var thinnest = sortedRated.length ? sortedRated[sortedRated.length - 1] : null;
        var minRating = thinnest ? ratingOf(thinnest.id) : 0;
        var maxRating = fullest ? ratingOf(fullest.id) : 0;
        var spread = maxRating - minRating;
        var shapeLabel = ratedDomains.length < DOMAINS.length ? 'Still taking shape' : spread <= 2 ? 'Close together' : spread <= 5 ? 'Mixed terrain' : 'Wide contrast';
        var chosenFocus = ratedDomains.find(function(dom) { return dom.id === d.focusDomain; }) || null;
        var savedMove = safeNextStep().trim();
        var svgDesc = 'Wheel of Life radar chart, ' + ratedDomains.length + ' of ' + DOMAINS.length +
          ' domains rated. Average: ' + avg + ' out of 10. ' +
          DOMAINS.map(function(dom) { return dom.label + ': ' + (ratingOf(dom.id) || '0') + '/10'; }).join('; ') + '.' +
          (chosenFocus ? ' Chosen focus: ' + chosenFocus.label + '.' : '');

        function snapshotMetric(label, value, caption, color) {
          return h('div', { style: { padding: 12, borderRadius: 10, minWidth: 0, background: _wlBg('#0f172a'), border: '1px solid ' + (_wlHC ? '#ffff00' : color + '55') } },
            h('div', { style: { fontSize: 10.5, color: _wlFg('#94a3b8'), fontWeight: 900, textTransform: 'uppercase', letterSpacing: 0.65, marginBottom: 4 } }, label),
            h('div', { style: { fontSize: 21, color: color, fontWeight: 950, lineHeight: 1.1, marginBottom: 4 } }, value),
            h('div', { style: { fontSize: 11.5, color: _wlFg('#cbd5e1'), lineHeight: 1.45 } }, caption)
          );
        }

        return h('div', null,
          h('div', { style: { padding: 10, borderRadius: 12, background: _wlBg('#0b1220'), border: '1px solid #1e293b', marginBottom: 12, overflowX: 'auto' } },
            h('svg', { width: '100%', viewBox: '-48 -18 656 616', style: { maxWidth: 560 }, 'aria-labelledby': 'wol-svg-title wol-svg-desc', role: 'img' },
              h('title', { id: 'wol-svg-title' }, 'Wheel of Life radar chart'),
              h('desc', { id: 'wol-svg-desc' }, svgDesc),
              h('defs', null,
                h('linearGradient', { id: 'wol-wheel-gradient', x1: '0%', y1: '0%', x2: '100%', y2: '100%' },
                  h('stop', { offset: '0%', stopColor: '#fbbf24', stopOpacity: 0.72 }),
                  h('stop', { offset: '55%', stopColor: '#f59e0b', stopOpacity: 0.44 }),
                  h('stop', { offset: '100%', stopColor: '#a855f7', stopOpacity: 0.34 })
                )
              ),
              // Gridlines
              [2, 4, 6, 8, 10].map(function(level) {
                var poly = DOMAINS.map(function(_, i) {
                  var p = pointFor(i, level);
                  return p.x + ',' + p.y;
                }).join(' ');
                return h('polygon', { key: 'grid_' + level, points: poly, fill: 'none', stroke: _wlBd('#334155'), strokeWidth: 1, opacity: _wlHC ? 0.8 : 0.4 });
              }),
              // Spokes
              DOMAINS.map(function(_, i) {
                var p = pointFor(i, 10);
                return h('line', { key: 'spoke_' + i, x1: cx, y1: cy, x2: p.x, y2: p.y, stroke: _wlBd('#334155'), strokeWidth: 1 });
              }),
              // Data polygon
              h('polygon', { points: poly, fill: _wlHC ? 'none' : 'url(#wol-wheel-gradient)', stroke: _wlHC ? '#ffff00' : '#f59e0b', strokeWidth: 3 }),
              // Data points
              DOMAINS.map(function(dom, i) {
                var v = ratingOf(dom.id);
                var p = pointFor(i, v);
                var isFocus = chosenFocus && chosenFocus.id === dom.id;
                var pointColor = _wlDomain(dom.color);
                return h('g', { key: 'pt_' + dom.id },
                  isFocus ? h('circle', { cx: p.x, cy: p.y, r: 15, fill: 'none', stroke: pointColor, strokeWidth: 2, opacity: 0.72, 'data-wol-focus-ring': dom.id }) : null,
                  h('circle', { cx: p.x, cy: p.y, r: isFocus ? 8 : 5, fill: pointColor, stroke: _wlHC ? '#000000' : '#fff', strokeWidth: isFocus ? 2.5 : 1.5 })
                );
              }),
              // Labels
              DOMAINS.map(function(dom, i) {
                var lp = labelPoint(i);
                var v = ratingOf(dom.id);
                var shortLabel = _wl_SHORT_LABEL[dom.id] || dom.label;
                return h('g', { key: 'lbl_' + dom.id },
                  h('text', { x: lp.x, y: lp.y - 6, textAnchor: 'middle', fontSize: 16, fill: _wlInk(_wlDomain(dom.color)) }, dom.icon),
                  h('text', { x: lp.x, y: lp.y + 10, textAnchor: 'middle', fontSize: 11, fill: _wlFg('#e2e8f0'), style: { fontWeight: 700 } }, shortLabel),
                  h('text', { x: lp.x, y: lp.y + 24, textAnchor: 'middle', fontSize: 13, fill: _wlInk(_wlDomain(dom.color)), style: { fontWeight: 900 } }, v || '0')
                );
              })
            )
          ),

          h('section', { 'aria-label': __alloT('sel.wheeloflife.a11y_wheel_shape_at_a_glance', "Wheel shape at a glance"), style: { padding: 14, borderRadius: 12, background: _wlHC ? '#000000' : 'linear-gradient(135deg, rgba(245,158,11,0.13), rgba(99,102,241,0.10))', border: '1px solid ' + (_wlHC ? '#ffff00' : 'rgba(245,158,11,0.30)'), marginBottom: 12 } },
            h('div', { style: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', marginBottom: 10 } },
              h('div', null,
                h('div', { style: { color: _wlFg('#fcd34d'), fontSize: 13.5, fontWeight: 900, marginBottom: 2 } }, 'Shape at a glance'),
                h('div', { style: { color: _wlFg('#cbd5e1'), fontSize: 11.5, lineHeight: 1.5 } }, 'Notice the contrast. A round wheel is not the goal.')
              ),
              h('span', { style: { padding: '5px 8px', borderRadius: 999, background: _wlBg('#0f172a'), border: '1px solid ' + _wlBd('#475569'), color: _wlFg('#fde68a'), fontSize: 10.5, fontWeight: 900 } }, shapeLabel)
            ),
            h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 8, marginBottom: 8 } },
              snapshotMetric('Average', avg + ' / 10', 'Across rated areas', _wlFg('#fcd34d')),
              snapshotMetric('Range', minRating + '–' + maxRating, 'Lowest to highest', _wlFg('#c7d2fe')),
              snapshotMetric('Rated', ratedDomains.length + ' / ' + DOMAINS.length, ratedDomains.length === DOMAINS.length ? 'Snapshot complete' : 'You can stop anytime', _wlFg('#bbf7d0'))
            ),
            h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 8 } },
              fullest ? h('div', { style: { padding: 11, borderRadius: 10, background: _wlBg('#0f172a'), borderLeft: '3px solid ' + _wlDomain(fullest.color), color: _wlFg('#e2e8f0'), fontSize: 12.5, lineHeight: 1.5 } },
                h('span', { style: { color: _wlFg('#94a3b8'), fontSize: 10.5, fontWeight: 900, textTransform: 'uppercase' } }, 'Fullest right now'),
                h('div', { style: { marginTop: 3, fontWeight: 850 } }, fullest.icon + ' ' + fullest.label + ' · ', h('strong', { style: { color: _wlInk(_wlDomain(fullest.color)) } }, ratingOf(fullest.id)))
              ) : null,
              thinnest ? h('div', { style: { padding: 11, borderRadius: 10, background: _wlBg('#0f172a'), borderLeft: '3px solid ' + (chosenFocus ? _wlDomain(chosenFocus.color) : _wlDomain(thinnest.color)), color: _wlFg('#e2e8f0'), fontSize: 12.5, lineHeight: 1.5 } },
                h('span', { style: { color: _wlFg('#94a3b8'), fontSize: 10.5, fontWeight: 900, textTransform: 'uppercase' } }, chosenFocus ? 'Chosen focus' : 'A place to explore'),
                h('div', { style: { marginTop: 3, fontWeight: 850 } },
                  (chosenFocus || thinnest).icon + ' ' + (chosenFocus || thinnest).label + ' · ',
                  h('strong', { style: { color: _wlInk(_wlDomain((chosenFocus || thinnest).color)) } }, ratingOf((chosenFocus || thinnest).id)),
                  chosenFocus && savedMove ? h('div', { style: { marginTop: 5, color: _wlFg('#c7d2fe'), fontSize: 11.5, fontWeight: 650 } }, 'This week: ' + savedMove) : null
                )
              ) : null
            )
          ),

          // Text-equivalent (accessible to all users; WCAG 1.1.1)
          h('details', { style: { marginBottom: 12 } },
            h('summary', { style: { cursor: 'pointer', fontSize: 12, color: _wlFg('#fcd34d'), fontWeight: 700, padding: '8px 12px', minHeight: 44, display: 'flex', alignItems: 'center', borderRadius: 6, background: _wlBg('#0f172a'), border: '1px solid ' + _wlBd('#1e293b') } }, '🔤 Read this wheel as text'),
            h('div', { style: { marginTop: 6, padding: 12, borderRadius: 8, background: _wlBg('#0f172a'), border: '1px solid ' + _wlBd('#1e293b') } },
              h('p', { style: { margin: '0 0 8px', color: _wlFg('#cbd5e1'), fontSize: 13, lineHeight: 1.65 } }, 'Ratings 0-10, where 0 means thin/empty in this area and 10 means full/thriving:'),
              h('ul', { style: { margin: 0, padding: '0 0 0 22px', color: _wlFg('#e2e8f0'), fontSize: 13, lineHeight: 1.7 } },
                DOMAINS.map(function(dom) {
                  var v = ratingOf(dom.id);
                  return h('li', { key: dom.id, style: { marginBottom: 2 } },
                    h('strong', { style: { color: _wlInk(_wlDomain(dom.color)) } }, dom.label),
                    ': ' + (v || '0') + '/10'
                  );
                })
              )
            )
          ),

          h('div', { style: { display: 'flex', gap: 10, flexWrap: 'wrap' } },
            h('button', { type: 'button', onClick: function() { goto('rate'); }, 'aria-label': __alloT('sel.wheeloflife.a11y_adjust_ratings', "Adjust ratings"),
              style: { padding: '10px 20px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 10, border: _wlHC ? '2px solid #ffff00' : 'none', cursor: 'pointer', background: _wlHC ? '#000000' : 'linear-gradient(135deg, #92400e 0%, #b45309 100%)', color: _wlFg('#fff'), fontWeight: 800, fontSize: 14 } },
              '✏️ Adjust ratings'),
            h('button', { type: 'button', onClick: function() { goto('reflect'); }, 'aria-label': __alloT('sel.wheeloflife.a11y_reflect', "Reflect"),
              style: { padding: '10px 20px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 10, border: '1px solid ' + _wlBd('#475569'), background: _wlBg('#1e293b'), color: _wlFg('#cbd5e1'), cursor: 'pointer', fontWeight: 700, fontSize: 14 } }, '💭 Reflect'),
            h('button', { type: 'button', onClick: function() { goto('print'); }, 'aria-label': __alloT('sel.wheeloflife.a11y_print', "Print"),
              style: { padding: '10px 20px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 10, border: '1px solid ' + _wlBd('#475569'), background: _wlBg('#1e293b'), color: _wlFg('#cbd5e1'), cursor: 'pointer', fontWeight: 700, fontSize: 14 } }, '🖨 Print')
          ),
          softPointer()
        );
      }

      // ═══════════════════════════════════════════════════════════
      // RATE
      // ═══════════════════════════════════════════════════════════
      function renderRate() {
        function setRating(id, value, label) {
          var n = typeof value === 'number' && isFinite(value) ? Math.max(1, Math.min(10, Math.round(value))) : 1;
          setWOL(function(prior) {
            var ratings = Object.assign({}, (prior && prior.ratings && typeof prior.ratings === 'object' && !Array.isArray(prior.ratings)) ? prior.ratings : {});
            ratings[id] = n;
            return { ratings: ratings };
          });
          if (label) announceWOL(label + ' rated ' + n + ' out of 10.');
        }
        function setNote(id, val) {
          setWOL(function(prior) {
            var notes = Object.assign({}, (prior && prior.notes && typeof prior.notes === 'object' && !Array.isArray(prior.notes)) ? prior.notes : {});
            notes[id] = typeof val === 'string' ? val : String(val || '');
            return { notes: notes };
          });
        }

        return h('div', null,
          h('div', { style: { padding: 12, borderRadius: 10, background: 'rgba(245,158,11,0.08)', borderTop: '1px solid rgba(245,158,11,0.3)', borderRight: '1px solid rgba(245,158,11,0.3)', borderBottom: '1px solid rgba(245,158,11,0.3)', borderLeft: '3px solid #f59e0b', marginBottom: 14, fontSize: 12.5, color: _wlFg('#fde68a'), lineHeight: 1.65 } },
            h('strong', null, '✏️ Rate each from 1 to 10. '),
            '1 means thin / empty in this area; 10 means full / thriving. Use your gut, not your math.'
          ),

          DOMAINS.map(function(dom) {
            var v = ratingOf(dom.id);
            var note = noteOf(dom.id);
            var noteId = 'wol-note-' + dom.id;
            var domainColor = _wlDomain(dom.color);
            var activeDarkInk = (dom.color === '#6366f1' || dom.color === '#a855f7') ? '#ffffff' : '#0f172a';
            function onRateKeyDown(e, n) {
              if (isImeComposing(e)) return;
              var nextN = null;
              if (e.key === 'ArrowRight' || e.key === 'ArrowDown') nextN = n === 10 ? 1 : n + 1;
              else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') nextN = n === 1 ? 10 : n - 1;
              else if (e.key === 'Home') nextN = 1;
              else if (e.key === 'End') nextN = 10;
              if (nextN === null) return;
              e.preventDefault();
              setRating(dom.id, nextN, dom.label);
              setTimeout(function() {
                try {
                  var el = (typeof document === 'object' && document && typeof document.getElementById === 'function') ? document.getElementById('wol-rate-' + dom.id + '-' + nextN) : null;
                  if (el && typeof el.focus === 'function') el.focus();
                } catch (_) {}
              }, 0);
            }
            return h('div', { key: dom.id, style: { padding: 14, borderRadius: 10, background: _wlBg('#0f172a'), borderTop: '1px solid ' + _wlBd('#1e293b'), borderRight: '1px solid ' + _wlBd('#1e293b'), borderBottom: '1px solid ' + _wlBd('#1e293b'), borderLeft: '3px solid ' + domainColor, marginBottom: 10 } },
              h('div', { style: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10, flexWrap: 'wrap' } },
                h('span', { 'aria-hidden': 'true', style: { fontSize: 26 } }, dom.icon),
                h('div', { style: { flex: 1, minWidth: 140 } },
                  h('div', { style: { fontSize: 14, fontWeight: 800, color: _wlInk(domainColor) } }, dom.label)
                ),
                h('div', { style: { fontSize: 22, fontWeight: 900, color: v > 0 ? _wlInk(domainColor) : _wlFg('#94a3b8') } }, v || '–')
              ),
              h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }, role: 'radiogroup', 'aria-label': 'Rate ' + dom.label },
                [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function(n) {
                  var active = v === n;
                  var isTabStop = active || (!v && n === 1);
                  return h('button', { key: n, type: 'button', id: 'wol-rate-' + dom.id + '-' + n, onClick: function() { setRating(dom.id, n, dom.label); }, onKeyDown: function(e) { onRateKeyDown(e, n); }, role: 'radio', 'aria-checked': active, tabIndex: isTabStop ? 0 : -1, 'aria-label': 'Rate ' + dom.label + ' ' + n + ' out of 10',
                    style: { padding: '8px 10px', minWidth: 44, minHeight: 44, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', borderRadius: 6, border: '1px solid ' + (active ? domainColor : _wlBd('#475569')), background: active ? domainColor : _wlBg('#1e293b'), color: active ? (_wlHC ? '#000000' : (_wlL ? '#ffffff' : activeDarkInk)) : _wlFg('#cbd5e1'), cursor: 'pointer', fontSize: 12, fontWeight: 700 } }, n);
                })
              ),
              h('label', { htmlFor: noteId, style: { display: 'block', fontSize: 11, color: _wlFg('#94a3b8'), fontWeight: 700, marginBottom: 4 } }, 'Note (optional)'),
              h('textarea', { id: noteId, value: note,
                placeholder: __alloT('sel.wheeloflife.a11y_what_is_true_about_this_area_right_now_why_this_number', "What is true about this area right now? Why this number?"),
                onChange: function(e) { setNote(dom.id, e.target.value); },
                onBlur: function(e) { scanWheelText(e.target.value); },
                style: { width: '100%', boxSizing: 'border-box', minHeight: 50, padding: 8, borderRadius: 6, border: '1px solid #334155', background: _wlBg('#1e293b'), color: _wlFg('#e2e8f0'), fontSize: 12.5, fontFamily: 'inherit', lineHeight: 1.55, resize: 'vertical' } })
            );
          }),

          softPointer()
        );
      }

      // ═══════════════════════════════════════════════════════════
      // REFLECT
      // ═══════════════════════════════════════════════════════════
      function renderReflect() {
        var rated = DOMAINS.filter(function(d2) { return ratingOf(d2.id) > 0; });
        if (rated.length === 0) {
          return h('div', null,
            h('div', { style: { padding: 20, borderRadius: 12, background: _wlBg('#0f172a'), border: '1px solid #1e293b', textAlign: 'center' } },
              h('div', { style: { color: _wlFg('#cbd5e1'), fontSize: 14, marginBottom: 4 } }, 'Rate at least a few domains first'),
              h('button', { type: 'button', onClick: function() { goto('rate'); }, 'aria-label': __alloT('sel.wheeloflife.a11y_go_to_rate', "Go to rate"),
                style: { marginTop: 12, padding: '10px 16px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 8, border: '1px solid ' + _wlBd('#f59e0b'), background: _wlHC ? '#000000' : 'rgba(245,158,11,0.18)', color: _wlFg('#fde68a'), cursor: 'pointer', fontWeight: 700, fontSize: 13 } }, '→ Rate')
            )
          );
        }
        var sorted = rated.slice().sort(function(a, b) { return ratingOf(b.id) - ratingOf(a.id); });
        var top = sorted.slice(0, 3);
        var bottom = sorted.slice(-3).reverse();
        var avg = rated.reduce(function(sum, d2) { return sum + ratingOf(d2.id); }, 0) / rated.length;
        var selectedFocus = rated.find(function(d2) { return d2.id === d.focusDomain; }) || null;
        var focusChoices = bottom.slice();
        if (selectedFocus && !focusChoices.some(function(d2) { return d2.id === selectedFocus.id; })) focusChoices.unshift(selectedFocus);
        function chooseFocus(dom) {
          if (d.focusDomain === dom.id) return;
          setWOL({ focusDomain: dom.id, nextStep: '' });
          announceWOL(dom.label + ' selected as this week\'s focus');
        }
        function setNextStep(value) { setWOL({ nextStep: value }); }
        var rawNextStep = safeNextStep();
        var nextStep = rawNextStep.trim();

        return h('div', null,
          h('div', { style: { padding: 14, borderRadius: 10, background: 'rgba(245,158,11,0.08)', borderTop: '1px solid rgba(245,158,11,0.3)', borderRight: '1px solid rgba(245,158,11,0.3)', borderBottom: '1px solid rgba(245,158,11,0.3)', borderLeft: '3px solid #f59e0b', marginBottom: 14, fontSize: 13, color: _wlFg('#fde68a'), lineHeight: 1.65 } },
            h('strong', null, '💭 What to do with this shape: '),
            'A round wheel is not the goal. The goal is honesty about right now, and one or two intentional moves toward something that matters. Average across rated domains: ', h('strong', null, avg.toFixed(1)), '.'
          ),

          h('div', { style: { padding: 12, borderRadius: 10, background: _wlBg('#0f172a'), borderTop: '1px solid ' + _wlBd('#1e293b'), borderRight: '1px solid ' + _wlBd('#1e293b'), borderBottom: '1px solid ' + _wlBd('#1e293b'), borderLeft: '3px solid ' + _wlBd('#22c55e'), marginBottom: 10 } },
            h('div', { style: { fontSize: 13, fontWeight: 800, color: _wlFg('#bbf7d0'), marginBottom: 8 } }, '🟢 Where my wheel is fullest'),
            top.map(function(d2) {
              return h('div', { key: d2.id, style: { fontSize: 13, color: _wlFg('#e2e8f0'), marginBottom: 4 } },
                d2.icon + ' ' + d2.label + ' · ', h('strong', { style: { color: _wlInk(_wlDomain(d2.color)) } }, ratingOf(d2.id)));
            }),
            h('div', { style: { fontSize: 12, color: _wlFg('#94a3b8'), lineHeight: 1.55, marginTop: 6, fontStyle: 'italic' } },
              'These are doing well. Notice them. They are part of how you are holding the rest.')
          ),

          h('div', { style: { padding: 12, borderRadius: 10, background: _wlBg('#0f172a'), borderTop: '1px solid ' + _wlBd('#1e293b'), borderRight: '1px solid ' + _wlBd('#1e293b'), borderBottom: '1px solid ' + _wlBd('#1e293b'), borderLeft: '3px solid ' + _wlBd('#ef4444'), marginBottom: 10 } },
            h('div', { style: { fontSize: 13, fontWeight: 800, color: _wlFg('#fecaca'), marginBottom: 8 } }, '🔴 Where my wheel is thinnest'),
            bottom.map(function(d2) {
              return h('div', { key: d2.id, style: { fontSize: 13, color: _wlFg('#e2e8f0'), marginBottom: 4 } },
                d2.icon + ' ' + d2.label + ' · ', h('strong', { style: { color: _wlInk(_wlDomain(d2.color)) } }, ratingOf(d2.id)));
            }),
            h('div', { style: { fontSize: 12, color: _wlFg('#94a3b8'), lineHeight: 1.55, marginTop: 6, fontStyle: 'italic' } },
              'A low score is not a moral judgment. Sometimes a domain is intentionally thin right now (you are pouring into work for a season, or family is intense and there is no room for romance). The question worth sitting with: which of these would you actually want to move from a 3 to a 5 in the next month? Only one. Pick one.')
          ),

          h('section', { 'aria-label': __alloT('sel.wheeloflife.a11y_one_small_move_builder', "One small move builder"), style: { padding: 15, borderRadius: 12, background: _wlHC ? '#000000' : 'linear-gradient(135deg, rgba(99,102,241,0.14), rgba(245,158,11,0.08))', border: '1px solid ' + (_wlHC ? '#ffff00' : 'rgba(99,102,241,0.34)'), marginBottom: 10 } },
            h('div', { style: { marginBottom: 10 } },
              h('div', { style: { fontSize: 14, color: _wlFg('#c7d2fe'), fontWeight: 900, marginBottom: 3 } }, '🎯 Choose one area—not every area'),
              h('div', { style: { fontSize: 11.5, color: _wlFg('#cbd5e1'), lineHeight: 1.5 } }, 'Pick the area you actually want to support this week. A low number does not automatically need fixing.')
            ),
            h('div', { role: 'group', 'aria-label': __alloT('sel.wheeloflife.a11y_choose_one_focus_domain', "Choose one focus domain"), style: { display: 'flex', flexWrap: 'wrap', gap: 7, marginBottom: selectedFocus ? 12 : 0 } },
              focusChoices.map(function(dom) {
                var selected = selectedFocus && selectedFocus.id === dom.id;
                var color = _wlDomain(dom.color);
                var textColor = _wlInk(color);
                return h('button', { key: dom.id, type: 'button', onClick: function() { chooseFocus(dom); }, 'aria-pressed': selected,
                  style: { padding: '10px 14px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 999, background: selected ? (_wlHC ? '#000000' : color + '22') : _wlBg('#1e293b'), border: '1px solid ' + (selected ? color : _wlBd('#475569')), color: selected ? textColor : _wlFg('#cbd5e1'), cursor: 'pointer', fontSize: 12, fontWeight: selected ? 900 : 700 } },
                  (selected ? '✓ ' : '') + dom.icon + ' ' + dom.label + ' · ' + ratingOf(dom.id));
              })
            ),
            selectedFocus ? h('div', { style: { padding: 12, borderRadius: 10, background: _wlBg('#0f172a'), borderLeft: '3px solid ' + _wlDomain(selectedFocus.color) } },
              h('label', { htmlFor: 'wol-next-step', style: { display: 'block', color: _wlInk(_wlDomain(selectedFocus.color)), fontSize: 12.5, fontWeight: 900, marginBottom: 5 } }, selectedFocus.icon + ' One small move for ' + selectedFocus.label),
              h('textarea', { id: 'wol-next-step', value: rawNextStep, onChange: function(e) { setNextStep(e.target.value); }, onBlur: function(e) { scanWheelText(e.target.value); }, maxLength: 180,
                placeholder: __alloT('sel.wheeloflife.a11y_example_text_one_friend_take_a_10_minute_walk_or_ask_for', "Example: Text one friend, take a 10-minute walk, or ask for one piece of help…"),
                style: { width: '100%', boxSizing: 'border-box', minHeight: 70, padding: 10, borderRadius: 8, border: '1px solid ' + _wlBd('#475569'), background: _wlBg('#1e293b'), color: _wlFg('#e2e8f0'), fontSize: 12.5, fontFamily: 'inherit', lineHeight: 1.55, resize: 'vertical' } }),
              h('div', { style: { display: 'flex', justifyContent: 'space-between', gap: 10, marginTop: 6, color: _wlFg('#94a3b8'), fontSize: 10.5 } },
                h('span', null, 'Small enough to try this week'),
                h('span', null, String(rawNextStep.length) + ' / 180')
              ),
              nextStep ? h('div', { role: 'group', 'aria-label': __alloT('sel.wheeloflife.a11y_saved_small_move_preview', "Saved small move preview"), style: { marginTop: 10, padding: 10, borderRadius: 8, background: _wlHC ? '#000000' : 'rgba(99,102,241,0.15)', border: '1px solid ' + (_wlHC ? '#ffff00' : 'rgba(99,102,241,0.36)'), color: _wlFg('#c7d2fe'), fontSize: 12.5, lineHeight: 1.55 } },
                h('strong', null, 'This week · '), nextStep)
              : null
            ) : h('div', { style: { color: _wlFg('#94a3b8'), fontSize: 11.5, fontStyle: 'italic' } }, 'Choose one area above to shape a half-step.')
          ),

          h('div', { style: { padding: 12, borderRadius: 10, background: 'rgba(99,102,241,0.10)', borderTop: '1px solid rgba(99,102,241,0.3)', borderRight: '1px solid rgba(99,102,241,0.3)', borderBottom: '1px solid rgba(99,102,241,0.3)', borderLeft: '3px solid #6366f1', fontSize: 12.5, color: _wlFg('#c7d2fe'), lineHeight: 1.6 } },
            h('strong', null, '🎯 One-move-at-a-time: '),
            'Coaching tradition wisdom on this tool: do not try to raise three numbers at once. Pick ONE domain. What is one small thing you could do this week that would move it by half a point? Half-point moves are what builds wheels over time. Big-leap moves usually do not stick.'
          ),

          softPointer()
        );
      }

      // ═══════════════════════════════════════════════════════════
      // PRINT
      // ═══════════════════════════════════════════════════════════
      function renderPrintView() {
        return h('div', null,
          h('div', { className: 'no-print', style: { display: 'flex', gap: 10, marginBottom: 14, flexWrap: 'wrap', padding: 12, background: _wlHC ? '#000000' : 'rgba(245,158,11,0.10)', borderRadius: 8, border: '1px solid ' + (_wlHC ? '#ffff00' : 'rgba(245,158,11,0.3)') } },
            h('div', { style: { flex: 1, minWidth: 200, fontSize: 12.5, color: _wlFg('#fde68a'), lineHeight: 1.55 } },
              h('strong', null, '🖨 Print preview. '),
              'Use your browser\'s print dialog to print or save as PDF.'),
            h('button', { type: 'button', onClick: printNow, style: { padding: '10px 18px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 8, border: _wlHC ? '2px solid #ffff00' : 'none', cursor: 'pointer', background: _wlHC ? '#000000' : 'linear-gradient(135deg, #92400e 0%, #b45309 100%)', color: _wlFg('#fff'), fontWeight: 800, fontSize: 13 } }, '🖨 Print / Save as PDF'),
            h('button', { type: 'button', onClick: function() { goto('wheel'); }, 'aria-label': __alloT('sel.wheeloflife.a11y_back', "Back"),
              style: { padding: '10px 18px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 8, border: '1px solid ' + _wlBd('#475569'), background: _wlBg('#1e293b'), color: _wlFg('#cbd5e1'), cursor: 'pointer', fontWeight: 700, fontSize: 13 } }, '← Back')
          ),

          h('div', {
            id: 'wol-print-region',
            style: { maxWidth: 760, margin: '0 auto', padding: 32, background: _wlBg('#fff'), color: _wlFg('#0f172a'), borderRadius: 8, border: '1px solid #cbd5e1', fontFamily: '"Helvetica Neue", Arial, sans-serif' }
          },
            h('style', null,
              '@media print { body * { visibility: hidden !important; } ' +
              '#wol-print-region, #wol-print-region * { visibility: visible !important; } ' +
              '#wol-print-region { position: absolute; left: 0; top: 0; width: 100%; box-shadow: none !important; border: none !important; padding: 0 !important; background: #fff !important; color: #000 !important; } ' +
              '#wol-print-region * { background: transparent !important; color: #000 !important; border-color: #888 !important; } ' +
              '.no-print { display: none !important; } ' +
              '@page { margin: 0.5in; } }'
            ),

            h('div', { style: { paddingBottom: 14, marginBottom: 20, borderBottom: '3px solid #d97706' } },
              h('div', { style: { fontSize: 10, color: _wlFg('#64748b'), textTransform: 'uppercase', letterSpacing: 1, fontWeight: 700, marginBottom: 2 } }, 'Wheel of Life'),
              h('h3', { style: { margin: 0, fontSize: 28, fontWeight: 900 } }, 'My Wheel of Life'),
              typeof d.lastUpdated === 'string' && d.lastUpdated ? h('div', { style: { fontSize: 12, color: _wlFg('#475569'), marginTop: 4 } }, 'Updated ' + d.lastUpdated) : null
            ),

            DOMAINS.map(function(dom) {
              var v = ratingOf(dom.id);
              var note = noteOf(dom.id);
              var printAccent = _wlHC ? '#ffff00' : (_wl_DOMAIN_LIGHT[dom.color] || dom.color);
              return h('div', { key: dom.id, style: { marginBottom: 12, pageBreakInside: 'avoid', padding: 10, borderLeft: '3px solid ' + printAccent, background: _wlBg('#f8fafc') } },
                h('div', { style: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 } },
                  h('span', { style: { fontSize: 18 } }, dom.icon),
                  h('span', { style: { fontSize: 14, fontWeight: 800, color: _wlFg('#0f172a'), flex: 1 } }, dom.label),
                  h('span', { style: { fontSize: 22, fontWeight: 900, color: printAccent } }, v || '–')
                ),
                note ? h('p', { style: { margin: 0, color: _wlFg('#0f172a'), fontSize: 12, lineHeight: 1.6, fontStyle: 'italic' } }, note) : null
              );
            }),

            h('div', { style: { marginTop: 20, paddingTop: 12, borderTop: '1px solid #cbd5e1', fontSize: 9, color: _wlFg('#475569'), textAlign: 'center', lineHeight: 1.5 } },
              'Wheel of Life format from the coaching tradition (commonly attributed to Paul J. Meyer, Success Motivation Institute, 1960s; standardized in Co-Active Coaching). ',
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
          (typeof window === 'object' && window && window.SelHubStandards && typeof window.SelHubStandards.render === 'function' ? window.SelHubStandards.render('wheelOfLife', h, ctx) : null),
          h('div', { style: { padding: 16, borderRadius: 12, background: _wlBg('#0f172a'), border: '1px solid #1e293b', marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _wlFg('#fcd34d'), fontSize: 16 } }, 'What the Wheel of Life is'),
            h('p', { style: { margin: '0 0 10px', color: _wlFg('#e2e8f0'), fontSize: 13.5, lineHeight: 1.7 } },
              'A self-portrait: eight life domains, each rated 1 to 10. The shape of your wheel makes visible where life is rich and where it is hungry right now. The point is not to have a perfectly round wheel; the point is honesty.'
            ),
            h('p', { style: { margin: 0, color: _wlFg('#e2e8f0'), fontSize: 13.5, lineHeight: 1.7 } },
              'Drawing it once a quarter and comparing across versions shows how life shifts. Domains that were thin sometimes get full; full domains sometimes thin out for a season. Tracking the shape over time tells a story that a snapshot does not.'
            )
          ),

          h('div', { style: { padding: 16, borderRadius: 12, background: _wlBg('#0f172a'), border: '1px solid #1e293b', marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _wlFg('#fcd34d'), fontSize: 16 } }, 'Where the format comes from'),
            h('p', { style: { margin: 0, color: _wlFg('#cbd5e1'), fontSize: 13, lineHeight: 1.7 } },
              'The Wheel of Life is from the coaching tradition. The most common attribution is Paul J. Meyer, founder of the Success Motivation Institute in the 1960s, though similar life-balance wheel exercises appear in earlier self-improvement and personal development literature. The form was standardized in Whitworth, Kimsey-House, and Sandahl\'s Co-Active Coaching (1998 and later editions), which is the foundational text of the International Coaching Federation\'s coaching profession. The tool is now widely used in coaching, counseling, and personal-development contexts.'
            )
          ),

          // Sources
          h('div', { style: { padding: 16, borderRadius: 12, background: _wlBg('#0f172a'), border: '1px solid #1e293b', marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _wlFg('#fcd34d'), fontSize: 16 } }, '📚 Sources and learn more'),
            h('div', { style: { fontSize: 12, color: _wlFg('#94a3b8'), marginBottom: 10, lineHeight: 1.55 } }, 'Authoritative resources for the Wheel of Life.'),
            sourceCard('Whitworth, L., Kimsey-House, K., Kimsey-House, H., and Sandahl, P. (2007)', 'Co-Active Coaching: Changing Business, Transforming Lives (3rd edition), Nicholas Brealey', 'The standardization of the Wheel of Life as a coaching tool. Foundational text of the modern coaching profession.', null),
            sourceCard('International Coaching Federation', 'coachingfederation.org', 'The profession\'s standard-setting body. Resources on coaching frameworks, including life-balance tools.', 'https://coachingfederation.org/'),
            sourceCard('MindTools (free resources)', 'mindtools.com', 'Free template and detailed walkthrough of the Wheel of Life exercise.', 'https://www.mindtools.com/')
          ),

          // Honest limits
          h('div', { style: { padding: 16, borderRadius: 12, background: 'rgba(245,158,11,0.08)', borderTop: '1px solid rgba(245,158,11,0.3)', borderRight: '1px solid rgba(245,158,11,0.3)', borderBottom: '1px solid rgba(245,158,11,0.3)', borderLeft: '3px solid #f59e0b', marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _wlFg('#fcd34d'), fontSize: 15 } }, '⚖️ Honest limits'),
            h('ul', { style: { margin: 0, padding: '0 0 0 20px', color: _wlFg('#fde68a'), fontSize: 13, lineHeight: 1.75 } },
              h('li', null, 'The Wheel of Life is a heuristic, not a validated psychometric instrument. There is no scientific evidence that a 1-10 self-rating across 8 domains predicts anything; the point is reflection, not measurement.'),
              h('li', null, 'The 8 domains are conventional, not natural. Different versions use 6, 10, or 12 domains; some add a "spirituality" or "purpose" domain; some split work and school. Your version can use the domains that fit your life.'),
              h('li', null, 'A low rating in a domain is information, not a deficiency. Some seasons of life have an intentionally thin domain (recovery, focused work, intense family caretaking). The wheel does not say "balance every spoke"; it shows you what is true so you can choose.'),
              h('li', null, 'For students dealing with significant structural inequities (poverty, housing instability, family violence), the Wheel can land as "look at all the ways your life is failing." Use with care; pair with a counselor if needed.')
            )
          ),

          h('div', { style: { padding: 12, borderRadius: 10, background: 'rgba(245,158,11,0.10)', borderTop: '1px solid rgba(245,158,11,0.3)', borderRight: '1px solid rgba(245,158,11,0.3)', borderBottom: '1px solid rgba(245,158,11,0.3)', borderLeft: '3px solid #f59e0b', fontSize: 12.5, color: _wlFg('#fde68a'), lineHeight: 1.6 } },
            h('strong', null, '📝 Notes for educators: '),
            'The Wheel works well as a beginning-of-quarter Crew activity, with a follow-up at the end of the quarter ("how did your wheel shift?"). For students whose home life is complicated, do NOT require them to share their wheel publicly; private reflection followed by an optional pair-share at the student\'s choosing is much safer.'
          ),

          softPointer()
        );
      }

      function sourceCard(authorYear, title, blurb, url) {
        return h('div', { style: { padding: 10, borderRadius: 8, background: _wlBg('#1e293b'), border: '1px solid #334155', marginBottom: 8 } },
          h('div', { style: { fontSize: 11, color: _wlFg('#fcd34d'), fontWeight: 700, marginBottom: 2 } }, authorYear),
          url
            ? h('a', { href: url, target: '_blank', rel: 'noopener noreferrer',
                style: { fontSize: 13, color: _wlFg('#fde68a'), fontWeight: 700, textDecoration: 'underline', display: 'inline-flex', alignItems: 'center', minHeight: 44, marginBottom: 4 } }, title + ' ↗')
            : h('div', { style: { fontSize: 13, color: _wlFg('#fde68a'), fontWeight: 700, marginBottom: 4 } }, title),
          h('div', { style: { fontSize: 12, color: _wlFg('#cbd5e1'), lineHeight: 1.55 } }, blurb)
        );
      }

      var body;
      if (view === 'rate') body = renderRate();
      else if (view === 'reflect') body = renderReflect();
      else if (view === 'print') body = renderPrintView();
      else if (view === 'about') body = renderAbout();
      else body = renderWheel();

      return h('div', { className: 'selh-wol', style: { maxWidth: 880, margin: '0 auto', padding: 16 }, role: 'region', 'aria-label': __alloT('sel.wheeloflife.a11y_wheel_of_life', "Wheel of Life") },
        header(),
        navTabs(),
        d._crisisTier >= 3
          ? ((typeof window === 'object' && window && window.SelHub && typeof window.SelHub.renderCrisisResources === 'function')
              ? window.SelHub.renderCrisisResources(h, _wlBand)
              : h('div', { role: 'alert', style: { marginBottom: 12, padding: 12, borderRadius: 10, background: _wlHC ? '#000000' : 'rgba(239,68,68,0.12)', border: '1px solid ' + (_wlHC ? '#ffff00' : '#ef4444'), color: _wlFg('#fde68a'), fontSize: 13, lineHeight: 1.6 } },
                  'You do not have to carry this alone. Call or text 988 (Suicide and Crisis Lifeline), text HOME to 741741 (Crisis Text Line), or call 911 in immediate danger.'))
          : null,
        h('div', { id: 'wol-tabpanel', role: 'tabpanel', 'aria-labelledby': 'wol-tab-' + view }, body)
      );
    }
  });

})();
