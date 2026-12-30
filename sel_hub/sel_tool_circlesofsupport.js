// ═══════════════════════════════════════════════════════════════
// sel_tool_circlesofsupport.js — Circles of Support
// Four concentric rings of relationship: intimate, friends,
// acquaintances and allies, paid professionals. A common
// observation in special education: students with significant
// disabilities often have a "closest" circle populated almost
// entirely by paid professionals. This visual makes that pattern
// visible. Developed by Marsha Forest and Judith Snow at Inclusion
// Press; widely used in person-centered planning.
// Registered tool ID: "circlesOfSupport"
// Category: care-of-self
// ═══════════════════════════════════════════════════════════════

window.SelHub = window.SelHub || {
  _registry: {}, _order: [],
  registerTool: function(id, config) { config.id = id; config.ready = config.ready !== false; this._registry[id] = config; if (this._order.indexOf(id) === -1) this._order.push(id); },
  isRegistered: function(id) { return !!this._registry[id]; },
  renderTool: function(id, ctx) { var tool = this._registry[id]; if (!tool || !tool.render) return null; return tool.render(ctx); }
};

if (!(window.SelHub.isRegistered && window.SelHub.isRegistered('circlesOfSupport'))) {
(function() {
  'use strict';

  (function() {
    if (document.getElementById('allo-live-circlesofsupport')) return;
    var liveRegion = document.createElement('div');
    liveRegion.id = 'allo-live-circlesofsupport';
    liveRegion.setAttribute('aria-live', 'polite');
    liveRegion.setAttribute('aria-atomic', 'true');
    liveRegion.setAttribute('role', 'status');
    liveRegion.className = 'sr-only';
    liveRegion.style.cssText = 'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);border:0';
    document.body.appendChild(liveRegion);
  })();

  // The four rings, from closest to outermost.
  var RINGS = [
    { id: 'intimate',     label: 'Intimacy',      color: '#dc2626',
      blurb: 'The people closest to me. Family I would tell anything to, my best one or two friends, the people I cannot imagine my life without.' },
    { id: 'friends',      label: 'Friendship',    color: '#f59e0b',
      blurb: 'People I really like, who really like me back. We choose each other and we keep showing up.' },
    { id: 'allies',       label: 'Participation', color: '#16a34a',
      blurb: 'People I see and do things with, but who are not central friends. Teammates, classmates, neighbors, mentors, acquaintances who are good to me.' },
    { id: 'paid',         label: 'Exchange (paid)', color: '#0ea5e9',
      blurb: 'People who are part of my life because it is their job: teachers, coaches, doctors, therapists, case managers, support staff. They can be wonderful people; they are still paid to be there.' }
  ];

  function defaultState() {
    return {
      view: 'circles',
      personLabel: 'Me',
      rings: { intimate: [], friends: [], allies: [], paid: [] },
      lastUpdated: null
    };
  }

  function todayISO() {
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var dd = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + dd;
  }

  window.SelHub.registerTool('circlesOfSupport', {
    icon: '🎯',
    label: 'Circles of Support',
    desc: 'Four concentric rings of relationship: Intimacy, Friendship, Participation, Exchange (paid). A way to see at a glance who is actually close. From Forest and Snow at Inclusion Press; widely used in person-centered planning, particularly with disabled students whose closest circle is often filled with paid staff.',
    color: 'rose',
    category: 'care-of-self',
    render: function(ctx) {
      var __alloT = function (key, fb) { var v = null; try { v = typeof ctx.t === 'function' ? ctx.t(key) : null; } catch (e) { v = null; } return (typeof v === 'string' && v && v !== key) ? v : fb; };
      // ── Host theme remap (INVERSE: dark-base) — dark = identity, +light/high-contrast ──
      var _cirT = (ctx && ctx.theme) || {};
      var _cirHC = !!_cirT.isContrast, _cirL = !_cirHC && !_cirT.isDark;
      var _cir_BGL = {'#0f172a':'#f8fafc','#1e293b':'#ffffff','#0b1220':'#f1f5f9'}, _cir_BGH = {'#0f172a':'#000000','#1e293b':'#000000','#0b1220':'#000000','#fff':'#000000'};
      var _cir_FGL = {'#cbd5e1':'#334155','#fda4af':'#9f1239','#fecdd3':'#9f1239','#94a3b8':'#475569','#e2e8f0':'#1e293b','#7dd3fc':'#075985','#fcd34d':'#78350f','#fde68a':'#92400e','#fecaca':'#991b1b','#bbf7d0':'#166534','#bae6fd':'#075985'}, _cir_FGH = {'#cbd5e1':'#ffff00','#fda4af':'#ffff00','#94a3b8':'#ffff00','#fecdd3':'#ffff00','#fff':'#ffff00','#e2e8f0':'#ffff00','#7dd3fc':'#ffff00','#0f172a':'#ffff00','#64748b':'#ffff00','#475569':'#ffff00','#fcd34d':'#ffff00','#fde68a':'#ffff00','#fecaca':'#ffff00','#bbf7d0':'#ffff00','#bae6fd':'#ffff00'};
      var _cir_BDL = {'#334155':'#cbd5e1','#1e293b':'#e2e8f0','#475569':'#94a3b8'}, _cir_BDH = {'#334155':'#ffff00','#1e293b':'#ffff00','#475569':'#ffff00','#fb7185':'#ffff00','#0ea5e9':'#ffff00','#cbd5e1':'#ffff00','#be123c':'#ffff00','#f59e0b':'#ffff00','#dc2626':'#ffff00','#16a34a':'#ffff00'};
      var _cirBg = function(h){ return _cirHC ? (_cir_BGH[h]||h) : (_cirL ? (_cir_BGL[h]||h) : h); };
      var _cirFg = function(h){ return _cirHC ? (_cir_FGH[h]||h) : (_cirL ? (_cir_FGL[h]||h) : h); };
      var _cirBd = function(h){ return _cirHC ? (_cir_BDH[h]||h) : (_cirL ? (_cir_BDL[h]||h) : h); };
      // accent text on dark/light/high-contrast shells (1.4.3)
      var _cirInk = function(c){
        if (_cirHC) return '#ffff00';
        var key = String(c).toLowerCase();
        if (_cirL) return {'#dc2626':'#b91c1c','#f59e0b':'#92400e','#16a34a':'#15803d','#0ea5e9':'#0369a1','#fb7185':'#9f1239'}[key] || c;
        return {'#6366f1':'#818cf8','#4f46e5':'#818cf8','#a855f7':'#c084fc','#9333ea':'#c084fc','#7c3aed':'#a78bfa','#8b5cf6':'#a78bfa','#3b82f6':'#60a5fa','#2563eb':'#60a5fa','#ef4444':'#f87171','#dc2626':'#f87171','#059669':'#34d399','#10b981':'#34d399','#16a34a':'#4ade80','#0891b2':'#22d3ee','#0284c7':'#38bdf8','#0d9488':'#2dd4bf','#ec4899':'#f472b6','#db2777':'#f472b6','#64748b':'#94a3b8','#475569':'#94a3b8','#a16207':'#fbbf24','#b45309':'#fbbf24'}[key] || c;
      };
      // white text needs a 700-weight fill (1.4.3)
      var _cirSolid = function(c){ return _cirHC ? '#000000' : ({'#0ea5e9':'#0369a1','#38bdf8':'#0369a1','#0284c7':'#0369a1','#f59e0b':'#b45309','#fbbf24':'#b45309','#d97706':'#b45309','#22c55e':'#15803d','#16a34a':'#15803d','#4ade80':'#15803d','#10b981':'#047857','#059669':'#047857','#ef4444':'#b91c1c','#f87171':'#b91c1c','#dc2626':'#b91c1c','#fb7185':'#be123c','#3b82f6':'#1d4ed8','#60a5fa':'#1d4ed8','#6366f1':'#4338ca','#818cf8':'#4338ca','#a855f7':'#7e22ce','#a78bfa':'#6d28d9','#8b5cf6':'#6d28d9','#ec4899':'#be185d','#f472b6':'#be185d','#14b8a6':'#0f766e','#0d9488':'#0f766e','#06b6d4':'#0e7490','#0891b2':'#0e7490','#f97316':'#c2410c'}[String(c).toLowerCase()] || c); };
      var React = ctx.React;
      var h = React.createElement;
      var labToolData = (ctx && ctx.toolData && typeof ctx.toolData === 'object' && !Array.isArray(ctx.toolData)) ? ctx.toolData : {};
      var setLabToolData = ctx.setToolData;
      var setSelHubTool = ctx.setSelHubTool;
      var addToast = ctx.addToast;
      var announceToSR = ctx.announceToSR;
      var onSafetyFlag = ctx.onSafetyFlag || null;
      var _cirBand = (ctx && ctx.gradeBand) || 'high';

      var COS_VIEWS = ['circles', 'edit', 'reflect', 'print', 'about'];
      function normalizeRings(rawRings) {
        var raw = (rawRings && typeof rawRings === 'object' && !Array.isArray(rawRings)) ? rawRings : {};
        function cleanArr(a) {
          return Array.isArray(a) ? a.filter(function(item) { return typeof item === 'string' && item.trim().length > 0; }).map(function(item) { return item.trim(); }) : [];
        }
        return {
          intimate: cleanArr(raw.intimate),
          friends:  cleanArr(raw.friends),
          allies:   cleanArr(raw.allies),
          paid:     cleanArr(raw.paid)
        };
      }
      var rawCOS = (labToolData.circlesOfSupport && typeof labToolData.circlesOfSupport === 'object' && !Array.isArray(labToolData.circlesOfSupport)) ? labToolData.circlesOfSupport : {};
      var d = Object.assign(defaultState(), rawCOS);
      function setCOS(patchOrFn) {
        if (typeof setLabToolData !== 'function') return;
        setLabToolData(function(prev) {
          var safePrev = (prev && typeof prev === 'object' && !Array.isArray(prev)) ? prev : {};
          var rawPrior = (safePrev.circlesOfSupport && typeof safePrev.circlesOfSupport === 'object' && !Array.isArray(safePrev.circlesOfSupport)) ? safePrev.circlesOfSupport : {};
          var prior = Object.assign(defaultState(), rawPrior);
          var patch = typeof patchOrFn === 'function' ? patchOrFn(prior) : patchOrFn;
          var next = Object.assign({}, prior, patch);
          if (patch && (patch.rings || patch.personLabel !== undefined)) next.lastUpdated = todayISO();
          return Object.assign({}, safePrev, { circlesOfSupport: next });
        });
      }
      function scanCirclesText(text) {
        var trimmed = String(text || '').trim();
        if (!trimmed || !window.SelHub) return false;
        var blocked = false;
        if (typeof window.SelHub.safeRehearseCheck === 'function') {
          var chk = window.SelHub.safeRehearseCheck(trimmed, { toolId: 'circlesOfSupport', onSafetyFlag: onSafetyFlag });
          if (chk && chk.action === 'block') blocked = true;
        }
        if (!blocked && typeof window.SelHub.scanForCrisis === 'function') {
          var scan = window.SelHub.scanForCrisis(trimmed);
          if (scan && scan.triggered) {
            blocked = true;
            if (typeof onSafetyFlag === 'function') {
              try { onSafetyFlag({ toolId: 'circlesOfSupport', tier: 3, snippet: trimmed.slice(0, 120) }); } catch (_) {}
            }
          }
        }
        if (blocked) {
          setCOS({ _crisisTier: 3 });
          if (typeof window.SelHub.showCrisisModal === 'function') {
            window.SelHub.showCrisisModal({ toolName: 'Circles of Support', contentSnippet: trimmed });
          }
        }
        return blocked;
      }
      var view = COS_VIEWS.indexOf(d.view) !== -1 ? d.view : 'circles';
      function goto(v) { setCOS({ view: COS_VIEWS.indexOf(v) !== -1 ? v : 'circles' }); }
      function printNow() { try { (window.SelHub && typeof window.SelHub.printCurrentPage === "function" ? window.SelHub.printCurrentPage() : window.print()); } catch (e) {} }

      function rings() {
        return normalizeRings(d.rings);
      }
      function totalCount() { var r = rings(); return r.intimate.length + r.friends.length + r.allies.length + r.paid.length; }

      function header() {
        return h('div', { className: 'no-print', style: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12, flexWrap: 'wrap' } },
          h('div', { style: { flex: 1, minWidth: 260 } },
            h('h2', { style: { margin: 0, color: _cirFg('#fda4af'), fontSize: 22, fontWeight: 900 } }, '🎯 Circles of Support'),
            h('div', { style: { fontSize: 12, color: _cirFg('#94a3b8'), marginTop: 4, lineHeight: 1.5 } }, 'Four concentric rings of relationship around the center of your life.')
          )
        );
      }

      function navTabs() {
        var tabs = [
          { id: 'circles', label: 'My Circles', icon: '🎯' },
          { id: 'edit', label: 'Edit', icon: '✏️' },
          { id: 'reflect', label: 'Reflect', icon: '💭' },
          { id: 'print', label: 'Print view', icon: '🖨' },
          { id: 'about', label: 'About', icon: 'ℹ' }
        ];
        return h('div', { className: 'no-print', role: 'tablist', 'aria-label': __alloT('sel.circlesofsupport.a11y_circles_of_support_sections', "Circles of Support sections"),
          style: { display: 'flex', gap: 6, marginBottom: 16, flexWrap: 'wrap' } },
          tabs.map(function(t, idx) {
            var active = view === t.id;
            return h('button', { key: t.id, type: 'button', id: 'cos-tab-' + t.id, 'aria-controls': 'cos-panel-' + t.id,
              tabIndex: active ? 0 : -1,
              onClick: function() { goto(t.id); },
              onKeyDown: function(e) {
                if (e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || (e.nativeEvent && e.nativeEvent.keyCode === 229)) return;
                var nextIdx = idx;
                if (e.key === 'ArrowRight' || e.key === 'ArrowDown') nextIdx = (idx + 1) % tabs.length;
                else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') nextIdx = (idx - 1 + tabs.length) % tabs.length;
                else if (e.key === 'Home') nextIdx = 0;
                else if (e.key === 'End') nextIdx = tabs.length - 1;
                else return;
                e.preventDefault();
                goto(tabs[nextIdx].id);
                var target = document.getElementById('cos-tab-' + tabs[nextIdx].id);
                if (target && typeof target.focus === 'function') target.focus();
              },
              role: 'tab', 'aria-selected': active,
              style: { minHeight: 44, padding: '8px 12px', borderRadius: 8, border: '1px solid ' + (active ? _cirBd('#fb7185') : _cirBd('#334155')),
                background: active ? (_cirHC ? '#000000' : 'rgba(251,113,133,0.18)') : _cirBg('#1e293b'),
                color: active ? _cirFg('#fecdd3') : _cirFg('#cbd5e1'), cursor: 'pointer', fontSize: 12, fontWeight: 700 } },
              t.icon + ' ' + t.label);
          })
        );
      }

      function softPointer() {
        return h('div', { className: 'no-print',
          style: { marginTop: 16, padding: '8px 12px', borderRadius: 8, background: _cirBg('#0f172a'), border: '1px solid ' + _cirBd('#334155'), fontSize: 11, color: _cirFg('#94a3b8'), lineHeight: 1.5, fontStyle: 'italic' }
        },
          'This is yours. If the picture is thinner than you wished it would be, that is real information; bring it to a counselor or trusted adult if you want to talk about it. Crisis Text Line: text HOME to 741741.'
        );
      }

      // ═══════════════════════════════════════════════════════════
      // CIRCLES — SVG visualization
      // ═══════════════════════════════════════════════════════════
      function renderCircles() {
        var r = rings();
        var centerInputVal = typeof d.personLabel === 'string' ? d.personLabel : 'Me';
        var displayPerson = centerInputVal.trim() || 'Me';
        if (totalCount() === 0) {
          return h('div', null,
            h('div', { style: { padding: 28, borderRadius: 14, background: _cirHC ? '#000000' : (_cirL ? '#fff1f2' : 'linear-gradient(135deg, rgba(251,113,133,0.18) 0%, rgba(15,23,42,0.4) 60%)'), border: '1px solid ' + (_cirHC ? '#ffff00' : 'rgba(251,113,133,0.4)'), textAlign: 'center', marginBottom: 14 } },
              h('div', { 'aria-hidden': 'true', style: { fontSize: 56, marginBottom: 8 } }, '🎯'),
              h('h3', { style: { margin: '0 0 8px', color: _cirFg('#fecdd3'), fontSize: 18 } }, 'Your circles are empty'),
              h('p', { style: { margin: '0 0 14px', color: _cirFg('#cbd5e1'), fontSize: 13.5, lineHeight: 1.65 } },
                'Four rings around you. Closest ring is the people you would tell anything to. The next ring is friends. The next is people you do things with. The outer ring is people who are part of your life because it is their job. Add a few names and see what your picture looks like.'),
              h('button', { type: 'button', onClick: function() { goto('edit'); }, style: { minHeight: 44, padding: '10px 22px', borderRadius: 10, border: _cirHC ? '1px solid #ffff00' : 'none', cursor: 'pointer', background: _cirHC ? '#000000' : 'linear-gradient(135deg, #be123c 0%, #e11d48 100%)', color: _cirFg('#fff'), fontWeight: 800, fontSize: 14 } },
                '+ Start my circles')
            ),
            softPointer()
          );
        }

        // SVG rings
        var cx = 280, cy = 280;
        var radii = [70, 130, 200, 270];

        function placeOn(ringIdx, names) {
          if (!names || names.length === 0) return [];
          var ringR = ringIdx === 0 ? 35 : (radii[ringIdx - 1] + radii[ringIdx]) / 2;
          return names.map(function(name, i) {
            var angle = (i / Math.max(1, names.length)) * Math.PI * 2 - Math.PI / 2;
            return { name: name, x: cx + Math.cos(angle) * ringR, y: cy + Math.sin(angle) * ringR };
          });
        }

        // Accessibility description
        var svgDesc = 'Circles of Support centered on ' + displayPerson + ': ' +
          r.intimate.length + ' in Intimacy ring, ' + r.friends.length + ' in Friendship ring, ' +
          r.allies.length + ' in Participation ring, ' + r.paid.length + ' in Exchange (paid) ring.';

        return h('div', null,
          h('div', { style: { display: 'flex', alignItems: 'center', gap: 10, padding: 10, borderRadius: 8, background: _cirBg('#0f172a'), border: '1px solid ' + _cirBd('#1e293b'), marginBottom: 12, flexWrap: 'wrap' } },
            h('label', { htmlFor: 'cos-person', style: { fontSize: 11, color: _cirFg('#94a3b8'), fontWeight: 700 } }, 'Center label:'),
            h('input', { id: 'cos-person', type: 'text', value: centerInputVal,
              onChange: function(e) { setCOS({ personLabel: e.target.value }); },
              onBlur: function(e) { scanCirclesText(e.target.value); },
              style: { minHeight: 44, padding: '8px 10px', borderRadius: 6, border: '1px solid ' + _cirBd('#334155'), background: _cirBg('#1e293b'), color: _cirFg('#e2e8f0'), fontSize: 13, width: 160 } }),
            h('div', { style: { marginLeft: 'auto', fontSize: 11, color: _cirFg('#94a3b8') } }, totalCount() + ' total')
          ),

          h('div', { style: { padding: 10, borderRadius: 12, background: _cirBg('#0b1220'), border: '1px solid ' + _cirBd('#1e293b'), marginBottom: 12, overflowX: 'auto' } },
            h('svg', { width: '100%', viewBox: '0 0 560 560', style: { maxWidth: 560 }, 'aria-labelledby': 'cos-svg-title cos-svg-desc', role: 'img' },
              h('title', { id: 'cos-svg-title' }, 'Circles of Support visualization'),
              h('desc', { id: 'cos-svg-desc' }, svgDesc),
              // Outer to inner: paid, allies, friends, intimate
              h('circle', { cx: cx, cy: cy, r: radii[3], fill: _cirHC ? '#000000' : '#0ea5e911', stroke: _cirHC ? '#ffff00' : '#0ea5e966', strokeWidth: 1.5 }),
              h('circle', { cx: cx, cy: cy, r: radii[2], fill: _cirHC ? '#000000' : '#16a34a14', stroke: _cirHC ? '#ffff00' : '#16a34a66', strokeWidth: 1.5 }),
              h('circle', { cx: cx, cy: cy, r: radii[1], fill: _cirHC ? '#000000' : '#f59e0b18', stroke: _cirHC ? '#ffff00' : '#f59e0b66', strokeWidth: 1.5 }),
              h('circle', { cx: cx, cy: cy, r: radii[0], fill: _cirHC ? '#000000' : '#dc262624', stroke: _cirHC ? '#ffff00' : '#dc262688', strokeWidth: 2 }),
              // Ring labels (placed at top of each ring)
              h('text', { x: cx, y: cy - radii[3] + 14, textAnchor: 'middle', fontSize: 11, fill: _cirInk('#0ea5e9'), style: { fontWeight: 800 } }, 'Exchange (paid)'),
              h('text', { x: cx, y: cy - radii[2] + 14, textAnchor: 'middle', fontSize: 11, fill: _cirInk('#16a34a'), style: { fontWeight: 800 } }, 'Participation'),
              h('text', { x: cx, y: cy - radii[1] + 14, textAnchor: 'middle', fontSize: 11, fill: _cirInk('#f59e0b'), style: { fontWeight: 800 } }, 'Friendship'),
              h('text', { x: cx, y: cy - radii[0] + 14, textAnchor: 'middle', fontSize: 11, fill: _cirInk('#dc2626'), style: { fontWeight: 800 } }, 'Intimacy'),
              // Names placed around each ring
              placeOn(0, r.intimate).map(function(p, i) {
                return h('g', { key: 'i_' + i },
                  h('circle', { cx: p.x, cy: p.y, r: 5, fill: _cirInk('#dc2626') }),
                  h('text', { x: p.x, y: p.y + 16, textAnchor: 'middle', fontSize: 10, fill: _cirFg('#fecaca'), style: { fontWeight: 700 } }, p.name.slice(0, 16))
                );
              }),
              placeOn(1, r.friends).map(function(p, i) {
                return h('g', { key: 'f_' + i },
                  h('circle', { cx: p.x, cy: p.y, r: 5, fill: _cirInk('#f59e0b') }),
                  h('text', { x: p.x, y: p.y + 16, textAnchor: 'middle', fontSize: 10, fill: _cirFg('#fde68a'), style: { fontWeight: 700 } }, p.name.slice(0, 16))
                );
              }),
              placeOn(2, r.allies).map(function(p, i) {
                return h('g', { key: 'a_' + i },
                  h('circle', { cx: p.x, cy: p.y, r: 5, fill: _cirInk('#16a34a') }),
                  h('text', { x: p.x, y: p.y + 16, textAnchor: 'middle', fontSize: 10, fill: _cirFg('#bbf7d0'), style: { fontWeight: 700 } }, p.name.slice(0, 16))
                );
              }),
              placeOn(3, r.paid).map(function(p, i) {
                return h('g', { key: 'p_' + i },
                  h('circle', { cx: p.x, cy: p.y, r: 5, fill: _cirInk('#0ea5e9') }),
                  h('text', { x: p.x, y: p.y + 16, textAnchor: 'middle', fontSize: 10, fill: _cirFg('#bae6fd'), style: { fontWeight: 700 } }, p.name.slice(0, 16))
                );
              }),
              // Center person
              h('circle', { cx: cx, cy: cy, r: 28, fill: _cirSolid('#fb7185'), stroke: _cirBd('#fb7185'), strokeWidth: 3 }),
              h('text', { x: cx, y: cy + 5, textAnchor: 'middle', fontSize: 13, fill: _cirFg('#fff'), style: { fontWeight: 800 } }, displayPerson.slice(0, 8))
            )
          ),

          // Text-equivalent (accessible to all users; WCAG 1.1.1)
          h('details', { style: { marginBottom: 12 } },
            h('summary', { style: { minHeight: 44, boxSizing: 'border-box', cursor: 'pointer', fontSize: 12, color: _cirFg('#fda4af'), fontWeight: 700, padding: '11px 12px', borderRadius: 6, background: _cirBg('#0f172a'), border: '1px solid ' + _cirBd('#1e293b') } }, '🔤 Read these circles as text'),
            h('div', { style: { marginTop: 6, padding: 12, borderRadius: 8, background: _cirBg('#0f172a'), border: '1px solid ' + _cirBd('#1e293b') } },
              h('p', { style: { margin: '0 0 8px', color: _cirFg('#cbd5e1'), fontSize: 13, lineHeight: 1.65 } }, svgDesc),
              RINGS.map(function(ring) {
                var items = r[ring.id];
                if (items.length === 0) return null;
                return h('div', { key: ring.id, style: { marginBottom: 8 } },
                  h('div', { style: { fontSize: 12, color: _cirInk(ring.color), fontWeight: 700, marginBottom: 4 } }, ring.label + ' (' + items.length + ')'),
                  h('div', { style: { fontSize: 12, color: _cirFg('#e2e8f0'), lineHeight: 1.6, paddingLeft: 12 } }, items.join(', '))
                );
              })
            )
          ),

          // Ring counts grid
          h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 8, marginBottom: 12 } },
            RINGS.map(function(ring) {
              var ct = r[ring.id].length;
              return h('div', { key: ring.id, style: { padding: 10, borderRadius: 8, background: _cirBg('#0f172a'), borderTop: '1px solid ' + _cirBd('#1e293b'), borderRight: '1px solid ' + _cirBd('#1e293b'), borderBottom: '1px solid ' + _cirBd('#1e293b'), borderLeft: '3px solid ' + _cirBd(ring.color) } },
                h('div', { style: { fontSize: 10, color: _cirFg('#94a3b8'), fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5 } }, ring.label),
                h('div', { style: { fontSize: 22, color: _cirInk(ring.color), fontWeight: 900 } }, ct),
                h('div', { style: { fontSize: 11, color: _cirFg('#cbd5e1') } }, ct === 1 ? '1 person' : ct + ' people')
              );
            })
          ),

          h('div', { style: { display: 'flex', gap: 10, flexWrap: 'wrap' } },
            h('button', { type: 'button', onClick: function() { goto('edit'); }, 'aria-label': __alloT('sel.circlesofsupport.a11y_add_or_remove_people', "Add or remove people"),
              style: { minHeight: 44, padding: '10px 20px', borderRadius: 10, border: _cirHC ? '1px solid #ffff00' : 'none', cursor: 'pointer', background: _cirHC ? '#000000' : 'linear-gradient(135deg, #be123c 0%, #e11d48 100%)', color: _cirFg('#fff'), fontWeight: 800, fontSize: 14 } },
              '✏️ Add or remove people'),
            h('button', { type: 'button', onClick: function() { goto('reflect'); }, 'aria-label': __alloT('sel.circlesofsupport.a11y_reflect', "Reflect"),
              style: { minHeight: 44, padding: '10px 20px', borderRadius: 10, border: '1px solid ' + _cirBd('#475569'), background: _cirBg('#1e293b'), color: _cirFg('#cbd5e1'), cursor: 'pointer', fontWeight: 700, fontSize: 14 } }, '💭 Reflect'),
            h('button', { type: 'button', onClick: function() { goto('print'); }, 'aria-label': __alloT('sel.circlesofsupport.a11y_print', "Print"),
              style: { minHeight: 44, padding: '10px 20px', borderRadius: 10, border: '1px solid ' + _cirBd('#475569'), background: _cirBg('#1e293b'), color: _cirFg('#cbd5e1'), cursor: 'pointer', fontWeight: 700, fontSize: 14 } }, '🖨 Print')
          ),

          softPointer()
        );
      }

      // ═══════════════════════════════════════════════════════════
      // EDIT
      // ═══════════════════════════════════════════════════════════
      function renderEdit() {
        var r = rings();
        function ringLabelFor(ringId) {
          var found = RINGS.filter(function(rr) { return rr.id === ringId; })[0];
          return found ? found.label : ringId;
        }
        function addTo(ringId, name) {
          if (!name || !name.trim()) { if (typeof addToast === 'function') addToast('Add a name first, then press the button again.', 'info'); return; }
          var trimmedName = name.trim();
          setCOS(function(prior) {
            var nx = normalizeRings(prior.rings);
            if (!nx[ringId]) return {};
            nx[ringId] = nx[ringId].concat([trimmedName]);
            return { rings: nx };
          });
          if (announceToSR) announceToSR('Added ' + trimmedName + ' to ' + ringLabelFor(ringId) + '.');
        }
        function removeFrom(ringId, idx) {
          var removedName = (r[ringId] && r[ringId][idx]) || 'person';
          setCOS(function(prior) {
            var nx = normalizeRings(prior.rings);
            if (!nx[ringId] || idx < 0 || idx >= nx[ringId].length) return {};
            nx[ringId] = nx[ringId].slice();
            nx[ringId].splice(idx, 1);
            return { rings: nx };
          });
          if (announceToSR) announceToSR('Removed ' + removedName + ' from ' + ringLabelFor(ringId) + '.');
        }
        function moveTo(fromRingId, idx, toRingId) {
          if (fromRingId === toRingId) return;
          var movedName = (r[fromRingId] && r[fromRingId][idx]) || 'person';
          setCOS(function(prior) {
            var nx = normalizeRings(prior.rings);
            if (!nx[fromRingId] || !nx[toRingId] || idx < 0 || idx >= nx[fromRingId].length) return {};
            nx[fromRingId] = nx[fromRingId].slice();
            nx[toRingId] = nx[toRingId].slice();
            var name = nx[fromRingId][idx];
            nx[fromRingId].splice(idx, 1);
            nx[toRingId].push(name);
            return { rings: nx };
          });
          if (announceToSR) announceToSR('Moved ' + movedName + ' to ' + ringLabelFor(toRingId) + '.');
        }

        return h('div', null,
          RINGS.map(function(ring) {
            var items = r[ring.id];
            var inputId = 'cos-input-' + ring.id;
            function submit() {
              var el = document.getElementById(inputId);
              if (!el || !el.value.trim()) { if (typeof addToast === 'function') addToast('Add a few words first, then press the button again.', 'info'); return; }
              scanCirclesText(el.value);
              addTo(ring.id, el.value);
              el.value = '';
            }
            return h('div', { key: ring.id, style: { padding: 14, borderRadius: 10, background: _cirBg('#0f172a'), borderTop: '1px solid ' + _cirBd('#1e293b'), borderRight: '1px solid ' + _cirBd('#1e293b'), borderBottom: '1px solid ' + _cirBd('#1e293b'), borderLeft: '3px solid ' + _cirBd(ring.color), marginBottom: 12 } },
              h('div', { style: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 } },
                h('div', { style: { fontSize: 14, fontWeight: 800, color: _cirInk(ring.color), flex: 1 } }, ring.label + '  (' + items.length + ')')
              ),
              h('div', { style: { fontSize: 12, color: _cirFg('#94a3b8'), lineHeight: 1.55, marginBottom: 8, fontStyle: 'italic' } }, ring.blurb),

              // Items
              items.length > 0 ? h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 6, marginBottom: 10 } },
                items.map(function(name, i) {
                  return h('div', { key: i, style: { padding: 8, borderRadius: 6, background: _cirBg('#1e293b'), display: 'flex', alignItems: 'center', gap: 6 } },
                    h('span', { style: { flex: 1, fontSize: 12.5, color: _cirFg('#e2e8f0') } }, name),
                    h('select', { value: ring.id, 'aria-label': 'Move ' + name + ' to a different ring',
                      onChange: function(e) {
                        if (e.target.value && e.target.value !== ring.id) {
                          moveTo(ring.id, i, e.target.value);
                        }
                      },
                      style: { minHeight: 44, padding: '6px 8px', borderRadius: 4, border: '1px solid ' + _cirBd('#475569'), background: _cirBg('#0f172a'), color: _cirFg('#cbd5e1'), fontSize: 11 } },
                      h('option', { value: ring.id }, 'Move to...'),
                      RINGS.filter(function(rr) { return rr.id !== ring.id; }).map(function(rr) {
                        return h('option', { key: rr.id, value: rr.id }, rr.label);
                      })
                    ),
                    h('button', { type: 'button', onClick: function() { removeFrom(ring.id, i); }, 'aria-label': 'Remove ' + name,
                      style: { minHeight: 44, minWidth: 44, background: 'transparent', border: '1px solid ' + _cirBd('#475569'), color: _cirFg('#94a3b8'), borderRadius: 4, padding: '6px 10px', cursor: 'pointer', fontSize: 12 } }, '✕')
                  );
                })
              ) : null,

              // Add input
              h('div', { style: { display: 'flex', gap: 6, flexWrap: 'wrap' } },
                h('label', { htmlFor: inputId, className: 'sr-only', style: { position: 'absolute', width: 1, height: 1, padding: 0, margin: -1, overflow: 'hidden', clip: 'rect(0,0,0,0)', border: 0 } }, 'Add to ' + ring.label),
                h('input', { id: inputId, type: 'text',
                  placeholder: 'Add a name to ' + ring.label + '...',
                  onBlur: function(e) { scanCirclesText(e.target.value); },
                  onKeyDown: function(e) {
                    if (e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || (e.nativeEvent && e.nativeEvent.keyCode === 229)) return;
                    if (e.key === 'Enter') { e.preventDefault(); submit(); }
                    else if (e.key === 'Escape' && e.target && e.target.value) { e.preventDefault(); e.target.value = ''; }
                  },
                  style: { flex: 1, minWidth: 200, minHeight: 44, padding: '8px 10px', borderRadius: 6, border: '1px solid ' + _cirBd('#334155'), background: _cirBg('#1e293b'), color: _cirFg('#e2e8f0'), fontSize: 13 } }),
                h('button', { type: 'button', onClick: submit, 'aria-label': 'Add to ' + ring.label,
                  style: { minHeight: 44, padding: '8px 14px', borderRadius: 6, border: _cirHC ? '1px solid #ffff00' : 'none', cursor: 'pointer', background: _cirSolid(ring.color), color: _cirFg('#fff'), fontWeight: 700, fontSize: 12 } }, '+ Add')
              )
            );
          }),

          softPointer()
        );
      }

      // ═══════════════════════════════════════════════════════════
      // REFLECT — pattern questions
      // ═══════════════════════════════════════════════════════════
      function renderReflect() {
        var r = rings();
        var heaviestPaid = r.paid.length >= r.intimate.length + r.friends.length;

        return h('div', null,
          h('div', { style: { padding: 14, borderRadius: 10, background: 'rgba(251,113,133,0.08)', borderTop: '1px solid rgba(251,113,133,0.3)', borderRight: '1px solid rgba(251,113,133,0.3)', borderBottom: '1px solid rgba(251,113,133,0.3)', borderLeft: '3px solid #fb7185', marginBottom: 14, fontSize: 13, color: _cirFg('#fecdd3'), lineHeight: 1.65 } },
            h('strong', null, '💭 What to do with this picture: '),
            'Circles of Support is not a scoreboard. A sparse picture is not a failure of yours; it often is information about your season, your life circumstances, or the systems you have moved through. Take it gently.'
          ),

          // Heaviest-paid alert (Forest and Snow\'s key observation)
          heaviestPaid && r.paid.length > 0 ? h('div', { style: { padding: 12, borderRadius: 10, background: 'rgba(14,165,233,0.10)', borderTop: '1px solid rgba(14,165,233,0.3)', borderRight: '1px solid rgba(14,165,233,0.3)', borderBottom: '1px solid rgba(14,165,233,0.3)', borderLeft: '3px solid #0ea5e9', marginBottom: 12 } },
            h('div', { style: { fontSize: 12, color: _cirFg('#7dd3fc'), fontWeight: 800, marginBottom: 6 } }, '🛟 Heaviest ring is Exchange (paid)'),
            h('p', { style: { margin: 0, color: _cirFg('#cbd5e1'), fontSize: 13, lineHeight: 1.7 } },
              'You have ' + r.paid.length + ' people in the Exchange ring and ' + (r.intimate.length + r.friends.length) + ' across Intimacy + Friendship. Marsha Forest and Judith Snow specifically named this pattern: when paid people outweigh chosen people, the system is doing relationship work that should be done by community. The work then is twofold: appreciate the paid people who are good to you, AND build pathways into the inner two rings. That is not your job alone; it is a structural problem about how community is built around people.'
            )
          ) : null,

          patternCard('🔴 Intimacy ring', r.intimate, '#dc2626',
            r.intimate.length === 0
              ? 'Empty intimacy ring is hard. Sometimes it is true for a season, sometimes it has been true a long time. Worth a conversation with a counselor about what would have to be true to let someone in here.'
              : 'These are the people who get to know everything. Notice who they are; notice if the list is shorter than you wished or longer than you realized.'),
          patternCard('🟠 Friendship ring', r.friends, '#f59e0b',
            r.friends.length === 0
              ? 'A thin friendship ring can be a temporary thing (just moved schools, just left a friend group) or a longer thing. What would it take to grow this ring by one person?'
              : 'These are the people you choose and who choose you back. Even one or two is meaningful.'),
          patternCard('🟢 Participation ring', r.allies, '#16a34a',
            'The participation ring is often easier to grow than the inner rings. Joining a club, a team, a creative group, a volunteer site, a discord. People migrate from this ring inward over time.'),
          patternCard('🔵 Exchange (paid) ring', r.paid, '#0ea5e9',
            r.paid.length === 0
              ? 'No paid people in your life right now is actually unusual; even teachers count if they really are part of how you get through your week. Worth a second look.'
              : 'Paid people can be wonderful, and a good counselor or coach or teacher matters. They are still paid; if a paid relationship ends because the funding ends or the job ends, it is real grief, and it does not mean the relationship was not real.'),

          softPointer()
        );
      }

      function patternCard(title, list, color, blurb) {
        return h('div', { style: { padding: 12, borderRadius: 10, background: _cirBg('#0f172a'), borderTop: '1px solid #1e293b', borderRight: '1px solid #1e293b', borderBottom: '1px solid #1e293b', borderLeft: '3px solid ' + color, marginBottom: 10 } },
          h('div', { style: { fontSize: 12, color: _cirInk(color), fontWeight: 700, marginBottom: 6 } }, title + '  (' + list.length + ')'),
          list.length > 0
            ? h('div', { style: { fontSize: 12.5, color: _cirFg('#e2e8f0'), lineHeight: 1.6, marginBottom: 6 } }, list.join('  ·  '))
            : null,
          h('div', { style: { fontSize: 11.5, color: _cirFg('#94a3b8'), lineHeight: 1.55, fontStyle: 'italic' } }, blurb)
        );
      }

      // ═══════════════════════════════════════════════════════════
      // PRINT
      // ═══════════════════════════════════════════════════════════
      function renderPrintView() {
        var r = rings();
        var rawLabel = typeof d.personLabel === 'string' ? d.personLabel.trim() : '';
        var printTitle = (!rawLabel || rawLabel.toLowerCase() === 'me' || rawLabel.toLowerCase() === 'my') ? 'My Circles' : (rawLabel + '’s Circles');
        return h('div', null,
          h('div', { className: 'no-print', style: { display: 'flex', gap: 10, marginBottom: 14, flexWrap: 'wrap', padding: 12, background: _cirHC ? '#000000' : 'rgba(251,113,133,0.10)', borderRadius: 8, border: '1px solid ' + (_cirHC ? '#ffff00' : 'rgba(251,113,133,0.3)') } },
            h('div', { style: { flex: 1, minWidth: 200, fontSize: 12.5, color: _cirFg('#fecdd3'), lineHeight: 1.55 } },
              h('strong', null, '🖨 Print preview. '),
              'Use your browser\'s print dialog to print or save as PDF.'
            ),
            h('button', { type: 'button', onClick: printNow, style: { minHeight: 44, padding: '8px 18px', borderRadius: 8, border: _cirHC ? '1px solid #ffff00' : 'none', cursor: 'pointer', background: _cirHC ? '#000000' : 'linear-gradient(135deg, #be123c 0%, #e11d48 100%)', color: _cirFg('#fff'), fontWeight: 800, fontSize: 13 } }, '🖨 Print / Save as PDF'),
            h('button', { type: 'button', onClick: function() { goto('circles'); }, 'aria-label': __alloT('sel.circlesofsupport.a11y_back', "Back"),
              style: { minHeight: 44, padding: '8px 18px', borderRadius: 8, border: '1px solid ' + _cirBd('#475569'), background: _cirBg('#1e293b'), color: _cirFg('#cbd5e1'), cursor: 'pointer', fontWeight: 700, fontSize: 13 } }, '← Back')
          ),

          h('div', {
            id: 'circles-print-region',
            style: { maxWidth: 760, margin: '0 auto', padding: 32, background: _cirBg('#fff'), color: _cirFg('#0f172a'), borderRadius: 8, border: '1px solid ' + _cirBd('#cbd5e1'), fontFamily: '"Helvetica Neue", Arial, sans-serif' }
          },
            h('style', null,
              '@media print { body * { visibility: hidden !important; } ' +
              '#circles-print-region, #circles-print-region * { visibility: visible !important; } ' +
              '#circles-print-region { position: absolute; left: 0; top: 0; width: 100%; box-shadow: none !important; border: none !important; padding: 0 !important; background: #ffffff !important; color: #0f172a !important; } ' +
              '#circles-print-region * { color: inherit !important; border-color: #cbd5e1 !important; } ' +
              '.no-print { display: none !important; } ' +
              '@page { margin: 0.5in; } }'
            ),

            h('div', { style: { paddingBottom: 14, marginBottom: 20, borderBottom: '3px solid ' + _cirBd('#be123c') } },
              h('div', { style: { fontSize: 10, color: _cirFg('#64748b'), textTransform: 'uppercase', letterSpacing: 1, fontWeight: 700, marginBottom: 2 } }, 'Circles of Support'),
              h('h1', { style: { margin: 0, fontSize: 28, fontWeight: 900 } }, printTitle),
              d.lastUpdated ? h('div', { style: { fontSize: 12, color: _cirFg('#475569'), marginTop: 4 } }, 'Updated ' + d.lastUpdated) : null
            ),

            RINGS.map(function(ring) {
              var items = r[ring.id];
              return h('div', { key: ring.id, style: { marginBottom: 16, pageBreakInside: 'avoid' } },
                h('div', { style: { display: 'flex', alignItems: 'center', gap: 8, padding: '6px 10px', borderRadius: 4, marginBottom: 6, background: _cirSolid(ring.color), color: _cirFg('#fff') } },
                  h('span', { style: { fontSize: 13, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.5 } }, ring.label + '  (' + items.length + ')')
                ),
                items.length > 0
                  ? h('div', { style: { padding: '0 12px', fontSize: 13, color: _cirFg('#0f172a'), lineHeight: 1.7 } }, items.join('  ·  '))
                  : h('div', { style: { padding: '0 12px', fontSize: 11, color: _cirFg('#475569'), fontStyle: 'italic' } }, '(empty)')
              );
            }),

            h('div', { style: { marginTop: 20, paddingTop: 12, borderTop: '1px solid #cbd5e1', fontSize: 9, color: _cirFg('#475569'), textAlign: 'center', lineHeight: 1.5 } },
              'Circles of Support from Forest, M. and Snow, J., Inclusion Press (inclusion.com). ',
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
          (window.SelHubStandards && window.SelHubStandards.render ? window.SelHubStandards.render('circlesOfSupport', h, ctx) : null),
          h('div', { style: { padding: 16, borderRadius: 12, background: _cirBg('#0f172a'), border: '1px solid #1e293b', marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _cirFg('#fda4af'), fontSize: 16 } }, 'What this tool is'),
            h('p', { style: { margin: '0 0 10px', color: _cirFg('#e2e8f0'), fontSize: 13.5, lineHeight: 1.7 } },
              'Circles of Support is a visual of who is close to you, in four concentric rings. You sit in the middle. The closest ring is intimacy: people you would tell anything. The next is friendship: people you choose and who choose you. The next is participation: people you do things with. The outer ring is exchange: people who are part of your life because it is their job.'
            ),
            h('p', { style: { margin: 0, color: _cirFg('#e2e8f0'), fontSize: 13.5, lineHeight: 1.7 } },
              'Drawing the four rings makes a pattern visible that is hard to see in a list of names: where you are full, where you are thin, and where the people closest to you are being paid to be there.'
            )
          ),

          h('div', { style: { padding: 16, borderRadius: 12, background: _cirBg('#0f172a'), border: '1px solid #1e293b', marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _cirFg('#fda4af'), fontSize: 16 } }, 'Where it comes from'),
            h('p', { style: { margin: 0, color: _cirFg('#cbd5e1'), fontSize: 13, lineHeight: 1.7 } },
              'The Circle of Friends format was developed by Marsha Forest and Judith Snow at Inclusion Press in the 1980s, originally as a way to help disabled children build community in school settings where they had been isolated. Snow, who was a brilliant disabled activist and writer, observed that many disabled people\u2019s circles are filled mostly with paid staff and hold few freely chosen friends, a kind of structural loneliness produced by how community is built (or not) around disabled people. The tool now spans far beyond disability work, but its origin matters: it was a tool of love and protest.'
            )
          ),

          // Sources
          h('div', { style: { padding: 16, borderRadius: 12, background: _cirBg('#0f172a'), border: '1px solid #1e293b', marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _cirFg('#fda4af'), fontSize: 16 } }, '📚 Sources and learn more'),
            h('div', { style: { fontSize: 12, color: _cirFg('#94a3b8'), marginBottom: 10, lineHeight: 1.55 } }, 'Authoritative resources you can use to verify the evidence base for Circles of Support or to learn more.'),
            sourceCard('Forest, M. and Snow, J. (1989)', 'The Circle of Friends, Inclusion Press', 'The foundational text introducing the four-circle format. From the original developers at Inclusion Press.', null),
            sourceCard('Snow, J. (1998)', 'What\'s Really Worth Doing and How to Do It: A Book for People Who Love Someone Labeled Disabled, Inclusion Press', 'Snow\'s own deeper reflection on what the inner rings mean and why they matter; the source of the observation about paid people in disabled lives.', null),
            sourceCard('Falvey, M. A., Forest, M., Pearpoint, J., and Rosenberg, R. L. (1997)', 'All My Life\'s a Circle: Using the Tools - Circles, MAPS & PATHS, Inclusion Press', 'Accessible practitioner guide pairing Circles of Support with MAPS and PATH.', null),
            sourceCard('Inclusion Press', 'inclusion.com', 'The original publisher; workshops, books, and a facilitator network.', 'https://inclusion.com/')
          ),

          // Honest limits
          h('div', { style: { padding: 16, borderRadius: 12, background: 'rgba(245,158,11,0.08)', borderTop: '1px solid rgba(245,158,11,0.3)', borderRight: '1px solid rgba(245,158,11,0.3)', borderBottom: '1px solid rgba(245,158,11,0.3)', borderLeft: '3px solid #f59e0b', marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _cirFg('#fcd34d'), fontSize: 15 } }, '⚖️ Honest limits'),
            h('ul', { style: { margin: 0, padding: '0 0 0 20px', color: _cirFg('#fde68a'), fontSize: 13, lineHeight: 1.75 } },
              h('li', null, 'A sparse circle is not a moral failure. Some seasons of life are sparse on purpose (recovery, moving, transition); some are sparse because of structural isolation that you did not choose. Reading the picture as "I should have more friends by now" is not how to use this tool.'),
              h('li', null, 'The rings are not perfectly bounded categories. Some teachers do become real friends; some friends fade to acquaintances; the same person can move rings across years. Redraw it once or twice a year.'),
              h('li', null, 'Putting a name in a ring is your call, not theirs. Other people may put you in different rings than you put them.'),
              h('li', null, 'For students with significant disabilities, the visual can be confronting and should be facilitated with care, not used as a "see how alone you are" exercise. The point of the original tool was to mobilize community around the person, not to grade them.')
            )
          ),

          h('div', { style: { padding: 12, borderRadius: 10, background: 'rgba(251,113,133,0.10)', borderTop: '1px solid rgba(251,113,133,0.3)', borderRight: '1px solid rgba(251,113,133,0.3)', borderBottom: '1px solid rgba(251,113,133,0.3)', borderLeft: '3px solid #fb7185', fontSize: 12.5, color: _cirFg('#fecdd3'), lineHeight: 1.6 } },
            h('strong', null, '📝 Notes for educators: '),
            'Used well, Circles of Support is a tool for community-building: a teacher or counselor sees a student\'s thin inner rings and works with the student and their family to invite specific people into the participation ring (a club, a coach, a peer mentor). Used poorly, it is a private grief that no one acts on. Make sure the drawing leads somewhere.'
          ),

          softPointer()
        );
      }

      function sourceCard(authorYear, title, blurb, url) {
        return h('div', { style: { padding: 10, borderRadius: 8, background: _cirBg('#1e293b'), border: '1px solid #334155', marginBottom: 8 } },
          h('div', { style: { fontSize: 11, color: _cirFg('#fda4af'), fontWeight: 700, marginBottom: 2 } }, authorYear),
          url
            ? h('a', { href: url, target: '_blank', rel: 'noopener noreferrer',
                style: { display: 'inline-flex', alignItems: 'center', minHeight: 44, fontSize: 13, color: _cirFg('#fecdd3'), fontWeight: 700, textDecoration: 'underline', marginBottom: 4 } }, title + ' ↗')
            : h('div', { style: { fontSize: 13, color: _cirFg('#fecdd3'), fontWeight: 700, marginBottom: 4 } }, title),
          h('div', { style: { fontSize: 12, color: _cirFg('#cbd5e1'), lineHeight: 1.55 } }, blurb)
        );
      }

      var body;
      if (view === 'edit') body = renderEdit();
      else if (view === 'reflect') body = renderReflect();
      else if (view === 'print') body = renderPrintView();
      else if (view === 'about') body = renderAbout();
      else body = renderCircles();

      return h('div', { 'data-sel-circlesofsupport': 'true', style: { maxWidth: 880, margin: '0 auto', padding: 16 }, role: 'region', 'aria-label': __alloT('sel.circlesofsupport.a11y_circles_of_support', "Circles of Support") },
        h('style', null, '@media (prefers-reduced-motion: reduce) { [data-sel-circlesofsupport], [data-sel-circlesofsupport] * { animation-duration: 0.001ms !important; animation-iteration-count: 1 !important; transition-duration: 0.001ms !important; } }'),
        header(),
        navTabs(),
        (d._crisisTier >= 3 && window.SelHub && typeof window.SelHub.renderCrisisResources === 'function')
          ? window.SelHub.renderCrisisResources(h, _cirBand) : null,
        h('div', { role: 'tabpanel', id: 'cos-panel-' + view, 'aria-labelledby': 'cos-tab-' + view }, body)
      );
    }
  });

})();
}
