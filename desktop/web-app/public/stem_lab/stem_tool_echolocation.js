// ── Reduced motion CSS (WCAG 2.3.3) — shared across all STEAM Lab tools ──
(function() {
  if (typeof document === 'undefined') return;
  if (document.getElementById('allo-stem-motion-reduce-css')) return;
  var st = document.createElement('style');
  st.id = 'allo-stem-motion-reduce-css';
  st.textContent = '@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; } }';
  if (document.head) document.head.appendChild(st);
})();

// ── Windows High Contrast / forced-colors parity (WCAG 1.4.11 / 2.4.7) ──
(function() {
  if (typeof document === 'undefined' || !document.head || document.getElementById('allo-echolocation-forced-colors-css')) return;
  var st = document.createElement('style');
  st.id = 'allo-echolocation-forced-colors-css';
  var scopes = ['[data-stem-tool-shell="echolocation"]', '.echo-root', '.echo-canvas-shell', '.echo-hero-deck'];
  var S = function(sub) { return scopes.map(function(sc) { return sub ? (sc + ' ' + sub) : sc; }).join(', '); };
  var focusSel = scopes.map(function(sc) {
    return sc + ' :is(button,input,select,textarea,summary,a[href],[role="tab"],[role="button"],[role="slider"],[tabindex]:not([tabindex="-1"])):focus-visible, ' + sc + ':focus-visible';
  }).join(', ');
  var activeSel = scopes.map(function(sc) {
    return sc + ' :is(button[aria-pressed="true"],[role="button"][aria-pressed="true"],[role="tab"][aria-selected="true"],[aria-selected="true"],[aria-current="page"],[aria-current="true"],[aria-checked="true"],[data-active="true"])';
  }).join(', ');
  st.textContent = [
    '@media (forced-colors: active) {',
    '  ' + S('') + ' { forced-color-adjust: auto; background: Canvas !important; color: CanvasText !important; border-color: CanvasText !important; }',
    '  ' + S(':is(h1,h2,h3,h4)') + ' { color: CanvasText !important; -webkit-text-fill-color: CanvasText !important; }',
    '  ' + S(':is(section,article,details,[role="region"],[role="dialog"],[role="tabpanel"],[role="alert"],[role="status"],table,th,td)') + ' { forced-color-adjust: auto; border: 1px solid CanvasText !important; background: Canvas !important; color: CanvasText !important; box-shadow: none !important; }',
    '  ' + S(':is(button,[role="button"],[role="tab"],summary,a[href])') + ' { forced-color-adjust: auto; border: 1px solid ButtonText !important; background: ButtonFace !important; color: ButtonText !important; box-shadow: none !important; }',
    '  ' + S(':is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),select,textarea)') + ' { forced-color-adjust: auto; border: 1px solid ButtonText !important; background: Field !important; color: FieldText !important; }',
    '  ' + S(':is(input[type="checkbox"],input[type="radio"],input[type="range"])') + ' { forced-color-adjust: auto; accent-color: Highlight; }',
    '  ' + S(':is(button:disabled,input:disabled,select:disabled,textarea:disabled,[aria-disabled="true"])') + ' { border-color: GrayText !important; color: GrayText !important; }',
    '  ' + S(':is(canvas,svg:not([aria-hidden="true"]))') + ' { forced-color-adjust: auto; border: 1px solid CanvasText !important; }',
    '  ' + focusSel + ' { outline: 3px solid Highlight !important; outline-offset: 2px !important; box-shadow: none !important; }',
    '  ' + activeSel + ' { forced-color-adjust: none !important; background: Highlight !important; color: HighlightText !important; border: 2px solid Highlight !important; outline: 2px solid Highlight !important; outline-offset: 1px !important; }',
    '  ' + activeSel + ' * { forced-color-adjust: none !important; color: HighlightText !important; }',
    '}'
  ].join('\n');
  document.head.appendChild(st);
})();

// ═══════════════════════════════════════════
// stem_tool_echolocation.js — Bat Echolocation & Sound Physics Lab
// See the world through sound: sonar vision, wave physics, Doppler effect,
// bat biology, and acoustic ecology. Canvas-based interactive simulations.
// ═══════════════════════════════════════════

// ═══ Defensive StemLab guard ═══
if (typeof window !== 'undefined') {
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
}
// ═══ End Guard ═══

if (typeof window !== 'undefined' && window.StemLab && !(window.StemLab.isRegistered && window.StemLab.isRegistered('echolocation'))) {

(function() {
  'use strict';
  // ── Accessibility live region (WCAG 4.1.3) ──
  (function() {
    if (typeof document === 'undefined' || !document.body || document.getElementById('allo-live-echolocation')) return;
    var lr = document.createElement('div');
    lr.id = 'allo-live-echolocation';
    lr.setAttribute('aria-live', 'polite');
    lr.setAttribute('aria-atomic', 'true');
    lr.setAttribute('role', 'status');
    lr.className = 'sr-only';
    lr.style.cssText = 'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);border:0';
    document.body.appendChild(lr);
  })();

  (function() {
    if (typeof document === 'undefined' || !document.head || document.getElementById('allo-echolocation-polish-css')) return;
    var st = document.createElement('style');
    st.id = 'allo-echolocation-polish-css';
    st.textContent = [
      '.echo-focus-grid{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(220px,.8fr);gap:12px}',
      '.echo-metric-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,7rem),1fr));gap:8px}.echo-metric-grid>*,.echo-metric-grid *{min-width:0;overflow-wrap:anywhere}',
      '.echo-scene-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}',
      '.echo-canvas-shell{position:relative;border-radius:16px;padding:10px;background:linear-gradient(180deg,rgba(15,23,42,.96),#050816);border:1px solid rgba(129,140,248,.45);box-shadow:0 16px 36px rgba(15,23,42,.34),inset 0 1px 0 rgba(255,255,255,.08)}',
      '#echo-sonar-fs-workspace:fullscreen,#echo-sonar-fs-workspace:-webkit-full-screen{box-sizing:border-box;display:flex;flex-direction:column;gap:10px;width:100vw;height:100vh;overflow:auto;padding:clamp(8px,1.5vw,16px);background:#020617;color:#e2e8f0}',
      '#echo-sonar-fs-workspace:fullscreen .echo-canvas-shell,#echo-sonar-fs-workspace:-webkit-full-screen .echo-canvas-shell{flex:1;min-height:360px}#echo-sonar-fs-workspace:fullscreen .echo-canvas-shell canvas,#echo-sonar-fs-workspace:-webkit-full-screen .echo-canvas-shell canvas{width:100%;height:100%;object-fit:contain}',
      '.echo-canvas-toolbar{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:8px}',
      '.echo-control-chip{min-height:32px}',
      '.echo-hero-deck{position:relative;overflow:hidden;border-radius:18px;padding:16px 18px;border:1px solid rgba(129,140,248,.35);box-shadow:0 16px 36px -14px rgba(15,23,42,.38),inset 0 1px 0 rgba(255,255,255,.10)}',
      '.echo-hero-deck--light{background:linear-gradient(135deg,#0f172a 0%,#1e1b4b 54%,#083344 100%);color:#f8fafc}',
      '.echo-hero-deck--dark{background:linear-gradient(135deg,#020617 0%,#1e1b4b 52%,#0c4a6e 100%);color:#f8fafc}',
      '.echo-hero-deck--hc,.theme-contrast .echo-hero-deck{background:#000000 !important;background-image:none !important;border:2px solid #ffff00 !important;color:#ffffff !important;box-shadow:none !important}',
      '.echo-telemetry-pill{display:inline-flex;align-items:center;gap:6px;border-radius:12px;padding:6px 10px;font-size:11px;font-weight:700;border:1px solid rgba(148,163,184,.28);background:rgba(15,23,42,.52);color:#e2e8f0}',
      '.echo-hero-deck--hc .echo-telemetry-pill,.theme-contrast .echo-telemetry-pill{background:#000000 !important;border-color:#ffff00 !important;color:#ffff00 !important}',
      '.echo-root :is(button,input,select,textarea,summary,[tabindex="0"]):focus-visible{outline:3px solid #6366f1;outline-offset:2px}',
      '.theme-contrast .echo-root :is(button,input,select,textarea,summary,[tabindex="0"]):focus-visible{outline:3px solid #ffff00 !important;outline-offset:2px !important}',
      '.theme-contrast .echo-tabbar [role="tab"][aria-selected="true"]{background:#ffff00 !important;color:#000000 !important;border:2px solid #ffff00 !important}',
      '.theme-contrast .echo-tabbar [role="tab"][aria-selected="false"]{background:#000000 !important;color:#ffffff !important;border:1px solid #ffffff !important}',
      '.theme-contrast .echo-preset-chip{background:#000000 !important;color:#ffff00 !important;border:1px solid #ffff00 !important}',
      '.theme-contrast .echo-sweep-panel{background:#000000 !important;color:#ffffff !important;border:2px solid #ffff00 !important}',
      '@media(pointer:coarse){[data-echolocation-controls]{display:none!important}}',
      // Goal pills on the sonar scene: on a narrow scene (a phone) they drop the long words, fit one row and sit
      // just under the scene, so they cover none of it.
      '#echo-sonar-fs-wrap{container-type:inline-size}',
      '@container (max-width:560px){.echo-goal-pills{position:static!important;transform:none!important;max-width:none!important;flex-wrap:nowrap!important;gap:6px!important;margin-top:6px}.echo-goal-long{display:none!important}.echo-goal-pill{padding:4px 10px!important;gap:5px!important}.echo-goal-bar{width:40px!important}}',
      // At 320 px (WCAG 1.4.10 reflow) two one-row pills still overflowed by a few px: let them wrap.
      '@container (max-width:380px){.echo-goal-pills{flex-wrap:wrap!important}.echo-goal-bar{width:32px!important}}',
      '@media(max-width:760px){.echo-focus-grid{grid-template-columns:1fr!important}.echo-metric-grid{gap:6px!important}.echo-canvas-shell{padding:6px!important}.echo-canvas-toolbar{justify-content:flex-start!important}.echo-focus-subtitle{white-space:normal!important}}',
      '@media (forced-colors: active) { [data-stem-tool-shell="echolocation"] :is(button,[role="tab"]):is([aria-pressed="true"],[aria-selected="true"],[aria-current]:not([aria-current="false"]),[data-active="true"]) { background: Highlight !important; color: HighlightText !important; border-color: Highlight !important; outline: 2px solid Highlight !important; outline-offset: 2px !important; forced-color-adjust: auto; } [data-stem-tool-shell="echolocation"] :is(button,[role="tab"]):is([aria-pressed="true"],[aria-selected="true"],[aria-current]:not([aria-current="false"]),[data-active="true"]) * { color: HighlightText !important; -webkit-text-fill-color: HighlightText !important; } }',
      '@media print { [data-stem-tool-shell="echolocation"] :is(button,[role="tablist"],.echo-tabbar,[data-echolocation-controls]) { display: none !important; } [data-stem-tool-shell="echolocation"], [data-stem-tool-shell="echolocation"] * { background: #fff !important; color: #000 !important; box-shadow: none !important; } [data-stem-tool-shell="echolocation"] :is(canvas,svg,table) { break-inside: avoid; max-width: 100%; } }'
    ].join('');
    if (document.head) document.head.appendChild(st);
  })();


  // ── MODULE-SCOPED CONSTANTS ──

  var SPEED_OF_SOUND_AIR = 343;   // m/s
  var SPEED_OF_SOUND_WATER = 1480;
  var SPEED_OF_SOUND_STEEL = 5960;
  var NUM_RAYS = 120;
  var RAY_STEP = (Math.PI * 2) / NUM_RAYS;
  var SONAR_DECAY = 0.97;
  var PULSE_SPEED = 5;
  var PULSE_SPEED_PX_PER_SEC = PULSE_SPEED * 60; // 300 px/s = 12 m/s scaled visualization velocity (frame-rate independent)
  var WAVEFRONT_BASE_RADIUS = 1; // unit sphere so Three.js scale == exact physical world radius

  // ── CAVE SCENE TEMPLATES ──
  var SCENE_CAVE = {
    name: 'Cave Exploration',
    desc: 'Navigate a cave system and find all the exits.',
    bg: '#0a0a1a',
    objects: [
      { type: 'wall', id: 'w1', segments: [{x:0,y:0},{x:0,y:500},{x:60,y:500},{x:50,y:400},{x:30,y:300},{x:20,y:150},{x:40,y:50},{x:0,y:0}], material: 'rock', reflectivity: 0.9 },
      { type: 'wall', id: 'w2', segments: [{x:800,y:0},{x:800,y:500},{x:740,y:500},{x:750,y:380},{x:770,y:250},{x:760,y:120},{x:780,y:30},{x:800,y:0}], material: 'rock', reflectivity: 0.9 },
      { type: 'wall', id: 'w3', segments: [{x:0,y:0},{x:200,y:10},{x:350,y:30},{x:500,y:15},{x:650,y:25},{x:800,y:0}], material: 'rock', reflectivity: 0.9 },
      { type: 'wall', id: 'w4', segments: [{x:0,y:500},{x:150,y:490},{x:300,y:500},{x:500,y:485},{x:700,y:495},{x:800,y:500}], material: 'rock', reflectivity: 0.9 },
      { type: 'stalactite', id: 's1', x: 200, y: 30, width: 14, height: 75, material: 'rock', reflectivity: 0.85 },
      { type: 'stalactite', id: 's2', x: 420, y: 25, width: 10, height: 60, material: 'rock', reflectivity: 0.85 },
      { type: 'stalactite', id: 's3', x: 600, y: 20, width: 16, height: 85, material: 'rock', reflectivity: 0.85 },
      { type: 'stalagmite', id: 'g1', x: 250, y: 430, width: 18, height: 70, material: 'rock', reflectivity: 0.85 },
      { type: 'stalagmite', id: 'g2', x: 500, y: 440, width: 22, height: 60, material: 'rock', reflectivity: 0.85 },
      { type: 'stalagmite', id: 'g3', x: 680, y: 435, width: 15, height: 65, material: 'rock', reflectivity: 0.85 },
      { type: 'moth', id: 'm1', x: 350, y: 200, radius: 8, material: 'soft', reflectivity: 0.3, moving: true },
      { type: 'moth', id: 'm2', x: 550, y: 150, radius: 7, material: 'soft', reflectivity: 0.3, moving: true },
      { type: 'moth', id: 'm3', x: 450, y: 350, radius: 9, material: 'soft', reflectivity: 0.3, moving: true },
      { type: 'moth', id: 'm4', x: 650, y: 280, radius: 6, material: 'soft', reflectivity: 0.3, moving: true },
      { type: 'water', id: 'p1', x: 100, y: 460, width: 180, height: 30, material: 'water', reflectivity: 0.4 },
      { type: 'water', id: 'p2', x: 500, y: 465, width: 120, height: 25, material: 'water', reflectivity: 0.4 },
      { type: 'rock', id: 'r1', x: 320, y: 300, width: 35, height: 30, material: 'rock', reflectivity: 0.88 },
      { type: 'rock', id: 'r2', x: 580, y: 380, width: 28, height: 25, material: 'rock', reflectivity: 0.88 },
      { type: 'rock', id: 'r3', x: 150, y: 250, width: 25, height: 22, material: 'rock', reflectivity: 0.88 },
      { type: 'stalactite', id: 's4', x: 380, y: 15, width: 12, height: 50, material: 'rock', reflectivity: 0.85 },
      { type: 'stalagmite', id: 'g4', x: 400, y: 445, width: 16, height: 55, material: 'rock', reflectivity: 0.85 },
      { type: 'moth', id: 'm5', x: 200, y: 280, radius: 7, material: 'soft', reflectivity: 0.3, moving: true },
      { type: 'moth', id: 'm6', x: 700, y: 180, radius: 8, material: 'soft', reflectivity: 0.3, moving: true },
      { type: 'moth', id: 'm7', x: 500, y: 100, radius: 6, material: 'soft', reflectivity: 0.3, moving: true },
      { type: 'moth', id: 'm8', x: 300, y: 380, radius: 9, material: 'soft', reflectivity: 0.3, moving: true },
      { type: 'exit', id: 'e1', x: 780, y: 230, width: 20, height: 50, material: 'air', reflectivity: 0.05 },
      { type: 'exit', id: 'e2', x: 380, y: 0, width: 40, height: 15, material: 'air', reflectivity: 0.05 }
    ]
  };

  var SCENE_FOREST = {
    name: 'Night Forest',
    desc: 'Open environment with trees, insects, and water.',
    bg: '#050d14',
    objects: [
      { type: 'tree', id: 't1', x: 120, y: 200, width: 40, height: 180, material: 'wood', reflectivity: 0.6 },
      { type: 'tree', id: 't2', x: 300, y: 150, width: 50, height: 200, material: 'wood', reflectivity: 0.6 },
      { type: 'tree', id: 't3', x: 520, y: 180, width: 35, height: 170, material: 'wood', reflectivity: 0.6 },
      { type: 'tree', id: 't4', x: 680, y: 220, width: 45, height: 190, material: 'wood', reflectivity: 0.6 },
      { type: 'moth', id: 'fm1', x: 200, y: 120, radius: 7, material: 'soft', reflectivity: 0.3, moving: true },
      { type: 'moth', id: 'fm2', x: 400, y: 180, radius: 8, material: 'soft', reflectivity: 0.3, moving: true },
      { type: 'moth', id: 'fm3', x: 600, y: 100, radius: 6, material: 'soft', reflectivity: 0.3, moving: true },
      { type: 'moth', id: 'fm4', x: 350, y: 300, radius: 9, material: 'soft', reflectivity: 0.3, moving: true },
      { type: 'moth', id: 'fm5', x: 550, y: 350, radius: 7, material: 'soft', reflectivity: 0.3, moving: true },
      { type: 'water', id: 'fw1', x: 50, y: 420, width: 300, height: 80, material: 'water', reflectivity: 0.4 },
      { type: 'wall', id: 'fg', segments: [{x:0,y:500},{x:800,y:500}], material: 'earth', reflectivity: 0.5 },
      { type: 'wall', id: 'fsky', segments: [{x:0,y:0},{x:800,y:0}], material: 'air', reflectivity: 0.02 }
    ]
  };

  var SCENE_URBAN = {
    name: 'Urban Night',
    desc: 'Buildings, streetlights, and moths around lights.',
    bg: '#0a0a12',
    objects: [
      { type: 'building', id: 'b1', x: 50, y: 200, width: 80, height: 300, material: 'concrete', reflectivity: 0.92 },
      { type: 'building', id: 'b2', x: 250, y: 150, width: 100, height: 350, material: 'concrete', reflectivity: 0.92 },
      { type: 'building', id: 'b3', x: 500, y: 180, width: 70, height: 320, material: 'concrete', reflectivity: 0.92 },
      { type: 'building', id: 'b4', x: 680, y: 250, width: 90, height: 250, material: 'concrete', reflectivity: 0.92 },
      { type: 'light', id: 'l1', x: 180, y: 320, radius: 60, material: 'light', reflectivity: 0.1 },
      { type: 'light', id: 'l2', x: 430, y: 340, radius: 55, material: 'light', reflectivity: 0.1 },
      { type: 'light', id: 'l3', x: 630, y: 310, radius: 50, material: 'light', reflectivity: 0.1 },
      { type: 'moth', id: 'um1', x: 185, y: 310, radius: 7, material: 'soft', reflectivity: 0.3, moving: true },
      { type: 'moth', id: 'um2', x: 435, y: 330, radius: 8, material: 'soft', reflectivity: 0.3, moving: true },
      { type: 'moth', id: 'um3', x: 635, y: 300, radius: 6, material: 'soft', reflectivity: 0.3, moving: true },
      { type: 'moth', id: 'um4', x: 350, y: 150, radius: 7, material: 'soft', reflectivity: 0.3, moving: true },
      { type: 'wall', id: 'ug', segments: [{x:0,y:500},{x:800,y:500}], material: 'concrete', reflectivity: 0.9 }
    ]
  };

  // ── TROPICAL SCENE (for frugivore) ──
  var SCENE_TROPICAL = {
    name: 'Tropical Canopy',
    desc: 'A lush fruit-filled tropical forest at night.',
    bg: '#050f08',
    objects: [
      // Large trees with spreading canopies
      { type: 'tree', id: 'tt1', x: 100, y: 150, width: 60, height: 250, material: 'wood', reflectivity: 0.6 },
      { type: 'tree', id: 'tt2', x: 350, y: 120, width: 70, height: 280, material: 'wood', reflectivity: 0.6 },
      { type: 'tree', id: 'tt3', x: 600, y: 160, width: 55, height: 240, material: 'wood', reflectivity: 0.6 },
      // Fruit hanging from trees
      { type: 'fruit', id: 'f1', x: 130, y: 180, radius: 10, material: 'organic', reflectivity: 0.45, fruitType: 'mango', color: '#fbbf24' },
      { type: 'fruit', id: 'f2', x: 80, y: 220, radius: 8, material: 'organic', reflectivity: 0.45, fruitType: 'fig', color: '#7c3aed' },
      { type: 'fruit', id: 'f3', x: 380, y: 160, radius: 12, material: 'organic', reflectivity: 0.45, fruitType: 'banana', color: '#facc15' },
      { type: 'fruit', id: 'f4', x: 320, y: 200, radius: 9, material: 'organic', reflectivity: 0.45, fruitType: 'papaya', color: '#fb923c' },
      { type: 'fruit', id: 'f5', x: 630, y: 190, radius: 11, material: 'organic', reflectivity: 0.45, fruitType: 'guava', color: '#86efac' },
      { type: 'fruit', id: 'f6', x: 570, y: 230, radius: 8, material: 'organic', reflectivity: 0.45, fruitType: 'fig', color: '#7c3aed' },
      { type: 'fruit', id: 'f7', x: 450, y: 300, radius: 10, material: 'organic', reflectivity: 0.45, fruitType: 'mango', color: '#fbbf24' },
      { type: 'fruit', id: 'f8', x: 200, y: 350, radius: 9, material: 'organic', reflectivity: 0.45, fruitType: 'papaya', color: '#fb923c' },
      // Water source
      { type: 'water', id: 'tw1', x: 250, y: 450, width: 200, height: 50, material: 'water', reflectivity: 0.4 },
      // Vines (thin horizontal obstacles)
      { type: 'vine', id: 'v1', x: 150, y: 280, width: 120, height: 5, material: 'organic', reflectivity: 0.3 },
      { type: 'vine', id: 'v2', x: 450, y: 250, width: 100, height: 5, material: 'organic', reflectivity: 0.3 },
      // Ground
      { type: 'wall', id: 'tg', segments: [{x:0,y:500},{x:800,y:500}], material: 'earth', reflectivity: 0.5 }
    ]
  };

  var SCENES = [SCENE_CAVE, SCENE_FOREST, SCENE_URBAN, SCENE_TROPICAL];

  // ── PLAYABLE BAT SPECIES ──
  var PLAYABLE_SPECIES = [
    { id: 'insectivore', name: 'Little Brown Bat', emoji: '\uD83E\uDD87',
      subtitle: 'Insect Hunter',
      desc: 'A tiny insectivorous bat that uses rapid-fire echolocation to hunt moths and mosquitoes in the dark. Your sonar is powerful and precise.',
      diet: 'insects',
      sonarType: 'Frequency-modulated sweeps (40-80 kHz)',
      // Real call band. The chirp you hear is this band played EchoModel.AUDIO_DIVISOR times lower.
      callKHzMin: 40, callKHzMax: 80, callShort: '40-80 kHz sweep',
      sonarRange: 250,
      sonarWidth: Math.PI * 0.8,
      pulseRate: 'fast',
      pulseCooldown: 8,
      speed: 4,
      energyDrain: 0.15,
      size: 8,
      color: '#92400e',
      preyType: 'moth',
      preyLabel: 'Moths',
      preyEmoji: '\uD83E\uDD8B',
      catchRadius: 20,
      catchVerb: 'caught',
      huntingTip: 'Use rapid pulses to track moths. They move erratically \u2014 predict their path! Listen for the "buzz phase" when you get close.',
      scienceFact: 'Little brown bats use frequency-modulated (FM) sweeps \u2014 each pulse sweeps from high to low frequency in milliseconds. This gives them incredibly detailed spatial information, like switching from a blurry photo to a high-res scan.' },
    { id: 'frugivore', name: 'Egyptian Fruit Bat', emoji: '\uD83E\uDD87',
      subtitle: 'Fruit Forager',
      desc: 'A larger fruit bat that uses tongue-click echolocation and excellent night vision. Your sonar is weaker but you can see ripe fruit glowing faintly.',
      diet: 'fruit',
      sonarType: 'Tongue clicks',
      callShort: 'Tongue clicks',
      sonarRange: 150,
      sonarWidth: Math.PI * 1.2,
      pulseRate: 'slow',
      pulseCooldown: 20,
      speed: 3,
      energyDrain: 0.08,
      size: 14,
      color: '#78350f',
      preyType: 'fruit',
      preyLabel: 'Fruits',
      preyEmoji: '\uD83C\uDF4C',
      catchRadius: 25,
      catchVerb: 'collected',
      huntingTip: 'Fruit doesn\'t run away, but you need to find it! Look for the faint warm glow of ripe fruit. Your wider sonar beam covers more area but has less range.',
      // Source audit 2026-11-23: Rousettus tongue clicks (Yovel et al. 2011, PMC3172196); "unique", "lower intensity" and
      // "unlike most echolocating bats" were unsourced.
      scienceFact: 'Most fruit bats do not echolocate. Egyptian fruit bats and their close relatives do, using tongue clicks instead of calls from the voice box. They also see well in dim light.' }
  ];

  // ── FRUIT TYPES ──
  var FRUIT_TYPES = {
    mango:  { emoji: '\uD83E\uDD6D', color: '#fbbf24', name: 'Mango' },
    fig:    { emoji: '\uD83C\uDF52', color: '#7c3aed', name: 'Fig' },
    banana: { emoji: '\uD83C\uDF4C', color: '#facc15', name: 'Banana' },
    papaya: { emoji: '\uD83C\uDF51', color: '#fb923c', name: 'Papaya' },
    guava:  { emoji: '\uD83C\uDF4F', color: '#86efac', name: 'Guava' }
  };

  // ── MOTH TYPES (for insectivore) ──
  var MOTH_TYPES = {
    regular:  { label: 'Moth', emoji: '\uD83E\uDD8B', color: 'rgba(200,180,160,0.8)', speed: 1, evasionChance: 0.4, energyValue: 15, size: 1 },
    tiger:    { label: 'Tiger Moth', emoji: '\uD83E\uDD8B', color: 'rgba(255,160,60,0.85)', speed: 0.8, evasionChance: 0.3, energyValue: 15, size: 1, jams: true },
    luna:     { label: 'Luna Moth', emoji: '\uD83E\uDD8B', color: 'rgba(140,230,180,0.85)', speed: 0.6, evasionChance: 0.2, energyValue: 25, size: 1.5 },
    mosquito: { label: 'Mosquito Swarm', emoji: '\uD83E\uDD9F', color: 'rgba(180,180,200,0.6)', speed: 1.2, evasionChance: 0.15, energyValue: 10, size: 0.5, swarm: true }
  };

  // ── BAT FLIGHT PHYSICS CONSTANTS ──
  var GRAVITY = 0.08;
  var FLAP_IMPULSE = -1.8;
  var MAX_FALL_SPEED = 3;
  var AIR_FRICTION = 0.98;
  var PERCH_REGEN = 0.5;
  var ENERGY_MAX = 100;
  var ENERGY_CATCH_BONUS = 15;

  // ── BAT ANATOMY DATA ──
  var BAT_ANATOMY = [
    { id: 'wing', label: 'Wing Membrane (Patagium)', color: '#8b5cf6',
      hitBox: { x: 80, y: 140, w: 200, h: 70 },
      what: 'Bat wings are actually modified hands! The membrane stretches between four elongated finger bones, like a living glider.',
      // Source audit 2026-11-23: only mammals with true powered flight (UC Berkeley UCMP, ucmp.berkeley.edu/vertebrates/flight/bats.html).
      // "maneuver better than any bird" had no source and was removed.
      funFact: 'Bats are the ONLY mammals capable of true powered flight. Flying squirrels just glide!',
      physics: 'The thin membrane lets bats change the shape of the wing on every wingbeat, which helps them make tight, quick turns.' },
    { id: 'ear', label: 'Ears & Tragus', color: '#ec4899',
      hitBox: { x: 310, y: 50, w: 60, h: 60 },
      what: 'Bat ears are enormous relative to body size. The tragus (small inner ear flap) helps pinpoint echo direction with incredible accuracy.',
      // Source audit 2026-11-23: the "moth flutter from 20 feet" number had no source and was removed.
      funFact: 'An echo reaches the two ears at slightly different times and loudness. The bat\'s brain uses those tiny differences to tell where the echo came from.',
      physics: 'Bats use interaural time difference (ITD) \u2014 the microsecond delay between sound reaching the left vs right ear tells the brain exactly where the echo came from.' },
    { id: 'nose', label: 'Nose Leaf', color: '#f59e0b',
      hitBox: { x: 350, y: 115, w: 40, h: 35 },
      what: 'Many bat species have elaborate nose structures that act like a satellite dish, focusing their sonar beam in a specific direction.',
      // Source audit 2026-11-23: wire thresholds 0.08 mm (greater) and 0.05 mm (Mediterranean horseshoe bat), reviewed in
      // Sandig et al. 2014, J Exp Biol 217:2876 (cob.silverchair.com/jeb/article/217/16/2876).
      funFact: 'In lab tests, horseshoe bats could find wires only 0.05 to 0.08 mm thick, about as thin as a human hair!',
      physics: 'The nose leaf works like a parabolic reflector \u2014 it concentrates sound energy into a narrow beam, increasing range and resolution.' },
    { id: 'thumb', label: 'Thumb Claw', color: '#10b981',
      hitBox: { x: 70, y: 125, w: 30, h: 30 },
      what: 'The small claw at the top of each wing is actually a thumb! Bats use it to climb, groom, and hold food.',
      // Source audit 2026-11-23: landing styles from Riskin et al. 2009, J Exp Biol 212:945 (one species lands on thumbs
      // and feet, two on feet only). Tendon lock: Quinn & Baumel 1993, J Morphol 216:197 ("little muscular effort";
      // absent in some bats, so not "energy-free").
      funFact: 'Bats land on a ceiling in different ways. Some flip over and grab with just their feet. Others touch down with their thumbs and feet together.',
      physics: 'In many bats, a ratchet-like tendon lock in the toes holds the grip, so hanging upside down takes very little muscle effort.' },
    { id: 'tail', label: 'Tail Membrane (Uropatagium)', color: '#06b6d4',
      hitBox: { x: 150, y: 200, w: 100, h: 40 },
      what: 'The membrane between the legs and tail acts like a scoop net for catching insects mid-flight.',
      funFact: 'Some bats curl their tail membrane into a basket shape to trap insects, then reach down and eat them while still flying!',
      physics: 'The tail membrane also acts as an airbrake and rudder, helping with hovering and tight turns.' },
    { id: 'mouth', label: 'Larynx & Vocal Muscles', color: '#ef4444',
      hitBox: { x: 340, y: 130, w: 45, h: 30 },
      // Source audit 2026-11-23: Elemans et al. 2011, Science 333:1885 -- "superfast" voice-box muscles, the first found
      // in a mammal, limit the buzz to about 190 calls/s (was "200"). Search calls about 5-10/s (PMC6672295).
      what: 'Bats produce echolocation calls using incredibly fast contractions of their voice-box (laryngeal) muscles \u2014 up to about 190 calls per second during the "buzz phase" of an attack.',
      funFact: 'Bats are the first mammals found to have "superfast" muscles. In the voice box they can contract about 190 times per second!',
      physics: 'The "buzz phase": as a bat closes in on prey, it raises its call rate from about 10 a second to nearly 200 a second, giving it a rapid-fire stream of position updates \u2014 like switching from a photograph to a video.' }
  ];

  // ── BAT SPECIES DATA ──
  // Source audit 2026-11-23. Sizes: state fact sheets (VA DWR, TN WRA little brown; NatGeo vampire; Bat Conservation
  // Trust greater horseshoe 57-71 mm and common pipistrelle 35-45 mm, 3-8 g, ~45 kHz, up to 3,000 insects a night;
  // Maine IFW hoary wingspan 17 in). Calls: OSU Museum of Biological Diversity (little brown 80->40 kHz, big brown
  // ~65->20 kHz), UConn bat call key (hoary Fc 15-25 kHz), BCT (horseshoe ~82 kHz). Bracken: TPWD (15M+, 100+ tons of
  // moths a night), Guinness (largest colony). WNS >90%: Cheng et al. 2021 Conserv Biol / USGS. Food sharing: Wilkinson
  // 1984 Nature. Heat pits ~20 cm: Gracheva et al. 2011 Nature / NatGeo. Turbines: Rollins et al. 2012 (blade trauma).
  // Hawaii colonists: USGS "Origins of the Hawaiian hoary bat". Removed (no source): 1,000 mosquitoes/hour, 23 F,
  // "smallest European bat", Mexican free-tailed 25-45 kHz, "endangered in many European countries".
  var BAT_SPECIES = [
    { name: 'Little Brown Bat', emoji: '🦇', region: 'North America (Maine!)',
      size: '3-4 inches', diet: 'Insects (mosquitoes, moths)',
      echolocation: 'Sweeps from about 80 down to 40 kHz',
      habitat: 'Caves, attics, barns, under bridges',
      funFact: 'Bat droppings show that little brown bats really do eat mosquitoes, along with many other insects. But the famous "1,000 mosquitoes an hour" is an overstatement.',
      conservation: 'White-nose syndrome has killed more than 90% of little brown bats in many places.' },
    { name: 'Big Brown Bat', emoji: '🦇', region: 'North America (common in Maine)',
      size: '4-5 inches', diet: 'Beetles, wasps, flies',
      echolocation: 'Sweeps from about 65 down to 20 kHz (lower than little brown bats)',
      habitat: 'Buildings, tree hollows, cliff crevices',
      funFact: 'Big brown bats are hardy. Many spend the winter hibernating in buildings as well as in caves.',
      conservation: 'Hit less hard by white-nose syndrome than little brown bats, but some populations have still declined.' },
    { name: 'Mexican Free-tailed Bat', emoji: '🦇', region: 'Southern US, Central/South America',
      size: '3.5 inches', diet: 'Moths, beetles, flying insects',
      echolocation: 'Ultrasonic calls',
      habitat: 'Caves (millions in single colonies!), bridges, buildings',
      funFact: 'Bracken Cave in Texas is home to more than 15 million Mexican free-tailed bats, the largest known bat colony on Earth. They are estimated to eat over 100 tons of moths every summer night!',
      conservation: 'Common, but huge numbers depend on a few key caves.' },
    { name: 'Greater Horseshoe Bat', emoji: '🦇', region: 'Europe, Asia, North Africa',
      size: '2.2-2.8 inches (head and body)', diet: 'Large beetles, moths',
      echolocation: 'About 82 kHz constant-frequency calls (through the nose!)',
      habitat: 'Caves, old buildings, mines',
      funFact: 'Horseshoe bats emit sonar through their elaborate nose leaf instead of their mouth, giving them a highly focused beam!',
      conservation: 'It declined sharply in Britain over the last century, though numbers there have risen since 1998.' },
    { name: 'Common Pipistrelle', emoji: '🦇', region: 'Europe, Asia',
      size: '1.4-1.8 inches, 3-8 grams', diet: 'Tiny flies, midges',
      echolocation: 'Loudest near 45 kHz',
      habitat: 'Cracks in buildings, tree bark, bat boxes',
      funFact: 'Even though it weighs only 3 to 8 grams, one pipistrelle can eat up to 3,000 tiny insects in a single night!',
      conservation: 'Common, and its numbers in Britain have risen since 1998. Roosts in buildings can be lost during repairs.' },
    { name: 'Vampire Bat', emoji: '🦇', region: 'Central and South America',
      size: '3.5 inches', diet: 'Blood, mostly from cattle, horses and birds (rarely people)',
      echolocation: 'Echolocation calls, plus heat-sensing nose pits!',
      habitat: 'Caves, tree hollows, abandoned buildings',
      funFact: 'Vampire bats have heat sensors around their nose that can sense a warm animal from about 20 cm (8 inches) away. They also share blood meals with hungry roostmates — one of few animals that practice reciprocal altruism!',
      conservation: 'Not at risk, but often killed because people fear them.' },
    { name: 'Egyptian Fruit Bat', emoji: '🦇', region: 'Africa, Middle East, South Asia',
      size: '6 inches', diet: 'Fruit, nectar, pollen',
      echolocation: 'Tongue clicks (rare among fruit bats!)',
      habitat: 'Caves, ruins, large trees',
      funFact: 'Unlike most fruit bats, Egyptian fruit bats DO echolocate — but using tongue clicks instead of laryngeal calls, making them acoustic "outliers"!',
      conservation: 'Important seed dispersers and pollinators.' },
    { name: 'Hoary Bat', emoji: '🦇', region: 'North America (occasionally seen in Maine)',
      size: 'Wingspan about 17 inches (largest bat in Maine!)', diet: 'Large moths, beetles, dragonflies',
      echolocation: 'Low calls, about 15-25 kHz',
      habitat: 'Solitary tree-roosters, migrate long distances',
      funFact: 'Hoary bats migrate long distances. Strays have even turned up in Iceland, and the bats of Hawaii descend from hoary bats that flew there from North America!',
      conservation: 'Wind turbines kill many hoary bats during fall migration, mostly when spinning blades strike them.' }
  ];

  // ── SOUNDSCAPE ANIMALS ──
  // Source audit 2026-11-23. Field cricket calling song ~4.5-5.7 kHz (PMC2760545, PMC4718538); spring peeper peak
  // 2.5-3.5 kHz (Hanna et al. 2014, Curr Zool); great horned owl hoot 300-400 Hz (Kinstler 2009, Ardea 97(4));
  // bat calls ~9-212 kHz (Fenton; Moir et al. 2013 cites 212 kHz); blue whale 15-40 Hz (DOSITS/NOAA); dolphin clicks
  // can peak above 100 kHz (Au). Dolbear's rule as NOAA gives it: chirps in 15 s + 40. Sperm whale clicks, not blue
  // whale calls, are the loudest animal sound (Guinness; Mohl et al. 2003); underwater dB is not air dB.
  // realHz = a representative real pitch for the wavelength chip (beepFreq is only the playback tone).
  // descKey: changed wording gets a new key, because a registered key's stored text overrides the fallback.
  var SOUNDSCAPE_ANIMALS = [
    { id: 'cricket', name: 'Cricket', emoji: '🦗', freq: '4,500-5,700 Hz', range: 'high', color: '#4ade80',
      descKey: 'stem.echolocation.cricket_desc_v2',
      desc: 'Male crickets chirp by rubbing their wings together (stridulation). Count chirps in 15 seconds and add 40 to estimate temperature in °F!',
      beepFreq: 4000, beepDur: 0.08, realHz: 5000, medium: 'air' },
    { id: 'frog', name: 'Spring Peeper (tree frog)', emoji: '🐸', freq: '2,500-3,500 Hz', range: 'mid', color: '#22d3ee',
      descKey: 'stem.echolocation.frog_desc_v2',
      desc: 'Male frogs call to attract mates. Each species has its own call, so females can find the right males even in a noisy chorus.',
      beepFreq: 1200, beepDur: 0.3, realHz: 2900, medium: 'air' },
    { id: 'owl', name: 'Great Horned Owl', emoji: '🦉', freq: '300-400 Hz', range: 'low', color: '#a78bfa',
      descKey: 'stem.echolocation.owl_desc_v2',
      desc: 'Owls hoot at low pitches that carry far through forests. Many owls also have ears set at different heights, which helps them find prey by sound.',
      beepFreq: 400, beepDur: 0.5, realHz: 350, medium: 'air' },
    { id: 'bat', name: 'Echolocating Bat', emoji: '🦇', freq: '~9,000-212,000 Hz', range: 'ultrasonic', color: '#f472b6',
      descKey: 'stem.echolocation.bat_desc_v2',
      desc: 'Most bat calls are ultrasonic — above human hearing. The sound here is scaled down so you can hear it.',
      beepFreq: 8000, beepDur: 0.02, realHz: 50000, medium: 'air' },
    { id: 'whale', name: 'Blue Whale', emoji: '🐳', freq: '15-40 Hz', range: 'infrasonic', color: '#3b82f6',
      descKey: 'stem.echolocation.whale_desc_v2',
      desc: 'Blue whale calls are very low, often below what people can hear, and travel far underwater. They are among the loudest animal sounds, though sperm whale clicks are even louder.',
      beepFreq: 80, beepDur: 1.0, realHz: 20, medium: 'water' },
    { id: 'dolphin', name: 'Bottlenose Dolphin', emoji: '🐬', freq: 'Clicks up to 100,000+ Hz', range: 'ultrasonic', color: '#06b6d4',
      desc: 'Dolphins evolved echolocation independently from bats — convergent evolution! They use clicks focused through the melon (forehead) and receive echoes through their jaw.',
      beepFreq: 6000, beepDur: 0.03, realHz: 100000, medium: 'water' }
  ];

  // ── WALL MATERIALS FOR TAB 2 ──
  var WALL_MATERIALS = [
    { id: 'concrete', label: 'Concrete', reflection: 0.95, color: 'var(--allo-stem-text-soft, #94a3b8)' },
    { id: 'wood', label: 'Wood', reflection: 0.60, color: '#d97706' },
    { id: 'carpet', label: 'Carpet', reflection: 0.15, color: '#7c3aed' },
    { id: 'foam', label: 'Acoustic Foam', reflection: 0.05, color: '#374151' }
  ];

  // ── DRAWING HELPERS (module-scoped) ──

  function drawBat(c, x, y, size, flapPhase, facing, isDark) {
    c.save();
    c.translate(x, y);
    c.scale(facing, 1);
    var wa = Math.sin(flapPhase) * 0.5;
    // Body (furry oval)
    c.fillStyle = isDark ? '#94a3b8' : '#374151';
    c.beginPath();
    c.ellipse(0, 0, size * 0.6, size * 0.35, 0, 0, Math.PI * 2);
    c.fill();
    // Head
    c.beginPath();
    c.arc(size * 0.5, -size * 0.05, size * 0.2, 0, Math.PI * 2);
    c.fill();
    // Ears (triangles)
    c.beginPath();
    c.moveTo(size * 0.35, -size * 0.2);
    c.lineTo(size * 0.3, -size * 0.55);
    c.lineTo(size * 0.5, -size * 0.2);
    c.fill();
    c.beginPath();
    c.moveTo(size * 0.55, -size * 0.2);
    c.lineTo(size * 0.6, -size * 0.55);
    c.lineTo(size * 0.7, -size * 0.15);
    c.fill();
    // Eyes
    c.fillStyle = '#fbbf24';
    c.beginPath();
    c.arc(size * 0.55, -size * 0.08, size * 0.04, 0, Math.PI * 2);
    c.fill();
    // Wing membranes
    c.fillStyle = isDark ? 'rgba(100,116,139,0.6)' : 'rgba(55,65,81,0.5)';
    c.strokeStyle = isDark ? '#475569' : '#1f2937';
    c.lineWidth = 1;
    // Left wing
    c.save();
    c.rotate(-wa);
    c.beginPath();
    c.moveTo(-size * 0.1, 0);
    c.quadraticCurveTo(-size * 0.4, -size * 1.3, -size * 1.6, -size * 0.2);
    c.lineTo(-size * 1.4, size * 0.1);
    c.quadraticCurveTo(-size * 0.6, size * 0.15, -size * 0.1, 0);
    c.fill();
    c.stroke();
    // Finger struts
    c.beginPath();
    c.moveTo(-size * 0.15, -size * 0.05);
    c.lineTo(-size * 1.2, -size * 0.35);
    c.moveTo(-size * 0.2, 0);
    c.lineTo(-size * 1.5, -size * 0.1);
    c.moveTo(-size * 0.15, size * 0.05);
    c.lineTo(-size * 1.3, size * 0.05);
    c.stroke();
    c.restore();
    // Right wing (mirrored)
    c.save();
    c.rotate(wa);
    c.beginPath();
    c.moveTo(-size * 0.1, 0);
    c.quadraticCurveTo(-size * 0.4, size * 1.3, -size * 1.6, size * 0.2);
    c.lineTo(-size * 1.4, -size * 0.1);
    c.quadraticCurveTo(-size * 0.6, -size * 0.15, -size * 0.1, 0);
    c.fill();
    c.stroke();
    c.beginPath();
    c.moveTo(-size * 0.15, size * 0.05);
    c.lineTo(-size * 1.2, size * 0.35);
    c.moveTo(-size * 0.2, 0);
    c.lineTo(-size * 1.5, size * 0.1);
    c.moveTo(-size * 0.15, -size * 0.05);
    c.lineTo(-size * 1.3, -size * 0.05);
    c.stroke();
    c.restore();
    c.restore();
  }

  function drawSonarPulse(c, cx, cy, radius, maxRadius, isDark) {
    // Multi-ring ultrasonic wavefront visualization with luminous cyan-indigo
    // leading edge, harmonic interference trails, and radial energy annulus.
    var lifeFrac = radius / maxRadius;
    var primaryAlpha = Math.max(0, 1 - lifeFrac) * 0.90;
    if (primaryAlpha <= 0.01) return;
    // ── Energy fill: smooth radial gradient bounded by the leading wavefront ──
    var innerR = Math.max(0, radius - 26);
    var grad = c.createRadialGradient(cx, cy, innerR, cx, cy, radius);
    var fillBase = isDark ? '56,189,248' : '79,70,229';
    var coreBase = isDark ? '165,243,252' : '129,140,248';
    grad.addColorStop(0, 'rgba(' + fillBase + ',0)');
    grad.addColorStop(0.76, 'rgba(' + fillBase + ',' + (primaryAlpha * 0.14).toFixed(3) + ')');
    grad.addColorStop(0.95, 'rgba(' + coreBase + ',' + (primaryAlpha * 0.34).toFixed(3) + ')');
    grad.addColorStop(1, 'rgba(' + coreBase + ',0)');
    c.fillStyle = grad;
    c.beginPath();
    c.arc(cx, cy, radius, 0, Math.PI * 2);
    c.fill();
    // ── Outer bloom halo + crisp luminous leading wavefront ──
    var ledColor = isDark ? '103,232,249' : '79,70,229';
    c.save();
    c.strokeStyle = 'rgba(' + fillBase + ',' + (primaryAlpha * 0.36).toFixed(3) + ')';
    c.lineWidth = 5.2;
    c.beginPath();
    c.arc(cx, cy, radius, 0, Math.PI * 2);
    c.stroke();
    c.strokeStyle = 'rgba(' + ledColor + ',' + primaryAlpha.toFixed(3) + ')';
    c.lineWidth = 2.2;
    c.beginPath();
    c.arc(cx, cy, radius, 0, Math.PI * 2);
    c.stroke();
    c.restore();
    // ── Trailing harmonic rings spaced behind the leading click front ──
    for (var ri = 1; ri <= 3; ri++) {
      var trailR = radius - ri * 9;
      if (trailR < 4) break;
      var trailAlpha = primaryAlpha * (0.52 - ri * 0.13);
      if (trailAlpha <= 0) continue;
      c.strokeStyle = 'rgba(' + (ri === 1 ? coreBase : fillBase) + ',' + trailAlpha.toFixed(3) + ')';
      c.lineWidth = 1.3 - ri * 0.22;
      c.beginPath();
      c.arc(cx, cy, trailR, 0, Math.PI * 2);
      c.stroke();
    }
    // ── Pulse origin flash (first 22% of expansion) ──
    if (lifeFrac < 0.22) {
      var originAlpha = (1 - lifeFrac / 0.22) * 0.92;
      var oGrad = c.createRadialGradient(cx, cy, 0, cx, cy, 9);
      oGrad.addColorStop(0, 'rgba(224,242,254,' + originAlpha.toFixed(3) + ')');
      oGrad.addColorStop(1, 'rgba(' + ledColor + ',0)');
      c.fillStyle = oGrad;
      c.beginPath();
      c.arc(cx, cy, 9, 0, Math.PI * 2);
      c.fill();
    }
  }

  function drawMoth(c, x, y, radius, phase) {
    c.save();
    c.translate(x, y);
    var wingAngle = Math.sin(phase * 8) * 0.4;
    c.fillStyle = 'rgba(200,180,160,0.8)';
    // Body
    c.beginPath();
    c.ellipse(0, 0, radius * 0.3, radius * 0.7, 0, 0, Math.PI * 2);
    c.fill();
    // Left wing
    c.save();
    c.rotate(-wingAngle);
    c.beginPath();
    c.ellipse(-radius * 0.5, 0, radius * 0.8, radius * 0.4, -0.3, 0, Math.PI * 2);
    c.fill();
    c.restore();
    // Right wing
    c.save();
    c.rotate(wingAngle);
    c.beginPath();
    c.ellipse(radius * 0.5, 0, radius * 0.8, radius * 0.4, 0.3, 0, Math.PI * 2);
    c.fill();
    c.restore();
    c.restore();
  }

  function drawFruit(c, x, y, radius, fruitType, glowAlpha) {
    c.save();
    c.translate(x, y);
    var ft = FRUIT_TYPES[fruitType] || FRUIT_TYPES.mango;
    // Warm glow for frugivore night vision
    if (glowAlpha > 0) {
      var grad = c.createRadialGradient(0, 0, 0, 0, 0, radius * 3);
      grad.addColorStop(0, 'rgba(255,200,80,' + (glowAlpha * 0.25) + ')');
      grad.addColorStop(1, 'rgba(255,200,80,0)');
      c.fillStyle = grad;
      c.beginPath();
      c.arc(0, 0, radius * 3, 0, Math.PI * 2);
      c.fill();
    }
    // Fruit body
    c.fillStyle = ft.color;
    c.beginPath();
    c.arc(0, 0, radius, 0, Math.PI * 2);
    c.fill();
    // Highlight
    c.fillStyle = 'rgba(255,255,255,0.3)';
    c.beginPath();
    c.arc(-radius * 0.25, -radius * 0.25, radius * 0.35, 0, Math.PI * 2);
    c.fill();
    // Stem
    c.strokeStyle = '#4a3728';
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(0, -radius);
    c.lineTo(2, -radius - 5);
    c.stroke();
    c.restore();
  }

  function drawSpiderWeb(c, x, y, width, height, alpha) {
    c.save();
    c.globalAlpha = alpha;
    c.strokeStyle = 'rgba(200,200,220,0.4)';
    c.lineWidth = 0.5;
    // Horizontal thread
    c.beginPath();
    c.moveTo(x, y + height / 2);
    c.lineTo(x + width, y + height / 2);
    c.stroke();
    // Droop lines
    var segs = 5;
    for (var i = 0; i <= segs; i++) {
      var px = x + (width / segs) * i;
      var sag = Math.sin((i / segs) * Math.PI) * height * 0.4;
      c.beginPath();
      c.moveTo(px, y + height / 2);
      c.lineTo(px, y + height / 2 + sag);
      c.stroke();
    }
    // Cross threads
    c.beginPath();
    for (var j = 0; j <= segs; j++) {
      var cx1 = x + (width / segs) * j;
      var s1 = Math.sin((j / segs) * Math.PI) * height * 0.4;
      if (j === 0) c.moveTo(cx1, y + height / 2 + s1);
      else c.lineTo(cx1, y + height / 2 + s1);
    }
    c.stroke();
    c.restore();
  }

  // ── INTERSECTION HELPERS ──
  function pointInRect(px, py, rx, ry, rw, rh) {
    return px >= rx && px <= rx + rw && py >= ry && py <= ry + rh;
  }

  function circleRectIntersect(cx, cy, r, rx, ry, rw, rh) {
    var closestX = Math.max(rx, Math.min(cx, rx + rw));
    var closestY = Math.max(ry, Math.min(cy, ry + rh));
    var dx = cx - closestX;
    var dy = cy - closestY;
    return (dx * dx + dy * dy) <= (r * r);
  }

  function circleCircleIntersect(x1, y1, r1, x2, y2, r2) {
    var dx = x2 - x1;
    var dy = y2 - y1;
    return (dx * dx + dy * dy) <= ((r1 + r2) * (r1 + r2));
  }

  function lineSegIntersectCircle(ax, ay, bx, by, cx, cy, r) {
    var dx = bx - ax;
    var dy = by - ay;
    var fx = ax - cx;
    var fy = ay - cy;
    var a = dx * dx + dy * dy;
    var b = 2 * (fx * dx + fy * dy);
    var cc = fx * fx + fy * fy - r * r;
    var disc = b * b - 4 * a * cc;
    if (disc < 0) return -1;
    disc = Math.sqrt(disc);
    var t1 = (-b - disc) / (2 * a);
    if (t1 >= 0 && t1 <= 1) return t1;
    var t2 = (-b + disc) / (2 * a);
    if (t2 >= 0 && t2 <= 1) return t2;
    return -1;
  }

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

  // ── FREQUENCY TO COLOR ──
  function freqToColor(freq) {
    if (freq < 200) return '#ef4444';
    if (freq < 2000) return '#f97316';
    if (freq < 5000) return '#eab308';
    if (freq < 10000) return '#22c55e';
    if (freq < 18000) return '#6366f1';
    return '#a855f7'; // ultrasonic
  }

  // Canvas fillStyle ignores CSS var(); use the hex fallback inside one.
  function canvasColor(c) {
    var m = /var\([^,]+,\s*([^)]+)\)/.exec(String(c || ''));
    return m ? m[1].trim() : c;
  }

  // ── ECHO MODEL: the one source for every echo number this tool shows ──
  // Speeds in m/s, distances in m, times in s, frequencies in Hz.
  var EchoModel = {
    SPEED_AIR: SPEED_OF_SOUND_AIR,
    // Sonar Vision scene scale: 50 px = 1 m, so the 800 x 500 px scene is 16 m x 10 m.
    M_PER_PX: 0.02,
    // Bat calls are played this many times lower so people can hear them.
    AUDIO_DIVISOR: 10,
    speed: function (medium) {
      if (medium === 'water') return SPEED_OF_SOUND_WATER;
      if (medium === 'steel') return SPEED_OF_SOUND_STEEL;
      return SPEED_OF_SOUND_AIR;
    },
    // Round trip: the sound goes out AND comes back, so delay = 2d / v.
    echoDelaySec: function (distM, v) { return 2 * distM / (v || SPEED_OF_SOUND_AIR); },
    distanceFromDelay: function (sec, v) { return (v || SPEED_OF_SOUND_AIR) * sec / 2; },
    pxToM: function (px) { return px * EchoModel.M_PER_PX; },
    wavelengthM: function (hz, v) { return (v || SPEED_OF_SOUND_AIR) / Math.max(1, hz); },
    // An echo is strong when the target is at least one wavelength across.
    strongEcho: function (hz, sizeM, v) { return EchoModel.wavelengthM(hz, v) <= sizeM; },
    // Echo heard by the bat from a moving target (two Doppler steps: out, then back).
    // batToward / targetToward: speed (m/s) each is closing the gap; negative = opening it.
    echoFrequency: function (hz, batToward, targetToward, v) {
      v = v || SPEED_OF_SOUND_AIR;
      var b = batToward || 0, m = targetToward || 0;
      return hz * (v + m) * (v + b) / ((v - b) * (v - m));
    },
    // Inverse for a bat holding still: closing speed from the echo it heard.
    closingSpeed: function (hz, echoHz, v) {
      v = v || SPEED_OF_SOUND_AIR;
      var r = echoHz / hz;
      return v * (r - 1) / (r + 1);
    },
    direction: function (hz, echoHz) {
      var d = echoHz - hz;
      if (Math.abs(d) < 0.5) return 'across';
      return d > 0 ? 'toward' : 'away';
    },
    audibleHz: function (hz) { return hz / EchoModel.AUDIO_DIVISOR; },
    // Echo-time question: the right answer and two answers made by common slips.
    echoTimeOptions: function (distM, v) {
      v = v || SPEED_OF_SOUND_AIR;
      return [
        { id: 'right', sec: 2 * distM / v },
        { id: 'oneway', sec: distM / v },
        { id: 'halved', sec: distM / (2 * v) }
      ];
    },
    // Stable order for a question, so the right answer is not always first.
    order3: function (seed) {
      var orders = [[0, 1, 2], [1, 2, 0], [2, 0, 1], [1, 0, 2], [0, 2, 1], [2, 1, 0]];
      var s = Math.abs(Math.round(seed || 0)) % orders.length;
      return orders[s];
    },
    // Map-the-cave quest: in one flight, find the hidden passage AND map 90% of the cave (clarity = share of
    // things found). It used to finish at 80%, which three calls from the start could reach.
    CAVE_MAP_CLARITY: 90,
    caveQuest: function (passageFound, clarityPct) {
      var c = Math.max(0, Math.min(100, Math.round(clarityPct || 0)));
      var met = c >= EchoModel.CAVE_MAP_CLARITY;
      return { passage: !!passageFound, clarity: c, need: EchoModel.CAVE_MAP_CLARITY, clarityMet: met, done: !!passageFound && met };
    },
    // Moth hunt: a moth can only be caught once its echo has come back ("located"). The call's ring
    // reaches the moth, then the echo needs as many frames again to get back to the bat. A located
    // moth stays marked for LOCATE_WINDOW_S seconds (generous, so younger students can reach it).
    LOCATE_WINDOW_S: 5,
    echoReturnFrames: function (distPx) { return Math.max(1, Math.ceil(Math.max(0, distPx) / PULSE_SPEED)); },
    // What the student is told: distance to 0.1 m, and the echo time worked out from that same
    // rounded distance, so 2 x distance / 343 m/s gives the time shown.
    locateReport: function (distPx) {
      var m = Math.round(EchoModel.pxToM(distPx) * 10) / 10;
      return { distM: m, delayMs: Math.round(EchoModel.echoDelaySec(m) * 10000) / 10 };
    },
    // A mark from an earlier flight (the clock restarts at 0) never counts.
    isLocated: function (loc, nowSec) { var age = loc ? nowSec - loc.t : -1; return !!loc && age >= 0 && age <= EchoModel.LOCATE_WINDOW_S; },
    // Caught when the bat touches a located moth: centers closer than the catch radius plus the moth's size.
    canCatch: function (loc, nowSec, gapPx, catchRadius, mothRadius) {
      return EchoModel.isLocated(loc, nowSec) && gapPx < (catchRadius || 20) + (mothRadius || 0);
    },
    // Unit-radius 3D wavefront parity helper (visible radius === hit radius === age * speed).
    WAVEFRONT_BASE_RADIUS: WAVEFRONT_BASE_RADIUS,
    PULSE_SPEED_PX_PER_SEC: PULSE_SPEED_PX_PER_SEC,
    wavefrontRadius3D: function (ageSec, speedUnitsPerSec) {
      return Math.max(0, Number(ageSec) || 0) * (speedUnitsPerSec != null ? Number(speedUnitsPerSec) : 10) * WAVEFRONT_BASE_RADIUS;
    },
    // Physical two-way Doppler echo frequency against a stationary wall/target when the bat moves at vRel (m/s, +toward):
    //   f_echo = f_0 * (c + v_rel) / (c - v_rel)
    twoWayDopplerWall: function (callHz, vRelMs, v) {
      var c = v || SPEED_OF_SOUND_AIR;
      var vr = Math.max(-c * 0.5, Math.min(c * 0.5, Number(vRelMs) || 0));
      return (Number(callHz) || 46000) * (c + vr) / (c - vr);
    },
    // ISO 9613-1 inspired atmospheric ultrasonic absorption coefficient alpha(f) in dB/m.
    // Includes classical + O2 & N2 molecular relaxation so high-frequency calls (80 kHz) attenuate
    // significantly faster in air than lower-frequency calls (20 kHz).
    ultrasonicAbsorptionDbPerM: function (freqHz, tempC, relHumidityPct) {
      var f = Math.max(100, Number(freqHz) || 46000);
      var T = (tempC != null ? Number(tempC) : 20) + 273.15;
      var T0 = 293.15;
      var T01 = 273.16;
      var rh = Math.max(1, Math.min(100, relHumidityPct != null ? Number(relHumidityPct) : 50));
      // Saturation vapor pressure ratio (psat / p0) and molar concentration of water vapor h (%)
      var psatRatio = Math.pow(10, -6.8346 * Math.pow(T01 / T, 1.261) + 4.6151);
      var h = rh * psatRatio;
      var frO = 24 + 4.04e4 * h * ((0.02 + h) / (0.391 + h));
      var frN = Math.pow(T / T0, -0.5) * (9 + 280 * h * Math.exp(-4.17 * (Math.pow(T / T0, -1 / 3) - 1)));
      var f2 = f * f;
      var tr = T / T0;
      var classical = 1.84e-11 * Math.sqrt(tr);
      var relaxO = 0.01275 * Math.exp(-2239.1 / T) / (frO + f2 / frO);
      var relaxN = 0.1068 * Math.exp(-3352.0 / T) / (frN + f2 / frN);
      var alphaNpPerM = f2 * (classical + Math.pow(tr, -2.5) * (relaxO + relaxN));
      return 8.686 * alphaNpPerM;
    },
    // Two-way echo intensity attenuation factor combining spherical spreading and air absorption:
    //   I_echo / I_ref = 10^(-2 * alpha(f) * d / 10) / max(1, d^2)
    twoWayEchoAttenuation: function (distM, freqHz, tempC, relHumidityPct) {
      var d = Math.max(0.25, Number(distM) || 0.25);
      var alphaDb = EchoModel.ultrasonicAbsorptionDbPerM(freqHz, tempC, relHumidityPct);
      var absFactor = Math.pow(10, -(2 * alphaDb * d) / 10);
      return absFactor / Math.max(1, d * d);
    },
    // Frame-rate-independent 2D pulse radius step (px) from dt (seconds)
    stepPulseRadius2D: function (currentRadiusPx, dtSec) {
      var dtClamped = Math.max(0, Math.min(0.05, Number(dtSec) || 0));
      return (Number(currentRadiusPx) || 0) + PULSE_SPEED_PX_PER_SEC * dtClamped;
    }
  };
  if (typeof window !== 'undefined') window.__alloEcholocationModel = EchoModel;

  function _echoCsvCell(v) {
    var s = String(v == null ? '' : v);
    if (/^[\s\u00A0\uFEFF]*[=+\-@|\t\r]/.test(s)) s = "'" + s;
    return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }

  function computeBioacousticTradeoffTable(opts) {
    opts = opts || {};
    var distM = Math.max(0.5, Math.min(100, Number(opts.distM) || 5));
    var tempC = Math.max(-10, Math.min(45, opts.tempC != null ? Number(opts.tempC) : 20));
    var rh = Math.max(10, Math.min(100, opts.relHumidityPct != null ? Number(opts.relHumidityPct) : 50));
    var freqs = Array.isArray(opts.freqsHz) && opts.freqsHz.length ? opts.freqsHz : [10000, 20000, 40000, 60000, 80000, 120000];
    var rows = freqs.map(function (hz) {
      var f = Math.max(100, Number(hz) || 40000);
      var lambdaMm = Math.round(EchoModel.wavelengthM(f, SPEED_OF_SOUND_AIR) * 10000) / 10;
      var alphaDbM = Math.round(EchoModel.ultrasonicAbsorptionDbPerM(f, tempC, rh) * 1000) / 1000;
      var twoWayAbsDb = Math.round(2 * alphaDbM * distM * 100) / 100;
      var spreadingDb = Math.round(20 * Math.log10(Math.max(1, distM)) * 10) / 10;
      var totalLossDb = Math.round((twoWayAbsDb + spreadingDb) * 10) / 10;
      var niche = f <= 25000 ? 'Long-range open-air foraging (large prey)'
        : f <= 50000 ? 'Edge-space general insect foraging'
        : f <= 85000 ? 'Dense foliage clutter & fine insect detail'
        : 'Ultra-short-range millimeter prey resolution';
      return {
        freqHz: f,
        freqKhz: Math.round((f / 1000) * 10) / 10,
        wavelengthMm: lambdaMm,
        alphaDbPerM: alphaDbM,
        twoWayAbsorptionDb: twoWayAbsDb,
        totalLossDb: totalLossDb,
        niche: niche
      };
    });
    return {
      distM: distM,
      tempC: tempC,
      relHumidityPct: rh,
      rows: rows
    };
  }

  function bioacousticTableToCsv(table) {
    var t = table && Array.isArray(table.rows) ? table : computeBioacousticTradeoffTable();
    var lines = [['Frequency (kHz)', 'Wavelength (mm)', 'Air Absorption (dB/m)', 'Two-Way Absorption Loss (dB)', 'Total Attenuation @ ' + t.distM + 'm (dB)', 'Ecological Niche'].map(_echoCsvCell).join(',')];
    t.rows.forEach(function (r) {
      lines.push([r.freqKhz, r.wavelengthMm, r.alphaDbPerM, r.twoWayAbsorptionDb, r.totalLossDb, r.niche].map(_echoCsvCell).join(','));
    });
    return lines.join('\r\n');
  }

  if (typeof window !== 'undefined') {
    window.__alloEcholocationPure = Object.freeze({
      EchoModel: EchoModel,
      computeBioacousticTradeoffTable: computeBioacousticTradeoffTable,
      bioacousticTableToCsv: bioacousticTableToCsv
    });
  }


  // ═════════════════════════════════════════
  // REGISTER TOOL
  // ═════════════════════════════════════════
  function EcholocationSheetExportBar(p) {
    var R = p.React;
    var st = R.useState(false);
    var mounted = st[0];
    var setMounted = st[1];
    R.useEffect(function() { setMounted(true); }, []);
    if (!mounted) return null;
    var btnStyle = p.isContrast
      ? { background: '#000000', color: '#ffff00', border: '2px solid #ffff00', borderRadius: 10, minHeight: 44, padding: '8px 14px', fontWeight: 800, fontSize: 13, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }
      : (p.isDark
        ? { background: '#1e1b4b', color: '#e0e7ff', border: '1px solid #818cf8', borderRadius: 10, minHeight: 44, padding: '8px 14px', fontWeight: 700, fontSize: 13, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }
        : { background: '#eef2ff', color: '#3730a3', border: '1px solid #6366f1', borderRadius: 10, minHeight: 44, padding: '8px 14px', fontWeight: 700, fontSize: 13, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 });
    return R.createElement('div', {
      'data-echolocation-sheet-bar': '1',
      style: { display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 8, padding: '8px 4px', marginTop: 8, flexWrap: 'wrap' }
    },
      R.createElement('button', {
        type: 'button',
        'data-print-sheet': '1',
        'data-echolocation-export': 'sheet',
        onClick: p.onExport,
        'aria-label': p.ariaLabel,
        title: p.ariaLabel,
        style: btnStyle
      }, p.label)
    );
  }

  window.StemLab.registerTool('echolocation', {
    icon: '\uD83E\uDD87',
    label: 'Echolocation Lab',
    desc: 'See the world through sound \u2014 bat sonar vision, sound wave physics, Doppler effect & acoustic ecology',
    color: 'indigo',
    category: 'science',
    questHooks: [
      { id: 'sonar_scan', label: 'Map the cave by echo: find the hidden passage and reach 90% clarity', icon: '\uD83E\uDD87', check: function(d) { return d.caveMapped; }, progress: function(d) { return d.caveMapped ? '\u2713' : '\u2014'; } },
      { id: 'catch_moths', label: 'Catch 10 moths using sonar', icon: '\uD83E\uDD8B', check: function(d) { return (d.mothsCaught || 0) >= 10; }, progress: function(d) { return (d.mothsCaught || 0) + '/10'; } },
      { id: 'doppler_master', label: 'Identify 5 Doppler shifts correctly', icon: '\uD83C\uDF0A', check: function(d) { return (d.dopplerCorrect || 0) >= 5; }, progress: function(d) { return (d.dopplerCorrect || 0) + '/5'; } }
    ],
    render: function(ctx) {
      var __alloT = function (k, fb) { var v; try { v = (typeof ctx.t === "function") ? ctx.t(k, fb) : null; } catch (e) { v = null; } return (v == null) ? (fb != null ? fb : k) : v; };
      // Fills {value1}-style placeholders, so a translation can reorder them.
      var __alloFill = function (template, values) { return String(template).replace(/\{([A-Za-z0-9_]+)\}/g, function (m, k) { return Object.prototype.hasOwnProperty.call(values, k) ? String(values[k]) : m; }); };
      var React = ctx.React;
      var h = React.createElement;
      var useState = React.useState;
      var useEffect = React.useEffect;
      var useRef = React.useRef;
      var useCallback = React.useCallback;
      var rawD = ctx.toolData && ctx.toolData['echolocation'];
      var d = (rawD && typeof rawD === 'object' && !Array.isArray(rawD)) ? rawD : {};
      // Live ref to `d` for continuous animation loops. The sonar canvas
      // useEffect reads d.mothsCaught, d.fruitCollected, d.caveMapped
      // inside its animate() callback but doesn't list those in its deps
      // [tab, sceneIdx, selectedPlayableSpecies] — so without this ref,
      // gameplay state changes (caught a moth, collected fruit, mapped a
      // cave section) were captured stale and the loop kept reading the
      // mount-time values.
      var dataRef = useRef(d);
      dataRef.current = d;
      var upd = function(key, val) { if (typeof ctx.update === 'function') ctx.update('echolocation', key, val); };
      var updMulti = function(obj) { if (typeof ctx.updateMulti === 'function') ctx.updateMulti('echolocation', obj); };
      var addToast = ctx.addToast;
      var announceToSR = ctx.announceToSR;
      // honor the 2nd-arg English fallback (ctx.t is single-arg & ignores it; see dev-tools/check_i18n_fallback.cjs)
      var t = function (k, fb) { var v; try { v = (typeof ctx.t === 'function') ? ctx.t(k, fb) : null; } catch (e) { v = null; } return (v == null) ? (fb != null ? fb : k) : v; };
      function _echoIsGlobalMuted() {
        if (typeof window === 'undefined') return false;
        try {
          if (typeof window.__alloIsGlobalMuted === 'function' && window.__alloIsGlobalMuted()) return true;
          if (window.__alloGlobalMuted || window._alloGlobalMute || window.__alloMuted) return true;
          if (window.localStorage && window.localStorage.getItem('alloflow_global_mute') === 'true') return true;
        } catch (_) {}
        return false;
      }
      function _echoSafeJsonParse(raw, fallback) {
        try {
          var parsed = JSON.parse(raw, function (k, v) {
            if (k === '__proto__' || k === 'constructor' || k === 'prototype') return undefined;
            return v;
          });
          return (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) ? parsed : fallback;
        } catch (_) { return fallback; }
      }
      var _echoAiBlocked = (function () {
        if (ctx.aiAvailable === false) return true;
        if (typeof window === 'undefined') return false;
        try {
          if (window._alloQrBlocked || window.__alloStudentAiDisabled || window.__alloAiSecretsLocked || window.__alloQrStudentMode) return true;
          if (typeof window.__alloAiUsable === 'function' && !window.__alloAiUsable()) return true;
          var mp = window.ALLOFLOW_MANAGED_AI_POLICY;
          if (mp && (mp.disabled === true || mp.aiEnabled === false || mp.allowAi === false || mp.locked === true)) return true;
        } catch (_) {}
        return false;
      })();
      var callGemini = (!_echoAiBlocked && typeof ctx.callGemini === 'function') ? ctx.callGemini : null;
      var _rawCallTTS = ctx.callTTS;
      var callTTS = typeof _rawCallTTS === 'function' ? function (text, a, b, opts) {
        if (_echoIsGlobalMuted()) return;
        if (typeof window !== 'undefined' && window.StemListen && typeof window.StemListen.speak === 'function') {
          try { window.StemListen.speak(text); return; } catch (_) {}
        }
        return _rawCallTTS(text, a, b, opts);
      } : null;
      var _echoAtmState = useState({ tempC: 20, rh: 50 });
      var echoAtm = _echoAtmState[0];
      var setEchoAtm = _echoAtmState[1];
      var awardXP = ctx.awardXP;
      var celebrate = ctx.celebrate;
      var _rawBeep = ctx.beep;
      var beep = typeof _rawBeep === 'function' ? function () {
        if (_echoIsGlobalMuted()) return;
        return _rawBeep.apply(null, arguments);
      } : null;
      useEffect(function () {
        if (typeof window === 'undefined' || !window.addEventListener) return;
        var onMute = function (ev) {
          var muted = (ev && ev.detail && typeof ev.detail.muted === 'boolean') ? ev.detail.muted : _echoIsGlobalMuted();
          if (muted && window._echoLabAC && typeof window._echoLabAC.suspend === 'function') {
            try { window._echoLabAC.suspend(); } catch (_) {}
          }
        };
        window.addEventListener('alloflow-mute-changed', onMute);
        return function () {
          window.removeEventListener('alloflow-mute-changed', onMute);
          // Close the lab's own AudioContext when the tool closes (browsers cap how many
          // can be open). A context shared through StemLab.audioContext is left alone.
          try {
            var ac = window._echoLabAC;
            var shared = !!(window.StemLab && typeof window.StemLab.audioContext === 'function');
            if (ac && !shared && typeof ac.close === 'function' && ac.state !== 'closed') ac.close();
            if (!shared) window._echoLabAC = null;
          } catch (_) {}
        };
      }, []);
      var ArrowLeft = (ctx.icons && ctx.icons.ArrowLeft) || function() { return null; };
      var isDark = ctx.isDark;
      var isContrast = ctx.isContrast;
      var gradeLevel = ctx.gradeLevel;
      var setStemLabTool = ctx.setStemLabTool;
      var theme = ctx.theme;
      var threeLoaded = (ctx.toolData && ctx.toolData._threeLoaded) || !!window.THREE;

      // ── State ──
      var webglErrState = useState(false);
      var webglError = webglErrState[0];
      var setWebglError = webglErrState[1];
      // `tab` is PERSISTED state and every view is a `tab === '<id>'` branch, so an
      // id this build does not know matched NONE of them: the tool rendered its
      // header and tab strip over an empty body -- a dead end that looks functional.
      // `|| 'sonar'` only catches null/empty. Allow-list the ids that actually have a
      // branch. Declared here, at the READ site, because any existing tab-id array
      // is assigned further down and `var` hoists the declaration, not the value.
      var TAB_IDS = ['biology', 'cave3d', 'doppler', 'ecology', 'sonar', 'sweepHunt', 'waves'];
      var tab = TAB_IDS.indexOf(d.tab) !== -1 ? d.tab : 'sonar';
      var TABS = [
        { id: 'sonar', label: t('stem.echolocation.sonar_vision', 'Sonar Vision'), icon: '\uD83E\uDD87' },
        { id: 'cave3d', label: t('stem.echolocation.3d_cave', '3D Cave'), icon: '\uD83D\uDD26' },
        { id: 'waves', label: t('stem.echolocation.sound_waves', 'Sound Waves'), icon: '\uD83C\uDF0A' },
        { id: 'doppler', label: t('stem.echolocation.doppler_effect', 'Doppler Effect'), icon: '\uD83D\uDEA8' },
        { id: 'biology', label: t('stem.echolocation.bat_biology', 'Bat Biology'), icon: '\uD83E\uDDA0' },
        { id: 'ecology', label: t('stem.echolocation.acoustic_ecology', 'Acoustic Ecology'), icon: '\uD83C\uDF33' },
        { id: 'sweepHunt', label: t('stem.echolocation.sweep_discovery', 'Sweep Discovery'), icon: '\uD83C\uDFB5' }
      ];

      // ── WCAG: Live region for SR announcements ──
      var liveRef = useRef(null);
      useEffect(function() {
        if (liveRef.current) return;
        var region = document.createElement('div');
        region.id = 'echolocation-a11y-live';
        region.setAttribute('aria-live', 'polite');
        region.setAttribute('aria-atomic', 'true');
        region.setAttribute('role', 'status');
        region.className = 'sr-only';
        region.style.cssText = 'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);border:0';
        document.body.appendChild(region);
        liveRef.current = region;
        return function() { if (region.parentNode) region.parentNode.removeChild(region); };
      }, []);

      var srAnnounce = function(msg) {
        if (typeof announceToSR === 'function') { announceToSR(msg); return; }
        if (liveRef.current) { liveRef.current.textContent = ''; setTimeout(function() { liveRef.current.textContent = msg; }, 50); }
      };

      // ── Reduced motion ──
      // The CSS blanket at the top of this file does NOTHING for canvas: a rAF
      // loop is not a CSS animation. This ref was written on mount and on media
      // query change but never read anywhere - an orphan setter, so all six
      // canvas loops ignored the preference. It now gates the three loops whose
      // motion is decorative (wave scroll, reflection scroll, soundscape
      // ambience): they keep redrawing, so slider changes still update the
      // frozen picture. Deliberately NOT gated: the doppler sim (relative
      // motion IS the lesson), the sonar hunt and the 3-D cave (motion the
      // user directly drives; cave bloom already halves under this preference).
      var reducedMotion = useRef(false);
      useEffect(function() {
        var mq = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
        reducedMotion.current = mq && mq.matches;
        if (mq && mq.addEventListener) {
          var handler = function(e) { reducedMotion.current = e.matches; };
          mq.addEventListener('change', handler);
          return function() { mq.removeEventListener('change', handler); };
        }
      }, []);

      // ═════════════════════════════════════════
      // TAB 1: SONAR VISION SIMULATOR
      // ═════════════════════════════════════════
      // ── Species selection state ──
      // 'insectivore' | 'frugivore' | null. A first visit (no key yet) starts straight in the
      // hunt as the Little Brown Bat, so the first thing a student does is fly and pulse;
      // "Change species" sets null, which opens the picker.
      var selectedPlayableSpecies = d.playableSpecies === undefined ? 'insectivore' : (d.playableSpecies || null);
      var currentSpeciesData = selectedPlayableSpecies ? PLAYABLE_SPECIES.find(function(s) { return s.id === selectedPlayableSpecies; }) : null;

      // HUD refresh. The sonar hunt and the 3D cave keep their live numbers (energy,
      // pulses, nearest echo, catches, game over) in refs that only reach the screen
      // on a re-render, and nothing re-rendered while you played: "Pulses 0",
      // "Discovered 0/0" and a full energy bar sat frozen. A slow tick redraws the HUD
      // a few times a second while one of those views is open and the page is visible.
      var hudTickState = useState(0);
      var setHudTick = hudTickState[1];
      useEffect(function() {
        var live = (tab === 'sonar' && !!selectedPlayableSpecies) || tab === 'cave3d';
        if (!live) return;
        var id = setInterval(function() {
          if (typeof document !== 'undefined' && document.hidden) return;
          setHudTick(function(n) { return (n + 1) % 100000; });
        }, 300);
        return function() { clearInterval(id); };
      }, [tab, selectedPlayableSpecies]);

      var sonarCanvasRef = useRef(null);
      var sonarBufferRef = useRef(null);
      var sonarAnimRef = useRef(null);
      var sonarKeysRef = useRef({});
      var sonarStateRef = useRef({
        batX: 100, batY: 250, batVx: 0, batVy: 0, facing: 1,
        flapPhase: 0, pulses: [], time: 0,
        discoveredIds: {}, discoveredCount: 0, totalObjects: 0,
        pulseCount: 0, nearestDist: 999, scene: 0,
        mothsCaught: 0, fruitCollected: 0, clarity: 0,
        energy: ENERGY_MAX, perching: false, pulseCooldownTimer: 0,
        mothEvasionMsg: '', mothEvasionTimer: 0, sonarJammed: false, sonarJamTimer: 0,
        drips: [], hiddenChamberFound: false
      });

      var sceneIdx = (typeof d.sonarScene === 'number' && isFinite(d.sonarScene)) ? d.sonarScene : 0;
      // Each bat has its own scene list: the fruit bat has no Cave (no fruit there), the
      // insect bat has no Tropical Canopy. Switching bats used to keep the old scene, so
      // a fruit bat could land in the fruitless cave with no scene button lit.
      if (selectedPlayableSpecies === 'frugivore' && sceneIdx === 0) sceneIdx = 3;
      if (selectedPlayableSpecies !== 'frugivore' && sceneIdx === 3) sceneIdx = 0;
      var customObjects = Array.isArray(d.customObjects) ? d.customObjects : [];

      function getActiveScene() {
        if (sceneIdx === 4) {
          return { name: t('stem.echolocation.custom', 'Custom'), desc: t('stem.echolocation.place_your_own_objects_and_explore', 'Place your own objects and explore.'), bg: '#0a0a1a', objects: customObjects };
        }
        var base = SCENES[sceneIdx] || SCENES[0];
        // Enrich cave scene with extra objects
        if (sceneIdx === 0 && !base._enriched) {
          base._enriched = true;
          // Spider webs
          base.objects.push({ type: 'web', id: 'web1', x: 150, y: 100, width: 80, height: 30, material: 'silk', reflectivity: 0.1 });
          base.objects.push({ type: 'web', id: 'web2', x: 500, y: 120, width: 60, height: 25, material: 'silk', reflectivity: 0.1 });
          // Bat colony on ceiling
          base.objects.push({ type: 'colony', id: 'col1', x: 280, y: 15, width: 100, height: 30, material: 'soft', reflectivity: 0.35 });
          // Hidden chamber entrance (narrow passage)
          base.objects.push({ type: 'passage', id: 'pass1', x: 740, y: 380, width: 15, height: 50, material: 'air', reflectivity: 0.05 });
          // Rare golden moth in hidden chamber area
          base.objects.push({ type: 'moth', id: 'mgold', x: 770, y: 400, radius: 10, material: 'soft', reflectivity: 0.5, moving: true, mothType: 'luna' });
        }
        // Assign moth types to existing moths if not set
        if (base.objects) {
          base.objects.forEach(function(obj) {
            if (obj.type === 'moth' && !obj.mothType) {
              var roll = Math.random();
              if (roll < 0.1) obj.mothType = 'tiger';
              else if (roll < 0.2) obj.mothType = 'luna';
              else if (roll < 0.25) obj.mothType = 'mosquito';
              else obj.mothType = 'regular';
            }
          });
        }
        return base;
      }

      // Picking a bat also moves to that bat's first scene and clears the old echo map.
      function pickPlayableSpecies(id) {
        var scene = id === 'frugivore' ? 3 : 0;
        updMulti({ playableSpecies: id, sonarScene: scene });
        resetSonarState(scene);
      }

      // ── Species Selection Screen ──
      function renderSpeciesSelection() {
        return h('div', { className: 'space-y-4' },
          h('div', { className: 'text-center' },
            h('div', { className: 'text-2xl mb-1' }, '\uD83E\uDD87'),
            h('div', { className: 'text-lg font-black ' + (isContrast ? 'text-white' : (isDark ? 'text-indigo-200' : 'text-indigo-800')) }, t('stem.echolocation.choose_your_bat_species', 'Choose Your Bat Species')),
            h('p', { className: 'text-xs mt-1 ' + (isContrast ? 'text-white' : (isDark ? 'text-slate-200' : 'text-slate-600')) },
              t('stem.echolocation.each_species_has_unique_echolocation_a', 'Each species has unique echolocation abilities and hunting strategies. Your choice changes how the sonar simulator works.'))
          ),
          h('div', { className: 'grid grid-cols-1 sm:grid-cols-2 gap-4', role: 'radiogroup', 'aria-label': t('stem.echolocation.select_bat_species', 'Select bat species') },
            PLAYABLE_SPECIES.map(function(sp) {
              var isSelected = selectedPlayableSpecies === sp.id;
              // Stat bar helper
              // `display` is the number the reader sees; `value`/`max` only size
              // the bar. The two came apart because some of these stats have a
              // real unit and others are relative game figures — beam width was
              // being shown as a bare "80", a normalised index that reads as a
              // measurement when the actual beam is 144 degrees wide.
              function statBar(label, value, max, barColor, display) {
                var pct = Math.round((value / max) * 100);
                return h('div', { className: 'mb-1' },
                  h('div', { className: 'flex justify-between text-[0.6875rem] ' + (isDark ? 'text-slate-200' : 'text-slate-600') },
                    h('span', null, label),
                    h('span', null, display == null ? Math.round(value) : display)),
                  h('div', { className: 'h-1.5 rounded-full overflow-hidden ' + (isDark ? 'bg-slate-700' : 'bg-slate-200') },
                    h('div', { style: { width: pct + '%', background: barColor }, className: 'h-full rounded-full transition-all motion-reduce:transition-none' }))
                );
              }
              return h('div', {
                key: sp.id,
                role: 'radio',
                'aria-checked': isSelected ? 'true' : 'false',
                'aria-label': sp.name + ', ' + sp.subtitle + '. ' + sp.desc,
                tabIndex: 0,
                onClick: function() { pickPlayableSpecies(sp.id); },
                onKeyDown: function(e) { if (e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickPlayableSpecies(sp.id); } },
                className: 'rounded-xl p-4 cursor-pointer transition-all motion-reduce:transition-none border-2 ' +
                  (isSelected
                    ? (isDark ? 'bg-indigo-900/60 border-indigo-400 ring-2 ring-indigo-400/40 shadow-lg shadow-indigo-500/20' : 'bg-indigo-50 border-indigo-500 ring-2 ring-indigo-300 shadow-lg')
                    : (isDark ? 'bg-slate-800/60 border-slate-700 hover:border-indigo-600 hover:bg-slate-800' : 'transition-colors motion-reduce:transition-none bg-white border-slate-200 hover:border-indigo-300 hover:shadow-md'))
              },
                h('div', { className: 'text-center mb-3' },
                  h('div', { className: 'text-3xl mb-1' }, sp.emoji),
                  h('div', { className: 'text-sm font-black ' + (isDark ? 'text-indigo-200' : 'text-indigo-800') }, sp.name),
                  h('div', { className: 'text-[0.6875rem] font-bold ' + (isDark ? 'text-indigo-400' : 'text-indigo-600') }, __alloT('stem.echolocation.' + (sp.id) + '_subtitle', sp.subtitle))),
                h('p', { className: 'text-[0.6875rem] mb-3 ' + (isDark ? 'text-slate-300' : 'text-slate-600') }, __alloT('stem.echolocation.' + (sp.id) + '_desc', sp.desc)),
                // Stats visualization
                h('div', { className: 'space-y-0.5 mb-3' },
                  statBar('Sonar Range', sp.sonarRange, 300, '#6366f1', 'relative ' + Math.round(sp.sonarRange / 250 * 100) + '%'),
                  // The beam really is this wide: sonarWidth is stored in radians
                  // and drives the sweep the simulator draws.
                  statBar('Beam Width', (sp.sonarWidth / Math.PI) * 100, 150, '#8b5cf6',
                    Math.round(sp.sonarWidth * 180 / Math.PI) + '°'),
                  // pulseCooldown counts animation frames between pulses, so at
                  // 60 fps this is a genuine rate — and it lands near the real
                  // search-phase rates these two species use.
                  statBar('Pulse Rate', (25 - sp.pulseCooldown), 20, '#06b6d4',
                    (60 / sp.pulseCooldown).toFixed(1) + '/s'),
                  statBar('Flight Speed', sp.speed, 5, '#10b981', 'relative ' + Math.round(sp.speed / 4 * 100) + '%'),
                  statBar('Energy Efficiency', (1 - sp.energyDrain) * 100, 100, '#f59e0b',
                    Math.round((1 - sp.energyDrain) * 100) + '%')
                ),
                h('div', { className: 'text-[0.6875rem] ' + (isDark ? 'text-slate-200' : 'text-slate-600') },
                  h('div', null, '\uD83C\uDF1F Prey: ' + sp.preyEmoji + ' ' + sp.preyLabel),
                  h('div', null, '\uD83D\uDD0A Sonar: ' + sp.sonarType)),
                // Select button
                h('span', {
                  'aria-hidden': 'true',
                  className: 'block text-center w-full mt-3 px-4 py-2 rounded-lg text-xs font-bold transition-all motion-reduce:transition-none ' +
                    (isSelected ? 'bg-indigo-600 text-white shadow-md' : (isDark ? 'bg-indigo-900/50 text-indigo-300 hover:bg-indigo-800' : 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200'))
                }, isSelected ? '\u2713 Selected' : 'Select ' + sp.name)
              );
            })
          ),
          // One note under both cards, not one inside each: it describes the
          // stat block as a whole, and duplicating it read as two claims.
          h('div', { className: 'text-[0.625rem] mb-2 ' + (isDark ? 'text-slate-400' : 'text-slate-500') },
            'Beam width, pulse rate and efficiency are real figures for this simulation. Range and flight speed are shown relative to the Little Brown Bat.'),
          // Science comparison
          selectedPlayableSpecies ? h('div', { className: 'rounded-xl p-3 ' + (isDark ? 'bg-indigo-900/20 border border-indigo-800/30' : 'bg-indigo-50 border border-indigo-200') },
            h('div', { className: 'text-xs font-bold mb-1 ' + (isDark ? 'text-indigo-300' : 'text-indigo-700') }, t('stem.echolocation.science_note', '\uD83E\uDDEC Science Note')),
            h('p', { className: 'text-[0.6875rem] ' + (isDark ? 'text-indigo-200' : 'text-indigo-800') },
              currentSpeciesData ? currentSpeciesData.scienceFact : ''),
            h('div', { className: 'mt-2 text-[0.6875rem] italic ' + (isDark ? 'text-indigo-400' : 'text-indigo-600') },
              currentSpeciesData ? currentSpeciesData.huntingTip : '')
          ) : null,
          // Start playing button (visible once species selected)
          selectedPlayableSpecies ? h('div', { className: 'text-center' },
            h('div', { className: 'text-[0.6875rem] mb-2 ' + (isDark ? 'text-slate-200' : 'text-slate-600') },
              t('stem.echolocation.species_selected_the_sonar_simulator_b', 'Species selected! The sonar simulator below is now configured for your bat.')),
            h('div', { className: 'text-[0.6875rem] ' + (isDark ? 'text-slate-200' : 'text-slate-600') },
              t('stem.echolocation.you_can_change_species_anytime_using_t', 'You can change species anytime using the toggle in the game HUD.'))
          ) : null
        );
      }

      // ═══════════════════════════════════════════════════════════════
      // Spatial echolocation has been extracted to standalone tool: stem_tool_echotrainer.js
      // These useRef hooks are preserved to maintain React hook call order (removing them would crash).
      var spatialAudioRef = useRef(null);
      var spatialMapRef = useRef(null);
      var spatialPlayerRef = useRef(null);
      var spatialCanvasRef = useRef(null);
      var spatialAnimRef = useRef(null);
      var spatialKeysRef = useRef(null);
      var spatialRevealRef = useRef(null);
      // (Spatial functions removed — see stem_tool_echotrainer.js)

      // ═══════════════════════════════════════════════════════════
      // ── 3D CAVE MODE — First-person echolocation in Three.js ──
      // ═══════════════════════════════════════════════════════════
      var cave3dRef = useRef(null);
      var cave3dEngineRef = useRef(null);
      var cave3dAnimRef = useRef(0);
      var cave3dRetryState = useState(0);
      var cave3dRetryNonce = cave3dRetryState[0];
      var setCave3dRetryNonce = cave3dRetryState[1];

      // Initialize Three.js cave — hoisted to top level to obey Rules of Hooks
      useEffect(function() {
          if (tab !== 'cave3d') return;
          var container = cave3dRef.current;
          if (!container || !window.THREE || cave3dEngineRef.current) return;
          var THREE = window.THREE;
          var eng = {};
          cave3dEngineRef.current = eng;

          // Scene
          eng.scene = new THREE.Scene();
          eng.scene.background = new THREE.Color(0x020208);
          eng.scene.fog = new THREE.Fog(0x020208, 1, 25);

          // Camera (first person bat view)
          eng.camera = new THREE.PerspectiveCamera(90, container.clientWidth / container.clientHeight, 0.1, 100);
          eng.camera.position.set(0, 2, 0);

          // Renderer
          var cnv = document.createElement('canvas');
          cnv.setAttribute('role', 'img');
          cnv.setAttribute('aria-label', t('stem.echolocation.cave_3d_visualization', '3D echolocation cave visualization. Use the camera controls and sonar pulse button to explore.'));
          cnv.style.width = '100%'; cnv.style.height = '100%'; cnv.style.display = 'block';
          cnv.tabIndex = 0; // keyboard flight needs a focus target (WCAG 2.1.4 focus scope)
          container.appendChild(cnv);
          try {
            eng.renderer = new THREE.WebGLRenderer({ canvas: cnv, antialias: true });
            setWebglError(false);
          } catch (err) {
            console.warn('[Echolocation] WebGL / 3D initialization failed:', err);
            setWebglError(true);
            cave3dEngineRef.current = null;
            return;
          }
          // A context lost AFTER init used to leave the cave black with no error state
          // and no way back. preventDefault is required or the context can never be
          // restored; then mirror the catch above — raise the SAME error the creation
          // path uses and null the engine ref, so the panel's Retry rebuilds rather
          // than reusing a dead engine.
          if (!cnv._echoLossBound) {
            cnv._echoLossBound = true;
            cnv.addEventListener('webglcontextlost', function (ev) {
              // StemLab.releaseGl force-loses a canvas that has left the page; that
              // is our own teardown (leaving the cave tab), not a failure.
              if (!cnv.isConnected) return;
              ev.preventDefault();
              console.warn('[Echolocation] WebGL context lost — offering Retry');
              cave3dEngineRef.current = null;
              setWebglError(true);
            });
          }
          function resizeCave3dViewport() {
            if (!container || !eng.renderer || !eng.camera) return;
            var cw = Math.max(240, container.clientWidth || 640);
            var ch = Math.max(200, container.clientHeight || 400);
            eng.camera.aspect = cw / ch;
            eng.camera.updateProjectionMatrix();
            eng.renderer.setSize(cw, ch, false);
            if (eng.renderer._alloComposer && typeof eng.renderer._alloComposer.setSize === 'function') {
              try { eng.renderer._alloComposer.setSize(cw, ch); } catch (_) {}
            }
          }
          resizeCave3dViewport();
          eng.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
          eng._resizeObserver = typeof window.ResizeObserver === 'function' ? new window.ResizeObserver(resizeCave3dViewport) : null;
          if (eng._resizeObserver) eng._resizeObserver.observe(container);
          window.addEventListener('resize', resizeCave3dViewport);
          eng._onWindowResize = resizeCave3dViewport;

          // ── Bloom post-processing (guarded, auto-fallback) — AlloFlow FX rollout ──
          // Dark cave scene: low threshold so the sonar-pulse highlights glow. Plain
          // render until the r128 addons load; any failure falls back to eng.renderer.render.
          eng.renderer._alloComposer = null;
          (function(){
            if (window.AlloPostFXEnabled === false) return;
            var _ens = function(cb){
              if (window.THREE && window.THREE.EffectComposer && window.THREE.UnrealBloomPass) { cb(); return; }
              var u = ['https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/shaders/CopyShader.js','https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/shaders/LuminosityHighPassShader.js','https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/postprocessing/EffectComposer.js','https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/postprocessing/RenderPass.js','https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/postprocessing/ShaderPass.js','https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/postprocessing/UnrealBloomPass.js'];
              if(window._isDesktopBundledApp===true){cb();return;} var _sri=["sha384-nhO9toQuMo5osCuA0l+YFpSqscZWxDu251Bnho2gD3kSPv1neEwHg0LyEmrA+mPj","sha384-mY+ii969jnDCI2HjRHftH2NZVkIO5ZGUkcnGCg3oVJ3kVstWQXwerYWBg+nbUG4R","sha384-GkidzTYmQg24v13sa3xhBBbvOLbVLO1QxfyKLdOWweQqNqS/iWwUst2T1fER2Xrg","sha384-2EpLreWSFuZsk4hcSplXLhlHd/wzvDNF907bTGIXSXM0SlhJNzy4YK0DhBFvkFEs","sha384-I3lsvPeDJYFrEAzn/TA0yhc/SCYKwpyfyq8lKzHYKohu43H9f7xc/Q9ZWgSVUDl3","sha384-aVQ2QnWkoxhOefDB0YZB64OPVzujvccydpcC7UqMDJUK0ChwA382zOHmrWHGDRRa"]; var i=0; (function n(){ if(i>=u.length){cb();return;} var s=document.createElement("script"); s.src=u[i]; s.integrity=_sri[i]; s.crossOrigin="anonymous"; s.referrerPolicy="no-referrer"; s.onload=function(){i++;n();}; s.onerror=function(){i++;n();}; document.head.appendChild(s); })();
            };
            _ens(function(){
              try {
                var T=window.THREE; if(!T||!T.EffectComposer||!T.RenderPass||!T.UnrealBloomPass) return;
                var rm=!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);
                var lp=rm||(!!navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=4); var rs=lp?0.5:1;
                var cc=new T.EffectComposer(eng.renderer);
                cc.addPass(new T.RenderPass(eng.scene, eng.camera));
                cc.addPass(new T.UnrealBloomPass(new T.Vector2(Math.max(1,Math.round((container.clientWidth)*rs)),Math.max(1,Math.round((container.clientHeight)*rs))), lp?0.60:0.85, 0.4, 0.62)); // lower threshold: sonar-impact lights now genuinely bloom in the dark cave
                eng.renderer._alloComposer=cc;
              } catch(e){ try{ eng.renderer._alloComposer=null; }catch(_){} }
            });
          })();

          // Ambient & subtle subterranean depth lighting (cave stays dark until pulsed)
          eng.ambient = new THREE.AmbientLight(0x111528, 0.18);
          eng.scene.add(eng.ambient);
          if (typeof THREE.HemisphereLight === 'function') {
            eng.hemi = new THREE.HemisphereLight(0x1e2948, 0x050814, 0.22);
            eng.scene.add(eng.hemi);
          }

          // Subtle drifting cave mineral / bioluminescent dust motes (GLSL shader with HC bypass)
          var _caveIsHc = !!(isContrast || (typeof document !== 'undefined' && document.documentElement && document.documentElement.classList && document.documentElement.classList.contains('theme-contrast')));
          eng._isHc = _caveIsHc;
          eng._dustPoints = null;
          eng._dustUniforms = null;
          eng._shaderTime = 1.4;
          if (!_caveIsHc && typeof THREE.BufferGeometry === 'function' && typeof THREE.Float32BufferAttribute === 'function' && typeof THREE.Points === 'function') {
            var dCount = 110;
            var dPos = new Float32Array(dCount * 3);
            var dSeed = new Float32Array(dCount);
            var dTone = new Float32Array(dCount);
            for (var di = 0; di < dCount; di++) {
              dPos[di * 3] = ((di * 73) % 180) * 0.1 - 9;
              dPos[di * 3 + 1] = 0.4 + ((di * 41) % 52) * 0.1;
              dPos[di * 3 + 2] = ((di * 97) % 340) * 0.1 - 17;
              dSeed[di] = (di * 0.6180339) % 1;
              dTone[di] = ((di * 37) % 100) * 0.01;
            }
            var dGeo = new THREE.BufferGeometry();
            dGeo.setAttribute('position', new THREE.Float32BufferAttribute(dPos, 3));
            dGeo.setAttribute('aSeed', new THREE.Float32BufferAttribute(dSeed, 1));
            dGeo.setAttribute('aTone', new THREE.Float32BufferAttribute(dTone, 1));
            if (typeof THREE.ShaderMaterial === 'function') {
              eng._dustUniforms = {
                uTime: { value: 1.4 },
                uSonarFlash: { value: 0.0 }
              };
              var dMat = new THREE.ShaderMaterial({
                uniforms: eng._dustUniforms,
                vertexShader: [
                  'uniform float uTime;',
                  'uniform float uSonarFlash;',
                  'attribute float aSeed;',
                  'attribute float aTone;',
                  'varying float vTone;',
                  'varying float vGlow;',
                  'void main() {',
                  '  vTone = aTone;',
                  '  vec3 p = position;',
                  '  float ph = aSeed * 6.2831853;',
                  '  p.x += sin(uTime * 0.34 + ph) * 0.24;',
                  '  p.y += sin(uTime * 0.42 + ph * 1.7) * 0.18;',
                  '  p.z += cos(uTime * 0.28 + ph * 1.2) * 0.24;',
                  '  vGlow = (0.48 + 0.52 * sin(uTime * (1.4 + aSeed * 2.2) + ph)) * (1.0 + uSonarFlash * 1.15);',
                  '  vec4 mvPos = modelViewMatrix * vec4(p, 1.0);',
                  '  float sz = (18.0 + aSeed * 16.0) * (1.0 + uSonarFlash * 0.35);',
                  '  gl_PointSize = clamp(sz / max(1.0, -mvPos.z), 1.8, 10.0);',
                  '  gl_Position = projectionMatrix * mvPos;',
                  '}'
                ].join('\n'),
                fragmentShader: [
                  'varying float vTone;',
                  'varying float vGlow;',
                  'void main() {',
                  '  float d = length(gl_PointCoord - vec2(0.5));',
                  '  if (d > 0.5) discard;',
                  '  float core = smoothstep(0.5, 0.05, d);',
                  '  vec3 cyanMote = vec3(0.40, 0.91, 0.98);',
                  '  vec3 amethystMote = vec3(0.68, 0.52, 0.99);',
                  '  vec3 emeraldMote = vec3(0.24, 0.92, 0.68);',
                  '  vec3 col = vTone < 0.5 ? mix(cyanMote, amethystMote, vTone * 2.0) : mix(amethystMote, emeraldMote, (vTone - 0.5) * 2.0);',
                  '  gl_FragColor = vec4(col, clamp(core * core * 0.52 * vGlow, 0.0, 0.92));',
                  '}'
                ].join('\n'),
                transparent: true,
                depthWrite: false,
                blending: THREE.AdditiveBlending
              });
              eng._dustPoints = new THREE.Points(dGeo, dMat);
              eng.scene.add(eng._dustPoints);
            } else if (typeof THREE.PointsMaterial === 'function') {
              var dCv = document.createElement('canvas');
              dCv.width = 32; dCv.height = 32;
              var dCx = dCv.getContext && dCv.getContext('2d');
              if (dCx) {
                var dg = dCx.createRadialGradient(16, 16, 0, 16, 16, 15);
                dg.addColorStop(0, 'rgba(165,243,252,0.85)');
                dg.addColorStop(0.5, 'rgba(99,102,241,0.32)');
                dg.addColorStop(1, 'rgba(99,102,241,0)');
                dCx.fillStyle = dg;
                dCx.fillRect(0, 0, 32, 32);
                var dTex = new THREE.CanvasTexture(dCv);
                var dMatFb = new THREE.PointsMaterial({
                  map: dTex, size: 0.16, transparent: true, opacity: 0.34,
                  depthWrite: false, blending: THREE.AdditiveBlending
                });
                eng._dustPoints = new THREE.Points(dGeo, dMatFb);
                eng.scene.add(eng._dustPoints);
              }
            }
          }

          // ── Build sculpted limestone cave geometry (displaced karst rock walls + subtle stalactites) ──
          function sculptLimestoneBox(w, h, d, seed) {
            var geo = new THREE.BoxGeometry(w, h, d, 5, 6, 5);
            var pos = geo.attributes.position;
            for (var vi = 0; vi < pos.count; vi++) {
              var vx = pos.getX(vi), vy = pos.getY(vi), vz = pos.getZ(vi);
              // Sedimentary bedding strata + organic karst fracture relief
              var strata = Math.sin(vy * 2.1 + seed * 1.7) * 0.16;
              var fracture = Math.sin(vx * 1.35 + vz * 0.95 + seed * 3.1) * Math.cos(vy * 1.25 - vz * 0.75 + seed) * 0.24;
              var micro = Math.cos(vx * 3.1 - vy * 2.6 + vz * 2.2 + seed * 5.3) * 0.08;
              var disp = strata + fracture + micro;
              var nLen = Math.hypot(vx, vz) || 1;
              pos.setXYZ(vi, vx + (vx / nLen) * disp, vy + micro * 0.35, vz + (vz / nLen) * disp);
            }
            pos.needsUpdate = true;
            geo.computeVertexNormals();
            return geo;
          }
          function sculptCavePlane(w, d, segs, amp, seed) {
            var geo = new THREE.PlaneGeometry(w, d, segs, segs);
            var pos = geo.attributes.position;
            for (var vi = 0; vi < pos.count; vi++) {
              var px = pos.getX(vi), py = pos.getY(vi);
              var relief = (Math.sin(px * 0.45 + seed) * Math.cos(py * 0.38 - seed * 0.6) + 0.5 * Math.sin((px - py) * 0.9 + seed * 2.1)) * amp;
              pos.setZ(vi, relief);
            }
            pos.needsUpdate = true;
            geo.computeVertexNormals();
            return geo;
          }
          // Floor (sculpted limestone floor relief)
          var floorGeo = sculptCavePlane(40, 40, 22, 0.14, 1.2);
          var floorMat = new THREE.MeshStandardMaterial({ color: 0x1a1a2e, roughness: 0.93, metalness: 0.05 });
          var floor = new THREE.Mesh(floorGeo, floorMat);
          floor.rotation.x = -Math.PI / 2; floor.position.y = 0;
          eng.scene.add(floor);

          // Ceiling (sculpted karst vault)
          var ceilGeo = sculptCavePlane(40, 40, 22, 0.22, 4.7);
          var ceilMat = new THREE.MeshStandardMaterial({ color: 0x0c0e1d, roughness: 0.9, metalness: 0.06 });
          var ceil = new THREE.Mesh(ceilGeo, ceilMat);
          ceil.rotation.x = Math.PI / 2; ceil.position.y = 6;
          eng.scene.add(ceil);

          // Cave walls (sculpted noise-displaced limestone rock segments)
          eng.walls = [];
          var wallMat = new THREE.MeshStandardMaterial({ color: 0x222542, roughness: 0.88, metalness: 0.06 });
          // Left wall segments
          for (var wi = 0; wi < 10; wi++) {
            var wGeo = sculptLimestoneBox(2.4 + (wi % 3) * 0.55, 7.2, 4.4, wi * 2.13 + 0.5);
            var wMesh = new THREE.Mesh(wGeo, wallMat.clone());
            wMesh.position.set(-8.2 - ((wi * 37) % 10) * 0.18, 3, wi * 4 - 18 + ((wi * 19) % 10 - 5) * 0.22);
            eng.scene.add(wMesh); eng.walls.push(wMesh);
          }
          // Right wall segments (leaving side-chamber entrance gap near z=0..3)
          for (var wr = 0; wr < 10; wr++) {
            var rwGeo = sculptLimestoneBox(2.4 + ((wr + 1) % 3) * 0.55, 7.2, 4.4, wr * 3.07 + 7.1);
            var rwMesh = new THREE.Mesh(rwGeo, wallMat.clone());
            rwMesh.position.set(8.2 + ((wr * 29) % 10) * 0.18, 3, wr * 4 - 18 + ((wr * 23) % 10 - 5) * 0.22);
            eng.scene.add(rwMesh); eng.walls.push(rwMesh);
          }
          // Subtle limestone stalactites hanging from cave vault (kept outside the r < 2.5 spawn clearance zone)
          var stalMat = new THREE.MeshStandardMaterial({ color: 0x2a2f4f, roughness: 0.82, metalness: 0.08 });
          for (var sti = 0; sti < 14; sti++) {
            var stX = ((sti * 53) % 110) * 0.1 - 5.5;
            var stZ = ((sti * 97) % 320) * 0.1 - 16;
            if (Math.hypot(stX, stZ) < 2.8) stZ += 4.2;
            var stLen = 0.75 + ((sti * 29) % 10) * 0.14;
            var stRad = 0.16 + ((sti * 17) % 7) * 0.025;
            var stGeo = new THREE.ConeGeometry(stRad, stLen, 7, 3);
            var stPos = stGeo.attributes.position;
            for (var svi = 0; svi < stPos.count; svi++) {
              var sx = stPos.getX(svi), sy = stPos.getY(svi), sz = stPos.getZ(svi);
              var flute = 1 + 0.18 * Math.sin(Math.atan2(sz, sx) * 5 + sy * 4 + sti);
              stPos.setXYZ(svi, sx * flute, sy, sz * flute);
            }
            stPos.needsUpdate = true;
            stGeo.computeVertexNormals();
            var stMesh = new THREE.Mesh(stGeo, stalMat.clone());
            stMesh.rotation.x = Math.PI;
            stMesh.position.set(stX, 6.0 - stLen * 0.45, stZ);
            eng.scene.add(stMesh);
            eng.walls.push(stMesh);
          }

          // ── Side chamber (branching passage with high-value insects) ──
          var chamberMat = new THREE.MeshStandardMaterial({ color: 0x1c1f38, roughness: 0.87, metalness: 0.06 });
          var chamberWalls = [
            { pos: [14, 3, -2], size: [2.2, 7.2, 8] },  // back wall
            { pos: [14, 3, 6], size: [2.2, 7.2, 8] },   // front wall
            { pos: [18, 3, 2], size: [2.2, 7.2, 12] },  // far wall
            { pos: [10, 3, -2], size: [2.2, 7.2, 2.2] }, // entrance right
            { pos: [10, 3, 4], size: [2.2, 7.2, 2.2] },  // entrance left
          ];
          chamberWalls.forEach(function(cw, cwi) {
            var cwGeo = sculptLimestoneBox(cw.size[0], cw.size[1], cw.size[2], 31.4 + cwi * 5.7);
            var cwMesh = new THREE.Mesh(cwGeo, chamberMat.clone());
            cwMesh.position.set(cw.pos[0], cw.pos[1], cw.pos[2]);
            eng.scene.add(cwMesh); eng.walls.push(cwMesh);
          });
          eng._sonarRaycaster = typeof THREE.Raycaster === 'function' ? new THREE.Raycaster() : null;
          eng._sonarConeOffsets = [
            [0, 0],
            [0.21, 0], [-0.21, 0], [0, 0.21], [0, -0.21],
            [0.15, 0.15], [-0.15, 0.15], [0.15, -0.15], [-0.15, -0.15],
            [0.44, 0], [-0.44, 0], [0, 0.44], [0, -0.44],
            [0.31, 0.31], [-0.31, 0.31], [0.31, -0.31], [-0.31, -0.31]
          ];
          // Chamber floor
          var chFloor = new THREE.Mesh(new THREE.PlaneGeometry(10, 14), new THREE.MeshStandardMaterial({ color: 0x15152a, roughness: 0.9 }));
          chFloor.rotation.x = -Math.PI / 2; chFloor.position.set(14, 0.01, 2);
          eng.scene.add(chFloor);
          // Glowing amethyst crystal cluster (landmark in side chamber) with GLSL Fresnel subsurface & facet refraction
          var crystalGeo = new THREE.ConeGeometry(0.32, 1.65, 6);
          var crystalMat = new THREE.MeshStandardMaterial({ color: 0x8b5cf6, emissive: 0x5b21b6, emissiveIntensity: 0.85, roughness: 0.18, metalness: 0.55 });
          eng._crystalUniforms = { uTime: { value: 1.4 }, uSonarResonance: { value: 0.0 } };
          if (!_caveIsHc && typeof crystalMat.onBeforeCompile === 'function') {
            crystalMat.customProgramCacheKey = function() { return 'allo_echo_amethyst_sss_v1'; };
            crystalMat.onBeforeCompile = function(shader) {
              shader.uniforms.uTime = eng._crystalUniforms.uTime;
              shader.uniforms.uSonarResonance = eng._crystalUniforms.uSonarResonance;
              shader.vertexShader = shader.vertexShader
                .replace('#include <common>', '#include <common>\nvarying vec3 vCrysPos;')
                .replace('#include <begin_vertex>', '#include <begin_vertex>\nvCrysPos = transformed;');
              shader.fragmentShader = shader.fragmentShader
                .replace('#include <common>', '#include <common>\nuniform float uTime;\nuniform float uSonarResonance;\nvarying vec3 vCrysPos;')
                .replace('#include <lights_fragment_end>', [
                  '#include <lights_fragment_end>',
                  'vec3 crN = normalize(normal);',
                  'vec3 crV = normalize(geometry.viewDir);',
                  'float crFres = pow(1.0 - clamp(dot(crN, crV), 0.0, 1.0), 2.35);',
                  'float crFacet = 0.5 + 0.5 * sin(vCrysPos.y * 14.0 - uTime * 1.9 + vCrysPos.x * 10.0 - vCrysPos.z * 8.0);',
                  'float crCore = smoothstep(-0.8, 0.8, vCrysPos.y);',
                  'vec3 sssCol = mix(vec3(0.45, 0.16, 0.88), vec3(0.82, 0.56, 1.0), crFacet * 0.65 + crCore * 0.35);',
                  'vec3 sonarTint = vec3(0.22, 0.85, 0.98) * (uSonarResonance * (0.45 + 0.75 * crFres));',
                  'totalEmissiveRadiance += sssCol * (crFres * 0.95 + 0.24 * crFacet) + sonarTint;'
                ].join('\n'));
            };
          }
          var crystal = new THREE.Mesh(crystalGeo, crystalMat);
          crystal.position.set(14, 0.82, 2); eng.scene.add(crystal);
          eng._crystalPos = crystal.position.clone();
          var shardGeo = new THREE.ConeGeometry(0.18, 0.95, 5);
          var shardA = new THREE.Mesh(shardGeo, crystalMat);
          shardA.position.set(14.32, 0.48, 2.22); shardA.rotation.set(0.22, 0, -0.32); eng.scene.add(shardA);
          var shardB = new THREE.Mesh(shardGeo, crystalMat);
          shardB.position.set(13.68, 0.42, 1.80); shardB.rotation.set(-0.18, 0, 0.28); eng.scene.add(shardB);
          // Crystal point light (pulses softly in animate loop)
          var crystalLight = new THREE.PointLight(0x8b5cf6, 0.55, 6.5);
          crystalLight.position.set(14, 1.6, 2); eng.scene.add(crystalLight);
          eng._crystalLight = crystalLight;
          // Shared geometry for shimmering echo-return interference rebound arcs
          eng._echoArcs = [];
          eng._echoArcGeo = (!_caveIsHc && typeof THREE.SphereGeometry === 'function')
            ? new THREE.SphereGeometry(0.62, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.40)
            : null;
          // High-value Luna Moths in the chamber. Initialize eng.moths up
          // front — the previous ordering only created this array at line
          // ~926, AFTER this loop pushed into it via spawnInsect, so mounting
          // the tool crashed with "Cannot read properties of undefined
          // (reading 'push')". spawnInsect is function-declared later so
          // hoisting makes the call legal; it's the backing array that was
          // missing.
          if (!eng.moths) eng.moths = [];
          for (var lmi = 0; lmi < 3; lmi++) {
            spawnInsect({ name: t('stem.echolocation.luna_moth', 'Luna Moth'), color: 0x88ffcc, energy: 25, size: 0.22, speed: 0.2 });
            eng.moths[eng.moths.length - 1].position.set(12 + Math.random() * 4, 2 + Math.random() * 2, -1 + Math.random() * 6);
            eng.moths[eng.moths.length - 1]._baseY = eng.moths[eng.moths.length - 1].position.y;
          }

          // Stalactites (hanging from ceiling)
          for (var si = 0; si < 8; si++) {
            var sGeo = new THREE.ConeGeometry(0.3 + Math.random() * 0.4, 1 + Math.random() * 2, 6);
            var sMesh = new THREE.Mesh(sGeo, new THREE.MeshStandardMaterial({ color: 0x2a2a4a, roughness: 0.8 }));
            sMesh.position.set((Math.random() - 0.5) * 12, 5.5 - Math.random(), (Math.random() - 0.5) * 30);
            // Keep the start point (0, 2, 0) clear, so the bat never spawns inside rock.
            if (Math.hypot(sMesh.position.x, sMesh.position.z) < 2.5) sMesh.position.x += sMesh.position.x < 0 ? -3 : 3;
            sMesh.rotation.z = Math.PI; // point downward
            eng.scene.add(sMesh); eng.walls.push(sMesh);
          }

          // Stalagmites (rising from floor)
          for (var gi = 0; gi < 6; gi++) {
            var gGeo = new THREE.ConeGeometry(0.2 + Math.random() * 0.3, 0.8 + Math.random() * 1.5, 6);
            var gMesh = new THREE.Mesh(gGeo, new THREE.MeshStandardMaterial({ color: 0x222244, roughness: 0.8 }));
            gMesh.position.set((Math.random() - 0.5) * 10, (0.8 + Math.random() * 1.5) / 2, (Math.random() - 0.5) * 25);
            if (Math.hypot(gMesh.position.x, gMesh.position.z) < 2.5) gMesh.position.x += gMesh.position.x < 0 ? -3 : 3;
            eng.scene.add(gMesh); eng.walls.push(gMesh);
          }

          // Moths (glowing targets to find)
          eng.moths = [];
          var mothMat = new THREE.MeshBasicMaterial({ color: 0x44ff88, transparent: true, opacity: 0.0 });
          for (var mi = 0; mi < 5; mi++) {
            var mGeo = new THREE.SphereGeometry(0.15, 8, 8);
            var mMesh = new THREE.Mesh(mGeo, mothMat.clone());
            mMesh.position.set((Math.random() - 0.5) * 12, 1.5 + Math.random() * 3, (Math.random() - 0.5) * 25);
            mMesh._found = false;
            mMesh._baseY = mMesh.position.y;
            eng.scene.add(mMesh); eng.moths.push(mMesh);
          }

          // Sonar pulses (expanding ring meshes)
          eng.pulses = [];
          eng.clock = new THREE.Clock();
          eng.batPos = eng.camera.position.clone();
          eng.euler = new THREE.Euler(0, 0, 0, 'YXZ');
          eng.velocity = { x: 0, y: 0, z: 0 };
          eng.mothsFound = 0;
          eng.mothsCaught = 0;
          eng.score = 0;

          // ── Energy system ──
          eng.energy = 100; // 0-100
          eng.energyMax = 100;
          eng.energyDrain = 0.12; // per second while flying
          eng.perching = false;
          eng.perchRegen = 8; // per second while perched
          eng.gameOver = false;
          eng.survivalTime = 0;
          eng.highScore = (function () {
            try { return _echoSafeJsonParse(localStorage.getItem('echo3d_highscore') || '{}', {}); } catch (e) { return {}; }
          })();

          // ── Insect types (different food values) ──
          var INSECT_TYPES = [
            { name: t('stem.echolocation.moth', 'Moth'), color: 0x44ff88, energy: 15, size: 0.15, speed: 0.3 },
            { name: t('stem.echolocation.luna_moth_2', 'Luna Moth'), color: 0x88ffcc, energy: 25, size: 0.22, speed: 0.2 },
            { name: t('stem.echolocation.mosquito_swarm', 'Mosquito Swarm'), color: 0xaaaacc, energy: 8, size: 0.1, speed: 0.5 },
            { name: t('stem.echolocation.beetle', 'Beetle'), color: 0xffaa44, energy: 20, size: 0.18, speed: 0.15 }
          ];

          // Spawn initial insects (with luminous sonar-reveal target halo)
          function spawnInsect(type) {
            var iType = type || INSECT_TYPES[Math.floor(Math.random() * INSECT_TYPES.length)];
            var mGeo = new THREE.SphereGeometry(iType.size, 12, 10);
            var mMat = new THREE.MeshBasicMaterial({ color: iType.color, transparent: true, opacity: 0.0 });
            var mMesh = new THREE.Mesh(mGeo, mMat);
            mMesh.position.set((Math.random() - 0.5) * 14, 1 + Math.random() * 4, (Math.random() - 0.5) * 28);
            var haloGeo = new THREE.SphereGeometry(iType.size * 2.15, 10, 8);
            var haloMat = new THREE.MeshBasicMaterial({
              color: 0x38bdf8, transparent: true, opacity: 0.0,
              depthWrite: false, blending: THREE.AdditiveBlending
            });
            var haloMesh = new THREE.Mesh(haloGeo, haloMat);
            mMesh.add(haloMesh);
            mMesh._halo = haloMesh;
            mMesh._type = iType;
            mMesh._found = false;
            mMesh._caught = false;
            mMesh._baseY = mMesh.position.y;
            mMesh._movePhase = Math.random() * 6.28;
            eng.scene.add(mMesh);
            eng.moths.push(mMesh);
            return mMesh;
          }

          // Replace static moths with spawned insects
          eng.moths.forEach(function(m) { eng.scene.remove(m); m.geometry.dispose(); m.material.dispose(); });
          eng.moths = [];
          for (var ii = 0; ii < 8; ii++) spawnInsect();

          // Respawn timer
          eng._respawnTimer = 0;

          // Controls
          // preventDefault on flight keys so the page doesn't scroll
          // out from under the bat. (WASD don't scroll, but Space and
          // arrow keys do, and the original bug class felt like
          // "the controls don't work" even when keys were registering.)
          eng.keys = {};
          var _CAVE_FLIGHT_CODES = { KeyW: 1, KeyA: 1, KeyS: 1, KeyD: 1, KeyE: 1, KeyP: 1, KeyR: 1, Space: 1, ShiftLeft: 1, ShiftRight: 1, ArrowUp: 1, ArrowDown: 1, ArrowLeft: 1, ArrowRight: 1 };
          eng._keyDown = function(e) {
            if (e.isComposing || e.keyCode === 229) return;
            // WCAG 2.1.4: flight keys act only while the cave has focus or the mouse is locked.
            if (!eng._locked && (e.ctrlKey || e.metaKey || e.altKey || !e.target || !e.target.nodeType || !container.contains(e.target))) return;
            if (_CAVE_FLIGHT_CODES[e.code]) {
              eng.keys[e.code] = true;
              e.preventDefault();
            }
          };
          eng._keyUp = function(e) {
            if (_CAVE_FLIGHT_CODES[e.code]) {
              eng.keys[e.code] = false;
              e.preventDefault();
            }
          };
          document.addEventListener('keydown', eng._keyDown);
          document.addEventListener('keyup', eng._keyUp);

          // Mouse look
          eng._mouseMove = function(e) {
            if (!eng._locked) return;
            eng.euler.setFromQuaternion(eng.camera.quaternion);
            eng.euler.y -= e.movementX * 0.002;
            eng.euler.x -= e.movementY * 0.002;
            eng.euler.x = Math.max(-1.2, Math.min(1.2, eng.euler.x));
            eng.camera.quaternion.setFromEuler(eng.euler);
          };
          document.addEventListener('mousemove', eng._mouseMove);
          cnv.addEventListener('click', function() { try { cnv.focus({ preventScroll: true }); } catch (_e) {} cnv.requestPointerLock(); });

          // ── Touch controls for 3D cave (mobile) ──
          var _caveTouchLookId = null, _caveTouchLookStart = null;
          var _caveTouchMoveId = null, _caveTouchMoveStart = null;
          cnv.addEventListener('touchstart', function(ev) {
            ev.preventDefault(); eng._locked = true;
            for (var ti = 0; ti < ev.changedTouches.length; ti++) {
              var tch = ev.changedTouches[ti];
              if (tch.clientX < window.innerWidth / 2 && _caveTouchMoveId === null) {
                _caveTouchMoveId = tch.identifier; _caveTouchMoveStart = { x: tch.clientX, y: tch.clientY };
              } else if (_caveTouchLookId === null) {
                _caveTouchLookId = tch.identifier; _caveTouchLookStart = { x: tch.clientX, y: tch.clientY };
              }
            }
          }, { passive: false });
          cnv.addEventListener('touchmove', function(ev) {
            ev.preventDefault();
            for (var ti = 0; ti < ev.changedTouches.length; ti++) {
              var tch = ev.changedTouches[ti];
              if (tch.identifier === _caveTouchLookId && _caveTouchLookStart) {
                eng.euler.setFromQuaternion(eng.camera.quaternion);
                eng.euler.y -= (tch.clientX - _caveTouchLookStart.x) * 0.004;
                eng.euler.x -= (tch.clientY - _caveTouchLookStart.y) * 0.004;
                eng.euler.x = Math.max(-1.2, Math.min(1.2, eng.euler.x));
                eng.camera.quaternion.setFromEuler(eng.euler);
                _caveTouchLookStart = { x: tch.clientX, y: tch.clientY };
              } else if (tch.identifier === _caveTouchMoveId && _caveTouchMoveStart) {
                var mx = tch.clientX - _caveTouchMoveStart.x;
                var mz = tch.clientY - _caveTouchMoveStart.y;
                eng.keys['KeyW'] = mz < -20; eng.keys['KeyS'] = mz > 20;
                eng.keys['KeyA'] = mx < -20; eng.keys['KeyD'] = mx > 20;
              }
            }
          }, { passive: false });
          cnv.addEventListener('touchend', function(ev) {
            for (var ti = 0; ti < ev.changedTouches.length; ti++) {
              var tch = ev.changedTouches[ti];
              if (tch.identifier === _caveTouchMoveId) { _caveTouchMoveId = null; _caveTouchMoveStart = null; eng.keys['KeyW'] = false; eng.keys['KeyS'] = false; eng.keys['KeyA'] = false; eng.keys['KeyD'] = false; }
              if (tch.identifier === _caveTouchLookId) { _caveTouchLookId = null; _caveTouchLookStart = null; }
            }
          }, { passive: false });
          eng._pointerLockChange = function() { eng._locked = document.pointerLockElement === cnv; };
          document.addEventListener('pointerlockchange', eng._pointerLockChange);

          // ── Animate ──
          function animate() {
            cave3dAnimRef.current = requestAnimationFrame(animate);
            if (typeof document !== 'undefined' && document.hidden) { eng.clock.getDelta(); return; }
            var dt = Math.min(eng.clock.getDelta(), 0.1);
            var t = eng.clock.getElapsedTime();

            // ── Game over check ──
            // Restart must be handled before the game-over early return.
            if (eng.gameOver && eng.keys['KeyR']) {
              eng.gameOver = false;
              eng.energy = eng.energyMax;
              eng.mothsCaught = 0;
              eng.score = 0;
              eng.survivalTime = 0;
              eng.camera.position.set(0, 2, 0);
              eng.moths.forEach(function(m) { eng.scene.remove(m); m.geometry.dispose(); m.material.dispose(); });
              eng.moths = [];
              for (var ri = 0; ri < 8; ri++) spawnInsect();
            }
            if (eng.gameOver) {
              eng.renderer.render(eng.scene, eng.camera);
              return;
            }
            eng.survivalTime += dt;

            // Compute drain before the energy update that consumes it.
            var difficultyMult = 1 + (eng.survivalTime / 120) * 0.5;
            var currentDrain = eng.energyDrain * difficultyMult;

            // ── Energy system ──
            var isMoving = eng.keys['KeyW'] || eng.keys['ArrowUp'] || eng.keys['KeyS'] || eng.keys['ArrowDown'] || eng.keys['KeyA'] || eng.keys['ArrowLeft'] || eng.keys['KeyD'] || eng.keys['ArrowRight'];
            // Perching: press P or land on floor (y < 0.8)
            var nearFloor = eng.camera.position.y < 0.8;
            var nearCeiling = eng.camera.position.y > 5.2;
            eng.perching = eng.keys['KeyP'] || nearFloor || nearCeiling;

            if (eng.perching) {
              // Regenerate energy while perched
              eng.energy = Math.min(eng.energyMax, eng.energy + eng.perchRegen * dt);
            } else if (isMoving) {
              // Drain energy while flying
              eng.energy -= currentDrain * 60 * dt;
            } else {
              // Hovering drains less
              eng.energy -= currentDrain * 20 * dt;
            }
            // Sonar pulses cost energy
            // (handled below in pulse emission)

            // Game over when energy hits 0
            if (eng.energy <= 0) {
              eng.energy = 0;
              eng.gameOver = true;
              // Save high score to localStorage
              try {
                var hs = _echoSafeJsonParse(localStorage.getItem('echo3d_highscore') || '{}', {});
                if (!hs.score || eng.score > hs.score) {
                  hs = { score: eng.score, caught: eng.mothsCaught, time: Math.round(eng.survivalTime) };
                  localStorage.setItem('echo3d_highscore', JSON.stringify(hs));
                }
                eng.highScore = hs;
              } catch(e) {}
              if (addToast) addToast('\uD83E\uDD87 Out of energy! Score: ' + eng.score + ' \u2022 ' + eng.mothsCaught + ' insects \u2022 ' + Math.round(eng.survivalTime) + 's. Press R to restart.', 'error');
            }



            // Movement (WASD) — only if not game over
            var fwd = new THREE.Vector3();
            eng.camera.getWorldDirection(fwd); fwd.y = 0; fwd.normalize();
            var right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
            var moveSpeed = eng.perching ? 0 : 4;
            var prevPos = eng.camera.position.clone();
            if (eng.keys['KeyW'] || eng.keys['ArrowUp']) eng.camera.position.addScaledVector(fwd, moveSpeed * dt);
            if (eng.keys['KeyS'] || eng.keys['ArrowDown']) eng.camera.position.addScaledVector(fwd, -moveSpeed * dt);
            if (eng.keys['KeyA'] || eng.keys['ArrowLeft']) eng.camera.position.addScaledVector(right, -moveSpeed * dt);
            if (eng.keys['KeyD'] || eng.keys['ArrowRight']) eng.camera.position.addScaledVector(right, moveSpeed * dt);
            if (!eng.perching) {
              if (eng.keys['Space']) eng.camera.position.y += 3 * dt;
              if (eng.keys['ShiftLeft'] || eng.keys['ShiftRight']) eng.camera.position.y -= 3 * dt;
            }
            eng.camera.position.y = Math.max(0.3, Math.min(5.7, eng.camera.position.y));

            // ── Camera head bob (wing rhythm while flying) ──
            if (isMoving && !eng.perching) {
              if (!eng._bobPhase) eng._bobPhase = 0;
              eng._bobPhase += dt * 8; // wing beat frequency
              eng.camera.position.y += Math.sin(eng._bobPhase) * 0.04;
              // Subtle lateral sway
              eng.camera.position.x += Math.sin(eng._bobPhase * 0.5) * 0.008;
            }

            // ── Wall collision: push back if inside any wall mesh ──
            var camPos = eng.camera.position;
            for (var ci = 0; ci < eng.walls.length; ci++) {
              var wall = eng.walls[ci];
              if (!wall.geometry || !wall.geometry.boundingBox) {
                wall.geometry.computeBoundingBox();
              }
              var bb = wall.geometry.boundingBox;
              var wPos = wall.position;
              var minX = wPos.x + bb.min.x, maxX = wPos.x + bb.max.x;
              var minY = wPos.y + bb.min.y, maxY = wPos.y + bb.max.y;
              var minZ = wPos.z + bb.min.z, maxZ = wPos.z + bb.max.z;
              if (camPos.x > minX - 0.3 && camPos.x < maxX + 0.3 &&
                  camPos.y > minY - 0.3 && camPos.y < maxY + 0.3 &&
                  camPos.z > minZ - 0.3 && camPos.z < maxZ + 0.3) {
                // Push back to previous position
                eng.camera.position.copy(prevPos);
                // Small energy penalty for a bump: once per half second, not every frame
                // (pressed against rock it used to drain 30% a second).
                if (!eng._lastBumpT || t - eng._lastBumpT > 0.5) { eng.energy -= 0.5; eng._lastBumpT = t; }
                break;
              }
            }

            // ── Ambient cave sounds (drip every 3-6 seconds) ──
            if (!eng._dripTimer) eng._dripTimer = 2 + Math.random() * 4;
            eng._dripTimer -= dt;
            if (eng._dripTimer <= 0) {
              eng._dripTimer = 3 + Math.random() * 5;
              if (typeof beep === 'function') beep(800 + Math.random() * 400, 0.03 + Math.random() * 0.02, 0.02);
            }

            // ── Insect respawning (faster over time, up to 12 active) ──
            var respawnInterval = Math.max(4, 8 - eng.survivalTime / 60); // gets faster
            eng._respawnTimer += dt;
            if (eng._respawnTimer > respawnInterval && eng.moths.filter(function(m) { return !m._caught; }).length < 10) {
              eng._respawnTimer = 0;
              spawnInsect();
            }

            // ── Wing flap sound (while flying, every 0.4s) ──
            if (isMoving && !eng.perching) {
              if (!eng._flapTimer) eng._flapTimer = 0;
              eng._flapTimer += dt;
              if (eng._flapTimer > 0.4) {
                eng._flapTimer = 0;
                if (typeof beep === 'function') beep(150 + Math.random() * 80, 0.02, 0.015);
              }
            }

            // Helper: spawn a shimmering GLSL echo-return interference arc rebounding toward the bat
            function spawnEchoArc(originPos, colorHex) {
              if (eng._isHc || !eng._echoArcGeo || typeof THREE.ShaderMaterial !== 'function') return;
              if (!eng._echoArcs) eng._echoArcs = [];
              if (eng._echoArcs.length >= 8) return;
              var arcMat = new THREE.ShaderMaterial({
                uniforms: {
                  uTime: { value: eng._shaderTime },
                  uAge: { value: 0.0 },
                  uOpacity: { value: 0.72 },
                  uColor: { value: new THREE.Color(colorHex) }
                },
                vertexShader: [
                  'varying vec2 vUv;',
                  'varying vec3 vNorm;',
                  'varying vec3 vView;',
                  'void main() {',
                  '  vUv = uv;',
                  '  vec4 mvPos = modelViewMatrix * vec4(position, 1.0);',
                  '  vNorm = normalize(normalMatrix * normal);',
                  '  vView = normalize(-mvPos.xyz);',
                  '  gl_Position = projectionMatrix * mvPos;',
                  '}'
                ].join('\n'),
                fragmentShader: [
                  'uniform float uTime;',
                  'uniform float uAge;',
                  'uniform float uOpacity;',
                  'uniform vec3 uColor;',
                  'varying vec2 vUv;',
                  'varying vec3 vNorm;',
                  'varying vec3 vView;',
                  'void main() {',
                  '  float fres = pow(1.0 - abs(dot(normalize(vNorm), normalize(vView))), 1.6);',
                  '  float rippleA = 0.5 + 0.5 * sin(vUv.y * 30.0 - uTime * 11.0 - uAge * 14.0);',
                  '  float rippleB = 0.5 + 0.5 * sin(vUv.x * 18.84955 + uTime * 5.0);',
                  '  float interference = pow(rippleA, 2.0) * (0.65 + 0.35 * rippleB);',
                  '  float capFade = smoothstep(0.0, 0.18, vUv.y) * smoothstep(1.0, 0.22, vUv.y);',
                  '  vec3 col = mix(uColor, vec3(0.88, 0.98, 1.0), interference * 0.45 + fres * 0.25);',
                  '  float alpha = clamp((interference * 0.72 + fres * 0.45) * capFade * uOpacity, 0.0, 0.92);',
                  '  gl_FragColor = vec4(col, alpha);',
                  '}'
                ].join('\n'),
                transparent: true,
                depthWrite: false,
                side: THREE.DoubleSide,
                blending: THREE.AdditiveBlending
              });
              var arcMesh = new THREE.Mesh(eng._echoArcGeo, arcMat);
              arcMesh.position.copy(originPos);
              var toBat = eng.camera.position.clone().sub(originPos);
              var distToBat = toBat.length();
              if (distToBat > 0.001) toBat.divideScalar(distToBat);
              else toBat.set(0, 0, 1);
              arcMesh.lookAt(eng.camera.position);
              arcMesh.rotateX(Math.PI * 0.5);
              arcMesh._born = t;
              arcMesh._dir = toBat;
              eng.scene.add(arcMesh);
              eng._echoArcs.push(arcMesh);
            }

            // Emit sonar pulse (E key, costs 2 energy) — unit-radius concentric wavefront + directional Raycaster cone + physical two-way Doppler
            if (eng.keys['KeyE'] && (!eng._lastPulse || t - eng._lastPulse > 0.5) && eng.energy > 2) {
              eng.energy -= 2;
              eng._lastPulse = t;
              var moveDeltaVec = eng.camera.position.clone().sub(prevPos);
              var vRelMs = dt > 0.0001 ? clamp(moveDeltaVec.dot(fwd) / dt, -12, 12) : 0;
              var baseCallHz = 46000;
              var echoFreqHz = EchoModel.twoWayDopplerWall(baseCallHz, vRelMs, SPEED_OF_SOUND_AIR);
              var dopplerShiftHz = echoFreqHz - baseCallHz;
              var dopplerVel = clamp(vRelMs / 8, -1, 1);
              var carrierFreq = echoFreqHz / 1000; // kHz, physical ~46 +/- 1.5 kHz (fixes legacy Mach-0.3 +/- 14 kHz shift)
              eng._lastCallFreqHz = baseCallHz;
              eng._lastEchoFreqHz = echoFreqHz;
              eng._lastDopplerShiftHz = dopplerShiftHz;
              eng._lastAlphaDbPerM = EchoModel.ultrasonicAbsorptionDbPerM(baseCallHz, 16, 70);
              // Unit sphere geometry (radius = 1) so p.scale.setScalar(radius) matches physical world radius 1:1!
              var pulseGeo = new THREE.SphereGeometry(WAVEFRONT_BASE_RADIUS, 28, 20);
              var pulseMat;
              if (!eng._isHc && typeof THREE.ShaderMaterial === 'function') {
                pulseMat = new THREE.ShaderMaterial({
                  uniforms: {
                    uColorApproach: { value: new THREE.Color(0x38bdf8) },
                    uColorRecede: { value: new THREE.Color(0x34d399) },
                    uColorShift: { value: new THREE.Color(0xa78bfa) },
                    uOpacity: { value: 0.72 },
                    uPhase: { value: 0.0 },
                    uTime: { value: eng._shaderTime },
                    uFreq: { value: carrierFreq },
                    uDoppler: { value: dopplerVel },
                    uForward: { value: fwd.clone() }
                  },
                  vertexShader: [
                    'uniform vec3 uForward;',
                    'varying vec3 vNorm;',
                    'varying vec3 vView;',
                    'varying vec2 vUv;',
                    'varying float vDirDot;',
                    'void main() {',
                    '  vUv = uv;',
                    '  vDirDot = dot(normalize(normal), normalize(uForward));',
                    '  vec4 mvPos = modelViewMatrix * vec4(position, 1.0);',
                    '  vNorm = normalize(normalMatrix * normal);',
                    '  vView = normalize(-mvPos.xyz);',
                    '  gl_Position = projectionMatrix * mvPos;',
                    '}'
                  ].join('\n'),
                  fragmentShader: [
                    'uniform vec3 uColorApproach;',
                    'uniform vec3 uColorRecede;',
                    'uniform vec3 uColorShift;',
                    'uniform float uOpacity;',
                    'uniform float uPhase;',
                    'uniform float uTime;',
                    'uniform float uFreq;',
                    'uniform float uDoppler;',
                    'varying vec3 vNorm;',
                    'varying vec3 vView;',
                    'varying vec2 vUv;',
                    'varying float vDirDot;',
                    'void main() {',
                    '  float ndotv = abs(dot(normalize(vNorm), normalize(vView)));',
                    '  float fres = pow(1.0 - ndotv, 2.15);',
                    '  float doppBand = clamp(0.5 + 0.5 * vDirDot + uDoppler * 0.32, 0.0, 1.0);',
                    '  float localFreq = uFreq * (0.82 + 0.36 * doppBand);',
                    '  float crestA = 0.5 + 0.5 * sin(vUv.y * localFreq - uPhase * 10.5 - uTime * 3.2);',
                    '  float crestB = 0.5 + 0.5 * sin((vUv.y * 0.55 + vDirDot * 0.35) * localFreq * 1.4 - uPhase * 14.0);',
                    '  float multiCrest = pow(crestA, 2.6) * 0.72 + pow(crestB, 3.2) * 0.45;',
                    '  vec3 baseCol = mix(uColorRecede, uColorApproach, smoothstep(0.15, 0.72, doppBand));',
                    '  vec3 col = mix(baseCol, uColorShift, smoothstep(0.65, 1.0, doppBand) * 0.65);',
                    '  col += vec3(0.75, 0.96, 1.0) * (multiCrest * 0.25 * fres);',
                    '  float alpha = clamp((fres * 0.92 + multiCrest * 0.32) * uOpacity, 0.0, 0.95);',
                    '  gl_FragColor = vec4(col, alpha);',
                    '}'
                  ].join('\n'),
                  transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending
                });
              } else {
                pulseMat = new THREE.MeshBasicMaterial({ color: eng._isHc ? 0xffff00 : 0x00ffaa, transparent: true, opacity: eng._isHc ? 0.85 : 0.6, wireframe: true });
              }
              var pulse = new THREE.Mesh(pulseGeo, pulseMat);
              pulse.position.copy(eng.camera.position);
              pulse._born = t;
              pulse._origin = eng.camera.position.clone();
              pulse._dir = fwd.clone();
              pulse._callHz = baseCallHz;
              pulse._dopplerShiftHz = dopplerShiftHz;
              pulse._rayHits = [];
              // Directional acoustic Raycaster cone sampling for true surface occlusion & range
              if (eng._sonarRaycaster && eng.walls && eng.walls.length) {
                var upRef = new THREE.Vector3(0, 1, 0);
                var rightVec = new THREE.Vector3().crossVectors(fwd, upRef);
                if (rightVec.lengthSq() < 1e-4) rightVec.set(1, 0, 0);
                else rightVec.normalize();
                var camUp = new THREE.Vector3().crossVectors(rightVec, fwd).normalize();
                eng._sonarRaycaster.far = 30;
                var rayDir = new THREE.Vector3();
                var coneOffsets = eng._sonarConeOffsets || [[0, 0]];
                for (var rci = 0; rci < coneOffsets.length; rci++) {
                  var co = coneOffsets[rci];
                  rayDir.copy(fwd).addScaledVector(rightVec, co[0]).addScaledVector(camUp, co[1]).normalize();
                  eng._sonarRaycaster.set(pulse._origin, rayDir);
                  var isects = eng._sonarRaycaster.intersectObjects(eng.walls, false);
                  if (isects && isects.length > 0) {
                    var firstHit = isects[0];
                    var atten = EchoModel.twoWayEchoAttenuation(firstHit.distance, baseCallHz, 16, 70);
                    pulse._rayHits.push({
                      point: firstHit.point.clone(),
                      distance: firstHit.distance,
                      object: firstHit.object,
                      atten: clamp(atten * 18, 0.12, 1.0),
                      fired: false
                    });
                  }
                }
              }
              eng.scene.add(pulse);
              eng.pulses.push(pulse);
              if (eng._dustUniforms) eng._dustUniforms.uSonarFlash.value = 1.0;
              // Sound effect — chirp sweep (like real bat call)
              if (typeof beep === 'function') beep(2000, 0.05, 0.08);
            }

            // Update sonar pulses — wavefront expands concentrically from fixed emission origin (radius === world shell radius)
            for (var pi = eng.pulses.length - 1; pi >= 0; pi--) {
              var p = eng.pulses[pi];
              var age = t - p._born;
              var radius = EchoModel.wavefrontRadius3D(age, 10);
              p.scale.setScalar(Math.max(0.01, radius));
              var airAtten = Math.pow(10, -(EchoModel.ultrasonicAbsorptionDbPerM(p._callHz || 46000, 16, 70) * radius) / 20);
              var pOp = Math.max(0, (0.72 - age * 0.22) * clamp(airAtten, 0.15, 1.0));
              if (p.material && p.material.uniforms && p.material.uniforms.uOpacity) {
                p.material.uniforms.uOpacity.value = pOp;
                if (p.material.uniforms.uPhase) p.material.uniforms.uPhase.value = age;
                if (p.material.uniforms.uTime) p.material.uniforms.uTime.value = eng._shaderTime;
              } else if (p.material) {
                p.material.opacity = Math.max(0, 0.5 - age * 0.25);
              }

              // Crystal chamber acoustic resonance flash (exact 1:1 world radius match)
              if (eng._crystalPos && eng._crystalUniforms) {
                var crysDist = p._origin.distanceTo(eng._crystalPos);
                if (Math.abs(crysDist - radius) < 1.2) {
                  eng._crystalUniforms.uSonarResonance.value = Math.max(eng._crystalUniforms.uSonarResonance.value, Math.max(0, 1.0 - age * 0.45));
                }
              }

              // Trigger occluded raycast surface hits at the exact instant the concentric shell reaches hit.distance
              if (p._rayHits && p._rayHits.length) {
                var closestWallDist = Infinity;
                for (var rhi = 0; rhi < p._rayHits.length; rhi++) {
                  var rh = p._rayHits[rhi];
                  if (rh.distance < closestWallDist) closestWallDist = rh.distance;
                  if (!rh.fired && radius >= rh.distance) {
                    rh.fired = true;
                    var hitMesh = rh.object;
                    if (hitMesh && hitMesh.material) {
                      hitMesh.material.emissive = hitMesh.material.emissive || new THREE.Color(0);
                      hitMesh.material.emissive.setHex(0x1a3a5a);
                      hitMesh.material.emissiveIntensity = Math.max(hitMesh.material.emissiveIntensity || 0, 0.9 * rh.atten);
                    }
                    if (!eng._impactLights) eng._impactLights = [];
                    if (eng._impactLights.length < 5 && rhi % 3 === 0) {
                      var il = new THREE.PointLight(0x00ffaa, 1.4 * rh.atten, 6);
                      il.position.copy(rh.point);
                      il._born = t;
                      eng.scene.add(il);
                      eng._impactLights.push(il);
                      spawnEchoArc(rh.point, 0x38bdf8);
                    }
                  }
                }
                if (!p._telemetryRecorded && closestWallDist < 30 && radius >= closestWallDist) {
                  p._telemetryRecorded = true;
                  eng._lastEchoDistance = closestWallDist;
                  eng._lastEchoTime = EchoModel.echoDelaySec(closestWallDist);
                  eng._echoDisplayUntil = t + 3.5;
                }
              }

              // Check insects — reveal with sonar when shell reaches exact insect distance
              eng.moths.forEach(function(m) {
                if (m._caught) return;
                var dist = p._origin.distanceTo(m.position);
                if (dist <= radius + 0.8 && dist >= radius - 1.2) {
                  var mAtten = clamp(EchoModel.twoWayEchoAttenuation(dist, p._callHz || 46000, 16, 70) * 24, 0.2, 1.0);
                  m.material.opacity = Math.min(1, m.material.opacity + 0.35 * mAtten);
                  if (!m._found && m.material.opacity > 0.6) {
                    m._found = true;
                    m.material.color.setHex(0xffff00);
                    eng.mothsFound++;
                    spawnEchoArc(m.position, 0xfbbf24);
                  }
                  // Flee behavior: revealed insects scatter away from sonar emission origin
                  if (m._found) {
                    var fleeDir = m.position.clone().sub(p._origin).normalize();
                    m._fleeVx = (m._fleeVx || 0) + fleeDir.x * 2;
                    m._fleeVz = (m._fleeVz || 0) + fleeDir.z * 2;
                    m._fleeVy = (m._fleeVy || 0) + (Math.random() - 0.3) * 1.5;
                  }
                }
              });

              // Remove old pulses
              if (age > 3) {
                eng.scene.remove(p); p.geometry.dispose(); p.material.dispose();
                eng.pulses.splice(pi, 1);
              }
            }

            // Update & dispose shimmering echo-return interference rebound arcs
            if (eng._echoArcs && eng._echoArcs.length) {
              for (var eai = eng._echoArcs.length - 1; eai >= 0; eai--) {
                var arc = eng._echoArcs[eai];
                var arcAge = t - arc._born;
                if (arcAge > 0.85) {
                  eng.scene.remove(arc);
                  if (arc.material && arc.material.dispose) arc.material.dispose();
                  eng._echoArcs.splice(eai, 1);
                  continue;
                }
                var arcProg = arcAge / 0.85;
                arc.scale.setScalar(0.85 + arcProg * 2.4);
                arc.position.addScaledVector(arc._dir, 3.8 * dt);
                if (arc.material && arc.material.uniforms) {
                  arc.material.uniforms.uTime.value = eng._shaderTime;
                  arc.material.uniforms.uAge.value = arcAge;
                  arc.material.uniforms.uOpacity.value = Math.max(0, (1 - arcProg) * 0.72);
                }
              }
            }

            // Fade and remove impact point lights
            if (eng._impactLights) {
              for (var ili = eng._impactLights.length - 1; ili >= 0; ili--) {
                var il2 = eng._impactLights[ili];
                var ilAge = t - il2._born;
                il2.intensity = Math.max(0, 1.5 - ilAge * 3);
                if (ilAge > 0.5) {
                  eng.scene.remove(il2);
                  if (typeof il2.dispose === 'function') il2.dispose();
                  eng._impactLights.splice(ili, 1);
                }
              }
            }
            // Clear echo distance display after timeout
            if (eng._echoDisplayUntil && t > eng._echoDisplayUntil) {
              eng._lastEchoDistance = null;
            }

            // Fade wall illumination
            eng.walls.forEach(function(w) {
              if (w.material.emissiveIntensity > 0.01) {
                w.material.emissiveIntensity *= 0.96;
              } else {
                w.material.emissiveIntensity = 0;
              }
            });

            // Insect behavior: hover, drift, catch-by-proximity
            for (var mi2 = eng.moths.length - 1; mi2 >= 0; mi2--) {
              var m = eng.moths[mi2];
              if (m._caught) continue;
              // Hover + drift + flee velocity
              m.position.y = m._baseY + Math.sin(t * 2 + mi2 * 1.3) * 0.2;
              m.position.x += Math.sin(t * (m._type.speed || 0.3) + m._movePhase) * 0.01;
              m.position.z += Math.cos(t * (m._type.speed || 0.3) * 0.7 + m._movePhase) * 0.01;
              // Apply flee velocity (from sonar hits)
              if (m._fleeVx || m._fleeVz || m._fleeVy) {
                m.position.x += (m._fleeVx || 0) * dt;
                m.position.z += (m._fleeVz || 0) * dt;
                m._baseY += (m._fleeVy || 0) * dt;
                m._baseY = Math.max(0.5, Math.min(5, m._baseY));
                // Dampen flee velocity
                m._fleeVx = (m._fleeVx || 0) * 0.95;
                m._fleeVz = (m._fleeVz || 0) * 0.95;
                m._fleeVy = (m._fleeVy || 0) * 0.92;
                // Clamp position to cave bounds
                m.position.x = Math.max(-7, Math.min(7, m.position.x));
                m.position.z = Math.max(-18, Math.min(18, m.position.z));
              }
              // Revealed insects fade slightly if not caught; sync luminous target halo
              if (m._found && !m._caught) {
                m.material.opacity = Math.max(0.3, m.material.opacity - 0.002);
              }
              if (m._halo && m._halo.material) {
                var hPulse = reducedMotion.current ? 1 : (0.85 + 0.15 * Math.sin(t * 5 + mi2));
                m._halo.material.opacity = m._caught ? 0 : m.material.opacity * 0.34 * hPulse;
                m._halo.scale.setScalar(hPulse);
              }
              // Catch: fly within 1.2 blocks of a revealed insect
              if (m._found && !m._caught) {
                var catchDist = eng.camera.position.distanceTo(m.position);
                if (catchDist < 1.2) {
                  m._caught = true;
                  var foodEnergy = m._type.energy || 15;
                  eng.energy = Math.min(eng.energyMax, eng.energy + foodEnergy);
                  eng.mothsCaught++;
                  eng.score += foodEnergy;
                  if (addToast) addToast('\uD83E\uDD8B Caught ' + m._type.name + '! +' + foodEnergy + ' energy (' + eng.mothsCaught + ' total)', 'success');
                  if (typeof awardXP === 'function') awardXP('echolocation', 3, 'Caught ' + m._type.name);
                  if (typeof beep === 'function') { beep(1200, 0.06, 0.08); setTimeout(function() { if (typeof beep === 'function') beep(1600, 0.04, 0.06); }, 60); }
                  // Catch particle burst — satisfying explosion
                  var catchPos = m.position.clone();
                  var catchColors = [0x44ff88, 0xffff00, 0x00ffaa, 0xff8844, 0xffffff];
                  for (var cpi = 0; cpi < 10; cpi++) {
                    var cpGeo = new THREE.BoxGeometry(0.05, 0.05, 0.05);
                    var cpMat = new THREE.MeshBasicMaterial({ color: catchColors[cpi % catchColors.length], transparent: true, opacity: 1 });
                    var cpMesh = new THREE.Mesh(cpGeo, cpMat);
                    cpMesh.position.copy(catchPos);
                    cpMesh.userData._age = 0; cpMesh.userData._life = 0.8 + Math.random() * 0.5;
                    cpMesh.userData._vel = { x: (Math.random() - 0.5) * 4, y: (Math.random() - 0.3) * 3, z: (Math.random() - 0.5) * 4 };
                    eng.scene.add(cpMesh);
                    if (!eng._catchParticles) eng._catchParticles = [];
                    eng._catchParticles.push(cpMesh);
                  }
                  // Score milestone checks
                  if (eng.mothsCaught === 5) { if (addToast) addToast('\uD83C\uDF1F 5 insects caught! You\u2019re getting the hang of it!', 'info'); }
                  if (eng.mothsCaught === 15) { if (addToast) addToast('\u2B50 15 insects! Expert hunter!', 'info'); if (typeof awardXP === 'function') awardXP('echolocation', 10, '15 insects milestone'); }
                  if (eng.mothsCaught === 30) { if (addToast) addToast('\uD83C\uDFC6 30 insects! Master echolocator!', 'info'); if (typeof awardXP === 'function') awardXP('echolocation', 15, '30 insects milestone'); }
                  // Remove caught insect after brief flash
                  m.material.color.setHex(0xffffff);
                  m.material.opacity = 1;
                  (function(mesh) {
                    setTimeout(function() {
                      if (mesh._halo) {
                        if (mesh._halo.geometry) mesh._halo.geometry.dispose();
                        if (mesh._halo.material) mesh._halo.material.dispose();
                      }
                      eng.scene.remove(mesh); mesh.geometry.dispose(); mesh.material.dispose();
                    }, 300);
                  })(m);
                }
              }
            }
            // Clean up caught moths from array
            eng.moths = eng.moths.filter(function(m) { return !m._caught || m.material.opacity > 0; });

            // ── Update catch particles ──
            if (eng._catchParticles) {
              for (var cpi2 = eng._catchParticles.length - 1; cpi2 >= 0; cpi2--) {
                var cp = eng._catchParticles[cpi2];
                cp.userData._age += dt;
                if (cp.userData._age >= cp.userData._life) {
                  eng.scene.remove(cp); cp.geometry.dispose(); cp.material.dispose();
                  eng._catchParticles.splice(cpi2, 1); continue;
                }
                cp.userData._vel.y -= 5 * dt; // gravity
                cp.position.x += cp.userData._vel.x * dt;
                cp.position.y += cp.userData._vel.y * dt;
                cp.position.z += cp.userData._vel.z * dt;
                cp.material.opacity = 1 - (cp.userData._age / cp.userData._life);
              }
            }

            // ── Perch visual feedback ──
            if (eng.perching && !eng._perchTint) {
              eng._perchTint = true;
              eng.scene.fog.color.setRGB(0.01, 0.02, 0.06); // calm blue tint
            } else if (!eng.perching && eng._perchTint) {
              eng._perchTint = false;
            }

            // ── Energy-based visual effects ──
            // Low energy: darken the ambient light
            eng.ambient.intensity = 0.15 * Math.max(0.2, eng.energy / eng.energyMax);
            // Very low energy: red tint fog
            if (eng.energy < 20) {
              eng.scene.fog.color.setRGB(0.08, 0.01, 0.01);
            } else {
              eng.scene.fog.color.setRGB(0.008, 0.008, 0.03);
            }

            // Ambient cave crystal pulse, GLSL shader clocks & gentle dust mote drift (gated on reducedMotion)
            if (!reducedMotion.current) {
              eng._shaderTime += dt;
              if (eng._crystalLight) eng._crystalLight.intensity = 0.45 + 0.22 * Math.sin(t * 2.1);
              if (eng._dustPoints) eng._dustPoints.position.y = Math.sin(t * 0.35) * 0.14;
            }
            if (eng._crystalUniforms) {
              eng._crystalUniforms.uTime.value = eng._shaderTime;
              eng._crystalUniforms.uSonarResonance.value = Math.max(0, eng._crystalUniforms.uSonarResonance.value - dt * 1.15);
            }
            if (eng._dustUniforms) {
              eng._dustUniforms.uTime.value = eng._shaderTime;
              eng._dustUniforms.uSonarFlash.value = Math.max(0, eng._dustUniforms.uSonarFlash.value - dt * 1.4);
            }

            var _ac=eng.renderer._alloComposer; if(_ac){ try{ _ac.render(); }catch(e){ eng.renderer._alloComposer=null; eng.renderer.render(eng.scene, eng.camera); } } else { eng.renderer.render(eng.scene, eng.camera); }
          }
          animate();

          // ── WebXR (optional): stand IN the cave — the echolocation dark-navigation
          //    game at room scale (thumbstick glide + teleport + comfort vignette via
          //    AlloVR). Loads only when a headset is present; presenting-only, so the
          //    2D pointer-lock walk is untouched. Seat/bounds ON-DEVICE TUNABLE. ──
          var _caveVR = null, _caveVRBtnOff = null;
          try {
            if (navigator.xr && navigator.xr.isSessionSupported) {
              navigator.xr.isSessionSupported('immersive-vr').then(function (ok) {
                if (!ok || !cnv.isConnected) return;
                var ensureV = function (cb) {
                  if (window.AlloModules && window.AlloModules.AlloVR) { cb(window.AlloModules.AlloVR); return; }
                  var base = 'https://alloflow-cdn.pages.dev/', q = '';
                  try {
                    var scr = document.querySelectorAll('script[src]');
                    for (var i = 0; i < scr.length; i++) {
                      var m = (scr[i].getAttribute('src') || '').match(/^(.*\/)(?:allo_vr_module|prim3d_module|stem_lab\/stem_tool_[a-z0-9]+)\.js(\?.*)?$/);
                      if (m) { base = m[1]; q = m[2] || ''; break; }
                    }
                  } catch (e) {}
                  try {
                    var s = document.createElement('script'); s.src = base + 'allo_vr_module.js' + q; s.async = true;
                    s.onload = function () { cb(window.AlloModules && window.AlloModules.AlloVR); };
                    s.onerror = function () { cb(null); };
                    document.head.appendChild(s);
                  } catch (e) { cb(null); }
                };
                ensureV(function (V) {
                  if (!V || !cnv.isConnected) return;
                  try {
                    _caveVR = V.enable({
                      THREE: THREE, renderer: eng.renderer, scene: eng.scene, camera: eng.camera,
                      seat: { position: [eng.camera.position.x, 0, eng.camera.position.z], scale: 1.0, moveSpeed: 1.8 },
                      bounds: { minX: -60, maxX: 60, minZ: -60, maxZ: 60 },
                      render: function () { var _ac = eng.renderer._alloComposer; if (_ac) { try { _ac.render(); return; } catch (e) { eng.renderer._alloComposer = null; } } eng.renderer.render(eng.scene, eng.camera); },
                      pauseLoop: function () { if (cave3dAnimRef.current) { cancelAnimationFrame(cave3dAnimRef.current); cave3dAnimRef.current = null; } },
                      resumeLoop: function () { if (cnv.isConnected) animate(); }
                    });
                    if (cnv.parentNode) _caveVRBtnOff = V.mountButton(cnv.parentNode, _caveVR, null,
                      { style: 'position:absolute;left:10px;bottom:10px;z-index:12;border:none;background:#4f46e5;color:#fff;border-radius:999px;padding:6px 13px;font-size:12px;font-weight:800;cursor:pointer;' });
                  } catch (e) {}
                });
              }).catch(function () {});
            }
          } catch (e) {}

          return function() {
            try { if (_caveVRBtnOff) _caveVRBtnOff(); } catch (e) {}
            try { if (_caveVR && _caveVR.destroy) _caveVR.destroy(); _caveVR = null; } catch (e) {}
            if (eng._resizeObserver) { try { eng._resizeObserver.disconnect(); } catch (e) {} eng._resizeObserver = null; }
            if (eng._onWindowResize) { window.removeEventListener('resize', eng._onWindowResize); eng._onWindowResize = null; }
            cancelAnimationFrame(cave3dAnimRef.current);
            document.removeEventListener('keydown', eng._keyDown);
            document.removeEventListener('keyup', eng._keyUp);
            document.removeEventListener('mousemove', eng._mouseMove);
            document.removeEventListener('pointerlockchange', eng._pointerLockChange);
            if (cnv.parentNode) cnv.parentNode.removeChild(cnv);
            try {
              if (eng._echoArcGeo && eng._echoArcGeo.dispose) { eng._echoArcGeo.dispose(); eng._echoArcGeo = null; }
              if (eng._echoArcs) {
                eng._echoArcs.forEach(function (a) { try { if (a.material && a.material.dispose) a.material.dispose(); } catch (_) {} });
                eng._echoArcs = [];
              }
              if (eng.scene && typeof eng.scene.traverse === 'function') {
                var dGeos = new Set(), dMats = new Set(), dTexs = new Set();
                eng.scene.traverse(function (o) {
                  if (o.geometry && o.geometry.dispose && !dGeos.has(o.geometry)) { dGeos.add(o.geometry); o.geometry.dispose(); }
                  if (o.material) {
                    var ms = Array.isArray(o.material) ? o.material : [o.material];
                    ms.forEach(function (m) {
                      if (!m || dMats.has(m)) return;
                      dMats.add(m);
                      if (m.map && m.map.dispose && !dTexs.has(m.map)) { dTexs.add(m.map); m.map.dispose(); }
                      if (m.dispose) m.dispose();
                    });
                  }
                });
              }
            } catch (e) {}
            try { if (eng.renderer && eng.renderer.dispose) eng.renderer.dispose(); if (window.StemLab && window.StemLab.releaseGl) window.StemLab.releaseGl(eng.renderer); } catch (e) {}
            cave3dEngineRef.current = null;
          };
      }, [tab, threeLoaded, cave3dRetryNonce]);

      function renderCave3dTab() {
        var threeReady = window.THREE;
        var threeLoadError = (ctx.toolData && ctx.toolData._threeLoadError) || null;

        return h('div', { className: 'space-y-3' },
          // Header \u2014 clear goal + survival framing.
          // Bug fix: light-mode subtitle was 'text-slate-200' on both
          // branches, effectively invisible on a light background.
          h('div', { className: 'text-center' },
            h('h3', { className: 'text-lg font-bold ' + (isContrast ? 'text-white' : (isDark ? 'text-emerald-300' : 'text-emerald-700')) }, t('stem.echolocation.3d_cave_echolocation', '\uD83D\uDD26 3D Cave Echolocation')),
            h('p', { className: 'text-xs ' + (isContrast ? 'text-white' : (isDark ? 'text-slate-200' : 'text-slate-700')) }, t('stem.echolocation.survive_in_the_dark_using_sonar_catch_', 'Survive in the dark using sonar. Catch as many insects as you can before energy runs out. Press E to pulse. WASD to fly.'))
          ),
          // \u2500\u2500 Pre-flight brief (collapsible) \u2500\u2500
          // Goal, controls, and the science it teaches in one place.
          // Default closed once the student has played, so it doesn't
          // get in the way after the first session.
          h('details', {
            // Open until the first insect is caught. (It used to close after 1 s of play;
            // with the HUD now refreshing, that would snap shut before anyone read it.)
            open: !cave3dEngineRef.current || !(cave3dEngineRef.current.mothsCaught > 0),
            className: 'rounded-xl ' + (isDark ? 'bg-emerald-900/20 border border-emerald-700/40' : 'bg-emerald-50 border border-emerald-300')
          },
            h('summary', { className: 'cursor-pointer text-xs font-bold px-3 py-2 select-none ' + (isDark ? 'text-emerald-300' : 'text-emerald-800') }, t('stem.echolocation.how_this_works_click_to_toggle', '\uD83D\uDCDC How this works (click to toggle)')),
            h('div', { className: 'px-3 pb-3 space-y-3 text-[0.6875rem] ' + (isDark ? 'text-slate-200' : 'text-slate-700') },
              h('div', null,
                h('div', { className: 'font-black mb-1 ' + (isDark ? 'text-emerald-200' : 'text-emerald-800') }, t('stem.echolocation.goal', '\uD83C\uDFAF Goal')),
                h('p', { className: 'leading-relaxed' },
                  t('stem.echolocation.catch_glowing_insects_to_refill_energy', 'Catch glowing insects to refill energy. Stay airborne as long as you can. There is no "win" screen; the score is your survival time and the insects you caught. Try to beat your high score.'))
              ),
              h('div', null,
                h('div', { className: 'font-black mb-1 ' + (isDark ? 'text-emerald-200' : 'text-emerald-800') }, t('stem.echolocation.controls', '\uD83D\uDD79 Controls')),
                h('div', { className: 'grid grid-cols-2 md:grid-cols-4 gap-2' },
                  [
                    { k: 'WASD', d: 'Fly + steer' },
                    { k: 'E',    d: 'Emit sonar pulse' },
                    { k: 'P',    d: 'Perch + recharge' },
                    { k: 'R',    d: 'Restart after game over' }
                  ].map(function(c, i) {
                    return h('div', { key: i, className: 'flex items-center gap-2 rounded p-1.5 ' + (isDark ? 'bg-slate-800/60' : 'bg-white') },
                      h('span', {
                        style: {
                          fontFamily: 'monospace', fontWeight: 700, fontSize: 10,
                          padding: '2px 6px', borderRadius: 4,
                          background: isContrast ? '#000000' : (isDark ? '#0f172a' : '#f1f5f9'),
                          border: '1px solid ' + (isDark ? '#475569' : '#cbd5e1'),
                          color: isDark ? '#fbbf24' : '#92400e'
                        }
                      }, c.k),
                      h('span', null, c.d)
                    );
                  })
                )
              ),
              h('div', null,
                h('div', { className: 'font-black mb-1 ' + (isDark ? 'text-emerald-200' : 'text-emerald-800') }, t('stem.echolocation.what_you_re_learning', '\uD83E\uDDE0 What you\'re learning')),
                h('ul', { className: 'list-disc list-inside leading-relaxed space-y-0.5' },
                  h('li', null, t('stem.echolocation.sonar_reveals_geometry_that_vision_can', 'Sonar reveals geometry that vision cannot. The cave only "exists" at the moments you pulse.')),
                  h('li', null, t('stem.echolocation.echo_return_time_tells_distance_the_hu', 'Echo-return time tells distance: the HUD shows d = v\u00D7t / 2 each pulse.')),
                  h('li', null, t('stem.echolocation.pulsing_costs_energy_real_bats_balance', 'Pulsing costs energy. Real bats balance pulse rate against the prey density they\'re chasing.')),
                  h('li', null, t('stem.echolocation.difficulty_scales_with_survival_time_i', 'Difficulty scales with survival time. Insects appear less often the longer you live.'))
                )
              )
            )
          ),
          // Three.js not loaded
          !threeReady && h('div', { className: 'text-center p-8 ' + (isContrast ? 'text-white' : isDark ? 'text-slate-300' : 'text-slate-600') },
            h('p', null, threeLoadError
              ? t('stem.echolocation.three_js_failed_to_load', 'The 3D engine could not be loaded.')
              : t('stem.echolocation.loading_3d_engine_three_js_required', 'Loading 3D engine... (Three.js required)')),
            h('p', { className: 'text-xs mt-2' }, threeLoadError
              ? String(threeLoadError.message || threeLoadError)
              : t('stem.echolocation.three_js_loads_automatically_when_you_', 'Three.js loads automatically when you open any 3D tool.')),
            threeLoadError && h('button', {
              type: 'button',
              onClick: function() {
                ctx.setToolData(function(prev) {
                  var base = (prev && typeof prev === 'object' && !Array.isArray(prev)) ? prev : {};
                  return Object.assign({}, base, {
                    _threeLoadError: undefined,
                    _threeLoaded: false,
                    _threeAttempt: (base._threeAttempt || 0) + 1
                  });
                });
              },
              style: { marginTop: 10, padding: '6px 12px', background: '#0369a1', color: '#fff', border: 'none', borderRadius: 6, fontSize: 11, fontWeight: 'bold', cursor: 'pointer' }
            }, t('stem.echolocation.retry_loading_3d_engine', 'Retry loading 3D engine'))
          ),
          // 3D Canvas container
          threeReady && (webglError
            ? h('div', { style: { width: '100%', height: '400px', borderRadius: '12px', overflow: 'hidden', border: '2px solid ' + (isDark ? '#ef4444' : '#fca5a5'), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '12px', background: '#020208', color: '#cbd5e1', padding: '20px', textAlign: 'center' } },
                h('span', { style: { fontSize: '32px' } }, '⚠️'),
                h('div', { style: { fontWeight: 'bold', color: '#fca5a5' } }, t('stem.echolocation.3d_echolocation_cave_failed_to_initial', '3D Echolocation Cave failed to initialize')),
                h('p', { style: { fontSize: '0.75rem', color: '#94a3b8', maxWidth: '360px' } }, t('stem.echolocation.webgl_is_required_to_render_the_3d_cav', 'WebGL is required to render the 3D cave environment. Please check your browser settings or hardware acceleration and try again.')),
                h('button', { type: 'button',
                  onClick: function() {
                    setWebglError(false);
                    cave3dEngineRef.current = null;
                    setCave3dRetryNonce(function(n) { return n + 1; });
                  },
                  style: { padding: '6px 12px', background: '#b91c1c', color: '#fff', border: 'none', borderRadius: 6, fontSize: 11, fontWeight: 'bold', cursor: 'pointer' }
                }, t('stem.echolocation.retry', 'Retry'))
              )
            : h('div', {
                ref: cave3dRef,
                id: 'echo-cave3d-fs-wrap',
                style: { width: '100%', height: '400px', borderRadius: '12px', overflow: 'hidden', border: '2px solid ' + (isDark ? '#1e3a3a' : '#a7f3d0'), position: 'relative', background: '#020208', cursor: 'crosshair' }
              },
            // Fullscreen toggle (top-right corner)
            h('button', { type: 'button',
              'aria-label': t('stem.echolocation.toggle_fullscreen_for_the_3d_cave', 'Toggle fullscreen for the 3D cave'),
              title: t('stem.echolocation.fullscreen', 'Fullscreen'),
              onClick: function() {
                var el = document.getElementById('echo-cave3d-fs-wrap');
                if (!el) return;
                var inFull = document.fullscreenElement === el
                  || document.webkitFullscreenElement === el
                  || document.mozFullScreenElement === el;
                if (inFull) {
                  var ex = document.exitFullscreen || document.webkitExitFullscreen || document.mozCancelFullScreen;
                  if (ex) ex.call(document);
                } else {
                  if (window.__alloStemFS) window.__alloStemFS(el);
                }
              },
              style: {
                position: 'absolute', top: 8, right: 8, zIndex: 20,
                width: 32, height: 32, borderRadius: 8,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: 'rgba(0,40,30,0.85)',
                backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)',
                border: '1px solid rgba(0,255,170,0.45)',
                color: '#4ade80',
                fontSize: 16, fontWeight: 700, cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(0,0,0,0.5)'
              }
            }, '⛶'),
            // HUD overlay
            // The HUD layer covers the whole view so the tutorial and game-over cards
            // center on the cave. (They used to center on the small HUD box and landed
            // on top of the HUD text; with no re-render they were rarely seen.)
            h('div', { style: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, padding: '8px', boxSizing: 'border-box', zIndex: 10, pointerEvents: 'none', fontSize: '12px', color: '#4ade80', textShadow: '0 1px 2px #000' } },
              h('div', { style: { fontWeight: 700 } }, t('stem.echolocation.3d_echolocation_cave', '\uD83E\uDD87 3D Echolocation Cave')),
              h('div', { style: { fontSize: '12px', color: '#cbd5e1' } }, t('stem.echolocation.wasd_fly_e_sonar_p_perch_r_restart', 'WASD=fly \u2022 E=sonar \u2022 P=perch \u2022 R=restart')),
              // Energy bar
              cave3dEngineRef.current && h('div', { style: { marginTop: '4px' } },
                h('div', { style: { display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '2px' } },
                  h('span', { style: { fontSize: '12px', color: '#f59e0b' } }, t('stem.echolocation.energy', '\u26A1 Energy')),
                  h('span', { style: { fontSize: '12px', color: cave3dEngineRef.current.energy > 30 ? '#f59e0b' : '#ef4444', fontWeight: 700 } }, Math.round(cave3dEngineRef.current.energy) + '%')
                ),
                h('div', { style: { width: '120px', height: '6px', borderRadius: '3px', background: 'rgba(100,116,139,0.3)', overflow: 'hidden' } },
                  h('div', { style: { width: Math.round(cave3dEngineRef.current.energy) + '%', height: '100%', borderRadius: '3px',
                    background: cave3dEngineRef.current.energy > 50 ? '#f59e0b' : cave3dEngineRef.current.energy > 20 ? '#f97316' : '#ef4444',
                    transition: 'width 0.3s, background 0.5s' } })
                )
              ),
              // Stats
              cave3dEngineRef.current && h('div', { style: { marginTop: '4px', fontSize: '12px' } },
                h('div', { style: { color: '#fbbf24', fontWeight: 700 } }, '\uD83E\uDD8B Caught: ' + (cave3dEngineRef.current.mothsCaught || 0)),
                h('div', { style: { color: '#4ade80' } }, '\uD83C\uDFAF Score: ' + (cave3dEngineRef.current.score || 0)),
                h('div', { style: { color: '#cbd5e1' } }, '\u23F1 ' + Math.round(cave3dEngineRef.current.survivalTime || 0) + 's'),
                cave3dEngineRef.current.highScore && cave3dEngineRef.current.highScore.score > 0 && h('div', { style: { color: '#c4b5fd', fontSize: '12px' } }, '\uD83C\uDFC6 Best: ' + cave3dEngineRef.current.highScore.score + ' (' + (cave3dEngineRef.current.highScore.time || 0) + 's)'),
                cave3dEngineRef.current.perching && h('div', { style: { color: '#60a5fa', fontWeight: 700, marginTop: '2px' } }, t('stem.echolocation.perching_resting', '\uD83E\uDD87 Perching (resting...)')),
                cave3dEngineRef.current.survivalTime > 5 && h('div', { style: { color: '#cbd5e1', fontSize: '0.75rem', marginTop: '2px' } }, '\u26A0 Difficulty: x' + (1 + (cave3dEngineRef.current.survivalTime / 120) * 0.5).toFixed(1)),
                // Echolocation telemetry: live Echo Delay (t = 2d/c) & physical two-way Doppler shift
                cave3dEngineRef.current._lastEchoDistance && h('div', { 'data-echolocation-3d-telemetry': 'true', style: { maxWidth: '260px', marginTop: '4px', background: 'rgba(0,40,30,0.84)', borderRadius: '6px', padding: '5px 7px', border: '1px solid rgba(0,255,170,0.28)' } },
                  h('div', { style: { color: '#4ade80', fontSize: '12px', fontWeight: 700 } }, t('stem.echolocation.echo_return', '\uD83D\uDCCF Echo Return:')),
                  h('div', { style: { color: '#e2e8f0', fontSize: '12px', fontFamily: 'monospace' } },
                    __alloFill(t('stem.echolocation.cave_echo_time_v2', 'echo back after t = {value1} ms'), { value1: (cave3dEngineRef.current._lastEchoTime * 1000).toFixed(1) })),
                  h('div', { style: { color: '#e2e8f0', fontSize: '12px', fontFamily: 'monospace' } },
                    'd = 343 \u00d7 t \u00f7 2 = ' + EchoModel.distanceFromDelay(cave3dEngineRef.current._lastEchoTime).toFixed(1) + ' m'),
                  h('div', { style: { color: '#7dd3fc', fontSize: '0.75rem', fontFamily: 'monospace' } },
                    'Doppler \u0394f = ' + ((cave3dEngineRef.current._lastDopplerShiftHz || 0) >= 0 ? '+' : '') + Math.round(cave3dEngineRef.current._lastDopplerShiftHz || 0) + ' Hz' +
                    ' | \u03B1 = ' + (cave3dEngineRef.current._lastAlphaDbPerM || EchoModel.ultrasonicAbsorptionDbPerM(46000, 16, 70)).toFixed(2) + ' dB/m'),
                  h('div', { style: { color: '#cbd5e1', fontSize: '0.75rem' } },
                    t('stem.echolocation.cave_echo_round_trip', 'nearest wall; sound went there and back'))
                )
              ),
              // Tutorial overlay (first 8 seconds)
              cave3dEngineRef.current && cave3dEngineRef.current.survivalTime < 8 && !cave3dEngineRef.current.gameOver && h('div', {
                style: { position: 'absolute', bottom: '60px', left: '50%', transform: 'translateX(-50%)', textAlign: 'center', pointerEvents: 'none', zIndex: 15,
                  background: 'rgba(0,40,30,0.85)', borderRadius: '12px', padding: '10px 20px', border: '1px solid rgba(0,255,170,0.3)', maxWidth: '280px' }
              },
                h('div', { style: { fontSize: '13px', fontWeight: 700, color: '#4ade80', marginBottom: '4px' } }, t('stem.echolocation.how_to_echolocate', '\uD83E\uDD87 How to Echolocate:')),
                h('div', { style: { fontSize: '0.75rem', color: 'var(--allo-stem-text-soft, #94a3b8)', lineHeight: 1.5 } },
                  cave3dEngineRef.current.survivalTime < 3
                    ? 'Press E to send a sonar pulse. It reveals hidden cave walls and insects!'
                    : cave3dEngineRef.current.survivalTime < 5
                    ? 'Fly close to glowing insects to catch them. They restore your energy!'
                    : 'Press P or land on the floor/ceiling to perch and rest. Energy recharges while perched.'
                )
              ),
              // Game over overlay
              cave3dEngineRef.current && cave3dEngineRef.current.gameOver && h('div', {
                style: { position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', textAlign: 'center',
                  background: 'rgba(15,23,42,0.9)', borderRadius: '12px', padding: '16px 24px', border: '2px solid #ef4444' }
              },
                h('div', { style: { fontSize: '24px' } }, '\uD83E\uDD87\uD83D\uDCA4'),
                h('div', { style: { fontSize: '14px', fontWeight: 800, color: '#ef4444', marginBottom: '4px' } }, t('stem.echolocation.out_of_energy', 'Out of Energy!')),
                h('div', { style: { fontSize: '0.75rem', color: 'var(--allo-stem-text-soft, #94a3b8)', marginBottom: '8px' } },
                  'Caught ' + (cave3dEngineRef.current.mothsCaught || 0) + ' insects \u2022 Score: ' + (cave3dEngineRef.current.score || 0) + ' \u2022 Survived: ' + Math.round(cave3dEngineRef.current.survivalTime || 0) + 's'),
                h('div', { style: { fontSize: '12px', color: '#fbbf24', fontWeight: 700 } }, t('stem.echolocation.press_r_to_restart', 'Press R to restart'))
              )
            )
          )),
          // Mobile action buttons (touch devices only)
          ('ontouchstart' in window) && h('div', { className: 'flex gap-2 justify-center' },
            h('button', { type: 'button',
              onTouchStart: function(ev) { ev.preventDefault(); var e = cave3dEngineRef.current; if (e) e.keys['KeyE'] = true; setTimeout(function() { if (e) e.keys['KeyE'] = false; }, 100); },
              className: 'px-4 py-2 rounded-xl font-bold text-sm', style: { background: 'rgba(0,255,170,0.2)', border: '2px solid rgba(0,255,170,0.5)', color: '#4ade80' }
            }, t('stem.echolocation.sonar', '\uD83D\uDD26 Sonar')),
            h('button', { type: 'button',
              onTouchStart: function(ev) { ev.preventDefault(); var e = cave3dEngineRef.current; if (e) e.keys['KeyP'] = true; },
              onTouchEnd: function() { var e = cave3dEngineRef.current; if (e) e.keys['KeyP'] = false; },
              className: 'px-4 py-2 rounded-xl font-bold text-sm', style: { background: '#dbeafe', border: '2px solid #60a5fa', color: '#1e40af' }
            }, t('stem.echolocation.perch', '\uD83E\uDD87 Perch')),
            h('button', { type: 'button',
              onTouchStart: function(ev) { ev.preventDefault(); var e = cave3dEngineRef.current; if (e) e.keys['Space'] = true; },
              onTouchEnd: function() { var e = cave3dEngineRef.current; if (e) e.keys['Space'] = false; },
              className: 'px-4 py-2 rounded-xl font-bold text-sm', style: { background: '#ede9fe', border: '2px solid #a78bfa', color: '#5b21b6' }
            }, t('stem.echolocation.up', '\u2B06\uFE0F Up')),
            cave3dEngineRef.current && cave3dEngineRef.current.gameOver && h('button', { type: 'button',
              onTouchStart: function(ev) { ev.preventDefault(); var e = cave3dEngineRef.current; if (e) e.keys['KeyR'] = true; setTimeout(function() { if (e) e.keys['KeyR'] = false; }, 100); },
              className: 'px-4 py-2 rounded-xl font-bold text-sm', style: { background: '#fee2e2', border: '2px solid #ef4444', color: '#991b1b' }
            }, t('stem.echolocation.restart', '\uD83D\uDD04 Restart'))
          ),
          // Controls help
          h('div', { className: 'grid grid-cols-3 gap-2 text-center text-xs ' + (isDark ? 'text-slate-200' : 'text-slate-600') },
            h('div', { className: 'p-2 rounded-lg ' + (isDark ? 'bg-slate-800' : 'bg-emerald-50') },
              h('div', { className: 'text-lg' }, '\uD83D\uDD26'),
              h('div', { className: 'font-bold' }, t('stem.echolocation.e_sonar_pulse', 'E = Sonar Pulse')),
              h('div', null, t('stem.echolocation.reveals_cave_walls_moths', 'Reveals cave walls & moths'))),
            h('div', { className: 'p-2 rounded-lg ' + (isDark ? 'bg-slate-800' : 'bg-emerald-50') },
              h('div', { className: 'text-lg' }, '\uD83E\uDD87'),
              h('div', { className: 'font-bold' }, t('stem.echolocation.wasd_fly', 'WASD = Fly')),
              h('div', null, t('stem.echolocation.navigate_the_dark_cave', 'Navigate the dark cave'))),
            h('div', { className: 'p-2 rounded-lg ' + (isDark ? 'bg-slate-800' : 'bg-emerald-50') },
              h('div', { className: 'text-lg' }, '\uD83E\uDD8B'),
              h('div', { className: 'font-bold' }, t('stem.echolocation.catch_insects_v2', 'Catch insects')),
              h('div', null, t('stem.echolocation.insects_glow_when_echo_finds_them', 'They glow when your echo finds them')))
          ),
          // Science explanation
          h('div', { className: 'p-3 rounded-xl border text-xs ' + (isDark ? 'bg-slate-800/50 border-slate-700 text-slate-300' : 'bg-emerald-50 border-emerald-200 text-slate-700'), style: { lineHeight: 1.6 } },
            h('strong', null, t('stem.echolocation.how_real_echolocation_works', '\uD83E\uDDE0 How Real Echolocation Works: ')),
            t('stem.echolocation.bats_emit_ultrasonic_pulses_20_200_khz', 'Bats emit ultrasonic pulses (20-200 kHz) from their mouths or noses. These sound waves bounce off objects and return to the bat\u2019s ears. The time delay tells the bat how far away objects are, and the frequency shift (Doppler effect) tells it whether objects are moving toward or away. In this 3D simulation, each sonar pulse you emit travels outward and illuminates cave walls and moths as it passes them \u2014 just like a real bat\u2019s sonar cone!')
          )
        );
      }

      function renderSonarFocus(speciesData, isFrugivore, sceneName) {
        var st = sonarStateRef.current || {};
        var caughtKey = isFrugivore ? 'fruitCollected' : 'mothsCaught';
        var caught = d[caughtKey] || st[caughtKey] || 0;
        var energy = Math.round(st.energy == null ? ENERGY_MAX : st.energy);
        var clarity = Math.round(st.clarity || 0);
        var hasEcho = !!st.lastEchoDist;
        var nearestM = hasEcho ? EchoModel.pxToM(st.lastEchoDist) : 0;
        var nearest = hasEcho ? nearestM.toFixed(1) + ' m' : t('stem.echolocation.listening', 'listening');
        var nearestDetail = hasEcho
          ? __alloFill(t('stem.echolocation.echo_back_after_ms', 'Echo back after {value1} ms'), { value1: (EchoModel.echoDelaySec(Math.round(nearestM * 10) / 10) * 1000).toFixed(1) })
          : t('stem.echolocation.listen_then_commit', 'Listen, then commit');
        var cooldown = st.pulseCooldownTimer || 0;
        var pulseReady = cooldown <= 0 && energy > 0;
        var goalDone = caught >= 10;
        var goalLabel = isFrugivore ? t('stem.echolocation.collect_fruit_route', 'Collect fruit route') : t('stem.echolocation.track_prey_route', 'Track prey route');
        var nextStep = goalDone
          ? t('stem.echolocation.goal_complete_try_a_harder_scene', 'Goal complete. Try a harder scene or map the cave.')
          : energy <= 20
            ? t('stem.echolocation.perch_to_refill_energy_then_pulse_again', 'Perch to refill energy, then pulse again.')
            : pulseReady
              ? (isFrugivore ? t('stem.echolocation.send_a_pulse_then_chase_the_bright_echoes', 'Send a pulse, then chase the bright echoes.') : t('stem.echolocation.call_wait_for_echo_then_fly_in', 'Call, wait for a moth\'s echo to come back, then fly into its gold ring.'))
              : t('stem.echolocation.follow_the_last_echo_while_the_pulse_recharges', 'Follow the last echo while the pulse recharges.');
        var runProgress = Math.min(100, Math.max(caught * 10, sceneIdx === 0 && !isFrugivore ? clarity : 0));
        var metricBg = isDark ? 'rgba(15,23,42,0.68)' : 'rgba(255,255,255,0.78)';
        var metricBorder = isDark ? 'rgba(129,140,248,0.28)' : 'rgba(99,102,241,0.22)';
        function metric(label, value, detail, color) {
          return h('div', {
            className: 'rounded-xl p-1.5 border',
            style: { background: metricBg, borderColor: metricBorder, minHeight: 54 }
          },
            h('div', { className: 'text-[0.625rem] font-bold uppercase', style: { color: isDark ? '#a5b4fc' : '#4338ca', letterSpacing: 0 } }, label),
            h('div', { className: 'text-base font-black', style: { color: color || (isDark ? '#f8fafc' : '#0f172a'), lineHeight: 1.1 } }, value),
            h('div', { className: 'text-[0.6875rem]', style: { color: isDark ? '#cbd5e1' : '#475569' } }, detail)
          );
        }
        return h('section', {
          'data-echolocation-run-focus': 'true',
          'aria-label': t('stem.echolocation.sonar_run_focus', 'Sonar run focus'),
          className: 'echo-focus-grid rounded-2xl border p-2',
          style: {
            background: isDark
              ? 'linear-gradient(135deg,rgba(30,41,59,0.96),rgba(49,46,129,0.72))'
              : 'linear-gradient(135deg,#eef2ff,#f0fdfa)',
            borderColor: isDark ? 'rgba(129,140,248,0.4)' : 'rgba(99,102,241,0.22)',
            boxShadow: isDark ? '0 14px 24px rgba(0,0,0,0.2)' : '0 10px 22px rgba(79,70,229,0.1)'
          }
        },
          h('div', null,
            h('div', { className: 'flex flex-wrap items-center gap-1.5 mb-1' },
              h('span', {
                className: 'px-2 py-0.5 rounded-full text-[0.6875rem] font-black',
                style: {
                  background: pulseReady ? 'rgba(16,185,129,0.18)' : 'rgba(245,158,11,0.18)',
                  color: pulseReady ? (isDark ? '#86efac' : '#047857') : (isDark ? '#fde68a' : '#92400e'),
                  border: '1px solid ' + (pulseReady ? 'rgba(16,185,129,0.34)' : 'rgba(245,158,11,0.34)')
                }
              }, pulseReady ? t('stem.echolocation.pulse_ready', 'Pulse ready') : t('stem.echolocation.pulse_recharging', 'Pulse recharging')),
              h('span', {
                className: 'echo-focus-subtitle text-[0.6875rem] font-bold',
                style: { color: isDark ? '#c7d2fe' : '#3730a3' }
              }, speciesData.name + ' - ' + sceneName)
            ),
            h('div', { className: 'text-sm font-black', style: { color: isDark ? '#f8fafc' : '#111827' } }, goalLabel),
            h('div', { className: 'text-xs mt-0.5', style: { color: isDark ? '#dbeafe' : '#334155' } }, nextStep),
            // Cave quest card: what it takes, and this flight's progress on each part.
            (sceneIdx === 0 && !isFrugivore) ? (function() {
              var q = EchoModel.caveQuest(st.hiddenChamberFound, st.clarity);
              var ink = isDark ? '#e2e8f0' : '#1e293b', okInk = isDark ? '#86efac' : '#047857';
              return h('div', { 'data-echolocation-cave-quest': d.caveMapped ? 'done' : 'open', className: 'mt-1 rounded-lg border px-2 py-1 text-xs', style: { borderColor: isDark ? 'rgba(251,191,36,0.45)' : '#b45309', color: ink } },
                h('div', { className: 'font-black' }, d.caveMapped
                  ? t('stem.echolocation.cave_quest_done', '✓ Cave quest complete. You mapped the cave.')
                  : __alloFill(t('stem.echolocation.cave_quest_title', 'Cave quest: find the hidden passage and map {value1}% of the cave in one flight.'), { value1: q.need })),
                h('ul', { className: 'mt-0.5 space-y-0.5' },
                  h('li', { 'data-echolocation-cave-passage': q.passage ? 'found' : 'missing', style: { color: q.passage ? okInk : ink } },
                    q.passage
                      ? t('stem.echolocation.cave_quest_passage_found', '✓ Hidden passage found')
                      : t('stem.echolocation.cave_quest_passage_missing', '○ Hidden passage: not found yet. It gives almost no echo, so fly close to the cave walls.')),
                  h('li', { 'data-echolocation-cave-clarity': q.clarity, style: { color: q.clarityMet ? okInk : ink } },
                    __alloFill(q.clarityMet
                      ? t('stem.echolocation.cave_quest_clarity_met', '✓ Clarity {value1}% (goal {value2}%)')
                      : t('stem.echolocation.cave_quest_clarity_short', '○ Clarity {value1}% of {value2}%. Fly to new parts of the cave and call.'), { value1: q.clarity, value2: q.need }))));
            })() : null,
            h('div', {
              className: 'mt-1.5 rounded-full overflow-hidden',
              style: { height: 7, background: isDark ? 'rgba(15,23,42,0.72)' : 'rgba(99,102,241,0.16)' },
              role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': Math.round(runProgress) || 0,
              'aria-label': t('stem.echolocation.current_run_progress', 'Current run progress')
            },
              h('div', {
                style: {
                  width: runProgress + '%',
                  height: '100%',
                  background: goalDone ? '#10b981' : 'linear-gradient(90deg,#38bdf8,#8b5cf6,#22c55e)',
                  boxShadow: '0 0 12px rgba(56,189,248,0.55)'
                }
              })
            )
          ),
          h('div', null,
            h('div', { className: 'echo-metric-grid' },
              metric(t('stem.echolocation.energy_3', 'Energy'), energy + '%', energy <= 20 ? t('stem.echolocation.rest_on_a_surface', 'Rest on a surface') : t('stem.echolocation.enough_for_flight', 'Enough for flight'), energy <= 20 ? '#f97316' : '#10b981'),
              metric(isFrugivore ? t('stem.echolocation.fruit', 'Fruit') : t('stem.echolocation.prey', 'Prey'), caught + '/10', goalDone ? t('stem.echolocation.route_complete', 'Route complete') : t('stem.echolocation.goal_target', 'Goal target'), goalDone ? '#10b981' : '#38bdf8'),
              metric(t('stem.echolocation.nearest_echo', 'Nearest echo'), nearest, nearestDetail, isDark ? '#c4b5fd' : '#6d28d9')
            ),
            h('button', { type: 'button',
              onClick: function() { emitSonarPulse(); },
              disabled: !pulseReady,
              className: 'mt-1.5 w-full rounded-xl px-3 py-1.5 min-h-[40px] text-xs font-black transition-colors motion-reduce:transition-none',
              style: {
                background: pulseReady ? 'linear-gradient(90deg,#4f46e5,#0891b2)' : (isDark ? 'rgba(71,85,105,0.72)' : '#cbd5e1'),
                color: pulseReady ? '#fff' : (isDark ? '#cbd5e1' : '#475569'),
                cursor: pulseReady ? 'pointer' : 'not-allowed',
                boxShadow: pulseReady ? '0 10px 20px rgba(79,70,229,0.24)' : 'none'
              }
            }, pulseReady ? t('stem.echolocation.emit_sonar_pulse_now', 'Emit sonar pulse') : t('stem.echolocation.wait_for_pulse_recharge', 'Wait for pulse recharge'))
          )
        );
      }

      function renderSonarTab() {
        // Every canvas in this file carried TWO 'aria-label' keys in one props
        // object: a generic translated one written first, and the specific
        // hand-written one below it. Duplicate keys are legal JavaScript and the
        // last wins, so the generic label never reached the DOM and its
        // translation key was dead weight. The specific label is the one screen
        // readers have always actually received; only the dead key is removed.
        var sonarCanvasEl = h('canvas', {
          ref: sonarCanvasRef,
          width: 800,
          height: 500,
          role: 'img',
          'aria-label': t('stem.echolocation.sonar_vision_simulator_v2', 'Sonar vision simulator. Use arrow keys or WASD to move the bat. Press Space to call. Things show up briefly when the sound reaches them. When a moth\'s echo comes back, the moth is located for 5 seconds: fly into it then to catch it.'),
          'data-echolocation-canvas': 'true',
          tabIndex: 0,
          onKeyDown: function(e) {
            if (e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
            if (e.key === ' ' || e.key === 'Spacebar') {
              e.preventDefault();
              emitSonarPulse();
            }
          },
          style: { width: '100%', maxWidth: 'none', height: 'auto', borderRadius: '12px', display: 'block', border: '1px solid rgba(199,210,254,0.28)', cursor: 'crosshair', background: '#0a0a1a', boxShadow: 'inset 0 0 40px rgba(14,165,233,0.08)' }
        });

        // Show species selection if not yet chosen
        if (!selectedPlayableSpecies) {
          return h('div', { className: 'space-y-3' }, renderSpeciesSelection());
        }

        var speciesData = currentSpeciesData || PLAYABLE_SPECIES[0];
        var isFrugivore = speciesData.diet === 'fruit';
        var sceneNames = isFrugivore
          ? ['Tropical Canopy', 'Night Forest', 'Urban Night', 'Custom']
          : ['Cave Exploration', 'Night Forest', 'Urban Night', 'Custom'];
        var sceneIndices = isFrugivore ? [3, 1, 2, 4] : [0, 1, 2, 4];

        return h('div', { id: 'echo-sonar-fs-workspace', className: 'space-y-1.5 min-w-0 max-w-full', 'data-echolocation-fullscreen-workspace': 'true', role: 'region', 'aria-label': __alloT('stem.echolocation.a11y_echolocation_sonar_scene_and_flight_controls', 'Echolocation sonar scene and flight controls') },
          // Species toggle + energy bar
          h('div', { className: 'flex flex-wrap gap-2 items-center justify-between' },
            h('div', { className: 'flex items-center gap-2' },
              h('span', { className: 'text-xs font-bold ' + (isDark ? 'text-indigo-300' : 'text-indigo-700') },
                speciesData.emoji + ' ' + speciesData.name + ' (' + speciesData.subtitle + ')'),
              h('button', { type: 'button',
                onClick: function() { upd('playableSpecies', null); },
                className: 'px-2 py-0.5 rounded text-[0.6875rem] font-bold ' + (isDark ? 'transition-colors motion-reduce:transition-none bg-slate-700 text-slate-300 hover:bg-slate-600' : 'transition-colors motion-reduce:transition-none bg-slate-200 text-slate-600 hover:bg-slate-300')
              }, t('stem.echolocation.change_species', 'Change Species'))
            ),
            // Energy bar
            h('div', { className: 'flex items-center gap-2' },
              h('span', { className: 'text-[0.6875rem] font-bold ' + (isDark ? 'text-amber-400' : 'text-amber-700') }, t('stem.echolocation.energy_2', '\u26A1 Energy')),
              h('div', { className: 'w-24 h-3 rounded-full overflow-hidden ' + (isDark ? 'bg-slate-700' : 'bg-slate-200'), role: 'meter', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': Math.round(sonarStateRef.current.energy) || 0, 'aria-label': __alloFill(__alloT('stem.echolocation.a11y_energy', 'Energy: {value1}%'), { value1: Math.round(sonarStateRef.current.energy) })},
                h('div', {
                  style: { width: Math.round(sonarStateRef.current.energy) + '%', background: sonarStateRef.current.energy > 30 ? '#f59e0b' : '#ef4444', transition: 'width 0.2s' },
                  className: 'h-full rounded-full'
                })),
              h('span', { className: 'text-[0.6875rem] font-mono ' + (isDark ? 'text-amber-300' : 'text-amber-700') }, Math.round(sonarStateRef.current.energy) + '%')
            )
          ),
          // Scene selector
          h('div', { className: 'echo-scene-row' },
            h('span', { className: 'text-xs font-bold ' + (isDark ? 'text-indigo-300' : 'text-indigo-700') }, 'Scene:'),
            sceneNames.map(function(name, i) {
              var realIdx = sceneIndices[i];
              var active = sceneIdx === realIdx;
              return h('button', { type: 'button',
                key: i,
                'aria-label': name + ' scene' + (active ? ', selected' : ''),
                'aria-pressed': active ? 'true' : 'false',
                onClick: function() {
                  upd('sonarScene', realIdx);
                  resetSonarState(realIdx);
                },
                className: 'px-3 py-1.5 rounded-lg text-xs font-bold transition-all motion-reduce:transition-none ' + (active
                  ? 'bg-indigo-600 text-white shadow-md'
                  : (isDark ? 'bg-indigo-900/40 text-indigo-300 hover:bg-indigo-800/50' : 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200'))
              }, name);
            }),
            // Custom scene: add object button
            sceneIdx === 4 ? h('button', { type: 'button',
              'aria-label': t('stem.echolocation.add_object_to_custom_scene', 'Add object to custom scene'),
              onClick: function() { addCustomObject(); },
              className: 'transition-colors motion-reduce:transition-none px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-700 text-white hover:bg-emerald-800'
            }, t('stem.echolocation.add_object', '+ Add Object')) : null
          ),
          renderSonarFocus(speciesData, isFrugivore, getActiveScene().name),
          // Controls hint
          h('div', { className: 'echo-scene-row text-[0.6875rem]', 'data-echolocation-controls': 'true' },
            h('span', { className: 'echo-control-chip inline-flex items-center rounded-full px-2 py-0.5 font-bold border ' + (isDark ? 'bg-slate-900/55 border-indigo-500/30 text-indigo-200' : 'bg-white border-indigo-200 text-indigo-700') }, t('stem.echolocation.a_d_steer', '\u2B05\uFE0F\u27A1\uFE0F A/D: Steer')),
            h('span', { className: 'echo-control-chip inline-flex items-center rounded-full px-2 py-0.5 font-bold border ' + (isDark ? 'bg-slate-900/55 border-indigo-500/30 text-indigo-200' : 'bg-white border-indigo-200 text-indigo-700') }, t('stem.echolocation.w_flap_wings_thrust_up', '\u2B06\uFE0F W: Flap wings')),
            h('span', { className: 'echo-control-chip inline-flex items-center rounded-full px-2 py-0.5 font-bold border ' + (isDark ? 'bg-slate-900/55 border-indigo-500/30 text-indigo-200' : 'bg-white border-indigo-200 text-indigo-700') }, t('stem.echolocation.s_dive', '\u2B07\uFE0F S: Dive')),
            h('span', { className: 'echo-control-chip inline-flex items-center rounded-full px-2 py-0.5 font-bold border ' + (isDark ? 'bg-slate-900/55 border-indigo-500/30 text-indigo-200' : 'bg-white border-indigo-200 text-indigo-700') }, t('stem.echolocation.space_emit_sonar_pulse', 'SPACE: Emit sonar')),
            h('span', { className: 'echo-control-chip inline-flex items-center rounded-full px-2 py-0.5 font-bold border ' + (isDark ? 'bg-slate-900/55 border-amber-500/30 text-amber-200' : 'bg-amber-50 border-amber-200 text-amber-800') }, t('stem.echolocation.touch_ceiling_wall_perch_rest', 'Perch: touch wall or ceiling'))
            // (The third "Emit Pulse" button that sat here is gone: the focus panel and
            // the flight pad under the scene each have one.)
          ),
          h('div', { className: 'echo-canvas-toolbar', 'data-echolocation-canvas-toolbar': 'true' },
            h('div', { className: 'text-xs font-black', style: { color: isDark ? '#dbeafe' : '#1e1b4b' } },
              t('stem.echolocation.live_sonar_field', 'Live sonar field')),
            h('div', { className: 'flex flex-wrap gap-2 text-[0.6875rem] font-bold' },
              h('span', {
                className: 'px-2 py-1 rounded-full',
                style: {
                  background: isDark ? 'rgba(14,165,233,0.16)' : '#e0f2fe',
                  color: isDark ? '#bae6fd' : '#075985',
                  border: '1px solid ' + (isDark ? 'rgba(56,189,248,0.28)' : '#bae6fd')
                }
              }, getActiveScene().name),
              h('span', {
                className: 'px-2 py-1 rounded-full',
                style: {
                  background: isDark ? 'rgba(139,92,246,0.16)' : '#f3e8ff',
                  color: isDark ? '#ddd6fe' : '#6b21a8',
                  border: '1px solid ' + (isDark ? 'rgba(167,139,250,0.3)' : '#e9d5ff')
                }
              }, speciesData.sonarType)
            )
          ),
          // Canvas (wrapped) + goal banner overlay + fullscreen button
          // The student looks at the canvas while playing, not at the
          // HUD strip below it. Surface the goal + progress at the top
          // of the canvas so it stays in view: "Catch 10 moths \u00B7 3/10"
          // for prey-eaters, "Catch 10 fruits" for frugivores, and
          // "Map cave \u00B7 X%" for cave scenes (the secondary win).
          (function() {
            var caughtKey = isFrugivore ? 'fruitCollected' : 'mothsCaught';
            var caught = d[caughtKey] || 0;
            var preyIcon = isFrugivore ? '\uD83C\uDF4C' : '\uD83E\uDD8B';
            var preyLabel = isFrugivore ? 'Fruit collected' : 'Moths caught';
            var clarity = Math.round(sonarStateRef.current.clarity || 0);
            var caveQ = EchoModel.caveQuest(sonarStateRef.current.hiddenChamberFound, sonarStateRef.current.clarity);
            var inCave = sceneIdx === 0 && !isFrugivore;
            var goalDone = caught >= 10;
            return h('div', { id: 'echo-sonar-fs-wrap', className: 'echo-canvas-shell', 'data-echolocation-sim-surface': 'true', style: { position: 'relative' } },
              sonarCanvasEl,
              // Fullscreen toggle (top-right; doesn't overlap the goal
              // banner which is top-center). Uses the standard
              // requestFullscreen API with vendor-prefix fallbacks.
              h('button', { type: 'button',
                'aria-label': t('stem.echolocation.toggle_fullscreen_for_the_sonar_canvas', 'Toggle fullscreen for the sonar scene and flight controls'),
                title: t('stem.echolocation.fullscreen_2', 'Fullscreen'),
                onClick: function() {
                  var el = document.getElementById('echo-sonar-fs-workspace');
                  if (!el) return;
                  var inFull = document.fullscreenElement === el
                    || document.webkitFullscreenElement === el
                    || document.mozFullScreenElement === el;
                  if (inFull) {
                    var ex = document.exitFullscreen || document.webkitExitFullscreen || document.mozCancelFullScreen;
                    if (ex) ex.call(document);
                  } else {
                    if (window.__alloStemFS) window.__alloStemFS(el);
                  }
                },
                style: {
                  position: 'absolute', top: 8, right: 8, zIndex: 10,
                  width: 32, height: 32, borderRadius: 8,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: 'rgba(15,23,42,0.75)',
                  backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)',
                  border: '1px solid rgba(99,102,241,0.45)',
                  color: '#c7d2fe',
                  fontSize: 16, fontWeight: 700, cursor: 'pointer',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.35)'
                }
              }, '\u26F6'),
              h('div', {
                'aria-hidden': 'true', className: 'echo-goal-pills', 'data-echolocation-goal-pills': 'true',
                style: {
                  position: 'absolute',
                  top: 8, left: '50%', transform: 'translateX(-50%)',
                  display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center',
                  pointerEvents: 'none', zIndex: 5,
                  maxWidth: 'calc(100% - 24px)'
                }
              },
                // Primary goal: prey
                h('div', {
                  className: 'echo-goal-pill',
                  style: {
                    padding: '5px 12px', borderRadius: 999,
                    background: goalDone ? 'rgba(4,120,87,0.92)' : 'rgba(15,23,42,0.85)',
                    backdropFilter: 'blur(6px)',
                    WebkitBackdropFilter: 'blur(6px)',
                    border: '1px solid ' + (goalDone ? 'rgba(110,231,183,0.6)' : 'rgba(99,102,241,0.5)'),
                    color: goalDone ? '#ecfdf5' : '#c7d2fe',
                    fontSize: 12, fontWeight: 800,
                    boxShadow: '0 4px 14px rgba(0,0,0,0.35)',
                    display: 'flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap'
                  }
                },
                  h('span', null, (goalDone ? '\u2713 ' : '') + preyIcon, h('span', { className: 'echo-goal-long' }, ' ' + preyLabel)),
                  // Mini progress bar
                  h('span', {
                    className: 'echo-goal-bar',
                    style: { width: 80, height: 6, borderRadius: 3, background: 'rgba(0,0,0,0.4)', overflow: 'hidden' }
                  },
                    h('span', {
                      style: {
                        display: 'block',
                        width: Math.min(100, caught * 10) + '%',
                        height: '100%',
                        background: goalDone ? '#34d399' : 'linear-gradient(90deg,#a78bfa,#7dd3fc)',
                        boxShadow: goalDone ? '0 0 6px #34d399' : '0 0 4px rgba(125,211,252,0.6)'
                      }
                    })
                  ),
                  h('span', { style: { fontFamily: 'monospace' } }, caught + '/10')
                ),
                // Secondary goal: map cave (only in cave scene)
                inCave && h('div', {
                  className: 'echo-goal-pill',
                  style: {
                    padding: '5px 12px', borderRadius: 999,
                    background: d.caveMapped ? 'rgba(4,120,87,0.92)' : 'rgba(15,23,42,0.85)',
                    backdropFilter: 'blur(6px)',
                    WebkitBackdropFilter: 'blur(6px)',
                    border: '1px solid ' + (d.caveMapped ? 'rgba(110,231,183,0.6)' : 'rgba(245,158,11,0.5)'),
                    color: d.caveMapped ? '#ecfdf5' : '#fde68a',
                    fontSize: 12, fontWeight: 800,
                    boxShadow: '0 4px 14px rgba(0,0,0,0.35)',
                    display: 'flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap'
                  }
                },
                  // Both parts of the quest: the hidden passage, and clarity toward 90% (the tick marks the target).
                  h('span', null, (d.caveMapped ? '\u2713 ' : '') + '\uD83D\uDDFA ', h('span', { className: 'echo-goal-long' }, t('stem.echolocation.pill_map_cave_v2', 'Map cave:'))),
                  h('span', { 'data-echolocation-pill-passage': caveQ.passage ? 'found' : 'missing' },
                    (caveQ.passage ? '\u2713 ' : '\u2717 ') + t('stem.echolocation.pill_passage', 'passage')),
                  h('span', {
                    className: 'echo-goal-bar',
                    style: { position: 'relative', width: 60, height: 6, borderRadius: 3, background: 'rgba(0,0,0,0.4)', overflow: 'hidden' }
                  },
                    h('span', {
                      style: {
                        display: 'block',
                        width: Math.min(100, clarity) + '%',
                        height: '100%',
                        background: caveQ.clarityMet ? '#34d399' : 'linear-gradient(90deg,#fbbf24,#f59e0b)',
                        boxShadow: caveQ.clarityMet ? '0 0 6px #34d399' : '0 0 4px rgba(245,158,11,0.6)'
                      }
                    }),
                    h('span', { style: { position: 'absolute', top: 0, bottom: 0, left: caveQ.need + '%', width: 2, background: '#ffffff' } })
                  ),
                  h('span', { style: { fontFamily: 'monospace' } }, clarity + '/' + caveQ.need + '%')
                )
              )
            );
          })(),
          // Flight pad: on a phone or tablet there was no way to fly (W/A/S/D only).
          // Hold a button to hold the key; a keyboard press on it gives a short burst.
          (function() {
            function press(k, on) { sonarKeysRef.current[k] = on; }
            function padBtn(k, label, aria) {
              return h('button', {
                key: k, type: 'button', 'aria-label': aria,
                onPointerDown: function(e) { e.preventDefault(); press(k, true); },
                onPointerUp: function() { press(k, false); },
                onPointerLeave: function() { press(k, false); },
                onPointerCancel: function() { press(k, false); },
                onContextMenu: function(e) { e.preventDefault(); },
                onClick: function(e) { if (e.detail === 0) { press(k, true); setTimeout(function() { press(k, false); }, 250); } },
                className: 'rounded-xl font-black text-sm select-none ' + (isDark ? 'bg-slate-800 text-indigo-100 border border-indigo-500/40' : 'bg-white text-indigo-800 border border-indigo-300'),
                style: { minWidth: 56, minHeight: 48, touchAction: 'none' }
              }, label);
            }
            return h('div', { className: 'flex flex-wrap items-center justify-center gap-2', 'data-echolocation-flight-pad': 'true', role: 'group', 'aria-label': t('stem.echolocation.flight_pad', 'Flight buttons') },
              padBtn('a', '◀', t('stem.echolocation.pad_left', 'Fly left')),
              padBtn('w', '▲ ' + t('stem.echolocation.pad_flap', 'Flap'), t('stem.echolocation.pad_flap_aria', 'Flap wings to climb')),
              padBtn('s', '▼ ' + t('stem.echolocation.pad_dive', 'Dive'), t('stem.echolocation.pad_dive_aria', 'Dive down')),
              padBtn('d', '▶', t('stem.echolocation.pad_right', 'Fly right')),
              h('button', {
                type: 'button', onClick: function() { emitSonarPulse(); },
                'aria-label': t('stem.echolocation.emit_sonar_pulse', 'Emit sonar pulse'),
                className: 'rounded-xl font-black text-sm text-white bg-indigo-600 hover:bg-indigo-700',
                style: { minWidth: 88, minHeight: 48 }
              }, t('stem.echolocation.pad_call', '🔊 Call')),
              h('span', { className: 'w-full text-center text-[0.75rem] ' + (isDark ? 'text-slate-300' : 'text-slate-600') },
                isFrugivore
                  ? t('stem.echolocation.click_note', 'You hear each tongue click as a short tick. Most of a real click is too high for people to hear.')
                  : t('stem.echolocation.chirp_lowered_note', 'You hear each call 10 times lower than a real bat call (8 to 4 kHz instead of 80 to 40 kHz). Real calls are too high for people to hear.'))
            );
          })(),
          // Moth hunt (right under the flight pad): what the echoes have located right now (EchoModel.locateReport numbers).
          !isFrugivore ? (function() {
            var ln = sonarStateRef.current.locatedNow, last = ln && ln.last;
            var left = last ? Math.max(0, Math.ceil(EchoModel.LOCATE_WINDOW_S - ((sonarStateRef.current.time || 0) - last.t))) : 0;
            return h('div', {
              'data-echolocation-located': ln && ln.n ? String(ln.n) : '0',
              className: 'text-xs font-bold rounded-lg px-2 py-1 border',
              style: { minHeight: 28, color: isDark ? '#fde68a' : '#92400e', borderColor: isDark ? 'rgba(251,191,36,0.4)' : '#f59e0b', background: isDark ? 'rgba(120,53,15,0.25)' : '#fffbeb' }
            }, ln && ln.n && last
              ? __alloFill(t('stem.echolocation.located_readout', '\uD83C\uDFAF Located {value1}: the newest echo came back in {value2} ms, so that moth was {value3} m away. Fly into a gold ring in the next {value4} s.'),
                  { value1: ln.n === 1 ? t('stem.echolocation.located_one_moth', '1 moth') : __alloFill(t('stem.echolocation.located_n_moths', '{value1} moths'), { value1: ln.n }), value2: last.delayMs.toFixed(1), value3: last.distM.toFixed(1), value4: left })
              : t('stem.echolocation.located_none', '\uD83C\uDFAF No moth located. Call, and wait for a moth\'s echo to come back before you fly in.'));
          })() : null,
          // HUD readouts
          h('div', { className: 'grid grid-cols-2 sm:grid-cols-5 gap-2' },
            renderHudStat('Pulses', sonarStateRef.current.pulseCount, '\uD83D\uDD0A'),
            renderHudStat('Discovered', sonarStateRef.current.discoveredCount + '/' + sonarStateRef.current.totalObjects, '\uD83D\uDCCD'),
            renderHudStat('Clarity', Math.round(sonarStateRef.current.clarity) + '%', '\uD83C\uDFAF'),
            renderHudStat(t('stem.echolocation.hud_closest_echo', 'Closest echo'), sonarStateRef.current.lastEchoDist ? EchoModel.pxToM(sonarStateRef.current.lastEchoDist).toFixed(1) + ' m' : '\u2014', '\uD83D\uDCCF'),
            renderHudStat(t('stem.echolocation.hud_call', 'Call'), speciesData.callShort || speciesData.sonarType, '\uD83C\uDFB5')
          ),
          // Prey caught readout
          h('div', { className: 'text-xs ' + (isDark ? 'text-indigo-300' : 'text-indigo-700') },
            isFrugivore
              ? ('\uD83C\uDF4C Fruit collected: ' + (d.fruitCollected || 0) + '/10')
              : ('\uD83E\uDD8B Moths caught: ' + (d.mothsCaught || 0) + '/10'),
            (d.caveMapped ? ' | \uD83D\uDDFA\uFE0F Cave mapped!' : ''),
            sonarStateRef.current.perching ? ' | \uD83E\uDD87 Perching (resting)' : '',
            sonarStateRef.current.energy <= 0 ? ' | \u26A0\uFE0F No energy! Gliding only.' : ''),
          // Moth evasion tooltip
          sonarStateRef.current.mothEvasionTimer > 0 ? h('div', {
            className: 'text-[0.6875rem] p-2 rounded-lg animate-pulse ' + (isDark ? 'bg-amber-900/40 text-amber-200 border border-amber-700/40' : 'bg-amber-50 text-amber-800 border border-amber-200'),
            role: 'alert'
          }, sonarStateRef.current.mothEvasionMsg) : null,
          // Sonar jammed warning
          sonarStateRef.current.sonarJamTimer > 0 ? h('div', {
            className: 'text-[0.6875rem] p-2 rounded-lg animate-pulse ' + (isDark ? 'bg-red-900/40 text-red-200 border border-red-700/40' : 'bg-red-50 text-red-800 border border-red-200'),
            role: 'alert'
          }, t('stem.echolocation.tiger_moth_jamming_your_sonar_these_mo', '\uD83D\uDD07 Tiger moth jamming your sonar! These moths produce ultrasonic clicks that interfere with bat echolocation \u2014 a real anti-predator defense!')) : null,

          // Round-Trip Echo Ranging & Acoustic Wave Speed Proof Bench (Sonar tab, outside collapsible details)
          (function() {
            var sb = (d._sonarBench && typeof d._sonarBench === 'object') ? d._sonarBench : {};
            var MEDIA = [
              { id: 'bat', label: t('stem.echolocation.sb_bat', 'Bat \u00b7 Air (343 m/s, 50 kHz)'), cMs: 343, delayMs: 20, freqKHz: 50 },
              { id: 'dolphin', label: t('stem.echolocation.sb_dolphin', 'Dolphin \u00b7 Water (1500 m/s, 120 kHz)'), cMs: 1500, delayMs: 20, freqKHz: 120 },
              { id: 'ultrasound', label: t('stem.echolocation.sb_ultrasound', 'Ultrasound \u00b7 Tissue (1540 m/s, 4 MHz)'), cMs: 1540, delayMs: 0.2, freqKHz: 4000 }
            ];
            var curM = MEDIA.filter(function(m) { return m.id === sb.id; })[0] || MEDIA[0];
            var cMs = (typeof sb.cMs === 'number' && sb.cMs > 0) ? sb.cMs : curM.cMs;
            var delayMs = (typeof sb.delayMs === 'number' && sb.delayMs > 0) ? sb.delayMs : curM.delayMs;
            var freqKHz = (typeof sb.freqKHz === 'number' && sb.freqKHz > 0) ? sb.freqKHz : curM.freqKHz;
            var base = (sb.baseline && typeof sb.baseline === 'object' && sb.baseline.cMs > 0 && sb.baseline.delayMs > 0 && sb.baseline.freqKHz > 0) ? sb.baseline : null;
            var distM = (cMs * (delayMs / 1000)) / 2;
            var lambdaMm = cMs / freqKHz;
            var baseDist = base ? ((base.cMs * (base.delayMs / 1000)) / 2) : null;
            var baseLam = base ? (base.cMs / base.freqKHz) : null;
            var maxDist = Math.max(30, distM, baseDist || 0);
            var barW = Math.max(8, Math.min(336, (distM / maxDist) * 336));
            var baseX = base ? (108 + Math.max(4, Math.min(336, (baseDist / maxDist) * 336))) : null;
            var boxBg = isContrast ? '#000000' : (isDark ? '#0f172a' : '#f8fafc');
            var cardBg = isContrast ? '#000000' : (isDark ? '#020617' : '#ffffff');
            var ink = isContrast ? '#ffff00' : (isDark ? '#f8fafc' : '#0f172a');
            var subInk = isContrast ? '#ffffff' : (isDark ? '#cbd5e1' : '#334155');
            var borderCol = isContrast ? '#ffff00' : (isDark ? '#334155' : '#cbd5e1');
            var commitSb = function(patch, msg) {
              var next = Object.assign({ id: curM.id, cMs: cMs, delayMs: delayMs, freqKHz: freqKHz, baseline: base }, patch);
              upd('_sonarBench', next);
              if (msg && typeof srAnnounce === 'function') srAnnounce(msg);
            };
            return h('section', {
              'data-echo-sonar-bench': 'true',
              'aria-label': t('stem.echolocation.sb_region_aria', 'Round-Trip Echo Ranging and Acoustic Wavelength Proof Bench'),
              className: 'rounded-xl p-3',
              style: { background: boxBg, border: (isContrast ? '2px solid ' : '1px solid ') + borderCol, color: ink, maxWidth: '100%', boxSizing: 'border-box' }
            },
              h('div', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', gap: 8, marginBottom: 8 } },
                h('h4', { style: { margin: 0, fontSize: 14, fontWeight: 900, color: isContrast ? '#ffff00' : (isDark ? '#a5b4fc' : '#312e81') } }, t('stem.echolocation.sb_title', 'Round-Trip Echo Ranging & Wavelength Proof Bench')),
                h('span', { style: { fontSize: 12, fontFamily: 'monospace', color: subInk } }, 'd = c\u00b7\u0394t/2 \u00b7 \u03bb = c/f \u00b7 c=' + cMs + ' m/s \u00b7 \u0394t=' + delayMs + ' ms')
              ),
              h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }, role: 'group', 'aria-label': t('stem.echolocation.sb_controls_aria', 'Echo ranging trials') },
                MEDIA.map(function(m) {
                  var active = curM.id === m.id && cMs === m.cMs && Math.abs(delayMs - m.delayMs) < 0.01 && freqKHz === m.freqKHz;
                  return h('button', {
                    key: m.id, type: 'button', 'data-echo-sonar-trial': m.id, 'aria-pressed': active ? 'true' : 'false',
                    onClick: function() { commitSb({ id: m.id, cMs: m.cMs, delayMs: m.delayMs, freqKHz: m.freqKHz }, t('stem.echolocation.sb_sr_updated', 'Echo ranging bench updated.')); },
                    style: { minHeight: 44, padding: '6px 10px', borderRadius: 8, fontSize: 12, fontWeight: 800, cursor: 'pointer', whiteSpace: 'normal', overflowWrap: 'anywhere', background: active ? (isContrast ? '#ffff00' : '#4338ca') : cardBg, color: active ? (isContrast ? '#000000' : '#ffffff') : ink, border: '1.5px solid ' + (active ? (isContrast ? '#ffff00' : '#818cf8') : borderCol) }
                  }, m.label);
                }),
                h('button', {
                  type: 'button', 'data-echo-sonar-trial': 'double-dt',
                  onClick: function() { commitSb({ delayMs: Math.min(200, Math.round(delayMs * 200) / 100) }, t('stem.echolocation.sb_sr_double_dt', 'Echo delay doubled on ranging bench.')); },
                  style: { minHeight: 44, padding: '6px 10px', borderRadius: 8, fontSize: 12, fontWeight: 800, cursor: 'pointer', whiteSpace: 'normal', overflowWrap: 'anywhere', background: isContrast ? '#000000' : '#0369a1', color: isContrast ? '#ffff00' : '#ffffff', border: '1.5px solid ' + (isContrast ? '#ffff00' : '#38bdf8') }
                }, t('stem.echolocation.sb_double_dt', 'Double Delay (2\u00d7 \u0394t)')),
                h('button', {
                  type: 'button', 'data-echo-sonar-trial': 'double-f',
                  onClick: function() { commitSb({ freqKHz: Math.min(16000, Math.round(freqKHz * 2)) }, t('stem.echolocation.sb_sr_double_f', 'Call frequency doubled on ranging bench.')); },
                  style: { minHeight: 44, padding: '6px 10px', borderRadius: 8, fontSize: 12, fontWeight: 800, cursor: 'pointer', whiteSpace: 'normal', overflowWrap: 'anywhere', background: isContrast ? '#000000' : '#065f46', color: isContrast ? '#ffff00' : '#ecfdf5', border: '1.5px solid ' + (isContrast ? '#ffff00' : '#34d399') }
                }, t('stem.echolocation.sb_double_f', 'Double Pitch (2\u00d7 f)')),
                h('button', {
                  type: 'button', 'data-echo-sonar-action': 'freeze',
                  onClick: function() { commitSb({ baseline: { id: curM.id, cMs: cMs, delayMs: delayMs, freqKHz: freqKHz } }, t('stem.echolocation.sb_sr_frozen', 'Echo baseline frozen.')); },
                  style: { minHeight: 44, padding: '6px 10px', borderRadius: 8, fontSize: 12, fontWeight: 800, cursor: 'pointer', whiteSpace: 'normal', overflowWrap: 'anywhere', background: cardBg, color: ink, border: '1.5px solid ' + borderCol }
                }, t('stem.echolocation.sb_freeze', 'Freeze Baseline')),
                base && h('button', {
                  type: 'button', 'data-echo-sonar-action': 'restore',
                  onClick: function() { commitSb({ id: base.id, cMs: base.cMs, delayMs: base.delayMs, freqKHz: base.freqKHz }, t('stem.echolocation.sb_sr_restored', 'Echo baseline restored.')); },
                  style: { minHeight: 44, padding: '6px 10px', borderRadius: 8, fontSize: 12, fontWeight: 800, cursor: 'pointer', whiteSpace: 'normal', overflowWrap: 'anywhere', background: isContrast ? '#000000' : '#fef3c7', color: isContrast ? '#ffff00' : '#78350f', border: '1.5px solid ' + (isContrast ? '#ffff00' : '#d97706') }
                }, t('stem.echolocation.sb_restore', 'Restore Baseline')),
                base && h('button', {
                  type: 'button', 'data-echo-sonar-action': 'clear',
                  onClick: function() { commitSb({ baseline: null }, t('stem.echolocation.sb_sr_cleared', 'Echo baseline cleared.')); },
                  style: { minHeight: 44, padding: '6px 10px', borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: 'pointer', whiteSpace: 'normal', overflowWrap: 'anywhere', background: cardBg, color: subInk, border: '1px solid ' + borderCol }
                }, t('stem.echolocation.sb_clear', 'Clear Baseline'))
              ),
              h('svg', { role: 'img', 'aria-label': t('stem.echolocation.sb_svg_aria', 'Echo target range bar in meters comparing current acoustic medium and delay against any frozen baseline.'), 'data-echo-sonar-svg': 'true', viewBox: '0 0 460 66', style: { width: '100%', maxWidth: '100%', height: 'auto', display: 'block', borderRadius: 8, background: cardBg, border: '1px solid ' + borderCol, marginBottom: 8 } },
                h('text', { x: 10, y: 20, fill: ink, fontSize: 10, fontWeight: 800 }, 'ECHO RANGE'),
                h('rect', { x: 108, y: 10, width: 336, height: 18, rx: 4, fill: isContrast ? '#000000' : (isDark ? '#1e293b' : '#e2e8f0'), stroke: borderCol, strokeWidth: 1 }),
                h('rect', { x: 108, y: 10, width: barW, height: 18, rx: 4, fill: isContrast ? '#ffff00' : '#4f46e5' }),
                baseX !== null && h('line', { x1: baseX, y1: 6, x2: baseX, y2: 34, stroke: isContrast ? '#00ff00' : '#d97706', strokeWidth: 2, strokeDasharray: '3 2' }),
                h('text', { x: 108, y: 46, fill: ink, fontSize: 10, fontWeight: 800 }, 'd = ' + distM.toFixed(2) + ' m \u00b7 \u03bb = ' + lambdaMm.toFixed(2) + ' mm'),
                h('text', { x: 108, y: 60, fill: subInk, fontSize: 10, fontWeight: 700 }, base ? ('Baseline: d=' + baseDist.toFixed(2) + ' m \u00b7 d ' + (distM / baseDist).toFixed(2) + '\u00d7 \u00b7 \u03bb ' + (lambdaMm / baseLam).toFixed(2) + '\u00d7') : t('stem.echolocation.sb_hint', 'Freeze a baseline, then test 2\u00d7 \u0394t (2.00\u00d7 range) or 2\u00d7 f (0.50\u00d7 wavelength).'))
              ),
              h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 150px), 1fr))', gap: 8 } },
                [
                  { id: 'dist', k: t('stem.echolocation.sb_card_dist', 'Target Range (d = c\u0394t/2)'), v: distM.toFixed(2) + ' m', sub: '\u0394t = ' + delayMs + ' ms' },
                  { id: 'lam', k: t('stem.echolocation.sb_card_lam', 'Wavelength (\u03bb = c/f)'), v: lambdaMm.toFixed(2) + ' mm', sub: 'f = ' + freqKHz + ' kHz' },
                  { id: 'ratio', k: t('stem.echolocation.sb_card_ratio', 'Scaling vs Baseline'), v: base ? ('d ' + (distM / baseDist).toFixed(2) + '\u00d7 \u00b7 \u03bb ' + (lambdaMm / baseLam).toFixed(2) + '\u00d7') : '\u2014', sub: base ? ('Base c=' + base.cMs + ', \u0394t=' + base.delayMs + 'ms') : t('stem.echolocation.sb_no_base', 'No baseline frozen') }
                ].map(function(card) {
                  return h('div', { key: card.id, 'data-echo-sonar-delta': card.id, style: { padding: '8px 10px', borderRadius: 10, background: cardBg, border: '1px solid ' + borderCol, minWidth: 0 } },
                    h('div', { style: { fontSize: 11, fontWeight: 700, color: subInk } }, card.k),
                    h('div', { style: { fontSize: 15, fontWeight: 900, color: ink, fontVariantNumeric: 'tabular-nums' } }, card.v),
                    h('div', { style: { fontSize: 11, color: subInk } }, card.sub)
                  );
                })
              )
            );
          })(),

          // One disclosure holds the reading (how it works, species table, flight and energy
          // rules, echo materials). It used to be four open panels under the game.
          h('details', { className: 'rounded-xl ' + (isDark ? 'bg-slate-900/40 border border-slate-700/50' : 'bg-white border border-slate-300'), 'data-echolocation-more': 'true' },
            h('summary', { className: 'cursor-pointer select-none px-4 py-3 text-xs font-bold ' + (isDark ? 'text-indigo-200' : 'text-indigo-800'), style: { minHeight: 44 } },
              t('stem.echolocation.more_about_sonar', '📖 More about sonar vision: how it works, the two bats, flight rules, echo materials')),
            h('div', { className: 'space-y-3 px-3 pb-3' },
          // How to Play / Educational Info Panel
          h('div', { className: 'rounded-xl p-4 ' + (isDark ? 'bg-indigo-900/20 border border-indigo-800/30' : 'bg-indigo-50 border border-indigo-200') },
            h('div', { className: 'text-xs font-bold mb-2 ' + (isDark ? 'text-indigo-300' : 'text-indigo-700') }, t('stem.echolocation.how_sonar_vision_works', '\uD83D\uDCA1 How Sonar Vision Works')),
            h('div', { className: 'grid grid-cols-1 sm:grid-cols-2 gap-3 text-[0.6875rem] ' + (isDark ? 'text-slate-200' : 'text-slate-600') },
              h('div', null,
                h('div', { className: 'font-bold mb-1 ' + (isDark ? 'text-indigo-200' : 'text-indigo-800') }, t('stem.echolocation.what_you_re_seeing', 'What you\'re seeing:')),
                h('p', null, t('stem.echolocation.this_simulator_shows_what_a_bat_sees_t', 'This simulator shows what a bat "sees" through sound. The world is almost completely dark \u2014 objects only become visible for a brief moment when hit by a sonar pulse.')),
                h('p', { className: 'mt-1' }, t('stem.echolocation.brighter_echoes_closer_objects_or_hard', 'Brighter echoes = closer objects or harder materials. Faint flickering echoes = soft-bodied insects (moths). The glow fades over 1-2 seconds, simulating how the bat\'s "mental image" decays between pulses.'))),
              h('div', null,
                h('div', { className: 'font-bold mb-1 ' + (isDark ? 'text-indigo-200' : 'text-indigo-800') }, t('stem.echolocation.tips_for_each_scene', 'Tips for each scene:')),
                h('ul', { className: 'list-disc pl-4 space-y-1' },
                  h('li', null, h('strong', null, 'Cave: '), t('stem.echolocation.use_rapid_pulses_near_walls_to_build_u', 'Use rapid pulses near walls to build up a detailed image. Find the exit (barely visible \u2014 it\'s open air with almost no echo). Watch for hidden passages!')),
                  h('li', null, h('strong', null, 'Forest: '), t('stem.echolocation.trees_give_strong_woody_echoes_water_p', 'Trees give strong woody echoes. Water pools reflect dimly. Moths flit erratically \u2014 they\'re hard to track!')),
                  h('li', null, h('strong', null, 'Urban: '), t('stem.echolocation.buildings_give_rock_hard_echoes_street', 'Buildings give rock-hard echoes. Streetlights create confusing bright spots. Moths cluster around lights.')),
                  h('li', null, h('strong', null, 'Tropical: '), t('stem.echolocation.fruit_glows_faintly_in_night_vision_tr', 'Fruit glows faintly in night vision. Trees are large obstacles. Watch for vines!')),
                  h('li', null, h('strong', null, 'Custom: '), t('stem.echolocation.place_your_own_objects_and_try_to_iden', 'Place your own objects and try to identify them by echo alone.')),
                  h('li', null, h('strong', null, t('stem.echolocation.flight_tips', 'Flight tips: ')), t('stem.echolocation.press_w_to_flap_gravity_pulls_you_down', 'Press W to flap \u2014 gravity pulls you down! Perch on surfaces to rest and recharge energy. Catching prey restores +15 energy.'))))
            ),
            h('div', { className: 'mt-2 text-[0.6875rem] italic ' + (isDark ? 'text-indigo-400' : 'text-indigo-600') },
              // Source audit 2026-11-23: "brain the size of a peanut" and "10-14 insects per minute" had no primary source.
              t('stem.echolocation.fun_fact_real_bats_dark_v2', 'Fun fact: Real bats do all of this call after call, while flying, in total darkness!'))
          ),

          // Species Comparison Table
          h('div', { className: 'rounded-xl p-3 min-w-0 max-w-full overflow-hidden ' + (isDark ? 'bg-indigo-900/20 border border-indigo-800/30' : 'bg-indigo-50 border border-indigo-200') },
            h('div', { className: 'text-xs font-bold mb-2 ' + (isDark ? 'text-indigo-300' : 'text-indigo-700') }, t('stem.echolocation.species_comparison_insectivore_vs_frug', '\uD83E\uDD87 Species Comparison \u2014 Insectivore vs Frugivore')),
            h('div', { className: 'overflow-x-auto max-w-full' },
              h('table', { className: 'w-full text-[0.6875rem] ' + (isDark ? 'text-slate-300' : 'text-slate-600'), style: { width: '100%', maxWidth: '100%', tableLayout: 'fixed', wordBreak: 'break-word' }, role: 'table', 'aria-label': t('stem.echolocation.species_comparison_table', 'Species comparison table') },
                h('thead', null,
                  h('tr', { className: isDark ? 'bg-slate-700/50' : 'bg-slate-100' },
                    ['Feature', 'Little Brown Bat', 'Egyptian Fruit Bat'].map(function(hdr) {
                      return h('th', { key: hdr, scope: 'col', className: 'px-2 py-1.5 text-left font-bold ' + (isDark ? 'text-indigo-300' : 'text-indigo-700') }, hdr);
                    })
                  )
                ),
                h('tbody', null,
                  [
                    { feat: 'Sonar Range', ins: 'Long (' + EchoModel.pxToM(PLAYABLE_SPECIES[0].sonarRange * 1.6).toFixed(1) + ' m in this game)', fru: 'Short (' + EchoModel.pxToM(PLAYABLE_SPECIES[1].sonarRange * 1.6).toFixed(1) + ' m in this game)' },
                    { feat: 'Beam Width', ins: 'Narrow (focused)', fru: 'Wide (broad)' },
                    { feat: 'Pulse Rate', ins: 'Fast (' + (60 / PLAYABLE_SPECIES[0].pulseCooldown).toFixed(1) + ' calls/s)', fru: 'Slow (' + (60 / PLAYABLE_SPECIES[1].pulseCooldown).toFixed(1) + ' calls/s)' },
                    { feat: 'Speed', ins: 'Faster', fru: 'Slower' },
                    { feat: 'Prey', ins: 'Moths (moving, erratic)', fru: 'Fruit (stationary, glowing)' },
                    { feat: 'Catch Difficulty', ins: 'Hard (moths evade)', fru: 'Medium (must find hidden fruit)' },
                    { feat: 'Energy Drain', ins: 'Higher (active hunting)', fru: 'Lower (efficient glider)' },
                    { feat: 'Night Vision', ins: 'None (pure sonar)', fru: 'Partial (fruit glows faintly)' },
                    { feat: 'Sonar Type', ins: 'FM sweeps (laryngeal)', fru: 'Tongue clicks' }
                  ].map(function(row, ri) {
                    return h('tr', { key: ri, className: ri % 2 === 0 ? (isDark ? 'bg-slate-800/30' : 'bg-slate-50/50') : '' },
                      h('td', { className: 'px-2 py-1 font-bold' }, row.feat),
                      h('td', { className: 'px-2 py-1' }, row.ins),
                      h('td', { className: 'px-2 py-1' }, row.fru)
                    );
                  })
                )
              )
            ),
            h('div', { className: 'mt-2 text-[0.6875rem] italic ' + (isDark ? 'text-indigo-400' : 'text-indigo-600') },
              t('stem.echolocation.both_strategies_are_real_insectivorous', 'Both strategies are real! Insectivorous bats evolved high-powered laryngeal echolocation for active hunting. Most fruit bats rely on vision and smell, but Egyptian fruit bats are the exception \u2014 they developed tongue-click echolocation independently.'))
          ),

          // Game Mechanics Panel
          h('div', { className: 'rounded-xl p-4 ' + (isDark ? 'bg-slate-800/40 border border-slate-700/30' : 'bg-white border border-slate-400') },
            h('div', { className: 'text-xs font-bold mb-2 ' + (isDark ? 'text-indigo-300' : 'text-indigo-700') }, t('stem.echolocation.flight_energy_mechanics', '\uD83C\uDFAE Flight & Energy Mechanics')),
            h('div', { className: 'grid grid-cols-1 sm:grid-cols-2 gap-3 text-[0.6875rem] ' + (isDark ? 'text-slate-200' : 'text-slate-600') },
              h('div', null,
                h('div', { className: 'font-bold mb-1 ' + (isDark ? 'text-indigo-200' : 'text-indigo-800') }, t('stem.echolocation.flight_physics', '\uD83E\uDD87 Flight Physics')),
                h('ul', { className: 'list-disc pl-4 space-y-0.5' },
                  h('li', null, t('stem.echolocation.gravity_pulls_the_bat_downward_constan', 'Gravity pulls the bat downward constantly')),
                  h('li', null, t('stem.echolocation.press_w_up_to_flap_wings_upward_thrust', 'Press W/Up to flap wings (upward thrust impulse)')),
                  h('li', null, t('stem.echolocation.momentum_builds_gradually_no_instant_s', 'Momentum builds gradually \u2014 no instant stops')),
                  h('li', null, t('stem.echolocation.air_friction_slows_you_down_over_time', 'Air friction slows you down over time')),
                  h('li', null, t('stem.echolocation.terminal_velocity_limits_fall_speed', 'Terminal velocity limits fall speed')))),
              h('div', null,
                h('div', { className: 'font-bold mb-1 ' + (isDark ? 'text-indigo-200' : 'text-indigo-800') }, t('stem.echolocation.energy_system', '\u26A1 Energy System')),
                h('ul', { className: 'list-disc pl-4 space-y-0.5' },
                  h('li', null, t('stem.echolocation.energy_starts_at_100_and_drains_while_', 'Energy starts at 100% and drains while flying')),
                  h('li', null, t('stem.echolocation.catching_prey_fruit_restores_15_energy', 'Catching prey/fruit restores +15 energy')),
                  h('li', null, t('stem.echolocation.perching_on_surfaces_regenerates_energ', 'Perching on surfaces regenerates energy slowly')),
                  h('li', null, t('stem.echolocation.at_0_energy_you_can_only_glide_downwar', 'At 0% energy, you can only glide downward')),
                  h('li', null, t('stem.echolocation.frugivores_drain_energy_slower_efficie', 'Frugivores drain energy slower (efficient gliders)')))),
              h('div', null,
                h('div', { className: 'font-bold mb-1 ' + (isDark ? 'text-indigo-200' : 'text-indigo-800') }, t('stem.echolocation.moth_behavior', '\uD83E\uDD8B Moth Behavior')),
                h('ul', { className: 'list-disc pl-4 space-y-0.5' },
                  h('li', null, t('stem.echolocation.moths_move_erratically_sinusoidal_rand', 'Moths move erratically (sinusoidal + random)')),
                  h('li', null, t('stem.echolocation.40_chance_to_evade_when_sonar_hits_the', '40% chance to evade when sonar hits them')),
                  h('li', null, t('stem.echolocation.tiger_moths_jam_your_sonar_with_ultras', 'Tiger moths JAM your sonar with ultrasonic clicks!')),
                  h('li', null, t('stem.echolocation.luna_moths_are_bigger_slower_worth_mor', 'Luna moths are bigger, slower, worth more energy')),
                  h('li', null, t('stem.echolocation.mosquito_swarms_are_tiny_and_fast', 'Mosquito swarms are tiny and fast')))),
              h('div', null,
                h('div', { className: 'font-bold mb-1 ' + (isDark ? 'text-indigo-200' : 'text-indigo-800') }, t('stem.echolocation.cave_secrets', '\uD83D\uDDFA\uFE0F Cave Secrets')),
                h('ul', { className: 'list-disc pl-4 space-y-0.5' },
                  h('li', null, t('stem.echolocation.stalactites_drip_water_watch_for_rippl', 'Stalactites drip water \u2014 watch for ripples')),
                  h('li', null, t('stem.echolocation.a_bat_colony_hangs_on_the_ceiling', 'A bat colony hangs on the ceiling')),
                  h('li', null, t('stem.echolocation.find_the_hidden_passage_to_a_secret_ch', 'Find the hidden passage to a secret chamber')),
                  h('li', null, t('stem.echolocation.spider_webs_are_nearly_invisible_to_so', 'Spider webs are nearly invisible to sonar')),
                  h('li', null, t('stem.echolocation.a_rare_luna_moth_hides_in_the_hidden_c', 'A rare Luna Moth hides in the hidden chamber'))))
            )
          ),

          // Material echo guide
          h('div', { className: 'rounded-xl p-3 ' + (isDark ? 'bg-slate-800/40 border border-slate-700/30' : 'bg-white border border-slate-400') },
            h('div', { className: 'text-xs font-bold mb-2 ' + (isDark ? 'text-indigo-300' : 'text-indigo-700') }, t('stem.echolocation.echo_materials_guide', '\uD83E\uDDF1 Echo Materials Guide')),
            h('div', { className: 'flex flex-wrap gap-3' },
              [
                { material: 'Rock/Concrete', reflectivity: '85-95%', color: '#a5b4fc', desc: t('stem.echolocation.bright_sharp_echoes', 'Bright, sharp echoes') },
                { material: 'Wood/Tree', reflectivity: '50-70%', color: '#b48c64', desc: t('stem.echolocation.moderate_diffuse_echoes', 'Moderate, diffuse echoes') },
                { material: 'Water', reflectivity: '30-40%', color: '#60a5fa', desc: t('stem.echolocation.dim_rippling_echoes', 'Dim, rippling echoes') },
                { material: 'Moth/Insect', reflectivity: '20-30%', color: '#fbbf24', desc: t('stem.echolocation.faint_flickering_echoes', 'Faint flickering echoes') },
                { material: 'Fruit/Organic', reflectivity: '40-50%', color: '#fbbf24', desc: t('stem.echolocation.moderate_soft_echoes_warm_glow_for_fru', 'Moderate soft echoes, warm glow for fruit bats') },
                { material: 'Spider Web', reflectivity: '5-10%', color: 'var(--allo-stem-text-soft, #94a3b8)', desc: t('stem.echolocation.nearly_invisible_very_faint_thin_lines', 'Nearly invisible! Very faint thin lines') },
                { material: 'Open Air', reflectivity: '1-5%', color: '#334155', desc: t('stem.echolocation.almost_invisible_no_echo', 'Almost invisible (no echo)') }
              ].map(function(m, mi) {
                return h('div', { key: mi, className: 'flex items-center gap-2' },
                  h('div', { style: { width: '12px', height: '12px', borderRadius: '50%', background: m.color }, 'aria-hidden': 'true' }),
                  h('div', null,
                    h('div', { className: 'text-[0.6875rem] font-bold ' + (isDark ? 'text-slate-300' : 'text-slate-700') }, m.material + ' (' + m.reflectivity + ')'),
                    h('div', { className: 'text-[0.6875rem] ' + (isDark ? 'text-slate-200' : 'text-slate-600') }, m.desc))
                );
              })
            )
          )
          ))
        );
      }

      function renderHudStat(label, value, icon) {
        return h('div', { className: 'rounded-lg p-2 text-center ' + (isDark ? 'bg-indigo-900/40 border border-indigo-800/50' : 'bg-indigo-50 border border-indigo-200') },
          h('div', { className: 'text-lg' }, icon),
          h('div', { className: 'text-sm font-black ' + (isDark ? 'text-indigo-200' : 'text-indigo-800') }, value),
          h('div', { className: 'text-[0.6875rem] ' + (isDark ? 'text-indigo-400' : 'text-slate-600') }, label)
        );
      }

      function resetSonarState(idx) {
        var scene = idx === 4 ? { objects: customObjects } : (SCENES[idx] || SCENES[0]);
        var totalObj = 0;
        scene.objects.forEach(function(o) {
          if (o.type !== 'wall') totalObj++;
          if (o.type === 'moth') o._loc = null; // a new flight starts with nothing located
        });
        sonarStateRef.current = {
          batX: 100, batY: 250, batVx: 0, batVy: 0, facing: 1,
          flapPhase: 0, pulses: [], time: 0,
          discoveredIds: {}, discoveredCount: 0, totalObjects: totalObj,
          pulseCount: 0, nearestDist: 999, scene: idx,
          mothsCaught: d.mothsCaught || 0, fruitCollected: d.fruitCollected || 0, clarity: 0,
          energy: ENERGY_MAX, perching: false, pulseCooldownTimer: 0,
          mothEvasionMsg: '', mothEvasionTimer: 0, sonarJammed: false, sonarJamTimer: 0,
          drips: [], hiddenChamberFound: false
        };
        // Clear sonar buffer
        if (sonarBufferRef.current) {
          var bCtx = sonarBufferRef.current.getContext('2d');
          bCtx.clearRect(0, 0, 800, 500);
        }
      }

      function emitSonarPulse() {
        var st = sonarStateRef.current;
        var sp = currentSpeciesData || PLAYABLE_SPECIES[0];
        // Enforce cooldown
        if (st.pulseCooldownTimer > 0) return;
        st.pulseCooldownTimer = sp.pulseCooldown;
        var maxR = sp.sonarRange ? sp.sonarRange * 1.6 : 400;
        st.pulses.push({ x: st.batX, y: st.batY, radius: 5, maxRadius: maxR, width: sp.sonarWidth || Math.PI * 2 });
        st.pulseCount++;
        // Audio chirp — species-specific echolocation call
        // Insectivores: high-frequency FM sweep (frequency drops during call)
        // Frugivores: tongue click (short broadband impulse)
        if (!_echoIsGlobalMuted()) {
        try {
          var ac = window._echoLabAC || (window._echoLabAC = (window.StemLab && window.StemLab.audioContext ? window.StemLab.audioContext() : new (window.AudioContext || window.webkitAudioContext)()));
          if (ac.state === 'suspended') ac.resume();
          if (sp.diet === 'fruit') {
            // Tongue click — short noise burst
            var cBuf = ac.createBuffer(1, Math.floor(ac.sampleRate * 0.01), ac.sampleRate);
            var cData = cBuf.getChannelData(0);
            for (var ci2 = 0; ci2 < cData.length; ci2++) cData[ci2] = (Math.random() * 2 - 1) * Math.exp(-ci2 / (cData.length * 0.2));
            var cSrc = ac.createBufferSource(); cSrc.buffer = cBuf;
            var cG = ac.createGain(); cG.gain.value = 0.1;
            cSrc.connect(cG); cG.connect(ac.destination); cSrc.start();
          } else {
            // FM chirp — frequency sweeps down (like real bat calls)
            var chirpO = ac.createOscillator();
            var chirpG = ac.createGain();
            chirpO.type = 'sine';
            // The real 80 -> 40 kHz sweep, played 10 times lower (8 -> 4 kHz) so it can be heard.
            chirpO.frequency.setValueAtTime(EchoModel.audibleHz((sp.callKHzMax || 80) * 1000), ac.currentTime);
            chirpO.frequency.exponentialRampToValueAtTime(EchoModel.audibleHz((sp.callKHzMin || 40) * 1000), ac.currentTime + 0.015);
            chirpG.gain.setValueAtTime(0.08, ac.currentTime);
            chirpG.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.02);
            chirpO.connect(chirpG); chirpG.connect(ac.destination);
            chirpO.start(); chirpO.stop(ac.currentTime + 0.02);
          }
          if (window._alloHaptic) window._alloHaptic('echo');
        } catch(e) {}
        }
        srAnnounce(__alloT('stem.echolocation.sr_sonar_pulse_emitted', 'Sonar pulse emitted'));
      }

      function addCustomObject() {
        var types = ['rock', 'moth', 'stalactite', 'stalagmite', 'water'];
        var tp = types[Math.floor(Math.random() * types.length)];
        var newObj = {
          type: tp, id: 'custom_' + Date.now(),
          x: 100 + Math.random() * 600, y: 80 + Math.random() * 340,
          width: 20 + Math.random() * 30, height: 20 + Math.random() * 40,
          radius: tp === 'moth' ? 7 + Math.random() * 5 : undefined,
          material: tp === 'moth' ? 'soft' : tp === 'water' ? 'water' : 'rock',
          reflectivity: tp === 'moth' ? 0.3 : tp === 'water' ? 0.4 : 0.85,
          moving: tp === 'moth'
        };
        var updated = (d.customObjects || []).concat([newObj]);
        updMulti({ customObjects: updated });
        resetSonarState(4);
        if (addToast) addToast('\uD83C\uDFA8 Added ' + tp + ' to custom scene!', 'info');
      }

      // ── Sonar canvas animation loop ──
      useEffect(function() {
        if (tab !== 'sonar') return;
        if (!selectedPlayableSpecies) return;
        var canvas = sonarCanvasRef.current;
        if (!canvas) return;
        var gfx = canvas.getContext('2d');
        if (!gfx) return;
        var sp = currentSpeciesData || PLAYABLE_SPECIES[0];
        var isFrug = sp.diet === 'fruit';

        // Responsive HiDPI backing store via ResizeObserver (logical coordinates remain 800x500)
        function syncSonar2DSize() {
          if (!canvas) return;
          var dpr = Math.min(window.devicePixelRatio || 1, 2);
          var cssW = canvas.clientWidth || 800;
          var targetW = Math.round(800 * dpr);
          var targetH = Math.round(500 * dpr);
          if (cssW > 0 && (canvas.width !== targetW || canvas.height !== targetH)) {
            canvas.width = targetW;
            canvas.height = targetH;
          }
          if (typeof gfx.setTransform === 'function') gfx.setTransform(canvas.width / 800, 0, 0, canvas.height / 500, 0, 0);
        }
        syncSonar2DSize();
        var sonar2dResizeObserver = typeof window.ResizeObserver === 'function' ? new window.ResizeObserver(syncSonar2DSize) : null;
        if (sonar2dResizeObserver) sonar2dResizeObserver.observe(canvas);
        window.addEventListener('resize', syncSonar2DSize);

        // Create offscreen sonar buffer
        if (!sonarBufferRef.current) {
          sonarBufferRef.current = document.createElement('canvas');
          sonarBufferRef.current.setAttribute('aria-hidden', 'true');
          sonarBufferRef.current.width = 800;
          sonarBufferRef.current.height = 500;
        }
        var bufCtx = sonarBufferRef.current.getContext('2d');
        if (!bufCtx) return;

        var scene = getActiveScene();
        var st = sonarStateRef.current;
        st.totalObjects = 0;
        scene.objects.forEach(function(o) { if (o.type !== 'wall') st.totalObjects++; });

        // Initialize drips for stalactites
        if (st.drips.length === 0) {
          scene.objects.forEach(function(obj) {
            if (obj.type === 'stalactite') {
              st.drips.push({ x: obj.x + obj.width / 2, y: obj.y + obj.height, vy: 0, active: false, timer: 2 + Math.random() * 5, ripple: 0 });
            }
          });
        }

        // Key listeners
        // Bug fix: arrow keys + WASD weren't preventDefault'd, so the
        // page would scroll under the bat while the student was trying
        // to fly — felt like the controls were broken even when the
        // game was reading the keys correctly. Now any flight-control
        // key swallows its default browser action.
        var FLIGHT_KEYS = { 'arrowup': 1, 'arrowdown': 1, 'arrowleft': 1, 'arrowright': 1, 'w': 1, 'a': 1, 's': 1, 'd': 1, ' ': 1, 'spacebar': 1 };
        var onKey = function(e) {
          if (e.isComposing || e.keyCode === 229) return;
          var k = (e.key || '').toLowerCase();
          if (FLIGHT_KEYS[k]) {
            if (e.type === 'keydown') {
              // WCAG 2.1.4: flight keys act only while focus is inside the sonar workspace.
              // Space is handled by the focused canvas's own onKeyDown (it fired twice before).
              var ws = document.getElementById('echo-sonar-fs-workspace');
              if (e.ctrlKey || e.metaKey || e.altKey || !ws || !e.target || !e.target.nodeType || !ws.contains(e.target)) return;
              if (k === ' ' || k === 'spacebar') return;
            }
            sonarKeysRef.current[k] = e.type === 'keydown';
            if (e.type === 'keydown') e.preventDefault();
          }
        };
        window.addEventListener('keydown', onKey);
        window.addEventListener('keyup', onKey);

        var running = true;
        var lastTime = performance.now();

        function objectBounds(obj) {
          if (obj.type === 'moth' || obj.type === 'light' || obj.type === 'fruit') {
            return { cx: obj.x, cy: obj.y, r: obj.radius || 8 };
          }
          if (obj.type === 'wall' && obj.segments) return null;
          return { x: obj.x || 0, y: obj.y || 0, w: obj.width || 30, h: obj.height || 30 };
        }

        function moveMoth(obj, dt) {
          if (!obj.moving) return;
          var mtype = MOTH_TYPES[obj.mothType] || MOTH_TYPES.regular;
          var spdMul = mtype.speed || 1;
          if (!obj._vx) {
            obj._vx = (Math.random() - 0.5) * 60 * spdMul;
            obj._vy = (Math.random() - 0.5) * 60 * spdMul;
            obj._timer = Math.random() * 3;
            obj._sinPhase = Math.random() * Math.PI * 2;
          }
          obj._timer -= dt;
          obj._sinPhase += dt * 3;
          // Erratic sinusoidal + random perturbation
          if (obj._timer <= 0) {
            obj._vx = (Math.random() - 0.5) * 80 * spdMul;
            obj._vy = (Math.random() - 0.5) * 80 * spdMul;
            obj._timer = 0.8 + Math.random() * 2.5;
          }
          // Sinusoidal wobble
          var wobbleX = Math.sin(obj._sinPhase) * 15 * spdMul;
          var wobbleY = Math.cos(obj._sinPhase * 0.7) * 10 * spdMul;
          obj.x = clamp(obj.x + (obj._vx + wobbleX) * dt, 40, 760);
          obj.y = clamp(obj.y + (obj._vy + wobbleY) * dt, 40, 460);
        }

        function mothEvade(obj) {
          // Sonar evasion: moth heard the pulse
          var mtype = MOTH_TYPES[obj.mothType] || MOTH_TYPES.regular;
          if (Math.random() < (mtype.evasionChance || 0.4)) {
            // Sudden direction change
            obj._vx = (Math.random() - 0.5) * 200;
            obj._vy = Math.abs(obj._vy) > 0 ? -obj._vy * 2 : (Math.random() - 0.5) * 200;
            obj._timer = 0.3;
            st.mothEvasionMsg = 'That moth heard your sonar! Many moths have evolved tympanic organs that detect bat echolocation, triggering evasive dives.';
            st.mothEvasionTimer = 180; // frames
            return true;
          }
          // Tiger moth jamming
          if (mtype.jams && Math.random() < 0.5) {
            st.sonarJammed = true;
            st.sonarJamTimer = 60;
            return true;
          }
          return false;
        }

        function checkPulseHits(pulse) {
          var hits = [];
          scene.objects.forEach(function(obj) {
            if (obj.type === 'wall' && obj.segments) {
              for (var i = 0; i < obj.segments.length - 1; i++) {
                var sa = obj.segments[i];
                var sb = obj.segments[i + 1];
                var t = lineSegIntersectCircle(sa.x, sa.y, sb.x, sb.y, pulse.x, pulse.y, pulse.radius);
                if (t >= 0) {
                  var hx = sa.x + (sb.x - sa.x) * t;
                  var hy = sa.y + (sb.y - sa.y) * t;
                  hits.push({ x: hx, y: hy, reflectivity: obj.reflectivity, id: obj.id, material: obj.material });
                }
              }
              return;
            }
            var bounds = objectBounds(obj);
            if (!bounds) return;
            var hit = false;
            if (bounds.r !== undefined) {
              hit = circleCircleIntersect(pulse.x, pulse.y, pulse.radius, bounds.cx, bounds.cy, bounds.r);
            } else {
              hit = circleRectIntersect(pulse.x, pulse.y, pulse.radius, bounds.x, bounds.y, bounds.w, bounds.h);
            }
            if (hit) {
              var cx2 = bounds.cx !== undefined ? bounds.cx : bounds.x + bounds.w / 2;
              var cy2 = bounds.cy !== undefined ? bounds.cy : bounds.y + bounds.h / 2;
              hits.push({ x: cx2, y: cy2, reflectivity: obj.reflectivity, id: obj.id, type: obj.type, material: obj.material, obj: obj });
            }
          });
          return hits;
        }

        // Check if bat is touching a surface (for perching)
        function checkPerch(bx, by) {
          if (by <= 35) return true; // ceiling
          if (bx <= 35 || bx >= 765) return true; // walls
          // Check stalactites / buildings
          var perched = false;
          scene.objects.forEach(function(obj) {
            if (perched) return;
            if (obj.type === 'wall' && obj.segments) return;
            var b = objectBounds(obj);
            if (!b) return;
            if (b.r !== undefined) return;
            if (circleRectIntersect(bx, by, 12, b.x, b.y, b.w, b.h)) {
              perched = true;
            }
          });
          return perched;
        }

        function animate(now) {
          if (!running) return;
          if (typeof document !== 'undefined' && document.hidden) { lastTime = now; sonarAnimRef.current = requestAnimationFrame(animate); return; }
          // Read live tool state via dataRef so caught-moth / collected-
          // fruit / mapped-cave counters reflect the actual gameplay
          // state rather than mount-time values. See dataRef declaration
          // for the full rationale.
          var d = dataRef.current;
          var dt = Math.min((now - lastTime) / 1000, 0.05);
          lastTime = now;
          st.time += dt;

          var keys = sonarKeysRef.current;

          // ── BAT FLIGHT PHYSICS ──
          var isFlapping = keys['arrowup'] || keys['w'];
          var isDiving = keys['arrowdown'] || keys['s'];
          var goLeft = keys['arrowleft'] || keys['a'];
          var goRight = keys['arrowright'] || keys['d'];

          // Check perching
          var onSurface = checkPerch(st.batX, st.batY);
          if (onSurface && !isFlapping && !isDiving && !goLeft && !goRight && Math.abs(st.batVx) < 0.5 && Math.abs(st.batVy) < 0.5) {
            st.perching = true;
            st.batVx = 0;
            st.batVy = 0;
            // Regenerate energy while perching
            st.energy = Math.min(ENERGY_MAX, st.energy + PERCH_REGEN);
          } else {
            st.perching = false;
          }

          if (!st.perching) {
            // Gravity. Velocity is integrated with dt below, so this cap is
            // pixels/second. Keep the normal glide cap but give a deliberate
            // dive enough headroom to produce visible downward travel.
            st.batVy += GRAVITY;
            var fallSpeedLimit = isDiving ? Math.max(MAX_FALL_SPEED, 120) : MAX_FALL_SPEED;
            if (st.batVy > fallSpeedLimit) st.batVy = fallSpeedLimit;

            // Horizontal movement
            var hAccel = sp.speed * 60;
            if (goLeft) { st.batVx -= hAccel * dt; st.facing = -1; }
            if (goRight) { st.batVx += hAccel * dt; st.facing = 1; }

            // Flap thrust (only if energy > 0)
            if (isFlapping && st.energy > 0) {
              st.batVy += FLAP_IMPULSE * dt * 60;
              st.energy -= sp.energyDrain;
              st.flapPhase += dt * 20; // fast wing flap
            } else if (isDiving) {
              // Reverse upward momentum promptly, then descend at a visible
              // baseline speed (the old path remained around 5 px/second).
              st.batVy = Math.max(st.batVy + 240 * dt, 90);
              if (st.batVy > fallSpeedLimit) st.batVy = fallSpeedLimit;
              st.flapPhase += dt * 2; // wings folded
            } else {
              st.flapPhase += dt * 4; // gentle glide
            }

            // Energy drain from flight
            if (Math.abs(st.batVx) > 1 || Math.abs(st.batVy) > 1) {
              st.energy -= sp.energyDrain * 0.3;
            }
            st.energy = Math.max(0, st.energy);

            // Air friction
            st.batVx *= AIR_FRICTION;
            st.batVy *= AIR_FRICTION;

            // If no energy, can only glide down
            if (st.energy <= 0) {
              if (st.batVy < 0) st.batVy *= 0.5; // can't flap up
            }

            st.batX = clamp(st.batX + st.batVx * dt, 30, 770);
            st.batY = clamp(st.batY + st.batVy * dt, 30, 470);
          }

          // Pulse cooldown timer
          if (st.pulseCooldownTimer > 0) st.pulseCooldownTimer--;
          // Moth evasion message timer
          if (st.mothEvasionTimer > 0) st.mothEvasionTimer--;
          // Sonar jam timer
          if (st.sonarJamTimer > 0) st.sonarJamTimer--;
          if (st.sonarJamTimer <= 0) st.sonarJammed = false;

          // Move moths (with improved AI)
          scene.objects.forEach(function(obj) {
            if (obj.type === 'moth' && obj.moving) moveMoth(obj, dt);
          });

          // Update stalactite drips
          st.drips.forEach(function(drip) {
            if (!drip.active) {
              drip.timer -= dt;
              if (drip.timer <= 0) {
                drip.active = true;
                drip.vy = 0;
                drip.currentY = drip.y;
              }
            } else {
              drip.vy += 2;
              drip.currentY += drip.vy * dt;
              if (drip.currentY > 480) {
                drip.active = false;
                drip.timer = 3 + Math.random() * 6;
                drip.ripple = 8;
                drip.rippleX = drip.x;
                drip.rippleY = 480;
              }
            }
            if (drip.ripple > 0) drip.ripple -= dt * 8;
          });

          // Update pulses & check hits (frame-rate-independent dt-scaled velocity + ultrasonic absorption)
          var nearestDist = 999;
          var spCallHz = ((sp.callKHzMin || 40) + (sp.callKHzMax || 80)) * 500; // midpoint call frequency in Hz
          var spAlphaDb = EchoModel.ultrasonicAbsorptionDbPerM(spCallHz, 20, 55);
          for (var pi = st.pulses.length - 1; pi >= 0; pi--) {
            var pulse = st.pulses[pi];
            pulse.radius = EchoModel.stepPulseRadius2D(pulse.radius, dt);
            if (pulse.radius >= pulse.maxRadius) {
              // The closest thing this call found is what the HUD reports, in meters.
              st.lastEchoDist = pulse.nearest || null;
              st.pulses.splice(pi, 1);
              continue;
            }
            // If sonar is jammed, add static noise instead of clean echoes
            if (st.sonarJammed) {
              for (var jj = 0; jj < 3; jj++) {
                var jx = st.batX + (Math.random() - 0.5) * pulse.radius * 2;
                var jy = st.batY + (Math.random() - 0.5) * pulse.radius * 2;
                bufCtx.fillStyle = 'rgba(255,100,100,' + (Math.random() * 0.3) + ')';
                bufCtx.beginPath();
                bufCtx.arc(jx, jy, 2 + Math.random() * 3, 0, Math.PI * 2);
                bufCtx.fill();
              }
            }
            var hits = checkPulseHits(pulse);
            hits.forEach(function(hit) {
              var dist = Math.sqrt((hit.x - st.batX) * (hit.x - st.batX) + (hit.y - st.batY) * (hit.y - st.batY));
              if (dist < nearestDist) nearestDist = dist;
              if (!pulse.nearest || dist < pulse.nearest) pulse.nearest = dist;
              var distM = EchoModel.pxToM(dist);
              var airFactor = Math.pow(10, -(2 * spAlphaDb * distM) / 20);
              var brightness = Math.min(1, (hit.reflectivity * airFactor) / (1 + dist * dist / 40000));
              if (st.sonarJammed) brightness *= 0.3;

              // Draw echo on sonar buffer
              var echoColor;
              if (hit.material === 'rock' || hit.material === 'concrete' || hit.material === 'earth') {
                echoColor = 'rgba(165,180,252,' + brightness + ')';
              } else if (hit.material === 'water') {
                echoColor = 'rgba(96,165,250,' + (brightness * 0.6) + ')';
              } else if (hit.material === 'soft') {
                echoColor = 'rgba(251,191,36,' + (brightness * 0.5) + ')';
              } else if (hit.material === 'wood') {
                echoColor = 'rgba(180,140,100,' + (brightness * 0.7) + ')';
              } else if (hit.material === 'light') {
                echoColor = 'rgba(255,255,200,' + (brightness * 0.3) + ')';
              } else if (hit.material === 'organic') {
                echoColor = 'rgba(200,180,120,' + (brightness * 0.5) + ')';
              } else if (hit.material === 'silk') {
                echoColor = 'rgba(200,200,220,' + (brightness * 0.15) + ')';
              } else {
                echoColor = 'rgba(200,200,200,' + (brightness * 0.2) + ')';
              }

              // Spawn specular echo return arc radiating back from target toward bat
              if (!st.echoArcs) st.echoArcs = [];
              if (st.echoArcs.length < 24 && Math.random() < 0.28) {
                var backAng = Math.atan2(st.batY - hit.y, st.batX - hit.x);
                var arcCol = hit.material === 'soft' ? '251,191,36' : (hit.material === 'water' ? '56,189,248' : '165,180,252');
                st.echoArcs.push({ x: hit.x, y: hit.y, r: 4, maxR: Math.min(85, dist * 0.6 + 18), ang: backAng, color: arcCol, alpha: Math.min(0.85, brightness + 0.2) });
              }
              if (!st.specHistory) st.specHistory = [];
              if (st.specHistory.length < 64) st.specHistory.push({ energy: Math.min(1, brightness), freq: hit.material === 'soft' ? 0.78 : (hit.material === 'water' ? 0.35 : 0.55) });
              else { st.specHistory.shift(); st.specHistory.push({ energy: Math.min(1, brightness), freq: hit.material === 'soft' ? 0.78 : (hit.material === 'water' ? 0.35 : 0.55) }); }

              bufCtx.fillStyle = echoColor;
              // Draw at the hit point based on type
              if (hit.obj && hit.obj.type === 'moth') {
                bufCtx.beginPath();
                bufCtx.arc(hit.x, hit.y, hit.obj.radius + 2, 0, Math.PI * 2);
                bufCtx.fill();
                // The first time this call reaches the moth: the moth hears it (it may dodge; this used to
                // roll every frame), and its echo starts back to the bat (EchoModel.echoReturnFrames).
                if (!pulse.mothSeen) pulse.mothSeen = {};
                if (!pulse.mothSeen[hit.obj.id]) {
                  pulse.mothSeen[hit.obj.id] = true;
                  mothEvade(hit.obj);
                  if (!isFrug) {
                    if (!st.echoesBack) st.echoesBack = [];
                    st.echoesBack.push({ obj: hit.obj, frames: EchoModel.echoReturnFrames(dist), distPx: dist, jammed: !!st.sonarJammed });
                  }
                }
              } else if (hit.obj && hit.obj.type === 'fruit') {
                bufCtx.beginPath();
                bufCtx.arc(hit.x, hit.y, hit.obj.radius + 2, 0, Math.PI * 2);
                bufCtx.fill();
              } else if (hit.obj && (hit.obj.type === 'building' || hit.obj.type === 'rock' || hit.obj.type === 'tree')) {
                bufCtx.fillRect(hit.obj.x, hit.obj.y, hit.obj.width, hit.obj.height);
              } else if (hit.obj && (hit.obj.type === 'stalactite' || hit.obj.type === 'stalagmite')) {
                bufCtx.beginPath();
                if (hit.obj.type === 'stalactite') {
                  bufCtx.moveTo(hit.obj.x, hit.obj.y);
                  bufCtx.lineTo(hit.obj.x + hit.obj.width, hit.obj.y);
                  bufCtx.lineTo(hit.obj.x + hit.obj.width / 2, hit.obj.y + hit.obj.height);
                } else {
                  bufCtx.moveTo(hit.obj.x, hit.obj.y + hit.obj.height);
                  bufCtx.lineTo(hit.obj.x + hit.obj.width, hit.obj.y + hit.obj.height);
                  bufCtx.lineTo(hit.obj.x + hit.obj.width / 2, hit.obj.y);
                }
                bufCtx.fill();
              } else if (hit.obj && hit.obj.type === 'water') {
                bufCtx.fillRect(hit.obj.x, hit.obj.y, hit.obj.width, hit.obj.height);
              } else if (hit.obj && hit.obj.type === 'web') {
                // Very faint web echo
                drawSpiderWeb(bufCtx, hit.obj.x, hit.obj.y, hit.obj.width, hit.obj.height, brightness * 0.3);
              } else if (hit.obj && hit.obj.type === 'colony') {
                // Bat colony cluster
                bufCtx.fillStyle = 'rgba(251,191,36,' + (brightness * 0.4) + ')';
                for (var bc = 0; bc < 8; bc++) {
                  var bcx = hit.obj.x + Math.random() * hit.obj.width;
                  var bcy = hit.obj.y + Math.random() * hit.obj.height;
                  bufCtx.beginPath();
                  bufCtx.arc(bcx, bcy, 3, 0, Math.PI * 2);
                  bufCtx.fill();
                }
              } else if (hit.obj && hit.obj.type === 'vine') {
                bufCtx.fillRect(hit.obj.x, hit.obj.y, hit.obj.width, hit.obj.height);
              } else {
                bufCtx.beginPath();
                bufCtx.arc(hit.x, hit.y, 5, 0, Math.PI * 2);
                bufCtx.fill();
              }

              // Track discoveries. Cave walls (segment hits, no type) are not in the total, so they must not count:
              // they made "Discovered 32/28" and let clarity pass 100%.
              if (hit.id && hit.type && !st.discoveredIds[hit.id]) {
                st.discoveredIds[hit.id] = true;
                st.discoveredCount++;
                var typeLabel = hit.type || 'unknown';
                if (hit.type === 'colony') typeLabel = 'bat colony';
                if (hit.type === 'passage') typeLabel = 'hidden passage';
                if (hit.type === 'web') typeLabel = 'spider web';
                srAnnounce(__alloFill(__alloT('stem.echolocation.sr_object_discovered_meters_v2', 'Found a {value1}, {value2} meters away. The echo came back after {value3} milliseconds.'), { value1: typeLabel, value2: EchoModel.locateReport(dist).distM.toFixed(1), value3: EchoModel.locateReport(dist).delayMs.toFixed(1) }));
                // Discovery chime + echo return proportional to distance
                try {
                  var dAc = window._echoLabAC;
                  if (dAc) {
                    // Discovery chime
                    var dO = dAc.createOscillator(); var dG = dAc.createGain();
                    dO.type = 'sine'; dO.frequency.value = 1200; dG.gain.setValueAtTime(0.08, dAc.currentTime);
                    dG.gain.exponentialRampToValueAtTime(0.001, dAc.currentTime + 0.08);
                    dO.connect(dG); dG.connect(dAc.destination); dO.start(); dO.stop(dAc.currentTime + 0.08);
                    setTimeout(function() {
                      var dO2 = dAc.createOscillator(); var dG2 = dAc.createGain();
                      dO2.type = 'sine'; dO2.frequency.value = 1500; dG2.gain.setValueAtTime(0.06, dAc.currentTime);
                      dG2.gain.exponentialRampToValueAtTime(0.001, dAc.currentTime + 0.06);
                      dO2.connect(dG2); dG2.connect(dAc.destination); dO2.start(); dO2.stop(dAc.currentTime + 0.06);
                    }, 60);
                    if (window._alloHaptic) window._alloHaptic('correct');
                  }
                } catch(e) {}
                if (typeof beep === 'function') {
                  try { beep(1200, 0.05, 0.1); } catch(e) {}
                }
                // Hidden chamber discovery
                if (hit.type === 'passage' && !st.hiddenChamberFound) {
                  st.hiddenChamberFound = true;
                  var passageQuest = EchoModel.caveQuest(true, st.totalObjects > 0 ? st.discoveredCount / st.totalObjects * 100 : 0);
                  if (addToast) addToast('\uD83D\uDD73\uFE0F Hidden passage discovered! A narrow gap leads to a secret chamber.' + (!d.caveMapped && !passageQuest.clarityMet ? ' Cave quest: now map ' + passageQuest.need + '% of the cave.' : ''), 'success');
                  // Paid once, ever: the scene reset clears hiddenChamberFound, so restarting used to repay it.
                  if (!d.passageXpPaid && !st.passageXpPaid) {
                    st.passageXpPaid = true;
                    upd('passageXpPaid', true);
                    if (typeof awardXP === 'function') awardXP('echolocation', 15, 'Found the hidden passage by echo');
                  }
                }
              }

              // Prey catching. Moths are caught by touch once located (see the echo loop below the pulses).
              // Fruit (fruit bats) is still found by calling close to it: it does not move or dodge.
              var catchR = sp.catchRadius || 20;
              if (hit.type === 'fruit' && isFrug && dist < catchR) {
                st.fruitCollected++;
                st.energy = Math.min(ENERGY_MAX, st.energy + ENERGY_CATCH_BONUS);
                var fObj = hit.obj;
                var ftName = (FRUIT_TYPES[fObj.fruitType] || FRUIT_TYPES.mango).name;
                fObj.x = 100 + Math.random() * 600;
                fObj.y = 80 + Math.random() * 340;
                var newFCount = (d.fruitCollected || 0) + 1;
                upd('fruitCollected', newFCount);
                if (addToast) addToast('\uD83C\uDF4C ' + ftName + ' ' + sp.catchVerb + '! (' + newFCount + '/10) +15 energy', 'success');
                if (typeof awardXP === 'function') awardXP('echolocation', 5, 'Found fruit by sonar');
                if (newFCount >= 10 && typeof celebrate === 'function') celebrate();
                srAnnounce(ftName + ' collected! Total: ' + newFCount);
              }
            });
          }
          st.nearestDist = nearestDist;

          // ── Moth echoes coming back: a moth is "located" when its echo reaches the bat ──
          if (!isFrug && st.echoesBack && st.echoesBack.length) {
            var newlyLocated = null;
            for (var ebi = st.echoesBack.length - 1; ebi >= 0; ebi--) {
              var eb = st.echoesBack[ebi];
              eb.frames -= dt * 60;
              if (eb.frames > 0) continue;
              st.echoesBack.splice(ebi, 1);
              if (eb.jammed || st.sonarJammed) {
                // A tiger moth's clicks covered the echo: nothing is located from this call.
                if (!st.jamHintAt || st.time - st.jamHintAt > 4) {
                  st.jamHintAt = st.time;
                  srAnnounce(__alloT('stem.echolocation.sr_echo_lost_in_jamming', 'That echo was lost in a tiger moth\'s clicks. Call again.'));
                }
                continue;
              }
              var rep = EchoModel.locateReport(eb.distPx);
              eb.obj._loc = { t: st.time, distM: rep.distM, delayMs: rep.delayMs };
              if (!newlyLocated || rep.distM < newlyLocated.rep.distM) newlyLocated = { obj: eb.obj, rep: rep };
            }
            // One announcement per call at most: the nearest moth this call located, and which way it is.
            if (newlyLocated && (!st.locSaidAt || st.time - st.locSaidAt > 1)) {
              st.locSaidAt = st.time;
              var ldx = newlyLocated.obj.x - st.batX, ldy = newlyLocated.obj.y - st.batY;
              // Which way: up / down, then to the left / right (screen directions).
              var lH = Math.abs(ldx) >= 15 ? (ldx > 0 ? __alloT('stem.echolocation.dir_to_the_right', 'to the right') : __alloT('stem.echolocation.dir_to_the_left', 'to the left')) : '';
              var lV = Math.abs(ldy) >= 15 ? (ldy < 0 ? __alloT('stem.echolocation.dir_up', 'up') : __alloT('stem.echolocation.dir_down', 'down')) : '';
              var lWay = [lV, lH].filter(Boolean).join(' ' + __alloT('stem.echolocation.dir_and', 'and') + ' ');
              srAnnounce(__alloFill(__alloT('stem.echolocation.sr_moth_located', 'Moth located: its echo came back in {value1} milliseconds, so it is {value2} meters away{value3}. Fly into it in the next {value4} seconds.'),
                { value1: newlyLocated.rep.delayMs.toFixed(1), value2: newlyLocated.rep.distM.toFixed(1), value3: lWay ? ', ' + lWay : '', value4: EchoModel.LOCATE_WINDOW_S }));
            }
          }
          // ── Catching: touch a located moth ──
          if (!isFrug) {
            var mCatchR = sp.catchRadius || 20;
            // For the readout under the scene: how many moths are located now, and the newest echo.
            var locNow = { n: 0, last: null };
            scene.objects.forEach(function(mo) {
              if (mo.type !== 'moth') return;
              var gap = Math.sqrt((mo.x - st.batX) * (mo.x - st.batX) + (mo.y - st.batY) * (mo.y - st.batY));
              if (EchoModel.isLocated(mo._loc, st.time)) { locNow.n++; if (!locNow.last || mo._loc.t > locNow.last.t) locNow.last = mo._loc; }
              if (EchoModel.canCatch(mo._loc, st.time, gap, mCatchR, mo.radius)) {
                var mtype = MOTH_TYPES[mo.mothType] || MOTH_TYPES.regular;
                var how = mo._loc;
                st.mothsCaught++;
                st.energy = Math.min(ENERGY_MAX, st.energy + (mtype.energyValue || ENERGY_CATCH_BONUS));
                mo._loc = null;
                if (st.echoesBack) st.echoesBack = st.echoesBack.filter(function(e2) { return e2.obj !== mo; });
                mo.x = 100 + Math.random() * 600;
                mo.y = 80 + Math.random() * 340;
                var newCount = (d.mothsCaught || 0) + 1;
                upd('mothsCaught', newCount);
                var mtLabel = mtype.label || 'Moth';
                if (addToast) addToast('\uD83E\uDD8B ' + mtLabel + ' ' + sp.catchVerb + '! Echo ' + how.delayMs.toFixed(1) + ' ms = ' + how.distM.toFixed(1) + ' m. (' + newCount + '/10) +' + (mtype.energyValue || 15) + ' energy', 'success');
                if (typeof awardXP === 'function') awardXP('echolocation', 5, 'Caught a moth by sonar');
                if (newCount >= 10 && typeof celebrate === 'function') celebrate();
                srAnnounce(__alloFill(__alloT('stem.echolocation.sr_moth_caught_by_echo', '{value1} caught! You found it by its echo: it came back in {value2} milliseconds, so the moth was {value3} meters away. Total: {value4}.'),
                  { value1: mtLabel, value2: how.delayMs.toFixed(1), value3: how.distM.toFixed(1), value4: newCount }));
              } else if (gap < mCatchR + (mo.radius || 0) && !EchoModel.isLocated(mo._loc, st.time) && (!st.bumpHintAt || st.time - st.bumpHintAt > 6)) {
                // Flew into a moth it had not located: no catch, and say why (at most every 6 s).
                st.bumpHintAt = st.time;
                var bumpMsg = __alloT('stem.echolocation.moth_not_located_hint', 'You brushed a moth, but you had not located it. Call, wait for its echo to come back, then fly in.');
                if (addToast) addToast('\uD83E\uDD8B ' + bumpMsg, 'info');
                srAnnounce(bumpMsg);
              }
            });
            st.locatedNow = locNow;
          }

          // Clarity score
          if (st.totalObjects > 0) {
            st.clarity = (st.discoveredCount / st.totalObjects) * 100;
          }

          // Cave mapped check: the hidden passage AND 90% clarity, in one flight (EchoModel.caveQuest).
          var caveQ = sceneIdx === 0 ? EchoModel.caveQuest(st.hiddenChamberFound, st.clarity) : null;
          if (caveQ && caveQ.clarityMet && !caveQ.passage && !d.caveMapped && !st.caveClarityHinted) {
            st.caveClarityHinted = true;
            if (addToast) addToast('🗺️ ' + caveQ.need + '% of the cave mapped. Now find the hidden passage to finish the quest. It gives almost no echo.', 'info');
          }
          if (caveQ && caveQ.done && !d.caveMapped && !st.caveQuestDone) {
            st.caveQuestDone = true;
            upd('caveMapped', true);
            if (addToast) addToast('\uD83D\uDDFA\uFE0F Cave mapped! Quest complete!', 'success');
            if (typeof celebrate === 'function') celebrate();
            if (typeof awardXP === 'function') awardXP('echolocation', 25, 'Mapped the cave by echo');
            srAnnounce(__alloT('stem.echolocation.sr_cave_mapped_quest_complete', 'Cave mapped! Quest complete!'));
          }

          // Fade sonar buffer
          bufCtx.fillStyle = 'rgba(0,0,0,0.03)';
          bufCtx.fillRect(0, 0, 800, 500);

          // ── RENDER ──
          // Deep nocturnal / aquatic atmospheric depth gradient backdrop
          var bgGrad = gfx.createLinearGradient(0, 0, 0, 500);
          bgGrad.addColorStop(0, scene.bg || '#060a18');
          bgGrad.addColorStop(0.55, '#071324');
          bgGrad.addColorStop(1, '#040a16');
          gfx.fillStyle = bgGrad;
          gfx.fillRect(0, 0, 800, 500);

          // Subtle acoustic range rings centered on the bat
          gfx.save();
          gfx.strokeStyle = 'rgba(56,189,248,0.065)';
          gfx.lineWidth = 1;
          for (var rr = 80; rr <= 240; rr += 80) {
            gfx.beginPath();
            gfx.arc(st.batX, st.batY, rr, 0, Math.PI * 2);
            gfx.stroke();
          }
          gfx.restore();

          // Draw streetlights glow in urban scene
          scene.objects.forEach(function(obj) {
            if (obj.type === 'light') {
              var grad = gfx.createRadialGradient(obj.x, obj.y, 0, obj.x, obj.y, obj.radius);
              grad.addColorStop(0, 'rgba(255,200,100,0.18)');
              grad.addColorStop(1, 'rgba(255,200,100,0)');
              gfx.fillStyle = grad;
              gfx.beginPath();
              gfx.arc(obj.x, obj.y, obj.radius, 0, Math.PI * 2);
              gfx.fill();
            }
          });

          // Draw fruit glow for frugivore (night vision)
          if (isFrug) {
            scene.objects.forEach(function(obj) {
              if (obj.type === 'fruit') {
                drawFruit(gfx, obj.x, obj.y, obj.radius, obj.fruitType, 0.6);
              }
            });
          }

          // Draw stalactite drips
          st.drips.forEach(function(drip) {
            if (drip.active) {
              gfx.fillStyle = 'rgba(100,160,255,0.5)';
              gfx.beginPath();
              gfx.arc(drip.x, drip.currentY, 2, 0, Math.PI * 2);
              gfx.fill();
            }
            if (drip.ripple > 0) {
              var ripAlpha = drip.ripple / 8;
              gfx.strokeStyle = 'rgba(100,160,255,' + (ripAlpha * 0.4) + ')';
              gfx.lineWidth = 1;
              gfx.beginPath();
              gfx.arc(drip.rippleX, drip.rippleY, (8 - drip.ripple) * 3, 0, Math.PI * 2);
              gfx.stroke();
            }
          });

          // Draw sonar buffer (the persistent echo image)
          gfx.drawImage(sonarBufferRef.current, 0, 0);

          // Located moths: a gold target ring that follows the moth while it can be caught. It fades
          // as the 5 s run out but does not move or pulse, so it reads the same with reduced motion.
          if (!isFrug) {
            scene.objects.forEach(function(mo) {
              if (mo.type !== 'moth' || !EchoModel.isLocated(mo._loc, st.time)) return;
              var left = 1 - (st.time - mo._loc.t) / EchoModel.LOCATE_WINDOW_S;
              var rr = (mo.radius || 8) + 9;
              gfx.save();
              gfx.strokeStyle = 'rgba(251,191,36,' + (0.45 + 0.55 * left).toFixed(2) + ')';
              gfx.lineWidth = 2.5;
              gfx.beginPath(); gfx.arc(mo.x, mo.y, rr, 0, Math.PI * 2); gfx.stroke();
              // four ticks, like a sight
              gfx.beginPath();
              gfx.moveTo(mo.x - rr - 6, mo.y); gfx.lineTo(mo.x - rr + 3, mo.y);
              gfx.moveTo(mo.x + rr - 3, mo.y); gfx.lineTo(mo.x + rr + 6, mo.y);
              gfx.moveTo(mo.x, mo.y - rr - 6); gfx.lineTo(mo.x, mo.y - rr + 3);
              gfx.moveTo(mo.x, mo.y + rr - 3); gfx.lineTo(mo.x, mo.y + rr + 6);
              gfx.stroke();
              // what is left of the window, as a shrinking arc just outside the ring
              gfx.strokeStyle = 'rgba(253,230,138,0.9)';
              gfx.beginPath(); gfx.arc(mo.x, mo.y, rr + 4, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * left); gfx.stroke();
              drawMoth(gfx, mo.x, mo.y, mo.radius || 8, reducedMotion.current ? 0 : st.time);
              gfx.restore();
            });
          }

          // Draw specular echo return arcs radiating back toward the bat
          if (st.echoArcs && st.echoArcs.length) {
            for (var eai = st.echoArcs.length - 1; eai >= 0; eai--) {
              var ea = st.echoArcs[eai];
              ea.r += 3.2;
              var eaFrac = ea.r / ea.maxR;
              if (eaFrac >= 1) { st.echoArcs.splice(eai, 1); continue; }
              var eaAlpha = (1 - eaFrac) * ea.alpha;
              gfx.strokeStyle = 'rgba(' + ea.color + ',' + (eaAlpha * 0.35).toFixed(3) + ')';
              gfx.lineWidth = 4;
              gfx.beginPath();
              gfx.arc(ea.x, ea.y, ea.r, ea.ang - 0.55, ea.ang + 0.55);
              gfx.stroke();
              gfx.strokeStyle = 'rgba(' + ea.color + ',' + eaAlpha.toFixed(3) + ')';
              gfx.lineWidth = 1.5;
              gfx.beginPath();
              gfx.arc(ea.x, ea.y, ea.r, ea.ang - 0.48, ea.ang + 0.48);
              gfx.stroke();
            }
          }

          // Draw active pulses
          st.pulses.forEach(function(p) {
            drawSonarPulse(gfx, p.x, p.y, p.radius, p.maxRadius, true);
          });

          // Compact glowing sonar spectrogram waterfall strip (bottom-right)
          if (st.specHistory && st.specHistory.length > 0) {
            var swX = 646, swY = 442, swW = 142, swH = 46;
            gfx.fillStyle = 'rgba(2,8,20,0.72)';
            gfx.fillRect(swX, swY, swW, swH);
            gfx.strokeStyle = 'rgba(56,189,248,0.28)';
            gfx.lineWidth = 1;
            gfx.strokeRect(swX, swY, swW, swH);
            var nBins = st.specHistory.length;
            for (var sbi = 0; sbi < nBins; sbi++) {
              var sb = st.specHistory[sbi];
              var bx = swX + 3 + (sbi / 64) * (swW - 6);
              var by = swY + swH - 4 - sb.freq * (swH - 12);
              var bh = Math.max(3, sb.energy * 18);
              gfx.fillStyle = sb.freq > 0.65
                ? 'rgba(251,191,36,' + (0.35 + sb.energy * 0.6).toFixed(2) + ')'
                : 'rgba(56,189,248,' + (0.32 + sb.energy * 0.62).toFixed(2) + ')';
              gfx.fillRect(bx, by - bh * 0.5, 2, bh);
            }
            gfx.fillStyle = 'rgba(186,230,253,0.65)';
            gfx.font = '11px ui-monospace, Menlo, monospace';
            gfx.textAlign = 'left';
            gfx.fillText('ECHOES', swX + 4, swY + 11);
          }

          // Draw bat with species-appropriate size and color
          var batSize = sp.size ? sp.size * 2 : 18;
          drawBat(gfx, st.batX, st.batY, batSize, st.flapPhase, st.facing, true);

          // Perching indicator
          if (st.perching) {
            gfx.fillStyle = 'rgba(250,204,21,0.9)';
            gfx.font = 'bold 14px system-ui';
            gfx.textAlign = 'center';
            gfx.fillText('Resting \u26A1 energy refills', st.batX, st.batY + batSize + 16);
          }

          // Bat glow effect
          var batGrad = gfx.createRadialGradient(st.batX, st.batY, 0, st.batX, st.batY, 25);
          batGrad.addColorStop(0, 'rgba(165,180,252,0.15)');
          batGrad.addColorStop(1, 'rgba(165,180,252,0)');
          gfx.fillStyle = batGrad;
          gfx.beginPath();
          gfx.arc(st.batX, st.batY, 25, 0, Math.PI * 2);
          gfx.fill();

          // Energy bar on canvas HUD
          gfx.fillStyle = 'rgba(0,0,0,0.5)';
          gfx.fillRect(10, 10, 104, 18);
          var eColor = st.energy > 30 ? '#f59e0b' : '#ef4444';
          gfx.fillStyle = eColor;
          gfx.fillRect(12, 12, st.energy, 14);
          gfx.fillStyle = '#ffffff';
          gfx.font = 'bold 13px system-ui';
          gfx.textAlign = 'left';
          gfx.fillText('\u26A1 ' + Math.round(st.energy) + '%', 16, 24);

          // Live Echo Delay (t = 2d/c) & Doppler telemetry pill (bottom-left of 2D sonar viewport)
          if (st.lastEchoDist && isFinite(st.lastEchoDist)) {
            var rep2d = EchoModel.locateReport(st.lastEchoDist);
            var batVelMs = EchoModel.pxToM(Math.hypot(st.batVx || 0, st.batVy || 0));
            var dopp2dHz = Math.round(EchoModel.twoWayDopplerWall(spCallHz, batVelMs * 0.5, SPEED_OF_SOUND_AIR) - spCallHz);
            gfx.fillStyle = 'rgba(2,12,24,0.78)';
            gfx.fillRect(10, 456, 266, 34);
            gfx.strokeStyle = 'rgba(56,189,248,0.35)';
            gfx.lineWidth = 1;
            gfx.strokeRect(10, 456, 266, 34);
            gfx.fillStyle = '#7dd3fc';
            gfx.font = 'bold 11px ui-monospace, Menlo, monospace';
            gfx.textAlign = 'left';
            gfx.fillText('t=2d/c: ' + rep2d.delayMs.toFixed(1) + ' ms (' + rep2d.distM.toFixed(1) + ' m)', 18, 470);
            gfx.fillStyle = '#a5f3fc';
            gfx.fillText('Doppler \u0394f: ' + (dopp2dHz >= 0 ? '+' : '') + dopp2dHz + ' Hz  \u03B1:' + spAlphaDb.toFixed(2) + ' dB/m', 18, 484);
          }

          // Species label
          gfx.fillStyle = 'rgba(255,255,255,0.7)';
          gfx.font = '13px system-ui';
          gfx.textAlign = 'right';
          gfx.fillText(sp.emoji + ' ' + sp.name, 750, 24); // clear of the fullscreen button

          sonarAnimRef.current = requestAnimationFrame(animate);
        }

        sonarAnimRef.current = requestAnimationFrame(animate);

        return function() {
          running = false;
          if (sonarAnimRef.current) cancelAnimationFrame(sonarAnimRef.current);
          if (sonar2dResizeObserver) sonar2dResizeObserver.disconnect();
          window.removeEventListener('resize', syncSonar2DSize);
          window.removeEventListener('keydown', onKey);
          window.removeEventListener('keyup', onKey);
        };
      }, [tab, sceneIdx, selectedPlayableSpecies]);


      // ═════════════════════════════════════════
      // TAB 2: SOUND WAVE PHYSICS
      // ═════════════════════════════════════════
      var waveCanvasRef = useRef(null);
      var waveAnimRef = useRef(null);
      var distCalcCanvasRef = useRef(null);
      var distCalcAnimRef = useRef(null);
      var reflCanvasRef = useRef(null);
      var reflAnimRef = useRef(null);
      var invSqCanvasRef = useRef(null);

      var waveFreq = typeof d.waveFreq === 'number' ? d.waveFreq : 440;
      var waveAmp = typeof d.waveAmp === 'number' ? d.waveAmp : 0.7;
      var waveMedium = d.waveMedium || 'air';
      var wallMaterial = d.wallMaterial || 'concrete';
      var distCalcDist = typeof d.distCalcDist === 'number' ? d.distCalcDist : 50;
      var distCalcMedium = d.distCalcMedium || 'air';
      var distPulseActive = d.distPulseActive || false;
      var distPulseProgress = typeof d.distPulseProgress === 'number' ? d.distPulseProgress : 0;

      function getSpeedOfSound(medium) {
        if (medium === 'water') return SPEED_OF_SOUND_WATER;
        if (medium === 'steel') return SPEED_OF_SOUND_STEEL;
        return SPEED_OF_SOUND_AIR;
      }

      function renderWavesTab() {
        var speedOfSound = EchoModel.speed(waveMedium);
        var wavelength = EchoModel.wavelengthM(waveFreq, speedOfSound);
        var period = 1 / Math.max(1, waveFreq);
        var isAudible = waveFreq >= 20 && waveFreq <= 18000;
        var isBatRange = waveFreq >= 20000 && waveFreq <= 200000;

        return h('div', { className: 'space-y-4' },
          // Wave Visualizer
          h('div', { className: 'rounded-xl p-4 ' + (isDark ? 'bg-slate-800/60 border border-slate-700/50' : 'bg-white border border-slate-400') },
            h('div', { className: 'flex items-center gap-2 mb-3' },
              h('span', { className: 'text-xl' }, '\uD83C\uDF0A'),
              h('span', { className: 'text-sm font-bold ' + (isDark ? 'text-indigo-300' : 'text-indigo-700') }, t('stem.echolocation.wave_visualizer', 'Wave Visualizer'))),
            h('canvas', {
              ref: waveCanvasRef,
              width: 700,
              height: 180,
              role: 'img',
              'aria-label': __alloFill(__alloT('stem.echolocation.a11y_sound_wave_visualization_showing_a_sine_wave_at', 'Sound wave visualization showing a sine wave at {value1} hertz with wavelength {value2} meters'), { value1: waveFreq, value2: wavelength.toFixed(3) }),
              tabIndex: 0,
              onKeyDown: function(e) {
                if (e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
                if (e.key === 'ArrowRight') { e.preventDefault(); upd('waveFreq', Math.min(200000, waveFreq + 100)); }
                if (e.key === 'ArrowLeft') { e.preventDefault(); upd('waveFreq', Math.max(20, waveFreq - 100)); }
              },
              style: { width: '100%', height: 'auto', borderRadius: '8px', display: 'block', background: isDark ? '#0f172a' : '#f8fafc' }
            }),
            // Frequency presets + live ultrasonic spectrum band gauge
            h('details', { 'data-echolocation-wave-presets': 'true', className: 'mt-3' },
              h('summary', { className: 'cursor-pointer select-none text-[0.6875rem] font-bold py-0.5 ' + (isContrast ? 'text-white' : (isDark ? 'text-indigo-200' : 'text-slate-700')) }, t('stem.echolocation.quick_presets', 'Presets:') + ' (5)'),
              h('div', { className: 'flex flex-wrap items-center gap-1.5 mt-1.5', role: 'group', 'aria-label': t('stem.echolocation.wave_presets_group', 'Acoustic frequency presets') },
                [
                  { label: t('stem.echolocation.preset_whale', 'Blue Whale 20 Hz'), hz: 20 },
                  { label: t('stem.echolocation.preset_middle_c', 'Middle C 262 Hz'), hz: 262 },
                  { label: t('stem.echolocation.preset_speech', 'Speech 1 kHz'), hz: 1000 },
                  { label: t('stem.echolocation.preset_brown_bat', 'Little Brown Bat 45 kHz'), hz: 45000 },
                  { label: t('stem.echolocation.preset_horseshoe', 'Horseshoe Bat 85 kHz'), hz: 85000 }
                ].map(function(pr) {
                  var activeP = Math.abs(waveFreq - pr.hz) <= 15;
                  return h('button', {
                    key: pr.hz, type: 'button',
                    'aria-pressed': activeP ? 'true' : 'false',
                    onClick: function() { upd('waveFreq', pr.hz); },
                    className: 'echo-preset-chip px-2.5 py-1 rounded-full text-[0.6875rem] font-bold border transition-all motion-reduce:transition-none ' +
                      (activeP
                        ? 'bg-indigo-600 text-white border-indigo-500'
                        : (isDark ? 'bg-slate-900/70 text-indigo-200 border-indigo-700/60 hover:bg-indigo-900/60' : 'bg-indigo-50 text-indigo-800 border-indigo-300 hover:bg-indigo-100'))
                  }, pr.label);
                })
              )
            ),
            (function() {
              var clampedF = Math.max(20, Math.min(200000, waveFreq));
              var frac = (Math.log10(clampedF) - Math.log10(20)) / (Math.log10(200000) - Math.log10(20));
              var markerX = Math.round(16 + frac * 388);
              var split20k = Math.round(16 + ((Math.log10(20000) - Math.log10(20)) / (Math.log10(200000) - Math.log10(20))) * 388);
              var bgBand = isContrast ? '#000000' : (isDark ? '#0f172a' : '#f1f5f9');
              var txtClr = isContrast ? '#ffffff' : (isDark ? '#cbd5e1' : '#334155');
              return h('svg', { viewBox: '0 0 420 70', 'aria-hidden': 'true', focusable: 'false', className: 'mt-2.5 w-full', style: { maxHeight: 72, display: 'block' } },
                h('rect', { x: 16, y: 14, width: split20k - 16, height: 14, fill: isContrast ? '#000000' : (isDark ? '#14532d' : '#bbf7d0'), stroke: isContrast ? '#ffffff' : '#16a34a', strokeWidth: 1 }),
                h('rect', { x: split20k, y: 14, width: 404 - split20k, height: 14, fill: isContrast ? '#000000' : (isDark ? '#4c1d95' : '#e9d5ff'), stroke: isContrast ? '#ffff00' : '#9333ea', strokeWidth: 1 }),
                h('line', { x1: markerX, y1: 6, x2: markerX, y2: 34, stroke: isContrast ? '#ffff00' : '#0ea5e9', strokeWidth: 3 }),
                h('circle', { cx: markerX, cy: 21, r: 5, fill: isContrast ? '#ffff00' : '#38bdf8', stroke: bgBand, strokeWidth: 1.5 }),
                h('text', { x: 16, y: 49, fontSize: 10, fontWeight: 700, fill: txtClr }, '20 Hz'),
                h('text', { x: Math.round((16 + split20k) / 2), y: 64, textAnchor: 'middle', fontSize: 10, fontWeight: 700, fill: isContrast ? '#ffffff' : (isDark ? '#86efac' : '#15803d') }, t('stem.echolocation.spec_human', 'Human Audible')),
                h('text', { x: split20k, y: 49, textAnchor: 'middle', fontSize: 10, fontWeight: 700, fill: txtClr }, '20 kHz'),
                h('text', { x: Math.round((split20k + 404) / 2), y: 64, textAnchor: 'middle', fontSize: 10, fontWeight: 700, fill: isContrast ? '#ffff00' : (isDark ? '#d8b4fe' : '#6b21a8') }, t('stem.echolocation.spec_ultra', 'Bat Ultrasonic')),
                h('text', { x: 404, y: 49, textAnchor: 'end', fontSize: 10, fontWeight: 700, fill: txtClr }, '200 kHz')
              );
            })(),
            // Controls
            h('div', { className: 'grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3' },
              // Frequency slider
              h('div', null,
                h('label', { className: 'text-[0.6875rem] font-bold ' + (isDark ? 'text-indigo-300' : 'text-slate-600') }, 'Frequency: ' + waveFreq.toLocaleString() + ' Hz' +
                  (isBatRange ? ' \uD83E\uDD87 Bat range!' : isAudible ? ' \uD83D\uDC42 Audible' : waveFreq < 20 ? ' \uD83D\uDC33 Infrasonic' : ' Beyond ultrasonic')),
                h('input', {
                  type: 'range', min: 20, max: 200000, value: waveFreq, step: 10,
                  'aria-label': __alloFill(__alloT('stem.echolocation.a11y_frequency_slider_hertz', 'Frequency slider, {value1} hertz'), { value1: waveFreq }),
                  onChange: function(e) { upd('waveFreq', parseInt(e.target.value)); },
                  className: 'w-full accent-indigo-500'
                }),
                h('div', { className: 'flex justify-between text-[0.6875rem] ' + (isDark ? 'text-slate-200' : 'text-slate-600') },
                  h('span', null, t('stem.echolocation.20_hz', '20 Hz')),
                  h('span', { className: isDark ? 'text-green-400' : 'text-green-700' }, t('stem.echolocation.audible', '\u2190 Audible \u2192')),
                  h('span', { className: isDark ? 'text-purple-300' : 'text-purple-700' }, t('stem.echolocation.bat_range', '\u2190 Bat range \u2192')),
                  h('span', null, t('stem.echolocation.200_khz', '200 kHz')))
              ),
              // Amplitude slider
              h('div', null,
                h('label', { className: 'text-[0.6875rem] font-bold ' + (isDark ? 'text-indigo-300' : 'text-slate-600') }, 'Amplitude: ' + (waveAmp * 100).toFixed(0) + '%'),
                h('input', {
                  type: 'range', min: 0, max: 100, value: Math.round(waveAmp * 100), step: 1,
                  'aria-label': __alloFill(__alloT('stem.echolocation.a11y_amplitude_slider_percent', 'Amplitude slider, {value1} percent'), { value1: Math.round(waveAmp * 100) }),
                  onChange: function(e) { upd('waveAmp', parseInt(e.target.value) / 100); },
                  className: 'w-full accent-indigo-500'
                })
              )
            ),
            // Play tone button
            isAudible ? h('button', { type: 'button',
              'aria-label': __alloFill(__alloT('stem.echolocation.a11y_play_tone_at_hertz', 'Play tone at {value1} hertz'), { value1: waveFreq }),
              onClick: function() {
                if (typeof beep === 'function') {
                  try { beep(Math.min(waveFreq, 18000), 0.5, waveAmp * 0.3); } catch(e) {}
                }
              },
              className: 'transition-colors motion-reduce:transition-none mt-2 px-4 py-2 rounded-lg text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700'
            }, '\uD83D\uDD0A Play Tone (' + waveFreq + ' Hz)') : h('div', { className: 'mt-2 text-[0.6875rem] italic ' + (isDark ? 'text-slate-200' : 'text-slate-600') },
              waveFreq < 20 ? '\uD83D\uDC33 This frequency is infrasonic \u2014 too low for human hearing (below 20 Hz)' :
              '\uD83E\uDD87 This frequency is ultrasonic \u2014 above human hearing! Bats can hear this, but we cannot.'),
            // Properties readout
            h('div', { className: 'grid grid-cols-3 gap-2 mt-3' },
              h('div', { className: 'text-center p-2 rounded-lg ' + (isDark ? 'bg-slate-700/50' : 'bg-slate-100') },
                h('div', { className: 'text-xs font-black ' + (isDark ? 'text-indigo-300' : 'text-indigo-700') }, wavelength < 0.01 ? (wavelength * 1000).toFixed(1) + ' mm' : wavelength < 1 ? (wavelength * 100).toFixed(1) + ' cm' : wavelength.toFixed(2) + ' m'),
                h('div', { className: 'text-[0.6875rem] ' + (isDark ? 'text-slate-200' : 'text-slate-600') }, t('stem.echolocation.wavelength', 'Wavelength'))),
              h('div', { className: 'text-center p-2 rounded-lg ' + (isDark ? 'bg-slate-700/50' : 'bg-slate-100') },
                h('div', { className: 'text-xs font-black ' + (isDark ? 'text-indigo-300' : 'text-indigo-700') }, period < 0.001 ? (period * 1000000).toFixed(1) + ' \u00B5s' : (period * 1000).toFixed(2) + ' ms'),
                h('div', { className: 'text-[0.6875rem] ' + (isDark ? 'text-slate-200' : 'text-slate-600') }, t('stem.echolocation.period', 'Period'))),
              h('div', { className: 'text-center p-2 rounded-lg ' + (isDark ? 'bg-slate-700/50' : 'bg-slate-100') },
                h('div', { className: 'text-xs font-black ' + (isDark ? 'text-indigo-300' : 'text-indigo-700') }, speedOfSound + ' m/s'),
                h('div', { className: 'text-[0.6875rem] ' + (isDark ? 'text-slate-200' : 'text-slate-600') }, 'Speed (' + waveMedium + ')'))
            ),
            // Wavelength next to real prey, drawn to one scale: why bats call so high.
            (function() {
              var SCALE_M = 0.1; // the bar is 10 cm long
              var px = 420 / SCALE_M;
              var off = wavelength > SCALE_M;
              var targets = [
                { id: 'moth', label: t('stem.echolocation.target_moth', 'Moth body'), size: 0.02, color: '#f59e0b' },
                { id: 'mosquito', label: t('stem.echolocation.target_mosquito', 'Mosquito'), size: 0.005, color: '#22c55e' }
              ];
              var ink = isContrast ? '#ffffff' : (isDark ? '#e2e8f0' : '#1e293b');
              function lenWords(m) { return m < 0.01 ? (m * 1000).toFixed(1) + ' mm' : m < 1 ? (m * 100).toFixed(1) + ' cm' : m.toFixed(2) + ' m'; }
              return h('div', { className: 'mt-3 p-3 rounded-lg ' + (isDark ? 'bg-slate-900/60 border border-slate-700' : 'bg-indigo-50 border border-indigo-200'), 'data-echo-wavelength-compare': 'true' },
                h('div', { className: 'text-xs font-bold mb-1 ' + (isDark ? 'text-indigo-200' : 'text-indigo-800') }, t('stem.echolocation.wavelength_vs_prey', 'Wavelength next to prey (same scale)')),
                h('div', { role: 'img', 'aria-label': __alloFill(t('stem.echolocation.wavelength_vs_prey_aria', 'At {value1} hertz one wavelength is {value2}. A moth body is 2 centimeters and a mosquito is 5 millimeters.'), { value1: waveFreq, value2: lenWords(wavelength) }) },
                  // Each row: words above, a bar below. All bars share one 10 cm scale.
                  [{ id: 'lambda', label: t('stem.echolocation.one_wavelength', 'One wavelength') + ': ' + lenWords(wavelength) + (off ? ' ' + t('stem.echolocation.off_scale', '(longer than this bar)') : ''), size: Math.min(wavelength, SCALE_M), color: '#8b5cf6', arrow: off }]
                    .concat(targets.map(function(tg) {
                      return { id: tg.id, label: tg.label + ' ' + lenWords(tg.size) + ': ' + (EchoModel.strongEcho(waveFreq, tg.size, speedOfSound) ? t('stem.echolocation.strong_echo', 'strong echo') : t('stem.echolocation.weak_echo', 'weak echo (wraps around)')), size: tg.size, color: tg.color };
                    }))
                    .map(function(row) {
                      return h('div', { key: row.id, className: 'mb-1', 'aria-hidden': 'true' },
                        h('div', { className: 'text-[0.75rem] font-bold', style: { color: ink } }, row.label),
                        h('svg', { viewBox: '0 0 420 14', className: 'w-full', style: { display: 'block', height: 14 }, preserveAspectRatio: 'none', focusable: 'false' },
                          h('rect', { x: 0, y: 0, width: 420, height: 14, rx: 3, fill: isDark ? 'rgba(148,163,184,0.15)' : 'rgba(99,102,241,0.08)' }),
                          h('rect', { x: 0, y: 1, width: Math.max(2, row.size * px), height: 12, rx: 3, fill: row.color }),
                          row.arrow && h('path', { d: 'M 408 0 L 420 7 L 408 14 Z', fill: row.color })
                        )
                      );
                    })
                ),
                h('p', { className: 'text-[0.75rem] mt-1 ' + (isDark ? 'text-slate-300' : 'text-slate-700') },
                  t('stem.echolocation.wavelength_rule', 'Rule of thumb: a target sends back a strong echo when it is at least one wavelength across. Higher pitch means shorter waves, so bats call high to find small insects.'))
              );
            })(),
            // Ultrasound you can hear: played 10 times lower, and it says so.
            waveFreq > 18000 && EchoModel.audibleHz(waveFreq) <= 18000 ? h('button', {
              type: 'button',
              onClick: function() { if (typeof beep === 'function') { try { beep(EchoModel.audibleHz(waveFreq), 0.5, waveAmp * 0.3); } catch(e) {} } },
              className: 'transition-colors motion-reduce:transition-none mt-2 px-4 py-2 rounded-lg text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700',
              style: { minHeight: 44 }
            }, __alloFill(t('stem.echolocation.hear_ten_times_lower', '🔊 Hear it 10 times lower ({value1} Hz)'), { value1: Math.round(EchoModel.audibleHz(waveFreq)).toLocaleString('en-US') })) : null
          ),

          // Echo timer: predict the round trip first, then see the math (was a calculator
          // that showed the answer up front, with an Emit button that did nothing).
          (function() {
            var spd = EchoModel.speed(distCalcMedium);
            var key = distCalcDist + '|' + distCalcMedium;
            var saved = (d.echoTimerPick && d.echoTimerPick.key === key) ? d.echoTimerPick.pick : null;
            var opts = EchoModel.echoTimeOptions(distCalcDist, spd);
            var order = EchoModel.order3(distCalcDist + ['air', 'water', 'steel'].indexOf(distCalcMedium) * 7);
            var right = opts[0];
            function fmtMs(sec) { var ms = sec * 1000; return (ms < 10 ? ms.toFixed(2) : ms.toFixed(1)) + ' ms'; }
            var mediumWord = distCalcMedium === 'water' ? t('stem.echolocation.medium_water', 'water') : distCalcMedium === 'steel' ? t('stem.echolocation.medium_steel', 'steel') : t('stem.echolocation.medium_air', 'air');
            var fb = saved == null ? '' : saved === 'right'
              ? __alloFill(t('stem.echolocation.et_fb_right', 'Right. The sound goes {value1} m out AND {value1} m back, so it travels {value2} m in all. {value2} m at {value3} m/s takes {value4}.'), { value1: distCalcDist, value2: distCalcDist * 2, value3: spd, value4: fmtMs(right.sec) })
              : saved === 'oneway'
                ? __alloFill(t('stem.echolocation.et_fb_oneway', 'Not quite. That is only the trip OUT. The echo also has to come back, so the time is twice as long: {value1}.'), { value1: fmtMs(right.sec) })
                : __alloFill(t('stem.echolocation.et_fb_halved', 'Not quite. That divides the distance by 2 instead of doubling it. The sound makes a round trip of {value1} m, which takes {value2}.'), { value1: distCalcDist * 2, value2: fmtMs(right.sec) });
            return h('div', { className: 'rounded-xl p-4 ' + (isDark ? 'bg-slate-800/60 border border-slate-700/50' : 'bg-white border border-slate-400'), 'data-echo-timer': 'true' },
              h('div', { className: 'flex items-center gap-2 mb-1' },
                h('span', { className: 'text-xl', 'aria-hidden': 'true' }, '⏱️'),
                h('span', { className: 'text-sm font-bold ' + (isDark ? 'text-indigo-300' : 'text-indigo-700') }, t('stem.echolocation.echo_timer_title', 'Echo Timer: predict, then check'))),
              h('p', { className: 'text-[0.75rem] mb-3 ' + (isDark ? 'text-slate-300' : 'text-slate-600') },
                t('stem.echolocation.echo_timer_intro', 'A bat clicks at a wall. Pick the distance and what the sound travels through. Then predict how long the echo takes to come back.')),
              h('div', { className: 'grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3' },
                h('div', null,
                  h('label', { htmlFor: 'echo-timer-dist', className: 'text-[0.75rem] font-bold ' + (isDark ? 'text-indigo-300' : 'text-slate-700') }, __alloFill(t('stem.echolocation.distance_to_wall_v2', 'Distance to the wall: {value1} m'), { value1: distCalcDist })),
                  h('input', {
                    id: 'echo-timer-dist', type: 'range', min: 1, max: 200, value: distCalcDist, step: 1,
                    'aria-label': __alloFill(__alloT('stem.echolocation.a11y_distance_to_object_meters', 'Distance to object, {value1} meters'), { value1: distCalcDist }),
                    onChange: function(e) { upd('distCalcDist', parseInt(e.target.value)); },
                    className: 'w-full accent-indigo-500'
                  })),
                h('div', null,
                  h('div', { className: 'text-[0.75rem] font-bold ' + (isDark ? 'text-indigo-300' : 'text-slate-700') }, t('stem.echolocation.sound_travels_through', 'Sound travels through')),
                  h('div', { className: 'flex gap-1 mt-1', role: 'group', 'aria-label': t('stem.echolocation.medium', 'Medium') },
                    ['air', 'water', 'steel'].map(function(m) {
                      return h('button', {
                        key: m, type: 'button', 'aria-label': m + ' medium' + (distCalcMedium === m ? ', selected' : ''),
                        'aria-pressed': distCalcMedium === m ? 'true' : 'false',
                        onClick: function() { upd('distCalcMedium', m); },
                        className: 'px-3 py-1 rounded text-[0.75rem] font-bold ' + (distCalcMedium === m
                          ? 'bg-indigo-600 text-white'
                          : (isDark ? 'bg-slate-700 text-slate-200' : 'bg-slate-200 text-slate-700')),
                        style: { minHeight: 36 }
                      }, m.charAt(0).toUpperCase() + m.slice(1) + ' (' + EchoModel.speed(m) + ' m/s)');
                    })
                  ))
              ),
              h('p', { className: 'text-xs font-bold mb-2 ' + (isDark ? 'text-slate-100' : 'text-slate-800') },
                __alloFill(t('stem.echolocation.echo_timer_question', 'The wall is {value1} m away in {value2}. How long until the echo comes back?'), { value1: distCalcDist, value2: mediumWord })),
              h('div', { className: 'flex flex-wrap gap-2', role: 'group', 'aria-label': t('stem.echolocation.dq_choices', 'Answer choices') },
                order.map(function(oi) {
                  var o = opts[oi];
                  var isPick = saved === o.id;
                  var answered = saved != null;
                  return h('button', {
                    key: o.id, type: 'button', disabled: answered,
                    'aria-pressed': isPick ? 'true' : 'false',
                    onClick: function() {
                      var patch = { echoTimerPick: { key: key, pick: o.id } };
                      if (o.id === 'right') {
                        patch.echoTimerCorrect = (d.echoTimerCorrect || 0) + 1;
                        if (typeof awardXP === 'function') awardXP('echolocation', 5, 'Predicted an echo time');
                      }
                      updMulti(patch);
                      srAnnounce(o.id === 'right' ? t('stem.echolocation.correct', 'Correct!') : t('stem.echolocation.not_quite', 'Not quite.'));
                    },
                    className: 'px-3 py-2 rounded-lg text-xs font-bold font-mono transition-all motion-reduce:transition-none ' +
                      (answered
                        ? (o.id === 'right' ? 'bg-emerald-700 text-white ring-2 ring-emerald-400' : isPick ? 'bg-red-700 text-white' : (isDark ? 'bg-slate-700 text-slate-200' : 'bg-slate-200 text-slate-700'))
                        : 'bg-indigo-600 text-white hover:bg-indigo-700'),
                    style: { minHeight: 44, minWidth: 96 }
                  }, fmtMs(o.sec));
                })
              ),
              saved != null && h('div', { className: 'mt-3 p-3 rounded-lg ' + (saved === 'right' ? (isDark ? 'bg-emerald-900/40 border border-emerald-700/50' : 'bg-emerald-50 border border-emerald-200') : (isDark ? 'bg-red-900/30 border border-red-700/40' : 'bg-red-50 border border-red-200')), role: 'status' },
                h('p', { className: 'text-xs ' + (isDark ? 'text-slate-100' : 'text-slate-800') }, fb),
                // Out-and-back picture: the same distance drawn twice.
                h('svg', { viewBox: '0 0 300 46', className: 'w-full mt-2', style: { maxHeight: 54, display: 'block' }, 'aria-hidden': 'true', focusable: 'false' },
                  h('rect', { x: 284, y: 4, width: 10, height: 38, fill: isDark ? '#94a3b8' : '#475569' }),
                  h('circle', { cx: 12, cy: 23, r: 7, fill: '#6366f1' }),
                  h('line', { x1: 22, y1: 15, x2: 278, y2: 15, stroke: '#6366f1', strokeWidth: 3 }),
                  h('path', { d: 'M 272 10 L 280 15 L 272 20', fill: 'none', stroke: '#6366f1', strokeWidth: 3 }),
                  h('line', { x1: 278, y1: 31, x2: 24, y2: 31, stroke: '#f97316', strokeWidth: 3 }),
                  h('path', { d: 'M 30 26 L 22 31 L 30 36', fill: 'none', stroke: '#f97316', strokeWidth: 3 })
                ),
                h('div', { className: 'flex justify-between text-[0.75rem] font-bold' },
                  h('span', { style: { color: isDark ? '#a5b4fc' : '#4338ca' } }, __alloFill(t('stem.echolocation.et_out', 'Out: {value1} m'), { value1: distCalcDist })),
                  h('span', { style: { color: isDark ? '#fdba74' : '#c2410c' } }, __alloFill(t('stem.echolocation.et_back', 'Back: {value1} m'), { value1: distCalcDist }))),
                h('div', { className: 'text-xs font-mono text-center mt-2 ' + (isDark ? 'text-indigo-200' : 'text-indigo-800') },
                  'time = 2 × ' + distCalcDist + ' m ÷ ' + spd + ' m/s = ' + fmtMs(right.sec)),
                h('div', { className: 'text-[0.75rem] text-center mt-1 ' + (isDark ? 'text-slate-300' : 'text-slate-600') },
                  t('stem.echolocation.et_reverse', 'A bat runs this backward: it hears the delay and works out the distance = speed × time ÷ 2.'))),
              h('div', { className: 'mt-2 text-[0.75rem] ' + (isDark ? 'text-slate-300' : 'text-slate-600') },
                __alloFill(t('stem.echolocation.et_score', 'Echo times predicted right: {value1}. Change the distance or the material for a new question.'), { value1: d.echoTimerCorrect || 0 }))
            );
          })(),

          // Ultrasonic Frequency vs Range Tradeoff Lab (ISO 9613-1)
          (function () {
            var trade = computeBioacousticTradeoffTable({ distM: Math.max(1, Math.min(30, distCalcDist)), tempC: echoAtm.tempC, relHumidityPct: echoAtm.rh });
            function exportBioCsv() {
              try {
                var csv = bioacousticTableToCsv(trade);
                var blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
                var url = URL.createObjectURL(blob);
                var a = document.createElement('a');
                a.href = url;
                a.download = 'echolocation-bioacoustics-' + trade.distM + 'm.csv';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
                srAnnounce('Bioacoustics tradeoff CSV exported.');
              } catch (_) {}
            }
            return h('details', { 'data-echo-tradeoff-lab': 'true', className: 'rounded-xl p-4 ' + (isDark ? 'bg-slate-800/60 border border-slate-700/50' : 'bg-white border border-slate-400') },
              h('summary', { className: 'cursor-pointer font-bold text-sm ' + (isDark ? 'text-indigo-200' : 'text-indigo-800') }, '📡 Ultrasonic Frequency vs. Range Tradeoff Lab (ISO 9613-1)'),
              h('p', { className: 'text-xs mt-2 mb-3 ' + (isDark ? 'text-slate-300' : 'text-slate-600') }, 'Higher frequencies produce shorter wavelengths (resolving tiny insects), but air absorbs high frequencies far faster in dB/m. Adjust temperature and humidity to inspect the atmospheric attenuation tradeoff at ' + trade.distM + ' m.'),
              h('div', { className: 'grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3' },
                h('label', { className: 'block text-xs font-bold ' + (isDark ? 'text-indigo-200' : 'text-slate-700') }, 'Air temperature: ' + echoAtm.tempC + ' °C',
                  h('input', { type: 'range', min: 0, max: 40, step: 2, value: echoAtm.tempC, onChange: function (e) { setEchoAtm(function (p) { return { tempC: parseInt(e.target.value, 10), rh: p.rh }; }); }, className: 'w-full accent-indigo-500' })
                ),
                h('label', { className: 'block text-xs font-bold ' + (isDark ? 'text-indigo-200' : 'text-slate-700') }, 'Relative humidity: ' + echoAtm.rh + '%',
                  h('input', { type: 'range', min: 15, max: 95, step: 5, value: echoAtm.rh, onChange: function (e) { setEchoAtm(function (p) { return { tempC: p.tempC, rh: parseInt(e.target.value, 10) }; }); }, className: 'w-full accent-indigo-500' })
                )
              ),
              h('div', { className: 'flex flex-wrap gap-2 mb-3' },
                h('button', { type: 'button', 'data-echo-export-csv': 'true', onClick: exportBioCsv, className: 'px-3 py-1.5 rounded-lg text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700' }, '📊 Export tradeoff CSV'),
                h('button', { type: 'button', 'data-echo-print': 'true', onClick: function () { if (typeof window !== 'undefined' && typeof window.print === 'function') window.print(); }, className: 'px-3 py-1.5 rounded-lg text-xs font-bold border border-indigo-400 ' + (isDark ? 'text-indigo-200' : 'text-indigo-800') }, '🖨️ Print lab sheet')
              ),
              h('div', { style: { overflowX: 'auto' } },
                h('table', { className: 'w-full text-xs', style: { borderCollapse: 'collapse' } },
                  h('thead', null, h('tr', { className: isDark ? 'text-indigo-200 border-b border-slate-600' : 'text-slate-700 border-b border-slate-300' },
                    ['Freq (kHz)', 'Wavelength', 'Air α (dB/m)', '2-Way Loss', 'Foraging Niche'].map(function (col) { return h('th', { key: col, scope: 'col', style: { textAlign: 'left', padding: '6px 8px' } }, col); })
                  )),
                  h('tbody', null, trade.rows.map(function (r) {
                    return h('tr', { key: r.freqHz, className: isDark ? 'border-b border-slate-700/60 text-slate-200' : 'border-b border-slate-200 text-slate-800' },
                      h('th', { scope: 'row', style: { textAlign: 'left', padding: '6px 8px', fontFamily: 'monospace' } }, r.freqKhz + ' kHz'),
                      h('td', { style: { padding: '6px 8px', fontFamily: 'monospace' } }, r.wavelengthMm + ' mm'),
                      h('td', { style: { padding: '6px 8px', fontFamily: 'monospace' } }, r.alphaDbPerM + ' dB/m'),
                      h('td', { style: { padding: '6px 8px', fontFamily: 'monospace' } }, r.totalLossDb + ' dB'),
                      h('td', { style: { padding: '6px 8px' } }, r.niche)
                    );
                  }))
                )
              )
            );
          })(),

          // Reflection vs Absorption
          h('div', { className: 'rounded-xl p-4 ' + (isDark ? 'bg-slate-800/60 border border-slate-700/50' : 'bg-white border border-slate-400') },
            h('div', { className: 'flex items-center gap-2 mb-3' },
              h('span', { className: 'text-xl' }, '\uD83E\uDDF1'),
              h('span', { className: 'text-sm font-bold ' + (isDark ? 'text-indigo-300' : 'text-indigo-700') }, t('stem.echolocation.reflection_vs_absorption', 'Reflection vs Absorption'))),
            h('div', { className: 'flex gap-2 mb-3 flex-wrap' },
              WALL_MATERIALS.map(function(mat) {
                var active = wallMaterial === mat.id;
                return h('button', { type: 'button',
                  key: mat.id, 'aria-label': mat.label + ', ' + Math.round(mat.reflection * 100) + ' percent reflection' + (active ? ', selected' : ''),
                  'aria-pressed': active ? 'true' : 'false',
                  onClick: function() { upd('wallMaterial', mat.id); },
                  className: 'px-3 py-1.5 rounded-lg text-[0.6875rem] font-bold transition-all motion-reduce:transition-none ' + (active
                    ? 'bg-indigo-600 text-white ring-2 ring-indigo-400'
                    : (isDark ? 'bg-slate-700 text-slate-300 hover:bg-slate-600' : 'bg-slate-200 text-slate-600 hover:bg-slate-300'))
                }, mat.label + ' (' + Math.round(mat.reflection * 100) + '%)');
              })
            ),
            h('canvas', {
              ref: reflCanvasRef,
              width: 700,
              height: 150,
              role: 'img',
              'aria-label': __alloFill(__alloT('stem.echolocation.a11y_sound_reflection_visualization_showing_incident', 'Sound reflection visualization showing incident and reflected waves off {value1} wall'), { value1: wallMaterial }),
              tabIndex: 0,
              onKeyDown: function(e) {
                if (e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
                if (e.key === 'ArrowRight') {
                  e.preventDefault();
                  var idx = WALL_MATERIALS.findIndex(function(m) { return m.id === wallMaterial; });
                  upd('wallMaterial', WALL_MATERIALS[(idx + 1) % WALL_MATERIALS.length].id);
                }
              },
              style: { width: '100%', height: 'auto', borderRadius: '8px', display: 'block', background: isDark ? '#0f172a' : '#f8fafc' }
            }),
            (function() {
              var mat = WALL_MATERIALS.find(function(m) { return m.id === wallMaterial; }) || WALL_MATERIALS[0];
              var absorbed = Math.round((1 - mat.reflection) * 100);
              return h('div', { className: 'mt-2 text-[0.6875rem] ' + (isDark ? 'text-slate-200' : 'text-slate-600') },
                '\uD83D\uDD0A ' + Math.round(mat.reflection * 100) + '% reflected, ' + absorbed + '% absorbed. ' +
                (wallMaterial === 'foam' ? 'This is why recording studios use acoustic foam \u2014 and why bats prefer caves (strong echoes from rock)!' :
                 wallMaterial === 'concrete' ? 'Hard surfaces like concrete create strong, sharp echoes \u2014 perfect for echolocation.' :
                 wallMaterial === 'carpet' ? 'Soft surfaces absorb most sound energy. Bats would have a hard time "seeing" carpet!' :
                 'Wood reflects moderate amounts of sound. Trees in forests create complex echo patterns for bats.')
              );
            })()
          ),

          // Inverse Square Law
          h('div', { className: 'rounded-xl p-4 ' + (isDark ? 'bg-slate-800/60 border border-slate-700/50' : 'bg-white border border-slate-400') },
            h('div', { className: 'flex items-center gap-2 mb-3' },
              h('span', { className: 'text-xl' }, '\uD83D\uDCC9'),
              h('span', { className: 'text-sm font-bold ' + (isDark ? 'text-indigo-300' : 'text-indigo-700') }, t('stem.echolocation.inverse_square_law', 'Inverse Square Law'))),
            h('canvas', {
              ref: invSqCanvasRef,
              width: 700,
              height: 160,
              role: 'img',
              'aria-label': t('stem.echolocation.inverse_square_law_visualization_showi', 'Inverse square law visualization showing sound intensity decreasing with distance. Intensity equals 1 over distance squared.'),
              tabIndex: 0,
              style: { width: '100%', height: 'auto', borderRadius: '8px', display: 'block', background: isDark ? '#0f172a' : '#f8fafc' }
            }),
            h('div', { className: 'mt-2 p-3 rounded-lg ' + (isDark ? 'bg-indigo-900/30 border border-indigo-800/40' : 'bg-indigo-50 border border-indigo-200') },
              h('div', { className: 'text-xs font-mono text-center ' + (isDark ? 'text-indigo-300' : 'text-indigo-700') },
                t('stem.echolocation.intensity_1_r', 'Intensity \u221D 1 / r\u00B2')),
              h('div', { className: 'text-[0.6875rem] text-center mt-1 ' + (isDark ? 'text-slate-200' : 'text-slate-600') },
                t('stem.echolocation.this_is_why_bats_must_fly_close_to_obj', 'This is why bats must fly close to objects \u2014 the echo gets 4x weaker when distance doubles!'))
            )
          ),

          h('details', { className: 'rounded-xl ' + (isDark ? 'bg-slate-900/40 border border-slate-700/50' : 'bg-white border border-slate-300'), 'data-echo-waves-more': 'true' },
            h('summary', { className: 'cursor-pointer select-none px-4 py-3 text-xs font-bold ' + (isDark ? 'text-indigo-200' : 'text-indigo-800'), style: { minHeight: 44 } },
              t('stem.echolocation.more_about_sound_waves', '\uD83D\uDCD6 More about sound: step by step, key formulas, sonar tools, human echolocation')),
            h('div', { className: 'space-y-3 px-3 pb-3' },
          // How Echolocation Works Step-by-Step
          h('div', { className: 'rounded-xl p-4 ' + (isDark ? 'bg-slate-800/60 border border-slate-700/50' : 'bg-white border border-slate-400') },
            h('div', { className: 'flex items-center gap-2 mb-3' },
              h('span', { className: 'text-xl' }, '\uD83E\uDD87'),
              h('span', { className: 'text-sm font-bold ' + (isDark ? 'text-indigo-300' : 'text-indigo-700') }, t('stem.echolocation.how_echolocation_works_step_by_step', 'How Echolocation Works \u2014 Step by Step'))),
            h('div', { className: 'space-y-2' },
              [
                { step: 1, title: t('stem.echolocation.emit', 'Emit'), desc: t('stem.echolocation.bat_emit_call_ms_v2', 'The bat contracts its voice-box (laryngeal) muscles to make an ultrasonic call, usually between 20 and 200 kHz. Some species call through their mouth; others through elaborate nose structures that focus the beam. Each call lasts only a few thousandths of a second (milliseconds).'), icon: '\uD83D\uDD0A' },
                { step: 2, title: t('stem.echolocation.propagate', 'Propagate'), desc: t('stem.echolocation.the_sound_wave_travels_outward_at_343_', 'The sound wave travels outward at 343 m/s (in air). At 50 kHz, the wavelength is only 6.9 mm \u2014 small enough to reflect off tiny insects. Higher frequencies give better resolution but shorter range.'), icon: '\u27A1\uFE0F' },
                { step: 3, title: t('stem.echolocation.reflect', 'Reflect'), desc: t('stem.echolocation.when_the_pulse_hits_an_object_some_ene', 'When the pulse hits an object, some energy bounces back as an echo. Hard surfaces (rock, chitin) reflect strongly. Soft surfaces (fur, carpet) absorb most energy. The object\'s shape affects the echo pattern.'), icon: '\u21A9\uFE0F' },
                { step: 4, title: t('stem.echolocation.receive', 'Receive'), desc: t('stem.echolocation.the_bat_s_oversized_ears_collect_the_f', 'The bat\'s oversized ears collect the faint echo. The tragus (inner ear flap) helps determine vertical direction. The time delay between the two ears (interaural time difference) provides horizontal direction.'), icon: '\uD83D\uDC42' },
                { step: 5, title: t('stem.echolocation.process', 'Process'), desc: t('stem.echolocation.the_bat_s_auditory_cortex_extracts_inf', 'The bat\'s auditory cortex extracts information from the echo in milliseconds: distance (from delay), size (from echo strength), shape (from echo pattern), texture (from frequency content), and speed (from Doppler shift).'), icon: '\uD83E\uDDE0' },
                { step: 6, title: t('stem.echolocation.update', 'Update'), desc: t('stem.echolocation.bat_adjusts_next_call_190_v2', 'The bat adjusts its next call based on what it learned. Approaching prey? Call faster (buzz phase: up to about 190 calls a second). Open space? Call more slowly. Scientists compare this to how our eyes shift their gaze.'), icon: '\uD83D\uDD04' }
              ].map(function(s) {
                return h('div', { key: s.step, className: 'flex gap-3 p-2 rounded-lg ' + (isDark ? 'bg-slate-700/30' : 'bg-slate-50') },
                  h('div', { className: 'flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-black bg-indigo-600 text-white' }, s.step),
                  h('div', null,
                    h('div', { className: 'text-xs font-bold ' + (isDark ? 'text-indigo-200' : 'text-indigo-800') }, s.icon + ' ' + s.title),
                    h('p', { className: 'text-[0.6875rem] ' + (isDark ? 'text-slate-200' : 'text-slate-600') }, s.desc))
                );
              })
            )
          ),

          // Key Formulas Reference Card
          h('div', { className: 'rounded-xl p-4 ' + (isDark ? 'bg-slate-800/60 border border-slate-700/50' : 'bg-white border border-slate-400') },
            h('div', { className: 'flex items-center gap-2 mb-3' },
              h('span', { className: 'text-xl' }, '\uD83D\uDCD0'),
              h('span', { className: 'text-sm font-bold ' + (isDark ? 'text-indigo-300' : 'text-indigo-700') }, t('stem.echolocation.key_formulas_sound_physics_reference', 'Key Formulas \u2014 Sound Physics Reference'))),
            h('div', { className: 'grid grid-cols-1 sm:grid-cols-2 gap-3' },
              [
                { name: t('stem.echolocation.wave_speed', 'Wave Speed'), formula: 'v = f \u00D7 \u03BB', desc: t('stem.echolocation.speed_frequency_times_wavelength_in_ai', 'Speed = frequency times wavelength. In air at 20\u00B0C, v = 343 m/s.') },
                { name: t('stem.echolocation.echolocation_distance', 'Echolocation Distance'), formula: 'd = (v \u00D7 t) / 2', desc: t('stem.echolocation.distance_to_object_speed_of_sound_time', 'Distance to object = speed of sound times round-trip time, divided by 2 (sound travels there AND back).') },
                { name: t('stem.echolocation.doppler_shift', 'Doppler Shift'), formula: 'f\' = f(v \u00B1 v_r) / (v \u00B1 v_s)', desc: t('stem.echolocation.observed_frequency_changes_when_source', 'Observed frequency changes when source or receiver moves. Approaching = higher pitch, receding = lower pitch.') },
                { name: t('stem.echolocation.inverse_square_law_2', 'Inverse Square Law'), formula: 'I \u221D 1/r\u00B2', desc: t('stem.echolocation.sound_intensity_decreases_with_the_squ', 'Sound intensity decreases with the square of distance. Double the distance = quarter the intensity.') },
                { name: t('stem.echolocation.wavelength_2', 'Wavelength'), formula: '\u03BB = v / f', desc: t('stem.echolocation.wavelength_determines_resolution_a_50_', 'Wavelength determines resolution. A 50 kHz bat call in air has \u03BB = 6.9 mm \u2014 perfect for detecting insects.') },
                { name: t('stem.echolocation.interaural_time_diff', 'Interaural Time Diff'), formula: '\u0394t = d \u00D7 sin\u03B8 / v', desc: t('stem.echolocation.time_difference_between_ears_for_a_bat', 'Time difference between ears. For a bat with 2 cm ear spacing, max \u0394t \u2248 58 microseconds.') }
              ].map(function(f, fi) {
                return h('div', { key: fi, className: 'p-3 rounded-lg ' + (isDark ? 'bg-indigo-900/20 border border-indigo-800/30' : 'bg-indigo-50 border border-indigo-200') },
                  h('div', { className: 'text-[0.6875rem] font-bold ' + (isDark ? 'text-indigo-300' : 'text-indigo-700') }, f.name),
                  h('div', { className: 'text-sm font-mono font-black my-1 ' + (isDark ? 'text-indigo-200' : 'text-indigo-800') }, f.formula),
                  h('p', { className: 'text-[0.6875rem] ' + (isDark ? 'text-slate-200' : 'text-slate-600') }, f.desc));
              })
            )
          ),

          // Sound Technology Applications
          h('div', { className: 'rounded-xl p-4 ' + (isDark ? 'bg-slate-800/60 border border-slate-700/50' : 'bg-white border border-slate-400') },
            h('div', { className: 'flex items-center gap-2 mb-3' },
              h('span', { className: 'text-xl' }, '\uD83D\uDEE0\uFE0F'),
              h('span', { className: 'text-sm font-bold ' + (isDark ? 'text-indigo-300' : 'text-indigo-700') }, t('stem.echolocation.sound_in_the_real_world_technology_ins', 'Sound in the Real World \u2014 Technology Inspired by Nature'))),
            h('div', { className: 'grid grid-cols-1 sm:grid-cols-2 gap-3' },
              [
                { icon: '\uD83D\uDEA2', title: t('stem.echolocation.naval_sonar', 'Naval SONAR'), desc: t('stem.echolocation.submarines_use_active_sonar_emit_a_pin', 'Submarines use active sonar (emit a "ping" and listen for echoes) exactly like bats. Passive sonar just listens for engine noise. SONAR stands for Sound Navigation And Ranging.'), year: '1910s' },
                { icon: '\uD83C\uDFE5', title: t('stem.echolocation.medical_ultrasound', 'Medical Ultrasound'), desc: t('stem.echolocation.ultrasound_imaging_sends_1_20_mhz_puls', 'Ultrasound imaging sends 1-20 MHz pulses into the body and builds images from echoes. The same physics as echolocation, just at higher frequencies and through tissue instead of air.'), year: '1950s' },
                { icon: '\uD83D\uDE97', title: t('stem.echolocation.parking_sensors', 'Parking Sensors'), desc: t('stem.echolocation.cars_use_ultrasonic_sensors_40_khz_to_', 'Cars use ultrasonic sensors (40 kHz) to detect obstacles \u2014 a direct application of bat echolocation principles. The "beeping" speeds up as you get closer, mimicking a bat\'s buzz phase!'), year: '1990s' },
                { icon: '\uD83E\uDD16', title: t('stem.echolocation.autonomous_robots', 'Autonomous Robots'), desc: t('stem.echolocation.robot_vacuum_cleaners_and_drones_use_u', 'Robot vacuum cleaners and drones use ultrasonic rangefinders to navigate. Engineers study bat flight algorithms to improve autonomous navigation in cluttered environments.'), year: '2000s' },
                { icon: '\uD83C\uDFD7\uFE0F', title: t('stem.echolocation.non_destructive_testing', 'Non-Destructive Testing'), desc: t('stem.echolocation.engineers_send_ultrasonic_pulses_throu', 'Engineers send ultrasonic pulses through metal bridges, airplane wings, and pipelines to detect internal cracks. The echo pattern reveals hidden flaws before catastrophic failure.'), year: '1940s' },
                { icon: '\uD83D\uDC69\u200D\uD83E\uDDAF', title: t('stem.echolocation.assistive_technology', 'Assistive Technology'), desc: t('stem.echolocation.ultrasonic_canes_and_wearable_devices_', 'Ultrasonic canes and wearable devices help blind individuals navigate by converting sonar echoes into vibrations or audio tones \u2014 giving humans a form of echolocation.'), year: '2010s' }
              ].map(function(app, ai) {
                return h('div', { key: ai, className: 'p-3 rounded-lg ' + (isDark ? 'bg-slate-700/40 border border-slate-600/30' : 'bg-slate-50 border border-slate-400') },
                  h('div', { className: 'flex items-center justify-between mb-1' },
                    h('div', { className: 'flex items-center gap-2' },
                      h('span', { className: 'text-lg' }, app.icon),
                      h('span', { className: 'text-xs font-bold ' + (isDark ? 'text-indigo-200' : 'text-indigo-800') }, app.title)),
                    h('span', { className: 'text-[0.6875rem] px-2 py-0.5 rounded-full ' + (isDark ? 'bg-indigo-900/50 text-indigo-300' : 'bg-indigo-100 text-indigo-600') }, app.year)),
                  h('p', { className: 'text-[0.6875rem] ' + (isDark ? 'text-slate-200' : 'text-slate-600') }, app.desc));
              })
            ),
            h('div', { className: 'mt-2 text-[0.6875rem] italic text-center ' + (isDark ? 'text-indigo-400' : 'text-indigo-600') },
              // Source audit 2026-11-23: bats echolocated by ~52.5 MYA (Simmons et al. 2008). Bat ultrasound was found in
              // 1938 and Griffin named "echolocation" in 1944 (Science), so early sonar was NOT copied from bats.
              t('stem.echolocation.bats_sonar_first_people_later_v2', 'Bats were using sonar about 52 million years before people. But people did not copy it from bats: scientists only discovered bat calls in 1938, and Donald Griffin named "echolocation" in 1944. Today engineers do study bats for new ideas.'))
          ),

          // Human Echolocation
          h('div', { className: 'rounded-xl p-4 ' + (isDark ? 'bg-purple-900/20 border border-purple-800/30' : 'bg-purple-50 border border-purple-200') },
            h('div', { className: 'flex items-center gap-2 mb-2' },
              h('span', { className: 'text-xl' }, '\uD83D\uDC64'),
              h('span', { className: 'text-sm font-bold ' + (isDark ? 'text-purple-300' : 'text-purple-800') }, t('stem.echolocation.human_echolocation_yes_people_can_do_t', 'Human Echolocation \u2014 Yes, People Can Do This!'))),
            h('p', { className: 'text-[0.6875rem] ' + (isDark ? 'text-purple-200' : 'text-purple-700') },
              // Source audit 2026-11-23: Kish leads mountain-bike rides by tongue clicks (NPR 2011; Rosenblum, Psychology
              // Today) -- "through traffic" had no source. Visual cortex: Thaler, Arnott & Goodale 2011, PLoS ONE (two
              // expert echolocators). Training: Norman et al. 2021, PLoS ONE 16:e0252330 (blind and sighted adults
              // aged 21-79 improved in 10 weeks).
              t('stem.echolocation.human_echolocation_kish_v2', 'Some blind people have learned to echolocate by making tongue clicks and listening to the echoes. Daniel Kish, known as "the real-life Batman," uses tongue clicks to lead mountain-bike rides. Brain scans of expert echolocators show echoes being processed in the VISUAL part of the brain \u2014 their brains "see" with sound.')),
            h('div', { className: 'mt-2 text-[0.6875rem] ' + (isDark ? 'text-purple-300' : 'text-purple-600') },
              t('stem.echolocation.learn_echolocation_10_weeks_v2', 'In one study, blind and sighted adults aged 21 to 79 got much better at click echolocation in 10 weeks of practice. The key is making steady clicks and noticing small differences in the echoes that tell you size, distance, and material.'))
          )
          ))
        );
      }

      // Wave visualizer animation
      useEffect(function() {
        if (tab !== 'waves') return;
        var canvas = waveCanvasRef.current;
        if (!canvas) return;
        var gfx = canvas.getContext('2d');
        if (!gfx) return;
        var running = true;
        var phase = 0;

        function animate() {
          if (!running) return;
          if (typeof document !== 'undefined' && document.hidden) { waveAnimRef.current = requestAnimationFrame(animate); return; }
          if (!reducedMotion.current) phase += 0.05;
          var W = canvas.width;
          var H = canvas.height;
          var bgG = gfx.createLinearGradient(0, 0, 0, H);
          if (isDark) {
            bgG.addColorStop(0, '#070d1e');
            bgG.addColorStop(0.5, '#0f172a');
            bgG.addColorStop(1, '#091124');
          } else {
            bgG.addColorStop(0, '#f1f5f9');
            bgG.addColorStop(0.5, '#ffffff');
            bgG.addColorStop(1, '#e2e8f0');
          }
          gfx.fillStyle = bgG;
          gfx.fillRect(0, 0, W, H);

          // Grid lines
          gfx.strokeStyle = isDark ? 'rgba(56,189,248,0.09)' : 'rgba(100,116,139,0.16)';
          gfx.lineWidth = 1;
          for (var gy = 0; gy <= H; gy += 30) {
            gfx.beginPath(); gfx.moveTo(0, gy); gfx.lineTo(W, gy); gfx.stroke();
          }

          // Frequency range markers
          var midY = H / 2;
          gfx.strokeStyle = isDark ? 'rgba(74,222,128,0.35)' : 'rgba(34,197,94,0.35)';
          gfx.setLineDash([4, 4]);
          gfx.beginPath(); gfx.moveTo(0, midY - 2); gfx.lineTo(W, midY - 2); gfx.stroke();
          gfx.setLineDash([]);

          // Draw acoustic energy fill + phosphor glow dual-stroke wave
          var color = freqToColor(waveFreq);
          var freqScale = Math.min(waveFreq / 500, 20);
          gfx.save();
          gfx.beginPath();
          gfx.moveTo(0, midY);
          for (var xf = 0; xf < W; xf++) {
            var yf = midY + Math.sin((xf / W) * freqScale * Math.PI * 2 + phase) * (H * 0.35 * waveAmp);
            gfx.lineTo(xf, yf);
          }
          gfx.lineTo(W, midY);
          gfx.closePath();
          gfx.globalAlpha = isDark ? 0.14 : 0.10;
          gfx.fillStyle = color;
          gfx.fill();
          gfx.restore();

          gfx.save();
          gfx.strokeStyle = color;
          gfx.globalAlpha = isDark ? 0.28 : 0.18;
          gfx.lineWidth = 6;
          gfx.beginPath();
          for (var xg = 0; xg < W; xg++) {
            var yg = midY + Math.sin((xg / W) * freqScale * Math.PI * 2 + phase) * (H * 0.35 * waveAmp);
            if (xg === 0) gfx.moveTo(xg, yg); else gfx.lineTo(xg, yg);
          }
          gfx.stroke();
          gfx.restore();

          gfx.strokeStyle = color;
          gfx.lineWidth = 2.4;
          gfx.beginPath();
          for (var x = 0; x < W; x++) {
            var y = midY + Math.sin((x / W) * freqScale * Math.PI * 2 + phase) * (H * 0.35 * waveAmp);
            if (x === 0) gfx.moveTo(x, y);
            else gfx.lineTo(x, y);
          }
          gfx.stroke();

          // Ultrasonic dashed overlay
          if (waveFreq > 18000) {
            gfx.strokeStyle = 'rgba(168,85,247,0.4)';
            gfx.setLineDash([3, 5]);
            gfx.lineWidth = 1;
            gfx.beginPath();
            for (var x2 = 0; x2 < W; x2++) {
              var y2 = midY + Math.sin((x2 / W) * freqScale * Math.PI * 2 + phase) * (H * 0.35 * waveAmp);
              if (x2 === 0) gfx.moveTo(x2, y2);
              else gfx.lineTo(x2, y2);
            }
            gfx.stroke();
            gfx.setLineDash([]);
            gfx.fillStyle = 'rgba(168,85,247,0.6)';
            gfx.font = '10px system-ui';
            gfx.textAlign = 'center';
            gfx.fillText('Beyond human hearing', W / 2, H - 10);
          }

          // Labels
          gfx.fillStyle = isDark ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.4)';
          gfx.font = '9px system-ui';
          gfx.textAlign = 'left';
          gfx.fillText(waveFreq.toLocaleString() + ' Hz', 8, 14);
          gfx.textAlign = 'right';
          gfx.fillText('Amplitude: ' + Math.round(waveAmp * 100) + '%', W - 8, 14);

          waveAnimRef.current = requestAnimationFrame(animate);
        }

        waveAnimRef.current = requestAnimationFrame(animate);
        return function() { running = false; if (waveAnimRef.current) cancelAnimationFrame(waveAnimRef.current); };
      }, [tab, waveFreq, waveAmp, isDark]);

      // Reflection canvas
      useEffect(function() {
        if (tab !== 'waves') return;
        var canvas = reflCanvasRef.current;
        if (!canvas) return;
        var gfx = canvas.getContext('2d');
        if (!gfx) return;
        var running = true;
        var phase = 0;

        var mat = WALL_MATERIALS.find(function(m) { return m.id === wallMaterial; }) || WALL_MATERIALS[0];

        function animate() {
          if (!running) return;
          if (typeof document !== 'undefined' && document.hidden) { reflAnimRef.current = requestAnimationFrame(animate); return; }
          if (!reducedMotion.current) phase += 0.04;
          var W = canvas.width;
          var H = canvas.height;
          gfx.fillStyle = isDark ? '#0f172a' : '#f8fafc';
          gfx.fillRect(0, 0, W, H);

          var wallX = W * 0.75;
          var midY = H / 2;

          // Wall (canvasColor: the concrete swatch was a CSS var(), which canvas ignores,
          // so the concrete wall used to be painted in the background color: invisible)
          gfx.fillStyle = canvasColor(mat.color);
          gfx.fillRect(wallX, 0, W - wallX, H);
          // Label ink follows the wall, not the theme (dark text vanished on the foam wall).
          gfx.fillStyle = (mat.id === 'foam' || mat.id === 'carpet') ? '#ffffff' : '#0f172a';
          gfx.font = 'bold 13px system-ui';
          gfx.textAlign = 'center';
          gfx.save();
          gfx.translate(wallX + (W - wallX) / 2, midY);
          gfx.rotate(-Math.PI / 2);
          gfx.fillText(mat.label, 0, 4);
          gfx.restore();

          // Sound source
          gfx.fillStyle = '#6366f1';
          gfx.beginPath();
          gfx.arc(40, midY, 10, 0, Math.PI * 2);
          gfx.fill();
          gfx.fillStyle = isDark ? '#e2e8f0' : '#1e293b';
          gfx.font = '9px system-ui';
          gfx.textAlign = 'center';
          gfx.fillText('Source', 40, midY + 22);

          // Incident wave (moving right)
          gfx.strokeStyle = '#6366f1';
          gfx.lineWidth = 2;
          gfx.beginPath();
          for (var x = 60; x < wallX; x++) {
            var y = midY - 30 + Math.sin((x - 60) * 0.04 - phase * 3) * 22;
            if (x === 60) gfx.moveTo(x, y);
            else gfx.lineTo(x, y);
          }
          gfx.stroke();

          // Reflected wave (moving left, reduced amplitude)
          var refAmp = 22 * mat.reflection;
          if (refAmp > 1) {
            gfx.strokeStyle = '#f97316';
            gfx.lineWidth = 2;
            gfx.beginPath();
            for (var rx = wallX - 5; rx > 60; rx--) {
              var ry = midY + 30 + Math.sin((wallX - rx) * 0.04 - phase * 3) * refAmp;
              if (rx === wallX - 5) gfx.moveTo(rx, ry);
              else gfx.lineTo(rx, ry);
            }
            gfx.stroke();
          }

          // Labels
          gfx.fillStyle = '#6366f1';
          gfx.font = 'bold 13px system-ui';
          gfx.textAlign = 'center';
          gfx.fillText('Sound going in (100%) →', (60 + wallX) / 2, 13);
          gfx.fillStyle = '#f97316';
          gfx.fillText('← Echo coming back (' + Math.round(mat.reflection * 100) + '%)', (60 + wallX) / 2, H - 4);

          reflAnimRef.current = requestAnimationFrame(animate);
        }

        reflAnimRef.current = requestAnimationFrame(animate);
        return function() { running = false; if (reflAnimRef.current) cancelAnimationFrame(reflAnimRef.current); };
      }, [tab, wallMaterial, isDark]);

      // Inverse square law canvas (static)
      useEffect(function() {
        if (tab !== 'waves') return;
        var canvas = invSqCanvasRef.current;
        if (!canvas) return;
        var gfx = canvas.getContext('2d');
        if (!gfx) return;
        var W = canvas.width;
        var H = canvas.height;

        gfx.fillStyle = isDark ? '#0f172a' : '#f8fafc';
        gfx.fillRect(0, 0, W, H);

        // Source
        gfx.fillStyle = '#6366f1';
        gfx.beginPath();
        gfx.arc(50, H / 2, 12, 0, Math.PI * 2);
        gfx.fill();
        gfx.fillStyle = isDark ? '#e2e8f0' : '#1e293b';
        gfx.font = '9px system-ui';
        gfx.textAlign = 'center';
        gfx.fillText('Sound', 50, H / 2 + 24);

        // Expanding circles
        var distances = [1, 2, 3, 4, 5];
        distances.forEach(function(d2) {
          var r = d2 * 50;
          var cx = 50;
          var intensity = 1 / (d2 * d2);
          var alpha = Math.max(0.05, intensity * 0.8);
          gfx.strokeStyle = 'rgba(99,102,241,' + alpha + ')';
          gfx.lineWidth = Math.max(1, intensity * 4);
          gfx.beginPath();
          gfx.arc(cx, H / 2, r, -0.8, 0.8);
          gfx.stroke();

          // Intensity label
          gfx.fillStyle = isDark ? 'rgba(165,180,252,' + Math.max(0.3, alpha) + ')' : 'rgba(99,102,241,' + Math.max(0.3, alpha) + ')';
          gfx.font = '9px system-ui';
          gfx.textAlign = 'center';
          gfx.fillText(Math.round(intensity * 100) + '%', cx + r, 12);
          gfx.fillText(d2 + 'x', cx + r, H - 8);
        });

        // Graph on right side
        var graphX = W * 0.55;
        var graphW = W * 0.4;
        var graphH = H * 0.7;
        var graphY = (H - graphH) / 2;

        gfx.strokeStyle = isDark ? 'rgba(148,163,184,0.3)' : 'rgba(148,163,184,0.5)';
        gfx.lineWidth = 1;
        gfx.strokeRect(graphX, graphY, graphW, graphH);

        // Curve
        gfx.strokeStyle = '#f97316';
        gfx.lineWidth = 2;
        gfx.beginPath();
        for (var gx = 0; gx < graphW; gx++) {
          var dist = 0.5 + (gx / graphW) * 5;
          var val = 1 / (dist * dist);
          var py = graphY + graphH - val * graphH;
          if (gx === 0) gfx.moveTo(graphX + gx, py);
          else gfx.lineTo(graphX + gx, py);
        }
        gfx.stroke();

        // Axis labels
        gfx.fillStyle = isDark ? '#94a3b8' : '#475569';
        gfx.font = '8px system-ui';
        gfx.textAlign = 'center';
        gfx.fillText('Distance \u2192', graphX + graphW / 2, graphY + graphH + 14);
        gfx.save();
        gfx.translate(graphX - 12, graphY + graphH / 2);
        gfx.rotate(-Math.PI / 2);
        gfx.fillText('Intensity \u2192', 0, 0);
        gfx.restore();
        gfx.fillText('I = 1/r\u00B2', graphX + graphW / 2, graphY - 6);
      }, [tab, isDark]);


      // ═════════════════════════════════════════
      // TAB 3: DOPPLER EFFECT LAB
      // ═════════════════════════════════════════
      var dopplerCanvasRef = useRef(null);
      var dopplerAnimRef = useRef(null);
      var dopplerStateRef = useRef({
        time: 0, waves: [], emitTimer: 0
      });

      var mothSpeed = typeof d.mothSpeed === 'number' ? d.mothSpeed : 0;
      var dopplerFreq = typeof d.dopplerFreq === 'number' ? d.dopplerFreq : 40000;
      var dopplerCorrect = d.dopplerCorrect || 0;
      var dopplerQuizActive = d.dopplerQuizActive || false;
      var dopplerQuizDir = d.dopplerQuizDir || null;
      var dopplerQuizAnswer = d.dopplerQuizAnswer || null;
      var dopplerQuizFeedback = d.dopplerQuizFeedback || '';
      var dopplerQuizTotal = d.dopplerQuizTotal || 0;

      function renderDopplerTab() {
        // mothSpeed is in m/s; negative = flying toward the bat. The bat holds still,
        // so the echo it hears comes from the two-step echo model (out, then back).
        var shiftedFreq = Math.round(EchoModel.echoFrequency(dopplerFreq, 0, -mothSpeed));
        var freqDiff = shiftedFreq - dopplerFreq;
        var mothSpeedWords = mothSpeed === 0
          ? t('stem.echolocation.moth_holding_still', 'holding still')
          : __alloFill(mothSpeed < 0 ? t('stem.echolocation.moth_ms_toward_bat', '{value1} m/s toward the bat') : t('stem.echolocation.moth_ms_away_from_bat', '{value1} m/s away from the bat'), { value1: Math.abs(mothSpeed) });
        // Doppler Challenge v2: a real call and a real echo, read the numbers.
        var dq = (d.dopplerQ && typeof d.dopplerQ === 'object' && typeof d.dopplerQ.f === 'number') ? d.dopplerQ : null;
        function newDopplerQuestion() {
          var fs = [30000, 40000, 45000, 50000, 60000, 80000];
          var f = fs[Math.floor(Math.random() * fs.length)];
          var dirs = ['toward', 'away', 'across'];
          var dir = dirs[Math.floor(Math.random() * dirs.length)];
          var spd = dir === 'across' ? 0 : (2 + Math.floor(Math.random() * 7));
          var closing = dir === 'toward' ? spd : dir === 'away' ? -spd : 0;
          var echo = Math.round(EchoModel.echoFrequency(f, 0, closing));
          return { f: f, closing: closing, dir: EchoModel.direction(f, echo), echo: echo, order: EchoModel.order3(Math.floor(Math.random() * 6)), answer: null };
        }

        return h('div', { className: 'space-y-4' },
          // Doppler primer \u2014 most students arrive at this tab without
          // a frame for what compression vs stretching of waves means.
          // Stating it up front (with the visual mnemonic) before they
          // see the simulator makes the slider experiment legible.
          h('div', { className: 'rounded-xl p-4 ' + (isDark ? 'bg-indigo-900/30 border border-indigo-700/40' : 'bg-indigo-50 border border-indigo-300') },
            h('div', { className: 'flex items-center gap-2 mb-2' },
              h('span', { 'aria-hidden': 'true', style: { fontSize: 20 } }, '\uD83D\uDCDC'),
              h('span', { className: 'text-sm font-black ' + (isDark ? 'text-indigo-200' : 'text-indigo-900') }, t('stem.echolocation.how_the_doppler_effect_works', 'How the Doppler effect works'))
            ),
            h('p', { className: 'text-[0.6875rem] leading-relaxed mb-3 ' + (isDark ? 'text-slate-200' : 'text-slate-700') },
              t('stem.echolocation.when_a_sound_source_and_a_listener_mov', 'When a sound source and a listener move relative to each other, the listener hears a different frequency than what was emitted. Same physics that makes a passing ambulance siren drop in pitch as it goes by, and the same trick a bat uses to read whether prey is approaching or fleeing.')
            ),
            h('div', { className: 'grid grid-cols-1 md:grid-cols-3 gap-2' },
              [
                { icon: '\u27A1\uFE0F\uD83E\uDD97', label: t('stem.echolocation.approaching', 'Approaching'),  color: '#60a5fa', ink: isDark ? '#60a5fa' : '#1d4ed8', explain: 'Waves get COMPRESSED in front of the moth. Listener hears HIGHER frequency. Blue shift.' },
                { icon: '\uD83E\uDD97\u27A1\uFE0F', label: t('stem.echolocation.receding', 'Receding'),     color: '#f87171', ink: isDark ? '#f87171' : '#b91c1c', explain: 'Waves get STRETCHED behind the moth. Listener hears LOWER frequency. Red shift.' },
                { icon: '\uD83E\uDD97\u23F8',  label: t('stem.echolocation.stationary', 'Stationary'),   color: '#94a3b8', ink: isDark ? '#cbd5e1' : '#475569', explain: 'No relative motion. Frequency unchanged. The reference case.' }
              ].map(function(c, i) {
                return h('div', { key: i,
                  className: 'rounded-lg p-2 border-2',
                  style: {
                    borderColor: c.color + '88',
                    background: isContrast ? '#000000' : isDark
                      ? 'linear-gradient(135deg,' + c.color + '22 0%,rgba(15,23,42,0.5) 100%)'
                      : 'linear-gradient(135deg,' + c.color + '1a 0%,rgba(255,255,255,0.6) 100%)'
                  }
                },
                  h('div', { className: 'flex items-center gap-1 mb-1' },
                    h('span', { 'aria-hidden': 'true', style: { fontSize: 14 } }, c.icon),
                    h('span', { className: 'text-[0.6875rem] font-black', style: { color: c.ink || c.color } }, c.label)
                  ),
                  h('p', { className: 'text-[0.625rem] leading-tight ' + (isDark ? 'text-slate-300' : 'text-slate-700') }, c.explain)
                );
              })
            ),
            h('div', { className: 'mt-3 text-[0.6875rem] rounded p-2 italic ' + (isDark ? 'bg-slate-900/40 text-slate-300 border border-slate-700/40' : 'bg-white/70 text-slate-700 border border-indigo-200') },
              h('strong', null, t('stem.echolocation.try_it', 'Try it: ')), t('stem.echolocation.slide_the_moth_speed_below_v2', 'move the moth slider below. Watch the echo rings bunch up or spread out, and watch the "Echo heard" number go above the call (moth coming closer) or below it (moth going away).')
            )
          ),
          // Doppler Simulator
          h('div', { className: 'rounded-xl p-4 ' + (isDark ? 'bg-slate-800/60 border border-slate-700/50' : 'bg-white border border-slate-400') },
            h('div', { className: 'flex items-center gap-2 mb-3' },
              h('span', { className: 'text-xl' }, '\uD83D\uDEA8'),
              h('span', { className: 'text-sm font-bold ' + (isDark ? 'text-indigo-300' : 'text-indigo-700') }, t('stem.echolocation.doppler_effect_simulator', 'Doppler Effect Simulator'))),
            h('canvas', {
              ref: dopplerCanvasRef,
              width: 700,
              height: 280,
              role: 'img',
              'aria-label': __alloFill(t('stem.echolocation.a11y_doppler_canvas_v2', 'Doppler picture. A bat calls at {value1} hertz toward a moth that is {value2}. The echo comes back at {value3} hertz.'), { value1: dopplerFreq, value2: mothSpeedWords, value3: shiftedFreq }),
              tabIndex: 0,
              onKeyDown: function(e) {
                if (e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
                if (e.key === 'ArrowRight') { e.preventDefault(); upd('mothSpeed', Math.min(10, mothSpeed + 1)); }
                if (e.key === 'ArrowLeft') { e.preventDefault(); upd('mothSpeed', Math.max(-10, mothSpeed - 1)); }
              },
              style: { width: '100%', height: 'auto', borderRadius: '8px', display: 'block', background: '#0a0a1a' }
            }),
            // Doppler motion presets + live shift meter SVG
            h('details', { 'data-echolocation-doppler-presets': 'true', className: 'mt-3' },
              h('summary', { className: 'cursor-pointer select-none text-[0.6875rem] font-bold py-0.5 ' + (isContrast ? 'text-white' : (isDark ? 'text-indigo-200' : 'text-slate-700')) }, t('stem.echolocation.motion_presets', 'Motion presets:') + ' (4)'),
              h('div', { className: 'flex flex-wrap items-center gap-1.5 mt-1.5', role: 'group', 'aria-label': t('stem.echolocation.doppler_presets_group', 'Doppler motion presets') },
                [
                  { label: t('stem.echolocation.doppler_fast_in_v2', 'Darting in (8 m/s)'), spd: -8 },
                  { label: t('stem.echolocation.doppler_hover_v2', 'Hovering (0 m/s)'), spd: 0 },
                  { label: t('stem.echolocation.doppler_away_v2', 'Cruising away (5 m/s)'), spd: 5 },
                  { label: t('stem.echolocation.doppler_flee_v2', 'Fleeing fast (10 m/s)'), spd: 10 }
                ].map(function(dp) {
                  var activeD = mothSpeed === dp.spd;
                  return h('button', {
                    key: dp.spd, type: 'button',
                    'aria-pressed': activeD ? 'true' : 'false',
                    onClick: function() { upd('mothSpeed', dp.spd); },
                    className: 'echo-preset-chip px-2.5 py-1 rounded-full text-[0.6875rem] font-bold border transition-all motion-reduce:transition-none ' +
                      (activeD
                        ? 'bg-indigo-600 text-white border-indigo-500'
                        : (isDark ? 'bg-slate-900/70 text-indigo-200 border-indigo-700/60 hover:bg-indigo-900/60' : 'bg-indigo-50 text-indigo-800 border-indigo-300 hover:bg-indigo-100'))
                  }, dp.label);
                })
              )
            ),
            (function() {
              var midX = 180;
              var normShift = Math.max(-1, Math.min(1, -mothSpeed / 10));
              var barW = Math.round(Math.abs(normShift) * 120);
              var barX = normShift >= 0 ? midX : midX - barW;
              var barFill = isContrast ? '#ffff00' : (normShift > 0 ? '#3b82f6' : normShift < 0 ? '#ef4444' : '#f59e0b');
              var txtClr = isContrast ? '#ffffff' : (isDark ? '#cbd5e1' : '#334155');
              return h('svg', { viewBox: '0 0 360 44', 'aria-hidden': 'true', focusable: 'false', className: 'mt-2 w-full', style: { maxHeight: 46, display: 'block' } },
                h('rect', { x: 48, y: 12, width: 264, height: 12, rx: 6, fill: isContrast ? '#000000' : (isDark ? '#1e293b' : '#e2e8f0'), stroke: isContrast ? '#ffffff' : '#94a3b8', strokeWidth: 1 }),
                barW > 0 && h('rect', { x: barX, y: 13, width: barW, height: 10, rx: 4, fill: barFill }),
                h('line', { x1: midX, y1: 6, x2: midX, y2: 30, stroke: isContrast ? '#ffffff' : '#64748b', strokeWidth: 2 }),
                h('text', { x: 48, y: 39, fontSize: 10, fontWeight: 700, fill: isContrast ? '#ffffff' : (isDark ? '#fca5a5' : '#b91c1c') }, t('stem.echolocation.red_shift_lower', '← Red shift (lower f)')),
                h('text', { x: midX, y: 39, textAnchor: 'middle', fontSize: 10, fontWeight: 700, fill: txtClr }, 'f₀'),
                h('text', { x: 312, y: 39, textAnchor: 'end', fontSize: 10, fontWeight: 700, fill: isContrast ? '#ffff00' : (isDark ? '#93c5fd' : '#1d4ed8') }, t('stem.echolocation.blue_shift_higher', 'Blue shift (higher f) →'))
              );
            })(),
            // Controls
            h('div', { className: 'grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3' },
              h('div', null,
                h('label', { className: 'text-[0.6875rem] font-bold ' + (isDark ? 'text-indigo-300' : 'text-slate-600') },
                  t('stem.echolocation.moth_speed_label_v2', 'Moth: ') + mothSpeedWords),
                h('input', {
                  type: 'range', min: -10, max: 10, value: mothSpeed, step: 1,
                  'aria-label': t('stem.echolocation.moth_speed_slider_v2', 'Moth speed in meters per second. Left is toward the bat, right is away.'),
                  'aria-valuetext': mothSpeedWords,
                  onChange: function(e) { upd('mothSpeed', parseInt(e.target.value)); },
                  className: 'w-full accent-indigo-500'
                })),
              h('div', null,
                h('label', { className: 'text-[0.6875rem] font-bold ' + (isDark ? 'text-indigo-300' : 'text-slate-600') },
                  'Emitted frequency: ' + (dopplerFreq / 1000).toFixed(0) + ' kHz'),
                h('input', {
                  type: 'range', min: 20000, max: 100000, value: dopplerFreq, step: 1000,
                  'aria-label': t('stem.echolocation.emitted_frequency_slider', 'Emitted frequency slider'),
                  onChange: function(e) { upd('dopplerFreq', parseInt(e.target.value)); },
                  className: 'w-full accent-indigo-500'
                }))
            ),
            // Frequency readout
            h('div', { className: 'grid grid-cols-3 gap-2 mt-3' },
              h('div', { className: 'text-center p-2 rounded-lg ' + (isDark ? 'bg-slate-700/50' : 'bg-slate-100') },
                h('div', { className: 'text-xs font-black ' + (isDark ? 'text-indigo-300' : 'text-indigo-700') }, (dopplerFreq / 1000).toFixed(2) + ' kHz'),
                h('div', { className: 'text-[0.6875rem] ' + (isDark ? 'text-slate-200' : 'text-slate-600') }, t('stem.echolocation.emitted', 'Emitted'))),
              h('div', { className: 'text-center p-2 rounded-lg ' + (isDark ? 'bg-slate-700/50' : 'bg-slate-100') },
                h('div', { className: 'text-xs font-black ' + (freqDiff > 0 ? (isDark ? 'text-blue-300' : 'text-blue-700') : freqDiff < 0 ? (isDark ? 'text-red-300' : 'text-red-700') : (isDark ? 'text-slate-200' : 'text-slate-600')) }, (shiftedFreq / 1000).toFixed(2) + ' kHz'),
                h('div', { className: 'text-[0.6875rem] ' + (isDark ? 'text-slate-200' : 'text-slate-600') }, t('stem.echolocation.echo_heard', 'Echo heard'))),
              h('div', { className: 'text-center p-2 rounded-lg ' + (isDark ? 'bg-slate-700/50' : 'bg-slate-100') },
                h('div', { className: 'text-xs font-black ' + (freqDiff > 0 ? (isDark ? 'text-blue-300' : 'text-blue-700') : freqDiff < 0 ? (isDark ? 'text-red-300' : 'text-red-700') : (isDark ? 'text-slate-200' : 'text-slate-600')) },
                  (freqDiff >= 0 ? '+' : '−') + Math.abs(freqDiff).toLocaleString('en-US') + ' Hz'),
                h('div', { className: 'text-[0.6875rem] ' + (isDark ? 'text-slate-200' : 'text-slate-600') }, t('stem.echolocation.shift', 'Shift')))
            ),
            // Hear It: the call, then the echo, both played 10 times lower so people can hear them.
            h('div', { className: 'flex flex-wrap items-center gap-2 mt-2' },
              h('button', {
                type: 'button',
                'aria-label': t('stem.echolocation.hear_call_then_echo_aria', 'Play the call, then the echo, 10 times lower than the real bat call'),
                onClick: function() {
                  if (typeof beep !== 'function') return;
                  try { beep(EchoModel.audibleHz(dopplerFreq), 0.35, 0.2); } catch(e) {}
                  setTimeout(function() { try { beep(EchoModel.audibleHz(shiftedFreq), 0.35, 0.2); } catch(e) {} }, 500);
                },
                className: 'transition-colors motion-reduce:transition-none px-4 py-2 rounded-lg text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700',
                style: { minHeight: 44 }
              }, t('stem.echolocation.hear_call_then_echo', '🔊 Hear call, then echo')),
              h('span', { className: 'text-[0.75rem] ' + (isDark ? 'text-slate-300' : 'text-slate-600') },
                __alloFill(t('stem.echolocation.played_lower_note', 'Played 10 times lower: {value1} Hz, then {value2} Hz. Real bat calls are too high for people to hear.'), { value1: Math.round(EchoModel.audibleHz(dopplerFreq)).toLocaleString('en-US'), value2: Math.round(EchoModel.audibleHz(shiftedFreq)).toLocaleString('en-US') }))
            )
          ),

          // Doppler Challenge: read a real call and its echo, then decide how the moth moves.
          h('div', { className: 'rounded-xl p-4 ' + (isDark ? 'bg-slate-800/60 border border-slate-700/50' : 'bg-white border border-slate-400'), 'data-echo-doppler-challenge': 'true' },
            h('div', { className: 'flex items-center justify-between mb-3' },
              h('div', { className: 'flex items-center gap-2' },
                h('span', { className: 'text-xl', 'aria-hidden': 'true' }, '🎯'),
                h('span', { className: 'text-sm font-bold ' + (isDark ? 'text-indigo-300' : 'text-indigo-700') }, t('stem.echolocation.doppler_challenge', 'Doppler Challenge'))),
              h('span', { className: 'text-xs font-bold ' + (isDark ? 'text-indigo-300' : 'text-indigo-700') },
                __alloFill(t('stem.echolocation.doppler_score_v2', 'Correct: {value1}/5'), { value1: Math.min(dopplerCorrect, 5) }) + (dopplerCorrect >= 5 ? ' ✓' : ''))
            ),
            !dq ? h('div', null,
              h('p', { className: 'text-xs mb-2 ' + (isDark ? 'text-slate-300' : 'text-slate-600') },
                t('stem.echolocation.doppler_challenge_intro', 'Your bat hangs still and calls. You get the pitch of the call and the pitch of the echo. Decide how the moth is moving.')),
              h('button', {
                type: 'button',
                'aria-label': t('stem.echolocation.start_doppler_challenge_quiz', 'Start Doppler challenge quiz'),
                onClick: function() { upd('dopplerQ', newDopplerQuestion()); },
                className: 'transition-colors motion-reduce:transition-none px-4 py-2 rounded-lg text-xs font-bold bg-emerald-700 text-white hover:bg-emerald-800',
                style: { minHeight: 44 }
              }, t('stem.echolocation.new_challenge', '🦇 New Challenge'))
            ) : (function() {
              var opts = [
                { id: 'toward', label: t('stem.echolocation.dq_toward', 'Flying toward the bat') },
                { id: 'away', label: t('stem.echolocation.dq_away', 'Flying away from the bat') },
                { id: 'across', label: t('stem.echolocation.dq_across', 'Flying across, not closer or farther') }
              ];
              var order = Array.isArray(dq.order) && dq.order.length === 3 ? dq.order : [0, 1, 2];
              var answered = dq.answer != null;
              var diffHz = dq.echo - dq.f;
              var speedNow = Math.abs(EchoModel.closingSpeed(dq.f, dq.echo));
              function feedbackFor(pick) {
                var gap = Math.abs(diffHz).toLocaleString('en-US');
                if (pick === dq.dir) {
                  if (dq.dir === 'across') return t('stem.echolocation.dq_fb_right_across', 'Right. The echo has the same pitch as the call, so the moth is not getting closer or farther. It is flying across.');
                  return __alloFill(dq.dir === 'toward'
                    ? t('stem.echolocation.dq_fb_right_toward', 'Right. The echo is {value1} Hz higher, so the gap is shrinking and the waves come back squeezed. That works out to about {value2} m/s toward the bat.')
                    : t('stem.echolocation.dq_fb_right_away', 'Right. The echo is {value1} Hz lower, so the gap is growing and the waves come back stretched. That works out to about {value2} m/s away from the bat.'),
                    { value1: gap, value2: speedNow.toFixed(1) });
                }
                if (dq.dir === 'across') return t('stem.echolocation.dq_fb_wrong_across', 'Not quite. The echo came back at the same pitch as the call. No change in pitch means the distance is not changing, so the moth is flying across.');
                if (pick === 'across') return __alloFill(t('stem.echolocation.dq_fb_wrong_pick_across', 'Not quite. The pitch changed by {value1} Hz, so the distance IS changing. A higher echo means closer; a lower echo means farther.'), { value1: gap });
                return __alloFill(dq.dir === 'toward'
                  ? t('stem.echolocation.dq_fb_wrong_toward', 'Not quite. The echo is {value1} Hz HIGHER than the call. Each wave starts a little closer, so the waves arrive squeezed together: the moth is coming toward the bat.')
                  : t('stem.echolocation.dq_fb_wrong_away', 'Not quite. The echo is {value1} Hz LOWER than the call. Each wave starts a little farther away, so the waves arrive stretched: the moth is flying away.'),
                  { value1: gap });
              }
              return h('div', { className: 'space-y-3' },
                h('div', { className: 'grid grid-cols-2 gap-2' },
                  h('div', { className: 'text-center p-2 rounded-lg ' + (isDark ? 'bg-slate-700/50' : 'bg-slate-100') },
                    h('div', { className: 'text-sm font-black font-mono ' + (isDark ? 'text-indigo-200' : 'text-indigo-800') }, dq.f.toLocaleString('en-US') + ' Hz'),
                    h('div', { className: 'text-[0.75rem] ' + (isDark ? 'text-slate-200' : 'text-slate-600') }, t('stem.echolocation.dq_call_label', 'Bat call'))),
                  h('div', { className: 'text-center p-2 rounded-lg ' + (isDark ? 'bg-slate-700/50' : 'bg-slate-100') },
                    h('div', { className: 'text-sm font-black font-mono ' + (isDark ? 'text-indigo-200' : 'text-indigo-800') }, dq.echo.toLocaleString('en-US') + ' Hz'),
                    h('div', { className: 'text-[0.75rem] ' + (isDark ? 'text-slate-200' : 'text-slate-600') }, t('stem.echolocation.dq_echo_label', 'Echo heard')))
                ),
                h('p', { className: 'text-xs font-bold ' + (isDark ? 'text-slate-200' : 'text-slate-700') }, t('stem.echolocation.dq_question', 'How is the moth moving?')),
                h('div', { className: 'flex flex-wrap gap-2', role: 'group', 'aria-label': t('stem.echolocation.dq_choices', 'Answer choices') },
                  order.map(function(oi) {
                    var o = opts[oi];
                    var isPick = dq.answer === o.id;
                    var isRight = o.id === dq.dir;
                    return h('button', {
                      key: o.id, type: 'button', disabled: answered,
                      'aria-pressed': isPick ? 'true' : 'false',
                      onClick: function() {
                        var correct = o.id === dq.dir;
                        var patch = { dopplerQ: Object.assign({}, dq, { answer: o.id }), dopplerQuizTotal: dopplerQuizTotal + 1 };
                        if (correct) {
                          patch.dopplerCorrect = dopplerCorrect + 1;
                          if (typeof awardXP === 'function') awardXP('echolocation', 10, 'Read a Doppler echo correctly');
                          if (patch.dopplerCorrect === 5 && typeof celebrate === 'function') celebrate();
                        }
                        updMulti(patch);
                        srAnnounce(feedbackFor(o.id));
                      },
                      className: 'px-3 py-2 rounded-lg text-xs font-bold transition-all motion-reduce:transition-none ' +
                        (answered
                          ? (isRight ? 'bg-emerald-700 text-white ring-2 ring-emerald-400' : isPick ? 'bg-red-700 text-white' : (isDark ? 'bg-slate-700 text-slate-200' : 'bg-slate-200 text-slate-700'))
                          : 'bg-indigo-600 text-white hover:bg-indigo-700'),
                      style: { minHeight: 44 }
                    }, o.label);
                  })
                ),
                answered ? h('div', { role: 'status', className: 'text-xs p-2 rounded-lg ' + (dq.answer === dq.dir ? (isDark ? 'bg-emerald-900/40 text-emerald-200' : 'bg-emerald-50 text-emerald-800') : (isDark ? 'bg-red-900/40 text-red-200' : 'bg-red-50 text-red-800')) },
                  feedbackFor(dq.answer)) : null,
                answered ? h('button', {
                  type: 'button',
                  'aria-label': t('stem.echolocation.try_another_doppler_challenge', 'Try another Doppler challenge'),
                  onClick: function() { upd('dopplerQ', newDopplerQuestion()); },
                  className: 'transition-colors motion-reduce:transition-none px-4 py-2 rounded-lg text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700',
                  style: { minHeight: 44 }
                }, t('stem.echolocation.next_challenge', 'Next Challenge →')) : null
              );
            })()
          ),

          h('details', { className: 'rounded-xl ' + (isDark ? 'bg-slate-900/40 border border-slate-700/50' : 'bg-white border border-slate-300'), 'data-echo-doppler-more': 'true' },
            h('summary', { className: 'cursor-pointer select-none px-4 py-3 text-xs font-bold ' + (isDark ? 'text-indigo-200' : 'text-indigo-800'), style: { minHeight: 44 } },
              t('stem.echolocation.more_about_doppler', '\uD83D\uDCD6 More about Doppler: real-world uses, hunting phases, moths, fruit bats, the math')),
            h('div', { className: 'space-y-3 px-3 pb-3' },
          // Real-world examples
          h('div', { className: 'rounded-xl p-4 ' + (isDark ? 'bg-slate-800/60 border border-slate-700/50' : 'bg-white border border-slate-400') },
            h('div', { className: 'text-sm font-bold mb-3 ' + (isDark ? 'text-indigo-300' : 'text-indigo-700') }, t('stem.echolocation.real_world_doppler', '\uD83C\uDF0D Real-World Doppler')),
            h('div', { className: 'grid grid-cols-1 sm:grid-cols-2 gap-3' },
              [
                { icon: '\uD83D\uDE91', title: t('stem.echolocation.ambulance_siren', 'Ambulance Siren'), desc: t('stem.echolocation.the_classic_example_the_siren_sounds_h', 'The classic example: the siren sounds higher-pitched as it approaches and lower as it moves away. The sound waves literally compress and stretch.') },
                { icon: '\uD83C\uDF29\uFE0F', title: t('stem.echolocation.doppler_weather_radar', 'Doppler Weather Radar'), desc: t('stem.echolocation.radar_stations_send_microwave_pulses_a', 'Radar stations send microwave pulses at clouds. The frequency shift of the reflected signal tells meteorologists the speed and direction of wind and precipitation.') },
                { icon: '\uD83E\uDD87', title: t('stem.echolocation.bat_hunting_buzz_phase', 'Bat Hunting: Buzz Phase'), desc: t('stem.echolocation.buzz_phase_doppler_v2', 'As a bat closes in on prey, it raises its call rate from about 10 a second to nearly 200 a second. The Doppler shift of each echo tells the bat whether the moth is coming closer or moving away, and how fast.') },
                { icon: '\uD83C\uDFE5', title: t('stem.echolocation.medical_ultrasound_2', 'Medical Ultrasound'), desc: t('stem.echolocation.doctors_use_doppler_ultrasound_to_meas', 'Doctors use Doppler ultrasound to measure blood flow velocity. The frequency shift of echoes from moving blood cells reveals the speed and direction of blood flow.') }
              ].map(function(ex, i) {
                return h('div', { key: i, className: 'p-3 rounded-lg ' + (isDark ? 'bg-slate-700/40 border border-slate-600/30' : 'bg-slate-50 border border-slate-400') },
                  h('div', { className: 'flex items-center gap-2 mb-1' },
                    h('span', { className: 'text-lg' }, ex.icon),
                    h('span', { className: 'text-xs font-bold ' + (isDark ? 'text-indigo-200' : 'text-indigo-800') }, ex.title)),
                  h('p', { className: 'text-[0.6875rem] ' + (isDark ? 'text-slate-200' : 'text-slate-600') }, ex.desc));
              })
            )
          ),

          // Bat Hunting Strategies
          h('div', { className: 'rounded-xl p-4 ' + (isDark ? 'bg-slate-800/60 border border-slate-700/50' : 'bg-white border border-slate-400') },
            h('div', { className: 'flex items-center gap-2 mb-3' },
              h('span', { className: 'text-xl' }, '\uD83C\uDFAF'),
              h('span', { className: 'text-sm font-bold ' + (isDark ? 'text-indigo-300' : 'text-indigo-700') }, t('stem.echolocation.bat_hunting_strategy_the_three_phases', 'Bat Hunting Strategy \u2014 The Three Phases'))),
            h('p', { className: 'text-[0.6875rem] mb-3 ' + (isDark ? 'text-slate-200' : 'text-slate-600') },
              t('stem.echolocation.a_bat_s_echolocation_strategy_changes_', 'A bat\'s echolocation strategy changes dramatically during a hunt. Scientists divide the attack into three phases based on pulse rate:')),
            h('div', { className: 'space-y-2' },
              [
                // Source audit 2026-11-23: big brown bat values from PMC6672295 Table 1 -- search 5-10 calls/s, 15-20 ms;
                // approach 20-80 calls/s, 2-5 ms; buzz 150-200 calls/s, 0.5-1 ms. Muscle limit ~190/s: Elemans et al.
                // 2011. The "40-50% catch rate" and "higher frequency" in approach had no source and were removed.
                { phase: 'Search Phase', rate: '5-10 calls/sec', desc: t('stem.echolocation.search_phase_15_20ms_v2', 'The bat cruises through its territory, sending out slow, long-range calls. Each call is wide-beam to scan a large area. Calls are long (15-20 ms) and spaced far apart so the outgoing call does not overlap the returning echo. The bat is listening for any hint of prey.'), color: isDark ? 'bg-sky-900/40 border-sky-700/40' : 'bg-sky-50 border-sky-200', textColor: isDark ? 'text-sky-300' : 'text-sky-700' },
                { phase: 'Approach Phase', rate: '20-80 calls/sec', desc: t('stem.echolocation.approach_phase_2_5ms_v2', 'Prey detected! The bat aims its sonar beam at the target and calls faster. Calls get shorter (2-5 ms). The bat is now tracking the moth\'s evasive maneuvers, adjusting its flight path with each echo.'), color: isDark ? 'bg-amber-900/40 border-amber-700/40' : 'bg-amber-50 border-amber-200', textColor: isDark ? 'text-amber-300' : 'text-amber-700' },
                { phase: 'Terminal Buzz', rate: '150-200 calls/sec', desc: t('stem.echolocation.terminal_buzz_superfast_v2', 'The final attack! The call rate shoots up to nearly 200 a second, powered by "superfast" voice-box muscles. Calls are now ultra-short (0.5-1 ms). The bat gets a near-continuous stream of position updates, like switching from photographs to live video.'), color: isDark ? 'bg-red-900/40 border-red-700/40' : 'bg-red-50 border-red-200', textColor: isDark ? 'text-red-300' : 'text-red-700' }
              ].map(function(p, pi) {
                return h('div', { key: pi, className: 'p-3 rounded-lg border ' + p.color },
                  h('div', { className: 'flex items-center justify-between mb-1' },
                    h('span', { className: 'text-xs font-bold ' + p.textColor }, p.phase),
                    h('span', { className: 'text-[0.6875rem] font-mono ' + p.textColor }, p.rate)),
                  h('p', { className: 'text-[0.6875rem] ' + (isDark ? 'text-slate-200' : 'text-slate-600') }, p.desc)
                );
              })
            ),
            h('div', { className: 'mt-3 text-[0.6875rem] italic ' + (isDark ? 'text-indigo-400' : 'text-indigo-600') },
              t('stem.echolocation.moth_counter_strategies_some_moths_hav', 'Moth counter-strategies: Some moths have ears that detect bat sonar and trigger evasive dives. Others (tiger moths) emit their own ultrasonic clicks that "jam" bat sonar \u2014 acoustic warfare in the night sky!'))
          ),

          // Moth Types & Anti-Predator Adaptations
          h('div', { className: 'rounded-xl p-4 ' + (isDark ? 'bg-amber-900/20 border border-amber-800/30' : 'bg-amber-50 border border-amber-200') },
            h('div', { className: 'flex items-center gap-2 mb-3' },
              h('span', { className: 'text-xl' }, '\uD83E\uDD8B'),
              h('span', { className: 'text-sm font-bold ' + (isDark ? 'text-amber-300' : 'text-amber-800') }, t('stem.echolocation.moth_types_anti_predator_adaptations', 'Moth Types & Anti-Predator Adaptations'))),
            h('p', { className: 'text-[0.6875rem] mb-3 ' + (isDark ? 'text-amber-200' : 'text-amber-700') },
              t('stem.echolocation.the_evolutionary_arms_race_between_bat', 'The evolutionary arms race between bats and moths has produced remarkable adaptations on both sides. In the simulator, you encounter four moth types, each based on real species:')),
            h('div', { className: 'grid grid-cols-1 sm:grid-cols-2 gap-3' },
              [
                { type: 'Regular Moth', emoji: '\uD83E\uDD8B', color: isDark ? 'bg-slate-700/40' : 'bg-white',
                  desc: t('stem.echolocation.standard_moths_with_basic_flight_patte', 'Standard moths with basic flight patterns. Some have evolved tympanic organs (ears) on their thorax that detect bat ultrasound, triggering evasive dives and loops.'),
                  stat: '40% evasion chance | Normal speed | +15 energy' },
                { type: 'Tiger Moth', emoji: '\uD83E\uDD8B', color: isDark ? 'bg-orange-900/30' : 'bg-orange-50',
                  desc: t('stem.echolocation.tiger_moths_produce_their_own_ultrason', 'Tiger moths produce their own ultrasonic clicks that JAM bat sonar! They emit rapid trains of clicks that interfere with the bat\'s ability to process echoes \u2014 like a biological radar jammer. Some species also use these clicks to warn bats that they taste bad (aposematism).'),
                  stat: '30% evasion + 50% sonar jamming | Slower | +15 energy' },
                { type: 'Luna Moth', emoji: '\uD83E\uDD8B', color: isDark ? 'bg-emerald-900/30' : 'bg-emerald-50',
                  desc: t('stem.echolocation.luna_moths_are_large_beautiful_moths_w', 'Luna moths are large, beautiful moths with long tail streamers. Research shows these tails confuse bat sonar by creating echo signatures that misdirect the bat\'s attack \u2014 the bat strikes the tail instead of the body. They are worth more energy when caught.'),
                  stat: '20% evasion | Slow & large | +25 energy' },
                { type: 'Mosquito Swarm', emoji: '\uD83E\uDD9F', color: isDark ? 'bg-slate-700/40' : 'bg-slate-100',
                  // Source audit 2026-11-23: "1,000 mosquitoes per hour" grew out of a 1960 lab rate of ~10 a minute and is
                  // an overstatement; droppings confirm mosquitoes in the diet (Wray et al. 2018, UW-Madison).
                  desc: t('stem.echolocation.mosquito_swarm_no_1000_v2', 'Tiny, fast-moving targets that cluster together. Single mosquitoes are hard to echolocate because they are so small, so bats use a rapid-fire "buzz phase" to track them. Studies of bat droppings show little brown bats really do eat mosquitoes.'),
                  stat: '15% evasion | Fast & tiny | +10 energy' }
              ].map(function(m, mi) {
                return h('div', { key: mi, className: 'p-3 rounded-lg border ' + m.color + ' ' + (isDark ? 'border-slate-600/30' : 'border-slate-200') },
                  h('div', { className: 'flex items-center gap-2 mb-1' },
                    h('span', { className: 'text-lg' }, m.emoji),
                    h('span', { className: 'text-xs font-bold ' + (isDark ? 'text-slate-200' : 'text-slate-800') }, m.type)),
                  h('p', { className: 'text-[0.6875rem] ' + (isDark ? 'text-slate-200' : 'text-slate-600') }, m.desc),
                  h('div', { className: 'mt-1 text-[0.6875rem] font-mono ' + (isDark ? 'text-indigo-400' : 'text-indigo-600') }, m.stat)
                );
              })
            ),
            h('div', { className: 'mt-3 p-2 rounded-lg ' + (isDark ? 'bg-amber-900/30' : 'bg-amber-100') },
              h('div', { className: 'text-[0.6875rem] font-bold ' + (isDark ? 'text-amber-300' : 'text-amber-700') }, t('stem.echolocation.evolutionary_arms_race', '\uD83E\uDDEC Evolutionary Arms Race')),
              h('p', { className: 'text-[0.6875rem] ' + (isDark ? 'text-amber-200' : 'text-amber-800') },
                // Source audit 2026-11-23: many moth ears evolved BEFORE bats and were later used against them (Kawahara et
                // al. 2019, PNAS); "65+ million years" and the strict step-by-step order had no source. Quiet "stealth"
                // calls: barbastelle bat (Goerlitz et al. 2010). Jamming: Corcoran et al. 2009, Science 325:325.
                t('stem.echolocation.bat_moth_arms_race_v2', 'Bats and moths have been in an arms race for about 50 million years. Many moths already had ears before bats appeared, and those ears turned out to be useful for hearing bat calls. Some bats then evolved "stealth" calls that are quieter, and some tiger moths jam bat sonar with clicks. This is a textbook example of predator and prey evolving together.'))
            )
          ),

          // Fruit Foraging Biology (for frugivore context)
          h('div', { className: 'rounded-xl p-4 ' + (isDark ? 'bg-emerald-900/20 border border-emerald-800/30' : 'bg-emerald-50 border border-emerald-200') },
            h('div', { className: 'flex items-center gap-2 mb-3' },
              h('span', { className: 'text-xl' }, '\uD83C\uDF4C'),
              h('span', { className: 'text-sm font-bold ' + (isDark ? 'text-emerald-300' : 'text-emerald-800') }, t('stem.echolocation.fruit_bat_foraging_a_different_strateg', 'Fruit Bat Foraging \u2014 A Different Strategy'))),
            h('p', { className: 'text-[0.6875rem] mb-3 ' + (isDark ? 'text-emerald-200' : 'text-emerald-700') },
              t('stem.echolocation.while_insectivorous_bats_are_aerial_hu', 'While insectivorous bats are aerial hunters, fruit bats use a completely different foraging strategy. In the simulator\'s frugivore mode, you experience how Egyptian fruit bats navigate:')),
            h('div', { className: 'grid grid-cols-1 sm:grid-cols-2 gap-3' },
              h('div', { className: 'p-3 rounded-lg ' + (isDark ? 'bg-emerald-900/30' : 'bg-emerald-100') },
                h('div', { className: 'text-[0.6875rem] font-bold mb-1 ' + (isDark ? 'text-emerald-200' : 'text-emerald-800') }, t('stem.echolocation.night_vision', '\uD83D\uDC41\uFE0F Night Vision')),
                h('p', { className: 'text-[0.6875rem] ' + (isDark ? 'text-emerald-300' : 'text-emerald-700') },
                  t('stem.echolocation.fruit_bats_have_large_eyes_with_a_high', 'Fruit bats have large eyes with a high density of rod cells, giving them excellent low-light vision. In the simulator, ripe fruit glows faintly even without sonar pulses \u2014 simulating this visual advantage.'))),
              h('div', { className: 'p-3 rounded-lg ' + (isDark ? 'bg-emerald-900/30' : 'bg-emerald-100') },
                h('div', { className: 'text-[0.6875rem] font-bold mb-1 ' + (isDark ? 'text-emerald-200' : 'text-emerald-800') }, t('stem.echolocation.smell', '\uD83D\uDC43 Smell')),
                h('p', { className: 'text-[0.6875rem] ' + (isDark ? 'text-emerald-300' : 'text-emerald-700') },
                  // Source audit 2026-11-23: "hundreds of meters away" had no source and was removed.
                  t('stem.echolocation.fruit_bats_smell_ripe_v2', 'In reality, fruit bats use smell to help find ripe fruit. Ripe fruit gives off strong-smelling chemicals.'))),
              h('div', { className: 'p-3 rounded-lg ' + (isDark ? 'bg-emerald-900/30' : 'bg-emerald-100') },
                h('div', { className: 'text-[0.6875rem] font-bold mb-1 ' + (isDark ? 'text-emerald-200' : 'text-emerald-800') }, t('stem.echolocation.tongue_clicks', '\uD83D\uDD0A Tongue Clicks')),
                h('p', { className: 'text-[0.6875rem] ' + (isDark ? 'text-emerald-300' : 'text-emerald-700') },
                  // Source audit 2026-11-23: tongue clicks and click pairs that steer the beam (Yovel et al. 2011; Smarsh et
                  // al. 2021). "Lower intensity" and "not precise enough" had no source.
                  t('stem.echolocation.egyptian_tongue_click_pairs_v2', 'Egyptian fruit bats make echolocation clicks with their tongue, not their voice box. They click in pairs and aim the pair a little left and right, which helps them find their way in the dark.'))),
              h('div', { className: 'p-3 rounded-lg ' + (isDark ? 'bg-emerald-900/30' : 'bg-emerald-100') },
                h('div', { className: 'text-[0.6875rem] font-bold mb-1 ' + (isDark ? 'text-emerald-200' : 'text-emerald-800') }, t('stem.echolocation.seed_dispersal', '\uD83C\uDF31 Seed Dispersal')),
                h('p', { className: 'text-[0.6875rem] ' + (isDark ? 'text-emerald-300' : 'text-emerald-700') },
                  // Source audit 2026-11-23: a colony of ~150,000 straw-colored fruit bats spreads 300,000+ seeds a night
                  // and carries seeds up to 75 km (Max Planck Institute of Animal Behavior, 2019). Bats pollinate ~528
                  // plant species (Fleming et al. 2009). Per-bat "thousands of seeds" and "foods would not exist" had no source.
                  t('stem.echolocation.fruit_bats_seed_colony_v2', 'Fruit bats are important for tropical forests. They eat fruit and drop the seeds far from the parent tree. One colony of straw-colored fruit bats was estimated to spread more than 300,000 seeds in a single night, helping forests grow back.')))
            ),
            h('div', { className: 'mt-2 text-[0.6875rem] italic ' + (isDark ? 'text-emerald-400' : 'text-emerald-700') },
              t('stem.echolocation.bats_pollinate_528_agave_v2', 'Bats pollinate more than 500 kinds of flowering plants, including agave, the plant used to make tequila. Fruit bats also spread the seeds of many tropical plants.'))
          ),

          // Doppler Math Explainer
          h('div', { className: 'rounded-xl p-4 ' + (isDark ? 'bg-slate-800/60 border border-slate-700/50' : 'bg-white border border-slate-400') },
            h('div', { className: 'flex items-center gap-2 mb-3' },
              h('span', { className: 'text-xl' }, '\uD83D\uDCDD'),
              h('span', { className: 'text-sm font-bold ' + (isDark ? 'text-indigo-300' : 'text-indigo-700') }, t('stem.echolocation.the_math_behind_the_doppler_effect', 'The Math Behind the Doppler Effect'))),
            h('div', { className: 'space-y-3' },
              h('div', { className: 'p-3 rounded-lg text-center ' + (isDark ? 'bg-indigo-900/30' : 'bg-indigo-50') },
                h('div', { className: 'text-sm font-mono font-bold ' + (isDark ? 'text-indigo-300' : 'text-indigo-700') },
                  t('stem.echolocation.f_f_v_v_receiver_v_v_source', 'f\' = f \u00D7 (v + v_receiver) / (v + v_source)')),
                h('div', { className: 'text-[0.6875rem] mt-1 ' + (isDark ? 'text-indigo-400' : 'text-indigo-600') },
                  t('stem.echolocation.f_emitted_frequency_v_speed_of_sound_3', 'f = emitted frequency, v = speed of sound (343 m/s), v_r = receiver velocity, v_s = source velocity'))),
              h('div', { className: 'text-[0.6875rem] ' + (isDark ? 'text-slate-200' : 'text-slate-600') },
                h('strong', null, t('stem.echolocation.for_a_bat_hunting_a_moth', 'For a bat hunting a moth: ')), t('stem.echolocation.the_bat_is_both_the_source_emitting_an', 'The bat is both the source (emitting) and receiver (listening to echoes). If the moth is flying toward the bat at 5 m/s:')),
              h('div', { className: 'p-2 rounded font-mono text-[0.6875rem] ' + (isDark ? 'bg-slate-700/40 text-indigo-300' : 'bg-slate-100 text-indigo-700') },
                t('stem.echolocation.outgoing_f_50_000_343_5_343_50_729_hz', 'Outgoing: f\' = 50,000 \u00D7 (343 + 5) / 343 = 50,729 Hz'),
                h('br'),
                t('stem.echolocation.reflected_f_50_729_343_343_5_51_479_hz', 'Reflected: f\'\' = 50,729 \u00D7 (343) / (343 - 5) = 51,479 Hz'),
                h('br'),
                t('stem.echolocation.total_doppler_shift_1_479_hz_2_96', 'Total Doppler shift: +1,479 Hz (+2.96%)')),
              h('p', { className: 'text-[0.6875rem] ' + (isDark ? 'text-slate-200' : 'text-slate-600') },
                t('stem.echolocation.the_bat_detects_this_1_479_hz_shift_an', 'The bat detects this +1,479 Hz shift and knows the moth is approaching. The larger the shift, the faster the moth is moving. Sideways motion produces no Doppler shift \u2014 only the radial component matters.'))
            )
          )
          ))
        );
      }

      // Doppler canvas animation
      useEffect(function() {
        if (tab !== 'doppler') return;
        var canvas = dopplerCanvasRef.current;
        if (!canvas) return;
        var gfx = canvas.getContext('2d');
        if (!gfx) return;
        var running = true;
        var dSt = dopplerStateRef.current;
        dSt.waves = [];
        dSt.emitTimer = 0;

        var batX = 100;
        var batY = 140;
        var mothBaseX = 550;
        var mothY = 140;
        var flapPhase = 0;
        var mothPhase = 0;

        function animate(now) {
          if (!running) return;
          if (typeof document !== 'undefined' && document.hidden) { dopplerAnimRef.current = requestAnimationFrame(animate); return; }
          flapPhase += 0.12;
          mothPhase += 0.08;
          dSt.time += 1 / 60;
          dSt.emitTimer += 1 / 60;

          var W = canvas.width;
          var H = canvas.height;

          // Moth position: it drifts steadily the way the slider says (it used to swing
          // back and forth, so "toward" spent half its time flying away). Shown sped up;
          // the numbers use the real speed. Holds still under reduced motion.
          var driftSpan = 220;
          var drift = reducedMotion.current ? 0 : ((dSt.time * mothSpeed * 14) % driftSpan + driftSpan) % driftSpan;
          var mothX = mothSpeed === 0 ? mothBaseX : mothBaseX - driftSpan / 2 + drift;

          // Emit waves periodically from bat
          if (dSt.emitTimer > 0.15) {
            dSt.emitTimer = 0;
            dSt.waves.push({ x: batX + 30, y: batY, r: 0, type: 'emit' });
          }

          // Check for reflections
          for (var wi = dSt.waves.length - 1; wi >= 0; wi--) {
            var w = dSt.waves[wi];
            w.r += 2.5;
            if (w.r > 500) {
              dSt.waves.splice(wi, 1);
              continue;
            }
            // Emit wave hitting moth -> create reflected wave
            if (w.type === 'emit' && !w.reflected) {
              var distToMoth = Math.sqrt((w.x - mothX) * (w.x - mothX) + (w.y - mothY) * (w.y - mothY));
              if (w.r >= distToMoth - 10) {
                w.reflected = true;
                dSt.waves.push({ x: mothX, y: mothY, r: 0, type: 'reflect' });
              }
            }
          }

          // Render deep nocturnal acoustic depth gradient
          var dBg = gfx.createLinearGradient(0, 0, W, H);
          dBg.addColorStop(0, '#050919');
          dBg.addColorStop(0.55, '#0b1530');
          dBg.addColorStop(1, '#060c1f');
          gfx.fillStyle = dBg;
          gfx.fillRect(0, 0, W, H);

          // Grid
          gfx.strokeStyle = 'rgba(56,189,248,0.07)';
          gfx.lineWidth = 1;
          for (var gridY = 0; gridY < H; gridY += 40) {
            gfx.beginPath(); gfx.moveTo(0, gridY); gfx.lineTo(W, gridY); gfx.stroke();
          }

          // Draw luminous emitted & Doppler-shifted specular return waves
          dSt.waves.forEach(function(w) {
            var alpha = Math.max(0, 1 - w.r / 420) * 0.65;
            var rgb = w.type === 'emit'
              ? '129,140,248'
              : (mothSpeed < 0 ? '56,189,248' : mothSpeed > 0 ? '248,113,113' : '251,146,60');
            gfx.strokeStyle = 'rgba(' + rgb + ',' + (alpha * 0.28).toFixed(3) + ')';
            gfx.lineWidth = 4.6;
            gfx.beginPath();
            gfx.arc(w.x, w.y, w.r, 0, Math.PI * 2);
            gfx.stroke();
            gfx.strokeStyle = 'rgba(' + rgb + ',' + alpha.toFixed(3) + ')';
            gfx.lineWidth = 1.7;
            gfx.beginPath();
            gfx.arc(w.x, w.y, w.r, 0, Math.PI * 2);
            gfx.stroke();
          });

          // Draw bat with subtle ultrasonic emitter halo
          var bGlow = gfx.createRadialGradient(batX + 18, batY, 2, batX + 18, batY, 28);
          bGlow.addColorStop(0, 'rgba(129,140,248,0.34)');
          bGlow.addColorStop(1, 'rgba(129,140,248,0)');
          gfx.fillStyle = bGlow;
          gfx.beginPath();
          gfx.arc(batX + 18, batY, 28, 0, Math.PI * 2);
          gfx.fill();
          drawBat(gfx, batX, batY, 16, flapPhase, 1, true);
          gfx.fillStyle = '#a5b4fc';
          gfx.font = 'bold 13px system-ui';
          gfx.textAlign = 'center';
          gfx.fillText('BAT', batX, batY + 32);

          // Doppler-shifted target highlight halo around the moth
          var dHaloRgb = mothSpeed < 0 ? '56,189,248' : mothSpeed > 0 ? '248,113,113' : '251,191,36';
          var mGlow = gfx.createRadialGradient(mothX, mothY, 4, mothX, mothY, 26);
          mGlow.addColorStop(0, 'rgba(' + dHaloRgb + ',0.36)');
          mGlow.addColorStop(0.6, 'rgba(' + dHaloRgb + ',0.14)');
          mGlow.addColorStop(1, 'rgba(' + dHaloRgb + ',0)');
          gfx.fillStyle = mGlow;
          gfx.beginPath();
          gfx.arc(mothX, mothY, 26, 0, Math.PI * 2);
          gfx.fill();
          gfx.strokeStyle = 'rgba(' + dHaloRgb + ',0.55)';
          gfx.lineWidth = 1.2;
          gfx.beginPath();
          gfx.arc(mothX, mothY, 18 + Math.sin(dSt.time * 5) * 2.5, 0, Math.PI * 2);
          gfx.stroke();

          // Draw moth
          drawMoth(gfx, mothX, mothY, 10, mothPhase);
          gfx.fillStyle = '#fbbf24';
          gfx.font = 'bold 13px system-ui';
          gfx.textAlign = 'center';
          gfx.fillText('MOTH', mothX, mothY + 30);

          // Direction arrow
          if (mothSpeed !== 0) {
            gfx.strokeStyle = mothSpeed < 0 ? '#60a5fa' : '#ef4444';
            gfx.lineWidth = 2;
            gfx.beginPath();
            var arrowDir = mothSpeed < 0 ? -1 : 1;
            gfx.moveTo(mothX - 15 * arrowDir, mothY - 25);
            gfx.lineTo(mothX + 20 * arrowDir, mothY - 25);
            gfx.lineTo(mothX + 15 * arrowDir, mothY - 30);
            gfx.moveTo(mothX + 20 * arrowDir, mothY - 25);
            gfx.lineTo(mothX + 15 * arrowDir, mothY - 20);
            gfx.stroke();
          }

          // Frequency info overlay
          gfx.fillStyle = 'rgba(0,0,0,0.6)';
          gfx.fillRect(10, H - 66, 250, 56);
          gfx.fillStyle = '#a5b4fc';
          gfx.font = '15px system-ui';
          gfx.textAlign = 'left';
          gfx.fillText('Call: ' + (dopplerFreq / 1000).toFixed(2) + ' kHz', 18, H - 44);
          var shFreq = Math.round(EchoModel.echoFrequency(dopplerFreq, 0, -mothSpeed));
          gfx.fillStyle = mothSpeed < 0 ? '#60a5fa' : mothSpeed > 0 ? '#f87171' : '#fb923c';
          gfx.fillText('Echo: ' + (shFreq / 1000).toFixed(2) + ' kHz', 18, H - 22);

          // Legend
          gfx.fillStyle = 'rgba(255,255,255,0.75)';
          gfx.font = '13px system-ui';
          gfx.textAlign = 'right';
          gfx.fillText(mothSpeed < 0 ? 'Echo squeezed: higher pitch' : mothSpeed > 0 ? 'Echo stretched: lower pitch' : 'No change in pitch', W - 10, H - 30);
          gfx.fillStyle = 'rgba(255,255,255,0.55)';
          gfx.font = '12px system-ui';
          gfx.fillText(reducedMotion.current ? 'Moth held still (reduced motion); the numbers use real speed.' : 'Moth motion sped up to show it; the numbers use real speed.', W - 10, H - 12);

          dopplerAnimRef.current = requestAnimationFrame(animate);
        }

        dopplerAnimRef.current = requestAnimationFrame(animate);
        return function() { running = false; if (dopplerAnimRef.current) cancelAnimationFrame(dopplerAnimRef.current); };
      }, [tab, mothSpeed, dopplerFreq]);


      // ═════════════════════════════════════════
      // TAB 4: BAT BIOLOGY & HABITAT
      // ═════════════════════════════════════════
      var selectedAnatomyPart = d.selectedAnatomyPart || null;
      var selectedSpecies = typeof d.selectedSpecies === 'number' ? d.selectedSpecies : null;
      var bioSection = d.bioSection || 'anatomy'; // 'anatomy' | 'species' | 'conservation'
      var anatomyCanvasRef = useRef(null);

      function renderBiologyTab() {
        var BIOLOGY_SECTION_IDS = ['anatomy', 'species', 'conservation'];
        var biologyTabKeyDown = function(e, index) {
          if (e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
          var nextIndex = -1;
          if (e.key === 'ArrowRight' || e.key === 'ArrowDown') nextIndex = (index + 1) % BIOLOGY_SECTION_IDS.length;
          else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') nextIndex = (index + BIOLOGY_SECTION_IDS.length - 1) % BIOLOGY_SECTION_IDS.length;
          else if (e.key === 'Home') nextIndex = 0;
          else if (e.key === 'End') nextIndex = BIOLOGY_SECTION_IDS.length - 1;
          if (nextIndex < 0) return;
          e.preventDefault();
          var tabs = e.currentTarget && e.currentTarget.parentNode
            ? e.currentTarget.parentNode.querySelectorAll('[role="tab"]')
            : [];
          var nextTab = tabs[nextIndex];
          if (nextTab) {
            nextTab.focus();
            nextTab.click();
          }
        };
        return h('div', { className: 'space-y-4' },
          // Sub-tabs
          h('div', { className: 'flex gap-2', role: 'tablist', 'aria-label': t('stem.echolocation.biology_sections', 'Biology sections') },
            [
              { id: 'anatomy', label: t('stem.echolocation.anatomy', 'Anatomy'), icon: '\uD83E\uDDA0' },
              { id: 'species', label: t('stem.echolocation.species_gallery', 'Species Gallery'), icon: '\uD83E\uDD87' },
              { id: 'conservation', label: t('stem.echolocation.conservation', 'Conservation'), icon: '\uD83C\uDF0D' }
            ].map(function(s, si) {
              var active = bioSection === s.id;
              return h('button', { type: 'button',
                key: s.id, id: 'echolocation-biology-tab-' + s.id, role: 'tab',
                'aria-selected': active ? 'true' : 'false', 'aria-controls': 'echolocation-biology-panel-' + s.id,
                tabIndex: active ? 0 : -1,
                'aria-label': s.label + ' section',
                onClick: function() { upd('bioSection', s.id); },
                onKeyDown: function(e) { biologyTabKeyDown(e, si); },
                className: 'flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all motion-reduce:transition-none ' +
                  (active ? 'bg-indigo-600 text-white shadow-md' : (isDark ? 'bg-indigo-900/40 text-indigo-300 hover:bg-indigo-800/50' : 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200'))
              }, h('span', { 'aria-hidden': 'true' }, s.icon), ' ', s.label);
            })
          ),

          h('div', { role: 'tabpanel', id: 'echolocation-biology-panel-' + bioSection,
            'aria-labelledby': 'echolocation-biology-tab-' + bioSection, tabIndex: 0 },
          // ANATOMY SECTION
          bioSection === 'anatomy' && h('div', { className: 'space-y-3' },
            h('div', { className: 'rounded-xl p-4 ' + (isDark ? 'bg-slate-800/60 border border-slate-700/50' : 'bg-white border border-slate-400') },
              h('div', { className: 'text-sm font-bold mb-3 ' + (isDark ? 'text-indigo-300' : 'text-indigo-700') }, t('stem.echolocation.bat_anatomy_click_a_part_to_learn_more', '\uD83E\uDDA0 Bat Anatomy \u2014 Click a part to learn more')),
              h('canvas', {
                ref: anatomyCanvasRef,
                width: 500,
                height: 300,
                role: 'img',
                'aria-label': t('stem.echolocation.interactive_bat_anatomy_diagram_click_', 'Interactive bat anatomy diagram. Click or use keyboard to select wing, ear, nose, thumb claw, tail membrane, or larynx.'),
                tabIndex: 0,
                onClick: function(e) {
                  var rect = e.target.getBoundingClientRect();
                  if (!rect || !(rect.width > 0) || !(rect.height > 0)) return;
                  var scaleX = 500 / rect.width;
                  var scaleY = 300 / rect.height;
                  var mx = (e.clientX - rect.left) * scaleX;
                  var my = (e.clientY - rect.top) * scaleY;
                  var found = null;
                  BAT_ANATOMY.forEach(function(part) {
                    if (pointInRect(mx, my, part.hitBox.x, part.hitBox.y, part.hitBox.w, part.hitBox.h)) {
                      found = part.id;
                    }
                  });
                  upd('selectedAnatomyPart', found);
                  if (found) srAnnounce(__alloFill(__alloT('stem.echolocation.sr_selected', 'Selected: {value1}'), { value1: (BAT_ANATOMY.find(function(p) { return p.id === found; }) || {}).label }));
                },
                onKeyDown: function(e) {
                  if (e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
                  var ids = BAT_ANATOMY.map(function(p) { return p.id; });
                  var curIdx = selectedAnatomyPart ? ids.indexOf(selectedAnatomyPart) : -1;
                  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                    e.preventDefault();
                    var nextIdx = (curIdx + 1) % ids.length;
                    upd('selectedAnatomyPart', ids[nextIdx]);
                    srAnnounce(__alloFill(__alloT('stem.echolocation.sr_selected', 'Selected: {value1}'), { value1: BAT_ANATOMY[nextIdx].label }));
                  }
                  if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                    e.preventDefault();
                    var prevIdx = (curIdx - 1 + ids.length) % ids.length;
                    upd('selectedAnatomyPart', ids[prevIdx]);
                    srAnnounce(__alloFill(__alloT('stem.echolocation.sr_selected', 'Selected: {value1}'), { value1: BAT_ANATOMY[prevIdx].label }));
                  }
                },
                style: { width: '100%', maxWidth: '500px', height: 'auto', borderRadius: '8px', display: 'block', background: isDark ? '#0f172a' : '#f1f5f9', cursor: 'pointer' }
              }),
              // Part details
              selectedAnatomyPart && (function() {
                var part = BAT_ANATOMY.find(function(p) { return p.id === selectedAnatomyPart; });
                if (!part) return null;
                return h('div', { className: 'mt-3 p-3 rounded-lg border-l-4', style: { borderLeftColor: part.color, background: isDark ? 'rgba(30,41,59,0.6)' : 'rgba(241,245,249,0.8)' } },
                  h('div', { className: 'text-xs font-bold mb-1', style: { color: part.color } }, part.label),
                  h('p', { className: 'text-[0.6875rem] mb-2 ' + (isDark ? 'text-slate-300' : 'text-slate-600') }, part.what),
                  h('div', { className: 'p-2 rounded ' + (isDark ? 'bg-indigo-900/30' : 'bg-indigo-50') },
                    h('div', { className: 'text-[0.6875rem] font-bold ' + (isDark ? 'text-indigo-300' : 'text-indigo-700') }, t('stem.echolocation.fun_fact', '\uD83E\uDD13 Fun Fact')),
                    h('p', { className: 'text-[0.6875rem] ' + (isDark ? 'text-indigo-200' : 'text-indigo-800') }, part.funFact)),
                  h('div', { className: 'p-2 rounded mt-1 ' + (isDark ? 'bg-slate-700/40' : 'bg-slate-100') },
                    h('div', { className: 'text-[0.6875rem] font-bold ' + (isDark ? 'text-cyan-300' : 'text-cyan-700') }, t('stem.echolocation.physics', '\u2699\uFE0F Physics')),
                    h('p', { className: 'text-[0.6875rem] ' + (isDark ? 'text-slate-300' : 'text-slate-600') }, part.physics))
                );
              })(),
              !selectedAnatomyPart && h('div', { className: 'mt-2 text-[0.6875rem] italic text-center ' + (isDark ? 'text-slate-200' : 'text-slate-600') },
                t('stem.echolocation.click_or_tap_a_part_of_the_bat_to_expl', 'Click or tap a part of the bat to explore it. Use arrow keys for keyboard navigation.'))
            ),

            // Bat vs Bird Flight Comparison
            h('div', { className: 'rounded-xl p-4 ' + (isDark ? 'bg-slate-800/60 border border-slate-700/50' : 'bg-white border border-slate-400') },
              h('div', { className: 'text-sm font-bold mb-3 ' + (isDark ? 'text-indigo-300' : 'text-indigo-700') }, t('stem.echolocation.vs_bat_wings_vs_bird_wings', '\uD83E\uDD87 vs \uD83D\uDC26 Bat Wings vs Bird Wings')),
              h('p', { className: 'text-[0.6875rem] mb-3 ' + (isDark ? 'text-slate-200' : 'text-slate-600') },
                t('stem.echolocation.both_bats_and_birds_fly_but_their_wing', 'Both bats and birds fly, but their wings evolved completely independently. The differences reveal how evolution solves the same problem in different ways:')),
              h('div', { className: 'grid grid-cols-2 gap-3' },
                h('div', { className: 'p-3 rounded-lg ' + (isDark ? 'bg-indigo-900/30 border border-indigo-800/30' : 'bg-indigo-50 border border-indigo-200') },
                  h('div', { className: 'text-center mb-2' },
                    h('span', { className: 'text-2xl' }, '\uD83E\uDD87'),
                    h('div', { className: 'text-xs font-bold ' + (isDark ? 'text-indigo-200' : 'text-indigo-800') }, t('stem.echolocation.bat_wing', 'Bat Wing'))),
                  h('div', { className: 'space-y-1 text-[0.6875rem] ' + (isDark ? 'text-slate-200' : 'text-slate-600') },
                    h('p', null, t('stem.echolocation.membrane_stretched_between_elongated_f', '\u2022 Membrane stretched between elongated FINGER bones')),
                    h('p', null, t('stem.echolocation.can_change_wing_shape_dramatically_hig', '\u2022 Can change wing shape dramatically (high maneuverability)')),
                    // Source audit 2026-11-23: "less lift per area", wing-loading ranges and "tighter turns than any bird"
                    // had no source (bats get up to 40% extra lift from a leading-edge vortex: Muijres et al. 2008,
                    // Science 319:1250). Tendon lock: Quinn & Baumel 1993.
                    h('p', null, t('stem.echolocation.bat_wing_leading_edge_vortex_v2', '\u2022 Thin and flexible \u2014 at slow speeds a swirl of air on the front edge gives extra lift')),
                    h('p', null, t('stem.echolocation.bats_hang_tendon_lock_v2', '\u2022 Wings fold up at rest; most bats rest hanging upside down')),
                    h('p', null, t('stem.echolocation.excellent_for_slow_agile_flight_and_ho', '\u2022 Excellent for slow, agile flight and hovering')))),
                h('div', { className: 'p-3 rounded-lg ' + (isDark ? 'bg-amber-900/30 border border-amber-800/30' : 'bg-amber-50 border border-amber-200') },
                  h('div', { className: 'text-center mb-2' },
                    h('span', { className: 'text-2xl' }, '\uD83D\uDC26'),
                    h('div', { className: 'text-xs font-bold ' + (isDark ? 'text-amber-200' : 'text-amber-800') }, t('stem.echolocation.bird_wing', 'Bird Wing'))),
                  h('div', { className: 'space-y-1 text-[0.6875rem] ' + (isDark ? 'text-slate-200' : 'text-slate-600') },
                    h('p', null, t('stem.echolocation.feathers_arm_and_hand_bones_v2', '\u2022 Feathers attached to ARM and HAND bones (some hand bones are fused)')),
                    h('p', null, t('stem.echolocation.more_rigid_shape_better_for_sustained_', '\u2022 More rigid shape \u2014 better for sustained flight')),
                    h('p', null, t('stem.echolocation.can_fold_flat_against_body_birds_can_p', '\u2022 Can fold flat against body \u2014 birds can perch and walk')),
                    h('p', null, t('stem.echolocation.excellent_for_fast_efficient_long_dist', '\u2022 Excellent for fast, efficient long-distance flight')),
                    h('p', null, t('stem.echolocation.better_at_soaring_and_gliding', '\u2022 Better at soaring and gliding'))))
              ),
              h('div', { className: 'mt-2 text-[0.6875rem] text-center ' + (isDark ? 'text-indigo-400' : 'text-indigo-600') },
                t('stem.echolocation.key_insight_bat_wings_hands_v2', 'Key insight: Bat wings are essentially hands with webbing. Bats can bend their long fingers to change the wing\'s shape, which helps them twist and turn to catch insects in mid-air.'))
            ),

            // Bat Senses Beyond Sonar
            h('div', { className: 'rounded-xl p-4 ' + (isDark ? 'bg-slate-800/60 border border-slate-700/50' : 'bg-white border border-slate-400') },
              h('div', { className: 'text-sm font-bold mb-3 ' + (isDark ? 'text-indigo-300' : 'text-indigo-700') }, t('stem.echolocation.beyond_echolocation_bat_superpowers', '\uD83D\uDC40 Beyond Echolocation \u2014 Bat Superpowers')),
              h('div', { className: 'grid grid-cols-1 sm:grid-cols-2 gap-3' },
                [
                  // Source audit 2026-11-23: sunset-calibrated magnetic compass, field shifted with coils (not magnets on
                  // heads): Holland et al. 2006 Nature 444:702; Holland et al. 2010 PNAS 107:6941. Heat pits ~20 cm:
                  // Gracheva et al. 2011 Nature. The nectar-smelling claim had no source and was removed.
                  { icon: '\uD83D\uDC41\uFE0F', title: t('stem.echolocation.vision', 'Vision'), desc: t('stem.echolocation.all_bats_can_see_sunset_compass_v2', 'Despite the myth, all bats can see. Fruit bats have large eyes that work well in dim light. Some echolocating bats use the sunset to set their inner compass before flying home.') },
                  { icon: '\uD83E\uDDED', title: t('stem.echolocation.magnetic_sense', 'Magnetic Sense'), desc: t('stem.echolocation.bats_magnetic_compass_coils_v2', 'Some bats can sense Earth\'s magnetic field and use it as a compass. Scientists shifted the magnetic field around big brown bats at sunset, and the bats then flew off in the wrong direction!') },
                  { icon: '\uD83C\uDF21\uFE0F', title: t('stem.echolocation.heat_detection', 'Heat Detection'), desc: t('stem.echolocation.vampire_heat_pits_20cm_v2', 'Vampire bats have heat-sensing pits around their nose that can sense a warm animal from about 20 cm (8 inches) away. Pit vipers evolved a similar heat sense on their own!') },
                  { icon: '\uD83D\uDC43', title: t('stem.echolocation.smell_2', 'Smell'), desc: t('stem.echolocation.fruit_bats_smell_ripe_fruit_v2', 'Fruit bats use their sense of smell to help find ripe fruit.') }
                ].map(function(sense, si) {
                  return h('div', { key: si, className: 'p-3 rounded-lg ' + (isDark ? 'bg-slate-700/40 border border-slate-600/30' : 'bg-slate-50 border border-slate-400') },
                    h('div', { className: 'flex items-center gap-2 mb-1' },
                      h('span', { className: 'text-lg' }, sense.icon),
                      h('span', { className: 'text-xs font-bold ' + (isDark ? 'text-indigo-200' : 'text-indigo-800') }, sense.title)),
                    h('p', { className: 'text-[0.6875rem] ' + (isDark ? 'text-slate-200' : 'text-slate-600') }, sense.desc));
                })
              )
            )
          ),

            // Bat Diet Diversity
            h('div', { className: 'rounded-xl p-4 ' + (isDark ? 'bg-slate-800/60 border border-slate-700/50' : 'bg-white border border-slate-400') },
              h('div', { className: 'text-sm font-bold mb-3 ' + (isDark ? 'text-indigo-300' : 'text-indigo-700') }, t('stem.echolocation.bat_diet_diversity_not_just_bugs_and_f', '\uD83C\uDF7D\uFE0F Bat Diet Diversity \u2014 Not Just Bugs and Fruit!')),
              h('p', { className: 'text-[0.6875rem] mb-3 ' + (isDark ? 'text-slate-200' : 'text-slate-600') },
                t('stem.echolocation.with_over_1_400_species_bats_have_evol', 'With over 1,400 species, bats have evolved an incredible range of diets. The two playable species in the simulator represent the two largest dietary groups, but bats eat much more:')),
              h('div', { className: 'grid grid-cols-2 sm:grid-cols-3 gap-2' },
                [
                  // Source audit 2026-11-23: ~70% insect-eaters (National Geographic); Bracken Cave colony eats 100+ tons
                  // a night (TPWD); bats pollinate ~528 plant species (Fleming et al. 2009, Ann Bot). The 15% and 5%
                  // shares and "apex predator" had no source and were removed.
                  { icon: '\uD83E\uDD9F', diet: 'Insectivore (70%)', desc: t('stem.echolocation.most_bat_species_eat_insects_a_single_', 'Most bat species eat insects. A single colony can consume tons of agricultural pests nightly.'), color: isDark ? 'bg-amber-900/30' : 'bg-amber-50' },
                  { icon: '\uD83C\uDF4C', diet: 'Frugivore', desc: t('stem.echolocation.fruit_bats_disperse_seeds_and_pollinat', 'Fruit bats disperse seeds and pollinate hundreds of plant species across tropical regions.'), color: isDark ? 'bg-emerald-900/30' : 'bg-emerald-50' },
                  { icon: '\uD83C\uDF3A', diet: 'Nectarivore', desc: t('stem.echolocation.nectar_feeding_bats_have_long_tongues_', 'Nectar-feeding bats have long tongues and pollinate night-blooming flowers including agave and cactus.'), color: isDark ? 'bg-pink-900/30' : 'bg-pink-50' },
                  { icon: '\uD83D\uDC1F', diet: 'Piscivore (rare)', desc: t('stem.echolocation.fishing_bats_skim_water_surfaces_using', 'Fishing bats skim water surfaces using echolocation to detect fish fins breaking the surface.'), color: isDark ? 'bg-blue-900/30' : 'bg-blue-50' },
                  { icon: '\uD83E\uDD87', diet: 'Carnivore (rare)', desc: t('stem.echolocation.some_large_bats_prey_on_frogs_v2', 'Some large bats prey on frogs, lizards, birds, and even other bats!'), color: isDark ? 'bg-red-900/30' : 'bg-red-50' },
                  { icon: '\uD83E\uDE78', diet: 'Sanguivore (3 spp)', desc: t('stem.echolocation.only_3_species_of_vampire_bats_exist_t', 'Only 3 species of vampire bats exist. They lap blood from cattle/birds using anticoagulant saliva.'), color: isDark ? 'bg-purple-900/30' : 'bg-purple-50' }
                ].map(function(d2, di) {
                  return h('div', { key: di, className: 'p-2 rounded-lg ' + d2.color },
                    h('div', { className: 'flex items-center gap-1 mb-1' },
                      h('span', null, d2.icon),
                      h('span', { className: 'text-[0.6875rem] font-bold ' + (isDark ? 'text-slate-200' : 'text-slate-800') }, d2.diet)),
                    h('p', { className: 'text-[0.6875rem] ' + (isDark ? 'text-slate-200' : 'text-slate-600') }, d2.desc));
                })
              ),
              h('div', { className: 'mt-2 text-[0.6875rem] italic ' + (isDark ? 'text-indigo-400' : 'text-indigo-600') },
                // Source audit 2026-11-23: about 1 in 5 mammal species is a bat (USGS; CMS fact sheet: 1,487 species, 20%).
                t('stem.echolocation.bat_diets_one_in_five_mammals_v2', 'The diversity of bat diets reflects their evolutionary success. About 1 in 5 mammal species is a bat \u2014 second only to rodents. Every continent except Antarctica has bats.'))
            ),

            // Echolocation Evolution Timeline
            h('div', { className: 'rounded-xl p-4 ' + (isDark ? 'bg-slate-800/60 border border-slate-700/50' : 'bg-white border border-slate-400') },
              h('div', { className: 'text-sm font-bold mb-3 ' + (isDark ? 'text-indigo-300' : 'text-indigo-700') }, t('stem.echolocation.evolution_of_echolocation_timeline', '\u23F0 Evolution of Echolocation \u2014 Timeline')),
              h('div', { className: 'space-y-2' },
                // Source audit 2026-11-23: Simmons et al. 2008 Nature 451 (Onychonycteris ~52 MYA, most primitive
                // bat known, flew but likely could not echolocate; Icaronycteris ~52.5 MYA could). The 65, 50, 40 and
                // 26 MYA entries and "~85%" had no source and were removed.
                [
                  { mya: '52.5 MYA', event: 'Icaronycteris \u2014 an early bat whose ears show it could already echolocate', color: '#8b5cf6' },
                  { mya: '52 MYA', event: 'Onychonycteris finneyi \u2014 the most primitive bat known. It could fly but probably could not echolocate!', color: '#a855f7' },
                  { mya: 'Present', event: '1,400+ bat species worldwide. Most echolocate; most fruit bats do not', color: '#f59e0b' }
                ].map(function(ev, ei, evs) {
                  return h('div', { key: ei, className: 'flex gap-3 items-start' },
                    h('div', { className: 'flex-shrink-0 w-16 text-right' },
                      h('span', { className: 'text-[0.6875rem] font-bold', style: { color: (isDark ? { '#6366f1': '#a5b4fc', '#8b5cf6': '#c4b5fd', '#a855f7': '#d8b4fe' } : { '#6366f1': '#4338ca', '#8b5cf6': '#6d28d9', '#a855f7': '#7e22ce', '#c084fc': '#7e22ce', '#22c55e': '#15803d', '#10b981': '#047857', '#f59e0b': '#b45309' })[ev.color] || ev.color } }, ev.mya)),
                    h('div', { className: 'flex-shrink-0 w-3 flex flex-col items-center' },
                      h('div', { style: { width: '8px', height: '8px', borderRadius: '50%', background: ev.color } }),
                      ei < evs.length - 1 ? h('div', { style: { width: '2px', height: '16px', background: isDark ? '#334155' : '#e2e8f0' } }) : null),
                    h('p', { className: 'text-[0.6875rem] ' + (isDark ? 'text-slate-200' : 'text-slate-600') }, ev.event)
                  );
                })
              ),
              h('div', { className: 'mt-2 text-[0.6875rem] italic ' + (isDark ? 'text-indigo-400' : 'text-indigo-600') },
                t('stem.echolocation.key_debate_did_bats_evolve_flight_firs', 'Key debate: Did bats evolve flight first, then echolocation? Or echolocation first, then flight? The Onychonycteris fossil suggests flight came first \u2014 but the question remains open.'))
                // KEEP: Simmons et al. 2008 argued flight first; Veselka et al. 2010 (Nature) disputed it.
            )
          ,

          // SPECIES GALLERY
          bioSection === 'species' && h('div', { className: 'space-y-3' },
            h('div', { className: 'text-sm font-bold ' + (isDark ? 'text-indigo-300' : 'text-indigo-700') }, t('stem.echolocation.bat_species_gallery', '\uD83E\uDD87 Bat Species Gallery')),
            h('div', { className: 'grid grid-cols-1 sm:grid-cols-2 gap-3' },
              BAT_SPECIES.map(function(sp, si) {
                var expanded = selectedSpecies === si;
                return h('div', {
                  key: si,
                  className: 'rounded-lg p-3 cursor-pointer transition-all motion-reduce:transition-none ' +
                    (expanded
                      ? (isDark ? 'bg-indigo-900/50 border-2 border-indigo-500 ring-2 ring-indigo-400/30' : 'bg-indigo-50 border-2 border-indigo-400')
                      : (isDark ? 'bg-slate-800/60 border border-slate-700/50 hover:border-indigo-600' : 'transition-colors motion-reduce:transition-none bg-white border border-slate-400 hover:border-indigo-300')),
                  role: 'button',
                  tabIndex: 0,
                  'aria-label': sp.name + (expanded ? ', expanded' : ', click to expand'),
                  'aria-expanded': expanded ? 'true' : 'false',
                  onClick: function() { upd('selectedSpecies', expanded ? null : si); },
                  onKeyDown: function(e) { if (e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); upd('selectedSpecies', expanded ? null : si); } }
                },
                  h('div', { className: 'flex items-center gap-2 mb-1' },
                    h('span', { className: 'text-2xl' }, sp.emoji),
                    h('div', null,
                      h('div', { className: 'text-xs font-bold ' + (isDark ? 'text-indigo-200' : 'text-indigo-800') }, sp.name),
                      h('div', { className: 'text-[0.6875rem] ' + (isDark ? 'text-slate-200' : 'text-slate-600') }, sp.region))),
                  expanded && h('div', { className: 'space-y-1 mt-2' },
                    h('div', { className: 'text-[0.6875rem] ' + (isDark ? 'text-slate-300' : 'text-slate-600') },
                      h('strong', null, 'Size: '), sp.size, ' | ',
                      h('strong', null, 'Diet: '), sp.diet),
                    h('div', { className: 'text-[0.6875rem] ' + (isDark ? 'text-slate-300' : 'text-slate-600') },
                      h('strong', null, 'Echolocation: '), sp.echolocation),
                    h('div', { className: 'text-[0.6875rem] ' + (isDark ? 'text-slate-300' : 'text-slate-600') },
                      h('strong', null, 'Habitat: '), sp.habitat),
                    h('div', { className: 'p-2 rounded mt-1 ' + (isDark ? 'bg-indigo-900/30' : 'bg-indigo-50') },
                      h('div', { className: 'text-[0.6875rem] font-bold ' + (isDark ? 'text-indigo-300' : 'text-indigo-700') }, t('stem.echolocation.fun_fact_2', '\uD83E\uDD13 Fun Fact')),
                      h('p', { className: 'text-[0.6875rem] ' + (isDark ? 'text-indigo-200' : 'text-indigo-800') }, sp.funFact)),
                    h('div', { className: 'p-2 rounded mt-1 ' + (isDark ? 'bg-amber-900/30' : 'bg-amber-50') },
                      h('div', { className: 'text-[0.6875rem] font-bold ' + (isDark ? 'text-amber-300' : 'text-amber-700') }, t('stem.echolocation.conservation_2', '\u26A0\uFE0F Conservation')),
                      h('p', { className: 'text-[0.6875rem] ' + (isDark ? 'text-amber-200' : 'text-amber-800') }, sp.conservation))
                  )
                );
              })
            )
          ),

          // CONSERVATION SECTION
          bioSection === 'conservation' && h('div', { className: 'space-y-3' },
            // White-nose syndrome
            h('div', { className: 'rounded-xl p-4 ' + (isDark ? 'bg-red-900/30 border border-red-800/40' : 'bg-red-50 border border-red-200') },
              h('div', { className: 'flex items-center gap-2 mb-2' },
                h('span', { className: 'text-xl' }, '\uD83E\uDDA0'),
                h('span', { className: 'text-sm font-bold ' + (isDark ? 'text-red-300' : 'text-red-800') }, t('stem.echolocation.white_nose_syndrome', 'White-Nose Syndrome'))),
              h('p', { className: 'text-[0.6875rem] ' + (isDark ? 'text-red-200' : 'text-red-700') },
                // Source audit 2026-11-23: first seen in New York in 2006 and confirmed in 41 states as of Dec 2025 (USGS
                // "White-Nose Syndrome and Bat Health: 2025 Year in Review"; was "37+"); >90% declines in three species
                // (Cheng et al. 2021, Conserv Biol 35:1586).
                t('stem.echolocation.white_nose_syndrome_starve_v2', 'White-nose syndrome (WNS) is caused by the fungus Pseudogymnoascus destructans. It grows on the skin of hibernating bats, irritating them and causing them to wake up again and again during winter. Each time they wake, they burn precious fat. Many infected bats starve before spring.')),
              h('div', { className: 'mt-2 grid grid-cols-3 gap-2 text-center' },
                h('div', { className: 'p-2 rounded ' + (isDark ? 'bg-red-900/40' : 'bg-red-100') },
                  h('div', { className: 'text-lg font-black ' + (isDark ? 'text-red-300' : 'text-red-700') }, '2006'),
                  h('div', { className: 'text-[0.6875rem] ' + (isDark ? 'text-red-400' : 'text-red-600') }, t('stem.echolocation.first_detected_in_ny', 'First detected in NY'))),
                h('div', { className: 'p-2 rounded ' + (isDark ? 'bg-red-900/40' : 'bg-red-100') },
                  h('div', { className: 'text-lg font-black ' + (isDark ? 'text-red-300' : 'text-red-700') }, '90%'),
                  h('div', { className: 'text-[0.6875rem] ' + (isDark ? 'text-red-400' : 'text-red-600') }, t('stem.echolocation.population_decline_in_some_species', 'Population decline in some species'))),
                h('div', { className: 'p-2 rounded ' + (isDark ? 'bg-red-900/40' : 'bg-red-100') },
                  h('div', { className: 'text-lg font-black ' + (isDark ? 'text-red-300' : 'text-red-700') }, '41'),
                  h('div', { className: 'text-[0.6875rem] ' + (isDark ? 'text-red-400' : 'text-red-600') }, t('stem.echolocation.us_states_affected_2025_v2', 'US states affected (as of 2025)')))
              )
            ),
            // Wind turbines
            h('div', { className: 'rounded-xl p-4 ' + (isDark ? 'bg-amber-900/30 border border-amber-800/40' : 'bg-amber-50 border border-amber-200') },
              h('div', { className: 'flex items-center gap-2 mb-2' },
                h('span', { className: 'text-xl' }, '\uD83C\uDF2C\uFE0F'),
                h('span', { className: 'text-sm font-bold ' + (isDark ? 'text-amber-300' : 'text-amber-800') }, t('stem.echolocation.wind_turbines_title_v2', 'Wind Turbines'))),
              h('p', { className: 'text-[0.6875rem] ' + (isDark ? 'text-amber-200' : 'text-amber-700') },
                // Source audit 2026-11-23: most turbine deaths are blade strikes (Rollins et al. 2012, Vet Pathol;
                // NREL); barotrauma (Baerwald et al. 2008) is possible but less common. Migratory tree bats are ~78% of
                // fatalities and most die on low-wind nights; raising cut-in speed cut deaths 44-93% (Arnett et al. 2011).
                t('stem.echolocation.wind_turbines_blade_strikes_v2', 'Wind turbines kill many bats. Most are hit by the spinning blades; a few may also be hurt by the sudden drop in air pressure near the blades. Migrating tree bats like the hoary bat are most at risk. Keeping blades still on low-wind nights, when bats fly most, saves many bats.'))
            ),
            // What you can do
            h('div', { className: 'rounded-xl p-4 ' + (isDark ? 'bg-emerald-900/30 border border-emerald-800/40' : 'bg-emerald-50 border border-emerald-200') },
              h('div', { className: 'flex items-center gap-2 mb-2' },
                h('span', { className: 'text-xl' }, '\u2764\uFE0F'),
                h('span', { className: 'text-sm font-bold ' + (isDark ? 'text-emerald-300' : 'text-emerald-800') }, t('stem.echolocation.what_you_can_do', 'What YOU Can Do'))),
              h('div', { className: 'grid grid-cols-1 sm:grid-cols-2 gap-2' },
                [
                  { icon: '\uD83C\uDFE0', title: t('stem.echolocation.build_a_bat_box', 'Build a bat box'), desc: t('stem.echolocation.provide_roosting_habitat_sunny_v2', 'Provide roosting habitat. Mount bat houses at least 10 feet high in a spot that gets plenty of sun.') },
                  { icon: '\uD83C\uDF19', title: t('stem.echolocation.reduce_light_pollution', 'Reduce light pollution'), desc: t('stem.echolocation.turn_off_unnecessary_outdoor_lights_li', 'Turn off unnecessary outdoor lights. Light pollution disrupts bat foraging and insect availability.') },
                  { icon: '\uD83D\uDEAB', title: t('stem.echolocation.avoid_disturbing_caves', 'Avoid disturbing caves'), desc: t('stem.echolocation.never_enter_caves_where_bats_hibernate', 'Never enter caves where bats hibernate. Human visits during winter can be fatal to hibernating bats.') },
                  { icon: '\uD83D\uDCB0', title: t('stem.echolocation.support_conservation', 'Support conservation'), desc: t('stem.echolocation.donate_to_bat_conservation_internation', 'Donate to Bat Conservation International (BCI) or your state wildlife agency\'s bat programs.') }
                ].map(function(item, i) {
                  return h('div', { key: i, className: 'p-2 rounded-lg ' + (isDark ? 'bg-emerald-900/30' : 'bg-emerald-100') },
                    h('div', { className: 'flex items-center gap-1 mb-1' },
                      h('span', null, item.icon),
                      h('span', { className: 'text-[0.6875rem] font-bold ' + (isDark ? 'text-emerald-200' : 'text-emerald-800') }, item.title)),
                    h('p', { className: 'text-[0.6875rem] ' + (isDark ? 'text-emerald-300' : 'text-emerald-700') }, item.desc));
                })
              )
            ),
            // Habitat loss
            h('div', { className: 'rounded-xl p-4 ' + (isDark ? 'bg-slate-800/60 border border-slate-700/50' : 'bg-white border border-slate-400') },
              h('div', { className: 'flex items-center gap-2 mb-2' },
                h('span', { className: 'text-xl' }, '\uD83C\uDFD7\uFE0F'),
                h('span', { className: 'text-sm font-bold ' + (isDark ? 'text-slate-300' : 'text-slate-800') }, t('stem.echolocation.habitat_loss', 'Habitat Loss'))),
              h('p', { className: 'text-[0.6875rem] ' + (isDark ? 'text-slate-200' : 'text-slate-600') },
                t('stem.echolocation.deforestation_cave_commercialization_b', 'Deforestation, cave commercialization, building demolition, and land development destroy bat roosting sites. Many bat species need specific conditions: caves with stable temperatures for hibernation, dead trees with loose bark for summer roosting, and dark areas near water for foraging. When we remove these, bats have nowhere to go.')),
              h('div', { className: 'grid grid-cols-3 gap-2 mt-2 text-center' },
                h('div', { className: 'p-2 rounded ' + (isDark ? 'bg-slate-700/40' : 'bg-slate-100') },
                  h('div', { className: 'text-lg font-black ' + (isDark ? 'text-slate-300' : 'text-slate-700') }, '1,400+'),
                  h('div', { className: 'text-[0.6875rem] ' + (isDark ? 'text-slate-200' : 'text-slate-600') }, t('stem.echolocation.bat_species_worldwide', 'bat species worldwide'))),
                h('div', { className: 'p-2 rounded ' + (isDark ? 'bg-slate-700/40' : 'bg-slate-100') },
                  h('div', { className: 'text-lg font-black ' + (isDark ? 'text-amber-300' : 'text-amber-700') }, '1 in 3+'),
                  // Source audit 2026-11-23: "over a third" of IUCN-assessed bat species are threatened or data deficient
                  // (Frick, Kingston & Flanders 2020, Ann NY Acad Sci); "~25% threatened" had no source. $22.9B/yr to US
                  // agriculture, range $3.7-53B (Boyles et al. 2011, Science 332:41).
                  h('div', { className: 'text-[0.6875rem] ' + (isDark ? 'text-slate-200' : 'text-slate-600') }, t('stem.echolocation.threatened_or_data_deficient_v2', 'species threatened, or too little known to tell (IUCN)'))),
                h('div', { className: 'p-2 rounded ' + (isDark ? 'bg-slate-700/40' : 'bg-slate-100') },
                  h('div', { className: 'text-lg font-black ' + (isDark ? 'text-emerald-300' : 'text-emerald-700') }, '$23B'),
                  h('div', { className: 'text-[0.6875rem] ' + (isDark ? 'text-slate-200' : 'text-slate-600') }, t('stem.echolocation.us_farm_pest_control_estimate_v2', 'estimated yearly value of pest control to US farms')))
              )
            ),
            // Bat myths busted
            h('div', { className: 'rounded-xl p-4 ' + (isDark ? 'bg-purple-900/30 border border-purple-800/40' : 'bg-purple-50 border border-purple-200') },
              h('div', { className: 'flex items-center gap-2 mb-2' },
                h('span', { className: 'text-xl' }, '\u274C'),
                h('span', { className: 'text-sm font-bold ' + (isDark ? 'text-purple-300' : 'text-purple-800') }, t('stem.echolocation.bat_myths_busted', 'Bat Myths \u2014 Busted!'))),
              h('div', { className: 'space-y-2' },
                [
                  { myth: 'Bats are blind', truth: 'All bats can see! Many fruit bats have excellent vision. Echolocating bats use BOTH vision and sonar. The phrase "blind as a bat" is completely wrong.' },
                  // Source audit 2026-11-23: wires as thin as a hair (Sandig et al. 2014 review). Rabies: CDC -- under 1%
                  // of bats are infected, but bats caused 35 of 42 US-acquired human cases 2000-2024 (MMWR 75(2)); the old
                  // "<0.5%" and "more likely from a dog or raccoon" were wrong for the US. Relatives: USGS (horses, dogs,
                  // cats). Blood meal 15-30 mL (Lab Animal 2013; NatGeo) = about 1-2 tablespoons, not "a tablespoon".
                  { myth: 'Bats get tangled in your hair', truth: 'Bats have incredibly precise sonar and maneuverability. In lab tests, some bats found wires about as thin as a human hair. They have zero interest in your head \u2014 they\'re swooping after the insects near you!' },
                  { myth: 'All bats carry rabies', truth: 'Fewer than 1 in 100 wild bats has rabies. But in the US, most people who catch rabies got it from a bat. So never touch a bat with bare hands \u2014 a bat on the ground may be sick. Tell an adult.' },
                  { myth: 'Bats are flying mice', truth: 'Bats are NOT rodents. They\'re in their own order (Chiroptera). Genetically, bats are more closely related to dogs and horses than to mice!' },
                  { myth: 'Vampire bats suck blood from humans', truth: 'Vampire bats lap (not suck) small amounts of blood, mostly from cattle, horses and birds, using saliva that keeps blood from clotting. They rarely bite humans, and a meal is small \u2014 about 1 to 2 tablespoons.' }
                ].map(function(item, i) {
                  return h('div', { key: i, className: 'p-2 rounded-lg ' + (isDark ? 'bg-purple-900/30' : 'bg-purple-100') },
                    h('div', { className: 'text-[0.6875rem] font-bold ' + (isDark ? 'text-red-400' : 'text-red-600') }, '\u274C Myth: "' + item.myth + '"'),
                    h('div', { className: 'text-[0.6875rem] ' + (isDark ? 'text-emerald-300' : 'text-emerald-700') }, '\u2705 Truth: ' + item.truth));
                })
              )
            ),
            // Ecosystem services
            h('div', { className: 'rounded-xl p-4 ' + (isDark ? 'bg-indigo-900/30 border border-indigo-800/40' : 'bg-indigo-50 border border-indigo-200') },
              h('div', { className: 'flex items-center gap-2 mb-2' },
                h('span', { className: 'text-xl' }, '\uD83C\uDF0D'),
                h('span', { className: 'text-sm font-bold ' + (isDark ? 'text-indigo-300' : 'text-indigo-800') }, t('stem.echolocation.why_bats_matter_ecosystem_services', 'Why Bats Matter \u2014 Ecosystem Services'))),
              h('div', { className: 'grid grid-cols-1 sm:grid-cols-2 gap-2' },
                [
                  // Source audit 2026-11-23: Whitaker's 150-bat colony estimate (NPS Shenandoah, Missouri Dept. of
                  // Conservation); $22.9B/yr (Boyles et al. 2011). ~528 bat-pollinated species (Fleming et al. 2009).
                  // Seed carry up to 75 km (Max Planck, straw-colored fruit bats); "thousands of seeds per bat per night"
                  // had no source. Desmoteplase (from vampire bat saliva) failed its stroke trials (DIAS-3/4).
                  { icon: '\uD83E\uDD9F', title: t('stem.echolocation.pest_control', 'Pest Control'), desc: t('stem.echolocation.colony_150_big_brown_boyles_v2', 'Scientists estimate a colony of 150 big brown bats eats enough cucumber beetles in one summer to prevent 33 million rootworm larvae. US bats may be worth about $23 billion a year to farmers.') },
                  { icon: '\uD83C\uDF3A', title: t('stem.echolocation.pollination', 'Pollination'), desc: t('stem.echolocation.bats_pollinate_528_species_v2', 'Bats pollinate more than 500 kinds of flowering plants, including agave, the plant used to make tequila.') },
                  { icon: '\uD83C\uDF31', title: t('stem.echolocation.seed_dispersal_2', 'Seed Dispersal'), desc: t('stem.echolocation.fruit_bats_carry_seeds_75km_v2', 'Fruit bats spread seeds across tropical forests, helping cleared land grow back. Some fruit bats carry seeds as far as 75 km from where they ate.') },
                  { icon: '\uD83E\uDDEA', title: t('stem.echolocation.medical_research', 'Medical Research'), desc: t('stem.echolocation.vampire_saliva_desmoteplase_v2', 'A clot-busting protein from vampire bat saliva was tested as a stroke medicine. Scientists also study how bats carry some viruses without getting sick. Bat sonar has inspired canes that help blind people find obstacles.') }
                ].map(function(item, i) {
                  return h('div', { key: i, className: 'p-2 rounded-lg ' + (isDark ? 'bg-indigo-900/30' : 'bg-indigo-100') },
                    h('div', { className: 'flex items-center gap-1 mb-1' },
                      h('span', null, item.icon),
                      h('span', { className: 'text-[0.6875rem] font-bold ' + (isDark ? 'text-indigo-200' : 'text-indigo-800') }, item.title)),
                    h('p', { className: 'text-[0.6875rem] ' + (isDark ? 'text-indigo-300' : 'text-indigo-700') }, item.desc));
                })
              )
            ),
            // Maine specific
            h('div', { className: 'rounded-xl p-3 ' + (isDark ? 'bg-indigo-900/30 border border-indigo-800/40' : 'bg-indigo-50 border border-indigo-200') },
              h('div', { className: 'text-xs font-bold ' + (isDark ? 'text-indigo-300' : 'text-indigo-700') }, t('stem.echolocation.maine_bat_facts', '\uD83C\uDDFA\uD83C\uDDF8 Maine Bat Facts')),
              h('p', { className: 'text-[0.6875rem] mt-1 ' + (isDark ? 'text-indigo-200' : 'text-indigo-800') },
                // Source audit 2026-11-23: 8 species and a 90% decline of little brown and northern long-eared bats (Maine
                // IFW blog "Checking in on Maine's Bats"); 5 cave bats + 3 tree bats (Maine IFW, Maine Audubon); northern
                // long-eared bat federally endangered (USFWS, 2022). The old text said "first 4" (the tri-colored bat is
                // also a cave bat) and repeated the unsourced "1,000 mosquitoes".
                t('stem.echolocation.maine_has_8_bat_species_v2', 'Maine has 8 bat species. White-nose syndrome has wiped out about 90% of some of them, like the little brown bat and the northern long-eared bat. Big brown bats and hoary bats can still be spotted in Maine. If you see a bat flying at dusk, count yourself lucky \u2014 it is out hunting night-flying insects!')),
              h('div', { className: 'mt-2 text-[0.6875rem] ' + (isDark ? 'text-indigo-200' : 'text-indigo-800') },
                h('strong', null, t('stem.echolocation.maine_s_8_bat_species', 'Maine\'s 8 bat species: ')),
                t('stem.echolocation.maine_bat_list_five_cave_v2', 'Little brown bat, Big brown bat, Northern long-eared bat (federally endangered), Eastern small-footed bat, Tri-colored bat, Silver-haired bat, Hoary bat, Red bat. The first 5 are cave bats that hibernate in caves and mines, so white-nose syndrome hits them. The last 3 are tree bats that fly south for the winter.'))
              ),

            // Bat Box Project
            h('div', { className: 'rounded-xl p-4 ' + (isDark ? 'bg-emerald-900/20 border border-emerald-800/30' : 'bg-emerald-50 border border-emerald-200') },
              h('div', { className: 'flex items-center gap-2 mb-2' },
                h('span', { className: 'text-xl' }, '\uD83D\uDD28'),
                h('span', { className: 'text-sm font-bold ' + (isDark ? 'text-emerald-300' : 'text-emerald-800') }, t('stem.echolocation.stem_project_build_a_bat_box', 'STEM Project: Build a Bat Box!'))),
              h('p', { className: 'text-[0.6875rem] mb-2 ' + (isDark ? 'text-emerald-200' : 'text-emerald-700') },
                t('stem.echolocation.help_local_bat_populations_by_building', 'Help local bat populations by building a roosting box. This is a great hands-on project that combines woodworking, biology, and environmental science.')),
              h('div', { className: 'grid grid-cols-1 sm:grid-cols-2 gap-2' },
                [
                  { step: 'Materials', detail: t('stem.echolocation.untreated_plywood_or_cedar_never_press', 'Untreated plywood or cedar (never pressure-treated \u2014 toxic to bats), wood screws, exterior caulk, dark exterior paint or stain') },
                  // Source audit 2026-11-23: BCI-based guides (Montana State Library "How to Build Bat Houses"; US FWS "How
                  // to build a bat box"; Bat Conservation International FAQ): at least 2 ft tall and 14 in wide, openings
                  // about 3/4 in, mount at least 10 ft (ideally 12-20 ft), 6+ hours of sun and more in cool climates;
                  // single chamber ~50 bats, multi-chamber 200+. The 3.5 in depth, months and 1-2 years had no source.
                  { step: 'Size', detail: t('stem.echolocation.bat_box_size_bci_v2', 'At least 24" tall and 14" wide. Narrow chambers about 3/4" wide. Rough or grooved inside surfaces so bats can grip.') },
                  { step: 'Placement', detail: t('stem.echolocation.bat_box_placement_bci_v2', 'Mount at least 10 feet high (12-20 feet is better) on a building or pole. It needs at least 6 hours of sun a day, and more in a cold place like Maine \u2014 bats need warmth. Near water is ideal.') },
                  { step: 'Timeline', detail: t('stem.echolocation.bat_box_timeline_v2', 'Put it up before bats return in spring. Bats may take a while to find a new box. Be patient!') }
                ].map(function(item, i) {
                  return h('div', { key: i, className: 'p-2 rounded-lg ' + (isDark ? 'bg-emerald-900/30' : 'bg-emerald-100') },
                    h('div', { className: 'text-[0.6875rem] font-bold ' + (isDark ? 'text-emerald-200' : 'text-emerald-800') }, item.step),
                    h('p', { className: 'text-[0.6875rem] ' + (isDark ? 'text-emerald-300' : 'text-emerald-700') }, item.detail));
                })
              ),
              h('div', { className: 'mt-2 text-[0.6875rem] italic ' + (isDark ? 'text-emerald-400' : 'text-emerald-700') },
                t('stem.echolocation.bat_box_capacity_bci_v2', 'A single-chamber bat box can hold about 50 bats, and bigger multi-chamber boxes can hold 200 or more. Those bats will eat lots of night-flying insects, including crop pests. Science + engineering + conservation = win!'))
            )
          )
          ));
      }

      // Anatomy canvas drawing
      useEffect(function() {
        if (tab !== 'biology' || bioSection !== 'anatomy') return;
        var canvas = anatomyCanvasRef.current;
        if (!canvas) return;
        var gfx = canvas.getContext('2d');
        if (!gfx) return;
        var W = canvas.width;
        var H = canvas.height;

        gfx.fillStyle = isDark ? '#0f172a' : '#f1f5f9';
        gfx.fillRect(0, 0, W, H);

        // Draw large bat (centered)
        var batCX = 220;
        var batCY = 150;
        drawBat(gfx, batCX, batCY, 60, 0.3, 1, isDark);

        // Labels with leader lines
        BAT_ANATOMY.forEach(function(part) {
          var hb = part.hitBox;
          var cx = hb.x + hb.w / 2;
          var cy = hb.y + hb.h / 2;

          // Highlight selected
          if (selectedAnatomyPart === part.id) {
            gfx.strokeStyle = part.color;
            gfx.lineWidth = 2;
            gfx.setLineDash([4, 3]);
            gfx.strokeRect(hb.x, hb.y, hb.w, hb.h);
            gfx.setLineDash([]);
            gfx.fillStyle = part.color + '20';
            gfx.fillRect(hb.x, hb.y, hb.w, hb.h);
          }

          // Leader line
          var labelX, labelY;
          if (part.id === 'wing') { labelX = 40; labelY = 80; }
          else if (part.id === 'ear') { labelX = 380; labelY = 30; }
          else if (part.id === 'nose') { labelX = 430; labelY = 80; }
          else if (part.id === 'thumb') { labelX = 20; labelY = 130; }
          else if (part.id === 'tail') { labelX = 100; labelY = 260; }
          else if (part.id === 'mouth') { labelX = 420; labelY = 160; }
          else { labelX = cx + 60; labelY = cy; }

          gfx.strokeStyle = part.color;
          gfx.lineWidth = 1;
          gfx.beginPath();
          gfx.moveTo(cx, cy);
          gfx.lineTo(labelX, labelY);
          gfx.stroke();

          // Dot at part
          gfx.fillStyle = part.color;
          gfx.beginPath();
          gfx.arc(cx, cy, 4, 0, Math.PI * 2);
          gfx.fill();

          // Label text
          gfx.fillStyle = part.color;
          gfx.font = 'bold 9px system-ui';
          gfx.textAlign = labelX < cx ? 'right' : 'left';
          var lines = part.label.split('(');
          gfx.fillText(lines[0].trim(), labelX + (labelX < cx ? -4 : 4), labelY - 2);
          if (lines[1]) {
            gfx.font = '8px system-ui';
            gfx.fillStyle = isDark ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.4)';
            gfx.fillText('(' + lines[1], labelX + (labelX < cx ? -4 : 4), labelY + 10);
          }
        });
      }, [tab, bioSection, selectedAnatomyPart, isDark]);


      // ═════════════════════════════════════════
      // TAB 5: ACOUSTIC ECOLOGY
      // ═════════════════════════════════════════
      var soundscapeCanvasRef = useRef(null);
      var soundscapeAnimRef = useRef(null);
      var activeSounds = d.activeSounds || { cricket: true, frog: true, owl: true, bat: true, whale: false, dolphin: false };
      var noiseLevel = typeof d.noiseLevel === 'number' ? d.noiseLevel : 0;
      var ecoSection = d.ecoSection || 'soundscape'; // 'soundscape' | 'bioacoustics' | 'soundmap'
      // Sound Map is AI-generated only: hidden when ctx hands no usable callGemini.
      if (ecoSection === 'soundmap' && !callGemini) ecoSection = 'soundscape';
      var soundmapPrompt = d.soundmapPrompt || '';
      var soundmapResult = d.soundmapResult || '';
      var soundmapLoading = d.soundmapLoading || false;

      function renderEcologyTab() {
        var ECOLOGY_SECTION_IDS = ['soundscape', 'bioacoustics', 'soundmap'];
        if (!callGemini) ECOLOGY_SECTION_IDS = ['soundscape', 'bioacoustics'];
        var ecologyTabKeyDown = function(e, index) {
          if (e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
          var nextIndex = -1;
          if (e.key === 'ArrowRight' || e.key === 'ArrowDown') nextIndex = (index + 1) % ECOLOGY_SECTION_IDS.length;
          else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') nextIndex = (index + ECOLOGY_SECTION_IDS.length - 1) % ECOLOGY_SECTION_IDS.length;
          else if (e.key === 'Home') nextIndex = 0;
          else if (e.key === 'End') nextIndex = ECOLOGY_SECTION_IDS.length - 1;
          if (nextIndex < 0) return;
          e.preventDefault();
          var tabs = e.currentTarget && e.currentTarget.parentNode
            ? e.currentTarget.parentNode.querySelectorAll('[role="tab"]')
            : [];
          var nextTab = tabs[nextIndex];
          if (nextTab) {
            nextTab.focus();
            nextTab.click();
          }
        };
        return h('div', { className: 'space-y-4' },
          // Sub-tabs
          h('div', { className: 'flex gap-2', role: 'tablist', 'aria-label': t('stem.echolocation.ecology_sections', 'Ecology sections') },
            [
              { id: 'soundscape', label: t('stem.echolocation.soundscape', 'Soundscape'), icon: '\uD83C\uDF33' },
              { id: 'bioacoustics', label: t('stem.echolocation.bioacoustics', 'Bioacoustics'), icon: '\uD83D\uDD0A' },
              { id: 'soundmap', label: t('stem.echolocation.sound_map', 'Sound Map'), icon: '\uD83D\uDDFA\uFE0F' }
            ].filter(function(s) { return s.id !== 'soundmap' || !!callGemini; }).map(function(s, si) {
              var active = ecoSection === s.id;
              return h('button', { type: 'button',
                key: s.id, id: 'echolocation-ecology-tab-' + s.id, role: 'tab',
                'aria-selected': active ? 'true' : 'false', 'aria-controls': 'echolocation-ecology-panel-' + s.id,
                tabIndex: active ? 0 : -1,
                'aria-label': s.label + ' section',
                onClick: function() { upd('ecoSection', s.id); },
                onKeyDown: function(e) { ecologyTabKeyDown(e, si); },
                className: 'flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all motion-reduce:transition-none ' +
                  (active ? 'bg-indigo-600 text-white shadow-md' : (isDark ? 'bg-indigo-900/40 text-indigo-300 hover:bg-indigo-800/50' : 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200'))
              }, h('span', { 'aria-hidden': 'true' }, s.icon), ' ', s.label);
            })
          ),

          h('div', { role: 'tabpanel', id: 'echolocation-ecology-panel-' + ecoSection,
            'aria-labelledby': 'echolocation-ecology-tab-' + ecoSection, tabIndex: 0 },
          // SOUNDSCAPE
          ecoSection === 'soundscape' && h('div', { className: 'space-y-3' },
            h('div', { className: 'rounded-xl p-4 ' + (isDark ? 'bg-slate-800/60 border border-slate-700/50' : 'bg-white border border-slate-400') },
              h('div', { className: 'flex items-center gap-2 mb-3' },
                h('span', { className: 'text-xl' }, '\uD83C\uDF33'),
                h('span', { className: 'text-sm font-bold ' + (isDark ? 'text-indigo-300' : 'text-indigo-700') }, t('stem.echolocation.night_soundscape_toggle_animals_to_hea', 'Night Soundscape \u2014 Toggle animals to hear how they share the frequency space'))),
              h('canvas', {
                ref: soundscapeCanvasRef,
                width: 700,
                height: 250,
                role: 'img',
                'aria-label': 'Soundscape visualization showing frequency bands used by different animals. Active animals: ' +
                  SOUNDSCAPE_ANIMALS.filter(function(a) { return activeSounds[a.id]; }).map(function(a) { return a.name; }).join(', '),
                tabIndex: 0,
                style: { width: '100%', height: 'auto', borderRadius: '8px', display: 'block', background: '#050d14' }
              }),
              // Animal toggles
              h('div', { className: 'flex flex-wrap gap-2 mt-3' },
                SOUNDSCAPE_ANIMALS.map(function(animal) {
                  var isActive = !!activeSounds[animal.id];
                  return h('button', { type: 'button',
                    key: animal.id,
                    'aria-label': animal.name + (isActive ? ', active, click to mute' : ', muted, click to activate'),
                    'aria-pressed': isActive ? 'true' : 'false',
                    onClick: function() {
                      var newSounds = Object.assign({}, activeSounds);
                      newSounds[animal.id] = !newSounds[animal.id];
                      upd('activeSounds', newSounds);
                      if (!isActive && typeof beep === 'function') {
                        try { beep(animal.beepFreq, animal.beepDur, 0.15); } catch(e) {}
                      }
                    },
                    className: 'flex items-center gap-1 px-3 py-1.5 rounded-lg text-[0.6875rem] font-bold transition-all motion-reduce:transition-none ' +
                      (isActive
                        ? 'text-white shadow-md'
                        : (isDark ? 'bg-slate-700/50 text-slate-200 hover:bg-slate-600' : 'bg-slate-200 text-slate-700 hover:bg-slate-300')),
                    style: isActive ? { background: ({ '#4ade80': '#15803d', '#22d3ee': '#0e7490', '#a78bfa': '#6d28d9', '#f472b6': '#be185d' })[animal.color] || animal.color } : {}
                  }, h('span', { 'aria-hidden': 'true' }, animal.emoji), ' ', animal.name);
                })
              ),
              // Noise pollution slider
              h('div', { className: 'mt-3' },
                h('label', { className: 'text-[0.6875rem] font-bold ' + (isDark ? 'text-red-400' : 'text-red-600') },
                  '\uD83D\uDE97 Human Noise Level: ' + noiseLevel + '%' + (noiseLevel > 50 ? ' \u2014 Animals going silent!' : '')),
                h('input', {
                  type: 'range', min: 0, max: 100, value: noiseLevel, step: 1,
                  'aria-label': __alloFill(__alloT('stem.echolocation.a11y_human_noise_level_percent', 'Human noise level, {value1} percent'), { value1: noiseLevel }),
                  onChange: function(e) { upd('noiseLevel', parseInt(e.target.value)); },
                  className: 'w-full accent-red-500'
                }),
                noiseLevel > 0 && h('div', { className: 'text-[0.6875rem] mt-1 ' + (isDark ? 'text-red-400' : 'text-red-600') },
                  // Source audit 2026-11-23: the "20-50%" breeding-success figure had no source and was removed.
                  noiseLevel > 70 ? '\uD83D\uDD07 Most animal communication is masked by noise! Animals that cannot hear each other have a harder time finding mates.' :
                  noiseLevel > 40 ? '\u26A0\uFE0F Mid-frequency animals (frogs, birds) are struggling to be heard over the noise.' :
                  noiseLevel > 0 ? '\uD83D\uDC42 Some low-frequency overlap with traffic noise. Animals may need to call louder.' : '')
              )
            ),
            // Acoustic niche explanation
            h('div', { className: 'p-3 rounded-lg ' + (isDark ? 'bg-indigo-900/30 border border-indigo-800/40' : 'bg-indigo-50 border border-indigo-200') },
              h('div', { className: 'text-xs font-bold ' + (isDark ? 'text-indigo-300' : 'text-indigo-700') }, t('stem.echolocation.acoustic_niche_hypothesis', '\uD83C\uDFB5 Acoustic Niche Hypothesis')),
              h('p', { className: 'text-[0.6875rem] mt-1 ' + (isDark ? 'text-indigo-200' : 'text-indigo-800') },
                t('stem.echolocation.animals_evolved_to_call_at_different_f', 'Animals evolved to call at different frequencies so they don\'t interfere with each other \u2014 like radio stations on different channels. Insects use high frequencies, frogs use mid-range, owls use low frequencies, and bats use ultrasonic frequencies above human hearing. This frequency partitioning allows multiple species to communicate simultaneously without "jamming" each other\'s signals.'))
            ),

            // Seasonal Soundscape Changes
            h('div', { className: 'rounded-xl p-4 ' + (isDark ? 'bg-slate-800/60 border border-slate-700/50' : 'bg-white border border-slate-400') },
              h('div', { className: 'text-sm font-bold mb-3 ' + (isDark ? 'text-indigo-300' : 'text-indigo-700') }, t('stem.echolocation.how_soundscapes_change_with_seasons', '\uD83C\uDF43 How Soundscapes Change with Seasons')),
              h('div', { className: 'grid grid-cols-2 sm:grid-cols-4 gap-2' },
                [
                  { season: 'Spring', emoji: '\uD83C\uDF31', sounds: 'Bird dawn chorus peaks, spring peepers (frogs) call at ponds, first bat activity resumes after hibernation, insects emerging', color: isDark ? 'bg-green-900/30' : 'bg-green-50' },
                  { season: 'Summer', emoji: '\u2600\uFE0F', sounds: 'Insect chorus dominates (crickets, cicadas, katydids), bat activity highest, frog breeding chorus, nocturnal insect noise peaks', color: isDark ? 'bg-yellow-900/30' : 'bg-yellow-50' },
                  { season: 'Autumn', emoji: '\uD83C\uDF42', sounds: 'Migrating bird calls overhead, elk bugling, insect chorus fading, bat migration/hibernation prep, owl territorial calls increase', color: isDark ? 'bg-orange-900/30' : 'bg-orange-50' },
                  { season: 'Winter', emoji: '\u2744\uFE0F', sounds: 'Quietest season. Owl hooting, wolf howling, chickadee calls, ice cracking, wind. Bats hibernating. Few insects. Snow muffles all sounds.', color: isDark ? 'bg-blue-900/30' : 'bg-blue-50' }
                ].map(function(s, si) {
                  return h('div', { key: si, className: 'p-2 rounded-lg ' + s.color },
                    h('div', { className: 'text-center mb-1' },
                      h('span', { className: 'text-xl' }, s.emoji),
                      h('div', { className: 'text-[0.6875rem] font-bold ' + (isDark ? 'text-slate-200' : 'text-slate-800') }, s.season)),
                    h('p', { className: 'text-[0.6875rem] ' + (isDark ? 'text-slate-200' : 'text-slate-600') }, s.sounds));
                })
              ),
              h('div', { className: 'mt-2 text-[0.6875rem] ' + (isDark ? 'text-indigo-400' : 'text-indigo-600') },
                t('stem.echolocation.acoustic_ecologists_record_soundscapes', 'Acoustic ecologists record soundscapes year-round at fixed locations. By comparing recordings over years, they can detect biodiversity changes \u2014 a "quieter" spring chorus may indicate declining bird populations.'))
            ),

            // Decibel Scale Reference
            h('div', { className: 'rounded-xl p-4 ' + (isDark ? 'bg-slate-800/60 border border-slate-700/50' : 'bg-white border border-slate-400') },
              h('div', { className: 'text-sm font-bold mb-3 ' + (isDark ? 'text-indigo-300' : 'text-indigo-700') }, t('stem.echolocation.the_decibel_scale_how_loud_is_loud', '\uD83D\uDCCA The Decibel Scale \u2014 How Loud Is Loud?')),
              h('div', { className: 'space-y-1' },
                [
                  { dB: 0, label: t('stem.echolocation.threshold_of_hearing', 'Threshold of hearing'), bar: 0, color: '#22c55e' },
                  { dB: 20, label: t('stem.echolocation.rustling_leaves_whisper', 'Rustling leaves, whisper'), bar: 10, color: '#22c55e' },
                  { dB: 40, label: t('stem.echolocation.quiet_library', 'Quiet library'), bar: 20, color: '#22c55e' },
                  { dB: 60, label: t('stem.echolocation.normal_conversation', 'Normal conversation'), bar: 30, color: '#eab308' },
                  // Source audit 2026-11-23: levels in AIR from Purdue's "Noise sources and their effects" table (rustling
                  // leaves 20, library 40, conversation 60, blender 80, power mower/motorcycle 100, thunderclap/chain saw
                  // 120). Loudest bat calls ~137-140 dB SPL at 10 cm (Surlykke & Kalko 2008, PLoS ONE). The blue
                  // whale's 188 dB is UNDERWATER (re 1 uPa, not re 20 uPa), so it does not belong on this air scale, and
                  // sperm whale clicks are louder anyway (Guinness).
                  { dB: 80, label: t('stem.echolocation.db80_blender_v2', 'Blender, garbage disposal'), bar: 40, color: '#f97316' },
                  { dB: 100, label: t('stem.echolocation.db100_mower_motorcycle_v2', 'Power lawn mower, motorcycle'), bar: 55, color: '#ef4444' },
                  { dB: 120, label: t('stem.echolocation.db120_thunder_chainsaw_v2', 'Thunderclap, chain saw (painful)'), bar: 70, color: '#dc2626' },
                  { dB: 140, label: t('stem.echolocation.db140_loudest_bat_calls_v2', 'Loudest bat calls ever measured, 10 cm from the mouth'), bar: 85, color: '#7c2d12' }
                ].map(function(item, i) {
                  return h('div', { key: i, className: 'flex items-center gap-2' },
                    h('div', { className: 'w-10 text-right text-[0.6875rem] font-mono font-bold ' + (isDark ? 'text-slate-200' : 'text-slate-600') }, item.dB + ' dB'),
                    h('div', { className: 'flex-1 h-3 rounded-full overflow-hidden ' + (isDark ? 'bg-slate-700' : 'bg-slate-200') },
                      h('div', { style: { width: item.bar + '%', background: item.color }, className: 'h-full rounded-full' })),
                    h('div', { className: 'flex-1 text-[0.6875rem] ' + (isDark ? 'text-slate-200' : 'text-slate-600') }, item.label));
                })
              ),
              h('div', { className: 'mt-2 text-[0.6875rem] italic ' + (isDark ? 'text-indigo-400' : 'text-indigo-600') },
                t('stem.echolocation.decibels_log_loudest_bats_v2', 'Decibels are logarithmic: every +10 dB sounds roughly twice as loud. The loudest bat calls reach about 140 dB right at the mouth \u2014 painfully loud, but we can\'t hear them because they are ultrasonic! Note: decibels measured underwater use a different scale, so whale numbers can\'t go on this chart.'))
            )
          ),

          // BIOACOUSTICS EXPLORER
          ecoSection === 'bioacoustics' && h('div', { className: 'space-y-3' },
            h('div', { className: 'text-sm font-bold ' + (isDark ? 'text-indigo-300' : 'text-indigo-700') }, t('stem.echolocation.bioacoustics_explorer', '\uD83D\uDD0A Bioacoustics Explorer')),
            h('div', { className: 'grid grid-cols-1 sm:grid-cols-2 gap-3' },
              SOUNDSCAPE_ANIMALS.map(function(animal) {
                return h('div', { key: animal.id, className: 'rounded-lg p-3 ' + (isDark ? 'bg-slate-800/60 border border-slate-700/50' : 'bg-white border border-slate-400') },
                  h('div', { className: 'flex items-center justify-between mb-2' },
                    h('div', { className: 'flex items-center gap-2' },
                      h('span', { className: 'text-2xl' }, animal.emoji),
                      h('div', null,
                        h('div', { className: 'text-xs font-bold ' + (isDark ? 'text-indigo-200' : 'text-indigo-800') }, animal.name),
                        h('div', { className: 'text-[0.6875rem] ' + (isDark ? 'text-slate-200' : 'text-slate-600') }, animal.freq))),
                    h('button', { type: 'button',
                      'aria-label': __alloFill(__alloT('stem.echolocation.a11y_play_sound', 'Play {value1} sound'), { value1: animal.name }),
                      onClick: function() {
                        if (typeof beep === 'function') {
                          try { beep(animal.beepFreq, animal.beepDur, 0.2); } catch(e) {}
                        }
                      },
                      className: 'transition-colors motion-reduce:transition-none px-3 py-1.5 rounded-lg text-[0.6875rem] font-bold bg-indigo-600 text-white hover:bg-indigo-700'
                    }, t('stem.echolocation.play', '\uD83D\uDD0A Play'))
                  ),
                  h('p', { className: 'text-[0.6875rem] ' + (isDark ? 'text-slate-200' : 'text-slate-600') }, __alloT(animal.descKey || ('stem.echolocation.' + (animal.id) + '_desc'), animal.desc)),
                  h('div', { className: 'flex gap-2 mt-2 text-[0.6875rem]' },
                    h('span', { className: 'px-2 py-0.5 rounded', style: { background: animal.color + '30', color: animal.color } },
                      animal.range),
                    h('span', { className: 'px-2 py-0.5 rounded ' + (isDark ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-600') },
                      (function() { var v = animal.medium === 'water' ? SPEED_OF_SOUND_WATER : SPEED_OF_SOUND_AIR; var lam = v / animal.realHz; return '\u03BB at ' + animal.realHz.toLocaleString('en-US') + ' Hz in ' + animal.medium + ' = ' + (lam < 0.01 ? (lam * 1000).toFixed(1) + ' mm' : lam < 1 ? (lam * 100).toFixed(1) + ' cm' : lam.toFixed(1) + ' m'); })())
                  )
                );
              })
            ),
            // Convergent evolution callout
            h('div', { className: 'p-3 rounded-lg ' + (isDark ? 'bg-cyan-900/30 border border-cyan-800/40' : 'bg-cyan-50 border border-cyan-200') },
              h('div', { className: 'text-xs font-bold ' + (isDark ? 'text-cyan-300' : 'text-cyan-700') }, t('stem.echolocation.convergent_evolution', '\uD83E\uDDEC Convergent Evolution')),
              h('p', { className: 'text-[0.6875rem] mt-1 ' + (isDark ? 'text-cyan-200' : 'text-cyan-800') },
                // Source audit 2026-11-23: prestin convergence, Li et al. 2010 Curr Biol 20:R53 and Liu et al. 2010.
                // The "80 million years" and "neural circuits are similar" claims had no source and were removed.
                t('stem.echolocation.bats_dolphins_convergent_prestin_v2', 'Both bats and dolphins evolved echolocation independently \u2014 a textbook case of convergent evolution! They use remarkably similar strategies: send out high-pitched pulses, listen for echoes, and build a "sound picture" of their surroundings. Even a hearing gene called prestin changed in the same ways in both groups.'))
            ),

            // Cricket Temperature Calculator
            // Source audit 2026-11-23: NOAA gives Dolbear's 1897 rule as chirps in 15 s + 40 ("Can crickets tell the
            // temperature?", noaa.gov); the old 14 s version is the Farmers' Almanac variant. Same N + 40 model.
            h('div', { className: 'rounded-xl p-4 ' + (isDark ? 'bg-emerald-900/30 border border-emerald-800/40' : 'bg-emerald-50 border border-emerald-200') },
              h('div', { className: 'flex items-center gap-2 mb-3' },
                h('span', { className: 'text-xl' }, '\uD83E\uDD97'),
                h('span', { className: 'text-sm font-bold ' + (isDark ? 'text-emerald-300' : 'text-emerald-700') }, t('stem.echolocation.cricket_thermometer_dolbear_s_law', 'Cricket Thermometer \u2014 Dolbear\'s Law'))),
              h('p', { className: 'text-[0.6875rem] mb-3 ' + (isDark ? 'text-emerald-200' : 'text-emerald-700') },
                t('stem.echolocation.crickets_dolbear_15_seconds_v2', 'Crickets are cold-blooded, so their chirp rate changes with temperature. Amos Dolbear published this rule in 1897. Count the chirps in 15 seconds and add 40 to get the approximate temperature in \u00B0F! Many scientists think Dolbear was listening to snowy tree crickets.')),
              h('div', { className: 'p-3 rounded-lg text-center ' + (isDark ? 'bg-emerald-900/40' : 'bg-emerald-100') },
                h('div', { className: 'text-xs font-mono font-bold ' + (isDark ? 'text-emerald-300' : 'text-emerald-700') },
                  t('stem.echolocation.t_f_n15_40_v2', 'T(\u00B0F) = N\u2081\u2085 + 40')),
                h('div', { className: 'text-[0.6875rem] mt-1 ' + (isDark ? 'text-emerald-400' : 'text-emerald-700') },
                  t('stem.echolocation.where_n_chirps_in_15_seconds_v2', 'where N\u2081\u2085 = number of chirps in 15 seconds'))),
              h('div', { className: 'mt-3' },
                h('label', { className: 'text-[0.6875rem] font-bold ' + (isDark ? 'text-emerald-300' : 'text-slate-600') },
                  t('stem.echolocation.chirps_in_15_seconds_label_v2', 'Chirps in 15 seconds: ') + (d.cricketChirps || 30)),
                h('input', {
                  type: 'range', min: 5, max: 80, value: d.cricketChirps || 30, step: 1,
                  'aria-label': __alloFill(__alloT('stem.echolocation.a11y_cricket_chirps_per_15_seconds_v2', 'Cricket chirps per 15 seconds: {value1}'), { value1: (d.cricketChirps || 30) }),
                  onChange: function(e) { upd('cricketChirps', parseInt(e.target.value)); },
                  className: 'w-full accent-emerald-500'
                }),
                h('div', { className: 'grid grid-cols-2 gap-3 mt-2' },
                  h('div', { className: 'text-center p-2 rounded ' + (isDark ? 'bg-emerald-900/40' : 'bg-emerald-100') },
                    h('div', { className: 'text-lg font-black ' + (isDark ? 'text-emerald-300' : 'text-emerald-700') },
                      ((d.cricketChirps || 30) + 40) + '\u00B0F'),
                    h('div', { className: 'text-[0.6875rem] ' + (isDark ? 'text-emerald-400' : 'text-emerald-700') }, t('stem.echolocation.fahrenheit', 'Fahrenheit'))),
                  h('div', { className: 'text-center p-2 rounded ' + (isDark ? 'bg-emerald-900/40' : 'bg-emerald-100') },
                    h('div', { className: 'text-lg font-black ' + (isDark ? 'text-emerald-300' : 'text-emerald-700') },
                      (((d.cricketChirps || 30) + 40 - 32) * 5 / 9).toFixed(1) + '\u00B0C'),
                    h('div', { className: 'text-[0.6875rem] ' + (isDark ? 'text-emerald-400' : 'text-emerald-700') }, t('stem.echolocation.celsius', 'Celsius')))
                ),
                h('div', { className: 'text-[0.6875rem] mt-2 italic ' + (isDark ? 'text-emerald-400' : 'text-emerald-700') },
                  t('stem.echolocation.the_physics_cricket_muscles_contract_f', 'The physics: cricket muscles contract faster in warm temperatures because chemical reactions speed up. This is the same reason reptiles are sluggish in cold weather \u2014 enzymes work slower at lower temperatures (Arrhenius equation).'))
              )
            ),

            // Echolocation Comparison Table
            h('div', { className: 'rounded-xl p-4 ' + (isDark ? 'bg-slate-800/60 border border-slate-700/50' : 'bg-white border border-slate-400') },
              h('div', { className: 'text-sm font-bold mb-3 ' + (isDark ? 'text-indigo-300' : 'text-indigo-700') }, t('stem.echolocation.echolocation_across_species', '\uD83D\uDD0D Echolocation Across Species')),
              h('p', { className: 'text-[0.6875rem] mb-3 ' + (isDark ? 'text-slate-200' : 'text-slate-600') },
                t('stem.echolocation.multiple_animals_have_evolved_the_abil', 'Multiple animals have evolved the ability to "see" with sound. Compare their sonar systems:')),
              h('div', { className: 'overflow-x-auto' },
                h('table', { className: 'w-full text-[0.6875rem] ' + (isDark ? 'text-slate-300' : 'text-slate-600'), role: 'table', 'aria-label': t('stem.echolocation.comparison_of_echolocation_across_spec', 'Comparison of echolocation across species') },
                  h('thead', null,
                    h('tr', { className: isDark ? 'bg-slate-700/50' : 'bg-slate-100' },
                      // Source audit 2026-11-23: the Frequency, Range and Precision columns mixed unsourced and wrong
                      // numbers (e.g. oilbird clicks are 7-23 kHz, not 1-15: Brinklov et al. 2017, PMC5451837) and were
                      // removed. Kept columns: oilbirds and swiftlets click to find their way in dark caves, not to hunt
                      // (Brinklov et al. 2013, Front Physiol 4:123); shrews echolocate (Siemers et al. 2009); Rousettus
                      // tongue clicks (Yovel et al. 2011); dolphins click through the melon (Au).
                      ['Animal', 'Method', 'Medium', 'Used for'].map(function(hdr) {
                        return h('th', { key: hdr, scope: 'col', className: 'px-2 py-1.5 text-left font-bold ' + (isDark ? 'text-indigo-300' : 'text-indigo-700') }, hdr);
                      })
                    )
                  ),
                  h('tbody', null,
                    [
                      { animal: '\uD83E\uDD87 Microbat', method: 'Calls from the voice box', medium: 'Air', use: 'Hunting insects, finding the way' },
                      { animal: '\uD83D\uDC2C Dolphin', method: 'Clicks focused by the melon', medium: 'Water', use: 'Finding fish, finding the way' },
                      { animal: '\uD83D\uDC33 Sperm Whale', method: 'Clicks made in its huge nose', medium: 'Water', use: 'Finding prey in the deep sea' },
                      { animal: '\uD83D\uDC26 Oilbird', method: 'Clicks people can hear', medium: 'Air (caves)', use: 'Finding the way in dark caves, not hunting' },
                      { animal: '\uD83E\uDD87 Egyptian fruit bat', method: 'Tongue clicks', medium: 'Air', use: 'Finding the way in the dark' },
                      { animal: '\uD83D\uDC00 Shrew', method: 'High-pitched twitters', medium: 'Air', use: 'Exploring nearby surroundings' },
                      { animal: '\uD83E\uDD86 Swiftlet', method: 'Clicks people can hear', medium: 'Air (caves)', use: 'Finding the way in dark caves' }
                    ].map(function(row, ri) {
                      return h('tr', { key: ri, className: ri % 2 === 0 ? (isDark ? 'bg-slate-800/30' : 'bg-slate-50/50') : '' },
                        h('td', { className: 'px-2 py-1.5 font-bold' }, row.animal),
                        h('td', { className: 'px-2 py-1.5' }, row.method),
                        h('td', { className: 'px-2 py-1.5' }, row.medium),
                        h('td', { className: 'px-2 py-1.5' }, row.use)
                      );
                    })
                  )
                )
              ),
              h('div', { className: 'mt-2 text-[0.6875rem] italic ' + (isDark ? 'text-slate-200' : 'text-slate-600') },
                // Source audit 2026-11-23: 1481/343 = 4.3. Range comes from weaker attenuation in water, not from speed
                // (NOAA Ocean Explorer, "Physics of underwater sound").
                t('stem.echolocation.note_water_faster_and_fades_less_v2', 'Note: Sound travels about 4.3 times faster in water than in air. It also fades much more slowly in water, which is why dolphin sonar can reach much farther than bat sonar.'))
            ),

            // Speed of Sound comparison
            h('div', { className: 'rounded-xl p-4 ' + (isDark ? 'bg-slate-800/60 border border-slate-700/50' : 'bg-white border border-slate-400') },
              h('div', { className: 'text-sm font-bold mb-3 ' + (isDark ? 'text-indigo-300' : 'text-indigo-700') }, t('stem.echolocation.speed_of_sound_in_different_media', '\u26A1 Speed of Sound in Different Media')),
              h('div', { className: 'grid grid-cols-1 sm:grid-cols-3 gap-3' },
                [
                  { medium: 'Air (20\u00B0C)', speed: 343, emoji: '\uD83C\uDF2C\uFE0F', color: isDark ? 'bg-sky-900/40' : 'bg-sky-50', detail: t('stem.echolocation.sound_moves_slowly_through_air_because', 'Sound moves slowly through air because air molecules are far apart. Speed increases ~0.6 m/s per \u00B0C rise in temperature.') },
                  // Source audit 2026-11-23: fresh water is ~1481 m/s at 20 C (Engineering ToolBox; NPL), so 1480 belongs
                  // to 20 C, not 25 C. Dolphin range comes from low attenuation (NOAA). The ear-on-the-rail tip was
                  // reworded so it does not invite students onto train tracks.
                  { medium: 'Water (20\u00B0C)', speed: 1480, emoji: '\uD83C\uDF0A', color: isDark ? 'bg-blue-900/40' : 'bg-blue-50', detail: t('stem.echolocation.water_faster_fades_less_v2', 'Water molecules are closer together, so vibrations pass along faster. Sound also loses its energy much more slowly in water, which is why dolphin sonar reaches much farther than bat sonar.') },
                  { medium: 'Steel', speed: 5960, emoji: '\u2699\uFE0F', color: isDark ? 'bg-slate-700/40' : 'bg-slate-100', detail: t('stem.echolocation.rigid_solids_rail_safe_v2', 'Rigid solids transmit sound fastest because atoms are tightly packed and bonded. Sound from a far-off train travels through the steel rail much faster than through the air. (Never go on train tracks!)') }
                ].map(function(m, mi) {
                  return h('div', { key: mi, className: 'p-3 rounded-lg ' + m.color },
                    h('div', { className: 'flex items-center gap-2 mb-1' },
                      h('span', { className: 'text-xl' }, m.emoji),
                      h('span', { className: 'text-xs font-bold ' + (isDark ? 'text-slate-200' : 'text-slate-800') }, m.medium)),
                    h('div', { className: 'text-xl font-black ' + (isDark ? 'text-indigo-300' : 'text-indigo-700') }, m.speed.toLocaleString() + ' m/s'),
                    h('p', { className: 'text-[0.6875rem] mt-1 ' + (isDark ? 'text-slate-200' : 'text-slate-600') }, m.detail)
                  );
                })
              )
            ),

            // Echolocation vs Human Technology
            h('div', { className: 'rounded-xl p-4 ' + (isDark ? 'bg-slate-800/60 border border-slate-700/50' : 'bg-white border border-slate-400') },
              h('div', { className: 'text-sm font-bold mb-3 ' + (isDark ? 'text-indigo-300' : 'text-indigo-700') }, t('stem.echolocation.nature_vs_technology_sonar_showdown', '\uD83E\uDD16 Nature vs Technology: Sonar Showdown')),
              h('div', { className: 'grid grid-cols-1 sm:grid-cols-2 gap-3' },
                [
                  // Source audit 2026-11-23: "100 billion neurons" is about the HUMAN brain (~86 billion), not a bat's,
                  // and was removed with the other unsourced numbers (5-40 g, microwatts, 1-2 ms, 500-2000 kg,
                  // kilowatts, 100+ km, tens of ms, ~80 years). Kept: pipistrelle 3-8 g (Bat Conservation Trust); wires
                  // ~0.05-0.12 mm (Sandig et al. 2014 review); echolocating bats by ~52.5 MYA (Simmons et al. 2008);
                  // sonar first built in the 1910s (see the "Naval SONAR" card above).
                  { icon: '\uD83E\uDD87', title: t('stem.echolocation.bat_echolocation', 'Bat Echolocation'), items: [
                    'Weighs: as little as a few grams (entire animal!)',
                    'Power: runs on the insects it eats',
                    'Processing: its own small brain',
                    'Can find wires about as thin as a human hair',
                    'Works in the dark while flying fast',
                    'Self-repairing, self-reproducing',
                    'Bats have used it for about 52 million years'
                  ]},
                  { icon: '\uD83D\uDEA2', title: t('stem.echolocation.naval_sonar_2', 'Naval SONAR'), items: [
                    'Weighs: many kilograms or more',
                    'Power: from the ship',
                    'Processing: computers',
                    'Can find submarines and the sea floor far away',
                    'Works on a ship or submarine',
                    'Requires maintenance, replacement',
                    'People first built it in the 1910s'
                  ]}
                ].map(function(col, ci) {
                  return h('div', { key: ci, className: 'p-3 rounded-lg ' + (isDark ? 'bg-slate-700/40 border border-slate-600/30' : 'bg-slate-50 border border-slate-400') },
                    h('div', { className: 'text-center mb-2' },
                      h('span', { className: 'text-2xl' }, col.icon),
                      h('div', { className: 'text-xs font-bold ' + (isDark ? 'text-indigo-200' : 'text-indigo-800') }, col.title)),
                    h('div', { className: 'space-y-1' },
                      col.items.map(function(item, ii) {
                        return h('div', { key: ii, className: 'text-[0.6875rem] ' + (isDark ? 'text-slate-200' : 'text-slate-600') },
                          '\u2022 ' + item);
                      })
                    )
                  );
                })
              ),
              h('div', { className: 'mt-2 text-[0.6875rem] italic text-center ' + (isDark ? 'text-indigo-400' : 'text-indigo-600') },
                t('stem.echolocation.bat_sonar_tiny_package_v2', 'Bat sonar packs a lot into a tiny body. Engineers study bats to improve robot navigation.'))
            )
          ),

          // SOUND MAP (AI-powered)
          ecoSection === 'soundmap' && h('div', { className: 'space-y-3' },
            h('div', { className: 'rounded-xl p-4 ' + (isDark ? 'bg-slate-800/60 border border-slate-700/50' : 'bg-white border border-slate-400') },
              h('div', { className: 'flex items-center gap-2 mb-3' },
                h('span', { className: 'text-xl' }, '\uD83D\uDDFA\uFE0F'),
                h('span', { className: 'text-sm font-bold ' + (isDark ? 'text-indigo-300' : 'text-indigo-700') }, t('stem.echolocation.ai_sound_map_generator', 'AI Sound Map Generator'))),
              h('p', { className: 'text-[0.6875rem] mb-3 ' + (isDark ? 'text-slate-200' : 'text-slate-600') },
                t('stem.echolocation.choose_an_environment_and_time_of_day_', 'Choose an environment and time of day. The AI will describe the soundscape \u2014 what animals you\'d hear, their frequencies, and how they share the acoustic space.')),
              h('div', { className: 'grid grid-cols-2 gap-3 mb-3' },
                h('div', null,
                  h('label', { className: 'text-[0.6875rem] font-bold ' + (isDark ? 'text-indigo-300' : 'text-slate-600') }, t('stem.echolocation.environment', 'Environment')),
                  h('select', {
                    value: d.soundmapEnv || 'temperate_forest',
                    'aria-label': t('stem.echolocation.select_environment', 'Select environment'),
                    onChange: function(e) { upd('soundmapEnv', e.target.value); },
                    className: 'w-full mt-1 px-3 py-1.5 rounded-lg text-xs ' + (isDark ? 'bg-slate-700 text-slate-200 border-slate-600' : 'bg-white text-slate-800 border-slate-300') + ' border'
                  },
                    h('option', { value: 'temperate_forest' }, t('stem.echolocation.temperate_forest', 'Temperate Forest')),
                    h('option', { value: 'tropical_rainforest' }, t('stem.echolocation.tropical_rainforest', 'Tropical Rainforest')),
                    h('option', { value: 'desert' }, t('stem.echolocation.desert', 'Desert')),
                    h('option', { value: 'ocean_coast' }, t('stem.echolocation.ocean_coast', 'Ocean Coast')),
                    h('option', { value: 'cave' }, t('stem.echolocation.cave', 'Cave')),
                    h('option', { value: 'freshwater_pond' }, t('stem.echolocation.freshwater_pond', 'Freshwater Pond')),
                    h('option', { value: 'arctic_tundra' }, t('stem.echolocation.arctic_tundra', 'Arctic Tundra')),
                    h('option', { value: 'coral_reef' }, t('stem.echolocation.coral_reef_underwater', 'Coral Reef (underwater)'))
                  )),
                h('div', null,
                  h('label', { className: 'text-[0.6875rem] font-bold ' + (isDark ? 'text-indigo-300' : 'text-slate-600') }, t('stem.echolocation.time_of_day', 'Time of Day')),
                  h('select', {
                    value: d.soundmapTime || 'dusk',
                    'aria-label': t('stem.echolocation.select_time_of_day', 'Select time of day'),
                    onChange: function(e) { upd('soundmapTime', e.target.value); },
                    className: 'w-full mt-1 px-3 py-1.5 rounded-lg text-xs ' + (isDark ? 'bg-slate-700 text-slate-200 border-slate-600' : 'bg-white text-slate-800 border-slate-300') + ' border'
                  },
                    h('option', { value: 'dawn' }, t('stem.echolocation.dawn_5_7am', 'Dawn (5-7am)')),
                    h('option', { value: 'midday' }, t('stem.echolocation.midday_12_2pm', 'Midday (12-2pm)')),
                    h('option', { value: 'dusk' }, t('stem.echolocation.dusk_7_9pm', 'Dusk (7-9pm)')),
                    h('option', { value: 'midnight' }, t('stem.echolocation.midnight_12_2am', 'Midnight (12-2am)'))
                  ))
              ),
              h('button', { type: 'button',
                'aria-label': t('stem.echolocation.generate_soundscape_description', 'Generate soundscape description'),
                disabled: soundmapLoading,
                onClick: function() {
                  if (!callGemini) { if (addToast) addToast('AI not available', 'info'); return; }
                  upd('soundmapLoading', true);
                  var ALLOWED_ENVS = ['temperate_forest', 'tropical_rainforest', 'desert', 'ocean_coast', 'cave', 'freshwater_pond', 'arctic_tundra', 'coral_reef'];
                  var ALLOWED_TIMES = ['dawn', 'midday', 'dusk', 'midnight'];
                  var env = ALLOWED_ENVS.indexOf(d.soundmapEnv) !== -1 ? d.soundmapEnv : 'temperate_forest';
                  var time = ALLOWED_TIMES.indexOf(d.soundmapTime) !== -1 ? d.soundmapTime : 'dusk';
                  var prompt = 'Describe the soundscape of a ' + env.replace(/_/g, ' ') + ' at ' + time + '. ' +
                    'List 5-8 animals or natural sounds you would hear. For each, include: the sound description, approximate frequency range in Hz, whether it\'s infrasonic/audible/ultrasonic, and its ecological purpose (mating call, territory defense, echolocation, etc.). ' +
                    'Explain how these animals share the acoustic space (frequency partitioning). ' +
                    'Write for a ' + (gradeLevel || 'middle school') + ' student. Keep it engaging and educational. Use bullet points.';
                  Promise.resolve().then(function() { return callGemini(prompt); }).then(function(result) {
                    updMulti({ soundmapResult: result, soundmapLoading: false });
                    srAnnounce(__alloT('stem.echolocation.sr_soundscape_description_generated', 'Soundscape description generated'));
                  }).catch(function(err) {
                    updMulti({ soundmapResult: 'Error generating soundscape: ' + ((err && err.message) || 'unavailable'), soundmapLoading: false });
                  });
                },
                className: 'px-4 py-2 rounded-lg text-xs font-bold ' + (soundmapLoading ? 'bg-slate-700 text-slate-200 cursor-wait' : 'transition-colors motion-reduce:transition-none bg-indigo-600 text-white hover:bg-indigo-700')
              }, soundmapLoading ? '\u23F3 Generating...' : '\uD83E\uDD16 Generate Soundscape'),
              soundmapResult ? h('div', { className: 'mt-3 p-3 rounded-lg whitespace-pre-wrap text-[0.6875rem] leading-relaxed ' + (isDark ? 'bg-slate-700/50 text-slate-200' : 'bg-slate-50 text-slate-700') },
                soundmapResult) : null
            ),

            // Did You Know? Sound facts
            h('details', { 'data-echolocation-sound-facts': 'true', className: 'rounded-xl p-4 ' + (isDark ? 'bg-slate-800/60 border border-slate-700/50' : 'bg-white border border-slate-400') },
              h('summary', { className: 'cursor-pointer select-none text-sm font-bold ' + (isDark ? 'text-indigo-300' : 'text-indigo-700') }, t('stem.echolocation.did_you_know_amazing_sound_facts', '\uD83D\uDCA1 Did You Know? \u2014 Amazing Sound Facts')),
              h('div', { className: 'grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3' },
                [
                  // Source audit 2026-11-23: snapping-shrimp bubble >= 5,000 K (~4,700 C), Lohse et al. 2001 Nature 413:477;
                  // "218 dB" could not be confirmed and underwater dB cannot be compared with a gunshot in air. Elephant
                  // infrasound 14-24 Hz (Payne et al. 1986); ground-vibration sensing is likely but unproven
                  // (O'Connell-Rodwell); "10+ km" had no source. Wax moth ~300 kHz (Moir et al. 2013, Biol Lett 9:20130241).
                  // Cowbird "password" is the CHATTER CALL, not a wingbeat (Hauber, Russo & Sherman 2001, Proc R Soc B).
                  // Corn roots, not trees, ~220 Hz (Gagliano et al. 2012, Trends Plant Sci 17:323). Water boatman 99.2 dB,
                  // ~2 mm (Sueur et al. 2011, PLoS ONE 6:e21089). The sonar "dawn chorus" card had no source and was cut.
                  { fact: t('stem.echolocation.snapping_shrimp_bubble_v2', 'The snapping (pistol) shrimp snaps its claw so fast that it makes a bubble. When the bubble collapses it makes a loud crack, and for a split second the inside gets at least 4,700\u00B0C!'), icon: '\uD83E\uDD90' },
                  { fact: t('stem.echolocation.elephants_infrasound_14hz_v2', 'Elephants communicate using rumbles as low as 14 Hz, below human hearing. Scientists think elephants may also feel these rumbles through the ground with their feet.'), icon: '\uD83D\uDC18' },
                  { fact: t('stem.echolocation.the_greater_wax_moth_has_the_highest_f', 'The Greater Wax Moth has the highest frequency hearing of any animal: up to 300 kHz (humans max out at ~20 kHz). Scientists think this evolved as a defense against bat echolocation.'), icon: '\uD83E\uDD8B' },
                  { fact: t('stem.echolocation.in_space_no_one_can_hear_you_scream_li', 'In space, no one can hear you scream \u2014 literally. Sound requires a medium (air, water, solid) to travel through. The vacuum of space is perfectly silent.'), icon: '\uD83C\uDF0C' },
                  { fact: t('stem.echolocation.cowbird_password_chatter_v2', 'Brown-headed cowbirds are raised by other bird species, yet they still learn to act like cowbirds. The "password" is a special chatter call made by other cowbirds, which young cowbirds pay extra attention to.'), icon: '\uD83D\uDC26' },
                  { fact: t('stem.echolocation.corn_roots_click_220hz_v2', 'Plants may use sound too: young corn roots make faint clicking sounds, and roots in water bent toward a steady 220 Hz tone. Scientists are still testing what this means.'), icon: '\uD83C\uDF3D' },
                  { fact: t('stem.echolocation.the_loudest_animal_relative_to_body_si', 'The loudest animal relative to body size is the water boatman (Micronecta scholtzi), a tiny aquatic insect. It produces 99 dB by rubbing its body parts together \u2014 while being only 2mm long!'), icon: '\uD83D\uDC1B' }
                ].map(function(item, i) {
                  return h('div', { key: i, className: 'p-2 rounded-lg ' + (isDark ? 'bg-slate-700/40' : 'bg-slate-50') },
                    h('div', { className: 'flex items-start gap-2' },
                      h('span', { className: 'text-lg flex-shrink-0' }, item.icon),
                      h('p', { className: 'text-[0.6875rem] ' + (isDark ? 'text-slate-300' : 'text-slate-600') }, item.fact))
                  );
                })
              )
            ),

            // Noise Pollution Data
            h('div', { className: 'rounded-xl p-4 ' + (isDark ? 'bg-red-900/20 border border-red-800/30' : 'bg-red-50 border border-red-200') },
              h('div', { className: 'flex items-center gap-2 mb-3' },
                h('span', { className: 'text-xl' }, '\uD83D\uDD07'),
                h('span', { className: 'text-sm font-bold ' + (isDark ? 'text-red-300' : 'text-red-800') }, t('stem.echolocation.the_growing_problem_of_noise_pollution', 'The Growing Problem of Noise Pollution'))),
              h('p', { className: 'text-[0.6875rem] mb-2 ' + (isDark ? 'text-red-200' : 'text-red-700') },
                // Source audit 2026-11-23: Buxton et al. 2017, Science 356:531 -- at 492 sites, human noise at least doubled
                // background sound (+3 dB) in 63% of US protected areas and raised it tenfold (+10 dB) in 21%. The old
                // "30%" and "63% of parks" swapped these; "50 years", "20-50%" and "2x stress hormones" had no source.
                t('stem.echolocation.human_noise_buxton_intro_v2', 'A study of 492 places across US parks and protected lands found that human noise is everywhere, even in wild areas:')),
              h('div', { className: 'grid grid-cols-2 gap-2 text-center' },
                [
                  { stat: '63%', label: t('stem.echolocation.buxton_63_doubled_v2', 'of US protected areas: human noise doubled the background sound energy'), color: isDark ? 'text-amber-300' : 'text-amber-700' },
                  { stat: '21%', label: t('stem.echolocation.buxton_21_tenfold_v2', 'of US protected areas: human noise made background sound energy 10 times higher'), color: isDark ? 'text-red-300' : 'text-red-700' }
                ].map(function(s, si) {
                  return h('div', { key: si, className: 'p-2 rounded ' + (isDark ? 'bg-red-900/30' : 'bg-red-100') },
                    h('div', { className: 'text-lg font-black ' + s.color }, s.stat),
                    h('div', { className: 'text-[0.6875rem] ' + (isDark ? 'text-red-400' : 'text-red-600') }, s.label));
                })
              ),
              h('div', { className: 'mt-2 text-[0.6875rem] ' + (isDark ? 'text-red-200' : 'text-red-700') },
                h('strong', null, t('stem.echolocation.how_you_can_help', 'How you can help: ')), t('stem.echolocation.support_quiet_zone_designations_in_nat', 'Support quiet zone designations in natural areas. Advocate for electric vehicles and quieter construction equipment. Even small actions like turning off leaf blowers and reducing nighttime lighting make a difference for nocturnal animals like bats.'))
            )
          )
          )
        );
      }

      // Soundscape canvas animation
      useEffect(function() {
        if (tab !== 'ecology' || ecoSection !== 'soundscape') return;
        var canvas = soundscapeCanvasRef.current;
        if (!canvas) return;
        var gfx = canvas.getContext('2d');
        if (!gfx) return;
        var running = true;
        var phase = 0;

        // Each animal's position on canvas
        var positions = {
          cricket: { x: 150, y: 180 },
          frog: { x: 300, y: 200 },
          owl: { x: 480, y: 80 },
          bat: { x: 600, y: 60 },
          whale: { x: 100, y: 120 },
          dolphin: { x: 550, y: 160 }
        };

        function animate() {
          if (!running) return;
          if (typeof document !== 'undefined' && document.hidden) { soundscapeAnimRef.current = requestAnimationFrame(animate); return; }
          if (!reducedMotion.current) phase += 0.03;
          var W = canvas.width;
          var H = canvas.height;

          // Deep nocturnal atmospheric depth gradient
          var nSky = gfx.createLinearGradient(0, 0, 0, H);
          nSky.addColorStop(0, '#030916');
          nSky.addColorStop(0.65, '#071a2d');
          nSky.addColorStop(1, '#0b2540');
          gfx.fillStyle = nSky;
          gfx.fillRect(0, 0, W, H);

          // Stars
          gfx.fillStyle = 'rgba(224,242,254,0.42)';
          for (var si = 0; si < 30; si++) {
            var sx = (si * 137.5 + 50) % W;
            var sy = (si * 73.3 + 20) % (H * 0.5);
            gfx.beginPath();
            gfx.arc(sx, sy, si % 3 === 0 ? 1.3 : 0.9, 0, Math.PI * 2);
            gfx.fill();
          }

          // Water/depth horizon with moonlight specular shimmer
          var wGrad = gfx.createLinearGradient(0, H * 0.78, 0, H);
          wGrad.addColorStop(0, '#0a203b');
          wGrad.addColorStop(1, '#051022');
          gfx.fillStyle = wGrad;
          gfx.fillRect(0, H * 0.78, W, H * 0.22);
          var mRefl = gfx.createRadialGradient(620, H * 0.84, 4, 620, H * 0.84, 64);
          mRefl.addColorStop(0, 'rgba(254,249,195,0.22)');
          mRefl.addColorStop(1, 'rgba(254,249,195,0)');
          gfx.fillStyle = mRefl;
          gfx.fillRect(540, H * 0.78, 160, H * 0.22);

          // Trees
          gfx.fillStyle = '#091a16';
          var treeXs = [60, 180, 350, 500, 640];
          treeXs.forEach(function(tx) {
            gfx.beginPath();
            gfx.moveTo(tx, H * 0.8);
            gfx.lineTo(tx - 20, H * 0.5);
            gfx.lineTo(tx + 20, H * 0.5);
            gfx.fill();
          });

          // Moon with atmospheric corona
          var moonGlow = gfx.createRadialGradient(620, 40, 12, 620, 40, 48);
          moonGlow.addColorStop(0, 'rgba(254,249,195,0.45)');
          moonGlow.addColorStop(0.5, 'rgba(186,230,253,0.14)');
          moonGlow.addColorStop(1, 'rgba(186,230,253,0)');
          gfx.fillStyle = moonGlow;
          gfx.beginPath();
          gfx.arc(620, 40, 48, 0, Math.PI * 2);
          gfx.fill();
          gfx.fillStyle = 'rgba(254,252,232,0.92)';
          gfx.beginPath();
          gfx.arc(620, 40, 18, 0, Math.PI * 2);
          gfx.fill();

          // Draw noise overlay
          if (noiseLevel > 0) {
            gfx.fillStyle = 'rgba(239,68,68,' + (noiseLevel / 300) + ')';
            gfx.fillRect(0, 0, W, H);
            gfx.fillStyle = 'rgba(255,255,255,0.3)';
            gfx.font = '10px system-ui';
            gfx.textAlign = 'center';
            gfx.fillText('\uD83D\uDE97 Human noise: ' + noiseLevel + '%', W / 2, H - 10);
          }

          // Draw active animals with expanding sound circles
          SOUNDSCAPE_ANIMALS.forEach(function(animal) {
            if (!activeSounds[animal.id]) return;
            var pos = positions[animal.id];
            if (!pos) return;

            // Mute at high noise levels based on frequency range
            var noiseMask = 0;
            if (animal.range === 'low') noiseMask = noiseLevel * 0.8;
            else if (animal.range === 'mid') noiseMask = noiseLevel * 0.6;
            else if (animal.range === 'high') noiseMask = noiseLevel * 0.3;
            else noiseMask = noiseLevel * 0.1; // ultrasonic/infrasonic less affected

            if (noiseMask > 70) return; // silenced by noise

            var alpha = Math.max(0.1, 1 - noiseMask / 100);

            // Sound wave circles
            for (var ri = 0; ri < 3; ri++) {
              var r = ((phase * 60 + ri * 30) % 80);
              var ringAlpha = Math.max(0, (1 - r / 80)) * 0.4 * alpha;
              gfx.strokeStyle = animal.color.replace(')', ',' + ringAlpha + ')').replace('rgb', 'rgba');
              if (animal.color.charAt(0) === '#') {
                var hex = animal.color;
                var rr = parseInt(hex.slice(1, 3), 16);
                var gg = parseInt(hex.slice(3, 5), 16);
                var bb = parseInt(hex.slice(5, 7), 16);
                gfx.strokeStyle = 'rgba(' + rr + ',' + gg + ',' + bb + ',' + ringAlpha + ')';
              }
              gfx.lineWidth = 1.5;
              gfx.beginPath();
              gfx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
              gfx.stroke();
            }

            // Emoji
            gfx.font = '18px system-ui';
            gfx.textAlign = 'center';
            gfx.globalAlpha = alpha;
            gfx.fillText(animal.emoji, pos.x, pos.y + 6);
            gfx.globalAlpha = 1;

            // Label
            gfx.fillStyle = 'rgba(255,255,255,' + (alpha * 0.6) + ')';
            gfx.font = '8px system-ui';
            gfx.fillText(animal.name, pos.x, pos.y + 22);
            gfx.fillText(animal.freq, pos.x, pos.y + 31);
          });

          // Frequency spectrum bar at bottom
          var specH = 25;
          var specY = H - specH - 2;
          gfx.fillStyle = 'rgba(0,0,0,0.5)';
          gfx.fillRect(0, specY, W, specH);

          // Frequency scale
          gfx.fillStyle = 'rgba(255,255,255,0.3)';
          gfx.font = '7px system-ui';
          gfx.textAlign = 'center';
          var freqLabels = [
            { f: 20, label: t('stem.echolocation.20_hz_2', '20 Hz') },
            { f: 200, label: t('stem.echolocation.200_hz', '200 Hz') },
            { f: 2000, label: t('stem.echolocation.2_khz', '2 kHz') },
            { f: 20000, label: t('stem.echolocation.20_khz', '20 kHz') },
            { f: 200000, label: t('stem.echolocation.200_khz_2', '200 kHz') }
          ];
          freqLabels.forEach(function(fl) {
            var xPos = (Math.log10(fl.f) - Math.log10(20)) / (Math.log10(200000) - Math.log10(20)) * W;
            gfx.fillText(fl.label, xPos, specY + specH - 3);
            gfx.strokeStyle = 'rgba(255,255,255,0.1)';
            gfx.beginPath(); gfx.moveTo(xPos, specY); gfx.lineTo(xPos, specY + specH - 10); gfx.stroke();
          });

          // Animal frequency bands on spectrum
          SOUNDSCAPE_ANIMALS.forEach(function(animal) {
            if (!activeSounds[animal.id]) return;
            var lowF, highF;
            if (animal.id === 'cricket') { lowF = 4000; highF = 8000; }
            else if (animal.id === 'frog') { lowF = 500; highF = 3000; }
            else if (animal.id === 'owl') { lowF = 200; highF = 800; }
            else if (animal.id === 'bat') { lowF = 20000; highF = 200000; }
            else if (animal.id === 'whale') { lowF = 10; highF = 40; }
            else if (animal.id === 'dolphin') { lowF = 20000; highF = 150000; }
            else return;

            var x1 = (Math.log10(Math.max(20, lowF)) - Math.log10(20)) / (Math.log10(200000) - Math.log10(20)) * W;
            var x2 = (Math.log10(highF) - Math.log10(20)) / (Math.log10(200000) - Math.log10(20)) * W;

            var noiseMask2 = 0;
            if (animal.range === 'low') noiseMask2 = noiseLevel * 0.8;
            else if (animal.range === 'mid') noiseMask2 = noiseLevel * 0.6;
            else noiseMask2 = noiseLevel * 0.2;
            var bandAlpha = Math.max(0.1, 1 - noiseMask2 / 100) * 0.5;

            // Extract color components from hex
            var hex = animal.color;
            var cr = parseInt(hex.slice(1, 3), 16);
            var cg = parseInt(hex.slice(3, 5), 16);
            var cb = parseInt(hex.slice(5, 7), 16);

            gfx.fillStyle = 'rgba(' + cr + ',' + cg + ',' + cb + ',' + bandAlpha + ')';
            gfx.fillRect(x1, specY, x2 - x1, specH - 10);
          });

          // Human hearing range
          var hearLow = (Math.log10(20) - Math.log10(20)) / (Math.log10(200000) - Math.log10(20)) * W;
          var hearHigh = (Math.log10(20000) - Math.log10(20)) / (Math.log10(200000) - Math.log10(20)) * W;
          gfx.strokeStyle = 'rgba(255,255,255,0.2)';
          gfx.setLineDash([3, 3]);
          gfx.beginPath(); gfx.moveTo(hearLow, specY); gfx.lineTo(hearLow, specY + specH - 10); gfx.stroke();
          gfx.beginPath(); gfx.moveTo(hearHigh, specY); gfx.lineTo(hearHigh, specY + specH - 10); gfx.stroke();
          gfx.setLineDash([]);
          gfx.fillStyle = 'rgba(255,255,255,0.2)';
          gfx.font = '7px system-ui';
          gfx.textAlign = 'center';
          gfx.fillText('\uD83D\uDC42 Human hearing', (hearLow + hearHigh) / 2, specY - 3);

          soundscapeAnimRef.current = requestAnimationFrame(animate);
        }

        soundscapeAnimRef.current = requestAnimationFrame(animate);
        return function() { running = false; if (soundscapeAnimRef.current) cancelAnimationFrame(soundscapeAnimRef.current); };
      }, [tab, ecoSection, activeSounds, noiseLevel]);


      // ═════════════════════════════════════════
      // MAIN RENDER
      // ═════════════════════════════════════════
      // The header sits on the HOST ground, which is a white card in light and
      // dark but pure BLACK in the contrast theme — where slate-800 measured
      // 1.44:1 and took the tool's own name with it.
      var textColor = isContrast ? 'text-white' : (isDark ? 'text-slate-200' : 'text-slate-800');
      var subtextColor = isContrast ? 'text-white' : (isDark ? 'text-slate-200' : 'text-slate-600');

      // Own the ground in dark (2026-08-23): the header and tab inks already
      // branch on isDark, but the shell painted nothing, so light inks floated
      // on the host's white content card (40 dark violations).
      var activeSpeciesLabel = currentSpeciesData ? currentSpeciesData.name : t('stem.echolocation.select_species_short', 'Choose species');
      return h('div', { className: 'echo-root space-y-2', style: Object.assign({ maxWidth: '100%', overflowX: 'clip', boxSizing: 'border-box' }, isDark ? { background: '#0f172a', borderRadius: 12, padding: 10 } : {}) },
        // Bespoke Bio-Acoustics & Sonar Observatory Hero Workbench Header
        h('section', {
          'data-echo-hero': 'true',
          style: { padding: '8px 12px' },
          className: 'echo-hero-deck ' + (isContrast ? 'echo-hero-deck--hc' : (isDark ? 'echo-hero-deck--dark' : 'echo-hero-deck--light'))
        },
          h('div', { className: 'flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between' },
            h('div', { className: 'flex flex-wrap sm:flex-nowrap items-start gap-3 min-w-0' },
              (!(ctx && ctx.hostOwnsBack) ? (h('button', {
                type: 'button',
                'aria-label': t('stem.echolocation.back_to_stem_lab_menu', 'Back to STEAM Lab menu'),
                onClick: function() { if (setStemLabTool) setStemLabTool(null); },
                className: 'shrink-0 p-2 rounded-xl border border-white/20 bg-white/10 text-white transition-all motion-reduce:transition-none hover:bg-white/20',
                style: { minWidth: 40, minHeight: 40 }
              }, h(ArrowLeft, { size: 18 }))) : null),
              h('span', { className: 'shrink-0 inline-flex items-center justify-center rounded-2xl border border-cyan-300/35 bg-white/10 p-1.5', 'aria-hidden': 'true' },
                h('svg', { viewBox: '0 0 44 44', width: 36, height: 36, 'aria-hidden': 'true', focusable: 'false', style: { display: 'block' } },
                  h('circle', { cx: 22, cy: 22, r: 20, fill: isContrast ? '#000000' : '#0c1228', stroke: isContrast ? '#ffff00' : '#38bdf8', strokeWidth: 1.6 }),
                  h('path', { d: 'M13 24 Q17 15 22 20 Q27 15 31 24 Q26 22 22 25 Q18 22 13 24 Z', fill: isContrast ? '#ffff00' : '#a5b4fc' }),
                  h('path', { d: 'M16 14 A9 9 0 0 1 28 14', fill: 'none', stroke: isContrast ? '#ffffff' : '#22d3ee', strokeWidth: 1.8, strokeLinecap: 'round' }),
                  h('path', { d: 'M12 11 A14 14 0 0 1 32 11', fill: 'none', stroke: isContrast ? '#ffff00' : '#818cf8', strokeWidth: 1.6, strokeLinecap: 'round', strokeOpacity: 0.85 }),
                  h('circle', { cx: 22, cy: 31, r: 2.2, fill: isContrast ? '#ffff00' : '#34d399' })
                )
              ),
              h('div', { className: 'flex-1 min-w-0', style: { minWidth: 'min(100%, 170px)' } },
                h('div', { className: 'flex flex-wrap items-center gap-2 mb-1' },
                  h('span', { className: 'rounded-full px-2.5 py-0.5 text-[0.625rem] font-black uppercase tracking-[0.16em] ' + (isContrast ? 'bg-black text-yellow-300 border border-yellow-300' : 'bg-cyan-400/15 text-cyan-100 border border-cyan-300/30') },
                    t('stem.echolocation.subject_badge', 'Science · Bio-Acoustics & Sonar Studio')),
                  h('span', { className: 'rounded-full px-2 py-0.5 text-[0.625rem] font-bold ' + (isContrast ? 'bg-black text-white border border-white' : 'bg-indigo-400/20 text-indigo-100 border border-indigo-300/30') },
                    activeSpeciesLabel)
                ),
                h('div', { className: 'flex items-center gap-2' },
                  h('span', { className: 'text-xl', 'aria-hidden': 'true' }, '\uD83E\uDD87'),
                  h('span', { className: 'text-lg sm:text-xl font-black text-white tracking-tight' }, t('stem.echolocation.echolocation_lab', 'Echolocation Lab'))),
                h('div', { className: 'text-[0.75rem] mt-0.5 ' + (isContrast ? 'text-white' : 'text-indigo-100/90') }, t('stem.echolocation.see_the_world_through_sound_bat_sonar_', 'See the world through sound \u2014 bat sonar vision, sound wave physics, Doppler effect & acoustic ecology'))
              )
            ),
            // Live Telemetry Pills (Quest Progress)
            h('div', { className: 'flex flex-wrap gap-2 lg:justify-end shrink-0' },
              h('div', { className: 'echo-telemetry-pill' },
                h('span', { 'aria-hidden': 'true' }, '\uD83E\uDD87'),
                h('span', null, t('stem.echolocation.pill_cave', 'Cave: ') + (d.caveMapped ? '\u2713' : '\u2014'))
              ),
              h('div', { className: 'echo-telemetry-pill' },
                h('span', { 'aria-hidden': 'true' }, '\uD83E\uDD8B'),
                h('span', null, t('stem.echolocation.pill_moths', 'Moths: ') + (d.mothsCaught || 0) + '/10')
              ),
              h('div', { className: 'echo-telemetry-pill' },
                h('span', { 'aria-hidden': 'true' }, '\uD83C\uDF0A'),
                h('span', null, t('stem.echolocation.pill_doppler', 'Doppler: ') + (d.dopplerCorrect || 0) + '/5')
              )
            )
          )
        ),

        // Tab bar
        h('div', { className: 'echo-tabbar flex gap-1 flex-wrap p-1 rounded-xl border ' + (isContrast ? 'bg-black border-yellow-300' : (isDark ? 'bg-slate-900/80 border-slate-700' : 'bg-slate-100/90 border-slate-200')), role: 'tablist', 'aria-label': t('stem.echolocation.echolocation_lab_sections', 'Echolocation Lab sections') },
          TABS.map(function(tb, ti) {
            var active = tab === tb.id;
            return h('button', { type: 'button',
              key: tb.id, role: 'tab', id: 'echolocation-tab-' + tb.id,
              'aria-controls': 'echolocation-panel-' + tb.id,
              'aria-selected': active ? 'true' : 'false',
              tabIndex: active ? 0 : -1,
              'aria-label': tb.label + ' tab',
              onClick: function() { upd('tab', tb.id); },
              onKeyDown: function(e) {
                if (e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
                var nextIdx = ti;
                if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); nextIdx = (ti + 1) % TABS.length; }
                else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); nextIdx = (ti - 1 + TABS.length) % TABS.length; }
                else if (e.key === 'Home') { e.preventDefault(); nextIdx = 0; }
                else if (e.key === 'End') { e.preventDefault(); nextIdx = TABS.length - 1; }
                else return;
                upd('tab', TABS[nextIdx].id);
              },
              className: 'flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all motion-reduce:transition-none ' +
                (active
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                  : (isDark ? 'bg-slate-800 text-slate-200 hover:bg-slate-700 hover:text-slate-200' : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-700'))
            }, h('span', { 'aria-hidden': 'true' }, tb.icon), tb.label);
          })
        ),

        // ── Topic-accent hero band per tab ──
        (function() {
          var TAB_META = {
            sonar:    { accent: '#6366f1', ink: isDark ? '#a5b4fc' : '#4338ca', soft: 'rgba(99,102,241,0.10)',  icon: '\uD83E\uDD87', title: t('stem.echolocation.sonar_vision_hearing_as_imaging', 'Sonar Vision \u2014 hearing as imaging'),                  hint: t('stem.echolocation.sonar_hint_v2', 'A bat calls, then listens. The longer the echo takes to come back, the farther away the thing is. Fly, call, and follow the echoes to catch moths.') },
            cave3d:   { accent: '#0891b2', ink: isDark ? '#22d3ee' : '#155e75', soft: 'rgba(8,145,178,0.10)',   icon: '\uD83D\uDD26', title: t('stem.echolocation.3d_cave_map_by_sound', '3D Cave \u2014 map by sound'),                            hint: t('stem.echolocation.cave3d_hint_v2', 'Fly through a dark cave. Each call lights up the walls and insects it bounces off, for a moment. The panel shows how far the nearest wall is from the echo time.') },
            waves:    { accent: '#0ea5e9', ink: isDark ? '#0ea5e9' : '#0369a1', soft: 'rgba(14,165,233,0.10)',  icon: '\uD83C\uDF0A', title: t('stem.echolocation.sound_waves_wavelength_meets_target_si', 'Sound Waves \u2014 wavelength meets target size'),         hint: t('stem.echolocation.waves_hint_v2', 'Wavelength = speed / frequency. At 60 kHz a wave in air is about 5.7 mm long, small enough to bounce off a moth. Higher calls find smaller things but fade sooner.') },
            doppler:  { accent: '#ea580c', ink: isDark ? '#ea580c' : '#9a3412', soft: 'rgba(234,88,12,0.10)',   icon: '\uD83D\uDEA8', title: t('stem.echolocation.doppler_effect_the_moving_prey_signatu', 'Doppler Effect \u2014 the moving-prey signature'),         hint: t('stem.echolocation.doppler_hint_v2', 'A moth flying toward a bat sends back a higher-pitched echo. A moth flying away sends back a lower one. Bats use this to tell which way prey is going.') },
            biology:  { accent: '#9333ea', ink: isDark ? '#d8b4fe' : '#9333ea', soft: 'rgba(147,51,234,0.10)',  icon: '\uD83E\uDDA0', title: t('stem.echolocation.bat_biology_the_auditory_specialist', 'Bat Biology \u2014 the auditory specialist'),              hint: t('stem.echolocation.biology_hint_v2', 'Bats make calls in the voice box (or click the tongue), catch echoes with big ears, and use a large hearing part of the brain to make sense of them.') },
            ecology:  { accent: '#16a34a', ink: isDark ? '#16a34a' : '#166534', soft: 'rgba(22,163,74,0.10)',   icon: '\uD83C\uDF33', title: t('stem.echolocation.acoustic_ecology_a_soundscape_we_can_t', 'Acoustic Ecology \u2014 a soundscape we can\u2019t hear'),  hint: t('stem.echolocation.ecology_hint_v2', 'Many animals call at pitches people cannot hear. Each kind tends to use its own range, like radio stations. Human noise can drown them out.') },
            sweepHunt: { accent: '#22d3ee', ink: isDark ? '#22d3ee' : '#155e75', soft: 'rgba(34,211,238,0.10)', icon: '🎯', title: t('stem.echolocation.sweep_discovery_tune_the_chirp', 'Sweep Discovery — tune the chirp'), hint: t('stem.echolocation.sweep_hint_v2', 'Change the lowest pitch, highest pitch and length of a call, and see which of four real call types it makes. Open exploring: no score.') }
          };
          var meta = TAB_META[tab] || TAB_META.sonar;
          return h('div', { role: 'tabpanel', id: 'echolocation-panel-' + tab,
            'aria-labelledby': 'echolocation-tab-' + tab, tabIndex: 0,
            style: {
              margin: '0 0 6px',
              padding: '7px 10px',
              borderRadius: 10,
              background: 'linear-gradient(135deg, ' + meta.soft + ' 0%, rgba(255,255,255,0) 100%)' + (isDark ? ', #0f172a' : ''),
              border: '1px solid ' + meta.accent + '55',
              borderLeft: '4px solid ' + meta.accent,
              display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap'
            }
          },
            h('div', { style: { fontSize: 22, flexShrink: 0 }, 'aria-hidden': 'true' }, meta.icon),
            h('div', { style: { flex: 1, minWidth: 'min(100%, 200px)' } },
              h('h3', { style: { color: meta.ink, fontSize: 14, fontWeight: 900, margin: 0, lineHeight: 1.2 } }, meta.title),
              h('p', { style: { margin: '2px 0 0', color: (isDark ? '#cbd5e1' : '#475569'), fontSize: 12, lineHeight: 1.35 } }, meta.hint)
            )
          );
        })(),

        // Tab content
        tab === 'sonar' && renderSonarTab(),
        tab === 'cave3d' && renderCave3dTab(),
        tab === 'waves' && renderWavesTab(),
        tab === 'doppler' && renderDopplerTab(),
        tab === 'biology' && renderBiologyTab(),
        tab === 'ecology' && renderEcologyTab(),
        tab === 'sweepHunt' && (function() {
          var rawIq = (d.sweepHunt && typeof d.sweepHunt === 'object' && !Array.isArray(d.sweepHunt)) ? d.sweepHunt : {};
          var iq = {
            fmin: (typeof rawIq.fmin === 'number' && isFinite(rawIq.fmin)) ? clamp(rawIq.fmin, 10, 200) : 40,
            fmax: (typeof rawIq.fmax === 'number' && isFinite(rawIq.fmax)) ? clamp(rawIq.fmax, 10, 200) : 100,
            sweepMs: (typeof rawIq.sweepMs === 'number' && isFinite(rawIq.sweepMs)) ? clamp(rawIq.sweepMs, 1, 100) : 50,
            hypothesis: typeof rawIq.hypothesis === 'string' ? rawIq.hypothesis : '',
            stuckRevealed: !!rawIq.stuckRevealed,
            understood: !!rawIq.understood,
            explanation: typeof rawIq.explanation === 'string' ? rawIq.explanation : '',
            log: Array.isArray(rawIq.log) ? rawIq.log : []
          };
          function setIQ(patch) { upd('sweepHunt', Object.assign({}, iq, patch)); }
          var bandwidth = iq.fmax - iq.fmin;
          var category;
          if (bandwidth < 20 && iq.sweepMs > 30) category = 'cf';
          else if (bandwidth >= 50 && iq.sweepMs < 20) category = 'fm';
          else if (bandwidth >= 30) category = 'mixed';
          else category = 'narrow';
          var cMeta = {
            cf:     { label: t('stem.echolocation.cf_constant_frequency', '🎵 CF (constant-frequency)'),     color: isContrast ? '#ffff00' : (isDark ? '#c4b5fd' : '#7c3aed'), bg: isDark ? 'rgba(124,58,237,0.18)' : '#f5f3ff', border: isContrast ? '#ffff00' : '#c4b5fd', desc: t('stem.echolocation.long_narrow_band_call_horseshoe_bat_st', 'Long narrow-band call. Horseshoe-bat style. Detects fluttering prey.') },
            fm:     { label: t('stem.echolocation.fm_chirp_sweep', '〽️ FM (chirp/sweep)'),            color: isContrast ? '#ffff00' : (isDark ? '#fca5a5' : '#b91c1c'), bg: isDark ? 'rgba(185,28,28,0.18)' : '#fef2f2', border: isContrast ? '#ffff00' : '#fca5a5', desc: t('stem.echolocation.short_broadband_sweep_most_microbats_e', 'Short broadband sweep. Most microbats. Excellent range/distance.') },
            mixed:  { label: t('stem.echolocation.mixed_cf_fm', '🎶 Mixed CF-FM'),                 color: isContrast ? '#ffff00' : (isDark ? '#67e8f9' : '#0e7490'), bg: isDark ? 'rgba(14,116,144,0.18)' : '#ecfeff', border: isContrast ? '#ffff00' : '#67e8f9', desc: t('stem.echolocation.long_tailed_bat_style_long_cf_terminal', 'Long-tailed bat style. Long CF + terminal FM chirp.') },
            narrow: { label: t('stem.echolocation.narrow_short_tone', '🔉 Narrow short tone'),           color: isContrast ? '#ffff00' : (isDark ? '#fcd34d' : '#b45309'), bg: isDark ? 'rgba(180,83,9,0.18)' : '#fffbeb', border: isContrast ? '#ffff00' : '#fcd34d', desc: t('stem.echolocation.limited_band_less_useful_for_echolocat', 'Limited band. Less useful for echolocation.') }
          }[category];
          // Live spectrogram path (freq kHz vs time ms)
          var spX0 = 44, spX1 = 356, spY0 = 14, spY1 = 96;
          var spW = spX1 - spX0, spH = spY1 - spY0;
          var yHi = spY1 - ((Math.max(iq.fmin, iq.fmax) - 10) / 190) * spH;
          var yLo = spY1 - ((Math.min(iq.fmin, iq.fmax) - 10) / 190) * spH;
          var xEnd = spX0 + Math.max(8, (iq.sweepMs / 100) * spW);
          var sweepPath = category === 'mixed'
            ? ('M ' + spX0 + ' ' + yHi.toFixed(1) + ' L ' + (spX0 + (xEnd - spX0) * 0.65).toFixed(1) + ' ' + yHi.toFixed(1) + ' Q ' + (spX0 + (xEnd - spX0) * 0.85).toFixed(1) + ' ' + ((yHi + yLo) / 2).toFixed(1) + ' ' + xEnd.toFixed(1) + ' ' + yLo.toFixed(1))
            : ('M ' + spX0 + ' ' + yHi.toFixed(1) + ' Q ' + ((spX0 + xEnd) / 2).toFixed(1) + ' ' + ((yHi + yLo) / 2 + (yLo - yHi) * 0.15).toFixed(1) + ' ' + xEnd.toFixed(1) + ' ' + yLo.toFixed(1));
          return h('div', { className: 'echo-sweep-panel p-4 rounded-xl border ' + (isContrast ? 'bg-black border-yellow-300 text-white' : (isDark ? 'bg-slate-800/80 border-purple-700/60 text-slate-100' : 'bg-white border-purple-300 text-slate-800')) },
            h('h3', { className: 'text-sm font-black mb-1 ' + (isContrast ? 'text-yellow-300' : (isDark ? 'text-purple-300' : 'text-purple-700')) }, t('stem.echolocation.sonar_sweep_discovery', '🎵 Sonar sweep discovery')),
            h('p', { className: 'text-[0.75rem] mb-3 leading-relaxed ' + (isContrast ? 'text-white' : (isDark ? 'text-slate-300' : 'text-slate-700')) }, t('stem.echolocation.adjust_min_max_frequency_and_sweep_dur', 'Adjust min/max frequency and sweep duration. Widget classifies call type into 4 discrete categories used by real bats. No score, no reveal.')),
            h('div', { className: 'mb-3 p-3 rounded-xl text-center', style: { background: isContrast ? '#000000' : cMeta.bg, border: '2px solid ' + cMeta.border } },
              h('div', { className: 'text-base font-black', style: { color: cMeta.color } }, cMeta.label),
              h('div', { className: 'text-[0.6875rem] mt-1 ' + (isContrast ? 'text-white' : (isDark ? 'text-slate-200' : 'text-slate-700')) }, cMeta.desc),
              h('div', { className: 'text-[0.625rem] mt-1 font-mono ' + (isContrast ? 'text-yellow-300' : (isDark ? 'text-slate-300' : 'text-slate-600')) }, 'BW = ' + bandwidth + ' kHz, dur = ' + iq.sweepMs + ' ms')
            ),
            // Live Call Spectrogram SVG
            h('div', { className: 'mb-3 rounded-xl p-2 border ' + (isContrast ? 'bg-black border-white' : 'bg-slate-950 border-slate-700') },
              h('svg', { viewBox: '0 0 380 120', 'aria-hidden': 'true', focusable: 'false', className: 'w-full', style: { maxHeight: 132, display: 'block' } },
                h('rect', { x: spX0, y: spY0, width: spW, height: spH, fill: isContrast ? '#000000' : '#0b1120', stroke: isContrast ? '#ffffff' : '#334155', strokeWidth: 1 }),
                [50, 100, 150].map(function(fk) {
                  var gy = spY1 - ((fk - 10) / 190) * spH;
                  return h('g', { key: fk },
                    h('line', { x1: spX0, y1: gy, x2: spX1, y2: gy, stroke: isContrast ? '#64748b' : 'rgba(148,163,184,0.2)', strokeDasharray: '3 3' }),
                    h('text', { x: spX0 - 6, y: gy + 3, textAnchor: 'end', fontSize: 10, fill: '#cbd5e1' }, fk + 'k')
                  );
                }),
                h('path', { d: sweepPath, fill: 'none', stroke: isContrast ? '#ffff00' : cMeta.color, strokeWidth: 4, strokeLinecap: 'round' }),
                h('circle', { cx: spX0, cy: yHi, r: 4, fill: isContrast ? '#ffff00' : '#38bdf8' }),
                h('circle', { cx: xEnd, cy: yLo, r: 4, fill: isContrast ? '#ffffff' : '#f472b6' }),
                h('text', { x: spX0, y: 114, fontSize: 10, fill: '#cbd5e1' }, '0 ms'),
                h('text', { x: Math.round((spX0 + spX1) / 2), y: 114, textAnchor: 'middle', fontSize: 10, fill: '#94a3b8' }, t('stem.echolocation.spec_time_axis', 'Call Spectrogram (Time ms)')),
                h('text', { x: spX1, y: 114, textAnchor: 'end', fontSize: 10, fill: '#cbd5e1' }, '100 ms')
              )
            ),
            // Starter Call Presets
            h('div', { className: 'flex flex-wrap items-center gap-1.5 mb-3', role: 'group', 'aria-label': t('stem.echolocation.sweep_presets_group', 'Bat call type presets') },
              h('span', { className: 'text-[0.6875rem] font-bold ' + (isContrast ? 'text-white' : (isDark ? 'text-slate-200' : 'text-slate-700')) }, t('stem.echolocation.call_presets', 'Try a call:')),
              [
                { label: t('stem.echolocation.preset_cf', 'Horseshoe CF'), fmin: 78, fmax: 84, sweepMs: 65 },
                { label: t('stem.echolocation.preset_fm', 'Microbat FM'), fmin: 30, fmax: 110, sweepMs: 8 },
                { label: t('stem.echolocation.preset_mixed', 'Mixed CF-FM'), fmin: 40, fmax: 85, sweepMs: 45 },
                { label: t('stem.echolocation.preset_narrow', 'Short Narrow'), fmin: 50, fmax: 62, sweepMs: 12 }
              ].map(function(cp) {
                return h('button', {
                  key: cp.label, type: 'button',
                  onClick: function() { setIQ({ fmin: cp.fmin, fmax: cp.fmax, sweepMs: cp.sweepMs }); },
                  className: 'echo-preset-chip px-2.5 py-1 rounded-full text-[0.6875rem] font-bold border transition-all motion-reduce:transition-none ' + (isDark ? 'bg-slate-900 text-purple-200 border-purple-600/60 hover:bg-purple-900/50' : 'bg-purple-50 text-purple-800 border-purple-300 hover:bg-purple-100')
                }, cp.label);
              })
            ),
            h('div', { className: 'grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3' },
              [{ k: 'fmin', l: 'Min freq (kHz)', mn: 10, mx: 200, st: 1 },
               { k: 'fmax', l: 'Max freq (kHz)', mn: 10, mx: 200, st: 1 },
               { k: 'sweepMs', l: 'Sweep (ms)',  mn: 1,  mx: 100, st: 1 }].map(function(s) {
                return h('div', { key: s.k },
                  h('label', { htmlFor: 'sh-' + s.k, className: 'block text-[0.6875rem] font-bold ' + (isContrast ? 'text-white' : (isDark ? 'text-slate-200' : 'text-slate-700')) }, s.l + ': ', h('span', { className: 'font-mono ' + (isContrast ? 'text-yellow-300' : (isDark ? 'text-purple-300' : 'text-purple-700')) }, iq[s.k])),
                  h('input', { id: 'sh-' + s.k, type: 'range', min: s.mn, max: s.mx, step: s.st, value: iq[s.k],
                    onChange: function(e) { var p = {}; p[s.k] = parseInt(e.target.value, 10); setIQ(p); },
                    className: 'w-full accent-purple-500', 'aria-label': s.l }));
              })
            ),
            h('div', { className: 'flex gap-2 items-center flex-wrap mb-3' },
              h('button', { type: 'button', onClick: function() { setIQ({ log: (iq.log || []).concat([{ mn: iq.fmin, mx: iq.fmax, dur: iq.sweepMs, c: category }]).slice(-8) }); }, className: 'px-2.5 py-1 rounded text-[0.6875rem] font-bold border ' + (isContrast ? 'bg-black text-yellow-300 border-yellow-300' : (isDark ? 'bg-slate-700 text-slate-100 border-slate-500' : 'bg-slate-100 text-slate-700 border-slate-300')) }, t('stem.echolocation.log', '📋 Log')),
              h('button', { type: 'button', onClick: function() { setIQ({ fmin: 40, fmax: 100, sweepMs: 50, log: [], hypothesis: '', stuckRevealed: false, understood: false, explanation: '' }); }, className: 'px-2.5 py-1 rounded text-[0.6875rem] font-semibold border ' + (isContrast ? 'bg-black text-white border-white' : (isDark ? 'bg-slate-800 text-slate-200 border-slate-600' : 'bg-white text-slate-600 border-slate-300')) }, t('stem.echolocation.reset', '↺ Reset'))
            ),
            iq.log && iq.log.length > 0 && h('div', { className: 'flex flex-wrap gap-1.5 mb-3' },
              iq.log.map(function(entry, li) {
                return h('span', { key: li, className: 'px-2 py-0.5 rounded-full text-[0.625rem] font-mono font-bold border ' + (isContrast ? 'bg-black text-yellow-300 border-yellow-300' : (isDark ? 'bg-slate-900 text-cyan-200 border-cyan-700/60' : 'bg-slate-100 text-slate-700 border-slate-300')) },
                  entry.mn + '–' + entry.mx + ' kHz · ' + entry.dur + 'ms → ' + String(entry.c).toUpperCase());
              })
            ),
            h('textarea', { value: iq.hypothesis || '', onChange: function(e) { setIQ({ hypothesis: e.target.value }); }, 'aria-label': t('stem.echolocation.hypothesis_input', 'Sonar call-type hypothesis'), placeholder: t('stem.echolocation.hypothesis_when_does_the_call_become_f', 'Hypothesis: When does the call become FM vs CF?'),
              className: 'w-full text-[0.75rem] border rounded p-2 font-mono leading-snug mb-3 ' + (isContrast ? 'bg-black text-white border-yellow-300' : (isDark ? 'bg-slate-900 text-slate-100 border-slate-600' : 'bg-white text-slate-800 border-slate-300')), rows: 3 }),
            !iq.stuckRevealed && h('button', { type: 'button', onClick: function() { setIQ({ stuckRevealed: true }); }, className: 'px-2.5 py-1 rounded text-[0.6875rem] font-bold border mb-3 ' + (isContrast ? 'bg-black text-yellow-300 border-yellow-300' : (isDark ? 'bg-amber-900/40 text-amber-200 border-amber-600' : 'bg-amber-50 text-amber-800 border-amber-300')) }, t('stem.echolocation.stuck_show_open_prompts', '🤔 Stuck — show open prompts')),
            iq.stuckRevealed && h('div', { className: 'p-3 rounded border text-[0.6875rem] leading-relaxed mb-3 ' + (isContrast ? 'bg-black text-white border-yellow-300' : (isDark ? 'bg-amber-900/30 border-amber-700 text-amber-100' : 'bg-amber-50 border-amber-200 text-slate-700')) },
              h('ul', { className: 'list-disc pl-5 space-y-1' },
                h('li', null, t('stem.echolocation.bats_use_cf_for_cluttered_environments', 'Bats use CF for cluttered environments, FM for open. Investigate why.')),
                h('li', null, t('stem.echolocation.find_two_settings_producing_the_same_c', 'Find two settings producing the same category.')))),
            h('div', { className: 'p-3 rounded border ' + (isContrast ? 'bg-black border-yellow-300' : (isDark ? 'bg-emerald-900/30 border-emerald-700' : 'bg-emerald-50 border-emerald-200')) },
              h('label', { className: 'flex items-center gap-2 text-[0.75rem] font-bold cursor-pointer ' + (isContrast ? 'text-yellow-300' : (isDark ? 'text-emerald-200' : 'text-emerald-800')) },
                h('input', { type: 'checkbox', checked: !!iq.understood, onChange: function(e) { setIQ({ understood: e.target.checked }); }, className: 'w-4 h-4' }),
                t('stem.echolocation.i_understand_explain_in_own_words', 'I understand — explain in own words')),
              iq.understood && h('textarea', { value: iq.explanation || '', onChange: function(e) { setIQ({ explanation: e.target.value }); }, 'aria-label': t('stem.echolocation.explanation_input', 'Sonar call-type explanation'), placeholder: t('stem.echolocation.explain_why_call_shape_bandwidth_durat', 'Explain why call shape (bandwidth + duration) determines suitability for different prey.'),
                className: 'w-full text-[0.75rem] border rounded p-2 font-mono leading-snug mt-2 ' + (isContrast ? 'bg-black text-white border-yellow-300' : (isDark ? 'bg-slate-900 text-slate-100 border-emerald-600' : 'bg-white text-slate-800 border-emerald-300')), rows: 4 })),
            h('div', { className: 'mt-2 text-[0.625rem] italic ' + (isContrast ? 'text-white' : (isDark ? 'text-slate-300' : 'text-slate-500')) }, t('stem.echolocation.design_note_discrete_4_category_sonar_', 'Design note: discrete 4-category sonar marker; no detection-rate score; no reveal — by design.'))
          );
        })(),
        h(EcholocationSheetExportBar, {
          React: React,
          isDark: isDark,
          isContrast: isContrast,
          onExport: function() {
            var esc = function(s) {
              return String(s == null ? '' : s)
                .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
            };
            var iqData = (d.sweepHunt && typeof d.sweepHunt === 'object') ? d.sweepHunt : {};
            var fmin = iqData.fmin != null ? iqData.fmin : 40;
            var fmax = iqData.fmax != null ? iqData.fmax : 100;
            var sweepMs = iqData.sweepMs != null ? iqData.sweepMs : 50;
            var metaRows = [
              ['Active Tab', String(tab || 'sonar')],
              ['Moths Caught via Sonar', String(d.mothsCaught || 0)],
              ['Doppler Shifts Identified', String(d.dopplerCorrect || 0)],
              ['Cave Sonar Mapping', d.caveMapped ? 'Mapped' : 'In Progress'],
              ['Sweep Inquiry Parameters', String(fmin) + '\u2013' + String(fmax) + ' kHz, ' + String(sweepMs) + ' ms duration']
            ].map(function(r) {
              return '<tr><th scope="row">' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td></tr>';
            }).join('');
            var html = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
              '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; script-src \'none\'; connect-src \'none\'; object-src \'none\'; base-uri \'none\'; form-action \'none\'">' +
              '<meta name="referrer" content="no-referrer"><title>Echolocation Lab Sheet</title>' +
              '<style>body{font-family:system-ui,-apple-system,sans-serif;max-width:780px;margin:24px auto;padding:0 16px;color:#0f172a;line-height:1.5;}h1{color:#3730a3;margin:0 0 6px;}h2{color:#4338ca;margin:18px 0 6px;font-size:16px;}.idbar{display:flex;flex-wrap:wrap;gap:14px;border:1px solid #cbd5e1;border-radius:8px;padding:10px 12px;margin:12px 0;font-size:13px;}table{width:100%;border-collapse:collapse;margin:12px 0;}th,td{border:1px solid #cbd5e1;padding:8px 10px;text-align:left;vertical-align:top;}th{background:#eef2ff;}.box{border:1.5px solid #4f46e5;border-radius:8px;padding:12px;background:#eef2ff;margin-top:14px;}@media print{body{margin:0;}}@media (prefers-reduced-motion: reduce){*{animation:none!important;transition:none!important;}}@media (forced-colors: active){.box,.idbar,th,td{border-color:CanvasText;}}</style></head><body><main>' +
              '<h1>AlloFlow Echolocation Lab Sheet</h1>' +
              '<p>Zero-PII printable offline acoustics lab sheet \u00B7 Bat sonar vision, ultrasonic frequency sweeps (FM/CF), echo ranging, and Doppler shift.</p>' +
              '<div class="idbar"><span><strong>Name:</strong> ________________________</span><span><strong>Date:</strong> ______________</span><span><strong>Class:</strong> ______________</span></div>' +
              '<table><tbody>' + metaRows + '</tbody></table>' +
              '<h2>Acoustic Physics Reference</h2><table><thead><tr><th>Concept</th><th>Formula / Meaning</th></tr></thead><tbody>' +
              '<tr><td><strong>Echo Distance</strong></td><td>d = (v \u00D7 \u0394t) / 2, where speed of sound v \u2248 343 m/s in air</td></tr>' +
              '<tr><td><strong>FM vs. CF Calls</strong></td><td>Broadband FM sweeps localize precise range; narrowband CF calls detect Doppler flutter in clutter.</td></tr>' +
              '</tbody></table>' +
              '<div class="box"><strong>Student Acoustic Reflection</strong>' +
              '<p>1. If an echo returns in 10 ms (0.010 s), how far away is the insect target? Show your calculation:<br>________________________________________________________________________</p>' +
              '<p>2. Compare why a bat changes call bandwidth and duration when switching from open sky to dense forest:<br>________________________________________________________________________</p></div>' +
              '</main></body></html>';
            try {
              var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
              var url = URL.createObjectURL(blob);
              var a = document.createElement('a');
              a.href = url;
              a.download = 'alloflow-echolocation-lab-sheet.html';
              a.rel = 'noopener noreferrer';
              document.body.appendChild(a);
              a.click();
              document.body.removeChild(a);
              setTimeout(function() { try { URL.revokeObjectURL(url); } catch (_) {} }, 1200);
              srAnnounce(t('stem.echolocation.sr_sheet_exported', 'Exported printable zero-PII Echolocation Lab Sheet (.html).'));
              if (typeof addToast === 'function') addToast(t('stem.echolocation.toast_sheet_exported', 'Echolocation Lab Sheet (.html) downloaded'), 'success');
            } catch (_) {}
          },
          ariaLabel: t('stem.echolocation.export_lab_sheet_aria', 'Export printable zero-PII Echolocation Lab Sheet HTML'),
          label: '\uD83D\uDDA8\uFE0F ' + t('stem.echolocation.export_lab_sheet', 'Lab Sheet (.html)')
        })
      );
    }
  });

})();
} // end duplicate guard
