// ═══════════════════════════════════════════════════════════════
// sel_tool_careconstellations.js — Care Constellations
// A relational map of who cares for you and who you care for.
// Refuses the individualist / consumerist "self-care" frame.
// Builds in pedagogical content on Care of Self as a philosophical
// tradition (Foucault, Greek epimeleia heautou, Audre Lorde,
// eudaimonic vs hedonic, anti-consumerist framing).
// Registered tool ID: "careConstellations"
// Category: care-of-self
// ═══════════════════════════════════════════════════════════════

window.SelHub = window.SelHub || {
  _registry: {}, _order: [],
  registerTool: function(id, config) { config.id = id; config.ready = config.ready !== false; this._registry[id] = config; if (this._order.indexOf(id) === -1) this._order.push(id); },
  isRegistered: function(id) { return !!this._registry[id]; },
  renderTool: function(id, ctx) { var tool = this._registry[id]; if (!tool || !tool.render) return null; return tool.render(ctx); }
};

if (!(window.SelHub.isRegistered && window.SelHub.isRegistered('careConstellations'))) {
(function() {
  'use strict';

  // WCAG 4.1.3 live region
  (function() {
    if (document.getElementById('allo-live-careconst')) return;
    var liveRegion = document.createElement('div');
    liveRegion.id = 'allo-live-careconst';
    liveRegion.setAttribute('aria-live', 'polite');
    liveRegion.setAttribute('aria-atomic', 'true');
    liveRegion.setAttribute('role', 'status');
    liveRegion.className = 'sr-only';
    liveRegion.style.cssText = 'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);border:0';
    document.body.appendChild(liveRegion);
  })();

  // ═══════════════════════════════════════════════════════════
  // CATEGORIES OF CARE
  // 8 sectors arranged around the user at the center. Each has its
  // own color and its own typical examples. Students can place
  // connections anywhere; the categories are scaffolding, not rules.
  // ═══════════════════════════════════════════════════════════
  var CARE_CATEGORIES = [
    { id: 'family', label: 'Family', icon: '🏠', color: '#f59e0b', angleDeg: 270, hint: 'Parents, siblings, grandparents, cousins, in-laws, extended family.' },
    { id: 'chosen', label: 'Chosen Family + Close Friends', icon: '💛', color: '#ec4899', angleDeg: 315, hint: 'The people who are family by choice rather than blood. Best friends, mentors, the friend\'s parent who is also yours now.' },
    { id: 'crew', label: 'Crew / School People', icon: '🎒', color: '#a855f7', angleDeg: 0, hint: 'Teachers, counselors, coaches, school psychs, the cafeteria worker who knows your name.' },
    { id: 'community', label: 'Community', icon: '🤝', color: '#0ea5e9', angleDeg: 45, hint: 'Neighbors, sports team, faith community, work, club, library, the regulars at the place you go.' },
    { id: 'practices', label: 'Practices + Habits', icon: '🌿', color: '#16a34a', angleDeg: 90, hint: 'Sleep, food, movement, hobbies, mindfulness, music, reading, prayer. The practices that hold you.' },
    { id: 'place', label: 'Place', icon: '🌲', color: '#0d9488', angleDeg: 135, hint: 'The trail you walk. The river. The tree. The kitchen. The seat by the window. Places that care for you.' },
    { id: 'nonhuman', label: 'Non-human Kin', icon: '🐾', color: '#dc2626', angleDeg: 180, hint: 'Pets, plants, wild animals you watch, the bird you feed. The non-human relationships in your life.' },
    { id: 'self', label: 'Future Self + Past Self', icon: '🌒', color: '#6366f1', angleDeg: 225, hint: 'The version of you a year from now you are tending toward. The version of you ten years ago whose care got you here.' }
  ];

  // ─── Reflection prompts ──────────────────────────────────
  var REFLECTION_PROMPTS = [
    { id: 'surprise', text: 'Look at your constellation. Who or what shows up that surprises you?' },
    { id: 'missing', text: 'Whose name should be here but is not yet? What does that mean?' },
    { id: 'unacknowledged', text: 'Where is care flowing toward you that you have not really acknowledged?' },
    { id: 'good-flow', text: 'Where are you flowing care that feels good and right to you?' },
    { id: 'depleting', text: 'Where are you giving care that is depleting you? What would you want to do about it?' },
    { id: 'practices-vs-people', text: 'Do the practices in your map outnumber the people? Or the other way around? What does that pattern tell you?' },
    { id: 'place', text: 'Have you put places or non-human kin on this map? If not, why not? They are caring for you whether you name them or not.' }
  ];

  // ─── State ──────────────────────────────────
  function defaultState() {
    return {
      view: 'map',                          // 'map' | 'pulse' | 'add' | 'reflect' | 'about'
      connections: [],                       // [{ id, name, categoryId, direction ('to-me'/'from-me'/'mutual'), strength (1-5), notes }]
      selectedConnId: null,                 // for editing
      reflectionAnswers: {},                // { promptId: text }
      drafts: { name: '', categoryId: 'family', direction: 'mutual', strength: 3, notes: '' }
    };
  }

  function newId() { return 'c_' + Date.now() + '_' + Math.floor(Math.random() * 9999); }

  // ─── Tool registration ───
  window.SelHub.registerTool('careConstellations', {
    icon: '🌌',
    label: 'Care Constellations',
    desc: 'A relational map of who cares for you and who you care for. Refuses the individualist or consumerist "self-care" frame; treats care as something received and given through relationship. Includes a substantive pedagogical view on Care of Self as a practice rather than a product.',
    color: 'rose',
    category: 'care-of-self',
    render: function(ctx) {
      var __alloT = function (key, fb) { var v = null; try { v = typeof ctx.t === 'function' ? ctx.t(key) : null; } catch (e) { v = null; } return (typeof v === 'string' && v && v !== key) ? v : fb; };
      // ── Host theme remap (INVERSE: dark-base) — dark = identity, +light/high-contrast ──
      var _cnsT = (ctx && ctx.theme) || {};
      var _cnsHC = !!_cnsT.isContrast, _cnsL = !_cnsHC && !_cnsT.isDark;
      var _cns_BGL = {'#0f172a':'#f8fafc','#1e293b':'#ffffff','#f43f5e':'#be123c'}, _cns_BGH = {'#f43f5e':'#000000','#0f172a':'#000000','#1e293b':'#000000','#ffffff':'#000000','#fff1f2':'#000000'};
      var _cns_FGL = {'#cbd5e1':'#334155','#fda4af':'#9f1239','#94a3b8':'#475569','#fecaca':'#b91c1c','#e2e8f0':'#1e293b','#fca5a5':'#991b1b','#a78bfa':'#6d28d9','#a855f7':'#6d28d9','#fde68a':'#92400e','#e9d5ff':'#581c87','#f59e0b':'#92400e','#ec4899':'#9d174d','#0ea5e9':'#0369a1','#16a34a':'#166534','#0d9488':'#115e59','#dc2626':'#991b1b','#6366f1':'#3730a3'}, _cns_FGH = {'#cbd5e1':'#ffff00','#fda4af':'#ffff00','#94a3b8':'#ffff00','#fecaca':'#ffff00','#fff':'#ffff00','#e2e8f0':'#ffff00','#64748b':'#ffff00','#fca5a5':'#ffff00','#a78bfa':'#ffff00','#fde68a':'#ffff00','#e9d5ff':'#ffff00','#a855f7':'#ffff00','#0f172a':'#ffff00','#475569':'#ffff00','#9f1239':'#ffff00','#f59e0b':'#ffff00','#ec4899':'#ffff00','#0ea5e9':'#ffff00','#16a34a':'#ffff00','#0d9488':'#ffff00','#dc2626':'#ffff00','#6366f1':'#ffff00'};
      var _cns_BGD = {'#f43f5e':'#be123c'}, _cns_BDL = {'#334155':'#cbd5e1','#1e293b':'#e2e8f0','#475569':'#94a3b8','#0f172a':'#94a3b8'}, _cns_BDH = {'#334155':'#ffff00','#fda4af':'#ffff00','#1e293b':'#ffff00','#475569':'#ffff00','#ef4444':'#ffff00','#fbbf24':'#ffff00','#a855f7':'#ffff00','#e2e8f0':'#ffff00','#0f172a':'#ffff00','#fecdd3':'#ffff00','#cbd5e1':'#ffff00'};
      var _cnsBg = function(h){ return _cnsHC ? (_cns_BGH[h]||h) : (_cnsL ? (_cns_BGL[h]||h) : (_cns_BGD[h]||h)); };
      var _cnsFg = function(h){ return _cnsHC ? (_cns_FGH[h]||h) : (_cnsL ? (_cns_FGL[h]||h) : h); };
      var _cnsBd = function(h){ return _cnsHC ? (_cns_BDH[h]||h) : (_cnsL ? (_cns_BDL[h]||h) : h); };
      // accent text on the dark shell needs the 300/400 weight (1.4.3)
      var _cnsInk = function(c){ return _cnsHC || _cnsL ? c : ({'#6366f1':'#818cf8','#4f46e5':'#818cf8','#a855f7':'#c084fc','#9333ea':'#c084fc','#7c3aed':'#a78bfa','#8b5cf6':'#a78bfa','#3b82f6':'#60a5fa','#2563eb':'#60a5fa','#ef4444':'#f87171','#dc2626':'#f87171','#059669':'#34d399','#10b981':'#34d399','#16a34a':'#4ade80','#0891b2':'#22d3ee','#0284c7':'#38bdf8','#0d9488':'#2dd4bf','#ec4899':'#f472b6','#db2777':'#f472b6','#64748b':'#94a3b8','#475569':'#94a3b8','#a16207':'#fbbf24','#b45309':'#fbbf24'}[String(c).toLowerCase()] || c); };
      var React = ctx.React;
      var h = React.createElement;
      var labToolData = ctx.toolData || {};
      var setLabToolData = ctx.setToolData;
      var setSelHubTool = ctx.setSelHubTool;
      var addToast = ctx.addToast;
      var announceToSR = ctx.announceToSR;
      var onSafetyFlag = ctx.onSafetyFlag || null;
      var _cnsBand = (ctx && ctx.gradeBand) || 'high';

      var d = labToolData.careConstellations || defaultState();
      function setCC(patch) {
        setLabToolData(function(prev) {
          var prior = (prev && prev.careConstellations) || defaultState();
          var resolved = typeof patch === 'function' ? patch(prior) : patch;
          return Object.assign({}, prev, { careConstellations: Object.assign({}, prior, resolved) });
        });
      }
      function clampStrength(v) {
        var n = parseInt(v, 10);
        if (!isFinite(n)) return 3;
        return Math.max(1, Math.min(5, n));
      }
      function scanCareText(text) {
        var trimmed = String(text || '').trim();
        if (!trimmed || !window.SelHub) return false;
        var blocked = false;
        if (typeof window.SelHub.safeRehearseCheck === 'function') {
          var chk = window.SelHub.safeRehearseCheck(trimmed, { toolId: 'careConstellations', onSafetyFlag: onSafetyFlag });
          if (chk && chk.action === 'block') blocked = true;
        }
        if (!blocked && typeof window.SelHub.scanForCrisis === 'function') {
          var scan = window.SelHub.scanForCrisis(trimmed);
          if (scan && (scan.triggered || scan.hasCrisis)) {
            blocked = true;
            if (typeof onSafetyFlag === 'function') {
              try { onSafetyFlag({ toolId: 'careConstellations', tier: 3, snippet: trimmed.slice(0, 120) }); } catch (_) {}
            }
          }
        }
        if (blocked) {
          setCC({ _crisisTier: 3 });
          if (typeof window.SelHub.showCrisisModal === 'function') {
            window.SelHub.showCrisisModal({ toolName: 'Care Constellations', contentSnippet: trimmed });
          }
        }
        return blocked;
      }

      var VALID_VIEWS = { map: 1, pulse: 1, add: 1, reflect: 1, print: 1, about: 1 };
      var view = Object.prototype.hasOwnProperty.call(VALID_VIEWS, d.view) ? d.view : 'map';
      function goto(v) { setCC({ view: Object.prototype.hasOwnProperty.call(VALID_VIEWS, v) ? v : 'map' }); }
      function isImeComposing(e) {
        return !!(e && (e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || (e.nativeEvent && e.nativeEvent.keyCode === 229)));
      }
      function announceCC(msg) {
        if (typeof announceToSR === 'function') { try { announceToSR(msg); } catch (_) {} }
        try {
          var lr = document.getElementById('allo-live-careconst');
          if (!lr) return;
          lr.textContent = '';
          setTimeout(function() { lr.textContent = String(msg || ''); }, 30);
        } catch (_) {}
      }

      // ─── Header + nav ───
      function header() {
        return h('div', { style: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12, flexWrap: 'wrap' } },
          h('div', { style: { flex: 1, minWidth: 260 } },
            h('h2', { style: { margin: 0, color: _cnsFg('#fda4af'), fontSize: 22, fontWeight: 900 } }, '🌌 Care Constellations'),
            h('div', { style: { fontSize: 12, color: _cnsFg('#94a3b8'), marginTop: 4, lineHeight: 1.5 } }, 'A relational map of who cares for you and who you care for.')
          )
        );
      }

      function printNow() { try { (window.SelHub && typeof window.SelHub.printCurrentPage === "function" ? window.SelHub.printCurrentPage() : window.print()); } catch (e) {} }

      function navTabs() {
        var tabs = [
          { id: 'map', label: 'My constellation', icon: '🌌' },
          { id: 'pulse', label: 'Care Pulse', icon: '\u25CE' },
          { id: 'add', label: 'Add a connection', icon: '+' },
          { id: 'reflect', label: 'Reflect', icon: '🧭' },
          { id: 'print', label: 'Print', icon: '🖨' },
          { id: 'about', label: 'About: Care of Self', icon: '📜' }
        ];
        return h('div', { role: 'tablist', 'aria-label': __alloT('sel.careconstellations.a11y_care_constellations_sections', "Care Constellations sections"),
          style: { display: 'flex', gap: 6, marginBottom: 16, flexWrap: 'wrap' } },
          tabs.map(function(t) {
            var active = view === t.id;
            var tabIndex = tabs.indexOf(t);
            return h('button', {
              key: t.id,
              type: 'button',
              id: 'cc-tab-' + t.id,
              'aria-controls': 'cc-panel-' + t.id,
              tabIndex: active ? 0 : -1,
              onClick: function() { goto(t.id); },
              onKeyDown: function(event) {
                if (isImeComposing(event)) return;
                var nextIndex = tabIndex;
                if (event.key === 'ArrowRight' || event.key === 'ArrowDown') nextIndex = (tabIndex + 1) % tabs.length;
                else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') nextIndex = (tabIndex - 1 + tabs.length) % tabs.length;
                else if (event.key === 'Home') nextIndex = 0;
                else if (event.key === 'End') nextIndex = tabs.length - 1;
                else return;
                event.preventDefault();
                goto(tabs[nextIndex].id);
                setTimeout(function() {
                  var nextTab = document.getElementById('cc-tab-' + tabs[nextIndex].id);
                  if (nextTab) nextTab.focus();
                }, 0);
              },
              role: 'tab', 'aria-selected': active,
              style: { padding: '10px 14px', minHeight: 44, borderRadius: 8, border: '1px solid ' + (active ? _cnsFg('#fda4af') : '#334155'),
                background: active ? 'rgba(253,164,175,0.15)' : _cnsBg('#1e293b'),
                color: active ? _cnsFg('#fecaca') : _cnsFg('#cbd5e1'), cursor: 'pointer', fontSize: 12, fontWeight: 700 } },
              t.icon + ' ' + t.label);
          })
        );
      }

      function softPointer() {
        return h('div', {
          style: { marginTop: 16, padding: '8px 12px', borderRadius: 8, background: _cnsBg('#0f172a'), border: '1px solid ' + _cnsBd('#334155'), fontSize: 11, color: _cnsFg('#94a3b8'), lineHeight: 1.55, fontStyle: 'italic' }
        },
          'A map with few connections is information, not a verdict. Some people are in seasons of isolation; that is real. If your map feels thin and you want it to be fuller, the Friendship Builder, Peer Support Coach, and Crew Membership work in HOWL Tracker are places to start. If you are struggling, the Crisis Companion tool and Crisis Text Line (741741, text HOME) are here.'
        );
      }

      // ═══════════════════════════════════════════════════════
      // MAP VIEW — SVG constellation
      // ═══════════════════════════════════════════════════════
      function renderMap() {
        var conns = (Array.isArray(d.connections) ? d.connections : []);
        var W = 600, Hgt = 580, cx = W / 2, cy = Hgt / 2;

        // Lay connections out: angle by category sector center, distance by strength
        // (closer to center = stronger). Multiple connections per category fan out
        // within their sector.
        var byCat = Object.create(null);
        conns.forEach(function(c) {
          if (!c || !c.categoryId) return;
          if (!byCat[c.categoryId]) byCat[c.categoryId] = [];
          byCat[c.categoryId].push(c);
        });
        var placed = [];
        CARE_CATEGORIES.forEach(function(cat) {
          var list = byCat[cat.id] || [];
          var baseAngle = (cat.angleDeg - 90) * Math.PI / 180;   // SVG: 0° = right
          var fanSpan = Math.PI / 4 * 0.7;                       // 45° sector × 0.7
          list.forEach(function(c, i) {
            var fanOffset = list.length === 1 ? 0 : (i / (list.length - 1) - 0.5) * fanSpan;
            var angle = baseAngle + fanOffset;
            // Strength: closer = stronger. 1 = far (218px), 5 = close (90px).
            var strength = clampStrength(c.strength);
            var distance = 90 + (5 - strength) * 32;
            var x = cx + distance * Math.cos(angle);
            var y = cy + distance * Math.sin(angle);
            placed.push({ c: c, cat: cat, x: x, y: y, angle: angle, strength: strength });
          });
        });

        function dirArrow(direction) {
          if (direction === 'to-me') return '→ me';
          if (direction === 'from-me') return 'me →';
          return '↔';
        }

        return h('div', null,
          // Empty-state framing
          conns.length === 0 ? h('div', { style: { padding: 16, borderRadius: 12, background: _cnsHC ? '#000000' : 'rgba(253,164,175,0.10)', borderTop: '1px solid ' + (_cnsHC ? '#ffff00' : 'rgba(253,164,175,0.3)'), borderRight: '1px solid ' + (_cnsHC ? '#ffff00' : 'rgba(253,164,175,0.3)'), borderBottom: '1px solid ' + (_cnsHC ? '#ffff00' : 'rgba(253,164,175,0.3)'), borderLeft: '4px solid ' + _cnsBd('#fda4af'), marginBottom: 14, fontSize: 13.5, color: _cnsFg('#fecaca'), lineHeight: 1.65 } },
            h('strong', null, 'Your constellation is empty. '),
            'That is fine. Start with one connection that already exists in your life. The point is not to fill the map; the point is to make visible what is already there.',
            h('div', { style: { marginTop: 10 } },
              h('button', { type: 'button', onClick: function() { goto('add'); },
                style: { padding: '10px 16px', minHeight: 44, borderRadius: 8, border: _cnsHC ? '1px solid #ffff00' : 'none', cursor: 'pointer', background: _cnsBg('#f43f5e'), color: _cnsFg('#fff'), fontWeight: 700, fontSize: 12 } }, '+ Add your first connection')
            )
          ) : h('div', { style: { padding: 10, borderRadius: 8, background: _cnsHC ? '#000000' : 'rgba(253,164,175,0.08)', borderTop: '1px solid ' + (_cnsHC ? '#ffff00' : 'rgba(253,164,175,0.2)'), borderRight: '1px solid ' + (_cnsHC ? '#ffff00' : 'rgba(253,164,175,0.2)'), borderBottom: '1px solid ' + (_cnsHC ? '#ffff00' : 'rgba(253,164,175,0.2)'), borderLeft: '3px solid ' + _cnsBd('#fda4af'), marginBottom: 14, fontSize: 12.5, color: _cnsFg('#fecaca'), lineHeight: 1.55 } },
            h('strong', null, conns.length + ' connection' + (conns.length === 1 ? '' : 's') + ' mapped. '),
            'Distance from center shows strength. Color shows category. Click any connection to edit or remove it.'
          ),

          // SVG map
          h('div', { style: { background: _cnsBg('#0f172a'), borderRadius: 12, padding: 8, marginBottom: 14, border: '1px solid ' + _cnsBd('#1e293b') } },
            h('svg', { viewBox: '0 0 ' + W + ' ' + Hgt, style: { width: '100%', height: 'auto', display: 'block', maxHeight: 560 }, 'aria-label': __alloT('sel.careconstellations.a11y_care_constellation_map_you_are_at_the_center_the_people', "Care constellation map. You are at the center; the people, practices, and places that care for you orbit at distances based on the strength you set.") },
              // Background gradient
              h('rect', { x: 0, y: 0, width: W, height: Hgt, fill: _cnsHC ? '#000000' : '#0a0a14', rx: 6 }),

              // Sector dividers (subtle radial lines)
              CARE_CATEGORIES.map(function(cat, i) {
                var angle = (cat.angleDeg - 90 - 22.5) * Math.PI / 180;
                return h('line', { key: 'div' + i,
                  x1: cx, y1: cy,
                  x2: cx + 280 * Math.cos(angle),
                  y2: cy + 280 * Math.sin(angle),
                  stroke: _cnsHC ? '#ffff00' : cat.color, strokeWidth: 0.5, opacity: _cnsHC ? 0.5 : 0.18, strokeDasharray: '2 4'
                });
              }),

              // Sector labels (around the edge)
              CARE_CATEGORIES.map(function(cat, i) {
                var angle = (cat.angleDeg - 90) * Math.PI / 180;
                var lx = cx + 270 * Math.cos(angle);
                var ly = cy + 270 * Math.sin(angle);
                return h('g', { key: 'lab' + i },
                  h('text', { x: lx, y: ly, textAnchor: 'middle', fontSize: 14, fontWeight: 700, fill: _cnsHC ? '#ffff00' : cat.color, opacity: _cnsHC ? 1 : 0.78 }, cat.icon),
                  h('text', { x: lx, y: ly + 14, textAnchor: 'middle', fontSize: 9, fontWeight: 700, fill: _cnsHC ? '#ffff00' : cat.color, opacity: _cnsHC ? 1 : 0.78, letterSpacing: 0.3 },
                    cat.label.length > 16 ? cat.label.split(' ').slice(0, 2).join(' ') : cat.label
                  )
                );
              }),

              // Strength rings (concentric circles for orientation)
              [90, 130, 170, 210, 250].map(function(r, i) {
                return h('circle', { key: 'ring' + i, cx: cx, cy: cy, r: r, fill: 'none', stroke: _cnsHC ? '#ffff00' : '#334155', strokeWidth: 0.6, opacity: _cnsHC ? 0.7 : 0.5 });
              }),

              // You at the center
              h('circle', { cx: cx, cy: cy, r: 18, fill: _cnsFg('#fda4af'), opacity: 0.4 }),
              h('circle', { cx: cx, cy: cy, r: 12, fill: _cnsFg('#fda4af') }),
              h('text', { x: cx, y: cy + 4, textAnchor: 'middle', fontSize: 10.5, fontWeight: 800, fill: _cnsHC ? '#000000' : (_cnsL ? '#ffffff' : '#0f172a') }, 'you'),

              // Connections
              placed.map(function(p) {
                // Line from center to point
                var dashStyle = p.c.direction === 'to-me' ? '0' : (p.c.direction === 'from-me' ? '4 3' : '8 2 2 2');
                return h('g', { key: p.c.id,
                  onClick: function() { setCC({ selectedConnId: p.c.id, view: 'add', drafts: { name: p.c.name, categoryId: p.c.categoryId, direction: p.c.direction, strength: p.strength, notes: p.c.notes || '' } }); },
                  onKeyDown: function(ev) { if (isImeComposing(ev)) return; if (ev.key === 'Enter' || ev.key === ' ' || ev.key === 'Spacebar') { ev.preventDefault(); ev.currentTarget.click(); } },
                  style: { cursor: 'pointer' },
                  role: 'button', tabIndex: 0,
                  'aria-label': p.c.name + ' (' + p.cat.label + ', strength ' + p.strength + ', ' + dirArrow(p.c.direction) + ')'
                },
                  h('line', { x1: cx, y1: cy, x2: p.x, y2: p.y, stroke: _cnsHC ? '#ffff00' : p.cat.color, strokeWidth: p.c.direction === 'mutual' ? 2.2 : 1.5, opacity: _cnsHC ? 0.9 : 0.6, strokeDasharray: dashStyle }),
                  h('circle', { cx: p.x, cy: p.y, r: 10 + p.strength, fill: _cnsHC ? '#ffff00' : p.cat.color, opacity: 0.25 }),
                  h('circle', { cx: p.x, cy: p.y, r: 6, fill: _cnsHC ? '#ffff00' : p.cat.color }),
                  h('text', { x: p.x, y: p.y - 14, textAnchor: 'middle', fontSize: 10, fontWeight: 700, fill: _cnsHC ? '#ffff00' : '#ffffff' }, p.c.name)
                );
              })
            ),

            // Legend
            h('div', { style: { display: 'flex', gap: 12, fontSize: 11, color: _cnsFg('#94a3b8'), marginTop: 6, paddingLeft: 6, flexWrap: 'wrap' } },
              h('span', null, '· solid line: care flows to you'),
              h('span', null, '┄ dashed: care flows from you'),
              h('span', null, '━·━ dash-dot (↔): mutual care'),
              h('span', null, 'Closer to center = stronger connection')
            )
          ),

          // Add CTA
          h('button', { type: 'button', onClick: function() { goto('add'); },
            style: { padding: '10px 18px', minHeight: 44, borderRadius: 10, border: _cnsHC ? '1px solid #ffff00' : 'none', cursor: 'pointer', background: _cnsHC ? '#000000' : 'linear-gradient(135deg, #e11d48 0%, #be123c 100%)', color: _cnsFg('#fff'), fontWeight: 700, fontSize: 13 } }, '+ Add a connection'),

          softPointer()
        );
      }

      // ═══════════════════════════════════════════════════════
      // ── CARE PULSE VIEW ──
      // A descriptive summary, not a score: the map is information, not a verdict.
      function renderPulse() {
        var connections = (Array.isArray(d.connections) ? d.connections : []);
        var received = connections.filter(function(c) { return c.direction === 'to-me'; }).length;
        var given = connections.filter(function(c) { return c.direction === 'from-me'; }).length;
        var mutual = connections.filter(function(c) { return c.direction === 'mutual'; }).length;
        var averageStrength = connections.length
          ? (connections.reduce(function(sum, c) { return sum + clampStrength(c.strength); }, 0) / connections.length).toFixed(1)
          : '-';
        var categoriesUsed = Object.create(null);
        connections.forEach(function(c) { if (c && c.categoryId) categoriesUsed[c.categoryId] = (categoriesUsed[c.categoryId] || 0) + 1; });
        var activeCategories = CARE_CATEGORIES.filter(function(cat) { return categoriesUsed[cat.id]; });
        var flowMessage = connections.length === 0
          ? 'Your map is empty right now. That is information, not a failure. Start with one person, place, practice, or non-human relationship that already matters.'
          : received > 0 && given > 0
            ? 'Your map shows care moving in both directions. Notice which relationships feel mutual and which ones may need a boundary, repair, or more support.'
            : received > 0
              ? 'Your map currently emphasizes care you receive. That can be a resource, especially in a season when you need to be held.'
              : given > 0
                ? 'Your map currently emphasizes care you give. Notice whether giving feels chosen and sustaining, or whether you need more care flowing toward you.'
                : 'Your map has mutual connections. Consider what makes those exchanges feel supportive.';
        var nextPrompt = connections.length === 0
          ? 'Name one source of care you can receive today.'
          : received === 0
            ? 'What is one source of care you could let yourself receive?'
            : given === 0
              ? 'What is one small act of care you want to offer by choice?'
              : 'Which connection would you like to tend with one small action?';

        return h('div', null,
          h('div', { style: { padding: 14, borderRadius: 12, background: 'rgba(253,164,175,0.10)', borderTop: '1px solid rgba(253,164,175,0.35)', borderRight: '1px solid rgba(253,164,175,0.35)', borderBottom: '1px solid rgba(253,164,175,0.35)', borderLeft: '4px solid #fda4af', marginBottom: 14 } },
            h('h3', { style: { margin: '0 0 6px', color: _cnsFg('#fecaca'), fontSize: 18, fontWeight: 900 } }, 'Care Pulse'),
            h('p', { style: { margin: 0, color: _cnsFg('#cbd5e1'), fontSize: 13, lineHeight: 1.6 } },
              'A descriptive snapshot of how care is moving through your map. It is not a wellness score, and there is no ideal shape.'
            )
          ),
          h('div', {
            role: 'status',
            'aria-live': 'polite',
            'aria-atomic': 'true',
            'aria-label': __alloT('sel.careconstellations.a11y_care_pulse_summary', "Care Pulse summary"),
            style: { padding: 12, borderRadius: 10, background: _cnsBg('#0f172a'), border: '1px solid #1e293b', marginBottom: 14, color: _cnsFg('#e2e8f0'), fontSize: 13, lineHeight: 1.6 }
          }, flowMessage),
          h('div', { role: 'list', 'aria-label': __alloT('sel.careconstellations.a11y_care_flow_summary', "Care flow summary"), style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 8, marginBottom: 14 } },
            [
              { label: 'Care received', value: received, detail: 'connections flowing toward you' },
              { label: 'Care given', value: given, detail: 'connections flowing from you' },
              { label: 'Mutual care', value: mutual, detail: 'connections moving both ways' },
              { label: 'Average closeness', value: averageStrength + '/5', detail: 'across mapped connections' }
            ].map(function(stat) {
              return h('div', { key: stat.label, role: 'listitem', style: { padding: 11, borderRadius: 9, background: _cnsBg('#1e293b'), border: '1px solid #334155' } },
                h('div', { style: { color: _cnsFg('#fda4af'), fontSize: 20, fontWeight: 900 } }, String(stat.value)),
                h('div', { style: { color: _cnsFg('#e2e8f0'), fontSize: 11, fontWeight: 800, marginTop: 2 } }, stat.label),
                h('div', { style: { color: _cnsFg('#94a3b8'), fontSize: 10.5, marginTop: 3, lineHeight: 1.35 } }, stat.detail)
              );
            })
          ),
          h('div', { style: { padding: 12, borderRadius: 10, background: _cnsBg('#0f172a'), border: '1px solid #1e293b', marginBottom: 14 } },
            h('h4', { style: { margin: '0 0 8px', color: _cnsFg('#e9d5ff'), fontSize: 14, fontWeight: 800 } }, 'Where care is showing up'),
            activeCategories.length === 0
              ? h('p', { style: { margin: 0, color: _cnsFg('#94a3b8'), fontSize: 12, fontStyle: 'italic' } }, 'Your categories will appear here as you add connections.')
              : h('div', { role: 'list', 'aria-label': __alloT('sel.careconstellations.a11y_mapped_care_categories', "Mapped care categories"), style: { display: 'flex', flexWrap: 'wrap', gap: 7 } },
                activeCategories.map(function(cat) {
                  return h('div', { key: cat.id, role: 'listitem', style: { padding: '7px 9px', borderRadius: 8, background: cat.color + '22', border: '1px solid ' + cat.color + '66', color: _cnsFg('#e2e8f0'), fontSize: 11 } },
                    cat.icon + ' ' + cat.label + ': ' + categoriesUsed[cat.id]
                  );
                })
              )
          ),
          h('div', { style: { padding: 12, borderRadius: 10, background: 'rgba(168,85,247,0.10)', borderTop: '1px solid rgba(168,85,247,0.25)', borderRight: '1px solid rgba(168,85,247,0.25)', borderBottom: '1px solid rgba(168,85,247,0.25)', borderLeft: '3px solid #a855f7', marginBottom: 14 } },
            h('strong', { style: { color: _cnsFg('#e9d5ff'), fontSize: 13 } }, 'A gentle next question: '),
            h('span', { style: { color: _cnsFg('#cbd5e1'), fontSize: 13, lineHeight: 1.55 } }, nextPrompt)
          ),
          h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 8 } },
            h('button', {
              type: 'button',
              onClick: function() { goto('add'); announceCC('Add a connection to explore the next care question.'); },
              'aria-label': __alloT('sel.careconstellations.a11y_add_a_connection_from_care_pulse', "Add a connection from Care Pulse"),
              style: { padding: '10px 16px', minHeight: 44, borderRadius: 8, border: _cnsHC ? '1px solid #ffff00' : 'none', cursor: 'pointer', background: _cnsBg('#f43f5e'), color: _cnsFg('#fff'), fontWeight: 800, fontSize: 12 }
            }, 'Add a connection'),
            h('button', {
              type: 'button',
              onClick: function() { goto('reflect'); announceCC('Reflection prompts opened from Care Pulse.'); },
              'aria-label': __alloT('sel.careconstellations.a11y_open_reflections_from_care_pulse', "Open reflections from Care Pulse"),
              style: { padding: '10px 16px', minHeight: 44, borderRadius: 8, border: '1px solid ' + _cnsBd('#475569'), cursor: 'pointer', background: _cnsBg('#1e293b'), color: _cnsFg('#cbd5e1'), fontWeight: 800, fontSize: 12 }
            }, 'Open reflections')
          )
        );
      }
      // ADD / EDIT VIEW
      // ═══════════════════════════════════════════════════════
      function renderAdd() {
        var drafts = d.drafts || { name: '', categoryId: 'family', direction: 'mutual', strength: 3, notes: '' };
        var safeStrength = clampStrength(drafts.strength);
        var editing = !!d.selectedConnId;
        function update(field, value) {
          setCC(function(prior) {
            var curDrafts = prior.drafts || defaultState().drafts;
            var patch = {};
            patch[field] = value;
            return { drafts: Object.assign({}, curDrafts, patch) };
          });
        }
        function save() {
          if (!drafts.name || !drafts.name.trim()) {
            if (addToast) addToast('Give the connection a name first.', 'warn');
            announceCC('Give the connection a name first.');
            return;
          }
          scanCareText(drafts.name + ' ' + (drafts.notes || ''));
          var trimmedName = drafts.name.trim();
          var finalStrength = clampStrength(drafts.strength);
          if (editing) {
            var targetId = d.selectedConnId;
            setCC(function(prior) {
              var list = Array.isArray(prior.connections) ? prior.connections : [];
              var newConns = list.map(function(c) {
                if (c.id !== targetId) return c;
                return Object.assign({}, c, { name: trimmedName, categoryId: drafts.categoryId, direction: drafts.direction, strength: finalStrength, notes: drafts.notes });
              });
              return { connections: newConns, selectedConnId: null, view: 'map', drafts: defaultState().drafts };
            });
            announceCC('Connection updated.');
          } else {
            var entry = { id: newId(), name: trimmedName, categoryId: drafts.categoryId, direction: drafts.direction, strength: finalStrength, notes: drafts.notes };
            setCC(function(prior) {
              var list = Array.isArray(prior.connections) ? prior.connections : [];
              return { connections: list.concat([entry]), view: 'map', drafts: defaultState().drafts };
            });
            announceCC('Connection added.');
            if (addToast) addToast('Added to your constellation.', 'success');
          }
        }
        function remove() {
          var targetId = d.selectedConnId;
          setCC(function(prior) {
            var list = Array.isArray(prior.connections) ? prior.connections : [];
            return { connections: list.filter(function(c) { return c.id !== targetId; }), selectedConnId: null, view: 'map', drafts: defaultState().drafts };
          });
          announceCC('Connection removed.');
          if (addToast) addToast('Removed.', 'info');
        }
        function cancel() { setCC({ selectedConnId: null, view: 'map', drafts: defaultState().drafts }); }

        var cat = CARE_CATEGORIES.find(function(c) { return c.id === drafts.categoryId; }) || CARE_CATEGORIES[0];

        return h('div', null,
          h('div', { style: { padding: 12, borderRadius: 10, background: _cnsHC ? '#000000' : 'rgba(253,164,175,0.08)', borderTop: '1px solid ' + (_cnsHC ? '#ffff00' : 'rgba(253,164,175,0.25)'), borderRight: '1px solid ' + (_cnsHC ? '#ffff00' : 'rgba(253,164,175,0.25)'), borderBottom: '1px solid ' + (_cnsHC ? '#ffff00' : 'rgba(253,164,175,0.25)'), borderLeft: '3px solid ' + _cnsBd('#fda4af'), marginBottom: 14, fontSize: 13, color: _cnsFg('#fecaca'), lineHeight: 1.55 } },
            editing ? 'Editing a connection. Save changes when done, or remove it.' : 'Add a person, practice, place, or non-human kin to your constellation.'
          ),

          h('div', { style: { display: 'grid', gridTemplateColumns: '1fr', gap: 12 } },
            // Name
            h('div', null,
              h('label', { htmlFor: 'cc-name', style: { display: 'block', fontSize: 11, color: _cnsFg('#94a3b8'), textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 700, marginBottom: 6 } }, 'Who or what is this?'),
              h('input', { id: 'cc-name', type: 'text', value: drafts.name, onChange: function(e) { update('name', e.target.value); },
                onKeyDown: function(e) {
                  if (isImeComposing(e)) return;
                  if (e.key === 'Escape' && drafts.name) { e.preventDefault(); update('name', ''); }
                },
                onBlur: function(e) { scanCareText(e.target.value); },
                placeholder: __alloT('sel.careconstellations.a11y_e_g_mom_ms_carter_the_river_trail_my_dog_lupin_mindful_b', "e.g. Mom, Ms. Carter, the river trail, my dog Lupin, mindful breathing, my future 22-year-old self"),
                style: { width: '100%', minHeight: 44, padding: 10, borderRadius: 6, border: '1px solid ' + _cnsBd('#334155'), background: _cnsBg('#1e293b'), color: _cnsFg('#e2e8f0'), fontSize: 13.5 }
              })
            ),

            // Category
            h('div', null,
              h('div', { style: { fontSize: 11, color: _cnsFg('#94a3b8'), textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 700, marginBottom: 6 } }, 'Category'),
              h('div', { role: 'group', 'aria-label': __alloT('sel.careconstellations.a11y_connection_category', "Connection category"), style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 6 } },
                CARE_CATEGORIES.map(function(c) {
                  var picked = drafts.categoryId === c.id;
                  return h('button', { key: c.id, type: 'button', onClick: function() { update('categoryId', c.id); }, 'aria-pressed': picked,
                    style: { minHeight: 44, padding: 8, borderRadius: 6, border: '1.5px solid ' + (picked ? (_cnsHC ? '#ffff00' : c.color) : _cnsBd('#334155')),
                      background: picked ? (_cnsHC ? '#000000' : c.color + '22') : _cnsBg('#1e293b'),
                      color: picked ? _cnsInk(_cnsFg(c.color)) : _cnsFg('#cbd5e1'), cursor: 'pointer', textAlign: 'left' } },
                    h('div', { 'aria-hidden': 'true', style: { fontSize: 14 } }, c.icon),
                    h('div', { style: { fontSize: 11, fontWeight: 700, marginTop: 2 } }, c.label),
                    h('div', { style: { fontSize: 10, color: _cnsFg('#94a3b8'), marginTop: 2, lineHeight: 1.3 } }, c.hint)
                  );
                })
              )
            ),

            // Direction
            h('div', null,
              h('div', { style: { fontSize: 11, color: _cnsFg('#94a3b8'), textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 700, marginBottom: 6 } }, 'Direction of care'),
              h('div', { role: 'group', 'aria-label': __alloT('sel.careconstellations.a11y_direction_of_care', "Direction of care"), style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 6 } },
                [
                  { id: 'to-me', label: 'Care flows TO me', desc: 'This is something/someone that cares for me. I receive from them.' },
                  { id: 'from-me', label: 'Care flows FROM me', desc: 'This is something/someone I care for. I give to them.' },
                  { id: 'mutual', label: 'Mutual', desc: 'Care flows both ways. We tend to each other.' }
                ].map(function(opt) {
                  var picked = drafts.direction === opt.id;
                  return h('button', { key: opt.id, type: 'button', onClick: function() { update('direction', opt.id); }, 'aria-pressed': picked,
                    style: { minHeight: 44, padding: 8, borderRadius: 6, border: '1.5px solid ' + (picked ? (_cnsHC ? '#ffff00' : cat.color) : _cnsBd('#334155')),
                      background: picked ? (_cnsHC ? '#000000' : cat.color + '22') : _cnsBg('#1e293b'),
                      color: picked ? _cnsInk(_cnsFg(cat.color)) : _cnsFg('#cbd5e1'), cursor: 'pointer', textAlign: 'left' } },
                    h('div', { style: { fontSize: 12, fontWeight: 800 } }, opt.label),
                    h('div', { style: { fontSize: 10.5, color: _cnsFg('#94a3b8'), marginTop: 2, lineHeight: 1.4 } }, opt.desc)
                  );
                })
              )
            ),

            // Strength
            h('div', null,
              h('label', { htmlFor: 'cc-strength', style: { display: 'block', fontSize: 11, color: _cnsFg('#94a3b8'), textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 700, marginBottom: 6 } }, 'Strength: ' + safeStrength + ' / 5'),
              h('input', { id: 'cc-strength', type: 'range', min: 1, max: 5, step: 1, value: safeStrength,
                onChange: function(e) { update('strength', clampStrength(e.target.value)); },
                style: { width: '100%', minHeight: 44 }, 'aria-label': __alloT('sel.careconstellations.a11y_strength_of_connection_1_to_5', "Strength of connection 1 to 5"), 'aria-valuetext': safeStrength + ' out of 5'
              }),
              h('div', { style: { display: 'flex', justifyContent: 'space-between', fontSize: 10, color: _cnsFg('#94a3b8'), marginTop: 2 } },
                h('span', null, 'Newer / distant'),
                h('span', null, 'Deep / sustaining')
              )
            ),

            // Notes
            h('div', null,
              h('label', { htmlFor: 'cc-notes', style: { display: 'block', fontSize: 11, color: _cnsFg('#94a3b8'), textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 700, marginBottom: 6 } }, 'How does this care show up? (optional)'),
              h('textarea', { id: 'cc-notes', value: drafts.notes, onChange: function(e) { update('notes', e.target.value); },
                onBlur: function(e) { scanCareText(e.target.value); },
                placeholder: __alloT('sel.careconstellations.a11y_specific_examples_always_asks_how_i_am_and_waits_for_the', "Specific examples: \"always asks how I am and waits for the real answer.\" Or: \"walking by the river clears my head when nothing else does.\""),
                style: { width: '100%', minHeight: 80, padding: 8, borderRadius: 6, border: '1px solid ' + _cnsBd('#334155'), background: _cnsBg('#1e293b'), color: _cnsFg('#e2e8f0'), fontSize: 13, fontFamily: 'inherit', lineHeight: 1.6, resize: 'vertical' }
              })
            )
          ),

          // Buttons
          h('div', { style: { display: 'flex', gap: 8, marginTop: 14, flexWrap: 'wrap' } },
            h('button', { type: 'button', onClick: save, style: { padding: '10px 18px', minHeight: 44, borderRadius: 8, border: _cnsHC ? '1px solid #ffff00' : 'none', cursor: 'pointer', background: _cnsBg('#f43f5e'), color: _cnsFg('#fff'), fontWeight: 700, fontSize: 13 } }, editing ? 'Save changes' : '+ Add to constellation'),
            h('button', { type: 'button', onClick: cancel, style: { padding: '10px 14px', minHeight: 44, borderRadius: 8, border: '1px solid ' + _cnsBd('#475569'), cursor: 'pointer', background: _cnsBg('#1e293b'), color: _cnsFg('#cbd5e1'), fontWeight: 700, fontSize: 13 } }, 'Cancel'),
            editing ? h('button', { type: 'button', onClick: remove, style: { padding: '10px 14px', minHeight: 44, borderRadius: 8, border: '1px solid ' + _cnsBd('#ef4444'), cursor: 'pointer', background: 'transparent', color: _cnsFg('#fca5a5'), fontWeight: 700, fontSize: 12 } }, 'Remove from map') : null
          )
        );
      }

      // ═══════════════════════════════════════════════════════
      // REFLECT VIEW
      // ═══════════════════════════════════════════════════════
      function renderReflect() {
        return h('div', null,
          h('div', { style: { padding: 12, borderRadius: 10, background: 'rgba(253,164,175,0.08)', borderTop: '1px solid rgba(253,164,175,0.25)', borderRight: '1px solid rgba(253,164,175,0.25)', borderBottom: '1px solid rgba(253,164,175,0.25)', borderLeft: '3px solid #fda4af', marginBottom: 14, fontSize: 13, color: _cnsFg('#fecaca'), lineHeight: 1.55 } },
            h('strong', null, '🧭 Reflection prompts. '),
            'Sit with these one at a time. Write what comes up if it helps. There is no requirement to answer all of them.'
          ),
          REFLECTION_PROMPTS.map(function(p) {
            var current = (d.reflectionAnswers || {})[p.id] || '';
            return h('div', { key: p.id, style: { padding: 12, borderRadius: 10, background: _cnsBg('#0f172a'), borderLeft: '3px solid #fda4af', marginBottom: 10 } },
              h('label', { htmlFor: 'cc-reflection-' + p.id, style: { display: 'block', margin: '0 0 8px', color: _cnsFg('#fecaca'), fontSize: 13.5, lineHeight: 1.65, fontStyle: 'italic' } }, '\u201c' + p.text + '\u201d'),
              h('textarea', { id: 'cc-reflection-' + p.id, value: current,
                onChange: function(e) {
                  var ra = Object.assign({}, d.reflectionAnswers || {}, { [p.id]: e.target.value });
                  setCC({ reflectionAnswers: ra });
                },
                onBlur: function(e) { scanCareText(e.target.value); },
                placeholder: __alloT('sel.careconstellations.a11y_write_what_comes_up_or_leave_blank', "Write what comes up, or leave blank."),
                style: { width: '100%', minHeight: 60, padding: 8, borderRadius: 6, border: '1px solid #334155', background: _cnsBg('#1e293b'), color: _cnsFg('#e2e8f0'), fontSize: 13, fontFamily: 'inherit', lineHeight: 1.6, resize: 'vertical' }
              })
            );
          }),
          softPointer()
        );
      }

      // ═══════════════════════════════════════════════════════
      // ABOUT: CARE OF SELF — the philosophy
      // ═══════════════════════════════════════════════════════
      function renderAbout() {
        return h('div', null,
          (window.SelHubStandards && window.SelHubStandards.render ? window.SelHubStandards.render('careConstellations', h, ctx) : null),
          h('div', { style: { padding: 14, borderRadius: 12, background: 'rgba(253,164,175,0.10)', borderTop: '1px solid rgba(253,164,175,0.4)', borderRight: '1px solid rgba(253,164,175,0.4)', borderBottom: '1px solid rgba(253,164,175,0.4)', borderLeft: '4px solid #fda4af', marginBottom: 14 } },
            h('h3', { style: { margin: '0 0 8px', color: _cnsFg('#fecaca'), fontSize: 17, fontWeight: 800 } }, 'Why this is called Care of Self, not Self-Care'),
            h('p', { style: { margin: 0, color: _cnsFg('#e2e8f0'), fontSize: 13.5, lineHeight: 1.75 } },
              'The grammar matters. ',
              h('strong', { style: { color: _cnsFg('#fda4af') } }, '"Self-care"'),
              ' is a noun, often a product: a face mask, a bath, a spa day, a candle, an app subscription. The marketplace is fluent in self-care. ',
              h('strong', { style: { color: _cnsFg('#fda4af') } }, '"Care of self"'),
              ' is a verb phrase: a practice you do, repeated over time, that shapes who you are becoming. The first is something you can buy; the second is something you have to actually do.'
            )
          ),

          // The philosophical lineage
          h('div', { style: { padding: 14, borderRadius: 12, background: _cnsBg('#0f172a'), border: '1px solid #1e293b', marginBottom: 14 } },
            h('h3', { style: { margin: '0 0 8px', color: _cnsFg('#a78bfa'), fontSize: 16, fontWeight: 800 } }, 'The lineage: epimeleia heautou'),
            h('p', { style: { margin: '0 0 10px', color: _cnsFg('#cbd5e1'), fontSize: 13, lineHeight: 1.75 } },
              'Greek philosophers (Socrates, the Stoics, the Cynics, the Epicureans) used a phrase: ',
              h('em', { style: { color: _cnsFg('#fde68a') } }, 'epimeleia heautou'),
              ', usually translated as ',
              h('em', null, '"the care of the self."'),
              ' For them it was not a wellness trend. It was the central work of being human: examining your beliefs, training your attention, choosing your responses, building character through practice. Socrates told the Athenians at his trial that he had spent his life trying to "take care of himself" by examining whether his life was worth living. They executed him for it.'
            ),
            h('p', { style: { margin: '0 0 10px', color: _cnsFg('#cbd5e1'), fontSize: 13, lineHeight: 1.75 } },
              'In the 1980s the French philosopher Michel Foucault wrote a book called ',
              h('em', null, '"The Care of the Self"'),
              ', recovering this Greek and Roman tradition. He argued the modern West had inherited a stripped-down version of ethics that was mostly about following rules. The Greek practice he traced was something different: ',
              h('strong', null, 'an ongoing practice of forming yourself into who you want to become'),
              ', through specific daily disciplines, conversation with friends and teachers, writing about what you noticed, examining what you assumed.'
            ),
            h('p', { style: { margin: 0, color: _cnsFg('#cbd5e1'), fontSize: 13, lineHeight: 1.75 } },
              'This is closer to what Care Constellations is doing than the "self-care" of marketing language. You are not consuming a product. You are doing a slow, repeated, relational practice that, over time, builds who you are.'
            )
          ),

          // Audre Lorde
          h('div', { style: { padding: 14, borderRadius: 12, background: _cnsBg('#0f172a'), border: '1px solid #1e293b', marginBottom: 14 } },
            h('h3', { style: { margin: '0 0 8px', color: _cnsFg('#a78bfa'), fontSize: 16, fontWeight: 800 } }, 'Audre Lorde: care as political warfare'),
            h('p', { style: { margin: '0 0 10px', color: _cnsFg('#cbd5e1'), fontSize: 13, lineHeight: 1.75 } },
              'Audre Lorde, Black lesbian poet and theorist, wrote in 1988 (while living with cancer):'
            ),
            h('blockquote', { style: { margin: '0 0 10px', padding: '8px 14px', borderLeft: '3px solid #fbbf24', background: 'rgba(251,191,36,0.06)', fontSize: 14, lineHeight: 1.8, color: _cnsFg('#fde68a'), fontStyle: 'italic' } },
              '"Caring for myself is not self-indulgence, it is self-preservation, and that is an act of political warfare."'
            ),
            h('p', { style: { margin: 0, color: _cnsFg('#cbd5e1'), fontSize: 13, lineHeight: 1.75 } },
              'For Lorde, care of the self was not a retreat from struggle. It was inseparable from struggle. A person who is sustained, rested, fed, and loved is a person who can fight for justice. A burned-out person cannot. This is the lineage that the marketplace cannot sell back to you in a face-mask bundle, because the marketplace cannot care whether you survive.'
            )
          ),

          // Eudaimonia vs hedonic
          h('div', { style: { padding: 14, borderRadius: 12, background: _cnsBg('#0f172a'), border: '1px solid #1e293b', marginBottom: 14 } },
            h('h3', { style: { margin: '0 0 8px', color: _cnsFg('#a78bfa'), fontSize: 16, fontWeight: 800 } }, 'Eudaimonic care vs hedonic care'),
            h('p', { style: { margin: '0 0 10px', color: _cnsFg('#cbd5e1'), fontSize: 13, lineHeight: 1.75 } },
              'Aristotle distinguished two different ideas of well-being. ',
              h('strong', { style: { color: _cnsFg('#fda4af') } }, 'Hedonia'),
              ' is pleasure, comfort, the absence of pain. It is real and matters: rest, taste, joy, sex, beauty, laughter. ',
              h('strong', { style: { color: _cnsFg('#fda4af') } }, 'Eudaimonia'),
              ' is harder to translate. Usually rendered "flourishing" or "human good," it means the state of becoming who you are meant to be, exercising your specific human capacities at their best, in community.'
            ),
            h('p', { style: { margin: '0 0 10px', color: _cnsFg('#cbd5e1'), fontSize: 13, lineHeight: 1.75 } },
              'The marketplace mostly sells hedonic care: a thing that will feel good for an hour. There is nothing wrong with hedonic care; sometimes you need a hot shower or a good piece of chocolate. But hedonic care alone tends to leave you empty. ',
              h('strong', null, 'Eudaimonic care'),
              ' is harder to buy because most of it is relational and practiced over time: rest that actually restores you, work that uses your real capacities, friendships that hold you, communities where you matter.'
            ),
            h('p', { style: { margin: 0, color: _cnsFg('#cbd5e1'), fontSize: 13, lineHeight: 1.75 } },
              'A useful question to bring to any "self-care" claim: ',
              h('em', { style: { color: _cnsFg('#fde68a') } }, '"Is this hedonic, eudaimonic, or both? And which does my life need right now?"'),
              ' Both kinds matter. The mistake is assuming hedonic care will deliver the eudaimonic kind.'
            )
          ),

          // The critique of consumerist self-care
          h('div', { style: { padding: 14, borderRadius: 12, background: 'rgba(239,68,68,0.08)', borderTop: '1px solid rgba(239,68,68,0.3)', borderRight: '1px solid rgba(239,68,68,0.3)', borderBottom: '1px solid rgba(239,68,68,0.3)', borderLeft: '4px solid #ef4444', marginBottom: 14 } },
            h('h3', { style: { margin: '0 0 8px', color: _cnsFg('#fca5a5'), fontSize: 16, fontWeight: 800 } }, 'The critique to take seriously'),
            h('p', { style: { margin: '0 0 10px', color: _cnsFg('#fecaca'), fontSize: 13, lineHeight: 1.75 } },
              'There is a real critique of modern "self-care" rhetoric, especially from disability scholars, Black feminist thinkers, and labor organizers:'
            ),
            h('ul', { style: { margin: 0, padding: '0 0 0 20px', color: _cnsFg('#fecaca'), fontSize: 12.5, lineHeight: 1.8 } },
              h('li', null, h('strong', null, 'It can replace structural change with personal coping.'), ' If your school is making you sick, "self-care" can be a way for the institution to hand the problem back to you.'),
              h('li', null, h('strong', null, 'It can be class-marked.'), ' Spa days, retreats, expensive supplements, therapy. Many of the rituals branded as self-care are not available to most working-class people.'),
              h('li', null, h('strong', null, 'It can be solitary in a way that worsens isolation.'), ' "You do you" is not the same as "we hold each other." The relational frame is the missing piece.'),
              h('li', null, h('strong', null, 'It can become an obligation.'), ' "Are you doing your self-care?" can become another item on the productivity-and-perfectionism list.')
            ),
            h('p', { style: { margin: '10px 0 0', color: _cnsFg('#fecaca'), fontSize: 13, lineHeight: 1.75 } },
              'Care Constellations is built to resist these traps. The whole map is RELATIONAL. There is no checkbox you have to fill in. You can leave it empty if your life is empty of these things right now; that is honest information, not a personal failing.'
            )
          ),

          // Pointer toward the Orientations tool
          h('div', { style: { padding: 12, borderRadius: 10, background: 'rgba(168,85,247,0.10)', borderTop: '1px solid rgba(168,85,247,0.3)', borderRight: '1px solid rgba(168,85,247,0.3)', borderBottom: '1px solid rgba(168,85,247,0.3)', borderLeft: '3px solid #a855f7', fontSize: 13, color: _cnsFg('#e9d5ff'), lineHeight: 1.6, marginBottom: 14 } },
            h('strong', { style: { color: _cnsInk(_cnsFg('#a855f7')) } }, '🧭 More philosophical orientations: '),
            'Care of self is one tradition among many. If you want to see how different philosophies answer "what is the good life," "how should I act," and "what do I do with suffering," the ',
            h('strong', null, 'Orientations'),
            ' tool in the Inner Work category compares eight traditions (Daoism, Zen, Stoicism, Existentialism, Confucian ethics, Ubuntu, Indigenous relationality, Care Ethics) without trying to convince you any single one is right.'
          ),

          softPointer()
        );
      }

      function renderPrintView() {
        var connections = (Array.isArray(d.connections) ? d.connections : []);
        var byCategory = Object.create(null);
        connections.forEach(function(c) {
          if (!c) return;
          var key = c.categoryId || 'other';
          if (!byCategory[key]) byCategory[key] = [];
          byCategory[key].push(c);
        });
        var dirLabel = { 'to-me': 'cares for me', 'from-me': 'I care for', 'mutual': 'mutual care' };
        var promptById = Object.create(null);
        REFLECTION_PROMPTS.forEach(function(p) { promptById[p.id] = p.text; });
        var reflectionEntries = d.reflectionAnswers && typeof d.reflectionAnswers === 'object'
          ? Object.keys(d.reflectionAnswers).map(function(k) {
              var val = typeof d.reflectionAnswers[k] === 'string' ? d.reflectionAnswers[k].trim() : '';
              return val ? { id: k, prompt: promptById[k] || k, answer: val } : null;
            }).filter(Boolean)
          : [];

        return h('div', null,
          h('div', { className: 'no-print', style: { padding: 12, borderRadius: 10, background: _cnsHC ? '#000000' : 'rgba(253,164,175,0.10)', borderTop: '1px solid ' + (_cnsHC ? '#ffff00' : 'rgba(253,164,175,0.4)'), borderRight: '1px solid ' + (_cnsHC ? '#ffff00' : 'rgba(253,164,175,0.4)'), borderBottom: '1px solid ' + (_cnsHC ? '#ffff00' : 'rgba(253,164,175,0.4)'), borderLeft: '3px solid ' + _cnsBd('#fda4af'), marginBottom: 12, fontSize: 12.5, color: _cnsFg('#fecaca'), lineHeight: 1.65 } },
            h('strong', null, '🖨 My constellation map. '),
            'A relational artifact: who cares for me, who I care for, and the mutual care that runs both ways. Useful for IEPs, family meetings, intake with a new counselor, or just to remember on a thin day. Private; you decide who to share it with.'
          ),
          h('div', { className: 'no-print', style: { marginBottom: 14, textAlign: 'center' } },
            h('button', { type: 'button', onClick: printNow, style: { padding: '10px 18px', minHeight: 44, borderRadius: 8, border: _cnsHC ? '1px solid #ffff00' : 'none', cursor: 'pointer', background: _cnsHC ? '#000000' : 'linear-gradient(135deg, #be123c 0%, #e11d48 100%)', color: _cnsFg('#fff'), fontWeight: 800, fontSize: 13 } }, '🖨 Print / Save as PDF')
          ),
          h('style', null,
            '@media print { body * { visibility: hidden !important; } ' +
            '#cc-print-region, #cc-print-region * { visibility: visible !important; } ' +
            '#cc-print-region { position: absolute; left: 0; top: 0; width: 100%; box-shadow: none !important; border: none !important; padding: 0 !important; background: #fff !important; color: #0f172a !important; } ' +
            '#cc-print-region * { background: transparent !important; color: #0f172a !important; border-color: #888 !important; } ' +
            '.no-print { display: none !important; } }'
          ),
          h('div', { id: 'cc-print-region', style: { padding: 18, borderRadius: 12, background: _cnsBg('#ffffff'), color: _cnsFg('#0f172a'), border: '1px solid ' + _cnsBd('#e2e8f0') } },
            h('div', { style: { display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', borderBottom: '2px solid ' + _cnsBd('#0f172a'), paddingBottom: 8, marginBottom: 14 } },
              h('h2', { style: { margin: 0, fontSize: 22, fontWeight: 900, color: _cnsFg('#0f172a') } }, 'My Care Constellation'),
              h('div', { style: { fontSize: 11, color: _cnsFg('#475569') } }, 'Care Ethics · Noddings · Foucault')
            ),

            h('div', { style: { padding: 10, background: _cnsBg('#fff1f2'), border: '1px solid ' + _cnsBd('#fecdd3'), borderRadius: 8, marginBottom: 14, fontSize: 12, lineHeight: 1.55, color: _cnsFg('#9f1239') } },
              h('strong', null, 'Care is something received and given through relationship, '),
              'not a product to consume alone. This map is the shape of that relationship in your life right now.'
            ),

            connections.length === 0 ? h('div', { style: { padding: 14, border: '2px dashed ' + _cnsBd('#cbd5e1'), borderRadius: 10, fontSize: 12.5, color: _cnsFg('#475569'), fontStyle: 'italic', textAlign: 'center' } },
              '(no connections yet — open the Add a connection tab to add them)'
            ) : null,

            CARE_CATEGORIES.map(function(cat) {
              var entries = byCategory[cat.id] || [];
              if (entries.length === 0) return null;
              return h('div', { key: cat.id, style: { padding: 12, border: '2px solid ' + _cnsBd('#0f172a'), borderRadius: 10, marginBottom: 10, pageBreakInside: 'avoid' } },
                h('div', { style: { fontSize: 13, fontWeight: 800, color: _cnsFg('#0f172a'), marginBottom: 8 } }, cat.icon + ' ' + cat.label),
                h('ul', { style: { margin: 0, padding: '0 0 0 20px', fontSize: 12, color: _cnsFg('#0f172a'), lineHeight: 1.65 } },
                  entries.map(function(c) {
                    var dir = Object.prototype.hasOwnProperty.call(dirLabel, c.direction) ? dirLabel[c.direction] : c.direction;
                    return h('li', { key: c.id, style: { marginBottom: 4 } },
                      h('strong', null, c.name || '(unnamed)'),
                      h('span', { style: { color: _cnsFg('#475569') } }, ' · ' + dir + ' · strength ' + clampStrength(c.strength) + '/5'),
                      c.notes ? h('div', { style: { fontSize: 11.5, color: _cnsFg('#475569'), fontStyle: 'italic', marginTop: 2 } }, c.notes) : null
                    );
                  })
                )
              );
            }),

            reflectionEntries.length > 0 ? h('div', { style: { padding: 12, border: '2px solid ' + _cnsBd('#0f172a'), borderRadius: 10, marginBottom: 10, pageBreakInside: 'avoid' } },
              h('div', { style: { fontSize: 13, fontWeight: 800, color: _cnsFg('#0f172a'), marginBottom: 8 } }, 'My reflections'),
              reflectionEntries.map(function(entry) {
                return h('div', { key: entry.id, style: { marginBottom: 8 } },
                  h('div', { style: { fontSize: 11.5, color: _cnsFg('#475569'), fontStyle: 'italic', marginBottom: 2 } }, entry.prompt),
                  h('div', { style: { fontSize: 12.5, color: _cnsFg('#0f172a'), whiteSpace: 'pre-wrap', lineHeight: 1.55 } }, entry.answer)
                );
              })
            ) : null,

            h('div', { style: { marginTop: 14, padding: 10, borderTop: '2px solid ' + _cnsBd('#0f172a'), fontSize: 10.5, color: _cnsFg('#475569'), lineHeight: 1.5 } },
              'Sources: Noddings, N. (1984), Caring: A Relational Approach to Ethics and Moral Education · Foucault, M., The Care of the Self. Printed from AlloFlow SEL Hub.'
            )
          )
        );
      }

      // ── Root ──
      var body;
      if (view === 'pulse') body = renderPulse();
      else if (view === 'add') body = renderAdd();
      else if (view === 'reflect') body = renderReflect();
      else if (view === 'print') body = renderPrintView();
      else if (view === 'about') body = renderAbout();
      else body = renderMap();

      return h('div', { 'data-sel-careconstellations': 'true', style: { maxWidth: 860, margin: '0 auto', padding: 16 }, role: 'region', 'aria-label': __alloT('sel.careconstellations.a11y_care_constellations', "Care Constellations") },
        h('style', null, '@media (prefers-reduced-motion: reduce) { [data-sel-careconstellations], [data-sel-careconstellations] * { animation-duration: 0.001ms !important; animation-iteration-count: 1 !important; transition-duration: 0.001ms !important; } }'),
        header(),
        navTabs(),
        (d._crisisTier >= 3 && window.SelHub && typeof window.SelHub.renderCrisisResources === 'function')
          ? window.SelHub.renderCrisisResources(h, _cnsBand) : null,
        h('div', { id: 'cc-panel-' + view, role: 'tabpanel', 'aria-labelledby': 'cc-tab-' + view, tabIndex: 0 }, body)
      );
    }
  });

})();
}
