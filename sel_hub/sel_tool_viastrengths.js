// ═══════════════════════════════════════════════════════════════
// sel_tool_viastrengths.js — VIA Character Strengths Self-Sort
// A simplified reflection tool for the 24 Character Strengths in
// the VIA Classification (Peterson & Seligman, 2004). NOT the full
// VIA Survey — students are pointed to viacharacter.org for the
// authoritative free instrument. This tool lets students self-sort
// the 24 strengths, identify a top 5, and reflect on signature
// strengths.
// Registered tool ID: "viaStrengths"
// Category: self-awareness
// ═══════════════════════════════════════════════════════════════

window.SelHub = window.SelHub || {
  _registry: {}, _order: [],
  registerTool: function(id, config) { config.id = id; config.ready = config.ready !== false; this._registry[id] = config; if (this._order.indexOf(id) === -1) this._order.push(id); },
  isRegistered: function(id) { return !!this._registry[id]; },
  renderTool: function(id, ctx) { var tool = this._registry[id]; if (!tool || !tool.render) return null; return tool.render(ctx); }
};

if (!(window.SelHub.isRegistered && window.SelHub.isRegistered('viaStrengths'))) {
(function() {
  'use strict';

  (function() {
    if (typeof document === 'undefined' || !document.body) return;
    if (document.getElementById('allo-live-via')) return;
    var liveRegion = document.createElement('div');
    liveRegion.id = 'allo-live-via';
    liveRegion.setAttribute('aria-live', 'polite');
    liveRegion.setAttribute('aria-atomic', 'true');
    liveRegion.setAttribute('role', 'status');
    liveRegion.className = 'sr-only';
    liveRegion.style.cssText = 'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);border:0';
    document.body.appendChild(liveRegion);
  })();

  (function() {
    if (typeof document === 'undefined' || !document.head) return;
    if (document.getElementById('allo-via-a11y-css')) return;
    var s = document.createElement('style');
    s.id = 'allo-via-a11y-css';
    s.textContent =
      '.selh-via button:focus-visible,.selh-via a:focus-visible,.selh-via textarea:focus-visible,.selh-via [tabindex]:focus-visible{outline:3px solid #f59e0b;outline-offset:2px;}' +
      '.selh-via button{transition:background-color 140ms ease,border-color 140ms ease,color 140ms ease;}' +
      '@media (prefers-reduced-motion: reduce){.selh-via,.selh-via *{transition:none !important;animation:none !important;}}' +
      '@media (forced-colors: active){.selh-via button:focus-visible,.selh-via a:focus-visible,.selh-via textarea:focus-visible{outline:2px solid Highlight !important;}.selh-via button,.selh-via [role="tab"],.selh-via [role="radio"]{forced-color-adjust:auto;}}';
    document.head.appendChild(s);
  })();

  function isImeComposing(e) {
    return !!(e && (e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || (e.nativeEvent && e.nativeEvent.keyCode === 229)));
  }

  // The 24 character strengths organized under 6 virtue categories
  // (Peterson & Seligman 2004; VIA Institute classification).
  var STRENGTHS = [
    // Wisdom & Knowledge
    { id: 'creativity',  virtue: 'Wisdom and Knowledge', icon: '🎨', label: 'Creativity',
      desc: 'Thinking of new ways to do things; producing original ideas.' },
    { id: 'curiosity',   virtue: 'Wisdom and Knowledge', icon: '🔍', label: 'Curiosity',
      desc: 'Taking interest in ongoing experience; exploring and discovering.' },
    { id: 'openMinded',  virtue: 'Wisdom and Knowledge', icon: '🪟', label: 'Open-mindedness',
      desc: 'Thinking things through; willing to change your mind.' },
    { id: 'loveLearning', virtue: 'Wisdom and Knowledge', icon: '📚', label: 'Love of Learning',
      desc: 'Mastering new skills, topics, and bodies of knowledge.' },
    { id: 'perspective', virtue: 'Wisdom and Knowledge', icon: '🦉', label: 'Perspective',
      desc: 'Being able to give wise counsel to others; seeing the bigger picture.' },

    // Courage
    { id: 'bravery',     virtue: 'Courage', icon: '🦁', label: 'Bravery',
      desc: 'Acting despite fear; speaking up for what is right.' },
    { id: 'perseverance',virtue: 'Courage', icon: '🧗', label: 'Perseverance',
      desc: 'Finishing what you start; persisting through obstacles.' },
    { id: 'honesty',     virtue: 'Courage', icon: '🪞', label: 'Honesty',
      desc: 'Telling the truth; presenting yourself authentically.' },
    { id: 'zest',        virtue: 'Courage', icon: '⚡', label: 'Zest',
      desc: 'Approaching life with energy and excitement.' },

    // Humanity
    { id: 'love',        virtue: 'Humanity', icon: '💛', label: 'Love',
      desc: 'Valuing close relationships; being close to others.' },
    { id: 'kindness',    virtue: 'Humanity', icon: '🤗', label: 'Kindness',
      desc: 'Doing favors and good deeds for others; caring.' },
    { id: 'socialIntel', virtue: 'Humanity', icon: '👁️', label: 'Social Intelligence',
      desc: 'Knowing what makes other people tick; being aware of motives and feelings.' },

    // Justice
    { id: 'teamwork',    virtue: 'Justice', icon: '🤝', label: 'Teamwork',
      desc: 'Working well as a member of a group; being loyal to the group.' },
    { id: 'fairness',    virtue: 'Justice', icon: '⚖️', label: 'Fairness',
      desc: 'Treating all people fairly; giving everyone a fair chance.' },
    { id: 'leadership',  virtue: 'Justice', icon: '🚩', label: 'Leadership',
      desc: 'Encouraging a group to get things done; organizing group activities.' },

    // Temperance
    { id: 'forgiveness', virtue: 'Temperance', icon: '🕊️', label: 'Forgiveness',
      desc: 'Letting go of past hurts; giving people a second chance.' },
    { id: 'humility',    virtue: 'Temperance', icon: '🌱', label: 'Humility',
      desc: 'Letting your accomplishments speak for themselves; not seeking the spotlight.' },
    { id: 'prudence',    virtue: 'Temperance', icon: '🧭', label: 'Prudence',
      desc: 'Being careful about your choices; not saying or doing things you might regret.' },
    { id: 'selfReg',     virtue: 'Temperance', icon: '🎚️', label: 'Self-Regulation',
      desc: 'Managing your feelings and actions; being disciplined.' },

    // Transcendence
    { id: 'appBeauty',   virtue: 'Transcendence', icon: '🌅', label: 'Appreciation of Beauty',
      desc: 'Noticing and appreciating beauty, excellence, and skilled performance.' },
    { id: 'gratitude',   virtue: 'Transcendence', icon: '🙏', label: 'Gratitude',
      desc: 'Aware of and thankful for the good things that happen.' },
    { id: 'hope',        virtue: 'Transcendence', icon: '🌟', label: 'Hope',
      desc: 'Expecting the best; working to make it happen.' },
    { id: 'humor',       virtue: 'Transcendence', icon: '😄', label: 'Humor',
      desc: 'Liking to laugh and tease; bringing smiles to other people.' },
    { id: 'spirituality',virtue: 'Transcendence', icon: '🕯️', label: 'Spirituality',
      desc: 'Having a coherent picture of what life is about; meaning and purpose.' }
  ];

  function defaultState() {
    return {
      view: 'overview',
      ratings: {},       // strengthId -> 1-5
      topFive: [],       // [strengthId, ...] (up to 5)
      reflections: {},   // strengthId -> string
      lastUpdated: null
    };
  }

  function todayISO() {
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var dd = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + dd;
  }

  window.SelHub.registerTool('viaStrengths', {
    icon: '🌟',
    label: 'VIA Strengths',
    desc: 'A simplified self-reflection on the 24 VIA Character Strengths (Peterson and Seligman, 2004). Rate each, identify your top 5, and reflect on signature strengths. For the authoritative free survey, go to viacharacter.org. This tool is reflective practice, not a validated psychometric.',
    color: 'amber',
    category: 'self-awareness',
    render: function(ctx) {
      var __alloT = function (key, fb) { var v = null; try { v = typeof ctx.t === 'function' ? ctx.t(key) : null; } catch (e) { v = null; } return (typeof v === 'string' && v && v !== key) ? v : fb; };
      // ── Host theme remap (INVERSE: dark-base) — dark = identity, +light/high-contrast ──
      var _viaT = (ctx && ctx.theme) || {};
      var _viaHC = !!_viaT.isContrast, _viaL = !_viaHC && !_viaT.isDark;
      var _via_BGL = {'#0f172a':'#f8fafc','#1e293b':'#ffffff'}, _via_BGH = {'#0f172a':'#000000','#1e293b':'#000000','#fff':'#000000','#d97706':'#000000','#92400e':'#000000'};
      var _via_FGL = {'#cbd5e1':'#334155','#fcd34d':'#78350f','#94a3b8':'#475569','#fde68a':'#92400e','#e2e8f0':'#1e293b','#64748b':'#475569'}, _via_FGH = {'#cbd5e1':'#ffff00','#fcd34d':'#ffff00','#94a3b8':'#ffff00','#fde68a':'#ffff00','#fff':'#ffff00','#e2e8f0':'#ffff00','#0f172a':'#ffff00','#64748b':'#ffff00','#475569':'#ffff00'};
      var _via_BDL = {'#334155':'#cbd5e1','#1e293b':'#e2e8f0','#475569':'#94a3b8','#fcd34d':'#b45309'}, _via_BDH = {'#334155':'#ffff00','#f59e0b':'#ffff00','#1e293b':'#ffff00','#475569':'#ffff00','#cbd5e1':'#ffff00','#d97706':'#ffff00','#fcd34d':'#ffff00','#92400e':'#ffff00'};
      var _viaBg = function(h){ return _viaHC ? (_via_BGH[h]||h) : (_viaL ? (_via_BGL[h]||h) : h); };
      var _viaFg = function(h){ return _viaHC ? (_via_FGH[h]||h) : (_viaL ? (_via_FGL[h]||h) : h); };
      var _viaBd = function(h){ return _viaHC ? (_via_BDH[h]||h) : (_viaL ? (_via_BDL[h]||h) : h); };
      var React = ctx.React;
      var h = React.createElement;
      var labToolData = (ctx && ctx.toolData && typeof ctx.toolData === 'object' && !Array.isArray(ctx.toolData)) ? ctx.toolData : {};
      var setLabToolData = ctx.setToolData;
      var setSelHubTool = ctx.setSelHubTool;
      var addToast = ctx.addToast;
      var announceToSR = ctx.announceToSR;
      var onSafetyFlag = ctx.onSafetyFlag || null;
      var _viaBand = (ctx && ctx.gradeBand) || 'high';
      function announceVIA(msg) {
        if (!msg) return;
        if (typeof announceToSR === 'function') { try { announceToSR(msg); return; } catch (_) {} }
        if (typeof document !== 'undefined') {
          var live = document.getElementById('allo-live-via');
          if (live) {
            live.textContent = '';
            setTimeout(function() { live.textContent = msg; }, 20);
          }
        }
      }

      var VIA_VIEWS = ['overview', 'sort', 'reflect', 'print', 'about'];
      var STRENGTH_IDS = {};
      STRENGTHS.forEach(function(s) { STRENGTH_IDS[s.id] = true; });
      function cleanRatings(raw) {
        var out = {};
        if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
        STRENGTHS.forEach(function(s) {
          var v = Number(raw[s.id]);
          if (Number.isFinite(v) && v >= 1 && v <= 5) out[s.id] = Math.round(v);
        });
        return out;
      }
      function cleanTopFive(raw) {
        if (!Array.isArray(raw)) return [];
        var seen = {};
        var out = [];
        raw.forEach(function(id) {
          if (typeof id === 'string' && STRENGTH_IDS[id] && !seen[id] && out.length < 5) {
            seen[id] = true;
            out.push(id);
          }
        });
        return out;
      }
      function cleanReflections(raw) {
        return (raw && typeof raw === 'object' && !Array.isArray(raw)) ? raw : {};
      }
      var rawVS = (labToolData.viaStrengths && typeof labToolData.viaStrengths === 'object' && !Array.isArray(labToolData.viaStrengths)) ? labToolData.viaStrengths : {};
      var d = Object.assign(defaultState(), rawVS);
      d.ratings = cleanRatings(rawVS.ratings);
      d.topFive = cleanTopFive(rawVS.topFive);
      d.reflections = cleanReflections(rawVS.reflections);
      function setVS(patchOrFn) {
        if (typeof setLabToolData !== 'function') return;
        setLabToolData(function(prev) {
          var safePrev = (prev && typeof prev === 'object' && !Array.isArray(prev)) ? prev : {};
          var rawPrior = (safePrev.viaStrengths && typeof safePrev.viaStrengths === 'object' && !Array.isArray(safePrev.viaStrengths)) ? safePrev.viaStrengths : {};
          var prior = Object.assign(defaultState(), rawPrior);
          var patch = typeof patchOrFn === 'function' ? patchOrFn(prior) : patchOrFn;
          var next = Object.assign({}, prior, patch);
          if (patch && (patch.ratings || patch.topFive || patch.reflections)) next.lastUpdated = todayISO();
          return Object.assign({}, safePrev, { viaStrengths: next });
        });
      }
      function scanViaText(text) {
        var trimmed = String(text || '').trim();
        if (!trimmed || !window.SelHub) return false;
        var blocked = false;
        if (typeof window.SelHub.safeRehearseCheck === 'function') {
          var chk = window.SelHub.safeRehearseCheck(trimmed, { toolId: 'viaStrengths', onSafetyFlag: onSafetyFlag });
          if (chk && chk.action === 'block') blocked = true;
        }
        if (!blocked && typeof window.SelHub.scanForCrisis === 'function') {
          var scan = window.SelHub.scanForCrisis(trimmed);
          if (scan && scan.triggered) {
            blocked = true;
            if (typeof onSafetyFlag === 'function') {
              try { onSafetyFlag({ toolId: 'viaStrengths', tier: 3, snippet: trimmed.slice(0, 120) }); } catch (_) {}
            }
          }
        }
        if (blocked) {
          setVS({ _crisisTier: 3 });
          if (typeof window.SelHub.showCrisisModal === 'function') {
            window.SelHub.showCrisisModal({ toolName: 'VIA Strengths', contentSnippet: trimmed });
          }
        }
        return blocked;
      }
      var view = VIA_VIEWS.indexOf(d.view) !== -1 ? d.view : 'overview';
      var VIA_VIEW_LABELS = { overview: 'Overview', sort: 'Self-Sort', reflect: 'Reflect', print: 'Print view', about: 'About' };
      function goto(v) {
        var nextView = VIA_VIEWS.indexOf(v) !== -1 ? v : 'overview';
        setVS({ view: nextView });
        if (announceToSR) announceToSR((VIA_VIEW_LABELS[nextView] || nextView) + ' section selected');
      }
      function printNow() { try { (window.SelHub && typeof window.SelHub.printCurrentPage === "function" ? window.SelHub.printCurrentPage() : window.print()); } catch (e) {} }

      function header() {
        return h('div', { className: 'no-print', style: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12, flexWrap: 'wrap' } },
          h('div', { style: { flex: 1, minWidth: 260 } },
            h('h2', { style: { margin: 0, color: _viaFg('#fcd34d'), fontSize: 22, fontWeight: 900 } }, '🌟 VIA Strengths'),
            h('div', { style: { fontSize: 12, color: _viaFg('#94a3b8'), marginTop: 4, lineHeight: 1.5 } }, 'A reflection on the 24 VIA Character Strengths.')
          )
        );
      }

      function navTabs() {
        var tabs = [
          { id: 'overview', label: 'Overview', icon: '🌟' },
          { id: 'sort', label: 'Self-Sort', icon: '✏️' },
          { id: 'reflect', label: 'Reflect', icon: '💭' },
          { id: 'print', label: 'Print view', icon: '🖨' },
          { id: 'about', label: 'About', icon: 'ℹ' }
        ];
        return h('div', { className: 'no-print', style: { display: 'flex', gap: 6, marginBottom: 16, flexWrap: 'wrap' } },
          h('div', {
            role: 'tablist', 'aria-label': __alloT('sel.viastrengths.a11y_via_strengths_sections', "VIA Strengths sections"),
            style: { display: 'flex', gap: 6, flexWrap: 'wrap' }
          },
            tabs.map(function(t) {
              var active = view === t.id;
              return h('button', {
                key: t.id,
                id: 'via-tab-' + t.id,
                type: 'button',
                'data-via-tab': t.id,
                'aria-label': t.label,
                'aria-controls': 'via-tab-panel',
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
                  if (typeof document !== 'undefined') {
                    setTimeout(function() {
                      var target = document.querySelector('[data-via-tab="' + nextTab.id + '"]');
                      if (target && typeof target.focus === 'function') target.focus();
                    }, 0);
                  }
                },
                style: { padding: '10px 14px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 8, border: '1px solid ' + (active ? _viaBd('#f59e0b') : _viaBd('#334155')),
                  background: active ? (_viaHC ? '#000000' : (_viaL ? '#fef3c7' : 'rgba(245,158,11,0.18)')) : _viaBg('#1e293b'),
                  color: active ? _viaFg('#fde68a') : _viaFg('#cbd5e1'), cursor: 'pointer', fontSize: 12, fontWeight: 700 }
              }, t.icon + ' ' + t.label);
            })
          )
        );
      }
      function authoritativeBanner() {
        return h('div', { className: 'no-print', style: { padding: 12, borderRadius: 10, background: _viaHC ? '#000000' : (_viaL ? '#fffbeb' : 'rgba(245,158,11,0.10)'), borderTop: '1px solid ' + (_viaHC ? '#ffff00' : 'rgba(245,158,11,0.4)'), borderRight: '1px solid ' + (_viaHC ? '#ffff00' : 'rgba(245,158,11,0.4)'), borderBottom: '1px solid ' + (_viaHC ? '#ffff00' : 'rgba(245,158,11,0.4)'), borderLeft: '3px solid ' + _viaBd('#f59e0b'), marginBottom: 12, fontSize: 12.5, color: _viaFg('#fde68a'), lineHeight: 1.65 } },
          h('strong', null, '📚 The authoritative VIA Survey is free at '),
          h('a', { href: 'https://www.viacharacter.org/', target: '_blank', rel: 'noopener noreferrer',
            style: { color: _viaFg('#fcd34d'), textDecoration: 'underline', fontWeight: 800 } }, 'viacharacter.org'),
          '. The instrument has 96 or 120 items, is validated, and gives you a personalized ranking of all 24 strengths. This tool is reflective practice on the same 24 strengths, not a replacement for the survey.'
        );
      }

      function softPointer() {
        return h('div', { className: 'no-print',
          style: { marginTop: 16, padding: '8px 12px', borderRadius: 8, background: _viaBg('#0f172a'), border: '1px solid ' + _viaBd('#334155'), fontSize: 12, color: _viaFg('#94a3b8'), lineHeight: 1.5, fontStyle: 'italic' }
        },
          'Strengths-spotting is a reflective practice. It is not a psychological diagnosis and it does not replace counseling or therapy. Crisis Text Line: text HOME to 741741.'
        );
      }

      function ratingOf(id) { return d.ratings[id] || 0; }

      // ═══════════════════════════════════════════════════════════
      // OVERVIEW
      // ═══════════════════════════════════════════════════════════
      function renderOverview() {
        var rated = STRENGTHS.filter(function(s) { return ratingOf(s.id) > 0; }).length;
        var topFive = d.topFive;

        return h('div', null,
          authoritativeBanner(),
          h('div', { style: { padding: 14, borderRadius: 12, background: _viaHC ? '#000000' : (_viaL ? '#fffbeb' : 'linear-gradient(135deg, rgba(245,158,11,0.16) 0%, rgba(15,23,42,0.4) 60%)'), border: '1px solid ' + (_viaHC ? '#ffff00' : 'rgba(245,158,11,0.4)'), marginBottom: 14 } },
            h('div', { style: { fontSize: 22, fontWeight: 900, color: _viaFg('#fde68a') } }, 'My Strengths'),
            h('div', { style: { fontSize: 12, color: _viaFg('#94a3b8'), marginTop: 4 } },
              rated + ' of 24 rated',
              d.lastUpdated ? ' · updated ' + d.lastUpdated : '')
          ),

          topFive.length > 0 ? h('div', { style: { padding: 14, borderRadius: 10, background: _viaBg('#0f172a'), borderTop: '1px solid ' + _viaBd('#1e293b'), borderRight: '1px solid ' + _viaBd('#1e293b'), borderBottom: '1px solid ' + _viaBd('#1e293b'), borderLeft: '3px solid ' + _viaBd('#f59e0b'), marginBottom: 14 } },
            h('div', { style: { fontSize: 13, fontWeight: 800, color: _viaFg('#fcd34d'), marginBottom: 10 } }, '✨ My signature strengths'),
            h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 8 } },
              topFive.map(function(id) {
                var s = STRENGTHS.find(function(x) { return x.id === id; });
                if (!s) return null;
                return h('div', { key: id, style: { padding: 10, borderRadius: 8, background: _viaBg('#1e293b'), border: '1px solid ' + (_viaHC ? '#ffff00' : '#f59e0b66') } },
                  h('div', { style: { fontSize: 26, marginBottom: 4 }, 'aria-hidden': true }, s.icon),
                  h('div', { style: { fontSize: 13, fontWeight: 800, color: _viaFg('#fde68a') } }, s.label),
                  h('div', { style: { fontSize: 11, color: _viaFg('#94a3b8'), textTransform: 'uppercase', letterSpacing: 0.5 } }, s.virtue)
                );
              })
            )
          ) : h('div', { style: { padding: 14, borderRadius: 10, background: _viaBg('#0f172a'), border: '1px solid ' + _viaBd('#1e293b'), marginBottom: 14, textAlign: 'center' } },
            h('p', { style: { margin: '0 0 10px', color: _viaFg('#cbd5e1'), fontSize: 13.5, lineHeight: 1.65 } },
              'Rate the 24 strengths to identify your top 5 signature strengths.'),
            h('button', { type: 'button', onClick: function() { goto('sort'); }, 'aria-label': __alloT('sel.viastrengths.a11y_start_the_self_sort', "Start the self-sort"),
              style: { padding: '10px 18px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 8, border: _viaHC ? '1px solid #ffff00' : 'none', cursor: 'pointer', background: _viaHC ? '#000000' : 'linear-gradient(135deg, #92400e 0%, #b45309 100%)', color: _viaFg('#fff'), fontWeight: 800, fontSize: 13 } }, '→ Start the self-sort')
          ),

          // Brief overview of all 24 by virtue
          renderVirtueGroups(),

          softPointer()
        );
      }

      function renderVirtueGroups() {
        var virtues = {};
        STRENGTHS.forEach(function(s) {
          virtues[s.virtue] = virtues[s.virtue] || [];
          virtues[s.virtue].push(s);
        });
        return h('div', null,
          Object.keys(virtues).map(function(v) {
            return h('div', { key: v, style: { padding: 12, borderRadius: 10, background: _viaBg('#0f172a'), border: '1px solid ' + _viaBd('#1e293b'), marginBottom: 8 } },
              h('div', { style: { fontSize: 12, color: _viaFg('#fcd34d'), fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 } }, v),
              h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 6 } },
                virtues[v].map(function(s) {
                  var r = ratingOf(s.id);
                  return h('div', { key: s.id, style: { display: 'flex', alignItems: 'center', gap: 6, padding: 8, borderRadius: 6, background: _viaBg('#1e293b') } },
                    h('span', { style: { fontSize: 18 }, 'aria-hidden': true }, s.icon),
                    h('span', { style: { flex: 1, fontSize: 12, color: _viaFg('#e2e8f0'), fontWeight: 600 } }, s.label),
                    r > 0 ? h('span', { style: { fontSize: 11, color: _viaFg('#fcd34d'), fontWeight: 800 } }, r) : null
                  );
                })
              )
            );
          })
        );
      }

      // ═══════════════════════════════════════════════════════════
      // SELF-SORT — rate each strength 1-5
      // ═══════════════════════════════════════════════════════════
      function renderSort() {
        function rate(id, value) {
          setVS(function(prior) {
            var ratings = cleanRatings(prior.ratings);
            ratings[id] = value;
            return { ratings: ratings };
          });
          var strength = STRENGTHS.find(function(item) { return item.id === id; });
          if (announceToSR && strength) announceToSR(strength.label + ' rated ' + value + ' out of 5');
          else if (strength) announceVIA(strength.label + ' rated ' + value + ' out of 5');
        }
        function toggleTop(id) {
          var wasTop = d.topFive.indexOf(id) !== -1;
          var atLimit = !wasTop && d.topFive.length >= 5;
          var strength = STRENGTHS.find(function(item) { return item.id === id; });
          if (atLimit) {
            if (addToast) addToast('You already have 5 signature strengths. Remove one to add another.', 'info');
            announceVIA('You already have 5 signature strengths.');
            return;
          }
          setVS(function(prior) {
            var top = cleanTopFive(prior.topFive);
            var idx = top.indexOf(id);
            if (idx >= 0) {
              top.splice(idx, 1);
            } else if (top.length < 5) {
              top.push(id);
            } else {
              return {};
            }
            return { topFive: top };
          });
          if (strength) {
            announceVIA(!wasTop ? ('Added ' + strength.label + ' to signature strengths.') : ('Removed ' + strength.label + ' from signature strengths.'));
          }
        }

        var virtues = {};
        STRENGTHS.forEach(function(s) {
          virtues[s.virtue] = virtues[s.virtue] || [];
          virtues[s.virtue].push(s);
        });
        var ratedCount = STRENGTHS.filter(function(s) { return ratingOf(s.id) > 0; }).length;

        return h('div', null,
          authoritativeBanner(),
          h('div', { style: { padding: 12, borderRadius: 10, background: _viaHC ? '#000000' : (_viaL ? '#fffbeb' : 'rgba(245,158,11,0.10)'), borderTop: '1px solid ' + (_viaHC ? '#ffff00' : 'rgba(245,158,11,0.3)'), borderRight: '1px solid ' + (_viaHC ? '#ffff00' : 'rgba(245,158,11,0.3)'), borderBottom: '1px solid ' + (_viaHC ? '#ffff00' : 'rgba(245,158,11,0.3)'), borderLeft: '3px solid ' + _viaBd('#f59e0b'), marginBottom: 14, fontSize: 12.5, color: _viaFg('#fde68a'), lineHeight: 1.65 } },
            h('strong', null, '✏️ How this works: '),
            'For each of the 24 strengths, rate how much it sounds like you (1 = not really me, 5 = really me). Then click the star icon on up to 5 strengths to mark them as your signature strengths.'
          ),

          h('div', { style: { padding: 10, borderRadius: 8, background: _viaBg('#0f172a'), border: '1px solid ' + _viaBd('#1e293b'), marginBottom: 12 } },
            h('div', { role: 'progressbar', 'aria-label': __alloT('sel.viastrengths.a11y_self_sort_progress', "Self-sort progress"), 'aria-valuemin': 0, 'aria-valuemax': 24, 'aria-valuenow': ratedCount, 'aria-valuetext': ratedCount + ' of 24 strengths rated', style: { height: 7, borderRadius: 4, background: _viaBg('#1e293b'), overflow: 'hidden', border: _viaHC ? '1px solid #ffff00' : 'none' } },
              h('div', { style: { height: '100%', width: Math.round((ratedCount / 24) * 100) + '%', borderRadius: 4, background: _viaHC ? '#ffff00' : '#f59e0b', transition: 'width 0.2s' } })
            ),
            h('div', { role: 'status', style: { marginTop: 5, color: _viaFg('#fcd34d'), fontSize: 12, fontWeight: 700 } }, ratedCount + ' of 24 strengths rated')
          ),
          Object.keys(virtues).map(function(v) {
            return h('div', { key: v, style: { padding: 12, borderRadius: 10, background: _viaBg('#0f172a'), border: '1px solid ' + _viaBd('#1e293b'), marginBottom: 10 } },
              h('div', { style: { fontSize: 12, color: _viaFg('#fcd34d'), fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 10 } }, v),
              virtues[v].map(function(s) {
                var r = ratingOf(s.id);
                var isTop = d.topFive.indexOf(s.id) !== -1;
                return h('div', { key: s.id, style: { padding: 8, borderRadius: 6, background: _viaBg('#1e293b'), marginBottom: 4 } },
                  h('div', { style: { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' } },
                    h('span', { style: { fontSize: 22 }, 'aria-hidden': true }, s.icon),
                    h('div', { style: { flex: 1, minWidth: 180 } },
                      h('div', { style: { fontSize: 13, fontWeight: 700, color: _viaFg('#e2e8f0') } }, s.label),
                      h('div', { style: { fontSize: 12, color: _viaFg('#94a3b8') } }, s.desc)
                    ),
                    h('div', { style: { display: 'flex', gap: 4, flexWrap: 'wrap' }, role: 'radiogroup', 'aria-label': 'Rate ' + s.label },
                      [1, 2, 3, 4, 5].map(function(n) {
                        var active = r === n;
                        var isFocusable = r ? active : (n === 1);
                        return h('button', { key: n, id: 'via-rate-' + s.id + '-' + n, type: 'button', onClick: function() { rate(s.id, n); }, role: 'radio', 'aria-checked': active, tabIndex: isFocusable ? 0 : -1, 'aria-label': 'Rate ' + s.label + ' ' + n + ' out of 5',
                          onKeyDown: function(e) {
                            if (isImeComposing(e)) return;
                            var next = null;
                            if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (n % 5) + 1;
                            else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = ((n + 3) % 5) + 1;
                            else if (e.key === 'Home') next = 1;
                            else if (e.key === 'End') next = 5;
                            if (next != null) {
                              e.preventDefault();
                              rate(s.id, next);
                              if (typeof document !== 'undefined') {
                                setTimeout(function() {
                                  var btn = document.getElementById('via-rate-' + s.id + '-' + next);
                                  if (btn && typeof btn.focus === 'function') btn.focus();
                                }, 0);
                              }
                            }
                          },
                          style: { minWidth: 44, minHeight: 44, padding: '6px 10px', boxSizing: 'border-box', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', borderRadius: 6, border: '1px solid ' + (active ? _viaBd('#f59e0b') : _viaBd('#475569')), background: active ? (_viaHC ? '#000000' : '#f59e0b') : 'transparent', color: active ? (_viaHC ? '#ffff00' : '#0f172a') : _viaFg('#94a3b8'), cursor: 'pointer', fontSize: 13, fontWeight: 700 } }, n);
                      })
                    ),
                    h('button', { type: 'button', onClick: function() { toggleTop(s.id); }, 'aria-label': (isTop ? 'Remove ' : 'Add ') + s.label + (isTop ? ' from top 5' : ' to top 5'), 'aria-pressed': isTop,
                      style: { minWidth: 44, minHeight: 44, padding: '6px 10px', boxSizing: 'border-box', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', borderRadius: 6, border: '1px solid ' + (isTop ? _viaBd('#fcd34d') : _viaBd('#475569')), background: isTop ? (_viaHC ? '#000000' : (_viaL ? '#fef3c7' : 'rgba(252,211,77,0.18)')) : 'transparent', color: isTop ? _viaFg('#fcd34d') : _viaFg('#94a3b8'), cursor: 'pointer', fontSize: 16 } }, isTop ? '⭐' : '☆')
                  )
                );
              })
            );
          }),

          softPointer()
        );
      }

      // ═══════════════════════════════════════════════════════════
      // REFLECT — write notes on top 5
      // ═══════════════════════════════════════════════════════════
      function renderReflect() {
        var topFive = d.topFive;
        if (topFive.length === 0) {
          return h('div', null,
            h('div', { style: { padding: 20, borderRadius: 12, background: _viaBg('#0f172a'), border: '1px solid ' + _viaBd('#1e293b'), textAlign: 'center' } },
              h('div', { style: { fontSize: 36, marginBottom: 8 }, 'aria-hidden': true }, '⭐'),
              h('div', { style: { color: _viaFg('#cbd5e1'), fontSize: 14, marginBottom: 4 } }, 'Pick your top 5 first'),
              h('div', { style: { color: _viaFg('#94a3b8'), fontSize: 12 } }, 'In the Self-Sort view, star up to 5 strengths to mark them as signature.'),
              h('button', { type: 'button', onClick: function() { goto('sort'); }, 'aria-label': __alloT('sel.viastrengths.a11y_go_to_self_sort', "Go to self-sort"),
                style: { marginTop: 12, padding: '10px 16px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 8, border: '1px solid ' + _viaBd('#f59e0b'), background: _viaHC ? '#000000' : (_viaL ? '#fef3c7' : 'rgba(245,158,11,0.18)'), color: _viaFg('#fde68a'), cursor: 'pointer', fontWeight: 700, fontSize: 13 } }, '→ Self-Sort')
            )
          );
        }

        function setReflection(id, val) {
          setVS(function(prior) {
            var ref = Object.assign({}, cleanReflections(prior.reflections));
            ref[id] = val;
            return { reflections: ref };
          });
        }

        return h('div', null,
          h('div', { style: { padding: 12, borderRadius: 10, background: _viaHC ? '#000000' : (_viaL ? '#fffbeb' : 'rgba(245,158,11,0.08)'), borderTop: '1px solid ' + (_viaHC ? '#ffff00' : 'rgba(245,158,11,0.3)'), borderRight: '1px solid ' + (_viaHC ? '#ffff00' : 'rgba(245,158,11,0.3)'), borderBottom: '1px solid ' + (_viaHC ? '#ffff00' : 'rgba(245,158,11,0.3)'), borderLeft: '3px solid ' + _viaBd('#f59e0b'), marginBottom: 14, fontSize: 12.5, color: _viaFg('#fde68a'), lineHeight: 1.65 } },
            h('strong', null, '💭 Reflect on each signature strength. '),
            'A signature strength is one that feels essential to you, that energizes you when you use it. For each one: when did you most recently use it well? What would it look like to use it MORE on purpose this month?'
          ),

          topFive.map(function(id) {
            var s = STRENGTHS.find(function(x) { return x.id === id; });
            if (!s) return null;
            var ref = (d.reflections || {})[id] || '';
            var refId = 'via-ref-' + id;
            return h('div', { key: id, style: { padding: 14, borderRadius: 10, background: _viaBg('#0f172a'), borderTop: '1px solid ' + _viaBd('#1e293b'), borderRight: '1px solid ' + _viaBd('#1e293b'), borderBottom: '1px solid ' + _viaBd('#1e293b'), borderLeft: '3px solid ' + _viaBd('#f59e0b'), marginBottom: 10 } },
              h('div', { style: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 } },
                h('span', { style: { fontSize: 28 }, 'aria-hidden': true }, s.icon),
                h('div', null,
                  h('div', { style: { fontSize: 14, fontWeight: 800, color: _viaFg('#fde68a') } }, s.label),
                  h('div', { style: { fontSize: 12, color: _viaFg('#94a3b8') } }, s.desc)
                )
              ),
              h('label', { htmlFor: refId, className: 'sr-only', style: { position: 'absolute', width: 1, height: 1, padding: 0, margin: -1, overflow: 'hidden', clip: 'rect(0,0,0,0)', border: 0 } }, 'Reflect on ' + s.label),
              h('textarea', { id: refId, value: ref,
                placeholder: __alloT('sel.viastrengths.a11y_when_have_you_used_this_well_how_will_you_use_it_more_on', "When have you used this well? How will you use it more on purpose?"),
                onChange: function(e) { setReflection(id, e.target.value); },
                onBlur: function(e) { scanViaText(e.target.value); },
                style: { width: '100%', minHeight: 70, padding: 10, boxSizing: 'border-box', borderRadius: 6, border: '1px solid ' + _viaBd('#334155'), background: _viaBg('#1e293b'), color: _viaFg('#e2e8f0'), fontSize: 13, fontFamily: 'inherit', lineHeight: 1.6, resize: 'vertical' } })
            );
          }),

          softPointer()
        );
      }

      // ═══════════════════════════════════════════════════════════
      // PRINT
      // ═══════════════════════════════════════════════════════════
      function renderPrintView() {
        var topFive = d.topFive;
        return h('div', null,
          h('div', { className: 'no-print', style: { display: 'flex', gap: 10, marginBottom: 14, flexWrap: 'wrap', padding: 12, background: _viaHC ? '#000000' : (_viaL ? '#fffbeb' : 'rgba(245,158,11,0.10)'), borderRadius: 8, border: '1px solid ' + (_viaHC ? '#ffff00' : 'rgba(245,158,11,0.3)') } },
            h('div', { style: { flex: 1, minWidth: 200, fontSize: 12.5, color: _viaFg('#fde68a'), lineHeight: 1.55 } },
              h('strong', null, '🖨 Print preview. '),
              'Use your browser\'s print dialog to print or save as PDF.'),
            h('button', { type: 'button', onClick: printNow, style: { padding: '10px 18px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 8, border: _viaHC ? '1px solid #ffff00' : 'none', cursor: 'pointer', background: _viaHC ? '#000000' : 'linear-gradient(135deg, #92400e 0%, #b45309 100%)', color: _viaFg('#fff'), fontWeight: 800, fontSize: 13 } }, '🖨 Print / Save as PDF'),
            h('button', { type: 'button', onClick: function() { goto('overview'); }, 'aria-label': __alloT('sel.viastrengths.a11y_back', "Back"),
              style: { padding: '10px 18px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 8, border: '1px solid ' + _viaBd('#475569'), background: _viaBg('#1e293b'), color: _viaFg('#cbd5e1'), cursor: 'pointer', fontWeight: 700, fontSize: 13 } }, '← Back')
          ),

          h('div', {
            id: 'via-print-region',
            style: { maxWidth: 760, margin: '0 auto', padding: 32, background: _viaBg('#fff'), color: _viaFg('#0f172a'), borderRadius: 8, border: '1px solid ' + _viaBd('#cbd5e1'), fontFamily: '"Helvetica Neue", Arial, sans-serif' }
          },
            h('style', null,
              '@media print { body * { visibility: hidden !important; } ' +
              '#via-print-region, #via-print-region * { visibility: visible !important; } ' +
              '#via-print-region { position: absolute; left: 0; top: 0; width: 100%; box-shadow: none !important; border: none !important; padding: 0 !important; background: #ffffff !important; color: #0f172a !important; } ' +
              '#via-print-region * { color: inherit !important; border-color: #cbd5e1 !important; } ' +
              '.no-print { display: none !important; } ' +
              '@page { margin: 0.5in; } }'
            ),

            h('div', { style: { paddingBottom: 14, marginBottom: 20, borderBottom: '3px solid ' + _viaBd('#92400e') } },
              h('div', { style: { fontSize: 12, color: _viaFg('#64748b'), textTransform: 'uppercase', letterSpacing: 1, fontWeight: 700, marginBottom: 2 } }, 'VIA Character Strengths · Self-Reflection'),
              h('h1', { style: { margin: 0, fontSize: 28, fontWeight: 900 } }, 'My Signature Strengths'),
              d.lastUpdated ? h('div', { style: { fontSize: 12, color: _viaFg('#475569'), marginTop: 4 } }, 'Updated ' + d.lastUpdated) : null
            ),

            topFive.length > 0
              ? topFive.map(function(id) {
                  var s = STRENGTHS.find(function(x) { return x.id === id; });
                  if (!s) return null;
                  var ref = d.reflections[id] || '';
                  return h('div', { key: id, style: { marginBottom: 18, pageBreakInside: 'avoid' } },
                    h('div', { style: { display: 'flex', alignItems: 'center', gap: 8, padding: '6px 12px', borderRadius: 4, marginBottom: 8, background: _viaBg('#92400e'), color: _viaFg('#fff'), border: _viaHC ? '1px solid #ffff00' : 'none' } },
                      h('span', { style: { fontSize: 18 }, 'aria-hidden': true }, s.icon),
                      h('span', { style: { fontSize: 14, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.5 } }, s.label),
                      h('span', { style: { fontSize: 11, marginLeft: 'auto', opacity: 0.9 } }, s.virtue)
                    ),
                    h('div', { style: { padding: '0 8px', fontSize: 12, color: _viaFg('#475569'), marginBottom: 6, fontStyle: 'italic' } }, s.desc),
                    ref ? h('p', { style: { margin: '0 8px', color: _viaFg('#0f172a'), fontSize: 13, lineHeight: 1.7, whiteSpace: 'pre-wrap' } }, ref) : null
                  );
                })
              : h('div', { style: { padding: 14, fontSize: 12, color: _viaFg('#475569'), fontStyle: 'italic' } }, 'No signature strengths selected yet.'),

            h('div', { style: { marginTop: 20, paddingTop: 12, borderTop: '1px solid ' + _viaBd('#cbd5e1'), fontSize: 12, color: _viaFg('#475569'), textAlign: 'center', lineHeight: 1.5 } },
              'Strengths from Peterson, C. and Seligman, M. E. P. (2004), Character Strengths and Virtues, Oxford University Press. ',
              'For the authoritative free survey: viacharacter.org. Created with AlloFlow SEL Hub.'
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
          (window.SelHubStandards && window.SelHubStandards.render ? window.SelHubStandards.render('viaStrengths', h, ctx) : null),
          // Authoritative pointer
          h('div', { style: { padding: 16, borderRadius: 12, background: _viaHC ? '#000000' : (_viaL ? '#fffbeb' : 'rgba(245,158,11,0.10)'), borderTop: '1px solid ' + (_viaHC ? '#ffff00' : 'rgba(245,158,11,0.4)'), borderRight: '1px solid ' + (_viaHC ? '#ffff00' : 'rgba(245,158,11,0.4)'), borderBottom: '1px solid ' + (_viaHC ? '#ffff00' : 'rgba(245,158,11,0.4)'), borderLeft: '4px solid ' + _viaBd('#f59e0b'), marginBottom: 14 } },
            h('h3', { style: { margin: '0 0 8px', color: _viaFg('#fcd34d'), fontSize: 16 } }, '📚 The authoritative VIA Survey'),
            h('p', { style: { margin: 0, color: _viaFg('#fde68a'), fontSize: 13.5, lineHeight: 1.7 } },
              'The VIA Institute on Character offers the validated VIA Survey free at ',
              h('a', { href: 'https://www.viacharacter.org/', target: '_blank', rel: 'noopener noreferrer',
                style: { color: _viaFg('#fcd34d'), textDecoration: 'underline', fontWeight: 800 } }, 'viacharacter.org'),
              '. The instrument has 96 or 120 items (an adult version and a youth version), takes about 10-15 minutes, and gives you a personalized rank-ordering of all 24 strengths. If you want the actual psychometric answer, go there. This in-app tool is a simplified self-reflection on the same 24 strengths, useful for thinking about your signature strengths but not validated.'
            )
          ),

          h('div', { style: { padding: 16, borderRadius: 12, background: _viaBg('#0f172a'), border: '1px solid ' + _viaBd('#1e293b'), marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _viaFg('#fcd34d'), fontSize: 16 } }, 'What VIA Character Strengths is'),
            h('p', { style: { margin: '0 0 10px', color: _viaFg('#e2e8f0'), fontSize: 13.5, lineHeight: 1.7 } },
              'VIA (Values In Action) is a classification of 24 character strengths organized under 6 broader virtue categories (Wisdom, Courage, Humanity, Justice, Temperance, Transcendence). The 24 strengths were derived by Christopher Peterson and Martin Seligman through a multi-year project examining what major philosophical and religious traditions across human history considered virtuous. The strengths that appeared in nearly all traditions made the list.'
            ),
            h('p', { style: { margin: 0, color: _viaFg('#e2e8f0'), fontSize: 13.5, lineHeight: 1.7 } },
              'The framework was published in 2004 as Character Strengths and Virtues, an 800-page handbook that has become one of the founding texts of positive psychology. The VIA Survey based on the framework has been taken by over 35 million people worldwide.'
            )
          ),

          h('div', { style: { padding: 16, borderRadius: 12, background: _viaBg('#0f172a'), border: '1px solid ' + _viaBd('#1e293b'), marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _viaFg('#fcd34d'), fontSize: 16 } }, 'Signature strengths'),
            h('p', { style: { margin: 0, color: _viaFg('#cbd5e1'), fontSize: 13, lineHeight: 1.7 } },
              'Of the 24 strengths, the 5 that feel most central to who you are are called your "signature strengths." Signature strengths share three features: (1) you recognize yourself in them, (2) they energize you when you use them, and (3) using them makes you feel more like yourself. The interesting research finding is that consciously using a signature strength in a new way each day for a week was followed by more happiness and fewer depressive symptoms in one well-known experiment by Seligman et al. (2005). Later replications report smaller, less consistent effects.'
            )
          ),

          // Sources
          h('div', { style: { padding: 16, borderRadius: 12, background: _viaBg('#0f172a'), border: '1px solid ' + _viaBd('#1e293b'), marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _viaFg('#fcd34d'), fontSize: 16 } }, '📚 Sources and learn more'),
            h('div', { style: { fontSize: 12, color: _viaFg('#94a3b8'), marginBottom: 10, lineHeight: 1.55 } }, 'Authoritative resources for the VIA framework.'),
            sourceCard('Peterson, C. and Seligman, M. E. P. (2004)', 'Character Strengths and Virtues: A Handbook and Classification, Oxford University Press', 'The 800-page foundational handbook. Defines the 24 strengths, their cross-cultural basis, and the supporting evidence.', null),
            sourceCard('VIA Institute on Character', 'viacharacter.org', 'The home of the VIA Survey (free) and an extensive open library of research articles. Take the actual survey here.', 'https://www.viacharacter.org/'),
            sourceCard('Niemiec, R. M. (2018)', 'Character Strengths Interventions: A Field Guide for Practitioners, Hogrefe Publishing', 'Practitioner manual for using VIA strengths in coaching, therapy, and education.', null),
            sourceCard('Niemiec, R. M. and Pearce, R. (2021)', '"The Practice of Character Strengths" (open access), Frontiers in Psychology', 'Recent open-access review of where the field is.', null)
          ),

          // Honest limits
          h('div', { style: { padding: 16, borderRadius: 12, background: _viaHC ? '#000000' : (_viaL ? '#fffbeb' : 'rgba(245,158,11,0.08)'), borderTop: '1px solid ' + (_viaHC ? '#ffff00' : 'rgba(245,158,11,0.3)'), borderRight: '1px solid ' + (_viaHC ? '#ffff00' : 'rgba(245,158,11,0.3)'), borderBottom: '1px solid ' + (_viaHC ? '#ffff00' : 'rgba(245,158,11,0.3)'), borderLeft: '3px solid ' + _viaBd('#f59e0b'), marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _viaFg('#fcd34d'), fontSize: 15 } }, '⚖️ Honest limits'),
            h('ul', { style: { margin: 0, padding: '0 0 0 20px', color: _viaFg('#fde68a'), fontSize: 13, lineHeight: 1.75 } },
              h('li', null, 'The 24-strength list is the result of cross-cultural philosophical analysis. It is not a neutral, value-free measure; it reflects choices about what counts as a strength. Other classifications would yield other lists.'),
              h('li', null, 'Positive psychology has been critiqued (by Barbara Ehrenreich and others) for overemphasizing individual mindset in a way that can obscure structural causes of suffering. Your strengths matter; they do not fix unjust circumstances.'),
              h('li', null, 'The self-sort version in this tool is reflective practice, not psychometrics. Two students who rate themselves at different times of day or in different moods can get different rankings.'),
              h('li', null, 'A "weak" strength is not a deficit you need to fix. The whole point of focusing on signature strengths is to lean into what is already vibrant in you.')
            )
          ),

          h('div', { style: { padding: 12, borderRadius: 10, background: _viaHC ? '#000000' : (_viaL ? '#fffbeb' : 'rgba(245,158,11,0.10)'), borderTop: '1px solid ' + (_viaHC ? '#ffff00' : 'rgba(245,158,11,0.3)'), borderRight: '1px solid ' + (_viaHC ? '#ffff00' : 'rgba(245,158,11,0.3)'), borderBottom: '1px solid ' + (_viaHC ? '#ffff00' : 'rgba(245,158,11,0.3)'), borderLeft: '3px solid ' + _viaBd('#f59e0b'), fontSize: 12.5, color: _viaFg('#fde68a'), lineHeight: 1.6 } },
            h('strong', null, '📝 Notes for educators: '),
            'For a class activity, point students to the free VIA Survey at viacharacter.org first; use this tool for follow-up reflection and ongoing reference. A productive Crew or advisory conversation: "Pick one of your signature strengths and tell us about one time you used it well in the last week." Strengths-spotting in other students is a powerful Crew practice if framed carefully.'
          ),

          softPointer()
        );
      }

      function sourceCard(authorYear, title, blurb, url) {
        return h('div', { style: { padding: 10, borderRadius: 8, background: _viaBg('#1e293b'), border: '1px solid ' + _viaBd('#334155'), marginBottom: 8 } },
          h('div', { style: { fontSize: 12, color: _viaFg('#fcd34d'), fontWeight: 700, marginBottom: 2 } }, authorYear),
          url
            ? h('a', { href: url, target: '_blank', rel: 'noopener noreferrer',
                style: { fontSize: 13, color: _viaFg('#fde68a'), fontWeight: 700, textDecoration: 'underline', display: 'inline-flex', alignItems: 'center', minHeight: 44, marginBottom: 4 } }, title + ' ↗')
            : h('div', { style: { fontSize: 13, color: _viaFg('#fde68a'), fontWeight: 700, marginBottom: 4 } }, title),
          h('div', { style: { fontSize: 12, color: _viaFg('#cbd5e1'), lineHeight: 1.55 } }, blurb)
        );
      }

      var body;
      if (view === 'sort') body = renderSort();
      else if (view === 'reflect') body = renderReflect();
      else if (view === 'print') body = renderPrintView();
      else if (view === 'about') body = renderAbout();
      else body = renderOverview();

      return h('div', { className: 'selh-via', style: { maxWidth: 880, margin: '0 auto', padding: 16 }, role: 'region', 'aria-label': __alloT('sel.viastrengths.a11y_via_character_strengths', "VIA Character Strengths") },
        header(),
        navTabs(),
        (d._crisisTier >= 3 && window.SelHub && typeof window.SelHub.renderCrisisResources === 'function')
          ? window.SelHub.renderCrisisResources(h, _viaBand) : null,
        h('div', { id: 'via-tab-panel', role: 'tabpanel', 'aria-labelledby': 'via-tab-' + view }, body)
      );
    }
  });

})();
}
