// ═══════════════════════════════════════════════════════════════
// sel_tool_onepageprofile.js — One-Page Profile
// A portable, printable, person-centered planning artifact built on
// the Helen Sanderson Associates (UK) format. Three sections:
//   1. What people like and admire about me
//   2. What is important to me
//   3. How best to support me
// Used in IEPs, 504s, transition meetings, substitute-teacher
// handoffs, and Crew introductions. Designed to be printable as a
// single page that a student can carry, share, or hang in a binder.
// Registered tool ID: "onePageProfile"
// Category: self-direction
// ═══════════════════════════════════════════════════════════════

(function() {
  'use strict';
  if (typeof window === 'undefined') return;

  window.SelHub = window.SelHub || {
    _registry: {}, _order: [],
    registerTool: function(id, config) { config.id = id; config.ready = config.ready !== false; this._registry[id] = config; if (this._order.indexOf(id) === -1) this._order.push(id); },
    isRegistered: function(id) { return !!this._registry[id]; },
    renderTool: function(id, ctx) { var tool = this._registry[id]; if (!tool || !tool.render) return null; return tool.render(ctx); }
  };

  if (window.SelHub.isRegistered && window.SelHub.isRegistered('onePageProfile')) return;

  // WCAG 4.1.3: live region
  (function() {
    if (typeof document === 'undefined' || !document.body) return;
    if (document.getElementById('allo-live-onepageprofile')) return;
    var liveRegion = document.createElement('div');
    liveRegion.id = 'allo-live-onepageprofile';
    liveRegion.setAttribute('aria-live', 'polite');
    liveRegion.setAttribute('aria-atomic', 'true');
    liveRegion.setAttribute('role', 'status');
    liveRegion.className = 'sr-only';
    liveRegion.style.cssText = 'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);border:0';
    document.body.appendChild(liveRegion);
  })();

  (function() {
    if (typeof document === 'undefined' || !document.head) return;
    if (document.getElementById('allo-opp-a11y-css')) return;
    var s = document.createElement('style');
    s.id = 'allo-opp-a11y-css';
    s.textContent =
      '.selh-opp button:focus-visible,.selh-opp a:focus-visible,.selh-opp input:focus-visible,.selh-opp textarea:focus-visible,.selh-opp summary:focus-visible,.selh-opp [tabindex]:focus-visible{outline:3px solid #818cf8;outline-offset:2px;}' +
      '.selh-opp button{transition:background-color 140ms ease,border-color 140ms ease,color 140ms ease;}' +
      '@media (prefers-reduced-motion: reduce){.selh-opp,.selh-opp *{transition:none !important;animation:none !important;}}' +
      '@media (forced-colors: active){.selh-opp button:focus-visible,.selh-opp a:focus-visible,.selh-opp input:focus-visible,.selh-opp textarea:focus-visible,.selh-opp summary:focus-visible{outline:2px solid Highlight !important;}.selh-opp button,.selh-opp [role="tab"]{forced-color-adjust:auto;}}';
    document.head.appendChild(s);
  })();

  function isImeComposing(e) {
    return !!(e && (e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || (e.nativeEvent && e.nativeEvent.keyCode === 229)));
  }

  // ─── Emoji "photo" choices (privacy-friendly substitute for a photo) ───
  var PHOTO_EMOJIS = ['🧑', '👧', '👦', '🧒', '👩', '👨', '🧑‍🦰', '🧑‍🦱', '🧑‍🦲', '🧑‍🦳',
                      '🦊', '🐻', '🐼', '🦉', '🦅', '🐢', '🐙', '🌟', '🌙', '🌈',
                      '🎨', '🎸', '⚽', '🏀', '📚', '🎮', '🎭', '🚀', '🌲', '🌊'];

  // ─── Section starters (suggestions the student can use or ignore) ───
  var STARTERS = {
    likeAdmire: [
      'My sense of humor',
      'How loyal I am to people I care about',
      'I am a really good listener',
      'I show up for my friends',
      'I am curious about things most people do not notice',
      'I do not give up easily',
      'I am honest, even when it is hard',
      'I make people feel welcome',
      'I think about how things work',
      'I am kind to animals'
    ],
    important: [
      'My family and the people I live with',
      'My best friends and the time we spend together',
      'Time alone to recharge',
      'My pets',
      'Knowing what is going to happen ahead of time',
      'Being respected, not talked over',
      'Music, headphones, my own playlist',
      'A quiet place to go when things get loud',
      'My faith / my culture / my traditions',
      'Sports, art, gaming, the thing I love doing',
      'Food I actually like at lunch',
      'Being trusted to do things my own way'
    ],
    howToSupport: [
      'Give me clear directions, one step at a time',
      'Let me know about changes ahead of time when you can',
      'If I am quiet, I am thinking, not refusing',
      'Check in with me privately, not in front of the class',
      'Let me use my fidget / headphones / standing desk',
      'I do better with written instructions I can refer back to',
      'I need a few minutes to transition between activities',
      'If I am upset, give me space first, then talk',
      'Praise me quietly, not in front of everyone',
      'Trust me to ask for help when I need it',
      'If I am stuck, ask what I have tried, do not just tell me the answer'
    ]
  };

  function defaultState() {
    return {
      view: 'profile',                    // 'profile' | 'edit' | 'print' | 'about'
      name: '',
      photoEmoji: '🌟',
      likeAdmire: [],                     // array of strings
      important: [],
      howToSupport: [],
      gradeLevel: '',
      pronouns: '',
      lastUpdated: null
    };
  }

  function todayISO() {
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var dd = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + dd;
  }

  // ─── Tool registration ───
  window.SelHub.registerTool('onePageProfile', {
    icon: '📄',
    label: 'One-Page Profile',
    desc: 'Person-centered profile that fits on one page. Three sections: what people like and admire about me, what is important to me, how best to support me. Printable artifact for IEP meetings, transitions, substitute teachers, or a Crew introduction. Based on the Helen Sanderson Associates format used across UK and US person-centered planning.',
    color: 'indigo',
    category: 'self-direction',
    render: function(ctx) {
      var __alloT = function (key, fb) { var v = null; try { v = typeof ctx.t === 'function' ? ctx.t(key) : null; } catch (e) { v = null; } return (typeof v === 'string' && v && v !== key) ? v : fb; };
      // ── Host theme remap (INVERSE: dark-base) — dark = identity, +light/high-contrast ──
      if (!ctx || !ctx.React) return null;
      var _opT = (ctx && ctx.theme) || {};
      var _opHC = !!_opT.isContrast, _opL = !_opHC && !_opT.isDark;
      var _op_BGL = {'#1e293b':'#ffffff','#0f172a':'#f8fafc'}, _op_BGH = {'#1e293b':'#000000','#0f172a':'#000000','#fff':'#000000'};
      var _op_FGL = {'#cbd5e1':'#334155','#a5b4fc':'#3730a3','#94a3b8':'#475569','#e0e7ff':'#3730a3','#e2e8f0':'#1e293b','#fcd34d':'#78350f','#fde68a':'#92400e','#64748b':'#475569'}, _op_FGH = {'#cbd5e1':'#ffff00','#a5b4fc':'#ffff00','#94a3b8':'#ffff00','#e0e7ff':'#ffff00','#fff':'#ffff00','#64748b':'#ffff00','#e2e8f0':'#ffff00','#0f172a':'#ffff00','#475569':'#ffff00','#fcd34d':'#ffff00','#fde68a':'#ffff00'};
      var _op_FGD = {'#64748b':'#94a3b8'};
      var _op_BDL = {'#334155':'#cbd5e1','#475569':'#cbd5e1','#1e293b':'#e2e8f0','#818cf8':'#6366f1'}, _op_BDH = {'#334155':'#ffff00','#818cf8':'#ffff00','#475569':'#ffff00','#1e293b':'#ffff00','#cbd5e1':'#ffff00','#4f46e5':'#ffff00','#f59e0b':'#ffff00','#10b981':'#ffff00','#6366f1':'#ffff00'};
      var _opBg = function(h){ return _opHC ? (_op_BGH[h]||h) : (_opL ? (_op_BGL[h]||h) : h); };
      var _opFg = function(h){ return _opHC ? (_op_FGH[h]||h) : (_opL ? (_op_FGL[h]||h) : (_op_FGD[h]||h)); };
      var _opBd = function(h){ return _opHC ? (_op_BDH[h]||h) : (_opL ? (_op_BDL[h]||h) : h); };
      // accent text: HC = yellow, Light = 700-weight, Dark = 300/400-weight (1.4.3)
      var _op_INKL = {'#f59e0b':'#92400e','#10b981':'#047857','#6366f1':'#4338ca','#4f46e5':'#4338ca','#a855f7':'#7e22ce','#ef4444':'#b91c1c','#0ea5e9':'#0369a1'};
      var _opInk = function(c){ var k = String(c).toLowerCase(); return _opHC ? '#ffff00' : (_opL ? (_op_INKL[k] || c) : ({'#6366f1':'#818cf8','#4f46e5':'#818cf8','#a855f7':'#c084fc','#9333ea':'#c084fc','#7c3aed':'#a78bfa','#8b5cf6':'#a78bfa','#3b82f6':'#60a5fa','#2563eb':'#60a5fa','#ef4444':'#f87171','#dc2626':'#f87171','#059669':'#34d399','#10b981':'#34d399','#16a34a':'#4ade80','#0891b2':'#22d3ee','#0284c7':'#38bdf8','#0d9488':'#2dd4bf','#ec4899':'#f472b6','#db2777':'#f472b6','#64748b':'#94a3b8','#475569':'#94a3b8','#a16207':'#fbbf24','#b45309':'#fbbf24','#f59e0b':'#fbbf24'}[k] || c)); };
      // white text needs a 700-weight fill (1.4.3)
      var _opSolid = function(c){ return _opHC ? '#000000' : ({'#0ea5e9':'#0369a1','#38bdf8':'#0369a1','#0284c7':'#0369a1','#f59e0b':'#b45309','#fbbf24':'#b45309','#d97706':'#b45309','#22c55e':'#15803d','#16a34a':'#15803d','#4ade80':'#15803d','#10b981':'#047857','#059669':'#047857','#ef4444':'#b91c1c','#f87171':'#b91c1c','#dc2626':'#b91c1c','#fb7185':'#be123c','#3b82f6':'#1d4ed8','#60a5fa':'#1d4ed8','#6366f1':'#4338ca','#818cf8':'#4338ca','#a855f7':'#7e22ce','#a78bfa':'#6d28d9','#8b5cf6':'#6d28d9','#ec4899':'#be185d','#f472b6':'#be185d','#14b8a6':'#0f766e','#0d9488':'#0f766e','#06b6d4':'#0e7490','#0891b2':'#0e7490','#f97316':'#c2410c'}[String(c).toLowerCase()] || c); };
      var _opSoftBg = function(darkTint, lightTint){ return _opHC ? '#000000' : (_opL ? (lightTint || '#f1f5f9') : darkTint); };
      var _opGradBtn = function(grad){ return _opHC ? '#000000' : grad; };
      var _opBtnBd = function(){ return _opHC ? '1px solid #ffff00' : 'none'; };
      var React = ctx.React;
      var h = React.createElement;
      var labToolData = (ctx.toolData && typeof ctx.toolData === 'object' && !Array.isArray(ctx.toolData)) ? ctx.toolData : {};
      var setLabToolData = ctx.setToolData;
      var setSelHubTool = ctx.setSelHubTool;
      var addToast = ctx.addToast;
      var announceToSR = ctx.announceToSR;
      var onSafetyFlag = ctx.onSafetyFlag || null;
      var _opBand = (ctx && ctx.gradeBand) || 'high';
      function announceOPP(msg) {
        if (!msg) return;
        if (typeof announceToSR === 'function') { try { announceToSR(msg); return; } catch (_) {} }
        if (typeof document !== 'undefined') {
          var live = document.getElementById('allo-live-onepageprofile');
          if (live) {
            live.textContent = '';
            setTimeout(function() { live.textContent = msg; }, 20);
          }
        }
      }

      var rawD = labToolData.onePageProfile;
      var d = (rawD && typeof rawD === 'object' && !Array.isArray(rawD)) ? rawD : defaultState();
      function safeStr(v) { return typeof v === 'string' ? v : ''; }
      function safeList(v) { return Array.isArray(v) ? v.filter(function(item) { return typeof item === 'string'; }) : []; }
      function setOPP(patchOrFn) {
        if (typeof setLabToolData !== 'function') return;
        setLabToolData(function(prev) {
          var base = (prev && typeof prev === 'object' && !Array.isArray(prev)) ? prev : {};
          var prevRaw = base.onePageProfile;
          var prior = (prevRaw && typeof prevRaw === 'object' && !Array.isArray(prevRaw)) ? prevRaw : defaultState();
          var patch = typeof patchOrFn === 'function' ? patchOrFn(prior) : patchOrFn;
          if (!patch || typeof patch !== 'object') return base;
          var next = Object.assign({}, prior, patch);
          if (patch.likeAdmire || patch.important || patch.howToSupport ||
              patch.name !== undefined || patch.photoEmoji || patch.gradeLevel !== undefined || patch.pronouns !== undefined) {
            next.lastUpdated = todayISO();
          }
          return Object.assign({}, base, { onePageProfile: next });
        });
      }
      function scanProfileText(text) {
        var trimmed = String(text || '').trim();
        if (!trimmed || typeof window === 'undefined' || !window.SelHub) return false;
        var blocked = false;
        if (typeof window.SelHub.safeRehearseCheck === 'function') {
          var chk = window.SelHub.safeRehearseCheck(trimmed, { toolId: 'onePageProfile', onSafetyFlag: onSafetyFlag });
          if (chk && chk.action === 'block') blocked = true;
        }
        if (!blocked && typeof window.SelHub.scanForCrisis === 'function') {
          var scan = window.SelHub.scanForCrisis(trimmed);
          if (scan && scan.triggered) {
            blocked = true;
            if (typeof onSafetyFlag === 'function') {
              try { onSafetyFlag({ toolId: 'onePageProfile', tier: 3, snippet: trimmed.slice(0, 120) }); } catch (_) {}
            }
          }
        }
        if (blocked) {
          setOPP({ _crisisTier: 3 });
          if (typeof window.SelHub.showCrisisModal === 'function') {
            window.SelHub.showCrisisModal({ toolName: 'One-Page Profile', contentSnippet: trimmed });
          }
        }
        return blocked;
      }
      var VALID_VIEWS = ['profile', 'edit', 'print', 'about'];
      var view = VALID_VIEWS.indexOf(d.view) !== -1 ? d.view : 'profile';
      function goto(v) { setOPP({ view: v }); }
      function printNow() { try { if (typeof window !== 'undefined' && typeof window.print === 'function') (window.SelHub && typeof window.SelHub.printCurrentPage === "function" ? window.SelHub.printCurrentPage() : window.print()); } catch (e) { /* print not available */ } }

      // ── Header ──
      function header() {
        return h('div', { className: 'no-print', style: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12, flexWrap: 'wrap' } },
          h('div', { style: { flex: 1, minWidth: 260 } },
            h('h2', { style: { margin: 0, color: _opFg('#a5b4fc'), fontSize: 22, fontWeight: 900 } }, '📄 One-Page Profile'),
            h('div', { style: { fontSize: 12, color: _opFg('#94a3b8'), marginTop: 4, lineHeight: 1.5 } }, 'A portable, person-centered profile that fits on one page.')
          )
        );
      }

      function navTabs() {
        var tabs = [
          { id: 'profile', label: 'My profile', icon: '📄' },
          { id: 'edit', label: 'Edit', icon: '✏️' },
          { id: 'print', label: 'Print view', icon: '🖨' },
          { id: 'about', label: 'About', icon: 'ℹ' }
        ];
        function selectTab(nextTab) {
          goto(nextTab.id);
          announceOPP('Switched to ' + nextTab.label + '.');
          if (typeof document !== 'undefined') {
            setTimeout(function() {
              var el = document.getElementById('opp-tab-' + nextTab.id);
              if (el && typeof el.focus === 'function') el.focus();
            }, 0);
          }
        }
        return h('div', { className: 'no-print', role: 'tablist', 'aria-label': __alloT('sel.onepageprofile.a11y_one_page_profile_sections', "One-Page Profile sections"),
          style: { display: 'flex', gap: 6, marginBottom: 16, flexWrap: 'wrap' } },
          tabs.map(function(t, ti) {
            var active = view === t.id;
            return h('button', { key: t.id, id: 'opp-tab-' + t.id, type: 'button', onClick: function() { goto(t.id); announceOPP('Switched to ' + t.label + '.'); },
              role: 'tab', 'aria-selected': active, 'aria-controls': 'opp-panel-' + t.id, tabIndex: active ? 0 : -1,
              onKeyDown: function(e) {
                if (isImeComposing(e)) return;
                if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); selectTab(tabs[(ti + 1) % tabs.length]); }
                else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); selectTab(tabs[(ti - 1 + tabs.length) % tabs.length]); }
                else if (e.key === 'Home') { e.preventDefault(); selectTab(tabs[0]); }
                else if (e.key === 'End') { e.preventDefault(); selectTab(tabs[tabs.length - 1]); }
              },
              style: { padding: '10px 14px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 8, border: '1px solid ' + _opBd(active ? '#818cf8' : '#334155'),
                background: active ? _opSoftBg('rgba(129,140,248,0.18)', '#eef2ff') : _opBg('#1e293b'),
                color: active ? _opFg('#e0e7ff') : _opFg('#cbd5e1'), cursor: 'pointer', fontSize: 12, fontWeight: 700 } },
              t.icon + ' ' + t.label);
          })
        );
      }

      function softPointer() {
        return h('div', { className: 'no-print',
          style: { marginTop: 16, padding: '8px 12px', borderRadius: 8, background: _opSoftBg('rgba(15,23,42,0.5)', '#f1f5f9'), border: '1px solid ' + _opBd('#334155'), fontSize: 12, color: _opFg('#94a3b8'), lineHeight: 1.5, fontStyle: 'italic' }
        },
          'This is your profile. You decide what goes on it and who sees it. The Crisis Companion is in this same SEL Hub if you need it; Crisis Text Line: text HOME to 741741.'
        );
      }

      function isEmpty() {
        return safeList(d.likeAdmire).length === 0 &&
               safeList(d.important).length === 0 &&
               safeList(d.howToSupport).length === 0;
      }

      // ═══════════════════════════════════════════════════════════
      // PROFILE — the assembled view (read-only summary)
      // ═══════════════════════════════════════════════════════════
      function renderProfile() {
        var nameStr = safeStr(d.name);
        var photoStr = safeStr(d.photoEmoji) || '🌟';
        var gradeStr = safeStr(d.gradeLevel);
        var pronounsStr = safeStr(d.pronouns);
        var updatedStr = safeStr(d.lastUpdated);

        if (isEmpty() && !nameStr.trim()) {
          return h('div', null,
            h('div', { style: { padding: 28, borderRadius: 14, background: _opSoftBg('linear-gradient(135deg, rgba(129,140,248,0.18) 0%, rgba(15,23,42,0.4) 60%)', '#eef2ff'), border: '1px solid ' + _opBd('#818cf8'), textAlign: 'center', marginBottom: 14 } },
              h('div', { style: { fontSize: 56, marginBottom: 8 }, 'aria-hidden': true }, '📄'),
              h('h3', { style: { margin: '0 0 8px', color: _opFg('#e0e7ff'), fontSize: 18 } }, 'Your profile is empty'),
              h('p', { style: { margin: '0 0 14px', color: _opFg('#cbd5e1'), fontSize: 13.5, lineHeight: 1.65 } },
                'A One-Page Profile is three things people who work with you should know in order to support you well. It is not a list of diagnoses, scores, or things wrong with you. It is what is right with you, what matters to you, and what helps you do your best.'),
              h('button', { type: 'button', onClick: function() { goto('edit'); }, 'aria-label': __alloT('sel.onepageprofile.a11y_start_my_profile', "Start my profile"),
                style: { padding: '10px 22px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 10, border: _opBtnBd(), cursor: 'pointer', background: _opGradBtn('linear-gradient(135deg, #4338ca 0%, #4f46e5 100%)'), color: _opFg('#fff'), fontWeight: 800, fontSize: 14 } },
                '+ Start my profile')
            ),
            softPointer()
          );
        }

        return h('div', null,
          h('div', { style: { display: 'flex', alignItems: 'center', gap: 14, padding: 18, borderRadius: 12, background: _opSoftBg('linear-gradient(135deg, rgba(129,140,248,0.14) 0%, rgba(15,23,42,0.4) 60%)', '#eef2ff'), border: '1px solid ' + _opBd('#818cf8'), marginBottom: 14, flexWrap: 'wrap' } },
            h('div', { role: 'img', style: { fontSize: 56, lineHeight: 1, padding: 8, borderRadius: 10, background: _opBg('#1e293b'), border: '1px solid ' + _opBd('#334155') }, 'aria-label': __alloT('sel.onepageprofile.a11y_profile_icon', "Profile icon") }, photoStr),
            h('div', { style: { flex: 1, minWidth: 200 } },
              h('div', { style: { fontSize: 22, fontWeight: 900, color: _opFg('#e0e7ff') } }, nameStr.trim() ? nameStr : '(your name)'),
              h('div', { style: { fontSize: 12, color: _opFg('#94a3b8'), marginTop: 4 } },
                gradeStr ? ('Grade ' + gradeStr) : '',
                gradeStr && pronounsStr ? ' · ' : '',
                pronounsStr || ''
              ),
              updatedStr ? h('div', { style: { fontSize: 12, color: _opFg('#64748b'), marginTop: 4, fontFamily: 'ui-monospace, monospace' } }, 'Updated ' + updatedStr) : null
            ),
            h('button', { type: 'button', onClick: function() { goto('edit'); }, 'aria-label': __alloT('sel.onepageprofile.a11y_edit_profile', "Edit profile"),
              style: { padding: '10px 16px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 8, border: '1px solid ' + _opBd('#818cf8'), background: _opSoftBg('rgba(129,140,248,0.18)', '#e0e7ff'), color: _opFg('#e0e7ff'), cursor: 'pointer', fontWeight: 700, fontSize: 13 } }, '✏️ Edit')
          ),

          // Three sections
          renderSection('💛 What people like and admire about me', d.likeAdmire, '#f59e0b'),
          renderSection('⭐ What is important to me', d.important, '#10b981'),
          renderSection('🤝 How best to support me', d.howToSupport, '#6366f1'),

          // Print + Edit
          h('div', { style: { display: 'flex', gap: 10, marginTop: 18, flexWrap: 'wrap' } },
            h('button', { type: 'button', onClick: function() { goto('print'); }, style: { padding: '10px 20px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 10, border: _opBtnBd(), cursor: 'pointer', background: _opGradBtn('linear-gradient(135deg, #4338ca 0%, #4f46e5 100%)'), color: _opFg('#fff'), fontWeight: 800, fontSize: 14 } },
              '🖨 Print or save as PDF'),
            h('button', { type: 'button', onClick: function() { goto('edit'); }, 'aria-label': __alloT('sel.onepageprofile.a11y_edit_profile', "Edit profile"),
              style: { padding: '10px 20px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 10, border: '1px solid ' + _opBd('#475569'), background: _opBg('#1e293b'), color: _opFg('#cbd5e1'), cursor: 'pointer', fontWeight: 700, fontSize: 14 } }, '✏️ Edit profile')
          ),

          softPointer()
        );
      }

      function renderSection(title, rawItems, color) {
        var items = safeList(rawItems);
        return h('div', { style: { padding: 14, borderRadius: 10, background: _opBg('#0f172a'), borderTop: '1px solid ' + _opBd('#1e293b'), borderRight: '1px solid ' + _opBd('#1e293b'), borderBottom: '1px solid ' + _opBd('#1e293b'), borderLeft: '3px solid ' + _opBd(color), marginBottom: 12 } },
          h('div', { style: { fontSize: 12, color: _opInk(color), textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 800, marginBottom: 10 } }, title),
          (items.length > 0)
            ? h('ul', { style: { margin: 0, padding: '0 0 0 20px', color: _opFg('#e2e8f0'), fontSize: 14, lineHeight: 1.75 } },
                items.map(function(item, i) { return h('li', { key: i, style: { marginBottom: 4 } }, item); })
              )
            : h('div', { style: { padding: 8, fontSize: 12.5, color: _opFg('#64748b'), fontStyle: 'italic' } }, '(nothing here yet; click Edit to add)')
        );
      }

      // ═══════════════════════════════════════════════════════════
      // EDIT — fields + per-section item editors
      // ═══════════════════════════════════════════════════════════
      function renderEdit() {
        function addItem(sectionKey, value) {
          if (!value || !value.trim()) { if (typeof addToast === 'function') addToast('Add a few words first, then press the button again.', 'info'); return; }
          var text = value.trim();
          setOPP(function(prior) {
            var current = safeList(prior[sectionKey]).slice();
            current.push(text);
            var patch = {};
            patch[sectionKey] = current;
            return patch;
          });
        }
        function removeItem(sectionKey, idx, label) {
          setOPP(function(prior) {
            var current = safeList(prior[sectionKey]).slice();
            if (idx < 0 || idx >= current.length) return null;
            current.splice(idx, 1);
            var patch = {};
            patch[sectionKey] = current;
            return patch;
          });
          announceOPP(label ? ('Removed: ' + label + '.') : 'Removed item.');
        }
        function moveItem(sectionKey, idx, dir) {
          setOPP(function(prior) {
            var current = safeList(prior[sectionKey]).slice();
            var newIdx = idx + dir;
            if (idx < 0 || idx >= current.length || newIdx < 0 || newIdx >= current.length) return null;
            var tmp = current[idx];
            current[idx] = current[newIdx];
            current[newIdx] = tmp;
            var patch = {};
            patch[sectionKey] = current;
            return patch;
          });
          announceOPP(dir < 0 ? 'Moved item up.' : 'Moved item down.');
        }

        function sectionEditor(sectionKey, title, color, starters) {
          var inputId = 'opp-input-' + sectionKey;
          var items = safeList(d[sectionKey]);
          function submitInput() {
            if (typeof document === 'undefined') return;
            var el = document.getElementById(inputId);
            if (!el || !el.value.trim()) { if (typeof addToast === 'function') addToast('Add a few words first, then press the button again.', 'info'); return; }
            var addedText = el.value.trim();
            scanProfileText(addedText);
            addItem(sectionKey, addedText);
            el.value = '';
            announceOPP('Added: ' + addedText);
          }
          function useStarter(s) { addItem(sectionKey, s); announceOPP('Added: ' + s); }

          return h('div', { style: { padding: 14, borderRadius: 10, background: _opBg('#0f172a'), borderTop: '1px solid ' + _opBd('#1e293b'), borderRight: '1px solid ' + _opBd('#1e293b'), borderBottom: '1px solid ' + _opBd('#1e293b'), borderLeft: '3px solid ' + _opBd(color), marginBottom: 14 } },
            h('div', { style: { fontSize: 13, color: _opInk(color), textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 800, marginBottom: 10 } }, title),
            // Existing items
            items.length > 0 ? h('div', { style: { marginBottom: 12 } },
              items.map(function(item, i) {
                return h('div', { key: i, style: { display: 'flex', alignItems: 'center', gap: 6, padding: 8, borderRadius: 6, background: _opBg('#1e293b'), marginBottom: 4 } },
                  h('span', { style: { flex: 1, color: _opFg('#e2e8f0'), fontSize: 13.5, lineHeight: 1.55 } }, item),
                  h('button', { type: 'button', onClick: function() { moveItem(sectionKey, i, -1); }, 'aria-label': 'Move up: ' + item, disabled: i === 0,
                    style: { background: 'transparent', border: '1px solid ' + _opBd('#475569'), color: i === 0 ? _opFg('#475569') : _opFg('#94a3b8'), borderRadius: 6, minWidth: 44, minHeight: 44, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: '4px 8px', cursor: i === 0 ? 'not-allowed' : 'pointer', fontSize: 13 } }, '↑'),
                  h('button', { type: 'button', onClick: function() { moveItem(sectionKey, i, 1); }, 'aria-label': 'Move down: ' + item, disabled: i === items.length - 1,
                    style: { background: 'transparent', border: '1px solid ' + _opBd('#475569'), color: i === items.length - 1 ? _opFg('#475569') : _opFg('#94a3b8'), borderRadius: 6, minWidth: 44, minHeight: 44, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: '4px 8px', cursor: i === items.length - 1 ? 'not-allowed' : 'pointer', fontSize: 13 } }, '↓'),
                  h('button', { type: 'button', onClick: function() { removeItem(sectionKey, i, item); }, 'aria-label': 'Remove item: ' + item,
                    style: { background: 'transparent', border: '1px solid ' + _opBd('#475569'), color: _opFg('#94a3b8'), borderRadius: 6, minWidth: 44, minHeight: 44, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: '4px 8px', cursor: 'pointer', fontSize: 13 } }, '✕')
                );
              })
            ) : null,
            // Add input
            h('div', { style: { display: 'flex', gap: 6, marginBottom: 10, flexWrap: 'wrap' } },
              h('label', { htmlFor: inputId, className: 'sr-only', style: { position: 'absolute', width: 1, height: 1, padding: 0, margin: -1, overflow: 'hidden', clip: 'rect(0,0,0,0)', border: 0 } }, 'Add to ' + title),
              h('input', { id: inputId, type: 'text',
                placeholder: __alloT('sel.onepageprofile.a11y_type_and_press_enter_or_pick_a_starter_below', "Type and press Enter, or pick a starter below..."),
                onBlur: function(e) { scanProfileText(e.target.value); },
                onKeyDown: function(e) {
                  if (isImeComposing(e)) return;
                  if (e.key === 'Enter') { e.preventDefault(); submitInput(); }
                  else if (e.key === 'Escape' && e.currentTarget && e.currentTarget.value) {
                    e.preventDefault();
                    e.currentTarget.value = '';
                    announceOPP('Cleared input.');
                  }
                },
                style: { flex: 1, minWidth: 200, minHeight: 44, padding: '8px 10px', boxSizing: 'border-box', borderRadius: 6, border: '1px solid ' + _opBd('#334155'), background: _opBg('#1e293b'), color: _opFg('#e2e8f0'), fontSize: 13 } }),
              h('button', { type: 'button', onClick: submitInput, 'aria-label': __alloT('sel.onepageprofile.a11y_add_item', "Add item"),
                style: { padding: '10px 16px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 6, border: _opBtnBd(), cursor: 'pointer', background: _opSolid(color), color: _opFg('#fff'), fontWeight: 700, fontSize: 12 } }, '+ Add')
            ),
            // Starters
            h('details', null,
              h('summary', { style: { cursor: 'pointer', minHeight: 44, display: 'flex', alignItems: 'center', fontSize: 12, color: _opFg('#94a3b8'), userSelect: 'none' } }, 'Need ideas? Tap a starter to add it (you can edit after)'),
              h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 } },
                starters.map(function(s, si) {
                  var already = items.indexOf(s) !== -1;
                  return h('button', { key: si, type: 'button', onClick: function() { useStarter(s); }, disabled: already, 'aria-label': 'Add starter: ' + s,
                    style: { padding: '8px 12px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 14, border: '1px solid ' + (_opHC ? '#ffff00' : color + '66'), background: already ? _opBg('#1e293b') : _opSoftBg('rgba(15,23,42,0.6)', '#ffffff'), color: already ? _opFg('#64748b') : _opFg('#cbd5e1'), cursor: already ? 'not-allowed' : 'pointer', fontSize: 12, opacity: already ? 0.5 : 1 } },
                    (already ? '✓ ' : '+ ') + s);
                })
              )
            )
          );
        }

        return h('div', null,
          // Identity block
          h('div', { style: { padding: 14, borderRadius: 10, background: _opBg('#0f172a'), border: '1px solid ' + _opBd('#1e293b'), marginBottom: 14 } },
            h('div', { style: { fontSize: 13, color: _opFg('#a5b4fc'), textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 800, marginBottom: 10 } }, '✏️ Who I am'),
            h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 } },
              h('div', null,
                h('label', { htmlFor: 'opp-name', style: { display: 'block', fontSize: 12, color: _opFg('#94a3b8'), fontWeight: 700, marginBottom: 4 } }, 'My name'),
                h('input', { id: 'opp-name', type: 'text', value: safeStr(d.name),
                  onChange: function(e) { setOPP({ name: e.target.value }); },
                  onKeyDown: function(e) {
                    if (isImeComposing(e)) return;
                    if (e.key === 'Escape' && safeStr(d.name)) { e.preventDefault(); setOPP({ name: '' }); announceOPP('Cleared name.'); }
                  },
                  onBlur: function(e) { scanProfileText(e.target.value); },
                  style: { width: '100%', minHeight: 44, padding: '8px 10px', boxSizing: 'border-box', borderRadius: 6, border: '1px solid ' + _opBd('#334155'), background: _opBg('#1e293b'), color: _opFg('#e2e8f0'), fontSize: 13 } })
              ),
              h('div', null,
                h('label', { htmlFor: 'opp-grade', style: { display: 'block', fontSize: 12, color: _opFg('#94a3b8'), fontWeight: 700, marginBottom: 4 } }, 'Grade (optional)'),
                h('input', { id: 'opp-grade', type: 'text', value: safeStr(d.gradeLevel),
                  placeholder: 'e.g. 7',
                  onChange: function(e) { setOPP({ gradeLevel: e.target.value }); },
                  onKeyDown: function(e) {
                    if (isImeComposing(e)) return;
                    if (e.key === 'Escape' && safeStr(d.gradeLevel)) { e.preventDefault(); setOPP({ gradeLevel: '' }); announceOPP('Cleared grade.'); }
                  },
                  onBlur: function(e) { scanProfileText(e.target.value); },
                  style: { width: '100%', minHeight: 44, padding: '8px 10px', boxSizing: 'border-box', borderRadius: 6, border: '1px solid ' + _opBd('#334155'), background: _opBg('#1e293b'), color: _opFg('#e2e8f0'), fontSize: 13 } })
              ),
              h('div', null,
                h('label', { htmlFor: 'opp-pronouns', style: { display: 'block', fontSize: 12, color: _opFg('#94a3b8'), fontWeight: 700, marginBottom: 4 } }, 'Pronouns (optional)'),
                h('input', { id: 'opp-pronouns', type: 'text', value: safeStr(d.pronouns),
                  placeholder: __alloT('sel.onepageprofile.a11y_e_g_she_her_they_them', "e.g. she/her, they/them"),
                  onChange: function(e) { setOPP({ pronouns: e.target.value }); },
                  onKeyDown: function(e) {
                    if (isImeComposing(e)) return;
                    if (e.key === 'Escape' && safeStr(d.pronouns)) { e.preventDefault(); setOPP({ pronouns: '' }); announceOPP('Cleared pronouns.'); }
                  },
                  onBlur: function(e) { scanProfileText(e.target.value); },
                  style: { width: '100%', minHeight: 44, padding: '8px 10px', boxSizing: 'border-box', borderRadius: 6, border: '1px solid ' + _opBd('#334155'), background: _opBg('#1e293b'), color: _opFg('#e2e8f0'), fontSize: 13 } })
              )
            ),
            // Photo emoji picker
            h('div', { style: { marginTop: 12 } },
              h('div', { style: { fontSize: 12, color: _opFg('#94a3b8'), fontWeight: 700, marginBottom: 6 } }, 'Pick an icon (instead of a photo)'),
              h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 4 } },
                PHOTO_EMOJIS.map(function(em) {
                  var active = d.photoEmoji === em;
                  return h('button', { key: em, type: 'button', onClick: function() { setOPP({ photoEmoji: em }); announceOPP('Selected icon ' + em); }, 'aria-label': 'Choose icon ' + em, 'aria-pressed': active,
                    style: { minWidth: 44, minHeight: 44, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: 6, borderRadius: 6, border: '1px solid ' + _opBd(active ? '#818cf8' : '#334155'), background: active ? _opSoftBg('rgba(129,140,248,0.2)', '#e0e7ff') : _opBg('#1e293b'), cursor: 'pointer', fontSize: 22 } }, em);
                })
              )
            )
          ),

          sectionEditor('likeAdmire', '💛 What people like and admire about me', '#f59e0b', STARTERS.likeAdmire),
          sectionEditor('important', '⭐ What is important to me', '#10b981', STARTERS.important),
          sectionEditor('howToSupport', '🤝 How best to support me', '#6366f1', STARTERS.howToSupport),

          h('div', { style: { padding: 10, borderRadius: 8, background: _opSoftBg('rgba(129,140,248,0.1)', '#eef2ff'), borderTop: '1px solid ' + _opBd('#818cf8'), borderRight: '1px solid ' + _opBd('#818cf8'), borderBottom: '1px solid ' + _opBd('#818cf8'), borderLeft: '3px solid ' + _opBd('#818cf8'), fontSize: 12.5, color: _opFg('#e0e7ff'), lineHeight: 1.6, marginBottom: 12 } },
            h('strong', null, '💡 Tip: '),
            'A One-Page Profile works best when it is updated once or twice a year. What you needed in 6th grade is not what you need in 9th. Keep this one current; print fresh copies when you change supports.'
          ),

          h('div', { style: { display: 'flex', gap: 10, flexWrap: 'wrap' } },
            h('button', { type: 'button', onClick: function() { goto('profile'); }, 'aria-label': __alloT('sel.onepageprofile.a11y_see_my_profile', "See my profile"),
              style: { padding: '10px 20px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 10, border: _opBtnBd(), cursor: 'pointer', background: _opGradBtn('linear-gradient(135deg, #4338ca 0%, #4f46e5 100%)'), color: _opFg('#fff'), fontWeight: 800, fontSize: 14 } },
              '👁 See my profile'),
            h('button', { type: 'button', onClick: function() { goto('print'); }, 'aria-label': __alloT('sel.onepageprofile.a11y_open_print_view', "Open print view"),
              style: { padding: '10px 20px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 10, border: '1px solid ' + _opBd('#475569'), background: _opBg('#1e293b'), color: _opFg('#cbd5e1'), cursor: 'pointer', fontWeight: 700, fontSize: 14 } }, '🖨 Print view')
          ),

          softPointer()
        );
      }

      // ═══════════════════════════════════════════════════════════
      // PRINT — clean printable artifact (1 page)
      // ═══════════════════════════════════════════════════════════
      function renderPrintView() {
        var nameStr = safeStr(d.name);
        var photoStr = safeStr(d.photoEmoji) || '🌟';
        var gradeStr = safeStr(d.gradeLevel);
        var pronounsStr = safeStr(d.pronouns);
        var updatedStr = safeStr(d.lastUpdated);
        return h('div', null,
          // Print toolbar (hidden in print)
          h('div', { className: 'no-print', style: { display: 'flex', gap: 10, marginBottom: 14, flexWrap: 'wrap', padding: 12, background: _opSoftBg('rgba(129,140,248,0.10)', '#eef2ff'), borderRadius: 8, border: '1px solid ' + _opBd('#818cf8') } },
            h('div', { style: { flex: 1, minWidth: 200, fontSize: 12.5, color: _opFg('#e0e7ff'), lineHeight: 1.55 } },
              h('strong', null, '🖨 Print preview. '),
              'This is what your profile looks like printed. Use your browser\'s print dialog (Print or Save as PDF).'
            ),
            h('button', { type: 'button', onClick: printNow, style: { padding: '10px 18px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 8, border: _opBtnBd(), cursor: 'pointer', background: _opGradBtn('linear-gradient(135deg, #4338ca 0%, #4f46e5 100%)'), color: _opFg('#fff'), fontWeight: 800, fontSize: 13 } }, '🖨 Print / Save as PDF'),
            h('button', { type: 'button', onClick: function() { goto('profile'); }, 'aria-label': __alloT('sel.onepageprofile.a11y_back_to_profile', "Back to profile"),
              style: { padding: '10px 18px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 8, border: '1px solid ' + _opBd('#475569'), background: _opBg('#1e293b'), color: _opFg('#cbd5e1'), cursor: 'pointer', fontWeight: 700, fontSize: 13 } }, '← Back')
          ),

          h('div', {
            id: 'onepageprofile-print-region',
            style: { maxWidth: 760, margin: '0 auto', padding: 32, background: _opBg('#fff'), color: _opFg('#0f172a'), borderRadius: 8, border: '1px solid ' + _opBd('#cbd5e1'), fontFamily: '"Helvetica Neue", Arial, sans-serif' }
          },
            // Print CSS
            h('style', null,
              '@media print { body * { visibility: hidden !important; } ' +
              '#onepageprofile-print-region, #onepageprofile-print-region * { visibility: visible !important; } ' +
              '#onepageprofile-print-region { position: absolute; left: 0; top: 0; width: 100%; background: #ffffff !important; color: #0f172a !important; box-shadow: none !important; border: none !important; padding: 0 !important; } ' +
              '.no-print { display: none !important; } ' +
              '@page { margin: 0.5in; } }'
            ),

            // Header
            h('div', { style: { display: 'flex', alignItems: 'center', gap: 16, paddingBottom: 14, marginBottom: 18, borderBottom: '3px solid ' + _opBd('#4f46e5') } },
              h('div', { style: { fontSize: 56, lineHeight: 1, padding: 4 }, 'aria-hidden': true }, photoStr),
              h('div', { style: { flex: 1 } },
                h('div', { style: { fontSize: 12, color: _opHC ? '#ffff00' : '#475569', textTransform: 'uppercase', letterSpacing: 1, fontWeight: 700, marginBottom: 2 } }, 'One-Page Profile'),
                h('h1', { style: { margin: 0, fontSize: 28, fontWeight: 900, color: _opFg('#0f172a') } }, nameStr.trim() ? nameStr : '(your name)'),
                h('div', { style: { fontSize: 12, color: _opFg('#475569'), marginTop: 4 } },
                  gradeStr ? ('Grade ' + gradeStr) : '',
                  gradeStr && pronounsStr ? '  ·  ' : '',
                  pronounsStr || '',
                  (gradeStr || pronounsStr) && updatedStr ? '  ·  ' : '',
                  updatedStr ? ('Updated ' + updatedStr) : ''
                )
              )
            ),

            // Three sections in print layout
            printSection('What people like and admire about me', d.likeAdmire, '#f59e0b'),
            printSection('What is important to me', d.important, '#10b981'),
            printSection('How best to support me', d.howToSupport, '#4f46e5'),

            // Print footer
            h('div', { style: { marginTop: 20, paddingTop: 12, borderTop: '1px solid ' + _opBd('#cbd5e1'), fontSize: 12, color: _opFg('#475569'), textAlign: 'center', lineHeight: 1.5 } },
              'Format adapted from the Helen Sanderson Associates One-Page Profile (helensandersonassociates.co.uk). ',
              'Created with AlloFlow SEL Hub.'
            )
          ),

          softPointer()
        );
      }

      function printSection(title, rawItems, color) {
        var items = safeList(rawItems);
        return h('div', { style: { marginBottom: 16, pageBreakInside: 'avoid' } },
          h('div', { style: { fontSize: 13, fontWeight: 800, color: _opFg('#fff'), background: _opSolid(color), border: _opHC ? '1px solid #ffff00' : 'none', padding: '6px 12px', borderRadius: 4, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 } }, title),
          (items.length > 0)
            ? h('ul', { style: { margin: 0, padding: '0 0 0 24px', color: _opFg('#0f172a'), fontSize: 13, lineHeight: 1.65 } },
                items.map(function(item, i) { return h('li', { key: i, style: { marginBottom: 4 } }, item); })
              )
            : h('div', { style: { padding: 8, fontSize: 12, color: _opFg('#475569'), fontStyle: 'italic' } }, '(not filled in)')
        );
      }

      // ═══════════════════════════════════════════════════════════
      // ABOUT — Sanderson lineage + sources + honest limits
      // ═══════════════════════════════════════════════════════════
      function renderAbout() {
        return h('div', null,
          (typeof window !== 'undefined' && window.SelHubStandards && window.SelHubStandards.render ? window.SelHubStandards.render('onePageProfile', h, ctx) : null),
          h('div', { style: { padding: 16, borderRadius: 12, background: _opBg('#0f172a'), border: '1px solid ' + _opBd('#1e293b'), marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _opFg('#a5b4fc'), fontSize: 16 } }, 'What this tool is'),
            h('p', { style: { margin: '0 0 10px', color: _opFg('#e2e8f0'), fontSize: 13.5, lineHeight: 1.7 } },
              'A One-Page Profile is a portable, person-centered description of you. It is built around three questions that have become standard in person-centered planning: what do people like and admire about you, what is important to you, and how do people best support you.'
            ),
            h('p', { style: { margin: 0, color: _opFg('#e2e8f0'), fontSize: 13.5, lineHeight: 1.7 } },
              'The point is that the people who work with you should not have to discover your supports by trial and error. You can hand them a profile. It is yours, you write it, you decide who sees it.'
            )
          ),

          // Lineage
          h('div', { style: { padding: 16, borderRadius: 12, background: _opBg('#0f172a'), border: '1px solid ' + _opBd('#1e293b'), marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _opFg('#a5b4fc'), fontSize: 16 } }, 'Where the format comes from'),
            h('p', { style: { margin: '0 0 10px', color: _opFg('#cbd5e1'), fontSize: 13, lineHeight: 1.7 } },
              'The One-Page Profile format was developed by Helen Sanderson and Helen Sanderson Associates in the United Kingdom, growing out of the broader person-centered planning movement (PATH, MAPS, Essential Lifestyle Planning). It is now used across the UK National Health Service, in US schools alongside IEP and 504 documents, in supported-living services, and in family-led planning.'
            ),
            h('p', { style: { margin: 0, color: _opFg('#cbd5e1'), fontSize: 13, lineHeight: 1.7 } },
              'The three-question structure is intentional: it refuses the deficit-first framing that dominates clinical reports. A clinical report begins with what is wrong. A One-Page Profile begins with what is right. Both have a place, but a profile travels with you in ways a report cannot.'
            )
          ),

          // Sources
          h('div', { style: { padding: 16, borderRadius: 12, background: _opBg('#0f172a'), border: '1px solid ' + _opBd('#1e293b'), marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _opFg('#a5b4fc'), fontSize: 16 } }, '📚 Sources and learn more'),
            h('div', { style: { fontSize: 12, color: _opFg('#94a3b8'), marginBottom: 10, lineHeight: 1.55 } }, 'Authoritative resources you can use to verify the evidence base for this tool, or to learn more.'),
            sourceCard('Helen Sanderson Associates', 'helensandersonassociates.co.uk', 'The original developers of the One-Page Profile format. Free templates, training materials, examples across age groups, and the ongoing research base.', 'https://helensandersonassociates.co.uk/'),
            sourceCard('Sanderson, H. (2000)', 'Person-Centred Planning: Key Features and Approaches', 'Foundational text on person-centered planning practice in the UK. Establishes the conceptual frame the One-Page Profile sits inside.', null),
            sourceCard('Sanderson, H. and Goodwin, G. (2014)', 'The Future of Person-Centred Planning', 'Updates the early work with two decades of practice; discusses how profiles travel across systems (school, health, social care).', null),
            sourceCard('Personalising Education', 'personalisingeducation.org', 'Practical guidance on using One-Page Profiles in schools, including pupil-led, family-led, and teacher-supported versions. School-focused resources.', 'https://www.personalisingeducation.org/')
          ),

          // Honest limits
          h('div', { style: { padding: 16, borderRadius: 12, background: _opSoftBg('rgba(245,158,11,0.08)', '#fffbeb'), borderTop: '1px solid ' + _opBd('#f59e0b'), borderRight: '1px solid ' + _opBd('#f59e0b'), borderBottom: '1px solid ' + _opBd('#f59e0b'), borderLeft: '3px solid ' + _opBd('#f59e0b'), marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _opFg('#fcd34d'), fontSize: 15 } }, '⚖️ Honest limits of this format'),
            h('ul', { style: { margin: 0, padding: '0 0 0 20px', color: _opFg('#fde68a'), fontSize: 13, lineHeight: 1.75 } },
              h('li', null, 'A profile is only as good as the trust around it. If a student writes "I need quiet" and a teacher reads it as defiance, the format did not fail; the relationship did.'),
              h('li', null, 'Profiles can flatten. A single page can not capture everything; what is left off matters as much as what is on. Update it as you change.'),
              h('li', null, 'The profile does not replace the legal documents (IEP, 504, behavior plan). It complements them with the voice of the person they are about.'),
              h('li', null, 'Person-centered does not mean person-blamed. If supports listed here are not provided, that is the system\'s job to fix, not yours.')
            )
          ),

          // For educators
          h('div', { style: { padding: 12, borderRadius: 10, background: _opSoftBg('rgba(129,140,248,0.10)', '#eef2ff'), borderTop: '1px solid ' + _opBd('#818cf8'), borderRight: '1px solid ' + _opBd('#818cf8'), borderBottom: '1px solid ' + _opBd('#818cf8'), borderLeft: '3px solid ' + _opBd('#818cf8'), fontSize: 12.5, color: _opFg('#e0e7ff'), lineHeight: 1.6 } },
            h('strong', null, '📝 Notes for educators: '),
            'One-Page Profiles work well as a beginning-of-year Crew activity, attached to the front of an IEP at-a-glance, given to a substitute teacher, or shared at family conferences. The student keeps editorial control; faculty support but do not author. For students with significant communication differences, profiles can be built collaboratively with family, using "what we see" framing rather than "what they said."'
          ),

          softPointer()
        );
      }

      function sourceCard(authorYear, title, blurb, url) {
        return h('div', { style: { padding: 10, borderRadius: 8, background: _opBg('#1e293b'), border: '1px solid ' + _opBd('#334155'), marginBottom: 8 } },
          h('div', { style: { fontSize: 12, color: _opFg('#a5b4fc'), fontWeight: 700, marginBottom: 2 } }, authorYear),
          url
            ? h('a', { href: url, target: '_blank', rel: 'noopener noreferrer',
                style: { fontSize: 13, color: _opFg('#e0e7ff'), fontWeight: 700, textDecoration: 'underline', display: 'inline-flex', alignItems: 'center', minHeight: 44, marginBottom: 4 } }, title + ' ↗')
            : h('div', { style: { fontSize: 13, color: _opFg('#e0e7ff'), fontWeight: 700, marginBottom: 4 } }, title),
          h('div', { style: { fontSize: 12, color: _opFg('#cbd5e1'), lineHeight: 1.55 } }, blurb)
        );
      }

      // ── Root ──
      var body;
      if (view === 'edit') body = renderEdit();
      else if (view === 'print') body = renderPrintView();
      else if (view === 'about') body = renderAbout();
      else body = renderProfile();

      return h('div', { className: 'selh-opp', style: { maxWidth: 880, margin: '0 auto', padding: 16 }, role: 'region', 'aria-label': __alloT('sel.onepageprofile.a11y_one_page_profile', "One-Page Profile") },
        header(),
        navTabs(),
        (d._crisisTier >= 3 && typeof window !== 'undefined' && window.SelHub && typeof window.SelHub.renderCrisisResources === 'function')
          ? window.SelHub.renderCrisisResources(h, _opBand) : null,
        h('div', { role: 'tabpanel', id: 'opp-panel-' + view, 'aria-labelledby': 'opp-tab-' + view }, body)
      );
    }
  });

})();
