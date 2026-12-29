// ═══════════════════════════════════════════
// stem_tool_freeforms.js — Free Forms: a constructive 3D "World of Forms"
//
// ARCHITECTURE NOTES (for contributors)
// ─────────────────────────────────────
// The inverse of the Visual Organizer's AI-filled 3D views: here the STUDENT
// authors the content and the AI only coaches. Pick an archetypal form (any of
// the 12 organizer-shaped spatial grammars from the ConceptGraph engine, or a
// free space), populate it by hand, arrange it in 3D, sculpt per-idea Prim3D
// art, then ask the AI to assess the composition as a whole.
//
// Reused organs (all lazy-loaded from the CDN root, same trick as geosandbox's
// ensurePrim3d):
//   • concept_graph_engine_module.js — acg/v1 graphs, applyStructureLayout
//     (the organizer-shaped grammars), arrangements.
//   • concept_graph_3d_module.js — the orbitable editable WebGL view with its
//     own a11y reading spine + graceful WebGL fallback.
//   • prim3d_module.js — recipe sculptures (same engine as Memory Palace and
//     Geometry Sandbox AI-Sculpt). Recipes are small JSON → safe to persist.
//
// State (in ctx.toolData.freeForms):
//   scaffold: <structureType> | 'free' | null (null = picker screen)
//   title, rev (bump = remount the 3D view), nextId (stable uid counter)
//   groups: [{ id, title, items: [{ id, text, note }] }]   ← the SOURCE OF TRUTH
//   arrangement: {axes, axisValues, categories} | null      ← 3D placement edits
//   nodeArt: { nodeId: { type:'object', recipe } }          ← Prim3D recipes ONLY
//   assessment: { strengths[], questions[], suggestions[] } | null
//
// Design rules:
//   1. The DOM authoring panel is the accessible source of truth — every create/
//      rename/delete is a plain button/input, no in-canvas-only affordance. The
//      3D view adds spatial arrangement on top (drag / strand chips / nudges via
//      the cg3d editable contract) and stays fully usable by keyboard.
//   2. Strand moves made INSIDE the 3D view reconcile BACK into the groups doc
//      (ffReconcileMembership), so sidebar and space never disagree.
//   3. Structural edits bump doc.rev → the 3D view remounts (entrance stagger);
//      arrangement edits persist WITHOUT a remount (the live handle already moved).
//   4. AI is optional everywhere: no callGemini ⇒ sculpt/assess hide, the
//      constructive core still works. Assessment is formative — no grades, no
//      scores, never rewrites student text.
//   5. Sculptures persist as recipes (tiny JSON), never images — a whole world
//      stays saveable.
//
// PURE, unit-tested seams on window.StemLab.ffPure: ffNewDoc / ffGraphFromDoc /
// ffComposeGraph / ffReconcileMembership / ffRenameCategory / ffBuildAssessPrompt /
// ffParseAssessment / ffStats / FF_SCAFFOLDS.
// Contributors: run `node --check` after edits; tests at
// tests/freeforms_pure.test.js.
// ═══════════════════════════════════════════

window.StemLab = window.StemLab || {
  _registry: {}, _order: [],
  registerTool: function(id, config) { config.id = id; config.ready = config.ready !== false; this._registry[id] = config; if (this._order.indexOf(id) === -1) this._order.push(id); },
  isRegistered: function(id) { return !!this._registry[id]; },
  renderTool: function(id, ctx) { var tool = this._registry[id]; if (!tool || !tool.render) return null; return tool.render(ctx); }
};

(function() {
  'use strict';

  // ── Reduced motion CSS (WCAG 2.3.3) — shared across all STEAM Lab tools ──
  (function() {
    if (typeof document === 'undefined' || !document.head) return;
    if (document.getElementById('allo-stem-motion-reduce-css')) return;
    var st = document.createElement('style');
    st.id = 'allo-stem-motion-reduce-css';
    st.textContent = '@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; } }';
    document.head.appendChild(st);
  })();

  // ── Accessibility live region (WCAG 4.1.3) ──
  var _announceToggle = false;
  function announce(msg) {
    try {
      if (typeof document === 'undefined' || !document.body) return;
      var lr = document.getElementById('allo-live-freeforms');
      if (!lr) {
        lr = document.createElement('div');
        lr.id = 'allo-live-freeforms';
        lr.setAttribute('aria-live', 'polite');
        lr.setAttribute('aria-atomic', 'true');
        lr.setAttribute('role', 'status');
        lr.style.cssText = 'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);border:0';
        document.body.appendChild(lr);
      }
      _announceToggle = !_announceToggle;
      lr.textContent = String(msg || '') + (_announceToggle ? '\u200B' : '');
    } catch (e) {}
  }

  // Scoped contrast + focus lift + Studio Workbench styling (same conventions as the other 3D lab tools).
  (function() {
    if (typeof document === 'undefined' || !document.head) return;
    if (document.getElementById('allo-freeforms-css')) return;
    var st = document.createElement('style');
    st.id = 'allo-freeforms-css';
    st.textContent = [
      // ★The root declared an INK but no GROUND. This tool is dark-authored throughout
      // -- bg-slate-900, bg-slate-800/70, bg-amber-950/60 and 30 uses of the
      // -100/-200/-300/-400 text shades -- and the host card is white in the light
      // theme and white again in dark (stem_lab_module.js ~1633). So the /70 alphas
      // composited over white to a mid-grey #626976 with slate-400 on it at 2.56:1,
      // and the title sat on bare white at 1.38:1. Giving the alphas the dark ground
      // they were mixed against fixes all 17 at once, and it belongs HERE rather than
      // on a return: two branches render with this same id.
      '#allo-free-forms { color: #f8fafc; background: radial-gradient(1100px 460px at 8% -10%, rgba(124,58,237,0.22), transparent 60%), radial-gradient(900px 420px at 94% 0%, rgba(14,165,233,0.14), transparent 55%), #0b1120; border: 1px solid #334155; border-radius: 16px; box-shadow: 0 18px 40px -22px rgba(2,6,23,0.75); }',
      '@media screen{.theme-contrast #allo-free-forms { background: #000000 !important; color: #ffffff !important; border: 2px solid #fbbf24 !important; box-shadow: none !important; }}',
      '@media screen{.theme-contrast #allo-free-forms .ff-surface, .theme-contrast #allo-free-forms .ff-card, .theme-contrast #allo-free-forms .ff-hero, .theme-contrast #allo-free-forms .ff-sidebar, .theme-contrast #allo-free-forms .ff-stage { background: #000000 !important; border-color: #fbbf24 !important; color: #ffffff !important; }}',
      '@media screen{.theme-contrast #allo-free-forms .ff-pill { background: #000000 !important; border-color: #fbbf24 !important; color: #ffff00 !important; }}',
      '@media print { #allo-free-forms { background: #ffffff !important; color: #000000 !important; border: none !important; box-shadow: none !important; } #allo-free-forms button, #allo-free-forms form, #allo-free-forms .ff-stage { display: none !important; } #allo-free-forms .ff-sidebar { width: 100% !important; max-height: none !important; background: #ffffff !important; color: #000000 !important; border-color: #000000 !important; } #allo-free-forms * { color: #000000 !important; } }',
      '#allo-free-forms button:focus-visible, #allo-free-forms input:focus-visible, #allo-free-forms select:focus-visible, #allo-free-forms textarea:focus-visible { outline: 3px solid #facc15 !important; outline-offset: 2px !important; box-shadow: 0 0 0 5px rgba(250,204,21,0.28) !important; }',
      '#allo-free-forms input::placeholder, #allo-free-forms textarea::placeholder { color: #cbd5e1 !important; opacity: 1 !important; }',
      '#allo-free-forms .ff-sidebar .text-slate-500, #allo-free-forms .text-slate-500 { color: #cbd5e1 !important; }',
      '#allo-free-forms :is(.border-slate-600, .border-slate-700) { border-color: #64748b !important; }',
      '#allo-free-forms .border-violet-700 { border-color: #8b5cf6 !important; }',
      '#allo-free-forms .ff-hero { background: linear-gradient(135deg, rgba(30,41,59,0.92), rgba(15,23,42,0.96)); border: 1px solid rgba(139,92,246,0.38); border-radius: 14px; }',
      '#allo-free-forms .ff-surface { background: rgba(15,23,42,0.82); border: 1px solid #334155; }',
      '#allo-free-forms .ff-card { width: 100%; height: 100%; display: flex; flex-direction: column; transition: transform 0.16s ease, border-color 0.16s ease, box-shadow 0.16s ease, background-color 0.16s ease; }',
      '#allo-free-forms .ff-card:hover { transform: translateY(-2px); border-color: #a78bfa !important; box-shadow: 0 12px 24px -14px rgba(139,92,246,0.55); background: rgba(30,41,59,0.95); }',
      '@media screen{.theme-contrast #allo-free-forms .ff-card-svg { background: #000000 !important; border-color: #fbbf24 !important; }}',
      '#allo-free-forms .ff-card-svg { background: linear-gradient(180deg, rgba(11,17,32,0.96), rgba(30,27,75,0.52)); border: 1px solid rgba(139,92,246,0.34); border-radius: 10px; box-shadow: inset 0 1px 0 rgba(255,255,255,0.06), inset 0 -6px 14px rgba(2,6,23,0.48); }',
      '#allo-free-forms .ff-stage-bg { background-color: #090e1d; background-image: radial-gradient(rgba(148,163,184,0.16) 1px, transparent 1px); background-size: 22px 22px; }',
      // ── Live-motion SVG studio craft (GPU-composited transform/opacity/stroke-dashoffset) ──
      '@keyframes ffOrbitDrift { from { stroke-dashoffset: 0; } to { stroke-dashoffset: -24; } }',
      '@keyframes ffGuideFlow { from { stroke-dashoffset: 0; } to { stroke-dashoffset: -18; } }',
      '@keyframes ffCompassDrift { 0%, 100% { transform: rotate(-4deg); } 50% { transform: rotate(4deg); } }',
      '@keyframes ffBeaconPulse { 0%, 100% { opacity: 0.52; transform: scale(0.92); } 50% { opacity: 1; transform: scale(1.16); } }',
      '@keyframes ffAuraBreathe { 0%, 100% { opacity: 0.2; } 50% { opacity: 0.48; } }',
      '@keyframes ffSheenSweep { 0%, 62% { transform: translateX(-160px) skewX(-22deg); opacity: 0; } 72% { opacity: 0.85; } 88% { opacity: 0.7; } 100% { transform: translateX(340px) skewX(-22deg); opacity: 0; } }',
      '#allo-free-forms .ff-orbit-drift { animation: ffOrbitDrift 6.5s linear infinite; }',
      '#allo-free-forms .ff-guide-flow { animation: ffGuideFlow 3.4s linear infinite; }',
      '#allo-free-forms .ff-compass-drift { animation: ffCompassDrift 9.5s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }',
      '#allo-free-forms .ff-beacon-pulse { animation: ffBeaconPulse 2.8s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }',
      '#allo-free-forms .ff-aura-breathe { animation: ffAuraBreathe 3.4s ease-in-out infinite; }',
      '#allo-free-forms .ff-sheen-sweep { animation: ffSheenSweep 6.8s ease-in-out infinite; pointer-events: none; }',
      '@media (prefers-reduced-motion: reduce) { #allo-free-forms .ff-card { transition: none !important; transform: none !important; } #allo-free-forms .ff-orbit-drift, #allo-free-forms .ff-guide-flow, #allo-free-forms .ff-compass-drift, #allo-free-forms .ff-beacon-pulse, #allo-free-forms .ff-aura-breathe, #allo-free-forms .ff-sheen-sweep { animation: none !important; transform: none !important; } #allo-free-forms .ff-sheen-sweep { opacity: 0 !important; } #allo-free-forms .ff-beacon-pulse { opacity: 0.85 !important; } }',
      '@media screen{.theme-contrast #allo-free-forms .ff-deco-glow, .theme-contrast #allo-free-forms .ff-sheen-sweep { display: none !important; }}',
      '@media screen{.theme-contrast #allo-free-forms .ff-orbit-drift, .theme-contrast #allo-free-forms .ff-guide-flow, .theme-contrast #allo-free-forms .ff-compass-drift, .theme-contrast #allo-free-forms .ff-beacon-pulse, .theme-contrast #allo-free-forms .ff-aura-breathe { animation: none !important; transform: none !important; }}',
      '@media (max-width: 900px) { #allo-free-forms .ff-split { flex-direction: column !important; } #allo-free-forms .ff-sidebar { width: 100% !important; max-height: 46vh; } #allo-free-forms .ff-stage { min-height: 380px; } }',
      '@media (forced-colors: active) { #allo-free-forms button, #allo-free-forms input, #allo-free-forms textarea { forced-color-adjust: auto; border: 1px solid CanvasText !important; } #allo-free-forms .ff-deco-glow, #allo-free-forms .ff-sheen-sweep { display: none !important; } #allo-free-forms .ff-orbit-drift, #allo-free-forms .ff-guide-flow, #allo-free-forms .ff-compass-drift, #allo-free-forms .ff-beacon-pulse, #allo-free-forms .ff-aura-breathe { animation: none !important; transform: none !important; } }'
    ].join('\n');
    document.head.appendChild(st);
  })();

  // ── Module loaders (CDN-root discovery, same regex trick as geosandbox) ──
  function _cdnBase() {
    var base = 'https://alloflow-cdn.pages.dev/', q = '';
    try {
      var scr = document.querySelectorAll('script[src]');
      for (var i = 0; i < scr.length; i++) {
        var src = scr[i].getAttribute('src') || '';
        var m = src.match(/^(.*\/)(?:stem_lab\/stem_tool_freeforms|stem_lab\/stem_tool_geosandbox|memory_palace_module|concept_graph_3d_module|prim3d_module)\.js(\?.*)?$/);
        if (m) { base = m[1]; q = m[2] || ''; break; }
      }
    } catch (e) {}
    return { base: base, q: q };
  }
  function _loadScript(file, check, cb) {
    if (check()) { cb(true); return; }
    var b = _cdnBase();
    try {
      var el = document.createElement('script');
      if (typeof window.__alloConfigureTrustedScript !== 'function') throw new Error('Trusted script delivery is unavailable.');
      window.__alloConfigureTrustedScript(el, b.base + file + b.q); el.async = true;
      el.onload = function() { cb(!!check()); };
      el.onerror = function() { cb(false); };
      document.head.appendChild(el);
    } catch (e) { cb(false); }
  }
  function ensureConceptGraph(cb) {
    _loadScript('concept_graph_engine_module.js',
      function() { return window.AlloModules && window.AlloModules.ConceptGraphEngine; },
      function(okE) {
        if (!okE) { cb(false); return; }
        _loadScript('concept_graph_3d_module.js',
          function() { return window.AlloModules && window.AlloModules.ConceptGraph3D; },
          cb);
      });
  }
  function ensurePrim3d(cb) {
    _loadScript('prim3d_module.js',
      function() { return window.AlloModules && window.AlloModules.Prim3D; },
      cb);
  }

  // ═══ PURE CORE (window.StemLab.ffPure) ═══════════════════════════════

  // The archetypal forms. `type` feeds engine.applyStructureLayout verbatim
  // ('free' opts out); `grammar` is reused by the picker AND the assessment
  // prompt so the AI judges against the same spatial meaning the student saw;
  // `starters` seed renamable group titles (student content, not UI strings).
  var FF_SCAFFOLDS = [
    { type: 'Structured Outline', icon: '\u{1FA9C}', name: 'Outline Cascade', grammar: 'sections step down like a staircase in reading order, each carrying its details', starters: ['Section 1', 'Section 2', 'Section 3'] },
    { type: 'Venn Diagram', icon: '\u{1FAE7}', name: 'Venn', grammar: 'two overlapping sets — items true of both float in the shared lens between the clusters', starters: ['Set A', 'Set B', 'Shared'] },
    { type: 'T-Chart', icon: '\u{1F9F1}', name: 'T-Chart', grammar: 'two contrasting columns standing as walls that face each other across a gap', starters: ['Left', 'Right'] },
    { type: 'Fishbone', icon: '\u{1F41F}', name: 'Fishbone', grammar: 'cause categories as ribs angling into a spine that points at the central effect', starters: ['Category 1', 'Category 2', 'Category 3', 'Category 4'] },
    { type: 'Cause and Effect', icon: '⚡', name: 'Cause & Effect', grammar: 'causes flow into the central event, which flows out to its effects', starters: ['Causes', 'Effects'] },
    { type: 'Frayer Model', icon: '\u{1F532}', name: 'Frayer Model', grammar: 'one term at the very center with four corner clusters around it', starters: ['Definition', 'Characteristics', 'Examples', 'Non-Examples'] },
    { type: 'KWL Chart', icon: '\u{1F9ED}', name: 'KWL Journey', grammar: 'three stations along a learning journey that bends through depth', starters: ['Know', 'Want to Know', 'Learned'] },
    { type: 'See-Think-Wonder', icon: '\u{1F441}️', name: 'See-Think-Wonder', grammar: 'observing, interpreting, and questioning as three linked stations', starters: ['See', 'Think', 'Wonder'] },
    { type: 'Claim-Evidence-Reasoning', icon: '\u{1F3D7}️', name: 'Claim-Evidence-Reasoning', grammar: 'evidence pillars at the base hold up the reasoning, which holds up the claim', starters: ['Claim', 'Evidence', 'Reasoning'] },
    { type: 'Story Map', icon: '⛰️', name: 'Story Mountain', grammar: 'story stages climb to the climax and descend to the resolution — height is tension', starters: ['Exposition', 'Rising Action', 'Climax', 'Falling Action', 'Resolution'] },
    { type: 'Flow Chart', icon: '\u{1F300}', name: 'Flow Path', grammar: 'steps advance along a corkscrew path through space', starters: ['Step 1', 'Step 2', 'Step 3'] },
    { type: 'Key Concept Map', icon: '\u{1FA90}', name: 'Orbit Map', grammar: 'idea clusters orbit one central concept like moons', starters: ['Idea A', 'Idea B', 'Idea C'] },
    { type: 'Problem Solution', icon: '\u{1F6E0}️', name: 'Problem & Solutions', grammar: 'solution clusters orbit the central problem', starters: ['Solution 1', 'Solution 2'] },
    { type: 'free', icon: '✨', name: 'Free Space', grammar: 'no template — your groups become floating layers you arrange however you like', starters: ['Ideas'] }
  ];
  function ffScaffold(type) {
    for (var i = 0; i < FF_SCAFFOLDS.length; i++) { if (FF_SCAFFOLDS[i].type === type) return FF_SCAFFOLDS[i]; }
    return null;
  }

  function ffNewDoc(scaffoldType) {
    var sc = ffScaffold(scaffoldType);
    var starters = (sc && sc.starters) || ['Ideas'];
    return {
      scaffold: scaffoldType || null,
      title: '',
      rev: 1,
      nextId: starters.length + 1,
      groups: starters.map(function(title, i) { return { id: 'g' + (i + 1), title: title, items: [] }; }),
      arrangement: null,
      nodeArt: {},
      assessment: null,
      _xp: {}
    };
  }

  // Doc → acg/v1 graph with STABLE ids (uids survive insert/delete, so saved
  // arrangements and sculptures never mis-key the way index-derived ids would).
  function ffGraphFromDoc(doc) {
    var g = { version: 'acg/v1', title: (doc && doc.title) || '', axes: null, nodes: [], edges: [], layers: [], meta: { generated: { structureType: (doc && doc.scaffold && doc.scaffold !== 'free') ? doc.scaffold : null } } };
    g.nodes.push({ id: 'root', label: (doc && doc.title) || 'My World of Forms', type: 'main', x: 0, y: 0, z: 0, category: null });
    ((doc && Array.isArray(doc.groups)) ? doc.groups : []).forEach(function(grp) {
      g.nodes.push({ id: grp.id, label: grp.title, type: 'branch', x: 0, y: 0, z: 0, category: grp.title });
      g.edges.push({ id: 'e_root_' + grp.id, fromId: 'root', toId: grp.id, type: 'elaborates' });
      (grp.items || []).forEach(function(it) {
        g.nodes.push({ id: it.id, label: it.text, type: 'item', x: 0, y: 0, z: 0, category: grp.title, summary: it.note || '' });
        g.edges.push({ id: 'e_' + grp.id + '_' + it.id, fromId: grp.id, toId: it.id, type: 'elaborates' });
      });
    });
    return g;
  }

  // Full pipeline: doc → shaped layout → default fill → saved arrangement wins.
  function ffComposeGraph(doc, E) {
    var g = ffGraphFromDoc(doc);
    if (doc && doc.scaffold && doc.scaffold !== 'free' && E.applyStructureLayout) g = E.applyStructureLayout(g, { structureType: doc.scaffold });
    if (E.ensureDefaultAxisValues) g = E.ensureDefaultAxisValues(g);
    if (doc && doc.arrangement && E.applyArrangement) g = E.applyArrangement(g, doc.arrangement);
    return g;
  }

  // Strand moves made inside the 3D view (categories = {nodeId: groupTitle})
  // reconcile back into the groups doc so the sidebar agrees with the space.
  // Returns { doc, moved } — doc is a NEW object only when something moved.
  function ffReconcileMembership(doc, categories) {
    if (!doc || !categories) return { doc: doc, moved: 0 };
    var byTitle = Object.create(null);
    (Array.isArray(doc.groups) ? doc.groups : []).forEach(function(g) { if (g && typeof g.title === 'string' && byTitle[g.title] == null) byTitle[g.title] = g.id; });
    var moves = [];
    (Array.isArray(doc.groups) ? doc.groups : []).forEach(function(g) {
      (g.items || []).forEach(function(it) {
        var target = Object.prototype.hasOwnProperty.call(categories, it.id) ? categories[it.id] : null;
        if (typeof target === 'string' && target && target !== g.title && byTitle[target] != null) {
          moves.push({ item: it, fromId: g.id, toId: byTitle[target] });
        }
      });
    });
    if (!moves.length) return { doc: doc, moved: 0 };
    var groups = (Array.isArray(doc.groups) ? doc.groups : []).map(function(g) { return Object.assign({}, g, { items: (Array.isArray(g.items) ? g.items : []).slice() }); });
    var byId = Object.create(null); groups.forEach(function(g) { if (g && g.id != null) byId[g.id] = g; });
    moves.forEach(function(mv) {
      var from = byId[mv.fromId], to = byId[mv.toId];
      if (!from || !to) return;
      var idx = from.items.indexOf(mv.item);
      if (idx >= 0) { from.items.splice(idx, 1); to.items.push(mv.item); }
    });
    return { doc: Object.assign({}, doc, { groups: groups }), moved: moves.length };
  }

  // Group rename: keep a saved arrangement's category strings in step.
  function ffRenameCategory(arrangement, oldTitle, newTitle) {
    if (!arrangement || !arrangement.categories || oldTitle === newTitle) return arrangement;
    var cats = {}, changed = false;
    Object.keys(arrangement.categories).forEach(function(id) {
      var v = arrangement.categories[id];
      if (v === oldTitle) { cats[id] = newTitle; changed = true; } else { cats[id] = v; }
    });
    return changed ? Object.assign({}, arrangement, { categories: cats }) : arrangement;
  }

  function ffStats(doc) {
    var groups = 0, items = 0, notes = 0, sculpted = 0;
    ((doc && Array.isArray(doc.groups)) ? doc.groups : []).forEach(function(g) {
      groups++;
      (g.items || []).forEach(function(it) {
        items++;
        if (it.note && String(it.note).trim()) notes++;
        if (doc.nodeArt && doc.nodeArt[it.id]) sculpted++;
      });
    });
    return { groups: groups, items: items, notes: notes, sculpted: sculpted };
  }

  // Formative whole-composition feedback. Deliberately: no grades, no scores,
  // questions never contain answers, never rewrites student text. The prompt
  // shows the SAME spatial grammar the student saw, so the AI assesses meaning
  // against the form's logic — it never sees pixels (semantics-first, like the
  // whole ConceptGraph stack).
  function ffBuildAssessPrompt(doc) {
    var sc = ffScaffold(doc && doc.scaffold);
    var lines = [
      'You are a warm, encouraging teacher looking at a 3D composition a student built themselves in a tool called Free Forms.',
      sc && sc.type !== 'free'
        ? 'They built it inside the "' + sc.name + '" form, whose spatial grammar is: ' + sc.grammar + '.'
        : 'They built it in free space (no template), arranging groups of ideas however they liked.',
      (doc && doc.title && doc.title.trim()) ? 'Their title: "' + doc.title.trim() + '"' : 'They have not titled it yet.',
      '',
      'Their groups and ideas (notes in parentheses are their own annotations; [sculpted] means they built a small 3D artwork for that idea):'
    ];
    ((doc && Array.isArray(doc.groups)) ? doc.groups : []).forEach(function(g) {
      var row = '- ' + g.title + ':';
      var parts = (g.items || []).map(function(it) {
        var s = '"' + it.text + '"';
        if (it.note && String(it.note).trim()) s += ' (note: ' + String(it.note).trim() + ')';
        if (doc.nodeArt && doc.nodeArt[it.id]) s += ' [sculpted]';
        return s;
      });
      lines.push(parts.length ? row + ' ' + parts.join(', ') : row + ' (empty so far)');
    });
    var arranged = !!(doc && doc.arrangement && doc.arrangement.axisValues && Object.keys(doc.arrangement.axisValues).length);
    if (arranged) lines.push('', 'They also hand-arranged some placements in 3D space.');
    lines.push(
      '',
      'Respond as a coach, not a grader:',
      '- "strengths": up to 3 specific strengths, quoting their own words where possible.',
      '- "questions": up to 3 short Socratic questions that push their thinking about the form\'s logic (empty spots, items that might belong elsewhere, missing relationships). NEVER include the answer in a question.',
      '- "suggestions": up to 3 concrete, kind next-build steps.',
      'No grades, no scores, no rewriting their text. Keep every sentence student-friendly and school-appropriate.',
      'Return ONLY JSON exactly of this shape: {"strengths":["..."],"questions":["..."],"suggestions":["..."]}'
    );
    return lines.join('\n');
  }

  function ffParseAssessment(text) {
    var s = String(text || '').trim();
    s = s.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
    var a = s.indexOf('{'), b = s.lastIndexOf('}');
    if (a >= 0 && b > a) s = s.slice(a, b + 1);
    var parsed;
    try { parsed = JSON.parse(s, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }); } catch (e) { return null; }
    if (!parsed || typeof parsed !== 'object') return null;
    function arr(v) {
      return (Array.isArray(v) ? v : []).filter(function(x) { return typeof x === 'string' && x.trim(); }).slice(0, 4);
    }
    var out = { strengths: arr(parsed.strengths), questions: arr(parsed.questions), suggestions: arr(parsed.suggestions) };
    return (out.strengths.length || out.questions.length || out.suggestions.length) ? out : null;
  }

  // "Make it mine" import: an AI-generated organizer {main, branches,
  // structureType} becomes a Free Forms doc the student can rework — fresh
  // stable uids, notes empty, no arrangement (the scaffold shapes it).
  function ffDocFromGenerated(gen) {
    if (!gen || !Array.isArray(gen.branches) || !gen.branches.length) return null;
    var scaffold = ffScaffold(gen.structureType) ? gen.structureType : 'free';
    var nid = 1;
    var groups = gen.branches.map(function(b) {
      var gid = 'g' + (nid++);
      var items = (Array.isArray(b && b.items) ? b.items : []).map(function(it) {
        var text = (it && typeof it === 'object') ? String(it.text || '') : String(it == null ? '' : it);
        return { id: 'n' + (nid++), text: text.trim(), note: '' };
      }).filter(function(it) { return it.text; });
      return { id: gid, title: (b && b.title != null && String(b.title).trim()) ? String(b.title).trim() : 'Group', items: items };
    });
    return {
      scaffold: scaffold,
      title: gen.main != null ? String(gen.main) : '',
      rev: 1, nextId: nid, groups: groups,
      arrangement: null, nodeArt: {}, assessment: null, _xp: {}
    };
  }

  // Recall mode ("Test yourself"): the engine's Strand Challenge run over the
  // student's OWN composition — items fall out of their groups, the student
  // puts them back from memory. Build-then-recall = generation + retrieval
  // practice on self-authored structure. On top of buildStrandChallenge (which
  // strips item categories/z and answer-leaking edges) we ALSO neutralize the
  // items' x/y into an alphabetical tray row along the bottom — in shaped
  // layouts the cluster x/y themselves would leak the grouping.
  function ffBuildChallenge(doc, E) {
    if (!doc || !E || !E.buildStrandChallenge) return null;
    var composed = ffComposeGraph(Object.assign({}, doc, { arrangement: null }), E);
    var ch = E.buildStrandChallenge(composed);
    if (!ch || !ch.targets || ch.targets.length < 4 || !ch.strands || ch.strands.length < 2) return null;
    var labelById = {};
    composed.nodes.forEach(function(n) { labelById[n.id] = n.label || n.id; });
    var order = ch.targets.slice().sort(function(a, b) {
      var la = String(labelById[a] || a).toLowerCase(), lb = String(labelById[b] || b).toLowerCase();
      return la < lb ? -1 : la > lb ? 1 : 0;
    });
    var n = order.length;
    var nodes = ch.graph.nodes.map(function(nd) {
      var i = order.indexOf(nd.id);
      if (i < 0) return nd;
      return Object.assign({}, nd, { axisValues: { x: n <= 1 ? 0.5 : 0.06 + 0.88 * (i / (n - 1)), y: 0.97, z: 0.5 } });
    });
    return { graph: Object.assign({}, ch.graph, { nodes: nodes }), answerKey: ch.answerKey, targets: ch.targets, strands: ch.strands };
  }

  // ── Printable one-pager — PURE html builder (tested; all student text
  // escaped). Downloaded as a self-contained .html the family/teacher opens
  // and prints (portfolio / progress evidence); no pipeline dependency.
  function _esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function ffBuildPrintableHtml(doc, opts) {
    opts = opts || {};
    var sc = ffScaffold(doc && doc.scaffold);
    var title = (doc && doc.title && doc.title.trim()) ? doc.title.trim() : 'My World of Forms';
    var rows = [];
    ((doc && Array.isArray(doc.groups)) ? doc.groups : []).forEach(function (g) {
      var items = (g.items || []).map(function (it) {
        var s = '<li>' + _esc(it.text);
        if (doc.nodeArt && doc.nodeArt[it.id]) s += ' <span class="tag">sculpted</span>';
        if (it.note && String(it.note).trim()) s += '<div class="note">' + _esc(it.note) + '</div>';
        return s + '</li>';
      }).join('');
      rows.push('<section class="group"><h3>' + _esc(g.title) + '</h3>' + (items ? '<ul>' + items + '</ul>' : '<p class="empty">(empty)</p>') + '</section>');
    });
    var coach = '';
    if (doc && doc.assessment) {
      var block = function (label, list) {
        if (!list || !list.length) return '';
        return '<div class="coach-col"><h4>' + _esc(label) + '</h4><ul>' + list.map(function (s) { return '<li>' + _esc(s) + '</li>'; }).join('') + '</ul></div>';
      };
      coach = block('What is working', doc.assessment.strengths) + block('Questions to consider', doc.assessment.questions) + block('Next build steps', doc.assessment.suggestions);
      if (coach) coach = '<h2>Coach feedback</h2><div class="coach">' + coach + '</div>';
    }
    var recall = '';
    if (doc && Array.isArray(doc.recallLog) && doc.recallLog.length) {
      recall = '<h2>Recall practice</h2><ul class="recall">' + doc.recallLog.map(function (r) {
        var when = r.when ? new Date(r.when).toLocaleDateString() : '';
        var missed = (r.missed && r.missed.length) ? ' — still learning: ' + r.missed.map(_esc).join(', ') : '';
        return '<li><strong>' + _esc(r.correct + '/' + r.total) + '</strong> ' + _esc(when) + missed + '</li>';
      }).join('') + '</ul>';
    }
    var docEl = (typeof document !== 'undefined' && document.documentElement) ? document.documentElement : null;
    var safeSnap = (typeof opts.snapshotDataUrl === 'string' && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/i.test(opts.snapshotDataUrl)) ? opts.snapshotDataUrl : '';
    return [
      '<!doctype html><html lang="' + String((docEl && docEl.lang) || 'en').replace(/[^\w-]/g, '') + '"' + (docEl && docEl.dir === 'rtl' ? ' dir="rtl"' : '') + '><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; script-src \'unsafe-inline\'; img-src data: blob:; font-src data:; base-uri \'none\'; form-action \'none\'; object-src \'none\'"><meta name="referrer" content="no-referrer"><title>' + _esc(title) + '</title><style>',
      'body{font-family:system-ui,sans-serif;color:#1e293b;max-width:820px;margin:24px auto;padding:0 16px;line-height:1.45}',
      'h1{margin:0 0 2px;font-size:26px} .sub{color:#64748b;font-size:13px;margin-bottom:14px}',
      'img.snap{max-width:100%;border-radius:12px;border:1px solid #cbd5e1;margin:8px 0 16px}',
      '.group{break-inside:avoid;border:1px solid #e2e8f0;border-radius:10px;padding:8px 14px;margin-bottom:10px}',
      '.group h3{margin:2px 0 6px;font-size:15px;color:#6d28d9} .group ul{margin:0;padding-inline-start:20px}',
      '.note{color:#64748b;font-size:12px;font-style:italic} .empty{color:#94a3b8;font-size:12px}',
      '.tag{font-size:10px;background:#ede9fe;color:#6d28d9;border-radius:6px;padding:1px 5px;vertical-align:middle}',
      'h2{font-size:16px;margin:18px 0 6px} .coach{display:flex;gap:12px;flex-wrap:wrap} .coach-col{flex:1;min-width:180px;border:1px solid #e2e8f0;border-radius:10px;padding:6px 12px}',
      '.coach-col h4{margin:4px 0;font-size:13px} .coach-col ul{margin:0;padding-inline-start:18px;font-size:12px}',
      '.recall{font-size:13px} .printbtn{position:fixed;top:12px;inset-inline-end:12px;padding:8px 14px;font-weight:700;border-radius:8px;border:1px solid #6d28d9;background:#7c3aed;color:#fff;cursor:pointer}',
      '@media print{.printbtn{display:none}}',
      '</style></head><body>',
      '<button type="button" class="printbtn" onclick="window.print()">Print</button>',
      '<h1>🏛️ ' + _esc(title) + '</h1>',
      '<div class="sub">' + _esc((sc ? sc.name : 'Free Forms')) + (opts.generatedAt ? ' · ' + _esc(opts.generatedAt) : '') + ' · built by hand in AlloFlow Free Forms</div>',
      (safeSnap ? '<img class="snap" alt="3D view of the composition" src="' + safeSnap + '">' : ''),
      rows.join(''),
      coach,
      recall,
      '</body></html>'
    ].join('\n');
  }

  // ── Pure Concept-Map Topology, Entropy & Spring-Repulsion Energy Engine ──
  var FF_TOPOLOGY_PRESETS = [
    {
      id: 'balanced_orbit', label: 'Balanced Orbit', archetype: 'Key Concept Map',
      nodes: [
        { id: 'root', label: 'Core Theme', type: 'main', x: 0, y: 0 },
        { id: 'g1', label: 'Branch A', type: 'branch', x: 0, y: -1.1 },
        { id: 'g2', label: 'Branch B', type: 'branch', x: 1.0, y: 0.7 },
        { id: 'g3', label: 'Branch C', type: 'branch', x: -1.0, y: 0.7 },
        { id: 'n1', label: 'Idea A1', type: 'item', category: 'Branch A', x: -0.5, y: -1.9 },
        { id: 'n2', label: 'Idea A2', type: 'item', category: 'Branch A', x: 0.5, y: -1.9 },
        { id: 'n3', label: 'Idea B1', type: 'item', category: 'Branch B', x: 1.9, y: 0.4 },
        { id: 'n4', label: 'Idea B2', type: 'item', category: 'Branch B', x: 1.5, y: 1.5 },
        { id: 'n5', label: 'Idea C1', type: 'item', category: 'Branch C', x: -1.9, y: 0.4 },
        { id: 'n6', label: 'Idea C2', type: 'item', category: 'Branch C', x: -1.5, y: 1.5 }
      ],
      edges: [
        { fromId: 'root', toId: 'g1' }, { fromId: 'root', toId: 'g2' }, { fromId: 'root', toId: 'g3' },
        { fromId: 'g1', toId: 'n1' }, { fromId: 'g1', toId: 'n2' },
        { fromId: 'g2', toId: 'n3' }, { fromId: 'g2', toId: 'n4' },
        { fromId: 'g3', toId: 'n5' }, { fromId: 'g3', toId: 'n6' }
      ]
    },
    {
      id: 'skewed_fishbone', label: 'Skewed Fishbone', archetype: 'Fishbone',
      nodes: [
        { id: 'root', label: 'Effect', type: 'main', x: 1.4, y: 0 },
        { id: 'g1', label: 'Cause 1', type: 'branch', x: 0.2, y: -0.9 },
        { id: 'g2', label: 'Cause 2', type: 'branch', x: -0.8, y: 0.9 },
        { id: 'n1', label: 'Factor 1A', type: 'item', category: 'Cause 1', x: -0.2, y: -1.7 },
        { id: 'n2', label: 'Factor 1B', type: 'item', category: 'Cause 1', x: 0.4, y: -1.8 },
        { id: 'n3', label: 'Factor 1C', type: 'item', category: 'Cause 1', x: 1.0, y: -1.7 },
        { id: 'n4', label: 'Factor 1D', type: 'item', category: 'Cause 1', x: -0.9, y: -1.4 },
        { id: 'n5', label: 'Factor 2A', type: 'item', category: 'Cause 2', x: -1.5, y: 1.5 }
      ],
      edges: [
        { fromId: 'root', toId: 'g1' }, { fromId: 'root', toId: 'g2' },
        { fromId: 'g1', toId: 'n1' }, { fromId: 'g1', toId: 'n2' }, { fromId: 'g1', toId: 'n3' }, { fromId: 'g1', toId: 'n4' },
        { fromId: 'g2', toId: 'n5' }
      ]
    },
    {
      id: 'venn_shared', label: 'Venn Shared Lens', archetype: 'Venn Diagram',
      nodes: [
        { id: 'root', label: 'Comparison', type: 'main', x: 0, y: 0 },
        { id: 'g1', label: 'Set A', type: 'branch', x: -1.3, y: -0.2 },
        { id: 'g2', label: 'Set B', type: 'branch', x: 1.3, y: -0.2 },
        { id: 'g3', label: 'Shared', type: 'branch', x: 0, y: 1.1 },
        { id: 'n1', label: 'Trait A1', type: 'item', category: 'Set A', x: -2.0, y: -0.9 },
        { id: 'n2', label: 'Trait B1', type: 'item', category: 'Set B', x: 2.0, y: -0.9 },
        { id: 'n3', label: 'Overlap 1', type: 'item', category: 'Shared', x: -0.4, y: 1.9 },
        { id: 'n4', label: 'Overlap 2', type: 'item', category: 'Shared', x: 0.4, y: 1.9 }
      ],
      edges: [
        { fromId: 'root', toId: 'g1' }, { fromId: 'root', toId: 'g2' }, { fromId: 'root', toId: 'g3' },
        { fromId: 'g1', toId: 'n1' }, { fromId: 'g2', toId: 'n2' }, { fromId: 'g3', toId: 'n3' }, { fromId: 'g3', toId: 'n4' }
      ]
    },
    {
      id: 'disconnected_islands', label: 'Disconnected Islands', archetype: 'free',
      nodes: [
        { id: 'a1', label: 'Cluster A', type: 'branch', x: -1.3, y: 0 },
        { id: 'a2', label: 'Idea A1', type: 'item', category: 'Cluster A', x: -1.9, y: -0.9 },
        { id: 'a3', label: 'Idea A2', type: 'item', category: 'Cluster A', x: -1.9, y: 0.9 },
        { id: 'b1', label: 'Cluster B', type: 'branch', x: 1.3, y: 0 },
        { id: 'b2', label: 'Idea B1', type: 'item', category: 'Cluster B', x: 1.9, y: -0.8 },
        { id: 'iso', label: 'Unlinked Note', type: 'item', category: 'Orphan', x: 0.1, y: 1.5 }
      ],
      edges: [
        { fromId: 'a1', toId: 'a2' }, { fromId: 'a1', toId: 'a3' }, { fromId: 'b1', toId: 'b2' }
      ]
    }
  ];

  function analyzeFormGraphTopology(opts) {
    opts = (opts && typeof opts === 'object') ? opts : {};
    var archetype = String(opts.archetype || (opts.doc && opts.doc.scaffold) || 'free');
    var restLength = (typeof opts.restLength === 'number' && isFinite(opts.restLength) && opts.restLength > 0.05) ? opts.restLength : 1.0;
    var repulsionK = (typeof opts.repulsionK === 'number' && isFinite(opts.repulsionK) && opts.repulsionK >= 0) ? opts.repulsionK : 1.0;
    var springK = (typeof opts.springK === 'number' && isFinite(opts.springK) && opts.springK >= 0) ? opts.springK : 1.0;

    var rawNodes = Array.isArray(opts.nodes) ? opts.nodes : [];
    var rawEdges = Array.isArray(opts.edges) ? opts.edges : [];
    if (!rawNodes.length && opts.doc) {
      var gDoc = ffGraphFromDoc(opts.doc);
      rawNodes = gDoc.nodes;
      rawEdges = gDoc.edges;
    }

    var nodeMap = Object.create(null);
    var nodes = [];
    for (var ni = 0; ni < rawNodes.length; ni++) {
      var rn = rawNodes[ni];
      if (!rn || rn.id == null) continue;
      var nid = String(rn.id);
      if (nodeMap[nid]) continue;
      var ang = (ni / Math.max(1, rawNodes.length)) * Math.PI * 2;
      var rad = rn.type === 'main' ? 0 : (rn.type === 'branch' ? 1.1 : 2.0);
      var px = (typeof rn.x === 'number' && isFinite(rn.x)) ? rn.x : Math.cos(ang) * rad;
      var py = (typeof rn.y === 'number' && isFinite(rn.y)) ? rn.y : Math.sin(ang) * rad;
      var nodeObj = {
        id: nid,
        label: String(rn.label || rn.text || nid),
        type: rn.type || 'node',
        category: rn.category != null ? String(rn.category) : null,
        x: px,
        y: py
      };
      nodeMap[nid] = nodeObj;
      nodes.push(nodeObj);
    }

    var N = nodes.length;
    var adj = Object.create(null);
    for (var ai = 0; ai < N; ai++) adj[nodes[ai].id] = [];

    var edgeSeen = Object.create(null);
    var edges = [];
    for (var ei = 0; ei < rawEdges.length; ei++) {
      var re = rawEdges[ei];
      if (!re) continue;
      var u = re.fromId != null ? String(re.fromId) : (re.from != null ? String(re.from) : (re.source != null ? String(re.source) : ''));
      var v = re.toId != null ? String(re.toId) : (re.to != null ? String(re.to) : (re.target != null ? String(re.target) : ''));
      if (!u || !v || u === v || !nodeMap[u] || !nodeMap[v]) continue;
      var eKey = u < v ? (u + '\u0000' + v) : (v + '\u0000' + u);
      if (edgeSeen[eKey]) continue;
      edgeSeen[eKey] = true;
      edges.push({ fromId: u, toId: v });
      adj[u].push(v);
      adj[v].push(u);
    }

    // 1. Degrees & Hub Degree Centrality
    var degrees = {};
    var maxDegree = 0;
    var sumDegree = 0;
    var hubNodeId = N > 0 ? nodes[0].id : null;
    var isolatedNodeIds = [];
    for (var di = 0; di < N; di++) {
      var id = nodes[di].id;
      var deg = adj[id].length;
      degrees[id] = deg;
      sumDegree += deg;
      if (deg === 0) isolatedNodeIds.push(id);
      if (deg > maxDegree) {
        maxDegree = deg;
        hubNodeId = id;
      }
    }
    var hubDegreeCentrality = N > 1 ? (maxDegree / (N - 1)) : 0;
    var freemanCentralization = 0;
    if (N >= 3) {
      var diffSum = 0;
      for (var fi = 0; fi < N; fi++) diffSum += (maxDegree - degrees[nodes[fi].id]);
      freemanCentralization = diffSum / ((N - 1) * (N - 2));
    }

    // 2. Connected Components (BFS)
    var visited = Object.create(null);
    var components = [];
    var giantComponentSize = 0;
    for (var ci = 0; ci < N; ci++) {
      var startId = nodes[ci].id;
      if (visited[startId]) continue;
      var comp = [];
      var q = [startId];
      visited[startId] = true;
      while (q.length) {
        var cur = q.shift();
        comp.push(cur);
        var nbrs = adj[cur];
        for (var ni2 = 0; ni2 < nbrs.length; ni2++) {
          if (!visited[nbrs[ni2]]) {
            visited[nbrs[ni2]] = true;
            q.push(nbrs[ni2]);
          }
        }
      }
      components.push(comp);
      if (comp.length > giantComponentSize) giantComponentSize = comp.length;
    }
    var componentCount = components.length;
    var isConnected = N > 0 && componentCount === 1;

    // 3. Branching Balance Entropy (normalized Shannon entropy in [0, 1])
    var branchNodes = nodes.filter(function (nd) { return nd.type === 'branch'; });
    var branchCounts = [];
    if (branchNodes.length >= 2) {
      for (var bi = 0; bi < branchNodes.length; bi++) {
        var bNode = branchNodes[bi];
        var itemCount = 0;
        for (var ii = 0; ii < N; ii++) {
          if (nodes[ii].type === 'item' && (nodes[ii].category === bNode.label || adj[bNode.id].indexOf(nodes[ii].id) !== -1)) {
            itemCount++;
          }
        }
        branchCounts.push(itemCount);
      }
    }
    var dist = [];
    var totalMass = 0;
    var branchSum = branchCounts.reduce(function (acc, c) { return acc + c; }, 0);
    if (branchCounts.length >= 2 && branchSum > 0) {
      dist = branchCounts.slice();
      totalMass = branchSum;
    } else if (N >= 2 && sumDegree > 0) {
      for (var k = 0; k < N; k++) dist.push(degrees[nodes[k].id]);
      totalMass = sumDegree;
    }
    var shannonEntropyBits = 0;
    var branchingBalanceEntropy = 0;
    if (dist.length >= 2 && totalMass > 0) {
      for (var s = 0; s < dist.length; s++) {
        if (dist[s] > 0) {
          var p = dist[s] / totalMass;
          shannonEntropyBits -= p * (Math.log(p) / Math.LN2);
        }
      }
      var maxEntropy = Math.log(dist.length) / Math.LN2;
      branchingBalanceEntropy = maxEntropy > 0 ? Math.max(0, Math.min(1, shannonEntropyBits / maxEntropy)) : 0;
    } else if (N === 1) {
      branchingBalanceEntropy = 1;
    }

    // 4. Spring-Repulsion Force-Layout Energy (Hooke springs + Coulomb pairwise repulsion)
    var repulsionEnergy = 0;
    var eps = 0.05;
    for (var i1 = 0; i1 < N; i1++) {
      for (var i2 = i1 + 1; i2 < N; i2++) {
        var dx = nodes[i1].x - nodes[i2].x;
        var dy = nodes[i1].y - nodes[i2].y;
        var distPair = Math.max(eps, Math.sqrt(dx * dx + dy * dy));
        repulsionEnergy += repulsionK / distPair;
      }
    }
    var springEnergy = 0;
    for (var se = 0; se < edges.length; se++) {
      var nA = nodeMap[edges[se].fromId];
      var nB = nodeMap[edges[se].toId];
      var sdx = nA.x - nB.x;
      var sdy = nA.y - nB.y;
      var r = Math.sqrt(sdx * sdx + sdy * sdy);
      var stretch = r - restLength;
      springEnergy += 0.5 * springK * stretch * stretch;
    }
    var springRepulsionEnergy = repulsionEnergy + springEnergy;

    return {
      archetype: archetype,
      nodeCount: N,
      edgeCount: edges.length,
      degrees: degrees,
      maxDegree: maxDegree,
      meanDegree: N > 0 ? (sumDegree / N) : 0,
      hubNodeId: hubNodeId,
      hubDegreeCentrality: hubDegreeCentrality,
      freemanCentralization: freemanCentralization,
      branchCounts: branchCounts,
      shannonEntropyBits: shannonEntropyBits,
      branchingBalanceEntropy: branchingBalanceEntropy,
      componentCount: componentCount,
      components: components,
      isConnected: isConnected,
      isolatedNodeIds: isolatedNodeIds,
      giantComponentSize: giantComponentSize,
      repulsionEnergy: repulsionEnergy,
      springEnergy: springEnergy,
      springRepulsionEnergy: springRepulsionEnergy,
      nodes: nodes,
      edges: edges
    };
  }

  function relaxFormLayoutStep(opts) {
    opts = (opts && typeof opts === 'object') ? opts : {};
    var topo = analyzeFormGraphTopology(opts);
    var nodes = topo.nodes.map(function (n) { return Object.assign({}, n); });
    var edges = topo.edges;
    var N = nodes.length;
    if (N < 2) return nodes;
    var restLength = (typeof opts.restLength === 'number' && isFinite(opts.restLength) && opts.restLength > 0.05) ? opts.restLength : 1.0;
    var repulsionK = (typeof opts.repulsionK === 'number' && isFinite(opts.repulsionK) && opts.repulsionK >= 0) ? opts.repulsionK : 1.0;
    var stepSize = (typeof opts.stepSize === 'number' && isFinite(opts.stepSize) && opts.stepSize > 0) ? Math.min(0.25, opts.stepSize) : 0.06;
    var idxById = Object.create(null);
    var fx = new Array(N), fy = new Array(N);
    for (var i = 0; i < N; i++) { idxById[nodes[i].id] = i; fx[i] = 0; fy[i] = 0; }
    for (var a = 0; a < N; a++) {
      for (var b = a + 1; b < N; b++) {
        var dx = nodes[a].x - nodes[b].x;
        var dy = nodes[a].y - nodes[b].y;
        var r = Math.max(0.12, Math.sqrt(dx * dx + dy * dy));
        var f = repulsionK / (r * r);
        var ux = dx / r, uy = dy / r;
        fx[a] += ux * f; fy[a] += uy * f;
        fx[b] -= ux * f; fy[b] -= uy * f;
      }
    }
    for (var e = 0; e < edges.length; e++) {
      var ia = idxById[edges[e].fromId], ib = idxById[edges[e].toId];
      if (ia == null || ib == null) continue;
      var edx = nodes[ib].x - nodes[ia].x;
      var edy = nodes[ib].y - nodes[ia].y;
      var er = Math.max(0.05, Math.sqrt(edx * edx + edy * edy));
      var fs = (er - restLength);
      var eux = edx / er, euy = edy / er;
      fx[ia] += eux * fs; fy[ia] += euy * fs;
      fx[ib] -= eux * fs; fy[ib] -= euy * fs;
    }
    for (var k = 0; k < N; k++) {
      if (nodes[k].type === 'main') continue;
      var mag = Math.sqrt(fx[k] * fx[k] + fy[k] * fy[k]);
      var cap = Math.min(0.35, mag * stepSize);
      if (mag > 1e-6) {
        nodes[k].x = Math.max(-3.2, Math.min(3.2, nodes[k].x + (fx[k] / mag) * cap));
        nodes[k].y = Math.max(-2.4, Math.min(2.4, nodes[k].y + (fy[k] / mag) * cap));
      }
    }
    return nodes;
  }

  function _ffClampedDpr() {
    var raw = (typeof window !== 'undefined' && typeof window.devicePixelRatio === 'number' && isFinite(window.devicePixelRatio))
      ? window.devicePixelRatio : 1;
    return Math.max(1, Math.min(2.5, raw));
  }

  function _ffIsReducedMotion(propRM) {
    if (propRM === true) return true;
    try {
      if (typeof document !== 'undefined') {
        if (document.documentElement && document.documentElement.classList && document.documentElement.classList.contains('reduce-motion')) return true;
        if (document.body && document.body.classList && document.body.classList.contains('reduce-motion')) return true;
        if (typeof document.querySelector === 'function' && document.querySelector('.reduce-motion')) return true;
      }
      if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
        var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
        if (mq && mq.matches) return true;
      }
    } catch (_) {}
    return false;
  }

  function _ffStemPalette(isDark, isContrast) {
    var themeName = isContrast ? 'contrast' : (isDark ? 'dark' : 'light');
    var p = (typeof window !== 'undefined' && window.AlloStemTheme && typeof window.AlloStemTheme.palette === 'function')
      ? window.AlloStemTheme.palette(themeName) : null;
    if (isContrast) {
      return {
        panel: (p && p.panel) || '#000000', canvas: (p && p.canvas) || '#000000',
        ink: (p && p.ink) || '#ffffff', muted: (p && p.muted) || '#fde047',
        border: (p && p.border) || '#ffff00', buttonBg: (p && p.buttonBg) || '#000000',
        buttonText: (p && p.buttonText) || '#00ff00',
        hub: '#ffff00', branch: '#00ffff', leaf: '#00ff00', edge: '#ffffff', grid: '#333333'
      };
    }
    if (isDark) {
      return {
        panel: (p && p.panel) || '#0f172a', canvas: (p && p.canvas) || '#020617',
        ink: (p && p.ink) || '#f8fafc', muted: (p && p.muted) || '#94a3b8',
        border: (p && p.border) || '#334155', buttonBg: (p && p.buttonBg) || '#1e293b',
        buttonText: (p && p.buttonText) || '#f8fafc',
        hub: '#fbbf24', branch: '#a78bfa', leaf: '#38bdf8', edge: 'rgba(148,163,184,0.55)', grid: '#1e293b'
      };
    }
    return {
      panel: (p && p.panel) || '#f8fafc', canvas: (p && p.canvas) || '#ffffff',
      ink: (p && p.ink) || '#0f172a', muted: (p && p.muted) || '#475569',
      border: (p && p.border) || '#cbd5e1', buttonBg: (p && p.buttonBg) || '#f1f5f9',
      buttonText: (p && p.buttonText) || '#0f172a',
      hub: '#b45309', branch: '#6d28d9', leaf: '#0284c7', edge: '#64748b', grid: '#e2e8f0'
    };
  }

  function FreeFormsTopologyCanvas(props) {
    var React = (props && props.React) || (typeof window !== 'undefined' && window.React);
    if (!React) return null;
    var h = React.createElement;
    var isContrast = !!(props && props.isContrast);
    var isDark = !isContrast && !!(props && props.isDark);
    var propRM = !!(props && props.reduceMotion);
    var pal = _ffStemPalette(isDark, isContrast);

    var stPreset = React.useState('balanced_orbit'); var presetId = stPreset[0], setPresetId = stPreset[1];
    var stNodes = React.useState(function () { return FF_TOPOLOGY_PRESETS[0].nodes.map(function (n) { return Object.assign({}, n); }); });
    var simNodes = stNodes[0], setSimNodes = stNodes[1];
    var stEdges = React.useState(function () { return FF_TOPOLOGY_PRESETS[0].edges.slice(); });
    var simEdges = stEdges[0], setSimEdges = stEdges[1];
    var stArch = React.useState(FF_TOPOLOGY_PRESETS[0].archetype); var arch = stArch[0], setArch = stArch[1];
    var stRest = React.useState(1.1); var restLength = stRest[0], setRestLength = stRest[1];
    var stRep = React.useState(1.0); var repulsionK = stRep[0], setRepulsionK = stRep[1];
    var stBoxW = React.useState(520); var boxW = stBoxW[0], setBoxW = stBoxW[1];
    var stDesc = React.useState(''); var gaDesc = stDesc[0], setGaDesc = stDesc[1];
    var stStep = React.useState(0); var stepIdx = stStep[0], setStepIdx = stStep[1];
    var stPlay = React.useState(false); var isSonifying = stPlay[0], setIsSonifying = stPlay[1];
    var stAnim = React.useState(false); var animating = stAnim[0], setAnimating = stAnim[1];

    var wrapRef = React.useRef(null);
    var canvasRef = React.useRef(null);

    var liveFromDoc = !!(props && props.doc && Array.isArray(props.doc.groups) && props.doc.groups.some(function (g) { return g && g.items && g.items.length > 0; }));
    var activeInput = (presetId === 'live' && liveFromDoc)
      ? { doc: props.doc, archetype: props.doc.scaffold || 'free', restLength: restLength, repulsionK: repulsionK }
      : { nodes: simNodes, edges: simEdges, archetype: arch, restLength: restLength, repulsionK: repulsionK };
    var topo = analyzeFormGraphTopology(activeInput);

    var gaSamples = topo.nodes.map(function (n) {
      return { x: Number(n.x.toFixed(2)), y: Number(n.y.toFixed(2)), label: n.label + ' (deg ' + (topo.degrees[n.id] || 0) + ')' };
    });

    React.useEffect(function () {
      var el = wrapRef.current;
      if (!el) return undefined;
      var measure = function () {
        var w = el.clientWidth || 520;
        setBoxW(Math.max(260, Math.min(820, Math.round(w))));
      };
      measure();
      var RO = (typeof ResizeObserver === 'function')
        ? ResizeObserver
        : ((typeof window !== 'undefined' && typeof window.ResizeObserver === 'function') ? window.ResizeObserver : null);
      if (RO) {
        var ro = new RO(measure);
        ro.observe(el);
        return function () { ro.disconnect(); };
      }
      if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
        window.addEventListener('resize', measure);
        return function () { window.removeEventListener('resize', measure); };
      }
      return undefined;
    }, []);

    React.useEffect(function () {
      if (!animating) return undefined;
      if (_ffIsReducedMotion(propRM) || (typeof document !== 'undefined' && document.hidden)) {
        setSimNodes(function (prev) { return relaxFormLayoutStep({ nodes: prev, edges: simEdges, restLength: restLength, repulsionK: repulsionK, stepSize: 0.14 }); });
        setAnimating(false);
        return undefined;
      }
      var rafId = null;
      var frames = 0;
      var tick = function () {
        if (_ffIsReducedMotion(propRM) || (typeof document !== 'undefined' && document.hidden)) {
          setAnimating(false);
          return;
        }
        frames += 1;
        setSimNodes(function (prev) { return relaxFormLayoutStep({ nodes: prev, edges: simEdges, restLength: restLength, repulsionK: repulsionK, stepSize: 0.06 }); });
        if (frames < 18) rafId = window.requestAnimationFrame(tick);
        else setAnimating(false);
      };
      if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setAnimating(false);
      }
      return function () {
        if (rafId != null && typeof window !== 'undefined' && typeof window.cancelAnimationFrame === 'function') {
          window.cancelAnimationFrame(rafId);
        }
      };
    }, [animating, propRM, simEdges, restLength, repulsionK]);

    React.useEffect(function () {
      var canvas = canvasRef.current;
      if (!canvas) return;
      var cssW = Math.max(260, boxW);
      var cssH = 240;
      var dpr = _ffClampedDpr();
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      canvas.style.width = cssW + 'px';
      canvas.style.height = cssH + 'px';
      canvas.setAttribute('data-hidpi-dpr', String(dpr));
      var ctx2 = canvas.getContext && canvas.getContext('2d');
      if (!ctx2 || typeof ctx2.fillRect !== 'function' || typeof ctx2.beginPath !== 'function' || typeof ctx2.stroke !== 'function' || typeof ctx2.arc !== 'function') return;
      if (typeof ctx2.setTransform === 'function') ctx2.setTransform(dpr, 0, 0, dpr, 0, 0);

      ctx2.fillStyle = pal.canvas;
      ctx2.fillRect(0, 0, cssW, cssH);

      var cx = cssW * 0.5;
      var cy = cssH * 0.52;
      var scale = Math.min(cssW * 0.16, cssH * 0.21);
      var toX = function (x) { return cx + x * scale; };
      var toY = function (y) { return cy + y * scale; };

      // Concentric topology rings
      ctx2.strokeStyle = pal.grid;
      ctx2.lineWidth = 1;
      [1.0, 2.0].forEach(function (rr) {
        ctx2.beginPath();
        ctx2.arc(cx, cy, rr * scale, 0, Math.PI * 2);
        ctx2.stroke();
      });

      var byId = Object.create(null);
      topo.nodes.forEach(function (nd) { byId[nd.id] = nd; });

      // Edges
      ctx2.strokeStyle = pal.edge;
      ctx2.lineWidth = 1.8;
      topo.edges.forEach(function (e) {
        var a = byId[e.fromId], b = byId[e.toId];
        if (!a || !b) return;
        ctx2.beginPath();
        if (typeof ctx2.moveTo === 'function') ctx2.moveTo(toX(a.x), toY(a.y));
        if (typeof ctx2.lineTo === 'function') ctx2.lineTo(toX(b.x), toY(b.y));
        ctx2.stroke();
      });

      // Nodes
      topo.nodes.forEach(function (nd, idx) {
        var isHub = nd.id === topo.hubNodeId;
        var col = isHub ? pal.hub : (nd.type === 'branch' ? pal.branch : pal.leaf);
        var rad = isHub ? 8.5 : (nd.type === 'branch' ? 6.8 : 5.2);
        var px = toX(nd.x), py = toY(nd.y);
        ctx2.fillStyle = col;
        ctx2.beginPath();
        ctx2.arc(px, py, rad, 0, Math.PI * 2);
        if (typeof ctx2.fill === 'function') ctx2.fill();
        if (idx === (stepIdx % Math.max(1, topo.nodes.length))) {
          ctx2.strokeStyle = pal.ink;
          ctx2.lineWidth = 2;
          ctx2.beginPath();
          ctx2.arc(px, py, rad + 4, 0, Math.PI * 2);
          ctx2.stroke();
        }
      });

      if (typeof ctx2.fillText === 'function') {
        ctx2.fillStyle = pal.ink;
        ctx2.font = 'bold 11px system-ui, sans-serif';
        ctx2.fillText('Entropy ' + (topo.branchingBalanceEntropy * 100).toFixed(0) + '% \u00B7 Hub C_D ' + topo.hubDegreeCentrality.toFixed(2) + ' \u00B7 Components: ' + topo.componentCount + ' \u00B7 Energy ' + topo.springRepulsionEnergy.toFixed(2), 16, 18);
      }
    }, [boxW, topo, stepIdx, isDark, isContrast]);

    var getGA = function () {
      return (typeof window !== 'undefined' && ((window.StemLab && window.StemLab._graphAccess) || window.__alloGraphAccess)) || null;
    };
    var handleDescribe = function () {
      var ga = getGA();
      var summary = 'Concept graph (' + topo.archetype + '): ' + topo.nodeCount + ' nodes, ' + topo.edgeCount + ' edges, balance entropy ' + (topo.branchingBalanceEntropy * 100).toFixed(1) + '%, hub centrality ' + topo.hubDegreeCentrality.toFixed(2) + ', ' + topo.componentCount + ' component(s), force energy ' + topo.springRepulsionEnergy.toFixed(2) + '.';
      if (ga && typeof ga.describeGraph === 'function') {
        var r = ga.describeGraph(gaSamples, { name: 'Free Forms topology graph', xLabel: 'x', yLabel: 'y' });
        if (r && r.text) summary = r.text + ' ' + summary;
      }
      setGaDesc(summary);
      if (ga && typeof ga.announceNow === 'function') ga.announceNow(summary, props && props.announceToSR);
      else if (props && typeof props.announceToSR === 'function') props.announceToSR(summary);
    };
    var handleSonify = function () {
      var ga = getGA();
      if (!ga || typeof ga.sonifyPlan !== 'function' || typeof ga.playPlan !== 'function') {
        setGaDesc('Audio sonification helper unavailable in this environment.');
        return;
      }
      if (isSonifying && typeof ga.stop === 'function') {
        ga.stop();
        setIsSonifying(false);
        return;
      }
      var plan = ga.sonifyPlan(gaSamples, { name: 'Free Forms topology' });
      ga.playPlan(plan, { key: 'freeforms-topology' });
      setIsSonifying(true);
    };
    var handleStepKeyDown = function (e) {
      var ga = getGA();
      if (ga && typeof ga.stepperKeyDown === 'function') {
        ga.stepperKeyDown(e, {
          points: gaSamples,
          index: stepIdx,
          onMove: function (nextIdx) {
            setStepIdx(nextIdx);
            var pt = gaSamples[nextIdx];
            var msg = pt && typeof ga.pointText === 'function' ? ga.pointText(pt) : ('Node ' + (nextIdx + 1));
            setGaDesc(msg);
            if (typeof ga.announceNow === 'function') ga.announceNow(msg, props && props.announceToSR);
          }
        });
      }
    };

    var btnStyle = function (active) {
      return {
        minHeight: 44,
        padding: '8px 12px',
        borderRadius: 8,
        border: '1px solid ' + (active ? pal.branch : pal.border),
        background: active ? (isContrast ? '#000000' : 'rgba(139,92,246,0.22)') : pal.buttonBg,
        color: pal.buttonText,
        fontWeight: 700,
        fontSize: 12,
        cursor: 'pointer'
      };
    };

    var applyPreset = function (p) {
      setPresetId(p.id);
      setArch(p.archetype);
      setSimNodes(p.nodes.map(function (n) { return Object.assign({}, n); }));
      setSimEdges(p.edges.slice());
      setAnimating(false);
    };

    return h('section', {
      'data-freeforms-topology-lab': 'true',
      'aria-labelledby': 'ff-topology-heading',
      style: {
        background: pal.panel,
        color: pal.ink,
        border: '1px solid ' + pal.border,
        borderRadius: 14,
        padding: 14,
        marginTop: 12
      }
    },
      h('div', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 10 } },
        h('div', null,
          h('h3', { id: 'ff-topology-heading', style: { margin: 0, fontSize: 15, fontWeight: 800, color: pal.ink } },
            'Concept-Map Graph Topology & Balance Preview'),
          h('p', { id: 'ff-topology-caption', style: { margin: '2px 0 0', fontSize: 12, color: pal.muted } },
            'Balance Entropy ' + (topo.branchingBalanceEntropy * 100).toFixed(0) + '% \u00B7 Hub Centrality ' + topo.hubDegreeCentrality.toFixed(2) + ' \u00B7 ' + (topo.isConnected ? 'Connected (1 component)' : (topo.componentCount + ' components')) + ' \u00B7 Force Energy ' + topo.springRepulsionEnergy.toFixed(2))
        ),
        h('button', {
          type: 'button',
          'data-ff-relax-btn': 'true',
          style: btnStyle(animating),
          onClick: function () { setAnimating(true); }
        }, 'Relax Force Layout \u2192')
      ),
      h('div', { ref: wrapRef, style: { width: '100%', overflow: 'hidden', borderRadius: 10, border: '1px solid ' + pal.border, background: pal.canvas } },
        h('canvas', {
          ref: canvasRef,
          role: 'img',
          'aria-labelledby': 'ff-topology-heading',
          'aria-describedby': 'ff-topology-caption',
          'data-freeforms-topology-canvas': 'true',
          style: { display: 'block', width: '100%', height: 240 }
        })
      ),
      h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 } },
        liveFromDoc ? h('button', {
          type: 'button',
          'aria-pressed': presetId === 'live' ? 'true' : 'false',
          style: btnStyle(presetId === 'live'),
          onClick: function () { setPresetId('live'); setAnimating(false); }
        }, 'My Live Composition') : null,
        FF_TOPOLOGY_PRESETS.map(function (p) {
          return h('button', {
            key: p.id,
            type: 'button',
            'data-ff-topo-preset': p.id,
            'aria-pressed': presetId === p.id ? 'true' : 'false',
            style: btnStyle(presetId === p.id),
            onClick: function () { applyPreset(p); }
          }, p.label);
        })
      ),
      h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10, marginTop: 10 } },
        h('div', null,
          h('label', { htmlFor: 'ff-rest-length', style: { display: 'block', fontSize: 12, fontWeight: 700, color: pal.ink, marginBottom: 4 } },
            'Spring Rest Length L\u2080 = ' + restLength.toFixed(2)),
          h('input', {
            id: 'ff-rest-length', type: 'range', min: 0.5, max: 2.0, step: 0.1, value: restLength,
            style: { width: '100%' },
            onChange: function (e) { setRestLength(Number(e.target.value)); }
          })
        ),
        h('div', null,
          h('label', { htmlFor: 'ff-repulsion-k', style: { display: 'block', fontSize: 12, fontWeight: 700, color: pal.ink, marginBottom: 4 } },
            'Repulsion Strength k_r = ' + repulsionK.toFixed(2)),
          h('input', {
            id: 'ff-repulsion-k', type: 'range', min: 0.2, max: 2.5, step: 0.1, value: repulsionK,
            style: { width: '100%' },
            onChange: function (e) { setRepulsionK(Number(e.target.value)); }
          })
        )
      ),
      h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 } },
        h('button', { type: 'button', 'data-ff-ga-describe': 'true', style: btnStyle(false), onClick: handleDescribe }, 'Describe Graph'),
        h('button', { type: 'button', 'data-ff-ga-sonify': 'true', 'aria-pressed': isSonifying ? 'true' : 'false', style: btnStyle(isSonifying), onClick: handleSonify }, isSonifying ? 'Stop Audio' : 'Sonify Topology'),
        h('button', {
          type: 'button',
          'data-ff-ga-step': 'true',
          style: btnStyle(false),
          onKeyDown: handleStepKeyDown,
          onClick: function () {
            var next = (stepIdx + 1) % Math.max(1, gaSamples.length);
            setStepIdx(next);
            var pt = gaSamples[next];
            if (pt) setGaDesc('Stepped to ' + pt.label + ' at (' + pt.x + ', ' + pt.y + ')');
          }
        }, 'Step Nodes (Arrows)')
      ),
      gaDesc ? h('p', { 'data-ff-ga-description': 'true', role: 'status', 'aria-live': 'polite', style: { margin: '8px 0 0', fontSize: 12, color: pal.ink } }, gaDesc) : null
    );
  }

  var _FREEFORMS_PURE_EXPORT = Object.freeze({
    analyzeFormGraphTopology: analyzeFormGraphTopology,
    relaxFormLayoutStep: relaxFormLayoutStep,
    FreeFormsTopologyCanvas: FreeFormsTopologyCanvas,
    TOPOLOGY_PRESETS: FF_TOPOLOGY_PRESETS
  });
  try { window.__alloFreeFormsPure = _FREEFORMS_PURE_EXPORT; } catch (_) {}

  function ffAddLink(doc, fromId, toId, label) {
    if (!doc || !fromId || !toId || fromId === toId) return doc;
    var cleanLabel = String(label || 'connects to').trim().slice(0, 60) || 'connects to';
    var existing = Array.isArray(doc.links) ? doc.links : [];
    if (existing.some(function (lk) { return lk.from === fromId && lk.to === toId && lk.label === cleanLabel; })) return doc;
    var nextId = 'lk-' + Date.now().toString(36) + '-' + (existing.length + 1);
    return Object.assign({}, doc, { links: existing.concat([{ id: nextId, from: fromId, to: toId, label: cleanLabel }]).slice(-30) });
  }

  function ffRemoveLink(doc, linkId) {
    if (!doc || !Array.isArray(doc.links)) return doc;
    return Object.assign({}, doc, { links: doc.links.filter(function (lk) { return lk.id !== linkId; }) });
  }

  function ffOfflineAssess(doc) {
    if (!doc) return null;
    var groups = Array.isArray(doc.groups) ? doc.groups : [];
    var st = ffStats(doc);
    var links = Array.isArray(doc.links) ? doc.links : [];
    var nonEmpty = groups.filter(function (g) { return (g.items || []).length > 0; });
    var emptyGroups = groups.filter(function (g) { return !(g.items || []).length; });
    var sizes = nonEmpty.map(function (g) { return (g.items || []).length; });
    var maxSize = sizes.length ? Math.max.apply(null, sizes) : 0;
    var minSize = sizes.length ? Math.min.apply(null, sizes) : 0;
    var seenTexts = Object.create(null);
    var duplicates = [];
    groups.forEach(function (g) {
      (g.items || []).forEach(function (it) {
        var norm = String((it && it.text) || '').trim().toLowerCase();
        if (!norm) return;
        if (seenTexts[norm]) duplicates.push(it.text);
        seenTexts[norm] = true;
      });
    });

    var strengths = [];
    var questions = [];
    var suggestions = [];

    if (doc.title && String(doc.title).trim()) {
      strengths.push('Your world has a clear organizing focus ("' + String(doc.title).trim().slice(0, 60) + '").');
    } else {
      suggestions.push('Give your composition a specific title so a reader immediately knows the central concept.');
    }
    if (nonEmpty.length >= 2) {
      strengths.push('You organized ' + st.items + ' ideas across ' + nonEmpty.length + ' distinct groups in the ' + (doc.scaffold || 'free') + ' structure.');
    } else {
      suggestions.push('Spread ideas across at least two groups so the spatial structure can reveal contrasts or relationships.');
    }
    if (st.notes > 0) {
      strengths.push(st.notes + ' of ' + st.items + ' ideas carry explanatory notes explaining why they belong.');
    } else {
      suggestions.push('Select an idea and add a short "Note to self" explaining WHY it belongs in that group.');
    }
    if (links.length > 0) {
      strengths.push('You mapped ' + links.length + ' cross-group connection(s) linking ideas across categories.');
    } else {
      suggestions.push('Add at least one Cross-Group Connection to show how an idea in one group affects or relates to another.');
    }
    if (st.sculpted > 0) {
      strengths.push('You sculpted ' + st.sculpted + ' visual 3D anchor(s) to make key concepts memorable.');
    }

    if (emptyGroups.length > 0) {
      questions.push('Why is "' + emptyGroups[0].title + '" still empty — does your topic have evidence there, or should that group be renamed?');
    }
    if (maxSize - minSize >= 3 && nonEmpty.length >= 2) {
      questions.push('One group holds ' + maxSize + ' ideas while another holds ' + minSize + ' — is that asymmetry real in the topic, or is one side under-explored?');
    }
    if (duplicates.length > 0) {
      questions.push('"' + duplicates[0] + '" appears more than once — could it be a shared bridge concept instead of two separate entries?');
    }
    if (!questions.length) {
      questions.push('If you swapped two ideas between neighboring groups, what evidence would prove they are in the wrong place?');
      questions.push('Which single idea in your world connects to the most other ideas, and why?');
    }
    if (!suggestions.length) {
      suggestions.push('Try Recall Mode ("Test yourself") to see whether your spatial layout helps you rebuild the structure from memory.');
    }

    return {
      source: 'offline',
      strengths: strengths.slice(0, 4),
      questions: questions.slice(0, 3),
      suggestions: suggestions.slice(0, 3)
    };
  }

  window.StemLab.ffPure = {
    FF_SCAFFOLDS: FF_SCAFFOLDS,
    ffScaffold: ffScaffold,
    ffNewDoc: ffNewDoc,
    ffGraphFromDoc: ffGraphFromDoc,
    ffComposeGraph: ffComposeGraph,
    ffReconcileMembership: ffReconcileMembership,
    ffRenameCategory: ffRenameCategory,
    ffStats: ffStats,
    ffAddLink: ffAddLink,
    ffRemoveLink: ffRemoveLink,
    ffOfflineAssess: ffOfflineAssess,
    ffBuildAssessPrompt: ffBuildAssessPrompt,
    ffParseAssessment: ffParseAssessment,
    ffDocFromGenerated: ffDocFromGenerated,
    ffBuildChallenge: ffBuildChallenge,
    ffBuildPrintableHtml: ffBuildPrintableHtml,
    analyzeFormGraphTopology: analyzeFormGraphTopology
  };

  // ═══ TOOL REGISTRATION ═══════════════════════════════════════════════

  window.StemLab.registerTool('freeForms', {
    themeMode: 'native',
    _engine: _FREEFORMS_PURE_EXPORT,
    icon: '\uD83E\uDDFE', label: 'Free Forms',
    desc: 'Build your own World of Forms: fill an archetypal 3D structure (Venn, story mountain, fishbone…) with your OWN ideas, sculpt them, and get AI coaching on the whole composition.',
    color: 'violet', category: 'creative',
    gradeRange: '4-12',
    aliases: ['graphic organizer', 'venn diagram', 'story mountain', 'fishbone', 'concept map', 'world of forms', 'mind map'],
    // This tool had NO learning contract: no quest hooks, no definition of what a
    // good structure contains, and the only feedback loop was the optional AI coach.
    // These hooks are checkable from the groups doc alone -- no model involved -- and
    // encode the minimum that makes a graphic organizer an organizer: multiple groups,
    // populated groups, and at least one deliberate spatial arrangement pass.
    questDataKey: 'freeForms',
    questHooks: [
      { id: 'ff_structure', label: 'Create a structure with 3 or more groups', icon: '🌳',
        check: function (d) { return !!(d && d.groups && d.groups.length >= 3); },
        progress: function (d) { return Math.min(3, (d && d.groups && d.groups.length) || 0) + '/3 groups'; } },
      { id: 'ff_populate', label: 'Put 2+ of your own ideas in every group', icon: '🧾',
        check: function (d) { var g = (d && d.groups) || []; return g.length >= 2 && g.every(function (x) { return x.items && x.items.length >= 2; }); },
        progress: function (d) { var g = (d && d.groups) || []; var done = g.filter(function (x) { return x.items && x.items.length >= 2; }).length; return done + '/' + Math.max(2, g.length) + ' groups filled'; } },
      { id: 'ff_arrange', label: 'Arrange your ideas in 3D space', icon: '🔗',
        check: function (d) { return !!(d && d.arrangement); },
        progress: function (d) { return (d && d.arrangement) ? 'Arranged' : 'Not yet'; } },
      { id: 'ff_sculpt', label: 'Sculpt at least one idea into an object', icon: '🎨',
        check: function (d) { return !!(d && d.nodeArt && Object.keys(d.nodeArt).length >= 1); },
        progress: function (d) { return Object.keys((d && d.nodeArt) || {}).length + ' sculpted'; } }
    ],

    init: function(ctx) {
      ensureConceptGraph(function(ok) {
        if (!ok && ctx.addToast) ctx.addToast('⚠️ Free Forms: the 3D engine could not load — the builder panel still works.', 'info');
        if (ctx.setToolData) ctx.setToolData(function(p) { return Object.assign({}, p, { _ffModulesReady: !!ok }); });
      });
    },

    cleanup: function() {},

    render: function(ctx) {
      var React = ctx.React;
      var h = React.createElement;
      // honor the 2nd-arg English fallback (ctx.t is single-arg & ignores it; see dev-tools/check_i18n_fallback.cjs)
      var t = function(k, fb) { var v; try { v = (typeof ctx.t === 'function') ? ctx.t(k, fb) : null; } catch (e) { v = null; } return (v == null || v === k) ? (fb != null ? fb : k) : v; };
      var addToast = ctx.addToast;
      var awardXP = ctx.awardXP;
      var announceToSR = ctx.announceToSR || announce;
      var isContrast = !!(ctx.isContrast || ctx.theme === 'contrast');
      var isDark = !isContrast && !!(ctx.isDark || ctx.theme === 'dark');

      return (function() {

      var labToolData = ctx.toolData || {};
      var doc = labToolData.freeForms || null;
      var setDoc = function(updater) {
        ctx.setToolData(function(prev) {
          prev = prev || {};
          var cur = prev.freeForms || null;
          var next = (typeof updater === 'function') ? updater(cur) : updater;
          return Object.assign({}, prev, { freeForms: next });
        });
      };

      var _ready = React.useState(!!(window.AlloModules && window.AlloModules.ConceptGraphEngine && window.AlloModules.ConceptGraph3D));
      var modulesReady = _ready[0], setModulesReady = _ready[1];
      var _fail = React.useState(false); var modulesFailed = _fail[0], setModulesFailed = _fail[1];
      var _sel = React.useState(null); var selectedId = _sel[0], setSelectedId = _sel[1];
      var _sb = React.useState(false); var sculptBusy = _sb[0], setSculptBusy = _sb[1];
      var _ab = React.useState(false); var assessBusy = _ab[0], setAssessBusy = _ab[1];
      var _sp = React.useState(''); var sculptText = _sp[0], setSculptText = _sp[1];
      var _ch = React.useState(null); var challenge = _ch[0], setChallenge = _ch[1];
      var _pl = React.useState({}); var placed = _pl[0], setPlaced = _pl[1];
      var _ck = React.useState(null); var checked = _ck[0], setChecked = _ck[1];
      var _hb = React.useState(false); var hintBusy = _hb[0], setHintBusy = _hb[1];
      var _ht = React.useState(''); var hintText = _ht[0], setHintText = _ht[1];
      var _p3 = React.useState(!!(window.AlloModules && window.AlloModules.Prim3D)); var prim3dReady = _p3[0], setPrim3dReady = _p3[1];
      var _pp = React.useState(0); var selPart = _pp[0], setSelPart = _pp[1];
      var _cat = React.useState('all'); var pickerCat = _cat[0], setPickerCat = _cat[1];
      var hostRef = React.useRef(null);
      var handleRef = React.useRef(null);
      var undoRef = React.useRef([]);   // bounded in-session undo (doc snapshots)
      var aliveRef = React.useRef(true);
      var xpSentRef = React.useRef(Object.create(null));
      var hasAI = typeof ctx.callGemini === 'function';
      var spkCoachState = React.useState(false); var speakingCoach = spkCoachState[0], setSpeakingCoach = spkCoachState[1];
      var copyOutlineState = React.useState(''); var copiedOutline = copyOutlineState[0], setCopiedOutline = copyOutlineState[1];
      var copyTimerRef = React.useRef(null);

      React.useEffect(function() {
        aliveRef.current = true;
        return function() {
          aliveRef.current = false;
          clearTimeout(copyTimerRef.current);
          try { if (window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.stop === 'function') window.AlloSpeechPlayer.stop(); } catch (_) {}
          try { if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') window.speechSynthesis.cancel(); } catch (_) {}
        };
      }, []);

      // ── Undo safety net — every destructive/structural mutation snapshots
      // the doc first (deep copy, capped, deduped so double-run updaters are
      // harmless). Session-scoped by design: protects against slips ("deleted
      // my group"), not a persisted history.
      var pushUndo = function(d) {
        if (!d) return;
        try {
          var snap = JSON.stringify(d);
          var st = undoRef.current;
          if (st.length && st[st.length - 1] === snap) return;
          st.push(snap);
          if (st.length > 25) st.shift();
        } catch (e) {}
      };
      var doUndo = function() {
        var st = undoRef.current;
        if (!st.length || challenge) return;
        var snap = st.pop();
        try {
          var restored = JSON.parse(snap, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
          setSelectedId(null); setSelPart(0);
          setDoc(function(d) { restored.rev = ((d && d.rev) || restored.rev || 0) + 1; return restored; });
          announceToSR(t('stem.freeforms.sr_undone', 'Undone'));
        } catch (e) {
          if (typeof console !== 'undefined' && typeof console.warn === 'function') console.warn('[Freeforms] Undo restore failed:', e && e.message || e);
        }
      };
      var onRootKeyDown = function(e) {
        if (!(e.ctrlKey || e.metaKey) || (e.key !== 'z' && e.key !== 'Z') || e.shiftKey) return;
        var tag = e.target && e.target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;   // native text undo wins inside fields
        e.preventDefault();
        doUndo();
      };

      React.useEffect(function() {
        var alive = true;
        if (!modulesReady) ensureConceptGraph(function(ok) { if (!alive) return; if (ok) setModulesReady(true); else setModulesFailed(true); });
        return function() { alive = false; };
      }, []);

      // ── "Make it mine" import handoff (labToolData._ffImport, set by the host
      // when a Visual Organizer dispatches 'allo-open-freeforms'). Auto-consume
      // when the current composition is empty; otherwise keep the payload and
      // render a confirm strip so student work is never silently replaced.
      var pendingImport = labToolData._ffImport || null;
      React.useEffect(function() {
        if (!pendingImport) return;
        ctx.setToolData(function(prev) {
          prev = prev || {};
          var im = prev._ffImport;
          if (!im) return prev;
          var cur = prev.freeForms;
          var hasContent = cur && cur.groups && cur.groups.some(function(g) { return g.items && g.items.length; });
          if (hasContent) return prev;   // confirm strip decides
          var p = Object.assign({}, prev); delete p._ffImport;
          var nd = ffDocFromGenerated(im);
          if (nd) p.freeForms = nd;
          return p;
        });
      }, [pendingImport]);
      var consumeImport = function(accept) {
        ctx.setToolData(function(prev) {
          prev = prev || {};
          var p = Object.assign({}, prev); var im = p._ffImport; delete p._ffImport;
          if (accept && im) {
            var nd = ffDocFromGenerated(im);
            if (nd) { pushUndo(p.freeForms); p.freeForms = nd; }   // ↩ can bring the replaced work back
          }
          return p;
        });
        if (accept) { setChallenge(null); setChecked(null); setPlaced({}); setSelectedId(null); announceToSR(t('stem.freeforms.sr_imported', 'Organizer imported — now make it yours')); }
      };

      // ── Mount / remount the 3D view on structural changes only (doc.rev) —
      // or on entering/leaving recall mode (challenge identity). In recall
      // mode the SAME editable machinery drives placement, but nothing is
      // ever persisted: onArrangementChange only collects target placements.
      var scaffold = doc && doc.scaffold;
      var rev = (doc && doc.rev) || 0;
      React.useEffect(function() {
        if (!modulesReady || !doc || !scaffold || !hostRef.current) return;
        var E = window.AlloModules && window.AlloModules.ConceptGraphEngine;
        var CG3D = window.AlloModules && window.AlloModules.ConceptGraph3D;
        if (!E || !CG3D) return;
        var graph;
        try { graph = challenge ? challenge.graph : ffComposeGraph(doc, E); } catch (e) { return; }
        var handle = null;
        try {
          handle = CG3D.render(hostRef.current, graph, {
            t: ctx.t,
            editable: true,
            onArrangementChange: challenge
              ? function(arr) {
                  if (!arr || !arr.categories) return;
                  var np = {};
                  challenge.targets.forEach(function(id) { if (typeof arr.categories[id] === 'string' && arr.categories[id]) np[id] = arr.categories[id]; });
                  setPlaced(np);
                }
              : function(arr) {
                  setDoc(function(d) {
                    if (!d) return d;
                    var nd = Object.assign({}, d, { arrangement: arr });
                    if (arr && arr.categories) {
                      var rec = ffReconcileMembership(nd, arr.categories);
                      if (rec.moved) nd = rec.doc;
                    }
                    return nd;
                  });
                },
            onSelectNode: function(id) { setSelectedId(id); setSelPart(0); setSculptText(''); },
            initialNodeArt: (doc.nodeArt && Object.keys(doc.nodeArt).length) ? doc.nodeArt : null
          });
        } catch (e) { handle = null; }
        handleRef.current = handle;
        return function() {
          try { if (handle && handle.destroy) handle.destroy(); } catch (e) {}
          if (handleRef.current === handle) handleRef.current = null;
        };
      }, [modulesReady, scaffold, rev, challenge]);

      // Lazy-load the sculpting engine once an idea is selected (shape studio).
      React.useEffect(function() {
        var alive = true;
        if (selectedId && !prim3dReady) ensurePrim3d(function(ok) { if (alive && ok) setPrim3dReady(true); });
        return function() { alive = false; };
      }, [selectedId]);

      // ── Doc mutations (structural ⇒ rev bump ⇒ remount; undo-snapshotted) ──
      var bump = function(mut) {
        setDoc(function(d) {
          if (!d) return d;
          pushUndo(d);
          var nd = mut(Object.assign({}, d));
          nd.rev = (d.rev || 0) + 1;
          return nd;
        });
      };
      var chooseScaffold = function(type) {
        setSelectedId(null);
        setDoc(function(d) {
          if (d && d.groups && d.groups.some(function(g) { return (g.items || []).length; })) {
            // keep the student's content; only the form (and its layout) changes
            return Object.assign({}, d, { scaffold: type, arrangement: null, rev: (d.rev || 0) + 1 });
          }
          return ffNewDoc(type);
        });
        announceToSR(t('stem.freeforms.sr_form_chosen', 'Form chosen'));
      };
      var backToPicker = function() { setSelectedId(null); setDoc(function(d) { return d ? Object.assign({}, d, { scaffold: null }) : d; }); };
      var setTitle = function(v) { bump(function(d) { d.title = v; return d; }); };
      var renameGroup = function(gid, title) {
        bump(function(d) {
          var old = null;
          d.groups = (Array.isArray(d.groups) ? d.groups : []).map(function(g) {
            if (g.id !== gid) return g;
            old = g.title;
            return Object.assign({}, g, { title: title });
          });
          if (old != null && d.arrangement) d.arrangement = ffRenameCategory(d.arrangement, old, title);
          return d;
        });
      };
      var addGroup = function() {
        bump(function(d) {
          var nid = (typeof d.nextId === 'number' && isFinite(d.nextId) && d.nextId > 0) ? Math.floor(d.nextId) : 1;
          var id = 'g' + nid;
          d.nextId = nid + 1;
          var grps = Array.isArray(d.groups) ? d.groups : [];
          d.groups = grps.concat([{ id: id, title: t('stem.freeforms.new_group', 'New group') + ' ' + grps.length, items: [] }]);
          return d;
        });
      };
      var deleteGroup = function(gid) {
        if (selectedId) setSelectedId(null);
        bump(function(d) {
          var grps = Array.isArray(d.groups) ? d.groups : [];
          var gone = grps.filter(function(g) { return g.id === gid; })[0];
          d.groups = grps.filter(function(g) { return g.id !== gid; });
          if (gone) {
            var art = Object.assign({}, d.nodeArt || {});
            var avs = d.arrangement && d.arrangement.axisValues ? Object.assign({}, d.arrangement.axisValues) : null;
            var cats = d.arrangement && d.arrangement.categories ? Object.assign({}, d.arrangement.categories) : null;
            (gone.items || []).forEach(function(it) { delete art[it.id]; if (avs) delete avs[it.id]; if (cats) delete cats[it.id]; });
            d.nodeArt = art;
            if (d.arrangement) d.arrangement = Object.assign({}, d.arrangement, avs ? { axisValues: avs } : {}, cats ? { categories: cats } : {});
          }
          return d;
        });
      };
      var addItem = function(gid, text) {
        var txt = String(text || '').trim();
        if (!txt) return;
        bump(function(d) {
          var nid = (typeof d.nextId === 'number' && isFinite(d.nextId) && d.nextId > 0) ? Math.floor(d.nextId) : 1;
          var id = 'n' + nid;
          d.nextId = nid + 1;
          var grps = Array.isArray(d.groups) ? d.groups : [];
          d.groups = grps.map(function(g) { return g.id === gid ? Object.assign({}, g, { items: (g.items || []).concat([{ id: id, text: txt, note: '' }]) }) : g; });
          return d;
        });
        announceToSR(t('stem.freeforms.sr_idea_added', 'Idea added'));
        var st = ffStats(doc);
        if (doc && (!doc._xp || !doc._xp.compose) && !xpSentRef.current.compose && st.items + 1 >= 5 && typeof awardXP === 'function') {
          xpSentRef.current.compose = true;
          awardXP('freeForms', 10, 'World of Forms builder');
          setDoc(function(d) { return d ? Object.assign({}, d, { _xp: Object.assign({}, d._xp || {}, { compose: true }) }) : d; });
        }
      };
      var editItem = function(gid, iid, patch) {
        bump(function(d) {
          d.groups = (Array.isArray(d.groups) ? d.groups : []).map(function(g) {
            if (g.id !== gid) return g;
            return Object.assign({}, g, { items: (g.items || []).map(function(it) { return it.id === iid ? Object.assign({}, it, patch) : it; }) });
          });
          return d;
        });
      };
      var deleteItem = function(gid, iid) {
        if (selectedId === iid) setSelectedId(null);
        bump(function(d) {
          d.groups = (Array.isArray(d.groups) ? d.groups : []).map(function(g) { return g.id === gid ? Object.assign({}, g, { items: (g.items || []).filter(function(it) { return it.id !== iid; }) }) : g; });
          var art = Object.assign({}, d.nodeArt || {}); delete art[iid]; d.nodeArt = art;
          if (d.arrangement) {
            var avs = Object.assign({}, d.arrangement.axisValues || {}); delete avs[iid];
            var cats = Object.assign({}, d.arrangement.categories || {}); delete cats[iid];
            d.arrangement = Object.assign({}, d.arrangement, { axisValues: avs, categories: cats });
          }
          return d;
        });
      };
      var resetArrangement = function() {
        bump(function(d) { d.arrangement = null; return d; });
        announceToSR(t('stem.freeforms.sr_reset', 'Arrangement reset to the form’s shape'));
      };

      // ── Sculpt (Prim3D recipes; live handle updated, NO remount) ──
      var findItem = function(id) {
        var found = null;
        ((doc && Array.isArray(doc.groups)) ? doc.groups : []).forEach(function(g) {
          (g.items || []).forEach(function(it) { if (it.id === id) found = { group: g, item: it }; });
        });
        return found;
      };
      // applyRecipe — single write path for EVERY sculpting change (AI, preset,
      // hand-built part edit, clear). Updates the live 3D handle (no remount)
      // and persists; null recipe = cleared. Undo-snapshotted.
      var applyRecipe = function(id, recipe, srMsg) {
        var applied = false;
        setDoc(function(d) {
          if (!d) return d;
          var exists = (Array.isArray(d.groups) ? d.groups : []).some(function(g) {
            return (g.items || []).some(function(it) { return it.id === id; });
          });
          if (!exists) return d;
          applied = true;
          pushUndo(d);
          var art = Object.assign({}, d.nodeArt || {});
          if (recipe) art[id] = { type: 'object', recipe: recipe }; else delete art[id];
          return Object.assign({}, d, { nodeArt: art });
        });
        try {
          if (handleRef.current) {
            if (recipe && handleRef.current.setNodeObject) handleRef.current.setNodeObject(id, recipe);
            else if (!recipe && handleRef.current.clearNodeArt) handleRef.current.clearNodeArt(id);
          }
        } catch (e) {}
        if (srMsg) announceToSR(srMsg);
      };
      var currentRecipe = function() {
        var a = selectedId && doc && doc.nodeArt && doc.nodeArt[selectedId];
        return (a && a.type === 'object' && a.recipe) ? a.recipe : null;
      };
      var runSculptWithP3D = function(P3D, sel) {
        var subj = (sculptText || '').trim() || sel.item.text;
        if (window.StemLab && typeof window.StemLab.screenCrisisText === 'function') {
          var _ffCr = window.StemLab.screenCrisisText(subj, { toolId: 'freeForms', toolName: 'FreeForms', onSafetyFlag: ctx.onSafetyFlag, addToast: addToast });
          if (_ffCr && _ffCr.blocked) { setSculptBusy(false); return; }
        }
        var safeSubj = (window.StemLab && typeof window.StemLab.fenceUntrusted === 'function')
          ? window.StemLab.fenceUntrusted(subj, 'SCULPT_SUBJECT', 240)
          : String(subj).replace(/<\s*\/?\s*(?:UNTRUSTED_[A-Z0-9_-]*|SOURCE)[^>]*>/gi, '').slice(0, 240);
        ctx.callGemini(P3D.buildRecipePrompt(safeSubj), false, false, 0.85).then(function(resp) {
          if (!aliveRef.current) return;
          var recipe = P3D.parseRecipe(typeof resp === 'string' ? resp : (resp && (resp.text || resp.output || resp.response)) || '');
          setSculptBusy(false);
          if (!recipe) { if (addToast) addToast('⚠️ ' + t('stem.freeforms.sculpt_failed', 'Sculpting failed — try a simpler description.'), 'error'); return; }
          recipe.name = subj.slice(0, 80);
          setSelPart(0);
          applyRecipe(sel.item.id, recipe, t('stem.freeforms.sr_sculpted', 'Sculpture placed'));
        }).catch(function() {
          if (!aliveRef.current) return;
          setSculptBusy(false);
          if (addToast) addToast('⚠️ ' + t('stem.freeforms.sculpt_failed', 'Sculpting failed — try a simpler description.'), 'error');
        });
      };
      var doSculpt = function() {
        var sel = findItem(selectedId);
        if (!sel || sculptBusy || !hasAI) return;
        var P3D = window.AlloModules && window.AlloModules.Prim3D;
        setSculptBusy(true);
        if (!P3D) {
          ensurePrim3d(function(ok) {
            if (!aliveRef.current) return;
            var loadedP3D = ok && window.AlloModules && window.AlloModules.Prim3D;
            if (loadedP3D) { setPrim3dReady(true); runSculptWithP3D(loadedP3D, sel); }
            else { setSculptBusy(false); if (addToast) addToast('⚠️ ' + t('stem.freeforms.sculpt_engine_failed', 'The sculpting engine could not load.'), 'error'); }
          });
          return;
        }
        runSculptWithP3D(P3D, sel);
      };
      var doClearArt = function() {
        var sel = findItem(selectedId);
        if (!sel) return;
        setSelPart(0);
        applyRecipe(sel.item.id, null, t('stem.freeforms.sr_art_cleared', 'Sculpture removed'));
      };
      // Hand-built sculpting: each button routes a PURE Prim3D recipe op through
      // applyRecipe — no AI anywhere in this path.
      var doPartOp = function(op) {
        var P3D = window.AlloModules && window.AlloModules.Prim3D;
        var sel = findItem(selectedId);
        if (!P3D || !sel) return;
        var r = currentRecipe();
        var next = op(P3D, r);
        if (next === r) return;   // no-op (cap hit / invalid index)
        applyRecipe(sel.item.id, next, null);
      };

      // ── Whole-composition assessment (AI when enabled, deterministic offline coach otherwise) ──
      var stats = ffStats(doc);
      var doAssess = function() {
        if (!doc || assessBusy || stats.items < 3) return;
        if (!hasAI) {
          var offlineResult = ffOfflineAssess(doc);
          if (!offlineResult) return;
          setDoc(function(d) { return d ? Object.assign({}, d, { assessment: offlineResult }) : d; });
          announceToSR(t('stem.freeforms.sr_assessed', 'Coaching feedback is ready below the builder panel'));
          return;
        }
        if (window.StemLab && typeof window.StemLab.screenCrisisText === 'function') {
          var docSample = (doc.items || []).map(function(it) { return (it && it.text) || ''; }).join('\n') + '\n' + String(doc.title || '');
          var _ffAssessCr = window.StemLab.screenCrisisText(docSample, { toolId: 'freeForms', toolName: 'FreeForms', onSafetyFlag: ctx.onSafetyFlag, addToast: addToast });
          if (_ffAssessCr && _ffAssessCr.blocked) return;
        }
        setAssessBusy(true);
        ctx.callGemini(ffBuildAssessPrompt(doc), false, false, 0.6).then(function(resp) {
          if (!aliveRef.current) return;
          setAssessBusy(false);
          var a = ffParseAssessment(typeof resp === 'string' ? resp : (resp && (resp.text || resp.output || resp.response)) || '');
          if (!a) { if (addToast) addToast('⚠️ ' + t('stem.freeforms.assess_failed', 'The coach could not respond — try again.'), 'error'); return; }
          setDoc(function(d) { return d ? Object.assign({}, d, { assessment: a }) : d; });
          announceToSR(t('stem.freeforms.sr_assessed', 'Coaching feedback is ready below the builder panel'));
          if (doc && (!doc._xp || !doc._xp.assess) && !xpSentRef.current.assess && typeof awardXP === 'function') {
            xpSentRef.current.assess = true;
            awardXP('freeForms', 5, 'Asked the coach');
            setDoc(function(d) { return d ? Object.assign({}, d, { _xp: Object.assign({}, d._xp || {}, { assess: true }) }) : d; });
          }
        }).catch(function() { if (!aliveRef.current) return; setAssessBusy(false); if (addToast) addToast('⚠️ ' + t('stem.freeforms.assess_failed', 'The coach could not respond — try again.'), 'error'); });
      };

      // ── Recall mode (Test yourself) ──
      var groupsWithItems = ((doc && Array.isArray(doc.groups)) ? doc.groups : []).filter(function(g) { return (g.items || []).length; }).length;
      var recallEligible = stats.items >= 4 && groupsWithItems >= 2;
      var startChallenge = function() {
        var E = window.AlloModules && window.AlloModules.ConceptGraphEngine;
        var ch = E ? ffBuildChallenge(doc, E) : null;
        if (!ch) { if (addToast) addToast('⚠️ ' + t('stem.freeforms.recall_needs_more', 'Add at least 4 ideas across 2 groups first'), 'info'); return; }
        setSelectedId(null); setPlaced({}); setChecked(null); setHintText('');
        setChallenge(ch);
        announceToSR(t('stem.freeforms.sr_recall_started', 'Recall mode: every idea fell into the tray. Put each one back where it belongs.'));
      };
      var checkChallenge = function() {
        var E = window.AlloModules && window.AlloModules.ConceptGraphEngine;
        if (!challenge || !E) return;
        var score = E.scoreStrandChallenge(challenge.answerKey, placed);
        setChecked(score);
        var srMsg = t('stem.freeforms.sr_recall_score', 'Checked:') + ' ' + score.correct + '/' + score.total;
        try { if (handleRef.current && handleRef.current.flagNodes) handleRef.current.flagNodes(score.results, srMsg); } catch (e) {}
        // Recall history — persisted evidence a teacher/family can actually use:
        // which self-authored ideas the student could not yet re-place. Shows in
        // the recall panel and rides into the printable one-pager.
        var missed = [];
        Object.keys(score.results || {}).forEach(function(id) {
          if (score.results[id] !== 'correct' && missed.length < 8) {
            var f = findItem(id);
            if (f) missed.push(f.item.text);
          }
        });
        setDoc(function(d) {
          if (!d) return d;
          var log = (Array.isArray(d.recallLog) ? d.recallLog : []).concat([{ when: Date.now(), correct: score.correct, total: score.total, missed: missed }]);
          if (log.length > 10) log = log.slice(log.length - 10);
          return Object.assign({}, d, { recallLog: log });
        });
        if (score.complete) {
          announceToSR('🎉 ' + t('stem.freeforms.sr_recall_complete', 'You rebuilt your whole world from memory!'));
          if (doc && (!doc._xp || !doc._xp.recall) && !xpSentRef.current.recall && typeof awardXP === 'function') {
            xpSentRef.current.recall = true;
            awardXP('freeForms', 15, 'Recalled my world');
            setDoc(function(d) { return d ? Object.assign({}, d, { _xp: Object.assign({}, d._xp || {}, { recall: true }) }) : d; });
          }
        }
      };
      var retryChallenge = function() {
        var E = window.AlloModules && window.AlloModules.ConceptGraphEngine;
        var ch = E ? ffBuildChallenge(doc, E) : null;
        if (!ch) { setChallenge(null); return; }
        setPlaced({}); setChecked(null); setHintText(''); setSelectedId(null);
        setChallenge(ch);   // fresh object → remount → tray restored
      };
      var exitChallenge = function() {
        setChallenge(null); setChecked(null); setPlaced({}); setHintText(''); setSelectedId(null);
        announceToSR(t('stem.freeforms.sr_recall_exited', 'Back to building.'));
      };
      // Post-check hint for the selected misplaced idea. buildStrandHintPrompt
      // NEVER reveals the correct group (pure engine helper, tested there).
      var doHint = function() {
        var E = window.AlloModules && window.AlloModules.ConceptGraphEngine;
        var id = selectedId;
        if (!challenge || !checked || !id || !challenge.answerKey[id] || hintBusy || !hasAI || !E || !E.buildStrandHintPrompt) return;
        if (checked.results && checked.results[id] === 'correct') return;
        var sel = findItem(id);
        setHintBusy(true);
        ctx.callGemini(E.buildStrandHintPrompt({
          strands: challenge.strands,
          itemLabel: (sel && sel.item.text) || id,
          placedStrand: placed[id] || null,
          topic: (doc && doc.title) || ''
        }), false, false, 0.7).then(function(resp) {
          if (!aliveRef.current) return;
          setHintBusy(false);
          var txt = String(typeof resp === 'string' ? resp : (resp && (resp.text || resp.output || resp.response)) || '').trim();
          if (txt) { setHintText(txt); announceToSR(t('stem.freeforms.sr_hint', 'Hint:') + ' ' + txt); }
        }).catch(function() { if (!aliveRef.current) return; setHintBusy(false); });
      };

      // ── Snapshot (📷): capture the live WebGL view to a PNG download ──
      var doSnapshot = function() {
        var url = null;
        try { url = handleRef.current && handleRef.current.snapshot ? handleRef.current.snapshot() : null; } catch (e) {}
        if (!url) { if (addToast) addToast('⚠️ ' + t('stem.freeforms.snapshot_failed', 'Could not capture the 3D view here.'), 'error'); return; }
        try {
          var a = document.createElement('a');
          var slug = String((doc && doc.title) || 'free-forms').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'free-forms';
          a.href = url; a.download = slug + '.png';
          try { document.body.appendChild(a); a.click(); } finally { if (a.parentNode) a.parentNode.removeChild(a); }
          if (addToast) addToast('📷 ' + t('stem.freeforms.snapshot_saved', 'Snapshot saved'), 'success');
        } catch (e) { if (addToast) addToast('⚠️ ' + t('stem.freeforms.snapshot_failed', 'Could not capture the 3D view here.'), 'error'); }
      };

      // ── Printable one-pager (🖨): snapshot + outline + notes + coach + recall
      // history as a self-contained downloadable HTML (open → Print).
      var doPrint = function() {
        if (!doc) return;
        var snap = null;
        try { snap = handleRef.current && handleRef.current.snapshot ? handleRef.current.snapshot() : null; } catch (e) {}
        try {
          var html = ffBuildPrintableHtml(doc, { snapshotDataUrl: snap, generatedAt: new Date().toLocaleDateString() });
          var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
          var url = URL.createObjectURL(blob);
          var a = document.createElement('a');
          var slug = String(doc.title || 'free-forms').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'free-forms';
          a.href = url; a.download = slug + '-one-pager.html';
          var okD = false;
          try { document.body.appendChild(a); a.click(); okD = true; } finally { if (a.parentNode) a.parentNode.removeChild(a); setTimeout(function() { try { URL.revokeObjectURL(url); } catch (e) {} }, okD ? 4000 : 0); }
          if (okD && addToast) addToast('🖨 ' + t('stem.freeforms.print_saved', 'One-pager downloaded — open it and print'), 'success');
        } catch (e) { if (addToast) addToast('⚠️ ' + t('stem.freeforms.print_failed', 'Could not build the one-pager.'), 'error'); }
      };

      var buildOutlineMarkdown = function() {
        if (!doc) return '';
        var scInfo = ffScaffold(doc.scaffold) || FF_SCAFFOLDS[0];
        var lines = ['# ' + (doc.title || scInfo.name || 'My World of Forms'), ''];
        lines.push('Form: ' + scInfo.name);
        if (scInfo.grammar) lines.push('Spatial grammar: ' + scInfo.grammar);
        lines.push('');
        (Array.isArray(doc.groups) ? doc.groups : []).forEach(function(g) {
          lines.push('## ' + (g.title || 'Group'));
          var items = Array.isArray(g.items) ? g.items : [];
          if (!items.length) {
            lines.push('- (empty)');
          } else {
            items.forEach(function(it) {
              var sculpted = (doc.nodeArt && doc.nodeArt[it.id]) ? ' [sculpted]' : '';
              var note = it.note ? ' — ' + it.note : '';
              lines.push('- ' + it.text + sculpted + note);
            });
          }
          lines.push('');
        });
        if (!challenge && doc.assessment) {
          var a = doc.assessment;
          var sections = [
            ['What is working', a.strengths],
            ['Questions to consider', a.questions],
            ['Next build steps', a.suggestions]
          ];
          var anyCoach = sections.some(function(pair) { return Array.isArray(pair[1]) && pair[1].length; });
          if (anyCoach) {
            lines.push('## Coaching feedback');
            sections.forEach(function(pair) {
              if (!Array.isArray(pair[1]) || !pair[1].length) return;
              lines.push('### ' + pair[0]);
              pair[1].forEach(function(s) { lines.push('- ' + s); });
            });
            lines.push('');
          }
        }
        if (doc && Array.isArray(doc.links) && doc.links.length) {
          var itemIndex = {};
          (doc.groups || []).forEach(function (g) {
            (g.items || []).forEach(function (it) { itemIndex[it.id] = it.text; });
          });
          lines.push('## Cross-Group Connections');
          doc.links.forEach(function (lk) {
            if (itemIndex[lk.from] && itemIndex[lk.to]) {
              lines.push('- ' + itemIndex[lk.from] + ' —[' + lk.label + ']→ ' + itemIndex[lk.to]);
            }
          });
          lines.push('');
        }
        return lines.join('\n').trim() + '\n';
      };

      var doCopyOutline = function() {
        var md = buildOutlineMarkdown();
        if (!md) return;
        var done = function(ok) {
          if (!aliveRef.current) return;
          var label = ok ? t('stem.freeforms.copied_outline', 'Copied!') : t('stem.freeforms.copy_outline_failed', 'Copy unavailable');
          setCopiedOutline(label);
          announceToSR(ok ? t('stem.freeforms.sr_outline_copied', 'Composition outline copied to clipboard.') : label);
          if (addToast) addToast((ok ? '📋 ' : '⚠️ ') + label, ok ? 'success' : 'error');
          clearTimeout(copyTimerRef.current);
          copyTimerRef.current = setTimeout(function() { if (aliveRef.current) setCopiedOutline(''); }, 2400);
        };
        try {
          Promise.resolve((window.StemLab && window.StemLab.writeClipboard || function (value) { return navigator.clipboard.writeText(value); })(md)).then(function(r) { done(r !== false); }, function() { done(false); });
        } catch (_) {
          done(false);
        }
      };

      var stopCoachSpeech = function() {
        try { if (window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.stop === 'function') window.AlloSpeechPlayer.stop(); } catch (_) {}
        try { if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') window.speechSynthesis.cancel(); } catch (_) {}
        if (aliveRef.current) setSpeakingCoach(false);
      };

      var toggleCoachSpeech = function() {
        if (!doc || !doc.assessment) return;
        if (speakingCoach) { stopCoachSpeech(); return; }
        var a = doc.assessment;
        var chunks = [];
        if (Array.isArray(a.strengths) && a.strengths.length) chunks.push(t('stem.freeforms.strengths', 'What is working') + ': ' + a.strengths.join('. '));
        if (Array.isArray(a.questions) && a.questions.length) chunks.push(t('stem.freeforms.questions', 'Questions to consider') + ': ' + a.questions.join('. '));
        if (Array.isArray(a.suggestions) && a.suggestions.length) chunks.push(t('stem.freeforms.suggestions', 'Next build steps') + ': ' + a.suggestions.join('. '));
        var text = chunks.join(' ');
        if (!text) return;
        stopCoachSpeech();
        if (typeof window !== 'undefined' && (window.__alloGlobalMuted || window._alloGlobalMute)) {
          announceToSR(text);
          return;
        }
        setSpeakingCoach(true);
        var done = function() { if (aliveRef.current) setSpeakingCoach(false); };
        try {
          if (typeof ctx.handleSpeak === 'function') {
            var res = ctx.handleSpeak(text);
            if (res && typeof res.finally === 'function') { res.finally(done); return; }
            if (res && typeof res.then === 'function') { res.then(done, done); return; }
            return;
          }
          if (typeof window !== 'undefined' && window.StemListen && typeof window.StemListen.speak === 'function') {
            if (window.StemListen.speak(text)) { done(); return; }
          }
          if (window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.speak === 'function') {
            var sp = window.AlloSpeechPlayer.speak(text, { onEnd: done, onError: done });
            if (sp && typeof sp.then === 'function') sp.then(done, done);
            return;
          }
          if (typeof window !== 'undefined' && window.speechSynthesis && typeof SpeechSynthesisUtterance === 'function') {
            var u = new SpeechSynthesisUtterance(text);
            u.onend = done;
            u.onerror = done;
            window.speechSynthesis.speak(u);
            return;
          }
        } catch (_) {}
        announceToSR(text);
        done();
      };

      // ═══ UI ═══
      var BTN = 'min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors motion-reduce:transition-none cursor-pointer inline-flex items-center justify-center gap-1.5';
      var BTN_GHOST = BTN + ' bg-slate-800/80 border-slate-500 text-slate-100 hover:bg-slate-700 disabled:opacity-45 disabled:cursor-not-allowed';
      var BTN_HOT = BTN + ' bg-violet-600 border-violet-400 text-white hover:bg-violet-700 disabled:opacity-45 disabled:cursor-not-allowed shadow-sm';
      var GROUP_ACCENTS = ['#a78bfa', '#38bdf8', '#34d399', '#fbbf24', '#f472b6', '#fb923c'];

      var FORM_FAMILY = {
        'Venn Diagram': 'compare', 'T-Chart': 'compare', 'Frayer Model': 'compare',
        'Fishbone': 'cause', 'Cause and Effect': 'cause', 'Flow Chart': 'cause', 'Problem Solution': 'cause',
        'Story Map': 'inquiry', 'KWL Chart': 'inquiry', 'See-Think-Wonder': 'inquiry', 'Claim-Evidence-Reasoning': 'inquiry',
        'Structured Outline': 'structure', 'Key Concept Map': 'structure', 'free': 'structure'
      };
      var FAMILY_TABS = [
        { id: 'all', label: t('stem.freeforms.fam_all', 'All Forms') },
        { id: 'compare', label: t('stem.freeforms.fam_compare', 'Compare & Define') },
        { id: 'cause', label: t('stem.freeforms.fam_cause', 'Cause & Flow') },
        { id: 'inquiry', label: t('stem.freeforms.fam_inquiry', 'Story & Inquiry') },
        { id: 'structure', label: t('stem.freeforms.fam_structure', 'Structure & Free') }
      ];

      // Bespoke inline SVG architectural schematics for each of the 14 spatial grammars.
      var renderScaffoldBlueprint = function(type, size) {
        var w = size === 'sm' ? 42 : 120, hh = size === 'sm' ? 30 : 54;
        var uid = String(type || 'free').toLowerCase().replace(/[^a-z0-9]+/g, '') + (size === 'sm' ? 's' : 'l');
        var svgProps = {
          viewBox: '0 0 120 54', width: w, height: hh, 'aria-hidden': 'true', focusable: 'false',
          style: { display: 'block', flexShrink: 0 }
        };
        var defs = h('defs', { key: 'defs' },
          h('linearGradient', { id: 'ff-bg-' + uid, x1: '0', y1: '0', x2: '0', y2: '1' },
            h('stop', { offset: '0%', stopColor: '#0b1224' }),
            h('stop', { offset: '100%', stopColor: '#131c36' })
          ),
          h('radialGradient', { id: 'ff-aura-' + uid, cx: '50%', cy: '48%', r: '55%' },
            h('stop', { offset: '0%', stopColor: '#8b5cf6', stopOpacity: '0.24' }),
            h('stop', { offset: '100%', stopColor: '#0b1224', stopOpacity: '0' })
          ),
          h('linearGradient', { id: 'ff-vio-' + uid, x1: '0', y1: '0', x2: '0', y2: '1' },
            h('stop', { offset: '0%', stopColor: '#c4b5fd' }),
            h('stop', { offset: '100%', stopColor: '#6d28d9' })
          ),
          h('linearGradient', { id: 'ff-sky-' + uid, x1: '0', y1: '0', x2: '0', y2: '1' },
            h('stop', { offset: '0%', stopColor: '#7dd3fc' }),
            h('stop', { offset: '100%', stopColor: '#0284c7' })
          ),
          h('linearGradient', { id: 'ff-em-' + uid, x1: '0', y1: '0', x2: '0', y2: '1' },
            h('stop', { offset: '0%', stopColor: '#6ee7b7' }),
            h('stop', { offset: '100%', stopColor: '#059669' })
          ),
          h('linearGradient', { id: 'ff-amb-' + uid, x1: '0', y1: '0', x2: '0', y2: '1' },
            h('stop', { offset: '0%', stopColor: '#fde68a' }),
            h('stop', { offset: '100%', stopColor: '#d97706' })
          ),
          h('linearGradient', { id: 'ff-sheen-' + uid, x1: '0', y1: '0', x2: '1', y2: '0' },
            h('stop', { offset: '0%', stopColor: '#ffffff', stopOpacity: '0' }),
            h('stop', { offset: '50%', stopColor: '#e0e7ff', stopOpacity: '0.16' }),
            h('stop', { offset: '100%', stopColor: '#ffffff', stopOpacity: '0' })
          ),
          h('clipPath', { id: 'ff-clip-' + uid },
            h('rect', { x: 1, y: 1, width: 118, height: 52, rx: 7 })
          )
        );
        var bgGrid = [
          h('rect', { key: 'plate', x: 1, y: 1, width: 118, height: 52, rx: 7, fill: 'url(#ff-bg-' + uid + ')', stroke: 'rgba(148,163,184,0.22)', strokeWidth: 0.9 }),
          h('rect', { key: 'aura', className: 'ff-deco-glow', x: 1, y: 1, width: 118, height: 52, rx: 7, fill: 'url(#ff-aura-' + uid + ')' }),
          h('line', { key: 'g1', className: 'ff-guide-flow', x1: 8, y1: 46, x2: 112, y2: 46, stroke: 'rgba(148,163,184,0.26)', strokeWidth: 0.9, strokeDasharray: '2 4' }),
          h('line', { key: 'g2', x1: 60, y1: 6, x2: 60, y2: 48, stroke: 'rgba(148,163,184,0.14)', strokeWidth: 0.8 }),
          h('circle', { key: 'compass', className: 'ff-orbit-drift ff-deco-glow', cx: 60, cy: 27, r: 21, fill: 'none', stroke: 'rgba(167,139,250,0.15)', strokeWidth: 0.75, strokeDasharray: '3 5' }),
          h('path', { key: 'ticks', d: 'M6 10 V6 H10 M114 10 V6 H110 M6 44 V48 H10 M114 44 V48 H110', fill: 'none', stroke: 'rgba(167,139,250,0.42)', strokeWidth: 1, strokeLinecap: 'round' })
        ];
        var sheenOverlay = h('g', { key: 'sheen', clipPath: 'url(#ff-clip-' + uid + ')' },
          h('rect', { className: 'ff-sheen-sweep', x: 0, y: 0, width: 32, height: 54, fill: 'url(#ff-sheen-' + uid + ')' })
        );
        var shapes = [];
        if (type === 'Structured Outline') {
          shapes = [
            h('path', { key: 'pg', className: 'ff-deco-glow', d: 'M30 19 L30 27 L34 27 M52 32 L52 40 L56 40', stroke: 'rgba(56,189,248,0.35)', strokeWidth: 4, fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' }),
            h('path', { key: 'p', className: 'ff-guide-flow', d: 'M30 19 L30 27 L34 27 M52 32 L52 40 L56 40', stroke: '#e2e8f0', strokeWidth: 1.5, strokeDasharray: '4 2', fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' }),
            h('rect', { key: 's1', x: 14, y: 10, width: 32, height: 9, rx: 3, fill: 'url(#ff-vio-' + uid + ')', stroke: 'rgba(221,214,254,0.65)', strokeWidth: 0.8 }),
            h('line', { key: 'sh1', x1: 17, y1: 11.5, x2: 43, y2: 11.5, stroke: 'rgba(255,255,255,0.45)', strokeWidth: 1, strokeLinecap: 'round' }),
            h('rect', { key: 's2', x: 34, y: 23, width: 42, height: 9, rx: 3, fill: 'url(#ff-sky-' + uid + ')', stroke: 'rgba(186,230,253,0.65)', strokeWidth: 0.8 }),
            h('line', { key: 'sh2', x1: 37, y1: 24.5, x2: 73, y2: 24.5, stroke: 'rgba(255,255,255,0.45)', strokeWidth: 1, strokeLinecap: 'round' }),
            h('rect', { key: 's3', x: 56, y: 36, width: 48, height: 9, rx: 3, fill: 'url(#ff-em-' + uid + ')', stroke: 'rgba(167,243,208,0.65)', strokeWidth: 0.8 }),
            h('line', { key: 'sh3', x1: 59, y1: 37.5, x2: 101, y2: 37.5, stroke: 'rgba(255,255,255,0.45)', strokeWidth: 1, strokeLinecap: 'round' }),
            h('circle', { key: 'anc', className: 'ff-beacon-pulse', cx: 19, cy: 14.5, r: 2, fill: '#fef08a' })
          ];
        } else if (type === 'Venn Diagram') {
          shapes = [
            h('circle', { key: 'c1g', className: 'ff-deco-glow', cx: 46, cy: 27, r: 19, fill: 'rgba(139,92,246,0.28)', stroke: 'rgba(167,139,250,0.28)', strokeWidth: 4.5 }),
            h('circle', { key: 'c2g', className: 'ff-deco-glow', cx: 74, cy: 27, r: 19, fill: 'rgba(56,189,248,0.24)', stroke: 'rgba(56,189,248,0.28)', strokeWidth: 4.5 }),
            h('circle', { key: 'c1', cx: 46, cy: 27, r: 19, fill: 'none', stroke: '#c4b5fd', strokeWidth: 1.8 }),
            h('circle', { key: 'c2', cx: 74, cy: 27, r: 19, fill: 'none', stroke: '#7dd3fc', strokeWidth: 1.8 }),
            h('circle', { key: 'mg', className: 'ff-beacon-pulse ff-deco-glow', cx: 60, cy: 27, r: 7, fill: 'rgba(251,191,36,0.28)' }),
            h('circle', { key: 'm', cx: 60, cy: 27, r: 3.6, fill: 'url(#ff-amb-' + uid + ')', stroke: '#fef3c7', strokeWidth: 0.9 })
          ];
        } else if (type === 'T-Chart') {
          shapes = [
            h('rect', { key: 'l', x: 18, y: 12, width: 32, height: 32, rx: 4, fill: 'rgba(139,92,246,0.24)', stroke: '#a78bfa', strokeWidth: 1.6 }),
            h('rect', { key: 'r', x: 70, y: 12, width: 32, height: 32, rx: 4, fill: 'rgba(56,189,248,0.24)', stroke: '#38bdf8', strokeWidth: 1.6 }),
            h('line', { key: 'barg', className: 'ff-deco-glow', x1: 16, y1: 12, x2: 104, y2: 12, stroke: 'rgba(248,250,252,0.28)', strokeWidth: 5, strokeLinecap: 'round' }),
            h('line', { key: 'bar', x1: 16, y1: 12, x2: 104, y2: 12, stroke: '#f8fafc', strokeWidth: 2, strokeLinecap: 'round' }),
            h('line', { key: 'div', className: 'ff-guide-flow', x1: 60, y1: 13, x2: 60, y2: 45, stroke: '#cbd5e1', strokeWidth: 1.4, strokeDasharray: '3 3' }),
            h('circle', { key: 'hubg', className: 'ff-beacon-pulse ff-deco-glow', cx: 60, cy: 12, r: 5.5, fill: 'rgba(251,191,36,0.26)' }),
            h('circle', { key: 'hub', cx: 60, cy: 12, r: 2.6, fill: 'url(#ff-amb-' + uid + ')' })
          ];
        } else if (type === 'Fishbone') {
          shapes = [
            h('line', { key: 'spg', className: 'ff-deco-glow', x1: 16, y1: 27, x2: 96, y2: 27, stroke: 'rgba(226,232,240,0.24)', strokeWidth: 5, strokeLinecap: 'round' }),
            h('line', { key: 'sp', x1: 16, y1: 27, x2: 96, y2: 27, stroke: '#f8fafc', strokeWidth: 2, strokeLinecap: 'round' }),
            h('line', { key: 'spflow', className: 'ff-guide-flow ff-deco-glow', x1: 18, y1: 27, x2: 94, y2: 27, stroke: '#fde68a', strokeWidth: 1.1, strokeDasharray: '5 7', strokeLinecap: 'round' }),
            h('polygon', { key: 'hd', points: '96,19 110,27 96,35', fill: 'url(#ff-amb-' + uid + ')', stroke: '#fef3c7', strokeWidth: 0.9, strokeLinejoin: 'round' }),
            h('line', { key: 'r1', x1: 30, y1: 11, x2: 42, y2: 27, stroke: '#a78bfa', strokeWidth: 2, strokeLinecap: 'round' }),
            h('line', { key: 'r2', x1: 54, y1: 11, x2: 66, y2: 27, stroke: '#38bdf8', strokeWidth: 2, strokeLinecap: 'round' }),
            h('line', { key: 'r3', x1: 30, y1: 43, x2: 42, y2: 27, stroke: '#34d399', strokeWidth: 2, strokeLinecap: 'round' }),
            h('line', { key: 'r4', x1: 54, y1: 43, x2: 66, y2: 27, stroke: '#f472b6', strokeWidth: 2, strokeLinecap: 'round' }),
            h('circle', { key: 'b1', className: 'ff-beacon-pulse', cx: 30, cy: 11, r: 2.4, fill: '#ddd6fe' }),
            h('circle', { key: 'b2', className: 'ff-beacon-pulse', cx: 54, cy: 11, r: 2.4, fill: '#bae6fd', style: { animationDelay: '0.6s' } }),
            h('circle', { key: 'b3', className: 'ff-beacon-pulse', cx: 30, cy: 43, r: 2.4, fill: '#a7f3d0', style: { animationDelay: '1.2s' } }),
            h('circle', { key: 'b4', className: 'ff-beacon-pulse', cx: 54, cy: 43, r: 2.4, fill: '#fbcfe8', style: { animationDelay: '1.8s' } })
          ];
        } else if (type === 'Cause and Effect') {
          shapes = [
            h('path', { key: 'ag', className: 'ff-deco-glow', d: 'M28 17 L47 25 M28 37 L47 29 M73 25 L92 17 M73 29 L92 37', stroke: 'rgba(148,163,184,0.28)', strokeWidth: 4, strokeLinecap: 'round' }),
            h('path', { key: 'a', className: 'ff-guide-flow', d: 'M28 17 L47 25 M28 37 L47 29 M73 25 L92 17 M73 29 L92 37', stroke: '#e2e8f0', strokeWidth: 1.5, strokeDasharray: '4 2', strokeLinecap: 'round' }),
            h('circle', { key: 'c1', cx: 22, cy: 15, r: 5.5, fill: 'url(#ff-vio-' + uid + ')', stroke: '#ede9fe', strokeWidth: 0.9 }),
            h('circle', { key: 'c2', cx: 22, cy: 39, r: 5.5, fill: 'url(#ff-vio-' + uid + ')', stroke: '#ede9fe', strokeWidth: 0.9 }),
            h('rect', { key: 'midg', className: 'ff-aura-breathe ff-deco-glow', x: 45, y: 15, width: 30, height: 24, rx: 7, fill: 'rgba(251,191,36,0.22)' }),
            h('rect', { key: 'mid', x: 48, y: 18, width: 24, height: 18, rx: 5, fill: 'url(#ff-amb-' + uid + ')', stroke: '#fef3c7', strokeWidth: 1 }),
            h('line', { key: 'ms', x1: 52, y1: 20.5, x2: 68, y2: 20.5, stroke: 'rgba(255,255,255,0.55)', strokeWidth: 1, strokeLinecap: 'round' }),
            h('circle', { key: 'e1', cx: 98, cy: 15, r: 5.5, fill: 'url(#ff-em-' + uid + ')', stroke: '#d1fae5', strokeWidth: 0.9 }),
            h('circle', { key: 'e2', cx: 98, cy: 39, r: 5.5, fill: 'url(#ff-sky-' + uid + ')', stroke: '#e0f2fe', strokeWidth: 0.9 })
          ];
        } else if (type === 'Frayer Model') {
          shapes = [
            h('rect', { key: 'q1', x: 16, y: 8, width: 38, height: 16, rx: 3.5, fill: 'rgba(139,92,246,0.26)', stroke: '#a78bfa', strokeWidth: 1.4 }),
            h('rect', { key: 'q2', x: 66, y: 8, width: 38, height: 16, rx: 3.5, fill: 'rgba(56,189,248,0.26)', stroke: '#38bdf8', strokeWidth: 1.4 }),
            h('rect', { key: 'q3', x: 16, y: 30, width: 38, height: 16, rx: 3.5, fill: 'rgba(52,211,153,0.26)', stroke: '#34d399', strokeWidth: 1.4 }),
            h('rect', { key: 'q4', x: 66, y: 30, width: 38, height: 16, rx: 3.5, fill: 'rgba(244,114,182,0.26)', stroke: '#f472b6', strokeWidth: 1.4 }),
            h('circle', { key: 'ctrg', className: 'ff-beacon-pulse ff-deco-glow', cx: 60, cy: 27, r: 11.5, fill: 'rgba(251,191,36,0.24)' }),
            h('circle', { key: 'ctr', cx: 60, cy: 27, r: 8.2, fill: 'url(#ff-amb-' + uid + ')', stroke: '#0f172a', strokeWidth: 2 }),
            h('circle', { key: 'ctrh', cx: 57.5, cy: 24.5, r: 2, fill: 'rgba(255,255,255,0.55)' })
          ];
        } else if (type === 'KWL Chart') {
          shapes = [
            h('path', { key: 'arcg', className: 'ff-deco-glow', d: 'M20 38 Q60 8 100 32', stroke: 'rgba(56,189,248,0.3)', strokeWidth: 4.5, fill: 'none', strokeLinecap: 'round' }),
            h('path', { key: 'arc', className: 'ff-guide-flow', d: 'M20 38 Q60 8 100 32', stroke: '#cbd5e1', strokeWidth: 1.8, fill: 'none', strokeDasharray: '4 3', strokeLinecap: 'round' }),
            h('circle', { key: 'k', cx: 22, cy: 36, r: 7.5, fill: 'url(#ff-vio-' + uid + ')', stroke: '#ede9fe', strokeWidth: 1 }),
            h('circle', { key: 'wg', className: 'ff-beacon-pulse ff-deco-glow', cx: 60, cy: 19, r: 12, fill: 'rgba(56,189,248,0.2)' }),
            h('circle', { key: 'w', cx: 60, cy: 19, r: 8.5, fill: 'url(#ff-sky-' + uid + ')', stroke: '#e0f2fe', strokeWidth: 1 }),
            h('circle', { key: 'l', cx: 98, cy: 32, r: 9, fill: 'url(#ff-em-' + uid + ')', stroke: '#d1fae5', strokeWidth: 1 })
          ];
        } else if (type === 'See-Think-Wonder') {
          shapes = [
            h('polygon', { key: 'tri', points: '60,11 26,41 94,41', fill: 'rgba(139,92,246,0.16)', stroke: '#cbd5e1', strokeWidth: 1.5, strokeLinejoin: 'round' }),
            h('polygon', { key: 'trif', className: 'ff-guide-flow ff-deco-glow', points: '60,11 26,41 94,41', fill: 'none', stroke: '#a78bfa', strokeWidth: 1.2, strokeDasharray: '4 5', strokeLinejoin: 'round' }),
            h('circle', { key: 'n1g', className: 'ff-beacon-pulse ff-deco-glow', cx: 60, cy: 11, r: 9.5, fill: 'rgba(56,189,248,0.22)' }),
            h('circle', { key: 'n1', cx: 60, cy: 11, r: 6.5, fill: 'url(#ff-sky-' + uid + ')', stroke: '#e0f2fe', strokeWidth: 1 }),
            h('circle', { key: 'n2', cx: 26, cy: 41, r: 6.5, fill: 'url(#ff-vio-' + uid + ')', stroke: '#ede9fe', strokeWidth: 1 }),
            h('circle', { key: 'n3', cx: 94, cy: 41, r: 6.5, fill: 'url(#ff-amb-' + uid + ')', stroke: '#fef3c7', strokeWidth: 1 })
          ];
        } else if (type === 'Claim-Evidence-Reasoning') {
          shapes = [
            h('rect', { key: 'p1', x: 24, y: 31, width: 14, height: 15, rx: 2.5, fill: 'url(#ff-em-' + uid + ')', stroke: 'rgba(167,243,208,0.6)', strokeWidth: 0.8 }),
            h('rect', { key: 'p2', x: 53, y: 31, width: 14, height: 15, rx: 2.5, fill: 'url(#ff-em-' + uid + ')', stroke: 'rgba(167,243,208,0.6)', strokeWidth: 0.8 }),
            h('rect', { key: 'p3', x: 82, y: 31, width: 14, height: 15, rx: 2.5, fill: 'url(#ff-em-' + uid + ')', stroke: 'rgba(167,243,208,0.6)', strokeWidth: 0.8 }),
            h('rect', { key: 'beam', x: 20, y: 22, width: 80, height: 7, rx: 2.5, fill: 'url(#ff-sky-' + uid + ')', stroke: 'rgba(186,230,253,0.65)', strokeWidth: 0.8 }),
            h('polygon', { key: 'roof', points: '60,7 18,21 102,21', fill: 'url(#ff-vio-' + uid + ')', stroke: '#ddd6fe', strokeWidth: 0.9, strokeLinejoin: 'round' }),
            h('circle', { key: 'apexg', className: 'ff-beacon-pulse ff-deco-glow', cx: 60, cy: 14, r: 5, fill: 'rgba(254,240,138,0.28)' }),
            h('circle', { key: 'apex', cx: 60, cy: 14, r: 2.2, fill: '#fef08a' })
          ];
        } else if (type === 'Story Map') {
          shapes = [
            h('path', { key: 'mtg', className: 'ff-deco-glow', d: 'M12 44 L36 30 L64 10 L86 29 L108 44', stroke: 'rgba(167,139,250,0.34)', strokeWidth: 6, fill: 'none', strokeLinejoin: 'round', strokeLinecap: 'round' }),
            h('path', { key: 'mt', d: 'M12 44 L36 30 L64 10 L86 29 L108 44', stroke: '#c4b5fd', strokeWidth: 2.2, fill: 'rgba(139,92,246,0.2)', strokeLinejoin: 'round', strokeLinecap: 'round' }),
            h('path', { key: 'mtf', className: 'ff-guide-flow ff-deco-glow', d: 'M12 44 L36 30 L64 10 L86 29 L108 44', stroke: '#fef08a', strokeWidth: 1.2, strokeDasharray: '4 8', fill: 'none', strokeLinejoin: 'round', strokeLinecap: 'round' }),
            h('circle', { key: 'pkg', className: 'ff-beacon-pulse ff-deco-glow', cx: 64, cy: 10, r: 7.5, fill: 'rgba(251,191,36,0.28)' }),
            h('circle', { key: 'pk', cx: 64, cy: 10, r: 4.5, fill: 'url(#ff-amb-' + uid + ')', stroke: '#fef3c7', strokeWidth: 1 }),
            h('circle', { key: 'p1', cx: 36, cy: 30, r: 3.4, fill: 'url(#ff-sky-' + uid + ')', stroke: '#e0f2fe', strokeWidth: 0.8 }),
            h('circle', { key: 'p2', cx: 86, cy: 29, r: 3.4, fill: 'url(#ff-em-' + uid + ')', stroke: '#d1fae5', strokeWidth: 0.8 })
          ];
        } else if (type === 'Flow Chart') {
          shapes = [
            h('path', { key: 'flg', className: 'ff-deco-glow', d: 'M18 14 H56 C70 14 70 27 56 27 H44 C30 27 30 41 44 41 H98', stroke: 'rgba(56,189,248,0.3)', strokeWidth: 5.5, fill: 'none', strokeLinecap: 'round' }),
            h('path', { key: 'fl', d: 'M18 14 H56 C70 14 70 27 56 27 H44 C30 27 30 41 44 41 H98', stroke: '#7dd3fc', strokeWidth: 2, fill: 'none', strokeLinecap: 'round' }),
            h('path', { key: 'flf', className: 'ff-guide-flow ff-deco-glow', d: 'M18 14 H56 C70 14 70 27 56 27 H44 C30 27 30 41 44 41 H98', stroke: '#fef08a', strokeWidth: 1.3, strokeDasharray: '5 7', fill: 'none', strokeLinecap: 'round' }),
            h('circle', { key: 'a', cx: 20, cy: 14, r: 4.5, fill: 'url(#ff-vio-' + uid + ')', stroke: '#ede9fe', strokeWidth: 0.9 }),
            h('circle', { key: 'bg', className: 'ff-beacon-pulse ff-deco-glow', cx: 52, cy: 27, r: 8, fill: 'rgba(251,191,36,0.24)' }),
            h('circle', { key: 'b', cx: 52, cy: 27, r: 4.8, fill: 'url(#ff-amb-' + uid + ')', stroke: '#fef3c7', strokeWidth: 0.9 }),
            h('circle', { key: 'c', cx: 96, cy: 41, r: 4.5, fill: 'url(#ff-em-' + uid + ')', stroke: '#d1fae5', strokeWidth: 0.9 })
          ];
        } else if (type === 'Key Concept Map') {
          shapes = [
            h('ellipse', { key: 'o1', className: 'ff-orbit-drift', cx: 60, cy: 27, rx: 40, ry: 15, fill: 'none', stroke: 'rgba(148,163,184,0.52)', strokeWidth: 1.4, strokeDasharray: '4 4' }),
            h('circle', { key: 'sung', className: 'ff-beacon-pulse ff-deco-glow', cx: 60, cy: 27, r: 12, fill: 'rgba(251,191,36,0.24)' }),
            h('circle', { key: 'sun', cx: 60, cy: 27, r: 8.2, fill: 'url(#ff-amb-' + uid + ')', stroke: '#fef3c7', strokeWidth: 1 }),
            h('circle', { key: 'm1', cx: 22, cy: 24, r: 5, fill: 'url(#ff-vio-' + uid + ')', stroke: '#ede9fe', strokeWidth: 0.9 }),
            h('circle', { key: 'm2', cx: 96, cy: 22, r: 5, fill: 'url(#ff-sky-' + uid + ')', stroke: '#e0f2fe', strokeWidth: 0.9 }),
            h('circle', { key: 'm3', cx: 74, cy: 41, r: 5, fill: 'url(#ff-em-' + uid + ')', stroke: '#d1fae5', strokeWidth: 0.9 })
          ];
        } else if (type === 'Problem Solution') {
          shapes = [
            h('line', { key: 'l1', className: 'ff-guide-flow', x1: 50, y1: 27, x2: 24, y2: 18, stroke: '#cbd5e1', strokeWidth: 1.5, strokeDasharray: '4 2' }),
            h('line', { key: 'l2', className: 'ff-guide-flow', x1: 70, y1: 27, x2: 96, y2: 18, stroke: '#cbd5e1', strokeWidth: 1.5, strokeDasharray: '4 2' }),
            h('line', { key: 'l3', className: 'ff-guide-flow', x1: 60, y1: 37, x2: 60, y2: 46, stroke: '#cbd5e1', strokeWidth: 1.5, strokeDasharray: '4 2' }),
            h('polygon', { key: 'prg', className: 'ff-beacon-pulse ff-deco-glow', points: '60,14 73,27 60,40 47,27', fill: 'rgba(244,63,94,0.28)' }),
            h('polygon', { key: 'pr', points: '60,17 70,27 60,37 50,27', fill: '#fb7185', stroke: '#ffe4e6', strokeWidth: 1, strokeLinejoin: 'round' }),
            h('circle', { key: 's1', cx: 22, cy: 17, r: 6, fill: 'url(#ff-em-' + uid + ')', stroke: '#d1fae5', strokeWidth: 0.9 }),
            h('circle', { key: 's2', cx: 98, cy: 17, r: 6, fill: 'url(#ff-sky-' + uid + ')', stroke: '#e0f2fe', strokeWidth: 0.9 }),
            h('circle', { key: 's3', cx: 60, cy: 46, r: 5, fill: 'url(#ff-vio-' + uid + ')', stroke: '#ede9fe', strokeWidth: 0.9 })
          ];
        } else {
          shapes = [
            h('polygon', { key: 'pl1', points: '24,18 54,10 74,20 44,28', fill: 'rgba(139,92,246,0.42)', stroke: '#c4b5fd', strokeWidth: 1.4, strokeLinejoin: 'round' }),
            h('polygon', { key: 'pl2', points: '44,32 76,24 98,34 66,42', fill: 'rgba(56,189,248,0.38)', stroke: '#7dd3fc', strokeWidth: 1.4, strokeLinejoin: 'round' }),
            h('circle', { key: 'st1', className: 'ff-beacon-pulse', cx: 34, cy: 14, r: 2.8, fill: 'url(#ff-amb-' + uid + ')', stroke: '#fef3c7', strokeWidth: 0.7 }),
            h('circle', { key: 'st2', className: 'ff-beacon-pulse', cx: 88, cy: 16, r: 2.8, fill: 'url(#ff-em-' + uid + ')', stroke: '#d1fae5', strokeWidth: 0.7, style: { animationDelay: '1.1s' } })
          ];
        }
        return h('svg', svgProps, defs, bgGrid, shapes, sheenOverlay);
      };

      // Live 2D topology minimap of the student's current composition (always crisp even before/without WebGL).
      var renderLiveTopologySvg = function(d) {
        var grps = (d && Array.isArray(d.groups)) ? d.groups : [];
        var cx = 140, cy = 62;
        var gNodes = grps.map(function(g, gi) {
          var ang = (-Math.PI / 2) + (gi / Math.max(1, grps.length)) * Math.PI * 2;
          var rx = grps.length <= 2 ? 78 : 88, ry = grps.length <= 2 ? 22 : 34;
          return { g: g, x: cx + Math.cos(ang) * rx, y: cy + Math.sin(ang) * ry, color: GROUP_ACCENTS[gi % GROUP_ACCENTS.length] };
        });
        return h('svg', {
          viewBox: '0 0 280 124', className: 'w-full h-auto block', role: 'img',
          'aria-label': t('stem.freeforms.minimap_aria', 'Spatial blueprint showing') + ' ' + stats.groups + ' ' + t('stem.freeforms.groups', 'groups') + ' & ' + stats.items + ' ' + t('stem.freeforms.ideas', 'ideas')
        },
          h('defs', null,
            h('linearGradient', { id: 'ff-topo-bg', x1: '0', y1: '0', x2: '0', y2: '1' },
              h('stop', { offset: '0%', stopColor: '#060a16' }),
              h('stop', { offset: '100%', stopColor: '#0d152a' })
            ),
            h('radialGradient', { id: 'ff-topo-aura', cx: '50%', cy: '50%', r: '48%' },
              h('stop', { offset: '0%', stopColor: '#7c3aed', stopOpacity: '0.32' }),
              h('stop', { offset: '65%', stopColor: '#0ea5e9', stopOpacity: '0.08' }),
              h('stop', { offset: '100%', stopColor: '#060a16', stopOpacity: '0' })
            ),
            h('radialGradient', { id: 'ff-topo-core', cx: '35%', cy: '32%', r: '68%' },
              h('stop', { offset: '0%', stopColor: '#ddd6fe' }),
              h('stop', { offset: '55%', stopColor: '#7c3aed' }),
              h('stop', { offset: '100%', stopColor: '#4c1d95' })
            ),
            h('linearGradient', { id: 'ff-topo-sheen', x1: '0', y1: '0', x2: '1', y2: '0' },
              h('stop', { offset: '0%', stopColor: '#ffffff', stopOpacity: '0' }),
              h('stop', { offset: '50%', stopColor: '#c4b5fd', stopOpacity: '0.14' }),
              h('stop', { offset: '100%', stopColor: '#ffffff', stopOpacity: '0' })
            ),
            h('clipPath', { id: 'ff-topo-clip' },
              h('rect', { x: 1, y: 1, width: 278, height: 122, rx: 10 })
            )
          ),
          h('rect', { x: 1, y: 1, width: 278, height: 122, rx: 10, fill: 'url(#ff-topo-bg)', stroke: '#334155', strokeWidth: 1.1 }),
          h('rect', { className: 'ff-deco-glow', x: 1, y: 1, width: 278, height: 122, rx: 10, fill: 'url(#ff-topo-aura)' }),
          h('line', { className: 'ff-guide-flow', x1: 14, y1: cy, x2: 266, y2: cy, stroke: 'rgba(148,163,184,0.14)', strokeWidth: 0.8, strokeDasharray: '2 4' }),
          h('line', { className: 'ff-guide-flow', x1: cx, y1: 10, x2: cx, y2: 114, stroke: 'rgba(148,163,184,0.14)', strokeWidth: 0.8, strokeDasharray: '2 4' }),
          h('path', { d: 'M8 14 V8 H14 M272 14 V8 H266 M8 110 V116 H14 M272 110 V116 H266', fill: 'none', stroke: 'rgba(167,139,250,0.45)', strokeWidth: 1.1, strokeLinecap: 'round' }),
          h('ellipse', { className: 'ff-orbit-drift', cx: cx, cy: cy, rx: 94, ry: 38, fill: 'none', stroke: 'rgba(148,163,184,0.26)', strokeWidth: 1, strokeDasharray: '4 4' }),
          h('g', { className: 'ff-compass-drift ff-deco-glow' },
            h('ellipse', { cx: cx, cy: cy, rx: 52, ry: 21, fill: 'none', stroke: 'rgba(167,139,250,0.22)', strokeWidth: 0.85, strokeDasharray: '6 4' }),
            h('line', { x1: cx - 22, y1: cy, x2: cx - 16, y2: cy, stroke: 'rgba(196,181,253,0.45)', strokeWidth: 0.9 }),
            h('line', { x1: cx + 16, y1: cy, x2: cx + 22, y2: cy, stroke: 'rgba(196,181,253,0.45)', strokeWidth: 0.9 }),
            h('line', { x1: cx, y1: cy - 22, x2: cx, y2: cy - 16, stroke: 'rgba(196,181,253,0.45)', strokeWidth: 0.9 }),
            h('line', { x1: cx, y1: cy + 16, x2: cx, y2: cy + 22, stroke: 'rgba(196,181,253,0.45)', strokeWidth: 0.9 })
          ),
          gNodes.map(function(gn) {
            return h('g', { key: 'ln-' + gn.g.id },
              h('line', { className: 'ff-deco-glow', x1: cx, y1: cy, x2: gn.x, y2: gn.y, stroke: gn.color, strokeOpacity: 0.22, strokeWidth: 4.5, strokeLinecap: 'round' }),
              h('line', { x1: cx, y1: cy, x2: gn.x, y2: gn.y, stroke: gn.color, strokeOpacity: 0.65, strokeWidth: 1.4, strokeLinecap: 'round' }),
              h('line', { className: 'ff-guide-flow ff-deco-glow', x1: cx, y1: cy, x2: gn.x, y2: gn.y, stroke: '#f8fafc', strokeOpacity: 0.5, strokeWidth: 1, strokeDasharray: '3 6', strokeLinecap: 'round' })
            );
          }),
          h('circle', { className: 'ff-beacon-pulse ff-deco-glow', cx: cx, cy: cy, r: 14, fill: 'rgba(124,58,237,0.24)' }),
          h('circle', { cx: cx, cy: cy, r: 9.2, fill: 'url(#ff-topo-core)', stroke: '#ddd6fe', strokeWidth: 1.6 }),
          h('circle', { cx: cx - 2.6, cy: cy - 2.8, r: 2.2, fill: 'rgba(255,255,255,0.55)' }),
          gNodes.map(function(gn, gi) {
            var items = gn.g.items || [];
            return h('g', { key: 'gn-' + gn.g.id },
              h('circle', { className: 'ff-aura-breathe ff-deco-glow', cx: gn.x, cy: gn.y, r: 10.5, fill: gn.color, fillOpacity: 0.2, style: { animationDelay: (gi * 0.45) + 's' } }),
              h('circle', { cx: gn.x, cy: gn.y, r: 6.5, fill: gn.color, stroke: '#0f172a', strokeWidth: 1.5 }),
              h('circle', { cx: gn.x - 1.8, cy: gn.y - 1.8, r: 1.6, fill: 'rgba(255,255,255,0.5)' }),
              items.slice(0, 6).map(function(it, ii) {
                var a2 = (ii / Math.max(1, Math.min(items.length, 6))) * Math.PI * 2;
                var ix = Math.max(12, Math.min(268, gn.x + Math.cos(a2) * 18));
                var iy = Math.max(12, Math.min(112, gn.y + Math.sin(a2) * 14));
                var isSel = selectedId === it.id;
                var hasArt = !!(d.nodeArt && d.nodeArt[it.id]);
                return h('g', { key: it.id },
                  isSel ? h('circle', { className: 'ff-beacon-pulse', cx: ix, cy: iy, r: 7.5, fill: 'none', stroke: '#facc15', strokeWidth: 1.2, strokeDasharray: '2 2' }) : null,
                  hasArt ? h('circle', { className: 'ff-beacon-pulse ff-deco-glow', cx: ix, cy: iy, r: 5.8, fill: 'rgba(251,191,36,0.28)' }) : null,
                  h('circle', {
                    cx: ix, cy: iy, r: isSel ? 4.8 : 3.4,
                    fill: hasArt ? '#fbbf24' : '#f1f5f9',
                    stroke: isSel ? '#fef08a' : gn.color,
                    strokeWidth: isSel ? 1.8 : 1.1
                  })
                );
              })
            );
          }),
          h('g', { clipPath: 'url(#ff-topo-clip)' },
            h('rect', { className: 'ff-sheen-sweep', x: 0, y: 0, width: 46, height: 124, fill: 'url(#ff-topo-sheen)' })
          )
        );
      };

      // Quick-start sample seed for empty compositions (one-click inspiration, undoable).
      var loadStarterSample = function() {
        if (!doc || !doc.groups || !doc.groups.length) return;
        var sampleBank = {
          'Venn Diagram': { title: 'Ocean vs. Desert Ecosystems', lists: [['Coral reefs', 'Saltwater currents'], ['Cacti water storage', 'Extreme night chill'], ['Food webs', 'Adapted predators']] },
          'Story Map': { title: 'The Lighthouse Signal', lists: [['Storm gathers at dusk'], ['Power fails on the headland'], ['Lantern lit by hand in the gale'], ['Freighter steers clear'], ['Dawn reveals calm harbor']] },
          'Claim-Evidence-Reasoning': { title: 'Urban Trees Cool Cities', lists: [['Street canopies reduce heat islands'], ['Shaded asphalt is 12°C cooler', 'Satellite thermal maps confirm drops'], ['Evapotranspiration + shade absorb solar energy']] },
          'Fishbone': { title: 'Why Pollinators Decline', lists: [['Habitat loss', 'Fragmented meadows'], ['Pesticide runoff'], ['Shifting bloom seasons'], ['Parasites & mites']] }
        };
        var bank = sampleBank[doc.scaffold];
        bump(function(d) {
          if (!d.title && bank) d.title = bank.title;
          else if (!d.title) d.title = (ffScaffold(d.scaffold) ? ffScaffold(d.scaffold).name : 'My') + ' Exploration';
          var nid = (typeof d.nextId === 'number' && isFinite(d.nextId) && d.nextId > 0) ? Math.floor(d.nextId) : 1;
          d.groups = (Array.isArray(d.groups) ? d.groups : []).map(function(g, gi) {
            if ((g.items || []).length) return g;
            var seedList = (bank && bank.lists[gi]) ? bank.lists[gi] : ['Key idea ' + (gi + 1) + 'A', 'Key idea ' + (gi + 1) + 'B'];
            var added = seedList.map(function(txt) { var id = 'n' + (nid++); return { id: id, text: txt, note: '' }; });
            return Object.assign({}, g, { items: added });
          });
          d.nextId = nid;
          return d;
        });
        announceToSR(t('stem.freeforms.sr_sample_loaded', 'Starter ideas added — edit or replace any idea to make it yours.'));
      };

      // Import confirm strip — shown (on either screen) only when an organizer
      // handoff is pending AND the student already has content to protect.
      var renderImportStrip = function() {
        if (!pendingImport) return null;
        return h('div', { className: 'mb-3 flex flex-wrap items-center gap-2 bg-amber-950/75 border border-amber-500 rounded-xl p-2.5', role: 'alert' },
          h('div', { className: 'text-xs text-amber-100 flex-1 min-w-0' },
            '🏛️ ' + t('stem.freeforms.import_prompt', 'Import the organizer') + ' "' + String(pendingImport.main || '').slice(0, 60) + '"? ' + t('stem.freeforms.import_replaces', 'This replaces your current composition.')),
          h('button', { type: 'button', className: BTN_HOT, onClick: function() { consumeImport(true); } }, t('stem.freeforms.import_yes', 'Import')),
          h('button', { type: 'button', className: BTN_GHOST, onClick: function() { consumeImport(false); } }, t('stem.freeforms.import_no', 'Keep mine'))
        );
      };

      // ── Picker screen ──
      if (!doc || !doc.scaffold) {
        var visibleScaffolds = pickerCat === 'all' ? FF_SCAFFOLDS : FF_SCAFFOLDS.filter(function(s) { return FORM_FAMILY[s.type] === pickerCat; });
        var hasExistingContent = !!(doc && doc.groups && (Array.isArray(doc.groups) ? doc.groups : []).some(function(g) { return (g.items || []).length; }));
        return h('div', { id: 'allo-free-forms', className: 'p-4 md:p-6' },
          h('div', { className: 'max-w-5xl mx-auto space-y-4' },
            renderImportStrip(),
            // Hero Studio Workbench Header
            h('div', { className: 'ff-hero p-4 md:p-5' },
              h('div', { className: 'flex flex-wrap items-start justify-between gap-3' },
                h('div', { className: 'flex-1 min-w-[220px]' },
                  h('div', { className: 'flex flex-wrap items-center gap-2 mb-1.5' },
                    h('span', { className: 'ff-pill text-[0.6875rem] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-violet-950/90 text-violet-200 border border-violet-500/60' }, '🏛️ ' + t('stem.freeforms.subject_badge', '3D Spatial Studio · Arts & Concept Craft')),
                    h('span', { className: 'ff-pill text-[0.6875rem] font-bold px-2.5 py-0.5 rounded-full bg-slate-800 text-sky-200 border border-slate-600' }, FF_SCAFFOLDS.length + ' ' + t('stem.freeforms.spatial_grammars', 'Spatial Grammars'))
                  ),
                  h('h2', { className: 'text-2xl md:text-3xl font-black text-white tracking-tight mb-1' }, t('stem.freeforms.title', 'Free Forms')),
                  h('p', { className: 'text-sm text-slate-200 leading-relaxed' }, t('stem.freeforms.tagline', 'Build your own World of Forms: pick an archetypal structure, fill it with YOUR ideas, arrange it in 3D, and sculpt what matters.')),
                  h('p', { className: 'text-xs text-slate-300 mt-1' }, t('stem.freeforms.tagline2', 'You are the author here — the AI only coaches, and only when you ask.'))
                ),
                // 3-step studio workflow strip
                h('div', { className: 'ff-surface rounded-xl p-3 text-xs space-y-1.5 min-w-[200px] max-w-xs' },
                  h('div', { className: 'text-[0.6875rem] font-extrabold uppercase tracking-wider text-violet-300' }, t('stem.freeforms.workflow_heading', 'Studio Workflow')),
                  h('div', { className: 'text-slate-200' }, '1. ' + t('stem.freeforms.wf_step1', 'Pick a spatial grammar below')),
                  h('div', { className: 'text-slate-200' }, '2. ' + t('stem.freeforms.wf_step2', 'Author groups, notes & 3D sculptures')),
                  h('div', { className: 'text-slate-200' }, '3. ' + t('stem.freeforms.wf_step3', 'Arrange in 3D & test your recall'))
                )
              ),
              hasExistingContent
                ? h('div', { className: 'mt-3 px-3 py-2 rounded-lg bg-amber-950/60 border border-amber-500/60 text-xs text-amber-200 font-medium' },
                    '✨ ' + t('stem.freeforms.keep_content_hint', 'Your groups and ideas stay — choosing a form just changes the shape of the space.'))
                : null
            ),
            // Form-family filter chips
            h('div', { className: 'flex flex-wrap items-center gap-2', role: 'group', 'aria-label': t('stem.freeforms.filter_forms', 'Filter forms by purpose') },
              FAMILY_TABS.map(function(ft) {
                var active = pickerCat === ft.id;
                return h('button', {
                  key: ft.id, type: 'button', 'aria-pressed': active ? 'true' : 'false',
                  onClick: function() { setPickerCat(ft.id); },
                  className: 'min-h-[38px] px-3 py-1.5 rounded-full text-xs font-bold border transition-colors motion-reduce:transition-none cursor-pointer ' +
                    (active ? 'bg-violet-600 border-violet-300 text-white shadow-sm' : 'bg-slate-900/80 border-slate-600 text-slate-200 hover:bg-slate-800')
                }, ft.label);
              })
            ),
            // Archetype blueprint grid
            h('div', { className: 'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3', role: 'list' },
              visibleScaffolds.map(function(sc) {
                return h('div', { key: sc.type, role: 'listitem', className: 'flex' }, h('button', {
                  type: 'button',
                  className: 'ff-card text-left bg-slate-900/85 border-2 border-slate-700 rounded-2xl p-3.5 min-h-[44px] gap-2.5',
                  onClick: function() { chooseScaffold(sc.type); },
                  'aria-label': sc.name + '. ' + sc.grammar
                },
                  h('div', { className: 'ff-card-svg w-full p-2 flex items-center justify-center' }, renderScaffoldBlueprint(sc.type, 'md')),
                  h('div', { className: 'flex items-center gap-1.5' },
                    h('span', { className: 'text-lg leading-none', 'aria-hidden': 'true' }, sc.icon),
                    h('span', { className: 'font-black text-slate-50 text-sm' }, sc.name)
                  ),
                  h('div', { className: 'text-xs leading-snug text-slate-300 flex-1' }, sc.grammar),
                  h('div', { className: 'flex flex-wrap gap-1 pt-1 border-t border-slate-700/80' },
                    (sc.starters || []).slice(0, 3).map(function(stLabel, si) {
                      return h('span', { key: si, className: 'ff-pill text-[0.625rem] font-semibold px-1.5 py-0.5 rounded bg-slate-800 text-violet-200 border border-slate-600' }, stLabel);
                    })
                  )
                ));
              })
            ),
            h(FreeFormsTopologyCanvas, { React: React, doc: doc, isDark: isDark, isContrast: isContrast, reduceMotion: !!(ctx && ctx.reduceMotion), announceToSR: announceToSR })
          )
        );
      }

      var sc = ffScaffold(doc.scaffold) || FF_SCAFFOLDS[FF_SCAFFOLDS.length - 1];
      var selected = selectedId ? findItem(selectedId) : null;

      // ── Builder screen ──
      var inChallenge = !!challenge;
      var placedCount = Object.keys(placed).length;
      return h('div', { id: 'allo-free-forms', className: 'p-3 md:p-4', onKeyDown: onRootKeyDown },
        renderImportStrip(),
        // Studio Workbench Header
        h('div', { className: 'ff-hero p-3 md:p-3.5 mb-3 space-y-2.5' },
          h('div', { className: 'flex flex-wrap items-center gap-2.5' },
            !inChallenge ? h('button', { type: 'button', className: BTN_GHOST, onClick: backToPicker, 'aria-label': t('stem.freeforms.change_form', 'Change form') }, '← ' + t('stem.freeforms.forms', 'Forms')) : null,
            h('div', { className: 'ff-card-svg p-1 shrink-0 hidden sm:block' }, renderScaffoldBlueprint(sc.type, 'sm')),
            h('div', { className: 'flex-1 min-w-[160px]' },
              h('div', { className: 'flex flex-wrap items-center gap-2' },
                h('h2', { className: 'text-base md:text-lg font-black text-white m-0' }, (inChallenge ? '🎯 ' : sc.icon + ' ') + (inChallenge ? t('stem.freeforms.recall_title', 'Recall: rebuild your world') : sc.name)),
                h('span', { className: 'ff-pill text-[0.6875rem] font-bold px-2 py-0.5 rounded-full ' + (inChallenge ? 'bg-amber-950 text-amber-200 border border-amber-500' : 'bg-violet-950 text-violet-200 border border-violet-500/70') },
                  inChallenge ? t('stem.freeforms.recall_badge', 'Recall Mode') : t('stem.freeforms.studio_badge', '3D Form Studio'))
              ),
              !inChallenge ? h('p', { className: 'text-xs text-slate-300 mt-0.5 mb-0' }, sc.grammar) : null
            ),
            !inChallenge ? h('div', { className: 'flex flex-wrap items-center gap-1.5', 'aria-label': t('stem.freeforms.metrics_aria', 'Composition metrics') },
              h('span', { className: 'ff-pill text-xs font-bold text-slate-100 bg-slate-800 border border-slate-600 rounded-full px-2.5 py-1' }, stats.groups + ' ' + t('stem.freeforms.groups', 'groups')),
              h('span', { className: 'ff-pill text-xs font-bold text-sky-200 bg-slate-800 border border-slate-600 rounded-full px-2.5 py-1' }, stats.items + ' ' + t('stem.freeforms.ideas', 'ideas')),
              stats.sculpted > 0 ? h('span', { className: 'ff-pill text-xs font-bold text-amber-200 bg-slate-800 border border-amber-500/70 rounded-full px-2.5 py-1' }, '🗿 ' + stats.sculpted + ' ' + t('stem.freeforms.sculpted', 'sculpted')) : null
            ) : null
          ),
          // Action toolbar row
          h('div', { className: 'flex flex-wrap items-center gap-2 pt-2 border-t border-slate-700/80' },
            !inChallenge ? h('button', { type: 'button', className: BTN_GHOST, onClick: doUndo, disabled: !undoRef.current.length, 'aria-label': t('stem.freeforms.undo_tip', 'Undo the last change (Ctrl+Z)'), title: t('stem.freeforms.undo_tip', 'Undo the last change (Ctrl+Z)') }, '↩ ' + t('stem.freeforms.undo', 'Undo')) : null,
            (modulesReady && !modulesFailed) ? h('button', { type: 'button', className: BTN_GHOST, onClick: doSnapshot, title: t('stem.freeforms.snapshot_tip', 'Save a picture of your 3D world') }, '📷 ' + t('stem.freeforms.snapshot', 'Snapshot')) : null,
            !inChallenge ? h('button', { type: 'button', className: BTN_GHOST, onClick: doCopyOutline, title: t('stem.freeforms.copy_outline_tip', 'Copy your composition outline as Markdown') }, copiedOutline ? '✓ ' + copiedOutline : '📋 ' + t('stem.freeforms.copy_outline', 'Copy outline')) : null,
            !inChallenge ? h('button', { type: 'button', className: BTN_GHOST, onClick: doPrint, title: t('stem.freeforms.print_tip', 'Download a printable one-pager (snapshot + your ideas + coach feedback)') }, '🖨 ' + t('stem.freeforms.print', 'One-pager')) : null,
            (!inChallenge && doc.arrangement) ? h('button', { type: 'button', className: BTN_GHOST, onClick: resetArrangement }, '↺ ' + t('stem.freeforms.reset_arrangement', 'Reset arrangement')) : null,
            !inChallenge ? h('button', { type: 'button', className: BTN_GHOST, onClick: startChallenge, disabled: !recallEligible,
              title: recallEligible ? t('stem.freeforms.recall_tip', 'Your ideas fall into a tray — put them back from memory') : t('stem.freeforms.recall_needs_more', 'Add at least 4 ideas across 2 groups first') },
              '🎯 ' + t('stem.freeforms.recall', 'Test yourself')) : null,
            !inChallenge ? h('button', { type: 'button', className: BTN_HOT + ' ml-auto', 'data-ff-assess': 'true', onClick: doAssess, disabled: assessBusy || stats.items < 3, 'aria-busy': assessBusy ? 'true' : 'false',
              title: stats.items < 3 ? t('stem.freeforms.assess_needs_items', 'Add at least 3 ideas first') : t('stem.freeforms.assess_tip', 'Ask the AI coach to look at your whole composition') },
              (assessBusy ? '… ' : '\u{1F9E0} ') + t('stem.freeforms.assess', 'Assess my composition') + (hasAI ? '' : ' (Offline)')) : null
          )
        ),
        // split: sidebar + 3D stage
        h('div', { className: 'ff-split flex gap-3 items-stretch' },
          // ── recall panel (challenge) OR authoring sidebar (the accessible source of truth) ──
          inChallenge ? h('div', { className: 'ff-sidebar w-80 shrink-0 bg-slate-900/90 border border-amber-500 rounded-2xl p-3.5 overflow-y-auto', style: { maxHeight: '72vh' } },
            h('div', { className: 'text-sm font-black text-amber-200 mb-2' }, '🎯 ' + t('stem.freeforms.recall_heading', 'Rebuild it from memory')),
            h('p', { className: 'text-xs text-slate-200 leading-relaxed mb-3' },
              t('stem.freeforms.recall_instructions', 'Every idea fell out of its place into the tray at the bottom. Select an idea in the space, then use the group chips (or the [ and ] keys) to send it home. Nothing is saved during the game.')),
            h('div', { className: 'text-xs font-bold text-slate-100 bg-slate-800 border border-slate-600 rounded-full px-3 py-1.5 inline-block mb-3', role: 'status' },
              placedCount + '/' + challenge.targets.length + ' ' + t('stem.freeforms.recall_placed', 'placed')),
            checked ? h('div', { className: 'text-sm font-black rounded-xl px-3 py-2 mb-3 ' + (checked.complete ? 'bg-emerald-900/75 text-emerald-100 border border-emerald-500' : 'bg-slate-800 text-slate-100 border border-slate-500'), role: 'status' },
              (checked.complete ? '🎉 ' : '') + checked.correct + '/' + checked.total + ' ' + t('stem.freeforms.recall_correct', 'correct') +
              (checked.complete ? ' — ' + t('stem.freeforms.recall_complete', 'you rebuilt your whole world!') : '')) : null,
            h('div', { className: 'flex flex-wrap gap-1.5 mb-2' },
              h('button', { type: 'button', className: BTN_HOT, onClick: checkChallenge, disabled: !placedCount }, '✓ ' + t('stem.freeforms.recall_check', 'Check')),
              h('button', { type: 'button', className: BTN_GHOST, onClick: retryChallenge }, '↺ ' + t('stem.freeforms.recall_retry', 'Retry')),
              h('button', { type: 'button', className: BTN_GHOST, onClick: exitChallenge }, t('stem.freeforms.recall_exit', 'Exit'))
            ),
            (hasAI && checked && !checked.complete && selectedId && challenge.answerKey[selectedId] && checked.results && checked.results[selectedId] !== 'correct')
              ? h('button', { type: 'button', className: BTN_GHOST + ' w-full mb-1', onClick: doHint, disabled: hintBusy, 'aria-busy': hintBusy ? 'true' : 'false' },
                  (hintBusy ? '… ' : '💡 ') + t('stem.freeforms.recall_hint', 'Hint for the selected idea')) : null,
            h('div', { 'aria-live': 'polite' },
              hintText ? h('p', { className: 'text-xs text-amber-100 bg-amber-950/75 border border-amber-600 rounded-lg p-2.5 leading-snug' }, '💡 ' + hintText) : null),
            // recall history — persisted attempts + which ideas are still settling
            (doc.recallLog && doc.recallLog.length) ? h('div', { className: 'mt-3 pt-2 border-t border-slate-700' },
              h('div', { className: 'text-xs font-bold text-slate-200 mb-1.5' }, '📈 ' + t('stem.freeforms.recall_history', 'Recall history')),
              h('ul', { className: 'space-y-1' }, doc.recallLog.slice().reverse().slice(0, 5).map(function(r, i) {
                return h('li', { key: i, className: 'text-xs text-slate-300 leading-snug' },
                  r.correct + '/' + r.total + (r.missed && r.missed.length ? ' — ' + t('stem.freeforms.recall_still_learning', 'still learning:') + ' ' + r.missed.slice(0, 4).join(', ') : ' 🎉'));
              }))) : null
          )
          : h('div', { className: 'ff-sidebar w-80 shrink-0 bg-slate-900/90 border border-slate-700 rounded-2xl p-3.5 overflow-y-auto space-y-3', style: { maxHeight: '72vh' } },
            // Live spatial topology minimap card
            h('div', { className: 'ff-surface rounded-xl p-2' },
              h('div', { className: 'flex items-center justify-between text-[0.6875rem] font-bold text-slate-300 mb-1.5 px-1' },
                h('span', null, '🧭 ' + t('stem.freeforms.blueprint_map', 'Live Form Blueprint')),
                h('span', { className: 'text-violet-300' }, stats.notes ? stats.notes + ' ' + t('stem.freeforms.notes_count', 'notes') : sc.name)
              ),
              renderLiveTopologySvg(doc)
            ),
            h('div', null,
              h('label', { className: 'block text-xs font-bold text-slate-200 mb-1', htmlFor: 'ff-title' }, t('stem.freeforms.composition_title', 'Composition title')),
              h('input', {
                id: 'ff-title', key: 'title-' + rev, defaultValue: doc.title || '',
                placeholder: t('stem.freeforms.title_placeholder', 'What is this world about?'),
                className: 'w-full bg-slate-800 border border-slate-500 rounded-lg px-2.5 py-2 text-sm text-slate-50',
                onBlur: function(e) { if (e.target.value !== doc.title) setTitle(e.target.value); }
              })
            ),
            stats.items === 0 ? h('div', { className: 'rounded-xl bg-violet-950/60 border border-violet-500/60 p-2.5 flex items-center justify-between gap-2' },
              h('span', { className: 'text-xs text-violet-100 leading-snug' }, t('stem.freeforms.empty_prompt', 'Want to see the 3D form populated first?')),
              h('button', { type: 'button', className: BTN_HOT + ' shrink-0', onClick: loadStarterSample }, '✨ ' + t('stem.freeforms.try_sample', 'Seed sample'))
            ) : null,
            (Array.isArray(doc.groups) ? doc.groups : []).map(function(g, gi) {
              var accent = GROUP_ACCENTS[gi % GROUP_ACCENTS.length];
              return h('div', {
                key: g.id + '-' + rev,
                className: 'bg-slate-800/75 border border-slate-700 rounded-xl p-2.5',
                style: { borderLeft: '4px solid ' + accent }
              },
                h('div', { className: 'flex items-center gap-1.5 mb-1.5' },
                  h('input', {
                    defaultValue: g.title, 'aria-label': t('stem.freeforms.group_name', 'Group name'),
                    className: 'flex-1 min-w-0 bg-transparent border border-transparent focus:border-slate-500 rounded px-1.5 py-1 text-sm font-black text-white',
                    onBlur: function(e) { var v = e.target.value.trim(); if (v && v !== g.title) renameGroup(g.id, v); }
                  }),
                  h('span', { className: 'ff-pill text-[0.6875rem] font-bold px-2 py-0.5 rounded-full bg-slate-900 text-slate-200 border border-slate-600' }, (g.items || []).length),
                  h('button', { type: 'button', className: 'min-h-[40px] min-w-[40px] rounded-lg text-slate-300 hover:text-rose-300 hover:bg-slate-700', 'aria-label': t('stem.freeforms.delete_group', 'Delete group') + ' ' + g.title, onClick: function() { deleteGroup(g.id); } }, '\u{1F5D1}️')
                ),
                (g.items || []).map(function(it) {
                  var isSel = selectedId === it.id;
                  var hasArt = !!(doc.nodeArt && doc.nodeArt[it.id]);
                  return h('div', { key: it.id, className: 'flex items-center gap-1 mb-1 rounded-lg px-0.5 ' + (isSel ? 'bg-violet-900/55 ring-1 ring-violet-400' : 'hover:bg-slate-700/40') },
                    h('button', { type: 'button',
                      className: 'min-h-[40px] min-w-[34px] text-xs rounded-md', 'aria-pressed': isSel ? 'true' : 'false',
                      'aria-label': (isSel ? t('stem.freeforms.selected', 'Selected') + ': ' : t('stem.freeforms.select_idea', 'Select idea') + ': ') + it.text,
                      style: { color: hasArt ? '#fbbf24' : accent },
                      onClick: function() { setSelectedId(isSel ? null : it.id); setSelPart(0); setSculptText(''); }
                    }, hasArt ? '\u{1F5FF}' : '●'),
                    h('input', {
                      defaultValue: it.text, 'aria-label': t('stem.freeforms.idea_text', 'Idea text'),
                      className: 'flex-1 min-w-0 bg-transparent border border-transparent focus:border-slate-500 rounded px-1 py-1 text-sm text-slate-100',
                      onBlur: function(e) { var v = e.target.value.trim(); if (v && v !== it.text) editItem(g.id, it.id, { text: v }); }
                    }),
                    h('button', { type: 'button', className: 'min-h-[40px] min-w-[36px] rounded-lg text-slate-300 hover:text-rose-300 hover:bg-slate-700 text-xs', 'aria-label': t('stem.freeforms.delete_idea', 'Delete idea') + ' ' + it.text, onClick: function() { deleteItem(g.id, it.id); } }, '✕')
                  );
                }),
                h('form', {
                  className: 'flex gap-1.5 mt-1.5',
                  onSubmit: function(e) { e.preventDefault(); var inp = e.target.elements['ff-add-' + g.id]; if (inp) { addItem(g.id, inp.value); inp.value = ''; } }
                },
                  h('input', { name: 'ff-add-' + g.id, placeholder: t('stem.freeforms.add_idea_placeholder', 'Add an idea…'), 'aria-label': t('stem.freeforms.add_idea_to', 'Add an idea to') + ' ' + g.title, className: 'flex-1 min-w-0 bg-slate-900 border border-slate-500 rounded-lg px-2.5 py-1.5 text-sm text-slate-100' }),
                  h('button', { type: 'submit', className: BTN_GHOST, 'aria-label': t('stem.freeforms.add_idea_to', 'Add an idea to') + ' ' + g.title }, '+')
                )
              );
            }),
            h('button', { type: 'button', className: BTN_GHOST + ' w-full', onClick: addGroup }, '+ ' + t('stem.freeforms.add_group', 'Add a group')),
            (function () {
              var allItems = [];
              (Array.isArray(doc.groups) ? doc.groups : []).forEach(function (g) {
                (g.items || []).forEach(function (it) { allItems.push({ id: it.id, text: it.text, group: g.title }); });
              });
              if (allItems.length < 2) return null;
              var itemMap = {};
              allItems.forEach(function (x) { itemMap[x.id] = x; });
              var curLinks = Array.isArray(doc.links) ? doc.links : [];
              return h('details', { 'data-freeforms-links': 'true', className: 'bg-slate-800/75 border border-slate-700 rounded-xl p-2.5' },
                h('summary', { className: 'cursor-pointer text-xs font-black text-amber-200 list-none flex items-center justify-between py-1' },
                  h('span', null, '🔗 Cross-Group Links (' + curLinks.length + ')'),
                  h('span', { className: 'text-slate-300' }, '▾')),
                h('div', { className: 'mt-2 space-y-2' },
                  h('form', {
                    className: 'space-y-1.5',
                    onSubmit: function (e) {
                      e.preventDefault();
                      var f = e.target.elements['ff-link-from'] && e.target.elements['ff-link-from'].value;
                      var t2 = e.target.elements['ff-link-to'] && e.target.elements['ff-link-to'].value;
                      var lbl = e.target.elements['ff-link-label'] && e.target.elements['ff-link-label'].value;
                      if (!f || !t2 || f === t2) return;
                      setDoc(function (d) { return ffAddLink(d, f, t2, lbl); });
                      if (e.target.elements['ff-link-label']) e.target.elements['ff-link-label'].value = '';
                      announceToSR('Cross-group link added.');
                    }
                  },
                    h('label', { htmlFor: 'ff-link-from', className: 'block text-[0.6875rem] font-bold text-slate-300' }, 'From idea'),
                    h('select', { id: 'ff-link-from', name: 'ff-link-from', defaultValue: allItems[0].id, className: 'w-full bg-slate-900 border border-slate-600 rounded-lg px-2 py-1.5 text-xs text-slate-100' },
                      allItems.map(function (it) { return h('option', { key: 'lf-' + it.id, value: it.id }, it.text + ' (' + it.group + ')'); })),
                    h('label', { htmlFor: 'ff-link-to', className: 'block text-[0.6875rem] font-bold text-slate-300' }, 'To idea'),
                    h('select', { id: 'ff-link-to', name: 'ff-link-to', defaultValue: allItems[1].id, className: 'w-full bg-slate-900 border border-slate-600 rounded-lg px-2 py-1.5 text-xs text-slate-100' },
                      allItems.map(function (it) { return h('option', { key: 'lt-' + it.id, value: it.id }, it.text + ' (' + it.group + ')'); })),
                    h('label', { htmlFor: 'ff-link-label', className: 'block text-[0.6875rem] font-bold text-slate-300' }, 'Relationship'),
                    h('input', { id: 'ff-link-label', name: 'ff-link-label', type: 'text', maxLength: 60, placeholder: 'depends on / causes / contrasts with', className: 'w-full bg-slate-900 border border-slate-600 rounded-lg px-2 py-1.5 text-xs text-slate-100' }),
                    h('button', { type: 'submit', className: BTN_GHOST + ' w-full' }, '+ Add connection')
                  ),
                  curLinks.length > 0 && h('ul', { className: 'space-y-1 text-xs text-slate-200' },
                    curLinks.map(function (lk) {
                      var a = itemMap[lk.from], b = itemMap[lk.to];
                      if (!a || !b) return null;
                      return h('li', { key: lk.id, className: 'flex items-center justify-between gap-1 bg-slate-900/70 border border-slate-700 rounded-lg px-2 py-1' },
                        h('span', { className: 'truncate' }, a.text + ' —[' + lk.label + ']→ ' + b.text),
                        h('button', { type: 'button', className: 'text-rose-300 font-bold px-1.5', onClick: function () { setDoc(function (d) { return ffRemoveLink(d, lk.id); }); } }, '✕'));
                    }))
                )
              );
            })(),
            // selected-idea detail: note + sculpt
            selected ? h('div', { className: 'bg-violet-950/65 border border-violet-500 rounded-xl p-3 space-y-2' },
              h('div', { className: 'flex items-center justify-between gap-2' },
                h('div', { className: 'text-xs font-black text-violet-100 truncate' }, '✦ ' + selected.item.text),
                h('span', { className: 'ff-pill text-[0.625rem] font-bold px-2 py-0.5 rounded-full bg-violet-900 text-violet-100 border border-violet-500/60 shrink-0' }, selected.group.title)
              ),
              h('label', { className: 'block text-xs font-bold text-slate-200', htmlFor: 'ff-note' }, t('stem.freeforms.note_label', 'Note to self (shows in 3D)')),
              h('textarea', {
                id: 'ff-note', key: 'note-' + selected.item.id + '-' + rev, defaultValue: selected.item.note || '', rows: 2,
                placeholder: t('stem.freeforms.note_placeholder', 'Why does this idea live here?'),
                className: 'w-full bg-slate-900 border border-slate-500 rounded-lg px-2.5 py-1.5 text-xs text-slate-100',
                onBlur: function(e) { if (e.target.value !== (selected.item.note || '')) editItem(selected.group.id, selected.item.id, { note: e.target.value }); }
              }),
              // ── Shape studio — sculpt by hand (no AI needed), from a preset,
              // or by description. All three paths emit the same Prim3D recipe.
              (function() {
                var P3D = window.AlloModules && window.AlloModules.Prim3D;
                if (!prim3dReady || !P3D) {
                  return h('div', { className: 'text-xs text-slate-300', role: 'status' }, t('stem.freeforms.studio_loading', 'Loading the shape studio…'));
                }
                var recipe = currentRecipe();
                var norm = recipe ? P3D.normalizeRecipe(recipe) : null;
                var parts = (norm && norm.parts) || [];
                var pi = Math.min(selPart, Math.max(0, parts.length - 1));
                var SHAPE_ICONS = { box: '📦', sphere: '⚪', cylinder: '🛢', cone: '🔺', torus: '🍩' };
                var mini = 'min-h-[40px] min-w-[40px] rounded-lg border border-slate-500 bg-slate-900 text-slate-100 text-xs font-bold hover:bg-slate-700 cursor-pointer';
                var nudge = function(field, axis, delta, label) {
                  return h('button', { type: 'button', key: field + axis + delta, className: mini, 'aria-label': label, title: label,
                    onClick: function() { doPartOp(function(P, r) { return P.nudgePart(r, pi, field, axis, delta); }); } }, label.split(' ')[0]);
                };
                return h('details', { 'data-freeforms-shape-studio': 'true', className: 'pt-2 border-t border-violet-700/60' },
                  h('summary', { className: 'cursor-pointer select-none flex items-center justify-between text-xs font-bold text-slate-200 list-none py-1' },
                    h('span', null, '🗿 ' + t('stem.freeforms.studio_label', 'Shape studio')),
                    h('span', { className: 'flex items-center gap-2' },
                      parts.length ? h('span', { className: 'text-[0.6875rem] text-amber-200 font-bold' }, parts.length + ' ' + t('stem.freeforms.parts_count', 'parts')) : null,
                      h('span', { className: 'text-slate-300' }, '▾')
                    )
                  ),
                  h('div', { className: 'mt-2 space-y-1.5' },
                    // preset shelf — zero-AI quick starts (same recipes the AI emits)
                    !parts.length ? h('div', { className: 'flex flex-wrap gap-1', role: 'group', 'aria-label': t('stem.freeforms.studio_presets', 'Preset shapes') },
                      (P3D.PRESETS || []).slice(0, 8).map(function(ps) {
                        return h('button', { type: 'button', key: ps.id, className: mini, title: ps.label, 'aria-label': t('stem.freeforms.studio_place_preset', 'Place preset') + ' ' + ps.label,
                          onClick: function() { var r = P3D.getPreset(ps.id); if (r) { setSelPart(0); applyRecipe(selected.item.id, r, t('stem.freeforms.sr_sculpted', 'Sculpture placed')); } } }, ps.emoji);
                      })) : null,
                    // add-a-part row — the hand-building entry point
                    h('div', { className: 'flex flex-wrap gap-1 items-center', role: 'group', 'aria-label': t('stem.freeforms.studio_add_part', 'Add a part') },
                      h('span', { className: 'text-xs text-slate-300 font-bold px-1' }, '+'),
                      (P3D.SHAPES || []).map(function(shp) {
                        return h('button', { type: 'button', key: shp, className: mini, title: t('stem.freeforms.studio_add', 'Add') + ' ' + shp, 'aria-label': t('stem.freeforms.studio_add', 'Add') + ' ' + shp,
                          onClick: function() { doPartOp(function(P, r) { var n2 = P.addPart(r, shp); return n2; }); setSelPart(parts.length); } }, SHAPE_ICONS[shp] || shp);
                      })),
                    // part list + per-part controls (only when something exists)
                    parts.length ? h('div', { className: 'space-y-1.5' },
                      h('div', { className: 'flex flex-wrap gap-1', role: 'group', 'aria-label': t('stem.freeforms.studio_parts', 'Parts') },
                        parts.map(function(p, i) {
                          return h('button', { type: 'button', key: i, className: mini + (i === pi ? ' ring-2 ring-violet-400' : ''), 'aria-pressed': i === pi ? 'true' : 'false',
                            'aria-label': t('stem.freeforms.studio_part', 'Part') + ' ' + (i + 1) + ': ' + p.shape,
                            style: { borderBottom: '3px solid ' + p.color },
                            onClick: function() { setSelPart(i); } }, SHAPE_ICONS[p.shape] || p.shape);
                        })),
                      h('div', { className: 'grid grid-cols-6 gap-1', role: 'group', 'aria-label': t('stem.freeforms.studio_move', 'Move the selected part') },
                        nudge('position', 0, -0.08, '◀ ' + t('stem.freeforms.studio_left', 'Left')),
                        nudge('position', 0, 0.08, '▶ ' + t('stem.freeforms.studio_right', 'Right')),
                        nudge('position', 1, 0.08, '⬆ ' + t('stem.freeforms.studio_up', 'Up')),
                        nudge('position', 1, -0.08, '⬇ ' + t('stem.freeforms.studio_down', 'Down')),
                        nudge('position', 2, 0.08, '↗ ' + t('stem.freeforms.studio_closer', 'Closer')),
                        nudge('position', 2, -0.08, '↙ ' + t('stem.freeforms.studio_farther', 'Farther'))
                      ),
                      h('div', { className: 'grid grid-cols-6 gap-1', role: 'group', 'aria-label': t('stem.freeforms.studio_shape_tools', 'Shape tools') },
                        h('button', { type: 'button', className: mini, title: t('stem.freeforms.studio_bigger', 'Bigger'), 'aria-label': t('stem.freeforms.studio_bigger', 'Bigger'), onClick: function() { doPartOp(function(P, r) { return P.scalePart(r, pi, 1.25); }); } }, '➕'),
                        h('button', { type: 'button', className: mini, title: t('stem.freeforms.studio_smaller', 'Smaller'), 'aria-label': t('stem.freeforms.studio_smaller', 'Smaller'), onClick: function() { doPartOp(function(P, r) { return P.scalePart(r, pi, 0.8); }); } }, '➖'),
                        h('button', { type: 'button', className: mini, title: t('stem.freeforms.studio_spin', 'Spin'), 'aria-label': t('stem.freeforms.studio_spin', 'Spin'), onClick: function() { doPartOp(function(P, r) { return P.nudgePart(r, pi, 'rotation', 1, 30); }); } }, '🔄'),
                        h('button', { type: 'button', className: mini, title: t('stem.freeforms.studio_recolor', 'Change color'), 'aria-label': t('stem.freeforms.studio_recolor', 'Change color'), onClick: function() { doPartOp(function(P, r) { return P.recolorPart(r, pi); }); } }, '🎨'),
                        h('button', { type: 'button', className: mini, title: t('stem.freeforms.studio_duplicate', 'Duplicate'), 'aria-label': t('stem.freeforms.studio_duplicate', 'Duplicate'), onClick: function() { doPartOp(function(P, r) { return P.duplicatePart(r, pi); }); } }, '⧉'),
                        h('button', { type: 'button', className: mini, title: t('stem.freeforms.studio_remove_part', 'Remove part'), 'aria-label': t('stem.freeforms.studio_remove_part', 'Remove part'), onClick: function() { doPartOp(function(P, r) { return P.removePart(r, pi); }); setSelPart(Math.max(0, pi - 1)); } }, '✕')
                      )
                    ) : null,
                    // AI describe row — optional, same recipe format
                    hasAI ? h('div', { className: 'flex gap-1.5 pt-1' },
                      h('input', { id: 'ff-sculpt', value: sculptText, onChange: function(e) { setSculptText(e.target.value); }, placeholder: t('stem.freeforms.sculpt_label', 'Or describe it…') + ' ' + selected.item.text, 'aria-label': t('stem.freeforms.sculpt_label', 'Or describe it…'), className: 'flex-1 min-w-0 bg-slate-900 border border-slate-500 rounded-lg px-2 py-1.5 text-xs text-slate-100' }),
                      h('button', { type: 'button', className: BTN_HOT, onClick: doSculpt, disabled: sculptBusy, 'aria-busy': sculptBusy ? 'true' : 'false' }, sculptBusy ? '…' : '✨ ' + t('stem.freeforms.sculpt', 'Sculpt'))
                    ) : null,
                    parts.length ? h('button', { type: 'button', className: BTN_GHOST + ' w-full', onClick: doClearArt }, t('stem.freeforms.clear_art', 'Remove sculpture')) : null
                  )
                );
              })()
            ) : null
          ),
          // ── 3D stage (cg3d owns its own a11y spine + WebGL fallback) ──
          h('div', { className: 'ff-stage ff-stage-bg flex-1 min-w-0 relative border border-slate-600 rounded-2xl overflow-hidden', style: { minHeight: '540px', maxHeight: '72vh' } },
            (!modulesReady && !modulesFailed) ? h('div', { className: 'absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-slate-200 text-sm text-center', role: 'status' },
              h('div', { className: 'ff-card-svg p-3' }, renderScaffoldBlueprint(sc.type, 'md')),
              h('div', { className: 'font-bold text-slate-100' }, '\u{1F9ED} ' + t('stem.freeforms.loading_3d', 'Loading the 3D space…'))
            ) : null,
            modulesFailed ? h('div', { className: 'absolute inset-0 flex flex-col items-center justify-center gap-3 text-center p-6 text-slate-200 text-sm', role: 'status' },
              h('div', { className: 'max-w-xs w-full' }, renderLiveTopologySvg(doc)),
              h('div', { className: 'max-w-md' }, '⚠️ ' + t('stem.freeforms.no_3d', 'The 3D space could not load here — your builder panel still works, and everything you write is saved.'))
            ) : null,
            h('div', { ref: hostRef, className: 'absolute inset-0' })
          )
        ),
        // hint line
        h('div', { className: 'mt-2.5 px-3 py-2 rounded-xl bg-slate-900/75 border border-slate-700/80 text-xs text-slate-300 flex flex-wrap items-center gap-x-4 gap-y-1' },
          h('span', null, '🖱️ ' + t('stem.freeforms.stage_hint', 'In the space: drag an idea to place it · drag the background to orbit · scroll to zoom · [ and ] move a selected idea between groups.'))
        ),
        h(FreeFormsTopologyCanvas, { React: React, doc: doc, isDark: isDark, isContrast: isContrast, reduceMotion: !!(ctx && ctx.reduceMotion), announceToSR: announceToSR }),
        // assessment cards (hidden during recall so the coach can't spoil answers)
        (!inChallenge && doc.assessment) ? h('div', { className: 'mt-3 space-y-2', 'aria-label': t('stem.freeforms.coach_heading', 'Coaching feedback') },
          h('div', { className: 'flex flex-wrap items-center justify-between gap-2 px-1' },
            h('span', { className: 'text-xs font-black text-slate-200 uppercase tracking-wide' }, '🧠 ' + t('stem.freeforms.coach_heading', 'Coaching feedback')),
            h('button', {
              type: 'button', className: BTN_GHOST, 'aria-pressed': speakingCoach ? 'true' : 'false',
              onClick: toggleCoachSpeech
            }, speakingCoach ? '⏹ ' + t('stem.freeforms.stop_listen', 'Stop') : '🔊 ' + t('stem.freeforms.listen_coach', 'Listen to coach'))
          ),
          h('div', { className: 'grid md:grid-cols-3 gap-3' },
            [['strengths', '\u{1F4AA}', t('stem.freeforms.strengths', 'What is working'), '#34d399'],
             ['questions', '\u{1F914}', t('stem.freeforms.questions', 'Questions to consider'), '#fbbf24'],
             ['suggestions', '\u{1F331}', t('stem.freeforms.suggestions', 'Next build steps'), '#a78bfa']].map(function(cfg) {
              var list = doc.assessment[cfg[0]] || [];
              if (!list.length) return null;
              return h('div', { key: cfg[0], className: 'ff-surface rounded-2xl p-3.5', style: { borderTop: '3px solid ' + cfg[3] } },
                h('div', { className: 'text-xs font-black text-white mb-2' }, cfg[1] + ' ' + cfg[2]),
                h('ul', { className: 'space-y-1.5 pl-4 list-disc' }, list.map(function(s, i) { return h('li', { key: i, className: 'text-xs text-slate-200 leading-relaxed' }, s); }))
              );
            })
          )
        ) : null
      );

      })();
    }
  });
})();
