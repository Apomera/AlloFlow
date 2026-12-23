// ═══════════════════════════════════════════════════════════════
// sel_tool_valuescommittedaction.js — Values & Committed Action
// An ACT (Acceptance and Commitment Therapy) tool. Three steps:
//   1. Sort values cards (broad life directions, not goals)
//   2. Pick top 5-10 that feel most central
//   3. Define committed actions: small concrete things that move
//      you in the direction of those values
//
// Uses Hayes/Strosahl/Wilson ACT framework, with DNA-V adolescent
// framing (Discoverer, Noticer, Advisor, Values) from Hayes,
// Ciarrochi, and Bailey where useful.
//
// Registered tool ID: "valuesCommittedAction"
// Category: self-direction
// ═══════════════════════════════════════════════════════════════

window.SelHub = window.SelHub || {
  _registry: {}, _order: [],
  registerTool: function(id, config) { config.id = id; config.ready = config.ready !== false; this._registry[id] = config; if (this._order.indexOf(id) === -1) this._order.push(id); },
  isRegistered: function(id) { return !!this._registry[id]; },
  renderTool: function(id, ctx) { var tool = this._registry[id]; if (!tool || !tool.render) return null; return tool.render(ctx); }
};

if (!(window.SelHub.isRegistered && window.SelHub.isRegistered('valuesCommittedAction'))) {
(function() {
  'use strict';

  (function() {
    if (document.getElementById('allo-live-valuescommitted')) return;
    var liveRegion = document.createElement('div');
    liveRegion.id = 'allo-live-valuescommitted';
    liveRegion.setAttribute('aria-live', 'polite');
    liveRegion.setAttribute('aria-atomic', 'true');
    liveRegion.setAttribute('role', 'status');
    liveRegion.className = 'sr-only';
    liveRegion.style.cssText = 'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);border:0';
    document.body.appendChild(liveRegion);
  })();

  (function() {
    if (typeof document === 'undefined' || !document.head || document.getElementById('allo-vca-a11y-css')) return;
    var st = document.createElement('style');
    st.id = 'allo-vca-a11y-css';
    st.textContent =
      '.selh-vca button:focus-visible, .selh-vca input:focus-visible, .selh-vca a:focus-visible, .selh-vca [tabindex]:focus-visible { outline: 3px solid #818cf8 !important; outline-offset: 2px !important; }\n' +
      '@media (prefers-reduced-motion: reduce) { .selh-vca *, .selh-vca *::before, .selh-vca *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; } }\n' +
      '@media (forced-colors: active) { .selh-vca button, .selh-vca input { forced-color-adjust: auto; } .selh-vca button:focus-visible, .selh-vca input:focus-visible, .selh-vca a:focus-visible { outline: 2px solid Highlight !important; outline-offset: 2px !important; } }\n';
    document.head.appendChild(st);
  })();

  function isImeComposing(e) {
    return !!(e && (e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || (e.nativeEvent && e.nativeEvent.keyCode === 229)));
  }

  // The values deck: ~50 broad life directions grouped by domain.
  // ACT values are VERBS/ADVERBS describing how you want to be, not
  // achievements. We use noun phrases for readability but each
  // implies a way of being.
  var VALUE_CARDS = [
    // Connection
    { id: 'family',     domain: 'Connection', label: 'Family closeness',     blurb: 'Being present and connected to the people I live with.' },
    { id: 'friendship', domain: 'Connection', label: 'Deep friendship',      blurb: 'Real bonds where I am known and I know them back.' },
    { id: 'romance',    domain: 'Connection', label: 'Romantic partnership', blurb: 'Loving and being loved as a partner.' },
    { id: 'community',  domain: 'Connection', label: 'Belonging in community', blurb: 'Being part of a group bigger than me.' },
    { id: 'mentorship', domain: 'Connection', label: 'Mentoring or being mentored', blurb: 'Teaching others, learning from someone wiser.' },
    { id: 'animals',    domain: 'Connection', label: 'Connection with animals', blurb: 'My relationship with pets, wildlife, the non-human world.' },

    // Growth & Learning
    { id: 'learning',   domain: 'Growth', label: 'Lifelong learning',     blurb: 'Always being curious; reading, asking, exploring.' },
    { id: 'mastery',    domain: 'Growth', label: 'Mastery of a craft',    blurb: 'Getting really good at something I care about.' },
    { id: 'challenge',  domain: 'Growth', label: 'Embracing challenge',   blurb: 'Doing hard things on purpose.' },
    { id: 'creativity', domain: 'Growth', label: 'Creativity',            blurb: 'Making things; expressing through art, writing, music, code.' },
    { id: 'discovery',  domain: 'Growth', label: 'Discovery and adventure', blurb: 'Going where I have not been; trying new things.' },
    { id: 'wisdom',     domain: 'Growth', label: 'Wisdom',                blurb: 'Building understanding that lasts.' },

    // Health & Body
    { id: 'fitness',    domain: 'Health', label: 'Physical fitness',     blurb: 'A body that can do what I ask of it.' },
    { id: 'rest',       domain: 'Health', label: 'Rest and recovery',    blurb: 'Real sleep; downtime; refilling the well.' },
    { id: 'nourish',    domain: 'Health', label: 'Nourishment',          blurb: 'Eating in a way that takes care of me.' },
    { id: 'nature',     domain: 'Health', label: 'Time in nature',       blurb: 'Outside; the air, water, trees, sky.' },

    // Service & Contribution
    { id: 'helping',    domain: 'Service', label: 'Helping people',      blurb: 'Being useful to others.' },
    { id: 'justice',    domain: 'Service', label: 'Working for justice', blurb: 'Standing against unfair things.' },
    { id: 'care',       domain: 'Service', label: 'Caretaking',          blurb: 'Looking after people who need it.' },
    { id: 'teaching',   domain: 'Service', label: 'Teaching others',     blurb: 'Sharing what I know.' },
    { id: 'protect',    domain: 'Service', label: 'Protecting',          blurb: 'Keeping safe the people, places, and things I love.' },
    { id: 'planet',     domain: 'Service', label: 'Caring for the planet', blurb: 'Stewardship of the earth and its creatures.' },

    // Character & Self
    { id: 'honesty',    domain: 'Character', label: 'Honesty',           blurb: 'Telling the truth, including when it is hard.' },
    { id: 'courage',    domain: 'Character', label: 'Courage',           blurb: 'Acting despite fear when it matters.' },
    { id: 'kindness',   domain: 'Character', label: 'Kindness',          blurb: 'Treating people with care, including strangers.' },
    { id: 'humility',   domain: 'Character', label: 'Humility',          blurb: 'Not needing to be the smartest one in the room.' },
    { id: 'integrity',  domain: 'Character', label: 'Integrity',         blurb: 'Doing what I said I would do.' },
    { id: 'persistence',domain: 'Character', label: 'Persistence',       blurb: 'Sticking with things; finishing what I start.' },
    { id: 'flexibility',domain: 'Character', label: 'Flexibility',       blurb: 'Adjusting when the plan changes.' },
    { id: 'forgive',    domain: 'Character', label: 'Forgiveness',       blurb: 'Letting go of grudges; allowing repair.' },

    // Expression & Spirit
    { id: 'humor',      domain: 'Expression', label: 'Humor',           blurb: 'Bringing laughter; not taking myself too seriously.' },
    { id: 'beauty',     domain: 'Expression', label: 'Beauty',          blurb: 'Noticing what is beautiful; making things beautiful.' },
    { id: 'play',       domain: 'Expression', label: 'Play',            blurb: 'Time that is for joy, not productivity.' },
    { id: 'spirit',     domain: 'Expression', label: 'Spirituality / faith', blurb: 'My relationship with something bigger than me.' },
    { id: 'culture',    domain: 'Expression', label: 'My culture / heritage', blurb: 'Living in connection to where my people come from.' },
    { id: 'meaning',    domain: 'Expression', label: 'Meaning',          blurb: 'A sense that what I do matters.' },

    // Independence & Voice
    { id: 'autonomy',   domain: 'Independence', label: 'Autonomy',       blurb: 'Making my own choices about my own life.' },
    { id: 'voice',      domain: 'Independence', label: 'Speaking up',    blurb: 'Saying what I think, including when others disagree.' },
    { id: 'security',   domain: 'Independence', label: 'Security',       blurb: 'Stability; knowing what comes next.' },
    { id: 'freedom',    domain: 'Independence', label: 'Freedom',        blurb: 'Time and space that are mine to use.' },

    // Future
    { id: 'leadership', domain: 'Future', label: 'Leadership',           blurb: 'Bringing others toward something good.' },
    { id: 'innovation', domain: 'Future', label: 'Innovation',           blurb: 'Building things that did not exist before.' },
    { id: 'legacy',     domain: 'Future', label: 'Leaving a legacy',     blurb: 'Doing something that lasts after me.' },
    { id: 'craft_work', domain: 'Future', label: 'Meaningful work',      blurb: 'A job or vocation that matters to me.' }
  ];

  function defaultState() {
    return {
      view: 'home',
      ratings: {},          // valueId -> 'core' | 'meaningful' | 'not_me'
      topValues: [],        // chosen top values (in order)
      actions: {},          // valueId -> [{text, done}]
      lastUpdated: null
    };
  }

  function todayISO() {
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var dd = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + dd;
  }

  window.SelHub.registerTool('valuesCommittedAction', {
    icon: '🧭',
    label: 'Values & Action',
    desc: 'Sort what actually matters to you, name your top values, and turn each into a small concrete action you will do this week. From Acceptance and Commitment Therapy (ACT), with DNA-V adolescent framing. The ACT distinction between values (directions) and goals (destinations) is what makes this useful.',
    color: 'indigo',
    category: 'self-direction',
    render: function(ctx) {
      var __alloT = function (key, fb) { var v = null; try { v = typeof ctx.t === 'function' ? ctx.t(key) : null; } catch (e) { v = null; } return (typeof v === 'string' && v && v !== key) ? v : fb; };
      // ── Host theme remap (INVERSE: dark-base) — dark = identity, +light/high-contrast ──
      var _vcaT = (ctx && ctx.theme) || {};
      var _vcaHC = !!_vcaT.isContrast, _vcaL = !_vcaHC && !_vcaT.isDark;
      var _vca_BGL = {'#0f172a':'#f8fafc','#1e293b':'#ffffff'}, _vca_BGH = {'#0f172a':'#000000','#a855f7':'#000000','#7e22ce':'#000000','#1e293b':'#000000','#15803d':'#000000','#92400e':'#000000','#334155':'#000000','#fff':'#000000','#4f46e5':'#000000'};
      var _vca_FGL = {'#cbd5e1':'#334155','#a5b4fc':'#3730a3','#94a3b8':'#475569','#64748b':'#475569','#e0e7ff':'#3730a3','#e2e8f0':'#1e293b','#e9d5ff':'#581c87','#fcd34d':'#78350f','#fde68a':'#92400e','#bbf7d0':'#166534','#818cf8':'#4338ca','#22c55e':'#166534','#f59e0b':'#92400e','#0ea5e9':'#0369a1','#a855f7':'#7e22ce'}, _vca_FGH = {'#a855f7':'#ffff00','#818cf8':'#ffff00','#0ea5e9':'#ffff00','#cbd5e1':'#ffff00','#a5b4fc':'#ffff00','#94a3b8':'#ffff00','#e0e7ff':'#ffff00','#e2e8f0':'#ffff00','#22c55e':'#ffff00','#f59e0b':'#ffff00','#fff':'#ffff00','#e9d5ff':'#ffff00','#bbf7d0':'#ffff00','#0f172a':'#ffff00','#64748b':'#ffff00','#475569':'#ffff00','#fcd34d':'#ffff00','#fde68a':'#ffff00'};
      var _vca_BDL = {'#334155':'#cbd5e1','#1e293b':'#cbd5e1','#475569':'#cbd5e1'}, _vca_BDH = {'#334155':'#ffff00','#818cf8':'#ffff00','#1e293b':'#ffff00','#6366f1':'#ffff00','#a855f7':'#ffff00','#22c55e':'#ffff00','#475569':'#ffff00','#cbd5e1':'#ffff00','#4f46e5':'#ffff00','#f59e0b':'#ffff00'};
      var _vcaBg = function(h){ return _vcaHC ? (_vca_BGH[h]||h) : (_vcaL ? (_vca_BGL[h]||h) : h); };
      var _vcaFg = function(h){ return _vcaHC ? (_vca_FGH[h]||h) : (_vcaL ? (_vca_FGL[h]||h) : h); };
      var _vcaBd = function(h){ return _vcaHC ? (_vca_BDH[h]||h) : (_vcaL ? (_vca_BDL[h]||h) : h); };
      var React = ctx.React;
      var h = React.createElement;
      var labToolData = ctx.toolData || {};
      var setLabToolData = ctx.setToolData;
      var setSelHubTool = ctx.setSelHubTool;
      var addToast = ctx.addToast;
      var announceToSR = ctx.announceToSR;
      var onSafetyFlag = ctx.onSafetyFlag || null;
      var _vcaBand = (ctx && ctx.gradeBand) || 'high';

      var rawD = labToolData.valuesCommittedAction;
      var d = (rawD && typeof rawD === 'object' && !Array.isArray(rawD)) ? rawD : defaultState();
      var safeRatings = (d.ratings && typeof d.ratings === 'object' && !Array.isArray(d.ratings)) ? d.ratings : {};
      var safeTopValues = Array.isArray(d.topValues) ? d.topValues : [];
      var safeActions = (d.actions && typeof d.actions === 'object' && !Array.isArray(d.actions)) ? d.actions : {};
      function setVCA(patch) {
        setLabToolData(function(prev) {
          var prior = (prev && prev.valuesCommittedAction && typeof prev.valuesCommittedAction === 'object' && !Array.isArray(prev.valuesCommittedAction)) ? prev.valuesCommittedAction : defaultState();
          var resolved = typeof patch === 'function' ? patch(prior) : patch;
          if (!resolved || typeof resolved !== 'object') return prev;
          var next = Object.assign({}, prior, resolved);
          if (resolved.ratings || resolved.topValues || resolved.actions) next.lastUpdated = todayISO();
          return Object.assign({}, prev, { valuesCommittedAction: next });
        });
      }
      function scanValuesText(text) {
        var trimmed = String(text || '').trim();
        if (!trimmed || !window.SelHub) return false;
        var blocked = false;
        if (typeof window.SelHub.safeRehearseCheck === 'function') {
          var chk = window.SelHub.safeRehearseCheck(trimmed, { toolId: 'valuesCommittedAction', onSafetyFlag: onSafetyFlag });
          if (chk && chk.action === 'block') blocked = true;
        }
        if (!blocked && typeof window.SelHub.scanForCrisis === 'function') {
          var scan = window.SelHub.scanForCrisis(trimmed);
          if (scan && scan.triggered) {
            blocked = true;
            if (typeof onSafetyFlag === 'function') {
              try { onSafetyFlag({ toolId: 'valuesCommittedAction', tier: 3, snippet: trimmed.slice(0, 120) }); } catch (_) {}
            }
          }
        }
        if (blocked) {
          setVCA({ _crisisTier: 3 });
          if (typeof window.SelHub.showCrisisModal === 'function') {
            window.SelHub.showCrisisModal({ toolName: 'Values & Committed Action', contentSnippet: trimmed });
          }
        }
        return blocked;
      }
      var VALID_VIEWS = ['home', 'sort', 'top', 'actions', 'print', 'about'];
      var view = VALID_VIEWS.indexOf(d.view) !== -1 ? d.view : 'home';
      function announceVCA(msg) {
        if (!msg) return;
        if (typeof announceToSR === 'function') { try { announceToSR(msg); } catch (_) {} }
        if (typeof document !== 'undefined') {
          var lr = document.getElementById('allo-live-valuescommitted');
          if (lr) lr.textContent = msg;
        }
      }
      function goto(v) { setVCA({ view: v }); }
      function printNow() { try { (window.SelHub && typeof window.SelHub.printCurrentPage === "function" ? window.SelHub.printCurrentPage() : window.print()); } catch (e) {} }

      function header() {
        return h('div', { className: 'no-print', style: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12, flexWrap: 'wrap' } },
          h('div', { style: { flex: 1, minWidth: 260 } },
            h('h2', { style: { margin: 0, color: _vcaFg('#a5b4fc'), fontSize: 22, fontWeight: 900 } }, '🧭 Values & Action'),
            h('div', { style: { fontSize: 12, color: _vcaFg('#94a3b8'), marginTop: 4, lineHeight: 1.5 } }, 'Name what matters, then move toward it on purpose.')
          )
        );
      }

      function navTabs() {
        var tabs = [
          { id: 'home', label: 'Overview', icon: '🧭' },
          { id: 'sort', label: 'Sort values', icon: '🃏' },
          { id: 'top', label: 'My top values', icon: '⭐' },
          { id: 'actions', label: 'Committed actions', icon: '✓' },
          { id: 'print', label: 'Print', icon: '🖨' },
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
            var el = typeof document !== 'undefined' ? document.getElementById('vca-tab-' + target.id) : null;
            if (el && typeof el.focus === 'function') el.focus();
          }, 0);
        }
        return h('div', { className: 'no-print', role: 'tablist', 'aria-label': __alloT('sel.valuescommittedaction.a11y_values_and_action_sections', "Values and Action sections"),
          style: { display: 'flex', gap: 6, marginBottom: 16, flexWrap: 'wrap' } },
          tabs.map(function(t, idx) {
            var active = view === t.id;
            return h('button', { key: t.id, type: 'button', id: 'vca-tab-' + t.id, onClick: function() { goto(t.id); },
              onKeyDown: function(e) { onTabKeyDown(e, idx); },
              role: 'tab', 'aria-selected': active, tabIndex: active ? 0 : -1, 'aria-controls': 'vca-panel',
              style: { padding: '10px 14px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 8, border: '1px solid ' + (active ? _vcaBd('#818cf8') : _vcaBd('#334155')),
                background: active ? (_vcaHC ? '#000000' : 'rgba(129,140,248,0.18)') : _vcaBg('#1e293b'),
                color: active ? _vcaFg('#e0e7ff') : _vcaFg('#cbd5e1'), cursor: 'pointer', fontSize: 12, fontWeight: 700 } },
              t.icon + ' ' + t.label);
          })
        );
      }

      function softPointer() {
        return h('div', { className: 'no-print',
          style: { marginTop: 16, padding: '8px 12px', borderRadius: 8, background: _vcaHC ? '#000000' : (_vcaL ? '#f8fafc' : 'rgba(15,23,42,0.5)'), border: '1px solid ' + _vcaBd('#334155'), fontSize: 11, color: _vcaFg('#94a3b8'), lineHeight: 1.5, fontStyle: 'italic' }
        },
          'Values work is about direction, not destination. There is no failure in this tool, only direction. Crisis Text Line: text HOME to 741741 if you need support.'
        );
      }

      function rated(id) { return Object.prototype.hasOwnProperty.call(safeRatings, id) ? safeRatings[id] : undefined; }
      function coreCount() { return Object.keys(safeRatings).filter(function(k) { return safeRatings[k] === 'core'; }).length; }
      function actionCount() {
        var total = 0;
        Object.keys(safeActions).forEach(function(k) { total += (Array.isArray(safeActions[k]) ? safeActions[k] : []).length; });
        return total;
      }

      function valuesCommandPanel(rc, topCount, acts) {
        var core = coreCount();
        var done = 0;
        Object.keys(safeActions).forEach(function(k) {
          (Array.isArray(safeActions[k]) ? safeActions[k] : []).forEach(function(a) { if (a && a.done) done += 1; });
        });
        function stat(label, value, color) {
          return h('div', { style: { padding: 10, borderRadius: 8, background: _vcaBg('#0f172a'), border: '1px solid ' + _vcaBd('#1e293b') } },
            h('div', { style: { fontSize: 11, color: _vcaFg('#94a3b8'), fontWeight: 800, textTransform: 'uppercase', marginBottom: 3 } }, label),
            h('div', { style: { fontSize: 20, color: _vcaFg(color), fontWeight: 900 } }, value)
          );
        }
        function route(label, blurb, target, color) {
          return h('button', { type: 'button', onClick: function() { goto(target); }, 'aria-label': label,
            style: { textAlign: 'left', padding: 12, borderRadius: 8, borderTop: '1px solid ' + _vcaBd('#1e293b'), borderRight: '1px solid ' + _vcaBd('#1e293b'), borderBottom: '1px solid ' + _vcaBd('#1e293b'), borderLeft: '3px solid ' + (_vcaHC ? '#ffff00' : color), background: _vcaBg('#0f172a'), color: _vcaFg('#e2e8f0'), cursor: 'pointer', minHeight: 92 } },
            h('div', { style: { fontSize: 13, color: _vcaFg(color), fontWeight: 900, marginBottom: 4 } }, label),
            h('div', { style: { fontSize: 11.5, color: _vcaFg('#94a3b8'), lineHeight: 1.5 } }, blurb)
          );
        }
        return h('section', { className: 'no-print', 'aria-label': __alloT('sel.valuescommittedaction.a11y_values_and_committed_action_workspace_summary', "Values and committed action workspace summary"),
          style: { padding: 14, borderRadius: 12, background: _vcaHC ? '#000000' : (_vcaL ? '#eef2ff' : 'linear-gradient(135deg, rgba(129,140,248,0.16) 0%, rgba(15,23,42,0.62) 70%)'), border: '1px solid ' + (_vcaHC ? '#ffff00' : 'rgba(129,140,248,0.34)'), marginBottom: 14 } },
          h('div', { style: { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 12 } },
            h('div', { style: { flex: 1, minWidth: 220 } },
              h('div', { style: { fontSize: 12, color: _vcaFg('#a5b4fc'), fontWeight: 900, textTransform: 'uppercase', marginBottom: 2 } }, 'Direction board'),
              h('div', { style: { fontSize: 13, color: _vcaFg('#e2e8f0'), lineHeight: 1.55 } }, 'Move from a big deck of values to a few small actions you can actually do.')
            ),
            h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(84px, 1fr))', gap: 6, flex: '1 1 260px' } },
              stat('Sorted', rc + '/' + VALUE_CARDS.length, '#818cf8'),
              stat('Core', String(core), '#22c55e'),
              stat('Done', done + '/' + acts, '#f59e0b')
            )
          ),
          h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 8 } },
            route('Sort values', 'Mark what is core, meaningful, or not really you.', 'sort', '#818cf8'),
            route('Choose top values', topCount ? topCount + ' selected. Refine the short list.' : 'Pick 3 to 5 that matter right now.', 'top', '#a855f7'),
            route('Commit actions', acts ? acts + ' action' + (acts === 1 ? '' : 's') + ' listed.' : 'Turn values into small weekly moves.', 'actions', '#22c55e')
          )
        );
      }

      // ═══════════════════════════════════════════════════════════
      // HOME — overview + 3-step roadmap
      // ═══════════════════════════════════════════════════════════
      function renderHome() {
        var rc = Object.keys(safeRatings).length;
        var topCount = safeTopValues.length;
        var acts = actionCount();

        return h('div', null,
          valuesCommandPanel(rc, topCount, acts),
          h('div', { style: { padding: 18, borderRadius: 14, background: _vcaHC ? '#000000' : (_vcaL ? '#eef2ff' : 'linear-gradient(135deg, rgba(129,140,248,0.16) 0%, rgba(15,23,42,0.4) 60%)'), border: '1px solid ' + (_vcaHC ? '#ffff00' : 'rgba(129,140,248,0.4)'), marginBottom: 14 } },
            h('div', { style: { fontSize: 22, fontWeight: 900, color: _vcaFg('#e0e7ff'), marginBottom: 4 } }, 'Values direct your action.'),
            h('p', { style: { margin: 0, color: _vcaFg('#cbd5e1'), fontSize: 13.5, lineHeight: 1.65 } },
              'A value is not a goal. A goal is a destination you can reach and check off. A value is a direction you keep moving in. "Be a kind person" is a value. "Apologize to my sister tomorrow" is a goal that points in the direction of that value.'
            )
          ),

          // Three-step roadmap
          stepCard(1, 'Sort the values', 'Look at ~45 values. Mark each one core to you, meaningful, or not really me.', rc + ' / ' + VALUE_CARDS.length + ' sorted', function() { goto('sort'); }, '#0ea5e9'),
          stepCard(2, 'Pick your top values', 'From your core values, choose 3-5 that feel most central right now.', topCount + ' chosen', function() { goto('top'); }, '#a855f7'),
          stepCard(3, 'Commit to small actions', 'For each top value, list 1-3 concrete things you will do this week.', acts + ' action' + (acts === 1 ? '' : 's'), function() { goto('actions'); }, '#22c55e'),

          h('div', { style: { padding: 12, borderRadius: 10, background: 'rgba(129,140,248,0.10)', borderTop: '1px solid rgba(129,140,248,0.3)', borderRight: '1px solid rgba(129,140,248,0.3)', borderBottom: '1px solid rgba(129,140,248,0.3)', borderLeft: '3px solid #818cf8', fontSize: 12.5, color: _vcaFg('#e0e7ff'), lineHeight: 1.6, marginTop: 12 } },
            h('strong', null, '🧠 The ACT shift: '),
            'When you cannot reach a goal (it gets blocked, life changes, you fail), you can still LIVE the value. If "kindness" is a value, you can do kindness today regardless of whether anyone notices. Values keep working when goals stop.'
          ),

          softPointer()
        );
      }

      function stepCard(stepNum, title, blurb, status, onClick, color) {
        return h('button', { type: 'button', onClick: onClick, 'aria-label': 'Go to step ' + stepNum + ': ' + title,
          style: { width: '100%', textAlign: 'left', padding: 14, minHeight: 44, borderRadius: 10, borderTop: '1px solid #1e293b', borderRight: '1px solid #1e293b', borderBottom: '1px solid #1e293b', borderLeft: '4px solid ' + color, background: _vcaBg('#0f172a'), cursor: 'pointer', marginBottom: 10, color: _vcaFg('#e2e8f0') } },
          h('div', { style: { display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 4 } },
            h('span', { style: { fontSize: 18, fontWeight: 900, color: _vcaFg(color) } }, 'Step ' + stepNum),
            h('span', { style: { fontSize: 14, fontWeight: 700, color: _vcaFg('#e2e8f0'), flex: 1 } }, title),
            h('span', { style: { fontSize: 11, color: _vcaFg(color), fontWeight: 700 } }, status)
          ),
          h('div', { style: { fontSize: 12, color: _vcaFg('#94a3b8'), lineHeight: 1.55 } }, blurb)
        );
      }

      // ═══════════════════════════════════════════════════════════
      // SORT — rate each value as core / meaningful / not me
      // ═══════════════════════════════════════════════════════════
      function renderSort() {
        function setRating(id, v, label) {
          var clearing = rated(id) === v;
          setVCA(function(prior) {
            var r = Object.assign({}, (prior.ratings && typeof prior.ratings === 'object' && !Array.isArray(prior.ratings)) ? prior.ratings : {});
            if (r[id] === v) delete r[id]; else r[id] = v;
            var patch = { ratings: r };
            if (r[id] !== 'core') {
              var priorTop = Array.isArray(prior.topValues) ? prior.topValues : [];
              if (priorTop.indexOf(id) !== -1) patch.topValues = priorTop.filter(function(x) { return x !== id; });
            }
            return patch;
          });
          if (label) {
            var nice = v === 'core' ? 'Core' : v === 'meaningful' ? 'Meaningful' : 'Not me';
            announceVCA(clearing ? ('Cleared rating for ' + label + '.') : (label + ' marked ' + nice + '.'));
          }
        }

        var domains = {};
        VALUE_CARDS.forEach(function(c) {
          domains[c.domain] = domains[c.domain] || [];
          domains[c.domain].push(c);
        });

        return h('div', null,
          h('div', { style: { padding: 12, borderRadius: 10, background: _vcaHC ? '#000000' : 'rgba(129,140,248,0.10)', borderTop: '1px solid ' + (_vcaHC ? '#ffff00' : 'rgba(129,140,248,0.3)'), borderRight: '1px solid ' + (_vcaHC ? '#ffff00' : 'rgba(129,140,248,0.3)'), borderBottom: '1px solid ' + (_vcaHC ? '#ffff00' : 'rgba(129,140,248,0.3)'), borderLeft: '3px solid ' + _vcaBd('#818cf8'), marginBottom: 14, fontSize: 12.5, color: _vcaFg('#e0e7ff'), lineHeight: 1.65 } },
            h('strong', null, '🃏 Sort each value. '),
            'For each card, pick: ',
            h('span', { style: { color: _vcaFg('#22c55e'), fontWeight: 700 } }, 'CORE'), ' (essential to me), ',
            h('span', { style: { color: _vcaFg('#f59e0b'), fontWeight: 700 } }, 'MEANINGFUL'), ' (matters but not central), or ',
            h('span', { style: { color: _vcaFg('#94a3b8'), fontWeight: 700 } }, 'NOT ME'), ' (not really my thing). You can change later.'
          ),

          Object.keys(domains).map(function(domain) {
            return h('div', { key: domain, style: { marginBottom: 14 } },
              h('div', { style: { fontSize: 11, color: _vcaFg('#a5b4fc'), fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 } }, domain),
              h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 8 } },
                domains[domain].map(function(c) {
                  var r = rated(c.id);
                  return h('div', { key: c.id, style: { padding: 10, borderRadius: 8, background: _vcaBg('#0f172a'), border: '1px solid ' + (r === 'core' ? _vcaBd('#22c55e') : r === 'meaningful' ? _vcaBd('#f59e0b') : _vcaBd('#1e293b')) } },
                    h('div', { style: { fontSize: 13, fontWeight: 700, color: _vcaFg('#e2e8f0'), marginBottom: 2 } }, c.label),
                    h('div', { style: { fontSize: 11, color: _vcaFg('#94a3b8'), lineHeight: 1.5, marginBottom: 8 } }, c.blurb),
                    h('div', { style: { display: 'flex', gap: 4 } },
                      h('button', { type: 'button', onClick: function() { setRating(c.id, 'core', c.label); }, 'aria-label': 'Mark ' + c.label + ' as core', 'aria-pressed': r === 'core',
                        style: { flex: 1, minHeight: 44, padding: '8px 6px', borderRadius: 6, border: '1px solid ' + (r === 'core' ? _vcaBd('#22c55e') : _vcaBd('#475569')), background: r === 'core' ? _vcaBg('#15803d') : 'transparent', color: r === 'core' ? _vcaFg('#fff') : _vcaFg('#22c55e'), cursor: 'pointer', fontSize: 11, fontWeight: 700 } }, 'CORE'),
                      h('button', { type: 'button', onClick: function() { setRating(c.id, 'meaningful', c.label); }, 'aria-label': 'Mark ' + c.label + ' as meaningful', 'aria-pressed': r === 'meaningful',
                        style: { flex: 1, minHeight: 44, padding: '8px 6px', borderRadius: 6, border: '1px solid ' + (r === 'meaningful' ? _vcaBd('#f59e0b') : _vcaBd('#475569')), background: r === 'meaningful' ? _vcaBg('#92400e') : 'transparent', color: r === 'meaningful' ? _vcaFg('#fff') : _vcaFg('#f59e0b'), cursor: 'pointer', fontSize: 11, fontWeight: 700 } }, 'MEANINGFUL'),
                      h('button', { type: 'button', onClick: function() { setRating(c.id, 'not_me', c.label); }, 'aria-label': 'Mark ' + c.label + ' as not me', 'aria-pressed': r === 'not_me',
                        style: { flex: 1, minHeight: 44, padding: '8px 6px', borderRadius: 6, border: '1px solid ' + (r === 'not_me' ? _vcaBd('#475569') : _vcaBd('#475569')), background: r === 'not_me' ? _vcaBg('#334155') : 'transparent', color: r === 'not_me' ? _vcaFg('#fff') : _vcaFg('#94a3b8'), cursor: 'pointer', fontSize: 11, fontWeight: 700 } }, 'NOT ME')
                    )
                  );
                })
              )
            );
          }),

          h('button', { type: 'button', onClick: function() { goto('top'); }, 'aria-label': __alloT('sel.valuescommittedaction.a11y_continue_to_top_values', "Continue to top values"),
            style: { padding: '10px 22px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 10, border: _vcaHC ? '2px solid #ffff00' : 'none', cursor: 'pointer', background: _vcaHC ? '#000000' : 'linear-gradient(135deg, #4338ca 0%, #4f46e5 100%)', color: _vcaFg('#fff'), fontWeight: 800, fontSize: 14, marginTop: 8 } },
            '→ Continue to top values'),

          softPointer()
        );
      }

      // ═══════════════════════════════════════════════════════════
      // TOP — pick top 3-5 from core
      // ═══════════════════════════════════════════════════════════
      function renderTop() {
        var coreList = VALUE_CARDS.filter(function(c) { return rated(c.id) === 'core'; });

        function toggleTop(id, label) {
          var capped = false;
          var wasTop = safeTopValues.indexOf(id) !== -1;
          setVCA(function(prior) {
            var top = (Array.isArray(prior.topValues) ? prior.topValues : []).slice();
            var idx = top.indexOf(id);
            if (idx >= 0) {
              top.splice(idx, 1);
            } else if (top.length < 7) {
              top.push(id);
            } else {
              capped = true;
              return null;
            }
            return { topValues: top };
          });
          if (capped) {
            if (addToast) addToast('Cap at 7 top values. Remove one to add another.', 'info');
            announceVCA('Maximum of 7 top values reached.');
          } else if (label) {
            announceVCA(wasTop ? ('Removed ' + label + ' from top values.') : ('Added ' + label + ' to top values.'));
          }
        }

        if (coreList.length === 0) {
          return h('div', null,
            h('div', { style: { padding: 20, borderRadius: 12, background: _vcaBg('#0f172a'), border: '1px solid ' + _vcaBd('#1e293b'), textAlign: 'center' } },
              h('div', { 'aria-hidden': 'true', style: { fontSize: 36, marginBottom: 8 } }, '🃏'),
              h('div', { style: { color: _vcaFg('#cbd5e1'), fontSize: 14, marginBottom: 4 } }, 'Sort the values first'),
              h('div', { style: { color: _vcaFg('#94a3b8'), fontSize: 12 } }, 'Mark some values as CORE before picking your top ones.'),
              h('button', { type: 'button', onClick: function() { goto('sort'); }, 'aria-label': __alloT('sel.valuescommittedaction.a11y_go_sort', "Go sort"),
                style: { marginTop: 12, padding: '10px 16px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 8, border: '1px solid ' + _vcaBd('#6366f1'), background: _vcaHC ? '#000000' : 'rgba(99,102,241,0.18)', color: _vcaFg('#e0e7ff'), cursor: 'pointer', fontWeight: 700, fontSize: 13 } }, '→ Sort values')
            )
          );
        }

        return h('div', null,
          h('div', { style: { padding: 12, borderRadius: 10, background: _vcaHC ? '#000000' : 'rgba(129,140,248,0.10)', borderTop: '1px solid ' + (_vcaHC ? '#ffff00' : 'rgba(129,140,248,0.3)'), borderRight: '1px solid ' + (_vcaHC ? '#ffff00' : 'rgba(129,140,248,0.3)'), borderBottom: '1px solid ' + (_vcaHC ? '#ffff00' : 'rgba(129,140,248,0.3)'), borderLeft: '3px solid ' + _vcaBd('#818cf8'), marginBottom: 14, fontSize: 12.5, color: _vcaFg('#e0e7ff'), lineHeight: 1.65 } },
            h('strong', null, '⭐ Pick 3-5 that feel most central right now. '),
            'You can star up to 7. These are the values that, if your week ended and you looked back, you would most want to have lived in the direction of.'
          ),

          h('div', { style: { fontSize: 11, color: _vcaFg('#94a3b8'), fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 } }, 'Your core values (' + coreList.length + ')'),
          h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 8 } },
            coreList.map(function(c) {
              var isTop = safeTopValues.indexOf(c.id) !== -1;
              return h('button', { key: c.id, type: 'button', onClick: function() { toggleTop(c.id, c.label); }, 'aria-label': (isTop ? 'Remove ' : 'Add ') + c.label + (isTop ? ' from top values' : ' to top values'), 'aria-pressed': isTop,
                style: { textAlign: 'left', padding: 10, minHeight: 44, borderRadius: 8, border: '2px solid ' + (isTop ? _vcaBd('#a855f7') : _vcaBd('#334155')), background: isTop ? (_vcaHC ? '#000000' : 'rgba(168,85,247,0.18)') : _vcaBg('#0f172a'), cursor: 'pointer', color: _vcaFg('#e2e8f0') } },
                h('div', { style: { display: 'flex', alignItems: 'center', gap: 6 } },
                  h('span', { 'aria-hidden': 'true', style: { fontSize: 18 } }, isTop ? '⭐' : '☆'),
                  h('span', { style: { fontSize: 13, fontWeight: 700, flex: 1 } }, c.label),
                  h('span', { style: { fontSize: 9, color: _vcaFg('#94a3b8'), textTransform: 'uppercase', letterSpacing: 0.5 } }, c.domain)
                ),
                h('div', { style: { fontSize: 11, color: _vcaFg('#94a3b8'), lineHeight: 1.5, marginTop: 4 } }, c.blurb)
              );
            })
          ),

          safeTopValues.length > 0 ? h('div', { style: { padding: 14, borderRadius: 10, background: _vcaHC ? '#000000' : 'rgba(168,85,247,0.10)', borderTop: '1px solid ' + (_vcaHC ? '#ffff00' : 'rgba(168,85,247,0.3)'), borderRight: '1px solid ' + (_vcaHC ? '#ffff00' : 'rgba(168,85,247,0.3)'), borderBottom: '1px solid ' + (_vcaHC ? '#ffff00' : 'rgba(168,85,247,0.3)'), borderLeft: '3px solid ' + _vcaBd('#a855f7'), marginTop: 14 } },
            h('div', { style: { fontSize: 13, fontWeight: 800, color: _vcaFg('#e9d5ff'), marginBottom: 6 } }, '⭐ Your top values'),
            h('div', { style: { fontSize: 14, color: _vcaFg('#e2e8f0'), lineHeight: 1.7 } },
              safeTopValues.map(function(id) {
                var c = VALUE_CARDS.find(function(x) { return x.id === id; });
                return c ? c.label : null;
              }).filter(Boolean).join('  ·  ')
            ),
            h('button', { type: 'button', onClick: function() { goto('actions'); }, style: { marginTop: 10, padding: '10px 16px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 8, border: _vcaHC ? '2px solid #ffff00' : 'none', cursor: 'pointer', background: _vcaBg('#7e22ce'), color: _vcaFg('#fff'), fontWeight: 800, fontSize: 13 } }, '→ Define committed actions')
          ) : null,

          softPointer()
        );
      }

      // ═══════════════════════════════════════════════════════════
      // ACTIONS — committed action per top value
      // ═══════════════════════════════════════════════════════════
      function renderActions() {
        var top = safeTopValues;
        if (top.length === 0) {
          return h('div', null,
            h('div', { style: { padding: 20, borderRadius: 12, background: _vcaBg('#0f172a'), border: '1px solid ' + _vcaBd('#1e293b'), textAlign: 'center' } },
              h('div', { 'aria-hidden': 'true', style: { fontSize: 36, marginBottom: 8 } }, '⭐'),
              h('div', { style: { color: _vcaFg('#cbd5e1'), fontSize: 14, marginBottom: 4 } }, 'Pick your top values first'),
              h('button', { type: 'button', onClick: function() { goto('top'); }, style: { marginTop: 12, padding: '10px 16px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 8, border: '1px solid ' + _vcaBd('#a855f7'), background: _vcaHC ? '#000000' : 'rgba(168,85,247,0.18)', color: _vcaFg('#e9d5ff'), cursor: 'pointer', fontWeight: 700, fontSize: 13 } }, '→ Pick top values')
            )
          );
        }

        function addAction(valueId) {
          var input = document.getElementById('vca-action-' + valueId);
          var text = input ? input.value.trim() : '';
          if (!text) { if (typeof addToast === 'function') addToast('Add a few words first, then press the button again.', 'info'); return; }
          if (scanValuesText(text)) { input.value = ''; return; }
          setVCA(function(prior) {
            var priorActs = (prior.actions && typeof prior.actions === 'object' && !Array.isArray(prior.actions)) ? prior.actions : {};
            var actions = Object.assign({}, priorActs);
            var list = Array.isArray(actions[valueId]) ? actions[valueId] : [];
            actions[valueId] = list.concat([{ text: text, done: false }]);
            return { actions: actions };
          });
          input.value = '';
          announceVCA('Added committed action: ' + text);
        }
        function removeAction(valueId, idx) {
          setVCA(function(prior) {
            var priorActs = (prior.actions && typeof prior.actions === 'object' && !Array.isArray(prior.actions)) ? prior.actions : {};
            var actions = Object.assign({}, priorActs);
            var list = Array.isArray(actions[valueId]) ? actions[valueId].slice() : [];
            list.splice(idx, 1);
            actions[valueId] = list;
            return { actions: actions };
          });
          announceVCA('Removed committed action.');
        }
        function toggleDone(valueId, idx) {
          var wasDone = Array.isArray(safeActions[valueId]) && safeActions[valueId][idx] && safeActions[valueId][idx].done;
          setVCA(function(prior) {
            var priorActs = (prior.actions && typeof prior.actions === 'object' && !Array.isArray(prior.actions)) ? prior.actions : {};
            var actions = Object.assign({}, priorActs);
            var list = Array.isArray(actions[valueId]) ? actions[valueId].slice() : [];
            if (!list[idx] || typeof list[idx] !== 'object') return null;
            list[idx] = Object.assign({}, list[idx], { done: !list[idx].done });
            actions[valueId] = list;
            return { actions: actions };
          });
          announceVCA(wasDone ? 'Marked action not done.' : 'Marked action done.');
        }

        return h('div', null,
          h('div', { style: { padding: 12, borderRadius: 10, background: _vcaHC ? '#000000' : 'rgba(34,197,94,0.10)', borderTop: '1px solid ' + (_vcaHC ? '#ffff00' : 'rgba(34,197,94,0.3)'), borderRight: '1px solid ' + (_vcaHC ? '#ffff00' : 'rgba(34,197,94,0.3)'), borderBottom: '1px solid ' + (_vcaHC ? '#ffff00' : 'rgba(34,197,94,0.3)'), borderLeft: '3px solid ' + _vcaBd('#22c55e'), marginBottom: 14, fontSize: 12.5, color: _vcaFg('#bbf7d0'), lineHeight: 1.65 } },
            h('strong', null, '✓ Committed action means small and concrete. '),
            'For each top value, name 1-3 things you will DO this week that move in the direction of that value. "Be more kind" is too vague. "Text my sister and ask how her week is" is a committed action.'
          ),

          top.map(function(id) {
            var c = VALUE_CARDS.find(function(x) { return x.id === id; });
            if (!c) return null;
            var actions = Array.isArray(safeActions[id]) ? safeActions[id] : [];
            return h('div', { key: id, style: { padding: 14, borderRadius: 10, background: _vcaBg('#0f172a'), borderTop: '1px solid ' + _vcaBd('#1e293b'), borderRight: '1px solid ' + _vcaBd('#1e293b'), borderBottom: '1px solid ' + _vcaBd('#1e293b'), borderLeft: '3px solid ' + _vcaBd('#22c55e'), marginBottom: 12 } },
              h('div', { style: { display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 8 } },
                h('span', { 'aria-hidden': 'true', style: { fontSize: 20 } }, '⭐'),
                h('div', null,
                  h('div', { style: { fontSize: 14, fontWeight: 800, color: _vcaFg('#e9d5ff') } }, c.label),
                  h('div', { style: { fontSize: 11, color: _vcaFg('#94a3b8') } }, c.blurb)
                )
              ),

              actions.length > 0 ? h('div', { style: { marginBottom: 10 } },
                actions.map(function(a, i) {
                  if (!a || typeof a !== 'object') return null;
                  return h('div', { key: i, style: { display: 'flex', alignItems: 'center', gap: 6, padding: 6, borderRadius: 4, background: a.done ? (_vcaHC ? '#000000' : 'rgba(34,197,94,0.10)') : _vcaBg('#1e293b'), marginBottom: 4 } },
                    h('button', { type: 'button', onClick: function() { toggleDone(id, i); }, 'aria-label': (a.done ? 'Mark not done: ' : 'Mark done: ') + a.text, 'aria-pressed': a.done,
                      style: { padding: '6px 10px', minWidth: 44, minHeight: 44, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', borderRadius: 6, border: '1px solid ' + (a.done ? _vcaBd('#22c55e') : _vcaBd('#475569')), background: a.done ? _vcaBg('#15803d') : 'transparent', color: a.done ? _vcaFg('#fff') : _vcaFg('#94a3b8'), cursor: 'pointer', fontSize: 13, fontWeight: 700 } }, a.done ? '✓' : '○'),
                    h('span', { style: { flex: 1, fontSize: 13, color: a.done ? _vcaFg('#94a3b8') : _vcaFg('#e2e8f0'), textDecoration: a.done ? 'line-through' : 'none' } }, a.text),
                    h('button', { type: 'button', onClick: function() { removeAction(id, i); }, 'aria-label': 'Remove action: ' + a.text,
                      style: { minWidth: 44, minHeight: 44, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: 'transparent', border: '1px solid ' + _vcaBd('#475569'), color: _vcaFg('#94a3b8'), borderRadius: 6, padding: '6px 10px', cursor: 'pointer', fontSize: 12 } }, '✕')
                  );
                })
              ) : null,

              h('div', { style: { display: 'flex', gap: 6, flexWrap: 'wrap' } },
                h('label', { htmlFor: 'vca-action-' + id, className: 'sr-only', style: { position: 'absolute', width: 1, height: 1, padding: 0, margin: -1, overflow: 'hidden', clip: 'rect(0,0,0,0)', border: 0 } }, 'Add an action for ' + c.label),
                h('input', { id: 'vca-action-' + id, type: 'text', placeholder: __alloT('sel.valuescommittedaction.a11y_a_concrete_thing_you_will_do_this_week', "A concrete thing you will do this week..."),
                  onBlur: function(e) { scanValuesText(e.target.value); },
                  onKeyDown: function(e) {
                    if (isImeComposing(e)) return;
                    if (e.key === 'Enter') { e.preventDefault(); addAction(id); }
                    else if (e.key === 'Escape' && e.currentTarget.value) { e.preventDefault(); e.currentTarget.value = ''; announceVCA('Cleared action input.'); }
                  },
                  style: { flex: 1, minWidth: 200, minHeight: 44, boxSizing: 'border-box', padding: 8, borderRadius: 6, border: '1px solid ' + _vcaBd('#334155'), background: _vcaBg('#1e293b'), color: _vcaFg('#e2e8f0'), fontSize: 13 } }),
                h('button', { type: 'button', onClick: function() { addAction(id); }, 'aria-label': 'Add action for ' + c.label,
                  style: { padding: '10px 14px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 6, border: _vcaHC ? '2px solid #ffff00' : 'none', cursor: 'pointer', background: _vcaBg('#15803d'), color: _vcaFg('#fff'), fontWeight: 700, fontSize: 12 } }, '+ Add')
              )
            );
          }),

          h('div', { style: { display: 'flex', gap: 10, flexWrap: 'wrap' } },
            h('button', { type: 'button', onClick: function() { goto('print'); }, 'aria-label': __alloT('sel.valuescommittedaction.a11y_print_my_values_and_actions', "Print my values and actions"),
              style: { padding: '10px 20px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 10, border: _vcaHC ? '2px solid #ffff00' : 'none', cursor: 'pointer', background: _vcaHC ? '#000000' : 'linear-gradient(135deg, #4338ca 0%, #4f46e5 100%)', color: _vcaFg('#fff'), fontWeight: 800, fontSize: 14 } },
              '🖨 Print')
          ),

          softPointer()
        );
      }

      // ═══════════════════════════════════════════════════════════
      // PRINT
      // ═══════════════════════════════════════════════════════════
      function renderPrintView() {
        var top = safeTopValues;
        return h('div', null,
          h('div', { className: 'no-print', style: { display: 'flex', gap: 10, marginBottom: 14, flexWrap: 'wrap', padding: 12, background: _vcaHC ? '#000000' : 'rgba(129,140,248,0.10)', borderRadius: 8, border: '1px solid ' + (_vcaHC ? '#ffff00' : 'rgba(129,140,248,0.3)') } },
            h('div', { style: { flex: 1, minWidth: 200, fontSize: 12.5, color: _vcaFg('#e0e7ff'), lineHeight: 1.55 } },
              h('strong', null, '🖨 Print preview. '),
              'Use your browser\'s print dialog to print or save as PDF.'),
            h('button', { type: 'button', onClick: printNow, style: { padding: '10px 18px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 8, border: _vcaHC ? '2px solid #ffff00' : 'none', cursor: 'pointer', background: _vcaHC ? '#000000' : 'linear-gradient(135deg, #4338ca 0%, #4f46e5 100%)', color: _vcaFg('#fff'), fontWeight: 800, fontSize: 13 } }, '🖨 Print / Save as PDF'),
            h('button', { type: 'button', onClick: function() { goto('home'); }, 'aria-label': __alloT('sel.valuescommittedaction.a11y_back', "Back"),
              style: { padding: '10px 18px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 8, border: '1px solid ' + _vcaBd('#475569'), background: _vcaBg('#1e293b'), color: _vcaFg('#cbd5e1'), cursor: 'pointer', fontWeight: 700, fontSize: 13 } }, '← Back')
          ),

          h('div', {
            id: 'vca-print-region',
            style: { maxWidth: 760, margin: '0 auto', padding: 32, background: _vcaBg('#fff'), color: _vcaFg('#0f172a'), borderRadius: 8, border: '1px solid ' + _vcaBd('#cbd5e1'), fontFamily: '"Helvetica Neue", Arial, sans-serif' }
          },
            h('style', null,
              '@media print { body * { visibility: hidden !important; } ' +
              '#vca-print-region, #vca-print-region * { visibility: visible !important; } ' +
              '#vca-print-region { position: absolute; left: 0; top: 0; width: 100%; box-shadow: none !important; border: none !important; padding: 0 !important; background: #fff !important; color: #000 !important; } ' +
              '#vca-print-region * { background: transparent !important; color: #000 !important; border-color: #888 !important; } ' +
              '.no-print { display: none !important; } ' +
              '@page { margin: 0.5in; } }'
            ),

            h('div', { style: { paddingBottom: 14, marginBottom: 20, borderBottom: '3px solid ' + _vcaBd('#4f46e5') } },
              h('div', { style: { fontSize: 10, color: _vcaFg('#64748b'), textTransform: 'uppercase', letterSpacing: 1, fontWeight: 700, marginBottom: 2 } }, 'Values and Committed Action'),
              h('h1', { style: { margin: 0, fontSize: 26, fontWeight: 900 } }, 'My Values'),
              d.lastUpdated ? h('div', { style: { fontSize: 12, color: _vcaFg('#475569'), marginTop: 4 } }, 'Updated ' + d.lastUpdated) : null
            ),

            top.length > 0
              ? top.map(function(id) {
                  var c = VALUE_CARDS.find(function(x) { return x.id === id; });
                  if (!c) return null;
                  var actions = Array.isArray(safeActions[id]) ? safeActions[id] : [];
                  return h('div', { key: id, style: { marginBottom: 18, pageBreakInside: 'avoid' } },
                    h('div', { style: { display: 'flex', alignItems: 'center', gap: 8, padding: '6px 12px', borderRadius: 4, marginBottom: 6, background: _vcaBg('#4f46e5'), color: _vcaFg('#fff') } },
                      h('span', { style: { fontSize: 13, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.5 } }, '⭐ ' + c.label),
                      h('span', { style: { fontSize: 10, marginLeft: 'auto', opacity: 0.85 } }, c.domain)
                    ),
                    h('div', { style: { padding: '4px 8px', fontSize: 12, color: _vcaFg('#475569'), fontStyle: 'italic', marginBottom: 6 } }, c.blurb),
                    actions.length > 0
                      ? h('ul', { style: { margin: 0, padding: '0 0 0 24px', color: _vcaFg('#0f172a'), fontSize: 13, lineHeight: 1.7 } },
                          actions.map(function(a, i) {
                            if (!a || typeof a !== 'object') return null;
                            return h('li', { key: i, style: { marginBottom: 3, textDecoration: a.done ? 'line-through' : 'none', color: a.done ? _vcaFg('#475569') : _vcaFg('#0f172a') } }, (a.done ? '✓ ' : '☐ ') + a.text);
                          }))
                      : h('div', { style: { padding: 6, fontSize: 11, color: _vcaFg('#475569'), fontStyle: 'italic' } }, '(no committed actions yet)')
                  );
                })
              : h('div', { style: { fontSize: 12, color: _vcaFg('#475569'), fontStyle: 'italic' } }, 'No top values picked yet.'),

            h('div', { style: { marginTop: 20, paddingTop: 12, borderTop: '1px solid #cbd5e1', fontSize: 9, color: _vcaFg('#475569'), textAlign: 'center', lineHeight: 1.5 } },
              'Values and Committed Action from Acceptance and Commitment Therapy (Hayes, Strosahl, Wilson). ',
              'Adolescent framing draws on DNA-V (Louise Hayes, Ciarrochi, Bailey). Created with AlloFlow SEL Hub.'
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
          (window.SelHubStandards && window.SelHubStandards.render ? window.SelHubStandards.render('valuesCommittedAction', h, ctx) : null),

          h('div', { style: { padding: 16, borderRadius: 12, background: _vcaBg('#0f172a'), border: '1px solid #1e293b', marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _vcaFg('#a5b4fc'), fontSize: 16 } }, 'Values vs. goals'),
            h('p', { style: { margin: '0 0 10px', color: _vcaFg('#e2e8f0'), fontSize: 13.5, lineHeight: 1.7 } },
              'The single most important distinction in ACT: values are directions, goals are destinations. Goals can be reached and checked off; values cannot. "Honesty" is a value; "tell the truth in this specific conversation" is a goal that points in that direction. When the goal succeeds, the value lives on; when the goal fails, the value still lives on. Goals are how values become real, but they are not the same as values.'
            ),
            h('p', { style: { margin: 0, color: _vcaFg('#e2e8f0'), fontSize: 13.5, lineHeight: 1.7 } },
              'The shift this opens up: when you fail to reach a goal, you have not failed your values. You can keep moving in the same direction with a different goal.'
            )
          ),

          h('div', { style: { padding: 16, borderRadius: 12, background: _vcaBg('#0f172a'), border: '1px solid #1e293b', marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _vcaFg('#a5b4fc'), fontSize: 16 } }, 'Where ACT comes from'),
            h('p', { style: { margin: 0, color: _vcaFg('#cbd5e1'), fontSize: 13, lineHeight: 1.7 } },
              'Acceptance and Commitment Therapy (ACT, pronounced as the word "act") was developed primarily by Steven C. Hayes starting in the 1980s. ACT sits in the third wave of CBT alongside DBT, mindfulness-based therapies, and others. Its central move is to relate differently to thoughts and feelings (acceptance, defusion) rather than trying to change them, and to commit to actions guided by values. ACT has been extensively evaluated; meta-analyses find efficacy across depression, anxiety, chronic pain, and many other conditions.'
            ),
            h('p', { style: { margin: '10px 0 0', color: _vcaFg('#cbd5e1'), fontSize: 13, lineHeight: 1.7 } },
              'For adolescents specifically, DNA-V (Discoverer, Noticer, Advisor, Values) was developed by Louise Hayes and Joseph Ciarrochi as a developmentally appropriate ACT framework. DNA-V is now taught in many schools and youth mental health programs as the adolescent-facing version of ACT.'
            )
          ),

          h('div', { style: { padding: 16, borderRadius: 12, background: _vcaBg('#0f172a'), border: '1px solid #1e293b', marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _vcaFg('#a5b4fc'), fontSize: 16 } }, '📚 Sources and learn more'),
            h('div', { style: { fontSize: 12, color: _vcaFg('#94a3b8'), marginBottom: 10, lineHeight: 1.55 } }, 'Authoritative resources for ACT and DNA-V.'),
            sourceCard('Hayes, S. C., Strosahl, K. D., and Wilson, K. G. (2011)', 'Acceptance and Commitment Therapy: The Process and Practice of Mindful Change (2nd ed.), Guilford Press', 'The foundational ACT treatment manual.', null),
            sourceCard('Harris, R. (2019)', 'ACT Made Simple (2nd ed.), New Harbinger', 'Accessible practitioner introduction to ACT, widely used in training.', null),
            sourceCard('Hayes, L. L. and Ciarrochi, J. (2015)', 'The Thriving Adolescent: Using Acceptance and Commitment Therapy and Positive Psychology to Help Teens Manage Emotions, Achieve Goals, and Build Connection, New Harbinger', 'The DNA-V adolescent framework. Used widely in schools.', null),
            sourceCard('Ciarrochi, J., Hayes, L., and Bailey, A. (2012)', 'Get Out of Your Mind and Into Your Life for Teens, New Harbinger', 'Workbook version of ACT for adolescents.', null),
            sourceCard('Association for Contextual Behavioral Science', 'contextualscience.org', 'The professional organization for ACT and ACT-adjacent practitioners. Open-access research and training.', 'https://contextualscience.org/'),
            sourceCard('A-Tjak, J. G. L. et al. (2015)', '"A Meta-Analysis of the Efficacy of ACT for Clinically Relevant Mental and Physical Health Problems," Psychotherapy and Psychosomatics, 84(1), 30-36', 'Meta-analytic review of ACT outcomes across conditions.', null)
          ),

          h('div', { style: { padding: 16, borderRadius: 12, background: 'rgba(245,158,11,0.08)', borderTop: '1px solid rgba(245,158,11,0.3)', borderRight: '1px solid rgba(245,158,11,0.3)', borderBottom: '1px solid rgba(245,158,11,0.3)', borderLeft: '3px solid #f59e0b', marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _vcaFg('#fcd34d'), fontSize: 15 } }, '⚖️ Honest limits'),
            h('ul', { style: { margin: 0, padding: '0 0 0 20px', color: _vcaFg('#fde68a'), fontSize: 13, lineHeight: 1.75 } },
              h('li', null, 'ACT was developed in a Western therapeutic tradition. The values list is broad but reflects cultural assumptions; if a core value of yours is not on the list, add it in your own words.'),
              h('li', null, 'The values vs goals distinction is conceptually useful but can be over-applied. For some students with executive function challenges, "concrete goal" is what makes action possible; do not let the ACT framing get in the way of taking the next step.'),
              h('li', null, 'ACT acceptance work assumes you have basic safety. For a student in an actively unsafe situation, "accept your thoughts and act on values" is not the right move; safety first, ACT later.'),
              h('li', null, 'Committed action without resources is unfair to ask of students. If a student\'s value is "creativity" and they have no art supplies, no time, and no quiet space, the structural barrier matters more than the individual commitment.'),
              h('li', null, 'Like all reflective tools, this is not therapy. If values work surfaces something heavy, bring it to a counselor.')
            )
          ),

          h('div', { style: { padding: 12, borderRadius: 10, background: 'rgba(129,140,248,0.10)', borderTop: '1px solid rgba(129,140,248,0.3)', borderRight: '1px solid rgba(129,140,248,0.3)', borderBottom: '1px solid rgba(129,140,248,0.3)', borderLeft: '3px solid #818cf8', fontSize: 12.5, color: _vcaFg('#e0e7ff'), lineHeight: 1.6 } },
            h('strong', null, '📝 Notes for educators: '),
            'Values and Committed Action pairs naturally with Goal Setter (concrete SMART goals) and HOWL Tracker (Effective Effort persistence). A productive Crew protocol: each student picks one value, names one committed action for the week, then reports back next Crew on what they did and what got in the way. The "what got in the way" piece often surfaces structural barriers that adults can help address.'
          ),

          softPointer()
        );
      }

      function sourceCard(authorYear, title, blurb, url) {
        return h('div', { style: { padding: 10, borderRadius: 8, background: _vcaBg('#1e293b'), border: '1px solid #334155', marginBottom: 8 } },
          h('div', { style: { fontSize: 11, color: _vcaFg('#a5b4fc'), fontWeight: 700, marginBottom: 2 } }, authorYear),
          url
            ? h('a', { href: url, target: '_blank', rel: 'noopener noreferrer',
                style: { fontSize: 13, color: _vcaFg('#e0e7ff'), fontWeight: 700, textDecoration: 'underline', display: 'inline-flex', alignItems: 'center', minHeight: 44, marginBottom: 4 } }, title + ' ↗')
            : h('div', { style: { fontSize: 13, color: _vcaFg('#e0e7ff'), fontWeight: 700, marginBottom: 4 } }, title),
          h('div', { style: { fontSize: 12, color: _vcaFg('#cbd5e1'), lineHeight: 1.55 } }, blurb)
        );
      }

      var body;
      if (view === 'sort') body = renderSort();
      else if (view === 'top') body = renderTop();
      else if (view === 'actions') body = renderActions();
      else if (view === 'print') body = renderPrintView();
      else if (view === 'about') body = renderAbout();
      else body = renderHome();

      return h('div', { className: 'selh-vca', style: { maxWidth: 880, margin: '0 auto', padding: 16 }, role: 'region', 'aria-label': __alloT('sel.valuescommittedaction.a11y_values_and_committed_action', "Values and Committed Action") },
        header(),
        navTabs(),
        (d._crisisTier >= 3 && window.SelHub && typeof window.SelHub.renderCrisisResources === 'function')
          ? window.SelHub.renderCrisisResources(h, _vcaBand) : null,
        h('div', { id: 'vca-panel', role: 'tabpanel', 'aria-labelledby': 'vca-tab-' + view }, body)
      );
    }
  });

})();
}
