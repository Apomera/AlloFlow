// ============================================================
// stem_tool_gamestudio.js — Game Design Studio (STEAM Lab)
// Standalone CDN plugin — extracted & enhanced
// ============================================================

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

(function() {
  'use strict';
  (function(){if(typeof document==='undefined'||!document.head||document.getElementById('allo-gamestudio-mob200-css'))return;var _m=document.createElement('style');_m.id='allo-gamestudio-mob200-css';_m.textContent="@media screen and (max-width:480px){[data-stem-tool-shell=\"gameStudio\"],[data-stem-tool-shell=\"gameStudio\"] :is(main,section,article,div,label,form,fieldset,nav,header,aside,ul,li){box-sizing:border-box;min-width:0;max-width:100%}[data-stem-tool-shell=\"gameStudio\"] .flex{flex-wrap:wrap}[data-stem-tool-shell=\"gameStudio\"] .grid{grid-template-columns:minmax(0,1fr)}[data-stem-tool-shell=\"gameStudio\"] table{display:block;max-width:100%;overflow-x:auto}[data-stem-tool-shell=\"gameStudio\"] .whitespace-nowrap{white-space:normal}[data-stem-tool-shell=\"gameStudio\"] :is(select,input,textarea){box-sizing:border-box;max-width:100%;min-width:0}[data-stem-tool-shell=\"gameStudio\"] :is(h1,h2,h3,h4,th,td,p,span,button,a,[role=\"tab\"],summary,details,li){max-width:100%;min-width:0;overflow-wrap:anywhere;word-break:break-word}[data-stem-tool-shell=\"gameStudio\"] :is(button,a){white-space:normal}}";document.head.appendChild(_m);})();
  // ── Reduced motion CSS (WCAG 2.3.3) — shared across all STEAM Lab tools ──
  // Contrast theme: hovered buttons, owned by this tool (allo-gamestudio-hc-extra-css).
  (function() {
    if (typeof document === 'undefined' || !document.head || document.getElementById('allo-gamestudio-hc-extra-css')) return;
    var st = document.createElement('style');
    st.id = 'allo-gamestudio-hc-extra-css';
    st.textContent = "@media screen{.theme-contrast [data-stem-tool-shell=\"gameStudio\"] button:hover:not(#hc-h):not(#hc-h):not(#hc-h):not(#hc-h){background-color:#00ff00!important;background-image:none!important;color:#000!important;-webkit-text-fill-color:#000!important}.theme-contrast [data-stem-tool-shell=\"gameStudio\"] button:hover:not(#hc-h):not(#hc-h):not(#hc-h):not(#hc-h) *{color:#000!important;-webkit-text-fill-color:#000!important}.theme-contrast [data-stem-tool-shell=\"gameStudio\"] button:hover:not(#hc-h):not(#hc-h):not(#hc-h):not(#hc-h) *:not(:empty):not(svg,svg *,canvas,img,video){background-color:#00ff00!important;background-image:none!important}.theme-contrast [data-stem-tool-shell=\"gameStudio\"] button:hover:not(#hc-h):not(#hc-h):not(#hc-h):not(#hc-h):is([aria-label],[title]):not(:has(*)){text-shadow:0 0 1px #000,0 0 1px #000,0 0 1px #000!important}}";
    document.head.appendChild(st);
  })();
  (function() {
    if (document.getElementById('allo-stem-motion-reduce-css')) return;
    var st = document.createElement('style');
    st.id = 'allo-stem-motion-reduce-css';
    st.textContent = '@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; } }';
    document.head.appendChild(st);
  })();

  // ── Windows High Contrast / forced-colors parity (WCAG 1.4.11 / 2.4.7) ──
  (function() {
    if (typeof document === 'undefined' || !document.head || document.getElementById('allo-gamestudio-forced-colors-css')) return;
    var st = document.createElement('style');
    st.id = 'allo-gamestudio-forced-colors-css';
    var scopes = ['[data-stem-tool-shell="gameStudio"]', '.gs-hero', '.gs-card'];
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
      '  ' + S(':is(section,article,details,[role="region"],[role="dialog"],[role="tabpanel"],[role="alert"],[role="status"],table,th,td,.gs-card)') + ' { forced-color-adjust: auto; border: 1px solid CanvasText !important; background: Canvas !important; color: CanvasText !important; box-shadow: none !important; }',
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

  // WCAG 1.4.3 high contrast: the pale rose header goes black
  (function() {
    if (typeof document === 'undefined' || !document.head || document.getElementById('allo-gamestudio-hc-css')) return;
    var st = document.createElement('style');
    st.id = 'allo-gamestudio-hc-css';
    st.textContent = "@media screen{.theme-contrast [data-stem-tool-shell=\"gameStudio\"] [style*=\"gradient(\"][style*=\"rgb(255, 241, 242)\"]:not(:empty):not(svg,canvas,video,iframe,object){background:#000!important}}";
    document.head.appendChild(st);
  })();
  // Studio workbench visual polish + reduced-motion + contrast parity
  (function() {
    if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || document.getElementById('allo-gamestudio-studio-css')) return;
    var st = document.createElement('style');
    st.id = 'allo-gamestudio-studio-css';
    st.textContent = [
      '#allo-game-studio .gs-panel { box-shadow: 0 6px 18px -10px rgba(136,19,55,0.18); transition: border-color 0.15s ease, box-shadow 0.15s ease; }',
      '#allo-game-studio .gs-card-hover { transition: transform 0.14s ease, box-shadow 0.14s ease, border-color 0.14s ease; }',
      '#allo-game-studio .gs-card-hover:hover { transform: translateY(-1px); box-shadow: 0 8px 18px -10px rgba(136,19,55,0.28); }',
      '#allo-game-studio button:focus-visible, #allo-game-studio select:focus-visible, #allo-game-studio input:focus-visible, #allo-game-studio textarea:focus-visible { outline: 3px solid #be123c !important; outline-offset: 2px !important; }',
      '@keyframes gs-halo-pulse { 0%, 100% { filter: drop-shadow(0 2px 3px rgba(2,6,23,0.75)) drop-shadow(0 0 4px rgba(251,191,36,0.55)); } 50% { filter: drop-shadow(0 2px 3px rgba(2,6,23,0.75)) drop-shadow(0 0 9px rgba(251,191,36,0.9)); } }',
      '@keyframes gs-cursor-pulse { 0%, 100% { box-shadow: inset 0 0 0 2px rgba(251,191,36,0.92), 0 0 0 1px rgba(251,191,36,0.35); } 50% { box-shadow: inset 0 0 0 2.5px rgba(253,224,71,1), 0 0 10px rgba(251,191,36,0.65); } }',
      '@keyframes gs-player-aura { 0%, 100% { transform: scale(1); filter: drop-shadow(0 2px 3px rgba(2,6,23,0.85)) drop-shadow(0 0 5px rgba(196,181,253,0.78)); } 50% { transform: scale(1.06); filter: drop-shadow(0 3px 4px rgba(2,6,23,0.85)) drop-shadow(0 0 10px rgba(167,139,250,0.98)); } }',
      '@keyframes gs-portal-pulse { 0%, 100% { transform: scale(0.95) rotate(-4deg); opacity: 0.9; } 50% { transform: scale(1.08) rotate(4deg); opacity: 1; } }',
      '@keyframes gs-lava-shimmer { 0%, 100% { opacity: 0.9; } 50% { opacity: 1; filter: brightness(1.12); } }',
      '@keyframes gs-sprite-bob { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-1.2px); } }',
      '@keyframes gs-loop-flow { to { stroke-dashoffset: -14; } }',
      '@keyframes gs-curve-beacon { 0% { opacity: 0.72; transform: scale(0.9); } 100% { opacity: 0.05; transform: scale(2.15); } }',
      '#allo-game-studio .gs-glow-collect { animation: gs-halo-pulse 2.2s ease-in-out infinite; }',
      '#allo-game-studio .gs-tile-cell { transition: transform 0.1s ease, filter 0.12s ease; }',
      // The app makes every [role=button] 44 px tall on touch screens; that stretched map squares and sprite pixels into tall bars. They stay square.
      '#allo-game-studio [data-gs-cell], #allo-game-studio [data-gs-px] { min-height: 0 !important; }',
      '#allo-game-studio .gs-tile-cell:hover { filter: brightness(1.12); z-index: 2; }',
      '#allo-game-studio .gs-tile-cell-cur { position: relative; z-index: 3; animation: gs-cursor-pulse 1.5s ease-in-out infinite; }',
      '#allo-game-studio .gs-pixel-cell-cur { position: relative; z-index: 3; outline: 2px solid #be123c; outline-offset: -2px; animation: gs-cursor-pulse 1.6s ease-in-out infinite; }',
      '#allo-game-studio .gs-player-aura { display: inline-block; animation: gs-player-aura 1.9s ease-in-out infinite; }',
      '#allo-game-studio .gs-portal-pulse { display: inline-block; animation: gs-portal-pulse 2.4s ease-in-out infinite; }',
      '#allo-game-studio .gs-lava-shimmer { animation: gs-lava-shimmer 2.1s ease-in-out infinite; }',
      '#allo-game-studio .gs-sprite-bob { animation: gs-sprite-bob 2.2s ease-in-out infinite; }',
      '#allo-game-studio .gs-loop-flow { animation: gs-loop-flow 1.4s linear infinite; }',
      '#allo-game-studio .gs-curve-beacon { transform-box: fill-box; transform-origin: center; animation: gs-curve-beacon 2.2s ease-out infinite; }',
      '@media screen{.theme-contrast #allo-game-studio .gs-hero, .theme-contrast #allo-game-studio .gs-panel, .theme-contrast #allo-game-studio .gs-bezel { background: #000000 !important; color: #ffffff !important; border-color: #fbbf24 !important; box-shadow: none !important; }}',
      '@media screen{.theme-contrast #allo-game-studio .gs-glow-collect, .theme-contrast #allo-game-studio .gs-player-aura, .theme-contrast #allo-game-studio .gs-portal-pulse, .theme-contrast #allo-game-studio .gs-lava-shimmer, .theme-contrast #allo-game-studio .gs-sprite-bob, .theme-contrast #allo-game-studio .gs-loop-flow, .theme-contrast #allo-game-studio .gs-curve-beacon, .theme-contrast #allo-game-studio .gs-tile-cell-cur, .theme-contrast #allo-game-studio .gs-pixel-cell-cur { animation: none !important; filter: none !important; }}',
      '@media screen{.theme-contrast #allo-game-studio .gs-tile-cell-cur, .theme-contrast #allo-game-studio .gs-pixel-cell-cur { outline: 2px solid #ffff00 !important; outline-offset: -2px !important; box-shadow: none !important; }}',
      '@media screen{.theme-contrast #allo-game-studio .gs-fx-canvas { display: none !important; }}',
      '@media screen{.theme-contrast #allo-game-studio .gs-curve-beacon { opacity: 0 !important; }}',
      // High contrast: every map square and sprite pixel gets a black edge on a yellow grid, so each one stands out whatever its color.
      '@media screen{.theme-contrast #allo-game-studio .gs-paint-grid { background: #ffff00 !important; }}',
      '@media screen{.theme-contrast #allo-game-studio [data-gs-cell], .theme-contrast #allo-game-studio [data-gs-px] { border: 1px solid #000000 !important; }}',
      // The app inks every span yellow there; danger counts sit on light tiles, so give them a black chip.
      '@media screen{.theme-contrast #allo-game-studio .gs-danger-num { background: #000000 !important; color: #ffff00 !important; padding: 0 3px; border-radius: 3px; }}',
      // Buttons turn black there, so the color swatch shows on its child, inset to leave room for the selected ring.
      '@media screen{.theme-contrast #allo-game-studio .gs-swatch-fill { inset: 4px !important; }}',
      '@media screen{.theme-contrast #allo-game-studio .gs-chart-ink { fill: #ffff00 !important; }}',
    '@media screen{.theme-contrast #allo-game-studio [data-gs-path-cell="path"] { background: #000000 !important; box-shadow: inset 0 0 0 3px #ffff00 !important; }}',
      '@media screen{.theme-contrast #allo-game-studio .gs-curve-bar { background-color: #ffff00 !important; border-color: #ffff00 !important; }}',
      '@media screen{.theme-contrast #allo-game-studio .gs-curve-none { border-color: #ffff00 !important; }}',
      // On phones the lab shell drops every inline min-width, which squeezed one-character buttons to 15px.
      '#allo-game-studio button[style*="min-width: 44px"] { min-width: 44px !important; }',
      // It also wraps every flex row. An icon, bullet or radio button has to stay beside its own words.
      '#allo-game-studio .gs-row { flex-wrap: nowrap; } #allo-game-studio .gs-row > :first-child { flex: none; }',
      // Finger-sized fold-out headings and menus.
      '#allo-game-studio details > summary { padding-top: 14px; padding-bottom: 14px; } #allo-game-studio select { min-height: 44px; }',
      '#allo-game-studio input[type="range"], #allo-game-studio .gs-tuner button { min-height: 44px !important; } #allo-game-studio label[for="dt-und"] { min-height: 44px; display: flex; align-items: center; }',
      '#allo-game-studio .gs-nums :is(th, td) { overflow-wrap: normal; word-break: normal; }',
      '@media screen{.theme-contrast #allo-game-studio details > summary { border: 2px solid #ffff00 !important; border-radius: 8px; padding-left: 10px !important; padding-right: 10px !important; }}',
      '@media screen{.theme-contrast #allo-game-studio button:focus-visible { outline-color: #ffff00 !important; }}',
      // Light theme: placeholders 4.7:1 on white. The contrast theme keeps the app's own.
      '#allo-game-studio:not(.theme-contrast *) input::placeholder, #allo-game-studio:not(.theme-contrast *) textarea::placeholder { color: #64748b; }',
      '@media (prefers-reduced-motion: reduce) { #allo-game-studio .gs-card-hover, #allo-game-studio .gs-panel, #allo-game-studio .gs-tile-cell { transition: none !important; transform: none !important; } #allo-game-studio .gs-glow-collect, #allo-game-studio .gs-player-aura, #allo-game-studio .gs-portal-pulse, #allo-game-studio .gs-lava-shimmer, #allo-game-studio .gs-sprite-bob, #allo-game-studio .gs-loop-flow, #allo-game-studio .gs-curve-beacon, #allo-game-studio .gs-tile-cell-cur, #allo-game-studio .gs-pixel-cell-cur { animation: none !important; } #allo-game-studio .gs-curve-beacon { opacity: 0.25 !important; transform: none !important; } #allo-game-studio .gs-fx-canvas { display: none !important; } }',
      '@media print { #allo-game-studio { background: #ffffff !important; color: #000000 !important; } #allo-game-studio button, #allo-game-studio [role="tablist"], #allo-game-studio .gs-no-print { display: none !important; } #allo-game-studio .gs-panel { break-inside: avoid; box-shadow: none !important; border-color: #000000 !important; } }'
    ].join('\n');
    document.head.appendChild(st);
  })();

  // Dark theme. The studio is written in light Tailwind classes, so it used to sit on a white card in a
  // dark lab. This table gives each of those classes a dark twin. Solid buttons, tiles, sprites and the
  // game screen keep their own colors: only tints, inks and borders change.
  (function() {
    if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || document.getElementById('allo-gamestudio-dark-css')) return;
    var P = '[data-stem-theme="dark"] #allo-game-studio ', css = [];
    // hue: [50, 100, 200 surfaces, text, soft border, strong border]
    var HUES = {
      slate: ['#172033', '#2a3648', '#334155', '#f1f5f9', '#475569', '#8292a8'],
      gray: ['#172033', '#2a3648', '#334155', '#e2e8f0', '#475569', '#8292a8'],
      rose: ['#3a1524', '#4c1a2e', '#641f3a', '#fecdd3', '#9f3a55', '#fb7185'],
      red: ['#3b1518', '#4d1a1e', '#652126', '#fecaca', '#a33a3f', '#f87171'],
      amber: ['#33240c', '#453110', '#5a4015', '#fde68a', '#8a6420', '#f59e0b'],
      orange: ['#3a1f0f', '#4b2813', '#613318', '#fed7aa', '#96552a', '#fb923c'],
      emerald: ['#0c2f27', '#114034', '#165243', '#a7f3d0', '#1f7a62', '#34d399'],
      green: ['#0f2f1c', '#154026', '#1b5231', '#bbf7d0', '#26794a', '#4ade80'],
      blue: ['#16294a', '#1c355f', '#234376', '#bfdbfe', '#3b62a0', '#60a5fa'],
      indigo: ['#20244d', '#2a2f63', '#363c7c', '#c7d2fe', '#4f58a8', '#818cf8'],
      violet: ['#2a1f4f', '#362866', '#443380', '#ddd6fe', '#6650ad', '#a78bfa'],
      purple: ['#2f1b4d', '#3c2363', '#4b2c7b', '#e9d5ff', '#7345a8', '#c084fc'],
      pink: ['#3a1529', '#4c1b36', '#621f45', '#fbcfe8', '#9c3a6c', '#f472b6']
    };
    var many = function(list, rule, tail) { css.push(list.map(function(c) { return P + c + (tail || ''); }).join(',') + '{' + rule + '}'); };
    var hover = [];
    css.push(P + '.bg-white{background-color:#1e293b!important}');
    Object.keys(HUES).forEach(function(n) {
      var c = HUES[n], steps = [50, 100, 200];
      steps.forEach(function(v, i) {
        css.push(P + '.bg-' + n + '-' + v + '{background-color:' + c[i] + '!important}');
        css.push(P + '[class~="from-' + n + '-' + v + '"]{background-image:none!important;background-color:' + c[i] + '!important}');
        hover.push(P + '.hover\\:bg-' + n + '-' + v + ':hover{background-color:' + c[Math.min(2, i + 1)] + '!important}');
      });
      many([500, 600, 700, 800, 900, 950].map(function(v) { return '.text-' + n + '-' + v; }), 'color:' + (n === 'slate' ? '#e2e8f0' : c[3]) + '!important');
      hover.push([600, 700, 800, 900, 950].map(function(v) { return P + '.hover\\:text-' + n + '-' + v + ':hover'; }).join(',') + '{color:#ffffff!important}');
      many([200, 300].map(function(v) { return '.border-' + n + '-' + v; }), 'border-color:' + c[4] + '!important');
      many([400, 500, 600, 700, 800].map(function(v) { return '.border-' + n + '-' + v; }), 'border-color:' + c[5] + '!important');
    });
    css.push(P + '.text-slate-900,' + P + '.text-slate-950{color:#f8fafc!important}');
    css.push(P + '.text-slate-500,' + P + '.text-slate-600{color:#cbd5e1!important}');
    css.push(P + ':is(select,textarea,input:not([type=range]):not([type=checkbox]):not([type=radio]):not([type=color])){background-color:#0f172a!important;color:#f1f5f9!important}');
    css.push(P + ':is(input,textarea)::placeholder{color:#a3b1c6!important}');
    css.push(P + '[role=tab][aria-selected=true]{background-color:#fecdd3!important;color:#4c0519!important;border-color:#fecdd3!important}');
    // The tier card keeps its light tint, so its words stay dark.
    css.push(P + '.gs-paper :is(.text-slate-700,.text-slate-800){color:#1e293b!important}');
    css.push(P + '.gs-hero{background:linear-gradient(135deg,#3a1524,#331a35,#2a1f4f)!important}');
    css.push(P + '.gs-panel{box-shadow:0 6px 18px -10px rgba(2,6,23,.8)}');
    css.push(P + ':is(button,summary,select,input,textarea,a,[tabindex]):focus-visible{outline-color:#fde047!important}');
    // Charts: light ink, and bands dim enough to read it on.
    css.push(P + '.gs-chart-ink{fill:#e2e8f0!important}');
    css.push(P + '.gs-chart-band{opacity:.2!important}');
    css.push(P + '.gs-chart-line{filter:brightness(1.8)}');
    css.push(P + '.gs-curve-bar{background-color:#818cf8!important;border-color:#a5b4fc!important}');
    css.push(P + '.gs-curve-none{border-color:#94a3b8!important}');
    var st = document.createElement('style');
    st.id = 'allo-gamestudio-dark-css';
    st.textContent = '@media screen{' + css.concat(hover).join('\n') + '}';
    document.head.appendChild(st);
  })();

  // ── Audio (auto-injected) ──
  var _gsAC = null;
  function getGsAC() { if (!_gsAC) { try { _gsAC = (window.StemLab && window.StemLab.audioContext ? window.StemLab.audioContext() : new (window.AudioContext || window.webkitAudioContext)()); } catch(e) {} } if (_gsAC && _gsAC.state === "suspended") { try { _gsAC.resume(); } catch(e) {} } return _gsAC; }
  function gsTone(f,d,tp,v) { var ac = getGsAC(); if (!ac) return; try { var o = ac.createOscillator(); var g = ac.createGain(); o.type = tp||"sine"; o.frequency.value = f; g.gain.setValueAtTime(v||0.07, ac.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime+(d||0.1)); o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime+(d||0.1)); } catch(e) {} }
  function sfxGsClick() { gsTone(600, 0.03, "sine", 0.04); }
  function sfxGsSuccess() { gsTone(523, 0.08, "sine", 0.07); setTimeout(function() { gsTone(659, 0.08, "sine", 0.07); }, 70); setTimeout(function() { gsTone(784, 0.1, "sine", 0.08); }, 140); }

  // WCAG 4.1.3: Status live region for dynamic content announcements
  (function() {
    if (document.getElementById('allo-live-gamestudio')) return;
    var liveRegion = document.createElement('div');
    liveRegion.id = 'allo-live-gamestudio';
    liveRegion.setAttribute('aria-live', 'polite');
    liveRegion.setAttribute('aria-atomic', 'true');
    liveRegion.setAttribute('role', 'status');
    liveRegion.className = 'sr-only';
    liveRegion.style.cssText = 'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);border:0';
    document.body.appendChild(liveRegion);
  })();


  // ============================================================
  // CONSTANTS
  // ============================================================

  var TILE_PALETTE = [
    { id: 'empty', label: 'Empty', emoji: '', color: '#f8fafc' },
    { id: 'grass', label: 'Grass', emoji: '\uD83D\uDFE9', color: '#22c55e' },
    { id: 'water', label: 'Water', emoji: '\uD83D\uDFE6', color: '#3b82f6' },
    { id: 'wall', label: 'Wall', emoji: '\u2B1B', color: '#374151' },
    { id: 'lava', label: 'Lava', emoji: '\uD83D\uDD25', color: '#ef4444' },
    { id: 'ice', label: 'Ice', emoji: '\uD83E\uDDCA', color: '#bae6fd' },
    { id: 'sand', label: 'Sand', emoji: '\uD83D\uDFE8', color: '#fcd34d' },
    { id: 'path', label: 'Path', emoji: '\uD83D\uDFEB', color: '#a16207' },
    { id: 'door', label: 'Door', emoji: '\uD83D\uDEAA', color: '#92400e' },
    { id: 'key', label: 'Key', emoji: '\uD83D\uDD11', color: '#eab308' },
    { id: 'coin', label: 'Coin', emoji: '\uD83E\uDE99', color: '#fbbf24' },
    { id: 'gem', label: 'Gem', emoji: '\uD83D\uDC8E', color: '#06b6d4' },
    { id: 'flag', label: 'Flag', emoji: '\uD83D\uDEA9', color: '#16a34a' },
    { id: 'spikes', label: 'Spikes', emoji: '\u26A0\uFE0F', color: '#dc2626' },
    { id: 'heart', label: 'Heart', emoji: '\u2764\uFE0F', color: '#ec4899' },
    { id: 'portal', label: 'Portal', emoji: '\uD83C\uDF00', color: '#7c3aed' },
    { id: 'platform', label: 'Platform', emoji: '\u2796', color: 'var(--allo-stem-text-soft, #94a3b8)' },
    { id: 'player', label: 'Player', emoji: '\uD83E\uDDD1', color: '#8b5cf6' },
    { id: 'enemy', label: 'Enemy', emoji: '\uD83D\uDC7E', color: '#f43f5e' },
    { id: 'npc', label: 'NPC', emoji: '\uD83E\uDDD9', color: '#6366f1' },
    { id: 'treasure', label: 'Treasure', emoji: '\uD83D\uDCB0', color: '#0e7490' },
    { id: 'crate', label: 'Crate', emoji: '\uD83D\uDCE6', color: '#78350f' },
    { id: 'target', label: 'Target', emoji: '\uD83C\uDFAF', color: '#ede9fe' },
    { id: 'switch', label: 'Switch', emoji: '\uD83D\uDD18', color: '#fef08a' },
    { id: 'gate', label: 'Gate', emoji: '\uD83D\uDEA7', color: '#7c2d12' }
  ];

  var TILE_MAP = {};
  TILE_PALETTE.forEach(function(t) { TILE_MAP[t.id] = t; });
  // How the engine names a gate while it is open. Never painted or saved: it is a state of 'gate'.
  TILE_MAP.gateOpen = { id: 'gateOpen', label: 'Open gate', emoji: '', color: '#1e293b' };

  var WALKABLE = { empty: 1, grass: 1, path: 1, sand: 1, ice: 1, coin: 1, gem: 1, key: 1, flag: 1, heart: 1, portal: 1, treasure: 1, door: 1, player: 1, switch: 1 };

  var SPRITE_PRESETS = [
    { id: 'hero', name: 'Hero', color: '#8b5cf6', pixels: { '7,2':'#8b5cf6','8,2':'#8b5cf6','6,3':'#8b5cf6','7,3':'#fbbf24','8,3':'#fbbf24','9,3':'#8b5cf6','6,4':'#8b5cf6','7,4':'#fff','8,4':'#fff','9,4':'#8b5cf6','7,5':'#8b5cf6','8,5':'#8b5cf6','5,6':'#3b82f6','6,6':'#3b82f6','7,6':'#3b82f6','8,6':'#3b82f6','9,6':'#3b82f6','10,6':'#3b82f6','6,7':'#3b82f6','7,7':'#3b82f6','8,7':'#3b82f6','9,7':'#3b82f6','7,8':'#3b82f6','8,8':'#3b82f6','6,9':'#374151','7,9':'#374151','8,9':'#374151','9,9':'#374151','6,10':'#374151','7,10':'#374151','8,10':'#374151','9,10':'#374151' } },
    { id: 'slime', name: 'Slime', color: '#22c55e', pixels: { '6,6':'#22c55e','7,6':'#22c55e','8,6':'#22c55e','9,6':'#22c55e','5,7':'#22c55e','6,7':'#22c55e','7,7':'#fff','8,7':'#fff','9,7':'#22c55e','10,7':'#22c55e','5,8':'#22c55e','6,8':'#22c55e','7,8':'#22c55e','8,8':'#22c55e','9,8':'#22c55e','10,8':'#22c55e','6,9':'#22c55e','7,9':'#22c55e','8,9':'#22c55e','9,9':'#22c55e' } },
    { id: 'chest', name: 'Chest', color: '#92400e', pixels: { '5,6':'#92400e','6,6':'#92400e','7,6':'#92400e','8,6':'#92400e','9,6':'#92400e','10,6':'#92400e','5,7':'#92400e','6,7':'#fbbf24','7,7':'#fbbf24','8,7':'#fbbf24','9,7':'#fbbf24','10,7':'#92400e','5,8':'#92400e','6,8':'#92400e','7,8':'#eab308','8,8':'#eab308','9,8':'#92400e','10,8':'#92400e','5,9':'#a16207','6,9':'#a16207','7,9':'#a16207','8,9':'#a16207','9,9':'#a16207','10,9':'#a16207' } },
    { id: 'ghost', name: 'Ghost', color: '#a78bfa', pixels: { '6,3':'#a78bfa','7,3':'#a78bfa','8,3':'#a78bfa','9,3':'#a78bfa','5,4':'#a78bfa','6,4':'#a78bfa','7,4':'#fff','8,4':'#fff','9,4':'#a78bfa','10,4':'#a78bfa','5,5':'#a78bfa','6,5':'#a78bfa','7,5':'#312e81','8,5':'#312e81','9,5':'#a78bfa','10,5':'#a78bfa','5,6':'#a78bfa','6,6':'#a78bfa','7,6':'#a78bfa','8,6':'#a78bfa','9,6':'#a78bfa','10,6':'#a78bfa','5,7':'#a78bfa','6,7':'#a78bfa','7,7':'#a78bfa','8,7':'#a78bfa','9,7':'#a78bfa','10,7':'#a78bfa','5,8':'#a78bfa','7,8':'#a78bfa','9,8':'#a78bfa' } },
    { id: 'dragon', name: 'Dragon', color: '#ef4444', pixels: { '8,2':'#ef4444','9,2':'#ef4444','7,3':'#ef4444','8,3':'#fbbf24','9,3':'#ef4444','10,3':'#ef4444','6,4':'#ef4444','7,4':'#ef4444','8,4':'#fff','9,4':'#ef4444','5,5':'#ef4444','6,5':'#ef4444','7,5':'#ef4444','8,5':'#ef4444','9,5':'#ef4444','10,5':'#ef4444','4,6':'#ef4444','5,6':'#ef4444','6,6':'#ef4444','7,6':'#ef4444','8,6':'#ef4444','9,6':'#ef4444','10,6':'#ef4444','11,6':'#ef4444','5,7':'#ef4444','6,7':'#ef4444','8,7':'#ef4444','10,7':'#ef4444','5,8':'#b91c1c','6,8':'#b91c1c','8,8':'#b91c1c','10,8':'#b91c1c' } },
    { id: 'coin_sprite', name: 'Coin', color: '#eab308', pixels: { '6,4':'#eab308','7,4':'#eab308','8,4':'#eab308','9,4':'#eab308','5,5':'#eab308','6,5':'#fbbf24','7,5':'#fbbf24','8,5':'#fbbf24','9,5':'#eab308','10,5':'#eab308','5,6':'#eab308','6,6':'#fbbf24','7,6':'#fde68a','8,6':'#fbbf24','9,6':'#eab308','10,6':'#eab308','5,7':'#eab308','6,7':'#fbbf24','7,7':'#fbbf24','8,7':'#fbbf24','9,7':'#eab308','10,7':'#eab308','6,8':'#eab308','7,8':'#eab308','8,8':'#eab308','9,8':'#eab308' } }
  ];

  // ============================================================
  // GAME DESIGN LESSONS
  // ============================================================

  var LESSONS = [
    {
      id: 'gameloop', title: 'The Game Loop', icon: '\uD83D\uDD04',
      desc: 'How every game processes a single frame',
      concept: 'Every game runs a continuous cycle called the Game Loop with three phases:\n\n' +
        '1. INPUT \u2014 Read what the player is doing (pressing keys, clicking)\n' +
        '2. UPDATE \u2014 Change the game world (move characters, check collisions, update scores)\n' +
        '3. RENDER \u2014 Draw everything to the screen\n\n' +
        'This cycle repeats many times per second to create the illusion of movement. In Game Design Studio, each arrow key press triggers all three phases: we read your key (input), check collisions and move your player (update), then redraw the grid (render).',
      funFact: 'A game that runs at 60 frames per second (60 FPS) goes around its game loop 60 times every second. That leaves only about 16.7 milliseconds for each Input \u2192 Update \u2192 Render cycle!',
      realGame: 'In Super Mario Bros., the game loop reads if Mario is pressing jump (input), applies gravity and checks platform collisions (update), then draws Mario at his new position (render).',
      quiz: {
        question: 'A player presses the jump button and their character rises up on screen. What is the correct order of phases?',
        options: ['Render \u2192 Input \u2192 Update', 'Update \u2192 Render \u2192 Input', 'Input \u2192 Update \u2192 Render', 'Input \u2192 Render \u2192 Update'],
        correct: 2,
        why: [
          'Render draws the screen. It cannot go first, because nothing has changed yet to draw.',
          'Update needs to know what the player pressed, so Input has to come before it.',
          '',
          'If you draw before you update, the screen shows the old spot, one frame late.'
        ],
        explanation: 'First we READ the button press (Input), then CALCULATE the new position using physics (Update), then DRAW the character higher on screen (Render).'
      }
    },
    {
      id: 'leveldesign', title: 'Level Design 101', icon: '\uD83D\uDDFA\uFE0F',
      desc: 'Pacing, flow, and teaching through play',
      concept: 'Great levels teach players without words. Key principles:\n\n' +
        '\u2022 SAFE ZONE \u2014 Start players in a safe area so they can learn controls\n' +
        '\u2022 INTRODUCE \u2192 PRACTICE \u2192 CHALLENGE \u2014 Show a new mechanic in a safe way, let them practice, then test them\n' +
        '\u2022 PACING \u2014 Alternate between intense and calm sections\n' +
        '\u2022 BREADCRUMBS \u2014 Use coins or visual cues to guide players along the intended path\n' +
        '\u2022 RISK vs REWARD \u2014 Place valuable items near dangers to create interesting choices',
      // https://www.nintendolife.com/news/2012/04/super_mario_3d_land_director_shares_level_design_inspirations
      funFact: 'The director of Super Mario 3D Land has said its levels follow "kishotenketsu" (introduction, development, twist, conclusion), a four-part way of telling a story.',
      // World 1-1 built to teach without instructions: https://www.gamedeveloper.com/design/how-miyamoto-built-i-super-mario-bros-i-legendary-world-1-1
      realGame: 'World 1-1 of Super Mario Bros. teaches you to jump, collect coins, hit blocks, and avoid enemies \u2014 all without a single word of instructions.',
      quiz: {
        question: 'You want to teach players a new "ice sliding" mechanic. What is the best approach?',
        options: [
          'Show a small ice patch somewhere safe, then add danger later',
          'Put the ice right next to lava so players learn the danger fast',
          'Write a long text tutorial that explains how ice works first',
          'Make the whole level ice so players get lots of practice at once'
        ],
        correct: 0,
        why: [
          '',
          'Players have not learned the sliding yet, so they slide into lava and feel cheated.',
          'Most players skip text. Good levels teach by letting you try the idea.',
          'All ice at once is a lot to learn, with no safe place to practice.'
        ],
        explanation: 'Introduce mechanics safely first! A small ice patch with no hazards lets players discover the sliding behavior. Then you can add challenge later once they understand it.'
      }
    },
    {
      id: 'collision', title: 'Collision Detection', icon: '\uD83D\uDCA5',
      desc: 'How games know when objects touch',
      concept: 'Collision detection is how a game checks if two objects are overlapping or touching. Common methods:\n\n' +
        '\u2022 TILE-BASED \u2014 Check if two objects are on the same grid cell (that\'s what we use!)\n' +
        '\u2022 BOUNDING BOX (AABB) \u2014 Draw rectangles around objects, check if rectangles overlap\n' +
        '\u2022 CIRCLE \u2014 Check if the distance between centers is less than the sum of radii\n' +
        '\u2022 PIXEL-PERFECT \u2014 Check actual pixel overlap (expensive but precise)\n\n' +
        'In our Game Studio, when you move your player onto a coin tile, the game detects the collision and triggers the "collect" response.',
      // https://www.gamedeveloper.com/design/passing-through-ghosts-in-pac-man ; https://www.gamedeveloper.com/design/the-pac-man-dossier
      funFact: 'The original Pac-Man used tile-based collision, exactly like our Game Studio. Each character occupied one tile, and the game checked which tile the ghost and Pac-Man were on.',
      realGame: 'In Pac-Man, ghost collision uses the same tile-based approach we use here: if Pac-Man and a ghost are on the same grid cell, it\'s a collision!',
      quiz: {
        question: 'In a tile-based game, how do you check if the player collides with a coin?',
        options: [
          'Measure the pixel distance between them',
          'See if their colors overlap on screen',
          'Wait for the player to press a "collect" button',
          'Check if they occupy the same grid cell'
        ],
        correct: 3,
        why: [
          'That works for smooth movement. On a tile grid each thing is in one cell, so comparing cells is simpler and exact.',
          'Colors are only how things look. The game checks positions, not colors.',
          'A button press is input, not a collision. The game should notice the touch by itself.',
          ''
        ],
        explanation: 'In tile-based games, collision is simple: check if two objects share the same grid cell. If the player moves to a cell containing a coin, that\'s a collision!'
      }
    },
    {
      id: 'enemyai', title: 'Enemy AI Patterns', icon: '\uD83D\uDC7E',
      desc: 'Making enemies feel alive and challenging',
      concept: 'Enemy AI doesn\'t need to be smart \u2014 it needs to be FUN. Common patterns:\n\n' +
        '\u2022 PATROL \u2014 Walk back and forth along a set path (predictable, fair)\n' +
        '\u2022 CHASE \u2014 Move toward the player when they\'re nearby (creates tension)\n' +
        '\u2022 IDLE \u2014 Stand still until triggered (good for ambushes)\n' +
        '\u2022 RANDOM \u2014 Move in random directions (unpredictable, chaotic)\n\n' +
        'The best games mix patterns. In our Game Studio, enemies patrol back and forth. When you\'re close, they chase you!',
      // Ghost targets (Pinky 4 tiles ahead, Clyde retreats inside 8 tiles): https://www.gamedeveloper.com/design/the-pac-man-dossier
      funFact: 'In Pac-Man, each ghost has a unique AI personality: Blinky chases directly, Pinky aims 4 tiles ahead of Pac-Man, Inky uses complex targeting, and Clyde runs away when close!',
      // https://minecraft.wiki/w/Creeper
      realGame: 'Minecraft\'s Creeper uses a simple "chase when close, wander when far" pattern: it wanders around until a player comes within about 16 blocks, then it chases. That simple rule is enough to make it scary!',
      quiz: {
        question: 'Which enemy AI pattern creates the most PREDICTABLE behavior for the player?',
        options: ['Chase (follows player)', 'Patrol (walks back and forth)', 'Random (moves randomly)', 'Swarm (all enemies close in at once)'],
        correct: 1,
        why: [
          'A chaser reacts to you, so its path changes every time you move.',
          '',
          'Random moves cannot be predicted at all. That is the opposite of predictable.',
          'Many enemies closing in at once is hard to read and plan around.'
        ],
        explanation: 'Patrol enemies are the most predictable because they follow a fixed path. Players can learn the pattern and time their moves \u2014 perfect for teaching spatial reasoning!'
      }
    },
    {
      id: 'feedback', title: 'Feedback & Juice', icon: '\u2728',
      desc: 'Making your game feel satisfying and responsive',
      concept: 'Game "juice" is all the small effects that make actions feel satisfying:\n\n' +
        '\u2022 VISUAL \u2014 Screen shake, particle effects, color flashes\n' +
        '\u2022 AUDIO \u2014 Sound effects for every action (collect, jump, hit)\n' +
        '\u2022 NUMERICAL \u2014 Score popups, damage numbers, combo counters\n' +
        '\u2022 HAPTIC \u2014 Controller vibration, screen pulse\n\n' +
        'Good feedback tells the player: "Your action mattered!" Even our simple Game Studio shows toast messages, XP awards, and score changes as feedback.',
      funFact: 'Game studio Vlambeer\'s famous talk "The Art of Screenshake" demonstrates "juice" live \u2014 adding screen shake, particles, and sound to a plain shooter makes it feel much better without changing the gameplay rules at all!',
      // Talk: https://gamedeveloper.com/design/vlambeer-co-founder-shares-advice-on-building-better-action-games
      // Coins are worth 200 points in Super Mario Bros.: https://www.mariowiki.com/Point
      realGame: 'When Mario collects a coin, you see it spin upward, hear "bling!", see a +200 score popup, and your coin counter increases. That\'s 4 layers of feedback for one tiny action!',
      quiz: {
        question: 'A player collects a coin but gets no feedback (no sound, no visual, just a silent score increase). What is the likely problem?',
        options: [
          'The game has a bug',
          'This is fine: the score change is enough',
          'The game needs more coins to make up for it',
          'The player may not notice the reward'
        ],
        correct: 3,
        why: [
          'Nothing is broken: the score did go up. The problem is how it feels.',
          'A number changing in a corner is easy to miss. Players need a clear signal.',
          'More coins with no feedback are still easy to miss.',
          ''
        ],
        explanation: 'Without feedback, players don\'t feel rewarded. They might not even notice they collected anything! Every player action should have clear, immediate feedback.'
      }
    },
    {
      id: 'playtesting', title: 'Playtesting & Iteration', icon: '\uD83D\uDD0D',
      desc: 'The secret to making great games',
      concept: 'No game is perfect on the first try. The design cycle is:\n\n' +
        '1. BUILD \u2014 Create a level or feature\n' +
        '2. TEST \u2014 Play it yourself and watch others play\n' +
        '3. OBSERVE \u2014 Note where players get stuck, confused, or bored\n' +
        '4. ITERATE \u2014 Make changes based on what you observed\n' +
        '5. REPEAT \u2014 Go back to step 2!\n\n' +
        'Key questions during playtesting: Where do players die most? Is it too easy or too hard? Do players understand what to do? Is it fun?',
      // https://iwataasks.nintendo.com/interviews/wii/nsmb/2/4 (Mario Club test-plays and debugs Nintendo games)
      funFact: 'Nintendo works with a testing company, Mario Club, whose players test-play games and hunt for bugs while the games are still being made.',
      // https://iwataasks.nintendo.com/interviews/wii/nsmb/2/3 (the team met to watch each other's demo play)
      realGame: 'While making New Super Mario Bros. Wii, the developers held a meeting to watch each other play the game and talk about what they saw.',
      quiz: {
        question: 'You built a level and 5 out of 5 playtesters died at the same spot. What should you do?',
        options: [
          'Make that spot easier or add a hint',
          'Tell the testers to get better at it',
          'Delete that whole part of the level',
          'Add a button that skips the level'
        ],
        correct: 0,
        why: [
          '',
          'If every tester fails in the same place, the level is the problem, not the players.',
          'Deleting it throws the idea away. Tuning it keeps the fun part.',
          'A skip button hides the problem instead of fixing it.'
        ],
        explanation: 'If everyone fails at the same spot, the level needs adjustment \u2014 not the players! Add a visual hint, make the timing more forgiving, or add a safe zone before the challenge.'
      }
    }
  ];

  // ============================================================
  // DESIGN CHALLENGES
  // ============================================================

  function countTile(tiles, id) {
    var c = 0;
    Object.keys(tiles).forEach(function(k) { if (tiles[k] === id) c++; });
    return c;
  }

  function hasTile(tiles, id) { return countTile(tiles, id) >= 1; }

  function hasWallBorder(tiles, w, h) {
    for (var x = 0; x < w; x++) {
      if (tiles[x + ',0'] !== 'wall' || tiles[x + ',' + (h - 1)] !== 'wall') return false;
    }
    for (var y = 0; y < h; y++) {
      if (tiles['0,' + y] !== 'wall' || tiles[(w - 1) + ',' + y] !== 'wall') return false;
    }
    return true;
  }

  // ============================================================
  // GAME ENGINE: one set of rules for Play, "Test my level", the challenges,
  // the Danger Map and the Difficulty Tuner. Pure functions (no React, no DOM),
  // so every number the studio shows about a level comes from here.
  // The design map is never changed by playing: a play "world" keeps the map as
  // a read-only base plus a small list of changes (coins taken, doors opened).
  // ============================================================
  var GS_E = (function() {
    // Lookup tables without a prototype, so a damaged save cannot pass "constructor" off as a tile or an action.
    function tbl(o) { return Object.assign(Object.create(null), o); }
    var KNOWN = tbl({ empty: 1, grass: 1, water: 1, wall: 1, lava: 1, ice: 1, sand: 1, path: 1, door: 1, key: 1, coin: 1, gem: 1, flag: 1, spikes: 1, heart: 1, portal: 1, platform: 1, player: 1, enemy: 1, npc: 1, treasure: 1, crate: 1, target: 1, switch: 1, gate: 1 });
    // A crate blocks like a wall; in a Puzzle game the player can push it (tryMove).
    // A shut gate blocks like a wall too. While it is open, tileAt() calls it 'gateOpen', which nothing blocks.
    var BLOCK = tbl({ wall: 1, platform: 1, water: 1, npc: 1, crate: 1, gate: 1 });
    var SOLID = tbl({ wall: 1, platform: 1, door: 1 });
    var HURT = tbl({ lava: 1, spikes: 1 });
    var POINTS = tbl({ coin: 10, gem: 50, treasure: 100 });
    // Enemies walk over switches without pressing them, and through gates that are open.
    var ENEMY_OK = tbl({ empty: 1, grass: 1, path: 1, sand: 1, ice: 1, coin: 1, gem: 1, treasure: 1, key: 1, heart: 1, target: 1, switch: 1, gateOpen: 1 });
    // Squares a pushed crate can slide into.
    var CRATE_OK = tbl({ empty: 1, grass: 1, path: 1, sand: 1, target: 1, switch: 1 });
    // What an "Every N moves" player rule can do.
    var TIMER_ACTS = tbl({ move: 1, jump: 1, collect: 1, loseLife: 1, gravity: 1, teleport: 1 });
    // "2", "2 moves" or an old "2s" -> 2. 0 means nothing picked yet.
    function timerN(p) { var n = parseFloat(String(p || '')); return isFinite(n) && n > 0 ? Math.max(1, Math.min(9, Math.round(n))) : 0; }
    function gcd(a, b) { return b ? gcd(b, a % b) : a; }
    var DIRS = tbl({ up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] });
    var KEY_DIR = tbl({ ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' });
    // The keys Play listens to. A rule on any other key can never fire, so the level check must not use it either.
    var PLAY_KEYS = tbl({ ArrowUp: 1, ArrowDown: 1, ArrowLeft: 1, ArrowRight: 1, Space: 1 });
    var TOUCH_ACTS = tbl({ collect: 1, stop: 1, destroy: 1, teleport: 1, bounce: 1, winGame: 1, loseLife: 1, gravity: 1, jump: 1, push: 1, move: 1, say: 1 });
    var SAY_MAX = 120;
    // What a character says: one line of plain text.
    function cleanSay(v) { return typeof v === 'string' ? v.replace(/\s+/g, ' ').slice(0, SAY_MAX) : ''; }
    var ENEMY_MODES = tbl({ 'toward-player': 1, random: 1, left: 1, right: 1, up: 1, down: 1 });
    var DEF = { lives: 3, chase: 3, jump: 3 };
    // The "only if" part of a rule: what it reads, and the numbers it accepts ([lowest, highest, first suggestion]).
    var COND = {
      scoreMin: [1, 9999, 50], scoreBelow: [1, 9999, 50], keysMin: [1, 9, 1], keysBelow: [1, 9, 1],
      livesMax: [1, 20, 1], livesMin: [1, 20, 2], coinsAll: null, coinsLeft: null
    };

    function clampInt(v, lo, hi, d) { var n = Math.floor(Number(v)); return isFinite(n) ? Math.max(lo, Math.min(hi, n)) : d; }

    // A usable condition ({ k, n } or { k }) or null.
    function cleanCond(c) {
      if (!c || typeof c !== 'object' || typeof c.k !== 'string' || !Object.prototype.hasOwnProperty.call(COND, c.k)) return null;
      var r = COND[c.k];
      return r ? { k: c.k, n: clampInt(c.n, r[0], r[1], r[2]) } : { k: c.k };
    }
    // Is a rule's condition true right now? No condition is always true.
    function condOk(w, c) {
      if (!c) return true;
      if (c.k === 'scoreMin') return w.score >= c.n;
      if (c.k === 'scoreBelow') return w.score < c.n;
      if (c.k === 'keysMin') return w.keys >= c.n;
      if (c.k === 'keysBelow') return w.keys < c.n;
      if (c.k === 'livesMax') return w.lives <= c.n;
      if (c.k === 'livesMin') return w.lives >= c.n;
      if (c.k === 'coinsAll') return (w.tc || 0) - w.coins <= 0;
      if (c.k === 'coinsLeft') return (w.tc || 0) - w.coins > 0;
      return true;
    }
    // Key and enemy rules: the newest rule wins, unless its condition is false; then the one before it gets a turn.
    function pick(w, a) { while (a && !condOk(w, a.cond)) a = a.prev; return a || null; }
    // "When the game starts" for the player runs before anything has happened, so it takes no condition.
    function canHaveCond(sprite, trigger) { return !(sprite === 'player' && trigger === 'onStart'); }

    // Turn the Events tab rules into what Play runs. Every rule gets a status:
    // runs:true means the engine below acts on it; runs:false carries a reason code.
    function compileRules(events) {
      // reads: what the conditions look at. The level check must keep those in its search state.
      var out = { touch: tbl({}), keys: tbl({}), hello: [], gravity: null, enemy: null, timers: [], period: 1, rnd: false, list: [], reads: { score: 0, coins: false, lives: false, any: false } };
      ['player', 'enemy', 'npc', 'treasure'].forEach(function(sp) {
        var arr = events && Array.isArray(events[sp]) ? events[sp] : [];
        arr.slice(0, 8).forEach(function(r, i) {
          if (!r || typeof r !== 'object') return;
          var trig = String(r.trigger || 'onKey'), tp = String(r.param || ''), act = String(r.action || 'move'), ap = String(r.actionParam || '');
          var info = { id: sp + ':' + i, sprite: sp, index: i, trigger: trig, param: tp, action: act, actionParam: ap, runs: false, why: '' };
          var a = { id: info.id, action: act, param: ap };
          if (act === 'say') { a.text = cleanSay(r.text).trim(); info.text = a.text; }
          var cond = canHaveCond(sp, trig) ? cleanCond(r.cond) : null;
          if (cond) { a.cond = cond; info.cond = cond; }
          var touchOn = null;
          if (sp === 'player') {
            if (trig === 'onCollide') { if (KNOWN[tp] && tp !== 'player') touchOn = tp; else info.why = 'pick'; }
            else if (trig === 'onTalk') touchOn = 'npc';
            else if (trig === 'onKey') {
              if (!PLAY_KEYS[tp]) info.why = 'pick';
              else if ((act === 'move' && DIRS[ap]) || act === 'jump') { if (out.keys[tp]) a.prev = out.keys[tp]; out.keys[tp] = a; info.runs = true; }
              else info.why = 'keyAct';
            } else if (trig === 'onStart') {
              if (act === 'gravity' && (ap === 'on' || ap === 'off')) { out.gravity = ap === 'on'; info.runs = true; }
              else if (act === 'say') { if (a.text) { out.hello.push(a); info.runs = true; } else info.why = 'sayText'; }
              else info.why = 'startAct';
            } else if (trig === 'onTimer') {
              // Play takes turns, so "Every" counts the player's moves.
              var tn = timerN(tp);
              info.every = tn;
              if (!tn) info.why = 'pick';
              else if (TIMER_ACTS[act] && (act !== 'move' || DIRS[ap]) && (act !== 'gravity' || ap === 'on' || ap === 'off')) { var tm = { id: info.id, n: tn, action: act, param: ap }; if (cond) tm.cond = cond; out.timers.push(tm); info.runs = true; }
              else info.why = 'timerAct';
            } else info.why = 'pick';
          } else if (sp === 'enemy') {
            var en = trig === 'onTimer' ? timerN(tp) : 1;
            if (trig === 'onTimer' && !en) info.why = 'pick';
            else if ((trig === 'onStart' || trig === 'onTimer') && ((act === 'move' && ENEMY_MODES[ap]) || act === 'stop')) {
              var er = { id: info.id, mode: act === 'stop' ? 'stop' : ap, every: en };
              if (cond) er.cond = cond;
              if (out.enemy) er.prev = out.enemy;
              out.enemy = er; info.runs = true; info.every = en;
            } else if (trig === 'onCollide' && tp === 'wall' && act === 'bounce') { info.runs = true; info.why = 'builtIn'; }
            else info.why = 'enemyAct';
          } else {
            if (trig === 'onCollide' || trig === 'onTalk') touchOn = sp;
            else info.why = trig === 'onTimer' ? 'timerWho' : 'pick';
          }
          if (touchOn) {
            // An enemy moves away by itself, so a rule cannot push one.
            if (act === 'say' && !a.text) info.why = 'sayText';
            else if (TOUCH_ACTS[act] && !(touchOn === 'enemy' && act === 'push')) { (out.touch[touchOn] = out.touch[touchOn] || []).push(a); info.runs = true; info.touch = touchOn; }
            else info.why = act === 'aiTalk' ? 'ai' : 'touchAct';
          }
          if (cond && info.runs && info.why !== 'builtIn') {
            out.reads.any = true;
            if (cond.k === 'scoreMin' || cond.k === 'scoreBelow') out.reads.score = Math.max(out.reads.score, cond.n);
            if (cond.k === 'coinsAll' || cond.k === 'coinsLeft') out.reads.coins = true;
            if (cond.k === 'livesMax' || cond.k === 'livesMin') out.reads.lives = true;
          }
          out.list.push(info);
        });
      });
      // Turns until every "Every N moves" rule lines up again (the level check needs it).
      var isRnd = function(a) { return a.action === 'teleport' && a.param === 'random-empty'; };
      out.rnd = out.timers.some(isRnd) || Object.keys(out.touch).some(function(t) { return out.touch[t].some(isRnd); });
      var ns = out.timers.map(function(t) { return t.n; });
      for (var q = out.enemy; q; q = q.prev) {
        if (q.every > 1) ns.push(q.every);
        // The "random" walk repeats every 4 moves, so the search has to know which of the 4 it is on.
        if (q.mode === 'random') ns.push(4);
        // Rules older than one with no condition never get a turn.
        if (!q.cond) break;
      }
      ns.forEach(function(n) { out.period = out.period * n / gcd(out.period, n); });
      return out;
    }

    function settings(o) {
      o = o || {};
      var rules = compileRules(o.events);
      return {
        puzzle: !!o.puzzle,
        gravity: rules.gravity !== null ? rules.gravity : !!o.gravity,
        lives: clampInt(o.lives, 1, 9, DEF.lives),
        chase: clampInt(o.chase, 0, 8, DEF.chase),
        jump: DEF.jump,
        rules: rules
      };
    }

    function tileAt(w, x, y) {
      var k = x + ',' + y;
      var t = Object.prototype.hasOwnProperty.call(w.chg, k) ? w.chg[k] : (w.base[k] || 'empty');
      return t === 'gate' && w.flip ? 'gateOpen' : t;
    }
    // A switch: every gate on the map opens, or shuts again.
    function flipGates(w) { w.flip = !w.flip; w.flips = (w.flips || 0) + 1; w.msg = { k: 'switch', open: w.flip, none: !w.gates }; w.fxKind = 'key'; }
    function setTile(w, x, y, id) { w.chg[x + ',' + y] = id; }
    function clearTile(w, x, y) { w.chg[x + ',' + y] = (w.under && w.under[x + ',' + y]) || 'empty'; }
    function inB(w, x, y) { return x >= 0 && y >= 0 && x < w.W && y < w.H; }
    function enemyAt(w, x, y) { for (var i = 0; i < w.en.length; i++) if (w.en[i][0] === x && w.en[i][1] === y) return i; return -1; }
    // Puzzle rule: how many target squares have a crate on them.
    function covered(w) { var n = 0, t = w.tg || []; for (var i = 0; i < t.length; i++) if (Object.prototype.hasOwnProperty.call(w.chg, t[i]) && w.chg[t[i]] === 'crate') n++; return n; }
    function goalOpen(w, S) { return !S.puzzle || covered(w) >= (w.tg || []).length; }
    // In a Puzzle game, walking into a crate pushes it one square if that square is free floor.
    function pushCrate(w, nx, ny, dx, dy) {
      var bx = nx + dx, by = ny + dy;
      if (!inB(w, bx, by) || enemyAt(w, bx, by) >= 0 || !CRATE_OK[tileAt(w, bx, by)]) return false;
      var k = nx + ',' + ny, b = w.base[k], bk = bx + ',' + by, onSwitch = tileAt(w, bx, by) === 'switch';
      setTile(w, bx, by, 'crate');
      w.chg[k] = CRATE_OK[b] ? b : ((w.under && w.under[k]) || 'empty');
      // Keep one spelling per layout so the level check does not search the same state twice.
      if (w.base[bk] === 'crate') delete w.chg[bk];
      if (w.chg[k] === (b || 'empty')) delete w.chg[k];
      if (onSwitch) flipGates(w);
      return true;
    }

    function init(tiles, W, H, o) {
      var S = settings(o);
      var base = {}, en = [], px = -1, py = -1, flags = 0, tg = [], tc = 0, gates = 0;
      var ks = Object.keys(tiles || {}).map(function(k) { var p = String(k).split(','); return [Number(p[0]), Number(p[1]), k]; })
        .filter(function(p) { return Number.isInteger(p[0]) && Number.isInteger(p[1]) && p[0] >= 0 && p[1] >= 0 && p[0] < W && p[1] < H; })
        .sort(function(a, b) { return a[1] - b[1] || a[0] - b[0]; });
      // Pieces (player, enemies, pickups, doors) sit on the floor around them, so a
      // square looks and behaves like that floor once the piece is gone.
      var under = {};
      var FLOOR = { grass: 1, path: 1, sand: 1 };
      ks.forEach(function(p) {
        var id = tiles[p[2]];
        if (!(id === 'player' || id === 'enemy' || id === 'door' || id === 'key' || id === 'heart' || id === 'crate' || POINTS[id])) return;
        var cnt = {}, bestF = null;
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function(d) { var n = tiles[(p[0] + d[0]) + ',' + (p[1] + d[1])]; if (FLOOR[n]) { cnt[n] = (cnt[n] || 0) + 1; if (!bestF || cnt[n] > cnt[bestF]) bestF = n; } });
        if (bestF) under[p[0] + ',' + p[1]] = bestF;
      });
      ks.forEach(function(p) {
        var id = tiles[p[2]];
        if (!KNOWN[id] || id === 'empty') return;
        if (id === 'player' || id === 'enemy') { var uf = under[p[0] + ',' + p[1]]; if (uf) base[p[0] + ',' + p[1]] = uf; }
        if (id === 'player') { if (px < 0) { px = p[0]; py = p[1]; } return; }
        if (id === 'enemy') { en.push([p[0], p[1], 'right']); return; }
        if (id === 'flag') flags++;
        if (id === 'coin') tc++;
        if (id === 'gate') gates++;
        if (id === 'target') tg.push(p[0] + ',' + p[1]);
        base[p[0] + ',' + p[1]] = id;
      });
      // tc: coins on the map at the start. flip: are the gates open? startLives: lives carried in from the level before.
      var w = { W: W, H: H, base: base, under: under, chg: {}, tg: tg, px: px, py: py, sx: px, sy: py, en: en, flags: flags, tc: tc, gates: gates, flip: false, flips: 0,
        lives: clampInt(o && o.startLives, 1, 99, S.lives), keys: 0, score: 0, coins: 0, moves: 0, hurts: 0, won: false, dead: false, grav: S.gravity,
        msg: null, fired: [], hurtLog: [], hurtAt: [], fx: null };
      if (S.rules.hello.length) w.said = S.rules.hello.map(function(a) { return { t: '', text: a.text }; });
      var er = pick(w, S.rules.enemy), m = er && er.mode;
      en.forEach(function(e) { e[2] = (m === 'up' || m === 'down') && !S.gravity ? m : (m === 'left' || m === 'right') ? m : (e[0] % 2 === 0 ? 'right' : 'left'); });
      return w;
    }

    function clone(w) {
      return { W: w.W, H: w.H, base: w.base, under: w.under, chg: Object.assign({}, w.chg), tg: w.tg || [], px: w.px, py: w.py, sx: w.sx, sy: w.sy,
        en: w.en.map(function(e) { return e.slice(); }), flags: w.flags, tc: w.tc, gates: w.gates, flip: !!w.flip, flips: w.flips || 0, lives: w.lives, keys: w.keys, score: w.score, coins: w.coins,
        moves: w.moves, hurts: w.hurts, won: w.won, dead: w.dead, grav: w.grav, msg: null, fired: [], hurtLog: w.hurtLog.slice(-12), hurtAt: w.hurtAt || [], fx: null };
    }

    // x, y: the square where it happened (the player's own square when left out). The playtest lab reads hurtAt.
    function hurt(w, what, x, y) {
      w.lives--; w.hurts++;
      w.hurtAt = w.hurtAt.slice(-59).concat([[x == null ? w.px : x, y == null ? w.py : y, what, w.moves]]);
      w.score = Math.max(0, w.score - (what === 'enemy' ? 15 : 20));
      w.hurtLog.push(what);
      w.msg = { k: 'hurt', what: what };
      w.fxKind = 'hazard';
      if (w.lives <= 0) { w.lives = 0; w.dead = true; w.msg = { k: 'dead', what: what }; }
    }
    function win(w) {
      if (w.won) return;
      w.won = true;
      var bonus = Math.max(0, 500 - w.moves * 2);
      w.score += 100 + bonus;
      w.msg = { k: 'win', bonus: bonus };
      w.fxKind = 'goal';
    }
    // In side view you stand on walls, platforms, doors and anything else that blocks.
    function supports(id) { return !!(SOLID[id] || BLOCK[id]); }
    function grounded(w) {
      if (w.py >= w.H - 1) return true;
      return supports(tileAt(w, w.px, w.py + 1));
    }
    // A deterministic "random" empty square, so the level check can replay it.
    function randomEmpty(w) {
      var cells = [];
      for (var y = 0; y < w.H; y++) for (var x = 0; x < w.W; x++) {
        var t = tileAt(w, x, y);
        if ((t === 'empty' || t === 'grass' || t === 'path' || t === 'sand') && enemyAt(w, x, y) < 0 && !(x === w.px && y === w.py)) cells.push([x, y]);
      }
      if (!cells.length) return null;
      return cells[(w.moves * 7919 + w.px * 31 + w.py * 17) % cells.length];
    }

    // Rules that decide whether the player may enter a square (stop, bounce, push).
    function preRules(w, T, nx, ny, dx, dy, S) {
      var acts = S.rules.touch[T] || [];
      for (var i = 0; i < acts.length; i++) {
        var a = acts[i];
        if (!condOk(w, a.cond)) continue;
        if (a.action === 'stop' || a.action === 'bounce') { w.fired.push(a.id); return 'block'; }
        if (a.action === 'push') {
          w.fired.push(a.id);
          var bx = nx + dx, by = ny + dy;
          if (!inB(w, bx, by) || enemyAt(w, bx, by) >= 0) return 'block';
          var bt = tileAt(w, bx, by);
          if (!(bt === 'empty' || bt === 'grass' || bt === 'path' || bt === 'sand')) return 'block';
          setTile(w, bx, by, T); clearTile(w, nx, ny);
          return 'pushed';
        }
      }
      return 'ok';
    }
    // Rules that run after the player touches a square (or bumps into it).
    function postRules(w, T, nx, ny, S) {
      var acts = S.rules.touch[T] || [];
      for (var i = 0; i < acts.length && !w.dead && !w.won; i++) {
        var a = acts[i];
        if (a.action === 'stop' || a.action === 'bounce' || a.action === 'push' || !condOk(w, a.cond)) continue;
        w.fired.push(a.id);
        if (a.action === 'collect') { if (a.param === '+key') w.keys++; else w.score += 1; }
        else if (a.action === 'loseLife') hurt(w, 'rule');
        else if (a.action === 'winGame') win(w);
        else if (a.action === 'destroy') { if (a.param === 'self') { w.lives = 0; w.dead = true; w.msg = { k: 'dead', what: 'rule' }; } else if (T !== 'enemy') clearTile(w, nx, ny); }
        else if (a.action === 'teleport') {
          var dest = a.param === 'random-empty' ? randomEmpty(w) : [w.sx, w.sy];
          if (dest) { w.px = dest[0]; w.py = dest[1]; w.fxKind = 'portal'; }
        }
        else if (a.action === 'gravity') w.grav = a.param !== 'off';
        else if (a.action === 'say') w.said = (w.said || []).concat([{ t: T, text: a.text }]);
        else if (a.action === 'jump') {
          // "Touches wall: jump" under a ceiling starts itself again and again, so a chain of jumps has an end.
          if ((w.chain || 0) < 20) { w.chain = (w.chain || 0) + 1; rise(w, clampInt(a.param, 1, 5, 3), S); w.chain--; }
        }
        else if (a.action === 'move' && DIRS[a.param]) {
          var d = DIRS[a.param], qx = w.px + d[0], qy = w.py + d[1];
          if (inB(w, qx, qy) && !BLOCK[tileAt(w, qx, qy)] && tileAt(w, qx, qy) !== 'door' && enemyAt(w, qx, qy) < 0) { w.px = qx; w.py = qy; arrive(w, S, false); }
        }
      }
    }

    // The player and an enemy meet on square x, y: it costs a life and knocks the enemy out, then "touches enemy" rules run.
    function meetEnemy(w, i, x, y, S) {
      w.en.splice(i, 1);
      hurt(w, 'enemy', x, y);
      if (!w.dead) postRules(w, 'enemy', x, y, S);
    }

    // What the square the player just arrived on does.
    function arrive(w, S, allowRules) {
      var T = tileAt(w, w.px, w.py);
      if (POINTS[T]) { w.score += POINTS[T]; if (T === 'coin') w.coins++; clearTile(w, w.px, w.py); w.msg = { k: 'points', tile: T, n: POINTS[T] }; w.fxKind = 'collect'; }
      else if (T === 'key') { w.keys++; w.score += 5; clearTile(w, w.px, w.py); w.msg = { k: 'key', n: w.keys }; w.fxKind = 'key'; }
      else if (T === 'heart') { w.lives++; clearTile(w, w.px, w.py); w.msg = { k: 'life' }; w.fxKind = 'collect'; }
      else if (HURT[T]) hurt(w, T);
      else if (T === 'flag') { if (goalOpen(w, S)) win(w); else w.msg = { k: 'flagLocked', on: covered(w), of: w.tg.length }; }
      else if (T === 'switch') flipGates(w);
      else if (T === 'ice' && !w.fxKind) w.fxKind = 'ice';
      if (allowRules !== false && !w.dead) postRules(w, T, w.px, w.py, S);
      return T;
    }

    function rise(w, n, S) {
      for (var i = 0; i < n && !w.dead && !w.won; i++) {
        var nx = w.px, ny = w.py - 1;
        if (!inB(w, nx, ny)) break;
        var T = tileAt(w, nx, ny);
        if (BLOCK[T] || T === 'door') { if (preRules(w, T, nx, ny, 0, -1, S) === 'ok') postRules(w, T, nx, ny, S); break; }
        var ei = enemyAt(w, nx, ny);
        if (ei >= 0) {
          if (preRules(w, 'enemy', nx, ny, 0, -1, S) !== 'ok') break;
          meetEnemy(w, ei, nx, ny, S);
          if (w.dead) { w.px = nx; w.py = ny; break; }
          // A rule moved the player (or won the game): this jump is over.
          if (w.won || w.px !== nx || w.py !== ny + 1) break;
        }
        w.px = nx; w.py = ny;
        arrive(w, S);
        if (T === 'portal') break;
      }
      w.jumped = true;
    }

    function portalJump(w, S) {
      var here = w.px + ',' + w.py, dest = null;
      for (var y = 0; y < w.H && !dest; y++) for (var x = 0; x < w.W && !dest; x++) {
        if ((x + ',' + y) !== here && tileAt(w, x, y) === 'portal') dest = [x, y];
      }
      if (!dest) return;
      var land = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      for (var i = 0; i < land.length; i++) {
        var lx = dest[0] + land[i][0], ly = dest[1] + land[i][1];
        if (!inB(w, lx, ly) || enemyAt(w, lx, ly) >= 0) continue;
        var lt = tileAt(w, lx, ly);
        if (!BLOCK[lt] && !HURT[lt] && lt !== 'portal' && lt !== 'door') {
          w.px = lx; w.py = ly; w.msg = { k: 'portal' }; w.fxKind = 'portal';
          // You arrive on this square like on any other: pick up the coin, press the switch, reach the flag.
          arrive(w, S);
          return;
        }
      }
      w.px = dest[0]; w.py = dest[1]; w.msg = { k: 'portal' }; w.fxKind = 'portal';
    }

    // Try to walk one square. Returns true if the player moved.
    function tryMove(w, dx, dy, S) {
      var nx = w.px + dx, ny = w.py + dy;
      if (!inB(w, nx, ny)) return false;
      var T = tileAt(w, nx, ny);
      if (T === 'crate' && S.puzzle) {
        var flipsWas = w.flips;
        if (!pushCrate(w, nx, ny, dx, dy)) { w.msg = { k: 'crateStuck' }; return false; }
        T = tileAt(w, nx, ny);
        // A crate that lands on a switch presses it; that message matters more than the push.
        if (w.flips === flipsWas) w.msg = { k: 'push', on: covered(w), of: (w.tg || []).length };
        w.fxKind = 'push';
      }
      if (BLOCK[T] || (T === 'door' && w.keys <= 0)) {
        if (T === 'door') w.msg = { k: 'locked' };
        if (preRules(w, T, nx, ny, dx, dy, S) === 'ok') postRules(w, T, nx, ny, S);
        return false;
      }
      var pre = preRules(w, T, nx, ny, dx, dy, S);
      if (pre === 'block') { w.msg = w.msg || { k: 'blocked', tile: T }; return false; }
      if (pre === 'pushed') T = 'empty';
      var ei = enemyAt(w, nx, ny);
      if (ei >= 0) {
        if (preRules(w, 'enemy', nx, ny, dx, dy, S) !== 'ok') { w.msg = w.msg || { k: 'blocked', tile: 'enemy' }; return false; }
        var hx = w.px, hy = w.py;
        meetEnemy(w, ei, nx, ny, S);
        // A "touches enemy" rule moved the player or ended the game, so this step is over.
        if (!w.dead && (w.won || w.px !== hx || w.py !== hy)) return true;
      }
      if (T === 'door') { w.keys--; clearTile(w, nx, ny); w.msg = { k: 'door', n: w.keys }; T = 'empty'; }
      w.px = nx; w.py = ny;
      if (w.dead) return true;
      arrive(w, S);
      if (w.dead || w.won) return true;
      if (T === 'portal') { portalJump(w, S); return true; }
      // Ice: keep sliding the same way until you leave the ice or something stops you.
      if (T === 'ice' && (!w.grav || dy === 0)) {
        var maxSlide = 30;
        while (maxSlide-- > 0 && !w.dead && !w.won) {
          var snx = w.px + dx, sny = w.py + dy;
          if (!inB(w, snx, sny)) break;
          var sDest = tileAt(w, snx, sny);
          if (BLOCK[sDest] || sDest === 'door' || enemyAt(w, snx, sny) >= 0) break;
          if (preRules(w, sDest, snx, sny, dx, dy, S) !== 'ok') break;
          w.px = snx; w.py = sny; w.slid = true;
          arrive(w, S);
          if (sDest === 'portal') { portalJump(w, S); break; }
          if (sDest !== 'ice') break;
        }
        if (!w.msg && w.slid) w.msg = { k: 'slide' };
      }
      return true;
    }

    function canEnemyEnter(w, x, y) {
      if (!inB(w, x, y) || !ENEMY_OK[tileAt(w, x, y)] || enemyAt(w, x, y) >= 0) return false;
      if (w.grav && y < w.H - 1 && !supports(tileAt(w, x, y + 1))) return false;
      return true;
    }

    function moveEnemies(w, S) {
      var er = pick(w, S.rules.enemy), mode = er ? er.mode : null;
      if (mode === 'stop' || !w.en.length) return;
      // "Every N moves": enemies take a step only on every Nth move (slower enemies).
      if (er && er.every > 1 && w.moves % er.every !== 0) return;
      if (er) w.fired.push(er.id);
      for (var i = 0; i < w.en.length && !w.dead && !w.won; i++) {
        var e = w.en[i], dir = e[2];
        var dist = Math.abs(w.px - e[0]) + Math.abs(w.py - e[1]);
        var range = mode === 'toward-player' ? 999 : S.chase;
        if (dist > 0 && dist <= range) {
          var cdx = w.px > e[0] ? 1 : w.px < e[0] ? -1 : 0, cdy = w.py > e[1] ? 1 : w.py < e[1] ? -1 : 0;
          if (w.grav || Math.abs(w.px - e[0]) >= Math.abs(w.py - e[1])) dir = cdx > 0 ? 'right' : cdx < 0 ? 'left' : dir;
          else dir = cdy > 0 ? 'down' : 'up';
        } else if (mode === 'random') {
          dir = ['up', 'right', 'down', 'left'][(w.moves * 13 + i * 7 + e[0] * 3 + e[1]) % 4];
          if (w.grav && (dir === 'up' || dir === 'down')) dir = dir === 'up' ? 'left' : 'right';
        }
        var d = DIRS[dir] || DIRS.right, ex = e[0] + d[0], ey = e[1] + d[1];
        if (ex === w.px && ey === w.py) { meetEnemy(w, i, w.px, w.py, S); i--; continue; }
        if (canEnemyEnter(w, ex, ey)) { e[0] = ex; e[1] = ey; e[2] = dir; }
        else e[2] = dir === 'left' ? 'right' : dir === 'right' ? 'left' : dir === 'up' ? 'down' : 'up';
      }
    }

    // One turn: the player acts, gravity pulls (side view), then enemies move.
    // input is a key name: ArrowUp/ArrowDown/ArrowLeft/ArrowRight or Space.
    function step(w0, input, S) {
      if (!w0 || w0.won || w0.dead || w0.px < 0) return w0;
      var kr = pick(w0, S.rules.keys[input]), dir = KEY_DIR[input] || null, jumpN = S.jump;
      if (kr) { if (kr.action === 'move') dir = kr.param; else { dir = 'up'; jumpN = clampInt(kr.param, 1, 5, S.jump); } }
      else if (input === 'Space') dir = w0.grav ? 'up' : null;
      if (!dir || !DIRS[dir]) return w0;
      var w = clone(w0);
      if (kr) w.fired.push(kr.id);
      w.moves++;
      var fx = w.px, fy = w.py;
      w.fxKind = null; w.jumped = false; w.slid = false;
      if (w.grav && dir === 'up') { if (grounded(w)) rise(w, jumpN, S); }
      else if (w.grav && dir === 'down') { /* in side view, Down just lets gravity work */ }
      else tryMove(w, DIRS[dir][0], DIRS[dir][1], S);
      // "Every N moves" player rules run after the player's own move.
      for (var ti = 0; ti < S.rules.timers.length && !w.won && !w.dead; ti++) {
        var tr = S.rules.timers[ti];
        if (w.moves % tr.n !== 0 || !condOk(w, tr.cond)) continue;
        w.fired.push(tr.id);
        if (tr.action === 'move') tryMove(w, DIRS[tr.param][0], DIRS[tr.param][1], S);
        else if (tr.action === 'jump') { if (!w.grav || grounded(w)) rise(w, clampInt(tr.param, 1, 5, S.jump), S); }
        else if (tr.action === 'collect') { if (tr.param === '+key') w.keys++; else w.score += 1; }
        else if (tr.action === 'loseLife') hurt(w, 'rule');
        else if (tr.action === 'gravity') w.grav = tr.param === 'on';
        else if (tr.action === 'teleport') {
          var td = tr.param === 'random-empty' ? randomEmpty(w) : [w.sx, w.sy];
          if (td) { w.px = td[0]; w.py = td[1]; w.fxKind = 'portal'; }
        }
      }
      if (w.grav && !w.won && !w.dead && !w.jumped && !grounded(w)) {
        var ny = w.py + 1, T = tileAt(w, w.px, ny);
        var ei = enemyAt(w, w.px, ny);
        var gx = w.px, gy = w.py;
        if (ei >= 0) meetEnemy(w, ei, w.px, ny, S);
        if (!w.dead && !w.won && w.px === gx && w.py === gy) { w.py = ny; var at = arrive(w, S); if (at === 'portal') portalJump(w, S); }
      }
      if (!w.won && !w.dead) moveEnemies(w, S);
      w.fx = { fx: fx, fy: fy, tx: w.px, ty: w.py, kind: w.fxKind || 'step' };
      delete w.fxKind; delete w.jumped; delete w.slid; delete w.chain;
      return w;
    }

    // Score-only pickups never change what can happen next, so states that differ
    // only in which coins were taken are the same for "can it be won", unless an "only if"
    // reads the score or the coins. Whatever a condition reads has to be part of the key:
    // without it the check would throw away the very state that makes the level winnable.
    // For "where can you get to", rules that only change score or lives on a pickup do not matter either.
    var MOVE_ACTS = { stop: 1, bounce: 1, push: 1, teleport: 1, move: 1, jump: 1, gravity: 1, destroy: 1, winGame: 1 };
    function stateKey(w, S, forReach) {
      var R = S.rules.reads, rnd = S.rules.rnd;
      var ch = Object.keys(w.chg).filter(function(k) {
        var b = w.base[k];
        if (!POINTS[b]) return true;
        if (R.score || rnd || (R.coins && b === 'coin')) return true;
        var acts = S.rules.touch[b];
        if (!acts) return false;
        return !forReach || acts.some(function(a) { return MOVE_ACTS[a.action]; });
      }).sort();
      return w.px + ',' + w.py + '|' + w.lives + '|' + w.keys + '|' + (w.grav ? 1 : 0) + '|' + ch.map(function(k) { return k + '=' + w.chg[k]; }).join(';') + '|' + w.en.map(function(e) { return e.join(','); }).join(';') + (S.rules.period > 1 ? '|t' + (w.moves % S.rules.period) : '') +
        (w.flip ? '|g' : '') +
        // Points only matter up to the biggest number a rule asks about, plus the most that getting hurt could still take away.
        (R.score ? '|s' + Math.min(w.score, R.score + 20 * (w.lives + (S.hearts || 0))) : '') +
        // A "random" teleport lands by counting moves, so each move count is its own case.
        (rnd ? '|m' + w.moves : '');
    }

    function heapOps() {
      var a = [];
      function less(x, y) { return x[0] < y[0] || (x[0] === y[0] && x[1] < y[1]); }
      return {
        size: function() { return a.length; },
        push: function(item) { a.push(item); var i = a.length - 1; while (i > 0) { var p = (i - 1) >> 1; if (less(a[i], a[p])) { var t = a[i]; a[i] = a[p]; a[p] = t; i = p; } else break; } },
        pop: function() { var top = a[0], last = a.pop(); if (a.length) { a[0] = last; var i = 0; for (;;) { var l = 2 * i + 1, r = l + 1, m = i; if (l < a.length && less(a[l], a[m])) m = l; if (r < a.length && less(a[r], a[m])) m = r; if (m === i) break; var t = a[i]; a[i] = a[m]; a[m] = t; i = m; } } return top; }
      };
    }

    // Search the ways the level can be played with the same step() as Play:
    // fewest lives lost first, then fewest moves. winnable is true (found a win),
    // false (searched everything, no win) or null (too many possibilities to finish).
    // exact is false when the search was too big and a win was found by heading for the goal
    // instead: the route really wins, but a shorter or safer one may exist.
    function solve(tiles, W, H, o, cap) {
      var S = settings(o);
      var w0 = init(tiles, W, H, o);
      var res = { hasPlayer: w0.px >= 0, hasFlag: w0.flags > 0, winnable: false, complete: true, moves: 0, livesLost: 0, keysUsed: 0, path: [], inputs: [], reach: {}, coinsTotal: 0, coinsReach: 0, explored: 0, startLives: w0.lives, livesLeft: 0,
        exact: true, gates: w0.gates, switches: 0, flips: 0, puzzle: S.puzzle, targets: S.puzzle ? w0.tg.length : 0, crates: 0 };
      var flags = [], fancy = !!S.gravity || S.rules.gravity !== null || S.rules.timers.some(function(t) { return t.action !== 'collect' && t.action !== 'loseLife'; });
      Object.keys(w0.base).forEach(function(k) {
        var b = w0.base[k];
        if (b === 'crate') res.crates++;
        if (b === 'switch') res.switches++;
        if (b === 'heart') S.hearts = (S.hearts || 0) + 1;
        if (b === 'coin') res.coinsTotal++;
        if (b === 'flag') flags.push(k.split(',').map(Number));
        if (b === 'ice' || b === 'portal') fancy = true;
      });
      Object.keys(S.rules.touch).forEach(function(t) { S.rules.touch[t].forEach(function(a) { if (a.action !== 'collect' && a.action !== 'loseLife' && a.action !== 'stop' && a.action !== 'bounce' && a.action !== 'destroy' && a.action !== 'say') fancy = true; }); });
      if (w0.px < 0) return res;
      // A rule that reads the coins or the score makes every set of pickups its own case, so those levels get
      // smaller limits: the check stays about as quick as before, and says so when it had to stop early.
      var wide = !!(S.rules.reads.coins || S.rules.reads.score || S.rules.rnd);
      var reachCap = cap || (wide ? 15000 : 40000), quickCap = Math.min(cap || 12000, 12000);
      cap = cap || (wide ? 25000 : 40000);
      // No flag that can open and no "win the game" rule: there is nothing to search for.
      var winRule = Object.keys(S.rules.touch).some(function(t) { return S.rules.touch[t].some(function(a) { return a.action === 'winGame'; }); });
      var hopeless = !winRule && (!w0.flags || (S.puzzle && w0.tg.length > res.crates));
      var inputs = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'];
      Object.keys(S.rules.keys).forEach(function(k) { if (inputs.indexOf(k) < 0) inputs.push(k); });
      // Distance to the nearest flag guides the search. It never overestimates on
      // plain maps; maps that can move you several squares in one turn skip it.
      function est(w) {
        if (fancy || !flags.length) return 0;
        var m = 1e9; for (var f = 0; f < flags.length; f++) m = Math.min(m, Math.abs(flags[f][0] - w.px) + Math.abs(flags[f][1] - w.py));
        return m;
      }
      var nodes = null, best = -1;
      // cost(world) orders the search. The first one below finds the best route; it stops at the cap.
      function search(cost, limit) {
        nodes = [{ w: w0, parent: -1, input: null }];
        var q = heapOps(), seen = Object.create(null), count = 0;
        q.push([cost(w0), 0]);
        seen[stateKey(w0, S)] = 1;
        while (q.size()) {
          if (count >= limit) return false;
          var top = q.pop(), w = nodes[top[1]].w;
          count++; res.explored++;
          if (w.won) { best = top[1]; return true; }
          if (w.dead) continue;
          for (var i = 0; i < inputs.length; i++) {
            var n = step(w, inputs[i], S);
            if (n === w) continue;
            var key = stateKey(n, S);
            if (seen[key]) continue;
            seen[key] = 1;
            nodes.push({ w: n, parent: top[1], input: inputs[i] });
            q.push([cost(n), nodes.length - 1]);
          }
        }
        return true;
      }
      if (!hopeless) res.complete = search(function(w) { return w.hurts * 100000 + w.moves + est(w); }, cap);
      if (best < 0 && !res.complete) {
        // Too many possibilities. Try once more, heading for the pickups the rules ask about and then the flag.
        var rd = S.rules.reads, want = [];
        if (rd.coins || rd.score) Object.keys(w0.base).forEach(function(k) { if (w0.base[k] === 'coin' || (rd.score && POINTS[w0.base[k]])) want.push([k].concat(k.split(',').map(Number))); });
        search(function(w) {
          var left = 0, near = 1e9, f;
          for (f = 0; f < want.length; f++) {
            var c = w.chg[want[f][0]];
            if (c !== undefined && c !== w.base[want[f][0]]) continue;
            left++; near = Math.min(near, Math.abs(want[f][1] - w.px) + Math.abs(want[f][2] - w.py));
          }
          if (!left) { near = flags.length ? 1e9 : 0; for (f = 0; f < flags.length; f++) near = Math.min(near, Math.abs(flags[f][0] - w.px) + Math.abs(flags[f][1] - w.py)); }
          return w.hurts * 40 + w.moves * 0.25 + left * 12 + near;
        }, quickCap);
        if (best >= 0) res.exact = false;
      }
      if (best >= 0) {
        var bw = nodes[best].w, chain = [];
        for (var c = best; c >= 0; c = nodes[c].parent) chain.push(nodes[c]);
        chain.reverse();
        res.winnable = true; res.complete = true;
        res.moves = bw.moves; res.livesLost = bw.hurts; res.livesLeft = bw.lives; res.flips = bw.flips || 0;
        res.path = chain.map(function(nd) { return [nd.w.px, nd.w.py]; });
        res.inputs = chain.slice(1).map(function(nd) { return nd.input; });
        Object.keys(bw.chg).forEach(function(k) { if (w0.base[k] === 'door' && bw.chg[k] !== 'door') res.keysUsed++; });
      } else if (!res.complete) res.winnable = null;
      // Where can the player get to at all? Same rules, enemies left out
      // (they can hurt you but never wall you in for good).
      // A rule that reads your lives needs the real number, so then the list is "at least these squares".
      var realLives = S.rules.reads.lives;
      var r0 = clone(w0); r0.en = []; if (!realLives) r0.lives = 99;
      var rq = [r0], rseen = Object.create(null), rc = 0, rh = 0;
      rseen[stateKey(r0, S, true)] = 1;
      res.reachComplete = true;
      while (rh < rq.length) {
        if (++rc > reachCap) { res.reachComplete = false; break; }
        var rw = rq[rh++];
        res.reach[rw.px + ',' + rw.py] = 1;
        if (rw.won || rw.dead) continue;
        for (var j = 0; j < inputs.length; j++) {
          var rn = step(rw, inputs[j], S);
          if (rn === rw) continue;
          if (!realLives) rn.lives = 99;
          var rk = stateKey(rn, S, true);
          if (rseen[rk]) continue;
          rseen[rk] = 1; rq.push(rn);
        }
      }
      Object.keys(w0.base).forEach(function(k) { if (w0.base[k] === 'coin' && res.reach[k]) res.coinsReach++; });
      if ((realLives || S.rules.reads.score) && res.coinsReach < res.coinsTotal) res.reachComplete = false;
      return res;
    }

    // Squares where an enemy (from where it starts) is close enough to chase you.
    function chaseZone(tiles, W, H, o) {
      var S = settings(o), z = {};
      var er = S.rules.enemy ? pick(init(tiles, W, H, o), S.rules.enemy) : null;
      var mode = er ? er.mode : null;
      if (mode === 'stop' || S.chase <= 0 && mode !== 'toward-player') return z;
      var range = mode === 'toward-player' ? 999 : S.chase;
      Object.keys(tiles || {}).forEach(function(k) {
        if (tiles[k] !== 'enemy') return;
        var p = k.split(',').map(Number);
        for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
          var d = Math.abs(x - p[0]) + Math.abs(y - p[1]);
          if (d > 0 && d <= range) z[x + ',' + y] = (z[x + ',' + y] || 0) + 1;
        }
      });
      return z;
    }

    return { DEF: DEF, BLOCK: BLOCK, HURT: HURT, POINTS: POINTS, settings: settings, compileRules: compileRules, init: init, step: step, solve: solve, tileAt: tileAt, enemyAt: enemyAt, chaseZone: chaseZone, timerN: timerN, covered: covered,
      KNOWN: KNOWN, SAY_MAX: SAY_MAX, cleanSay: cleanSay, COND: COND, cleanCond: cleanCond, condOk: condOk, canHaveCond: canHaveCond, pick: pick, supports: supports, ENEMY_OK: ENEMY_OK, CRATE_OK: CRATE_OK, DIRS: DIRS };
  })();

  // Small cache so the challenge list and the tuner do not search the same map twice.
  var _gsSolveCache = [];
  function gsSolveCached(tiles, w, h, o) {
    var sig = JSON.stringify([w, h, tiles, o || {}]);
    for (var i = 0; i < _gsSolveCache.length; i++) if (_gsSolveCache[i][0] === sig) return _gsSolveCache[i][1];
    var r = GS_E.solve(tiles || {}, w || 16, h || 12, o || {});
    _gsSolveCache.unshift([sig, r]);
    if (_gsSolveCache.length > 24) _gsSolveCache.pop();
    return r;
  }
  function gsCanWin(t, w, h, o) { return gsSolveCached(t, w, h, o).winnable; }

  function gsEscHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function gsSafeScriptJson(obj) {
    return JSON.stringify(obj)
      .replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026')
      .replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  }

  function analyzeLevelDesign(tiles, gridW, gridH, opts) {
    var safeTiles = (tiles && typeof tiles === 'object') ? tiles : {};
    var W = Math.max(4, Math.min(24, Math.floor(Number(gridW)) || 16));
    var H = Math.max(4, Math.min(18, Math.floor(Number(gridH)) || 12));
    var solved = gsSolveCached(safeTiles, W, H, opts || {});
    var counts = {};
    var tileCount = 0;
    Object.keys(safeTiles).forEach(function (k) {
      var id = safeTiles[k];
      if (!id) return;
      counts[id] = (counts[id] || 0) + 1;
      tileCount++;
    });
    var enemyCount = counts.enemy || 0;
    var hazardCount = (counts.lava || 0) + (counts.spikes || 0);
    var densityPct = Math.round((tileCount / (W * H)) * 100);
    var tips = [];
    if (!solved.hasPlayer) tips.push('Add a Player tile so the level has a clear starting point.');
    if (!counts.flag) tips.push('Add a Goal Flag so players know where the level ends.');
    if (solved.hasPlayer && counts.flag && solved.winnable === false) {
      tips.push('Softlock alert: the solver cannot reach the Goal Flag. Open a wall gap, add a key for locked doors, or move a hazard.');
    }
    if (solved.coinsTotal > 0 && solved.coinsReach < solved.coinsTotal) {
      tips.push((solved.coinsTotal - solved.coinsReach) + ' coin(s) cannot be reached by the player — check enclosing walls or gaps.');
    }
    if (solved.winnable === true && solved.livesLost > 0) {
      tips.push('The safest route still costs ' + solved.livesLost + ' life/lives — add a safe detour or reduce chase range if you want a no-damage run.');
    }
    if (solved.winnable === true && solved.moves <= 3) {
      tips.push('Very short route (' + solved.moves + ' moves) — add walls, keys, or collectibles to deepen exploration.');
    }
    if (densityPct > 72) {
      tips.push('High tile density (' + densityPct + '%) — open more breathing room so paths stay readable.');
    }
    if (!tips.length) {
      tips.push('Well-balanced, engine-verified level! Ready to playtest or export as a standalone HTML game.');
    }
    var verdict = (!solved.hasPlayer || !counts.flag)
      ? 'Incomplete setup'
      : solved.winnable === false
        ? 'Needs path fix (unwinnable)'
        : solved.winnable === true && solved.coinsReach === solved.coinsTotal && solved.livesLost === 0
          ? 'Verified balanced & winnable'
          : 'Playable (check tips)';
    return {
      gridW: W, gridH: H, tileCount: tileCount, densityPct: densityPct, counts: counts,
      hasPlayer: !!solved.hasPlayer, hasFlag: !!(counts.flag > 0),
      winnable: solved.winnable, moves: solved.winnable ? solved.moves : null,
      livesLost: solved.winnable ? solved.livesLost : null,
      coinsTotal: solved.coinsTotal || 0, coinsReach: solved.coinsReach || 0,
      enemyCount: enemyCount, hazardCount: hazardCount,
      verdict: verdict, tips: tips
    };
  }

  function buildGameDesignDoc(project, analysis) {
    var p = project || {};
    var a = analysis || analyzeLevelDesign(p.tiles, p.gridW, p.gridH, { gameType: p.gameType, rules: p.rules, events: p.events });
    var lines = [
      '# Game Design Document: ' + (p.name || 'Untitled Game'),
      '',
      '- **Genre:** ' + (p.gameType || 'topdown'),
      '- **Grid Size:** ' + a.gridW + ' × ' + a.gridH + ' (' + a.tileCount + ' tiles, ' + a.densityPct + '% density)',
      '- **Engine Verdict:** ' + a.verdict,
      '- **Fewest Moves to Win:** ' + (a.moves != null ? a.moves : 'n/a'),
      '- **Coins Reachable:** ' + a.coinsReach + '/' + a.coinsTotal,
      '- **Enemies / Hazards:** ' + a.enemyCount + ' enemies, ' + a.hazardCount + ' lava/spike tiles',
      '',
      '## Design Review Notes'
    ];
    a.tips.forEach(function (tip) { lines.push('- ' + tip); });
    return lines.join('\n');
  }

  function buildStandaloneGameHtml(project) {
    var p = project || {};
    var title = String(p.name || 'My AlloFlow Game').slice(0, 80);
    var W = Math.max(4, Math.min(24, Math.floor(Number(p.gridW)) || 16));
    var H = Math.max(4, Math.min(18, Math.floor(Number(p.gridH)) || 12));
    var payload = {
      name: title,
      gridW: W,
      gridH: H,
      gameType: ['topdown', 'platformer', 'puzzle'].indexOf(p.gameType) >= 0 ? p.gameType : 'topdown',
      lives: Math.max(1, Math.min(5, Math.floor(Number(p.lives)) || 3)),
      chase: Math.max(0, Math.min(6, Math.floor(Number(p.chase)) || 3)),
      tiles: (p.tiles && typeof p.tiles === 'object') ? p.tiles : {}
    };
    return [
      '<!doctype html>',
      '<html lang="en"><head><meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width,initial-scale=1">',
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; object-src \'none\'; style-src \'unsafe-inline\'; script-src \'unsafe-inline\'; connect-src \'none\';">',
      '<title>' + gsEscHtml(title) + ' — Playable Game</title>',
      '<style>body{margin:0;font-family:system-ui,sans-serif;background:#0f172a;color:#f8fafc;display:flex;flex-direction:column;align-items:center;padding:16px;gap:12px}h1{margin:0;font-size:1.35rem}#hud{display:flex;flex-wrap:wrap;gap:10px;font-size:.9rem;font-weight:700}#board{display:grid;gap:2px;background:#1e293b;padding:6px;border-radius:12px;border:2px solid #334155}.cell{width:28px;height:28px;display:grid;place-items:center;border-radius:4px;font-size:16px;background:#0b1220;user-select:none}.pad{display:grid;grid-template-columns:repeat(3,48px);gap:6px}button{min-height:44px;border-radius:10px;border:1px solid #475569;background:#1e293b;color:#f8fafc;font-weight:800;cursor:pointer}button:focus-visible{outline:3px solid #facc15;outline-offset:2px}</style>',
      '</head><body>',
      '<h1>🎮 ' + gsEscHtml(title) + '</h1>',
      '<div id="hud" role="status" aria-live="polite"></div>',
      '<div id="board" role="application" aria-label="Game board"></div>',
      '<div class="pad" aria-label="Directional controls">',
      '<span></span><button type="button" data-dir="up">↑</button><span></span>',
      '<button type="button" data-dir="left">←</button><button type="button" id="restart">↺</button><button type="button" data-dir="right">→</button>',
      '<span></span><button type="button" data-dir="down">↓</button><span></span>',
      '</div>',
      '<script>',
      'var G=' + gsSafeScriptJson(payload) + ';',
      'var ICONS={wall:"🧱",floor:"·",grass:"🌿",water:"🌊",lava:"🔥",spikes:"▲",coin:"🪙",gem:"💎",key:"🔑",door:"🚪",flag:"🏁",player:"🧑",enemy:"👾",portal:"🌀",heart:"❤️",spring:"⬆️",ice:"🧊",bridge:"🌉",chest:"🧰"};',
      'var BLOCK={wall:1,water:1};',
      'var st;',
      'function init(){var base=Object.assign({},G.tiles),px=0,py=0,enemies=[];Object.keys(base).forEach(function(k){var p=k.split(",").map(Number);if(base[k]==="player"){px=p[0];py=p[1];delete base[k];}else if(base[k]==="enemy"){enemies.push({x:p[0],y:p[1]});delete base[k];}});st={base:base,x:px,y:py,sx:px,sy:py,enemies:enemies,lives:G.lives,score:0,keys:0,moves:0,status:"Use arrow keys, WASD, or buttons to reach the flag!"};draw();}',
      'function draw(){var b=document.getElementById("board");b.style.gridTemplateColumns="repeat("+G.gridW+",28px)";b.innerHTML="";for(var y=0;y<G.gridH;y++){for(var x=0;x<G.gridW;x++){var k=x+","+y,t=st.base[k]||"",d=document.createElement("div");d.className="cell";var en=st.enemies.some(function(e){return e.x===x&&e.y===y;});d.textContent=(st.x===x&&st.y===y)?"🧑":en?"👾":(ICONS[t]||"");b.appendChild(d);}}document.getElementById("hud").textContent="❤️ "+st.lives+" · ⭐ "+st.score+" · 🔑 "+st.keys+" · Moves "+st.moves+" — "+st.status;}',
      'function step(dx,dy){if(st.done)return;var nx=st.x+dx,ny=st.y+dy;if(nx<0||ny<0||nx>=G.gridW||ny>=G.gridH)return;var k=nx+","+ny,t=st.base[k];if(BLOCK[t])return;if(t==="door"){if(st.keys>0){st.keys--;delete st.base[k];}else{st.status="Locked door! Find a key first.";draw();return;}}st.x=nx;st.y=ny;st.moves++;if(t==="coin"){st.score+=10;delete st.base[k];st.status="Collected a coin (+10)!";}else if(t==="gem"){st.score+=25;delete st.base[k];st.status="Collected a gem (+25)!";}else if(t==="key"){st.keys++;delete st.base[k];st.status="Picked up a key!";}else if(t==="heart"){st.lives++;delete st.base[k];st.status="Extra life!";}else if(t==="flag"){st.done=true;st.status="You win in "+st.moves+" moves! Press ↺ to replay.";draw();return;}else if(t==="lava"||t==="spikes"){st.lives--;st.x=st.sx;st.y=st.sy;st.status=st.lives<=0?"Game over! Press ↺ to try again.":"Ouch! Returned to start.";if(st.lives<=0)st.done=true;draw();return;}st.enemies.forEach(function(e){var dist=Math.abs(e.x-st.x)+Math.abs(e.y-st.y);if(dist>0&&dist<=G.chase){var ex=e.x+(e.x<st.x?1:e.x>st.x?-1:0),ey=e.y+(e.y<st.y?1:e.y>st.y?-1:0);if(!BLOCK[st.base[ex+","+e.y]])e.x=ex;else if(!BLOCK[st.base[e.x+","+ey]])e.y=ey;}if(e.x===st.x&&e.y===st.y){st.lives--;st.x=st.sx;st.y=st.sy;st.status=st.lives<=0?"Caught! Game over. Press ↺ to retry.":"Caught by enemy! Returned to start.";if(st.lives<=0)st.done=true;}});draw();}',
      'document.addEventListener("keydown",function(e){var m={ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1],ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0]}[e.code];if(m){e.preventDefault();step(m[0],m[1]);}});',
      'document.querySelectorAll("[data-dir]").forEach(function(btn){btn.addEventListener("click",function(){var d={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[btn.dataset.dir];if(d)step(d[0],d[1]);});});',
      'document.getElementById("restart").addEventListener("click",init);',
      'init();',
      '</script></body></html>'
    ].join('\n');
  }

  if (typeof window !== 'undefined' && window.StemLab) {
    window.StemLab.gameStudioPure = {
      analyzeLevelDesign: analyzeLevelDesign,
      buildGameDesignDoc: buildGameDesignDoc,
      buildStandaloneGameHtml: buildStandaloneGameHtml
    };
  }

  // ============================================================
  // LEVELS, GAME FILES AND PLAYTESTS: pure helpers (no React, no DOM).
  // A game is a list of up to 8 levels. The single-map fields in the save (tiles, gridW, gridH,
  // gameType, events, rules) are always the level being edited, so a save with no list is a
  // one-level game and every older feature keeps reading the same fields.
  // ============================================================
  var GS_GAME = (function(E) {
    var MAX_LEVELS = 8, MAX_RUNS = 30, MAX_INPUTS = 600, MAX_NOTES = 12;
    var TYPES = ['topdown', 'platformer', 'puzzle'];
    // One character per tile, so a level can be read (and edited) as text in an exported file.
    var CH = { empty: '.', grass: 'g', water: 'w', wall: '#', lava: 'L', ice: 'i', sand: 's', path: 'p', door: 'D', key: 'k', coin: 'c', gem: 'm', flag: 'F', spikes: '^', heart: 'h', portal: 'O', platform: '=', player: 'P', enemy: 'E', npc: 'N', treasure: 'T', crate: 'C', target: 'x', 'switch': 'S', gate: 'G' };
    var ID_OF = {};
    Object.keys(CH).forEach(function(id) { ID_OF[CH[id]] = id; });
    var KEY_CH = { ArrowUp: 'U', ArrowDown: 'D', ArrowLeft: 'L', ArrowRight: 'R', Space: 'S' };
    var CH_KEY = { U: 'ArrowUp', D: 'ArrowDown', L: 'ArrowLeft', R: 'ArrowRight', S: 'Space' };
    var SPRITES = ['player', 'enemy', 'npc', 'treasure'];

    function isObj(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }
    function num(v) { return typeof v === 'number' ? v : (typeof v === 'string' && v.trim() ? Number(v) : NaN); }
    function int(v, lo, hi, d) { var n = Math.floor(num(v)); return isFinite(n) ? Math.max(lo, Math.min(hi, n)) : d; }
    function text(v, max) { return typeof v === 'string' ? v.slice(0, max) : ''; }
    function hash(str) { var hsh = 5381; for (var i = 0; i < str.length; i++) hsh = ((hsh << 5) + hsh + str.charCodeAt(i)) | 0; return 'h' + (hsh >>> 0).toString(16); }
    // Cleaning is remembered per object, so an unchanged save is checked once, not on every render.
    function remember(fn) {
      var seen = typeof WeakMap === 'function' ? new WeakMap() : null;
      return function(v) {
        if (!v || typeof v !== 'object' || !seen) return fn(v);
        if (!seen.has(v)) seen.set(v, fn(v));
        return seen.get(v);
      };
    }

    // ---- Cleaning (saves, files, share codes, AI maps) ----
    // Keep only squares inside the grid that hold a real tile, and one player.
    function cleanTiles(src, W, H) {
      var out = {}, playerSeen = false;
      if (!isObj(src)) return out;
      Object.keys(src).slice(0, 2000).forEach(function(k) {
        var m = /^(\d{1,2}),(\d{1,2})$/.exec(k), v = src[k];
        if (!m || typeof v !== 'string' || !E.KNOWN[v] || v === 'empty') return;
        var x = Number(m[1]), y = Number(m[2]);
        if (x >= W || y >= H) return;
        if (v === 'player') { if (playerSeen) return; playerSeen = true; }
        out[x + ',' + y] = v;
      });
      return out;
    }
    // The saved map as it is, unless something in it is not a tile.
    var liveTiles = remember(function(src) {
      if (!isObj(src)) return {};
      var ks = Object.keys(src);
      return ks.length <= 2000 && ks.every(function(k) { return typeof src[k] === 'string' && E.KNOWN[src[k]]; }) ? src : cleanTiles(src, 24, 18);
    });
    // Rules: only the four rule lists, at most 8 rules each, plain text fields, and a condition only if it is a real one.
    function cleanEvents(src) {
      var out = {};
      if (!isObj(src)) return out;
      SPRITES.forEach(function(sp) {
        if (!Array.isArray(src[sp])) return;
        out[sp] = src[sp].slice(0, 8).filter(isObj).map(function(r) {
          var o = { trigger: text(r.trigger, 40) || 'onKey', param: text(r.param, 40), action: text(r.action, 40) || 'move', actionParam: text(r.actionParam, 40) };
          var c = E.canHaveCond(sp, o.trigger) ? E.cleanCond(r.cond) : null;
          if (c) o.cond = c;
          if (o.action === 'say') o.text = E.cleanSay(r.text);
          return o;
        });
      });
      return out;
    }
    function cleanRules(src) {
      var out = {}, l = isObj(src) ? int(src.lives, 1, 9, null) : null, c = isObj(src) ? int(src.chase, 0, 8, null) : null;
      if (l !== null) out.lives = l;
      if (c !== null) out.chase = c;
      return out;
    }
    // What the engine is told about a level. Key order matters: saved level checks compare this as text.
    function optsOf(type, events, rules) {
      var o = { gravity: type === 'platformer', events: events, lives: rules && rules.lives, chase: rules && rules.chase };
      // Puzzle's own rule (crates + targets). Added only when on, so saved level checks of other types stay valid.
      if (type === 'puzzle') o.puzzle = true;
      return o;
    }

    // ---- Maps as text ----
    function toRows(tiles, W, H) {
      var rows = [];
      for (var y = 0; y < H; y++) { var r = ''; for (var x = 0; x < W; x++) r += CH[tiles[x + ',' + y]] || '.'; rows.push(r); }
      return rows;
    }
    function fromRows(rows, W, H) {
      var t = {};
      if (!Array.isArray(rows)) return t;
      rows.slice(0, H).forEach(function(r, y) {
        if (typeof r !== 'string') return;
        for (var x = 0; x < Math.min(W, r.length); x++) { var id = Object.prototype.hasOwnProperty.call(ID_OF, r.charAt(x)) ? ID_OF[r.charAt(x)] : null; if (id && id !== 'empty') t[x + ',' + y] = id; }
      });
      return cleanTiles(t, W, H);
    }

    // ---- Levels ----
    function cleanLevel(raw) {
      if (!isObj(raw)) return null;
      var W = int(raw.gridW, 4, 24, 16), H = int(raw.gridH, 4, 18, 12);
      return {
        id: /^[A-Za-z0-9_-]{1,24}$/.test(raw.id) ? String(raw.id) : '',
        name: text(raw.name, 40),
        gridW: W, gridH: H,
        gameType: TYPES.indexOf(raw.gameType) >= 0 ? raw.gameType : 'topdown',
        tiles: Array.isArray(raw.rows) ? fromRows(raw.rows, W, H) : cleanTiles(raw.tiles, W, H),
        events: cleanEvents(raw.events), rules: cleanRules(raw.rules)
      };
    }
    var cleanLevelOnce = remember(cleanLevel);
    // An id no level and no playtest has used, so a new level never inherits another level's playtests.
    function newId(list, used) {
      var top = 0;
      list.map(function(l) { return l.id; }).concat(used || []).forEach(function(id) { var m = /^lv(\d{1,6})$/.exec(id); if (m) top = Math.max(top, Number(m[1])); });
      return 'lv' + (top + 1);
    }
    function withIds(list) {
      var seen = {}, out = [];
      list.forEach(function(l) {
        var id = l.id && !seen[l.id] ? l.id : newId(list.concat(out));
        seen[id] = 1;
        out.push(id === l.id ? l : Object.assign({}, l, { id: id }));
      });
      return out;
    }
    function cleanList(raw) { return Array.isArray(raw) ? withIds(raw.slice(0, MAX_LEVELS).map(cleanLevelOnce).filter(Boolean)) : []; }
    // The levels in a save. live = the fields being edited; they always stand in for the current level.
    function readLevels(gs, live) {
      var list = cleanList(gs.levels);
      if (!list.length) return { list: [Object.assign({}, live, { id: 'lv1', name: '' })], cur: 0 };
      var cur = int(gs.levelIdx, 0, list.length - 1, 0);
      list = list.slice();
      list[cur] = Object.assign({}, live, { id: list[cur].id, name: list[cur].name });
      return { list: list, cur: cur };
    }
    // The save fields for "these levels, with this one open". Ends any game in progress.
    function levelsPatch(list, cur) {
      var l = list[cur];
      return { levels: list, levelIdx: cur, tiles: l.tiles, gridW: l.gridW, gridH: l.gridH, gameType: l.gameType, events: l.events, rules: l.rules,
        tileCur: 0, levelCheck: null, isPlaying: false, playWorld: null, playMessage: null };
    }
    function put(list, at, level) { var out = list.slice(); out.splice(at, 0, level); return out; }
    // A new level keeps the size, type and rules of the one it follows, with an empty map.
    function addLevel(g, id) {
      if (g.list.length >= MAX_LEVELS) return null;
      var c = g.list[g.cur];
      return { list: put(g.list, g.cur + 1, { id: id, name: '', gridW: c.gridW, gridH: c.gridH, gameType: c.gameType, tiles: {}, events: c.events, rules: c.rules }), cur: g.cur + 1 };
    }
    function copyLevel(g, id, name) {
      if (g.list.length >= MAX_LEVELS) return null;
      return { list: put(g.list, g.cur + 1, Object.assign({}, g.list[g.cur], { id: id, name: text(name, 40) })), cur: g.cur + 1 };
    }
    function moveLevel(g, dir) {
      var to = g.cur + dir;
      if (to < 0 || to >= g.list.length) return null;
      var list = g.list.slice(), l = list[g.cur];
      list.splice(g.cur, 1); list.splice(to, 0, l);
      return { list: list, cur: to };
    }
    function dropLevel(g) {
      if (g.list.length < 2) return null;
      var list = g.list.slice(), gone = list.splice(g.cur, 1)[0];
      return { list: list, cur: Math.min(g.cur, list.length - 1), gone: { at: g.cur, level: gone } };
    }
    function putBack(g, gone) {
      if (!isObj(gone) || g.list.length >= MAX_LEVELS) return null;
      var l = cleanLevel(gone.level);
      if (!l) return null;
      if (!l.id || g.list.some(function(o) { return o.id === l.id; })) l.id = newId(g.list, [l.id]);
      var at = int(gone.at, 0, g.list.length, g.list.length);
      return { list: put(g.list, at, l), cur: at };
    }
    function renameLevel(g, name) {
      var list = g.list.slice();
      list[g.cur] = Object.assign({}, list[g.cur], { name: text(name, 40) });
      return { list: list, cur: g.cur };
    }

    // ---- Files and share codes ----
    // The top fields are level 1, so a version 2 reader still opens the first level.
    function toFile(g) {
      var a = g.list[0];
      var d = { version: 3, name: g.name, gridW: a.gridW, gridH: a.gridH, gameType: a.gameType, tiles: a.tiles, events: a.events, rules: a.rules, looks: g.looks, sprites: g.sprites };
      if (g.spritePixels) d.spritePixels = g.spritePixels;
      if (g.feel) d.feel = g.feel;
      if (g.sounds) d.sounds = g.sounds;
      if (g.list.length > 1) {
        d.carryLives = !!g.carryLives;
        d.levels = g.list.map(function(l) { return { name: l.name, gridW: l.gridW, gridH: l.gridH, gameType: l.gameType, rows: toRows(l.tiles, l.gridW, l.gridH), events: l.events, rules: l.rules }; });
      }
      return d;
    }
    // Reads version 3 and every older version (one level, no rules). Null when there is no game in it.
    function fromFile(d) {
      if (!isObj(d) || (!isObj(d.tiles) && !Array.isArray(d.levels))) return null;
      var list = Array.isArray(d.levels) ? d.levels.slice(0, MAX_LEVELS).map(cleanLevel).filter(Boolean) : [];
      if (!list.length) list = [cleanLevel(Object.assign({}, d, { name: '', id: '', rows: null }))];
      list = withIds(list.map(function(l) { return Object.assign({}, l, { id: '' }); }));
      return { name: text(d.name, 200).trim().slice(0, 80), list: list, carryLives: d.carryLives === true,
        sprites: isObj(d.sprites) ? d.sprites : {}, looks: d.looks, spritePixels: d.spritePixels, hasPixels: isObj(d.spritePixels), feel: isObj(d.feel) ? d.feel : null, sounds: isObj(d.sounds) ? d.sounds : null };
    }

    // ---- Playtests ----
    // A version is one exact layout with its rules. The same map always gets the same signature.
    function verSig(l) {
      var ev = cleanEvents(l.events), lean = {}, S = E.settings(optsOf(l.gameType, ev, l.rules));
      SPRITES.forEach(function(sp) { if (ev[sp] && ev[sp].length) lean[sp] = ev[sp]; });
      return hash(JSON.stringify([l.gridW, l.gridH, l.gameType, toRows(l.tiles, l.gridW, l.gridH), lean, S.lives, S.chase]));
    }
    function verOf(l, no) { return { lv: l.id, no: no, gridW: l.gridW, gridH: l.gridH, gameType: l.gameType, rows: toRows(l.tiles, l.gridW, l.gridH), events: cleanEvents(l.events), rules: cleanRules(l.rules) }; }
    var RESULTS = { won: 1, dead: 1, quit: 1 };
    function cleanHurts(a) {
      return (Array.isArray(a) ? a : []).slice(0, 99).filter(function(q) { return Array.isArray(q) && isFinite(num(q[0])) && isFinite(num(q[1])); })
        .map(function(q) { return [int(q[0], 0, 23, 0), int(q[1], 0, 17, 0), q[2] === 'lava' || q[2] === 'spikes' || q[2] === 'enemy' ? q[2] : 'rule', int(q[3], 0, 99999, 0)]; });
    }
    var cleanLab = remember(function(raw) {
      var lab = { runs: [], vers: {}, notes: [], n: 0 };
      if (!isObj(raw)) return lab;
      if (isObj(raw.vers)) Object.keys(raw.vers).slice(0, 60).forEach(function(sig) {
        var v = raw.vers[sig], l = /^h[0-9a-f]{1,8}$/.test(sig) ? cleanLevel(v) : null;
        if (!l || typeof v.lv !== 'string' || !/^[A-Za-z0-9_-]{1,24}$/.test(v.lv)) return;
        var ver = verOf(l, int(v.no, 1, 9999, 1)); ver.lv = v.lv;
        lab.vers[sig] = ver;
      });
      var has = function(sig) { return typeof sig === 'string' && Object.prototype.hasOwnProperty.call(lab.vers, sig); };
      (Array.isArray(raw.runs) ? raw.runs : []).filter(function(r) { return isObj(r) && has(r.v) && typeof r['in'] === 'string' && RESULTS[r.r] === 1; }).slice(-MAX_RUNS).forEach(function(r) {
        var keys = r['in'].replace(/[^UDLRS]/g, '').slice(0, MAX_INPUTS);
        if (!keys) return;
        lab.runs.push({ n: int(r.n, 1, 1e6, 1), lv: lab.vers[r.v].lv, v: r.v, 'in': keys, r: r.r, m: int(r.m, 0, 1e6, keys.length), sc: int(r.sc, 0, 1e7, 0), sl: int(r.sl, 1, 99, 3), hurt: cleanHurts(r.hurt), who: r.who === 'other' ? 'other' : 'me' });
      });
      lab.notes = (Array.isArray(raw.notes) ? raw.notes : []).filter(function(n) { return isObj(n) && has(n.v) && typeof n.t === 'string' && n.t.trim(); }).slice(-MAX_NOTES).map(function(n) { return { v: n.v, lv: lab.vers[n.v].lv, t: n.t.slice(0, 300) }; });
      lab.n = Math.max(int(raw.n, 0, 1e6, 0), lab.runs.reduce(function(a, r) { return Math.max(a, r.n); }, 0));
      return lab;
    });
    // Make sure this layout has a version entry; returns [lab, signature].
    function withVer(lab, level) {
      var sig = verSig(level);
      if (lab.vers[sig] && lab.vers[sig].lv === level.id) return [lab, sig];
      // The same layout on two levels (a fresh copy) needs an entry each.
      if (lab.vers[sig]) { sig = hash(sig + '|' + level.id); if (lab.vers[sig]) return [lab, sig]; }
      var no = 1 + Object.keys(lab.vers).reduce(function(a, s) { return lab.vers[s].lv === level.id ? Math.max(a, lab.vers[s].no) : a; }, 0);
      var vers = Object.assign({}, lab.vers); vers[sig] = verOf(level, no);
      return [Object.assign({}, lab, { vers: vers }), sig];
    }
    function sigIn(lab, level) { var s = verSig(level); if (!lab.vers[s] || lab.vers[s].lv === level.id) return s; return hash(s + '|' + level.id); }
    // Forget layouts that no playtest and no note uses any more.
    function trim(lab) {
      var runs = lab.runs.slice(-MAX_RUNS), notes = lab.notes.slice(-MAX_NOTES), used = {}, vers = {};
      runs.concat(notes).forEach(function(r) { used[r.v] = 1; });
      Object.keys(lab.vers).forEach(function(s) { if (used[s]) vers[s] = lab.vers[s]; });
      return { runs: runs, vers: vers, notes: notes, n: lab.n };
    }
    // Add a finished (or stopped) game. A game whose keys were not all kept from the start is left out.
    function addRun(lab, level, w, result, who) {
      if (!w || !(w.moves > 0) || typeof w.inp !== 'string' || w.inp.length !== Math.min(w.moves, MAX_INPUTS)) return lab;
      var lv = withVer(lab, level), l2 = lv[0], n = lab.n + 1;
      return trim(Object.assign({}, l2, { n: n, runs: l2.runs.concat([{ n: n, lv: level.id, v: lv[1], 'in': w.inp, r: result, m: w.moves, sc: w.score, sl: w.sl || 3, hurt: cleanHurts(w.hurtAt), who: who === 'other' ? 'other' : 'me' }]) }));
    }
    function addNote(lab, level, t) {
      t = text(t, 300).trim();
      if (!t) return lab;
      var lv = withVer(lab, level);
      return trim(Object.assign({}, lv[0], { notes: lv[0].notes.filter(function(n) { return n.v !== lv[1]; }).concat([{ v: lv[1], lv: level.id, t: t }]) }));
    }
    var verLevel = remember(function(ver) { return { gridW: ver.gridW, gridH: ver.gridH, gameType: ver.gameType, tiles: fromRows(ver.rows, ver.gridW, ver.gridH), events: ver.events, rules: ver.rules }; });
    // Every state of a game, from the first to the last. The engine has no chance in it,
    // so pressing the same keys on the same layout gives the same game again.
    function replay(level, keys, startLives) {
      var o = optsOf(level.gameType, level.events, level.rules);
      if (startLives) o.startLives = startLives;
      var S = E.settings(o), w = E.init(level.tiles, level.gridW, level.gridH, o), out = [w];
      for (var i = 0; i < keys.length; i++) {
        var n = E.step(w, CH_KEY[keys.charAt(i)], S);
        if (n === w) break;
        out.push(n); w = n;
      }
      return out;
    }
    function toKeys(inputs) { return inputs.map(function(k) { return KEY_CH[k] || ''; }).join(''); }
    var walkOf = (function() {
      var seen = typeof WeakMap === 'function' ? new WeakMap() : null;
      return function(run, ver) {
        if (seen && seen.has(run)) return seen.get(run);
        var c = {};
        replay(verLevel(ver), run['in'], run.sl).slice(1).forEach(function(w) { var k = w.px + ',' + w.py; c[k] = (c[k] || 0) + 1; });
        if (seen) seen.set(run, c);
        return c;
      };
    })();
    // Totals per square for one version: lives lost there, and moves that ended there.
    function heat(lab, sig) {
      var out = { runs: 0, hurt: {}, walk: {}, what: {} };
      if (!lab.vers[sig]) return out;
      lab.runs.forEach(function(r) {
        if (r.v !== sig) return;
        out.runs++;
        r.hurt.forEach(function(q) { var k = q[0] + ',' + q[1]; out.hurt[k] = (out.hurt[k] || 0) + 1; var m = out.what[k] = out.what[k] || {}; m[q[2]] = (m[q[2]] || 0) + 1; });
        var wk = walkOf(r, lab.vers[sig]);
        Object.keys(wk).forEach(function(k) { out.walk[k] = (out.walk[k] || 0) + wk[k]; });
      });
      return out;
    }
    // The numbers of one version, from its playtests.
    function stats(lab, sig) {
      var rs = lab.runs.filter(function(r) { return r.v === sig; }), won = rs.filter(function(r) { return r.r === 'won'; });
      var h = heat(lab, sig), worst = null;
      Object.keys(h.hurt).forEach(function(k) { if (!worst || h.hurt[k] > worst.n) { var p = k.split(','); worst = { x: Number(p[0]), y: Number(p[1]), n: h.hurt[k], what: Object.keys(h.what[k]) }; } });
      var sum = function(a, f) { return a.reduce(function(t, r) { return t + f(r); }, 0); };
      return { runs: rs.length, won: won.length, dead: rs.filter(function(r) { return r.r === 'dead'; }).length, quit: rs.filter(function(r) { return r.r === 'quit'; }).length,
        others: rs.filter(function(r) { return r.who === 'other'; }).length,
        lost: rs.length ? sum(rs, function(r) { return r.hurt.length; }) / rs.length : null,
        moves: won.length ? sum(won, function(r) { return r.m; }) / won.length : null, worst: worst };
    }
    // What is different between two versions: squares (with old and new tile), size, type, rules, lives, chase range.
    function diffVers(a, b) {
      var sa = E.settings(optsOf(a.gameType, a.events, a.rules)), sb = E.settings(optsOf(b.gameType, b.events, b.rules));
      var out = { size: a.gridW !== b.gridW || a.gridH !== b.gridH, type: a.gameType !== b.gameType, events: JSON.stringify(cleanEvents(a.events)) !== JSON.stringify(cleanEvents(b.events)),
        lives: sa.lives !== sb.lives ? [sa.lives, sb.lives] : null, chase: sa.chase !== sb.chase ? [sa.chase, sb.chase] : null, squares: [], kinds: 0 };
      if (!out.size) a.rows.forEach(function(r, y) {
        for (var x = 0; x < a.gridW; x++) if (r.charAt(x) !== b.rows[y].charAt(x)) out.squares.push({ x: x, y: y, from: ID_OF[r.charAt(x)], to: ID_OF[b.rows[y].charAt(x)] });
      });
      out.kinds = (out.squares.length ? 1 : 0) + ['size', 'type', 'events', 'lives', 'chase'].filter(function(k) { return !!out[k]; }).length;
      return out;
    }
    // This level's versions that were played or have a note, oldest first.
    function versionsOf(lab, lv) { return Object.keys(lab.vers).filter(function(s) { return lab.vers[s].lv === lv; }).sort(function(a, b) { return lab.vers[a].no - lab.vers[b].no; }); }

    // ---- Whole-game play ----
    // done: one entry per level already won. lives: carried into the current level, or null.
    function cleanGameRun(raw, count) {
      if (!isObj(raw) || !Array.isArray(raw.done)) return null;
      var done = raw.done.slice(0, count).map(function(d) { return isObj(d) ? { m: int(d.m, 0, 1e6, 0), h: int(d.h, 0, 9999, 0), s: int(d.s, 0, 1e7, 0), t: int(d.t, 1, 9999, 1) } : null; });
      if (done.some(function(d) { return !d; })) return null;
      return { done: done, tries: int(raw.tries, 1, 9999, 1), lives: raw.lives == null ? null : int(raw.lives, 1, 99, null) };
    }

    // ---- Measuring ----
    // Along the engine's route: squares an enemy can chase you on, squares beside lava or spikes, and squares that are either.
    function routeStats(level, res) {
      var zone = E.chaseZone(level.tiles, level.gridW, level.gridH, optsOf(level.gameType, level.events, level.rules)), out = { chase: 0, close: 0, danger: 0 };
      (res.path || []).forEach(function(p) {
        var c = !!zone[p[0] + ',' + p[1]];
        var n = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(function(d) { return E.HURT[level.tiles[(p[0] + d[0]) + ',' + (p[1] + d[1])]]; });
        if (c) out.chase++;
        if (n) out.close++;
        if (c || n) out.danger++;
      });
      return out;
    }
    // What the row of levels does. rows: [{ win: true|false|null, v: number }]; big: the step that counts as a jump for this measure.
    // Only what the numbers show: a spike is at least double and at least `big` more than the level before it, a dip at most half and `big` less.
    function curveRead(rows, big) {
      var out = [], prev = null, ups = 0, downs = 0, jumps = 0, known = 0;
      rows.forEach(function(r, i) {
        if (r.win === false) { out.push({ k: 'stuck', i: i }); prev = null; return; }
        if (r.win !== true) { out.push({ k: 'unknown', i: i }); prev = null; return; }
        known++;
        if (prev !== null) {
          var a = rows[prev].v, b = r.v;
          if (b - a >= big && b >= a * 2) { out.push({ k: 'spike', i: i, a: a, b: b }); jumps++; }
          else if (a - b >= big && b <= a / 2) { out.push({ k: 'dip', i: i, a: a, b: b }); jumps++; }
          if (b > a) ups++; else if (b < a) downs++;
        }
        prev = i;
      });
      if (known === rows.length && known > 1 && !jumps) out.push({ k: !ups && !downs ? 'flat' : !downs ? 'climb' : !ups ? 'fall' : 'mixed' });
      return out;
    }

    // ---- Shapes for the map tools: the squares of a line or a box between two squares ----
    function shapeCells(kind, a, b, W) {
      var x0 = a % W, y0 = Math.floor(a / W), x1 = b % W, y1 = Math.floor(b / W), out = [];
      if (kind === 'line') {
        var dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, err = dx + dy;
        for (;;) {
          out.push(y0 * W + x0);
          if (x0 === x1 && y0 === y1) return out;
          var e2 = 2 * err;
          if (e2 >= dy) { err += dy; x0 += sx; }
          if (e2 <= dx) { err += dx; y0 += sy; }
        }
      }
      var l = Math.min(x0, x1), r = Math.max(x0, x1), t = Math.min(y0, y1), m = Math.max(y0, y1);
      for (var y = t; y <= m; y++) for (var x = l; x <= r; x++) if (kind === 'box' || x === l || x === r || y === t || y === m) out.push(y * W + x);
      return out;
    }

    // A saved game in progress that Play can go on with, or null.
    function liveWorld(w, W, H) {
      if (!isObj(w) || w.W !== W || w.H !== H || !isObj(w.base) || !isObj(w.chg) || !Array.isArray(w.hurtLog) || !Array.isArray(w.en)) return null;
      if (!w.en.every(function(e) { return Array.isArray(e) && isFinite(num(e[0])) && isFinite(num(e[1])); })) return null;
      if (!['px', 'py', 'lives', 'keys', 'score', 'coins', 'moves', 'hurts'].every(function(k) { return typeof w[k] === 'number' && isFinite(w[k]); })) return null;
      if ((w.tg && !Array.isArray(w.tg)) || (w.hurtAt && !Array.isArray(w.hurtAt)) || (w.fired && !Array.isArray(w.fired)) || (w.msg && !isObj(w.msg))) return null;
      if (w.said && !(Array.isArray(w.said) && w.said.length <= 40 && w.said.every(function(q) { return isObj(q) && typeof q.text === 'string' && typeof q.t === 'string'; }))) return null;
      return w;
    }

    return { MAX_LEVELS: MAX_LEVELS, MAX_RUNS: MAX_RUNS, MAX_INPUTS: MAX_INPUTS, TYPES: TYPES, KEY_CH: KEY_CH, CH_KEY: CH_KEY, isObj: isObj, int: int, text: text, hash: hash, remember: remember,
      cleanTiles: cleanTiles, liveTiles: liveTiles, cleanEvents: cleanEvents, cleanRules: cleanRules, optsOf: optsOf, toRows: toRows, fromRows: fromRows,
      cleanLevel: cleanLevel, cleanList: cleanList, diffVers: diffVers, newId: newId, readLevels: readLevels, levelsPatch: levelsPatch, addLevel: addLevel, copyLevel: copyLevel, moveLevel: moveLevel, dropLevel: dropLevel, putBack: putBack, renameLevel: renameLevel,
      toFile: toFile, fromFile: fromFile, verSig: verSig, cleanLab: cleanLab, sigIn: sigIn, addRun: addRun, addNote: addNote, verLevel: verLevel, replay: replay, toKeys: toKeys, heat: heat, stats: stats, versionsOf: versionsOf,
      cleanGameRun: cleanGameRun, routeStats: routeStats, curveRead: curveRead, shapeCells: shapeCells, liveWorld: liveWorld };
  })(GS_E);

  var CHALLENGES = [
    {
      id: 'first_steps', title: 'First Steps', icon: '\uD83D\uDC76', difficulty: 1, xp: 10,
      desc: 'Create your first playable level with a player, coins, and a goal.',
      hint: 'Place a Player, at least 3 Coins, and a Flag on your map. Keep it simple!',
      requirements: [
        { text: 'Place a player', check: function(t) { return hasTile(t, 'player'); } },
        { text: 'Place 3+ coins', check: function(t) { return countTile(t, 'coin') >= 3; } },
        { text: 'Place a goal flag', check: function(t) { return hasTile(t, 'flag'); } },
        { engine: true, text: 'A player can reach the flag', check: function(t, w, h, o) { return gsCanWin(t, w, h, o) === true; } },
        { engine: true, text: 'Every coin can be reached', check: function(t, w, h, o) { var r = gsSolveCached(t, w, h, o); return r.coinsTotal > 0 && r.coinsReach === r.coinsTotal; } }
      ]
    },
    {
      id: 'maze_builder', title: 'Maze Builder', icon: '\uD83E\uDDF1', difficulty: 1, xp: 15,
      desc: 'Build a walled maze with walls around the border and internal walls.',
      hint: 'Surround your map with walls, then add internal walls to create corridors. Don\'t forget a player and flag!',
      requirements: [
        { text: 'Walls around the border', check: function(t, w, h) { return hasWallBorder(t, w, h); } },
        { text: '10+ internal walls', check: function(t, w, h) {
          var border = 0;
          for (var x = 0; x < w; x++) { if (t[x+',0'] === 'wall') border++; if (t[x+','+(h-1)] === 'wall') border++; }
          for (var y = 1; y < h - 1; y++) { if (t['0,'+y] === 'wall') border++; if (t[(w-1)+','+y] === 'wall') border++; }
          return countTile(t, 'wall') - border >= 10;
        }},
        { text: 'Player and flag placed', check: function(t) { return hasTile(t, 'player') && hasTile(t, 'flag'); } },
        { engine: true, text: 'The maze can be solved', check: function(t, w, h, o) { return gsCanWin(t, w, h, o) === true; } }
      ]
    },
    {
      id: 'danger_zone', title: 'Danger Zone', icon: '\u26A0\uFE0F', difficulty: 2, xp: 20,
      desc: 'Design a level with hazards (lava/spikes) and safe paths around them.',
      hint: 'Place lava or spikes as obstacles, then make sure there\'s always a safe path for the player. Add coins near danger for risk/reward!',
      requirements: [
        { text: '3+ hazard tiles (lava/spikes)', check: function(t) { return countTile(t, 'lava') + countTile(t, 'spikes') >= 3; } },
        { text: 'Player and flag placed', check: function(t) { return hasTile(t, 'player') && hasTile(t, 'flag'); } },
        { text: '5+ safe walkable tiles', check: function(t) { return countTile(t, 'grass') + countTile(t, 'path') + countTile(t, 'sand') >= 5; } },
        { text: 'At least 1 coin near a hazard', check: function(t) {
          var found = false;
          Object.keys(t).forEach(function(k) {
            if (t[k] !== 'coin') return;
            var p = k.split(',').map(Number);
            [[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d) {
              var nk = (p[0]+d[0]) + ',' + (p[1]+d[1]);
              if (t[nk] === 'lava' || t[nk] === 'spikes') found = true;
            });
          });
          return found;
        }},
        { engine: true, text: 'A safe route: you can win without losing a life', check: function(t, w, h, o) { var r = gsSolveCached(t, w, h, o); return r.winnable === true && r.livesLost === 0; } }
      ]
    },
    {
      id: 'key_master', title: 'Key Master', icon: '\uD83D\uDD11', difficulty: 2, xp: 25,
      desc: 'Create a puzzle where the player must find keys to unlock doors.',
      hint: 'Place doors that block the path and keys the player must collect first. The player needs a key in inventory to pass through a door!',
      requirements: [
        { text: '2+ doors placed', check: function(t) { return countTile(t, 'door') >= 2; } },
        { text: '2+ keys placed', check: function(t) { return countTile(t, 'key') >= 2; } },
        { text: 'Player and flag placed', check: function(t) { return hasTile(t, 'player') && hasTile(t, 'flag'); } },
        { text: 'At least 1 NPC', check: function(t) { return hasTile(t, 'npc'); } },
        { engine: true, text: 'A player can win', check: function(t, w, h, o) { return gsCanWin(t, w, h, o) === true; } },
        { engine: true, text: 'Without keys, nobody can win (the doors really block the way)', check: function(t, w, h, o) {
          if (gsCanWin(t, w, h, o) !== true) return false;
          var noKeys = {};
          Object.keys(t).forEach(function(k) { if (t[k] !== 'key') noKeys[k] = t[k]; });
          return gsCanWin(noKeys, w, h, o) === false;
        }}
      ]
    },
    {
      id: 'gate_keeper', title: 'Gate Keeper', icon: '🔘', difficulty: 2, xp: 25,
      desc: 'Build a level where the player has to press a switch to get to the flag.',
      hint: 'Put a gate where the player must pass, and a switch somewhere they can reach first. Remember: pressing a switch again shuts the gates!',
      requirements: [
        { text: '1+ switch and 1+ gate placed', check: function(t) { return hasTile(t, 'switch') && hasTile(t, 'gate'); } },
        { text: 'Player and flag placed', check: function(t) { return hasTile(t, 'player') && hasTile(t, 'flag'); } },
        { engine: true, text: 'A player can win', check: function(t, w, h, o) { return gsCanWin(t, w, h, o) === true; } },
        { engine: true, text: 'With the gates stuck shut, nobody can win (the switch really matters)', check: function(t, w, h, o) {
          if (gsCanWin(t, w, h, o) !== true) return false;
          var noSwitch = {};
          Object.keys(t).forEach(function(k) { if (t[k] !== 'switch') noSwitch[k] = t[k]; });
          return gsCanWin(noSwitch, w, h, o) === false;
        }}
      ]
    },
    {
      id: 'rule_maker', title: 'Rule Maker', icon: '🧠', difficulty: 3, xp: 30,
      desc: 'Write a rule that checks something first, and make it matter in your level.',
      hint: 'In Events, give the Player a rule: Collides With flag, Stop. Then add "Only if some coins are not collected yet". Now the flag waits for every coin.',
      requirements: [
        { text: 'A rule with an "Only if" part that runs in Play', check: function(t, w, h, o) {
          return !!o && GS_E.settings(o).rules.list.some(function(r) { return r.runs && r.cond && r.why !== 'builtIn'; });
        }},
        { engine: true, text: 'A player can win', check: function(t, w, h, o) { return gsCanWin(t, w, h, o) === true; } },
        { engine: true, text: 'The rule matters: without it, the engine\'s best route is different', check: function(t, w, h, o) {
          if (gsCanWin(t, w, h, o) !== true) return false;
          var plain = {}, a = gsSolveCached(t, w, h, o), b;
          Object.keys(o.events || {}).forEach(function(sp) { plain[sp] = Array.isArray(o.events[sp]) ? o.events[sp].filter(function(r) { return !(r && GS_E.cleanCond(r.cond)); }) : []; });
          b = gsSolveCached(t, w, h, Object.assign({}, o, { events: plain }));
          return b.winnable !== null && (b.winnable !== a.winnable || b.moves !== a.moves || b.livesLost !== a.livesLost);
        }}
      ]
    },
    {
      id: 'enemy_gauntlet', title: 'Enemy Gauntlet', icon: '\uD83D\uDC7E', difficulty: 3, xp: 30,
      desc: 'Create a level packed with enemies! Include safe zones between enemy groups.',
      hint: 'Place 5+ enemies but also create safe zones (areas with no enemies nearby) so the player can rest. Add hearts for extra lives!',
      requirements: [
        { text: '5+ enemies', check: function(t) { return countTile(t, 'enemy') >= 5; } },
        { text: '2+ hearts for healing', check: function(t) { return countTile(t, 'heart') >= 2; } },
        { text: 'Player and flag placed', check: function(t) { return hasTile(t, 'player') && hasTile(t, 'flag'); } },
        { text: 'Include walls for cover', check: function(t) { return countTile(t, 'wall') >= 8; } },
        { engine: true, text: 'A player can win', check: function(t, w, h, o) { return gsCanWin(t, w, h, o) === true; } }
      ]
    },
    {
      id: 'master_designer', title: 'Master Designer', icon: '\uD83C\uDFC6', difficulty: 3, xp: 50,
      desc: 'Create a complex level using at least 8 different tile types with all key mechanics.',
      hint: 'Use a wide variety of tiles: walls, hazards, keys, doors, enemies, coins, hearts, NPCs, and portals. Show mastery of all game design concepts!',
      requirements: [
        { text: '8+ different tile types used', check: function(t) {
          var types = {};
          Object.keys(t).forEach(function(k) { types[t[k]] = true; });
          return Object.keys(types).length >= 8;
        }},
        { text: 'Key + door puzzle', check: function(t) { return hasTile(t, 'key') && hasTile(t, 'door'); } },
        { text: '3+ enemies', check: function(t) { return countTile(t, 'enemy') >= 3; } },
        { text: 'NPC + coins + flag', check: function(t) { return hasTile(t, 'npc') && countTile(t, 'coin') >= 3 && hasTile(t, 'flag'); } },
        { text: 'At least 30 total tiles placed', check: function(t) { return Object.keys(t).length >= 30; } },
        { engine: true, text: 'A player can win', check: function(t, w, h, o) { return gsCanWin(t, w, h, o) === true; } }
      ]
    }
  ];

  // ============================================================
  // STARTER PROJECTS
  // ============================================================

  function makeStarter(name, type, icon, desc, buildFn) {
    return { name: name, type: type, icon: icon, desc: desc, tiles: buildFn() };
  }

  var STARTERS = [
    makeStarter('Coin Collector', 'topdown', '\uD83E\uDE99', 'Navigate a maze, collect all coins!', function() {
      var t = {};
      var x, y;
      for (x = 0; x < 16; x++) { t[x+',0'] = 'wall'; t[x+',11'] = 'wall'; }
      for (y = 0; y < 12; y++) { t['0,'+y] = 'wall'; t['15,'+y] = 'wall'; }
      for (x = 1; x < 15; x++) for (y = 1; y < 11; y++) t[x+','+y] = 'grass';
      for (x = 3; x < 8; x++) t[x+',3'] = 'wall';
      for (x = 8; x < 13; x++) t[x+',6'] = 'wall';
      for (x = 3; x < 7; x++) t[x+',8'] = 'wall';
      t['3,2']='coin'; t['7,2']='coin'; t['12,2']='coin'; t['2,5']='coin'; t['6,5']='coin';
      t['10,4']='coin'; t['4,9']='coin'; t['8,9']='coin'; t['12,9']='coin'; t['13,4']='coin';
      t['1,1']='player'; t['14,10']='flag';
      t['5,5']='enemy'; t['11,8']='enemy'; t['9,2']='enemy';
      return t;
    }),
    makeStarter('Sky Jumper', 'platformer', '\uD83C\uDFC3', 'Jump across platforms, avoid spikes!', function() {
      var t = {}, x;
      for (x = 0; x < 16; x++) t[x+',11'] = 'platform';
      for (x = 2; x < 6; x++) t[x+',8'] = 'platform';
      for (x = 7; x < 11; x++) t[x+',6'] = 'platform';
      for (x = 11; x < 15; x++) t[x+',4'] = 'platform';
      for (x = 3; x < 7; x++) t[x+',3'] = 'platform';
      t['3,7']='coin'; t['4,7']='coin'; t['8,5']='coin'; t['9,5']='coin';
      t['12,3']='coin'; t['13,3']='coin'; t['5,2']='coin';
      t['6,10']='spikes'; t['7,10']='spikes';
      t['1,10']='player'; t['4,2']='flag';
      // 9,5 and 13,3 already hold coins — placing enemies there silently
      // erased 2 of the 7 coins. Neighboring platform-top cells are free.
      t['10,5']='enemy'; t['14,3']='enemy';
      return t;
    }),
    makeStarter('Puzzle Dungeon', 'puzzle', '\uD83E\uDDE9', 'Find keys to unlock doors!', function() {
      var t = {}, x, y;
      for (x = 0; x < 16; x++) { t[x+',0'] = 'wall'; t[x+',11'] = 'wall'; }
      for (y = 0; y < 12; y++) { t['0,'+y] = 'wall'; t['15,'+y] = 'wall'; }
      for (x = 1; x < 15; x++) for (y = 1; y < 11; y++) t[x+','+y] = 'path';
      for (y = 1; y < 11; y++) { t['5,'+y] = 'wall'; t['10,'+y] = 'wall'; }
      t['5,5'] = 'door'; t['10,5'] = 'door';
      t['3,3'] = 'key'; t['8,2'] = 'key';
      t['13,3'] = 'treasure'; t['13,8'] = 'treasure';
      t['1,1'] = 'player'; t['14,10'] = 'flag';
      t['3,8'] = 'npc'; t['8,8'] = 'npc';
      return t;
    }),
    makeStarter('Ice Cavern', 'puzzle', '\uD83E\uDDCA', 'Slide on ice to reach the exit!', function() {
      var t = {}, x, y;
      for (x = 0; x < 16; x++) { t[x+',0'] = 'wall'; t[x+',11'] = 'wall'; }
      for (y = 0; y < 12; y++) { t['0,'+y] = 'wall'; t['15,'+y] = 'wall'; }
      for (x = 1; x < 15; x++) for (y = 1; y < 11; y++) t[x+','+y] = 'ice';
      // The old layout could be won in 2 slides and no coin could be reached (the
      // level check found it). These 6 rocks make a 9-move puzzle with every coin reachable.
      t['6,1'] = 'wall'; t['8,5'] = 'wall'; t['10,9'] = 'wall';
      t['14,4'] = 'wall'; t['9,3'] = 'wall'; t['12,10'] = 'wall';
      t['5,2'] = 'coin'; t['10,4'] = 'coin'; t['3,8'] = 'coin';
      t['1,1'] = 'player'; t['14,10'] = 'flag';
      t['6,3'] = 'heart';
      return t;
    }),
    // Puzzle rule: crates move only when pushed, and the flag opens when every target has a crate.
    // The engine solves it in 71 moves; the second crate must be pushed from its left side.
    makeStarter('Crate Push', 'puzzle', '📦', 'Push crates onto the targets to open the flag!', function() {
      var rows = [
        '################',
        '#P...#....######',
        '#.C..#..o.######',
        '#....#....######',
        '##.###....######',
        '#...#..o..##...#',
        '#T........##.F.#',
        '#########.####.#',
        '#......C..T....#',
        '#.##########.###',
        '#..............#',
        '################'
      ];
      var key = { '#': 'wall', '.': 'grass', P: 'player', C: 'crate', T: 'target', F: 'flag', o: 'coin' }, t = {};
      rows.forEach(function(r, y) { for (var x = 0; x < r.length; x++) t[x + ',' + y] = key[r.charAt(x)]; });
      return t;
    }),
    // The last corridor makes you step on the second switch, which shuts the gates again: step off and back on.
    makeStarter('Gate Escape', 'topdown', '🔘', 'Press switches to open the gates. Careful: a second press shuts them!', function() {
      var rows = [
        '################',
        '#P....#........#',
        '#.....#.o....o.#',
        '#..o..G....E...#',
        '#.....#........#',
        '#.....#.o....o.#',
        '#.....######.###',
        '#.^.^.#........#',
        '#.^S^.#.######.#',
        '#.^^^.#.#F.G.S.#',
        '#.....#o########',
        '################'
      ];
      var key = { '#': 'wall', '.': 'grass', P: 'player', S: 'switch', G: 'gate', E: 'enemy', F: 'flag', o: 'coin', '^': 'spikes' }, t = {};
      rows.forEach(function(r, y) { for (var x = 0; x < r.length; x++) t[x + ',' + y] = key[r.charAt(x)]; });
      return t;
    })
  ];

  // ============================================================
  // HELPER FUNCTIONS
  // ============================================================

  function floodFill(tc, x, y, target, fill, w, h) {
    if (x < 0 || x >= w || y < 0 || y >= h) return;
    var startKey = x + ',' + y;
    var startCur = tc[startKey] || 'empty';
    if (startCur !== target || startCur === fill) return;
    // Iterative queue BFS avoids call-stack overflow on arbitrarily large grids
    var queue = [x, y];
    var head = 0;
    tc[startKey] = fill;
    while (head < queue.length) {
      var cx = queue[head++];
      var cy = queue[head++];
      var neighbors = [cx + 1, cy, cx - 1, cy, cx, cy + 1, cx, cy - 1];
      for (var i = 0; i < 8; i += 2) {
        var nx = neighbors[i];
        var ny = neighbors[i + 1];
        if (nx < 0 || nx >= w || ny < 0 || ny >= h) continue;
        var nk = nx + ',' + ny;
        var cur = tc[nk] || 'empty';
        if (cur === target && cur !== fill) {
          tc[nk] = fill;
          queue.push(nx, ny);
        }
      }
    }
  }

  // ---- Looks: a drawn sprite shown in place of a piece's emoji. Looks never reach the engine. ----
  var LOOK_ROLES = ['player', 'enemy', 'coin', 'flag'];
  // Only 16x16 pixel keys and plain hex colors survive (saves, imports and share codes).
  function gsCleanPixels(src) {
    var out = {};
    if (!src || typeof src !== 'object' || Array.isArray(src)) return out;
    Object.keys(src).slice(0, 512).forEach(function(k) {
      var m = /^(\d{1,2}),(\d{1,2})$/.exec(k), v = src[k];
      if (!m || Number(m[1]) > 15 || Number(m[2]) > 15 || typeof v !== 'string' || !/^#[0-9a-fA-F]{3}([0-9a-fA-F]{3})?$/.test(v)) return;
      out[Number(m[1]) + ',' + Number(m[2])] = v.toLowerCase();
    });
    return out;
  }
  var gsLivePixels = GS_GAME.remember(gsCleanPixels);
  function gsCleanLooks(src) {
    var out = {};
    if (!src || typeof src !== 'object' || Array.isArray(src)) return out;
    LOOK_ROLES.forEach(function(r) { var p = gsCleanPixels(src[r]); if (Object.keys(p).length) out[r] = p; });
    return out;
  }
  // One SVG path per color (a few elements per square instead of one per pixel).
  function gsLookPaths(px) {
    var by = {};
    Object.keys(px).forEach(function(k) { var p = k.split(','); (by[px[k]] = by[px[k]] || []).push('M' + p[0] + ' ' + p[1] + 'h1v1h-1z'); });
    return Object.keys(by).sort().map(function(c) { return [c, by[c].join('')]; });
  }

  function dangerAt(tiles, x, y) {
    var dangers = ['lava', 'spikes', 'enemy'];
    var dirs = [[0,0],[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]];
    var score = 0;
    dirs.forEach(function(d) {
      var nk = (x + d[0]) + ',' + (y + d[1]);
      if (dangers.indexOf(tiles[nk]) >= 0) score++;
    });
    return score;
  }

  // ============================================================
  // ZERO-GC PLAYTEST 2D CANVAS FX ENGINE (pre-allocated typed arrays)
  // ============================================================
  var GS_MAX_DUST = 48;
  var GS_MAX_RINGS = 12;
  var GS_MAX_TRAIL = 8;
  var _gsDustX = new Float32Array(GS_MAX_DUST);
  var _gsDustY = new Float32Array(GS_MAX_DUST);
  var _gsDustVX = new Float32Array(GS_MAX_DUST);
  var _gsDustVY = new Float32Array(GS_MAX_DUST);
  var _gsDustR = new Float32Array(GS_MAX_DUST);
  var _gsDustLife = new Float32Array(GS_MAX_DUST);
  var _gsDustMax = new Float32Array(GS_MAX_DUST);
  var _gsDustKind = new Uint8Array(GS_MAX_DUST);
  var _gsDustHead = 0;

  var _gsRingX = new Float32Array(GS_MAX_RINGS);
  var _gsRingY = new Float32Array(GS_MAX_RINGS);
  var _gsRingR = new Float32Array(GS_MAX_RINGS);
  var _gsRingMaxR = new Float32Array(GS_MAX_RINGS);
  var _gsRingLife = new Float32Array(GS_MAX_RINGS);
  var _gsRingMax = new Float32Array(GS_MAX_RINGS);
  var _gsRingKind = new Uint8Array(GS_MAX_RINGS);
  var _gsRingHead = 0;

  var _gsTrailX = new Float32Array(GS_MAX_TRAIL);
  var _gsTrailY = new Float32Array(GS_MAX_TRAIL);
  var _gsTrailLife = new Float32Array(GS_MAX_TRAIL);
  var _gsTrailMax = new Float32Array(GS_MAX_TRAIL);
  var _gsTrailHead = 0;

  var _gsFxSeq = 0;
  var _gsFxSeed = 1337;
  function _gsRand() {
    _gsFxSeed = (_gsFxSeed * 1664525 + 1013904223) >>> 0;
    return (_gsFxSeed & 0xffff) / 65536;
  }

  function _gsSpawnDust(nx, ny, vx, vy, r, life, kind) {
    var i = _gsDustHead;
    _gsDustHead = (i + 1) % GS_MAX_DUST;
    _gsDustX[i] = nx;
    _gsDustY[i] = ny;
    _gsDustVX[i] = vx;
    _gsDustVY[i] = vy;
    _gsDustR[i] = r;
    _gsDustLife[i] = life;
    _gsDustMax[i] = life;
    _gsDustKind[i] = kind;
  }

  function _gsSpawnRing(nx, ny, maxR, life, kind) {
    var i = _gsRingHead;
    _gsRingHead = (i + 1) % GS_MAX_RINGS;
    _gsRingX[i] = nx;
    _gsRingY[i] = ny;
    _gsRingR[i] = 0.008;
    _gsRingMaxR[i] = maxR;
    _gsRingLife[i] = life;
    _gsRingMax[i] = life;
    _gsRingKind[i] = kind;
  }

  function _gsSpawnTrail(nx, ny) {
    var i = _gsTrailHead;
    _gsTrailHead = (i + 1) % GS_MAX_TRAIL;
    _gsTrailX[i] = nx;
    _gsTrailY[i] = ny;
    _gsTrailLife[i] = 0.28;
    _gsTrailMax[i] = 0.28;
  }

  // Emit normalized (0..1) playtest movement dust, motion trail & collectible/goal shockwave rings
  function gsEmitPlayFx(fromX, fromY, toX, toY, gridW, gridH, kind) {
    if (!gridW || !gridH) return;
    var fx = (fromX + 0.5) / gridW;
    var fy = (fromY + 0.5) / gridH;
    var tx = (toX + 0.5) / gridW;
    var ty = (toY + 0.5) / gridH;
    var dvx = (fx - tx) * 0.45;
    var dvy = (fy - ty) * 0.45;
    var i, ang, spd;
    // Motion-blur afterimage trail on departing cell + midpoint
    _gsSpawnTrail(fx, fy);
    _gsSpawnTrail((fx + tx) * 0.5, (fy + ty) * 0.5);
    // Velocity/step dust puffs kicked back behind player
    var dustCount = kind === 'ice' ? 7 : 5;
    var dustKind = kind === 'ice' ? 1 : 0;
    for (i = 0; i < dustCount; i++) {
      ang = _gsRand() * 6.2831853;
      spd = 0.04 + _gsRand() * 0.09;
      _gsSpawnDust(
        fx + (_gsRand() - 0.5) * (0.4 / gridW),
        fy + (_gsRand() - 0.5) * (0.4 / gridH),
        dvx + Math.cos(ang) * spd,
        dvy + Math.sin(ang) * spd - 0.015,
        2.2 + _gsRand() * 2.4,
        0.34 + _gsRand() * 0.22,
        dustKind
      );
    }
    // Event-specific shockwave rings & burst particles
    if (kind === 'collect' || kind === 'key') {
      _gsSpawnRing(tx, ty, 1.35 / Math.min(gridW, gridH), 0.48, kind === 'key' ? 4 : 0);
      for (i = 0; i < 8; i++) {
        ang = (i / 8) * 6.2831853 + _gsRand() * 0.35;
        spd = 0.09 + _gsRand() * 0.09;
        _gsSpawnDust(tx, ty, Math.cos(ang) * spd, Math.sin(ang) * spd, 2.0 + _gsRand() * 1.8, 0.45, 3);
      }
    } else if (kind === 'goal') {
      _gsSpawnRing(tx, ty, 2.4 / Math.min(gridW, gridH), 0.72, 1);
      _gsSpawnRing(tx, ty, 1.55 / Math.min(gridW, gridH), 0.52, 0);
      for (i = 0; i < 14; i++) {
        ang = (i / 14) * 6.2831853;
        spd = 0.11 + _gsRand() * 0.12;
        _gsSpawnDust(tx, ty, Math.cos(ang) * spd, Math.sin(ang) * spd, 2.4 + _gsRand() * 2.2, 0.68, i % 2 === 0 ? 4 : 3);
      }
    } else if (kind === 'portal') {
      _gsSpawnRing(fx, fy, 1.4 / Math.min(gridW, gridH), 0.46, 2);
      _gsSpawnRing(tx, ty, 1.65 / Math.min(gridW, gridH), 0.54, 2);
      for (i = 0; i < 10; i++) {
        ang = (i / 10) * 6.2831853;
        spd = 0.08 + _gsRand() * 0.08;
        _gsSpawnDust(tx, ty, Math.cos(ang) * spd, Math.sin(ang) * spd, 2.2 + _gsRand() * 1.8, 0.5, 4);
      }
    } else if (kind === 'hazard') {
      _gsSpawnRing(tx, ty, 1.5 / Math.min(gridW, gridH), 0.44, 3);
      for (i = 0; i < 9; i++) {
        ang = _gsRand() * 6.2831853;
        spd = 0.1 + _gsRand() * 0.11;
        _gsSpawnDust(tx, ty, Math.cos(ang) * spd, Math.sin(ang) * spd, 2.3 + _gsRand() * 2.0, 0.44, 2);
      }
    } else if (kind === 'ice') {
      _gsSpawnRing(tx, ty, 1.05 / Math.min(gridW, gridH), 0.36, 4);
    }
    _gsFxSeq++;
  }

  function _gsResetFxPools() {
    _gsDustLife.fill(0);
    _gsRingLife.fill(0);
    _gsTrailLife.fill(0);
  }

  function GsPlayFxOverlay(props) {
    var React = props.React;
    var canvasRef = React.useRef(null);
    var rafRef = React.useRef(0);
    React.useEffect(function() {
      var canvas = canvasRef.current;
      if (!canvas || typeof canvas.getContext !== 'function') return;
      if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
        try {
          if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        } catch (_) {}
      }
      if (typeof canvas.closest === 'function' && canvas.closest('.theme-contrast')) return;
      var c2d = null;
      try { c2d = canvas.getContext('2d'); } catch (_) { return; }
      if (!c2d) return;

      var lastTs = 0;
      var running = true;

      function syncSize() {
        var rect = typeof canvas.getBoundingClientRect === 'function' ? canvas.getBoundingClientRect() : null;
        var w = rect && rect.width > 8 ? Math.round(rect.width) : 320;
        var h = rect && rect.height > 8 ? Math.round(rect.height) : 240;
        var dpr = Math.min(Math.max((typeof window !== 'undefined' && window.devicePixelRatio) || 1, 1), 2.5);
        var bw = Math.round(w * dpr);
        var bh = Math.round(h * dpr);
        if (canvas.width !== bw || canvas.height !== bh) {
          canvas.width = bw;
          canvas.height = bh;
        }
        if (typeof c2d.setTransform === 'function') c2d.setTransform(dpr, 0, 0, dpr, 0, 0);
        return [w, h];
      }

      var ro = null;
      if (typeof ResizeObserver === 'function') {
        ro = new ResizeObserver(function() { syncSize(); });
        ro.observe(canvas);
      }

      function step(ts) {
        if (!running) return;
        if (typeof canvas.closest === 'function' && canvas.closest('.theme-contrast')) {
          c2d.clearRect(0, 0, canvas.width || 1, canvas.height || 1);
          rafRef.current = 0;
          return;
        }
        var dt = lastTs ? Math.min(0.05, Math.max(0.004, (ts - lastTs) / 1000)) : 0.016;
        lastTs = ts;
        var dims = syncSize();
        var w = dims[0], h = dims[1];
        c2d.clearRect(0, 0, w, h);

        var active = 0;
        var i, t, alpha, px, py, rad;
        var cellR = Math.max(5, Math.min(w / Math.max(1, props.gridW), h / Math.max(1, props.gridH)) * 0.42);
        var hasRadial = typeof c2d.createRadialGradient === 'function';
        var hasEllipse = typeof c2d.ellipse === 'function';

        // 1. Subtle player motion-blur afterimage trail
        for (i = 0; i < GS_MAX_TRAIL; i++) {
          if (_gsTrailLife[i] <= 0) continue;
          _gsTrailLife[i] -= dt;
          if (_gsTrailLife[i] <= 0) continue;
          active++;
          t = _gsTrailLife[i] / _gsTrailMax[i];
          px = _gsTrailX[i] * w;
          py = _gsTrailY[i] * h;
          rad = cellR * (0.65 + t * 0.42);
          alpha = t * 0.34;
          if (hasRadial) {
            var tg = c2d.createRadialGradient(px, py, 0, px, py, rad);
            tg.addColorStop(0, 'rgba(196,181,253,' + alpha.toFixed(3) + ')');
            tg.addColorStop(1, 'rgba(139,92,246,0)');
            c2d.fillStyle = tg;
          } else {
            c2d.fillStyle = 'rgba(167,139,250,' + (alpha * 0.65).toFixed(3) + ')';
          }
          c2d.beginPath();
          if (hasEllipse) c2d.ellipse(px, py, rad, rad * 0.85, 0, 0, 6.2831853);
          else c2d.arc(px, py, rad, 0, 6.2831853);
          c2d.fill();
        }

        // 2. Glowing collectible / goal / portal / hazard shockwave rings
        for (i = 0; i < GS_MAX_RINGS; i++) {
          if (_gsRingLife[i] <= 0) continue;
          _gsRingLife[i] -= dt;
          if (_gsRingLife[i] <= 0) continue;
          active++;
          t = 1 - (_gsRingLife[i] / _gsRingMax[i]);
          var ease = 1 - (1 - t) * (1 - t);
          px = _gsRingX[i] * w;
          py = _gsRingY[i] * h;
          rad = (_gsRingR[i] + (_gsRingMaxR[i] - _gsRingR[i]) * ease) * Math.min(w, h);
          alpha = (1 - t) * 0.82;
          var rk = _gsRingKind[i];
          var strokeRgb = rk === 1 ? '52,211,153' : rk === 2 ? '192,132,252' : rk === 3 ? '251,113,133' : rk === 4 ? '103,232,249' : '251,191,36';
          c2d.strokeStyle = 'rgba(' + strokeRgb + ',' + alpha.toFixed(3) + ')';
          c2d.lineWidth = Math.max(1.2, (1 - t) * 3.4);
          c2d.beginPath();
          c2d.arc(px, py, Math.max(2, rad), 0, 6.2831853);
          c2d.stroke();
        }

        // 3. Velocity / jump dust puffs & burst motes
        for (i = 0; i < GS_MAX_DUST; i++) {
          if (_gsDustLife[i] <= 0) continue;
          _gsDustLife[i] -= dt;
          if (_gsDustLife[i] <= 0) continue;
          active++;
          _gsDustX[i] += _gsDustVX[i] * dt;
          _gsDustY[i] += _gsDustVY[i] * dt;
          _gsDustVX[i] *= 0.92;
          _gsDustVY[i] *= 0.92;
          t = _gsDustLife[i] / _gsDustMax[i];
          px = _gsDustX[i] * w;
          py = _gsDustY[i] * h;
          rad = _gsDustR[i] * (0.45 + (1 - t) * 0.85);
          alpha = t * 0.72;
          var dk = _gsDustKind[i];
          var dustRgb = dk === 1 ? '186,230,253' : dk === 2 ? '251,146,60' : dk === 3 ? '253,224,71' : dk === 4 ? '167,139,250' : '226,232,240';
          c2d.fillStyle = 'rgba(' + dustRgb + ',' + alpha.toFixed(3) + ')';
          c2d.beginPath();
          c2d.arc(px, py, Math.max(1, rad), 0, 6.2831853);
          c2d.fill();
        }

        if (active > 0 && typeof requestAnimationFrame === 'function') {
          rafRef.current = requestAnimationFrame(step);
        } else {
          rafRef.current = 0;
        }
      }

      if (typeof requestAnimationFrame === 'function') {
        rafRef.current = requestAnimationFrame(step);
      }
      return function() {
        running = false;
        if (ro) { ro.disconnect(); ro = null; }
        if (rafRef.current && typeof cancelAnimationFrame === 'function') {
          cancelAnimationFrame(rafRef.current);
          rafRef.current = 0;
        }
      };
    }, [props.fxSeq, props.gridW, props.gridH, props.isPlaying]);

    return React.createElement('canvas', {
      ref: canvasRef,
      className: 'gs-fx-canvas',
      'aria-hidden': 'true',
      style: {
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 5
      }
    });
  }

  // ============================================================
  // REAL-TIME 60FPS FIXED-TIMESTEP PLATFORMER / ACTION ENGINE
  // ============================================================
  // Smooth movement, same game: the map, the Events rules, enemies, crates and points come from GS_E, so
  // both ways to play agree on what a level means. "Every N moves" counts seconds here.
  var GS_REALTIME = (function(E) {
    var FIXED_DT = 1 / 60;
    var MAX_FALL = 18.0;         // tiles / s
    var JUMP_CUT_MULT = 0.48;    // variable jump height multiplier when jump released early
    var ACCEL_GROUND = 44.0;
    var ACCEL_AIR = 24.0;
    var FRICTION_GROUND = 36.0;
    var FRICTION_ICE = 3.2;
    var JUMP_BUFFER = 0.10;      // seconds before landing
    var PLAYER_W = 0.68;
    var PLAYER_H = 0.78;
    var ENEMY_SPEED = 2.2;       // tiles / s
    var PUSH_HOLD = 0.16;        // seconds of leaning on a crate before it slides one square
    // Game feel, in units a designer can picture: how high (squares), how long to the top (seconds), how fast.
    var FEEL = { jump: 2.835, rise: 0.45, run: 6.6, coyote: 0.11, cut: true };
    var FEEL_RANGE = { jump: [1, 5], rise: [0.3, 0.9], run: [3, 10], coyote: [0, 0.2] };
    function cleanFeel(f) {
      var o = {};
      Object.keys(FEEL_RANGE).forEach(function(k) {
        var n = f && typeof f === 'object' && typeof f[k] === 'number' && isFinite(f[k]) ? f[k] : FEEL[k];
        o[k] = Math.max(FEEL_RANGE[k][0], Math.min(FEEL_RANGE[k][1], n));
      });
      o.cut = !(f && typeof f === 'object' && f.cut === false);
      return o;
    }
    // Height = g t^2 / 2 and take-off speed = g t, turned around: pick the height and the time, get the physics.
    function physics(f) { return { g: 2 * f.jump / (f.rise * f.rise), v: 2 * f.jump / f.rise }; }
    var BASE = physics(FEEL);

    var isFloor = function(t) { return t === 'empty' || t === 'grass' || t === 'path' || t === 'sand'; };
    function isSolidTile(t, keys) {
      if (E.BLOCK[t] || t === 'ice') return true;
      return t === 'door' && !(keys > 0);
    }
    function boxOn(st, tx, ty) { return tx + 1 > st.x + 1e-6 && tx < st.x + st.w - 1e-6 && ty + 1 > st.y + 1e-6 && ty < st.y + st.h - 1e-6; }
    // The rule that keeps the player out of a square (stop, bounce, push), if there is one right now.
    function blockRule(st, t) {
      var acts = st.S.rules.touch[t] || [];
      for (var i = 0; i < acts.length; i++) {
        var a = acts[i];
        if ((a.action === 'stop' || a.action === 'bounce' || a.action === 'push') && E.condOk(st, a.cond)) return a;
      }
      return null;
    }
    // Is this square in the way right now? Top-down ice is a floor you slide on. A shut gate blocks, unless you
    // are standing in it. withRules: a "stop" rule counts too (not when falling: then you land on the square).
    function solidAt(st, tx, ty, withRules) {
      var t = tileAt(st, tx, ty);
      if (t === 'ice') return st.gravity;
      if (t === 'gate') return !boxOn(st, tx, ty);
      if (isSolidTile(t, st.keys)) return true;
      return !!withRules && !boxOn(st, tx, ty) && !!blockRule(st, t);
    }
    // message is plain English; msg says the same thing as a code, so the screen can translate it.
    function say(st, message, msg) { st.message = message; st.msg = msg; st.msgNo += 1; }
    function fire(st, a) { st.fired[a.id] = (st.fired[a.id] || 0) + 1; st.lastRule = a.id; }

    function createState(tiles, gridW, gridH, opts) {
      var o = opts || {};
      var W = Math.max(4, Number(gridW) || 16);
      var H = Math.max(4, Number(gridH) || 12);
      var S = E.settings({ gravity: o.gravity, puzzle: o.puzzle, lives: o.lives, chase: o.chase, events: o.events });
      var w = E.init(tiles || {}, W, H, { gravity: o.gravity, puzzle: o.puzzle, lives: o.lives, startLives: o.startLives, chase: o.chase, events: o.events });
      var hasPlayer = w.px >= 0;
      var px = hasPlayer ? w.px : 1, py = hasPlayer ? w.py : 1;
      var portals = [];
      Object.keys(w.base).forEach(function(k) { if (w.base[k] === 'portal') { var p = k.split(','); portals.push({ x: Number(p[0]), y: Number(p[1]) }); } });
      return {
        S: S, gridW: W, gridH: H, hasPlayer: hasPlayer,
        gravity: !!S.gravity,
        feel: cleanFeel(o.feel),
        base: w.base, under: w.under, tiles: Object.assign({}, w.base), rev: 0,
        portals: portals,
        targets: w.tg, tc: w.tc, gates: w.gates,
        enemies: w.en.map(function(e) { return { cx: e[0], cy: e[1], nx: e[0], ny: e[1], p: 1, wait: 0, n: 0, x: e[0] + 0.16, y: e[1] + 0.16, w: 0.68, h: 0.68, dir: e[2] }; }),
        sx: px, sy: py,
        x: px + (1 - PLAYER_W) / 2,
        y: py + (1 - PLAYER_H),
        w: PLAYER_W,
        h: PLAYER_H,
        vx: 0,
        vy: 0,
        onGround: false,
        onIce: false,
        coyoteTimer: 0,
        jumpBuffer: 0,
        jumpTiles: 0,
        jumpWasDown: false,
        carry: null,
        facing: 1,
        score: 0,
        coins: 0,
        keys: 0,
        lives: w.lives,
        hurts: 0,
        hurtBy: {},
        hurtTimer: 0,
        portalLock: '',
        won: false,
        dead: false,
        time: 0,
        frameCount: 0,
        accumulator: 0,
        trail: [],
        gateOpen: false,
        center: px + ',' + py,
        touch: {},
        push: null,
        slides: {},
        turns: 0,
        fired: {},
        lastRule: '',
        message: '',
        msg: null,
        msgNo: 0,
        // What someone is saying, when they said it, and how many times anyone spoke or the player jumped.
        said: w.said || null, saidAt: 0, saidNo: 0, jumpNo: 0
      };
    }

    function tileAt(st, tx, ty) {
      if (tx < 0 || ty < 0 || tx >= st.gridW || ty >= st.gridH) return 'wall';
      var t = st.tiles[tx + ',' + ty] || 'empty';
      return t === 'gate' && st.gateOpen ? 'gateOpen' : t;
    }
    function setTile(st, k, t) { if (t === 'empty') delete st.tiles[k]; else st.tiles[k] = t; st.rev += 1; }
    // What is left on a square once its piece is gone: the floor around it, or a target under a crate.
    function clearTile(st, k) { var b = st.base[k]; setTile(st, k, st.tiles[k] === 'crate' && b && b !== 'crate' ? b : st.under[k] || 'empty'); }
    function covered(st) { var n = 0; for (var i = 0; i < st.targets.length; i++) if (st.tiles[st.targets[i]] === 'crate') n++; return n; }
    function flagOpen(st) { return !st.S.puzzle || covered(st) >= st.targets.length; }
    function flipGates(st) {
      st.gateOpen = !st.gateOpen; st.rev += 1;
      if (!st.gates) say(st, 'Click! There are no gates.', { k: 'noGates' });
      else say(st, st.gateOpen ? 'Click! The gates are open.' : 'Click! The gates are shut.', { k: st.gateOpen ? 'gatesOpen' : 'gatesShut' });
    }
    // Touching something counts once until you let go of it.
    function fresh(st, k) { var last = st.touch[k]; st.touch[k] = st.time; return last == null || st.time - last > 0.2; }

    function hurt(st, what) {
      st.lives -= 1; st.hurts += 1;
      st.hurtBy[what] = (st.hurtBy[what] || 0) + 1;
      st.score = Math.max(0, st.score - (what === 'enemy' ? 15 : 20));
      st.hurtTimer = 0.9;
      if (st.lives <= 0) { st.lives = 0; st.dead = true; say(st, 'Out of lives!', { k: 'dead' }); }
      else say(st, what === 'enemy' ? 'Hit by an enemy!' : what === 'rule' ? 'A rule took a life!' : 'Ouch! Hit ' + what + '!', { k: 'hurt', tile: what });
    }
    function win(st) {
      if (st.won || st.dead) return;
      st.won = true; st.score += 100;
      say(st, 'Victory! Reached the flag in ' + st.time.toFixed(1) + 's!', { k: 'win', s: st.time.toFixed(1) });
    }
    function place(st, tx, ty) {
      st.x = tx + (1 - st.w) / 2; st.y = ty + (1 - st.h);
      st.vx = 0; st.vy = 0; st.carry = null; st.trail = [];
      st.center = tx + ',' + ty;
    }
    // Same recipe as the turn-based game: a square that looks random but can be repeated.
    function randomFloor(st) {
      var cells = [], me = st.center;
      for (var y = 0; y < st.gridH; y++) for (var x = 0; x < st.gridW; x++) {
        if (isFloor(tileAt(st, x, y)) && (x + ',' + y) !== me && !st.enemies.some(function(e) { return e.cx === x && e.cy === y; })) cells.push([x, y]);
      }
      return cells.length ? cells[(st.frameCount * 7919 + st.turns * 31) % cells.length] : null;
    }
    // n squares high, and a little more so an edge n squares up can really be reached.
    function launch(st, n) { st.jumpNo += 1; st.vy = -Math.sqrt(2 * physics(st.feel).g * (n + 0.15)); st.onGround = false; st.coyoteTimer = 0; st.jumpBuffer = 0; }
    function act(st, a, k, T) {
      if (a.action === 'collect') { if (a.param === '+key') st.keys += 1; else st.score += 1; }
      else if (a.action === 'loseLife') hurt(st, 'rule');
      else if (a.action === 'winGame') win(st);
      else if (a.action === 'say') { st.said = (st.saidNo && st.saidAt === st.time && st.said ? st.said : []).concat([{ t: T || '', text: a.text }]); st.saidAt = st.time; st.saidNo += 1; }
      else if (a.action === 'destroy') { if (a.param === 'self') { st.lives = 0; st.dead = true; say(st, 'Out of lives!', { k: 'dead' }); } else if (k && T !== 'enemy') clearTile(st, k); }
      else if (a.action === 'teleport') { var to = a.param === 'random-empty' ? randomFloor(st) : [st.sx, st.sy]; if (to) place(st, to[0], to[1]); }
      else if (a.action === 'gravity') { st.gravity = a.param !== 'off'; st.vy = 0; }
      else if (a.action === 'jump') { var n = Math.max(1, Math.min(5, Math.floor(Number(a.param)) || 3)); if (st.gravity) launch(st, n); else st.carry = { dx: 0, dy: -1, left: n }; }
      else if (a.action === 'move' && E.DIRS[a.param]) st.carry = { dx: E.DIRS[a.param][0], dy: E.DIRS[a.param][1], left: 1 };
    }
    // Rules that run once you touch something. Returns true when one of them moved the player or ended the game.
    function touchRules(st, T, k) {
      var acts = st.S.rules.touch[T] || [], x = st.x, y = st.y;
      for (var i = 0; i < acts.length && !st.won && !st.dead; i++) {
        var a = acts[i];
        if (a.action === 'stop' || a.action === 'bounce' || a.action === 'push' || !E.condOk(st, a.cond)) continue;
        fire(st, a); act(st, a, k, T);
      }
      return st.won || st.dead || st.x !== x || st.y !== y;
    }
    function shove(st, tx, ty, dx, dy, T) {
      var bx = tx + dx, by = ty + dy, t = tileAt(st, bx, by), k = tx + ',' + ty, bk = bx + ',' + by;
      if (!(T === 'crate' && st.S.puzzle ? E.CRATE_OK[t] : isFloor(t)) || st.enemies.some(function(e) { return (e.cx === bx && e.cy === by) || (e.nx === bx && e.ny === by); })) return false;
      clearTile(st, k); setTile(st, bk, T);
      st.slides[bk] = { dx: dx, dy: dy, t: st.time };
      if (t === 'switch') flipGates(st);
      else if (T === 'crate' && st.targets.length) say(st, 'Pushed!', { k: 'push', on: covered(st), of: st.targets.length });
      return true;
    }
    // The player ran into square tx, ty while moving dx, dy.
    function bump(st, tx, ty, dx, dy, dt) {
      var T = tileAt(st, tx, ty), k = tx + ',' + ty;
      if (tx < 0 || ty < 0 || tx >= st.gridW || ty >= st.gridH) return;
      var rule = blockRule(st, T), crate = T === 'crate' && st.S.puzzle;
      if (crate || (rule && rule.action === 'push')) {
        var id = k + ',' + dx + ',' + dy, held = st.push && st.push.id === id && st.time - st.push.at < 0.1 ? st.push.t + dt : dt;
        st.push = { id: id, t: held, at: st.time };
        if (held >= PUSH_HOLD) {
          st.push = null;
          if (shove(st, tx, ty, dx, dy, T)) { if (rule && !crate) fire(st, rule); }
          else if (crate && fresh(st, 'stuck' + id)) say(st, 'The crate will not move.', { k: 'crateStuck' });
        }
        return;
      }
      var news = fresh(st, k);
      if (rule) {
        if (news) { fire(st, rule); if (!st.msg || st.msg.k !== 'blocked') say(st, 'A rule stops you here.', { k: 'blocked' }); }
        if (rule.action === 'bounce') { if (dx) st.vx = -dx * st.feel.run * 0.9; else st.vy = -dy * st.feel.run * 0.9; }
        return;
      }
      if (!news) return;
      if (T === 'door') say(st, 'Locked. You need a key.', { k: 'locked' });
      touchRules(st, T, k);
    }

    function unlockTouchingDoor(st, x, y) {
      if (st.keys <= 0) return;
      for (var ty = Math.floor(y); ty <= Math.floor(y + st.h - 1e-6); ty++) {
        for (var tx = Math.floor(x); tx <= Math.floor(x + st.w - 1e-6); tx++) {
          if (tileAt(st, tx, ty) === 'door' && st.keys > 0 && !blockRule(st, 'door')) {
            clearTile(st, tx + ',' + ty);
            st.keys -= 1;
            say(st, 'Unlocked door!', { k: 'door' });
          }
        }
      }
    }

    // What the keys mean right now: a rule on a key replaces what that key normally does.
    var INPUTS = [['left', 'ArrowLeft'], ['right', 'ArrowRight'], ['up', 'ArrowUp'], ['down', 'ArrowDown'], ['jump', 'Space']];
    function readInput(st, inp) {
      var out = { x: 0, y: 0, jump: false, n: 0 };
      INPUTS.forEach(function(p) {
        if (!inp[p[0]]) return;
        var r = E.pick(st, st.S.rules.keys[p[1]]), what = p[0], n = 0;
        if (r) {
          if (!st.keyWas || !st.keyWas[p[0]]) fire(st, r);
          if (r.action === 'move') what = r.param; else { what = 'jump'; n = Math.max(1, Math.min(5, Math.floor(Number(r.param)) || st.S.jump)); }
        }
        if (what === 'left') out.x -= 1; else if (what === 'right') out.x += 1; else if (what === 'down') out.y += 1;
        else if (st.gravity) { out.jump = true; out.n = Math.max(out.n, n); }
        else if (what === 'up' || r) out.y -= 1;
      });
      st.keyWas = { left: !!inp.left, right: !!inp.right, up: !!inp.up, down: !!inp.down, jump: !!inp.jump };
      out.x = Math.max(-1, Math.min(1, out.x)); out.y = Math.max(-1, Math.min(1, out.y));
      return out;
    }

    function step(state, input, dtOverride) {
      var dt = dtOverride != null ? Math.min(0.05, Math.max(1 / 240, Number(dtOverride) || FIXED_DT)) : FIXED_DT;
      var st = state;
      if (st.won || st.dead) return st;
      var F = st.feel, PH = physics(F), RUN = F.run;

      var before = st.time;
      st.time += dt;
      st.frameCount += 1;
      if (st.hurtTimer > 0) st.hurtTimer = Math.max(0, st.hurtTimer - dt);

      // "Every N" rules: once every N seconds.
      for (var ti = 0; ti < st.S.rules.timers.length; ti++) {
        var tr = st.S.rules.timers[ti];
        if (Math.floor((st.time + 1e-9) / tr.n) === Math.floor((before + 1e-9) / tr.n) || !E.condOk(st, tr.cond)) continue;
        fire(st, tr);
        if (tr.action === 'jump' && st.gravity && !st.onGround) continue;
        act(st, tr, null, null);
        if (st.won || st.dead) return st;
      }

      var ask = readInput(st, input || {}), moveX = ask.x, moveY = ask.y;
      if (moveX !== 0) st.facing = moveX;
      var fallFrom = 0, carryDone = false;

      if (st.carry) {
        // A rule is moving the player: keys wait until it is done.
        var cs = Math.min(st.carry.left, 9 * dt) / dt;
        st.vx = st.carry.dx * cs; st.vy = st.carry.dy * cs; fallFrom = st.vy;
        st.carry.left -= cs * dt;
        if (st.carry.left <= 1e-6) { st.carry = null; carryDone = true; }
        st.jumpWasDown = ask.jump;
      } else if (st.gravity) {
        // Horizontal acceleration & ice vs ground friction
        var accel = st.onGround ? (st.onIce ? ACCEL_AIR * 0.55 : ACCEL_GROUND) : ACCEL_AIR;
        var fric = st.onGround ? (st.onIce ? FRICTION_ICE : FRICTION_GROUND) : 6.0;
        if (moveX !== 0) {
          st.vx += moveX * accel * dt;
          if (Math.abs(st.vx) > RUN) st.vx = Math.sign(st.vx) * RUN;
        } else {
          if (Math.abs(st.vx) <= fric * dt) st.vx = 0;
          else st.vx -= Math.sign(st.vx) * fric * dt;
        }

        // Coyote time & jump buffer
        if (st.onGround) st.coyoteTimer = F.coyote;
        else st.coyoteTimer = Math.max(0, st.coyoteTimer - dt);

        var jumpDown = ask.jump;
        if (jumpDown && !st.jumpWasDown) { st.jumpBuffer = JUMP_BUFFER; st.jumpTiles = ask.n; }
        else st.jumpBuffer = Math.max(0, st.jumpBuffer - dt);

        // Execute jump if buffered and grounded/within coyote window
        if (st.jumpBuffer > 0 && (st.onGround || st.coyoteTimer > 0)) {
          if (st.jumpTiles) launch(st, st.jumpTiles);
          else { st.vy = -PH.v; st.onGround = false; st.coyoteTimer = 0; st.jumpBuffer = 0; }
        }

        // Variable jump height: releasing jump early trims upward velocity
        if (F.cut && !jumpDown && st.jumpWasDown && st.vy < -2.0) st.vy *= JUMP_CUT_MULT;
        st.jumpWasDown = jumpDown;

        // Parabolic gravity acceleration
        fallFrom = st.vy;
        st.vy = Math.min(MAX_FALL, st.vy + PH.g * dt);
      } else {
        // Smooth 4-way top-down movement with diagonal normalization
        var mag = Math.hypot(moveX, moveY);
        var nx = mag > 0 ? moveX / mag : 0;
        var ny = mag > 0 ? moveY / mag : 0;
        var tdAccel = st.onIce ? 12.0 : 48.0;
        var tdFric = st.onIce ? FRICTION_ICE : 38.0;
        if (mag > 0) {
          st.vx += (nx * RUN - st.vx) * Math.min(1, tdAccel * dt);
          st.vy += (ny * RUN - st.vy) * Math.min(1, tdAccel * dt);
        } else {
          var spd = Math.hypot(st.vx, st.vy);
          if (spd <= tdFric * dt) { st.vx = 0; st.vy = 0; }
          else { var s = (spd - tdFric * dt) / spd; st.vx *= s; st.vy *= s; }
        }
        fallFrom = st.vy;
        st.jumpWasDown = ask.jump;
      }

      // Sub-tile AABB collision resolution — X axis
      var nextX = st.x + st.vx * dt, dirX = Math.sign(st.vx), rowMid = Math.floor(st.y + st.h * 0.5);
      unlockTouchingDoor(st, nextX, st.y);
      var minTx = Math.floor(nextX), maxTx = Math.floor(nextX + st.w - 1e-6);
      var minTy = Math.floor(st.y), maxTy = Math.floor(st.y + st.h - 1e-6);
      var hitX = null;
      for (var ty = minTy; ty <= maxTy; ty++) {
        for (var tx = minTx; tx <= maxTx; tx++) {
          if (solidAt(st, tx, ty, true) && (!hitX || ty === rowMid)) hitX = [tx, ty];
        }
      }
      if (hitX && dirX) {
        nextX = dirX > 0 ? hitX[0] - st.w : hitX[0] + 1;
        st.vx = 0;
        // Only a corner is in the way: slide around it, so a one-square path is easy to enter.
        if (!st.gravity && hitX[1] !== rowMid && moveX && !moveY) {
          var goY = rowMid + (1 - st.h) / 2 - st.y;
          st.y += Math.sign(goY) * Math.min(Math.abs(goY), RUN * 0.7 * dt);
        }
      }
      nextX = Math.max(0, Math.min(st.gridW - st.w, nextX));
      st.x = nextX;
      if (hitX && dirX) {
        var wasX = st.x, wasY = st.y;
        if (hitX[1] === rowMid || st.gravity) bump(st, hitX[0], hitX[1], dirX, 0, dt);
        if (st.won || st.dead) return st;
        if (st.x !== wasX || st.y !== wasY) { fallFrom = 0; st.vy = 0; }
      }

      // Sub-tile AABB collision resolution — Y axis. The average of the old and new speed makes a jump of
      // 3 squares really reach 3 squares.
      var stepY = st.gravity ? (fallFrom + st.vy) / 2 : st.vy;
      var nextY = st.y + stepY * dt, dirY = Math.sign(stepY), colMid = Math.floor(st.x + st.w * 0.5);
      unlockTouchingDoor(st, st.x, nextY);
      minTx = Math.floor(st.x); maxTx = Math.floor(st.x + st.w - 1e-6);
      minTy = Math.floor(nextY); maxTy = Math.floor(nextY + st.h - 1e-6);
      st.onGround = false;
      st.onIce = false;
      var hitY = null, falling = st.gravity && dirY > 0;
      for (var ty2 = minTy; ty2 <= maxTy; ty2++) {
        for (var tx2 = minTx; tx2 <= maxTx; tx2++) {
          if (solidAt(st, tx2, ty2, !falling) && (!hitY || tx2 === colMid)) hitY = [tx2, ty2];
        }
      }
      if (hitY && dirY) {
        if (dirY > 0) {
          nextY = hitY[1] - st.h;
          if (st.gravity) { st.onGround = true; if (tileAt(st, hitY[0], hitY[1]) === 'ice') st.onIce = true; }
        } else nextY = hitY[1] + 1;
        st.vy = 0;
        if (!st.gravity && hitY[0] !== colMid && moveY && !moveX) {
          var goX = colMid + (1 - st.w) / 2 - st.x;
          st.x += Math.sign(goX) * Math.min(Math.abs(goX), RUN * 0.7 * dt);
        }
      }
      st.y = Math.max(0, Math.min(st.gridH - st.h, nextY));
      if (st.gravity && st.y + st.h >= st.gridH - 1e-4) { st.onGround = true; if (st.vy > 0) st.vy = 0; }
      // Landing is not a bump, just as in the turn-based game.
      if (hitY && dirY && !falling && (hitY[0] === colMid || st.gravity)) { bump(st, hitY[0], hitY[1], 0, dirY, dt); if (st.won || st.dead) return st; }

      // Ground probe for ice / standing even when vy === 0
      if (st.gravity && !st.onGround && st.vy >= 0) {
        var footY = Math.floor(st.y + st.h + 0.02);
        for (var fx = Math.floor(st.x); fx <= Math.floor(st.x + st.w - 1e-6); fx++) {
          if (solidAt(st, fx, footY)) {
            st.onGround = true;
            if (tileAt(st, fx, footY) === 'ice') st.onIce = true;
            break;
          }
        }
      }

      if (carryDone) { st.vx = 0; if (!st.gravity) st.vy = 0; }

      // The square under the middle of the player: switches, ice, and rules about floor.
      var cx = Math.floor(st.x + st.w * 0.5), cy = Math.floor(st.y + st.h * 0.5), mid = cx + ',' + cy, here = tileAt(st, cx, cy);
      if (!st.gravity && here === 'ice') st.onIce = true;
      if (mid !== st.center) {
        st.center = mid;
        if (here === 'switch') flipGates(st);
        // Pickups, hazards, the flag and portals run their rules below, when they do their job.
        if (!TOUCHED[here] && touchRules(st, here, mid)) { if (st.won || st.dead) return st; }
      }

      overlap(st);
      if (st.won || st.dead) return st;
      moveEnemies(st, dt);

      // Record recent arc trail for parabolic trajectory feedback
      if (st.frameCount % 2 === 0) {
        st.trail.push({ x: st.x + st.w * 0.5, y: st.y + st.h * 0.5 });
        if (st.trail.length > 26) st.trail.shift();
      }
      return st;
    }

    var TOUCHED = { coin: 1, gem: 1, treasure: 1, key: 1, heart: 1, portal: 1, lava: 1, spikes: 1, flag: 1 };
    // Tile pickups, hazards, portals, goal (the same points as the turn-based game)
    function overlap(st) {
      var x0 = Math.floor(st.x + 0.05), x1 = Math.floor(st.x + st.w - 0.05), y0 = Math.floor(st.y + 0.05), y1 = Math.floor(st.y + st.h - 0.05);
      var onPortal = false;
      for (var oy = y0; oy <= y1; oy++) {
        for (var ox = x0; ox <= x1; ox++) {
          var k = ox + ',' + oy, t = tileAt(st, ox, oy);
          if (!TOUCHED[t]) continue;
          if (E.POINTS[t]) {
            st.score += E.POINTS[t];
            if (t === 'coin') st.coins += 1;
            clearTile(st, k);
            say(st, 'Collected ' + t + ' (+' + E.POINTS[t] + ')', { k: 'points', tile: t, n: E.POINTS[t] });
          } else if (t === 'key') {
            st.keys += 1; st.score += 5; clearTile(st, k);
            say(st, 'Picked up a key!', { k: 'key' });
          } else if (t === 'heart') {
            st.lives += 1; clearTile(st, k);
            say(st, '+1 Life!', { k: 'life' });
          } else if (t === 'portal') {
            onPortal = true;
            // You have to step off a portal before it works again, or you would bounce back and forth.
            if (st.portalLock) continue;
            var dest = null;
            for (var pi = 0; pi < st.portals.length && !dest; pi++) if (st.portals[pi].x !== ox || st.portals[pi].y !== oy) dest = st.portals[pi];
            if (touchRules(st, t, k)) return;
            if (!dest) { st.portalLock = 'on'; continue; }
            place(st, dest.x, dest.y);
            st.portalLock = 'on';
            say(st, 'Warped through portal!', { k: 'portal' });
            return;
          } else if (t === 'lava' || t === 'spikes') {
            if (st.hurtTimer > 0) continue;
            hurt(st, t);
            if (st.gravity) { st.vy = -6.5; st.onGround = false; }
          } else if (t === 'flag') {
            if (flagOpen(st)) win(st);
            else if (!fresh(st, 'flag' + k)) continue;
            else say(st, 'The flag is locked.', { k: 'flagLocked', on: covered(st), of: st.targets.length });
          }
          if (st.won || st.dead || touchRules(st, t, k)) return;
        }
      }
      if (!onPortal) st.portalLock = '';
    }

    function enemyMay(st, me, x, y) {
      if (x < 0 || y < 0 || x >= st.gridW || y >= st.gridH || !E.ENEMY_OK[tileAt(st, x, y)]) return false;
      for (var i = 0; i < st.enemies.length; i++) { var e = st.enemies[i]; if (e !== me && ((e.cx === x && e.cy === y) || (e.nx === x && e.ny === y))) return false; }
      return !st.gravity || y >= st.gridH - 1 || E.supports(tileAt(st, x, y + 1));
    }
    // Enemies walk from square to square with the same choices as in the turn-based game, only smoothly.
    function moveEnemies(st, dt) {
      var er = E.pick(st, st.S.rules.enemy), mode = er ? er.mode : null;
      var speed = ENEMY_SPEED / (er && er.every > 1 ? er.every : 1);
      var px = Math.floor(st.x + st.w * 0.5), py = Math.floor(st.y + st.h * 0.5);
      for (var i = 0; i < st.enemies.length; i++) {
        var e = st.enemies[i];
        if (mode !== 'stop') {
          if (e.wait > 0) e.wait -= dt;
          else if (e.p >= 1) {
            var dist = Math.abs(px - e.cx) + Math.abs(py - e.cy), chasing = dist > 0 && dist <= (mode === 'toward-player' ? 999 : st.S.chase), dir = e.dir;
            if (chasing) {
              if (st.gravity || Math.abs(px - e.cx) >= Math.abs(py - e.cy)) dir = px > e.cx ? 'right' : px < e.cx ? 'left' : dir;
              else dir = py > e.cy ? 'down' : 'up';
            } else if (mode === 'random') {
              dir = ['up', 'right', 'down', 'left'][(e.n * 13 + i * 7 + e.cx * 3 + e.cy) % 4];
              if (st.gravity && (dir === 'up' || dir === 'down')) dir = dir === 'up' ? 'left' : 'right';
            }
            e.n += 1;
            if (er && e.n === 1) fire(st, er);
            var d = E.DIRS[dir] || E.DIRS.right;
            if (enemyMay(st, e, e.cx + d[0], e.cy + d[1])) { e.nx = e.cx + d[0]; e.ny = e.cy + d[1]; e.p = 0; e.dir = dir; }
            else { e.dir = BACK[dir] || 'left'; e.wait = chasing || mode === 'random' ? 0.25 : 0.05; }
          }
          if (e.p < 1) {
            e.p = Math.min(1, e.p + speed * dt);
            e.x = e.cx + (e.nx - e.cx) * e.p + 0.16; e.y = e.cy + (e.ny - e.cy) * e.p + 0.16;
            if (e.p >= 1) { e.cx = e.nx; e.cy = e.ny; }
          }
        }
        if (st.hurtTimer <= 0 && st.x < e.x + e.w && st.x + st.w > e.x && st.y < e.y + e.h && st.y + st.h > e.y) {
          var ddx = e.x + e.w / 2 - st.x - st.w / 2, ddy = e.y + e.h / 2 - st.y - st.h / 2, keep = blockRule(st, 'enemy');
          // "Touches enemy: stop" guards the player who walks into an enemy, not one who gets caught.
          if (keep && keep.action !== 'push' && st.vx * ddx + st.vy * ddy > 0.5) {
            fire(st, keep); say(st, 'A rule stops you here.', { k: 'blocked' });
            if (Math.abs(ddx) >= Math.abs(ddy)) st.vx = -Math.sign(ddx || 1) * st.feel.run; else st.vy = -Math.sign(ddy || 1) * st.feel.run;
            st.hurtTimer = 0.35;
            continue;
          }
          // It costs a life and knocks the enemy out, then the "touches enemy" rules run.
          st.enemies.splice(i, 1); i--;
          hurt(st, 'enemy');
          if (st.gravity) { st.vy = -7; st.onGround = false; }
          if (st.dead || touchRules(st, 'enemy', null)) return;
        }
      }
    }
    var BACK = { left: 'right', right: 'left', up: 'down', down: 'up' };

    function advanceAccumulator(state, input, frameDt) {
      var clamped = Math.min(0.1, Math.max(0, Number(frameDt) || 0));
      state.accumulator = (state.accumulator || 0) + clamped;
      var steps = 0;
      while (state.accumulator >= FIXED_DT && steps < 6) {
        step(state, input, FIXED_DT);
        state.accumulator -= FIXED_DT;
        steps++;
      }
      return steps;
    }

    // ---- Measuring a jump: the numbers in the Game feel lab come from playing test levels with step(). ----
    function testLevel(W, H, floorAt, extra) {
      var t = { '1,8': 'player' };
      for (var x = 0; x < W; x++) if (floorAt(x)) t[x + ',9'] = 'platform';
      return createState(Object.assign(t, extra || {}), W, H, { gravity: true });
    }
    // Run to the edge at x = 7, jump on frame j after the run starts, hold right. Does the player land on the far side?
    function clears(feel, gap) {
      var W = 7 + gap + 8, floorAt = function(x) { return x < 7 || x >= 7 + gap; };
      var probe = testLevel(W, 14, floorAt), n = 0;
      probe.feel = feel;
      while (n < 400 && !(probe.x >= 7)) { step(probe, { right: true }); n++; }
      for (var j = n - 4; j <= n + Math.ceil(feel.coyote * 60) + 1; j++) {
        var st = testLevel(W, 14, floorAt); st.feel = feel;
        for (var f = 0; f < j + 260; f++) {
          step(st, { right: true, jump: f >= j });
          if (st.y > 8.6) break;
          if (f > j + 2 && st.onGround && st.x + st.w > 7 + gap) return true;
        }
      }
      return false;
    }
    function climbs(feel, up) {
      var extra = {};
      for (var i = 0; i < up; i++) for (var x = 5; x < 12; x++) extra[x + ',' + (8 - i)] = 'platform';
      if (8 - up < 0) return false;
      var st = testLevel(12, 14, function() { return true; }, extra);
      st.feel = feel;
      for (var a = 0; a < 90; a++) step(st, { right: true });
      for (var f = 0; f < 200; f++) { step(st, { right: true, jump: true }); if (st.onGround && f > 3 && st.y + st.h <= 9 - up + 1e-6) return true; }
      return false;
    }
    var seenFeel = {};
    function measureFeel(raw) {
      var feel = cleanFeel(raw), id = JSON.stringify(feel);
      if (seenFeel[id]) return seenFeel[id];
      var st = testLevel(60, 14, function() { return true; }), PH = physics(feel), i;
      st.feel = feel;
      for (i = 0; i < 60; i++) step(st, { right: true });
      var x0 = st.x, y0 = st.y, pts = [[0, 0]], peak = 0, f = 0;
      do { step(st, { right: true, jump: true }); f++; pts.push([st.x - x0, y0 - st.y]); peak = Math.max(peak, y0 - st.y); } while (!st.onGround && f < 300);
      var gap = Math.min(24, Math.floor(feel.run * (f / 60 + feel.coyote) + PLAYER_W) + 1), up = Math.min(6, Math.floor(feel.jump) + 1);
      while (gap > 0 && !clears(feel, gap)) gap--;
      while (up > 0 && !climbs(feel, up)) up--;
      if (Object.keys(seenFeel).length > 200) seenFeel = {};
      return (seenFeel[id] = { g: PH.g, v: PH.v, peak: peak, air: f / 60, far: pts[pts.length - 1][0], gap: gap, up: up, points: pts });
    }

    return {
      FIXED_DT: FIXED_DT,
      GRAVITY: BASE.g,
      JUMP_VEL: -BASE.v,
      MOVE_SPEED: FEEL.run,
      COYOTE_TIME: FEEL.coyote,
      JUMP_CUT_MULT: JUMP_CUT_MULT,
      FEEL: FEEL,
      FEEL_RANGE: FEEL_RANGE,
      cleanFeel: cleanFeel,
      measureFeel: measureFeel,
      covered: covered,
      createState: createState,
      step: step,
      advanceAccumulator: advanceAccumulator,
      floodFill: floodFill
    };
  })(GS_E);
  if (typeof window !== 'undefined') window.__alloGameStudioRealtime = GS_REALTIME;

  // ============================================================
  // SOUND LAB: every game sound is four numbers a student can change
  // ============================================================
  // w: wave shape, a: start pitch (Hz), b: end pitch (Hz), ms: how long
  var GS_SOUND_IDS = ['collect', 'jump', 'key', 'talk', 'portal', 'hurt', 'win'];
  var GS_WAVES = ['sine', 'triangle', 'square', 'sawtooth', 'noise'];
  var GS_SOUND_RANGE = { a: [60, 2400], b: [60, 2400], ms: [40, 900] };
  var GS_SOUND_DEF = {
    collect: { w: 'sine', a: 880, b: 1320, ms: 120 },
    jump: { w: 'triangle', a: 300, b: 620, ms: 160 },
    key: { w: 'triangle', a: 660, b: 990, ms: 240 },
    talk: { w: 'triangle', a: 430, b: 360, ms: 90 },
    portal: { w: 'sine', a: 240, b: 1400, ms: 380 },
    hurt: { w: 'sawtooth', a: 320, b: 90, ms: 260 },
    win: { w: 'triangle', a: 520, b: 1560, ms: 620 }
  };
  // Bright wave shapes sound louder than a smooth one of the same size, so they are played softer.
  var GS_WAVE_LEVEL = { sine: 0.11, triangle: 0.12, square: 0.04, sawtooth: 0.05, noise: 0.09 };
  function gsCleanSound(s, id) {
    var d = GS_SOUND_DEF[id] || GS_SOUND_DEF.collect, o = s && typeof s === 'object' && !Array.isArray(s) ? s : {};
    var num = function(k) { var v = typeof o[k] === 'number' && isFinite(o[k]) ? o[k] : d[k]; return Math.round(Math.max(GS_SOUND_RANGE[k][0], Math.min(GS_SOUND_RANGE[k][1], v)) / 10) * 10; };
    return { w: GS_WAVES.indexOf(o.w) >= 0 ? o.w : d.w, a: num('a'), b: num('b'), ms: num('ms') };
  }
  // { on, set: { collect: {...}, ... } } with every sound filled in.
  function gsCleanSounds(src) {
    var o = src && typeof src === 'object' && !Array.isArray(src) ? src : {}, set = o.set && typeof o.set === 'object' && !Array.isArray(o.set) ? o.set : {}, out = {};
    GS_SOUND_IDS.forEach(function(id) { out[id] = gsCleanSound(set[id], id); });
    return { on: o.on !== false, set: out };
  }
  // The pitch slides evenly in octaves, the way the ear hears it. How many times does the speaker swing in all?
  function gsSoundCycles(s) { var t = s.ms / 1000; return s.a === s.b ? s.a * t : (s.b - s.a) / Math.log(s.b / s.a) * t; }
  function gsPitchAt(s, u) { return s.a * Math.pow(s.b / s.a, u); }
  function gsMuted() { return typeof window !== 'undefined' && !!(window.__alloGlobalMuted || window._alloGlobalMute); }
  function gsPlaySound(s) {
    if (gsMuted()) return false;
    var ac = getGsAC();
    if (!ac) return false;
    try {
      var t0 = ac.currentTime + 0.005, dur = s.ms / 1000, g = ac.createGain(), src, pitch;
      if (s.w === 'noise') {
        // Noise has no pitch of its own, so a filter that slides from a to b gives it one.
        var n = Math.ceil(ac.sampleRate * (dur + 0.05)), buf = ac.createBuffer(1, n, ac.sampleRate), ch = buf.getChannelData(0);
        for (var i = 0; i < n; i++) ch[i] = Math.random() * 2 - 1;
        src = ac.createBufferSource(); src.buffer = buf;
        var f = ac.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 2; pitch = f.frequency;
        src.connect(f); f.connect(g);
      } else { src = ac.createOscillator(); src.type = s.w; pitch = src.frequency; src.connect(g); }
      pitch.setValueAtTime(s.a, t0);
      if (s.b !== s.a) pitch.exponentialRampToValueAtTime(s.b, t0 + dur);
      var v = GS_WAVE_LEVEL[s.w];
      g.gain.setValueAtTime(0.0001, ac.currentTime);
      g.gain.linearRampToValueAtTime(v, t0 + 0.006);
      g.gain.setValueAtTime(v, t0 + dur * 0.35);
      g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
      g.connect(ac.destination);
      src.start(t0); src.stop(t0 + dur + 0.02);
      return true;
    } catch (e) { return false; }
  }
  // Which sound belongs to what just happened? One sound for each move, the most important one.
  function gsSoundOfTurn(w, w0) {
    if (w.dead || w.hurts > w0.hurts) return 'hurt';
    if (w.won) return 'win';
    var k = w.fx && w.fx.kind;
    if (k === 'key' || k === 'portal' || k === 'collect') return k;
    if (w.said && w.said.length) return 'talk';
    if (w.grav && w.fx && w.fx.ty < w.fx.fy) return 'jump';
    return null;
  }
  function gsSoundOfMsg(m) {
    var k = m && m.k;
    return k === 'points' || k === 'life' ? 'collect' : k === 'key' || k === 'door' || k === 'gatesOpen' || k === 'gatesShut' ? 'key' : k === 'portal' ? 'portal' : k === 'hurt' || k === 'dead' ? 'hurt' : null;
  }
  var GS_SOUND_GOALS = [
    { id: 'octave', ok: function(s) { return s.w !== 'noise' && s.b === 2 * s.a; } },
    { id: 'drop', ok: function(s) { return s.b * 4 <= s.a && s.ms < 400; } }
  ];

  function GsSoundLab(props) {
    var React = props.React, h = React.createElement, __alloT = props.t, set = props.sounds.set;
    var _pick = React.useState('collect'), pick = _pick[0], setPick = _pick[1];
    var _tried = React.useState(null), tried = _tried[0], setTried = _tried[1];
    // The blindfold test: { ask, right, all, run, last: { ask, said } }
    var _quiz = React.useState(null), quiz = _quiz[0], setQuiz = _quiz[1];
    var s = set[pick];
    var fill = function(t, o) { Object.keys(o).forEach(function(k) { t = t.split('{' + k + '}').join(String(o[k])); }); return t; };
    var names = {
      collect: __alloT('stem.gamestudio.snd_collect', 'Pick up points'), jump: __alloT('stem.gamestudio.snd_jump', 'Jump'), key: __alloT('stem.gamestudio.snd_key', 'Key, door or switch'), talk: __alloT('stem.gamestudio.snd_talk', 'Someone talks'),
      portal: __alloT('stem.gamestudio.snd_portal', 'Portal'), hurt: __alloT('stem.gamestudio.snd_hurt', 'Get hurt'), win: __alloT('stem.gamestudio.snd_win', 'Win')
    };
    var waves = {
      sine: __alloT('stem.gamestudio.wave_sine', 'Smooth'), triangle: __alloT('stem.gamestudio.wave_triangle', 'Soft'), square: __alloT('stem.gamestudio.wave_square', 'Hollow'),
      sawtooth: __alloT('stem.gamestudio.wave_saw', 'Buzzy'), noise: __alloT('stem.gamestudio.wave_noise', 'Hiss')
    };
    var change = function(o, play) {
      var next = gsCleanSound(Object.assign({}, s, o), pick), ns = Object.assign({}, set); ns[pick] = next;
      setTried(null); props.onChange({ on: props.sounds.on, set: ns });
      if (play) gsPlaySound(next);
    };
    var slider = function(k, label) {
      var id = 'gs-snd-' + k;
      return h('div', { key: k },
        h('label', { htmlFor: id, className: 'block text-[0.75rem] font-bold text-slate-900' }, label),
        h('input', { id: id, type: 'range', min: GS_SOUND_RANGE[k][0], max: GS_SOUND_RANGE[k][1], step: 10, value: s[k], 'aria-valuetext': label, className: 'w-full', style: { minHeight: 32 }, onChange: function(e) { var o = {}; o[k] = parseFloat(e.target.value); change(o); } }));
    };
    var btn = 'px-3 rounded-lg text-xs font-bold border ';
    // Pitch against time. Up one line is one octave: the pitch doubles.
    var W = 300, H = 130, X = function(ms) { return 34 + ms / 900 * (W - 42); }, Y = function(hz) { return H - 16 - Math.log(hz / 55) / Math.log(2) / 5.5 * (H - 26); };
    var line = [];
    for (var i = 0; i <= 20; i++) line.push((i ? 'L' : 'M') + X(s.ms * i / 20).toFixed(1) + ' ' + Y(gsPitchAt(s, i / 20)).toFixed(1));
    // Two swings of the speaker, for the shape of the wave.
    var shape = [];
    for (var j = 0; j <= 160; j++) {
      var u = (j / 80) % 1, y = s.w === 'sine' ? Math.sin(2 * Math.PI * u) : s.w === 'triangle' ? (u < 0.25 ? 4 * u : u < 0.75 ? 2 - 4 * u : 4 * u - 4) : s.w === 'square' ? (u < 0.5 ? 1 : -1) : s.w === 'sawtooth' ? 1 - 2 * u : ((j * 7919) % 97) / 48.5 - 1;
      shape.push((j ? 'L' : 'M') + (8 + j * 0.9).toFixed(1) + ' ' + (32 - y * 22).toFixed(1));
    }
    var ratio = Math.round(s.b / s.a * 100) / 100, cyc = Math.round(gsSoundCycles(s));
    var goalText = {
      octave: __alloT('stem.gamestudio.snd_goal_octave', 'One octave up: end at exactly double the start pitch. Hiss does not count.'),
      drop: __alloT('stem.gamestudio.snd_goal_drop', 'Ouch: drop two octaves or more (a quarter of the start pitch) in less than 0.4 seconds.'),
      blind: __alloT('stem.gamestudio.snd_goal_blind', 'Blindfold test: name 5 of your sounds in a row.')
    };
    var askNext = function(q) {
      var ids = GS_SOUND_IDS.filter(function(id) { return !q || id !== q.ask; }), ask = ids[Math.floor(Math.random() * ids.length)];
      gsPlaySound(set[ask]);
      return ask;
    };
    var answer = function(id) {
      if (!quiz) return;
      var ok = id === quiz.ask, run = ok ? quiz.run + 1 : 0;
      if (run >= 5) props.onGoal('blind');
      setQuiz({ ask: askNext(quiz), right: quiz.right + (ok ? 1 : 0), all: quiz.all + 1, run: run, last: { ask: quiz.ask, said: id } });
    };
    var small = 'text-[0.75rem] text-slate-800 m-0';
    return h('section', { id: 'gs-sound-lab', tabIndex: -1, className: 'gs-panel p-4 rounded-2xl bg-white border-2 border-indigo-500 space-y-3', 'aria-labelledby': 'gs-sound-title', 'data-gs-sounds': 'true' },
      h('div', { className: 'flex flex-wrap items-center justify-between gap-2' },
        h('h3', { id: 'gs-sound-title', className: 'text-sm font-black text-indigo-950 m-0' }, '🔊 ' + __alloT('stem.gamestudio.snd_title', 'Sound lab')),
        h('label', { className: 'flex items-center gap-2 text-xs font-bold text-slate-900', style: { minHeight: 44 } },
          h('input', { type: 'checkbox', checked: props.sounds.on, onChange: function(e) { props.onChange({ on: !!e.target.checked, set: set }); }, style: { width: 20, height: 20 } }), __alloT('stem.gamestudio.snd_on', 'Sounds on in Play'))),
      h('p', { className: 'text-xs text-slate-900 m-0' }, __alloT('stem.gamestudio.snd_intro', 'Design the sounds of your game. Pick a moment, change the sound and play it. Your sounds work in Play right away and are saved with your game.')),
      h('div', { role: 'group', 'aria-label': __alloT('stem.gamestudio.snd_pick', 'Which moment in the game'), className: 'flex flex-wrap gap-2' }, GS_SOUND_IDS.map(function(id) {
        return h('button', { key: id, type: 'button', 'data-gs-snd': id, 'aria-pressed': pick === id ? 'true' : 'false', onClick: function() { setPick(id); setTried(null); gsPlaySound(set[id]); }, style: { minHeight: 44 }, className: btn + (pick === id ? 'bg-indigo-700 text-white border-indigo-800' : 'bg-white text-indigo-950 border-indigo-600 hover:bg-indigo-50') }, names[id]);
      })),
      h('div', { role: 'group', 'aria-label': __alloT('stem.gamestudio.snd_wave', 'Shape of the wave'), className: 'flex flex-wrap gap-2' }, GS_WAVES.map(function(w) {
        return h('button', { key: w, type: 'button', 'data-gs-wave': w, 'aria-pressed': s.w === w ? 'true' : 'false', onClick: function() { change({ w: w }, true); }, style: { minHeight: 44 }, className: btn + (s.w === w ? 'bg-slate-800 text-white border-slate-900' : 'bg-white text-slate-900 border-slate-500 hover:bg-slate-100') }, waves[w]);
      })),
      h('div', { className: 'grid grid-cols-1 sm:grid-cols-3 gap-3' },
        slider('a', fill(__alloT('stem.gamestudio.snd_a', 'Start pitch: {n} Hz'), { n: s.a })),
        slider('b', fill(__alloT('stem.gamestudio.snd_b', 'End pitch: {n} Hz'), { n: s.b })),
        slider('ms', fill(__alloT('stem.gamestudio.snd_ms', 'Length: {n} seconds'), { n: s.ms / 1000 }))),
      h('div', { className: 'flex flex-wrap gap-2' },
        h('button', { type: 'button', 'data-gs-snd-play': 'true', onClick: function() { gsPlaySound(s); }, style: { minHeight: 44 }, className: 'px-4 rounded-lg text-xs font-black text-white bg-indigo-700 hover:bg-indigo-800' }, '▶ ' + __alloT('stem.gamestudio.snd_play', 'Play the sound')),
        h('button', { type: 'button', onClick: function() { change({ w: GS_WAVES[Math.floor(Math.random() * GS_WAVES.length)], a: 100 + Math.random() * 1500, b: 100 + Math.random() * 1500, ms: 60 + Math.random() * 500 }, true); }, style: { minHeight: 44 }, className: btn + 'bg-white text-indigo-950 border-indigo-600 hover:bg-indigo-50' }, '🎲 ' + __alloT('stem.gamestudio.snd_random', 'Surprise me')),
        h('button', { type: 'button', onClick: function() { change(GS_SOUND_DEF[pick], true); }, style: { minHeight: 44 }, className: btn + 'bg-white text-slate-900 border-slate-500 hover:bg-slate-100' }, '↺ ' + __alloT('stem.gamestudio.snd_reset', 'Back to the first sound'))),
      gsMuted() ? h('p', { role: 'status', className: 'text-xs font-bold text-amber-950 bg-amber-50 border border-amber-500 rounded-lg p-2 m-0' }, __alloT('stem.gamestudio.snd_muted', 'Sound is muted for the whole app right now, so you will not hear anything here.')) : null,
      h('div', { className: 'flex flex-wrap gap-3 items-start' },
        h('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', style: { flex: '2 1 240px', maxWidth: 420, minWidth: 0, display: 'block' }, 'aria-label': fill(__alloT('stem.gamestudio.snd_pic', 'Pitch over time: from {a} Hz to {b} Hz in {t} seconds.'), { a: s.a, b: s.b, t: s.ms / 1000 }) },
          h('rect', { x: 0, y: 0, width: W, height: H, rx: 8, fill: '#111a3a' }),
          [110, 220, 440, 880, 1760].map(function(hz) { return h('g', { key: hz }, h('path', { d: 'M34 ' + Y(hz) + 'H' + (W - 8), stroke: '#3c4a7d', strokeWidth: 1 }), h('text', { x: 30, y: Y(hz) + 3.5, fill: '#dbe4ff', fontSize: 9.5, textAnchor: 'end' }, hz)); }),
          h('text', { x: W - 8, y: H - 4, fill: '#dbe4ff', fontSize: 9.5, textAnchor: 'end' }, '0.9 s'), h('text', { x: 34, y: H - 4, fill: '#dbe4ff', fontSize: 9.5 }, '0 s'),
          h('path', { d: line.join(''), stroke: '#fde047', strokeWidth: 4, strokeLinecap: 'round', fill: 'none' })),
        h('svg', { viewBox: '0 0 160 64', role: 'img', style: { flex: '1 1 140px', maxWidth: 220, minWidth: 0, display: 'block' }, 'aria-label': fill(__alloT('stem.gamestudio.snd_shape_pic', 'Wave shape: {w}'), { w: waves[s.w] }) },
          h('rect', { x: 0, y: 0, width: 160, height: 64, rx: 8, fill: '#111a3a' }), h('path', { d: shape.join(''), stroke: '#a5f3fc', strokeWidth: 2, fill: 'none' }))),
      h('p', { className: small, 'data-gs-snd-line': 'true' }, s.w === 'noise'
        ? __alloT('stem.gamestudio.snd_say_noise', 'Hiss is a mix of all pitches at once. A filter lets through only the pitches near your slider numbers. Good for wind, steps and crashes.')
        : fill(__alloT('stem.gamestudio.snd_say', '{a} Hz means the speaker swings {a} times each second. The sound ends at {r} times its start pitch, and the speaker swings about {n} times in all.'), { a: s.a, r: ratio, n: cyc })),
      h('p', { className: small }, __alloT('stem.gamestudio.snd_octave', 'On the chart, each line is double the one below it. Doubling the pitch is one octave. The picture beside it shows how the speaker moves: sharp corners make a sound buzzy.')),
      h('div', { className: 'space-y-2' },
        h('h4', { className: 'text-xs font-black text-indigo-950 m-0' }, __alloT('stem.gamestudio.snd_goals', 'Can you make these sounds?')),
        GS_SOUND_GOALS.map(function(g) {
          var done = !!props.done[g.id], ok = g.ok(s);
          return h('div', { key: g.id, 'data-gs-snd-goal': g.id, className: 'flex flex-wrap items-center gap-2 p-2 rounded-xl border ' + (done ? 'border-emerald-500 bg-emerald-50' : 'border-slate-400 bg-white') },
            h('span', { className: 'text-xs font-bold text-slate-900', style: { flex: '1 1 14rem' } }, (done ? '✅ ' : '') + goalText[g.id]),
            h('button', { type: 'button', style: { minHeight: 44 }, 'aria-label': __alloT('stem.gamestudio.feel_check_aria', 'Test it: {goal}').replace('{goal}', goalText[g.id]), onClick: function() { setTried(g.id); gsPlaySound(s); if (ok) props.onGoal(g.id); }, className: 'px-3 rounded-lg text-xs font-black text-white bg-indigo-700 hover:bg-indigo-800' }, __alloT('stem.gamestudio.feel_check', 'Test it')),
            tried === g.id && h('p', { role: 'status', className: 'text-xs m-0 text-slate-900', style: { flexBasis: '100%' } }, ok ? __alloT('stem.gamestudio.snd_hit', 'Yes! That is it.') : fill(__alloT('stem.gamestudio.snd_miss', 'Not yet: it goes from {a} Hz to {b} Hz ({r} times the start) in {t} seconds.'), { a: s.a, b: s.b, r: ratio, t: s.ms / 1000 })));
        }),
        h('div', { 'data-gs-snd-goal': 'blind', className: 'space-y-2 p-2 rounded-xl border ' + (props.done.blind ? 'border-emerald-500 bg-emerald-50' : 'border-slate-400 bg-white') },
          h('p', { className: 'text-xs font-bold text-slate-900 m-0' }, (props.done.blind ? '✅ ' : '') + goalText.blind),
          h('p', { className: small }, __alloT('stem.gamestudio.snd_blind_why', 'Good game sounds tell you what happened without looking. If two of yours get mixed up, make them more different.')),
          quiz ? h('div', { role: 'group', 'aria-label': __alloT('stem.gamestudio.snd_blind_q', 'Which sound was that?'), className: 'space-y-2' },
            h('p', { role: 'status', className: 'text-xs font-bold text-slate-900 m-0', 'data-gs-snd-score': quiz.right + '/' + quiz.all },
              (quiz.last ? (quiz.last.ask === quiz.last.said ? '✅ ' + fill(__alloT('stem.gamestudio.snd_right', 'Right: {name}.'), { name: names[quiz.last.ask] }) : '❌ ' + fill(__alloT('stem.gamestudio.snd_wrong', 'That was: {name}. You chose: {said}.'), { name: names[quiz.last.ask], said: names[quiz.last.said] })) + ' ' : '') +
              fill(__alloT('stem.gamestudio.snd_streak', 'In a row: {n} of 5. Which sound is playing now?'), { n: Math.min(5, quiz.run) })),
            h('div', { className: 'flex flex-wrap gap-2' }, GS_SOUND_IDS.map(function(id) { return h('button', { key: id, type: 'button', 'data-gs-snd-answer': id, onClick: function() { answer(id); }, style: { minHeight: 44 }, className: btn + 'bg-white text-slate-900 border-slate-500 hover:bg-slate-100' }, names[id]); })),
            h('div', { className: 'flex flex-wrap gap-2' },
              h('button', { type: 'button', onClick: function() { gsPlaySound(set[quiz.ask]); }, style: { minHeight: 44 }, className: btn + 'text-white bg-indigo-700 border-indigo-800 hover:bg-indigo-800' }, '🔁 ' + __alloT('stem.gamestudio.snd_again', 'Hear it again')),
              h('button', { type: 'button', onClick: function() { setQuiz(null); }, style: { minHeight: 44 }, className: btn + 'bg-white text-slate-900 border-slate-500 hover:bg-slate-100' }, __alloT('stem.gamestudio.snd_stop', 'Stop the test'))))
            : h('button', { type: 'button', 'data-gs-snd-quiz': 'true', onClick: function() { setQuiz({ ask: askNext(null), right: 0, all: 0, run: 0, last: null }); }, style: { minHeight: 44 }, className: 'px-3 rounded-lg text-xs font-black text-white bg-indigo-700 hover:bg-indigo-800' }, '🙈 ' + __alloT('stem.gamestudio.snd_quiz', 'Start the blindfold test')))),
      h('p', { className: small }, '♿ ' + __alloT('stem.gamestudio.snd_access', 'Never let a sound be the only sign. Some players cannot hear it, and some play with the sound off. That is why Play also shows every one of these moments in words.')));
  }

  // The fastest run of each level version, kept while the page is open, so you can race your own ghost.
  var _gsGhosts = {};
  // Real-Time 60fps Canvas2D Playtest Component (HiDPI + ResizeObserver + Fullscreen + Touch/Keyboard)
  function GsRealtimePlayCanvas(props) {
    var React = props.React;
    var h = React.createElement;
    var __alloT = function (k, fb) { var v; try { v = (typeof props.t === 'function') ? props.t(k, fb) : null; } catch (e) { v = null; } return (v == null || v === k || v === '') ? (fb != null ? fb : k) : v; };
    // The engine's message code in the student's words.
    var msgText = function(m) {
      if (!m) return '';
      if (m.k === 'points') return __alloT('stem.gamestudio.msg_points', '+{n} points').replace('{n}', m.n);
      if (m.k === 'key') return __alloT('stem.gamestudio.rt_key', 'You picked up a key!');
      if (m.k === 'life') return __alloT('stem.gamestudio.msg_life', '+1 life!');
      if (m.k === 'door') return __alloT('stem.gamestudio.rt_door', 'You opened the door!');
      if (m.k === 'locked') return __alloT('stem.gamestudio.msg_locked', 'Locked. You need a key.');
      if (m.k === 'portal') return __alloT('stem.gamestudio.msg_portal', 'Whoosh! Through the portal.');
      if (m.k === 'gatesOpen') return __alloT('stem.gamestudio.msg_gates_open', 'Click! The gates are open.');
      if (m.k === 'gatesShut') return __alloT('stem.gamestudio.msg_gates_shut', 'Click! The gates are shut.');
      if (m.k === 'noGates') return __alloT('stem.gamestudio.msg_switch_none', 'Click! There are no gates on this map yet.');
      if (m.k === 'blocked') return __alloT('stem.gamestudio.msg_blocked', 'A rule stops you here.');
      if (m.k === 'push') return __alloT('stem.gamestudio.msg_push', 'Pushed! Targets covered: {a} of {b}.').replace('{a}', m.on).replace('{b}', m.of);
      if (m.k === 'crateStuck') return __alloT('stem.gamestudio.msg_crate_stuck', 'The crate will not move: something is behind it.');
      if (m.k === 'flagLocked') return __alloT('stem.gamestudio.msg_flag_locked', 'The flag is locked. Cover every target with a crate first ({a} of {b}).').replace('{a}', m.on).replace('{b}', m.of);
      if (m.k === 'hurt') return m.tile === 'lava' ? __alloT('stem.gamestudio.msg_lava', 'Ouch! Lava. -1 life') : m.tile === 'spikes' ? __alloT('stem.gamestudio.msg_spikes', 'Spikes! -1 life') : m.tile === 'rule' ? __alloT('stem.gamestudio.msg_rule_hurt', 'A rule took a life! -1 life') : __alloT('stem.gamestudio.msg_enemy', 'An enemy got you! -1 life');
      if (m.k === 'dead') return __alloT('stem.gamestudio.msg_dead', 'Game over: out of lives.');
      if (m.k === 'win') return __alloT('stem.gamestudio.rt_win', 'You reached the flag in {s} seconds!').replace('{s}', m.s);
      return '';
    };
    var NO_KEYS = function() { return { left: false, right: false, up: false, down: false, jump: false }; };
    var makeState = function() { return GS_REALTIME.createState(props.tiles, props.gridW, props.gridH, Object.assign({}, props.opts, { feel: props.feel })); };
    var hudOf = function(st) {
      return { score: st.score, lives: st.lives, keys: st.keys, time: st.time, vx: st.vx, vy: st.vy, won: st.won, dead: st.dead, msg: st.msg, gates: st.gates, open: st.gateOpen, on: GS_REALTIME.covered(st), of: st.S.puzzle ? st.targets.length : 0, rule: st.lastRule, fired: st.lastRule ? st.fired[st.lastRule] : 0, hurts: st.hurts,
        // A line stays up long enough to read it: two seconds, and a little more for every letter.
        said: st.said && st.time - st.saidAt < 2 + 0.07 * st.said.reduce(function(n, q) { return n + q.text.length; }, 0) ? st.said : null };
    };
    var canvasRef = React.useRef(null);
    var stageRef = React.useRef(null);
    var inputRef = React.useRef(NO_KEYS());
    var stateRef = React.useRef(null);
    if (!stateRef.current) stateRef.current = makeState();
    var propsRef = React.useRef(props); propsRef.current = props;
    var _hud = React.useState(function() { return hudOf(stateRef.current); });
    var hud = _hud[0], setHud = _hud[1];
    var _fs = React.useState(false);
    var isFs = _fs[0], setIsFs = _fs[1];
    // ready (nothing moves yet), playing, paused, over
    var _phase = React.useState('ready');
    var phase = _phase[0], setPhaseState = _phase[1];
    var phaseRef = React.useRef('ready');
    var setPhase = function(p) { phaseRef.current = p; setPhaseState(p); };
    var _speed = React.useState(1);
    var speed = _speed[0], setSpeed = _speed[1];
    var speedRef = React.useRef(1); speedRef.current = speed;
    var _best = React.useState(null);
    var best = _best[0], setBest = _best[1];
    var runRef = React.useRef({ path: [], tick: 0, saidMsg: 0, jumps: 0, said: 0, fair: true });

    var resetSim = function(play) {
      stateRef.current = makeState();
      inputRef.current = NO_KEYS();
      runRef.current = { path: [], tick: 0, saidMsg: 0, jumps: 0, said: 0, fair: speedRef.current === 1 };
      setHud(hudOf(stateRef.current));
      setPhase(play ? 'playing' : 'ready');
      setBest(null);
      if (play && stageRef.current && stageRef.current.focus) stageRef.current.focus();
    };
    // Another level, another version of it, or other rules: start fresh.
    var firstRef = React.useRef(true);
    React.useEffect(function() {
      if (firstRef.current) { firstRef.current = false; return; }
      resetSim(false);
    }, [props.sig]);
    // A new game feel works at once, in the middle of a run too, but that run no longer counts as a record.
    var feelKey = JSON.stringify(props.feel);
    React.useEffect(function() {
      var st = stateRef.current;
      if (JSON.stringify(st.feel) === feelKey) return;
      st.feel = GS_REALTIME.cleanFeel(props.feel);
      if (st.time > 0) runRef.current.fair = false;
    }, [feelKey]);

    var ghostKey = props.sig + feelKey;
    var finish = function(st) {
      var run = runRef.current, old = _gsGhosts[ghostKey], isBest = false;
      setPhase('over');
      if (st.won) {
        if (run.fair && (!old || st.time < old.time)) {
          isBest = true;
          var keys = Object.keys(_gsGhosts);
          if (!old && keys.length >= 12) delete _gsGhosts[keys[0]];
          _gsGhosts[ghostKey] = { time: st.time, path: run.path };
        }
        if (propsRef.current.sounds && propsRef.current.sounds.on) gsPlaySound(propsRef.current.sounds.set.win);
        if (propsRef.current.onWin) propsRef.current.onWin();
      }
      setBest({ isBest: isBest, fair: run.fair, old: old ? old.time : null });
    };
    var finishRef = React.useRef(finish); finishRef.current = finish;
    var start = function() {
      if (!stateRef.current.hasPlayer) return;
      if (phaseRef.current === 'over') { resetSim(true); return; }
      if (phaseRef.current === 'ready') runRef.current.fair = speedRef.current === 1;
      setPhase('playing');
      if (stageRef.current && stageRef.current.focus) stageRef.current.focus();
    };
    var pause = function() { if (phaseRef.current === 'playing') { inputRef.current = NO_KEYS(); setPhase('paused'); } };

    React.useEffect(function() {
      var onFsChange = function() {
        var active = !!(typeof document !== 'undefined' && document.fullscreenElement && stageRef.current && document.fullscreenElement === stageRef.current);
        setIsFs(active);
      };
      var onHide = function() { if (document.hidden) pause(); };
      if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
        document.addEventListener('fullscreenchange', onFsChange);
        document.addEventListener('visibilitychange', onHide);
        return function() { document.removeEventListener('fullscreenchange', onFsChange); document.removeEventListener('visibilitychange', onHide); };
      }
      return undefined;
    }, []);

    React.useEffect(function() {
      var canvas = canvasRef.current;
      if (!canvas || typeof canvas.getContext !== 'function') return undefined;
      var c2 = null;
      try { c2 = canvas.getContext('2d'); } catch (e) { return undefined; }
      if (!c2) return undefined;

      var running = true;
      var rafId = 0;
      var lastTs = 0;
      var hudTick = 0;
      // Everything that stands still is painted once and copied, so a big map stays smooth on a slow computer.
      var layer = document.createElement('canvas'), layerCtx = null, layerId = '', ratio = 1;
      try { layerCtx = layer.getContext('2d'); } catch (e) { layerCtx = null; }

      function syncCanvas() {
        var rect = typeof canvas.getBoundingClientRect === 'function' ? canvas.getBoundingClientRect() : null;
        var cssW = rect && rect.width > 20 ? Math.round(rect.width) : 640;
        var cssH = rect && rect.height > 20 ? Math.round(rect.height) : Math.round(cssW * (props.gridH / Math.max(1, props.gridW)));
        ratio = Math.min(Math.max((typeof window !== 'undefined' && window.devicePixelRatio) || 1, 1), 2.5);
        var bw = Math.round(cssW * ratio), bh = Math.round(cssH * ratio);
        if (canvas.width !== bw || canvas.height !== bh) {
          canvas.width = bw;
          canvas.height = bh;
        }
        if (typeof c2.setTransform === 'function') c2.setTransform(ratio, 0, 0, ratio, 0, 0);
        return [cssW, cssH];
      }

      var looks = props.looks || {};
      function drawLook(g, px, x, y, w, hh) {
        var pw = w / 16, ph = hh / 16;
        Object.keys(px).forEach(function(pk) { var pp = pk.split(','); g.fillStyle = px[pk]; g.fillRect(x + Number(pp[0]) * pw, y + Number(pp[1]) * ph, pw + 0.4, ph + 0.4); });
      }
      var hasLook = function(id) { return looks[id] && Object.keys(looks[id]).length > 0; };
      var PIECES = { door: 1, key: 1, coin: 1, gem: 1, flag: 1, spikes: 1, heart: 1, portal: 1, npc: 1, treasure: 1, crate: 1, target: 1, lava: 1 };
      function drawTile(g, st, tid, tx, ty, cw, ch, under) {
        var info = TILE_MAP[tid], x = tx * cw, y = ty * ch;
        // An open gate is just its two posts, so it does not look shut.
        if (tid === 'gate' && st.gateOpen) {
          g.fillStyle = '#fb923c';
          g.fillRect(x, y, cw * 0.16, ch); g.fillRect(x + 0.84 * cw, y, cw * 0.16, ch);
          return;
        }
        if (PIECES[tid]) {
          // A piece sits on the floor around it, not on a colored block that looks solid.
          var solid = tid === 'lava' || tid === 'crate' || tid === 'door' || tid === 'target';
          var floor = solid ? info.color : under ? TILE_MAP[under].color : null;
          if (floor) { g.fillStyle = floor; g.fillRect(x, y, cw + 0.5, ch + 0.5); }
          if (hasLook(tid)) { drawLook(g, looks[tid], x, y, cw, ch); return; }
          var size = Math.floor(Math.min(cw, ch) * 0.66);
          g.font = size + 'px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';
          g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffffff';
          if (typeof g.fillText === 'function') g.fillText(info.emoji, x + cw / 2, y + ch / 2 + size * 0.06);
          return;
        }
        // Canvas cannot read a CSS variable, which left platforms drawn in the color of the tile before them.
        g.fillStyle = tid === 'platform' ? '#94a3b8' : (info && info.color) || '#475569';
        g.fillRect(x, y, cw + 0.5, ch + 0.5);
        if (tid === 'gate') {
          g.fillStyle = '#fdba74';
          for (var gb = 0; gb < 3; gb++) g.fillRect((tx + 0.12 + gb * 0.3) * cw, y, cw * 0.14, ch);
        }
        if (tid === 'switch') {
          g.fillStyle = st.gateOpen ? '#166534' : '#991b1b';
          g.beginPath(); g.arc((tx + 0.5) * cw, (ty + 0.5) * ch, Math.min(cw, ch) * 0.3, 0, Math.PI * 2); g.fill();
        }
        if (tid === 'wall' || tid === 'platform' || tid === 'ice') {
          g.fillStyle = 'rgba(255,255,255,0.22)';
          g.fillRect(x, y, cw, Math.max(2, ch * 0.14));
        }
      }
      function paintStill(g, st, w, hPx, moving) {
        var cw = w / st.gridW, ch = hPx / st.gridH;
        // Sky / arena backdrop
        if (typeof g.createLinearGradient === 'function') {
          var bg = g.createLinearGradient(0, 0, 0, hPx);
          bg.addColorStop(0, st.gravity ? '#0b1936' : '#0f172a');
          bg.addColorStop(1, st.gravity ? '#1e3a5f' : '#020617');
          g.fillStyle = bg;
        } else {
          g.fillStyle = '#0f172a';
        }
        g.fillRect(0, 0, w, hPx);
        for (var ty = 0; ty < st.gridH; ty++) {
          for (var tx = 0; tx < st.gridW; tx++) {
            var k = tx + ',' + ty, tid = st.tiles[k] || 'empty', under = st.under[k];
            if (moving[k]) tid = st.targets.indexOf(k) >= 0 ? 'target' : under || 'empty';
            if (tid === 'empty') continue;
            drawTile(g, st, tid, tx, ty, cw, ch, under);
          }
        }
      }

      function drawFrame(st, w, hPx) {
        var cw = w / st.gridW;
        var ch = hPx / st.gridH;
        // Tiles that were just pushed are drawn on their way to the new square.
        var moving = {}, movingN = 0;
        Object.keys(st.slides).forEach(function(k) { if (st.time - st.slides[k].t < 0.12) { moving[k] = 1; movingN++; } else delete st.slides[k]; });
        var id = [st.rev, movingN, w, hPx, ratio, st.gravity ? 1 : 0].join(':');
        if (layerCtx) {
          if (id !== layerId || layer.gsState !== st) {
            layer.width = Math.max(1, Math.round(w * ratio)); layer.height = Math.max(1, Math.round(hPx * ratio));
            if (typeof layerCtx.setTransform === 'function') layerCtx.setTransform(ratio, 0, 0, ratio, 0, 0);
            paintStill(layerCtx, st, w, hPx, moving);
            layerId = id; layer.gsState = st;
          }
          if (typeof c2.drawImage === 'function') c2.drawImage(layer, 0, 0, w, hPx);
        } else paintStill(c2, st, w, hPx, moving);
        Object.keys(moving).forEach(function(k) {
          var p = k.split(','), s = st.slides[k], left = 1 - (st.time - s.t) / 0.12;
          drawTile(c2, st, st.tiles[k] || 'crate', Number(p[0]) - s.dx * left, Number(p[1]) - s.dy * left, cw, ch, null);
        });

        // Parabolic jump / velocity arc trail
        if (st.trail.length > 1) {
          c2.strokeStyle = 'rgba(167,139,250,0.65)';
          c2.lineWidth = 2.4;
          c2.beginPath();
          for (var ti = 0; ti < st.trail.length; ti++) {
            var px = st.trail[ti].x * cw, py = st.trail[ti].y * ch;
            if (ti === 0) c2.moveTo(px, py); else c2.lineTo(px, py);
          }
          c2.stroke();
        }

        // Your best run, as an outline
        var ghost = _gsGhosts[ghostKey];
        if (ghost && ghost.path.length > 1 && st.time > 0 && !st.won) {
          var gi = st.time * 10, a = Math.floor(gi), f = gi - a, p0 = ghost.path[Math.min(a, ghost.path.length - 1)], p1 = ghost.path[Math.min(a + 1, ghost.path.length - 1)];
          c2.strokeStyle = '#fde047'; c2.lineWidth = 2;
          if (typeof c2.setLineDash === 'function') c2.setLineDash([4, 3]);
          var jump = Math.abs(p1[0] - p0[0]) + Math.abs(p1[1] - p0[1]) > 3; // through a portal, not across the map
          c2.strokeRect((jump ? p1[0] : p0[0] + (p1[0] - p0[0]) * f) * cw, (jump ? p1[1] : p0[1] + (p1[1] - p0[1]) * f) * ch, st.w * cw, st.h * ch);
          if (typeof c2.setLineDash === 'function') c2.setLineDash([]);
        }

        // Enemies
        for (var ei = 0; ei < st.enemies.length; ei++) {
          var en = st.enemies[ei];
          if (hasLook('enemy')) { drawLook(c2, looks.enemy, en.x * cw, en.y * ch, en.w * cw, en.h * ch); continue; }
          c2.fillStyle = '#f43f5e';
          c2.fillRect(en.x * cw, en.y * ch, en.w * cw, en.h * ch);
          c2.fillStyle = '#ffffff';
          var look = en.dir === 'left' ? -0.08 : en.dir === 'right' ? 0.08 : 0;
          c2.fillRect((en.x + 0.14 + look) * cw, (en.y + 0.2) * ch, cw * 0.14, ch * 0.14);
          c2.fillRect((en.x + 0.4 + look) * cw, (en.y + 0.2) * ch, cw * 0.14, ch * 0.14);
        }

        // Player sprite (custom 16x16 pixel art if drawn, else crisp vector character)
        var flash = st.hurtTimer > 0 && (Math.floor(st.time * 8) % 2 === 0);
        if (st.hasPlayer) {
          if (typeof c2.globalAlpha === 'number') c2.globalAlpha = flash ? 0.45 : 1;
          if (hasLook('player')) {
            drawLook(c2, looks.player, st.x * cw, st.y * ch, st.w * cw, st.h * ch);
          } else {
            c2.fillStyle = '#a78bfa';
            c2.fillRect(st.x * cw, st.y * ch, st.w * cw, st.h * ch);
            c2.strokeStyle = '#ede9fe';
            c2.lineWidth = 2;
            c2.strokeRect(st.x * cw, st.y * ch, st.w * cw, st.h * ch);
            var eyeX = st.facing > 0 ? st.x + st.w * 0.62 : st.x + st.w * 0.22;
            c2.fillStyle = '#0f172a';
            c2.fillRect(eyeX * cw, (st.y + st.h * 0.24) * ch, cw * 0.12, ch * 0.14);
          }
          if (typeof c2.globalAlpha === 'number') c2.globalAlpha = 1;
        }
      }

      function loop(ts) {
        if (!running) return;
        var dt = lastTs ? Math.min(0.1, Math.max(0, (ts - lastTs) / 1000)) : GS_REALTIME.FIXED_DT;
        lastTs = ts;
        var st = stateRef.current, run = runRef.current;
        if (st && !(typeof document !== 'undefined' && document.hidden)) {
          if (phaseRef.current === 'playing') {
            GS_REALTIME.advanceAccumulator(st, inputRef.current, dt * speedRef.current);
            while (run.tick <= st.time * 10 && run.path.length < 1800) { run.path.push([Math.round(st.x * 100) / 100, Math.round(st.y * 100) / 100]); run.tick++; }
            var snd = null;
            if (st.jumpNo !== run.jumps) { run.jumps = st.jumpNo; snd = 'jump'; }
            if (st.saidNo !== run.said) { run.said = st.saidNo; snd = 'talk'; }
            if (st.msgNo !== run.saidMsg) { run.saidMsg = st.msgNo; snd = gsSoundOfMsg(st.msg) || snd; }
            if (snd && !st.won && propsRef.current.sounds && propsRef.current.sounds.on) gsPlaySound(propsRef.current.sounds.set[snd]);
            hudTick++;
            if (hudTick % 6 === 0 || st.won || st.dead) setHud(hudOf(st));
            if (st.won || st.dead) finishRef.current(st);
          }
          var dims = syncCanvas();
          drawFrame(st, dims[0], dims[1]);
        }
        if (typeof requestAnimationFrame === 'function') rafId = requestAnimationFrame(loop);
      }

      var ro = null;
      if (typeof ResizeObserver === 'function') {
        ro = new ResizeObserver(function() {
          var st = stateRef.current;
          if (st) { var d = syncCanvas(); drawFrame(st, d[0], d[1]); }
        });
        ro.observe(canvas);
      }
      if (typeof requestAnimationFrame === 'function') rafId = requestAnimationFrame(loop);
      return function() {
        running = false;
        if (ro) ro.disconnect();
        if (rafId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId);
      };
    }, [props.gridW, props.gridH, props.looks, ghostKey]);

    var fieldOf = function(key) {
      var k = String(key || '').toLowerCase();
      return k === 'arrowleft' || k === 'a' ? 'left' : k === 'arrowright' || k === 'd' ? 'right' : k === 'arrowup' || k === 'w' ? 'up' : k === 'arrowdown' || k === 's' ? 'down' : k === ' ' || k === 'spacebar' ? 'jump' : null;
    };

    var toggleFs = function() {
      var el = stageRef.current;
      if (!el) return;
      if (typeof document !== 'undefined' && document.fullscreenElement) {
        if (typeof document.exitFullscreen === 'function') document.exitFullscreen().catch(function() {});
        setIsFs(false);
      } else if (typeof el.requestFullscreen === 'function') {
        el.requestFullscreen().then(function() { setIsFs(true); }).catch(function() { setIsFs(function(v) { return !v; }); });
      } else {
        setIsFs(function(v) { return !v; });
      }
    };

    var holdBtn = function(label, field, glyph) {
      return h('button', {
        type: 'button',
        'aria-label': label,
        onPointerDown: function(e) { e.preventDefault(); if (phaseRef.current !== 'playing' && phaseRef.current !== 'over') start(); inputRef.current[field] = true; },
        onPointerUp: function() { inputRef.current[field] = false; },
        onPointerLeave: function() { inputRef.current[field] = false; },
        onPointerCancel: function() { inputRef.current[field] = false; },
        style: { minWidth: 56, minHeight: 48, touchAction: 'none' },
        className: 'rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-black text-base px-4 py-2 select-none border border-slate-600'
      }, glyph);
    };
    var pill = function(cls, text, key) { return h('span', { key: key, className: 'px-2 py-1 rounded-full bg-slate-800 ' + cls }, text); };
    var ctl = 'px-3 py-1.5 rounded-xl text-xs font-black border ';
    var over = phase === 'over', noPlayer = !stateRef.current.hasPlayer;
    var status = noPlayer ? __alloT('stem.gamestudio.msg_no_player', 'Place a Player tile on the map first. That is where the game starts.')
      : phase === 'paused' ? __alloT('stem.gamestudio.rt_paused', 'Paused. Press P or the Go on button.')
      : msgText(hud.msg) || (phase === 'ready' ? __alloT('stem.gamestudio.rt_ready', 'Nothing moves until you press Start or a direction key.') : __alloT('stem.gamestudio.rt_hint', 'Move with the arrows or W, A, S, D. In side view, jump with Space.'));
    var secs = function(n) { return n.toFixed(1); };

    return h('div', {
      ref: stageRef,
      'data-gs-realtime-stage': 'true',
      'data-gs-rt-phase': phase,
      tabIndex: 0,
      role: 'application',
      'aria-labelledby': 'gs-realtime-stage-title',
      onKeyDown: function(e) {
        if (e.key === 'Escape' && isFs) setIsFs(false);
        // Keys on a button or a menu belong to that control.
        if (e.target !== e.currentTarget || e.ctrlKey || e.metaKey || e.altKey) return;
        var field = fieldOf(e.key);
        if (field) {
          e.preventDefault();
          if (phaseRef.current === 'ready' || phaseRef.current === 'paused') start();
          inputRef.current[field] = true;
        } else if ((e.key === 'p' || e.key === 'P') && !e.repeat) { if (phaseRef.current === 'playing') pause(); else if (phaseRef.current === 'paused') start(); }
        else if (e.key === 'Enter' && !e.repeat) { e.preventDefault(); if (phaseRef.current === 'over' && hud.won && props.onNext) props.onNext(); else if (phaseRef.current !== 'playing') start(); }
      },
      onKeyUp: function(e) { var field = fieldOf(e.key); if (field) inputRef.current[field] = false; },
      onBlur: function(e) { inputRef.current = NO_KEYS(); if (!(e.relatedTarget && e.currentTarget.contains(e.relatedTarget))) pause(); },
      className: 'rounded-2xl border-2 border-emerald-500 bg-slate-950 p-3 space-y-2.5 outline-none focus:ring-4 focus:ring-emerald-400',
      style: isFs ? { position: 'fixed', inset: 0, zIndex: 9999, overflow: 'auto', borderRadius: 0 } : undefined
    },
      h('div', { className: 'flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-100' },
        h('div', { className: 'flex flex-wrap items-center gap-2' },
          h('span', { id: 'gs-realtime-stage-title', className: 'px-2.5 py-1 rounded-full bg-emerald-800 text-emerald-100 font-black' }, __alloT('stem.gamestudio.rt_title', 'Real time: 60 small steps every second')),
          pill('text-amber-300', __alloT('stem.gamestudio.rt_score', 'Score: {n}').replace('{n}', hud.score)),
          pill('text-rose-300', __alloT('stem.gamestudio.rt_lives', 'Lives: {n}').replace('{n}', hud.lives)),
          pill('text-slate-100', __alloT('stem.gamestudio.rt_time', 'Time: {n} s').replace('{n}', secs(hud.time))),
          hud.keys > 0 && pill('text-yellow-300', '🔑 ×' + hud.keys),
          hud.gates > 0 && pill(hud.open ? 'text-emerald-200' : 'text-orange-200', '🚧 ' + (hud.open ? __alloT('stem.gamestudio.hud_gates_open', 'Gates open') : __alloT('stem.gamestudio.hud_gates_shut', 'Gates shut'))),
          hud.of > 0 && pill(hud.on >= hud.of ? 'text-emerald-200' : 'text-violet-200', '🎯 ' + __alloT('stem.gamestudio.hud_targets', 'Targets {a}/{b}').replace('{a}', hud.on).replace('{b}', hud.of)),
          hud.rule && props.ruleName && pill('text-amber-200', '⚡ ' + __alloT('stem.gamestudio.msg_rule_fired', 'Rule {n} fired').replace('{n}', props.ruleName(hud.rule)) + (hud.fired > 1 ? ' ×' + hud.fired : '')),
          pill('text-sky-300 font-mono', 'v=(' + hud.vx.toFixed(1) + ', ' + hud.vy.toFixed(1) + ')')
        ),
        h('div', { className: 'flex flex-wrap items-center gap-2' },
          !over && !noPlayer && h('button', {
            type: 'button',
            'data-gs-rt-go': 'true',
            onClick: function() { if (phase === 'playing') pause(); else start(); },
            style: { minHeight: 44, minWidth: 84 },
            className: ctl + 'bg-green-700 hover:bg-green-800 text-white border-green-500'
          }, phase === 'playing' ? '⏸ ' + __alloT('stem.gamestudio.rt_pause', 'Pause') : phase === 'paused' ? '▶ ' + __alloT('stem.gamestudio.rt_go_on', 'Go on') : '▶ ' + __alloT('stem.gamestudio.rt_start', 'Start')),
          h('label', { className: 'inline-flex items-center gap-1.5', style: { minHeight: 44 } }, __alloT('stem.gamestudio.rt_speed', 'Speed'),
            h('select', { value: String(speed), 'data-gs-rt-speed': 'true', onChange: function(e) { var v = Number(e.target.value); setSpeed(v); if (v !== 1 && stateRef.current.time > 0) runRef.current.fair = false; }, style: { minHeight: 44 }, className: 'rounded-xl bg-slate-800 text-white text-xs font-black border border-slate-500 px-2' },
              [[1, '100%'], [0.75, '75%'], [0.5, '50%'], [0.25, '25%']].map(function(o) { return h('option', { key: o[0], value: String(o[0]) }, o[1]); }))),
          h('button', {
            type: 'button',
            'data-gs-rt-restart': 'true',
            onClick: function() { resetSim(false); if (stageRef.current && stageRef.current.focus) stageRef.current.focus(); },
            style: { minHeight: 44 },
            className: ctl + 'bg-blue-700 hover:bg-blue-600 text-white border-blue-500'
          }, __alloT('stem.gamestudio.rt_restart_v2', 'Restart')),
          h('button', {
            type: 'button',
            'data-gs-rt-fullscreen': 'true',
            'aria-pressed': isFs,
            onClick: toggleFs,
            style: { minHeight: 44 },
            className: ctl + 'bg-slate-800 hover:bg-slate-700 text-white border-slate-500'
          }, isFs ? __alloT('stem.gamestudio.rt_fs_exit', 'Exit Fullscreen') : __alloT('stem.gamestudio.rt_fs', 'Fullscreen Playtest'))
        )
      ),
      h('div', { role: 'status', className: 'text-xs font-bold text-center px-2 py-1 rounded-lg bg-slate-900 text-emerald-200 border border-slate-700' }, status),
      h('div', { role: 'status', 'aria-live': 'polite', 'data-gs-said': hud.said ? 'true' : 'false', className: hud.said ? 'rounded-xl border-2 border-indigo-300 bg-white text-slate-900 p-2.5 text-sm font-bold' : 'sr-only' }, hud.said ? props.saidLines(hud.said) : ''),
      over && h('div', { 'data-gs-rt-result': 'true', className: 'rounded-xl border-2 p-3 space-y-2 text-sm text-white bg-slate-900 ' + (hud.won ? 'border-emerald-400' : 'border-rose-400') },
        h('p', { className: 'm-0 font-black' }, (hud.won ? '🏆 ' : '💀 ') + msgText(hud.msg) + ' ' + __alloT('stem.gamestudio.rt_result', 'Score {s}, lives lost {l}.').replace('{s}', hud.score).replace('{l}', hud.hurts)),
        hud.won && best && h('p', { className: 'm-0 text-xs text-slate-100' }, !best.fair ? __alloT('stem.gamestudio.rt_not_record', 'Slower speeds and changes in the middle of a run do not count as a record.')
          : best.isBest ? (best.old != null ? __alloT('stem.gamestudio.rt_new_best', 'New best time! You were {n} s faster than before.').replace('{n}', secs(best.old - hud.time)) : __alloT('stem.gamestudio.rt_first_best', 'That is your time to beat. Play again and race the yellow outline: it is this run.'))
          : __alloT('stem.gamestudio.rt_best_was', 'Your best time is still {n} s. The yellow outline is that run.').replace('{n}', secs(best.old))),
        h('div', { className: 'flex flex-wrap gap-2' },
          hud.won && props.onNext && h('button', { type: 'button', 'data-gs-rt-next': 'true', onClick: props.onNext, style: { minHeight: 44 }, className: ctl + 'bg-green-700 hover:bg-green-800 text-white border-green-500' }, '▶ ' + __alloT('stem.gamestudio.next_level', 'Next: {level} (Enter)').replace('{level}', props.nextName)),
          h('button', { type: 'button', 'data-gs-rt-again': 'true', onClick: function() { resetSim(true); }, style: { minHeight: 44 }, className: ctl + 'bg-blue-700 hover:bg-blue-600 text-white border-blue-500' }, __alloT('stem.gamestudio.play_again_2', '🔄 Play Again')))),
      h('canvas', {
        ref: canvasRef,
        'data-gs-realtime-canvas': 'true',
        style: { width: '100%', aspectRatio: props.gridW + ' / ' + props.gridH, maxHeight: isFs ? '76vh' : '440px', display: 'block', borderRadius: '10px', background: '#0f172a' }
      }),
      h('div', { className: 'flex flex-wrap justify-center gap-2 pt-1' },
        holdBtn(__alloT('stem.gamestudio.aria_move_left', 'Move left'), 'left', '\u25C0 ' + __alloT('stem.gamestudio.rt_left', 'Left')),
        holdBtn(__alloT('stem.gamestudio.aria_move_right', 'Move right'), 'right', __alloT('stem.gamestudio.rt_right', 'Right') + ' \u25B6'),
        props.gravity
          ? holdBtn(__alloT('stem.gamestudio.rt_jump_aria', 'Jump (hold for higher arc)'), 'jump', '\u2B06 ' + __alloT('stem.gamestudio.jump', 'Jump'))
          : h(React.Fragment, null, holdBtn(__alloT('stem.gamestudio.aria_move_up', 'Move up'), 'up', '\u25B2 ' + __alloT('stem.gamestudio.rt_up', 'Up')), holdBtn(__alloT('stem.gamestudio.aria_move_down', 'Move down'), 'down', '\u25BC ' + __alloT('stem.gamestudio.rt_down', 'Down')))
      )
    );
  }

  // ============================================================
  // GAME FEEL LAB: pick how a jump should feel, see the physics, play it
  // ============================================================
  var GS_FEELS = [
    { id: 'studio', feel: { jump: 2.835, rise: 0.45, run: 6.6, coyote: 0.11, cut: true } },
    { id: 'moon', feel: { jump: 4, rise: 0.9, run: 4.5, coyote: 0.11, cut: true } },
    { id: 'quick', feel: { jump: 3, rise: 0.32, run: 8, coyote: 0.08, cut: true } },
    { id: 'heavy', feel: { jump: 1.75, rise: 0.3, run: 5, coyote: 0.04, cut: false } }
  ];
  var GS_FEEL_GOALS = [
    { id: 'float', ok: function(m) { return m.air >= 1.4; } },
    { id: 'gap3', ok: function(m) { return m.gap === 3; } },
    { id: 'climb', ok: function(m) { return m.up >= 4 && m.air < 1; } }
  ];
  function GsFeelLab(props) {
    var React = props.React, h = React.createElement, __alloT = props.t, feel = props.feel, m = GS_REALTIME.measureFeel(feel);
    var _tried = React.useState(null), tried = _tried[0], setTried = _tried[1];
    var n1 = function(v) { return String(Math.round(v * 10) / 10); }, n2 = function(v) { return String(Math.round(v * 100) / 100); };
    var set = function(k, v) { var o = Object.assign({}, feel); o[k] = v; setTried(null); props.onFeel(GS_REALTIME.cleanFeel(o)); };
    var names = { studio: __alloT('stem.gamestudio.feel_studio', 'Studio'), moon: __alloT('stem.gamestudio.feel_moon', 'Moon'), quick: __alloT('stem.gamestudio.feel_quick', 'Quick'), heavy: __alloT('stem.gamestudio.feel_heavy', 'Heavy') };
    var slider = function(k, step, label, shown, note) {
      var id = 'gs-feel-' + k, r = GS_REALTIME.FEEL_RANGE[k];
      return h('div', { key: k },
        h('label', { htmlFor: id, className: 'block text-[0.75rem] font-bold text-slate-900' }, label),
        h('input', { id: id, type: 'range', min: r[0], max: r[1], step: step, value: feel[k], 'aria-valuetext': shown, 'aria-describedby': note ? id + '-n' : undefined, className: 'w-full', onChange: function(e) { set(k, parseFloat(e.target.value)); } }),
        note && h('p', { id: id + '-n', className: 'text-[0.75rem] text-slate-700 m-0' }, note));
    };
    var fill = function(s, v) { return s.replace('{n}', v); };
    var run = slider('run', 0.2, fill(__alloT('stem.gamestudio.feel_run', 'Run speed: {n} squares each second'), n1(feel.run)), fill(__alloT('stem.gamestudio.feel_run', 'Run speed: {n} squares each second'), n1(feel.run)));
    if (!props.gravity) {
      return h('section', { className: 'gs-panel p-4 rounded-2xl bg-white border-2 border-emerald-500 space-y-2', 'aria-labelledby': 'gs-feel-title', 'data-gs-feel': 'flat' },
        h('h3', { id: 'gs-feel-title', className: 'text-sm font-black text-emerald-950 m-0' }, '🎚️ ' + __alloT('stem.gamestudio.feel_title', 'Game feel lab')), run,
        h('p', { className: 'text-xs text-slate-800 m-0' }, __alloT('stem.gamestudio.feel_flat', 'This level is seen from above, so there is no jump. Set the Type to Platformer to try the jump lab.')));
    }
    // The drawing: 1 square of the game is U pixels. A dot every tenth of a second, so close dots mean slow.
    var U = 26, W = Math.max(9, Math.min(26, Math.ceil(m.far) + 3)), H = Math.ceil(m.peak) + 2, gy = (H - 0.5) * U, X0 = 1.2 * U;
    var P = function(p) { return [X0 + p[0] * U, gy - p[1] * U]; };
    var pts = m.points.filter(function(p) { return X0 + p[0] * U < W * U; });
    var path = pts.map(function(p, i) { var q = P(p); return (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join('');
    var dots = m.points.filter(function(p, i) { return i % 6 === 0; });
    var lines = [];
    for (var gx = 0; gx <= W; gx++) lines.push('M' + gx * U + ' 0V' + gy);
    for (var gl = 0; gl < H; gl++) lines.push('M0 ' + (gy - gl * U) + 'H' + W * U);
    var goalText = {
      float: __alloT('stem.gamestudio.feel_goal_float', 'Moon walk: stay in the air for 1.4 seconds or longer.'),
      gap3: __alloT('stem.gamestudio.feel_goal_gap3', 'Just right: clear a gap of 3 squares, but not 4.'),
      climb: __alloT('stem.gamestudio.feel_goal_climb', 'Spring shoes: climb a step of 4 squares and be back down in less than 1 second.')
    };
    var fact = function(label, v, id) { return h('div', { key: id, 'data-gs-feel-fact': id, className: 'p-2 rounded-xl border border-emerald-400 bg-emerald-50' }, h('div', { className: 'text-base font-black text-emerald-950' }, v), h('div', { className: 'text-[0.75rem] text-slate-900' }, label)); };
    var cell = 'px-2 py-1 border border-slate-300 text-left';
    var speedAt = function(t) { return Math.max(-18, m.v - m.g * t); };
    return h('section', { className: 'gs-panel p-4 rounded-2xl bg-white border-2 border-emerald-500 space-y-3', 'aria-labelledby': 'gs-feel-title', 'data-gs-feel': 'jump' },
      h('h3', { id: 'gs-feel-title', className: 'text-sm font-black text-emerald-950 m-0' }, '🎚️ ' + __alloT('stem.gamestudio.feel_title', 'Game feel lab')),
      h('p', { className: 'text-xs text-slate-900 m-0' }, __alloT('stem.gamestudio.feel_intro', 'How should a jump feel? Pick how high it goes and how long it takes to reach the top. The studio works out the physics, and you can play it right away. Every side-view level uses it, and it is saved with your game.')),
      h('div', { role: 'group', 'aria-label': __alloT('stem.gamestudio.feel_presets', 'Start from a feel'), className: 'flex flex-wrap gap-2' },
        GS_FEELS.map(function(p) {
          var on = JSON.stringify(GS_REALTIME.cleanFeel(p.feel)) === JSON.stringify(feel);
          return h('button', { key: p.id, type: 'button', 'aria-pressed': on ? 'true' : 'false', onClick: function() { setTried(null); props.onFeel(GS_REALTIME.cleanFeel(p.feel)); }, style: { minHeight: 44 },
            className: 'px-3 rounded-lg text-xs font-bold border ' + (on ? 'bg-emerald-700 text-white border-emerald-800' : 'bg-white text-emerald-950 border-emerald-600 hover:bg-emerald-50') }, names[p.id]);
        })),
      h('div', { className: 'grid grid-cols-1 sm:grid-cols-2 gap-3' },
        slider('jump', 0.05, fill(__alloT('stem.gamestudio.feel_jump', 'Jump height: {n} squares'), n2(feel.jump)), fill(__alloT('stem.gamestudio.feel_jump', 'Jump height: {n} squares'), n2(feel.jump))),
        slider('rise', 0.01, fill(__alloT('stem.gamestudio.feel_rise', 'Time to the top: {n} seconds'), n2(feel.rise)), fill(__alloT('stem.gamestudio.feel_rise', 'Time to the top: {n} seconds'), n2(feel.rise))),
        run,
        slider('coyote', 0.01, fill(__alloT('stem.gamestudio.feel_coyote', 'Late jump: {n} seconds'), n2(feel.coyote)), fill(__alloT('stem.gamestudio.feel_coyote', 'Late jump: {n} seconds'), n2(feel.coyote)), __alloT('stem.gamestudio.feel_coyote_note', 'How long after running off an edge you can still jump. Players never see it, but without it a game feels unfair. Designers call it coyote time.'))),
      h('label', { className: 'flex items-center gap-2 text-xs font-bold text-slate-900', style: { minHeight: 44 } },
        h('input', { type: 'checkbox', checked: feel.cut, onChange: function(e) { set('cut', e.target.checked); }, style: { width: 20, height: 20 } }), __alloT('stem.gamestudio.feel_cut', 'A short tap makes a lower jump')),
      h('div', { style: { overflowX: 'auto' } },
        h('svg', { viewBox: '0 0 ' + W * U + ' ' + H * U, role: 'img', style: { width: '100%', minWidth: 260, maxWidth: W * 40, display: 'block' },
          'aria-label': __alloT('stem.gamestudio.feel_pic', 'The path of one running jump. It goes {h} squares up and {d} squares along, and lasts {t} seconds.').replace('{h}', n1(m.peak)).replace('{d}', n1(m.far)).replace('{t}', n2(m.air)) },
          h('rect', { x: 0, y: 0, width: W * U, height: H * U, rx: 8, fill: '#0b1936' }),
          h('path', { d: lines.join(''), stroke: '#33507d', strokeWidth: 1, fill: 'none' }),
          h('rect', { x: 0, y: gy, width: W * U, height: U / 2, fill: '#94a3b8' }),
          h('path', { d: path, stroke: '#c4b5fd', strokeWidth: 2.5, fill: 'none' }),
          dots.map(function(p, i) { var q = P(p); return q[0] < W * U ? h('circle', { key: i, cx: q[0], cy: q[1], r: 4.5, fill: '#fde047' }) : null; }))),
      h('p', { className: 'text-[0.75rem] text-slate-800 m-0' }, __alloT('stem.gamestudio.feel_dots', 'One box is one square of your map. There is one yellow dot for every tenth of a second. Where are the dots close together? That is where the player moves slowest: at the top.')),
      h('div', { className: 'grid grid-cols-2 sm:grid-cols-4 gap-2', role: 'status' },
        fact(__alloT('stem.gamestudio.feel_air', 'seconds in the air'), n2(m.air), 'air'),
        fact(__alloT('stem.gamestudio.feel_gap', 'squares: the widest gap you can clear'), String(m.gap), 'gap'),
        fact(__alloT('stem.gamestudio.feel_up', 'squares: the highest step you can climb'), String(m.up), 'up'),
        fact(__alloT('stem.gamestudio.feel_far', 'squares along in one running jump'), n1(m.far), 'far')),
      h('p', { className: 'text-[0.75rem] text-slate-800 m-0' }, __alloT('stem.gamestudio.feel_tested', 'These numbers are tested, not guessed: the engine plays small test levels with your settings. The widest gap is more than one jump, because the player is wide and can jump a little late. Use these numbers when you draw a map, so every gap can be jumped.')),
      h('details', { className: 'rounded-xl border border-slate-400 bg-white' },
        h('summary', { className: 'p-3 text-xs font-bold text-slate-900 cursor-pointer', style: { minHeight: 44 } }, __alloT('stem.gamestudio.feel_math', 'Show the math')),
        h('div', { className: 'px-3 pb-3 space-y-2 text-xs text-slate-900' },
          h('p', { className: 'm-0' }, __alloT('stem.gamestudio.feel_math_1', 'Gravity slows the player down by the same amount every second. So two numbers you can picture, the height and the time to the top, decide the two numbers the engine needs:')),
          h('p', { className: 'm-0 font-bold' }, __alloT('stem.gamestudio.feel_math_g', 'gravity = 2 × height ÷ time² = 2 × {h} ÷ {t}² = {g}').replace('{h}', n2(feel.jump)).replace('{t}', n2(feel.rise)).replace('{g}', n1(m.g))),
          h('p', { className: 'm-0 font-bold' }, __alloT('stem.gamestudio.feel_math_v', 'take-off speed = 2 × height ÷ time = 2 × {h} ÷ {t} = {v} squares each second').replace('{h}', n2(feel.jump)).replace('{t}', n2(feel.rise)).replace('{v}', n1(m.v))),
          h('div', { className: 'overflow-x-auto' }, h('table', { className: 'gs-nums border-collapse text-slate-900' },
            h('caption', { className: 'text-left font-bold pb-1' }, __alloT('stem.gamestudio.feel_table', 'The jump, a tenth of a second at a time')),
            h('thead', null, h('tr', { className: 'bg-slate-100' }, [__alloT('stem.gamestudio.feel_col_t', 'Time (s)'), __alloT('stem.gamestudio.feel_col_h', 'Height (squares)'), __alloT('stem.gamestudio.feel_col_v', 'Speed up (squares each second)')].map(function(c, i) { return h('th', { key: i, scope: 'col', className: cell }, c); }))),
            h('tbody', null, dots.slice(0, 19).map(function(p, i) { return h('tr', { key: i }, h('th', { scope: 'row', className: cell }, (i / 10).toFixed(1)), h('td', { className: cell }, n2(p[1])), h('td', { className: cell }, n1(speedAt(i / 10)))); })))),
          h('p', { className: 'm-0' }, __alloT('stem.gamestudio.feel_math_2', 'A negative speed means falling. The engine never lets a fall go faster than 18, so the way down can take longer than the way up.')))),
      h('div', { className: 'space-y-2' },
        h('h4', { className: 'text-xs font-black text-emerald-950 m-0' }, __alloT('stem.gamestudio.feel_goals', 'Can you make these feels?')),
        GS_FEEL_GOALS.map(function(g) {
          var done = !!props.done[g.id], miss = tried === g.id && !g.ok(m);
          return h('div', { key: g.id, 'data-gs-feel-goal': g.id, className: 'flex flex-wrap items-center gap-2 p-2 rounded-xl border ' + (done ? 'border-emerald-500 bg-emerald-50' : 'border-slate-400 bg-white') },
            h('span', { className: 'text-xs font-bold text-slate-900', style: { flex: '1 1 14rem' } }, (done ? '✅ ' : '') + goalText[g.id]),
            h('button', { type: 'button', style: { minHeight: 44 }, 'aria-label': __alloT('stem.gamestudio.feel_check_aria', 'Test it: {goal}').replace('{goal}', goalText[g.id]), onClick: function() { setTried(g.id); if (g.ok(m)) props.onGoal(g.id); }, className: 'px-3 rounded-lg text-xs font-black text-white bg-emerald-700 hover:bg-emerald-800' }, __alloT('stem.gamestudio.feel_check', 'Test it')),
            tried === g.id && h('p', { role: 'status', className: 'text-xs m-0 text-slate-900', style: { flexBasis: '100%' } }, miss ? __alloT('stem.gamestudio.feel_miss', 'Not yet: {t} seconds in the air, clears {g} squares, climbs {u}. Which slider would change that?').replace('{t}', n2(m.air)).replace('{g}', m.gap).replace('{u}', m.up) : __alloT('stem.gamestudio.feel_hit', 'Yes! Now play your level with it. Does it feel the way you expected?')));
        })));
  }

  // ============================================================
  // REPLAY AND DIFFICULTY CURVE (own components, because they keep a timer)
  // ============================================================
  function gsPrefersLessMotion() {
    try { return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (_) { return false; }
  }
  // The two posts of an open gate, drawn over its square. Shut gates show their sign instead.
  function gsGatePosts(h) {
    return h('span', { 'aria-hidden': 'true', className: 'gs-gate-open', style: { position: 'absolute', inset: 0, borderLeft: '4px solid #fb923c', borderRight: '4px solid #fb923c', borderTop: '2px dashed #fdba74', boxSizing: 'border-box', pointerEvents: 'none' } });
  }

  // Step through a finished game. props: level, keys, startLives, title, describe(world), keyName(char), looks, t, onClose.
  function GsReplay(props) {
    var React = props.React, h = React.createElement, __alloT = props.t;
    var frames = React.useMemo(function() { return GS_GAME.replay(props.level, props.keys, props.startLives); }, [props.level, props.keys, props.startLives]);
    var _at = React.useState(0), at = Math.min(_at[0], frames.length - 1), setAt = _at[1];
    var _run = React.useState(false), auto = _run[0], setAuto = _run[1];
    var calm = gsPrefersLessMotion();
    var last = frames.length - 1;
    React.useEffect(function() { setAt(0); setAuto(false); }, [props.level, props.keys]);
    React.useEffect(function() {
      if (!auto || calm) return undefined;
      if (at >= last) { setAuto(false); return undefined; }
      var id = setTimeout(function() { setAt(function(n) { return Math.min(last, n + 1); }); }, 800);
      return function() { clearTimeout(id); };
    }, [auto, calm, at, last]);
    var go = function(n) { setAuto(false); setAt(Math.max(0, Math.min(last, n))); };
    var w = frames[at], W = props.level.gridW, H = props.level.gridH;
    var lostNow = at > 0 ? w.hurts - frames[at - 1].hurts : 0;
    var says = at === 0
      ? __alloT('stem.gamestudio.rp_start', 'Start: column {x}, row {y}. Lives {l}.').replace('{x}', w.px + 1).replace('{y}', w.py + 1).replace('{l}', w.lives)
      : __alloT('stem.gamestudio.rp_step', 'Move {i} of {n}: {key}. Now at column {x}, row {y}. Lives {l}, keys {k}, score {s}.').replace('{i}', at).replace('{n}', last).replace('{key}', props.keyName(props.keys.charAt(at - 1))).replace('{x}', w.px + 1).replace('{y}', w.py + 1).replace('{l}', w.lives).replace('{k}', w.keys).replace('{s}', w.score);
    // The message line names only the last thing that happened, so losing two lives in one move is spelled out.
    var note = (at > 0 ? props.describe(w) : '') + (lostNow > 1 ? ' ' + __alloT('stem.gamestudio.rp_lost', '{n} lives lost on this move: {what}.').replace('{n}', lostNow).replace('{what}', w.hurtLog.slice(-lostNow).map(props.whatHurt).join(', ')) : '');
    var btn = function(label, glyph, fn, off) {
      return h('button', { type: 'button', 'aria-label': label, title: label, onClick: fn, 'aria-disabled': off ? 'true' : undefined, style: { minWidth: '44px', minHeight: '44px' },
        className: 'px-2 rounded-lg text-base font-black border border-indigo-600 bg-white text-indigo-950 hover:bg-indigo-50 ' + (off ? 'opacity-50' : 'cursor-pointer') }, glyph);
    };
    return h('div', { className: 'p-3 rounded-xl border-2 border-indigo-400 bg-indigo-50 space-y-2', role: 'group', 'aria-label': props.title, 'data-gs-replay': 'true' },
      h('div', { className: 'flex flex-wrap items-center justify-between gap-2' },
        h('h4', { className: 'text-sm font-black text-indigo-950 m-0' }, props.title),
        h('button', { type: 'button', onClick: props.onClose, style: { minHeight: '44px' }, className: 'px-3 rounded-lg text-xs font-bold text-indigo-950 bg-white border border-indigo-600 hover:bg-indigo-100' }, __alloT('stem.gamestudio.rp_close', 'Close replay'))),
      h('div', { role: 'img', 'aria-label': __alloT('stem.gamestudio.rp_board', 'The board at this step. The text below says what happened.'), className: 'gs-replay-board',
        style: { display: 'grid', gridTemplateColumns: 'repeat(' + W + ', 1fr)', gap: '1px', width: 'min(100%, ' + Math.round(W * 300 / H) + 'px)', margin: '0 auto', background: '#334155', border: '2px solid ' + (lostNow ? '#dc2626' : '#334155'), borderRadius: '8px', overflow: 'hidden' } },
        Array.from({ length: W * H }, function(_, i) {
          var x = i % W, y = Math.floor(i / W), terrain = GS_E.tileAt(w, x, y);
          var isP = w.px === x && w.py === y, id = isP ? 'player' : GS_E.enemyAt(w, x, y) >= 0 ? 'enemy' : terrain;
          var info = TILE_MAP[id] || TILE_MAP.empty;
          return h('div', { key: i, style: { position: 'relative', aspectRatio: '1', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', fontSize: 'min(' + Math.min(18, Math.floor(300 / Math.max(W, H))) + 'px, ' + (54 / W).toFixed(2) + 'vw)', lineHeight: 1,
            background: isP ? '#5b21b6' : terrain === 'empty' ? ((x + y) % 2 ? '#192439' : '#141c2f') : (TILE_MAP[terrain] || TILE_MAP.empty).color, boxShadow: isP ? 'inset 0 0 0 2px #fde047' : undefined } },
            terrain === 'gateOpen' && gsGatePosts(h),
            props.looks[id] ? h('span', { 'aria-hidden': 'true', style: { width: '84%', height: '84%', display: 'flex' } }, props.looks[id]) : h('span', { 'aria-hidden': 'true' }, info.emoji));
        })),
      h('p', { role: 'status', 'aria-live': auto ? 'off' : 'polite', className: 'text-xs font-bold text-slate-900 m-0', 'data-gs-replay-text': 'true' }, says + (note ? ' ' + note : '')),
      h('div', { className: 'flex flex-wrap items-center gap-1.5' },
        btn(__alloT('stem.gamestudio.rp_first', 'First'), '⏮', function() { go(0); }, at === 0),
        btn(__alloT('stem.gamestudio.rp_back', 'Back one move'), '◀', function() { go(at - 1); }, at === 0),
        btn(__alloT('stem.gamestudio.rp_next', 'Next move'), '▶', function() { go(at + 1); }, at === last),
        btn(__alloT('stem.gamestudio.rp_last', 'Last'), '⏭', function() { go(last); }, at === last),
        calm ? h('span', { className: 'text-[0.75rem] text-slate-800' }, __alloT('stem.gamestudio.rp_calm', 'Auto-play is off because your device asks for less motion.'))
          : h('button', { type: 'button', 'aria-pressed': auto ? 'true' : 'false', style: { minHeight: '44px' },
            onClick: function() { if (!auto && at >= last) setAt(0); setAuto(!auto); },
            className: 'px-3 rounded-lg text-xs font-bold border border-indigo-600 ' + (auto ? 'bg-indigo-800 text-white' : 'bg-white text-indigo-950 hover:bg-indigo-50') }, auto ? __alloT('stem.gamestudio.rp_pause', 'Pause') : __alloT('stem.gamestudio.rp_auto', 'Play slowly'))),
      h('label', { className: 'block text-[0.75rem] font-bold text-slate-900' }, __alloT('stem.gamestudio.rp_slider', 'Go to a move'),
        h('input', { type: 'range', min: 0, max: last, step: 1, value: at, 'aria-valuetext': __alloT('stem.gamestudio.rp_slider_value', 'Move {i} of {n}').replace('{i}', at).replace('{n}', last),
          onChange: function(e) { go(parseInt(e.target.value, 10) || 0); }, className: 'w-full', style: { minHeight: '44px' } })));
  }

  // ============================================================
  // PATH FINDER: watch three searches look for the flag, one square at a time
  // ============================================================
  // The robot only walks: up, down, left, right, one square a step. It has no keys, no crates to push, no gravity
  // and no fear of enemies. (The level check, GS_E.solve, plays the whole game instead.)
  var GS_PATH = (function() {
    var KINDS = ['spread', 'rush', 'smart'];
    var MAPS = {
      open: ['............', '............', '............', '.P.......F..', '............', '............', '............', '............'],
      trap: ['............', '..########..', 'P...#...#.F.', '....#.#.#...', '......#.#...', '......#.#...', '......#.....', '..########..'],
      maze: ['P.#.....#...', '#...###.#.#.', '..#.#...#.#.', '.##.#.###.#.', '....#.....#.', '.########.#.', '..........#F', '############']
    };
    function blocked(t) { return !!(t && (GS_E.BLOCK[t] || GS_E.HURT[t] || t === 'door')); }
    // { W, H, wall: { 'x,y': 1 }, start: 'x,y' or null, flags: [[x, y]] }
    function grid(tiles, W, H) {
      var g = { W: W, H: H, wall: Object.create(null), start: null, flags: [] };
      for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
        var k = x + ',' + y, t = tiles[k];
        if (blocked(t)) g.wall[k] = 1;
        if (t === 'player' && !g.start) g.start = k;
        if (t === 'flag') g.flags.push([x, y]);
      }
      return g;
    }
    // Steps to the nearest flag if nothing were in the way. This is never more than the real number.
    function guess(g, x, y) { return g.flags.reduce(function(m, f) { return Math.min(m, Math.abs(f[0] - x) + Math.abs(f[1] - y)); }, 1e6); }
    // Every search keeps a list of waiting squares and always checks the "best" one next. They differ only in what best means.
    function search(g, kind) {
      var out = { order: [], steps: Object.create(null), foundAt: Object.create(null), checkedAt: Object.create(null), path: [], found: false, checked: 0 };
      if (!g.start || !g.flags.length) return out;
      var wait = [], n = 0, from = Object.create(null), best = Object.create(null);
      var add = function(k, steps, parent) {
        var p = k.split(',').map(Number), h = guess(g, p[0], p[1]);
        if (best[k] !== undefined && (kind !== 'smart' || best[k] <= steps)) return;
        best[k] = steps;
        if (out.foundAt[k] === undefined) out.foundAt[k] = out.order.length;
        wait.push({ k: k, x: p[0], y: p[1], steps: steps, from: parent, a: kind === 'spread' ? steps : kind === 'rush' ? h : steps + h, b: kind === 'spread' ? 0 : h, n: n++ });
      };
      add(g.start, 0, null);
      while (wait.length) {
        var at = 0;
        for (var i = 1; i < wait.length; i++) { var u = wait[i], v = wait[at]; if (u.a < v.a || (u.a === v.a && (u.b < v.b || (u.b === v.b && u.n < v.n)))) at = i; }
        var s = wait.splice(at, 1)[0];
        if (out.checkedAt[s.k] !== undefined) continue;
        out.order.push(s.k);
        out.checkedAt[s.k] = out.order.length; out.steps[s.k] = s.steps; from[s.k] = s.from;
        if (guess(g, s.x, s.y) === 0) {
          for (var k = s.k; k; k = from[k]) out.path.unshift(k);
          out.found = true;
          break;
        }
        [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(function(d) {
          var x = s.x + d[0], y = s.y + d[1], key = x + ',' + y;
          if (x >= 0 && y >= 0 && x < g.W && y < g.H && !g.wall[key] && out.checkedAt[key] === undefined) add(key, s.steps + 1, s.k);
        });
      }
      out.checked = out.order.length;
      return out;
    }
    function race(g) { var r = {}; KINDS.forEach(function(k) { r[k] = search(g, k); }); return r; }
    function len(r) { return r.path.length - 1; }
    // Things to build on your own map. Each reads the result of a race.
    var GOALS = [
      { id: 'fool', ok: function(r) { return r.spread.found && len(r.rush) > len(r.spread); } },
      { id: 'half', ok: function(r) { return r.spread.found && r.spread.checked >= 30 && r.smart.checked * 2 <= r.spread.checked; } },
      { id: 'tie', ok: function(r) { return r.spread.found && len(r.spread) >= 8 && r.smart.checked === r.spread.checked; } }
    ];
    return { KINDS: KINDS, MAPS: MAPS, GOALS: GOALS, blocked: blocked, grid: grid, guess: guess, search: search, race: race, len: len };
  })();

  // props: level { tiles, gridW, gridH }, side (has gravity), looks, t, done { id: 1 }, onGoal(id), onMap(), check() -> the engine's result for the whole game
  function GsPathLab(props) {
    var React = props.React, h = React.createElement, __alloT = props.t;
    var _map = React.useState('mine'), _kind = React.useState('spread'), _at = React.useState(0), _run = React.useState(false), _raced = React.useState(''), _count = React.useState(''), _said = React.useState(null), _eng = React.useState(null);
    var kind = _kind[0], auto = _run[0], setAuto = _run[1], setAt = _at[1];
    var fill = function(t, o) { Object.keys(o).forEach(function(k) { t = t.split('{' + k + '}').join(String(o[k])); }); return t; };
    var mine = props.level, own = GS_GAME.toRows(mine.tiles, mine.gridW, mine.gridH);
    var mineOk = own.join('').indexOf('P') >= 0 && own.join('').indexOf('F') >= 0;
    var map = _map[0] === 'mine' && !mineOk ? 'open' : _map[0];
    // The map as text: it changes only when a square changes, so a new render does not start the search again.
    var rows = map === 'mine' ? own : GS_PATH.MAPS[map], sig = rows.join('/');
    var level = React.useMemo(function() { var tiles = GS_GAME.fromRows(rows, rows[0].length, rows.length); return { tiles: tiles, g: GS_PATH.grid(tiles, rows[0].length, rows.length) }; }, [sig]);
    var g = level.g, all = React.useMemo(function() { return GS_PATH.race(g); }, [g]);
    var r = all[kind], last = r.checked, at = Math.min(_at[0], last), over = at === last;
    var calm = gsPrefersLessMotion(), raced = _raced[0] === sig;
    React.useEffect(function() { setAt(0); setAuto(false); }, [kind, sig]);
    React.useEffect(function() { _said[1](null); _count[1](''); _eng[1](null); }, [sig]);
    React.useEffect(function() {
      if (!auto || calm) return undefined;
      if (at >= last) { setAuto(false); return undefined; }
      var id = setTimeout(function() { setAt(function(n) { return Math.min(last, n + 1); }); }, Math.max(45, Math.min(350, 9000 / last)));
      return function() { clearTimeout(id); };
    }, [auto, calm, at, last]);
    var go = function(n) { setAuto(false); setAt(Math.max(0, Math.min(last, n))); };
    var names = { spread: __alloT('stem.gamestudio.pf_spread', 'Spread search'), rush: __alloT('stem.gamestudio.pf_rush', 'Rush search'), smart: __alloT('stem.gamestudio.pf_smart', 'Smart search') };
    var real = { spread: __alloT('stem.gamestudio.pf_spread_real', 'breadth-first search'), rush: __alloT('stem.gamestudio.pf_rush_real', 'greedy best-first search'), smart: __alloT('stem.gamestudio.pf_smart_real', 'A* search, say "A star"') };
    var how = {
      spread: __alloT('stem.gamestudio.pf_spread_how', 'First check every square 1 step away, then every square 2 steps away, and so on, like a wave in a pond. It always finds a shortest way. But it looks in every direction, even away from the flag.'),
      rush: __alloT('stem.gamestudio.pf_rush_how', 'Always check the waiting square that looks closest to the flag, as if there were no walls. That is quick. But walls can fool it, and then it takes a longer way.'),
      smart: __alloT('stem.gamestudio.pf_smart_how', 'For each waiting square, add two numbers: the steps so far, and the fewest steps that could still be left. Check the smallest sum first. It always finds a shortest way, and it usually checks fewer squares than the spread search.')
    };
    var maps = { mine: __alloT('stem.gamestudio.pf_mine', 'My level'), open: __alloT('stem.gamestudio.pf_open', 'Open field'), trap: __alloT('stem.gamestudio.pf_trap', 'The trap'), maze: __alloT('stem.gamestudio.pf_maze', 'Maze') };
    var goalText = {
      fool: __alloT('stem.gamestudio.pf_g_fool', 'Fool the rush search: build walls so that it takes a longer way than the spread search.'),
      half: __alloT('stem.gamestudio.pf_g_half', 'Make the smart search shine: it checks half as many squares as the spread search, or fewer. The spread search has to check at least 30.'),
      tie: __alloT('stem.gamestudio.pf_g_tie', 'Make the smart search useless: it checks exactly as many squares as the spread search. The way must be 8 steps or longer.'),
      count: __alloT('stem.gamestudio.pf_g_count', 'Count the shortest way by eye, on a level where walls are in the way.')
    };
    var btn = 'px-3 rounded-lg text-xs font-bold border ', small = 'text-[0.75rem] text-slate-800 m-0';
    var W = g.W, H = g.H, showNumbers = W <= 16, onPath = {}, waiting = 0;
    if (over && r.found) r.path.forEach(function(k) { onPath[k] = 1; });
    // Square k was found at check number foundAt and checked at check number checkedAt.
    var isChecked = function(k) { return r.checkedAt[k] <= at; }, isWaiting = function(k) { return !isChecked(k) && r.foundAt[k] <= at && at > 0; };
    Object.keys(r.foundAt).forEach(function(k) { if (isWaiting(k)) waiting++; });
    var hereKey = at ? r.order[at - 1] : g.start, here = hereKey.split(',').map(Number);
    var says = at === 0 ? __alloT('stem.gamestudio.pf_say0', 'Nothing is checked yet. The robot stands on the Player square.')
      : over && r.found ? fill(__alloT('stem.gamestudio.pf_say_found', 'Flag found! {n} squares checked. The way is {s} steps long.'), { n: r.checked, s: GS_PATH.len(r) })
      : over ? fill(__alloT('stem.gamestudio.pf_say_none', 'No way to the flag. All {n} squares the robot can reach are checked.'), { n: r.checked })
      : fill(__alloT('stem.gamestudio.pf_say', 'Check {i} of {n}: column {x}, row {y}. It is {s} steps from the start and at least {f} from the flag. Squares waiting: {w}.'), { i: at, n: last, x: here[0] + 1, y: here[1] + 1, s: r.steps[hereKey], f: GS_PATH.guess(g, here[0], here[1]), w: waiting });
    var step = function(label, glyph, fn, off) {
      return h('button', { type: 'button', 'aria-label': label, title: label, onClick: fn, 'aria-disabled': off ? 'true' : undefined, style: { minWidth: '44px', minHeight: '44px' }, className: 'px-2 rounded-lg text-base font-black border border-indigo-600 bg-white text-indigo-950 hover:bg-indigo-50 ' + (off ? 'opacity-50' : 'cursor-pointer') }, glyph);
    };
    var choice = function(id, on, label, fn, attr) {
      var o = { key: id, type: 'button', 'aria-pressed': on ? 'true' : 'false', onClick: fn, style: { minHeight: 44 }, className: btn + (on ? 'bg-indigo-700 text-white border-indigo-800' : 'bg-white text-indigo-950 border-indigo-600 hover:bg-indigo-50') };
      o[attr] = id;
      return h('button', o, label);
    };
    var cell = 'text-left px-2 py-1.5 border-b border-slate-300';
    var runRace = function() {
      _raced[1](sig);
      if (map === 'mine') GS_PATH.GOALS.forEach(function(goal) { if (goal.ok(all)) props.onGoal(goal.id); });
    };
    var check = function() {
      var n = parseInt(_count[0], 10);
      if (!(n > 0)) { _said[1]('empty'); return; }
      var s = all.spread, best = GS_PATH.len(s), start = g.start.split(',').map(Number);
      _said[1](!s.found ? 'none' : n === best ? 'right' : n > best ? 'more' : 'less');
      if (s.found && n === best && map === 'mine' && best > GS_PATH.guess(g, start[0], start[1])) props.onGoal('count');
    };
    var said = {
      empty: __alloT('stem.gamestudio.pf_c_empty', 'Type a number first.'), none: __alloT('stem.gamestudio.pf_c_none', 'There is no way to the flag on this map.'), right: __alloT('stem.gamestudio.pf_c_right', 'Right! There is no shorter way.'),
      more: __alloT('stem.gamestudio.pf_c_more', 'There is a shorter way. Can you find it?'), less: __alloT('stem.gamestudio.pf_c_less', 'That is too few. The robot cannot walk through walls or diagonally.')
    };
    var verdict = null;
    if (raced && all.spread.found) {
      var a = GS_PATH.len(all.spread), b = GS_PATH.len(all.rush), c = all.spread.checked, d = all.smart.checked;
      verdict = (b > a ? fill(__alloT('stem.gamestudio.pf_v_fool', 'The rush search was fooled: its way is {n} steps longer than it has to be.'), { n: b - a }) : __alloT('stem.gamestudio.pf_v_luck', 'The rush search found a shortest way this time, but it cannot promise that.'))
        + ' ' + (d < c ? fill(__alloT('stem.gamestudio.pf_v_smart', 'The smart search found a way just as short as the spread search, and it checked fewer squares: {d} instead of {c}.'), { d: d, c: c }) : __alloT('stem.gamestudio.pf_v_tie', 'The smart search had to check just as many squares as the spread search here.'));
    }
    var summary = { minHeight: 44, display: 'list-item', paddingTop: 12, boxSizing: 'border-box' };
    return h('section', { className: 'gs-panel p-4 rounded-2xl bg-white border-2 border-indigo-500 space-y-3', 'aria-labelledby': 'gs-path-title', 'data-gs-path': kind },
      h('h3', { id: 'gs-path-title', tabIndex: -1, className: 'text-sm font-black text-indigo-950 m-0' }, '🧭 ' + __alloT('stem.gamestudio.pf_title', 'How does a computer find the way?')),
      h('p', { className: 'text-xs text-slate-900 m-0' }, __alloT('stem.gamestudio.pf_intro', 'A computer cannot see the whole map at once. It checks one square after another. Watch three ways to choose the next square.')),
      h('div', { role: 'group', 'aria-label': __alloT('stem.gamestudio.pf_maps', 'Choose a map'), className: 'flex flex-wrap gap-2' }, ['mine', 'open', 'trap', 'maze'].map(function(id) {
        if (id === 'mine' && !mineOk) return null;
        return choice(id, map === id, maps[id], function() { _map[1](id); }, 'data-gs-path-map');
      })),
      mineOk ? null : h('p', { className: 'text-xs font-bold text-amber-950 bg-amber-50 border border-amber-500 rounded-lg p-2 m-0' }, __alloT('stem.gamestudio.pf_need', 'To use your own level, put a Player and a Flag on the map first.')),
      map === 'mine' ? h('p', { className: small }, __alloT('stem.gamestudio.pf_rules', 'This robot only walks. Walls, water, doors, crates, lava and spikes stop it. It does not use keys, and it does not care about enemies.') + (props.side ? ' ' + __alloT('stem.gamestudio.pf_float', 'Your level has gravity, but the robot can float.') : '')) : null,
      h('div', { className: 'space-y-1' },
        h('label', { htmlFor: 'gs-path-count', className: 'block text-xs font-bold text-slate-900' }, __alloT('stem.gamestudio.pf_count', 'You first: how many steps is the shortest way to the flag?')),
        h('div', { className: 'flex flex-wrap items-center gap-2' },
          h('input', { id: 'gs-path-count', type: 'number', inputMode: 'numeric', min: 1, max: 999, value: _count[0], onChange: function(e) { _count[1](String(e.target.value).slice(0, 3)); _said[1](null); }, onKeyDown: function(e) { if (e.key === 'Enter') { e.preventDefault(); check(); } }, style: { minHeight: 44, width: 90 }, className: 'px-2 rounded-lg border border-slate-500 bg-white text-slate-900 text-sm' }),
          h('button', { type: 'button', 'data-gs-path-check': 'true', onClick: check, style: { minHeight: 44 }, className: btn + 'bg-white text-indigo-950 border-indigo-600 hover:bg-indigo-50' }, __alloT('stem.gamestudio.pf_check', 'Check my count')),
          h('span', { role: 'status', 'data-gs-path-said': _said[0] || '', className: 'text-xs font-bold text-slate-900' }, _said[0] ? (_said[0] === 'right' ? '✅ ' : '') + said[_said[0]] : ''))),
      h('div', { role: 'group', 'aria-label': __alloT('stem.gamestudio.pf_kinds', 'Choose a search'), className: 'flex flex-wrap gap-2' }, GS_PATH.KINDS.map(function(id) { return choice(id, kind === id, names[id], function() { _kind[1](id); }, 'data-gs-path-kind'); })),
      h('p', { className: 'text-xs text-slate-900 m-0' }, h('strong', null, names[kind] + ' (' + real[kind] + '). '), how[kind]),
      h('div', { role: 'img', 'aria-label': __alloT('stem.gamestudio.pf_board', 'The map with the checked squares. The text below says what happened.'), 'data-gs-path-board': at,
        style: { display: 'grid', gridTemplateColumns: 'repeat(' + W + ', 1fr)', gap: '1px', width: 'min(100%, ' + Math.round(W * Math.min(38, 360 / H)) + 'px)', margin: '12px auto 0', background: '#334155', border: '2px solid #334155', borderRadius: '8px', overflow: 'hidden' } },
        Array.from({ length: W * H }, function(_, i) {
          var x = i % W, y = Math.floor(i / W), k = x + ',' + y, t = level.tiles[k], isStart = k === g.start, isFlag = t === 'flag', wall = !!g.wall[k];
          var checked = isChecked(k), open = isWaiting(k), path = !!onPath[k], info = wall || isStart || isFlag ? TILE_MAP[t] : null;
          var look = info && props.looks[isStart ? 'player' : isFlag ? 'flag' : ''];
          return h('div', { key: i, 'data-gs-path-cell': path ? 'path' : checked ? 'checked' : open ? 'waiting' : undefined, style: { position: 'relative', aspectRatio: '1', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', lineHeight: 1, fontWeight: 800,
            fontSize: 'min(' + (info ? 18 : 12) + 'px, ' + ((info ? 54 : 34) / W).toFixed(2) + 'vw)', color: path ? '#1e1b4b' : '#ffffff',
            background: wall ? info.color : path ? '#fde047' : checked ? '#1d4ed8' : (x + y) % 2 ? '#192439' : '#141c2f',
            boxShadow: at > 0 && !over && k === hereKey ? 'inset 0 0 0 2px #fde047' : undefined, outline: open ? '2px dashed #93c5fd' : undefined, outlineOffset: open ? '-3px' : undefined } },
            look ? h('span', { 'aria-hidden': 'true', style: { width: '84%', height: '84%', display: 'flex' } }, look) : info ? h('span', { 'aria-hidden': 'true' }, info.emoji) : checked ? (showNumbers ? r.steps[k] : '·') : null);
        })),
      h('p', { role: 'status', 'aria-live': auto ? 'off' : 'polite', 'data-gs-path-text': 'true', className: 'text-xs font-bold text-slate-900 m-0' }, says),
      h('div', { className: 'flex flex-wrap items-center gap-1.5' },
        step(__alloT('stem.gamestudio.rp_first', 'First'), '⏮', function() { go(0); }, at === 0), step(__alloT('stem.gamestudio.pf_back', 'Back one check'), '◀', function() { go(at - 1); }, at === 0),
        step(__alloT('stem.gamestudio.pf_next', 'Next check'), '▶', function() { go(at + 1); }, over), step(__alloT('stem.gamestudio.rp_last', 'Last'), '⏭', function() { go(last); }, over),
        calm ? h('span', { className: small }, __alloT('stem.gamestudio.rp_calm', 'Auto-play is off because your device asks for less motion.'))
          : h('button', { type: 'button', 'data-gs-path-auto': 'true', 'aria-pressed': auto ? 'true' : 'false', style: { minHeight: 44 }, onClick: function() { if (!auto && over) setAt(0); setAuto(!auto); }, className: btn + (auto ? 'bg-indigo-800 text-white border-indigo-900' : 'bg-white text-indigo-950 border-indigo-600 hover:bg-indigo-50') }, auto ? __alloT('stem.gamestudio.rp_pause', 'Pause') : __alloT('stem.gamestudio.pf_auto', 'Play the search'))),
      h('label', { className: 'block text-[0.75rem] font-bold text-slate-900' }, __alloT('stem.gamestudio.pf_slider', 'Go to a check'),
        h('input', { type: 'range', min: 0, max: last, step: 1, value: at, 'aria-valuetext': fill(__alloT('stem.gamestudio.pf_slider_value', 'Check {i} of {n}'), { i: at, n: last }), onChange: function(e) { go(parseInt(e.target.value, 10) || 0); }, className: 'w-full', style: { minHeight: 44 } })),
      h('p', { className: small }, (showNumbers ? __alloT('stem.gamestudio.pf_key', 'Blue with a number: checked, and how many steps the robot needed to get there.') : __alloT('stem.gamestudio.pf_key_big', 'Blue with a dot: checked.')) + ' ' + __alloT('stem.gamestudio.pf_key2', 'Dashed line: waiting to be checked. Yellow at the end: the way it found.')),
      h('div', { className: 'space-y-2' },
        h('button', { type: 'button', 'data-gs-path-race': 'true', onClick: runRace, style: { minHeight: 44 }, className: 'px-4 rounded-lg text-xs font-black text-white bg-indigo-700 hover:bg-indigo-800' }, '🏁 ' + __alloT('stem.gamestudio.pf_race', 'Race all three on this map')),
        h('div', { role: 'status' }, raced ? h('p', { className: 'text-xs font-bold text-slate-900 m-0', 'data-gs-path-verdict': 'true' }, verdict || said.none) : null),
        raced ? h('table', { className: 'gs-nums text-[0.75rem] w-full border-collapse text-slate-900', style: { display: 'table', maxWidth: 460 } },
          h('caption', { className: 'sr-only' }, __alloT('stem.gamestudio.pf_race_cap', 'Results of the race')),
          h('thead', null, h('tr', { className: 'bg-slate-100' }, [__alloT('stem.gamestudio.pf_col_search', 'Search'), __alloT('stem.gamestudio.pf_col_checked', 'Squares checked'), __alloT('stem.gamestudio.pf_col_way', 'Steps of its way')].map(function(c, i) { return h('th', { key: i, scope: 'col', className: cell }, c); }))),
          h('tbody', null, GS_PATH.KINDS.map(function(id) { return h('tr', { key: id, 'data-gs-path-row': id }, h('th', { scope: 'row', className: cell }, names[id]), h('td', { className: cell }, all[id].checked), h('td', { className: cell }, all[id].found ? GS_PATH.len(all[id]) : '-')); }))) : null),
      h('div', { className: 'space-y-2' },
        h('h4', { className: 'text-xs font-black text-indigo-950 m-0' }, __alloT('stem.gamestudio.pf_goals', 'Build a map that does this')),
        h('p', { className: small }, __alloT('stem.gamestudio.pf_goals_how', 'Change your own level, come back, choose "My level" and race all three.')),
        ['fool', 'half', 'tie', 'count'].map(function(id) {
          var ok = !!props.done[id];
          return h('p', { key: id, 'data-gs-path-goal': id, 'data-done': ok ? 'yes' : 'no', className: 'text-xs font-bold text-slate-900 m-0 p-2 rounded-xl border ' + (ok ? 'border-emerald-500 bg-emerald-50' : 'border-slate-400 bg-white') }, (ok ? '✅ ' : '') + goalText[id]);
        }),
        h('button', { type: 'button', onClick: props.onMap, style: { minHeight: 44 }, className: btn + 'bg-white text-rose-900 border-rose-600 hover:bg-rose-50' }, '🗺️ ' + __alloT('stem.gamestudio.pf_to_map', 'Change my level'))),
      h('details', { className: 'rounded-xl border border-indigo-300 p-2' }, h('summary', { className: 'text-xs font-black text-indigo-950 cursor-pointer', style: summary }, __alloT('stem.gamestudio.pf_where', 'Where is this used?')),
        h('div', { className: 'space-y-2 text-xs text-slate-900' },
          h('p', { className: 'm-0' }, __alloT('stem.gamestudio.pf_where_1', 'Map apps look for a route in much the same way. Their "squares" are crossings, and their "steps" are minutes.')),
          h('p', { className: 'm-0' }, __alloT('stem.gamestudio.pf_where_2', 'Many games use the smart search so that enemies can walk around walls. The enemies in this studio do not search at all. They just step toward you, so you can trap them behind a wall. Try it!')),
          h('p', { className: 'm-0' }, __alloT('stem.gamestudio.pf_where_3', 'The check that tells you if your level can be won searches too. But it does not check squares. It checks whole moments of the game: where you are, which keys you have, and where every enemy is. That makes many more things to check.')),
          h('button', { type: 'button', 'data-gs-path-engine': 'true', onClick: function() { _eng[1](props.check()); }, style: { minHeight: 44 }, className: btn + 'bg-white text-indigo-950 border-indigo-600 hover:bg-indigo-50' }, __alloT('stem.gamestudio.pf_engine', 'Count the moments for my level')),
          h('p', { role: 'status', className: 'font-bold m-0' }, _eng[0] ? fill(__alloT('stem.gamestudio.pf_engine_say', 'Your level: {n} moments checked.'), { n: _eng[0].explored }) + (_eng[0].winnable && _eng[0].exact ? ' ' + fill(__alloT('stem.gamestudio.pf_engine_win', 'The safest way to win takes {m} moves.'), { m: _eng[0].moves }) : _eng[0].winnable === false ? ' ' + __alloT('stem.gamestudio.pf_engine_no', 'It cannot be won yet.') : '') : ''))));
  }

  // Measure every level with the engine and show the row of levels as bars, a reading and a table.
  // props: levels, carry, saved ({ carry, rows }), names, t, onSave(saved), onOpen(index).
  var GS_MEASURES = [
    { id: 'moves', big: 8 }, { id: 'danger', big: 4 }, { id: 'lost', big: 2 }
  ];
  // One level's row. start: lives carried in from the level before, or null for the level's own.
  function gsMeasureLevel(level, start) {
    var o = GS_GAME.optsOf(level.gameType, level.events, level.rules);
    if (start != null) o.startLives = start;
    var r = gsSolveCached(level.tiles, level.gridW, level.gridH, o), rs = GS_GAME.routeStats(level, r);
    // Not winnable with the lives left over: is it winnable with its own lives?
    var short = start != null && r.winnable === false && start < GS_E.settings(o).lives && gsSolveCached(level.tiles, level.gridW, level.gridH, GS_GAME.optsOf(level.gameType, level.events, level.rules)).winnable === true;
    return { sig: GS_GAME.verSig(level), win: r.hasPlayer ? r.winnable : false, exact: r.exact !== false, moves: r.moves, lost: r.livesLost, danger: rs.danger, start: r.startLives, left: r.livesLeft, noPlayer: !r.hasPlayer, short: short };
  }
  function GsCurve(props) {
    var React = props.React, h = React.createElement, __alloT = props.t, n = props.levels.length;
    var _job = React.useState(null), job = _job[0], setJob = _job[1];
    var _show = React.useState('moves'), show = _show[0], setShow = _show[1];
    // One level per tick, so the page can show progress and stays responsive between levels.
    React.useEffect(function() {
      if (!job) return undefined;
      var id = setTimeout(function() {
        var i = job.rows.length;
        if (i >= job.levels.length) { setJob(null); props.onSave({ carry: job.carry, rows: job.rows }); return; }
        var prev = job.rows[i - 1];
        var row = gsMeasureLevel(job.levels[i], job.carry && i > 0 ? (prev && prev.win === true ? prev.left : null) : null);
        setJob(Object.assign({}, job, { rows: job.rows.concat([row]) }));
      }, 20);
      return function() { clearTimeout(id); };
    }, [job]);
    var saved = props.saved, num = GS_GAME.int;
    var rows = GS_GAME.isObj(saved) && Array.isArray(saved.rows) ? saved.rows.slice(0, GS_GAME.MAX_LEVELS).filter(GS_GAME.isObj).map(function(r) {
      return { sig: r.sig, win: r.win === true ? true : r.win === false ? false : null, exact: r.exact !== false, moves: num(r.moves, 0, 1e6, 0), lost: num(r.lost, 0, 999, 0), danger: num(r.danger, 0, 1e6, 0), start: num(r.start, 1, 99, 3), noPlayer: r.noPlayer === true, short: r.short === true };
    }) : [];
    var fresh = rows.length === n && !!saved.carry === !!props.carry && rows.every(function(r, i) { return r.sig === GS_GAME.verSig(props.levels[i]); });
    var has = rows.length === n;
    var label = { moves: __alloT('stem.gamestudio.cv_moves', 'Fewest moves'), danger: __alloT('stem.gamestudio.cv_danger', 'Danger squares on the route'), lost: __alloT('stem.gamestudio.cv_lost', 'Lives lost') };
    var m = GS_MEASURES.filter(function(o) { return o.id === show; })[0];
    var top = Math.max(1, rows.reduce(function(a, r) { return r.win === true ? Math.max(a, r[show]) : a; }, 0));
    var state = function(r) {
      return r.noPlayer ? __alloT('stem.gamestudio.cv_no_player', 'No player yet') : r.short ? __alloT('stem.gamestudio.cv_short', 'Not with the {n} lives left over').replace('{n}', r.start) : r.win === false ? __alloT('stem.gamestudio.cv_cannot', 'Cannot be won') : r.win === null ? __alloT('stem.gamestudio.m_unknown', 'Too big to check') : __alloT('stem.gamestudio.m_yes', 'Yes');
    };
    var nm = function(i) { return props.names[i]; };
    var reads = has ? GS_GAME.curveRead(rows.map(function(r) { return { win: r.win, v: r[show] }; }), m.big) : [];
    var say = function(r) {
      var f = function(s) { return s.replace('{level}', nm(r.i)).replace('{prev}', nm(r.i - 1)).replace('{a}', r.a).replace('{b}', r.b).replace('{what}', label[show].toLowerCase()); };
      return r.k === 'stuck' ? f(rows[r.i].short ? __alloT('stem.gamestudio.cv_read_short', '{level}: cannot be won with the lives left over from the level before. It can be won with fresh lives. Make an earlier level safer, or give new lives each level.') : __alloT('stem.gamestudio.cv_read_stuck', '{level}: cannot be won as it is, so players would stop here. Fix this first.'))
        : r.k === 'unknown' ? f(__alloT('stem.gamestudio.cv_read_unknown', '{level}: too big for the engine to check, so it is left out.'))
        : r.k === 'spike' ? f(__alloT('stem.gamestudio.cv_read_spike', 'Spike at {level}: {what} goes from {a} to {b}. A big jump can feel unfair. Keep it if this is your boss level, or add a step in between.'))
        : r.k === 'dip' ? f(__alloT('stem.gamestudio.cv_read_dip', 'Dip at {level}: {what} goes from {a} to {b}. A calmer level is a good rest after a hard one. Did you plan it?'))
        : r.k === 'climb' ? __alloT('stem.gamestudio.cv_read_climb', 'The numbers never go down and never jump. That is a gentle climb.')
        : r.k === 'fall' ? __alloT('stem.gamestudio.cv_read_fall', 'The numbers only go down: later levels ask less than the first one. Try changing the order.')
        : r.k === 'flat' ? __alloT('stem.gamestudio.cv_read_flat', 'Every level has the same number, so this measure shows no build-up yet.')
        : __alloT('stem.gamestudio.cv_read_mixed', 'The numbers go up and down a little, with no big jump.');
    };
    var cell = 'px-2 py-1 border border-slate-300 text-left';
    return h('div', { className: 'gs-panel p-4 rounded-2xl bg-white border-2 border-indigo-300 space-y-3', id: 'gs-level-curve', 'data-gs-curve': 'true' },
      h('h3', { className: 'text-sm font-black text-indigo-950 m-0' }, '📶 ' + __alloT('stem.gamestudio.cv_title', 'Difficulty across your levels')),
      h('p', { className: 'text-[0.75rem] text-slate-800 m-0' }, __alloT('stem.gamestudio.cv_intro', 'Good games build up: a new idea, some practice, then a challenge. The game engine plays all {n} levels so you can see the shape.').replace('{n}', n)),
      h('div', { className: 'flex flex-wrap items-center gap-2' },
        h('button', { type: 'button', 'aria-disabled': job ? 'true' : undefined, onClick: function() { if (!job) setJob({ levels: props.levels, carry: !!props.carry, rows: [] }); }, style: { minHeight: '44px' },
          className: 'px-3 py-2 rounded-lg text-xs font-black text-white bg-indigo-700 hover:bg-indigo-800' }, '📏 ' + (has ? __alloT('stem.gamestudio.cv_again', 'Measure all levels again') : __alloT('stem.gamestudio.cv_go', 'Measure all levels'))),
        h('span', { role: 'status', className: 'text-xs font-bold text-slate-800' }, job ? __alloT('stem.gamestudio.cv_busy', 'Measuring level {i} of {n}...').replace('{i}', Math.min(job.levels.length, job.rows.length + 1)).replace('{n}', job.levels.length)
          : has && !fresh ? __alloT('stem.gamestudio.cv_stale', 'You changed something since this was measured. Measure again.') : '')),
      has && h('div', { role: 'group', 'aria-label': __alloT('stem.gamestudio.cv_measure', 'What the bars show'), className: 'flex flex-wrap gap-1' },
        GS_MEASURES.map(function(o) { return h('button', { key: o.id, type: 'button', 'aria-pressed': show === o.id ? 'true' : 'false', onClick: function() { setShow(o.id); }, style: { minHeight: '44px' },
          className: 'px-3 rounded-lg text-xs font-bold border ' + (show === o.id ? 'bg-indigo-700 text-white border-indigo-800' : 'bg-white text-indigo-950 border-indigo-500 hover:bg-indigo-50') }, label[o.id]); })),
      has && h('div', { role: 'img', 'aria-label': __alloT('stem.gamestudio.cv_chart', 'Bar chart: {what} for each level. The table below has the same numbers.').replace('{what}', label[show]),
        style: { display: 'flex', alignItems: 'flex-end', gap: '6px', padding: '4px 4px 0', borderBottom: '2px solid #64748b', maxWidth: '560px' } },
        rows.map(function(r, i) {
          var ok = r.win === true;
          return h('div', { key: i, title: nm(i) + ': ' + (ok ? label[show] + ' ' + r[show] : state(r)), style: { flex: '1 1 0', minWidth: 0, textAlign: 'center' } },
            h('div', { className: 'text-xs font-black text-slate-900' }, ok ? r[show] + (r.exact ? '' : '*') : r.win === false ? '✕' : '?'),
            h('div', { className: ok ? 'gs-curve-bar' : 'gs-curve-none', style: { height: (ok ? (r[show] ? Math.max(3, Math.round(116 * r[show] / top)) : 0) : 24) + 'px', maxWidth: '44px', margin: '0 auto', borderRadius: '4px 4px 0 0', backgroundColor: ok ? '#4338ca' : 'transparent', border: ok ? (r[show] ? '1px solid #4338ca' : 'none') : '2px dashed #b91c1c', borderBottom: 'none' } }));
        })),
      has && h('div', { 'aria-hidden': 'true', style: { display: 'flex', gap: '6px', padding: '0 4px', maxWidth: '560px', marginTop: '2px' } },
        rows.map(function(r, i) { return h('div', { key: i, className: 'text-xs font-bold text-slate-800', style: { flex: '1 1 0', minWidth: 0, textAlign: 'center' } }, i + 1); })),
      has && rows.some(function(r) { return r.win === true && !r.exact; }) && h('p', { className: 'text-[0.75rem] text-slate-700 m-0' }, __alloT('stem.gamestudio.cv_star', '* This level is too big to try every route. The engine found a route this long; a shorter one may exist.')),
      has && h('ul', { className: 'm-0 pl-5 space-y-1 text-xs text-slate-900 list-disc', 'data-gs-curve-reading': 'true' }, reads.map(function(r, i) { return h('li', { key: i }, say(r)); })),
      has && h('div', { className: 'overflow-x-auto' },
        h('table', { className: 'gs-nums text-[0.75rem] w-full border-collapse text-slate-900' },
          h('caption', { className: 'sr-only' }, __alloT('stem.gamestudio.cv_title', 'Difficulty across your levels')),
          h('thead', null, h('tr', { className: 'bg-slate-100' }, [__alloT('stem.gamestudio.cv_col_level', 'Level'), __alloT('stem.gamestudio.m_can_win', 'Can it be won?'), label.moves, label.danger, label.lost, __alloT('stem.gamestudio.cv_col_start', 'Lives at the start')].map(function(c, i) { return h('th', { scope: 'col', key: i, className: cell }, c); }))),
          h('tbody', null, rows.map(function(r, i) {
            var ok = r.win === true;
            return h('tr', { key: i }, h('th', { scope: 'row', className: cell }, h('button', { type: 'button', onClick: function() { props.onOpen(i); }, style: { minHeight: '44px', minWidth: '44px' }, className: 'text-left font-bold underline text-indigo-900', 'aria-label': __alloT('stem.gamestudio.cv_open', 'Open {level} on the map').replace('{level}', nm(i)) }, nm(i))),
              [state(r), ok ? r.moves + (r.exact ? '' : '*') : '-', ok ? r.danger : '-', ok ? r.lost : '-', r.start].map(function(v, j) { return h('td', { key: j, className: cell }, String(v)); }));
          })))),
      h('p', { className: 'text-[0.75rem] text-slate-700 m-0' }, __alloT('stem.gamestudio.cv_limits', 'What this cannot tell you: how hard or how fun a level feels. The numbers come from the engine\'s safest route. "Danger squares" are route squares next to lava or spikes, or where an enemy can chase you from its start. People still have to playtest it.')));
  }

  // ============================================================
  // REGISTER TOOL
  // ============================================================

  var GS_CURVE_STUDY_CFG = {
    attr: 'data-gamestudio-3d', rot: { x: 20, y: -22 }, fov: 32, fitSlack: 1.2,
    lights: function (T, sc) { window.StemLab.studyLights(T, sc, 0.72); },
    build: function (T, S, m) {
      var hc = !!m.hc;
      var shade = window.StemLab.studyBackdrop(T, S, hc ? 0 : 0x0b1224, hc ? 0 : 0x2e1065);
      shade(0, -0.55, 0, 5.4, 3.2, 0.5);
      var base = new T.Mesh(new T.BoxGeometry(4.5, 0.14, 1.5), new T.MeshStandardMaterial({ color: hc ? 0x000000 : 0x0f172a, roughness: 0.85 }));
      base.position.set(0, -0.07, 0); S.model.add(base);
      // 5 stepped difficulty tier backdrop bands
      var bandCols = hc ? [0x003300, 0x003333, 0x333300, 0x331100, 0x330033] : [0x16a34a, 0x0891b2, 0xd97706, 0xea580c, 0xdc2626];
      var bandHs = [0.28, 0.42, 0.42, 0.42, 0.66];
      var curY = 0;
      bandHs.forEach(function (bh, bi) {
        var bMesh = new T.Mesh(new T.BoxGeometry(4.1, bh - 0.015, 0.08), new T.MeshStandardMaterial({ color: bandCols[bi], emissive: bandCols[bi], emissiveIntensity: hc ? 0.2 : 0.1, transparent: true, opacity: hc ? 0.55 : 0.28, roughness: 0.5 }));
        bMesh.position.set(0, curY + bh / 2, -0.56); S.model.add(bMesh);
        curY += bh;
      });
      var pts = m.pts || [];
      var cCurve = hc ? 0x00ffff : (parseInt(String(m.color || '#f43f5e').replace('#', ''), 16) || 0xf43f5e);
      if (pts.length > 1) {
        var mapX = function (x) { return ((x - 36) / 304 - 0.5) * 3.9; };
        var mapY = function (y) { return Math.max(0.04, ((130 - y) / 110) * 2.15); };
        var sh = new T.Shape();
        sh.moveTo(mapX(pts[0][0]), 0);
        pts.forEach(function (p) { sh.lineTo(mapX(p[0]), mapY(p[1])); });
        sh.lineTo(mapX(pts[pts.length - 1][0]), 0);
        sh.closePath();
        var wall = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: 0.34, bevelEnabled: false }), new T.MeshStandardMaterial({ color: cCurve, emissive: cCurve, emissiveIntensity: hc ? 0.25 : 0.12, transparent: true, opacity: hc ? 0.65 : 0.38, roughness: 0.42 }));
        wall.position.z = -0.17; S.model.add(wall);
        var v3 = pts.map(function (p) { return new T.Vector3(mapX(p[0]), mapY(p[1]), 0); });
        S.model.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(v3), 36, 0.055, 10, false), new T.MeshStandardMaterial({ color: cCurve, emissive: cCurve, emissiveIntensity: hc ? 0.55 : 0.35, roughness: 0.25 })));
        pts.filter(function (_, i) { return i % 2 === 0; }).forEach(function (p) {
          var orb = new T.Mesh(new T.SphereGeometry(0.075, 14, 12), new T.MeshStandardMaterial({ color: hc ? 0xffff00 : 0xf8fafc, emissive: cCurve, emissiveIntensity: 0.35 }));
          orb.position.set(mapX(p[0]), mapY(p[1]), 0.12); S.model.add(orb);
        });
        var last = v3[v3.length - 1];
        var endB = new T.Mesh(new T.OctahedronGeometry(0.16, 0), new T.MeshStandardMaterial({ color: hc ? 0xffff00 : 0xfde047, emissive: hc ? 0xffff00 : 0xf59e0b, emissiveIntensity: 0.72 }));
        endB.position.set(last.x, last.y, 0.16); S.model.add(endB);
      }
      var mkLbl = window.StemLab.makeStudyLabel;
      if (mkLbl) {
        var tLbl = mkLbl(T, m.tierTxt || 'Difficulty', { pos: [0, 2.52, -0.35], color: '#fef9c3', border: hc ? '#ffff00' : '#f43f5e', height: 0.22, hc: hc });
        if (tLbl) S.model.add(tLbl);
        var eLbl = mkLbl(T, 'Expert', { pos: [2.66, 1.92, -0.46], color: '#fecaca', border: hc ? '#ff4dff' : '#dc2626', height: 0.17, hc: hc });
        if (eLbl) S.model.add(eLbl);
        var mLbl = mkLbl(T, 'Medium', { pos: [2.66, 0.96, -0.46], color: '#fef3c7', border: hc ? '#ffff00' : '#d97706', height: 0.17, hc: hc });
        if (mLbl) S.model.add(mLbl);
        var yLbl = mkLbl(T, 'Easy', { pos: [2.66, 0.24, -0.46], color: '#bbf7d0', border: hc ? '#00ff00' : '#16a34a', height: 0.17, hc: hc });
        if (yLbl) S.model.add(yLbl);
        var pLbl = mkLbl(T, 'Progress 0% → 100%', { pos: [0, -0.24, 0.85], color: '#e2e8f0', border: hc ? '#ffff00' : '#475569', height: 0.17, hc: hc });
        if (pLbl) S.model.add(pLbl);
      }
      S.target.set(0.22, 0.98, 0);
      S.fitPts = [
        new T.Vector3(-2.4, -0.45, -0.78),
        new T.Vector3(3.05, -0.45, 0.98),
        new T.Vector3(-2.4, 2.75, 0.82),
        new T.Vector3(3.05, 2.75, -0.78)
      ];
    }
  };

  function GameStudioSheetExportBar(p) {
    var R = p.React;
    var st = R.useState(false);
    var mounted = st[0];
    var setMounted = st[1];
    R.useEffect(function() { setMounted(true); }, []);
    if (!mounted) return null;
    var btnStyle = p.isContrast
      ? { background: '#000000', color: '#ffff00', border: '2px solid #ffff00', borderRadius: 10, minHeight: 44, padding: '8px 14px', fontWeight: 800, fontSize: 13, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }
      : (p.isDark
        ? { background: '#4c0519', color: '#ffe4e6', border: '1px solid #fb7185', borderRadius: 10, minHeight: 44, padding: '8px 14px', fontWeight: 700, fontSize: 13, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }
        : { background: '#fff1f2', color: '#9f1239', border: '1px solid #e11d48', borderRadius: 10, minHeight: 44, padding: '8px 14px', fontWeight: 700, fontSize: 13, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 });
    return R.createElement('div', {
      'data-gamestudio-sheet-bar': '1',
      style: { display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 8, padding: '8px 4px', marginTop: 10, flexWrap: 'wrap' }
    },
      R.createElement('button', {
        type: 'button',
        'data-print-sheet': '1',
        'data-gamestudio-export': 'sheet',
        onClick: p.onExport,
        'aria-label': p.ariaLabel,
        title: p.ariaLabel,
        style: btnStyle
      }, p.label)
    );
  }

  window.StemLab.registerTool('gameStudio', {
    icon: '\uD83C\uDFAE',
    label: 'Game Design Studio',
    desc: 'Build, play & learn 2D game design',
    color: 'rose',
    category: 'creativity',
    themeMode: 'native',
    // The lab builds a tool anew when its saved tab changes. That wiped Undo and dropped keyboard focus on every
    // tab click. The hooks here are the same on every tab, so one build can stay.
    stableFiber: true,
    gradeRange: '4-10',
    _realtime: GS_REALTIME,
    _sounds: { ids: GS_SOUND_IDS, def: GS_SOUND_DEF, clean: gsCleanSounds, cycles: gsSoundCycles, pitchAt: gsPitchAt, ofTurn: gsSoundOfTurn, ofMsg: gsSoundOfMsg, goals: GS_SOUND_GOALS, play: gsPlaySound },
    _path: GS_PATH,
    _floodFill: floodFill,
    _engine: GS_E,
    _game: GS_GAME,
    _solve: gsSolveCached,
    _measure: gsMeasureLevel,
    // No quest hooks existed, so nothing checked that the frame-loop idea -- the
    // concept this tool exists to teach -- ever landed. The Learn lessons already
    // carry real quiz questions and record per-lesson completion in learnCompleted,
    // so the first hook is understanding-gated, not activity-gated.
    questDataKey: 'gameStudio',
    questHooks: [
      { id: 'gs_lessons', label: 'Pass the quiz in 3 design lessons', icon: '🎓',
        check: function (d) { return Object.keys((d && d.learnCompleted) || {}).length >= 3; },
        progress: function (d) { return Math.min(3, Object.keys((d && d.learnCompleted) || {}).length) + '/3'; } },
      { id: 'gs_challenge', label: 'Complete a design challenge', icon: '🎯',
        check: function (d) { return Object.keys((d && d.challengeCompleted) || {}).length >= 1; },
        progress: function (d) { return Object.keys((d && d.challengeCompleted) || {}).length >= 1 ? 'Done' : 'Not yet'; } },
      { id: 'gs_playtest', label: 'Win a playtest of your own level', icon: '🏆',
        check: function (d) { return !!(d && (d.everWon || d.playWon)); },
        progress: function (d) { return (d && (d.everWon || d.playWon)) ? 'Won' : 'Keep testing'; } }
    ],
    render: function(ctx) {
      var __alloT = function (k, fb) { var v; try { v = (typeof ctx.t === "function") ? ctx.t(k, fb) : null; } catch (e) { v = null; } return (v == null) ? (fb != null ? fb : k) : v; };
      var __alloAriaFill = function (template, values) { return String(template).replace(/\{([A-Za-z0-9_]+)\}/g, function (m, k) { return Object.prototype.hasOwnProperty.call(values, k) ? String(values[k]) : m; }); };
      var React = ctx.React;
      var h = React.createElement;
      var labToolData = ctx.toolData;
      var setLabToolData = ctx.setToolData;
      var setStemLabTool = ctx.setStemLabTool;
      var setStemLabTab = ctx.setStemLabTab;
      var stemLabTab = ctx.stemLabTab || 'explore';
      var addToast = ctx.addToast;
      var awardStemXP = ctx.awardXP;
      // Null unless the host says the kind is usable (blocked student fns are truthy); every AI control gates on these.
      var callGemini = (ctx.aiAvailable !== false && typeof ctx.callGemini === 'function') ? ctx.callGemini : null;
      var callImagen = (ctx.aiImagesAvailable !== false && typeof ctx.callImagen === 'function') ? ctx.callImagen : null;
      var gradeLevel = ctx.gradeLevel;
      var announceToSR = ctx.announceToSR;
      var a11yClick = ctx.a11yClick;
      var canvasNarrate = ctx.canvasNarrate;

      var _gsAiLoadingState = React.useState(false);
      var aiLoading = _gsAiLoadingState[0], setAiLoading = _gsAiLoadingState[1];
      // Undo / redo history for map edits (kept per visit, not saved).
      var _gsHist = React.useRef({ past: [], future: [], dragging: false });
      // The same for the sprite pixel grid.
      var _gsSpHist = React.useRef({ past: [], future: [] });
      var _gsPlayRef = React.useRef(null);
      // A line or box being drawn on the map: { kind, lv, W, a, b, armed }. armed = the first corner is set, waiting for the second.
      var _gsShapeState = React.useState(null);
      var gsShape = _gsShapeState[0], setGsShapeState = _gsShapeState[1];
      // The engine's best route for the replay viewer, kept so it is not rebuilt on every render.
      var _gsBest = React.useRef(null);
      // The saved state as it is right now, for an answer that comes back later.
      var _gsNow = React.useRef(null);
      var _gsMounted = React.useRef(true);
      var _gsSayEpoch = React.useRef(0);
      React.useEffect(function() {
        _gsMounted.current = true;
        return function() { _gsMounted.current = false; _gsSayEpoch.current += 1; };
      }, []);
      return (function() {
        // == State ==
        // A save can be hand-edited, so every field is checked before it is used.
        var _gs = labToolData && GS_GAME.isObj(labToolData.gameStudio) ? labToolData.gameStudio : {};
        _gsNow.current = _gs;
        var strOr = function(v, d) { return typeof v === 'string' && v ? v : d; };
        // ── Canvas narration: init (render-level, debounced by host) ──
        if (typeof canvasNarrate === 'function') {
          canvasNarrate('gameStudio', 'init', {
            first: 'Game Studio loaded. Design and build interactive games using a visual editor with sprites, physics, and event scripting.',
            repeat: 'Game Studio active.',
            terse: 'Game Studio.'
          }, { debounce: 800 });
        }
        var upd = function(patch) {
          // Saves from the old version kept the real map in playBackupTiles while a game
          // ran (play used to rewrite the map). Any new map write retires that copy.
          if (patch && Object.prototype.hasOwnProperty.call(patch, 'tiles') && !Object.prototype.hasOwnProperty.call(patch, 'playBackupTiles')) patch = Object.assign({ playBackupTiles: null }, patch);
          // New rules, like a changed map, end the game in progress: finishing it under different rules would make its playtest wrong.
          if (patch && isPlaying && !Object.prototype.hasOwnProperty.call(patch, 'playWorld') && ['events', 'rules', 'gameType', 'gridW', 'gridH'].some(function(f) { return Object.prototype.hasOwnProperty.call(patch, f); })) patch = Object.assign(endGamePatch(), patch);
          setLabToolData(function(prev) {
            return Object.assign({}, prev, { gameStudio: Object.assign({}, prev && prev.gameStudio || {}, patch) });
          });
        };

        var gsTab = ['map', 'play', 'sprite', 'events', 'learnHub', 'learn', 'challenges', 'diffHunt', 'pathLab', 'projects'].indexOf(_gs.tab) >= 0 ? _gs.tab : 'map';
        var gridW = GS_GAME.int(_gs.gridW, 4, 24, 16);
        var gridH = GS_GAME.int(_gs.gridH, 4, 18, 12);
        var gameType = GS_GAME.TYPES.indexOf(_gs.gameType) >= 0 ? _gs.gameType : 'topdown';
        var tiles = GS_GAME.liveTiles(GS_GAME.isObj(_gs.playBackupTiles) ? _gs.playBackupTiles : _gs.tiles);
        var selectedTile = GS_E.KNOWN[_gs.selectedTile] ? _gs.selectedTile : 'grass';
        var brushTool = ['brush', 'fill', 'eraser', 'eyedropper', 'line', 'rect', 'box'].indexOf(_gs.brushTool) >= 0 ? _gs.brushTool : 'brush';
        var showDanger = _gs.showDanger || false;

        // Sprite editor
        var sprites = GS_GAME.isObj(_gs.sprites) ? _gs.sprites : {};
        var activeSprite = _gs.activeSprite || null;
        var spritePixels = gsLivePixels(_gs.spritePixels);
        var spriteColor = /^#[0-9a-fA-F]{6}$/.test(_gs.spriteColor) ? _gs.spriteColor : '#e74c3c';
        var spriteTool = _gs.spriteTool || 'draw';
        var spriteMirror = _gs.spriteMirror || false;
        // Drawn looks for the Player, Enemy, Coin and Flag. They change the picture only, never the rules.
        var looks = gsCleanLooks(_gs.looks);
        var lookEl = {};
        LOOK_ROLES.forEach(function(r) {
          if (!looks[r]) return;
          // Frame the drawing itself (not the empty 16x16 canvas), so a small drawing still fills its square.
          var x0 = 16, y0 = 16, x1 = 0, y1 = 0;
          Object.keys(looks[r]).forEach(function(k) { var p = k.split(','), px = Number(p[0]), py = Number(p[1]); x0 = Math.min(x0, px); y0 = Math.min(y0, py); x1 = Math.max(x1, px + 1); y1 = Math.max(y1, py + 1); });
          var side = Math.max(x1 - x0, y1 - y0, 4) + 1;
          var vb = [(x0 + x1 - side) / 2, (y0 + y1 - side) / 2, side, side].join(' ');
          lookEl[r] = h('svg', { viewBox: vb, width: '100%', height: '100%', 'aria-hidden': 'true', focusable: 'false', 'data-gs-look': r,
            style: { display: 'block', shapeRendering: 'crispEdges', pointerEvents: 'none', filter: 'drop-shadow(0 0 0.6px #ffffff) drop-shadow(0 0 0.6px #ffffff) drop-shadow(0 1px 1px rgba(2,6,23,0.7))' } },
            gsLookPaths(looks[r]).map(function(pc) { return h('path', { key: pc[0], d: pc[1], fill: pc[0] }); }));
        });
        // The picture for a piece: its drawn look if there is one, else its emoji.
        var pieceArt = function(id, size) {
          if (lookEl[id]) return h('span', { 'aria-hidden': 'true', style: { display: 'flex', flexShrink: 0, width: size || '82%', height: size || '82%', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' } }, lookEl[id]);
          return null;
        };

        // Keyboard route for the two paint grids (WCAG 2.1.1): one cell is in the tab
        // order, arrow keys move it, Enter/Space applies the current tool there.
        var tileCur = (_gs.tileCur >= 0 && _gs.tileCur < gridW * gridH) ? _gs.tileCur : 0;
        var spriteCur = (_gs.spriteCur >= 0 && _gs.spriteCur < 256) ? _gs.spriteCur : 0;
        var gsGridKey = function(e, idx, cols, rows, curField, paint) {
          var k = e.key, x = idx % cols, y = Math.floor(idx / cols), n = idx;
          if (k === 'Enter' || k === ' ') { e.preventDefault(); paint(); return; }
          if (k === 'ArrowRight') n = y * cols + Math.min(cols - 1, x + 1);
          else if (k === 'ArrowLeft') n = y * cols + Math.max(0, x - 1);
          else if (k === 'ArrowDown') n = Math.min(rows - 1, y + 1) * cols + x;
          else if (k === 'ArrowUp') n = Math.max(0, y - 1) * cols + x;
          else if (k === 'Home') n = y * cols;
          else if (k === 'End') n = y * cols + cols - 1;
          else return;
          e.preventDefault();
          if (n === idx) return;
          var patch = {}; patch[curField] = n; upd(patch);
          var next = e.currentTarget.parentNode && e.currentTarget.parentNode.children[n];
          if (next && next.focus) next.focus();
        };

        // Events
        // Saved rules are read defensively: a damaged save (a rule list that is not a list) used to crash the tab.
        var events = (function(src) {
          var o = {};
          if (src && typeof src === 'object' && !Array.isArray(src)) Object.keys(src).forEach(function(k) {
            if (Array.isArray(src[k])) o[k] = src[k].filter(function(r) { return r && typeof r === 'object'; });
          });
          return o;
        })(_gs.events);
        var advancedCode = _gs.advancedCode || false;
        var evSprite = ['player', 'enemy', 'npc', 'treasure'].indexOf(_gs.eventSprite) >= 0 ? _gs.eventSprite : 'player';

        // Play mode
        // The game runs in its own world (GS_E) so playing never changes the map.
        var rulesCfg = GS_GAME.isObj(_gs.rules) ? _gs.rules : {};
        var engineOpts = GS_GAME.optsOf(gameType, events, rulesCfg);
        var engineS = GS_E.settings(engineOpts);
        // How real-time jumps and runs feel. One setting for the whole game.
        var feel = GS_REALTIME.cleanFeel(_gs.feel);
        var sounds = gsCleanSounds(_gs.sounds);
        var playWorld = GS_GAME.liveWorld(_gs.playWorld, gridW, gridH);
        // A save that says "playing" but has no usable game (older version, damaged data) starts a fresh game.
        if (!playWorld && _gs.isPlaying) playWorld = GS_E.init(tiles, gridW, gridH, engineOpts);
        var isPlaying = !!(_gs.isPlaying && playWorld);
        var playScore = playWorld ? playWorld.score : 0;
        var playLives = playWorld ? playWorld.lives : engineS.lives;
        var playKeys = playWorld ? playWorld.keys : 0;
        var playMoves = playWorld ? playWorld.moves : 0;
        var playMessage = strOr(_gs.playMessage, null);
        var playWon = !!(playWorld && playWorld.won);
        var playDead = !!(playWorld && playWorld.dead);
        var playCoinsCollected = playWorld ? playWorld.coins : 0;
        var ruleFires = GS_GAME.isObj(_gs.ruleFires) ? _gs.ruleFires : {};
        var levelSig = function() { return JSON.stringify([gridW, gridH, gameType, tiles]); };

        // == Levels ==
        // The fields above are the level being edited; game.list holds all of them, with this one in its place.
        var game = GS_GAME.readLevels(_gs, { tiles: tiles, gridW: gridW, gridH: gridH, gameType: gameType, events: events, rules: GS_GAME.cleanRules(rulesCfg) });
        var levelCount = game.list.length, curLevel = game.list[game.cur];
        var carryLives = _gs.carryLives === true;
        var levelName = function(l, i) { return l.name || __alloT('stem.gamestudio.lv_n', 'Level {n}').replace('{n}', i + 1); };
        var levelTitle = function(i) { var l = game.list[i]; return l.name ? __alloT('stem.gamestudio.lv_n_name', 'Level {n}: {name}').replace('{n}', i + 1).replace('{name}', l.name) : levelName(l, i); };
        // Each level has its own Undo steps, so Undo can never put one level's map into another.
        (function() {
          var hst = _gsHist.current;
          if (hst.lv === curLevel.id) return;
          hst.store = hst.store || {};
          if (hst.lv) hst.store[hst.lv] = { past: hst.past, future: hst.future };
          var kept = hst.store[curLevel.id];
          hst.past = kept ? kept.past : []; hst.future = kept ? kept.future : [];
          hst.lv = curLevel.id; hst.ptr = null; hst.live = null; hst.painted = false; hst.shape = null;
        })();
        // Playing the whole game: which levels are done, and the lives carried into this one. Null when playing one level.
        var gameRun = (function() {
          var r = levelCount > 1 && isPlaying ? GS_GAME.cleanGameRun(_gs.gameRun, levelCount) : null;
          return r && r.done.length === game.cur + (playWon ? 1 : 0) ? r : null;
        })();
        // == Playtests ==
        var lab = GS_GAME.cleanLab(_gs.lab);

        // Learn tab
        var activeLesson = _gs.activeLesson || null;
        var learnCompleted = GS_GAME.isObj(_gs.learnCompleted) ? _gs.learnCompleted : {};
        // Option A is index 0; "|| null" used to turn it into "nothing picked", so A could never be checked.
        var learnAnswer = (typeof _gs.learnAnswer === 'number') ? _gs.learnAnswer : null;
        var learnShowResult = _gs.learnShowResult || false;

        // Challenges tab
        var challengeCompleted = GS_GAME.isObj(_gs.challengeCompleted) ? _gs.challengeCompleted : {};

        // Projects
        var projectName = strOr(_gs.projectName, 'My Game');
        var aiPrompt = strOr(_gs.aiPrompt, '');
        var aiResult = strOr(_gs.aiResult, null);

        // == Tabs ==
        // Five tabs up top (was eight). Lessons, Challenges and the Difficulty Tuner sit together
        // under Learn; Projects (save, load, share) opens from a header button. Every view keeps
        // its tab value and its gs-tab-<id> element.
        var TABS = [
          { id: 'map', icon: '\uD83D\uDDFA\uFE0F', label: 'Map' },
          { id: 'play', icon: '\u25B6\uFE0F', label: __alloT('stem.gamestudio.play', 'Play') },
          { id: 'sprite', icon: '\uD83C\uDFA8', label: __alloT('stem.gamestudio.art_sound', 'Art & Sound') },
          { id: 'events', icon: '\u26A1', label: __alloT('stem.gamestudio.events', 'Events') },
          { id: 'learnHub', icon: '\uD83C\uDF93', label: __alloT('stem.gamestudio.learn_hub', 'Learn & Goals') }
        ];
        var GOAL_TABS = [
          { id: 'learn', icon: '\uD83D\uDCD6', label: __alloT('stem.gamestudio.lessons_tab', 'Lessons') },
          { id: 'challenges', icon: '\uD83C\uDFC6', label: __alloT('stem.gamestudio.challenges', 'Challenges') },
          { id: 'diffHunt', icon: '\uD83D\uDCC8', label: __alloT('stem.gamestudio.difficulty_tuner', 'Difficulty Tuner') },
          { id: 'pathLab', icon: '🧭', label: __alloT('stem.gamestudio.pf_tab', 'Path Finder') }
        ];
        var goalIds = GOAL_TABS.map(function(x) { return x.id; });

        var _bg = 'linear-gradient(135deg, #fff1f2, #ffe4e6, #fce7f3)';

        // == Play: one player turn, run by the shared game engine (GS_E.step) ==
        var tileName = function(id) { return TILE_MAP[id] ? __alloT('stem.gamestudio.tile_name_' + id, TILE_MAP[id].label) : String(id); };
        var tileIcon = function(id) { return (TILE_MAP[id] && TILE_MAP[id].emoji) || ''; };
        var gsHash = GS_GAME.hash;
        var dirName = { up: __alloT('stem.gamestudio.dir_up', 'up'), right: __alloT('stem.gamestudio.dir_right', 'right'), down: __alloT('stem.gamestudio.dir_down', 'down'), left: __alloT('stem.gamestudio.dir_left', 'left') };
        var say = function(msg) { if (typeof announceToSR === 'function') { try { announceToSR(msg); } catch (_) {} } };
        // The "only if" part of a rule in words, and as code.
        var COND_LABEL = {
          scoreMin: __alloT('stem.gamestudio.cond_score_min', 'the score is at least {n}'), scoreBelow: __alloT('stem.gamestudio.cond_score_below', 'the score is less than {n}'),
          keysMin: __alloT('stem.gamestudio.cond_keys_min', 'you have at least {n} key(s)'), keysBelow: __alloT('stem.gamestudio.cond_keys_below', 'you have fewer than {n} key(s)'),
          livesMax: __alloT('stem.gamestudio.cond_lives_max', 'you have {n} or fewer lives'), livesMin: __alloT('stem.gamestudio.cond_lives_min', 'you have at least {n} lives'),
          coinsAll: __alloT('stem.gamestudio.cond_coins_all', 'every coin is collected'), coinsLeft: __alloT('stem.gamestudio.cond_coins_left', 'some coins are not collected yet')
        };
        var condText = function(c) { return (COND_LABEL[c.k] || '').replace('{n}', c.n); };
        var condCode = function(c) { return { scoreMin: 'score >= ', scoreBelow: 'score < ', keysMin: 'keys >= ', keysBelow: 'keys < ', livesMax: 'lives <= ', livesMin: 'lives >= ', coinsAll: 'coinsLeft === 0', coinsLeft: 'coinsLeft > 0' }[c.k] + (c.n == null ? '' : c.n); };
        // A plain-English sentence for one Events rule, built from what the engine compiled.
        var ruleSentence = function(info) {
          var line = ruleLine(info);
          return info.runs && info.cond && info.why !== 'builtIn' ? __alloT('stem.gamestudio.rule_only_if', '{rule} Only if {cond}.').replace('{rule}', line).replace('{cond}', condText(info.cond)) : line;
        };
        var ruleLine = function(info) {
          var who = info.sprite === 'player' ? __alloT('stem.gamestudio.rule_who_player', 'the player') : tileName(info.sprite);
          var ACT = { collect: __alloT('stem.gamestudio.rule_act_collect', 'add to the score'), stop: __alloT('stem.gamestudio.rule_act_stop', 'stop the player'), destroy: __alloT('stem.gamestudio.rule_act_destroy', 'remove it'), teleport: __alloT('stem.gamestudio.rule_act_teleport', 'teleport the player'), bounce: __alloT('stem.gamestudio.rule_act_bounce', 'bounce the player back'), winGame: __alloT('stem.gamestudio.rule_act_win', 'win the game'), loseLife: __alloT('stem.gamestudio.rule_act_lose', 'take 1 life'), gravity: __alloT('stem.gamestudio.rule_act_gravity', 'switch gravity'), jump: __alloT('stem.gamestudio.rule_act_jump', 'jump'), push: __alloT('stem.gamestudio.rule_act_push', 'push it one square'), say: __alloT('stem.gamestudio.rule_act_say', 'say “{text}”').replace('{text}', info.text || '…'), move: __alloT('stem.gamestudio.rule_act_move', 'move') };
          var act = (ACT[info.action] || info.action) + (info.actionParam ? ' (' + info.actionParam + ')' : '');
          if (info.runs && info.why === 'builtIn') return __alloT('stem.gamestudio.rule_builtin', 'Enemies already turn around at walls, so this rule is always on.');
          if (info.runs && info.touch) return __alloT('stem.gamestudio.rule_runs_touch', 'Runs in Play: when the player touches {tile}, {act}.').replace('{tile}', tileName(info.touch)).replace('{act}', act);
          if (info.runs && info.trigger === 'onKey') return __alloT('stem.gamestudio.rule_runs_key', 'Runs in Play: pressing {key} makes the player {act}.').replace('{key}', info.param).replace('{act}', act);
          // Enemy rules first: an enemy "Game Starts" rule used to be read as a gravity rule.
          if (info.runs && info.sprite === 'enemy' && info.every > 1) return __alloT('stem.gamestudio.rule_runs_enemy_every', 'Runs in Play: each enemy will {act} once every {n} moves, so enemies are slower than you.').replace('{act}', act).replace('{n}', info.every);
          if (info.runs && info.sprite === 'enemy') return __alloT('stem.gamestudio.rule_runs_enemy', 'Runs in Play: every turn, each enemy will {act}.').replace('{act}', act);
          if (info.runs && info.trigger === 'onStart' && info.action === 'say') return __alloT('stem.gamestudio.rule_runs_start_say', 'Runs in Play: when the game starts, it will {act}.').replace('{act}', act);
          if (info.runs && info.trigger === 'onStart') return __alloT('stem.gamestudio.rule_runs_start', 'Runs in Play: when the game starts, gravity is {p}.').replace('{p}', info.actionParam);
          if (info.runs && info.trigger === 'onTimer') {
            var TACT = {
              move: __alloT('stem.gamestudio.timer_act_move', 'the player moves {p} one square'),
              jump: __alloT('stem.gamestudio.timer_act_jump', 'the player jumps'),
              collect: info.actionParam === '+key' ? __alloT('stem.gamestudio.timer_act_key', 'the player gets a key') : __alloT('stem.gamestudio.timer_act_collect', 'the score goes up by 1'),
              loseLife: __alloT('stem.gamestudio.timer_act_lose', 'the player loses 1 life'),
              gravity: __alloT('stem.gamestudio.timer_act_gravity', 'gravity turns {p}'),
              teleport: info.actionParam === 'random-empty' ? __alloT('stem.gamestudio.timer_act_tp_random', 'the player jumps to a random empty square') : __alloT('stem.gamestudio.timer_act_tp_start', 'the player goes back to the start')
            };
            var what = (TACT[info.action] || act).replace('{p}', info.actionParam);
            return info.every === 1
              ? __alloT('stem.gamestudio.rule_runs_timer_1', 'Runs in Play: after every move, {act}.').replace('{act}', what)
              : __alloT('stem.gamestudio.rule_runs_timer', 'Runs in Play: after every {n} moves, {act}.').replace('{n}', info.every).replace('{act}', what);
          }
          var WHY = {
            pick: __alloT('stem.gamestudio.rule_why_pick_v2', 'Pick the missing choice (what it touches, which key, or how many moves) to switch this rule on.'),
            timer: __alloT('stem.gamestudio.rule_why_timer', 'Play takes turns (one step per key press), so timer rules do not run.'),
            timerAct: __alloT('stem.gamestudio.rule_why_timer_act', 'An Every rule can Move (up, down, left or right), Jump, Collect, Lose Life, switch Gravity on or off, or Teleport.'),
            timerWho: __alloT('stem.gamestudio.rule_why_timer_who', 'Only the Player and Enemies can have an Every rule. Use Collides With for this one.'),
            ai: __alloT('stem.gamestudio.rule_why_ai_v2', 'Play never waits for AI. Choose Say and write the words yourself.'),
            sayText: __alloT('stem.gamestudio.rule_why_say', 'Write the words to say, and this rule switches on.'),
            keyAct: __alloT('stem.gamestudio.rule_why_key', 'A key rule can only Move or Jump.'),
            startAct: __alloT('stem.gamestudio.rule_why_start_v2', 'A Game Starts rule can Say something, or switch Gravity on or off.'),
            enemyAct: __alloT('stem.gamestudio.rule_why_enemy', 'Enemy rules that run: Game Starts or Every, then Move (a direction, toward-player, random) or Stop.'),
            touchAct: __alloT('stem.gamestudio.rule_why_touch', 'This action does not run when something is touched.')
          };
          return __alloT('stem.gamestudio.rule_not_run', 'Does not run in Play yet: ') + (WHY[info.why] || '') + ' (' + who + ')';
        };
        // What each tile does, in the words of the engine's rules (one place, used by the
        // palette, its hover text and the Play legend).
        var tileRule = function(id) {
          var R = {
            empty: __alloT('stem.gamestudio.rule_empty', 'Open space. Erases a square.'),
            grass: __alloT('stem.gamestudio.rule_floor', 'Floor. Walk on it.'),
            path: __alloT('stem.gamestudio.rule_floor', 'Floor. Walk on it.'),
            sand: __alloT('stem.gamestudio.rule_floor', 'Floor. Walk on it.'),
            water: __alloT('stem.gamestudio.rule_water', 'Blocks you and enemies, like a wall.'),
            wall: __alloT('stem.gamestudio.rule_wall', 'Blocks you. In side view you can stand on it.'),
            platform: __alloT('stem.gamestudio.rule_wall', 'Blocks you. In side view you can stand on it.'),
            lava: __alloT('stem.gamestudio.rule_lava', 'Hurts: lose 1 life each time you step in.'),
            spikes: __alloT('stem.gamestudio.rule_lava', 'Hurts: lose 1 life each time you step in.'),
            ice: __alloT('stem.gamestudio.rule_ice', 'Slippery: you keep sliding the same way until you leave the ice or hit something.'),
            door: __alloT('stem.gamestudio.rule_door', 'Locked. Walk into it with a key to open it (uses the key).'),
            key: __alloT('stem.gamestudio.rule_key', 'Pick it up to open one door. +5 points.'),
            coin: __alloT('stem.gamestudio.rule_coin', '+10 points.'),
            gem: __alloT('stem.gamestudio.rule_gem', '+50 points.'),
            treasure: __alloT('stem.gamestudio.rule_treasure', '+100 points.'),
            heart: __alloT('stem.gamestudio.rule_heart', '+1 life.'),
            flag: __alloT('stem.gamestudio.rule_flag', 'The goal. Reach it to win.'),
            portal: __alloT('stem.gamestudio.rule_portal', 'Step in to come out next to the other portal.'),
            player: __alloT('stem.gamestudio.rule_player', 'Where the player starts. Use one.'),
            enemy: __alloT('stem.gamestudio.rule_enemy', 'Walks back and forth. Chases you when you are {n} or fewer steps away. Touching one costs 1 life and knocks it out.').replace('{n}', engineS.chase),
            npc: __alloT('stem.gamestudio.rule_npc', 'A character who blocks the way. Give it a rule in Events to make it do something.'),
            crate: gameType === 'puzzle'
              ? __alloT('stem.gamestudio.rule_crate_puzzle', 'Walk into it to push it one square. You can push, but never pull. It stops at walls and other crates.')
              : __alloT('stem.gamestudio.rule_crate_other', 'Blocks you like a wall. Switch the Type to Puzzle to push crates.'),
            target: gameType === 'puzzle'
              ? __alloT('stem.gamestudio.rule_target_puzzle', 'Push a crate onto it. The flag stays locked until every target has a crate.')
              : __alloT('stem.gamestudio.rule_target_other', 'Floor. In a Puzzle game, crates must cover every target before the flag opens.'),
            'switch': gameType === 'puzzle'
              ? __alloT('stem.gamestudio.rule_switch_puzzle', 'Step on it, or push a crate onto it, and every gate flips: shut gates open and open gates shut. Enemies do not press it.')
              : __alloT('stem.gamestudio.rule_switch', 'Step on it and every gate flips: shut gates open and open gates shut. Enemies do not press it.'),
            gate: __alloT('stem.gamestudio.rule_gate', 'Starts shut and blocks everyone, like a wall. A switch opens it, and the next press shuts it again. Crates never fit through.')
          };
          return R[id] || '';
        };
        // What characters say, one line each. t is the piece that spoke; '' is the game itself.
        var saidLines = function(list, seq) {
          return list.slice(-4).map(function(q, i) {
            return h('p', { key: (seq != null ? seq + '-' : '') + i, className: 'm-0' }, h('span', { 'aria-hidden': 'true' }, (q.t ? tileIcon(q.t) : '📣') + ' '), h('strong', null, (q.t ? tileName(q.t) : __alloT('stem.gamestudio.say_game', 'The game')) + ': '), q.text);
          });
        };
        // list: the compiled rules of the level this world was played on (the current one unless given).
        var playMsgText = function(w, list) {
          var m = w && w.msg, out = '';
          if (m) {
            if (m.k === 'points') out = tileIcon(m.tile) + ' ' + __alloT('stem.gamestudio.msg_points', '+{n} points').replace('{n}', m.n);
            else if (m.k === 'key') out = '🔑 ' + __alloT('stem.gamestudio.msg_key', 'You picked up a key. Keys: {n}').replace('{n}', m.n);
            else if (m.k === 'life') out = '❤️ ' + __alloT('stem.gamestudio.msg_life', '+1 life!');
            else if (m.k === 'hurt') out = (m.what === 'lava' ? '🔥 ' + __alloT('stem.gamestudio.msg_lava', 'Ouch! Lava. -1 life') : m.what === 'spikes' ? '⚠️ ' + __alloT('stem.gamestudio.msg_spikes', 'Spikes! -1 life') : m.what === 'enemy' ? '👾 ' + __alloT('stem.gamestudio.msg_enemy', 'An enemy got you! -1 life') : '⚡ ' + __alloT('stem.gamestudio.msg_rule_hurt', 'A rule took a life! -1 life'));
            else if (m.k === 'dead') out = '💀 ' + __alloT('stem.gamestudio.msg_dead', 'Game over: out of lives.');
            else if (m.k === 'win') out = '🏆 ' + __alloT('stem.gamestudio.msg_win', 'You win! Score {score} (speed bonus +{bonus})').replace('{score}', w.score).replace('{bonus}', m.bonus);
            else if (m.k === 'locked') out = '🔒 ' + __alloT('stem.gamestudio.msg_locked', 'Locked. You need a key.');
            else if (m.k === 'door') out = '🔓 ' + __alloT('stem.gamestudio.msg_door', 'Door opened! Keys left: {n}').replace('{n}', m.n);
            else if (m.k === 'portal') out = '🌀 ' + __alloT('stem.gamestudio.msg_portal', 'Whoosh! Through the portal.');
            else if (m.k === 'slide') out = '🧊 ' + __alloT('stem.gamestudio.msg_slide', 'Wheee! Sliding on ice.');
            else if (m.k === 'blocked') out = '✋ ' + __alloT('stem.gamestudio.msg_blocked', 'A rule stops you here.');
            else if (m.k === 'push') out = '📦 ' + __alloT('stem.gamestudio.msg_push', 'Pushed! Targets covered: {a} of {b}.').replace('{a}', m.on).replace('{b}', m.of);
            else if (m.k === 'crateStuck') out = '📦 ' + __alloT('stem.gamestudio.msg_crate_stuck', 'The crate will not move: something is behind it.');
            else if (m.k === 'switch') out = '🔘 ' + (m.none ? __alloT('stem.gamestudio.msg_switch_none', 'Click! There are no gates on this map yet.') : m.open ? __alloT('stem.gamestudio.msg_gates_open', 'Click! The gates are open.') : __alloT('stem.gamestudio.msg_gates_shut', 'Click! The gates are shut.'));
            else if (m.k === 'flagLocked') out = '🔒 ' + __alloT('stem.gamestudio.msg_flag_locked', 'The flag is locked. Cover every target with a crate first ({a} of {b}).').replace('{a}', m.on).replace('{b}', m.of);
          }
          if (w && w.fired && w.fired.length) {
            var seenIds = {};
            w.fired.forEach(function(id) {
              if (seenIds[id]) return; seenIds[id] = 1;
              var info = (list || engineS.rules.list).find(function(r) { return r.id === id; });
              if (info && info.sprite !== 'enemy') out += (out ? '  ' : '') + '⚡ ' + __alloT('stem.gamestudio.msg_rule_fired', 'Rule {n} fired').replace('{n}', (info.sprite === 'player' ? '' : tileName(info.sprite) + ' ') + (info.index + 1));
            });
          }
          return out || null;
        };
        if (!isPlaying) _gsPlayRef.current = null;
        else if (!_gsPlayRef.current || _gsPlayRef.current.base !== playWorld.base || _gsPlayRef.current.moves < playWorld.moves) _gsPlayRef.current = playWorld;

        var focusPlayViewport = function() {
          setTimeout(function() { try { var el = document.getElementById('gs-play-viewport'); if (el) el.focus(); } catch (_) {} }, 40);
        };
        // The save fields that end the game in progress. A game stopped part way is a playtest too: it is logged as stopped.
        var endGamePatch = function() {
          var w = _gsPlayRef.current || playWorld, out = { isPlaying: false, playWorld: null, playMessage: null, playWon: false, playDead: false, gameRun: null };
          if (isPlaying && w && !w.won && !w.dead && w.moves > 0) out.lab = GS_GAME.addRun(lab, curLevel, w, 'quit', _gs.tester);
          return out;
        };
        // Start one level. run: null for this level only, or the state of a whole-game run.
        var startLevel = function(idx, run, extra) {
          // Real-time mode runs its own game on the Play tab, so there is no turn-based game to start.
          if (_gs.playEngineMode === 'realtime') { upd(Object.assign({}, extra || {})); return; }
          _gsResetFxPools();
          var l = game.list[idx], o = GS_GAME.optsOf(l.gameType, idx === game.cur ? events : l.events, idx === game.cur ? rulesCfg : l.rules);
          if (run && run.lives != null) o.startLives = run.lives;
          var w = GS_E.init(l.tiles, l.gridW, l.gridH, o);
          var patch = Object.assign(endGamePatch(), idx === game.cur ? {} : GS_GAME.levelsPatch(game.list, idx));
          if (w.px < 0) {
            _gsPlayRef.current = null;
            upd(Object.assign(patch, { playMessage: '🧑 ' + (levelCount > 1 ? __alloT('stem.gamestudio.msg_no_player_in', '{level} has no Player yet. Put one on its map first. That is where the game starts.').replace('{level}', levelTitle(idx)) : __alloT('stem.gamestudio.msg_no_player', 'Place a Player tile on the map first. That is where the game starts.')) }, extra || {}));
            return;
          }
          w.fc = {};
          // inp: every key that did something, one letter each. The replay plays these again.
          w.inp = ''; w.sl = w.lives;
          _gsPlayRef.current = w;
          upd(Object.assign(patch, { isPlaying: true, playWorld: w, gameRun: run, playMessage: run ? '🎬 ' + __alloT('stem.gamestudio.msg_level_start', '{level} of {n}. Go!').replace('{level}', levelTitle(idx)).replace('{n}', levelCount) : null }, extra || {}));
          focusPlayViewport();
        };
        // Plays the level on the map, on its own.
        var startGame = function(extra) { startLevel(game.cur, null, extra); };
        // Plays every level in order, from level 1.
        var startWhole = function(extra) { startLevel(0, { done: [], tries: 1, lives: null }, extra); };
        var nextLevel = function() { startLevel(game.cur + 1, { done: gameRun.done, tries: 1, lives: carryLives ? Math.max(1, playLives) : null }); };
        // Start this level over. In a whole game that keeps the levels already won, and the lives this level began with.
        var retryLevel = function() { if (gameRun && !playWon) startLevel(game.cur, { done: gameRun.done, tries: gameRun.tries + 1, lives: gameRun.lives }); else startGame(); };
        // The Start button and the first key press.
        var startChosen = function(extra) { if (levelCount > 1 && _gs.playScope !== 'level') startWhole(extra); else startGame(extra); };
        var stopGame = function(extra) {
          _gsResetFxPools();
          var patch = endGamePatch();
          _gsPlayRef.current = null;
          upd(Object.assign(patch, extra || {}));
        };
        // == Level strip actions ==
        var usedIds = function() { return Object.keys(lab.vers).map(function(s) { return lab.vers[s].lv; }).concat(GS_GAME.isObj(_gs.deletedLevel) && GS_GAME.isObj(_gs.deletedLevel.level) ? [String(_gs.deletedLevel.level.id)] : []); };
        // Save a changed list of levels and open its current one.
        var applyLevels = function(g, extra, msg) {
          if (!g) return;
          var patch = endGamePatch();
          _gsPlayRef.current = null;
          upd(Object.assign(patch, GS_GAME.levelsPatch(g.list, g.cur), extra || {}));
          if (msg) say(msg);
        };
        var openLevel = function(i, extra) {
          if (i === game.cur) { if (extra) upd(extra); return; }
          applyLevels({ list: game.list, cur: i }, extra, __alloT('stem.gamestudio.lv_opened', '{level} is open.').replace('{level}', levelTitle(i)));
        };
        // XP once per level layout, for at most 5 layouts: winning the same map again is practice, not new mastery.
        var creditWin = function() {
          var sig = gsHash(levelSig()), wl = Object.assign({}, GS_GAME.isObj(_gs.wonLevels) ? _gs.wonLevels : {});
          if (!wl[sig] && Object.keys(wl).length < 5) {
            wl[sig] = 1;
            if (typeof awardStemXP === 'function') awardStemXP('gameStudio', 10, 'won a playtest of a new level');
          }
          return { wonLevels: wl, everWon: true };
        };
        function processMove(input) {
          var w0 = _gsPlayRef.current || playWorld;
          if (!isPlaying || !w0 || w0.won || w0.dead) return;
          var w = GS_E.step(w0, input, engineS);
          if (w === w0) return;
          w.fc = Object.assign({}, w0.fc || {});
          w.fired.forEach(function(id) { w.fc[id] = (w.fc[id] || 0) + 1; });
          if (typeof w0.inp === 'string') { w.inp = w0.inp.length < GS_GAME.MAX_INPUTS ? w0.inp + GS_GAME.KEY_CH[input] : w0.inp; w.sl = w0.sl; }
          _gsPlayRef.current = w;
          var snd = sounds.on ? gsSoundOfTurn(w, w0) : null;
          if (snd) gsPlaySound(sounds.set[snd]);
          if (w.fx) gsEmitPlayFx(w.fx.fx, w.fx.fy, w.fx.tx, w.fx.ty, gridW, gridH, w.fx.kind);
          var patch = { playWorld: w, playMessage: playMsgText(w), ruleFires: w.fc };
          if (w.won && !w0.won) {
            Object.assign(patch, creditWin()); patch.playWon = true;
            patch.lab = GS_GAME.addRun(lab, curLevel, w, 'won', _gs.tester);
            if (gameRun) patch.gameRun = { done: gameRun.done.concat([{ m: w.moves, h: w.hurts, s: w.score, t: gameRun.tries }]), tries: 1, lives: gameRun.lives };
            if (addToast) addToast('🏆 ' + __alloT('stem.gamestudio.toast_win', 'You win! Score: {score}').replace('{score}', w.score), 'success');
          } else if (w.dead && !w0.dead) {
            patch.playDead = true;
            patch.lab = GS_GAME.addRun(lab, curLevel, w, 'dead', _gs.tester);
            if (addToast) addToast('💀 ' + __alloT('stem.gamestudio.toast_over', 'Game over!'), 'error');
          }
          upd(patch);
        }

        // Keys for play: arrows / WASD to move, Space to jump in side view.
        function onPlayKey(e) {
          var k = e.key, input = null;
          if (k === 'ArrowUp' || k === 'w' || k === 'W') input = 'ArrowUp';
          else if (k === 'ArrowDown' || k === 's' || k === 'S') input = 'ArrowDown';
          else if (k === 'ArrowLeft' || k === 'a' || k === 'A') input = 'ArrowLeft';
          else if (k === 'ArrowRight' || k === 'd' || k === 'D') input = 'ArrowRight';
          else if (k === ' ' || k === 'Spacebar') input = 'Space';
          // In a whole game, Enter goes on from a won level without leaving the keyboard.
          else if (k === 'Enter' && gameRun && playWon && game.cur < levelCount - 1) { e.preventDefault(); nextLevel(); return; }
          if (!input) return;
          e.preventDefault();
          if (!isPlaying) { startChosen(); return; }
          if (playWon || playDead) return;
          processMove(input);
        }

        // Map edits go through here so Undo can step back.
        var setTiles = function(nt, opts) {
          var hst = _gsHist.current;
          if (!(opts && opts.noHistory)) {
            hst.past.push(mapNow());
            if (hst.past.length > 40) hst.past.shift();
            hst.future = [];
          }
          // A changed map ends any game in progress, so the next Play uses the new map.
          var endGame = isPlaying ? endGamePatch() : {};
          if (isPlaying) _gsPlayRef.current = null;
          upd(Object.assign(endGame, { tiles: nt }, (opts && opts.extra) || {}));
        };
        // One Undo step: the map with its size and type. (Loading a level used to change those for good:
        // Undo brought back a 24-wide map inside a 16-wide grid.)
        var mapNow = function() { return { tiles: tiles, gridW: gridW, gridH: gridH, gameType: gameType }; };
        var stepBack = function(from, to) {
          if (!from.length) return;
          to.push(mapNow());
          var m = from.pop(), endGame = isPlaying ? endGamePatch() : {}, sized = m.gridW !== gridW || m.gridH !== gridH || m.gameType !== gameType;
          if (isPlaying) _gsPlayRef.current = null;
          upd(Object.assign(endGame, { tiles: m.tiles }, sized ? { gridW: m.gridW, gridH: m.gridH, gameType: m.gameType, tileCur: 0 } : {}));
        };
        var undoMap = function() { stepBack(_gsHist.current.past, _gsHist.current.future); };
        var redoMap = function() { stepBack(_gsHist.current.future, _gsHist.current.past); };
        // Put a ready-made level on the open map. With several levels it names this level, not the whole game.
        var loadStarter = function(st, extra) {
          var names = levelCount > 1 ? { levels: GS_GAME.renameLevel(game, st.name).list } : { projectName: st.name };
          setTiles(Object.assign({}, st.tiles), { extra: Object.assign({ gameType: st.type, gridW: 16, gridH: 12 }, names, extra || {}) });
        };
        // Sprite pixel edits go through here so Undo can step back. A drag adds one step.
        var setSpritePixels = function(np, opts) {
          var sh = _gsSpHist.current;
          if (!(opts && opts.noHistory)) {
            sh.past.push(spritePixels);
            if (sh.past.length > 40) sh.past.shift();
            sh.future = [];
          }
          upd(Object.assign({ spritePixels: np }, (opts && opts.extra) || {}));
        };
        var undoSprite = function() {
          var sh = _gsSpHist.current;
          if (!sh.past.length) return;
          sh.future.push(spritePixels);
          upd({ spritePixels: sh.past.pop() });
        };
        var redoSprite = function() {
          var sh = _gsSpHist.current;
          if (!sh.future.length) return;
          sh.past.push(spritePixels);
          upd({ spritePixels: sh.future.pop() });
        };
        // Draw or Erase one pixel (and its mirror twin). Null when nothing would change.
        var spriteStroke = function(base, sx, sy) {
          var np = Object.assign({}, base), changed = false;
          (spriteMirror ? [sx + ',' + sy, (15 - sx) + ',' + sy] : [sx + ',' + sy]).forEach(function(k) {
            if (spriteTool === 'erase') { if (np[k]) { delete np[k]; changed = true; } }
            else if (np[k] !== spriteColor) { np[k] = spriteColor; changed = true; }
          });
          return changed ? np : null;
        };
        // Drag drawing on the sprite grid: the same pointer approach as the map. Mouse always;
        // touch only when the Paint / Scroll toggle says Paint, so a finger can still scroll the page.
        var spriteDragOk = spriteTool === 'draw' || spriteTool === 'erase';
        // Read live each render, like the map's toggle.
        var spriteCoarse = false;
        try { spriteCoarse = typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(any-pointer: coarse)').matches; } catch (_) { spriteCoarse = false; }
        var spriteDragPaint = function(i) {
          var sh = _gsSpHist.current;
          if (!(i >= 0 && i < 256) || sh.lastIdx === i) return;
          sh.lastIdx = i;
          var np = spriteStroke(sh.live || spritePixels, i % 16, Math.floor(i / 16));
          if (!np) return;
          var first = !sh.painted;
          sh.painted = true; sh.live = np;
          setSpritePixels(np, first ? null : { noHistory: true });
        };
        var spriteEndDrag = function(e) {
          var sh = _gsSpHist.current;
          if (sh.ptr == null || (e && e.pointerId != null && sh.ptr !== e.pointerId)) return;
          // The click that follows a drawn press must not draw (and add an Undo step) again.
          if (sh.painted) sh.skipClickUntil = Date.now() + 450;
          sh.ptr = null; sh.live = null; sh.painted = false; sh.lastIdx = -1;
        };
        var spritePxAt = function(cx, cy) {
          var el = null;
          try { el = document.elementFromPoint(cx, cy); } catch (_) { el = null; }
          var cell = el && el.closest ? el.closest('[data-gs-pxi]') : null;
          return cell ? Number(cell.getAttribute('data-gs-pxi')) : -1;
        };
        var spritePointer = {
          onPointerDown: function(e) {
            if (!spriteDragOk) return;
            var isMouse = e.pointerType === 'mouse';
            if (isMouse ? e.button !== 0 : !_gs.touchPaint) return;
            var sh = _gsSpHist.current;
            sh.ptr = e.pointerId; sh.live = null; sh.painted = false; sh.lastIdx = -1;
            try { if (e.currentTarget.setPointerCapture) e.currentTarget.setPointerCapture(e.pointerId); } catch (_) {}
            spriteDragPaint(spritePxAt(e.clientX, e.clientY));
          },
          onPointerMove: function(e) { if (_gsSpHist.current.ptr === e.pointerId) spriteDragPaint(spritePxAt(e.clientX, e.clientY)); },
          onPointerUp: spriteEndDrag, onPointerCancel: spriteEndDrag, onLostPointerCapture: spriteEndDrag
        };
        var cleanTiles = GS_GAME.cleanTiles;
        var playersOnMap = countTile(tiles, 'player');
        // Put keyboard focus on something that is about to appear.
        var focusSoon = function(id) { setTimeout(function() { try { var el = document.getElementById(id); if (el) el.focus(); } catch (_) {} }, 60); };
        // The playtested versions of the open level: all, the ones with playtests, and the layout on the map now.
        var labView = function() {
          var vers = GS_GAME.versionsOf(lab, curLevel.id), now = vers.length ? GS_GAME.sigIn(lab, curLevel) : '';
          return { vers: vers, now: now, played: vers.filter(function(s) { return lab.runs.some(function(r) { return r.v === s; }); }),
            name: function(s) { return (s === now ? __alloT('stem.gamestudio.ver_now', 'Version {n} (the map now)') : __alloT('stem.gamestudio.ver_n', 'Version {n}')).replace('{n}', lab.vers[s] ? lab.vers[s].no : '?'); } };
        };
        var whatHurt = function(k) { return k === 'rule' ? __alloT('stem.gamestudio.hurt_rule', 'a rule') : tileName(k); };
        // The whole game as a file, and as the copy kept for Undo import.
        var gameFile = function(px) { return GS_GAME.toFile({ name: projectName, list: game.list, carryLives: carryLives, looks: looks, sprites: sprites, spritePixels: px ? spritePixels : null, feel: GS_GAME.isObj(_gs.feel) ? feel : null, sounds: GS_GAME.isObj(_gs.sounds) ? sounds : null }); };
        // Open a game from a file or a share code. The game that was open is kept, so one click brings it back.
        var importGame = function(data, fallback) {
          var g = GS_GAME.fromFile(data);
          if (!g) throw new Error('No game in this file');
          var had = levelCount > 1 || Object.keys(tiles).length > 0;
          _gsHist.current = { past: [], future: [] };
          _gsPlayRef.current = null;
          var patch = Object.assign({ playMessage: null, playWon: false, playDead: false, gameRun: null }, GS_GAME.levelsPatch(g.list, 0), {
            projectName: g.name || fallback, carryLives: g.carryLives, sprites: g.sprites, looks: gsCleanLooks(g.looks), feel: g.feel ? GS_REALTIME.cleanFeel(g.feel) : null, sounds: g.sounds ? gsCleanSounds(g.sounds) : null, lab: null, deletedLevel: null, levelCurve: null, replay: null, mapHeat: null, heatVer: null, cmpA: null, cmpB: null,
            importBackup: had ? { name: projectName, levels: game.list, cur: game.cur, carryLives: carryLives, sprites: sprites, looks: looks, feel: GS_GAME.isObj(_gs.feel) ? feel : null, sounds: GS_GAME.isObj(_gs.sounds) ? sounds : null, spritePixels: spritePixels, lab: lab } : null
          });
          if (g.list.length < 2) { patch.levels = null; patch.levelIdx = 0; }
          if (g.hasPixels) { patch.spritePixels = gsCleanPixels(g.spritePixels); _gsSpHist.current = { past: [], future: [] }; }
          upd(patch);
          return g;
        };
        var undoImport = function() {
          var b = GS_GAME.isObj(_gs.importBackup) ? _gs.importBackup : null, list = b ? GS_GAME.cleanList(b.levels) : [];
          if (!list.length) { upd({ importBackup: null }); return; }
          _gsHist.current = { past: [], future: [] }; _gsSpHist.current = { past: [], future: [] };
          _gsPlayRef.current = null;
          upd(Object.assign({}, GS_GAME.levelsPatch(list, GS_GAME.int(b.cur, 0, list.length - 1, 0)), { projectName: GS_GAME.text(b.name, 200) || 'My Game', carryLives: b.carryLives === true, sprites: GS_GAME.isObj(b.sprites) ? b.sprites : {},
            looks: gsCleanLooks(b.looks), feel: GS_GAME.isObj(b.feel) ? GS_REALTIME.cleanFeel(b.feel) : null, sounds: GS_GAME.isObj(b.sounds) ? gsCleanSounds(b.sounds) : null, spritePixels: gsCleanPixels(b.spritePixels), lab: GS_GAME.cleanLab(b.lab), importBackup: null, deletedLevel: null, levelCurve: null, replay: null, mapHeat: null }));
          say(__alloT('stem.gamestudio.import_undone', 'Your game from before is back.'));
          if (addToast) addToast('↩️ ' + __alloT('stem.gamestudio.import_undone', 'Your game from before is back.'), 'success');
          focusSoon('gs-tab-projects');
        };

        // Event code generator (for display)
        function genCode(rule) {
          var lines = [];
          if (rule.trigger === 'onKey') lines.push('if (input.' + (rule.param || 'ArrowUp') + ') {');
          else if (rule.trigger === 'onCollide') lines.push('if (collision(\'' + (rule.param || 'wall') + '\')) {');
          else if (rule.trigger === 'onTimer') lines.push('if (moves % ' + (GS_E.timerN(rule.param) || 'N') + ' === 0) {');
          else if (rule.trigger === 'onStart') lines.push('onGameStart(() => {');
          else if (rule.trigger === 'onTalk') lines.push('onInteract(\'talk\', () => {');
          // "Only if" is an if inside the rule: the rule starts, then checks.
          var cond = GS_E.canHaveCond(evSprite, rule.trigger || 'onKey') ? GS_E.cleanCond(rule.cond) : null, from = lines.length;
          if (cond) lines.push('  if (' + condCode(cond) + ') {');
          var dirs = { up: 'y -= speed', down: 'y += speed', left: 'x -= speed', right: 'x += speed', 'toward-player': 'moveToward(player)', random: 'moveRandom()' };
          if (rule.action === 'move') lines.push('  sprite.' + (dirs[rule.actionParam] || 'y -= speed') + ';');
          else if (rule.action === 'collect') lines.push('  score += 1;');
          else if (rule.action === 'destroy') lines.push('  ' + (rule.actionParam || 'self') + '.destroy();');
          else if (rule.action === 'winGame') lines.push('  gameWin();');
          else if (rule.action === 'loseLife') lines.push('  lives -= 1;');
          else if (rule.action === 'jump') lines.push('  sprite.vy = -' + ((rule.actionParam || 3) * 2) + ';');
          else if (rule.action === 'gravity') lines.push('  physics.gravity = ' + (rule.actionParam === 'on') + ';');
          else if (rule.action === 'say') lines.push('  showDialog(' + JSON.stringify(GS_E.cleanSay(rule.text)) + ');');
          else if (rule.action === 'aiTalk') lines.push('  const reply = await callAI(npcPrompt);', '  showDialog(reply);');
          else lines.push('  ' + (rule.action || 'noop') + '();');
          if (cond) { for (var li = from + 1; li < lines.length; li++) lines[li] = '  ' + lines[li]; lines.push('  }'); }
          lines.push(rule.trigger === 'onStart' || rule.trigger === 'onTalk' ? '});' : '}');
          return lines.join('\n');
        }

        // ============================================================
        // PLAYTEST LAB (inside the Play tab, closed until opened)
        // ============================================================
        var labPanel = function() {
          var open = _gs.labOpen === true, here = lab.runs.filter(function(r) { return r.lv === curLevel.id; }).length;
          var head = h('summary', { id: 'gs-lab-summary', className: 'p-3 text-xs font-bold text-indigo-950 cursor-pointer', style: { minHeight: '44px' }, onClick: function(e) { e.preventDefault(); upd({ labOpen: !open }); } },
            '🔬 ' + __alloT('stem.gamestudio.lab_title', 'Playtest lab: replay games and compare versions') + (here ? ' (' + here + ')' : ''));
          if (!open) return h('details', { className: 'gs-panel rounded-2xl bg-white border-2 border-indigo-300', 'data-gs-lab': 'true' }, head);
          var V = labView(), mine = lab.runs.filter(function(r) { return r.lv === curLevel.id; }).slice().reverse();
          var shown = _gs.labAll === true ? mine : mine.slice(0, 5);
          var btn = 'px-3 rounded-lg text-xs font-bold text-indigo-950 bg-white border border-indigo-600 hover:bg-indigo-50';
          var h4 = function(t) { return h('h4', { className: 'text-sm font-black text-indigo-950 m-0' }, t); };
          var one = function(n) { return n == null ? '-' : String(Math.round(n * 10) / 10); };
          var result = function(r) { return r.r === 'won' ? '🏆 ' + __alloT('stem.gamestudio.run_won', 'Won') : r.r === 'dead' ? '💀 ' + __alloT('stem.gamestudio.run_dead', 'Out of lives') : '⏹ ' + __alloT('stem.gamestudio.run_quit', 'Stopped early'); };
          var lostTo = function(r) {
            var c = {};
            r.hurt.forEach(function(q) { c[q[2]] = (c[q[2]] || 0) + 1; });
            return Object.keys(c).map(function(k) { return whatHurt(k) + ' ×' + c[k]; }).join(', ');
          };
          // Which replay is open: a saved playtest, or the engine's own route
          var rep = null, run = _gs.replay === 'best' ? null : lab.runs.filter(function(r) { return r.n === _gs.replay && r.lv === curLevel.id; })[0];
          if (run) rep = { level: GS_GAME.verLevel(lab.vers[run.v]), keys: run['in'], lives: run.sl, title: __alloT('stem.gamestudio.rp_title', 'Replay of playtest {n}: {result}').replace('{n}', run.n).replace('{result}', result(run)), cut: run.m > run['in'].length };
          else if (_gs.replay === 'best' && _gsBest.current && _gsBest.current.sig === gsHash(levelSig() + JSON.stringify(engineOpts))) rep = _gsBest.current;
          var watchBest = function() {
            var b = gsSolveCached(tiles, gridW, gridH, engineOpts);
            if (b.winnable !== true) { say(__alloT('stem.gamestudio.rp_no_best', 'The engine has no winning route to show for this level.')); if (addToast) addToast(__alloT('stem.gamestudio.rp_no_best', 'The engine has no winning route to show for this level.'), 'info'); return; }
            _gsBest.current = { sig: gsHash(levelSig() + JSON.stringify(engineOpts)), level: { tiles: tiles, gridW: gridW, gridH: gridH, gameType: gameType, events: events, rules: rulesCfg }, keys: GS_GAME.toKeys(b.inputs), title: b.exact === false ? __alloT('stem.gamestudio.rp_found_title', 'A route the engine found') : __alloT('stem.gamestudio.rp_best_title', 'The engine\'s best route') };
            upd({ replay: 'best' }); focusSoon('gs-replay-box');
          };
          var note = lab.notes.filter(function(n) { return n.v === V.now; })[0];
          var draft = typeof _gs.noteDraft === 'string' ? _gs.noteDraft : note ? note.t : '';
          // Compare two versions
          var a = V.played.indexOf(_gs.cmpA) >= 0 ? _gs.cmpA : V.played[V.played.length - 2], b = V.played.indexOf(_gs.cmpB) >= 0 ? _gs.cmpB : V.played[V.played.length - 1];
          var compare = V.played.length > 1 && a && b && (function() {
            var sa = GS_GAME.stats(lab, a), sb = GS_GAME.stats(lab, b), d = GS_GAME.diffVers(lab.vers[a], lab.vers[b]), few = Math.min(sa.runs, sb.runs);
            var plan = lab.notes.filter(function(n) { return n.v === a; })[0];
            var spot = function(s) { return s.worst ? __alloT('stem.gamestudio.cmp_spot', 'column {x}, row {y} ({n}, {what})').replace('{x}', s.worst.x + 1).replace('{y}', s.worst.y + 1).replace('{n}', s.worst.n).replace('{what}', s.worst.what.map(whatHurt).join(', ')) : __alloT('stem.gamestudio.cmp_no_spot', 'none'); };
            var changes = d.squares.slice(0, 4).map(function(q) { return __alloT('stem.gamestudio.cmp_square', 'Column {x}, row {y}: {a} became {b}').replace('{x}', q.x + 1).replace('{y}', q.y + 1).replace('{a}', tileName(q.from)).replace('{b}', tileName(q.to)); });
            if (d.squares.length > 4) changes.push(__alloT('stem.gamestudio.cmp_more', 'and {n} more squares').replace('{n}', d.squares.length - 4));
            if (d.size) changes.push(__alloT('stem.gamestudio.cmp_size', 'The grid size changed'));
            if (d.type) changes.push(__alloT('stem.gamestudio.cmp_type', 'The game type changed'));
            if (d.events) changes.push(__alloT('stem.gamestudio.cmp_events', 'The Events rules changed'));
            if (d.lives) changes.push(__alloT('stem.gamestudio.cmp_lives', 'Starting lives: {a} became {b}').replace('{a}', d.lives[0]).replace('{b}', d.lives[1]));
            if (d.chase) changes.push(__alloT('stem.gamestudio.cmp_chase', 'Enemy chase range: {a} became {b}').replace('{a}', d.chase[0]).replace('{b}', d.chase[1]));
            var pick = function(label, val, field) {
              return h('label', { className: 'text-xs font-bold text-slate-900 flex items-center gap-1.5' }, label,
                h('select', { value: val, onChange: function(e) { var p = {}; p[field] = e.target.value; upd(p); }, style: { minHeight: '44px' }, className: 'text-xs border border-indigo-600 rounded-lg px-2 bg-white text-slate-900 font-bold' }, V.played.map(function(s) { return h('option', { key: s, value: s }, V.name(s)); })));
            };
            var cell = 'px-2 py-1 border border-slate-300 text-left';
            return h('div', { className: 'space-y-2', 'data-gs-compare': 'true' },
              h('div', { className: 'flex flex-wrap gap-3' }, pick(__alloT('stem.gamestudio.cmp_before', 'Before:'), a, 'cmpA'), pick(__alloT('stem.gamestudio.cmp_after', 'After:'), b, 'cmpB')),
              a === b ? h('p', { className: 'text-xs text-slate-900 m-0' }, __alloT('stem.gamestudio.cmp_same', 'Pick two different versions.')) : h('div', { className: 'space-y-2' },
                plan && h('p', { className: 'text-xs text-slate-900 m-0 p-2 rounded-lg border border-amber-400 bg-amber-50' }, h('strong', null, __alloT('stem.gamestudio.cmp_plan', 'Your plan for version {n}: ').replace('{n}', lab.vers[a].no)), plan.t),
                h('p', { className: 'text-xs font-bold text-slate-900 m-0' }, __alloT('stem.gamestudio.cmp_changed', 'What changed')),
                h('ul', { className: 'text-xs text-slate-900 m-0 pl-5 list-disc' }, changes.map(function(c, i) { return h('li', { key: i }, c); })),
                h('div', { className: 'overflow-x-auto' }, h('table', { className: 'gs-nums text-xs w-full border-collapse text-slate-900' },
                  h('caption', { className: 'sr-only' }, __alloT('stem.gamestudio.cmp_table', 'Playtest numbers before and after')),
                  h('thead', null, h('tr', { className: 'bg-slate-100' }, h('td', { className: cell }), h('th', { scope: 'col', className: cell }, V.name(a)), h('th', { scope: 'col', className: cell }, V.name(b)))),
                  h('tbody', null, [
                    [__alloT('stem.gamestudio.cmp_runs', 'Playtests'), sa.runs, sb.runs],
                    [__alloT('stem.gamestudio.cmp_won', 'Won'), sa.won, sb.won],
                    [__alloT('stem.gamestudio.cmp_quit', 'Stopped early'), sa.quit, sb.quit],
                    [__alloT('stem.gamestudio.cmp_lost', 'Lives lost per playtest (average)'), one(sa.lost), one(sb.lost)],
                    [__alloT('stem.gamestudio.cmp_moves', 'Moves per win (average)'), one(sa.moves), one(sb.moves)],
                    [__alloT('stem.gamestudio.cmp_worst', 'Square that cost the most lives'), spot(sa), spot(sb)]
                  ].map(function(r, i) { return h('tr', { key: i }, h('th', { scope: 'row', className: cell }, r[0]), h('td', { className: cell }, r[1]), h('td', { className: cell }, r[2])); })))),
                (d.kinds > 1 || d.squares.length > 6) && h('p', { className: 'text-xs text-slate-900 m-0' }, '⚠️ ' + __alloT('stem.gamestudio.cmp_many', 'Several things changed at once, so these numbers cannot tell you which one made the difference. Try one small change at a time.')),
                h('p', { className: 'text-xs text-slate-900 m-0' }, (few < 5 ? __alloT('stem.gamestudio.cmp_few', 'Be careful: one version has only {n} playtest(s). With so few, one lucky game or one new player can move the averages.').replace('{n}', few) + ' ' : '') + __alloT('stem.gamestudio.cmp_practice', 'Players also get better with practice, so a new player gives a fairer test than the same player again.'))));
          })();
          return h('details', { className: 'gs-panel rounded-2xl bg-white border-2 border-indigo-300', open: true, 'data-gs-lab': 'true' }, head,
            h('div', { className: 'p-3 pt-0 space-y-4' },
              h('p', { className: 'text-xs text-slate-900 m-0' }, __alloT('stem.gamestudio.lab_intro', 'Every turn-based game you win, lose or stop is saved here (the last {n}, for all levels). Watch what players do, plan one change, then see if the numbers move.').replace('{n}', GS_GAME.MAX_RUNS)),
              h('div', { className: 'flex flex-wrap items-center gap-1.5' },
                h('span', { className: 'text-xs font-bold text-slate-900', id: 'gs-tester-label' }, __alloT('stem.gamestudio.tester', 'Who is playing next?')),
                h('div', { role: 'group', 'aria-labelledby': 'gs-tester-label', className: 'flex flex-wrap gap-1.5' }, [['me', __alloT('stem.gamestudio.tester_me', 'Me, the designer')], ['other', __alloT('stem.gamestudio.tester_other', 'Someone else')]].map(function(o) {
                  var on = (_gs.tester === 'other' ? 'other' : 'me') === o[0];
                  return h('button', { key: o[0], type: 'button', 'aria-pressed': on ? 'true' : 'false', onClick: function() { upd({ tester: o[0] }); }, style: { minHeight: '44px' }, className: 'px-3 rounded-lg text-xs font-bold border ' + (on ? 'bg-indigo-700 text-white border-indigo-800' : 'bg-white text-indigo-950 border-indigo-500 hover:bg-indigo-50') }, o[1]);
                })),
                _gs.tester === 'other' && h('span', { className: 'text-xs text-slate-900' }, __alloT('stem.gamestudio.tester_tip', 'Watch without helping. Where they get stuck is what you came to learn.'))),
              h('div', { className: 'space-y-2' },
                h4(levelCount > 1 ? __alloT('stem.gamestudio.runs_title_lv', 'Playtests of {level}').replace('{level}', levelTitle(game.cur)) : __alloT('stem.gamestudio.runs_title', 'Recent playtests')),
                mine.length === 0 ? h('p', { className: 'text-xs text-slate-900 m-0' }, __alloT('stem.gamestudio.runs_none', 'None yet. Play this level, and it will show up here.'))
                  : h('ul', { className: 'm-0 p-0 list-none space-y-1.5' }, shown.map(function(r) {
                    return h('li', { key: r.n, className: 'flex flex-wrap items-center gap-2 p-2 rounded-lg border border-slate-300 text-xs text-slate-900', 'data-gs-run': r.n },
                      h('span', { className: 'flex-1', style: { minWidth: '180px' } }, h('strong', null, '#' + r.n + ' ' + result(r)), ' · ' + V.name(r.v) + ' · ' + __alloT('stem.gamestudio.run_line', '{m} moves, score {s}').replace('{m}', r.m).replace('{s}', r.sc)
                        + (r.hurt.length ? ' · ' + __alloT('stem.gamestudio.run_lost', 'lives lost: {n} ({what})').replace('{n}', r.hurt.length).replace('{what}', lostTo(r)) : '') + (r.who === 'other' ? ' · ' + __alloT('stem.gamestudio.tester_other', 'Someone else') : '')),
                      h('button', { type: 'button', 'aria-label': __alloT('stem.gamestudio.run_replay_aria', 'Replay playtest {n}').replace('{n}', r.n), 'aria-pressed': run && run.n === r.n ? 'true' : 'false', onClick: function() { upd({ replay: r.n }); focusSoon('gs-replay-box'); }, style: { minHeight: '44px' }, className: btn }, '⏯ ' + __alloT('stem.gamestudio.run_replay', 'Replay')));
                  })),
                h('div', { className: 'flex flex-wrap gap-1.5' },
                  mine.length > 5 && h('button', { type: 'button', onClick: function() { upd({ labAll: _gs.labAll !== true }); }, style: { minHeight: '44px' }, className: btn }, _gs.labAll === true ? __alloT('stem.gamestudio.runs_less', 'Show the last 5') : __alloT('stem.gamestudio.runs_all', 'Show all {n}').replace('{n}', mine.length)),
                  h('button', { type: 'button', onClick: watchBest, style: { minHeight: '44px' }, className: btn }, '🤖 ' + __alloT('stem.gamestudio.rp_best', 'Watch the engine play it')),
                  h('button', { type: 'button', 'data-gs-to-path': 'true', onClick: function() { upd({ tab: 'pathLab', lastGoal: 'pathLab', playMessage: null }); focusSoon('gs-path-title'); }, style: { minHeight: '44px' }, className: btn }, '🧭 ' + __alloT('stem.gamestudio.pf_link', 'How does a computer find the way?')),
                  mine.length > 0 && h('button', { type: 'button', onClick: function() { upd({ tab: 'map', heatOpen: true, mapHeat: 'lost', showDanger: false, heatVer: null, playMessage: null }); focusSoon('gs-heat-summary'); }, style: { minHeight: '44px' }, className: btn }, '🗺️ ' + __alloT('stem.gamestudio.lab_to_map', 'Show them on the map')))),
              rep && h('div', { id: 'gs-replay-box', tabIndex: -1, className: 'space-y-1' },
                h(GsReplay, { React: React, t: __alloT, level: rep.level, keys: rep.keys, startLives: rep.lives, title: rep.title, looks: lookEl, whatHurt: whatHurt, onClose: function() { upd({ replay: null }); focusSoon('gs-lab-summary'); },
                  keyName: function(c) { return ({ U: dirName.up, D: dirName.down, L: dirName.left, R: dirName.right, S: __alloT('stem.gamestudio.key_space', 'Space') })[c] || c; },
                  describe: function(w) { return playMsgText(w, GS_E.settings(GS_GAME.optsOf(rep.level.gameType, rep.level.events, rep.level.rules)).rules.list) || ''; } }),
                rep.cut && h('p', { className: 'text-xs text-slate-900 m-0' }, __alloT('stem.gamestudio.rp_cut', 'This was a long game. The replay shows its first {n} moves.').replace('{n}', rep.keys.length))),
              h('div', { className: 'space-y-2' },
                h4(__alloT('stem.gamestudio.plan_title', 'Plan one change')),
                h('label', { className: 'block text-xs font-bold text-slate-900' }, __alloT('stem.gamestudio.plan_label', 'What I will change, and why'),
                  h('textarea', { rows: 2, maxLength: 300, value: draft, onChange: function(e) { upd({ noteDraft: e.target.value }); }, placeholder: __alloT('stem.gamestudio.plan_hint', 'Two players lost lives on the spikes by the key. I will move the key so they have more room.'),
                    className: 'block w-full mt-1 text-xs border border-indigo-600 rounded-lg p-2 bg-white text-slate-900 font-normal' })),
                h('div', { className: 'flex flex-wrap items-center gap-2' },
                  h('button', { type: 'button', 'aria-disabled': draft.trim() ? undefined : 'true', onClick: function() { if (!draft.trim()) return; upd({ lab: GS_GAME.addNote(lab, curLevel, draft), noteDraft: null }); say(__alloT('stem.gamestudio.plan_saved', 'Plan saved with this version of the level.')); }, style: { minHeight: '44px' }, className: btn + (draft.trim() ? '' : ' opacity-50') }, '📌 ' + __alloT('stem.gamestudio.plan_save', 'Save the plan')),
                  note && draft === note.t && h('span', { className: 'text-xs font-bold text-emerald-900' }, '✓ ' + __alloT('stem.gamestudio.plan_saved', 'Plan saved with this version of the level.')),
                  h('button', { type: 'button', onClick: function() { stopGame({ tab: 'map' }); focusSoon('gs-tab-map'); }, style: { minHeight: '44px' }, className: btn }, '✏️ ' + __alloT('stem.gamestudio.plan_go', 'Go and change it')))),
              h('div', { className: 'space-y-2' },
                h4(__alloT('stem.gamestudio.cmp_title', 'Did the change work? Compare two versions')),
                compare || h('p', { className: 'text-xs text-slate-900 m-0' }, __alloT('stem.gamestudio.cmp_none', 'Play this version, change one thing on the map, and play again. Then the two versions show up here side by side.')))));
        };
        // ============================================================
        // RENDER
        // ============================================================
        var lessonsDoneCount = Object.keys(learnCompleted).length;
        var challengesDoneCount = Object.keys(challengeCompleted).length;
        var tileCount = Object.keys(tiles).length;
        var activeBrushInfo = TILE_MAP[selectedTile] || TILE_MAP.grass;
        var mainTab = goalIds.indexOf(gsTab) >= 0 ? 'learnHub' : gsTab;
        // The Learn group opens on the view the student used last.
        var goGsTab = function(id) {
          var view = id === 'learnHub' ? (goalIds.indexOf(_gs.lastGoal) >= 0 ? _gs.lastGoal : 'learn') : id;
          var patch = { tab: view, playMessage: null };
          if (goalIds.indexOf(view) >= 0) patch.lastGoal = view;
          upd(patch);
          try { var el = document.getElementById('gs-tab-' + id); if (el) el.focus(); } catch (_) {}
        };
        var tabKeyFor = function(ids, cur) {
          return function(e) {
            var idx = ids.indexOf(cur), next = null;
            if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = ids[(idx + 1) % ids.length];
            else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = ids[(idx - 1 + ids.length) % ids.length];
            else if (e.key === 'Home') next = ids[0];
            else if (e.key === 'End') next = ids[ids.length - 1];
            if (next) { e.preventDefault(); goGsTab(next); }
          };
        };
        var onGsTabKey = tabKeyFor(TABS.map(function(x) { return x.id; }), mainTab);
        var onGoalTabKey = tabKeyFor(goalIds, gsTab);
        // On the Projects view no top tab is selected; Map keeps the tab stop so the row stays reachable.
        var mainStop = TABS.some(function(x) { return x.id === mainTab; }) ? mainTab : 'map';

        return h('div', { id: 'allo-game-studio', className: 'max-w-4xl mx-auto animate-in fade-in duration-300' },

          // ---- STUDIO WORKBENCH HEADER ----
          h('div', { className: 'gs-hero gs-panel mb-4 p-4 rounded-2xl border-2 border-rose-300', style: { background: _bg } },
            h('div', { className: 'flex flex-wrap items-center gap-3' },
              // Bespoke pixel-gamepad emblem SVG
              h('div', { className: 'w-12 h-12 rounded-xl bg-rose-700 flex items-center justify-center shadow-sm shrink-0', 'aria-hidden': 'true' },
                h('svg', { viewBox: '0 0 32 32', width: 28, height: 28, focusable: 'false' },
                  h('rect', { x: 3, y: 9, width: 26, height: 14, rx: 6, fill: '#fff1f2' }),
                  h('rect', { x: 8, y: 14, width: 6, height: 2, rx: 1, fill: '#be123c' }),
                  h('rect', { x: 10, y: 12, width: 2, height: 6, rx: 1, fill: '#be123c' }),
                  h('circle', { cx: 21, cy: 14, r: 1.6, fill: '#be123c' }),
                  h('circle', { cx: 24, cy: 17, r: 1.6, fill: '#7c3aed' })
                )
              ),
              h('div', { className: 'flex-1 min-w-[200px]' },
                h('div', { className: 'flex flex-wrap items-center gap-2' },
                  h('h2', { className: 'text-lg md:text-xl font-black text-rose-950 m-0' }, __alloT('stem.gamestudio.game_design_studio', 'Game Design Studio')),
                  h('span', { className: 'text-[0.6875rem] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white text-rose-800 border border-rose-300' }, __alloT('stem.gamestudio.engine_badge', '2D Game Engine · Tech'))
                ),
                h('p', { className: 'text-xs font-bold text-rose-900 mt-0.5 mb-0' }, __alloT('stem.gamestudio.header_tagline_v2', 'Build a level, play it, change one thing.'))
              ),
              // Live workbench metric pills + the way to Projects (save, load, share)
              h('div', { className: 'flex flex-wrap gap-1.5 items-center' },
                h('button', { id: 'gs-tab-projects', type: 'button', 'aria-current': gsTab === 'projects' ? 'page' : undefined,
                  onClick: function() { upd({ tab: 'projects', playMessage: null }); },
                  style: { minHeight: '44px' },
                  className: 'px-3 py-1 rounded-xl text-xs font-black border-2 cursor-pointer ' + (gsTab === 'projects' ? 'bg-rose-700 text-white border-rose-800' : 'bg-white text-rose-900 border-rose-600 hover:bg-rose-50')
                }, '\ud83d\udcbe ' + __alloT('stem.gamestudio.projects_btn', 'Save & share')),
                // (The tiles-placed count lives in Save & share > Project Stats, so the header fits one row on a phone.)
                h('div', { className: 'px-2.5 py-1 rounded-xl bg-white border border-indigo-300 text-center' },
                  h('div', { className: 'text-[0.625rem] font-bold text-indigo-800 uppercase tracking-wide' }, __alloT('stem.gamestudio.lessons_pill', 'LESSONS')),
                  h('div', { className: 'text-sm font-black text-indigo-950 leading-tight' }, lessonsDoneCount + '/' + LESSONS.length)
                ),
                h('div', { className: 'px-2.5 py-1 rounded-xl bg-white border border-amber-300 text-center' },
                  h('div', { className: 'text-[0.625rem] font-bold text-amber-800 uppercase tracking-wide' }, __alloT('stem.gamestudio.quests_pill', 'CHALLENGES')),
                  h('div', { className: 'text-sm font-black text-amber-950 leading-tight' }, challengesDoneCount + '/' + CHALLENGES.length)
                )
              )
            )
          ),

          // ---- TAB BAR (WAI-ARIA tablist with roving tabindex & arrow keys) ----
          h('div', { role: 'tablist', 'aria-label': __alloT('stem.gamestudio.sections_label', 'Game Design Studio workspaces'), className: 'flex flex-wrap gap-1 mb-4 p-1.5 bg-rose-50 rounded-xl border border-rose-300' },
            TABS.map(function(tab) {
              var isActive = mainTab === tab.id;
              return h('button', { key: tab.id, id: 'gs-tab-' + tab.id, type: 'button',
                role: 'tab', 'aria-selected': isActive ? 'true' : 'false', 'aria-controls': 'gs-tabpanel', tabIndex: mainStop === tab.id ? 0 : -1,
                onClick: function() { goGsTab(tab.id); },
                onKeyDown: onGsTabKey,
                style: { flex: '1 1 auto', minHeight: '44px' },
                className: 'py-2 px-2.5 rounded-lg text-xs font-bold transition-all motion-reduce:transition-none whitespace-nowrap cursor-pointer ' +
                  (isActive ? 'bg-white text-rose-900 shadow-sm border border-rose-700 ring-1 ring-rose-700' : 'text-rose-800 hover:text-rose-950 hover:bg-rose-100 border border-rose-500')
              }, tab.icon + ' ' + tab.label);
            })
          ),

          // Second row, only inside Learn & Goals
          mainTab === 'learnHub' && h('div', { role: 'tablist', 'aria-label': __alloT('stem.gamestudio.goals_tabs_label', 'Learn and goals'), className: 'flex flex-wrap gap-1 -mt-2 mb-4 p-1 bg-indigo-50 rounded-xl border border-indigo-300' },
            GOAL_TABS.map(function(tab) {
              var isActive = gsTab === tab.id;
              return h('button', { key: tab.id, id: 'gs-tab-' + tab.id, type: 'button',
                role: 'tab', 'aria-selected': isActive ? 'true' : 'false', 'aria-controls': 'gs-tabpanel', tabIndex: isActive ? 0 : -1,
                onClick: function() { goGsTab(tab.id); },
                onKeyDown: onGoalTabKey,
                style: { flex: '1 1 auto', minHeight: '44px' },
                className: 'py-1.5 px-2.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer ' +
                  (isActive ? 'bg-white text-indigo-950 shadow-sm border border-indigo-700 ring-1 ring-indigo-700' : 'text-indigo-900 hover:bg-indigo-100 border border-indigo-500')
              }, tab.icon + ' ' + tab.label);
            })
          ),

          gsTab === 'projects' && h('div', { className: 'gs-panel flex flex-wrap items-center justify-between gap-2 -mt-2 mb-3 p-2.5 rounded-xl bg-white border border-rose-300' },
            h('h3', { className: 'text-sm font-black text-rose-900 m-0' }, '💾 ' + __alloT('stem.gamestudio.projects_title', 'Save, load and share your game')),
            h('button', { type: 'button', onClick: function() { goGsTab('map'); }, style: { minHeight: '44px' },
              className: 'px-3 py-1.5 rounded-xl text-xs font-bold text-rose-900 bg-white border border-rose-600 hover:bg-rose-50' }, '← ' + __alloT('stem.gamestudio.back_to_map', 'Back to the map'))
          ),

          h('div', { role: 'tabpanel', id: 'gs-tabpanel', 'aria-labelledby': 'gs-tab-' + gsTab },

          // ============================================================
          // MAP EDITOR TAB
          // ============================================================
          gsTab === 'map' && (function() {
            var check = _gs.levelCheck && _gs.levelCheck.sig === gsHash(levelSig() + JSON.stringify(engineOpts)) ? _gs.levelCheck : null;
            var staleCheck = !!(_gs.levelCheck && !check);
            var routeSet = {};
            if (check && check.winnable && _gs.showRoute && Array.isArray(check.path)) check.path.forEach(function(p) { routeSet[p[0] + ',' + p[1]] = 1; });
            var zone = showDanger ? GS_E.chaseZone(tiles, gridW, gridH, engineOpts) : {};
            var runCheck = function() {
              var r = GS_E.solve(tiles, gridW, gridH, engineOpts);
              var lc = { sig: gsHash(levelSig() + JSON.stringify(engineOpts)), hasPlayer: r.hasPlayer, hasFlag: r.hasFlag, winnable: r.winnable, moves: r.moves, livesLost: r.livesLost, keysUsed: r.keysUsed, coinsReach: r.coinsReach, coinsTotal: r.coinsTotal, reachComplete: r.reachComplete, startLives: r.startLives, path: r.path.slice(0, 400), targets: r.targets, crates: r.crates, exact: r.exact, gates: r.gates, switches: countTile(tiles, 'switch'), flips: r.flips };
              upd({ levelCheck: lc });
            };
            var checkText = function(c) {
              if (!c.hasPlayer) return __alloT('stem.gamestudio.check_no_player', 'No player yet. Put a Player tile where the game should start.');
              if (c.winnable === null) return __alloT('stem.gamestudio.check_too_big', 'This level has too many possibilities for the quick check. Play it to test it.');
              if (!c.winnable && c.hasFlag && c.targets > c.crates) return __alloT('stem.gamestudio.check_few_crates', 'Nobody can win this level: there are {t} targets but only {c} crates, so the flag never opens.').replace('{t}', c.targets).replace('{c}', c.crates);
              if (!c.winnable) return (c.hasFlag ? __alloT('stem.gamestudio.check_no_win', 'Nobody can win this level. The engine tried every way, and none reaches the flag.') : __alloT('stem.gamestudio.check_no_flag', 'Nobody can win this level: there is no Flag (goal) yet.'))
                + (c.gates && !c.switches ? ' ' + __alloT('stem.gamestudio.check_no_switch', 'There is a gate, but no switch to open it.') : '');
              var s = (c.exact === false ? __alloT('stem.gamestudio.check_win_found', 'Yes, it can be won! The engine found a route with {moves} moves that loses {lost} of {lives} lives. This level is too big to try every route, so a better one may exist.') : __alloT('stem.gamestudio.check_win', 'Yes, it can be won! The best route takes {moves} moves and loses {lost} of {lives} lives.')).replace('{moves}', c.moves).replace('{lost}', c.livesLost).replace('{lives}', c.startLives);
              if (c.targets) s += ' ' + __alloT('stem.gamestudio.check_targets', 'It pushes a crate onto all {n} targets first.').replace('{n}', c.targets);
              if (c.keysUsed) s += ' ' + __alloT('stem.gamestudio.check_keys', 'It opens {n} door(s) on the way.').replace('{n}', c.keysUsed);
              if (c.flips) s += ' ' + __alloT('stem.gamestudio.check_flips', 'It presses a switch {n} time(s).').replace('{n}', c.flips);
              return s;
            };
            var coinText = function(c) {
              if (!c.hasPlayer || !c.coinsTotal) return null;
              return '🪙 ' + __alloT('stem.gamestudio.check_coins', 'Coins a player can reach: {a} of {b}.').replace('{a}', c.coinsReach).replace('{b}', c.coinsTotal) + (c.reachComplete || c.coinsReach === c.coinsTotal ? '' : ' ' + __alloT('stem.gamestudio.check_coins_partial', '(at least)'));
            };
            var tool44 = { minHeight: '44px', minWidth: '44px' };
            // ---- Levels ----
            var plainBtn = 'px-3 rounded-lg text-xs font-bold text-slate-900 bg-white border border-slate-500 hover:bg-slate-100 cursor-pointer';
            var addBlank = function() {
              if (levelCount >= GS_GAME.MAX_LEVELS) { say(__alloT('stem.gamestudio.lv_full', 'A game can have up to {n} levels.').replace('{n}', GS_GAME.MAX_LEVELS)); return; }
              applyLevels(GS_GAME.addLevel(game, GS_GAME.newId(game.list, usedIds())), null, __alloT('stem.gamestudio.lv_added', 'Level {n} added. Its map is empty. It starts with the size, type and rules of the level before it.').replace('{n}', game.cur + 2));
              focusSoon('gs-level-open');
            };
            var levelTool = function(label, fn, off, id) {
              return h('button', { type: 'button', id: id, 'aria-disabled': off ? 'true' : undefined, onClick: function() { if (!off) fn(); }, style: { minHeight: '44px' }, className: plainBtn + (off ? ' opacity-50' : '') }, label);
            };
            var levelStrip = levelCount > 1 && h('div', { className: 'gs-panel p-3 rounded-xl border border-rose-200 bg-white space-y-2', 'data-gs-levels': 'true' },
              h('div', { className: 'flex flex-wrap items-center gap-1.5' },
                h('div', { role: 'group', 'aria-label': __alloT('stem.gamestudio.lv_group', 'Levels in this game'), className: 'flex flex-wrap items-center gap-1.5' },
                  game.list.map(function(l, i) {
                    var on = i === game.cur;
                    return h('button', { key: l.id, id: on ? 'gs-level-open' : undefined, type: 'button', 'aria-pressed': on ? 'true' : 'false', 'aria-label': levelTitle(i), onClick: function() { openLevel(i); focusSoon('gs-level-open'); }, style: tool44,
                      className: 'px-3 rounded-lg text-xs font-black border-2 cursor-pointer ' + (on ? 'bg-rose-700 text-white border-rose-800' : 'bg-white text-rose-900 border-rose-600 hover:bg-rose-50') }, (on ? '✏️ ' : '') + (l.name ? (i + 1) + '. ' + l.name : levelName(l, i)));
                  })),
                h('button', { type: 'button', onClick: addBlank, 'aria-label': __alloT('stem.gamestudio.lv_add', 'Add a level'), title: __alloT('stem.gamestudio.lv_add', 'Add a level'), 'aria-disabled': levelCount >= GS_GAME.MAX_LEVELS ? 'true' : undefined, style: tool44,
                  className: 'rounded-lg text-base font-black text-rose-900 bg-white border-2 border-dashed border-rose-600 hover:bg-rose-50 cursor-pointer' + (levelCount >= GS_GAME.MAX_LEVELS ? ' opacity-50' : '') }, '+'),
                h('button', { type: 'button', onClick: function() { startWhole({ tab: 'play', playScope: 'game' }); }, style: { minHeight: '44px' },
                  className: 'px-3 rounded-lg text-xs font-black text-white bg-green-700 hover:bg-green-800 cursor-pointer ml-auto' }, '▶️ ' + __alloT('stem.gamestudio.lv_play_all', 'Play all {n} levels').replace('{n}', levelCount))),
              h('details', null,
                h('summary', { className: 'text-xs font-bold text-rose-800 cursor-pointer py-1' }, '🎬 ' + __alloT('stem.gamestudio.lv_tools', 'Level tools (name, copy, order, delete, what carries over)')),
                h('div', { className: 'space-y-3 pt-2' },
                  h('label', { className: 'block text-xs font-bold text-slate-900' }, __alloT('stem.gamestudio.lv_name', 'Name of level {n}').replace('{n}', game.cur + 1),
                    h('input', { type: 'text', maxLength: 40, value: curLevel.name, placeholder: levelName({}, game.cur), onChange: function(e) { upd({ levels: GS_GAME.renameLevel(game, e.target.value).list, levelIdx: game.cur }); }, style: { minHeight: '44px' },
                      className: 'block w-full max-w-sm mt-1 text-sm border border-rose-600 rounded-lg px-2.5 bg-white text-slate-900' })),
                  h('div', { className: 'flex flex-wrap gap-1.5' },
                    levelTool('⧉ ' + __alloT('stem.gamestudio.lv_copy', 'Copy this level'), function() {
                      applyLevels(GS_GAME.copyLevel(game, GS_GAME.newId(game.list, usedIds()), curLevel.name ? __alloT('stem.gamestudio.lv_copy_name', '{name} copy').replace('{name}', curLevel.name) : ''), null, __alloT('stem.gamestudio.lv_copied', 'Copied. You are now on the copy, level {n}.').replace('{n}', game.cur + 2));
                    }, levelCount >= GS_GAME.MAX_LEVELS),
                    levelTool('← ' + __alloT('stem.gamestudio.lv_earlier', 'Move earlier'), function() { applyLevels(GS_GAME.moveLevel(game, -1), null, __alloT('stem.gamestudio.lv_moved', 'This is now level {n} of {m}.').replace('{n}', game.cur).replace('{m}', levelCount)); }, game.cur === 0),
                    levelTool('→ ' + __alloT('stem.gamestudio.lv_later', 'Move later'), function() { applyLevels(GS_GAME.moveLevel(game, 1), null, __alloT('stem.gamestudio.lv_moved', 'This is now level {n} of {m}.').replace('{n}', game.cur + 2).replace('{m}', levelCount)); }, game.cur === levelCount - 1),
                    levelTool('🗑️ ' + __alloT('stem.gamestudio.lv_delete', 'Delete this level'), function() {
                      var g = GS_GAME.dropLevel(game);
                      applyLevels(g, { deletedLevel: g.gone }, __alloT('stem.gamestudio.lv_deleted', '{level} was deleted.').replace('{level}', levelTitle(game.cur)));
                      focusSoon('gs-level-undo');
                    })),
                  h('fieldset', { className: 'border border-slate-300 rounded-lg p-2.5 m-0' },
                    h('legend', { className: 'text-xs font-bold text-slate-900 px-1' }, __alloT('stem.gamestudio.carry_title', 'What carries over to the next level?')),
                    h('p', { className: 'text-[0.75rem] text-slate-800 m-0 mb-1' }, __alloT('stem.gamestudio.carry_note', 'Score adds up. Keys stay behind, so every door needs a key in its own level. Lives are your choice:')),
                    [{ v: false, t: __alloT('stem.gamestudio.carry_fresh', 'New lives in every level (kinder: one bad level does not spoil the next)') }, { v: true, t: __alloT('stem.gamestudio.carry_lives', 'Carry over the lives you have left (harder: mistakes add up)') }].map(function(o) {
                      return h('label', { key: String(o.v), className: 'gs-row flex items-center gap-2 text-xs font-bold text-slate-900 cursor-pointer', style: { minHeight: '44px' } },
                        h('input', { type: 'radio', name: 'gs-carry', checked: carryLives === o.v, onChange: function() { upd({ carryLives: o.v }); } }), o.t);
                    })),
                  levelTool('📶 ' + __alloT('stem.gamestudio.lv_see_curve', 'See the difficulty across your levels'), function() { upd({ tab: 'diffHunt', lastGoal: 'diffHunt', playMessage: null }); focusSoon('gs-tab-diffHunt'); }))));
            var gone = GS_GAME.isObj(_gs.deletedLevel) ? GS_GAME.cleanLevel(_gs.deletedLevel.level) : null;
            var deletedBar = gone && h('div', { role: 'status', className: 'flex flex-wrap items-center gap-2 p-2.5 rounded-xl border-2 border-amber-400 bg-amber-50 text-xs font-bold text-amber-950', 'data-gs-deleted': 'true' },
              h('span', null, '🗑️ ' + __alloT('stem.gamestudio.lv_deleted', '{level} was deleted.').replace('{level}', gone.name || __alloT('stem.gamestudio.lv_the', 'The level'))),
              h('button', { type: 'button', id: 'gs-level-undo', style: { minHeight: '44px' }, className: plainBtn, onClick: function() {
                var g = GS_GAME.putBack(game, _gs.deletedLevel);
                if (!g) { say(__alloT('stem.gamestudio.lv_full', 'A game can have up to {n} levels.').replace('{n}', GS_GAME.MAX_LEVELS)); return; }
                applyLevels(g, { deletedLevel: null }, __alloT('stem.gamestudio.lv_back', 'The level is back.')); focusSoon('gs-level-open');
              } }, '↩️ ' + __alloT('stem.gamestudio.lv_put_back', 'Put it back')),
              h('button', { type: 'button', style: { minHeight: '44px' }, className: plainBtn, onClick: function() { upd({ deletedLevel: null }); focusSoon('gs-tab-map'); } }, __alloT('stem.gamestudio.dismiss', 'Dismiss')));
            // ---- What playtests show, drawn on the map (one layer at a time) ----
            var LV = lab.runs.length ? labView() : null;
            var heatOn = LV && LV.played.length && (_gs.mapHeat === 'lost' || _gs.mapHeat === 'walk') ? _gs.mapHeat : null;
            // Both layers write a number on each square, so only one shows at a time.
            if (heatOn) showDanger = false;
            var heatSig = !LV || !LV.played.length ? null : LV.played.indexOf(_gs.heatVer) >= 0 ? _gs.heatVer : LV.played.indexOf(LV.now) >= 0 ? LV.now : LV.played[LV.played.length - 1];
            var heatVer = heatSig ? lab.vers[heatSig] : null, heatFits = !!heatVer && heatVer.gridW === gridW && heatVer.gridH === gridH;
            var heat = heatOn && heatFits ? GS_GAME.heat(lab, heatSig) : null, heatMap = heat ? (heatOn === 'lost' ? heat.hurt : heat.walk) : {}, heatTop = 1;
            Object.keys(heatMap).forEach(function(k) { heatTop = Math.max(heatTop, heatMap[k]); });
            var heatPanel = LV && LV.played.length > 0 && h('details', { className: 'gs-panel p-2.5 rounded-xl border border-indigo-300 bg-white', open: !!_gs.heatOpen, 'data-gs-heat': 'true' },
              h('summary', { id: 'gs-heat-summary', className: 'text-xs font-bold text-indigo-950 cursor-pointer py-1', onClick: function(e) { e.preventDefault(); upd({ heatOpen: !_gs.heatOpen }); } }, '👣 ' + __alloT('stem.gamestudio.heat_title', 'Show playtests on the map')),
              _gs.heatOpen && h('div', { className: 'space-y-2 pt-2' },
                h('div', { className: 'flex flex-wrap items-center gap-1.5' },
                  h('div', { role: 'group', 'aria-label': __alloT('stem.gamestudio.heat_group', 'What to show on the map'), className: 'flex flex-wrap gap-1.5' },
                    [[null, __alloT('stem.gamestudio.heat_off', 'Nothing')], ['lost', '✕ ' + __alloT('stem.gamestudio.heat_lost', 'Where lives were lost')], ['walk', '👣 ' + __alloT('stem.gamestudio.heat_walk', 'Where players walked')]].map(function(o) {
                      return h('button', { key: String(o[0]), type: 'button', 'aria-pressed': heatOn === o[0] ? 'true' : 'false', onClick: function() { upd(o[0] ? { mapHeat: o[0], showDanger: false } : { mapHeat: null }); }, style: { minHeight: '44px' },
                        className: 'px-3 rounded-lg text-xs font-bold border cursor-pointer ' + (heatOn === o[0] ? 'bg-indigo-700 text-white border-indigo-800' : 'bg-white text-indigo-950 border-indigo-500 hover:bg-indigo-50') }, o[1]);
                    })),
                  LV.played.length > 1 && h('label', { className: 'text-xs font-bold text-slate-900 flex items-center gap-1.5' }, __alloT('stem.gamestudio.heat_ver', 'From:'),
                    h('select', { value: heatSig, onChange: function(e) { upd({ heatVer: e.target.value }); }, style: { minHeight: '44px' }, className: 'text-xs border border-indigo-600 rounded-lg px-2 bg-white text-slate-900 font-bold' },
                      LV.played.map(function(s) { return h('option', { key: s, value: s }, LV.name(s)); })))),
                heatOn && !heatFits && h('p', { className: 'text-xs font-bold text-amber-900 m-0' }, __alloT('stem.gamestudio.heat_size', 'That version had a different grid size, so its marks do not fit this map.')),
                heat && h('p', { className: 'text-xs text-slate-900 m-0' }, (heatOn === 'lost' ? __alloT('stem.gamestudio.heat_lost_note', 'Striped squares with a number: lives lost there, in {n} playtest(s) of {ver}.') : __alloT('stem.gamestudio.heat_walk_note', 'Dotted squares with a number: moves that ended there, in {n} playtest(s) of {ver}. Squares with no number were never used.')).replace('{n}', heat.runs).replace('{ver}', LV.name(heatSig))
                  + (heatSig !== LV.now ? ' ' + __alloT('stem.gamestudio.heat_old', 'The map has changed since then.') : '')),
                heat && (Object.keys(heatMap).length
                  ? h('ol', { className: 'text-xs text-slate-900 m-0 pl-5 list-decimal' }, Object.keys(heatMap).sort(function(a, b) { return heatMap[b] - heatMap[a]; }).slice(0, 3).map(function(k) {
                      var p = k.split(',');
                      return h('li', { key: k }, (heatOn === 'lost' ? __alloT('stem.gamestudio.heat_li_lost', 'Column {x}, row {y}: {n} lost ({what})').replace('{what}', Object.keys(heat.what[k]).map(whatHurt).join(', ')) : __alloT('stem.gamestudio.heat_li_walk', 'Column {x}, row {y}: {n} move(s)')).replace('{x}', Number(p[0]) + 1).replace('{y}', Number(p[1]) + 1).replace('{n}', heatMap[k]));
                    }))
                  : h('p', { className: 'text-xs text-slate-900 m-0' }, __alloT('stem.gamestudio.heat_none', 'No lives were lost in these playtests.')))));
            // ---- Drag painting (mouse, and touch when the Paint/Scroll toggle says Paint) ----
            // Read live each render, so a tablet with a keyboard dock or a touch laptop gets the toggle too.
            var coarse = false;
            try { coarse = typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(any-pointer: coarse)').matches; } catch (_) { coarse = false; }
            var touchPaint = !!_gs.touchPaint;
            var dragOk = brushTool === 'brush' || brushTool === 'eraser';
            // ---- Line and box tools: drag from corner to corner, or pick the start and then the end ----
            var shapeOn = brushTool === 'line' || brushTool === 'rect' || brushTool === 'box';
            var goodShape = function(s) { return shapeOn && s && s.lv === curLevel.id && s.W === gridW && s.a < gridW * gridH && s.b < gridW * gridH ? s : null; };
            var shape = goodShape(gsShape);
            var setShape = function(s) {
              _gsHist.current.shape = s ? { a: s.a, b: s.b, armed: !!s.armed, lv: curLevel.id, W: gridW } : null;
              setGsShapeState(_gsHist.current.shape);
            };
            // One Player per level, so a shape puts the Player only where you finish.
            var shapeSquares = function(s) { return selectedTile === 'player' ? [s.b] : GS_GAME.shapeCells(brushTool, s.a, s.b, gridW); };
            var inShape = {}, shapeCount = 0;
            if (shape) shapeSquares(shape).forEach(function(i) { inShape[i] = 1; shapeCount++; });
            var sayStart = function() { say(__alloT('stem.gamestudio.shape_started', 'Start set. Move to the other end, then press Enter. Escape cancels.')); };
            var finishShape = function(s) {
              setShape(null);
              var nt = Object.assign({}, tiles), n = 0;
              shapeSquares(s).forEach(function(i) {
                var k = (i % gridW) + ',' + Math.floor(i / gridW);
                if ((nt[k] || 'empty') === selectedTile) return;
                if (selectedTile === 'player') Object.keys(nt).forEach(function(pk) { if (nt[pk] === 'player') delete nt[pk]; });
                n++;
                if (selectedTile === 'empty') delete nt[k]; else nt[k] = selectedTile;
              });
              if (n) setTiles(nt);
              say(__alloT('stem.gamestudio.shape_done', 'Changed {n} squares to {tile}. Undo takes back the whole shape.').replace('{n}', n).replace('{tile}', tileName(selectedTile)));
            };
            // A click, a tap or Enter on one square: the first sets the start, the second finishes.
            var shapeTap = function(i) {
              var s = goodShape(_gsHist.current.shape);
              if (s && s.armed) finishShape({ a: s.a, b: i });
              else { setShape({ a: i, b: i, armed: true }); sayStart(); }
            };
            var shapeDown = function(i) { var s = goodShape(_gsHist.current.shape); setShape(s && s.armed ? { a: s.a, b: i, armed: true } : { a: i, b: i }); };
            var shapeMove = function(i) { var s = goodShape(_gsHist.current.shape); if (s && i >= 0 && s.b !== i) setShape({ a: s.a, b: i, armed: s.armed }); };
            var shapeUp = function(cancelled) {
              var s = goodShape(_gsHist.current.shape);
              if (!s) return;
              if (cancelled) setShape(null);
              else if (s.armed || s.a !== s.b) finishShape(s);
              else { setShape({ a: s.a, b: s.b, armed: true }); sayStart(); }
            };
            var cellIndexAt = function(cx, cy) {
              var el = null;
              try { el = document.elementFromPoint(cx, cy); } catch (_) { el = null; }
              var cell = el && el.closest ? el.closest('[data-gs-cell]') : null;
              return cell ? Number(cell.getAttribute('data-gs-cell')) : -1;
            };
            // One drag builds on its own latest map (events can arrive before React re-renders),
            // and only its first square adds an Undo step, so Undo takes back the whole drag.
            var dragPaint = function(i) {
              var hst = _gsHist.current;
              if (!(i >= 0 && i < gridW * gridH) || hst.lastIdx === i) return;
              hst.lastIdx = i;
              var k = (i % gridW) + ',' + Math.floor(i / gridW);
              var nt = Object.assign({}, hst.live || tiles);
              if (brushTool === 'eraser') { if (!nt[k]) return; delete nt[k]; }
              else {
                if (nt[k] === selectedTile || (selectedTile === 'empty' && !nt[k])) return;
                if (selectedTile === 'player') Object.keys(nt).forEach(function(pk) { if (nt[pk] === 'player') delete nt[pk]; });
                if (selectedTile === 'empty') delete nt[k]; else nt[k] = selectedTile;
              }
              var first = !hst.painted;
              hst.painted = true; hst.live = nt;
              setTiles(nt, first ? null : { noHistory: true });
            };
            var endDrag = function(e) {
              var hst = _gsHist.current;
              if (hst.ptr == null || (e && e.pointerId != null && hst.ptr !== e.pointerId)) return;
              // The click that follows a painted press must not paint (and add an Undo step) again.
              if (hst.painted || shapeOn) hst.skipClickUntil = Date.now() + 450;
              hst.ptr = null; hst.live = null; hst.painted = false; hst.lastIdx = -1;
              if (shapeOn) shapeUp(e && e.type !== 'pointerup');
            };
            var gridPointer = {
              onPointerDown: function(e) {
                if (!dragOk && !shapeOn) return;
                var isMouse = e.pointerType === 'mouse';
                if (isMouse ? e.button !== 0 : !touchPaint) return;
                if (shapeOn && cellIndexAt(e.clientX, e.clientY) < 0) return;
                var hst = _gsHist.current;
                hst.ptr = e.pointerId; hst.live = null; hst.painted = false; hst.lastIdx = -1;
                try { if (e.currentTarget.setPointerCapture) e.currentTarget.setPointerCapture(e.pointerId); } catch (_) {}
                (shapeOn ? shapeDown : dragPaint)(cellIndexAt(e.clientX, e.clientY));
              },
              onPointerMove: function(e) {
                var held = _gsHist.current.ptr === e.pointerId;
                // With the start set, the preview follows the mouse even when no button is down.
                if (shapeOn) { if (held || (shape && shape.armed && e.pointerType === 'mouse')) shapeMove(cellIndexAt(e.clientX, e.clientY)); }
                else if (held) dragPaint(cellIndexAt(e.clientX, e.clientY));
              },
              onPointerUp: endDrag, onPointerCancel: endDrag, onLostPointerCapture: endDrag
            };
            return h('div', { className: 'space-y-3' },

            // ---- Start here: pick a level, play it, change one thing, play again ----
            h('div', { className: 'gs-panel p-3 rounded-xl border border-rose-200 bg-white space-y-2.5' },
              h('p', { className: 'text-xs font-bold text-rose-900 m-0' }, __alloT('stem.gamestudio.start_steps', '1. Pick a level  →  2. Play it  →  3. Change one thing  →  4. Play again')),
              h('details', { 'data-gamestudio-quick-load': 'true' },
                h('summary', { className: 'text-xs font-extrabold text-rose-900 cursor-pointer py-1' }, __alloT('stem.gamestudio.quick_load', 'Quick-Load Level:') + ' (' + STARTERS.length + ')'),
                h('div', { className: 'flex flex-wrap items-center gap-2 mt-2' },
                  STARTERS.map(function(st) {
                    return h('button', { key: st.name, type: 'button',
                      onClick: function() { loadStarter(st); if (addToast) addToast('🎮 Loaded "' + st.name + '"!', 'success'); },
                      style: { minHeight: '44px' },
                      className: 'px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-900 border border-rose-500 hover:border-rose-600 hover:bg-rose-100 transition-colors motion-reduce:transition-none cursor-pointer'
                    }, st.icon + ' ' + st.name);
                  })
                )
              ),
              h('div', { className: 'flex flex-wrap items-center gap-2' },
                h('button', { type: 'button', onClick: function() { startGame({ tab: 'play' }); },
                  style: { minHeight: '44px' },
                  className: 'px-4 py-2 rounded-xl text-sm font-black text-white bg-green-700 hover:bg-green-800 shadow-md cursor-pointer'
                }, '▶️ ' + __alloT('stem.gamestudio.play_this_level', 'Play this level')),
                h('button', { type: 'button', onClick: runCheck,
                  style: { minHeight: '44px' },
                  className: 'px-3 py-2 rounded-xl text-xs font-bold text-indigo-900 bg-indigo-50 border border-indigo-500 hover:bg-indigo-100 cursor-pointer'
                }, '🧪 ' + __alloT('stem.gamestudio.test_level', 'Can it be won? Test it')),
                levelCount === 1 && h('button', { type: 'button', onClick: addBlank, style: { minHeight: '44px' },
                  className: 'px-3 py-2 rounded-xl text-xs font-bold text-rose-900 bg-white border border-dashed border-rose-600 hover:bg-rose-50 cursor-pointer' }, '+ ' + __alloT('stem.gamestudio.lv_add', 'Add a level')),
                h('div', { className: 'flex gap-1 ml-auto' },
                  h('button', { type: 'button', onClick: undoMap, disabled: !_gsHist.current.past.length, 'aria-label': __alloT('stem.gamestudio.undo', 'Undo map change'), title: __alloT('stem.gamestudio.undo', 'Undo map change'), style: tool44,
                    className: 'rounded-lg text-base border border-slate-500 bg-white text-slate-800 hover:bg-slate-100 disabled:opacity-40 cursor-pointer' }, '↶'),
                  h('button', { type: 'button', onClick: redoMap, disabled: !_gsHist.current.future.length, 'aria-label': __alloT('stem.gamestudio.redo', 'Redo map change'), title: __alloT('stem.gamestudio.redo', 'Redo map change'), style: tool44,
                    className: 'rounded-lg text-base border border-slate-500 bg-white text-slate-800 hover:bg-slate-100 disabled:opacity-40 cursor-pointer' }, '↷'),
                  tileCount > 0 && h('button', { type: 'button',
                    onClick: function() { setTiles({}); },
                    style: { minHeight: '44px' },
                    className: 'px-2.5 rounded-lg text-xs font-bold bg-white text-slate-700 border border-slate-500 hover:bg-slate-100 cursor-pointer'
                  }, '🧹 ' + __alloT('stem.gamestudio.clear_map', 'Clear Map'))
                )
              ),
              playMessage && !isPlaying && h('div', { role: 'status', className: 'text-xs font-bold text-amber-900 bg-amber-50 border border-amber-300 rounded-lg px-2.5 py-1.5' }, playMessage),
              (playersOnMap > 1) && h('div', { className: 'text-xs font-bold text-amber-900 bg-amber-50 border border-amber-300 rounded-lg px-2.5 py-1.5' },
                __alloT('stem.gamestudio.warn_players', 'There are {n} Player tiles. Only the top-left one plays; the others are ignored.').replace('{n}', playersOnMap))
            ),

            deletedBar,
            levelStrip,

            // ---- Game type (changes the rules) + one disclosure for the rest ----
            h('div', { className: 'gs-panel p-3 rounded-xl border border-rose-200 bg-white flex flex-wrap gap-3 items-center' },
              h('label', { className: 'flex items-center gap-1.5 text-xs font-bold text-rose-800' },
                __alloT('stem.gamestudio.type_label', 'Type:'),
                h('select', {
                  value: gameType,
                  onChange: function(e) { upd({ gameType: e.target.value }); },
                  'aria-label': __alloT('stem.gamestudio.game_type', 'Game type'),
                  style: { minHeight: '44px' },
                  className: 'text-xs border border-rose-600 rounded-lg px-2 py-1.5 bg-white text-slate-900 font-bold'
                },
                  h('option', { value: 'topdown' }, __alloT('stem.gamestudio.top_down', '🔽 Top-Down')),
                  h('option', { value: 'platformer' }, __alloT('stem.gamestudio.platformer', '🏃 Platformer')),
                  h('option', { value: 'puzzle' }, __alloT('stem.gamestudio.puzzle', '🧩 Puzzle'))
                )
              ),
              h('span', { className: 'text-[0.75rem] text-slate-700' }, gameType === 'platformer'
                ? __alloT('stem.gamestudio.type_rule_side', 'Side view: gravity pulls you down 1 square each move. Up (or Space) jumps 3 squares when you stand on something.')
                : gameType === 'puzzle'
                  ? __alloT('stem.gamestudio.type_rule_puzzle', 'Puzzle: walk into a crate to push it one square (no pulling). The flag stays locked until a crate sits on every target.')
                  : __alloT('stem.gamestudio.type_rule_top', 'Top-down: no gravity. Move one square at a time in any direction.')),
              h('label', { className: 'flex items-center gap-1.5 ml-auto text-xs font-bold text-orange-900 cursor-pointer px-2.5 rounded-lg bg-orange-50 border border-orange-300', style: { minHeight: '44px' } },
                h('input', { type: 'checkbox', checked: showDanger, onChange: function() { upd({ showDanger: !showDanger, mapHeat: null }); } }),
                __alloT('stem.gamestudio.danger_map', '⚠️ Danger Map')
              ),
              h('details', { className: 'w-full' },
                h('summary', { className: 'text-xs font-bold text-rose-800 cursor-pointer py-1' }, '⚙️ ' + __alloT('stem.gamestudio.more_map_settings', 'More map settings (grid size, AI map)')),
                h('div', { className: 'flex flex-wrap gap-3 items-center pt-2' },
                  h('label', { className: 'flex items-center gap-1.5 text-xs font-bold text-rose-800' },
                    __alloT('stem.gamestudio.grid_label', 'Grid:'),
                    h('select', {
                      value: gridW + 'x' + gridH,
                      onChange: function(e) {
                        var p = e.target.value.split('x'), nw = parseInt(p[0], 10), nh = parseInt(p[1], 10);
                        // Keep everything that still fits instead of wiping the map.
                        setTiles(cleanTiles(tiles, nw, nh), { extra: { gridW: nw, gridH: nh, tileCur: 0 } });
                      },
                      'aria-label': __alloT('stem.gamestudio.grid_size', 'Grid size'),
                      className: 'text-xs border border-rose-600 rounded-lg px-2 py-1.5 bg-white text-slate-900 font-bold'
                    },
                      ['8x6','12x8','16x12','20x15','24x18'].map(function(s) { return h('option', { key: s, value: s }, s); })
                    )
                  ),
                  // AI Map Gen
                  callGemini && h('button', { type: 'button', onClick: function() {
                      if (aiPrompt && String(aiPrompt).trim()) {
                        var _gsChecker = (window.__alloShared && window.__alloShared.SafetyContentChecker) || window.SafetyContentChecker || null;
                        var _gsFlags = null;
                        try { _gsFlags = (_gsChecker && _gsChecker.check) ? _gsChecker.check(String(aiPrompt)) : null; } catch (_) { _gsFlags = null; }
                        var _gsCrit = Array.isArray(_gsFlags) && _gsFlags.find(function(f) { return f && f.severity === 'critical' && !(f.category === 'harm_to_others' && /^(attack|shoot)$/i.test(String(f.match || '').trim())); });
                        if (_gsCrit) {
                          if (typeof ctx.onSafetyFlag === 'function') {
                            try { ctx.onSafetyFlag(Object.assign({}, _gsCrit, { source: 'stem_gameStudio_map_prompt', context: String(aiPrompt).slice(0, 100), aiGenerated: false })); } catch (_) {}
                          }
                          upd({ aiLoading: false, aiResult: 'Paused for safety — please talk to a trusted adult, call or text 988, or text HOME to 741741. You are not alone.' });
                          return;
                        }
                      }
                      upd({ aiLoading: true });
                      var prompt = 'Generate a ' + gridW + 'x' + gridH + ' tile map for a ' + gameType + ' game as JSON. ' +
                        'Use ONLY these tile IDs: empty, grass, water, wall, lava, ice, sand, path, door, key, coin, gem, flag, spikes, heart, portal, platform, player, enemy, npc, treasure, crate, target, switch, gate. A gate stays shut until the player steps on a switch, so never use a gate without a switch. ' +
                        'Return ONLY a JSON object like {"tiles":{"0,0":"grass","1,0":"wall",...}} where keys are "x,y". ' +
                        'Include exactly 1 player, 1 flag (goal), 3-5 enemies, 5-10 coins, 1-2 keys and doors, and appropriate terrain. ' +
                        (aiPrompt ? 'Theme: ' + aiPrompt + '. ' : '') + 'No markdown, no explanation, ONLY the JSON.';
                      callGemini(prompt).then(function(res) {
                        try {
                          var clean = res.replace(/```json\s*/gi, '').replace(/```/g, '').trim();
                          var parsed = JSON.parse(clean, function(k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
                          if (parsed && parsed.tiles) { setTiles(cleanTiles(parsed.tiles, gridW, gridH), { extra: { aiLoading: false, aiResult: '✅ Map generated! Test it: can it be won?' } }); }
                          else upd({ aiLoading: false, aiResult: '⚠️ Invalid format' });
                        } catch(e) { upd({ aiLoading: false, aiResult: '❌ Parse error' }); }
                      }).catch(function() { upd({ aiLoading: false, aiResult: '❌ AI error' }); });
                    },
                    disabled: aiLoading,
                    'aria-busy': aiLoading,
                    'aria-label': aiLoading ? __alloT('stem.gamestudio.a11y_generating_game_asset', 'Generating game asset') : __alloT('stem.gamestudio.a11y_ai_generate_game_asset', 'AI generate game asset'),
                    className: 'px-3 py-1.5 text-xs font-bold text-white rounded-lg transition-all motion-reduce:transition-none ' +
                      (aiLoading ? 'bg-gray-500' : 'bg-gradient-to-r from-purple-700 to-pink-700 hover:from-purple-800 hover:to-pink-800 shadow-sm')
                  }, aiLoading ? '⏳ Generating...' : '✨ AI Generate')
                ),
                callGemini && h('div', { className: 'flex gap-2 pt-2' },
                  h('input', {
                    type: 'text', value: aiPrompt,
                    onChange: function(e) { upd({ aiPrompt: e.target.value }); },
                    placeholder: __alloT('stem.gamestudio.theme_forest_maze_ice_castle_dungeon', 'Theme: forest maze, ice castle, dungeon...'),
                    'aria-label': __alloT('stem.gamestudio.ai_map_generation_theme', 'AI map generation theme'),
                    className: 'flex-1 text-xs border border-rose-600 rounded-lg px-2.5 py-2 bg-white text-slate-900'
                  }),
                  aiResult && h('span', { className: 'text-xs font-bold self-center ' + (aiResult.charAt(0) === '✅' ? 'text-green-700' : 'text-red-700') }, aiResult)
                )
              )
            ),

            // ---- Tile palette + brush tools; the chosen tile's rule is always written out ----
            h('div', { className: 'gs-panel p-3.5 rounded-xl border border-rose-200 bg-white' },
              h('div', { className: 'flex flex-wrap items-center gap-2 mb-2.5' },
                h('span', { className: 'text-xs font-extrabold text-rose-900 uppercase tracking-wide' }, __alloT('stem.gamestudio.tiles', 'Tiles')),
                h('span', { className: 'inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-900 border border-rose-300' },
                  h('span', { style: { display: 'inline-block', width: 10, height: 10, borderRadius: 3, background: activeBrushInfo.color, border: '1px solid rgba(15,23,42,0.3)' } }),
                  (activeBrushInfo.emoji ? activeBrushInfo.emoji + ' ' : '') + tileName(activeBrushInfo.id) + ' · ' + ({ brush: __alloT('stem.gamestudio.tool_brush', 'brush'), fill: __alloT('stem.gamestudio.tool_fill', 'fill'), eraser: __alloT('stem.gamestudio.tool_eraser', 'eraser'), eyedropper: __alloT('stem.gamestudio.tool_pick', 'pick a tile'), line: __alloT('stem.gamestudio.tool_line', 'line'), rect: __alloT('stem.gamestudio.tool_rect', 'box outline'), box: __alloT('stem.gamestudio.tool_box', 'filled box') })[brushTool]
                ),
                h('div', { className: 'flex gap-1 ml-auto' },
                  [{ id: 'brush', icon: '✏️', label: __alloT('stem.gamestudio.map_tool_brush', 'Map tool: Brush') }, { id: 'fill', icon: '🪣', label: __alloT('stem.gamestudio.map_tool_fill', 'Map tool: Fill') }, { id: 'eraser', icon: '🧹', label: __alloT('stem.gamestudio.map_tool_eraser', 'Map tool: Eraser') }, { id: 'eyedropper', icon: '💧', label: __alloT('stem.gamestudio.map_tool_eyedropper', 'Map tool: Pick a tile from the map') }].map(function(bt) {
                    return h('button', { type: 'button', key: bt.id,
                      'aria-pressed': brushTool === bt.id,
                      onClick: function() { upd({ brushTool: bt.id }); },
                      style: tool44,
                      className: 'px-2.5 py-1.5 rounded-lg text-sm border transition-all motion-reduce:transition-none cursor-pointer ' + (brushTool === bt.id ? 'bg-rose-100 border-rose-600 shadow-inner' : 'border-slate-500 hover:bg-rose-50'),
                      'aria-label': bt.label,
                      title: bt.label
                    }, bt.icon);
                  }),
                  h('button', { type: 'button', 'aria-pressed': shapeOn ? 'true' : 'false', 'aria-expanded': shapeOn ? 'true' : 'false', onClick: function() { setShape(null); upd({ brushTool: shapeOn ? 'brush' : 'line' }); }, style: tool44,
                    'aria-label': __alloT('stem.gamestudio.map_tool_shapes', 'Map tool: Lines and boxes'), title: __alloT('stem.gamestudio.map_tool_shapes', 'Map tool: Lines and boxes'),
                    className: 'px-2.5 py-1.5 rounded-lg text-sm border transition-all motion-reduce:transition-none cursor-pointer ' + (shapeOn ? 'bg-rose-100 border-rose-600 shadow-inner' : 'border-slate-500 hover:bg-rose-50') }, '📐')
                )
              ),
              shapeOn && h('div', { className: 'mb-2.5 p-2 rounded-lg border border-rose-300 bg-rose-50 space-y-1.5', 'data-gs-shapes': 'true' },
                h('div', { role: 'group', 'aria-label': __alloT('stem.gamestudio.shape_group', 'Which shape'), className: 'flex flex-wrap gap-1.5' },
                  [['line', '╱ ' + __alloT('stem.gamestudio.shape_line', 'Line')], ['rect', '▢ ' + __alloT('stem.gamestudio.shape_rect', 'Box outline')], ['box', '■ ' + __alloT('stem.gamestudio.shape_box', 'Filled box')]].map(function(o) {
                    return h('button', { key: o[0], type: 'button', 'aria-pressed': brushTool === o[0] ? 'true' : 'false', onClick: function() { upd({ brushTool: o[0] }); }, style: { minHeight: '44px' },
                      className: 'px-3 rounded-lg text-xs font-bold border cursor-pointer ' + (brushTool === o[0] ? 'bg-rose-700 text-white border-rose-800' : 'bg-white text-rose-950 border-rose-600 hover:bg-rose-50') }, o[1]);
                  }),
                  shape && shape.armed && h('button', { type: 'button', onClick: function() { setShape(null); }, style: { minHeight: '44px' }, className: plainBtn }, __alloT('stem.gamestudio.shape_cancel', 'Cancel this shape'))),
                h('p', { className: 'text-[0.75rem] text-slate-900 m-0' }, shape && shape.armed ? __alloT('stem.gamestudio.shape_hint_end', 'Now pick the other end. The dashed squares show what will change ({n}).').replace('{n}', shapeCount)
                  : __alloT('stem.gamestudio.shape_hint', 'Drag from one end to the other. Or pick the start, then pick the end. On a keyboard: Enter, arrow keys, Enter.'))),
              h('div', { className: 'flex flex-wrap gap-1.5' },
                TILE_PALETTE.map(function(t) {
                  return h('button', { type: 'button', key: t.id,
                    'aria-label': tileName(t.id),
                    'aria-pressed': selectedTile === t.id,
                    onClick: function() { upd({ selectedTile: t.id, brushTool: shapeOn ? brushTool : 'brush' }); },
                    className: 'relative rounded-lg border-2 flex items-center justify-center text-base transition-all motion-reduce:transition-none cursor-pointer ' +
                      (selectedTile === t.id ? 'border-rose-700 ring-2 ring-rose-300 shadow-sm scale-105' : 'border-slate-500 hover:border-rose-600'),
                    style: { background: t.color, width: '44px', height: '44px' },
                    title: tileName(t.id) + ': ' + tileRule(t.id)
                  },
                    // The tile color also sits on a child, so it survives the high-contrast theme's black buttons.
                    h('span', { 'aria-hidden': 'true', className: 'gs-swatch-fill', style: { position: 'absolute', inset: 0, borderRadius: '4px', backgroundColor: t.color } }),
                    h('span', { style: { position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' } }, pieceArt(t.id, '30px') || t.emoji || ''));
                })
              ),
              h('p', { className: 'mt-2 mb-0 text-xs text-slate-800 leading-snug', 'aria-live': 'polite' },
                h('strong', null, (activeBrushInfo.emoji ? activeBrushInfo.emoji + ' ' : '') + tileName(activeBrushInfo.id) + ': '),
                tileRule(activeBrushInfo.id))
            ),

            // ---- Tile grid viewport frame ----
            h('div', {
              className: 'gs-panel rounded-2xl border-2 border-rose-300 bg-slate-900 p-3 overflow-auto',
              style: {
                maxHeight: '560px',
                background: gameType === 'platformer'
                  ? 'linear-gradient(180deg, #0b1936 0%, #172554 54%, #0f172a 100%)'
                  : gameType === 'puzzle'
                    ? 'radial-gradient(circle at 50% 30%, #1e1b4b 0%, #0f172a 65%, #020617 100%)'
                    : 'radial-gradient(circle at 50% 35%, #11243a 0%, #0f172a 68%, #020617 100%)',
                boxShadow: 'inset 0 0 32px rgba(2,6,23,0.72), 0 12px 28px -12px rgba(15,23,42,0.55)'
              }
            },
              h('div', { className: 'flex flex-wrap items-center justify-between gap-2 text-[0.75rem] font-bold text-slate-200 mb-2' },
                h('span', null, '🗺️ ' + projectName + (levelCount > 1 ? ' · ' + levelTitle(game.cur) : '') + ' (' + gridW + '×' + gridH + ')'),
                showDanger && engineS.chase === 0 && !engineS.rules.enemy ? h('span', { className: 'text-amber-200' }, __alloT('stem.gamestudio.danger_no_chase', 'Enemy chase range is 0: enemies only patrol. Yellow rings mark squares that hurt.')) : showDanger && h('span', { className: 'text-amber-200' }, '⚠️ ' + __alloT('stem.gamestudio.danger_legend', 'Red = an enemy can chase you there (enemies chase when you are {n} or fewer steps away). Number = how many enemies. Yellow ring = it hurts.').replace('{n}', engineS.chase))
              ),
              // Touch screens: choose what a finger drag on the map does. Taps always paint.
              coarse && h('div', { className: 'flex flex-wrap items-center gap-2 mb-2' },
                h('div', { role: 'group', 'aria-label': __alloT('stem.gamestudio.touch_mode_label', 'What a finger drag on the map does'), className: 'inline-flex rounded-xl overflow-hidden border-2 border-rose-300' },
                  [{ on: false, icon: '✋', label: __alloT('stem.gamestudio.touch_scroll', 'Scroll') }, { on: true, icon: '🖌️', label: __alloT('stem.gamestudio.touch_paint', 'Paint') }].map(function(m) {
                    var act = touchPaint === m.on;
                    return h('button', { key: m.label, type: 'button', 'aria-pressed': act ? 'true' : 'false', onClick: function() { upd({ touchPaint: m.on }); },
                      style: { minHeight: '44px', minWidth: '88px' },
                      className: 'px-3 text-xs font-black ' + (act ? 'bg-rose-200 text-rose-950' : 'bg-slate-800 text-slate-100') }, m.icon + ' ' + m.label);
                  })
                ),
                h('span', { className: 'text-[0.75rem] font-bold text-slate-200' }, touchPaint
                  ? (shapeOn ? __alloT('stem.gamestudio.touch_shape_hint', 'Drag a finger from one end to the other. Undo takes back the whole shape.') : dragOk ? __alloT('stem.gamestudio.touch_paint_hint', 'Drag a finger to paint. Undo takes back a whole drag.') : __alloT('stem.gamestudio.touch_paint_tool', 'Drag paints with the Brush or Eraser. Tap to use this tool.'))
                  : __alloT('stem.gamestudio.touch_scroll_hint', 'Drag to scroll the page. Tap a square to paint it.'))
              ),
              h('div', Object.assign({
                role: 'group', className: 'gs-paint-grid',
                'aria-label': __alloT('stem.gamestudio.tile_grid_label', 'Level map. Arrow keys move between tiles; Enter or Space uses the current tool.'),
                style: {
                  touchAction: (coarse && touchPaint && (dragOk || shapeOn)) ? 'none' : undefined,
                  display: 'grid',
                  gridTemplateColumns: 'repeat(' + gridW + ', 1fr)',
                  gap: '1px', background: 'rgba(51,65,85,0.68)', border: '2px solid rgba(148,163,184,0.42)', borderRadius: '10px', overflow: 'hidden',
                  // Cells stay at least 24 px (WCAG 2.5.8) — on a phone the map scrolls sideways inside its frame.
                  maxWidth: Math.max(Math.min(gridW * 30, 720), gridW * 25) + 'px', minWidth: (gridW * 25) + 'px', margin: '0 auto',
                  boxShadow: '0 10px 26px rgba(2,6,23,0.55)'
                }
              }, gridPointer),
                Array.from({ length: gridW * gridH }, function(_, i) {
                  var x = i % gridW, y = Math.floor(i / gridW);
                  var k = x + ',' + y;
                  var tId = TILE_MAP[tiles[k]] ? tiles[k] : 'empty';
                  var tInfo = TILE_MAP[tId] || TILE_MAP.empty;
                  var danger = (showDanger && !GS_E.BLOCK[tId]) ? (zone[k] || 0) : 0;
                  var hurtsHere = showDanger && (tId === 'lava' || tId === 'spikes' || tId === 'enemy');
                  var onRoute = !!routeSet[k];
                  var isSolidTile = tId === 'wall' || tId === 'platform' || tId === 'door' || tId === 'ice' || tId === 'grass' || tId === 'sand';
                  var isBeaconTile = tId === 'player' || tId === 'flag' || tId === 'portal' || tId === 'coin' || tId === 'gem' || tId === 'key' || tId === 'heart' || tId === 'lava' || tId === 'enemy';
                  // Opaque (the same look as the old see-through shades), so the high-contrast yellow grid does not tint them.
                  var emptyShade = (x + y) % 2 === 0 ? '#141c2f' : '#192439';
                  var tileBg = tId === 'empty' ? emptyShade : tInfo.color;
                  var dangerImg = danger > 0 ? 'linear-gradient(rgba(239,68,68,' + Math.min(0.62, 0.2 + danger * 0.14) + '), rgba(239,68,68,' + Math.min(0.62, 0.2 + danger * 0.14) + '))' : undefined;
                  var tileShadow = hurtsHere ? 'inset 0 0 0 2px #fde047'
                    : tId === 'player' ? 'inset 0 0 12px rgba(167,139,250,0.65), 0 0 8px rgba(139,92,246,0.5)'
                    : tId === 'flag' ? 'inset 0 0 12px rgba(52,211,153,0.65)'
                    : tId === 'portal' ? 'inset 0 0 12px rgba(192,132,252,0.7)'
                    : tId === 'lava' ? 'inset 0 0 10px rgba(251,146,60,0.8)'
                    : tId === 'crate' ? 'inset 0 0 0 2px #fbbf24, inset 0 3px 0 rgba(255,255,255,0.25)'
                    : isSolidTile ? 'inset 0 2px 0 rgba(255,255,255,0.28), inset 0 -2px 0 rgba(2,6,23,0.42)'
                    : undefined;
                  var heatN = heatMap[k] || 0;
                  // Marks are patterns with a number, so they never depend on color alone.
                  var heatImg = !heatN ? undefined : heatOn === 'lost' ? 'repeating-linear-gradient(45deg, rgba(127,29,29,0.92) 0 4px, rgba(254,202,202,0.92) 4px 7px)' : 'radial-gradient(circle, #0c4a6e 0 28%, transparent 30%)';
                  var paintTile = function(opts) {
                    if (shapeOn) { shapeTap(i); return; }
                    if (brushTool === 'eyedropper') { upd({ selectedTile: tId, brushTool: 'brush' }); return; }
                    var nt = Object.assign({}, tiles);
                    if (brushTool === 'eraser') { if (!nt[k]) return; delete nt[k]; }
                    else if (brushTool === 'fill' && selectedTile !== 'player') {
                      var target = nt[k] || 'empty';
                      if (target === selectedTile) return;
                      floodFill(nt, x, y, target, selectedTile, gridW, gridH);
                    } else {
                      if (nt[k] === selectedTile) return;
                      // One player: placing the Player moves it here.
                      if (selectedTile === 'player') Object.keys(nt).forEach(function(pk) { if (nt[pk] === 'player') delete nt[pk]; });
                      if (selectedTile === 'empty') delete nt[k]; else nt[k] = selectedTile;
                    }
                    setTiles(nt, opts);
                  };
                  var cellLabel = __alloT('stem.gamestudio.tile_cell', 'Column {x}, row {y}: {tile}').replace('{x}', x + 1).replace('{y}', y + 1).replace('{tile}', tileName(tId))
                    + (heatN ? ', ' + (heatOn === 'lost' ? __alloT('stem.gamestudio.cell_lost', '{n} lives lost here') : __alloT('stem.gamestudio.cell_walked', '{n} moves ended here')).replace('{n}', heatN) : '')
                    + (shape && shape.armed && i === shape.b ? ', ' + __alloT('stem.gamestudio.cell_shape', 'your shape covers {n} squares, Enter finishes it, Escape cancels').replace('{n}', shapeCount) : '')
                    + (onRoute ? ', ' + __alloT('stem.gamestudio.cell_on_route', 'on the best route') : '')
                    + (danger > 0 ? ', ' + __alloT('stem.gamestudio.cell_chase', '{n} enemy can chase you here').replace('{n}', danger) : '');
                  return h('div', {
                    key: k, role: 'button', tabIndex: i === tileCur ? 0 : -1,
                    className: 'gs-tile-cell' + (i === tileCur ? ' gs-tile-cell-cur' : ''),
                    'aria-label': cellLabel,
                    onKeyDown: function(e) {
                      if (e.key === 'Escape' && shape) { e.preventDefault(); e.stopPropagation(); setShape(null); say(__alloT('stem.gamestudio.shape_cancelled', 'Shape cancelled. Nothing changed.')); return; }
                      gsGridKey(e, i, gridW, gridH, 'tileCur', paintTile);
                    },
                    onFocus: function() {
                      if (i !== tileCur) upd({ tileCur: i });
                      if (shape && shape.armed && _gsHist.current.ptr == null) shapeMove(i);
                    },
                    'data-gs-cell': i,
                    'data-gs-preview': inShape[i] ? 'true' : undefined,
                    // Mouse and touch presses paint in the grid's pointer handlers; a click from the
                    // keyboard, a screen reader or a touch tap in Scroll mode paints here.
                    onClick: function() { if (Date.now() < (_gsHist.current.skipClickUntil || 0)) return; paintTile(); },
                    style: {
                      width: '100%', aspectRatio: '1', position: 'relative',
                      backgroundColor: tileBg,
                      backgroundImage: heatImg || dangerImg,
                      backgroundSize: heatN && heatOn === 'walk' ? (heatN > heatTop * 2 / 3 ? '5px 5px' : heatN > heatTop / 3 ? '8px 8px' : '12px 12px') : undefined,
                      boxShadow: tileShadow,
                      cursor: 'crosshair', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 'min(' + Math.min(22, Math.floor(560 / gridW)) + 'px, ' + (62 / gridW).toFixed(2) + 'vw)',
                      userSelect: 'none', minWidth: '12px', minHeight: '12px'
                    }
                  }, heatN ? h('span', { 'aria-hidden': 'true', className: 'gs-danger-num', style: { fontSize: '12px', fontWeight: 900, lineHeight: 1.15, color: '#ffffff', background: heatOn === 'lost' ? '#7f1d1d' : '#0c4a6e', borderRadius: '4px', padding: '0 3px' } }, (heatOn === 'lost' ? '✕' : '') + heatN) : (danger > 0 && (tId === 'empty' || tId === 'grass' || tId === 'path' || tId === 'sand' || tId === 'ice'))
                    ? h('span', { 'aria-hidden': 'true', className: 'gs-danger-num', style: { fontSize: '12px', fontWeight: 900, color: '#ffffff', textShadow: '0 1px 2px #000' } }, danger)
                    : (pieceArt(tId) || (tInfo.emoji ? h('span', { 'aria-hidden': 'true', style: { filter: isBeaconTile ? 'drop-shadow(0 2px 2px rgba(2,6,23,0.72))' : 'drop-shadow(0 1px 1px rgba(2,6,23,0.45))' } }, tInfo.emoji) : '')),
                    inShape[i] === 1 && h('span', { 'aria-hidden': 'true', className: 'gs-shape-preview', style: { position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box', backgroundColor: selectedTile === 'empty' ? '#141c2f' : (TILE_MAP[selectedTile] || TILE_MAP.empty).color, border: '2px dashed #fde047', boxShadow: 'inset 0 0 0 1px #0f172a', pointerEvents: 'none' } }, h('span', null, tileIcon(selectedTile))),
                    onRoute && h('span', { 'aria-hidden': 'true', style: { position: 'absolute', width: '34%', height: '34%', borderRadius: '50%', background: '#fde047', border: '2px solid #713f12', boxShadow: '0 0 4px rgba(0,0,0,0.6)', opacity: 0.92, pointerEvents: 'none' } }));
                })
              )
            ),

            heatPanel,

            // ---- Level check result (from the game engine) ----
            (check || staleCheck) && h('div', { role: 'status', className: 'gs-panel p-3 rounded-xl border-2 ' + (check && check.winnable ? 'border-emerald-400 bg-emerald-50' : 'border-indigo-300 bg-indigo-50') + ' space-y-1.5' },
              staleCheck && h('p', { className: 'text-xs font-bold text-indigo-950 m-0' }, '🔄 ' + __alloT('stem.gamestudio.check_stale', 'You changed the level (or its rules). Test it again to see what changed.')),
              check && h('p', { className: 'text-sm font-bold m-0 ' + (check.winnable ? 'text-emerald-950' : 'text-indigo-950') }, (check.winnable ? '✅ ' : '🧪 ') + checkText(check)),
              check && coinText(check) && h('p', { className: 'text-xs text-slate-800 m-0' }, coinText(check)),
              check && check.winnable && h('label', { className: 'inline-flex items-center gap-2 text-xs font-bold text-emerald-950 cursor-pointer', style: { minHeight: '44px' } },
                h('input', { type: 'checkbox', checked: !!_gs.showRoute, onChange: function() { upd({ showRoute: !_gs.showRoute }); } }),
                __alloT('stem.gamestudio.show_route', 'Show the best route on the map (gold dots)')),
              check && check.exact !== false && h('p', { className: 'text-[0.75rem] text-slate-700 m-0' }, __alloT('stem.gamestudio.check_how', 'How it knows: the game engine plays every possible move, using the same rules as Play, and keeps the route that loses the fewest lives, then takes the fewest moves.'))
            ),

            // Stats bar (pill chips)
            h('div', { className: 'flex flex-wrap gap-2 text-xs text-rose-900 font-bold' },
              [
                '🔍 ' + gridW + '×' + gridH + ' = ' + (gridW * gridH),
                '🧑 Players: ' + countTile(tiles, 'player'),
                '👾 Enemies: ' + countTile(tiles, 'enemy'),
                '🪙 Coins: ' + countTile(tiles, 'coin'),
                '🔑 Keys: ' + countTile(tiles, 'key'),
                '🚪 Doors: ' + countTile(tiles, 'door'),
                '🚩 Flags: ' + countTile(tiles, 'flag')
              ].map(function(stat, si) {
                return h('span', { key: si, className: 'px-2.5 py-1 rounded-full bg-rose-50 border border-rose-200' }, stat);
              })
            )
          );
          })(),


          // ============================================================
          // SPRITE EDITOR TAB
          // ============================================================
          gsTab === 'sprite' && h('div', { className: 'space-y-4' },

            // Presets
            h('div', { className: 'p-3 rounded-xl border border-rose-200 bg-white' },
              h('div', { className: 'text-xs font-bold text-rose-700 mb-2' }, __alloT('stem.gamestudio.sprite_presets', 'Sprite Presets')),
              h('div', { className: 'flex flex-wrap gap-2' },
                SPRITE_PRESETS.map(function(sp) {
                  return h('button', { type: 'button', key: sp.id,
                    'aria-pressed': activeSprite === sp.id,
                    onClick: function() { setSpritePixels(Object.assign({}, sp.pixels), { extra: { activeSprite: sp.id, spriteColor: sp.color } }); },
                    className: 'px-3 py-2 rounded-lg border-2 text-xs font-bold transition-all motion-reduce:transition-none ' +
                      (activeSprite === sp.id ? 'border-rose-600 bg-rose-50 shadow-md' : 'border-slate-500 hover:border-rose-600')
                  }, '\uD83C\uDFA8 ' + sp.name);
                }),
                h('button', { type: 'button', 'aria-label': __alloT('stem.gamestudio.aria_new_sprite', 'New sprite'),
                  onClick: function() { setSpritePixels({}, { extra: { activeSprite: 'custom_' + Date.now(), spriteColor: '#e74c3c' } }); },
                  className: 'px-3 py-2 rounded-lg border-2 border-dashed border-rose-600 text-xs font-bold text-rose-700 hover:bg-rose-50 transition-all motion-reduce:transition-none'
                }, __alloT('stem.gamestudio.new', '\u2795 New'))
              )
            ),

            // Canvas + tools
            h('div', { className: 'flex gap-4 flex-wrap items-start' },
              // 16x16 pixel canvas + Live Multi-Scale SVG Preview
              h('div', { className: 'gs-panel p-3.5 rounded-xl border border-rose-200 bg-white space-y-3', style: { maxWidth: '100%' } },
                // Touch screens: choose what a finger drag on the pixels does (shared with the map). Taps always draw.
                spriteCoarse && h('div', { className: 'flex flex-wrap items-center gap-2' },
                  h('div', { role: 'group', 'aria-label': __alloT('stem.gamestudio.touch_mode_sprite_label', 'What a finger drag on the pixels does'), className: 'inline-flex rounded-xl overflow-hidden border-2 border-rose-700' },
                    [{ on: false, icon: '✋', label: __alloT('stem.gamestudio.touch_scroll', 'Scroll') }, { on: true, icon: '🖌️', label: __alloT('stem.gamestudio.touch_paint', 'Paint') }].map(function(m) {
                      var act = !!_gs.touchPaint === m.on;
                      return h('button', { key: m.label, type: 'button', 'aria-pressed': act ? 'true' : 'false', onClick: function() { upd({ touchPaint: m.on }); },
                        style: { minHeight: '44px', minWidth: '88px' },
                        className: 'px-3 text-xs font-black ' + (act ? 'bg-rose-700 text-white' : 'bg-white text-rose-950') }, m.icon + ' ' + m.label);
                    })
                  ),
                  h('span', { className: 'text-[0.75rem] font-bold text-slate-800', style: { maxWidth: '320px' } }, _gs.touchPaint
                    ? (spriteDragOk ? __alloT('stem.gamestudio.touch_sprite_paint_hint', 'Drag a finger to draw. Undo takes back a whole drag.') : __alloT('stem.gamestudio.touch_sprite_paint_tool', 'Drag draws with Draw or Erase. Tap to fill.'))
                    : __alloT('stem.gamestudio.touch_sprite_scroll_hint', 'Drag to scroll the page. Tap a pixel to draw it.'))
                ),
                h('div', Object.assign({
                  role: 'group', className: 'gs-paint-grid',
                  'aria-label': __alloT('stem.gamestudio.sprite_grid_label', 'Sprite pixels, 16 by 16. Arrow keys move between pixels; Enter or Space uses the current tool.'),
                  style: {
                    touchAction: (spriteCoarse && _gs.touchPaint && spriteDragOk) ? 'none' : undefined,
                    display: 'grid', gridTemplateColumns: 'repeat(16, 1fr)',
                    gap: '1px', background: '#cbd5e1', width: 'min(320px, 100%)', aspectRatio: '1',
                    border: '2px solid #64748b', borderRadius: '10px', overflow: 'hidden'
                  }
                }, spritePointer),
                  Array.from({ length: 256 }, function(_, i) {
                    var sx = i % 16, sy = Math.floor(i / 16);
                    var sk = sx + ',' + sy;
                    var px = spritePixels[sk] || null;
                    var paintPixel = function() {
                      if (spriteTool === 'fill') {
                        var nf = {};
                        for (var fi = 0; fi < 256; fi++) nf[(fi % 16) + ',' + Math.floor(fi / 16)] = spriteColor;
                        setSpritePixels(nf);
                        return;
                      }
                      var np = spriteStroke(spritePixels, sx, sy);
                      if (np) setSpritePixels(np);
                    };
                    return h('div', {
                      key: sk, role: 'button', tabIndex: i === spriteCur ? 0 : -1, 'data-gs-px': 1, 'data-gs-pxi': i,
                      className: i === spriteCur ? 'gs-pixel-cell-cur' : undefined,
                      'aria-label': __alloT('stem.gamestudio.pixel_cell', 'Pixel column {x}, row {y}: {color}').replace('{x}', sx + 1).replace('{y}', sy + 1).replace('{color}', px || __alloT('stem.gamestudio.pixel_empty', 'empty')),
                      onKeyDown: function(e) { gsGridKey(e, i, 16, 16, 'spriteCur', paintPixel); },
                      onFocus: function() { if (i !== spriteCur) upd({ spriteCur: i }); },
                      // Mouse and touch presses draw in the grid's pointer handlers; a click from the
                      // keyboard, a screen reader or a touch tap in Scroll mode draws here.
                      onClick: function() { if (Date.now() < (_gsSpHist.current.skipClickUntil || 0)) return; paintPixel(); },
                      style: {
                        // backgroundColor, not background: high contrast blacks out an inline "background: white", which hid white pixels.
                        backgroundColor: px || (((sx + sy) % 2 === 0) ? '#f1f5f9' : '#e2e8f0'),
                        boxShadow: px ? 'inset 0 1px 0 rgba(255,255,255,0.34), inset 0 -1px 0 rgba(15,23,42,0.22)' : undefined,
                        borderRight: spriteMirror && sx === 7 ? '1px solid rgba(225,29,72,0.55)' : undefined,
                        cursor: 'crosshair'
                      }
                    });
                  })
                ),
                // Live multi-scale SVG preview strip (specular bevel + grounded contact shadow)
                (function() {
                  var keys = Object.keys(spritePixels);
                  var rects = keys.map(function(pk) {
                    var xy = pk.split(',');
                    var rx = parseInt(xy[0], 10), ry = parseInt(xy[1], 10);
                    return h('rect', { key: pk, x: rx, y: ry, width: 1, height: 1, fill: spritePixels[pk] });
                  });
                  var specTop = keys.filter(function(pk) {
                    var xy = pk.split(',');
                    return !spritePixels[xy[0] + ',' + (parseInt(xy[1], 10) - 1)];
                  }).map(function(pk) {
                    var xy = pk.split(',');
                    return h('rect', { key: 'sp' + pk, x: parseInt(xy[0], 10), y: parseInt(xy[1], 10), width: 1, height: 0.28, fill: 'rgba(255,255,255,0.38)' });
                  });
                  return h('div', { className: 'flex items-center justify-between gap-2 pt-2 border-t border-slate-200 flex-wrap' },
                    h('span', { className: 'text-xs font-bold text-slate-700' }, '👁️ ' + __alloT('stem.gamestudio.live_preview', 'Live Sprite Preview')),
                    h('div', { className: 'flex items-center gap-2' },
                      h('div', { className: 'p-1.5 rounded-lg border border-slate-300 bg-slate-50 flex items-center justify-center', title: __alloT('stem.gamestudio.preview_2x_light', '2× light preview') },
                        h('svg', { viewBox: '0 0 16 18', width: 32, height: 36, style: { shapeRendering: 'crispEdges', display: 'block' }, 'aria-hidden': 'true' },
                          keys.length > 0 && h('ellipse', { cx: 8, cy: 16.4, rx: 5.2, ry: 1.1, fill: 'rgba(15,23,42,0.18)', style: { shapeRendering: 'auto' } }),
                          rects, specTop
                        )
                      ),
                      h('div', { className: 'p-1.5 rounded-lg border border-slate-600 flex items-center justify-center', style: { background: 'radial-gradient(circle at 50% 42%, #1e293b 0%, #090e1c 100%)', boxShadow: 'inset 0 0 12px rgba(2,6,23,0.85)' }, title: __alloT('stem.gamestudio.preview_3x_dark', '3× dark arcade preview') },
                        h('svg', { viewBox: '0 0 16 18', width: 48, height: 54, style: { shapeRendering: 'crispEdges', display: 'block' }, 'aria-hidden': 'true' },
                          keys.length > 0 && h('ellipse', { cx: 8, cy: 16.4, rx: 5.5, ry: 1.2, fill: 'rgba(0,0,0,0.55)', style: { shapeRendering: 'auto' } }),
                          h('g', { className: keys.length > 0 ? 'gs-sprite-bob' : undefined }, rects, specTop)
                        )
                      )
                    )
                  );
                })()
              ),

              // Tools panel
              h('div', { className: 'flex-1 space-y-3', style: { minWidth: '180px' } },
                // Color picker
                h('div', { className: 'p-3 rounded-xl border border-rose-200 bg-white' },
                  h('div', { className: 'text-xs font-bold text-rose-700 mb-2' }, __alloT('stem.gamestudio.color', 'Color')),
                  h('input', { 'aria-label': __alloT('stem.gamestudio.color', 'Color'), type: 'color', value: spriteColor, onChange: function(e) { upd({ spriteColor: e.target.value }); }, className: 'w-full h-8 rounded cursor-pointer border border-slate-500' }),
                  h('div', { className: 'flex gap-1 mt-2 flex-wrap' },
                    ['#e74c3c','#f39c12','#f1c40f','#2ecc71','#3498db','#9b59b6','#1abc9c','#ecf0f1','#34495e','#000000','#ffffff','#e67e22'].map(function(c) {
                      return h('button', { type: 'button', 'aria-label': __alloT('stem.gamestudio.aria_sprite_color', 'Sprite color: {name}').split('{name}').join(({ '#e74c3c': __alloT('stem.gamestudio.swatch_red', 'Red'), '#f39c12': __alloT('stem.gamestudio.swatch_orange', 'Orange'), '#f1c40f': __alloT('stem.gamestudio.swatch_yellow', 'Yellow'), '#2ecc71': __alloT('stem.gamestudio.swatch_green', 'Green'), '#3498db': __alloT('stem.gamestudio.swatch_blue', 'Blue'), '#9b59b6': __alloT('stem.gamestudio.swatch_purple', 'Purple'), '#1abc9c': __alloT('stem.gamestudio.swatch_teal', 'Teal'), '#ecf0f1': __alloT('stem.gamestudio.swatch_light_gray', 'Light gray'), '#34495e': __alloT('stem.gamestudio.swatch_dark_slate', 'Dark slate'), '#000000': __alloT('stem.gamestudio.swatch_black', 'Black'), '#ffffff': __alloT('stem.gamestudio.swatch_white', 'White'), '#e67e22': __alloT('stem.gamestudio.swatch_dark_orange', 'Dark orange') })[c] || c),
                        key: c,
                        'aria-pressed': spriteColor === c,
                        onClick: function() { upd({ spriteColor: c }); },
                        className: 'w-7 h-7 rounded border-2 transition-all motion-reduce:transition-none relative ' + (spriteColor === c ? 'border-rose-700 ring-2 ring-rose-300 scale-110' : 'border-slate-500'),
                        style: { background: c }
                      },
                        // The color also sits on a child: the high-contrast theme paints every button black
                        // (and any inline "background: white"), so this uses backgroundColor.
                        h('span', { 'aria-hidden': 'true', className: 'gs-swatch-fill', style: { position: 'absolute', inset: 0, borderRadius: '2px', backgroundColor: c } }));
                    })
                  )
                ),
                // Draw tools
                h('div', { className: 'p-3 rounded-xl border border-rose-200 bg-white' },
                  h('div', { className: 'text-xs font-bold text-rose-700 mb-2' }, __alloT('stem.gamestudio.tools', 'Tools')),
                  h('div', { className: 'flex gap-1' },
                    [{ id: 'draw', icon: '\u270F\uFE0F' }, { id: 'erase', icon: '\uD83E\uDDF9' }, { id: 'fill', icon: '\uD83E\uDEA3' }].map(function(t) {
                      return h('button', { type: 'button', 'aria-label': t.id === 'erase' ? __alloT('stem.gamestudio.aria_sprite_tool_erase', 'Sprite tool: Erase') : t.id === 'fill' ? __alloT('stem.gamestudio.aria_sprite_tool_fill', 'Sprite tool: Fill') : __alloT('stem.gamestudio.aria_sprite_tool_draw', 'Sprite tool: Draw'),
                        key: t.id,
                        'aria-pressed': spriteTool === t.id,
                        onClick: function() { upd({ spriteTool: t.id }); },
                        style: { minHeight: 44 },
                        className: 'flex-1 py-1.5 rounded text-sm transition-all motion-reduce:transition-none border ' + (spriteTool === t.id ? 'bg-rose-200 border-rose-600 shadow-inner font-bold' : 'border-slate-500 hover:bg-rose-50')
                      }, t.icon);
                    })
                  ),
                  h('label', { className: 'flex items-center gap-2 mt-2 text-xs text-rose-600 cursor-pointer' },
                    h('input', { type: 'checkbox', checked: spriteMirror, onChange: function() { upd({ spriteMirror: !spriteMirror }); } }),
                    __alloT('stem.gamestudio.mirror_3', 'Mirror \u2194\uFE0F')
                  ),
                  h('div', { className: 'flex gap-1 mt-2' },
                    h('button', { type: 'button', onClick: undoSprite, disabled: !_gsSpHist.current.past.length, 'aria-label': __alloT('stem.gamestudio.undo_sprite', 'Undo sprite change'), title: __alloT('stem.gamestudio.undo_sprite', 'Undo sprite change'), style: { minHeight: '44px', minWidth: '44px' },
                      className: 'rounded-lg text-base border border-slate-500 bg-white text-slate-800 hover:bg-slate-100 disabled:opacity-40 cursor-pointer' }, '\u21B6'),
                    h('button', { type: 'button', onClick: redoSprite, disabled: !_gsSpHist.current.future.length, 'aria-label': __alloT('stem.gamestudio.redo_sprite', 'Redo sprite change'), title: __alloT('stem.gamestudio.redo_sprite', 'Redo sprite change'), style: { minHeight: '44px', minWidth: '44px' },
                      className: 'rounded-lg text-base border border-slate-500 bg-white text-slate-800 hover:bg-slate-100 disabled:opacity-40 cursor-pointer' }, '\u21B7')
                  )
                ),
                // AI sprite gen
                callImagen && h('div', { className: 'p-3 rounded-xl border border-purple-200 bg-purple-50 space-y-2' },
                  h('div', { className: 'text-xs font-bold text-purple-700' }, __alloT('stem.gamestudio.ai_sprite_tools', '\uD83E\uDD16 AI Sprite Tools')),
                  h('input', { type: 'text', value: aiPrompt, onChange: function(e) { upd({ aiPrompt: e.target.value }); }, placeholder: __alloT('stem.gamestudio.a_fire_breathing_dragon', 'a fire-breathing dragon...'), 'aria-label': __alloT('stem.gamestudio.ai_sprite_generation_prompt', 'AI sprite generation prompt'), className: 'w-full text-xs border border-purple-600 rounded-lg px-2 py-1.5' }),
                  h('button', { type: 'button', onClick: function() {
                      if (!aiPrompt.trim()) return;
                      setAiLoading(true);
                      callImagen('Pixel art game sprite 16x16: ' + aiPrompt + '. Simple, clear, colorful, white background.', 256)
                        .then(function(imgUrl) {
                          var img = new Image(); img.crossOrigin = 'anonymous';
                          img.onload = function() {
                            var c = document.createElement('canvas'); c.setAttribute('aria-hidden', 'true'); c.width = 16; c.height = 16;
                            var cx = c.getContext('2d'); cx.drawImage(img, 0, 0, 16, 16);
                            var data = cx.getImageData(0, 0, 16, 16).data;
                            var np = {};
                            for (var i = 0; i < 256; i++) {
                              var idx = i * 4;
                              if (data[idx + 3] > 50) {
                                np[(i % 16) + ',' + Math.floor(i / 16)] = '#' + ((1 << 24) + (data[idx] << 16) + (data[idx + 1] << 8) + data[idx + 2]).toString(16).slice(1);
                              }
                            }
                            setAiLoading(false);
                            setSpritePixels(np, { extra: { aiResult: '\u2705 Sprite generated!' } });
                          };
                          img.onerror = function() { setAiLoading(false); upd({ aiResult: '\u274C Image load error' }); };
                          img.src = imgUrl;
                        }).catch(function(e) { setAiLoading(false); upd({ aiResult: '\u274C ' + e.message }); });
                    },
                    disabled: aiLoading,
                    className: 'w-full px-3 py-1.5 text-xs font-bold text-white rounded-lg transition-all motion-reduce:transition-none ' +
                      (aiLoading ? 'bg-slate-600' : 'bg-gradient-to-r from-purple-700 to-pink-700 hover:from-purple-800 hover:to-pink-800')
                  }, aiLoading ? '\u23F3 Generating...' : '\u2728 AI Generate Sprite')
                ),
                // Clear
                h('button', { type: 'button', 'aria-label': __alloT('stem.gamestudio.clear_canvas', 'Clear Canvas'),
                  onClick: function() { if (Object.keys(spritePixels).length) setSpritePixels({}); },
                  className: 'w-full py-1.5 text-xs font-bold text-rose-700 border border-rose-600 rounded-lg hover:bg-rose-50 transition-all motion-reduce:transition-none'
                }, __alloT('stem.gamestudio.clear_canvas_2', '\uD83D\uDDD1\uFE0F Clear Canvas'))
              )
            ),

            // ---- Use the drawing as the look of a game piece (Map, Play and the level test) ----
            (function() {
              var hasDrawing = Object.keys(gsCleanPixels(spritePixels)).length > 0;
              var roleName = { player: __alloT('stem.gamestudio.look_player', 'Player'), enemy: __alloT('stem.gamestudio.look_enemy', 'Enemy'), coin: __alloT('stem.gamestudio.look_coin', 'Coin'), flag: __alloT('stem.gamestudio.look_flag', 'Goal flag') };
              var setLook = function(r, px) {
                var nl = Object.assign({}, looks);
                if (px) nl[r] = px; else delete nl[r];
                upd({ looks: nl });
                var msg = px ? __alloT('stem.gamestudio.look_set', 'Your drawing is now the {who} look. The rules did not change.').replace('{who}', roleName[r])
                  : __alloT('stem.gamestudio.look_reset', 'The {who} has its default look again.').replace('{who}', roleName[r]);
                if (addToast) addToast((px ? '\uD83C\uDFA8 ' : '\u21BA ') + msg, 'success');
                if (typeof announceToSR === 'function') { try { announceToSR(msg); } catch (_) {} }
              };
              return h('div', { className: 'gs-panel p-3.5 rounded-xl border-2 border-rose-300 bg-white space-y-2.5' },
                h('h3', { className: 'text-sm font-black text-rose-900 m-0' }, '\uD83C\uDFAE ' + __alloT('stem.gamestudio.looks_title', 'Use your drawing in the game')),
                h('p', { className: 'text-xs text-slate-800 m-0' }, __alloT('stem.gamestudio.looks_intro', 'Pick a piece. Your drawing becomes how it looks on the map and in Play. Only the picture changes: an Enemy with your drawing still chases you, and a Coin is still worth {n} points.').replace('{n}', GS_E.POINTS.coin)),
                !hasDrawing && h('p', { className: 'text-xs font-bold text-amber-900 bg-amber-50 border border-amber-300 rounded-lg px-2.5 py-1.5 m-0' }, __alloT('stem.gamestudio.looks_draw_first', 'Draw something on the pixel grid first (or pick a preset).')),
                h('div', { className: 'grid grid-cols-2 sm:grid-cols-4 gap-2' },
                  LOOK_ROLES.map(function(r) {
                    var custom = !!looks[r];
                    return h('div', { key: r, className: 'p-2 rounded-xl border border-slate-300 bg-slate-50 flex flex-col items-center gap-1.5' },
                      h('div', { 'aria-hidden': 'true', className: 'rounded-lg flex items-center justify-center', style: { width: '48px', height: '48px', background: (TILE_MAP[r] || {}).color || '#334155', fontSize: '26px' } },
                        pieceArt(r, '40px') || (TILE_MAP[r] || {}).emoji || ''),
                      h('div', { className: 'text-xs font-black text-slate-900' }, roleName[r]),
                      h('div', { className: 'text-[0.75rem] text-slate-700' }, custom ? __alloT('stem.gamestudio.look_custom', 'Your drawing') : __alloT('stem.gamestudio.look_default', 'Default look')),
                      h('button', { type: 'button', disabled: !hasDrawing,
                        'aria-label': __alloT('stem.gamestudio.look_use_aria', 'Use my drawing as the {who} look').replace('{who}', roleName[r]),
                        onClick: function() { var px = gsCleanPixels(spritePixels); if (Object.keys(px).length) setLook(r, px); },
                        style: { minHeight: '44px' },
                        className: 'w-full px-2 py-1.5 rounded-lg text-xs font-bold text-white bg-rose-700 hover:bg-rose-800 disabled:bg-slate-400 disabled:cursor-not-allowed'
                      }, __alloT('stem.gamestudio.look_use', 'Use my drawing')),
                      custom && h('button', { type: 'button',
                        'aria-label': __alloT('stem.gamestudio.look_reset_aria', 'Back to the default {who} look').replace('{who}', roleName[r]),
                        onClick: function() { setLook(r, null); },
                        style: { minHeight: '44px' },
                        className: 'w-full px-2 py-1.5 rounded-lg text-xs font-bold text-rose-900 bg-white border border-rose-600 hover:bg-rose-50'
                      }, '\u21BA ' + __alloT('stem.gamestudio.look_reset_btn', 'Default look'))
                    );
                  })
                ),
                Object.keys(looks).length > 0 && h('button', { type: 'button', onClick: function() { goGsTab('map'); }, style: { minHeight: '44px' },
                  className: 'px-3 py-2 rounded-xl text-xs font-bold text-rose-900 bg-rose-50 border border-rose-600 hover:bg-rose-100' }, '\uD83D\uDDFA\uFE0F ' + __alloT('stem.gamestudio.look_see_map', 'See it on the map'))
              );
            })(),
            h(GsSoundLab, { React: React, t: __alloT, sounds: sounds,
              onChange: function(s) { upd({ sounds: s }); },
              done: GS_GAME.isObj(_gs.soundDone) ? _gs.soundDone : {},
              onGoal: function(id) {
                if (GS_GAME.isObj(_gs.soundDone) && _gs.soundDone[id]) return;
                var o = Object.assign({}, GS_GAME.isObj(_gs.soundDone) ? _gs.soundDone : {}); o[id] = 1;
                upd({ soundDone: o });
                if (typeof awardStemXP === 'function') awardStemXP('gameStudio', 5, 'sound lab: ' + id);
              }
            }),
            aiResult && h('div', { className: 'text-xs font-bold ' + (aiResult.charAt(0) === '\u2705' ? 'text-green-600' : 'text-red-500') }, aiResult)
          ),


          // ============================================================
          // EVENTS TAB
          // ============================================================
          gsTab === 'events' && h('div', { className: 'space-y-4' },

            h('div', { className: 'flex items-center justify-between p-2.5 rounded-xl bg-white border border-rose-200' },
              h('h3', { className: 'text-sm font-black text-rose-800' }, __alloT('stem.gamestudio.event_rules', '\u26A1 Event Rules')),
              h('label', { className: 'gs-row flex items-center gap-2 text-xs font-bold text-rose-600 cursor-pointer', style: { minHeight: '44px' } },
                h('input', { type: 'checkbox', checked: advancedCode, onChange: function() { upd({ advancedCode: !advancedCode }); } }),
                __alloT('stem.gamestudio.show_code', '\uD83D\uDCBB Show Code')
              )
            ),

            // Info box
            h('div', { className: 'p-3 rounded-xl border border-blue-200 bg-blue-50 text-xs text-blue-700' },
              h('strong', null, __alloT('stem.gamestudio.how_events_work', 'How Events Work: ')),
              __alloT('stem.gamestudio.how_events_work_body_v2', 'Make "When X happens \u2192 Do Y" rules. Each rule says if Play runs it. Try one: Player, Collides With coin \u2192 Lose Life. Then play and watch what happens.')
            ),

            // Rules that check something first
            (function() {
              var mine = events.player || [];
              var demo = { trigger: 'onCollide', param: 'flag', action: 'stop', actionParam: '', cond: { k: 'coinsLeft' } };
              var has = mine.some(function(r) { var c = GS_E.cleanCond(r.cond); return r.param === 'flag' && r.action === 'stop' && c && c.k === 'coinsLeft'; });
              return h('details', { className: 'p-3 rounded-xl border border-violet-300 bg-white', 'data-gs-if-help': 'true' },
                h('summary', { className: 'text-xs font-bold text-violet-950 cursor-pointer py-1' }, '🧠 ' + __alloT('stem.gamestudio.if_title', 'Make a rule check something first (IF)')),
                h('div', { className: 'space-y-2 pt-2 text-xs text-slate-900' },
                  h('p', { className: 'm-0' }, __alloT('stem.gamestudio.if_body', 'Press "+ Only if" on a rule. Play then checks your condition each time, and runs the rule only when it is true. Programmers call this an if statement.')),
                  h('p', { className: 'm-0' }, __alloT('stem.gamestudio.if_else', 'Want "if this, else that"? Make two rules with opposite conditions, like "every coin is collected" and "some coins are not collected yet".')),
                  h('p', { className: 'm-0' }, __alloT('stem.gamestudio.if_scope', 'Score, keys and coins are counted in the level you are playing, not the whole game.')),
                  has ? h('p', { role: 'status', className: 'm-0 font-bold text-emerald-900' }, '✅ ' + __alloT('stem.gamestudio.if_added', 'The example is in your Player rules. Play it: the flag waits until every coin is collected.'))
                    : h('button', { type: 'button', 'aria-disabled': mine.length >= 8 ? 'true' : undefined, style: { minHeight: '44px' },
                      onClick: function() { if (mine.length < 8) upd({ eventSprite: 'player', events: Object.assign({}, events, { player: mine.concat([demo]) }) }); },
                      className: 'px-3 rounded-lg text-xs font-bold text-white bg-violet-800 hover:bg-violet-900' + (mine.length >= 8 ? ' opacity-50' : '') }, '+ ' + __alloT('stem.gamestudio.if_example', 'Add an example: the flag waits until every coin is collected'))));
            })(),

            // Characters that talk: a small quest made of rules
            (function() {
              var mine = events.npc || [];
              var quest = [
                { trigger: 'onTalk', param: '', action: 'say', actionParam: '', text: __alloT('stem.gamestudio.quest_ask', 'Bring me every coin on this map, please.'), cond: { k: 'coinsLeft' } },
                { trigger: 'onTalk', param: '', action: 'say', actionParam: '', text: __alloT('stem.gamestudio.quest_thanks', 'You found them all. Thank you!'), cond: { k: 'coinsAll' } },
                { trigger: 'onTalk', param: '', action: 'winGame', actionParam: '', cond: { k: 'coinsAll' } }
              ];
              var has = mine.some(function(q) { var c = GS_E.cleanCond(q.cond); return q.action === 'winGame' && c && c.k === 'coinsAll'; }), full = mine.length + 3 > 8;
              var hasNpc = Object.keys(tiles).some(function(k) { return tiles[k] === 'npc'; }), hasCoin = Object.keys(tiles).some(function(k) { return tiles[k] === 'coin'; });
              return h('details', { className: 'p-3 rounded-xl border border-indigo-400 bg-white', 'data-gs-quest-help': 'true' },
                h('summary', { className: 'text-xs font-bold text-indigo-950 cursor-pointer py-1' }, '💬 ' + __alloT('stem.gamestudio.quest_title', 'Make a character talk, or give a quest')),
                h('div', { className: 'space-y-2 pt-2 text-xs text-slate-900' },
                  h('p', { className: 'm-0' }, __alloT('stem.gamestudio.quest_body', 'Pick Say as the action and write the words. The player hears them by walking into the character. A Player rule with Game Starts and Say can tell the story at the beginning.')),
                  h('p', { className: 'm-0' }, __alloT('stem.gamestudio.quest_if', 'With Only if, a character can say one thing before the job is done and another thing after. That is how quests work in big games.')),
                  has ? h('p', { role: 'status', className: 'm-0 font-bold text-emerald-900' }, '✅ ' + __alloT('stem.gamestudio.quest_added', 'The quest is in your Npc rules. Collect every coin, then talk to the character to win.'))
                    : h('button', { type: 'button', 'data-gs-quest-add': 'true', 'aria-disabled': full ? 'true' : undefined, style: { minHeight: '44px' },
                      onClick: function() { if (!full) upd({ eventSprite: 'npc', events: Object.assign({}, events, { npc: mine.concat(quest) }) }); },
                      className: 'px-3 rounded-lg text-xs font-bold text-white bg-indigo-700 hover:bg-indigo-800' + (full ? ' opacity-50' : '') }, '+ ' + __alloT('stem.gamestudio.quest_add', 'Add an example quest: bring me every coin')),
                  !(hasNpc && hasCoin) && h('p', { className: 'm-0 font-bold text-amber-950' }, __alloT('stem.gamestudio.quest_needs', 'This map still needs an NPC and at least one coin for that quest.'))));
            })(),

            // Sprite selector
            h('div', { className: 'text-xs font-bold text-rose-600 mb-1' }, __alloT('stem.gamestudio.select_sprite_to_add_rules', 'Select sprite to add rules:')),
            h('div', { className: 'flex flex-wrap gap-1 mb-3' },
              ['player','enemy','npc','treasure'].map(function(sid) {
                var sprEvents = events[sid] || [];
                var icons = { player: '\uD83E\uDDD1', enemy: '\uD83D\uDC7E', npc: '\uD83E\uDDD9', treasure: '\uD83D\uDC8E' };
                return h('button', { type: 'button', key: sid,
                  'aria-pressed': evSprite === sid,
                  onClick: function() { upd({ eventSprite: sid }); }, style: { minHeight: '44px' },
                  className: 'px-3 py-1.5 rounded-lg border-2 text-xs font-bold transition-all motion-reduce:transition-none ' +
                    (evSprite === sid ? 'border-rose-600 bg-rose-100 text-rose-950 shadow-md' : 'border-slate-500 bg-white text-slate-900 hover:border-rose-600')
                }, (icons[sid] || '') + ' ' + sid.charAt(0).toUpperCase() + sid.slice(1) + ' (' + sprEvents.length + ')');
              })
            ),

            // Event rules
            (function() {
              var sprEvents = events[evSprite] || [];
              var TRIGGERS = [
                { id: 'onKey', label: __alloT('stem.gamestudio.key_pressed', 'Key Pressed'), params: ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'] },
                { id: 'onCollide', label: __alloT('stem.gamestudio.collides_with', 'Collides With'), params: ['wall','coin','enemy','lava','door','key','npc','spikes','flag','portal','ice','gem','heart','treasure','switch','gate'] },
                // Play takes turns, so "Every" counts moves, not seconds.
                { id: 'onTimer', label: __alloT('stem.gamestudio.every', 'Every'), params: ['1','2','3','4','5'] },
                { id: 'onStart', label: __alloT('stem.gamestudio.game_starts', 'Game Starts'), params: [] },
                { id: 'onTalk', label: __alloT('stem.gamestudio.player_talks', 'Player Talks'), params: [] }
              ];
              // Only the triggers Play can run for each sprite are offered (a saved rule keeps its own, with a note why).
              var TRIG_OK = { player: ['onKey', 'onCollide', 'onTimer', 'onStart', 'onTalk'], enemy: ['onStart', 'onTimer', 'onCollide'], npc: ['onCollide', 'onTalk'], treasure: ['onCollide', 'onTalk'] };
              var ACTIONS = [
                { id: 'move', label: __alloT('stem.gamestudio.move', 'Move'), params: ['up','down','left','right','toward-player','random'] },
                { id: 'collect', label: __alloT('stem.gamestudio.collect', 'Collect'), params: ['+1 score','+key'] },
                { id: 'stop', label: __alloT('stem.gamestudio.stop', 'Stop'), params: [] },
                { id: 'destroy', label: __alloT('stem.gamestudio.destroy', 'Destroy'), params: ['self','other'] },
                { id: 'teleport', label: __alloT('stem.gamestudio.teleport', 'Teleport'), params: ['start','random-empty'] },
                { id: 'bounce', label: __alloT('stem.gamestudio.bounce', 'Bounce'), params: [] },
                { id: 'winGame', label: __alloT('stem.gamestudio.win_game', 'Win Game!'), params: [] },
                { id: 'loseLife', label: __alloT('stem.gamestudio.lose_life', 'Lose Life'), params: [] },
                { id: 'gravity', label: __alloT('stem.gamestudio.gravity', 'Gravity'), params: ['on','off'] },
                { id: 'jump', label: __alloT('stem.gamestudio.jump', 'Jump'), params: ['1','2','3','4','5'] },
                { id: 'push', label: __alloT('stem.gamestudio.push', 'Push'), params: [] },
                { id: 'say', label: __alloT('stem.gamestudio.say', 'Say'), params: [] },
                { id: 'aiTalk', label: __alloT('stem.gamestudio.ai_npc_talk', 'AI NPC Talk'), params: [] }
              ];

              return h('div', { className: 'space-y-2' },
                sprEvents.map(function(rule, ri) {
                  return h('div', { key: ri, className: 'p-3 rounded-xl border border-rose-200 bg-white' },
                    h('div', { className: 'flex gap-2 items-center flex-wrap' },
                      h('span', { className: 'text-xs font-bold text-slate-600' }, __alloT('stem.gamestudio.when', 'When')),
                      h('select', { 'aria-label': __alloT('stem.gamestudio.when', 'When'),
                        value: rule.trigger || 'onKey',
                        onChange: function(e) {
                          var ne = Object.assign({}, events);
                          var arr = (ne[evSprite] || []).slice();
                          arr[ri] = Object.assign({}, arr[ri], { trigger: e.target.value, param: e.target.value === 'onTimer' ? '2' : '' });
                          if (!GS_E.canHaveCond(evSprite, e.target.value)) delete arr[ri].cond;
                          ne[evSprite] = arr; upd({ events: ne });
                        },
                        className: 'text-xs border border-rose-600 rounded px-1.5 py-1 bg-rose-50 font-bold'
                      }, TRIGGERS.filter(function(t) { return TRIG_OK[evSprite].indexOf(t.id) >= 0 || t.id === (rule.trigger || 'onKey'); }).map(function(t) { return h('option', { key: t.id, value: t.id }, t.label); })),
                      // Trigger param
                      (function() {
                        var trig = TRIGGERS.find(function(t) { return t.id === rule.trigger; });
                        if (!trig || !trig.params || trig.params.length === 0) return null;
                        var isTimer = trig.id === 'onTimer';
                        return h('select', { 'aria-label': isTimer ? __alloT('stem.gamestudio.timer_param_label', 'How many moves') : __alloT('stem.gamestudio.trigger_param_label', 'Trigger parameter'),
                          value: isTimer ? (GS_E.timerN(rule.param) ? String(GS_E.timerN(rule.param)) : '') : (rule.param || ''),
                          onChange: function(e) {
                            var ne = Object.assign({}, events); var arr = (ne[evSprite] || []).slice();
                            arr[ri] = Object.assign({}, arr[ri], { param: e.target.value });
                            ne[evSprite] = arr; upd({ events: ne });
                          },
                          className: 'text-xs border border-rose-600 rounded px-1.5 py-1'
                        }, h('option', { value: '' }, '\u2014'), trig.params.map(function(p) {
                          return h('option', { key: p, value: p }, isTimer ? (p === '1' ? __alloT('stem.gamestudio.every_1_move', '1 move') : __alloT('stem.gamestudio.every_n_moves', '{n} moves').replace('{n}', p)) : p);
                        }));
                      })(),
                      h('span', { className: 'text-xs font-bold text-slate-600' }, '\u2192'),
                      h('select', {
                        // Named by hand. The only thing preceding this select is
                        // a span holding an arrow glyph, which is a visual
                        // separator in the "When [event] -> [action]" rule row,
                        // not a caption. Borrowing it would have named the
                        // control "arrow".
                        'aria-label': __alloT('stem.gamestudio.a11y_action', 'Action'),
                        value: rule.action || 'move',
                        onChange: function(e) {
                          var ne = Object.assign({}, events); var arr = (ne[evSprite] || []).slice();
                          arr[ri] = Object.assign({}, arr[ri], { action: e.target.value, actionParam: '' });
                          if (e.target.value === 'say') arr[ri].text = GS_E.cleanSay(arr[ri].text); else delete arr[ri].text;
                          ne[evSprite] = arr; upd({ events: ne });
                        },
                        className: 'text-xs border border-rose-600 rounded px-1.5 py-1 bg-rose-50 font-bold'
                      }, ACTIONS.filter(function(a) { return a.id !== 'aiTalk' || rule.action === 'aiTalk'; }).map(function(a) { return h('option', { key: a.id, value: a.id }, a.label); })),
                      // Action param
                      (function() {
                        var act = ACTIONS.find(function(a) { return a.id === rule.action; });
                        if (!act || !act.params || act.params.length === 0) return null;
                        return h('select', { 'aria-label': __alloT('stem.gamestudio.action_param_label', 'Action parameter'),
                          value: rule.actionParam || '',
                          onChange: function(e) {
                            var ne = Object.assign({}, events); var arr = (ne[evSprite] || []).slice();
                            arr[ri] = Object.assign({}, arr[ri], { actionParam: e.target.value });
                            ne[evSprite] = arr; upd({ events: ne });
                          },
                          className: 'text-xs border border-rose-600 rounded px-1.5 py-1'
                        }, h('option', { value: '' }, '\u2014'), act.params.map(function(p) { return h('option', { key: p, value: p }, p); }));
                      })(),
                      h('button', { type: 'button', 'aria-label': __alloT('stem.gamestudio.aria_remove_rule', 'Remove rule {n}').split('{n}').join(String(ri + 1)),
                        onClick: function() {
                          var ne = Object.assign({}, events); var arr = (ne[evSprite] || []).slice();
                          arr.splice(ri, 1); ne[evSprite] = arr; upd({ events: ne });
                        },
                        style: { minHeight: '44px', minWidth: '44px' },
                        className: 'ml-auto text-rose-700 hover:text-red-700 transition-colors motion-reduce:transition-none text-sm font-bold'
                      }, '\u2715')
                    ),
                    // The words of a Say rule.
                    rule.action === 'say' && (function() {
                      var words = GS_E.cleanSay(rule.text);
                      var setWords = function(v) {
                        var ne = Object.assign({}, events), arr = (ne[evSprite] || []).slice();
                        arr[ri] = Object.assign({}, arr[ri], { text: GS_E.cleanSay(v) });
                        ne[evSprite] = arr; upd({ events: ne });
                      };
                      return h('div', { className: 'mt-2 flex gap-2 items-end flex-wrap', 'data-gs-say': 'true' },
                        h('div', { style: { flex: '1 1 14rem', minWidth: 0 } },
                          h('label', { htmlFor: 'gs-say-' + ri, className: 'block text-xs font-bold text-indigo-950' }, __alloT('stem.gamestudio.say_label', 'What to say ({n} letters left)').replace('{n}', GS_E.SAY_MAX - words.length)),
                          h('input', { id: 'gs-say-' + ri, type: 'text', maxLength: GS_E.SAY_MAX, value: words, placeholder: __alloT('stem.gamestudio.say_hint', 'The key is behind the red wall.'), onChange: function(e) { setWords(e.target.value); }, style: { minHeight: '44px' }, className: 'w-full text-sm border border-indigo-600 rounded-lg px-2 bg-white text-slate-900' })),
                        callGemini && h('button', { type: 'button', disabled: aiLoading, style: { minHeight: '44px' }, className: 'px-3 rounded-lg text-xs font-bold text-white bg-purple-700 hover:bg-purple-800 disabled:bg-slate-600',
                          onClick: function() {
                            var reqEpoch = (_gsSayEpoch.current += 1);
                            var reqRuleRef = rule;
                            var reqLevelKey = JSON.stringify(tiles);
                            setAiLoading(true);
                            callGemini('Write one short line for a character in a game made by a school student. At most 90 characters. Friendly and simple words. It should give the player a hint or a small task. No personal questions. Reply with the line only, no quotation marks. The character is: ' + evSprite + '. The level has: ' + Object.keys(Object.keys(tiles).reduce(function(o, k) { o[tiles[k]] = 1; return o; }, {})).join(', ') + '.')
                              .then(function(res) {
                                if (!_gsMounted.current) return;
                                setAiLoading(false);
                                var line = GS_E.cleanSay(String(res == null ? '' : res).replace(/["“”]/g, '')).trim(); if (!line) return;
                                // The student may have changed the rules, switched tabs/levels, or started playing while waiting.
                                var now = _gsNow.current || {}, ne = Object.assign({}, GS_GAME.isObj(now.events) ? now.events : {}), arr = Array.isArray(ne[evSprite]) ? ne[evSprite].slice() : [], q = arr[ri];
                                if (reqEpoch !== _gsSayEpoch.current || now.tab !== 'events' || now.isPlaying || !q || q !== reqRuleRef || q.action !== 'say' || GS_E.cleanSay(q.text) !== words || JSON.stringify(now.tiles || {}) !== reqLevelKey) { say(__alloT('stem.gamestudio.say_ai_late', 'You changed this while waiting, so the idea was left out.')); return; }
                                arr[ri] = Object.assign({}, q, { text: line }); ne[evSprite] = arr; upd({ events: ne });
                                say(__alloT('stem.gamestudio.say_ai_done', 'A new line is in the box. Change it so it fits your game.')); })
                              .catch(function() { if (!_gsMounted.current) return; setAiLoading(false); if (addToast) addToast(__alloT('stem.gamestudio.say_ai_fail', 'No idea came back. Write your own line.'), 'info'); });
                          } }, aiLoading ? __alloT('stem.gamestudio.say_ai_wait', 'Thinking...') : '✨ ' + __alloT('stem.gamestudio.say_ai', 'Give me an idea')));
                    })(),
                    // "Only if": an optional condition, checked each time the rule is about to run.
                    GS_E.canHaveCond(evSprite, rule.trigger || 'onKey') && (function() {
                      var c = GS_E.cleanCond(rule.cond), lim = c && GS_E.COND[c.k];
                      var setCond = function(v) {
                        var ne = Object.assign({}, events), arr = (ne[evSprite] || []).slice();
                        arr[ri] = Object.assign({}, arr[ri]);
                        if (v) arr[ri].cond = v; else delete arr[ri].cond;
                        ne[evSprite] = arr; upd({ events: ne });
                      };
                      if (!c) return h('button', { type: 'button', id: 'gs-cond-' + ri, onClick: function() { setCond({ k: 'coinsAll' }); focusSoon('gs-cond-' + ri); }, style: { minHeight: '44px' }, 'aria-label': __alloT('stem.gamestudio.cond_add_aria', 'Add an Only if part to rule {n}').replace('{n}', ri + 1),
                        className: 'mt-1 px-2.5 rounded-lg text-xs font-bold text-violet-950 bg-white border border-dashed border-violet-600 hover:bg-violet-50' }, '+ ' + __alloT('stem.gamestudio.cond_add', 'Only if...'));
                      return h('div', { className: 'mt-2 flex gap-2 items-center flex-wrap', 'data-gs-cond': 'true' },
                        h('span', { className: 'text-xs font-bold text-violet-950' }, __alloT('stem.gamestudio.cond_only_if', 'Only if')),
                        h('select', { id: 'gs-cond-' + ri, 'aria-label': __alloT('stem.gamestudio.cond_pick', 'Rule {n} runs only if').replace('{n}', ri + 1), value: c.k, onChange: function(e) { setCond(GS_E.cleanCond({ k: e.target.value })); }, style: { minHeight: '44px' },
                          className: 'text-xs border border-violet-600 rounded px-1.5 bg-violet-50 text-slate-900 font-bold' },
                          Object.keys(COND_LABEL).map(function(k) { return h('option', { key: k, value: k }, COND_LABEL[k].replace('{n}', '…')); })),
                        lim && h('input', { type: 'number', inputMode: 'numeric', min: lim[0], max: lim[1], value: rule.cond.n === '' ? '' : c.n, 'aria-label': __alloT('stem.gamestudio.cond_number', 'The number'), style: { minHeight: '44px', width: '84px' },
                          // An empty box while typing is allowed; the rule uses the usual number until something is typed.
                          onChange: function(e) { setCond(e.target.value === '' ? { k: c.k, n: '' } : GS_E.cleanCond({ k: c.k, n: parseInt(e.target.value, 10) })); },
                          onBlur: function() { if (rule.cond.n === '') setCond(c); },
                          className: 'text-xs border border-violet-600 rounded px-2 bg-white text-slate-900 font-bold' }),
                        h('button', { type: 'button', 'aria-label': __alloT('stem.gamestudio.cond_remove', 'Remove the Only if part from rule {n}').replace('{n}', ri + 1), onClick: function() { setCond(null); focusSoon('gs-cond-' + ri); }, style: { minHeight: '44px' },
                          className: 'px-2.5 rounded-lg text-xs font-bold text-slate-900 bg-white border border-slate-500 hover:bg-slate-100' }, __alloT('stem.gamestudio.cond_always', 'Always run it')));
                    })(),
                    (function() {
                      var info = engineS.rules.list.find(function(r) { return r.sprite === evSprite && r.index === ri; });
                      if (!info) return null;
                      var fired = ruleFires[info.id] || 0;
                      return h('p', { className: 'mt-2 mb-0 text-[0.75rem] font-semibold ' + (info.runs ? 'text-emerald-900' : 'text-amber-900') },
                        (info.runs ? '✅ ' : '⏸️ ') + ruleSentence(info) + (info.runs && fired ? ' ⚡ ' + __alloT('stem.gamestudio.rule_fired_count', 'Times it fired in your last game: {n}.').replace('{n}', fired) : ''));
                    })(),
                    advancedCode && h('pre', { style: { whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }, className: 'mt-2 p-2 rounded-lg bg-slate-900 text-green-400 text-[0.6875rem] font-mono' }, genCode(rule))
                  );
                }),
                sprEvents.length < 8 && h('button', { type: 'button', 'aria-label': __alloT('stem.gamestudio.aria_add_rule', 'Add Rule ({n} of 8 used)').split('{n}').join(String(sprEvents.length)),
                  onClick: function() {
                    var ne = Object.assign({}, events); var arr = (ne[evSprite] || []).slice();
                    // A new rule starts as one that visibly changes the game, so a first try shows cause and effect.
                    arr.push(({ player: { trigger: 'onCollide', param: 'coin', action: 'loseLife', actionParam: '' }, enemy: { trigger: 'onStart', param: '', action: 'move', actionParam: 'toward-player' }, npc: { trigger: 'onTalk', param: '', action: 'say', actionParam: '', text: __alloT('stem.gamestudio.say_first', 'Hello! Can you find the flag?') }, treasure: { trigger: 'onCollide', param: '', action: 'winGame', actionParam: '' } })[evSprite]);
                    ne[evSprite] = arr; upd({ events: ne });
                  },
                  style: { minHeight: '44px' },
                  className: 'w-full py-2 rounded-xl border-2 border-dashed border-rose-600 text-xs font-bold text-rose-700 hover:bg-rose-50 transition-all motion-reduce:transition-none'
                }, '\u2795 Add Rule (' + sprEvents.length + '/8)'),
                h('button', { type: 'button', onClick: function() { startGame({ tab: 'play' }); }, style: { minHeight: '44px' },
                  className: 'w-full py-2 rounded-xl text-xs font-black text-white bg-green-700 hover:bg-green-800' }, '\u25b6\ufe0f ' + __alloT('stem.gamestudio.try_rules', 'Try these rules: play the level'))
              );
            })()
          ),


          // ============================================================
          // PLAY TAB (ENHANCED)
          // ============================================================
          gsTab === 'play' && (function() {
            var W = playWorld;
            var ended = playWon || playDead;
            var preview = W ? null : GS_E.init(tiles, gridW, gridH, engineOpts);
            var view = W || preview;
            var best = ended ? gsSolveCached(tiles, gridW, gridH, engineOpts) : null;
            var hurtNow = !!(W && W.msg && (W.msg.k === 'hurt' || W.msg.k === 'dead'));
            var around = function() {
              if (!W || W.px < 0) return '';
              var parts = [];
              [['up', 0, -1], ['right', 1, 0], ['down', 0, 1], ['left', -1, 0]].forEach(function(d) {
                var ax = W.px + d[1], ay = W.py + d[2];
                if (ax < 0 || ay < 0 || ax >= gridW || ay >= gridH) { parts.push(dirName[d[0]] + ': ' + __alloT('stem.gamestudio.edge', 'edge')); return; }
                parts.push(dirName[d[0]] + ': ' + (GS_E.enemyAt(W, ax, ay) >= 0 ? tileName('enemy') : tileName(GS_E.tileAt(W, ax, ay))));
              });
              return __alloT('stem.gamestudio.sr_position', 'You are at column {x}, row {y}. Lives {l}, keys {k}. Around you: ').replace('{x}', W.px + 1).replace('{y}', W.py + 1).replace('{l}', W.lives).replace('{k}', W.keys) + parts.join(', ') + '.';
            };
            var hurtSummary = function() {
              var c = {};
              (W && W.hurtLog || []).forEach(function(w) { c[w] = (c[w] || 0) + 1; });
              return Object.keys(c).map(function(k) { return whatHurt(k) + ' ×' + c[k]; }).join(', ');
            };
            var dpadBtn = function(label, input, glyph) {
              return h('button', { type: 'button', 'aria-label': label, onClick: function() { processMove(input); },
                style: { minWidth: '56px', minHeight: '56px' },
                className: 'rounded-xl bg-slate-700 hover:bg-slate-600 text-white text-xl font-bold text-center active:scale-95 transition-all motion-reduce:transition-none select-none' }, glyph);
            };
            var sideView = view ? view.grav : gameType === 'platformer';
            var playEngineMode = _gs.playEngineMode === 'realtime' ? 'realtime' : 'turn';
            return h('div', { className: 'space-y-3' },

            // Playtest Mode Switcher: Deterministic Turn-Based Grid (BFS-verified) vs Real-Time 60fps Action Canvas
            h('div', { className: 'flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-2xl border border-slate-300 bg-white' },
              h('div', { className: 'flex flex-wrap gap-2', role: 'group', 'aria-labelledby': 'gs-playengine-mode-desc' },
                h('button', {
                  type: 'button',
                  'aria-pressed': playEngineMode === 'turn',
                  'data-gs-mode-turn': 'true',
                  onClick: function() { sfxGsClick(); upd({ playEngineMode: 'turn' }); },
                  style: { minHeight: '44px' },
                  className: 'px-3.5 py-2 rounded-xl text-xs font-black border cursor-pointer ' + (playEngineMode === 'turn' ? 'bg-rose-700 text-white border-rose-800' : 'bg-slate-100 text-slate-800 border-slate-300 hover:bg-slate-200')
                }, __alloT('stem.gamestudio.mode_turn', 'Turn by turn')),
                h('button', {
                  type: 'button',
                  'aria-pressed': playEngineMode === 'realtime',
                  'data-gs-mode-realtime': 'true',
                  onClick: function() { sfxGsClick(); stopGame({ playEngineMode: 'realtime' }); },
                  style: { minHeight: '44px' },
                  className: 'px-3.5 py-2 rounded-xl text-xs font-black border cursor-pointer ' + (playEngineMode === 'realtime' ? 'bg-emerald-700 text-white border-emerald-800' : 'bg-emerald-50 text-emerald-900 border-emerald-300 hover:bg-emerald-100')
                }, __alloT('stem.gamestudio.mode_realtime', 'Real time'))
              ),
              h('div', { className: 'flex flex-wrap gap-2' },
                h('button', { type: 'button', 'data-gs-sound-toggle': 'true', 'aria-pressed': sounds.on ? 'true' : 'false', onClick: function() { upd({ sounds: { on: !sounds.on, set: sounds.set } }); }, style: { minHeight: '44px' },
                  className: 'px-3 rounded-xl text-xs font-bold border bg-white text-slate-900 border-slate-500 hover:bg-slate-100' }, (sounds.on ? '🔊 ' : '🔇 ') + __alloT('stem.gamestudio.snd_toggle', 'Game sounds')),
                h('button', { type: 'button', onClick: function() { stopGame({ tab: 'sprite' }); focusSoon('gs-sound-lab'); }, style: { minHeight: '44px' },
                  className: 'px-3 rounded-xl text-xs font-bold border bg-white text-indigo-950 border-indigo-600 hover:bg-indigo-50' }, '🎛️ ' + __alloT('stem.gamestudio.snd_design', 'Design the sounds'))),
              h('span', { id: 'gs-playengine-mode-desc', className: 'text-xs font-bold text-slate-600' },
                playEngineMode === 'realtime'
                  ? __alloT('stem.gamestudio.mode_realtime_note_v2', 'The game keeps moving, like an arcade game. It uses your rules, enemies and crates.')
                  : __alloT('stem.gamestudio.mode_turn_note', 'Turn-based: nothing moves until you do. The level test plays by these rules.')
              )
            ),

            playEngineMode === 'realtime' && h(GsRealtimePlayCanvas, {
              React: React,
              tiles: tiles,
              gridW: gridW,
              gridH: gridH,
              gravity: engineS.gravity,
              opts: engineOpts,
              sig: GS_GAME.verSig(curLevel) + ':' + game.cur,
              feel: feel,
              t: __alloT,
              looks: looks,
              sounds: sounds,
              saidLines: saidLines,
              ruleName: function(id) { var p = String(id).split(':'); return (p[0] === 'player' ? '' : tileName(p[0]) + ' ') + (Number(p[1]) + 1); },
              onWin: function() { upd(creditWin()); },
              nextName: game.cur < levelCount - 1 ? levelTitle(game.cur + 1) : '',
              onNext: game.cur < levelCount - 1 ? function() { openLevel(game.cur + 1, { tab: 'play' }); } : null
            }),
            playEngineMode === 'realtime' && h(GsFeelLab, {
              React: React, t: __alloT, feel: feel, gravity: engineS.gravity,
              onFeel: function(f) { upd({ feel: f }); },
              done: GS_GAME.isObj(_gs.feelDone) ? _gs.feelDone : {},
              onGoal: function(id) {
                if (GS_GAME.isObj(_gs.feelDone) && _gs.feelDone[id]) return;
                var o = Object.assign({}, GS_GAME.isObj(_gs.feelDone) ? _gs.feelDone : {}); o[id] = 1;
                upd({ feelDone: o });
                if (typeof awardStemXP === 'function') awardStemXP('gameStudio', 5, 'game feel: ' + id);
              }
            }),
            playEngineMode === 'realtime' && h('p', { className: 'text-xs text-slate-900 m-0 p-2.5 rounded-xl border border-slate-400 bg-white', 'data-gs-rt-limits': 'true' },
              __alloT('stem.gamestudio.rt_limits_v2', 'Both ways to play use the same map, Events rules, enemies, crates and points. Three things are different here: "Every 3 moves" means every 3 seconds, jumps follow your Game feel settings, and being fast matters. So a level can be winnable in one mode and not in the other. The level test, the challenges and the playtest lab use the turn-based game.')),

            // More than one level: play the whole game, or just the open one
            playEngineMode === 'turn' && levelCount > 1 && !isPlaying && h('div', { className: 'flex flex-wrap items-center gap-2' },
              h('div', { role: 'group', 'aria-label': __alloT('stem.gamestudio.scope_group', 'What to play'), className: 'flex flex-wrap gap-1.5' },
                [['game', __alloT('stem.gamestudio.scope_game', 'Whole game ({n} levels)').replace('{n}', levelCount)], ['level', __alloT('stem.gamestudio.scope_level', 'Only {level}').replace('{level}', levelTitle(game.cur))]].map(function(o) {
                  var on = (_gs.playScope === 'level' ? 'level' : 'game') === o[0];
                  return h('button', { key: o[0], type: 'button', 'aria-pressed': on ? 'true' : 'false', onClick: function() { upd({ playScope: o[0], playMessage: null }); }, style: { minHeight: '44px' },
                    className: 'px-3 rounded-lg text-xs font-bold border cursor-pointer ' + (on ? 'bg-rose-700 text-white border-rose-800' : 'bg-white text-rose-950 border-rose-600 hover:bg-rose-50') }, o[1]);
                })),
              h('span', { className: 'text-[0.75rem] text-slate-900' }, _gs.playScope === 'level' ? '' : carryLives ? __alloT('stem.gamestudio.scope_carry', 'Starts at level 1. Score adds up, and the lives you have left carry over.') : __alloT('stem.gamestudio.scope_fresh', 'Starts at level 1. Score adds up, and you get new lives in every level.'))),

            // Arcade Console HUD Bezel
            playEngineMode === 'turn' && h('div', { className: 'gs-bezel gs-panel flex items-center gap-2.5 p-3 rounded-2xl border-2 border-slate-700 bg-slate-900 text-white flex-wrap' },
              h('span', { className: 'inline-flex items-center gap-1.5 text-xs font-black px-2.5 py-1 rounded-full ' + (playWon ? 'bg-emerald-700 text-white' : playDead ? 'bg-rose-700 text-white' : isPlaying ? 'bg-emerald-800 text-emerald-100' : 'bg-slate-700 text-slate-200') },
                playWon ? '🏆 ' + __alloT('stem.gamestudio.hud_won', 'VICTORY') : playDead ? '💀 ' + __alloT('stem.gamestudio.hud_dead', 'GAME OVER') : isPlaying ? '● ' + __alloT('stem.gamestudio.hud_live', 'LIVE') : '⏸ ' + __alloT('stem.gamestudio.hud_ready', 'READY')
              ),
              gameRun && h('span', { className: 'text-xs font-extrabold px-2.5 py-1 rounded-full bg-slate-800 border border-slate-600 text-indigo-200' }, '🎬 ' + __alloT('stem.gamestudio.hud_level', 'Level {n} of {m}').replace('{n}', game.cur + 1).replace('{m}', levelCount)),
              h('span', { className: 'text-xs font-extrabold px-2.5 py-1 rounded-full bg-slate-800 border border-slate-600 text-amber-300' }, '⭐ ' + playScore),
              gameRun && h('span', { className: 'text-xs font-extrabold px-2.5 py-1 rounded-full bg-slate-800 border border-slate-600 text-amber-200' }, __alloT('stem.gamestudio.hud_total', 'Game total: {n}').replace('{n}', gameRun.done.reduce(function(a, d) { return a + d.s; }, playWon ? 0 : playScore))),
              h('span', { className: 'text-xs font-extrabold px-2.5 py-1 rounded-full bg-slate-800 border border-slate-600 text-rose-300', 'aria-label': __alloT('stem.gamestudio.lives_aria', '{n} lives').replace('{n}', playLives) },
                '❤️ ' + Array.from({ length: Math.max(0, Math.min(playLives, 10)) }, function() { return '♥'; }).join('')
              ),
              playKeys > 0 && h('span', { className: 'text-xs font-extrabold px-2.5 py-1 rounded-full bg-slate-800 border border-slate-600 text-yellow-300' }, '🔑 ×' + playKeys),
              !!(view && view.gates) && h('span', { className: 'text-xs font-extrabold px-2.5 py-1 rounded-full bg-slate-800 border ' + (view.flip ? 'border-emerald-400 text-emerald-200' : 'border-slate-600 text-orange-200') },
                '🚧 ' + (view.flip ? __alloT('stem.gamestudio.hud_gates_open', 'Gates open') : __alloT('stem.gamestudio.hud_gates_shut', 'Gates shut'))),
              engineS.puzzle && view && view.tg && view.tg.length > 0 && (function() {
                var on = GS_E.covered(view), of = view.tg.length;
                return h('span', { className: 'text-xs font-extrabold px-2.5 py-1 rounded-full bg-slate-800 border ' + (on >= of ? 'border-emerald-400 text-emerald-200' : 'border-slate-600 text-violet-200') },
                  '🎯 ' + __alloT('stem.gamestudio.hud_targets', 'Targets {a}/{b}').replace('{a}', on).replace('{b}', of) + (on >= of ? ' · ' + __alloT('stem.gamestudio.hud_flag_open', 'flag open') : ''));
              })(),
              h('span', { className: 'text-xs font-bold px-2.5 py-1 rounded-full bg-slate-800 border border-slate-600 text-slate-200' }, '👣 ' + __alloT('stem.gamestudio.hud_moves', 'Moves: {n}').replace('{n}', playMoves)),
              playCoinsCollected > 0 && h('span', { className: 'text-xs font-bold px-2.5 py-1 rounded-full bg-slate-800 border border-slate-600 text-amber-200' }, '🪙 ' + __alloT('stem.gamestudio.hud_coins', '{n} collected').replace('{n}', playCoinsCollected)),
              h('span', { className: 'text-xs font-bold text-slate-200 ml-auto' },
                gameType === 'topdown' ? __alloT('stem.gamestudio.top_down', '🔽 Top-Down') : gameType === 'platformer' ? __alloT('stem.gamestudio.platformer', '🏃 Platformer') : __alloT('stem.gamestudio.puzzle', '🧩 Puzzle')
              )
            ),

            // Result card: what happened, and how it compares with the engine's best route
            playEngineMode === 'turn' && ended && h('div', { role: 'status', className: 'gs-panel p-3.5 rounded-xl border-2 space-y-2 ' + (playWon ? 'border-emerald-500 bg-emerald-50' : 'border-rose-400 bg-rose-50') },
              h('p', { className: 'text-sm font-black m-0 ' + (playWon ? 'text-emerald-950' : 'text-rose-950') }, playWon
                ? '🏆 ' + __alloT('stem.gamestudio.result_win', 'You won in {moves} moves! Score {score}.').replace('{moves}', playMoves).replace('{score}', playScore)
                : '💀 ' + __alloT('stem.gamestudio.result_lose', 'Out of lives after {moves} moves.').replace('{moves}', playMoves)),
              playDead && hurtSummary() && h('p', { className: 'text-xs text-rose-950 m-0' }, __alloT('stem.gamestudio.result_hurt', 'What hurt you: ') + hurtSummary()),
              best && best.winnable === true && h('p', { className: 'text-xs text-slate-800 m-0' },
                (best.exact === false ? __alloT('stem.gamestudio.result_found', 'The game engine found a route with {m} moves, losing {l} lives. A better one may exist.') : __alloT('stem.gamestudio.result_best', 'The game engine\'s best route: {m} moves, losing {l} lives.')).replace('{m}', best.moves).replace('{l}', best.livesLost) + ' ' +
                // Matching the route means its moves and its lives. A quick win through the spikes used to count too.
                (playWon && playMoves <= best.moves && W.hurts <= best.livesLost ? __alloT('stem.gamestudio.result_matched', 'You matched it!') : playWon && playMoves < best.moves ? __alloT('stem.gamestudio.result_faster', 'You were faster, but you lost more lives. Which matters more in your game?') : __alloT('stem.gamestudio.result_try', 'Can you match it?'))),
              best && best.winnable === false && h('p', { className: 'text-xs text-slate-800 m-0' }, __alloT('stem.gamestudio.result_unwinnable', 'The game engine says nobody can win this level as it is. Change one thing on the map.')),
              // Whole game finished: every level in one table
              gameRun && playWon && game.cur === levelCount - 1 && h('div', { className: 'space-y-1.5', 'data-gs-game-result': 'true' },
                h('p', { className: 'text-sm font-black text-emerald-950 m-0' }, '🎉 ' + __alloT('stem.gamestudio.game_done', 'You finished the whole game! {n} levels, total score {s}.').replace('{n}', levelCount).replace('{s}', gameRun.done.reduce(function(a, d) { return a + d.s; }, 0))),
                h('div', { className: 'overflow-x-auto' }, h('table', { className: 'gs-nums text-xs w-full border-collapse text-slate-900 bg-white' },
                  h('caption', { className: 'sr-only' }, __alloT('stem.gamestudio.game_table', 'Result of each level')),
                  h('thead', null, h('tr', null, [__alloT('stem.gamestudio.cv_col_level', 'Level'), __alloT('stem.gamestudio.gt_moves', 'Moves'), __alloT('stem.gamestudio.cv_lost', 'Lives lost'), __alloT('stem.gamestudio.gt_score', 'Score'), __alloT('stem.gamestudio.gt_tries', 'Tries')].map(function(c, i) { return h('th', { key: i, scope: 'col', className: 'px-2 py-1 border border-slate-300 text-left' }, c); }))),
                  h('tbody', null, gameRun.done.map(function(d, i) {
                    return h('tr', { key: i }, h('th', { scope: 'row', className: 'px-2 py-1 border border-slate-300 text-left' }, levelTitle(i)), [d.m, d.h, d.s, d.t].map(function(v, j) { return h('td', { key: j, className: 'px-2 py-1 border border-slate-300' }, v); }));
                  })))),
                h('p', { className: 'text-xs text-slate-800 m-0' }, __alloT('stem.gamestudio.game_table_note', 'Moves and lives lost are from the try you won. Did the last level feel like the hardest one?'))),
              gameRun && playDead && h('p', { className: 'text-xs text-rose-950 m-0' }, __alloT('stem.gamestudio.game_retry_note', 'The levels you already won still count. Trying again gives back the lives you started this level with ({n}).').replace('{n}', (W && W.sl) || playLives)),
              h('div', { className: 'flex flex-wrap gap-2' },
                gameRun && playWon && game.cur < levelCount - 1 && h('button', { type: 'button', id: 'gs-next-level', onClick: nextLevel, style: { minHeight: '44px' },
                  className: 'px-4 py-2 rounded-xl text-sm font-black text-white bg-green-700 hover:bg-green-800 shadow-md' }, '▶️ ' + __alloT('stem.gamestudio.next_level', 'Next: {level} (Enter)').replace('{level}', levelTitle(game.cur + 1))),
                !(gameRun && playWon && game.cur < levelCount - 1) && h('button', { type: 'button', 'aria-label': gameRun && playDead ? undefined : __alloT('stem.gamestudio.play_again', 'Play Again'), onClick: function() { if (gameRun && playWon) startWhole(); else retryLevel(); },
                  style: { minHeight: '44px' }, className: 'px-4 py-2 rounded-xl text-xs font-bold text-white bg-blue-700 hover:bg-blue-800 shadow-md' }, gameRun && playDead ? '🔄 ' + __alloT('stem.gamestudio.retry_level', 'Try this level again') : __alloT('stem.gamestudio.play_again_2', '🔄 Play Again')),
                gameRun && playDead && h('button', { type: 'button', onClick: function() { startWhole(); }, style: { minHeight: '44px' },
                  className: 'px-4 py-2 rounded-xl text-xs font-bold text-blue-950 bg-white border-2 border-blue-700 hover:bg-blue-50' }, '⏮ ' + __alloT('stem.gamestudio.restart_game', 'Start the game over')),
                h('button', { type: 'button', onClick: function() { stopGame({ tab: 'map' }); },
                  style: { minHeight: '44px' }, className: 'px-4 py-2 rounded-xl text-xs font-bold text-rose-900 bg-white border-2 border-rose-600 hover:bg-rose-50' }, '✏️ ' + __alloT('stem.gamestudio.change_one_thing', 'Change one thing on the map'))
              )
            ),

            // Game message (live)
            playEngineMode === 'turn' && !ended && h('div', { role: 'status', 'aria-live': 'polite',
              className: 'p-2 rounded-lg text-xs font-bold text-center min-h-[2.25rem] ' + (hurtNow ? 'bg-red-100 text-red-900 border border-red-300' : 'bg-blue-50 text-blue-900 border border-blue-200') },
              playMessage || (isPlaying ? (sideView ? __alloT('stem.gamestudio.hint_side', 'Arrows or WASD to move. Up or Space jumps.') : (engineS.puzzle && view && view.tg && view.tg.length) ? __alloT('stem.gamestudio.hint_puzzle', 'Arrows or WASD to move. Push a crate onto every target, then reach the flag.') : __alloT('stem.gamestudio.hint_top', 'Arrows or WASD to move. Reach the flag!')) : __alloT('stem.gamestudio.hint_ready', 'Press Start, or click the game and press an arrow key.'))),
            playEngineMode === 'turn' && h('div', { role: 'status', 'aria-live': 'polite', 'data-gs-said': W && W.said ? 'true' : 'false', className: W && W.said ? 'gs-panel p-2.5 rounded-xl border-2 border-indigo-500 bg-white text-slate-900 text-sm font-bold' : 'sr-only' }, W && W.said ? saidLines(W.said, W.moves) : ''),
            h('div', { className: 'sr-only', 'aria-live': 'polite', style: { position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clip: 'rect(0,0,0,0)' } }, isPlaying ? around() : ''),

            // Live playtest arcade viewport: sized so the whole level always fits
            playEngineMode === 'turn' && h('div', {
              id: 'gs-play-viewport',
              role: 'application',
              'aria-label': __alloT('stem.gamestudio.play_viewport_aria', 'Game playtest viewport. Use arrow keys or WASD to move.'),
              className: 'rounded-xl border-4 bg-slate-900 p-2 outline-none focus:ring-4 focus:ring-indigo-400 focus:ring-offset-1',
              style: {
                position: 'relative',
                borderColor: playWon ? '#34d399' : (playDead || hurtNow) ? '#f43f5e' : isPlaying ? '#4ade80' : '#fda4af',
                background: gameType === 'platformer'
                  ? 'linear-gradient(180deg, #0b1936 0%, #1e3a5f 58%, #0f172a 100%)'
                  : gameType === 'puzzle'
                    ? 'radial-gradient(circle at 50% 35%, #231942 0%, #0f172a 68%, #020617 100%)'
                    : 'radial-gradient(circle at 50% 40%, #11223a 0%, #0b1324 68%, #020617 100%)',
                boxShadow: isPlaying
                  ? 'inset 0 0 32px rgba(2,6,23,0.78), 0 0 18px rgba(52,211,153,0.22)'
                  : 'inset 0 0 32px rgba(2,6,23,0.78)'
              },
              tabIndex: 0,
              onKeyDown: onPlayKey
            },
              h('div', {
                style: {
                  position: 'relative',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(' + gridW + ', 1fr)',
                  gap: '1px', background: 'rgba(30,41,59,0.55)', borderRadius: '8px', overflow: 'hidden',
                  width: 'min(100%, ' + Math.round(gridW * 440 / gridH) + 'px)', margin: '0 auto'
                }
              },
                Array.from({ length: gridW * gridH }, function(_, i) {
                  var x = i % gridW, y = Math.floor(i / gridW);
                  var k = x + ',' + y;
                  var terrain = view ? GS_E.tileAt(view, x, y) : (tiles[k] || 'empty');
                  var isP = !!(view && view.px === x && view.py === y);
                  var isE = !!(view && GS_E.enemyAt(view, x, y) >= 0);
                  var tId = isP ? 'player' : isE ? 'enemy' : terrain;
                  var tInfo = TILE_MAP[tId] || TILE_MAP.empty;
                  var tTerr = TILE_MAP[terrain] || TILE_MAP.empty;
                  var isSolid = terrain === 'wall' || terrain === 'platform' || terrain === 'door' || terrain === 'ice' || terrain === 'grass' || terrain === 'sand';
                  var isCollect = tId === 'coin' || tId === 'gem' || tId === 'key' || tId === 'heart' || tId === 'flag' || tId === 'portal' || tId === 'treasure';
                  var baseBg = terrain === 'empty' ? ((x + y) % 2 === 0 ? 'rgba(15,23,42,0.72)' : 'rgba(19,30,50,0.76)') : terrain === 'lava' ? 'radial-gradient(circle at 50% 50%, #fb923c, #dc2626 78%)' : tTerr.color;
                  var playCellBg = isP ? 'radial-gradient(circle at 50% 45%, rgba(167,139,250,0.55), rgba(139,92,246,0.25) 70%), ' + (terrain === 'empty' ? '#1e1b4b' : tTerr.color)
                    : tId === 'flag' ? 'radial-gradient(circle at 50% 45%, rgba(52,211,153,0.48), ' + tInfo.color + ' 72%)'
                    : tId === 'portal' ? 'radial-gradient(circle at 50% 45%, rgba(216,180,254,0.58), ' + tInfo.color + ' 72%)'
                    : baseBg;
                  // Puzzle: a crate sitting on a target gets a green ring and a check mark.
                  var onTarget = tId === 'crate' && !!(view && view.base && view.base[k] === 'target');
                  var playShadow = isP ? ((hurtNow ? '0 0 0 3px #f43f5e, ' : '') + '0 0 12px rgba(139,92,246,0.88), inset 0 1px 0 rgba(255,255,255,0.4)')
                    : onTarget ? 'inset 0 0 0 3px #4ade80, 0 0 10px rgba(74,222,128,0.8)'
                    : tId === 'crate' ? 'inset 0 0 0 2px #fbbf24, inset 0 3px 0 rgba(255,255,255,0.25)'
                    : isE ? '0 0 9px rgba(244,63,94,0.68), inset 0 0 0 2px rgba(244,63,94,0.75)'
                    : tId === 'flag' ? '0 0 10px rgba(52,211,153,0.7), inset 0 1px 0 rgba(255,255,255,0.35)'
                    : tId === 'portal' ? '0 0 10px rgba(192,132,252,0.75)'
                    : terrain === 'lava' ? 'inset 0 0 8px rgba(254,215,170,0.65)'
                    : isSolid ? 'inset 0 2px 0 rgba(255,255,255,0.28), inset 0 -2px 0 rgba(2,6,23,0.45)'
                    : undefined;
                  var spriteClass = isP ? 'gs-player-aura' : tId === 'portal' ? 'gs-portal-pulse' : isCollect ? 'gs-glow-collect' : undefined;
                  if (tId === 'switch' && view && view.flip) playShadow = 'inset 0 0 0 3px #15803d';
                  var art = lookEl[tId] || null;
                  return h('div', {
                    key: k,
                    className: terrain === 'lava' && !isP ? 'gs-lava-shimmer' : undefined,
                    style: {
                      position: 'relative',
                      aspectRatio: '1',
                      background: playCellBg,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      // The second size keeps an emoji inside its square on a phone.
                      fontSize: 'min(' + Math.min(22, Math.floor(520 / gridW)) + 'px, ' + (62 / gridW).toFixed(2) + 'vw)',
                      minWidth: '10px', minHeight: '10px', transition: 'background 0.15s',
                      boxShadow: playShadow
                    }
                  }, art ? h('span', { 'aria-hidden': 'true', className: spriteClass, style: { display: 'flex', width: '84%', height: '84%', alignItems: 'center', justifyContent: 'center' } }, art)
                    : tInfo.emoji ? h('span', {
                    'aria-hidden': 'true',
                    className: spriteClass,
                    style: { filter: isP ? 'drop-shadow(0 2px 3px rgba(2,6,23,0.85)) drop-shadow(0 0 5px rgba(196,181,253,0.85))' : 'drop-shadow(0 2px 2px rgba(2,6,23,0.72))' }
                  }, tInfo.emoji) : '',
                    terrain === 'gateOpen' && gsGatePosts(h),
                    onTarget && h('span', { 'aria-hidden': 'true', style: { position: 'absolute', right: '1px', bottom: '0px', fontSize: '12px', fontWeight: 900, lineHeight: 1, color: '#052e16', background: '#4ade80', borderRadius: '4px', padding: '0 2px' } }, '✓'));
                }),
                h(GsPlayFxOverlay, { React: React, gridW: gridW, gridH: gridH, fxSeq: _gsFxSeq, isPlaying: isPlaying })
              ),
              // Not started yet: one big button on top of the level preview
              !isPlaying && h('div', { style: { position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(2,6,23,0.45)', borderRadius: '10px' } },
                h('button', { type: 'button', onClick: function() { startChosen(); },
                  style: { minHeight: '56px' },
                  className: 'px-6 py-3 rounded-2xl text-base font-black text-white bg-green-700 hover:bg-green-800 shadow-xl border-2 border-green-300' }, '▶️ ' + __alloT('stem.gamestudio.start_game', 'Start Game')))
            ),

            // D-pad controls (touch-friendly, 56 px buttons)
            playEngineMode === 'turn' && isPlaying && !ended && h('div', { className: 'flex justify-center' },
              h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(3, 56px)', gap: '6px' } },
                h('div', null),
                dpadBtn(sideView ? __alloT('stem.gamestudio.aria_jump', 'Jump') : __alloT('stem.gamestudio.aria_move_up', 'Move up'), 'ArrowUp', sideView ? '⬆' : '▲'),
                h('div', null),
                dpadBtn(__alloT('stem.gamestudio.aria_move_left', 'Move left'), 'ArrowLeft', '◀'),
                h('div', { 'aria-hidden': 'true', className: 'rounded-xl bg-slate-800' }),
                dpadBtn(__alloT('stem.gamestudio.aria_move_right', 'Move right'), 'ArrowRight', '▶'),
                h('div', null),
                dpadBtn(sideView ? __alloT('stem.gamestudio.aria_wait_fall', 'Wait (let gravity pull you down)') : __alloT('stem.gamestudio.aria_move_down', 'Move down'), 'ArrowDown', '▼'),
                h('div', null)
              )
            ),

            // Controls
            h('div', { className: 'flex gap-2 justify-center flex-wrap items-center' },
              playEngineMode === 'turn' && isPlaying && h('button', { type: 'button', onClick: function() { stopGame(); }, style: { minHeight: '44px' },
                className: 'px-4 py-2 rounded-xl text-xs font-bold text-white transition-all motion-reduce:transition-none shadow-md bg-red-700 hover:bg-red-800'
              }, '⏹ ' + __alloT('stem.gamestudio.stop', 'Stop')),
              // Puzzles can get stuck (a crate in a corner): start over without leaving Play.
              playEngineMode === 'turn' && isPlaying && !ended && h('button', { type: 'button', onClick: retryLevel, style: { minHeight: '44px' },
                className: 'px-4 py-2 rounded-xl text-xs font-bold text-white transition-all motion-reduce:transition-none shadow-md bg-blue-700 hover:bg-blue-800'
              }, '🔄 ' + __alloT('stem.gamestudio.restart', 'Restart')),
              h('button', { type: 'button', onClick: function() { stopGame({ tab: 'map' }); }, style: { minHeight: '44px' },
                className: 'px-4 py-2 rounded-xl text-xs font-bold text-rose-900 bg-white border border-rose-600 hover:bg-rose-50' }, '✏️ ' + __alloT('stem.gamestudio.edit_map', 'Edit the map'))
            ),

            // The rules of THIS level, written out (only tiles that are on the map)
            h('div', { className: 'p-3 rounded-xl border border-slate-400 bg-white' },
              h('div', { className: 'text-xs font-bold text-slate-800 mb-2' }, __alloT('stem.gamestudio.game_mechanics_v2', '🎮 The rules of this level')),
              h('ul', { className: 'grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-[0.75rem] text-slate-800 m-0 p-0 list-none' },
                TILE_PALETTE.filter(function(tp) { return tp.id !== 'empty' && countTile(tiles, tp.id) > 0; }).map(function(tp) {
                  return h('li', { key: tp.id, className: 'gs-row flex gap-1.5 items-start' },
                    pieceArt(tp.id, '18px') || h('span', { 'aria-hidden': 'true' }, tp.emoji),
                    h('span', null, h('strong', null, tileName(tp.id) + ': '), tileRule(tp.id)));
                }),
                engineS.rules.list.filter(function(r) { return r.runs && r.why !== 'builtIn'; }).map(function(r) {
                  return h('li', { key: 'r' + r.id, className: 'gs-row flex gap-1.5 items-start sm:col-span-2' }, h('span', { 'aria-hidden': 'true' }, '⚡'), h('span', null, ruleSentence(r)));
                })
              )
            ),

            playEngineMode === 'turn' && labPanel(),

            // AI Playtest Advisor
            callGemini && h('div', { className: 'p-3 rounded-xl border border-purple-200 bg-purple-50' },
              h('button', { type: 'button', onClick: function() {
                  setAiLoading(true);
                  upd({ aiResult: null });
                  var st = JSON.stringify({ gridW: gridW, gridH: gridH, gameType: gameType, tiles: tiles, events: events }, function(k, v) { return k === 'text' ? undefined : v; });
                  callGemini('You are a game design advisor for students. Analyze this game and give 3-5 short, constructive suggestions. Consider: win conditions, balance, variety, enemy placement, fun factor. Game: ' + st)
                    .then(function(res) { setAiLoading(false); upd({ aiResult: '🧠 ' + res }); })
                    .catch(function() { setAiLoading(false); upd({ aiResult: '❌ AI error' }); });
                },
                disabled: aiLoading,
                className: 'w-full px-3 py-2 text-xs font-bold text-white rounded-lg transition-all motion-reduce:transition-none ' +
                  (aiLoading ? 'bg-slate-600' : 'bg-gradient-to-r from-purple-700 to-indigo-700 hover:from-purple-800 hover:to-indigo-800')
              }, aiLoading ? '⏳ Analyzing...' : '🧠 AI Review My Game'),
              aiResult && aiResult.indexOf('🧠') === 0 && h('div', {
                className: 'mt-2 p-3 rounded-lg bg-white border border-purple-200 text-xs text-slate-700 whitespace-pre-wrap leading-relaxed'
              }, aiResult)
            )
          );
          })(),


          // ============================================================
          // LEARN TAB
          // ============================================================
          gsTab === 'learn' && h('div', { className: 'space-y-4' },

            // Header + Inline SVG Game Loop Schematic
            h('div', { className: 'gs-panel p-4 rounded-2xl border-2 border-indigo-200 bg-gradient-to-r from-indigo-50 to-purple-50 space-y-3' },
              h('div', { className: 'flex flex-wrap items-center gap-3' },
                h('span', { style: { fontSize: '28px' }, 'aria-hidden': 'true' }, '\uD83C\uDF93'),
                h('div', { className: 'flex-1 min-w-[180px]' },
                  h('h3', { className: 'text-sm font-black text-indigo-950' }, __alloT('stem.gamestudio.game_design_academy', 'Game Design Academy')),
                  h('p', { className: 'text-xs text-indigo-800' }, __alloT('stem.gamestudio.learn_the_fundamentals_of_game_design_', 'Learn the fundamentals of game design through interactive lessons'))
                ),
                h('div', { className: 'text-right' },
                  h('div', { className: 'text-lg font-black text-indigo-800' }, Object.keys(learnCompleted).length + '/' + LESSONS.length),
                  h('div', { className: 'text-[0.6875rem] font-bold text-indigo-700' }, 'COMPLETED')
                )
              ),
              // Visual Game Loop SVG (Input -> Update -> Render -> 60fps cycle)
              h('svg', { viewBox: '0 0 360 54', className: 'w-full max-w-md mx-auto block', role: 'img', 'aria-label': __alloT('stem.gamestudio.game_loop_diagram_aria', 'Game loop diagram: Input feeds Update, which feeds Render, looping at 60 frames per second') },
                h('defs', null,
                  h('linearGradient', { id: 'gs-loop-node', x1: '0', y1: '0', x2: '0', y2: '1' },
                    h('stop', { offset: '0%', stopColor: '#ffffff' }),
                    h('stop', { offset: '100%', stopColor: '#eef2ff' })
                  )
                ),
                h('path', { className: 'gs-loop-flow', d: 'M308 36 C308 49, 53 49, 53 38', fill: 'none', stroke: '#6366f1', strokeWidth: 1.5, strokeDasharray: '4 3', opacity: 0.78 }),
                h('polygon', { points: '49,40 53,34 57,40', fill: '#6366f1', opacity: 0.85 }),
                h('rect', { x: 6, y: 6, width: 94, height: 28, rx: 8, fill: 'url(#gs-loop-node)', stroke: '#4f46e5', strokeWidth: 1.6 }),
                h('text', { x: 53, y: 24, textAnchor: 'middle', fontSize: 11, fontWeight: 800, fill: '#312e81' }, '1. INPUT'),
                h('path', { d: 'M102 20 L128 20', stroke: '#4f46e5', strokeWidth: 2, strokeLinecap: 'round' }),
                h('polygon', { points: '125,16 133,20 125,24', fill: '#4f46e5' }),
                h('rect', { x: 134, y: 6, width: 94, height: 28, rx: 8, fill: 'url(#gs-loop-node)', stroke: '#7c3aed', strokeWidth: 1.6 }),
                h('text', { x: 181, y: 24, textAnchor: 'middle', fontSize: 11, fontWeight: 800, fill: '#4c1d95' }, '2. UPDATE'),
                h('path', { d: 'M230 20 L256 20', stroke: '#7c3aed', strokeWidth: 2, strokeLinecap: 'round' }),
                h('polygon', { points: '253,16 261,20 253,24', fill: '#7c3aed' }),
                h('rect', { x: 262, y: 6, width: 92, height: 28, rx: 8, fill: 'url(#gs-loop-node)', stroke: '#be123c', strokeWidth: 1.6 }),
                h('text', { x: 308, y: 24, textAnchor: 'middle', fontSize: 11, fontWeight: 800, fill: '#881337' }, '3. RENDER')
              ),
              // Progress bar
              h('div', { className: 'h-2.5 rounded-full bg-indigo-200 overflow-hidden' },
                h('div', {
                  className: 'h-full rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 transition-all motion-reduce:transition-none',
                  style: { width: (Object.keys(learnCompleted).length / LESSONS.length * 100) + '%' }
                })
              )
            ),

            // Lesson detail or lesson list
            activeLesson ? (function() {
              var lesson = LESSONS.find(function(l) { return l.id === activeLesson; });
              if (!lesson) return null;
              var isComplete = learnCompleted[lesson.id];
              return h('div', { className: 'space-y-4' },
                // Back + title
                h('button', { type: 'button', 'aria-label': __alloT('stem.gamestudio.back_to_lessons', 'Back to lessons'),
                  onClick: function() { upd({ activeLesson: null, learnAnswer: null, learnShowResult: false }); }, style: { minHeight: '44px' },
                  className: 'text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors motion-reduce:transition-none'
                }, __alloT('stem.gamestudio.back_to_lessons_2', '\u2190 Back to lessons')),

                h('div', { className: 'p-4 rounded-xl border border-indigo-200 bg-white' },
                  h('h3', { className: 'text-base font-black text-indigo-900 mb-1' }, lesson.icon + ' ' + lesson.title),
                  h('p', { className: 'text-xs text-slate-600 whitespace-pre-wrap leading-relaxed' }, lesson.concept)
                ),

                // Fun fact
                h('div', { className: 'p-3 rounded-xl border border-amber-200 bg-amber-50' },
                  h('div', { className: 'text-xs font-bold text-amber-700 mb-1' }, __alloT('stem.gamestudio.did_you_know', '\uD83D\uDCA1 Did You Know?')),
                  h('p', { className: 'text-xs text-amber-800' }, lesson.funFact)
                ),

                // Real game example
                h('div', { className: 'p-3 rounded-xl border border-green-200 bg-green-50' },
                  h('div', { className: 'text-xs font-bold text-green-700 mb-1' }, __alloT('stem.gamestudio.real_game_example', '\uD83C\uDFAE Real Game Example')),
                  h('p', { className: 'text-xs text-green-800' }, lesson.realGame)
                ),

                // Quiz
                h('div', { className: 'p-4 rounded-xl border-2 border-indigo-200 bg-indigo-50' },
                  h('div', { className: 'text-xs font-bold text-indigo-800 mb-3' }, __alloT('stem.gamestudio.knowledge_check', '\uD83E\uDDE0 Knowledge Check')),
                  h('p', { className: 'text-sm font-bold text-slate-800 mb-3' }, lesson.quiz.question),
                  h('div', { className: 'space-y-2' },
                    lesson.quiz.options.map(function(opt, oi) {
                      var isSelected = learnAnswer === oi;
                      var isCorrect = oi === lesson.quiz.correct;
                      var showResult = learnShowResult;
                      var btnClass = 'w-full p-3 rounded-lg text-left text-xs font-bold transition-all motion-reduce:transition-none border-2 ';
                      // A wrong pick is marked, but the right option is never lit up: the student tries again.
                      if (showResult && isSelected && isCorrect) btnClass += 'border-green-700 bg-green-100 text-green-800';
                      else if (showResult && isSelected && !isCorrect) btnClass += 'border-red-600 bg-red-50 text-red-700';
                      else if (isSelected) btnClass += 'border-indigo-600 bg-indigo-100 text-indigo-800';
                      else btnClass += 'border-slate-500 bg-white hover:border-indigo-600 hover:bg-indigo-50 text-slate-700';
                      return h('button', { type: 'button', key: oi,
                        'aria-pressed': isSelected,
                        onClick: function() {
                          if (learnShowResult) return;
                          upd({ learnAnswer: oi });
                        },
                        className: btnClass
                      }, String.fromCharCode(65 + oi) + '. ' + opt);
                    })
                  ),

                  // Submit / result
                  !learnShowResult && learnAnswer !== null && h('button', { type: 'button', 'aria-label': __alloT('stem.gamestudio.check_answer', 'Check Answer'),
                    onClick: function() {
                      var correct = learnAnswer === lesson.quiz.correct;
                      var missed = Object.assign({}, _gs.learnMissed || {});
                      if (!correct) { missed[lesson.id] = true; upd({ learnShowResult: true, learnMissed: missed }); return; }
                      upd({ learnShowResult: true });
                      if (!isComplete) {
                        var lc = Object.assign({}, learnCompleted);
                        lc[lesson.id] = true;
                        upd({ learnCompleted: lc, learnShowResult: true });
                        // XP only for a first-try answer; after a miss, trying the other options is not mastery.
                        if (!missed[lesson.id]) {
                          if (typeof awardStemXP === 'function') awardStemXP('gameStudio', 15, 'lesson: ' + lesson.title);
                          if (addToast) addToast('\uD83C\uDF93 Lesson complete! +15 XP', 'success');
                        } else if (addToast) addToast('\uD83C\uDF93 ' + __alloT('stem.gamestudio.lesson_done_noxp', 'Lesson complete! (XP is for a first-try answer.)'), 'success');
                      }
                    },
                    className: 'mt-3 w-full py-2 rounded-lg text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition-all motion-reduce:transition-none'
                  }, __alloT('stem.gamestudio.check_answer_2', 'Check Answer')),

                  learnShowResult && h('div', { role: 'status',
                    className: 'mt-3 p-3 rounded-lg text-xs ' +
                      (learnAnswer === lesson.quiz.correct ? 'bg-green-100 text-green-900 border border-green-300' : 'bg-red-50 text-red-900 border border-red-300')
                  },
                    h('div', { className: 'font-bold mb-1' }, learnAnswer === lesson.quiz.correct ? '\u2705 Correct!' : '\u274C Not quite!'),
                    h('p', { className: 'm-0' }, learnAnswer === lesson.quiz.correct ? lesson.quiz.explanation : ((lesson.quiz.why && lesson.quiz.why[learnAnswer]) || '')),
                    learnAnswer !== lesson.quiz.correct && h('button', { type: 'button', onClick: function() { upd({ learnAnswer: null, learnShowResult: false }); },
                      style: { minHeight: '44px' },
                      className: 'mt-2 px-4 py-2 rounded-lg text-xs font-bold text-white bg-indigo-700 hover:bg-indigo-800' }, '\uD83D\uDD01 ' + __alloT('stem.gamestudio.try_again', 'Try again'))
                  )
                ),

                // Do it in your own game
                (lesson.id === 'leveldesign' || lesson.id === 'playtesting') && h('button', { type: 'button', style: { minHeight: '44px' },
                  onClick: function() { upd(lesson.id === 'playtesting' ? { tab: 'play', labOpen: true, playEngineMode: 'turn', playMessage: null } : { tab: 'diffHunt', lastGoal: 'diffHunt', playMessage: null }); focusSoon(lesson.id === 'playtesting' ? 'gs-lab-summary' : 'gs-tab-diffHunt'); },
                  className: 'w-full px-3 py-2 rounded-xl text-xs font-bold text-indigo-950 bg-white border-2 border-indigo-600 hover:bg-indigo-50' },
                  '🛠️ ' + (lesson.id === 'playtesting' ? __alloT('stem.gamestudio.try_lab', 'Try it on your game: open the playtest lab') : __alloT('stem.gamestudio.try_curve', 'Try it on your game: measure how hard your levels are'))),

                // Next lesson
                learnShowResult && learnAnswer === lesson.quiz.correct && (function() {
                  var idx = LESSONS.findIndex(function(l) { return l.id === activeLesson; });
                  if (idx < LESSONS.length - 1) {
                    return h('button', { type: 'button', 'aria-label': __alloT('stem.gamestudio.aria_next_lesson', 'Next Lesson: {title}').split('{title}').join(LESSONS[idx + 1].title),
                      onClick: function() { upd({ activeLesson: LESSONS[idx + 1].id, learnAnswer: null, learnShowResult: false }); },
                      className: 'w-full py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-600 hover:to-purple-600 transition-all motion-reduce:transition-none'
                    }, 'Next Lesson: ' + LESSONS[idx + 1].icon + ' ' + LESSONS[idx + 1].title + ' \u2192');
                  }
                  return h('div', { className: 'text-center text-xs font-bold text-indigo-600 p-3' }, __alloT('stem.gamestudio.you_ve_completed_all_lessons_now_apply', '\uD83C\uDF89 You\'ve completed all lessons! Now apply what you\'ve learned in the Challenges tab.'));
                })()
              );
            })() :

            // Lesson grid
            h('div', { className: 'grid grid-cols-1 sm:grid-cols-2 gap-3' },
              LESSONS.map(function(lesson, li) {
                var isComplete = learnCompleted[lesson.id];
                return h('button', { type: 'button', key: lesson.id,
                  onClick: function() { upd({ activeLesson: lesson.id, learnAnswer: null, learnShowResult: false }); },
                  className: 'p-4 rounded-xl border-2 text-left transition-all motion-reduce:transition-none hover:shadow-md ' +
                    (isComplete ? 'border-green-600 bg-green-50' : 'border-indigo-500 bg-white hover:border-indigo-700')
                },
                  h('div', { className: 'flex items-start gap-3' },
                    h('span', { style: { fontSize: '24px' } }, lesson.icon),
                    h('div', { className: 'flex-1' },
                      h('div', { className: 'flex items-center gap-2' },
                        h('span', { className: 'text-sm font-black ' + (isComplete ? 'text-green-800' : 'text-indigo-900') }, lesson.title),
                        isComplete && h('span', { className: 'text-xs font-bold text-green-800 bg-green-200 px-1.5 py-0.5 rounded' }, '\u2713')
                      ),
                      h('p', { className: 'text-[0.6875rem] text-slate-600 mt-0.5' }, __alloT('stem.gamestudio.' + (lesson.id) + '_desc', lesson.desc))
                    ),
                    h('span', { className: 'text-xs font-bold ' + (isComplete ? 'text-green-700' : 'text-indigo-700') }, 'Lesson ' + (li + 1))
                  )
                );
              })
            )
          ),


          // ============================================================
          // CHALLENGES TAB
          // ============================================================
          gsTab === 'challenges' && h('div', { className: 'space-y-4' },

            // Header
            h('div', { className: 'gs-panel p-4 rounded-2xl border-2 border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50' },
              h('div', { className: 'flex items-center gap-3' },
                h('span', { style: { fontSize: '28px' }, 'aria-hidden': 'true' }, '\uD83C\uDFC6'),
                h('div', { className: 'flex-1' },
                  h('h3', { className: 'text-sm font-black text-amber-950' }, __alloT('stem.gamestudio.design_challenges', 'Design Challenges')),
                  h('p', { className: 'text-xs text-amber-900' }, __alloT('stem.gamestudio.apply_your_game_design_skills_build_le', 'Apply your game design skills! Build levels that meet specific objectives.')),
                  h('p', { className: 'text-xs text-amber-900 mt-1 mb-0' }, __alloT('stem.gamestudio.challenge_engine_note', 'Some goals are checked by the game engine: it plays your level every possible way, so placing the tiles is not enough. The level has to really work.'))
                ),
                h('div', { className: 'text-right' },
                  h('div', { className: 'text-lg font-black text-amber-900' }, Object.keys(challengeCompleted).length + '/' + CHALLENGES.length),
                  h('div', { className: 'text-[0.6875rem] font-bold text-amber-800' }, 'COMPLETED')
                )
              ),
              h('div', { className: 'mt-3 h-2.5 rounded-full bg-amber-200 overflow-hidden' },
                h('div', {
                  className: 'h-full rounded-full bg-gradient-to-r from-amber-600 to-orange-600 transition-all motion-reduce:transition-none',
                  style: { width: (Object.keys(challengeCompleted).length / CHALLENGES.length * 100) + '%' }
                })
              )
            ),

            // Challenge cards
            CHALLENGES.map(function(ch) {
              var isComplete = challengeCompleted[ch.id];
              var results = ch.requirements.map(function(req) {
                return { text: req.text, engine: !!req.engine, passed: !!req.check(tiles, gridW, gridH, engineOpts) };
              });
              var allPassed = results.every(function(r) { return r.passed; });
              return h('div', {
                key: ch.id,
                className: 'p-4 rounded-xl border-2 transition-all motion-reduce:transition-none ' +
                  (isComplete ? 'border-green-300 bg-green-50' : 'border-amber-200 bg-white')
              },
                h('div', { className: 'flex items-start gap-3 mb-3' },
                  h('span', { style: { fontSize: '24px' } }, ch.icon),
                  h('div', { className: 'flex-1' },
                    h('div', { className: 'flex items-center gap-2' },
                      h('span', { className: 'text-sm font-black ' + (isComplete ? 'text-green-800' : 'text-amber-900') }, ch.title),
                      h('span', { className: 'text-[0.6875rem] font-bold px-1.5 py-0.5 rounded ' +
                        (ch.difficulty === 1 ? 'bg-green-200 text-green-800' : ch.difficulty === 2 ? 'bg-amber-200 text-amber-800' : 'bg-red-200 text-red-800')
                      }, ch.difficulty === 1 ? 'Beginner' : ch.difficulty === 2 ? 'Intermediate' : 'Advanced'),
                      isComplete && h('span', { className: 'text-xs font-bold text-green-800 bg-green-200 px-1.5 py-0.5 rounded' }, '\u2713 +' + ch.xp + ' XP')
                    ),
                    h('p', { className: 'text-xs text-slate-600 mt-1' }, __alloT('stem.gamestudio.' + (ch.id) + '_desc', ch.desc))
                  )
                ),

                // Requirements checklist
                h('div', { className: 'space-y-1.5 mb-3' },
                  results.map(function(r, ri) {
                    return h('div', {
                      key: ri,
                      className: 'flex items-center gap-2 text-xs ' + (r.passed ? 'text-green-700' : 'text-slate-500')
                    },
                      h('span', { className: 'w-5 h-5 rounded-full flex items-center justify-center text-[0.6875rem] font-bold ' +
                        (r.passed ? 'bg-green-200 text-green-800' : 'bg-gray-200 text-gray-700')
                      }, r.passed ? '\u2713' : (ri + 1)),
                      h('span', { className: r.passed ? 'line-through' : '' }, r.text + (r.engine ? ' (' + __alloT('stem.gamestudio.engine_checked', 'the game engine plays it to check') + ')' : ''))
                    );
                  })
                ),

                // Hint
                !isComplete && !allPassed && h('div', { className: 'p-2 rounded-lg bg-amber-50 border border-amber-200 text-[0.6875rem] text-amber-700 mb-2' },
                  h('strong', null, 'Hint: '), __alloT('stem.gamestudio.' + (ch.id) + '_hint', ch.hint)
                ),

                // Complete button
                !isComplete && allPassed && h('button', { type: 'button', 'aria-label': __alloT('stem.gamestudio.aria_claim_xp', 'Claim {n} XP').split('{n}').join(String(ch.xp)),
                  onClick: function() {
                    var cc = Object.assign({}, challengeCompleted);
                    cc[ch.id] = true;
                    upd({ challengeCompleted: cc });
                    if (typeof awardStemXP === 'function') awardStemXP('gameStudio', ch.xp, 'challenge: ' + ch.title);
                    if (addToast) addToast('\uD83C\uDFC6 Challenge complete! +' + ch.xp + ' XP', 'success');
                  },
                  style: { minHeight: '44px' },
                  className: 'w-full py-2 rounded-lg text-xs font-bold text-white bg-gradient-to-r from-amber-700 to-orange-700 hover:from-amber-700 hover:to-orange-700 shadow-md transition-all motion-reduce:transition-none'
                }, '\uD83C\uDFC6 Claim ' + ch.xp + ' XP!'),

                // Already complete badge
                isComplete && h('div', { className: 'text-center text-xs font-bold text-green-600 py-1' }, __alloT('stem.gamestudio.challenge_completed', '\u2705 Challenge completed!'))
              );
            }),

            // Total XP display
            h('div', { className: 'text-center p-3 rounded-xl border border-amber-200 bg-amber-50' },
              h('div', { className: 'text-xs font-bold text-amber-700' }, __alloT('stem.gamestudio.total_challenge_xp_earned', 'Total Challenge XP Earned')),
              h('div', { className: 'text-2xl font-black text-amber-800' },
                CHALLENGES.reduce(function(sum, ch) { return sum + (challengeCompleted[ch.id] ? ch.xp : 0); }, 0) + ' XP'
              )
            )
          ),


          // ============================================================
          // PROJECTS TAB
          // ============================================================
          gsTab === 'projects' && h('div', { className: 'space-y-4' },

            // Project name
            h('div', { className: 'p-3 rounded-xl border border-rose-200 bg-white' },
              h('label', { className: 'text-xs font-bold text-rose-700 mb-1 block' }, __alloT('stem.gamestudio.project_name', 'Project Name')),
              h('input', { 'aria-label': __alloT('stem.gamestudio.project_name', 'Project Name'),
                type: 'text', value: projectName,
                onChange: function(e) { upd({ projectName: e.target.value }); }, style: { minHeight: '44px' },
                className: 'w-full text-sm border border-rose-600 rounded-lg px-3 py-2 font-bold'
              })
            ),

            // An import can always be taken back
            GS_GAME.isObj(_gs.importBackup) && h('div', { role: 'status', className: 'flex flex-wrap items-center gap-2 p-2.5 rounded-xl border-2 border-emerald-500 bg-emerald-50 text-xs font-bold text-emerald-950', 'data-gs-import-undo': 'true' },
              h('span', null, '📥 ' + __alloT('stem.gamestudio.import_done', '"{name}" is open ({n} level(s)). Your game from before is kept here.').replace('{name}', projectName).replace('{n}', levelCount)),
              h('button', { type: 'button', onClick: undoImport, style: { minHeight: '44px' }, className: 'px-3 rounded-lg text-xs font-bold text-slate-900 bg-white border border-slate-500 hover:bg-slate-100' }, '↩️ ' + __alloT('stem.gamestudio.import_undo', 'Undo import')),
              h('button', { type: 'button', onClick: function() { upd({ importBackup: null }); focusSoon('gs-tab-projects'); }, style: { minHeight: '44px' }, className: 'px-3 rounded-lg text-xs font-bold text-slate-900 bg-white border border-slate-500 hover:bg-slate-100' }, __alloT('stem.gamestudio.import_keep', 'Keep the new game'))),

            // Export / Import / Share
            h('p', { className: 'text-xs text-slate-800 m-0' }, __alloT('stem.gamestudio.file_what', 'Export and Share Code save the whole game: {n} level(s) with their maps, rules, lives and drawn looks. Playtests are not included.').replace('{n}', levelCount)),
            h('div', { className: 'grid grid-cols-2 sm:grid-cols-4 gap-3' },
              h('button', { type: 'button', onClick: function() {
                  var gd = gameFile(true);
                  var blob = new Blob([JSON.stringify(gd, null, 2)], { type: 'application/json;charset=utf-8' });
                  var url = URL.createObjectURL(blob);
                  var a = document.createElement('a');
                  a.href = url; a.download = (projectName || 'game').replace(/[^a-zA-Z0-9]/g, '_') + '.allogame';
                  var okD = false;
                  try { a.click(); okD = true; } finally { setTimeout(function() { try { URL.revokeObjectURL(url); } catch (_) {} }, okD ? 1000 : 0); }
                  if (okD && addToast) addToast('\uD83D\uDCE4 Game exported!', 'success');
                  // Once only: exporting again is not new learning.
                  if (!_gs.exportedOnce) { if (typeof awardStemXP === 'function') awardStemXP('gameStudio', 5, 'export game'); upd({ exportedOnce: true }); }
                },
                className: 'p-3 rounded-xl border-2 border-rose-600 bg-rose-50 hover:bg-rose-100 text-center transition-all motion-reduce:transition-none hover:shadow-md'
              },
                h('div', { className: 'text-2xl mb-1' }, '\uD83D\uDCE4'),
                h('div', { className: 'text-xs font-bold text-rose-700' }, __alloT('stem.gamestudio.export', 'Export'))
              ),
              h('button', { type: 'button', 'data-gs-export-html': 'true', onClick: function() {
                  var html = buildStandaloneGameHtml({ name: projectName, gridW: gridW, gridH: gridH, gameType: gameType, lives: engineS.lives, chase: engineS.chase, tiles: tiles });
                  var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
                  var url = URL.createObjectURL(blob);
                  var a = document.createElement('a');
                  a.href = url; a.download = (projectName || 'game').replace(/[^a-zA-Z0-9]/g, '_') + '-playable.html';
                  var okD = false;
                  try { a.click(); okD = true; } finally { setTimeout(function() { try { URL.revokeObjectURL(url); } catch (_) {} }, okD ? 1000 : 0); }
                  if (okD && addToast) addToast('🌐 Standalone playable HTML game downloaded!', 'success');
                },
                className: 'p-3 rounded-xl border-2 border-emerald-600 bg-emerald-50 hover:bg-emerald-100 text-center transition-all motion-reduce:transition-none hover:shadow-md'
              },
                h('div', { className: 'text-2xl mb-1' }, '🌐'),
                h('div', { className: 'text-xs font-bold text-emerald-800' }, 'Playable HTML')
              ),
              h('button', { type: 'button', onClick: function() {
                  var inp = document.createElement('input');
                  inp.type = 'file'; inp.accept = '.allogame,.json';
                  inp.onchange = function(e) {
                    var file = e.target.files[0]; if (!file) return;
                    if (file.size > 5 * 1024 * 1024) { if (addToast) addToast('\u274C File exceeds the 5 MB limit', 'error'); return; }
                    var reader = new FileReader();
                    reader.onload = function(ev) {
                      try {
                        var data = JSON.parse(ev.target.result, function(k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
                        importGame(data, 'Imported Game');
                        if (addToast) addToast('\uD83D\uDCE5 Game imported!', 'success');
                      } catch(err) { if (addToast) addToast('\u274C Invalid file', 'error'); }
                    };
                    reader.onerror = function() { if (addToast) addToast('\u274C Could not read file', 'error'); };
                    reader.readAsText(file);
                  };
                  inp.click();
                },
                className: 'p-3 rounded-xl border-2 border-rose-600 bg-rose-50 hover:bg-rose-100 text-center transition-all motion-reduce:transition-none hover:shadow-md'
              },
                h('div', { className: 'text-2xl mb-1' }, '\uD83D\uDCE5'),
                h('div', { className: 'text-xs font-bold text-rose-700' }, __alloT('stem.gamestudio.import', 'Import'))
              ),
              h('button', { type: 'button', onClick: function() {
                  var gd = gameFile(false);
                  var code = btoa(unescape(encodeURIComponent(JSON.stringify(gd))));
                  try {
                    Promise.resolve((window.StemLab && window.StemLab.writeClipboard || function (value) { return navigator.clipboard.writeText(value); })(code)).then(function() {
                      if (addToast) addToast('\uD83D\uDCCB Share code copied!', 'success');
                    }, function() {
                      if (addToast) addToast('Copy failed', 'error');
                    });
                  } catch (e) {
                    if (addToast) addToast('Copy failed', 'error');
                  }
                },
                className: 'p-3 rounded-xl border-2 border-rose-600 bg-rose-50 hover:bg-rose-100 text-center transition-all motion-reduce:transition-none hover:shadow-md'
              },
                h('div', { className: 'text-2xl mb-1' }, '\uD83D\uDCCB'),
                h('div', { className: 'text-xs font-bold text-rose-700' }, __alloT('stem.gamestudio.share_code', 'Share Code'))
              )
            ),

            // Import share code
            h('div', { className: 'p-3 rounded-xl border border-rose-200 bg-white' },
              h('div', { className: 'text-xs font-bold text-rose-700 mb-2' }, __alloT('stem.gamestudio.import_from_share_code', '\uD83D\uDCCB Import from Share Code')),
              h('div', { className: 'flex gap-2' },
                h('input', {
                  type: 'text', placeholder: __alloT('stem.gamestudio.paste_share_code', 'Paste share code...'),
                  'aria-label': __alloT('stem.gamestudio.paste_share_code_to_import_a_game', 'Paste share code to import a game'),
                  id: 'gs-share-import', style: { minHeight: '44px' },
                  className: 'flex-1 text-xs border border-rose-600 rounded-lg px-2 py-1.5'
                }),
                h('button', { type: 'button', 'aria-label': __alloT('stem.gamestudio.load', 'Load'),
                  onClick: function() {
                    var el = document.getElementById('gs-share-import');
                    if (!el || !el.value.trim()) return;
                    try {
                      var json = decodeURIComponent(escape(atob(el.value.trim())));
                      var data = JSON.parse(json, function(k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
                      importGame(data, 'Shared Game');
                      el.value = '';
                      if (addToast) addToast('\uD83D\uDCE5 Game loaded!', 'success');
                    } catch(err) { if (addToast) addToast('\u274C Invalid share code', 'error'); }
                  },
                  style: { minHeight: '44px' },
                  className: 'px-3 py-1.5 text-xs font-bold text-white bg-rose-700 hover:bg-rose-600 rounded-lg transition-all motion-reduce:transition-none'
                }, __alloT('stem.gamestudio.load_2', 'Load'))
              )
            ),

            // Starter projects
            h('div', { className: 'p-3 rounded-xl border border-rose-200 bg-white' },
              h('div', { className: 'text-xs font-bold text-rose-700 mb-2' }, __alloT('stem.gamestudio.starter_projects', '\uD83C\uDFAE Starter Projects')),
              h('div', { className: 'grid grid-cols-2 sm:grid-cols-4 gap-2' },
                STARTERS.map(function(starter) {
                  return h('button', { type: 'button', key: starter.name,
                    onClick: function() {
                      _gsPlayRef.current = null;
                      loadStarter(starter, { tab: 'map' });
                      if (addToast) addToast('\uD83C\uDFAE Loaded "' + starter.name + '"!', 'success');
                    },
                    className: 'p-3 rounded-xl border-2 border-rose-600 hover:border-rose-400 bg-rose-50 hover:bg-rose-100 text-left transition-all motion-reduce:transition-none hover:shadow-md'
                  },
                    h('div', { className: 'text-2xl mb-1' }, starter.icon),
                    h('div', { className: 'text-xs font-bold text-rose-800' }, starter.name),
                    h('div', { className: 'text-[0.6875rem] text-rose-700' }, starter.desc)
                  );
                })
              )
            ),

            // Quick stats
            h('div', { className: 'p-3 rounded-xl border border-slate-400 bg-slate-50' },
              h('div', { className: 'text-xs font-bold text-slate-700 mb-2' }, __alloT('stem.gamestudio.project_stats', '\uD83D\uDCCA Project Stats')),
              h('div', { className: 'grid grid-cols-3 gap-3 text-center' },
                h('div', null,
                  h('div', { className: 'text-lg font-black text-slate-800' }, game.list.reduce(function(a, l) { return a + Object.keys(l.tiles).length; }, 0)),
                  h('div', { className: 'text-[0.6875rem] text-slate-600' }, __alloT('stem.gamestudio.tiles_placed_2', 'Tiles Placed'))
                ),
                h('div', null,
                  h('div', { className: 'text-lg font-black text-slate-800' }, (function() {
                    var types = {};
                    game.list.forEach(function(l) { Object.keys(l.tiles).forEach(function(k) { types[l.tiles[k]] = true; }); });
                    return Object.keys(types).length;
                  })()),
                  h('div', { className: 'text-[0.6875rem] text-slate-600' }, __alloT('stem.gamestudio.tile_types', 'Tile Types'))
                ),
                h('div', null,
                  h('div', { className: 'text-lg font-black text-slate-800' }, Object.keys(spritePixels).length),
                  h('div', { className: 'text-[0.6875rem] text-slate-600' }, __alloT('stem.gamestudio.pixels_drawn', 'Pixels Drawn'))
                )
              )
            ),

            // Automated Level Design Balance Inspector & Game Design Document
            (function () {
              var audit = analyzeLevelDesign(tiles, gridW, gridH, engineOpts);
              var gddText = buildGameDesignDoc({ name: projectName, gridW: gridW, gridH: gridH, gameType: gameType, tiles: tiles, rules: rulesCfg, events: events }, audit);
              return h('section', {
                'data-gs-design-audit': 'true',
                'aria-labelledby': 'gs-audit-heading',
                className: 'gs-panel p-4 rounded-xl border-2 border-indigo-200 bg-white space-y-2.5'
              },
                h('div', { className: 'flex flex-wrap items-center justify-between gap-2' },
                  h('div', null,
                    h('h4', { id: 'gs-audit-heading', className: 'text-xs font-black text-indigo-950 m-0' }, '🧭 Level Design Balance & Game Design Doc'),
                    h('p', { className: 'text-[0.6875rem] text-slate-700 m-0 mt-0.5' }, 'Verdict: ' + audit.verdict + ' · Density: ' + audit.densityPct + '% · Coins reachable: ' + audit.coinsReach + '/' + audit.coinsTotal)
                  ),
                  h('div', { className: 'flex flex-wrap gap-1.5 gs-no-print' },
                    h('button', {
                      type: 'button',
                      'data-gs-copy-gdd': 'true',
                      onClick: function () {
                        try {
                          Promise.resolve((window.StemLab && window.StemLab.writeClipboard || function (v) { return navigator.clipboard.writeText(v); })(gddText)).then(function () {
                            if (addToast) addToast('📋 Game Design Doc copied!', 'success');
                          }, function () {
                            if (addToast) addToast('Copy failed', 'error');
                          });
                        } catch (_) {}
                      },
                      className: 'px-2.5 py-1.5 rounded-lg text-xs font-bold border border-indigo-400 bg-indigo-50 text-indigo-900 hover:bg-indigo-100'
                    }, '📋 Copy GDD (.md)'),
                    h('button', {
                      type: 'button',
                      onClick: function () { try { if (typeof window !== 'undefined' && typeof window.print === 'function') window.print(); } catch (_) {} },
                      className: 'px-2.5 py-1.5 rounded-lg text-xs font-bold border border-slate-400 bg-slate-50 text-slate-800 hover:bg-slate-100'
                    }, '🖨️ Print GDD')
                  )
                ),
                h('ul', { className: 'list-disc pl-5 text-xs text-slate-700 space-y-1 m-0' },
                  audit.tips.map(function (tip, idx) { return h('li', { key: idx }, tip); }))
              );
            })()
          ),

          // === H7b'' RICH inquiry widget: difficulty curve tuner ===
          gsTab === 'pathLab' && h(GsPathLab, { React: React, t: __alloT, level: { tiles: tiles, gridW: gridW, gridH: gridH }, side: gameType === 'platformer', looks: lookEl,
            done: GS_GAME.isObj(_gs.pathDone) ? _gs.pathDone : {},
            onGoal: function(id) {
              if (GS_GAME.isObj(_gs.pathDone) && _gs.pathDone[id]) return;
              // Several goals can come true in one race, before the first one is saved.
              setLabToolData(function(prev) {
                var cur = prev && prev.gameStudio || {}, o = Object.assign({}, GS_GAME.isObj(cur.pathDone) ? cur.pathDone : {}); o[id] = 1;
                return Object.assign({}, prev, { gameStudio: Object.assign({}, cur, { pathDone: o }) });
              });
              if (typeof awardStemXP === 'function') awardStemXP('gameStudio', 5, 'path finder: ' + id);
            },
            onMap: function() { goGsTab('map'); },
            check: function() { return gsSolveCached(tiles, gridW, gridH, engineOpts); } }),

          gsTab === 'diffHunt' && (function() {
            var iq = _gs._diffHunt || { enemies: 5, patrolSpeed: 50, hazards: 30, coins: 50, health: 100, hypothesis: '', stuckRevealed: false, understood: false, explanation: '', log: [] };
            function setIQ(patch) { upd({ _diffHunt: Object.assign({}, iq, patch) }); }
            var diffScore = (iq.enemies / 10) * 2 + (iq.patrolSpeed / 100) * 1.5 + (iq.hazards / 100) * 1.8 - (iq.coins / 100) * 0.8 - (iq.health / 200);
            var state;
            if (diffScore < 1) state = 'veryEasy';
            else if (diffScore < 2.5) state = 'easy';
            else if (diffScore < 4) state = 'medium';
            else if (diffScore < 6) state = 'hard';
            else state = 'expert';
            var sm = {
              veryEasy: { label: __alloT('stem.gamestudio.very_easy', '🟢 Very Easy'), color: '#047857', bg: '#ecfdf5', border: '#86efac', deaths: 0, time: '< 2 min' },
              easy:     { label: __alloT('stem.gamestudio.easy', '🟢 Easy'), color: '#0e7490', bg: '#ecfeff', border: '#67e8f9', deaths: 1, time: '2-5 min' },
              medium:   { label: __alloT('stem.gamestudio.medium', '🟡 Medium'), color: '#b45309', bg: '#fffbeb', border: '#fcd34d', deaths: 4, time: '5-15 min' },
              hard:     { label: __alloT('stem.gamestudio.hard', '🟠 Hard'), color: '#c2410c', bg: '#fff7ed', border: '#fdba74', deaths: 12, time: '15-45 min' },
              expert:   { label: __alloT('stem.gamestudio.expert', '🔴 Expert'), color: '#b91c1c', bg: '#fef2f2', border: '#fca5a5', deaths: 40, time: '1+ hours' }
            }[state];
            // Build SVG difficulty curve from 11 progress points (clamped inside chart bounds)
            var curvePoints = [];
            for (var p = 0; p <= 100; p += 10) {
              var rampedDiff = diffScore * (0.3 + p / 100 * 0.7);
              var cy = Math.max(22, Math.min(130, 130 - rampedDiff * 14));
              curvePoints.push([36 + (p / 100) * 304, cy]);
            }
            var pathStr = 'M ' + curvePoints.map(function(pt) { return pt[0].toFixed(1) + ',' + pt[1].toFixed(1); }).join(' L ');
            var areaStr = pathStr + ' L 340,130 L 36,130 Z';
            // ---- Measured on the student's own level by the game engine ----
            var meas = gsSolveCached(tiles, gridW, gridH, engineOpts);
            var mRoute = GS_GAME.routeStats({ tiles: tiles, gridW: gridW, gridH: gridH, gameType: gameType, events: events, rules: rulesCfg }, meas), routeChase = mRoute.chase, routeClose = mRoute.close;
            var mLog = Array.isArray(_gs.measureLog) ? _gs.measureLog : [];
            var setRule = function(k, v) { var nr = Object.assign({}, rulesCfg); nr[k] = v; upd({ rules: nr }); };
            var winTxt = meas.winnable === true ? __alloT('stem.gamestudio.m_yes', 'Yes') : meas.winnable === false ? __alloT('stem.gamestudio.m_no', 'No') : __alloT('stem.gamestudio.m_unknown', 'Too big to check');
            var stat = function(label, value, note) {
              return h('div', { className: 'p-2.5 rounded-xl border border-slate-300 bg-slate-50' },
                h('div', { className: 'text-[0.75rem] font-bold text-slate-700' }, label),
                h('div', { className: 'text-lg font-black text-slate-900 leading-tight' }, value),
                note && h('div', { className: 'text-[0.75rem] text-slate-700' }, note));
            };
            var measurePanel = h('div', { className: 'gs-panel p-4 rounded-2xl bg-white border-2 border-indigo-300 space-y-3' },
              h('h3', { className: 'text-sm font-black text-indigo-950 m-0' }, '📏 ' + __alloT('stem.gamestudio.measure_title', 'Measure your level (the game engine plays it)')),
              h('p', { className: 'text-[0.75rem] text-slate-800 m-0' }, __alloT('stem.gamestudio.measure_intro', 'Change ONE rule or ONE thing on the map. Predict what will change. Then read the new numbers, and play it to feel the difference.')),
              !meas.hasPlayer ? h('p', { className: 'text-xs font-bold text-amber-900 m-0' }, __alloT('stem.gamestudio.check_no_player', 'No player yet. Put a Player tile where the game should start.')) :
              h('div', { className: 'grid grid-cols-2 sm:grid-cols-3 gap-2', role: 'status' },
                stat(__alloT('stem.gamestudio.m_can_win', 'Can it be won?'), winTxt),
                stat(__alloT('stem.gamestudio.m_moves', 'Fewest moves to win'), meas.winnable ? meas.moves : '—', meas.winnable && meas.exact === false ? __alloT('stem.gamestudio.m_or_fewer', 'Or fewer: this level is too big to try every route.') : null),
                stat(__alloT('stem.gamestudio.m_lives', 'Lives lost on the safest route'), meas.winnable ? meas.livesLost + ' / ' + meas.startLives : '—'),
                stat(__alloT('stem.gamestudio.m_coins', 'Coins a player can reach'), meas.coinsReach + ' / ' + meas.coinsTotal),
                stat(__alloT('stem.gamestudio.m_chase', 'Route squares an enemy can chase'), meas.winnable ? routeChase : '—', __alloT('stem.gamestudio.m_chase_note', 'Counted from where enemies start.')),
                stat(__alloT('stem.gamestudio.m_close', 'Route squares next to lava or spikes'), meas.winnable ? routeClose : '—')
              ),
              h('div', { className: 'grid grid-cols-1 sm:grid-cols-2 gap-3' },
                h('div', null,
                  h('label', { htmlFor: 'gs-rule-lives', className: 'block text-[0.75rem] font-bold text-slate-800' }, __alloT('stem.gamestudio.rule_lives', 'Starting lives: ') , h('span', { className: 'font-mono text-indigo-800' }, engineS.lives)),
                  h('input', { id: 'gs-rule-lives', type: 'range', min: 1, max: 5, step: 1, value: engineS.lives, className: 'w-full', style: { minHeight: '32px' },
                    'aria-valuetext': engineS.lives + ' ' + __alloT('stem.gamestudio.lives_word', 'lives'),
                    onChange: function(e) { setRule('lives', parseInt(e.target.value, 10)); } })),
                h('div', null,
                  h('label', { htmlFor: 'gs-rule-chase', className: 'block text-[0.75rem] font-bold text-slate-800' }, __alloT('stem.gamestudio.rule_chase', 'Enemy chase range (steps): '), h('span', { className: 'font-mono text-indigo-800' }, engineS.chase)),
                  h('input', { id: 'gs-rule-chase', type: 'range', min: 0, max: 6, step: 1, value: engineS.chase, className: 'w-full', style: { minHeight: '32px' },
                    'aria-valuetext': engineS.chase + ' ' + __alloT('stem.gamestudio.steps_word', 'steps'),
                    onChange: function(e) { setRule('chase', parseInt(e.target.value, 10)); } }))
              ),
              h('p', { className: 'text-[0.75rem] text-slate-700 m-0' }, __alloT('stem.gamestudio.rules_used_everywhere', 'These rules are used everywhere: in Play, in the level test and in the challenges.')),
              h('div', { className: 'flex flex-wrap gap-2' },
                meas.hasPlayer && h('button', { type: 'button', style: { minHeight: '44px' },
                  onClick: function() { upd({ measureLog: mLog.concat([{ n: levelCount > 1 ? levelTitle(game.cur) : projectName, l: engineS.lives, c: engineS.chase, w: winTxt, m: meas.winnable ? meas.moves : '—', lost: meas.winnable ? meas.livesLost : '—', co: meas.coinsReach + '/' + meas.coinsTotal, ch: meas.winnable ? routeChase : '—' }]).slice(-8) }); },
                  className: 'px-3 py-2 rounded-lg text-xs font-bold text-indigo-950 bg-indigo-50 border border-indigo-500 hover:bg-indigo-100' }, '📋 ' + __alloT('stem.gamestudio.save_measure', 'Save this measurement')),
                h('button', { type: 'button', style: { minHeight: '44px' }, onClick: function() { startGame({ tab: 'play' }); },
                  className: 'px-3 py-2 rounded-lg text-xs font-black text-white bg-green-700 hover:bg-green-800' }, '▶️ ' + __alloT('stem.gamestudio.play_it', 'Play it')),
                mLog.length > 0 && h('button', { type: 'button', style: { minHeight: '44px' }, onClick: function() { upd({ measureLog: [] }); },
                  className: 'px-3 py-2 rounded-lg text-xs font-bold text-slate-700 bg-white border border-slate-500' }, '↺ ' + __alloT('stem.gamestudio.clear_log', 'Clear log'))
              ),
              mLog.length > 0 && h('div', { className: 'overflow-x-auto' },
                h('table', { className: 'text-[0.75rem] w-full border-collapse text-slate-800' },
                  h('thead', null, h('tr', { className: 'bg-slate-100' },
                    [__alloT('stem.gamestudio.col_level', 'level'), __alloT('stem.gamestudio.col_lives', 'lives'), __alloT('stem.gamestudio.col_chase', 'chase'), __alloT('stem.gamestudio.col_win', 'can win'), __alloT('stem.gamestudio.col_moves', 'moves'), __alloT('stem.gamestudio.col_lost', 'lives lost'), __alloT('stem.gamestudio.col_coins', 'coins'), __alloT('stem.gamestudio.col_chased', 'chased squares')].map(function(c, i) { return h('th', { scope: 'col', key: 'mh' + i, className: 'px-1 border border-slate-200 text-left' }, c); }))),
                  h('tbody', null, mLog.map(function(o, idx) {
                    return h('tr', { key: 'ml' + idx }, [o.n, o.l, o.c, o.w, o.m, o.lost, o.co, o.ch].map(function(v, j) { return h('td', { key: j, className: 'px-1 border border-slate-200 font-mono' }, String(v)); }));
                  }))
                )
              )
            );
            return h('div', { className: 'space-y-3' },
              levelCount > 1 && h(GsCurve, { React: React, t: __alloT, levels: game.list, carry: carryLives, saved: _gs.levelCurve, names: game.list.map(function(l, i) { return levelTitle(i); }),
                onSave: function(v) { upd({ levelCurve: v }); }, onOpen: function(i) { openLevel(i, { tab: 'map' }); focusSoon('gs-level-open'); } }),
              measurePanel,
              levelCount === 1 && h('p', { className: 'text-xs text-slate-900 m-0 p-2.5 rounded-xl border border-indigo-300 bg-white' }, '📶 ' + __alloT('stem.gamestudio.cv_teaser', 'Games with two or more levels get a difficulty curve here. Add a level on the Map to start one.')),
              h('details', { className: 'gs-panel gs-tuner rounded-2xl bg-white border-2 border-rose-200' },
                h('summary', { className: 'p-3 text-xs font-bold text-rose-900 cursor-pointer', style: { minHeight: '44px' } }, '💭 ' + __alloT('stem.gamestudio.formula_summary', 'Thought experiment: a made-up difficulty formula (it does not look at your map)')),
              h('div', { className: 'p-4 pt-0 space-y-3' },
                h('div', { className: 'flex flex-wrap items-center justify-between gap-2' },
                  h('h3', { className: 'text-sm font-black text-rose-900 m-0' }, __alloT('stem.gamestudio.difficulty_curve_tuner_discovery', '📈 Difficulty curve tuner — discovery')),
                  // Quick preset profiles
                  h('div', { className: 'flex flex-wrap gap-1.5' },
                    [
                      { id: 'cozy', label: '🌱 Cozy', v: { enemies: 2, patrolSpeed: 20, hazards: 10, coins: 85, health: 160 } },
                      { id: 'balanced', label: '⚖️ Balanced', v: { enemies: 6, patrolSpeed: 50, hazards: 35, coins: 50, health: 100 } },
                      { id: 'gauntlet', label: '🔥 Boss Gauntlet', v: { enemies: 16, patrolSpeed: 85, hazards: 80, coins: 20, health: 50 } }
                    ].map(function(pr) {
                      return h('button', { key: pr.id, type: 'button', onClick: function() { setIQ(pr.v); },
                        className: 'px-2.5 py-1 rounded-full text-[0.6875rem] font-bold bg-rose-50 text-rose-900 border border-rose-500 hover:bg-rose-100 cursor-pointer'
                      }, pr.label);
                    })
                  )
                ),
                h('p', { className: 'text-[0.75rem] text-slate-700 leading-relaxed' }, __alloT('stem.gamestudio.five_sliders_for_level_parameters_widg', 'Move five sliders to change a level. The tool puts it on one of five difficulty steps and draws how the difficulty grows. You get no score for this: find out what shapes the curve.')),
                // Discrete state marker
                h('div', { className: 'gs-panel gs-paper p-3.5 rounded-xl text-center', style: { background: sm.bg, border: '2px solid ' + sm.border } },
                  h('div', { className: 'text-lg font-black', style: { color: sm.color } }, sm.label),
                  h('div', { className: 'text-xs text-slate-800 font-semibold mt-1' }, __alloT('stem.gamestudio.formula_only_note', 'This tier comes from the made-up formula below. It does not play your level, so it cannot tell you deaths or time.')),
                  h('div', { className: 'text-[0.6875rem] text-slate-700 mt-1 font-mono' }, 'Composite difficulty score = ' + diffScore.toFixed(2))
                ),
                // SVG difficulty curve visualization (wide viewBox with clean right-side labels inside bounds)
                h('div', { className: 'p-3 rounded-xl border border-slate-300 bg-slate-50' },
                  (function () {
                    var gsSvg = h('svg', { role: 'img', 'aria-label': __alloT('stem.gamestudio.curve_img', 'Difficulty curve chart'), viewBox: '0 0 400 156', className: 'w-full h-auto block', style: { maxHeight: '200px' } },
                      h('rect', { className: 'gs-chart-band', x: 36, y: 116, width: 304, height: 14, fill: '#dcfce7', opacity: 0.75 }),
                      h('rect', { className: 'gs-chart-band', x: 36, y: 95, width: 304, height: 21, fill: '#cffafe', opacity: 0.75 }),
                      h('rect', { className: 'gs-chart-band', x: 36, y: 74, width: 304, height: 21, fill: '#fef3c7', opacity: 0.75 }),
                      h('rect', { className: 'gs-chart-band', x: 36, y: 53, width: 304, height: 21, fill: '#ffedd5', opacity: 0.75 }),
                      h('rect', { className: 'gs-chart-band', x: 36, y: 20, width: 304, height: 33, fill: '#fee2e2', opacity: 0.75 }),
                      [53, 74, 95, 116].map(function(gy) {
                        return h('line', { key: 'g' + gy, x1: 36, y1: gy, x2: 340, y2: gy, stroke: '#cbd5e1', strokeWidth: 0.8, strokeDasharray: '3 3' });
                      }),
                      h('line', { x1: 36, y1: 130, x2: 340, y2: 130, stroke: '#64748b', strokeWidth: 1.5 }),
                      h('line', { x1: 36, y1: 20, x2: 36, y2: 130, stroke: '#64748b', strokeWidth: 1.5 }),
                      h('path', { d: areaStr, fill: sm.color, opacity: 0.16 }),
                      h('path', { className: 'gs-chart-line', d: pathStr, stroke: sm.color, strokeWidth: 3, fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' }),
                      curvePoints.length > 0 && h('circle', { className: 'gs-curve-beacon', cx: curvePoints[curvePoints.length - 1][0], cy: curvePoints[curvePoints.length - 1][1], r: 5.2, fill: 'none', stroke: sm.color, strokeWidth: 1.4, 'aria-hidden': 'true' }),
                      curvePoints.filter(function(_, i) { return i % 2 === 0; }).map(function(pt, i) {
                        return h('circle', { key: 'cp' + i, cx: pt[0], cy: pt[1], r: 3.5, fill: '#ffffff', stroke: sm.color, strokeWidth: 2 });
                      }),
                      h('text', { className: 'gs-chart-ink', x: 188, y: 149, textAnchor: 'middle', fontSize: 10, fontWeight: 700, fill: '#334155' }, __alloT('stem.gamestudio.game_progress_0_100', 'Game progress 0% → 100%')),
                      h('text', { className: 'gs-chart-ink', x: 14, y: 76, textAnchor: 'middle', fontSize: 10, fontWeight: 700, fill: '#334155', transform: 'rotate(-90 14 76)' }, __alloT('stem.gamestudio.difficulty', 'Difficulty')),
                      h('text', { className: 'gs-chart-ink', x: 346, y: 39, fontSize: 9, fontWeight: 700, fill: '#991b1b' }, __alloT('stem.gamestudio.expert_2', 'Expert')),
                      h('text', { className: 'gs-chart-ink', x: 346, y: 88, fontSize: 9, fontWeight: 700, fill: '#92400e' }, __alloT('stem.gamestudio.medium_2', 'Medium')),
                      h('text', { className: 'gs-chart-ink', x: 346, y: 126, fontSize: 9, fontWeight: 700, fill: '#065f46' }, __alloT('stem.gamestudio.easy_2', 'Easy'))
                    );
                    if (!window.StemLab || !window.StemLab.StudyStage) return gsSvg;
                    var hcGs = !!ctx.isContrast;
                    var gsSig = [diffScore.toFixed(2), curvePoints.map(function (p) { return Math.round(p[1]); }).join(','), hcGs ? 1 : 0].join('|');
                    var gsModel = { sig: gsSig, hc: hcGs, pts: curvePoints, color: sm.color, tierTxt: 'Score ' + diffScore.toFixed(2) };
                    var gsCap = '3D difficulty curve · score ' + diffScore.toFixed(2) + ' (drag to orbit).';
                    var gsLeg = [
                      { color: hcGs ? '#00ffff' : sm.color, label: __alloT('stem.gamestudio.study_leg_curve', 'Difficulty curve'), line: true },
                      { color: hcGs ? '#00ff00' : '#16a34a', label: __alloT('stem.gamestudio.study_leg_bands', 'Tier bands') },
                      { color: hcGs ? '#ffff00' : '#fde047', label: __alloT('stem.gamestudio.study_leg_end', 'End challenge') }
                    ];
                    return h('div', { style: { width: '100%', minWidth: 0 } },
                      h(window.StemLab.StudyStage, {
                        React: React, t: __alloT, name: 'gamestudio', compareColumns: 400,
                        cfg: GS_CURVE_STUDY_CFG, height: 'clamp(220px,28vw,310px)', contrast: hcGs,
                        editorLabel: __alloT('stem.gamestudio.study_2d', '2D curve'),
                        title: __alloT('stem.gamestudio.study_views', 'Difficulty curve views'),
                        views: [
                          { label: __alloT('stem.gamestudio.study_3d', '3D difficulty stage'), description: gsCap, caption: gsCap, legend: gsLeg, model: gsModel },
                          { label: __alloT('stem.gamestudio.study_compare', 'Compare'), paired: true, description: gsCap, caption: gsCap, legend: gsLeg, model: gsModel }
                        ]
                      }, gsSvg)
                    );
                  })(),
                  h('div', { className: 'text-[0.6875rem] text-slate-700 text-center italic mt-1' },
                    __alloT('stem.gamestudio.curve_shows_difficulty_ramping_over_ga', 'Curve shows difficulty ramping over game progress. Compare different parameter combinations.'))
                ),
                // Sliders
                h('div', { className: 'grid grid-cols-1 md:grid-cols-3 gap-3' },
                  [{ k: 'enemies', l: 'Enemies', mn: 0, mx: 20, st: 1 },
                   { k: 'patrolSpeed', l: 'Patrol speed', mn: 0, mx: 100, st: 5 },
                   { k: 'hazards', l: 'Hazards', mn: 0, mx: 100, st: 5 },
                   { k: 'coins', l: 'Coin abundance', mn: 0, mx: 100, st: 5 },
                   { k: 'health', l: 'Player health', mn: 1, mx: 200, st: 5 }].map(function(s) {
                    return h('div', { key: s.k },
                      h('label', { htmlFor: 'dt-' + s.k, className: 'block text-[0.6875rem] font-bold text-slate-700' }, s.l + ': ', h('span', { className: 'font-mono text-rose-700' }, iq[s.k])),
                      h('input', { id: 'dt-' + s.k, type: 'range', min: s.mn, max: s.mx, step: s.st, value: iq[s.k],
                        onChange: function(e) { var p = {}; p[s.k] = parseInt(e.target.value, 10); setIQ(p); },
                        className: 'w-full', 'aria-valuetext': __alloAriaFill({ enemies: __alloT('stem.gamestudio.a11y_value_enemies', '{value} enemies'), patrolSpeed: __alloT('stem.gamestudio.a11y_value_percent_speed', '{value}% speed'), hazards: __alloT('stem.gamestudio.a11y_value_percent_hazards', '{value}% hazards'), coins: __alloT('stem.gamestudio.a11y_value_percent_coin_abundance', '{value}% coin abundance'), health: __alloT('stem.gamestudio.a11y_value_hp', '{value} HP') }[s.k] || '{value}', { value: iq[s.k] }), 'aria-label': s.l }));
                  })
                ),
                // Log + reset
                h('div', { className: 'flex gap-2 items-center flex-wrap' },
                  h('button', { type: 'button', onClick: function() { setIQ({ log: (iq.log || []).concat([{ e: iq.enemies, p: iq.patrolSpeed, h: iq.hazards, c: iq.coins, hp: iq.health, d: diffScore.toFixed(2), st: state }]).slice(-8) }); }, className: 'px-2 py-1 rounded bg-slate-100 text-[0.6875rem] font-bold text-slate-700 border border-slate-500' }, __alloT('stem.gamestudio.log', '📋 Log')),
                  h('button', { type: 'button', onClick: function() { setIQ({ enemies: 5, patrolSpeed: 50, hazards: 30, coins: 50, health: 100, log: [], hypothesis: '', stuckRevealed: false, understood: false, explanation: '' }); }, className: 'px-2 py-1 rounded bg-white text-[0.6875rem] font-semibold text-slate-600 border border-slate-500' }, __alloT('stem.gamestudio.reset', '↺ Reset')),
                  (iq.log || []).length > 0 && h('span', { className: 'text-[0.625rem] text-slate-500 italic' }, (iq.log || []).length + ' logged')
                ),
                // Log table
                (iq.log || []).length > 0 && h('div', { className: 'overflow-x-auto' },
                  h('table', { className: 'text-[0.625rem] w-full border-collapse text-slate-700' },
                    h('thead', null, h('tr', { className: 'bg-slate-100' },
                      ['enemies', 'patrol', 'hazards', 'coins', 'health', 'score', 'tier'].map(function(c, i) { return h('th', { scope: 'col', key: 'h' + i, className: 'px-1 border border-slate-200 text-left' }, c); }))),
                    h('tbody', null, iq.log.map(function(o, idx) {
                      return h('tr', { key: 'lr' + idx },
                        h('td', { className: 'px-1 border border-slate-200 font-mono' }, o.e),
                        h('td', { className: 'px-1 border border-slate-200 font-mono' }, o.p),
                        h('td', { className: 'px-1 border border-slate-200 font-mono' }, o.h),
                        h('td', { className: 'px-1 border border-slate-200 font-mono' }, o.c),
                        h('td', { className: 'px-1 border border-slate-200 font-mono' }, o.hp),
                        h('td', { className: 'px-1 border border-slate-200 font-mono' }, o.d),
                        h('td', { className: 'px-1 border border-slate-200' }, o.st));
                    }))
                  )
                ),
                // Hypothesis textarea
                h('textarea', { 'aria-label': __alloT('stem.gamestudio.hypothesis_input', 'Difficulty curve hypothesis'), value: iq.hypothesis || '', onChange: function(e) { setIQ({ hypothesis: e.target.value }); }, placeholder: __alloT('stem.gamestudio.hypothesis_free_text_no_right_answer_w', 'Hypothesis (free text — no right answer): Which slider has the biggest effect on difficulty? Does the curve change shape, or just height?'),
                  className: 'w-full text-[0.75rem] border border-slate-500 rounded p-2 font-mono leading-snug', rows: 3 }),
                // Opt-in stuck prompts
                !iq.stuckRevealed && h('button', { type: 'button', onClick: function() { setIQ({ stuckRevealed: true }); }, className: 'px-2 py-1 rounded bg-amber-50 text-[0.6875rem] font-bold text-amber-800 border border-amber-600' }, __alloT('stem.gamestudio.stuck_show_open_prompts_no_answers', '🤔 Stuck — show open prompts (no answers)')),
                iq.stuckRevealed && h('div', { className: 'p-3 rounded bg-amber-50 border border-amber-200 text-[0.6875rem] text-slate-700 leading-relaxed' },
                  h('div', { className: 'font-bold text-amber-900 mb-1' }, __alloT('stem.gamestudio.open_prompts_investigate_by_manipulati', 'Open prompts — investigate by manipulating:')),
                  h('ul', { className: 'list-disc pl-5 space-y-1' },
                    h('li', null, __alloT('stem.gamestudio.hold_4_sliders_steady_move_1_watch_the', 'Hold 4 sliders steady. Move 1. Watch the curve. Repeat with each.')),
                    h('li', null, __alloT('stem.gamestudio.find_two_combinations_that_yield_the_s', 'Find two combinations that yield the same tier. What do they share?')),
                    h('li', null, __alloT('stem.gamestudio.what_player_friendly_design_choices_lo', 'What player-friendly design choices (lots of coins, lots of health) compensate for high enemy count?')),
                    h('li', null, __alloT('stem.gamestudio.real_games_use_difficulty_curves_that_', 'Real games use "difficulty curves" that ramp slowly then plateau. Investigate why.')),
                    h('li', null, __alloT('stem.gamestudio.log_4_5_medium_observations_look_at_co', 'Log 4-5 "medium" observations. Look at composite score — is there a single threshold?')))),
                // Self-mark
                h('div', { className: 'p-3 rounded bg-emerald-50 border border-emerald-200' },
                  h('div', { className: 'flex items-center gap-2 mb-2' },
                    h('input', { type: 'checkbox', id: 'dt-und', checked: !!iq.understood, onChange: function(e) { setIQ({ understood: e.target.checked }); }, className: 'w-4 h-4' }),
                    h('label', { htmlFor: 'dt-und', className: 'text-[0.75rem] font-bold text-emerald-900 cursor-pointer' },
                      __alloT('stem.gamestudio.i_think_i_understand_difficulty_tuning', 'I think I understand difficulty tuning now — let me explain it in my own words'))),
                  iq.understood && h('textarea', { 'aria-label': __alloT('stem.gamestudio.explanation_input', 'Difficulty curve explanation'), value: iq.explanation || '', onChange: function(e) { setIQ({ explanation: e.target.value }); }, placeholder: __alloT('stem.gamestudio.explain_in_your_own_words_how_do_the_5', 'Explain in your own words: how do the 5 parameters jointly determine difficulty? What player-experience metric does each map to?'),
                    className: 'w-full text-[0.75rem] border border-emerald-600 rounded p-2 font-mono leading-snug', rows: 4 }),
                  iq.understood && (iq.explanation || '').trim().length >= 40 && h('div', { className: 'mt-2 text-[0.625rem] italic text-emerald-700' },
                    __alloT('stem.gamestudio.saved_notice_nobody_checked_your_answe', '✓ Saved. Notice — nobody checked your answer. That is what learner-driven inquiry looks like.'))
                ),
                h('div', { className: 'mt-3 p-2 rounded bg-slate-50 border border-slate-200 text-[0.625rem] italic text-slate-600' },
                  __alloT('stem.gamestudio.design_note_discrete_5_tier_difficulty', 'There is no right answer here. The curve shows the shape of your level, not a grade.'))
              ))
            );
          })()
          ), // end tabpanel

          // ---- PRINTABLE LAB SHEET BAR (client-mounted, zero SSR diff) ----
          h(GameStudioSheetExportBar, {
            React: React,
            isDark: !!(ctx.isDark || ctx.theme === 'dark'),
            isContrast: !!(ctx.isContrast || ctx.theme === 'contrast'),
            onExport: function() {
              var esc = function(s) {
                return String(s == null ? '' : s)
                  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
              };
              var tileCount = tiles ? Object.keys(tiles).length : 0;
              var eventCount = Array.isArray(_gs.events) ? _gs.events.length : 0;
              var spriteCount = sprites ? Object.keys(sprites).length : 0;
              var metaRows = [
                ['Active Studio Tab', String(gsTab || 'map')],
                ['Game Engine Mode', String(gameType || 'topdown')],
                ['Map Grid Dimensions', String(gridW) + ' \u00D7 ' + String(gridH) + ' tiles'],
                ['Placed Tiles', String(tileCount)],
                ['Event Rules & Custom Sprites', String(eventCount) + ' event rule(s) \u00B7 ' + String(spriteCount) + ' sprite(s)'],
                ['Active Palette Tool', String(brushTool || 'brush') + ' (' + String(selectedTile || 'grass') + ')']
              ].map(function(r) {
                return '<tr><th scope="row">' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td></tr>';
              }).join('');
              var html = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
                '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; script-src \'none\'; connect-src \'none\'; object-src \'none\'; base-uri \'none\'; form-action \'none\'">' +
                '<meta name="referrer" content="no-referrer"><title>Game Design Studio Lab Sheet</title>' +
                '<style>body{font-family:system-ui,-apple-system,sans-serif;max-width:780px;margin:24px auto;padding:0 16px;color:#0f172a;line-height:1.5;}h1{color:#9f1239;margin:0 0 6px;}h2{color:#be123c;margin:18px 0 6px;font-size:16px;}.idbar{display:flex;flex-wrap:wrap;gap:14px;border:1px solid #cbd5e1;border-radius:8px;padding:10px 12px;margin:12px 0;font-size:13px;}table{width:100%;border-collapse:collapse;margin:12px 0;}th,td{border:1px solid #cbd5e1;padding:8px 10px;text-align:left;vertical-align:top;}th{background:#fff1f2;}.box{border:1.5px solid #e11d48;border-radius:8px;padding:12px;background:#fff1f2;margin-top:14px;}@media print{body{margin:0;}}@media (prefers-reduced-motion: reduce){*{animation:none!important;transition:none!important;}}@media (forced-colors: active){.box,.idbar,th,td{border-color:CanvasText;}}</style></head><body><main>' +
                '<h1>AlloFlow Game Design Studio Lab Sheet</h1>' +
                '<p>Zero-PII printable offline game-design lab sheet \u00B7 Level topology, state machines, event-driven rules, and playtest difficulty tuning.</p>' +
                '<div class="idbar"><span><strong>Name:</strong> ________________________</span><span><strong>Date:</strong> ______________</span><span><strong>Class:</strong> ______________</span></div>' +
                '<table><tbody>' + metaRows + '</tbody></table>' +
                '<h2>Game Design Engineering Checklist</h2><table><thead><tr><th>Pillar</th><th>Playtest Question</th></tr></thead><tbody>' +
                '<tr><td><strong>Reachability &amp; Affordance</strong></td><td>Can a new player spot the goal and hazards on screen without guessing?</td></tr>' +
                '<tr><td><strong>State &amp; Event Logic</strong></td><td>Do switches, keys, and win/loss conditions fire reliably without soft-locking the level?</td></tr>' +
                '</tbody></table>' +
                '<div class="box"><strong>Student Game Design Reflection</strong>' +
                '<p>1. Describe the core loop of your ' + esc(String(gameType || 'topdown')) + ' level and one change you made after playtesting:<br>________________________________________________________________________</p>' +
                '<p>2. How can you make a level challenging without feeling unfair to a first-time player?<br>________________________________________________________________________</p></div>' +
                '</main></body></html>';
              try {
                var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
                var url = URL.createObjectURL(blob);
                var a = document.createElement('a');
                a.href = url;
                a.download = 'alloflow-gamestudio-lab-sheet.html';
                a.rel = 'noopener noreferrer';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                setTimeout(function() { try { URL.revokeObjectURL(url); } catch (_) {} }, 1200);
                var srMsg = __alloT('stem.gamestudio.sr_sheet_exported', 'Exported printable zero-PII Game Design Studio Lab Sheet (.html).');
                if (typeof announceToSR === 'function') announceToSR(srMsg);
                if (typeof addToast === 'function') addToast(__alloT('stem.gamestudio.toast_sheet_exported', 'Game Design Studio Lab Sheet (.html) downloaded'), 'success');
              } catch (_) {}
            },
            ariaLabel: __alloT('stem.gamestudio.export_lab_sheet_aria', 'Export printable zero-PII Game Design Studio Lab Sheet HTML'),
            label: '\uD83D\uDDA8\uFE0F ' + __alloT('stem.gamestudio.export_lab_sheet', 'Lab Sheet (.html)')
          }),

          // ---- BACK BUTTON ----
          h('div', { className: 'mt-6 text-center' },
            (!(ctx && ctx.hostOwnsBack) ? (h('button', { type: 'button', 'aria-label': __alloT('stem.gamestudio.back_to_tools', 'Back to Tools'),
              onClick: function() { setStemLabTool(null); }, style: { minHeight: '44px' },
              className: 'px-6 py-2.5 text-sm font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-600 rounded-xl transition-all motion-reduce:transition-none'
            }, __alloT('stem.gamestudio.back_to_tools_2', '\u2190 Back to Tools'))) : null)
          )
        );
      })();
    }
  });
})();