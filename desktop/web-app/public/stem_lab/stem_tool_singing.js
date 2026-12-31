// ═══════════════════════════════════════════
// stem_tool_singing.js — Singing & Vocal Lab
// Pitch training, vocal range finder, vibrato analysis, interval singing,
// vocal warm-ups & health.
// Web Audio API + Canvas rendering.
// ═══════════════════════════════════════════

// ═══ Defensive StemLab guard ═══
function __alloOneWord(s) { if (String(s).indexOf('1 ') < 0) return s; var irr = { inches: 'inch', boxes: 'box', copies: 'copy', batches: 'batch', categories: 'category', entries: 'entry', halves: 'half', shelves: 'shelf', tries: 'try', classes: 'class', guesses: 'guess', quizzes: 'quiz', feet: 'foot', people: 'person', children: 'child', volcanoes: 'volcano' }; return String(s).replace(/(^|[^\d.,\-−\/:])([Tt]here are )?1 ((?:square|cubic|unit|equal|full|whole|live|alive|dying|new|more|fewer|extra|small|real|complete|separate|shaded|missed|remaining|plotted|turning|significant|decimal|wrong|required|sample|spaceship|part|path|trail|walking|cool|factor|zero|loose|trading|question|bottom|planned|residual|imperial|different|two-way|best-fit) )?((?:dot|row|column|square|tile|unit|piece|part|group|hop|jump|step|cup|stack|point|value|cell|face|block|marker|answer|question|problem|cube|counter|item|round|badge|generation|meter|metre|kilometer|kilometre|centimeter|centimetre|millimeter|millimetre|liter|litre|gram|kilogram|gallon|yard|mile|hectare|acre|teaspoon|tablespoon|ounce|pound|cent|dollar|coin|degree|space|place|side|second|minute|hour|day|week|month|year|apple|sticker|pencil|chair|student|bag|muffin|trial|rule|sector|shot|hundredth|tenth|thousandth|third|fourth|fifth|sixth|eighth|twelfth|quarter|whole|table|plant|marble|card|seat|ball|book|sample|ticket|tick|check|number|crayon|pack|grape|attempt|page|seed|bead|cookie|ribbon|caterpillar|feather|tray|egg|edge|mission|serving|member|dig|field|angle|birth|death|tone|parcel|prime|player|bucket|beat|pet|line|bar|slice|bin|record|response|pair|outlier|orange|crate|disk|mark|length|car|desk|tree|chocolate|challenge|section|hit|spot|landmark|pool|bee|carrot|textbook|elephant|bottle|tub|sneeze|screen|room|pin|ray|diagonal|corner|polygon|survivor|neighbour|neighbor|neighbourhood|observation|pattern|period|change|edit|stop|plan|home|wedge|figure|estimate|layer|wave|word|image|note|lesson|star|color|colour|photo|airport|event|earthquake|quake|eruption|droplet|stage|input|design|topic|case|cycle|pole|location|objective|character|credit|plate|pick|result|sound)s|inches|boxes|copies|batches|categories|entries|halves|shelves|tries|classes|guesses|quizzes|feet|people|children|volcanoes)\b( are| were| have| make| fit| remain| get| meet| need)?/g, function (m, pre, there, mod, noun, verb, at, all) { if (/(?:\b(?:Grade|Row|Column|Group|Team|Player|Level|Round|Step|Set|Part|Page|Table|Type|Day|Week|Stage|Trial|Test|Sample|Question|Problem|Card|Box|Line|Side|Figure|Item|Number|Chapter|Section|Area|Zone|Class|Tier|Unit|Lesson|Module|Generation)|[×÷+*]) $/i.test(all.slice(0, at + pre.length))) return m; if (/^(?:square|cube|round|point|change|group)s$/.test(noun) && /^ (?:to|up|down|into)\b/.test(all.slice(at + m.length))) return m; return pre + (there ? there.replace('are', 'is') : '') + '1 ' + (mod || '') + (irr[noun] || noun.slice(0, -1)) + (verb === ' are' ? ' is' : verb === ' were' ? ' was' : verb === ' have' ? ' has' : verb ? verb + 's' : ''); }).replace(/\b1 (row|group) of (\d+) make\b/g, '1 $1 of $2 makes'); }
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

if (typeof window !== 'undefined' && !(window.StemLab.isRegistered && window.StemLab.isRegistered('singing'))) {

(function() {
  'use strict';
  function _singSafeJsonParse(raw, fallback) {
    try {
      return JSON.parse(String(raw), function(k, v) {
        return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
      });
    } catch (_) { return fallback; }
  }
  function _singIsGlobalMuted() {
    try {
      if (typeof window.__alloIsGlobalMuted === 'function' && window.__alloIsGlobalMuted()) return true;
      if (typeof window.isAlloMuted === 'function' && window.isAlloMuted()) return true;
      if (window._alloGlobalMute === true) return true;
      if (window.localStorage && (window.localStorage.getItem('alloflow-global-muted') === '1' || window.localStorage.getItem('alloflow_muted') === '1' || window.localStorage.getItem('alloflow_muted') === 'true')) return true;
    } catch (e) { console.warn('[Singing] mute preference read failed:', (e && e.name) || 'Error'); }
    return false;
  }
  function _singIsAiBlocked(callGeminiFn) {
    if (typeof callGeminiFn !== 'function' || callGeminiFn._alloQrBlocked === true) return true;
    if (window.__alloStudentAiDisabled === true || window.__alloAiSecretsLocked === true || window._alloQrBlocked === true) return true;
    var qr = window.__alloQrStudentMode;
    if (qr === true || (qr && typeof qr === 'object' && qr.active !== false && qr.allowAi !== true)) return true;
    var mp = window.ALLOFLOW_MANAGED_AI_POLICY;
    if (mp && typeof mp === 'object' && (mp.enabled === false || (Array.isArray(mp.connections) && mp.connections.length === 0))) return true;
    var sp = window.StudentPolicy;
    if (sp && typeof sp === 'object') {
      if (sp.aiEnabled === false || sp.allowAi === false || sp.disableAi === true) return true;
      if (typeof sp.isAiAllowed === 'function') { try { if (!sp.isAiAllowed('text')) return true; } catch (_) { return true; } }
    }
    if (typeof window.__alloAiUsable === 'function') {
      try { if (!window.__alloAiUsable('text', callGeminiFn)) return true; } catch (_) { return true; }
    }
    return false;
  }
  // ── Reduced motion CSS (WCAG 2.3.3) — shared across all STEAM Lab tools ──
  // WCAG 1.4.3 high contrast (generated by gen_hc.cjs)
  (function() {
    if (typeof document === 'undefined' || !document.head || document.getElementById('allo-singing-hc-css')) return;
    var st = document.createElement('style');
    st.id = 'allo-singing-hc-css';
    st.textContent = ".theme-contrast [data-stem-tool-shell=\"singing\"] [style]:is([style*=\"background: rgb(34, 197, 94)\"],[style*=\"background-color: rgb(34, 197, 94)\"],[style*=\"background: rgb(234, 179, 8)\"],[style*=\"background-color: rgb(234, 179, 8)\"],[style*=\"background: rgb(245, 243, 255)\"],[style*=\"background-color: rgb(245, 243, 255)\"],[style*=\"background: rgb(254, 252, 232)\"],[style*=\"background-color: rgb(254, 252, 232)\"],[style*=\"background: rgb(255, 247, 237)\"],[style*=\"background-color: rgb(255, 247, 237)\"],[style*=\"background: rgb(254, 242, 242)\"],[style*=\"background-color: rgb(254, 242, 242)\"]):not(:empty):not(svg,canvas,video,iframe,object){background-color:#000!important}.theme-contrast [data-stem-tool-shell=\"singing\"] [style]:is([style^=\"color: rgb(99, 102, 241)\"],[style*=\"; color: rgb(99, 102, 241)\"],[style^=\"color: rgb(139, 92, 246)\"],[style*=\"; color: rgb(139, 92, 246)\"],[style^=\"color: rgb(71, 85, 105)\"],[style*=\"; color: rgb(71, 85, 105)\"],[style^=\"color: rgb(124, 58, 237)\"],[style*=\"; color: rgb(124, 58, 237)\"],[style^=\"color: rgb(185, 28, 28)\"],[style*=\"; color: rgb(185, 28, 28)\"],[style^=\"color: rgb(220, 38, 38)\"],[style*=\"; color: rgb(220, 38, 38)\"]){color:#ffff00!important}.theme-contrast [data-stem-tool-shell=\"singing\"] [style]:not(#hc-k):not(#hc-k):not(#hc-k):is([style^=\"color: rgb(99, 102, 241)\"],[style*=\"; color: rgb(99, 102, 241)\"],[style^=\"color: rgb(139, 92, 246)\"],[style*=\"; color: rgb(139, 92, 246)\"],[style^=\"color: rgb(71, 85, 105)\"],[style*=\"; color: rgb(71, 85, 105)\"],[style^=\"color: rgb(124, 58, 237)\"],[style*=\"; color: rgb(124, 58, 237)\"],[style^=\"color: rgb(185, 28, 28)\"],[style*=\"; color: rgb(185, 28, 28)\"],[style^=\"color: rgb(220, 38, 38)\"],[style*=\"; color: rgb(220, 38, 38)\"]):is([style*=\"background: rgb\"],[style*=\"background-color: rgb\"],[style*=\"background: linear\"]):not([style*=\"background: rgba(\"],[style*=\"background-color: rgba(\"]):not(:is([style*=\"background: rgb(34, 197, 94)\"],[style*=\"background-color: rgb(34, 197, 94)\"],[style*=\"background: rgb(234, 179, 8)\"],[style*=\"background-color: rgb(234, 179, 8)\"],[style*=\"background: rgb(245, 243, 255)\"],[style*=\"background-color: rgb(245, 243, 255)\"],[style*=\"background: rgb(254, 252, 232)\"],[style*=\"background-color: rgb(254, 252, 232)\"],[style*=\"background: rgb(255, 247, 237)\"],[style*=\"background-color: rgb(255, 247, 237)\"],[style*=\"background: rgb(254, 242, 242)\"],[style*=\"background-color: rgb(254, 242, 242)\"])):not(button:not(:hover)){color:#000!important}.theme-contrast [data-stem-tool-shell=\"singing\"] [style]:not(#hc-k):not(#hc-k):not(#hc-k):is([style*=\"background: rgb(239, 68, 68)\"],[style*=\"background-color: rgb(239, 68, 68)\"]):not(:empty):not(button:not(:hover)){color:#000!important}.theme-contrast [data-stem-tool-shell=\"singing\"] a:not([style*=\"background\"]):not([class*=\"bg-\"]:not([class*=\"-50\"],[class*=\"-100\"],[class*=\"bg-white\"])){color:#ffff00!important}";
    document.head.appendChild(st);
  })();
  // end WCAG 1.4.3 high contrast

  // Bespoke Vocal Pitch & Singing Studio workbench polish + Light/Dark/High-Contrast parity
  (function() {
    if (typeof document === 'undefined' || !document.head || document.getElementById('allo-singing-studio-css')) return;
    var st = document.createElement('style');
    st.id = 'allo-singing-studio-css';
    st.textContent = [
      '.sing-studio-hero { background: linear-gradient(135deg, #1b0a1a 0%, #3a0f2c 52%, #241038 100%); border: 1px solid rgba(251,113,133,0.38); border-radius: 16px; padding: 10px 14px; color: #fff1f2; box-shadow: 0 16px 34px -22px rgba(24,5,20,0.88); min-width: 0; max-width: 100%; box-sizing: border-box; overflow-x: clip; }',
      '.sing-hero-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; flex-wrap: wrap; min-width: 0; }',
      '.sing-hero-identity { display: flex; align-items: flex-start; gap: 10px; flex: 1 1 240px; min-width: 0; }',
      '.sing-emblem-box { width: 44px; height: 44px; border-radius: 12px; background: linear-gradient(135deg, rgba(244,63,94,0.34), rgba(27,10,26,0.92)); border: 1.5px solid rgba(253,164,175,0.56); display: flex; align-items: center; justify-content: center; flex-shrink: 0; box-shadow: 0 6px 16px rgba(20,5,18,0.55); }',
      '.sing-subject-badge { display: inline-flex; align-items: center; padding: 2px 9px; border-radius: 999px; background: rgba(244,63,94,0.22); border: 1px solid rgba(253,164,175,0.50); color: #fecdd3; font-size: 10.5px; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase; max-width: 100%; overflow-wrap: anywhere; }',
      '.sing-back-btn { min-height: 44px; min-width: 44px; display: inline-flex; align-items: center; gap: 6px; padding: 8px 13px; border-radius: 10px; background: rgba(20,8,24,0.78); border: 1px solid rgba(253,164,175,0.42); color: #fff1f2; font-size: 12px; font-weight: 700; cursor: pointer; transition: background 140ms ease, border-color 140ms ease; }',
      '.sing-back-btn:hover { background: rgba(190,18,60,0.45); border-color: #fda4af; color: #ffffff; }',
      '.sing-telemetry-strip { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-top: 6px; padding-top: 6px; border-top: 1px solid rgba(253,164,175,0.22); min-width: 0; }',
      '.sing-telemetry-pill { display: inline-flex; align-items: center; gap: 5px; padding: 3px 9px; border-radius: 999px; background: rgba(18,7,22,0.82); border: 1px solid rgba(253,164,175,0.36); color: #ffe4e6; font-size: 11px; font-weight: 700; white-space: normal; overflow-wrap: anywhere; max-width: 100%; }',
      '.sing-vocal-schematic { margin-top: 6px; padding: 4px 8px; border-radius: 10px; background: rgba(16,6,20,0.78); border: 1px solid rgba(253,164,175,0.26); }',
      '.sing-starter-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-top: 6px; padding-top: 6px; border-top: 1px solid rgba(253,164,175,0.22); }',
      '.sing-starter-label { font-size: 10.5px; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase; color: #fecdd3; }',
      '.sing-starter-chip { display: inline-flex; align-items: center; gap: 6px; min-height: 44px; padding: 6px 11px; border-radius: 10px; background: rgba(18,7,22,0.86); border: 1px solid rgba(253,164,175,0.40); color: #fff1f2; font-size: 12px; font-weight: 700; cursor: pointer; transition: background 140ms ease, border-color 140ms ease; white-space: normal; overflow-wrap: anywhere; max-width: 100%; }',
      '.sing-starter-chip:hover:not(:disabled) { background: rgba(190,18,60,0.44); border-color: #fda4af; color: #ffffff; }',
      '.sing-starter-chip[data-active="true"] { background: #be123c; border-color: #fecdd3; color: #ffffff; }',
      '.sing-tab-btn { min-height: 44px; white-space: normal !important; overflow-wrap: anywhere; max-width: 100%; }',
      '[data-stem-tool-shell="singing"] { overflow-x: clip; }',
      '[data-stem-tool-shell="singing"] label, [data-stem-tool-shell="singing"] .inline-flex { max-width: 100%; flex-wrap: wrap; overflow-wrap: anywhere; }',
      '[data-stem-tool-shell="singing"] select { max-width: 100%; min-width: 0; box-sizing: border-box; }',
      '.sing-studio-hero button:focus-visible, [data-stem-tool-shell="singing"] button:focus-visible { outline: 2.5px solid #fda4af; outline-offset: 2px; }',
      '.theme-contrast [data-stem-tool-shell="singing"] .sing-studio-hero { background: #000000 !important; background-image: none !important; border: 2px solid #ffff00 !important; color: #ffff00 !important; box-shadow: none !important; }',
      '.theme-contrast [data-stem-tool-shell="singing"] .sing-emblem-box, .theme-contrast [data-stem-tool-shell="singing"] .sing-subject-badge, .theme-contrast [data-stem-tool-shell="singing"] .sing-telemetry-pill, .theme-contrast [data-stem-tool-shell="singing"] .sing-vocal-schematic { background: #000000 !important; background-image: none !important; border-color: #ffff00 !important; color: #ffff00 !important; }',
      '.theme-contrast [data-stem-tool-shell="singing"] .sing-starter-label, .theme-contrast [data-stem-tool-shell="singing"] .sing-studio-hero h2, .theme-contrast [data-stem-tool-shell="singing"] .sing-studio-hero p { color: #ffff00 !important; }',
      '.theme-contrast [data-stem-tool-shell="singing"] .sing-starter-chip, .theme-contrast [data-stem-tool-shell="singing"] .sing-back-btn { background: #000000 !important; border: 1.5px solid #ffff00 !important; color: #ffff00 !important; }',
      '.theme-contrast [data-stem-tool-shell="singing"] .sing-starter-chip[data-active="true"] { background: #ffff00 !important; color: #000000 !important; border-color: #ffff00 !important; }',
      '.theme-contrast [data-stem-tool-shell="singing"] .sing-starter-chip[data-active="true"] * { color: #000000 !important; -webkit-text-fill-color: #000000 !important; }',
      '.theme-contrast [data-stem-tool-shell="singing"] .sing-tab-hero { background: #000000 !important; background-image: none !important; border: 2px solid #ffff00 !important; color: #ffff00 !important; }',
      '.theme-contrast [data-stem-tool-shell="singing"] .sing-tab-hero h3, .theme-contrast [data-stem-tool-shell="singing"] .sing-tab-hero p { color: #ffff00 !important; }',
      '@media screen and (max-width:480px){[data-stem-tool-shell="singing"],[data-stem-tool-shell="singing"] :is(main,section,article,div,label,form,fieldset,nav){box-sizing:border-box;min-width:0;max-width:100%}[data-stem-tool-shell="singing"] .flex{flex-wrap:wrap}[data-stem-tool-shell="singing"] .grid{grid-template-columns:minmax(0,1fr)}[data-stem-tool-shell="singing"] :is(select,input,textarea){box-sizing:border-box;max-width:100%;min-width:0}[data-stem-tool-shell="singing"] :is(h1,h2,h3,h4,p,span,button,a,[role="tab"],.sing-telemetry-pill,.sing-starter-chip){max-width:100%;overflow-wrap:anywhere}[data-stem-tool-shell="singing"] :is(button,a,[role="tab"],.sing-telemetry-pill,.sing-starter-chip){white-space:normal}}',
      '@media (forced-colors:active){[data-stem-tool-shell="singing"] :is([role="tab"][aria-selected="true"],button[aria-pressed="true"],[aria-current="page"]){background:Highlight!important;color:HighlightText!important;border-color:Highlight!important;outline:2px solid Highlight!important;outline-offset:1px!important;forced-color-adjust:none!important}[data-stem-tool-shell="singing"] :is([role="tab"][aria-selected="true"],button[aria-pressed="true"],[aria-current="page"]) *{color:HighlightText!important;forced-color-adjust:none!important}}'
    ].join('\n');
    document.head.appendChild(st);
  })();
  (function() {
    if (typeof document === 'undefined' || !document.head || document.getElementById('allo-stem-motion-reduce-css')) return;
    var st = document.createElement('style');
    st.id = 'allo-stem-motion-reduce-css';
    st.textContent = '@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; } }';
    document.head.appendChild(st);
  })();

  // ── Wave 22: Windows High Contrast / forced-colors parity (WCAG 1.4.11 / 2.4.7, 0 SSR bytes) ──
  function __alloEnsureSingingW22A11yCss() {
    if (typeof document === 'undefined' || !document.head || document.getElementById('allo-singing-w22-a11y-css')) return;
    var st = document.createElement('style');
    st.id = 'allo-singing-w22-a11y-css';
    var scopes = ['[data-stem-tool-shell="singing"]', '.sing-studio-hero'];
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
      '  ' + S(':is(section,article,details,[role="region"],[role="dialog"],[role="tabpanel"],[role="alert"],[role="status"],table,th,td,.sing-emblem-box,.sing-subject-badge,.sing-telemetry-pill,.sing-vocal-schematic,.sing-tab-hero)') + ' { forced-color-adjust: auto; border: 1px solid CanvasText !important; background: Canvas !important; color: CanvasText !important; box-shadow: none !important; }',
      '  ' + S(':is(button,[role="button"],[role="tab"],summary,a[href],.sing-starter-chip,.sing-back-btn)') + ' { forced-color-adjust: auto; border: 1px solid ButtonText !important; background: ButtonFace !important; color: ButtonText !important; box-shadow: none !important; }',
      '  ' + S(':is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),select,textarea)') + ' { forced-color-adjust: auto; border: 1px solid ButtonText !important; background: Field !important; color: FieldText !important; }',
      '  ' + S(':is(input[type="checkbox"],input[type="radio"],input[type="range"])') + ' { forced-color-adjust: auto; accent-color: Highlight; }',
      '  ' + S(':is(button:disabled,input:disabled,select:disabled,textarea:disabled,[aria-disabled="true"])') + ' { border-color: GrayText !important; color: GrayText !important; }',
      '  ' + S(':is(canvas,svg:not([aria-hidden="true"]))') + ' { forced-color-adjust: auto; border: 1px solid CanvasText !important; }',
      '  ' + focusSel + ' { outline: 3px solid Highlight !important; outline-offset: 2px !important; box-shadow: none !important; }',
      '  ' + activeSel + ' { forced-color-adjust: none !important; background: Highlight !important; color: HighlightText !important; border: 2px solid Highlight !important; outline: 2px solid Highlight !important; outline-offset: 1px !important; }',
      '  ' + activeSel + ' * { forced-color-adjust: none !important; color: HighlightText !important; -webkit-text-fill-color: HighlightText !important; }',
      '}'
    ].join('\n');
    document.head.appendChild(st);
  }
  __alloEnsureSingingW22A11yCss();

  // ── Accessibility live region (WCAG 4.1.3) ──
  (function() {
    if (typeof document === 'undefined' || !document.body || document.getElementById('allo-live-singing')) return;
    var lr = document.createElement('div');
    lr.id = 'allo-live-singing';
    lr.setAttribute('aria-live', 'polite');
    lr.setAttribute('aria-atomic', 'true');
    lr.setAttribute('role', 'status');
    lr.className = 'sr-only';
    lr.style.cssText = 'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);border:0';
    document.body.appendChild(lr);
  })();


  // ═══════════════════════════════════════════
  // Module-scoped audio processing functions
  // ═══════════════════════════════════════════

  // Search bounds for a sung fundamental. Restricting the lag range is most of
  // the speed win: the old detector correlated every lag across the whole
  // 4096-sample buffer (~8.4M multiply-adds) once per animation frame.
  var PITCH_MIN_HZ = 55;   // ~A1, below any sung fundamental
  var PITCH_MAX_HZ = 1600; // ~G6, above soprano high C
  var CLARITY_MIN = 0.55;  // below this the frame is breath/consonant, not a pitch
  var PITCH_DECIMATION = 4;

  /**
   * Normalized square difference (McLeod pitch method) over [minLag, maxLag].
   *
   * Picks the FIRST key maximum within 90% of the global best rather than the
   * global best itself. That choice is what stops a rich voice from locking onto
   * its own subharmonic and reading an octave low — the old detector took the
   * global max and had no defence against it.
   *
   * Returns { lag, clarity } with lag parabolically interpolated, or lag -1.
   */
  function findBestLag(sig, minLag, maxLag) {
    var n = sig.length;
    var win = Math.floor(n / 2);
    if (minLag < 1) minLag = 1;
    if (maxLag > win - 2) maxLag = win - 2;
    if (maxLag <= minLag) return { lag: -1, clarity: 0 };

    var nsdf = new Float32Array(maxLag + 2);
    for (var lag = minLag; lag <= maxLag; lag++) {
      var corr = 0, energy = 0;
      for (var j = 0; j < win; j++) {
        var a = sig[j], b = sig[j + lag];
        corr += a * b;
        energy += a * a + b * b;
      }
      nsdf[lag] = energy > 0 ? (2 * corr) / energy : 0;
    }

    var peak = 0;
    for (var p = minLag; p <= maxLag; p++) { if (nsdf[p] > peak) peak = nsdf[p]; }
    if (peak <= 0) return { lag: -1, clarity: 0 };

    var threshold = peak * 0.9;
    var chosen = -1;
    for (var q = minLag + 1; q < maxLag; q++) {
      if (nsdf[q] > threshold && nsdf[q] >= nsdf[q - 1] && nsdf[q] >= nsdf[q + 1]) { chosen = q; break; }
    }
    if (chosen < 0) return { lag: -1, clarity: 0 };

    // Parabolic interpolation around the peak for sub-sample period resolution.
    var y1 = nsdf[chosen - 1], y2 = nsdf[chosen], y3 = nsdf[chosen + 1];
    var denom = 2 * (2 * y2 - y1 - y3);
    var lagOut = denom !== 0 ? chosen + (y3 - y1) / denom : chosen;
    if (!isFinite(lagOut) || lagOut <= 0) return { lag: -1, clarity: 0 };
    return { lag: lagOut, clarity: Math.min(1, Math.max(0, y2)) };
  }

  /**
   * Pitch detection: coarse pass on a 4x-decimated copy, then refine at full
   * rate around that estimate. ~0.5M multiply-adds instead of ~8.4M.
   *
   * Returns { freq, clarity }; freq is -1 when no pitch is present. Callers
   * should reject low-clarity frames rather than trusting every reading —
   * a bad frame written into rangeLow/rangeHigh corrupts a stored vocal range.
   */
  function detectPitch(buf, sampleRate) {
    if (calculateRMS(buf) < 0.01) return { freq: -1, clarity: 0 };

    var dsRate = sampleRate / PITCH_DECIMATION;
    var dsLen = Math.floor(buf.length / PITCH_DECIMATION);
    var ds = new Float32Array(dsLen);
    for (var i = 0; i < dsLen; i++) {
      var acc = 0;
      for (var k = 0; k < PITCH_DECIMATION; k++) acc += buf[i * PITCH_DECIMATION + k];
      ds[i] = acc / PITCH_DECIMATION;
    }

    var coarse = findBestLag(ds, Math.floor(dsRate / PITCH_MAX_HZ), Math.ceil(dsRate / PITCH_MIN_HZ));
    if (coarse.lag <= 0) return { freq: -1, clarity: 0 };

    var centre = Math.round(coarse.lag * PITCH_DECIMATION);
    var span = PITCH_DECIMATION * 2;
    var fine = findBestLag(buf, centre - span, centre + span);
    if (fine.lag <= 0 || fine.clarity < CLARITY_MIN) return { freq: -1, clarity: 0 };

    var freq = sampleRate / fine.lag;
    if (!isFinite(freq) || freq < PITCH_MIN_HZ || freq > PITCH_MAX_HZ) return { freq: -1, clarity: 0 };
    return { freq: freq, clarity: fine.clarity };
  }

  /** Legacy shim for callers that only want the frequency (or -1). */
  function autoCorrelate(buf, sampleRate) {
    return detectPitch(buf, sampleRate).freq;
  }

  // ── Rate-independent "held the note" accumulator ──
  // Thresholds in milliseconds, not update counts. See HOLD_* constants below.
  var HOLD_MATCH_MS = 1000;     // pitch match: hold the target for a second
  var HOLD_RANGE_MS = 1000;     // vocal range: steady for a second before capturing
  var HOLD_SIGHTREAD_MS = 1000; // sight reading: settle on each note
  var HOLD_INTERVAL_MS = 800;   // interval singing, per the original intent
  var HOLD_MAX_STEP_MS = 250;   // a backgrounded tab must not credit a whole second

  /**
   * Accrue (or bleed off) held time on a hold ref.
   *
   * ref.current is { ms, last }. multiplier is 1 while the target is held, or
   * negative to give progress back when it is lost — which preserves the original
   * forgiveness behaviour (a brief wobble cost you progress instead of resetting).
   * Returns the accumulated milliseconds.
   */
  function accrueHold(ref, nowMs, multiplier) {
    var st = ref.current;
    if (!st || typeof st !== 'object') { st = { ms: 0, last: nowMs }; ref.current = st; }
    var dt = nowMs - st.last;
    st.last = nowMs;
    if (!(dt > 0) || dt > HOLD_MAX_STEP_MS) dt = 0;
    st.ms += dt * multiplier;
    if (st.ms < 0) st.ms = 0;
    return st.ms;
  }

  /** Clear a hold ref without crediting the gap since its last update. */
  function resetHold(ref) { ref.current = { ms: 0, last: Date.now() }; }

  /** RMS volume calculation */
  function calculateRMS(buf) {
    var sum = 0;
    for (var i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
    return Math.sqrt(sum / buf.length);
  }

  // ═══════════════════════════════════════════
  // Music theory functions
  // ═══════════════════════════════════════════

  var NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  // Canonical concert enharmonic spelling shared across both engines (C♯/E♭/F♯/A♭/B♭)
  var CONCERT_NOTE_NAMES = ['C', 'C\u266F', 'D', 'E\u266D', 'E', 'F', 'F\u266F', 'G', 'A\u266D', 'A', 'B\u266D', 'B'];
  var ENHARMONIC_PAIRS = ['C', 'C\u266F/D\u266D', 'D', 'D\u266F/E\u266D', 'E', 'F', 'F\u266F/G\u266D', 'G', 'G\u266F/A\u266D', 'A', 'A\u266F/B\u266D', 'B'];

  /**
   * Unified enharmonic note-name formatter used across Engine 1 & Engine 2.
   * style: 'concert' (C♯4, E♭4 — default), 'ascii' (C#4), or 'enharmonic' (C♯/D♭4).
   */
  function formatUnifiedNoteName(midi, style) {
    if (typeof midi !== 'number' || !isFinite(midi)) return '--';
    var m = Math.round(midi);
    var idx = ((m % 12) + 12) % 12;
    var oct = Math.floor(m / 12) - 1;
    var table = style === 'ascii' ? NOTE_NAMES : (style === 'enharmonic' ? ENHARMONIC_PAIRS : CONCERT_NOTE_NAMES);
    return table[idx] + oct;
  }

  /**
   * Convert frequency to note information.
   * Returns { note, octave, cents, midi, freq, concertNote, concertStr, enharmonicStr }
   */
  function frequencyToNote(freq) {
    if (freq <= 0) return { note: '--', octave: 0, cents: 0, midi: 0, freq: 0, concertNote: '--', concertStr: '--', enharmonicStr: '--' };
    var midi = 69 + 12 * Math.log2(freq / 440);
    var midiRounded = Math.round(midi);
    var cents = Math.round((midi - midiRounded) * 100);
    var noteIdx = ((midiRounded % 12) + 12) % 12;
    var octave = Math.floor(midiRounded / 12) - 1;
    return {
      note: NOTE_NAMES[noteIdx],
      concertNote: CONCERT_NOTE_NAMES[noteIdx],
      concertStr: CONCERT_NOTE_NAMES[noteIdx] + octave,
      enharmonicStr: ENHARMONIC_PAIRS[noteIdx] + octave,
      octave: octave,
      cents: cents,
      midi: midiRounded,
      freq: freq
    };
  }

  /** Convert MIDI note number to frequency */
  function midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  /** Convert MIDI note number to note name */
  function midiToNoteName(midi) {
    var noteIdx = ((midi % 12) + 12) % 12;
    var octave = Math.floor(midi / 12) - 1;
    return {
      note: NOTE_NAMES[noteIdx],
      concertNote: CONCERT_NOTE_NAMES[noteIdx],
      octave: octave,
      str: NOTE_NAMES[noteIdx] + octave,
      concertStr: CONCERT_NOTE_NAMES[noteIdx] + octave,
      enharmonicStr: ENHARMONIC_PAIRS[noteIdx] + octave
    };
  }

  // ═══════════════════════════════════════════
  // Vibrato analysis
  // ═══════════════════════════════════════════

  // Vibrato extent is conventionally the peak-to-peak pitch excursion. Estimating it
  // from RMS rather than from observed max-minus-min keeps one bad frame from
  // dominating (squaring still pulls the estimate up, but roughly half as far), so
  // scale RMS to the peak-to-peak of the equivalent sine: pp = 2*sqrt(2)*RMS.
  var VIBRATO_RMS_TO_EXTENT = 2 * Math.SQRT2;
  // Zero-crossing rate stays accurate down to about 18 samples/sec for vibrato up to
  // 8 Hz; below that it collapses (a real 6 Hz read as 1.0 Hz at 12 samples/sec), so
  // a sparser window must not be turned into a diagnosis.
  var VIBRATO_MIN_SAMPLE_HZ = 18;

  function analyzeVibrato(history) {
    var none = { rate: 0, depth: 0, extentCents: 0, plusMinusCents: 0, peakToPeakCents: 0, sampleHz: 0, reliable: false };
    if (!history || history.length < 10) return none;
    var midiValues = history.map(function(h) { return h.midi; });
    var mean = midiValues.reduce(function(a, b) { return a + b; }, 0) / midiValues.length;
    var deviations = midiValues.map(function(m) { return (m - mean) * 100; });
    var variance = deviations.reduce(function(sum, d) { return sum + d * d; }, 0) / deviations.length;
    var rms = Math.sqrt(variance);
    var crossings = 0;
    for (var i = 1; i < deviations.length; i++) {
      if ((deviations[i] >= 0 && deviations[i - 1] < 0) || (deviations[i] < 0 && deviations[i - 1] >= 0)) crossings++;
    }
    var durationSec = (history[history.length - 1].time - history[0].time) / 1000;
    if (!(durationSec > 0)) return none;
    var rate = (crossings / 2) / durationSec;
    var sampleHz = (history.length - 1) / durationSec;
    var peakToPeakCents = rms * VIBRATO_RMS_TO_EXTENT;
    var plusMinusCents = peakToPeakCents / 2;
    return {
      rate: rate,
      depth: rms * 2,                              // legacy index, kept for callers
      extentCents: peakToPeakCents,                // peak-to-peak (2× amplitude), the displayed unit
      plusMinusCents: plusMinusCents,              // ± half-amplitude (√2·RMS), unified with Engine 2
      peakToPeakCents: peakToPeakCents,            // explicit peak-to-peak (2·√2·RMS = 2× plusMinusCents)
      sampleHz: sampleHz,
      reliable: sampleHz >= VIBRATO_MIN_SAMPLE_HZ
    };
  }

  // Thresholds in true peak-to-peak cents. These are the original 10/30/80/100
  // "depth" boundaries carried across by the same factor, so precisely the same
  // singing passes each band — only the unit is now the one the UI claims.
  // The boundaries themselves still want a vocal-pedagogy review; see
  // MUSIC_TOOLS_REVIEW.md.
  var VIB_STRAIGHT_MAX = 10 * VIBRATO_RMS_TO_EXTENT / 2;   // 14 cents
  var VIB_HEALTHY_MIN = 30 * VIBRATO_RMS_TO_EXTENT / 2;    // 42 cents
  var VIB_HEALTHY_MAX = 80 * VIBRATO_RMS_TO_EXTENT / 2;    // 113 cents
  var VIB_WIDE_MAX = 100 * VIBRATO_RMS_TO_EXTENT / 2;      // 141 cents
  var VIB_DEVELOPING_MIN = 15 * VIBRATO_RMS_TO_EXTENT / 2; // 21 cents

  // ═══════════════════════════════════════════
  // Reference tone synthesis (shared AudioContext)
  // ═══════════════════════════════════════════

  var _sharedAudioCtx = null;
  var _activeOscillator = null;
  var _activeGain = null;

  if (typeof window.addEventListener === 'function') {
    window.addEventListener('alloflow-mute-changed', function() {
      if (_singIsGlobalMuted()) {
        stopRefTone();
        try { if (_sharedAudioCtx && _sharedAudioCtx.state === 'running' && typeof _sharedAudioCtx.suspend === 'function') Promise.resolve(_sharedAudioCtx.suspend()).catch(function() {}); } catch (_) {}
      }
    });
  }

  function getSharedAudioCtx() {
    if (!_sharedAudioCtx || _sharedAudioCtx.state === 'closed') {
      _sharedAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (_sharedAudioCtx.state === 'suspended') {
      try { Promise.resolve(_sharedAudioCtx.resume()).catch(function() {}); } catch (_) {}
    }
    return _sharedAudioCtx;
  }

  function stopRefTone() {
    if (_activeOscillator) {
      try { _activeOscillator.stop(); } catch(e) { /* ignore */ }
      _activeOscillator = null;
    }
    if (_activeGain) {
      try { _activeGain.disconnect(); } catch(e) { /* ignore */ }
      _activeGain = null;
    }
  }

  /**
   * Play a reference tone at given frequency.
   * duration: seconds (0 = indefinite until stopped)
   * volume: 0-1 (default 0.12)
   */
  function playRefTone(freq, duration, volume) {
    stopRefTone();
    if (_singIsGlobalMuted()) return null;
    var ctx = getSharedAudioCtx();
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(volume || 0.12, ctx.currentTime);
    // Soft attack to avoid click
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(volume || 0.12, ctx.currentTime + 0.05);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    _activeOscillator = osc;
    _activeGain = gain;
    if (duration && duration > 0) {
      // Soft release
      gain.gain.setValueAtTime(volume || 0.12, ctx.currentTime + duration - 0.05);
      gain.gain.linearRampToValueAtTime(0, ctx.currentTime + duration);
      osc.stop(ctx.currentTime + duration);
      setTimeout(function() {
        if (_activeOscillator === osc) {
          _activeOscillator = null;
          _activeGain = null;
        }
      }, duration * 1000 + 100);
    }
    return osc;
  }

  /** Convenience: play a MIDI note */
  function playMidiNote(midi, duration, volume) {
    return playRefTone(midiToFreq(midi), duration, volume);
  }

  /**
   * Play a sequence of MIDI notes (for warm-up exercises).
   * notes: array of { midi, duration } objects
   * Returns a promise that resolves when done.
   */
  function playNoteSequence(notes, volume) {
    return new Promise(function(resolve) {
      var idx = 0;
      function playNext() {
        if (idx >= notes.length) {
          stopRefTone();
          resolve();
          return;
        }
        var n = notes[idx];
        idx++;
        playRefTone(midiToFreq(n.midi), n.duration, volume || 0.12);
        setTimeout(playNext, n.duration * 1000);
      }
      playNext();
    });
  }

  // ═══════════════════════════════════════════
  // Staff notation drawing
  // ═══════════════════════════════════════════

  /**
   * Draw a treble clef staff.
   * opts: { x, y, width, lineGap }
   */
  function drawStaff(canvas, opts) {
    if (!canvas) return;
    var c = canvas.getContext('2d');
    var x = opts.x || 20;
    var y = opts.y || 40;
    var w = opts.width || (canvas.width - 40);
    var lineGap = opts.lineGap || 10;
    var isDark = opts.isDark;

    c.strokeStyle = isDark ? '#94a3b8' : '#475569';
    c.lineWidth = 1;

    // 5 staff lines
    for (var i = 0; i < 5; i++) {
      var ly = y + i * lineGap;
      c.beginPath();
      c.moveTo(x, ly);
      c.lineTo(x + w, ly);
      c.stroke();
    }

    // Treble clef symbol (simplified)
    c.font = (lineGap * 5.5) + 'px serif';
    c.fillStyle = isDark ? '#94a3b8' : '#475569';
    c.textAlign = 'left';
    c.fillText('\u{1D11E}', x + 2, y + lineGap * 4);

    return { staffTop: y, staffBottom: y + lineGap * 4 };
  }

  /**
   * Convert note name + octave to staff Y position.
   * Treble clef: bottom line = E4, top line = F5.
   * Returns Y coordinate.
   */
  function noteToStaffY(noteName, octave, staffTop, lineGap) {
    // Position mapping: each note gets a half-lineGap
    // F5 = staffTop (line 1)
    // E5 = staffTop + lineGap * 0.5
    // D5 = staffTop + lineGap * 1
    // C5 = staffTop + lineGap * 1.5
    // B4 = staffTop + lineGap * 2
    // A4 = staffTop + lineGap * 2.5
    // G4 = staffTop + lineGap * 3
    // F4 = staffTop + lineGap * 3.5
    // E4 = staffTop + lineGap * 4 (bottom line)
    // D4 = staffTop + lineGap * 4.5 (below staff)
    // C4 = staffTop + lineGap * 5 (middle C, one ledger line below)

    // Map note to diatonic position (C=0, D=1, E=2, F=3, G=4, A=5, B=6)
    var diatonicMap = { 'C': 0, 'C#': 0, 'D': 1, 'D#': 1, 'E': 2, 'F': 3, 'F#': 3, 'G': 4, 'G#': 4, 'A': 5, 'A#': 5, 'B': 6 };
    var diatonic = diatonicMap[noteName] !== undefined ? diatonicMap[noteName] : 0;

    // F5 reference: octave 5, diatonic 3 => position 0
    var refOctave = 5;
    var refDiatonic = 3; // F
    var refY = staffTop;
    var halfStep = lineGap / 2;

    var stepsFromRef = (octave - refOctave) * 7 + (diatonic - refDiatonic);
    return refY - stepsFromRef * halfStep;
  }

  /**
   * Draw a note on the staff.
   */
  function drawNoteOnStaff(ctx2d, x, noteName, octave, staffTop, lineGap, color) {
    var y = noteToStaffY(noteName, octave, staffTop, lineGap);
    var r = lineGap * 0.42;
    var halfStep = lineGap / 2;

    // Draw ledger lines if needed
    ctx2d.strokeStyle = color || '#1e293b';
    ctx2d.lineWidth = 1;
    var staffBottom = staffTop + lineGap * 4;

    // Ledger lines above staff
    if (y < staffTop - halfStep) {
      for (var ly = staffTop - lineGap; ly >= y - halfStep; ly -= lineGap) {
        ctx2d.beginPath();
        ctx2d.moveTo(x - r * 1.8, ly);
        ctx2d.lineTo(x + r * 1.8, ly);
        ctx2d.stroke();
      }
    }

    // Ledger lines below staff
    if (y > staffBottom + halfStep) {
      for (var ly = staffBottom + lineGap; ly <= y + halfStep; ly += lineGap) {
        ctx2d.beginPath();
        ctx2d.moveTo(x - r * 1.8, ly);
        ctx2d.lineTo(x + r * 1.8, ly);
        ctx2d.stroke();
      }
    }

    // Note head (filled ellipse) — glows in its note colour so active/coloured notes pop
    ctx2d.save();
    if (color) { ctx2d.shadowColor = color; ctx2d.shadowBlur = 8; }
    ctx2d.fillStyle = color || '#1e293b';
    ctx2d.beginPath();
    ctx2d.ellipse(x, y, r * 1.2, r, -0.3, 0, 2 * Math.PI);
    ctx2d.fill();
    ctx2d.restore();

    // Stem
    var stemDir = y > staffTop + lineGap * 2 ? -1 : 1; // up if below middle, down if above
    var stemLen = lineGap * 3.5;
    ctx2d.beginPath();
    ctx2d.moveTo(x + (stemDir === -1 ? r * 1.1 : -r * 1.1), y);
    ctx2d.lineTo(x + (stemDir === -1 ? r * 1.1 : -r * 1.1), y + stemDir * stemLen);
    ctx2d.strokeStyle = color || '#1e293b';
    ctx2d.lineWidth = 1.5;
    ctx2d.stroke();

    // Sharp symbol if needed
    if (noteName.indexOf('#') !== -1) {
      ctx2d.font = (lineGap * 1.4) + 'px sans-serif';
      ctx2d.fillStyle = color || '#1e293b';
      ctx2d.textAlign = 'right';
      ctx2d.fillText('#', x - r * 1.6, y + lineGap * 0.35);
    }
  }

  // ═══════════════════════════════════════════
  // Canvas visualization functions
  // ═══════════════════════════════════════════

  /**
   * Draw the piano roll — pitch over time mapped to musical notes.
   */
  // Pre-allocated zero-GC point buffers & a11y/JSDOM helpers for live vocal canvases
  var _sgPitchBuf = [];
  var _sgVibBuf = [];
  var _sgBreathSeeds = [];
  for (var _sbi = 0; _sbi < 18; _sbi++) {
    _sgBreathSeeds.push({
      lane: (_sbi % 3) - 1, // -1 = anterior, 0 = axial core, +1 = posterior
      phaseOffset: _sbi / 18,
      sizeBias: 0.85 + (_sbi % 4) * 0.14
    });
  }
  function _sgIsReducedMotion() {
    try { return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && !!window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  }
  function _sgIsHighContrast(canvas) {
    try {
      if (typeof document !== 'undefined') {
        var root = document.documentElement;
        if (root && (root.classList.contains('theme-contrast') || root.getAttribute('data-theme') === 'high-contrast')) return true;
        if (canvas && typeof canvas.closest === 'function' && canvas.closest('.theme-contrast,[data-theme="high-contrast"]')) return true;
        if (document.querySelector && document.querySelector('main.theme-contrast')) return true;
      }
      return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && !!window.matchMedia('(forced-colors: active)').matches;
    } catch (e) { return false; }
  }
  function _sgSafeEllipse(ctx, x, y, rx, ry, rot, sa, ea) {
    if (typeof ctx.ellipse === 'function') {
      ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, sa || 0, ea == null ? Math.PI * 2 : ea);
    } else {
      ctx.save();
      ctx.translate(x, y);
      if (rot) ctx.rotate(rot);
      ctx.scale(Math.max(0.1, rx), Math.max(0.1, ry));
      ctx.arc(0, 0, 1, sa || 0, ea == null ? Math.PI * 2 : ea);
      ctx.restore();
    }
  }

  // Pre-allocated zero-GC ring buffer for live high-frequency pitch & vibrato streams.
  function createSingingRingBuffer(capacity) {
    var cap = Math.max(16, capacity || 300);
    var slots = new Array(cap);
    for (var i = 0; i < cap; i++) {
      slots[i] = { midi: 0, cents: 0, freq: 0, clarity: 0, time: 0, noteStr: '--', ring: 0, centroid: 0 };
    }
    var head = 0;
    var count = 0;
    return {
      capacity: cap,
      get length() { return count; },
      push: function(entry) {
        var writeIdx = (head + count) % cap;
        if (count === cap) head = (head + 1) % cap;
        else count++;
        var slot = slots[writeIdx];
        slot.midi = entry.midi || 0;
        slot.cents = entry.cents || 0;
        slot.freq = entry.freq || 0;
        slot.clarity = entry.clarity || 0;
        slot.time = entry.time || 0;
        slot.noteStr = entry.noteStr || '--';
        slot.ring = entry.ring || 0;
        slot.centroid = entry.centroid || 0;
        return slot;
      },
      trimBefore: function(cutoffTime) {
        while (count > 2 && slots[head].time < cutoffTime) {
          head = (head + 1) % cap;
          count--;
        }
      },
      at: function(idx) {
        if (idx < 0 || idx >= count) return null;
        return slots[(head + idx) % cap];
      },
      last: function() {
        if (count === 0) return null;
        return slots[(head + count - 1) % cap];
      },
      clear: function() {
        head = 0;
        count = 0;
      },
      toArray: function() {
        var out = new Array(count);
        for (var k = 0; k < count; k++) out[k] = slots[(head + k) % cap];
        return out;
      }
    };
  }

  function _sgSyncHiDPICanvas(canvas, fallbackW, fallbackH) {
    var c = canvas && canvas.getContext ? canvas.getContext('2d') : null;
    if (!c) return null;
    var dpr = (typeof window !== 'undefined' && window.devicePixelRatio) ? Math.min(window.devicePixelRatio, 2) : 1;
    var cssW = (canvas.clientWidth && canvas.clientWidth > 0) ? canvas.clientWidth : (fallbackW || canvas.width || 600);
    var cssH = (canvas.clientHeight && canvas.clientHeight > 0) ? canvas.clientHeight : (fallbackH || canvas.height || 160);
    var targetW = Math.max(1, Math.round(cssW * dpr));
    var targetH = Math.max(1, Math.round(cssH * dpr));
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    if (typeof c.setTransform === 'function') c.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { c: c, W: cssW, H: cssH, dpr: dpr };
  }

  function drawPitchRoll(canvas, history, opts) {
    if (!canvas) return;
    var synced = _sgSyncHiDPICanvas(canvas, 600, 200);
    if (!synced) return;
    var c = synced.c;
    var W = synced.W;
    var H = synced.H;
    var isDark = opts && opts.isDark;
    var minMidi = (opts && opts.minMidi) || 36; // C2
    var maxMidi = (opts && opts.maxMidi) || 84; // C6
    var reduced = _sgIsReducedMotion();
    var hc = _sgIsHighContrast(canvas);

    c.clearRect(0, 0, W, H);
    if (!hc && typeof c.createLinearGradient === 'function') {
      var bgGrad = c.createLinearGradient(0, 0, 0, H);
      if (isDark) {
        bgGrad.addColorStop(0, '#090f1f');
        bgGrad.addColorStop(0.55, '#0f172a');
        bgGrad.addColorStop(1, '#111c34');
      } else {
        bgGrad.addColorStop(0, '#f8fafc');
        bgGrad.addColorStop(1, '#eef2f7');
      }
      c.fillStyle = bgGrad;
    } else {
      c.fillStyle = hc ? '#000000' : (isDark ? '#0f172a' : '#f1f5f9');
    }
    c.fillRect(0, 0, W, H);

    var labelW = 34;
    var plotX = labelW;
    var plotW = W - labelW;
    var plotH = H;
    var midiRange = maxMidi - minMidi;

    // Subtle octave acoustic bands & gutter separator
    if (!hc) {
      for (var octM = minMidi; octM < maxMidi; octM += 12) {
        if (Math.floor(octM / 12) % 2 === 0) {
          var yTop = plotH - ((Math.min(maxMidi, octM + 12) - minMidi) / midiRange) * plotH;
          var yBot = plotH - ((octM - minMidi) / midiRange) * plotH;
          c.fillStyle = isDark ? 'rgba(56,189,248,0.035)' : 'rgba(99,102,241,0.035)';
          c.fillRect(plotX, yTop, plotW, yBot - yTop);
        }
      }
    }
    c.fillStyle = hc ? '#000000' : (isDark ? 'rgba(15,23,42,0.72)' : 'rgba(226,232,240,0.55)');
    c.fillRect(0, 0, labelW - 1, H);
    c.strokeStyle = hc ? '#ffff00' : (isDark ? 'rgba(148,163,184,0.2)' : 'rgba(148,163,184,0.45)');
    c.lineWidth = 1;
    c.beginPath(); c.moveTo(labelW - 0.5, 0); c.lineTo(labelW - 0.5, H); c.stroke();

    // Horizontal gridlines at each note with labels
    c.font = '8px monospace';
    c.textAlign = 'right';
    for (var m = minMidi; m <= maxMidi; m++) {
      var noteInfo = midiToNoteName(m);
      var noteY = plotH - ((m - minMidi) / midiRange) * plotH;

      var isC = noteInfo.note === 'C';
      var isNatural = noteInfo.note.indexOf('#') === -1;

      if (isC) {
        c.strokeStyle = hc ? 'rgba(255,255,0,0.55)' : (isDark ? 'rgba(99,102,241,0.34)' : 'rgba(148,163,184,0.7)');
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(plotX, noteY);
        c.lineTo(W, noteY);
        c.stroke();
        c.fillStyle = hc ? '#ffff00' : (isDark ? '#cbd5e1' : '#334155');
        c.fillText(noteInfo.str, labelW - 4, noteY + 3);
      } else if (isNatural) {
        c.strokeStyle = hc ? 'rgba(255,255,255,0.18)' : (isDark ? 'rgba(30,41,59,0.75)' : 'rgba(226,232,240,0.85)');
        c.lineWidth = 0.5;
        c.beginPath();
        c.moveTo(plotX, noteY);
        c.lineTo(W, noteY);
        c.stroke();
      }
    }

    // Draw pitch history line
    if (!history || history.length < 2) {
      c.fillStyle = hc ? '#ffff00' : (isDark ? '#94a3b8' : '#475569');
      c.textAlign = 'center';
      c.font = '13px sans-serif';
      c.fillText((opts && opts.emptyLabel) || 'Start singing to see your pitch', W / 2, H / 2);
      return;
    }

    // Populate pre-allocated zero-GC buffer with valid pitch points & harmonic overtone coordinates
    var nPts = 0;
    var segBounds = [];
    var segStart = -1;
    var histLen = history.length;
    var hasAt = typeof history.at === 'function';
    for (var i = 0; i < histLen; i++) {
      var entry = hasAt ? history.at(i) : history[i];
      var valid = !!(entry && entry.midi > 0);
      var px = 0, py = 0;
      if (valid) {
        px = plotX + (i / (histLen - 1)) * plotW;
        py = plotH - ((entry.midi - minMidi) / midiRange) * plotH;
        if (py < 0 || py > H) valid = false;
      }
      if (!valid) {
        if (segStart >= 0) { segBounds.push(segStart, nPts); segStart = -1; }
        continue;
      }
      if (segStart < 0) segStart = nPts;
      var centsAbs = Math.abs(entry.cents || 0);
      var locked = centsAbs <= 10;
      var segColor = locked ? '#22c55e' : centsAbs <= 25 ? '#eab308' : '#f43f5e';
      var h2Y = plotH - ((entry.midi + 12 - minMidi) / midiRange) * plotH;
      var h3Y = plotH - ((entry.midi + 19 - minMidi) / midiRange) * plotH;
      var slot = _sgPitchBuf[nPts];
      if (!slot) { slot = { x: 0, y: 0, color: '', locked: false, h2Y: 0, h3Y: 0 }; _sgPitchBuf[nPts] = slot; }
      slot.x = px; slot.y = py; slot.color = segColor; slot.locked = locked; slot.h2Y = h2Y; slot.h3Y = h3Y;
      nPts++;
    }
    if (segStart >= 0) segBounds.push(segStart, nPts);

    // Silky gradient energy ribbons, multi-harmonic spectrogram shimmer & ±10¢ emerald lock bloom
    c.save();
    c.lineCap = 'round';
    c.lineJoin = 'round';
    for (var sb = 0; sb < segBounds.length; sb += 2) {
      var s0 = segBounds[sb], s1 = segBounds[sb + 1];
      if (s1 - s0 < 2) continue;

      // Harmonic spectrogram overtone waterfall ghosts (+1 octave f2 & +octave+5th f3 shimmer)
      if (!hc) {
        c.beginPath();
        var hasH2 = false;
        for (var oi = s0; oi < s1; oi++) {
          var oPt = _sgPitchBuf[oi];
          if (oPt.h2Y >= 2 && oPt.h2Y <= H - 2) {
            if (!hasH2) { c.moveTo(oPt.x, oPt.h2Y); hasH2 = true; }
            else c.lineTo(oPt.x, oPt.h2Y);
          }
        }
        if (hasH2) {
          c.strokeStyle = isDark ? 'rgba(56,189,248,0.22)' : 'rgba(99,102,241,0.18)';
          c.lineWidth = 4.2;
          c.stroke();
          c.strokeStyle = isDark ? 'rgba(186,230,253,0.26)' : 'rgba(129,140,248,0.20)';
          c.lineWidth = 1.2;
          c.stroke();
        }
        c.beginPath();
        var hasH3 = false;
        for (var o3 = s0; o3 < s1; o3++) {
          var o3Pt = _sgPitchBuf[o3];
          if (o3Pt.h3Y >= 2 && o3Pt.h3Y <= H - 2) {
            if (!hasH3) { c.moveTo(o3Pt.x, o3Pt.h3Y); hasH3 = true; }
            else c.lineTo(o3Pt.x, o3Pt.h3Y);
          }
        }
        if (hasH3) {
          c.strokeStyle = isDark ? 'rgba(167,139,250,0.14)' : 'rgba(139,92,246,0.12)';
          c.lineWidth = 2.6;
          c.stroke();
        }
        // Luminous translucent harmonic energy wash beneath the vocal pitch ribbon
        if (typeof c.createLinearGradient === 'function') {
          var tailLocked = _sgPitchBuf[s1 - 1].locked;
          var ribGrad = c.createLinearGradient(0, 0, 0, H);
          if (tailLocked) {
            ribGrad.addColorStop(0, isDark ? 'rgba(34,197,94,0.26)' : 'rgba(16,185,129,0.20)');
            ribGrad.addColorStop(0.55, isDark ? 'rgba(56,189,248,0.14)' : 'rgba(56,189,248,0.10)');
          } else {
            ribGrad.addColorStop(0, isDark ? 'rgba(244,63,94,0.22)' : 'rgba(244,63,94,0.16)');
            ribGrad.addColorStop(0.6, isDark ? 'rgba(139,92,246,0.14)' : 'rgba(139,92,246,0.09)');
          }
          ribGrad.addColorStop(1, 'rgba(15,23,42,0)');
          c.beginPath();
          c.moveTo(_sgPitchBuf[s0].x, H);
          c.lineTo(_sgPitchBuf[s0].x, _sgPitchBuf[s0].y);
          for (var ri = s0 + 1; ri < s1 - 1; ri++) {
            var rmX = (_sgPitchBuf[ri].x + _sgPitchBuf[ri + 1].x) * 0.5;
            var rmY = (_sgPitchBuf[ri].y + _sgPitchBuf[ri + 1].y) * 0.5;
            c.quadraticCurveTo(_sgPitchBuf[ri].x, _sgPitchBuf[ri].y, rmX, rmY);
          }
          c.lineTo(_sgPitchBuf[s1 - 1].x, _sgPitchBuf[s1 - 1].y);
          c.lineTo(_sgPitchBuf[s1 - 1].x, H);
          c.closePath();
          c.fillStyle = ribGrad;
          c.fill();
        }
      }

      // Silky tuning-colored pitch energy ribbon (blooms brighter with emerald resonance when ±10¢ locked)
      for (var si = s0 + 1; si < s1; si++) {
        var aPt = _sgPitchBuf[si - 1], bPt = _sgPitchBuf[si];
        var isLockSeg = bPt.locked;
        var strokeCol = hc ? (isLockSeg ? '#00ff66' : '#ffff00') : bPt.color;
        if (!hc) {
          c.strokeStyle = strokeCol;
          c.lineWidth = isLockSeg ? 9.5 : 5.4;
          c.globalAlpha = isLockSeg ? 0.34 : 0.22;
          c.beginPath(); c.moveTo(aPt.x, aPt.y); c.lineTo(bPt.x, bPt.y); c.stroke();
        }
        c.globalAlpha = 0.96;
        c.strokeStyle = strokeCol;
        c.lineWidth = isLockSeg ? 3.2 : 2.5;
        if (!hc) {
          c.shadowColor = strokeCol;
          c.shadowBlur = isLockSeg ? 14 : 8;
        }
        c.beginPath(); c.moveTo(aPt.x, aPt.y); c.lineTo(bPt.x, bPt.y); c.stroke();
        c.shadowBlur = 0;
        if (!hc && isLockSeg) {
          // Crisp luminous emerald-white inner filament when locked in tune
          c.strokeStyle = 'rgba(236,253,245,0.72)';
          c.lineWidth = 1.05;
          c.beginPath(); c.moveTo(aPt.x, aPt.y); c.lineTo(bPt.x, bPt.y); c.stroke();
        }
      }
    }
    c.restore();

    // Current pitch dot with luminous ±10¢ emerald resonance lock halo
    var last = hasAt ? history.last() : history[history.length - 1];
    if (last && last.midi > 0) {
      var dotY = plotH - ((last.midi - minMidi) / midiRange) * plotH;
      var cAbs = Math.abs(last.cents || 0);
      var inTuneLock = cAbs <= 10;
      var dotColor = hc ? (inTuneLock ? '#00ff66' : '#ffff00') : (inTuneLock ? '#22c55e' : cAbs <= 25 ? '#eab308' : '#f43f5e');
      var nowMs = typeof performance !== 'undefined' ? performance.now() : 0;
      var pulse = reduced ? 0.5 : (0.5 + 0.5 * Math.sin(nowMs * 0.008));
      c.save();
      // ±10¢ Emerald resonance lock bloom & expanding harmonic halo
      if (inTuneLock && !hc) {
        if (typeof c.createRadialGradient === 'function') {
          var lockR = 16 + pulse * 6;
          var lockGrad = c.createRadialGradient(W - 8, dotY, 1, W - 8, dotY, lockR);
          lockGrad.addColorStop(0, 'rgba(110,231,183,0.72)');
          lockGrad.addColorStop(0.45, 'rgba(34,197,94,0.34)');
          lockGrad.addColorStop(1, 'rgba(34,197,94,0)');
          c.fillStyle = lockGrad;
          c.beginPath(); c.arc(W - 8, dotY, lockR, 0, 2 * Math.PI); c.fill();
        }
        if (!reduced) {
          var ringProg = (nowMs * 0.0014) % 1;
          c.beginPath();
          c.arc(W - 8, dotY, 7 + ringProg * 14, 0, 2 * Math.PI);
          c.strokeStyle = '#6ee7b7';
          c.globalAlpha = (1 - ringProg) * 0.65;
          c.lineWidth = 1.6 - ringProg * 0.8;
          c.stroke();
        }
      }
      c.beginPath();
      c.arc(W - 8, dotY, (inTuneLock ? 9 : 8) + pulse * 3.8, 0, 2 * Math.PI);
      c.strokeStyle = dotColor;
      c.globalAlpha = inTuneLock ? 0.58 : 0.35;
      c.lineWidth = inTuneLock ? 1.8 : 1.4;
      c.stroke();
      c.globalAlpha = 1;
      if (!hc) {
        c.shadowColor = dotColor;
        c.shadowBlur = inTuneLock ? 16 : 10;
      }
      c.beginPath();
      c.arc(W - 8, dotY, inTuneLock ? 5.6 : 5.0, 0, 2 * Math.PI);
      c.fillStyle = dotColor;
      c.fill();
      c.shadowBlur = 0;
      c.beginPath();
      c.arc(W - 9.2, dotY - 1.2, 1.9, 0, 2 * Math.PI);
      c.fillStyle = 'rgba(255,255,255,0.88)';
      c.fill();
      c.restore();

      // Note label near dot
      c.font = 'bold 11px sans-serif';
      c.fillStyle = hc ? '#ffff00' : (isDark ? '#f1f5f9' : '#0f172a');
      c.textAlign = 'right';
      c.fillText(last.noteStr || '', W - 20, Math.max(12, dotY - 8));
    }
  }

  /**
   * Draw cents meter — horizontal needle gauge from -50 to +50.
   */
  function drawCentsMeter(canvas, cents, isDark, labels) {
    var L = labels || {};
    if (!canvas) return;
    var synced = _sgSyncHiDPICanvas(canvas, 400, 44);
    if (!synced) return;
    var c = synced.c;
    var W = synced.W;
    var H = synced.H;
    var hc = _sgIsHighContrast(canvas);
    c.clearRect(0, 0, W, H);

    if (!hc && typeof c.createLinearGradient === 'function') {
      var bgG = c.createLinearGradient(0, 0, 0, H);
      bgG.addColorStop(0, isDark ? '#0f172a' : '#f8fafc');
      bgG.addColorStop(1, isDark ? '#1e293b' : '#f1f5f9');
      c.fillStyle = bgG;
    } else {
      c.fillStyle = hc ? '#000000' : (isDark ? '#1e293b' : '#f8fafc');
    }
    c.fillRect(0, 0, W, H);

    var barY = 16;
    var barH = 14;
    var barX = 30;
    var barW = W - 60;
    var center = barX + barW / 2;

    // Background track
    c.fillStyle = hc ? '#000000' : (isDark ? '#1e293b' : '#e2e8f0');
    c.fillRect(barX, barY, barW, barH);
    c.strokeStyle = hc ? '#ffff00' : (isDark ? 'rgba(148,163,184,0.28)' : 'rgba(100,116,139,0.35)');
    c.lineWidth = 1;
    c.strokeRect(barX + 0.5, barY + 0.5, barW - 1, barH - 1);

    // Yellow zone (±10 to ±25)
    var greenW = (10 / 50) * (barW / 2);
    var yellowW = (25 / 50) * (barW / 2);
    if (!hc) {
      c.fillStyle = isDark ? 'rgba(234, 179, 8, 0.22)' : 'rgba(234, 179, 8, 0.16)';
      c.fillRect(center - yellowW, barY, yellowW - greenW, barH);
      c.fillRect(center + greenW, barY, yellowW - greenW, barH);
    }

    var clampedCents = Math.min(50, Math.max(-50, cents || 0));
    var needleX = center + (clampedCents / 50) * (barW / 2);
    var cAbs = Math.abs(clampedCents);
    var isLocked = cAbs <= 10;

    // Luminous emerald zone in center (±10 cents — blooms brighter when locked in tune)
    c.fillStyle = hc ? 'rgba(0, 255, 102, 0.25)' : (isLocked
      ? (isDark ? 'rgba(34, 197, 94, 0.52)' : 'rgba(34, 197, 94, 0.40)')
      : (isDark ? 'rgba(34, 197, 94, 0.30)' : 'rgba(34, 197, 94, 0.24)'));
    c.fillRect(center - greenW, barY, greenW * 2, barH);

    // Fine calibration ticks every 10 cents
    c.strokeStyle = hc ? '#ffff00' : (isDark ? 'rgba(148,163,184,0.35)' : 'rgba(71,85,105,0.3)');
    c.lineWidth = 1;
    for (var tc = -40; tc <= 40; tc += 10) {
      if (tc === 0) continue;
      var tx = center + (tc / 50) * (barW / 2);
      c.beginPath(); c.moveTo(tx, barY + barH - 4); c.lineTo(tx, barY + barH); c.stroke();
    }

    // Center zero-cent beacon line
    c.strokeStyle = hc ? '#00ff66' : (isLocked ? '#6ee7b7' : (isDark ? '#e2e8f0' : '#334155'));
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(center, barY - 3);
    c.lineTo(center, barY + barH + 3);
    c.stroke();

    // Labels
    c.font = '8px sans-serif';
    c.fillStyle = hc ? '#ffff00' : (isDark ? '#94a3b8' : '#475569');
    c.textAlign = 'center';
    c.fillText(L.flat || 'Flat', barX + 10, barY + barH + 12);
    c.fillText(L.sharp || 'Sharp', barX + barW - 10, barY + barH + 12);
    c.fillText('0', center, barY + barH + 12);

    // Luminous active fill from center to needle + glowing chevron pointer
    var needleColor = hc ? (isLocked ? '#00ff66' : '#ffff00') : (isLocked ? '#22c55e' : cAbs <= 25 ? '#eab308' : '#ef4444');

    c.save();
    if (isLocked && !hc && typeof c.createRadialGradient === 'function') {
      var lockG = c.createRadialGradient(needleX, barY + barH / 2, 1, needleX, barY + barH / 2, 18);
      lockG.addColorStop(0, 'rgba(110,231,183,0.48)');
      lockG.addColorStop(1, 'rgba(34,197,94,0)');
      c.fillStyle = lockG;
      c.beginPath(); c.arc(needleX, barY + barH / 2, 18, 0, Math.PI * 2); c.fill();
    }
    c.fillStyle = needleColor;
    c.globalAlpha = 0.44;
    c.fillRect(Math.min(center, needleX), barY + 2, Math.abs(needleX - center), barH - 4);
    c.globalAlpha = 1;
    if (!hc) {
      c.shadowColor = needleColor;
      c.shadowBlur = isLocked ? 12 : 8;
    }
    c.beginPath();
    c.moveTo(needleX, barY - 2);
    c.lineTo(needleX - 5, barY - 9);
    c.lineTo(needleX + 5, barY - 9);
    c.closePath();
    c.fill();
    c.strokeStyle = needleColor;
    c.lineWidth = 2;
    c.beginPath(); c.moveTo(needleX, barY); c.lineTo(needleX, barY + barH); c.stroke();
    c.restore();

    // Cents value
    c.font = 'bold 10px sans-serif';
    c.fillStyle = needleColor;
    c.textAlign = 'center';
    c.fillText((clampedCents > 0 ? '+' : '') + Math.round(clampedCents) + '\u00A2', needleX, barY - 12);
  }

  /**
   * Draw vibrato trace — ±50 cents deviation from mean pitch.
   */
  function drawVibratoTrace(canvas, history, isDark, labels) {
    var L = labels || {};
    if (!canvas) return;
    var synced = _sgSyncHiDPICanvas(canvas, 600, 160);
    if (!synced) return;
    var c = synced.c;
    var W = synced.W;
    var H = synced.H;
    var reduced = _sgIsReducedMotion();
    var hc = _sgIsHighContrast(canvas);
    c.clearRect(0, 0, W, H);

    if (!hc && typeof c.createLinearGradient === 'function') {
      var bgGrad = c.createLinearGradient(0, 0, 0, H);
      bgGrad.addColorStop(0, isDark ? '#090e1c' : '#f8fafc');
      bgGrad.addColorStop(1, isDark ? '#131d36' : '#eef2ff');
      c.fillStyle = bgGrad;
    } else {
      c.fillStyle = hc ? '#000000' : (isDark ? '#0f172a' : '#f1f5f9');
    }
    c.fillRect(0, 0, W, H);

    if (!history || history.length < 10) {
      c.fillStyle = hc ? '#ffff00' : (isDark ? '#94a3b8' : '#475569');
      c.textAlign = 'center';
      c.font = '12px sans-serif';
      c.fillText(L.empty || 'Sustain a note to see vibrato waveform', W / 2, H / 2);
      return;
    }

    // Calculate mean MIDI & excursion for the window (zero allocation)
    var vLen = history.length;
    var vHasAt = typeof history.at === 'function';
    var meanSum = 0;
    for (var mi = 0; mi < vLen; mi++) {
      var mEntry = vHasAt ? history.at(mi) : history[mi];
      meanSum += mEntry ? mEntry.midi : 0;
    }
    var mean = meanSum / vLen;

    // Center line at 0
    var centerY = H / 2;
    var scaleY = H / 100; // ±50 cents maps to full height

    // Healthy vibrato ideal envelope corridor (±15¢ to ±40¢) + ±10¢ center lock lane
    if (!hc) {
      c.fillStyle = isDark ? 'rgba(139,92,246,0.10)' : 'rgba(139,92,246,0.08)';
      c.fillRect(30, centerY - 40 * scaleY, W - 30, 25 * scaleY);
      c.fillRect(30, centerY + 15 * scaleY, W - 30, 25 * scaleY);
      c.fillStyle = isDark ? 'rgba(34,197,94,0.08)' : 'rgba(16,185,129,0.07)';
      c.fillRect(30, centerY - 10 * scaleY, W - 30, 20 * scaleY);
    }

    // Grid lines
    c.strokeStyle = hc ? 'rgba(255,255,255,0.28)' : (isDark ? 'rgba(71,85,105,0.45)' : '#cbd5e1');
    c.lineWidth = 0.5;
    c.setLineDash([3, 3]);
    var gridCents = [-40, -20, 0, 20, 40];
    c.font = '8px sans-serif';
    c.textAlign = 'right';
    c.fillStyle = hc ? '#ffff00' : (isDark ? '#94a3b8' : '#475569');
    for (var gi = 0; gi < gridCents.length; gi++) {
      var gy = centerY - gridCents[gi] * scaleY;
      c.beginPath();
      c.moveTo(30, gy);
      c.lineTo(W, gy);
      c.stroke();
      c.fillText(gridCents[gi] + '\u00A2', 28, gy + 3);
    }
    c.setLineDash([]);

    // Center line (bolder)
    c.strokeStyle = hc ? '#ffff00' : (isDark ? 'rgba(148,163,184,0.55)' : '#94a3b8');
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(30, centerY);
    c.lineTo(W, centerY);
    c.stroke();

    // Populate pre-allocated zero-GC vibrato point buffer
    var peakDev = 0;
    for (var i = 0; i < vLen; i++) {
      var hItem = vHasAt ? history.at(i) : history[i];
      var deviation = ((hItem ? hItem.midi : mean) - mean) * 100;
      if (Math.abs(deviation) > peakDev) peakDev = Math.abs(deviation);
      var px = 30 + (i / (vLen - 1)) * (W - 30);
      var py = Math.max(4, Math.min(H - 4, centerY - deviation * scaleY));
      var vSlot = _sgVibBuf[i];
      if (!vSlot) { vSlot = { x: 0, y: 0, dev: 0 }; _sgVibBuf[i] = vSlot; }
      vSlot.x = px; vSlot.y = py; vSlot.dev = Math.abs(deviation);
    }
    var tip = _sgVibBuf[vLen - 1];
    var tipInTune = tip.dev <= 10;
    var healthyVib = peakDev >= 15 && peakDev <= 45;

    // Silky quadratic-smoothed gradient energy ribbon fill from center axis to vibrato trace
    c.save();
    if (!hc) {
      c.beginPath();
      c.moveTo(_sgVibBuf[0].x, centerY);
      c.lineTo(_sgVibBuf[0].x, _sgVibBuf[0].y);
      for (var fi = 1; fi < vLen - 1; fi++) {
        var fmX = (_sgVibBuf[fi].x + _sgVibBuf[fi + 1].x) * 0.5;
        var fmY = (_sgVibBuf[fi].y + _sgVibBuf[fi + 1].y) * 0.5;
        c.quadraticCurveTo(_sgVibBuf[fi].x, _sgVibBuf[fi].y, fmX, fmY);
      }
      c.lineTo(tip.x, tip.y);
      c.lineTo(tip.x, centerY);
      c.closePath();
      if (typeof c.createLinearGradient === 'function') {
        var fillG = c.createLinearGradient(0, 0, 0, H);
        fillG.addColorStop(0, healthyVib ? 'rgba(52,211,153,0.28)' : 'rgba(232,121,249,0.26)');
        fillG.addColorStop(0.5, 'rgba(139,92,246,0.06)');
        fillG.addColorStop(1, healthyVib ? 'rgba(56,189,248,0.28)' : 'rgba(56,189,248,0.24)');
        c.fillStyle = fillG;
      } else {
        c.fillStyle = 'rgba(139,92,246,0.16)';
      }
      c.fill();
    }

    // Multi-pass silky luminous vibrato energy ribbon (outer neon bloom + bright core + specular filament)
    var strokeStyle = hc ? '#00ff66' : '#a855f7';
    if (!hc && typeof c.createLinearGradient === 'function') {
      var lineG = c.createLinearGradient(30, 0, W, 0);
      lineG.addColorStop(0, '#38bdf8');
      lineG.addColorStop(0.5, healthyVib ? '#34d399' : '#a855f7');
      lineG.addColorStop(1, tipInTune ? '#22c55e' : '#f472b6');
      strokeStyle = lineG;
    }
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(_sgVibBuf[0].x, _sgVibBuf[0].y);
    for (var li = 1; li < vLen - 1; li++) {
      var lmX = (_sgVibBuf[li].x + _sgVibBuf[li + 1].x) * 0.5;
      var lmY = (_sgVibBuf[li].y + _sgVibBuf[li + 1].y) * 0.5;
      c.quadraticCurveTo(_sgVibBuf[li].x, _sgVibBuf[li].y, lmX, lmY);
    }
    c.lineTo(tip.x, tip.y);
    if (!hc) {
      c.shadowColor = tipInTune ? '#22c55e' : (healthyVib ? '#34d399' : '#a855f7');
      c.shadowBlur = tipInTune || healthyVib ? 13 : 9;
      c.strokeStyle = strokeStyle;
      c.lineWidth = tipInTune || healthyVib ? 6.5 : 4.8;
      c.globalAlpha = 0.28;
      c.stroke();
    }
    c.globalAlpha = 1;
    c.strokeStyle = strokeStyle;
    c.lineWidth = 2.4;
    c.stroke();
    c.shadowBlur = 0;
    if (!hc) {
      c.strokeStyle = 'rgba(255,255,255,0.52)';
      c.lineWidth = 0.9;
      c.stroke();
    }
    // Luminous live tip dot with emerald resonance halo when ±10¢ locked
    var tipCol = hc ? '#ffff00' : (tipInTune ? '#22c55e' : '#f472b6');
    if (!hc && typeof c.createRadialGradient === 'function') {
      var vPulse = reduced ? 0.5 : (0.5 + 0.5 * Math.sin((typeof performance !== 'undefined' ? performance.now() : 0) * 0.009));
      var tipHaloR = (tipInTune ? 12 : 9) + vPulse * 3;
      var tipG = c.createRadialGradient(tip.x, tip.y, 1, tip.x, tip.y, tipHaloR);
      tipG.addColorStop(0, tipInTune ? 'rgba(52,211,153,0.72)' : 'rgba(244,114,182,0.55)');
      tipG.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = tipG;
      c.beginPath(); c.arc(tip.x, tip.y, tipHaloR, 0, Math.PI * 2); c.fill();
    }
    c.beginPath();
    c.arc(tip.x, tip.y, 4.2, 0, Math.PI * 2);
    c.fillStyle = tipCol;
    c.fill();
    c.restore();
  }

  /**
   * Draw piano keyboard visualization with highlighted range.
   */
  function drawPianoKeyboard(canvas, lowMidi, highMidi, highlightLow, highlightHigh, isDark, clickCallback) {
    if (!canvas) return;
    var c = canvas.getContext('2d');
    var W = canvas.width;
    var H = canvas.height;
    c.clearRect(0, 0, W, H);

    c.fillStyle = isDark ? '#1e293b' : '#f8fafc';
    c.fillRect(0, 0, W, H);

    var totalWhiteKeys = 0;
    var whiteKeyMidis = [];
    for (var m = lowMidi; m <= highMidi; m++) {
      var n = midiToNoteName(m);
      if (n.note.indexOf('#') === -1) {
        totalWhiteKeys++;
        whiteKeyMidis.push(m);
      }
    }

    if (totalWhiteKeys === 0) return;

    var keyW = Math.min(28, (W - 4) / totalWhiteKeys);
    var keyH = H - 20;
    var startX = (W - totalWhiteKeys * keyW) / 2;
    var blackKeyW = keyW * 0.6;
    var blackKeyH = keyH * 0.6;

    // Store key rects for click handling
    var keyRects = [];

    // White keys
    var whiteIdx = 0;
    for (var m = lowMidi; m <= highMidi; m++) {
      var n = midiToNoteName(m);
      if (n.note.indexOf('#') !== -1) continue;

      var x = startX + whiteIdx * keyW;
      var isHighlighted = highlightLow && highlightHigh && m >= highlightLow && m <= highlightHigh;

      // Key background
      c.fillStyle = isHighlighted
        ? (isDark ? '#166534' : '#bbf7d0')
        : '#ffffff';
      c.fillRect(x + 1, 0, keyW - 2, keyH);

      // Key border
      c.strokeStyle = isDark ? '#475569' : '#94a3b8';
      c.lineWidth = 1;
      c.strokeRect(x + 1, 0, keyW - 2, keyH);

      // Label on C notes
      if (n.note === 'C') {
        c.font = '7px sans-serif';
        c.fillStyle = (isHighlighted && isDark) ? '#dcfce7' : '#334155';
        c.textAlign = 'center';
        c.fillText(n.str, x + keyW / 2, keyH - 4);
      }

      keyRects.push({ midi: m, x: x + 1, y: 0, w: keyW - 2, h: keyH, black: false });
      whiteIdx++;
    }

    // Black keys (overlay)
    whiteIdx = 0;
    for (var m = lowMidi; m <= highMidi; m++) {
      var n = midiToNoteName(m);
      if (n.note.indexOf('#') !== -1) continue;

      var x = startX + whiteIdx * keyW;

      // Check if there's a sharp above this note
      if (m + 1 <= highMidi) {
        var nextN = midiToNoteName(m + 1);
        if (nextN.note.indexOf('#') !== -1) {
          var bx = x + keyW - blackKeyW / 2;
          var isHighlighted = highlightLow && highlightHigh && (m + 1) >= highlightLow && (m + 1) <= highlightHigh;

          c.fillStyle = isHighlighted
            ? (isDark ? '#15803d' : '#4ade80')
            : (isDark ? '#0f172a' : '#1e293b');
          c.fillRect(bx, 0, blackKeyW, blackKeyH);
          c.strokeStyle = isDark ? '#334155' : '#94a3b8';
          c.lineWidth = 0.5;
          c.strokeRect(bx, 0, blackKeyW, blackKeyH);

          keyRects.push({ midi: m + 1, x: bx, y: 0, w: blackKeyW, h: blackKeyH, black: true });
        }
      }
      whiteIdx++;
    }

    // Store key rects on canvas for click handling
    canvas._keyRects = keyRects;
  }

  /**
   * Draw interval staff — shows reference note and target note on a staff.
   */
  function drawIntervalStaff(canvas, refMidi, targetMidi, studentMidi, isDark, labels) {
    var L = labels || {};
    if (!canvas) return;
    var c = canvas.getContext('2d');
    var W = canvas.width;
    var H = canvas.height;
    c.clearRect(0, 0, W, H);

    c.fillStyle = isDark ? '#0f172a' : '#f8fafc';
    c.fillRect(0, 0, W, H);

    var lineGap = 12;
    var staffTop = 30;
    var staffWidth = W - 80;

    // Draw staff
    drawStaff(canvas, { x: 30, y: staffTop, width: staffWidth, lineGap: lineGap, isDark: isDark });

    // Draw reference note
    if (refMidi > 0) {
      var refNote = midiToNoteName(refMidi);
      drawNoteOnStaff(c, W * 0.35, refNote.note, refNote.octave, staffTop, lineGap, isDark ? '#3b82f6' : '#2563eb');
      c.font = '10px sans-serif';
      c.fillStyle = isDark ? '#60a5fa' : '#2563eb';
      c.textAlign = 'center';
      c.fillText(L.reference || 'Reference', W * 0.35, H - 4);
      c.fillText(refNote.str, W * 0.35, staffTop - 8);
    }

    // Draw target note
    if (targetMidi > 0) {
      var targetNote = midiToNoteName(targetMidi);
      drawNoteOnStaff(c, W * 0.6, targetNote.note, targetNote.octave, staffTop, lineGap, isDark ? '#22c55e' : '#16a34a');
      c.font = '10px sans-serif';
      c.fillStyle = isDark ? '#22c55e' : '#15803d';
      c.textAlign = 'center';
      c.fillText(L.target || 'Target', W * 0.6, H - 4);
      c.fillText(targetNote.str, W * 0.6, staffTop - 8);
    }

    // Draw student pitch (if singing)
    if (studentMidi && studentMidi > 0) {
      var stuNote = midiToNoteName(Math.round(studentMidi));
      var stuDiff = targetMidi ? Math.abs(studentMidi - targetMidi) * 100 : 999;
      var stuColor = stuDiff <= 10 ? '#22c55e' : stuDiff <= 25 ? '#eab308' : '#ef4444';
      drawNoteOnStaff(c, W * 0.8, stuNote.note, stuNote.octave, staffTop, lineGap, stuColor);
      c.font = '10px sans-serif';
      c.fillStyle = stuColor;
      c.textAlign = 'center';
      c.fillText(L.you || 'You', W * 0.8, H - 4);
      c.fillText(stuNote.str, W * 0.8, staffTop - 8);
    }
  }

  // ═══════════════════════════════════════════
  // Interval definitions
  // ═══════════════════════════════════════════

  var INTERVALS = [
    { name: 'Unison', semitones: 0, level: 1 },
    { name: 'Octave', semitones: 12, level: 1 },
    { name: 'Perfect 5th', semitones: 7, level: 2 },
    { name: 'Perfect 4th', semitones: 5, level: 2 },
    { name: 'Major 3rd', semitones: 4, level: 3 },
    { name: 'Minor 3rd', semitones: 3, level: 3 },
    { name: 'Major 2nd', semitones: 2, level: 4 },
    { name: 'Minor 2nd', semitones: 1, level: 4 },
    { name: 'Major 6th', semitones: 9, level: 5 },
    { name: 'Minor 6th', semitones: 8, level: 5 },
    { name: 'Tritone', semitones: 6, level: 5 },
    { name: 'Major 7th', semitones: 11, level: 6 },
    { name: 'Minor 7th', semitones: 10, level: 6 }
  ];

  // ═══════════════════════════════════════════
  // Voice type classification
  // ═══════════════════════════════════════════

  function classifyVoiceType(lowMidi) {
    if (lowMidi <= 52) return { type: 'Bass', range: 'E2 - E4', color: '#3b82f6' };
    if (lowMidi <= 57) return { type: 'Baritone', range: 'A2 - A4', color: '#6366f1' };
    if (lowMidi <= 60) return { type: 'Tenor', range: 'C3 - C5', color: '#8b5cf6' };
    if (lowMidi <= 65) return { type: 'Alto', range: 'F3 - F5', color: '#a855f7' };
    if (lowMidi <= 69) return { type: 'Mezzo-soprano', range: 'A3 - A5', color: '#d946ef' };
    return { type: 'Soprano', range: 'C4 - C6', color: '#ec4899' };
  }

  // ═══════════════════════════════════════════
  // Warm-up exercise definitions
  // ═══════════════════════════════════════════

  var WARMUP_EXERCISES = [
    {
      id: 'lip_trills',
      label: 'Lip Trills',
      icon: '\uD83D\uDCA8',
      desc: 'Blow air through loosely closed lips while descending in pitch. This relaxes your vocal folds and warms up your airflow.',
      notes: [
        { midi: 67, duration: 0.5 }, { midi: 65, duration: 0.5 }, { midi: 64, duration: 0.5 },
        { midi: 62, duration: 0.5 }, { midi: 60, duration: 1.0 }
      ],
      duration: 15
    },
    {
      id: 'five_note_scale',
      label: '5-Note Scale',
      icon: '\uD83C\uDFB6',
      desc: 'Sing Do-Re-Mi-Fa-Sol ascending, then descending. Match the reference tones. This builds pitch accuracy.',
      notes: [
        { midi: 60, duration: 0.6 }, { midi: 62, duration: 0.6 }, { midi: 64, duration: 0.6 },
        { midi: 65, duration: 0.6 }, { midi: 67, duration: 0.8 },
        { midi: 65, duration: 0.6 }, { midi: 64, duration: 0.6 }, { midi: 62, duration: 0.6 },
        { midi: 60, duration: 1.0 }
      ],
      duration: 20
    },
    {
      id: 'octave_slides',
      label: 'Octave Slides',
      icon: '\uD83C\uDF99\uFE0F',
      desc: 'Glide smoothly from C4 up to C5 and back down. Use an "ooh" or "ahh" vowel. This stretches your range gently.',
      notes: [
        { midi: 60, duration: 2.0 }, { midi: 72, duration: 2.0 }, { midi: 60, duration: 2.0 }
      ],
      duration: 20
    },
    {
      id: 'staccato_ha',
      label: 'Staccato Ha\'s',
      icon: '\uD83D\uDCAA',
      desc: 'Sing short, detached "Ha!" on each note of an ascending scale. This strengthens your diaphragm support.',
      notes: [
        { midi: 60, duration: 0.3 }, { midi: 62, duration: 0.3 }, { midi: 64, duration: 0.3 },
        { midi: 65, duration: 0.3 }, { midi: 67, duration: 0.3 }, { midi: 69, duration: 0.3 },
        { midi: 71, duration: 0.3 }, { midi: 72, duration: 0.6 }
      ],
      duration: 15
    },
    {
      id: 'messa_di_voce',
      label: 'Messa di Voce',
      icon: '\uD83C\uDF0A',
      desc: 'Start singing a note very quietly, gradually get louder, then gradually get quieter again. This builds dynamic control.',
      notes: [
        { midi: 64, duration: 8.0 }
      ],
      duration: 15
    }
  ];

  // ═══════════════════════════════════════════
  // Vocal anatomy region definitions
  // ═══════════════════════════════════════════

  var ANATOMY_REGIONS = [
    { id: 'lungs', label: 'Lungs & Diaphragm', color: '#60a5fa',
      what: 'Your lungs are like two spongy bags that hold air. The diaphragm is a big dome-shaped muscle underneath them.',
      singing: 'The diaphragm is your engine! When it contracts, it pulls air into your lungs. Good breath support means using your diaphragm to control a steady stream of air.',
      funFact: 'Your diaphragm moves about 1 inch when you breathe quietly, but up to 4 inches when you sing!',
      tryThis: 'Put your hand on your belly. Breathe in deeply \u2014 your belly should push OUT (that\'s your diaphragm contracting). This is called diaphragmatic breathing.',
      injuries: 'Shallow "chest breathing" (not using the diaphragm) forces the throat muscles to compensate, leading to vocal strain and fatigue. Chronic tension in the shoulders and upper chest can also restrict lung capacity.',
      prevention: 'Practice diaphragmatic breathing daily. Lie on your back with a book on your belly \u2014 it should rise when you inhale. Before singing, do 10 slow belly breaths to activate the diaphragm.' },
    { id: 'larynx', label: 'Larynx & Vocal Folds', color: '#f472b6',
      what: 'Your larynx (voice box) sits in your throat and contains two small bands of muscle called vocal folds (or vocal cords).',
      singing: 'When air from your lungs passes through your vocal folds, they vibrate hundreds of times per second to create sound. Faster vibrations = higher pitch!',
      funFact: 'Your vocal folds are only about 15\u201320mm long (smaller than a penny!) but they can vibrate over 1,000 times per second for high notes.',
      tryThis: 'Gently place your fingers on the front of your throat and hum. You can feel the vibrations of your vocal folds!',
      injuries: 'The vocal folds are the most vulnerable part of the voice. Common injuries include: vocal nodules (callous-like bumps from chronic overuse), polyps (fluid-filled swellings, often from a single traumatic event like screaming), hemorrhage (bleeding from burst blood vessels), and contact ulcers (sores from forceful fold collision). These cause hoarseness, breathiness, reduced range, and vocal fatigue.',
      prevention: 'Always warm up before singing or extended speaking. Never sing through pain or hoarseness. Stay hydrated (vocal folds need moisture to vibrate freely). Avoid whispering (it actually increases fold tension). Take vocal rest days, especially after heavy use. Stop singing immediately if you feel pain, scratchiness, or sudden voice loss.' },
    { id: 'pharynx', label: 'Pharynx (Throat)', color: '#a78bfa',
      what: 'The pharynx is the tube-shaped passage behind your mouth and nose that connects to your larynx.',
      singing: 'Think of the pharynx as a resonating chamber \u2014 like the body of a guitar. A relaxed, open throat creates a richer, fuller sound.',
      funFact: 'Opera singers learn to "open their throat" to create more resonance space, which is why they can project over an orchestra without a microphone!',
      tryThis: 'Yawn gently and notice how your throat opens up. Try to sing a note with that open feeling.',
      injuries: 'Chronic throat tension (called muscle tension dysphonia) is extremely common in teachers, singers, and people who use their voice professionally. It causes the muscles around the larynx to squeeze, constricting the sound and leading to pain, fatigue, and a strained quality.',
      prevention: 'Keep the throat relaxed while singing \u2014 the "inner smile" or "beginning of a yawn" feeling helps. Avoid pushing or straining for high notes; instead, use proper breath support. Gentle massage of the neck and jaw muscles before and after singing can release tension.' },
    { id: 'mouth', label: 'Oral Cavity', color: '#34d399',
      what: 'Your mouth contains your tongue, teeth, hard palate (roof of mouth), and lips \u2014 all of which shape the sound.',
      singing: 'Your tongue is the most important articulator! Its position determines which vowel sound you make. Lips also help shape "OO" and "OH" sounds.',
      funFact: 'Your tongue has 8 muscles and is one of the most flexible parts of your body. Singers spend years learning precise tongue control!',
      tryThis: 'Say "EE-AH-OO" slowly and notice how your tongue moves: high-front for EE, low-back for AH, high-back for OO.',
      injuries: 'Jaw tension (TMJ/TMD) is common in singers who clench while singing or sleeping. A tight jaw restricts mouth opening, muffles sound, and can cause clicking, pain, and headaches. Tongue tension \u2014 where the tongue bunches at the root \u2014 constricts the throat and affects tone quality.',
      prevention: 'Practice singing with a relaxed, dropped jaw. Massage the jaw joints (in front of your ears) before practice. Avoid chewing gum excessively. Do tongue stretches: stick your tongue out, move it side to side, and practice keeping the back of the tongue relaxed while singing.' },
    { id: 'nasal', label: 'Nasal Cavity', color: '#fbbf24',
      what: 'The nasal cavity is the air-filled space above the roof of your mouth, inside your nose.',
      singing: 'When the soft palate is lowered, sound vibrates through your nasal cavity, creating nasal resonance (like humming or "ng" sounds).',
      funFact: 'The French language uses nasal vowels (like in "bon") where air flows through both the mouth AND nose at the same time!',
      tryThis: 'Pinch your nose and say "mama." Notice how it sounds different? That\'s because M and N need nasal airflow!',
      injuries: 'Chronic nasal congestion from allergies, sinusitis, or environmental irritants can block resonance and force mouth breathing, which dries out the vocal folds. Post-nasal drip irritates the larynx and causes frequent throat clearing \u2014 which slams the vocal folds together and can cause swelling.',
      prevention: 'Treat allergies proactively. Use a humidifier, especially in dry Maine winters. Stay hydrated. Avoid throat clearing \u2014 instead, swallow or take a sip of water. Use saline nasal rinses to keep passages clear.' },
    { id: 'velum', label: 'Soft Palate (Velum)', color: '#fb923c',
      what: 'The soft palate is the fleshy, moveable tissue at the back of the roof of your mouth.',
      singing: 'The soft palate acts like a gate between your mouth and nose. Raising it directs all sound through your mouth (oral sounds). Lowering it lets sound into your nose (nasal sounds).',
      funFact: 'When you gag, your soft palate automatically raises \u2014 that\'s the same lifting motion singers use for clear, non-nasal tone!',
      tryThis: 'Say "AH" with your mouth wide open. Now say "NG" (like the end of "sing"). Feel how your soft palate moves between those two sounds?',
      injuries: 'An overly tense soft palate blocks nasal resonance entirely, creating a "tight" or "pinched" quality. Conversely, insufficient palate lift causes excessive nasality on non-nasal sounds. Neither causes tissue injury per se, but both contribute to compensatory strain elsewhere.',
      prevention: 'Practice alternating between nasal ("ng") and oral ("ah") sounds to develop palate awareness and control. Gentle humming warms up the palate. Avoid forcing the palate up by tensing the throat \u2014 it should rise naturally with an open, lifted feeling.' }
  ];

  // ── Common Vocal Injuries Reference ──
  var VOCAL_INJURIES = [
    { name: 'Vocal Nodules', emoji: '\u26A0\uFE0F', severity: 'moderate',
      what: 'Small, callous-like growths on both vocal folds, usually at the midpoint where they collide hardest.',
      causes: 'Chronic voice overuse or misuse: yelling, talking loudly in noisy environments, singing without proper technique, excessive throat clearing.',
      symptoms: 'Hoarseness, breathiness, reduced vocal range (especially high notes), voice fatigue, feeling of "something in the throat."',
      treatment: 'Voice therapy with an SLP is the primary treatment. Surgery is rarely needed. Rest, hydration, and correcting the abusive vocal behaviors that caused them.',
      whoGetsIt: 'Very common in teachers, singers, coaches, cheerleaders, and children who yell frequently. Sometimes called "singer\'s nodes."' },
    { name: 'Vocal Polyps', emoji: '\uD83D\uDCA7', severity: 'moderate',
      what: 'Fluid-filled or blood-filled swelling on one vocal fold, usually larger and softer than nodules.',
      causes: 'Often caused by a single episode of vocal trauma (screaming at a concert, intense coughing) or chronic irritation from smoking, reflux, or allergies.',
      symptoms: 'Similar to nodules but often more sudden onset. Hoarseness, a "split" sound in the voice, reduced range, vocal fatigue.',
      treatment: 'Small polyps may resolve with voice therapy. Larger ones often require microsurgery followed by voice therapy. Excellent prognosis with proper treatment.',
      whoGetsIt: 'Adults more than children. Associated with smoking, gastric reflux (GERD/LPR), and sudden vocal strain.' },
    { name: 'Vocal Hemorrhage', emoji: '\uD83D\uDEA8', severity: 'serious',
      what: 'A burst blood vessel on the vocal fold surface, causing sudden voice loss. This is a vocal emergency.',
      causes: 'Singing or shouting with extreme force, heavy coughing or sneezing, use of blood-thinning medications, singing while sick.',
      symptoms: 'Sudden voice loss or dramatic voice change during or immediately after vocal effort. The voice may cut out mid-sentence.',
      treatment: 'Immediate and complete vocal rest (no talking, no whispering). See an ENT (otolaryngologist) urgently. Usually heals in 1\u20132 weeks with strict rest. Singing too soon risks permanent scarring.',
      whoGetsIt: 'Can happen to anyone during intense vocal effort. Higher risk during illness, menstruation (hormonal changes affect fold vascularity), or when taking aspirin/ibuprofen.' },
    { name: 'Laryngitis', emoji: '\uD83E\uDD27', severity: 'mild',
      what: 'Inflammation and swelling of the vocal folds, usually from infection or overuse. The most common voice problem.',
      causes: 'Upper respiratory infections (colds, flu), voice overuse, exposure to irritants (smoke, dry air, pollution), acid reflux.',
      symptoms: 'Hoarseness, weak or lost voice, scratchy throat, dry cough, sore throat.',
      treatment: 'Vocal rest, hydration, warm (not hot) liquids, steam inhalation, humidifier. Acute laryngitis usually resolves in 1\u20132 weeks. If hoarseness lasts more than 2\u20133 weeks, see a doctor.',
      whoGetsIt: 'Extremely common \u2014 nearly everyone experiences it. More frequent in winter, in dry climates, and among heavy voice users.' },
    { name: 'Muscle Tension Dysphonia (MTD)', emoji: '\uD83D\uDCAA', severity: 'moderate',
      what: 'Excessive tension in the muscles around the larynx that constricts the voice. No structural damage to the folds themselves.',
      causes: 'Stress, poor vocal technique, talking over background noise, compensating for another voice problem (like laryngitis \u2014 the tension "sticks" even after the original problem heals).',
      symptoms: 'Strained or effortful voice, neck/jaw pain while speaking, voice fatigue by end of day, feeling like you\'re "pushing" to talk.',
      treatment: 'Voice therapy with an SLP is highly effective. Laryngeal massage, relaxation techniques, breath support training. Stress management. Usually resolves with therapy.',
      whoGetsIt: 'Very common in teachers, call center workers, and anyone under vocal or emotional stress. Often misdiagnosed or overlooked.' },
    { name: 'Acid Reflux (LPR)', emoji: '\uD83D\uDD25', severity: 'mild',
      what: 'Stomach acid travels up to the throat and irritates the vocal folds. Called LPR (Laryngopharyngeal Reflux) when it reaches the voice box.',
      causes: 'Eating close to bedtime, spicy/acidic/fatty foods, caffeine, alcohol, obesity, stress. Unlike typical heartburn, LPR often has no chest burning.',
      symptoms: 'Morning hoarseness, chronic throat clearing, sensation of mucus in the throat, bitter taste, chronic cough, voice worse after meals.',
      treatment: 'Dietary changes (avoid triggers 3+ hours before bed), elevate head of bed, antacid medications, smaller meals. Voice therapy can help break the throat-clearing habit.',
      whoGetsIt: 'Extremely common and often undiagnosed. Affects singers significantly because acid damages the delicate vocal fold lining.' }
  ];

  var PREVENTION_TIPS = [
    { icon: '\uD83D\uDCA7', title: 'Stay Hydrated', tip: 'Stay well-hydrated through the day \u2014 let thirst and pale-yellow urine be your guide (the fixed "8 glasses a day" rule has no clear scientific basis). Your vocal folds need a thin layer of mucus to vibrate smoothly. Caffeine and alcohol are dehydrating \u2014 drink extra water to compensate.', priority: 'essential' },
    { icon: '\uD83C\uDFB5', title: 'Always Warm Up', tip: 'Never sing "cold." Start with gentle humming, lip trills, or sirens for 5\u201310 minutes before any singing. This increases blood flow to the vocal folds and reduces injury risk.', priority: 'essential' },
    { icon: '\uD83E\uDD2B', title: 'Rest Your Voice', tip: 'After heavy vocal use (concerts, long rehearsals, teaching all day), give your voice recovery time. Aim for 10 minutes of silence for every 1 hour of heavy use. Complete vocal rest days are important.', priority: 'essential' },
    { icon: '\u26D4', title: 'Never Sing Through Pain', tip: 'Pain is your body\'s alarm system. If singing hurts, stop immediately. Pushing through pain causes real tissue damage. Hoarseness lasting more than 2 weeks needs medical evaluation.', priority: 'critical' },
    { icon: '\uD83D\uDE45', title: 'Avoid Vocal Abuse', tip: 'Yelling, screaming, excessive throat clearing, loud whispering, and talking over noise all slam the vocal folds together with damaging force. Find alternatives: clap for attention, use a microphone, sip water instead of clearing.', priority: 'essential' },
    { icon: '\uD83C\uDF2C\uFE0F', title: 'Humidify Your Space', tip: 'Dry air dries out vocal folds. Use a humidifier (especially in winter), avoid air conditioning drafts, and breathe through your nose (it warms and humidifies air before it reaches the throat).', priority: 'helpful' },
    { icon: '\uD83C\uDF4E', title: 'Watch Your Diet', tip: 'Acid reflux is a hidden voice killer. Avoid eating 2\u20133 hours before bed. Limit spicy, acidic, and fried foods. Caffeine and chocolate relax the stomach valve, increasing reflux risk.', priority: 'helpful' },
    { icon: '\uD83D\uDE34', title: 'Get Enough Sleep', tip: 'Vocal folds heal during sleep. 7\u20139 hours is ideal. Sleep deprivation leads to increased muscle tension and reduced vocal stamina. Elevate your head slightly if you have reflux.', priority: 'helpful' },
    { icon: '\uD83E\uDDD8', title: 'Manage Stress', tip: 'Stress directly increases laryngeal muscle tension. Practice deep breathing, progressive relaxation, or mindfulness before performances. Physical exercise also helps release tension.', priority: 'helpful' },
    { icon: '\uD83D\uDC68\u200D\u2695\uFE0F', title: 'See an ENT if Concerned', tip: 'An otolaryngologist (ENT doctor) can examine your vocal folds with a tiny camera. Get checked if you have hoarseness lasting 2+ weeks, pain while singing, sudden voice changes, or persistent throat clearing.', priority: 'critical' }
  ];

  var VOWEL_SHAPES = [
    { id: 'ah', label: 'AH (\u0251)', tongueX: 0.4, tongueY: 0.8, mouthOpen: 0.9, lipRound: 0.1 },
    { id: 'ee', label: 'EE (i)', tongueX: 0.8, tongueY: 0.3, mouthOpen: 0.3, lipRound: 0.0 },
    { id: 'oo', label: 'OO (u)', tongueX: 0.3, tongueY: 0.3, mouthOpen: 0.3, lipRound: 0.9 },
    { id: 'eh', label: 'EH (\u025B)', tongueX: 0.7, tongueY: 0.5, mouthOpen: 0.6, lipRound: 0.1 },
    { id: 'oh', label: 'OH (o)', tongueX: 0.35, tongueY: 0.5, mouthOpen: 0.5, lipRound: 0.7 }
  ];

  // ═══════════════════════════════════════════
  // Reference tone grid notes
  // ═══════════════════════════════════════════

  var REF_TONE_NOTES = [];
  // C3 (48) through G5 (79)
  for (var _m = 48; _m <= 79; _m++) {
    var _n = midiToNoteName(_m);
    // Only natural notes for the grid (sharps accessible via keyboard)
    if (_n.note.indexOf('#') === -1) {
      REF_TONE_NOTES.push({ midi: _m, label: _n.str });
    }
  }

  // ═══════════════════════════════════════════
  // Sight Reading — melody library & exercise generator
  // ═══════════════════════════════════════════

  var SIGHT_READ_MELODIES = [
    {
      id: 'mary', label: 'Mary Had a Little Lamb',
      notes: [
        { midi: 64, dur: 1 }, { midi: 62, dur: 1 }, { midi: 60, dur: 1 }, { midi: 62, dur: 1 },
        { midi: 64, dur: 1 }, { midi: 64, dur: 1 }, { midi: 64, dur: 2 },
        { midi: 62, dur: 1 }, { midi: 62, dur: 1 }, { midi: 62, dur: 2 },
        { midi: 64, dur: 1 }, { midi: 67, dur: 1 }, { midi: 67, dur: 2 },
        { midi: 64, dur: 1 }, { midi: 62, dur: 1 }, { midi: 60, dur: 1 }, { midi: 62, dur: 1 },
        { midi: 64, dur: 1 }, { midi: 64, dur: 1 }, { midi: 64, dur: 1 }, { midi: 64, dur: 1 },
        { midi: 62, dur: 1 }, { midi: 62, dur: 1 }, { midi: 64, dur: 1 }, { midi: 62, dur: 1 },
        { midi: 60, dur: 4 }
      ]
    },
    {
      id: 'twinkle', label: 'Twinkle Twinkle',
      notes: [
        { midi: 60, dur: 1 }, { midi: 60, dur: 1 }, { midi: 67, dur: 1 }, { midi: 67, dur: 1 },
        { midi: 69, dur: 1 }, { midi: 69, dur: 1 }, { midi: 67, dur: 2 },
        { midi: 65, dur: 1 }, { midi: 65, dur: 1 }, { midi: 64, dur: 1 }, { midi: 64, dur: 1 },
        { midi: 62, dur: 1 }, { midi: 62, dur: 1 }, { midi: 60, dur: 2 }
      ]
    },
    {
      id: 'ode', label: 'Ode to Joy',
      notes: [
        { midi: 64, dur: 1 }, { midi: 64, dur: 1 }, { midi: 65, dur: 1 }, { midi: 67, dur: 1 },
        { midi: 67, dur: 1 }, { midi: 65, dur: 1 }, { midi: 64, dur: 1 }, { midi: 62, dur: 1 },
        { midi: 60, dur: 1 }, { midi: 60, dur: 1 }, { midi: 62, dur: 1 }, { midi: 64, dur: 1 },
        { midi: 64, dur: 1.5 }, { midi: 62, dur: 0.5 }, { midi: 62, dur: 2 }
      ]
    },
    {
      id: 'hotcross', label: 'Hot Cross Buns',
      notes: [
        { midi: 64, dur: 1 }, { midi: 62, dur: 1 }, { midi: 60, dur: 2 },
        { midi: 64, dur: 1 }, { midi: 62, dur: 1 }, { midi: 60, dur: 2 },
        { midi: 60, dur: 0.5 }, { midi: 60, dur: 0.5 }, { midi: 60, dur: 0.5 }, { midi: 60, dur: 0.5 },
        { midi: 62, dur: 0.5 }, { midi: 62, dur: 0.5 }, { midi: 62, dur: 0.5 }, { midi: 62, dur: 0.5 },
        { midi: 64, dur: 1 }, { midi: 62, dur: 1 }, { midi: 60, dur: 2 }
      ]
    },
    {
      id: 'frere', label: 'Fr\u00e8re Jacques',
      notes: [
        { midi: 60, dur: 1 }, { midi: 62, dur: 1 }, { midi: 64, dur: 1 }, { midi: 60, dur: 1 },
        { midi: 60, dur: 1 }, { midi: 62, dur: 1 }, { midi: 64, dur: 1 }, { midi: 60, dur: 1 },
        { midi: 64, dur: 1 }, { midi: 65, dur: 1 }, { midi: 67, dur: 2 },
        { midi: 64, dur: 1 }, { midi: 65, dur: 1 }, { midi: 67, dur: 2 }
      ]
    },
    {
      id: 'jingle', label: 'Jingle Bells (Chorus)',
      notes: [
        { midi: 64, dur: 1 }, { midi: 64, dur: 1 }, { midi: 64, dur: 2 },
        { midi: 64, dur: 1 }, { midi: 64, dur: 1 }, { midi: 64, dur: 2 },
        { midi: 64, dur: 1 }, { midi: 67, dur: 1 }, { midi: 60, dur: 1 }, { midi: 62, dur: 1 },
        { midi: 64, dur: 4 },
        { midi: 65, dur: 1 }, { midi: 65, dur: 1 }, { midi: 65, dur: 1 }, { midi: 65, dur: 1 },
        { midi: 65, dur: 1 }, { midi: 64, dur: 1 }, { midi: 64, dur: 1 }, { midi: 64, dur: 1 },
        { midi: 67, dur: 1 }, { midi: 67, dur: 1 }, { midi: 65, dur: 1 }, { midi: 62, dur: 1 },
        { midi: 60, dur: 4 }
      ]
    }
  ];

  /**
   * Procedurally generate a sight-reading exercise.
   * difficulty: 'easy' | 'medium' | 'hard'
   * Returns array of { midi, dur } objects.
   */
  function generateSightReadExercise(difficulty, voice) {
    var config = {
      easy:   { min: 60, max: 72, count: [4, 8],  sharps: false, durs: [1] },
      medium: { min: 59, max: 79, count: [6, 12], sharps: true,  durs: [1, 2] },
      hard:   { min: 57, max: 81, count: [8, 16], sharps: true,  durs: [1, 2, 4] }
    };
    var cfg = config[difficulty] || config.easy;
    if (voice && typeof VS !== 'undefined' && VS.fitWindow) { // keep the exercise inside the singer's comfortable range
      var win = VS.fitWindow(cfg.min, cfg.max, voice);
      cfg = Object.assign({}, cfg, { min: win.min, max: win.max });
    }
    var count = cfg.count[0] + Math.floor(Math.random() * (cfg.count[1] - cfg.count[0] + 1));
    var notes = [];
    var current = cfg.min + Math.floor(Math.random() * (cfg.max - cfg.min));

    // Natural note MIDI values (no sharps/flats) for easy mode filtering
    var naturalMidis = {};
    for (var _nm = cfg.min; _nm <= cfg.max; _nm++) {
      if (NOTE_NAMES[_nm % 12].indexOf('#') === -1) naturalMidis[_nm] = true;
    }

    for (var _gi = 0; _gi < count; _gi++) {
      // Prefer stepwise motion (70%), allow leaps (30%)
      var step;
      if (Math.random() < 0.7) {
        // Stepwise: 1-2 semitones
        step = (Math.random() < 0.5 ? 1 : -1) * (Math.random() < 0.6 ? 2 : 1);
      } else {
        // Leap: 3-7 semitones
        step = (Math.random() < 0.5 ? 1 : -1) * (3 + Math.floor(Math.random() * 5));
      }
      var next = current + step;
      // Clamp to range
      if (next < cfg.min) next = cfg.min + Math.floor(Math.random() * 4);
      if (next > cfg.max) next = cfg.max - Math.floor(Math.random() * 4);

      // Filter sharps in easy mode
      if (!cfg.sharps) {
        // Snap to nearest natural note
        while (next >= cfg.min && next <= cfg.max && !naturalMidis[next]) next++;
        if (next > cfg.max) next = current; // fallback
      }

      current = next;
      var dur = cfg.durs[Math.floor(Math.random() * cfg.durs.length)];
      notes.push({ midi: current, dur: dur });
    }
    if (typeof window !== 'undefined' && window.__vsTest) window.__vsTest.srNotes = notes; // test seam (harness only)
    return notes;
  }

  /**
   * Draw the sight-reading staff with notes, current highlight, and results.
   */
  function drawSightReadStaff(canvas, notes, currentIdx, results, studentPitchMidi, opts) {
    if (!canvas || !notes || notes.length === 0) return;
    var c = canvas.getContext('2d');
    var W = canvas.width;
    var H = canvas.height;
    var isDk = opts && opts.isDark;
    var lineGap = (opts && opts.lineGap) || 12;
    var staffTop = (opts && opts.staffTop) || 40;

    c.clearRect(0, 0, W, H);
    c.fillStyle = isDk ? '#0f172a' : '#f8fafc';
    c.fillRect(0, 0, W, H);

    var staffWidth = W - 60;

    // Draw treble clef staff
    drawStaff(canvas, { x: 20, y: staffTop, width: staffWidth, lineGap: lineGap, isDark: isDk });

    // Calculate horizontal spacing
    var noteAreaX = 70; // after treble clef
    var noteAreaW = W - noteAreaX - 20;
    var spacing = noteAreaW / Math.max(notes.length, 1);

    // Draw each note
    for (var ni = 0; ni < notes.length; ni++) {
      var n = notes[ni];
      var info = midiToNoteName(n.midi);
      var nx = noteAreaX + ni * spacing + spacing / 2;
      var ny = noteToStaffY(info.note, info.octave, staffTop, lineGap);
      var r = lineGap * 0.42;
      var halfStep = lineGap / 2;
      var staffBottom = staffTop + lineGap * 4;

      // Determine note color
      var noteColor;
      if (ni < currentIdx && results && results[ni]) {
        // Completed note
        noteColor = results[ni].correct ? '#22c55e' : '#ef4444';
      } else if (ni === currentIdx) {
        // Current active note — gold
        noteColor = '#eab308';
      } else if (ni < currentIdx) {
        // Skipped / no result
        noteColor = '#94a3b8';
      } else {
        // Upcoming — default
        noteColor = isDk ? '#94a3b8' : '#475569';
      }

      // Ledger lines
      c.strokeStyle = noteColor;
      c.lineWidth = 1;
      if (ny < staffTop - halfStep) {
        for (var ly = staffTop - lineGap; ly >= ny - halfStep; ly -= lineGap) {
          c.beginPath();
          c.moveTo(nx - r * 1.8, ly);
          c.lineTo(nx + r * 1.8, ly);
          c.stroke();
        }
      }
      if (ny > staffBottom + halfStep) {
        for (var ly = staffBottom + lineGap; ly <= ny + halfStep; ly += lineGap) {
          c.beginPath();
          c.moveTo(nx - r * 1.8, ly);
          c.lineTo(nx + r * 1.8, ly);
          c.stroke();
        }
      }

      // Note head
      var isHalf = n.dur === 2;
      var isWhole = n.dur >= 4;

      if (isWhole || isHalf) {
        // Open note head (outlined ellipse)
        c.strokeStyle = noteColor;
        c.lineWidth = 1.8;
        c.beginPath();
        _sgSafeEllipse(c, nx, ny, r * 1.2, r, -0.3, 0, 2 * Math.PI);
        c.stroke();
      } else {
        // Filled note head (quarter or shorter)
        c.fillStyle = noteColor;
        c.beginPath();
        _sgSafeEllipse(c, nx, ny, r * 1.2, r, -0.3, 0, 2 * Math.PI);
        c.fill();
      }

      // Stem (no stem on whole notes)
      if (!isWhole) {
        var stemDir = ny > staffTop + lineGap * 2 ? -1 : 1;
        var stemLen = lineGap * 3.5;
        c.beginPath();
        c.moveTo(nx + (stemDir === -1 ? r * 1.1 : -r * 1.1), ny);
        c.lineTo(nx + (stemDir === -1 ? r * 1.1 : -r * 1.1), ny + stemDir * stemLen);
        c.strokeStyle = noteColor;
        c.lineWidth = 1.5;
        c.stroke();
      }

      // Sharp/flat symbol
      if (info.note.indexOf('#') !== -1) {
        c.font = (lineGap * 1.4) + 'px sans-serif';
        c.fillStyle = noteColor;
        c.textAlign = 'right';
        c.fillText('#', nx - r * 1.6, ny + lineGap * 0.35);
      }

      // Current note highlight ring
      if (ni === currentIdx) {
        c.strokeStyle = '#eab308';
        c.lineWidth = 2.5;
        c.setLineDash([3, 2]);
        c.beginPath();
        c.arc(nx, ny, r * 2, 0, 2 * Math.PI);
        c.stroke();
        c.setLineDash([]);
      }

      // Result dot below staff
      if (ni < currentIdx && results && results[ni]) {
        var dotColor = results[ni].correct ? '#22c55e' : '#ef4444';
        c.beginPath();
        c.arc(nx, staffBottom + lineGap * 2.5, 3, 0, 2 * Math.PI);
        c.fillStyle = dotColor;
        c.fill();
      }

      // Note name label below
      c.font = '9px sans-serif';
      c.fillStyle = isDk ? '#94a3b8' : '#475569';
      c.textAlign = 'center';
      c.fillText(info.str, nx, staffBottom + lineGap * 3.5);
    }

    // Real-time student pitch indicator (small triangle on right side of staff)
    if (studentPitchMidi && studentPitchMidi > 0 && currentIdx >= 0) {
      var stuInfo = midiToNoteName(Math.round(studentPitchMidi));
      var stuY = noteToStaffY(stuInfo.note, stuInfo.octave, staffTop, lineGap);
      // Clamp to visible range
      stuY = Math.max(staffTop - lineGap * 3, Math.min(staffBottom + lineGap * 3, stuY));
      c.fillStyle = '#f43f5e';
      c.beginPath();
      c.moveTo(W - 15, stuY);
      c.lineTo(W - 5, stuY - 5);
      c.lineTo(W - 5, stuY + 5);
      c.closePath();
      c.fill();
      // Label
      c.font = 'bold 9px sans-serif';
      c.fillStyle = '#f43f5e';
      c.textAlign = 'right';
      c.fillText(stuInfo.str, W - 18, stuY + 3);
    }
  }

  // ═══════════════════════════════════════════
  // Vocal Anatomy Canvas Drawing
  // ═══════════════════════════════════════════

  /**
   * Draw interactive sagittal cross-section of the vocal tract.
   * @param {HTMLCanvasElement} canvas
   * @param {string|null} activeRegion - id of highlighted region
   * @param {number} animFrame - current animation frame counter
   * @param {boolean} isDark - dark mode flag
   * @param {string} animMode - 'none'|'breathing'|'phonation'|'vowel'
   * @param {object} opts - { breathPhase, pitchHigh, vowelShape }
   */
  function drawVocalAnatomy(canvas, activeRegion, animFrame, isDark, animMode, opts) {
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;
    var W = canvas.width;
    var H = canvas.height;
    var dpr = window.devicePixelRatio || 1;

    // HiDPI setup
    if (canvas.getAttribute('data-dpr') !== String(dpr)) {
      canvas.width = 500 * dpr;
      canvas.height = 400 * dpr;
      canvas.style.width = '500px';
      canvas.style.height = '400px';
      canvas.setAttribute('data-dpr', String(dpr));
      W = canvas.width;
      H = canvas.height;
      ctx.scale(dpr, dpr);
    }

    // Work in logical pixels
    var LW = 500;
    var LH = 400;

    ctx.clearRect(0, 0, W, H);

    // Background studio gradient & subtle sagittal reference grid
    if (typeof ctx.createLinearGradient === 'function') {
      var bgGrad = ctx.createLinearGradient(0, 0, LW, LH);
      if (isDark) {
        bgGrad.addColorStop(0, '#0b1224');
        bgGrad.addColorStop(0.55, '#132038');
        bgGrad.addColorStop(1, '#1a2742');
      } else {
        bgGrad.addColorStop(0, '#f8fafc');
        bgGrad.addColorStop(1, '#eef4fb');
      }
      ctx.fillStyle = bgGrad;
    } else {
      ctx.fillStyle = isDark ? '#1e293b' : '#f8fafc';
    }
    ctx.fillRect(0, 0, LW, LH);
    ctx.save();
    ctx.strokeStyle = isDark ? 'rgba(148,163,184,0.06)' : 'rgba(100,116,139,0.08)';
    ctx.lineWidth = 1;
    for (var gx = 40; gx < LW; gx += 40) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, LH); ctx.stroke(); }
    for (var gy = 40; gy < LH; gy += 40) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(LW, gy); ctx.stroke(); }
    ctx.restore();

    var o = opts || {};
    var breathPhase = o.breathPhase || 0; // 0..1 cycle
    var pitchHigh = o.pitchHigh || false;
    var vowelShape = o.vowelShape || null; // { tongueX, tongueY, mouthOpen, lipRound }

    // Animation offsets
    var breathOffset = 0;
    var foldOpen = 0.5; // 0=closed, 1=fully open
    var foldWave = 0;
    if (animMode === 'breathing') {
      // 0..0.5 = inhale (diaphragm down, lungs expand)
      // 0.5..1 = exhale (diaphragm up, lungs compress)
      breathOffset = Math.sin(breathPhase * Math.PI * 2) * 8;
      foldOpen = 0.8; // mostly open during breathing
    } else if (animMode === 'phonation') {
      var vibSpeed = pitchHigh ? 0.3 : 0.15;
      foldOpen = 0.1 + Math.abs(Math.sin(animFrame * vibSpeed)) * 0.35;
      foldWave = Math.sin(animFrame * vibSpeed * 0.7) * 2;
    } else if (animMode === 'vowel') {
      foldOpen = 0.3; // slightly open for phonation
    } else {
      foldOpen = 0.5; // neutral resting
    }

    // Region alpha helper
    function regionAlpha(id) {
      if (!activeRegion) return 1.0;
      return id === activeRegion ? 1.0 : 0.3;
    }
    function regionColor(id, baseColor) {
      var a = regionAlpha(id);
      // Parse hex color and apply alpha
      var r = parseInt(baseColor.slice(1, 3), 16);
      var g = parseInt(baseColor.slice(3, 5), 16);
      var b = parseInt(baseColor.slice(5, 7), 16);
      return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')';
    }
    function regionStroke(id, baseColor) {
      var a = regionAlpha(id);
      var r = parseInt(baseColor.slice(1, 3), 16);
      var g = parseInt(baseColor.slice(3, 5), 16);
      var b = parseInt(baseColor.slice(5, 7), 16);
      return 'rgba(' + r + ',' + g + ',' + b + ',' + Math.min(1, a + 0.2) + ')';
    }
    function fillAlpha(id) {
      return regionAlpha(id) * 0.35;
    }
    function regionFill(id, baseColor) {
      var a = fillAlpha(id);
      var r = parseInt(baseColor.slice(1, 3), 16);
      var g = parseInt(baseColor.slice(3, 5), 16);
      var b = parseInt(baseColor.slice(5, 7), 16);
      return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')';
    }

    // === COORDINATE SYSTEM ===
    // Sagittal view: left = front of body, right = back (spine side)
    // We draw: lungs/diaphragm at bottom, trachea going up, larynx, pharynx, mouth/nose at top
    // The tract curves forward from the throat to the mouth

    // ── 1. LUNGS & DIAPHRAGM (bottom) ──
    var lungColor = '#60a5fa';
    var lungScale = animMode === 'breathing' ? (1 + breathOffset * 0.01) : 1;

    ctx.save();
    // Left lung
    ctx.beginPath();
    ctx.moveTo(120, 355 - breathOffset * 0.5);
    ctx.bezierCurveTo(80, 340 - breathOffset, 75, 300 * lungScale, 110, 290);
    ctx.bezierCurveTo(130, 280, 155, 300, 155, 320);
    ctx.bezierCurveTo(155, 340, 140, 355 - breathOffset * 0.5, 120, 355 - breathOffset * 0.5);
    ctx.fillStyle = regionFill('lungs', lungColor);
    ctx.strokeStyle = regionStroke('lungs', lungColor);
    ctx.lineWidth = 1.5;
    ctx.fill();
    ctx.stroke();

    // Right lung
    ctx.beginPath();
    ctx.moveTo(230, 355 - breathOffset * 0.5);
    ctx.bezierCurveTo(250, 340 - breathOffset, 255, 300 * lungScale, 240, 290);
    ctx.bezierCurveTo(220, 280, 195, 300, 195, 320);
    ctx.bezierCurveTo(195, 340, 210, 355 - breathOffset * 0.5, 230, 355 - breathOffset * 0.5);
    ctx.fillStyle = regionFill('lungs', lungColor);
    ctx.strokeStyle = regionStroke('lungs', lungColor);
    ctx.fill();
    ctx.stroke();

    // Diaphragm muscle (curved line below lungs)
    var diaY = 365 + breathOffset;
    ctx.beginPath();
    ctx.moveTo(65, diaY);
    ctx.bezierCurveTo(120, diaY - 15 + breathOffset * 0.5, 230, diaY - 15 + breathOffset * 0.5, 285, diaY);
    ctx.strokeStyle = regionStroke('lungs', lungColor);
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Diaphragm label hash marks
    ctx.setLineDash([3, 3]);
    ctx.lineWidth = 1;
    for (var di = 0; di < 5; di++) {
      var dx = 90 + di * 40;
      ctx.beginPath();
      ctx.moveTo(dx, diaY - 5);
      ctx.lineTo(dx + 8, diaY + 8);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.restore();

    // ── 2. TRACHEA (windpipe) ──
    var tracheaTop = 220;
    var tracheaBottom = 285;
    var tracheaX = 175;
    var tracheaW = 24;

    ctx.fillStyle = regionFill('lungs', lungColor);
    ctx.strokeStyle = regionStroke('lungs', lungColor);
    ctx.lineWidth = 1.5;
    ctx.fillRect(tracheaX - tracheaW / 2, tracheaTop, tracheaW, tracheaBottom - tracheaTop);
    ctx.strokeRect(tracheaX - tracheaW / 2, tracheaTop, tracheaW, tracheaBottom - tracheaTop);

    // Cartilage rings on trachea
    ctx.strokeStyle = regionStroke('lungs', lungColor);
    ctx.lineWidth = 1;
    for (var ri = 0; ri < 6; ri++) {
      var ry = tracheaTop + 8 + ri * 10;
      ctx.beginPath();
      ctx.moveTo(tracheaX - tracheaW / 2 + 2, ry);
      ctx.bezierCurveTo(tracheaX - 4, ry - 3, tracheaX + 4, ry - 3, tracheaX + tracheaW / 2 - 2, ry);
      ctx.stroke();
    }

    // ── 3. LARYNX (voice box) ──
    var larynxColor = '#f472b6';
    var larynxTop = 190;
    var larynxBottom = 222;
    var larynxX = 175;
    var larynxW = 38;

    // Thyroid cartilage (shield shape)
    ctx.beginPath();
    ctx.moveTo(larynxX - larynxW / 2, larynxTop + 5);
    ctx.lineTo(larynxX - larynxW / 2 - 5, larynxTop + 16);
    ctx.lineTo(larynxX - larynxW / 2, larynxBottom);
    ctx.lineTo(larynxX + larynxW / 2, larynxBottom);
    ctx.lineTo(larynxX + larynxW / 2 + 5, larynxTop + 16);
    ctx.lineTo(larynxX + larynxW / 2, larynxTop + 5);
    ctx.closePath();
    ctx.fillStyle = regionFill('larynx', larynxColor);
    ctx.strokeStyle = regionStroke('larynx', larynxColor);
    ctx.lineWidth = 1.5;
    ctx.fill();
    ctx.stroke();

    // Cricoid cartilage (ring below thyroid)
    ctx.beginPath();
    _sgSafeEllipse(ctx, larynxX, larynxBottom + 3, larynxW / 2 - 2, 5, 0, 0, Math.PI * 2);
    ctx.fillStyle = regionFill('larynx', larynxColor);
    ctx.strokeStyle = regionStroke('larynx', larynxColor);
    ctx.fill();
    ctx.stroke();

    // Vocal folds inside larynx
    var foldY = larynxTop + 18;
    var foldGap = foldOpen * 8;
    // Left fold
    ctx.beginPath();
    ctx.moveTo(larynxX - larynxW / 2 + 5, foldY);
    ctx.bezierCurveTo(
      larynxX - 8, foldY - 2 + foldWave,
      larynxX - 4, foldY - 1 + foldWave,
      larynxX - foldGap / 2, foldY
    );
    ctx.lineWidth = 3;
    ctx.strokeStyle = activeRegion === 'larynx'
      ? (isDark ? '#f9a8d4' : '#ec4899')
      : regionStroke('larynx', '#ec4899');
    ctx.stroke();

    // Right fold
    ctx.beginPath();
    ctx.moveTo(larynxX + larynxW / 2 - 5, foldY);
    ctx.bezierCurveTo(
      larynxX + 8, foldY - 2 - foldWave,
      larynxX + 4, foldY - 1 - foldWave,
      larynxX + foldGap / 2, foldY
    );
    ctx.stroke();

    // Arytenoid cartilages (small triangles at back of folds)
    ctx.fillStyle = regionStroke('larynx', larynxColor);
    // Left arytenoid
    ctx.beginPath();
    ctx.moveTo(larynxX + larynxW / 2 - 6, foldY - 4);
    ctx.lineTo(larynxX + larynxW / 2 - 2, foldY + 2);
    ctx.lineTo(larynxX + larynxW / 2 - 10, foldY + 2);
    ctx.closePath();
    ctx.fill();
    // Right arytenoid
    ctx.beginPath();
    ctx.moveTo(larynxX - larynxW / 2 + 6, foldY - 4);
    ctx.lineTo(larynxX - larynxW / 2 + 2, foldY + 2);
    ctx.lineTo(larynxX - larynxW / 2 + 10, foldY + 2);
    ctx.closePath();
    ctx.fill();

    // Phonation & Vowel Shaping: propagating acoustic pressure-wave pulses through pharynx & mouth + radiating lip wavefronts
    if (animMode === 'phonation' || animMode === 'vowel') {
      ctx.save();
      var reducedAnim = _sgIsReducedMotion();
      var anatHC = _sgIsHighContrast(canvas);
      var phaseT = reducedAnim ? 0 : animFrame;
      var waveFreq = pitchHigh ? 0.052 : 0.032;
      var waveAlpha = animMode === 'phonation' ? (0.34 + Math.abs(Math.sin(phaseT * 0.1)) * 0.42) : 0.44;
      var vOpen = vowelShape ? vowelShape.mouthOpen : 0.6;
      var vTongY = vowelShape ? vowelShape.tongueY : 0.6;
      // Resonant pharyngeal (F1) & oral (F2) formant standing-wave glow halos (bypassed in HC)
      if (!anatHC && typeof ctx.createRadialGradient === 'function') {
        var f1Breath = reducedAnim ? 1 : (0.9 + 0.14 * Math.sin(phaseT * (pitchHigh ? 0.22 : 0.13)));
        var f1R = 38 * f1Breath;
        var f1Glow = ctx.createRadialGradient(larynxX, larynxTop - 32, 3, larynxX, larynxTop - 32, f1R);
        f1Glow.addColorStop(0, 'rgba(244,114,182,' + (waveAlpha * 0.56).toFixed(3) + ')');
        f1Glow.addColorStop(0.55, 'rgba(167,139,250,' + (waveAlpha * 0.24).toFixed(3) + ')');
        f1Glow.addColorStop(1, 'rgba(244,114,182,0)');
        ctx.fillStyle = f1Glow;
        ctx.beginPath(); ctx.arc(larynxX, larynxTop - 32, f1R, 0, Math.PI * 2); ctx.fill();

        var f2X = 116 + (vowelShape ? (vowelShape.tongueX - 0.5) * 18 : 0);
        var f2Y = 104 + (vTongY - 0.5) * 8;
        var f2R = (42 + vOpen * 10) * f1Breath;
        var f2Glow = ctx.createRadialGradient(f2X, f2Y, 3, f2X, f2Y, f2R);
        f2Glow.addColorStop(0, 'rgba(56,189,248,' + (waveAlpha * 0.46).toFixed(3) + ')');
        f2Glow.addColorStop(0.55, 'rgba(52,211,153,' + (waveAlpha * 0.18).toFixed(3) + ')');
        f2Glow.addColorStop(1, 'rgba(56,189,248,0)');
        ctx.fillStyle = f2Glow;
        ctx.beginPath(); ctx.arc(f2X, f2Y, f2R, 0, Math.PI * 2); ctx.fill();
      }
      // Subtle acoustic waveguide centerline through pharynx -> oral cavity -> lips
      ctx.lineCap = 'round';
      if (!anatHC) {
        ctx.strokeStyle = 'rgba(125,211,252,' + (waveAlpha * 0.24).toFixed(3) + ')';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(larynxX, foldY - 4);
        ctx.quadraticCurveTo(larynxX, 108, 126, 102 + (1 - vOpen) * 6);
        ctx.lineTo(66, 104 + vOpen * 5);
        ctx.stroke();
      }
      // Traveling acoustic pressure-wave compression pulses propagating from glottis -> pharynx -> oral cavity -> lips
      var pulseCount = 7;
      for (var pwi = 0; pwi < pulseCount; pwi++) {
        var u = reducedAnim ? ((pwi + 0.5) / pulseCount) : (((phaseT * waveFreq) + pwi / pulseCount) % 1);
        // Piecewise quadratic Bezier along vocal tract centerline: u in [0, 0.52] pharynx, [0.52, 1] mouth
        var cxP, cyP, tangAng;
        if (u < 0.52) {
          var tPh = u / 0.52;
          cxP = larynxX - Math.pow(tPh, 2.2) * 14;
          cyP = (foldY - 4) - tPh * (foldY - 110);
          tangAng = -Math.PI / 2 - tPh * 0.55;
        } else {
          var tOr = (u - 0.52) / 0.48;
          var om = 1 - tOr;
          var p0x = larynxX - 14, p0y = 106;
          var p1x = 128, p1y = 98 + (1 - vOpen) * 5;
          var p2x = 66, p2y = 104 + vOpen * 5;
          cxP = om * om * p0x + 2 * om * tOr * p1x + tOr * tOr * p2x;
          cyP = om * om * p0y + 2 * om * tOr * p1y + tOr * tOr * p2y;
          var dxdt = 2 * om * (p1x - p0x) + 2 * tOr * (p2x - p1x);
          var dydt = 2 * om * (p1y - p0y) + 2 * tOr * (p2y - p1y);
          tangAng = Math.atan2(dydt, dxdt);
        }
        var pEnv = Math.sin(u * Math.PI);
        var halfSpan = 8 + (u > 0.5 ? vOpen * 7 : 4) * (0.75 + pEnv * 0.35);
        var pCol = anatHC ? '#00ffff' : (u < 0.48 ? '244,114,182' : (u < 0.78 ? '167,139,250' : '56,189,248'));
        var pAlpha = Math.min(0.92, (0.28 + pEnv * 0.62) * (0.75 + waveAlpha * 0.5));
        ctx.save();
        ctx.translate(cxP, cyP);
        ctx.rotate(tangAng);
        // Curved acoustic compression wavefront perpendicular to propagation direction
        if (!anatHC) {
          ctx.strokeStyle = 'rgba(' + pCol + ',' + (pAlpha * 0.34).toFixed(3) + ')';
          ctx.lineWidth = 4.6;
          ctx.beginPath();
          ctx.moveTo(-2.5, -halfSpan);
          ctx.quadraticCurveTo(3.5, 0, -2.5, halfSpan);
          ctx.stroke();
        }
        ctx.strokeStyle = anatHC ? pCol : ('rgba(' + pCol + ',' + pAlpha.toFixed(3) + ')');
        ctx.lineWidth = 1.75;
        ctx.beginPath();
        ctx.moveTo(-2.5, -halfSpan);
        ctx.quadraticCurveTo(3.5, 0, -2.5, halfSpan);
        ctx.stroke();
        ctx.restore();
      }
      // Multi-layered radiating acoustic wavefront arcs projecting out from the lip aperture
      var lipEmitX = 63;
      var lipEmitY = 104 + vOpen * 6;
      var arcCount = 4;
      for (var arcI = 0; arcI < arcCount; arcI++) {
        var arcProg = reducedAnim ? ((arcI + 0.45) / arcCount) : (((phaseT * waveFreq * 0.85) + arcI / arcCount) % 1);
        var arcR = 12 + arcProg * 52;
        var arcAlpha = Math.pow(1 - arcProg, 1.35) * 0.68;
        var arcSpan = 0.24 + vOpen * 0.10 + arcProg * 0.08;
        if (!anatHC) {
          ctx.strokeStyle = 'rgba(56,189,248,' + (arcAlpha * 0.35).toFixed(3) + ')';
          ctx.lineWidth = 4.5 - arcProg * 2.4;
          ctx.beginPath();
          ctx.arc(lipEmitX, lipEmitY, arcR, Math.PI * (1 - arcSpan), Math.PI * (1 + arcSpan));
          ctx.stroke();
        }
        ctx.strokeStyle = anatHC ? '#00ffff' : (arcI % 2 === 0 ? ('rgba(56,189,248,' + arcAlpha.toFixed(3) + ')') : ('rgba(167,139,250,' + (arcAlpha * 0.88).toFixed(3) + ')'));
        ctx.lineWidth = Math.max(0.85, 2.2 - arcProg * 1.25);
        ctx.beginPath();
        ctx.arc(lipEmitX, lipEmitY, arcR, Math.PI * (1 - arcSpan), Math.PI * (1 + arcSpan));
        ctx.stroke();
      }
      ctx.restore();
    }

    // ── 4. EPIGLOTTIS (leaf flap above larynx) ──
    ctx.beginPath();
    ctx.moveTo(larynxX - 6, larynxTop);
    ctx.bezierCurveTo(larynxX - 10, larynxTop - 12, larynxX - 5, larynxTop - 20, larynxX, larynxTop - 18);
    ctx.bezierCurveTo(larynxX + 5, larynxTop - 20, larynxX + 10, larynxTop - 12, larynxX + 6, larynxTop);
    ctx.fillStyle = regionFill('larynx', '#e879a0');
    ctx.strokeStyle = regionStroke('larynx', '#e879a0');
    ctx.lineWidth = 1.5;
    ctx.fill();
    ctx.stroke();

    // ── 5. PHARYNX (throat tube above larynx) ──
    var pharynxColor = '#a78bfa';
    var pharynxTop = 115;
    var pharynxBottom = larynxTop - 16;
    var pharynxX = 175;
    var pharynxW = 30;

    ctx.beginPath();
    ctx.moveTo(pharynxX - pharynxW / 2, pharynxBottom);
    ctx.bezierCurveTo(
      pharynxX - pharynxW / 2 - 3, (pharynxTop + pharynxBottom) / 2,
      pharynxX - pharynxW / 2 + 2, pharynxTop + 10,
      pharynxX - pharynxW / 2 + 5, pharynxTop
    );
    ctx.lineTo(pharynxX + pharynxW / 2 - 5, pharynxTop);
    ctx.bezierCurveTo(
      pharynxX + pharynxW / 2 - 2, pharynxTop + 10,
      pharynxX + pharynxW / 2 + 3, (pharynxTop + pharynxBottom) / 2,
      pharynxX + pharynxW / 2, pharynxBottom
    );
    ctx.closePath();
    ctx.fillStyle = regionFill('pharynx', pharynxColor);
    ctx.strokeStyle = regionStroke('pharynx', pharynxColor);
    ctx.lineWidth = 1.5;
    ctx.fill();
    ctx.stroke();

    // ── 6. ORAL CAVITY (mouth) ──
    var mouthColor = '#34d399';
    // The oral cavity curves forward from the pharynx top
    var mouthOpen = vowelShape ? vowelShape.mouthOpen : 0.6;
    var lipRound = vowelShape ? vowelShape.lipRound : 0.2;
    var tongueX = vowelShape ? vowelShape.tongueX : 0.5;
    var tongueY = vowelShape ? vowelShape.tongueY : 0.6;

    // Hard palate (roof of mouth) — curved arch from pharynx forward
    var palateStartX = pharynxX - pharynxW / 2 + 5;
    var palateStartY = pharynxTop;
    var palateEndX = 75;
    var palateEndY = 90 + (1 - mouthOpen) * 5;

    ctx.beginPath();
    ctx.moveTo(palateStartX, palateStartY);
    ctx.bezierCurveTo(
      140, 75,
      110, 70,
      palateEndX, palateEndY
    );
    ctx.strokeStyle = regionStroke('mouth', mouthColor);
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Teeth (small rectangles at front)
    var teethX = palateEndX - 2;
    var teethY = palateEndY;
    ctx.fillStyle = regionColor('mouth', isDark ? '#e2e8f0' : '#f1f5f9');
    ctx.strokeStyle = regionStroke('mouth', isDark ? '#cbd5e1' : '#94a3b8');
    ctx.lineWidth = 1;
    // Upper teeth
    ctx.fillRect(teethX - 5, teethY, 8, 6);
    ctx.strokeRect(teethX - 5, teethY, 8, 6);
    // Lower teeth
    var lowerTeethY = teethY + 20 + mouthOpen * 15;
    ctx.fillRect(teethX - 4, lowerTeethY, 7, 5);
    ctx.strokeRect(teethX - 4, lowerTeethY, 7, 5);

    // Lips
    var lipX = teethX - 8;
    var upperLipY = teethY - 2;
    var lowerLipY = lowerTeethY + 5;
    var lipW = lipRound * 4 + 4;

    ctx.beginPath();
    ctx.moveTo(lipX, upperLipY);
    ctx.bezierCurveTo(lipX - lipW, upperLipY - 3, lipX - lipW, upperLipY + 3, lipX, upperLipY + 4);
    ctx.fillStyle = regionFill('mouth', '#fb7185');
    ctx.strokeStyle = regionStroke('mouth', '#fb7185');
    ctx.lineWidth = 2;
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(lipX, lowerLipY);
    ctx.bezierCurveTo(lipX - lipW, lowerLipY - 3, lipX - lipW, lowerLipY + 3, lipX, lowerLipY + 4);
    ctx.fill();
    ctx.stroke();

    // Lower jaw line (floor of mouth)
    ctx.beginPath();
    ctx.moveTo(palateStartX + 10, pharynxTop + 40);
    ctx.bezierCurveTo(
      130, 140 + mouthOpen * 10,
      100, 130 + mouthOpen * 12,
      lipX, lowerLipY
    );
    ctx.strokeStyle = regionStroke('mouth', mouthColor);
    ctx.lineWidth = 2;
    ctx.stroke();

    // Tongue (curved shape inside mouth)
    var tBaseX = palateStartX;
    var tBaseY = pharynxTop + 30;
    // tongueX: 0=back, 1=front; tongueY: 0=high, 1=low
    var tTipX = tBaseX - 60 + (1 - tongueX) * 20;
    var tTipY = tBaseY - 20 + tongueY * 25;
    var tPeakX = tBaseX - 30 - tongueX * 25;
    var tPeakY = tBaseY - 10 + tongueY * 15 - (1 - tongueY) * 18;

    ctx.beginPath();
    ctx.moveTo(tBaseX, tBaseY);
    ctx.bezierCurveTo(
      tBaseX - 15, tBaseY - 5,
      tPeakX + 15, tPeakY + 10,
      tPeakX, tPeakY
    );
    ctx.bezierCurveTo(
      tPeakX - 10, tPeakY - 3,
      tTipX + 10, tTipY + 2,
      tTipX, tTipY
    );
    ctx.bezierCurveTo(
      tTipX - 5, tTipY + 8,
      tTipX + 5, tTipY + 15,
      tBaseX - 30, tBaseY + 10
    );
    ctx.lineTo(tBaseX, tBaseY);
    ctx.fillStyle = regionFill('mouth', '#f87171');
    ctx.strokeStyle = regionStroke('mouth', '#f87171');
    ctx.lineWidth = 1.5;
    ctx.fill();
    ctx.stroke();

    // ── 7. SOFT PALATE (velum) ──
    var velumColor = '#fb923c';
    // Connects at the back of the hard palate, hangs down
    var velumStartX = palateStartX + 2;
    var velumStartY = palateStartY + 2;
    // When lowered, opens nasal passage; when raised, closes it
    var velumDrop = (animMode === 'breathing') ? 8 : 3;

    ctx.beginPath();
    ctx.moveTo(velumStartX, velumStartY);
    ctx.bezierCurveTo(
      velumStartX - 8, velumStartY + 5,
      velumStartX - 12, velumStartY + 12 + velumDrop,
      velumStartX - 8, velumStartY + 18 + velumDrop
    );
    ctx.bezierCurveTo(
      velumStartX - 4, velumStartY + 22 + velumDrop,
      velumStartX + 2, velumStartY + 18 + velumDrop,
      velumStartX + 3, velumStartY + 10
    );
    ctx.fillStyle = regionFill('velum', velumColor);
    ctx.strokeStyle = regionStroke('velum', velumColor);
    ctx.lineWidth = 2;
    ctx.fill();
    ctx.stroke();

    // ── 8. NASAL CAVITY ──
    var nasalColor = '#fbbf24';
    // Above hard palate
    ctx.beginPath();
    ctx.moveTo(palateEndX, palateEndY - 8);
    ctx.bezierCurveTo(
      95, 55,
      130, 45,
      velumStartX, velumStartY - 10
    );
    ctx.lineTo(velumStartX + 5, velumStartY - 25);
    ctx.bezierCurveTo(
      130, 30,
      95, 35,
      palateEndX - 5, palateEndY - 22
    );
    ctx.closePath();
    ctx.fillStyle = regionFill('nasal', nasalColor);
    ctx.strokeStyle = regionStroke('nasal', nasalColor);
    ctx.lineWidth = 1.5;
    ctx.fill();
    ctx.stroke();

    // Turbinates (wavy ridges inside nasal cavity)
    ctx.strokeStyle = regionStroke('nasal', nasalColor);
    ctx.lineWidth = 1;
    for (var ti = 0; ti < 3; ti++) {
      var tx = palateEndX + 15 + ti * 25;
      var ty = 50 + ti * 3;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.bezierCurveTo(tx + 5, ty - 6, tx + 10, ty - 6, tx + 15, ty);
      ctx.stroke();
    }

    // Nostril opening at front
    ctx.beginPath();
    _sgSafeEllipse(ctx, palateEndX - 8, palateEndY - 18, 4, 6, -0.3, 0, Math.PI * 2);
    ctx.fillStyle = regionFill('nasal', nasalColor);
    ctx.strokeStyle = regionStroke('nasal', nasalColor);
    ctx.lineWidth = 1.5;
    ctx.fill();
    ctx.stroke();

    // ── 9. SPINE (reference line on the right) ──
    ctx.save();
    ctx.strokeStyle = isDark ? 'rgba(100,116,139,0.3)' : 'rgba(148,163,184,0.25)';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(220, 50);
    ctx.bezierCurveTo(225, 120, 225, 200, 220, 280);
    ctx.stroke();
    // Vertebrae marks
    ctx.lineWidth = 1;
    ctx.strokeStyle = isDark ? 'rgba(100,116,139,0.4)' : 'rgba(148,163,184,0.3)';
    for (var vi = 0; vi < 12; vi++) {
      var vy = 55 + vi * 20;
      ctx.beginPath();
      ctx.moveTo(216, vy);
      ctx.lineTo(224, vy);
      ctx.stroke();
    }
    ctx.restore();

    // ── AIR FLOW RINGS & LAMINAR DIAPHRAGM PARTICLES (breathing animation) ──
    if (animMode === 'breathing') {
      ctx.save();
      var bReduced = _sgIsReducedMotion();
      var bHC = _sgIsHighContrast(canvas);
      var isInhale = breathPhase < 0.5;
      var flowRgb = isInhale ? '56,189,248' : '244,114,182';
      var flowCoreCol = bHC ? '#00ffff' : (isInhale ? '#bae6fd' : '#fbcfe8');
      // Pre-allocated out-vectors for zero-GC spline sampling
      var _airHead = [0, 0], _airTail = [0, 0];
      // Helper: sample smooth laminar airway spline into out (u = 0 at mouth, u = 1 at diaphragm dome)
      var sampleAirway = function(u, lane, out) {
        var uc = Math.max(0, Math.min(1, u));
        var lat = lane * 5.2;
        if (uc < 0.34) {
          var t1 = uc / 0.34;
          var om1 = 1 - t1;
          // Mouth -> upper pharynx curve
          out[0] = om1 * om1 * 72 + 2 * om1 * t1 * 142 + t1 * t1 * (tracheaX + lat * 0.7);
          out[1] = om1 * om1 * (102 + lat * 0.9) + 2 * om1 * t1 * (106 + lat * 0.8) + t1 * t1 * 158;
          return out;
        }
        if (uc < 0.70) {
          var t2 = (uc - 0.34) / 0.36;
          // Trachea laminar vertical column
          out[0] = tracheaX + lat * (0.7 + t2 * 0.45);
          out[1] = 158 + t2 * 124;
          return out;
        }
        var t3 = (uc - 0.70) / 0.30;
        // Bronchial fan spreading smoothly into left/center/right lung & diaphragm dome
        var spread = lane * (8 + t3 * 34);
        out[0] = tracheaX + spread;
        out[1] = 282 + t3 * (54 + breathOffset * 0.55);
        return out;
      };

      // Smooth concentric breath-support diaphragm pressure rings (static rings under reduced motion)
      if (!bHC && typeof ctx.createRadialGradient === 'function') {
        var lungLum = ctx.createRadialGradient(175, 326 + breathOffset * 0.4, 8, 175, 326 + breathOffset * 0.4, 78);
        lungLum.addColorStop(0, 'rgba(' + flowRgb + ',0.22)');
        lungLum.addColorStop(1, 'rgba(' + flowRgb + ',0)');
        ctx.fillStyle = lungLum;
        ctx.beginPath();
        _sgSafeEllipse(ctx, 175, 326 + breathOffset * 0.4, 78, 36, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      for (var ringI = 0; ringI < 3; ringI++) {
        var ringP = bReduced ? ((ringI + 0.5) / 3) : ((breathPhase * 2 + ringI / 3) % 1);
        var ringScale = isInhale ? (0.42 + ringP * 0.82) : (1.24 - ringP * 0.82);
        var ringAlpha = Math.sin(ringP * Math.PI) * (bHC ? 0.65 : 0.36);
        ctx.strokeStyle = bHC ? '#00ffff' : ('rgba(' + flowRgb + ',' + ringAlpha.toFixed(3) + ')');
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        _sgSafeEllipse(ctx, 175, 326 + breathOffset * 0.4, 72 * ringScale, 32 * ringScale, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 3-lane laminar airway streamline guides
      ctx.lineCap = 'round';
      for (var ln = -1; ln <= 1; ln++) {
        ctx.strokeStyle = bHC ? '#ffff00' : ('rgba(' + flowRgb + ',' + (ln === 0 ? '0.28' : '0.16') + ')');
        ctx.lineWidth = ln === 0 ? 4.2 : 1.6;
        ctx.beginPath();
        for (var ls = 0; ls <= 16; ls++) {
          var lp = sampleAirway(ls / 16, ln, _airHead);
          if (ls === 0) ctx.moveTo(lp[0], lp[1]);
          else ctx.lineTo(lp[0], lp[1]);
        }
        ctx.stroke();
      }

      // Pre-allocated zero-GC smooth laminar airflow particles with velocity comet tails
      var flowCycle = bReduced ? 0.25 : (breathPhase * 2);
      for (var pi = 0; pi < _sgBreathSeeds.length; pi++) {
        var seed = _sgBreathSeeds[pi];
        var pPhase = (flowCycle + seed.phaseOffset) % 1;
        var uPos = isInhale ? pPhase : (1 - pPhase);
        var uTail = isInhale ? Math.max(0, uPos - 0.055) : Math.min(1, uPos + 0.055);
        var headPt = sampleAirway(uPos, seed.lane, _airHead);
        var tailPt = sampleAirway(uTail, seed.lane, _airTail);
        var pEnv = Math.sin(pPhase * Math.PI);
        var pAlpha = (0.30 + pEnv * 0.64);
        var pSize = (1.9 + pEnv * 1.6) * seed.sizeBias;

        // Tapered laminar streamline tail aligned to exact airway tangent
        if (!bReduced) {
          ctx.strokeStyle = bHC ? '#00ffff' : ('rgba(' + flowRgb + ',' + (pAlpha * 0.52).toFixed(3) + ')');
          ctx.lineWidth = pSize * 1.05;
          ctx.beginPath();
          ctx.moveTo(tailPt[0], tailPt[1]);
          ctx.lineTo(headPt[0], headPt[1]);
          ctx.stroke();
        }
        if (!bHC) {
          ctx.fillStyle = 'rgba(' + flowRgb + ',' + (pAlpha * 0.26).toFixed(3) + ')';
          ctx.beginPath();
          ctx.arc(headPt[0], headPt[1], pSize * 2.1, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = bHC ? flowCoreCol : ('rgba(' + flowRgb + ',' + pAlpha.toFixed(3) + ')');
        ctx.beginPath();
        ctx.arc(headPt[0], headPt[1], pSize, 0, Math.PI * 2);
        ctx.fill();
        if (!bHC) {
          ctx.fillStyle = 'rgba(255,255,255,' + (pAlpha * 0.65).toFixed(3) + ')';
          ctx.beginPath();
          ctx.arc(headPt[0], headPt[1], pSize * 0.42, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // INHALE / EXHALE label
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = isInhale
        ? (isDark ? '#93c5fd' : '#3b82f6')
        : (isDark ? '#fca5a5' : '#ef4444');
      ctx.fillText(isInhale ? 'INHALE' : 'EXHALE', 340, 360);

      // Arrow
      ctx.beginPath();
      if (isInhale) {
        ctx.moveTo(340, 370);
        ctx.lineTo(340, 385);
        ctx.moveTo(335, 380);
        ctx.lineTo(340, 385);
        ctx.lineTo(345, 380);
      } else {
        ctx.moveTo(340, 385);
        ctx.lineTo(340, 370);
        ctx.moveTo(335, 375);
        ctx.lineTo(340, 370);
        ctx.lineTo(345, 375);
      }
      ctx.stroke();

      ctx.restore();
    }

    // ── LABELS WITH LEADER LINES ──
    ctx.save();
    var labelFont = '10px sans-serif';
    var labelBold = 'bold 10px sans-serif';
    ctx.textAlign = 'left';

    var labels = [
      { id: 'nasal', text: 'Nasal Cavity', x: 270, y: 45, anchorX: 140, anchorY: 50 },
      { id: 'velum', text: 'Soft Palate', x: 270, y: 110, anchorX: velumStartX - 5, anchorY: velumStartY + 12 },
      { id: 'mouth', text: 'Oral Cavity', x: 10, y: 130, anchorX: 110, anchorY: 115 },
      { id: 'pharynx', text: 'Pharynx', x: 270, y: 155, anchorX: pharynxX + pharynxW / 2 + 3, anchorY: (pharynxTop + pharynxBottom) / 2 },
      { id: 'larynx', text: 'Larynx', x: 270, y: 200, anchorX: larynxX + larynxW / 2 + 3, anchorY: (larynxTop + larynxBottom) / 2 },
      { id: 'larynx', text: 'Vocal Folds', x: 270, y: 215, anchorX: larynxX + larynxW / 2 + 3, anchorY: foldY },
      { id: 'lungs', text: 'Trachea', x: 270, y: 260, anchorX: tracheaX + tracheaW / 2 + 3, anchorY: (tracheaTop + tracheaBottom) / 2 },
      { id: 'lungs', text: 'Lungs', x: 270, y: 320, anchorX: 240, anchorY: 320 },
      { id: 'lungs', text: 'Diaphragm', x: 270, y: 375, anchorX: 260, anchorY: diaY }
    ];

    labels.forEach(function(lbl) {
      var a = regionAlpha(lbl.id);
      var region = ANATOMY_REGIONS.find(function(r) { return r.id === lbl.id; });
      var color = region ? region.color: 'var(--allo-stem-text-soft, #94a3b8)';

      // Leader line
      ctx.beginPath();
      ctx.moveTo(lbl.anchorX, lbl.anchorY);
      ctx.lineTo(lbl.x - 2, lbl.y - 3);
      ctx.strokeStyle = isDark
        ? 'rgba(148,163,184,' + (a * 0.4) + ')'
        : 'rgba(100,116,139,' + (a * 0.35) + ')';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Small dot at anchor
      ctx.beginPath();
      ctx.arc(lbl.anchorX, lbl.anchorY, 2, 0, Math.PI * 2);
      ctx.fillStyle = regionColor(lbl.id, color);
      ctx.fill();

      // Label text
      if (activeRegion === lbl.id) {
        ctx.font = labelBold;
        ctx.fillStyle = isDark ? '#f1f5f9' : '#0f172a';
      } else {
        ctx.font = labelFont;
        ctx.fillStyle = isDark
          ? 'rgba(203,213,225,' + a + ')'
          : 'rgba(51,65,85,' + a + ')';
      }
      ctx.fillText(lbl.text, lbl.x, lbl.y);
    });
    ctx.restore();

    // ── TITLE ──
    ctx.font = 'bold 12px sans-serif';
    ctx.fillStyle = isDark ? '#e2e8f0' : '#1e293b';
    ctx.textAlign = 'center';
    ctx.fillText((opts && opts.title) || 'Sagittal Cross-Section of the Vocal Tract', LW / 2, 18);
  }

  // ═══════════════════════════════════════════
  // Tool Registration
  // ═══════════════════════════════════════════

  // ═══════════════════════════════════════════
  // Voice studio + trainers (shared with the website project where they were built).
  // Generated from that project's src/lib by a converter that
  // wraps each module in its own scope; change the site modules and regenerate, not this copy.
  // ═══════════════════════════════════════════
  var VS = (function () {
    'use strict';
  var mod_transcribe = (function () {
    // Sing it, see it written: one voice's pitch frames -> notes -> notes on a beat grid -> MusicXML.
    // Framework-free (AlloFlow-portable). Times are in seconds; quantized positions and lengths are in
    // sixteenth notes ("16ths"). Works for one voice singing one note at a time.
    
    const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
    const LETTER_PC = [0, 2, 4, 5, 7, 9, 11];
    const SHARP_ORDER = [3, 0, 4, 1, 5, 2, 6]; // F C G D A E B
    const FLAT_ORDER = [6, 2, 5, 1, 4, 0, 3]; // B E A D G C F
    const mod = (n, m) => ((n % m) + m) % m;
    const median = (a) => {
      if (!a.length) return NaN;
      const s = [...a].sort((x, y) => x - y);
      const h = s.length >> 1;
      return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2;
    };
    const keyAlter = (letter, fifths) =>
      fifths > 0 && SHARP_ORDER.indexOf(letter) < fifths ? 1 : fifths < 0 && FLAT_ORDER.indexOf(letter) < -fifths ? -1 : 0;
    const accName = (a) => (a > 0 ? '♯'.repeat(a) : '♭'.repeat(-a));
    
    const METERS = {
      '4/4': { num: 4, den: 4, bar: 16, beat: 4 },
      '3/4': { num: 3, den: 4, bar: 12, beat: 4 },
      '2/4': { num: 2, den: 4, bar: 8, beat: 4 },
      '6/8': { num: 6, den: 8, bar: 12, beat: 6 }, // two dotted-quarter beats
    };
    
    // ---- 1. Frames -> notes ----------------------------------------------------------
    
    /**
     * Split a pitch track into sung notes.
     * frames: [{ t, midi (null when unvoiced), loud (0..1, optional) }] in time order, ~40 per second.
     * Returns [{ start, end, pitch }] with pitch the note's median (fractional MIDI).
     * Options: minNote (s) drops blips; gap (s) of silence ends a note; jump (semitones) a held change of
     * pitch this big starts a new note; repeats: a dip in loudness inside a steady pitch also starts one
     * (a repeated note sung on one breath). Loudness is the analyzer's (dB-linear: 1 = 45 dB), so dip
     * (0.12, about 5 dB) is a difference, not a ratio.
     */
    function segmentNotes(frames, { minNote = 0.09, gap = 0.045, jump = 0.7, hold = 0.07, repeats = true, dipBy = 0.12 } = {}) {
      const step = frames.length > 1 ? Math.max(0.005, median(frames.slice(1, 60).map((f, i) => f.t - frames[i].t))) : 0.025;
      // Vibrato-averaged pitch (about 175 ms): a wide vibrato shouldn't look like a change of note. The window stops at
      // a silence, so fast notes with a breath between them don't blur into a pitch in between (69, gap, 67 read as 68).
      const voicedAt = (g) => g && g.midi !== null && g.midi !== undefined;
      const smooth = frames.map((f, i) => {
        if (!voicedAt(f)) return null;
        const near = [f.midi];
        for (const dir of [-1, 1]) {
          for (let k = i + dir; Math.abs(k - i) <= 3; k += dir) {
            const g = frames[k];
            if (!voicedAt(g) || Math.abs(g.t - f.t) > 3.5 * step) break;
            near.push(g.midi);
          }
        }
        return near.reduce((a, b) => a + b, 0) / near.length;
      });
      const notes = [];
      let cur = null; // { idx: [frame indices] }
      let lastVoiced = -Infinity;
      let dev = null; // frames that have moved away from the current note
      let peak = 0;
      let dip = null; // loudness valley inside the current note: { i, loud }
      const close = (endIdx) => {
        if (!cur) return;
        const idx = cur.idx.filter((i) => i < endIdx);
        cur = null;
        if (!idx.length) return;
        const start = frames[idx[0]].t;
        const end = frames[idx[idx.length - 1]].t + step;
        if (end - start < minNote) return;
        // The note's pitch: the middle of it (skip the scoop in and the fall-off at the end).
        const a = Math.floor(idx.length * 0.15);
        const b = Math.max(a + 1, Math.ceil(idx.length * 0.9));
        notes.push({ start, end, pitch: median(idx.slice(a, b).map((i) => frames[i].midi)) });
      };
      const open = (idx) => {
        cur = { idx: [...idx] };
        let maxLoud = 0;
        for (let k = 0; k < idx.length; k++) {
          const v = frames[idx[k]].loud ?? 0;
          if (v > maxLoud) maxLoud = v;
        }
        peak = maxLoud;
        dip = null;
        dev = null;
      };
      for (let i = 0; i < frames.length; i++) {
        const f = frames[i];
        const voiced = smooth[i] !== null;
        if (!voiced) {
          if (cur && f.t - lastVoiced >= gap - 1e-6) close(Infinity); // (frame times are sums of floats)
          continue;
        }
        lastVoiced = f.t;
        if (!cur) {
          open([i]);
          continue;
        }
        const ref = median(cur.idx.slice(-12).map((k) => smooth[k]));
        if (Math.abs(smooth[i] - ref) > jump) {
          dev = dev ?? [];
          dev.push(i);
          const devPitch = median(dev.map((k) => smooth[k]));
          const steady = dev.every((k) => Math.abs(smooth[k] - devPitch) <= jump);
          if (!steady) dev = [i];
          else if (frames[i].t - frames[dev[0]].t + step >= hold) {
            const moved = dev;
            close(moved[0]);
            open(moved);
          }
          continue;
        }
        if (dev) {
          cur.idx.push(...dev); // a wobble that came back: part of the same note
          dev = null;
        }
        cur.idx.push(i);
        // Re-sung note on the same pitch: loudness falls well below the note's peak, then comes back.
        if (repeats && f.loud !== undefined) {
          if (f.loud > peak) peak = f.loud;
          if (dip && f.t - frames[dip.i].t > 0.4) dip = null; // a slow swell, not a new note
          if (f.loud < peak - dipBy && (!dip || f.loud < dip.loud)) dip = { i, loud: f.loud };
          if (dip && f.loud > Math.max(dip.loud + dipBy, peak - 0.06) && f.t - frames[dip.i].t >= 0.025) {
            // Only when the part before the dip is a note in its own right (not the onset of this one).
            if (frames[dip.i].t - frames[cur.idx[0]].t >= minNote) {
              const after = cur.idx.filter((k) => k > dip.i);
              close(dip.i);
              open(after);
            } else dip = null;
          }
        }
      }
      close(Infinity);
      return notes;
    }
    
    /**
     * Ways of singing, for segmentNotes: what counts as a new note. "Balanced" is the default (it already copes
     * with a wide vibrato: +-1.3 semitones tested); the others trade one kind of mistake for another (splitting a
     * held note vs. joining two notes). Tested in scratchpad styles_test.mjs: each fixes a case Balanced gets wrong.
     */
    const STYLES = {
      balanced: { label: 'Balanced (most singing, vibrato too)', opts: {} },
      // Short, detached notes: a brief stop or a small dip in loudness starts a new note.
      clear: { label: 'Clear, separate notes', opts: { gap: 0.025, jump: 0.6, hold: 0.055, dipBy: 0.09 } },
      // Slurred lines: a breathy dropout or a swell inside a note doesn't split it.
      legato: { label: 'Smooth and connected', opts: { gap: 0.11, jump: 0.75, hold: 0.09, dipBy: 0.2 } },
    };
    
    /** The singer's overall tuning, in semitones (-0.5..0.5): a choir sings sharp, a tired voice flat. */
    function tuningOffset(notes) {
      if (!notes.length) return 0;
      const offs = notes.map((n) => n.pitch - Math.round(n.pitch));
      // Circular mean, so +0.45 and -0.45 average to 0.5, not 0.
      const s = offs.reduce((a, o) => a + Math.sin(o * 2 * Math.PI), 0);
      const c = offs.reduce((a, o) => a + Math.cos(o * 2 * Math.PI), 0);
      return Math.atan2(s, c) / (2 * Math.PI);
    }
    
    // ---- 2. Tempo -------------------------------------------------------------------
    
    /**
     * A tempo (beats per minute) that puts the note starts on an eighth-note grid, for singing done without
     * a click. Prefers moderate tempos: halving or doubling always fits a grid, so it's nudged toward 60-120.
     */
    function estimateTempo(notes, { lo = 50, hi = 160 } = {}) {
      if (notes.length < 3) return { bpm: 90, beat0: notes[0]?.start ?? 0 };
      const t0 = notes[0].start;
      const onsets = notes.map((n) => n.start - t0);
      let best = { score: Infinity, bpm: 90 };
      for (let bpm = lo; bpm <= hi; bpm += 0.5) {
        const g = 60 / bpm / 2;
        let err = 0;
        for (const o of onsets) {
          const d = o / g - Math.round(o / g);
          err += d * d;
        }
        const score = err / onsets.length + 0.04 * Math.abs(Math.log2(bpm / 88));
        if (score < best.score) best = { score, bpm };
      }
      return { bpm: Math.round(best.bpm), beat0: t0 };
    }
    
    // ---- 3. Notes -> a beat grid -------------------------------------------------------
    
    /**
     * Snap notes to a grid. bpm counts the meter's beat (a dotted quarter in 6/8); beat0 is the time of
     * the first downbeat; grid is the smallest step in 16ths (4 = quarter, 2 = eighth, 1 = sixteenth).
     * restMin (s): a silence at least this long before the next note is written as a rest.
     * Returns events [{ pos, len, midi }] in 16ths, in order, without overlaps. A note with `chord` (other pitches struck
     * with it, e.g. from the piano) keeps them: the event's midi is the tune, chord the notes under it.
     */
    function quantize(notes, { bpm, beat0, meter = '4/4', grid = 2, offset = 0, restMin } = {}) {
      const M = METERS[meter] || METERS['4/4'];
      const unit = 60 / bpm / M.beat; // seconds per 16th
      const snap = (t) => Math.max(0, Math.round((t - beat0) / unit / grid) * grid);
      const restAfter = restMin ?? Math.max(0.12, unit * grid * 0.6);
      const raw = notes
        .map((n) => ({ pos: snap(n.start), end: snap(n.end), midi: Math.round(n.pitch - offset), chord: n.chord, dur: n.end - n.start, start: n.start, stop: n.end }))
        .sort((a, b) => a.pos - b.pos || b.dur - a.dur);
      // Two notes on one grid point: keep the longer one.
      const kept = [];
      for (const n of raw) {
        const prev = kept[kept.length - 1];
        if (prev && prev.pos === n.pos) {
          if (n.dur > prev.dur) kept[kept.length - 1] = n;
          continue;
        }
        kept.push(n);
      }
      return kept.map((n, i) => {
        const next = kept[i + 1];
        let len = Math.max(grid, n.end - n.pos);
        if (next) {
          const legato = next.start - n.stop < restAfter;
          len = legato ? next.pos - n.pos : Math.min(len, next.pos - n.pos);
        }
        const ev = { pos: n.pos, len: Math.max(grid, len), midi: n.midi };
        if (n.chord?.length) ev.chord = n.chord.map((c) => Math.round(c - offset));
        return ev;
      });
    }
    
    // ---- 4. Key, clef and spelling ------------------------------------------------------
    
    // Krumhansl-Kessler key profiles.
    const MAJ = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88];
    const MIN = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];
    const pcFifths = (pc) => {
      const f = mod(pc * 7, 12);
      return f > 6 ? f - 12 : f;
    };
    
    /** The likeliest key for these notes (weighted by length): { fifths, minor, name }. */
    function detectKey(events) {
      const w = new Array(12).fill(0);
      for (const e of events) w[mod(e.midi, 12)] += e.len;
      // A little extra weight for the last note (melodies usually end on the tonic).
      const last = events[events.length - 1];
      if (last) w[mod(last.midi, 12)] += last.len * 0.5;
      const corr = (prof, tonic) => {
        const xs = w;
        const ys = xs.map((_, pc) => prof[mod(pc - tonic, 12)]);
        const mx = xs.reduce((a, b) => a + b, 0) / 12;
        const my = ys.reduce((a, b) => a + b, 0) / 12;
        let num = 0;
        let dx = 0;
        let dy = 0;
        for (let k = 0; k < 12; k++) {
          num += (xs[k] - mx) * (ys[k] - my);
          dx += (xs[k] - mx) ** 2;
          dy += (ys[k] - my) ** 2;
        }
        return dx && dy ? num / Math.sqrt(dx * dy) : 0;
      };
      let best = { r: -Infinity, fifths: 0, minor: false };
      for (let tonic = 0; tonic < 12; tonic++) {
        const rM = corr(MAJ, tonic);
        if (rM > best.r) best = { r: rM, fifths: pcFifths(tonic), minor: false };
        const rm = corr(MIN, tonic);
        if (rm > best.r) best = { r: rm, fifths: pcFifths(tonic + 3), minor: true };
      }
      return { fifths: best.fifths, minor: best.minor, name: keyName(best.fifths, best.minor) };
    }
    
    function keyName(fifths, minor) {
      const letter = mod(4 * fifths + (minor ? 5 : 0), 7);
      return `${LETTERS[letter]}${accName(keyAlter(letter, fifths))} ${minor ? 'minor' : 'major'}`;
    }
    
    /** Every key for a menu: [{ fifths, minor, name }]. */
    const KEYS = [false, true].flatMap((minor) => [0, 1, 2, 3, 4, 5, 6, -1, -2, -3, -4, -5, -6].map((fifths) => ({ fifths, minor, name: keyName(fifths, minor) })));
    
    /** The clef that suits a melody: treble, treble8 (tenor: an octave lower than written) or bass. */
    function chooseClef(events) {
      const m = median(events.map((e) => e.midi));
      return m >= 59 ? 'treble' : m >= 50 ? 'treble8' : 'bass';
    }
    
    /** How a MIDI note is written in a key: { letter (0-6), alter, octave }. */
    function spell(midi, { fifths = 0, minor = false } = {}) {
      const pc = mod(midi, 12);
      const pick = (letter, alter) => {
        const octave = Math.round((midi - alter - LETTER_PC[letter]) / 12) - 1;
        return { letter, alter, octave };
      };
      for (let L = 0; L < 7; L++) if (mod(LETTER_PC[L] + keyAlter(L, fifths), 12) === pc) return pick(L, keyAlter(L, fifths));
      // Not in the key: a plain letter if there is one (E natural in F minor, F natural in G major);
      // otherwise sharp keys (and minor keys' raised notes) use a sharp, flat keys a flat.
      for (let L = 0; L < 7; L++) if (LETTER_PC[L] === pc) return pick(L, 0);
      const preferSharp = fifths > 0 || (fifths === 0 && !minor) ? true : minor ? fifths >= -2 : false;
      for (const a of preferSharp ? [1, -1] : [-1, 1]) {
        for (let L = 0; L < 7; L++) if (mod(LETTER_PC[L] + a, 12) === pc) return pick(L, a);
      }
      return pick(0, pc);
    }
    
    const spelledName = (midi, key) => {
      const s = spell(midi, key);
      return `${LETTERS[s.letter]}${accName(s.alter)}${s.octave}`;
    };
    
    // ---- 5. MusicXML ------------------------------------------------------------------
    
    const VALUES = [
      [16, 'whole', 0],
      [12, 'half', 1],
      [8, 'half', 0],
      [6, 'quarter', 1],
      [4, 'quarter', 0],
      [3, 'eighth', 1],
      [2, 'eighth', 0],
      [1, '16th', 0],
    ];
    
    // Split a length into written values, without crossing the beat where that keeps it readable.
    function pieces(start, len, beat) {
      const out = [];
      let at = start;
      let left = len;
      while (left > 0) {
        const hit = VALUES.find(([d]) => d <= left);
        if (!hit) break;
        let v = hit[0];
        // Off the beat, don't let a note swallow the next beat unless it ends exactly on one.
        const toBeat = beat - (at % beat);
        if (at % beat !== 0 && v > toBeat && toBeat < left) {
          const beatHit = VALUES.find(([d]) => d <= toBeat);
          if (beatHit) v = beatHit[0];
        }
        out.push(v);
        at += v;
        left -= v;
      }
      return out;
    }
    
    const esc = (s) => String(s).replace(/[<>&"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' })[c]);
    
    /** Events -> a MusicXML document: one staff, ties across bar lines, rests in the gaps. */
    function eventsToMusicXML(events, { key = { fifths: 0, minor: false }, meter = '4/4', clef = 'treble', bpm = 90, title = 'My melody' } = {}) {
      const M = METERS[meter] || METERS['4/4'];
      const end = Math.max(M.bar, ...events.map((e) => e.pos + e.len));
      const bars = Math.ceil(end / M.bar);
      // Segments per bar: notes cut at bar lines (tied), rests filling the gaps.
      const segs = Array.from({ length: bars }, () => []);
      let at = 0;
      const put = (pos, len, midi, tieIn, chord = []) => {
        while (len > 0) {
          const b = Math.floor(pos / M.bar);
          const room = (b + 1) * M.bar - pos;
          const l = Math.min(len, room);
          segs[b].push({ pos, len: l, midi, chord, tieIn, tieOut: l < len });
          tieIn = true;
          pos += l;
          len -= l;
        }
      };
      for (const e of events) {
        if (e.pos > at) put(at, e.pos - at, null, false);
        put(e.pos, e.len, e.midi, false, e.chord || []);
        at = e.pos + e.len;
      }
      if (at < bars * M.bar) put(at, bars * M.bar - at, null, false);
      const clefXml =
        clef === 'bass'
          ? '<clef><sign>F</sign><line>4</line></clef>'
          : clef === 'treble8'
            ? '<clef><sign>G</sign><line>2</line><clef-octave-change>-1</clef-octave-change></clef>'
            : '<clef><sign>G</sign><line>2</line></clef>';
      const quarterBpm = M.beat === 6 ? bpm * 1.5 : bpm;
      const measures = segs.map((bar, i) => {
        const attrs =
          i === 0
            ? `<attributes><divisions>4</divisions><key><fifths>${key.fifths}</fifths><mode>${key.minor ? 'minor' : 'major'}</mode></key><time><beats>${M.num}</beats><beat-type>${M.den}</beat-type></time>${clefXml}</attributes>` +
              `<direction placement="above"><direction-type><metronome><beat-unit>quarter</beat-unit>${M.beat === 6 ? '<beat-unit-dot/>' : ''}<per-minute>${Math.round(bpm)}</per-minute></metronome></direction-type><sound tempo="${Math.round(quarterBpm * 100) / 100}"/></direction>`
            : '';
        const state = new Map(); // accidentals carry through the bar
        let body = '';
        if (bar.length === 1 && bar[0].midi === null && bar[0].len === M.bar) {
          body = `<note><rest measure="yes"/><duration>${M.bar}</duration><voice>1</voice></note>`;
        } else {
          for (const s of bar) {
            const parts = pieces(s.pos % M.bar, s.len, M.beat);
            parts.forEach((d, k) => {
              const [, type, dots] = VALUES.find(([v]) => v === d);
              const dot = dots ? '<dot/>' : '';
              if (s.midi === null) {
                body += `<note><rest/><duration>${d}</duration><voice>1</voice><type>${type}</type>${dot}</note>`;
                return;
              }
              const tin = k > 0 || s.tieIn;
              const tout = k < parts.length - 1 || s.tieOut;
              [s.midi, ...s.chord].forEach((m, ci) => {
                const sp = spell(m, key);
                const id = `${sp.letter}${sp.octave}`;
                const current = state.has(id) ? state.get(id) : keyAlter(sp.letter, key.fifths);
                let acc = '';
                if (sp.alter !== current && !tin) {
                  acc = `<accidental>${{ 2: 'double-sharp', 1: 'sharp', 0: 'natural', '-1': 'flat', '-2': 'flat-flat' }[sp.alter]}</accidental>`;
                }
                state.set(id, sp.alter);
                const ties = `${tin ? '<tie type="stop"/>' : ''}${tout ? '<tie type="start"/>' : ''}`;
                const tied = tin || tout ? `<notations>${tin ? '<tied type="stop"/>' : ''}${tout ? '<tied type="start"/>' : ''}</notations>` : '';
                const alter = sp.alter ? `<alter>${sp.alter}</alter>` : '';
                body += `<note>${ci ? '<chord/>' : ''}<pitch><step>${LETTERS[sp.letter]}</step>${alter}<octave>${sp.octave}</octave></pitch><duration>${d}</duration>${ties}<voice>1</voice><type>${type}</type>${dot}${acc}${tied}</note>`;
              });
            });
          }
        }
        const endBar = i === bars - 1 ? '<barline location="right"><bar-style>light-heavy</bar-style></barline>' : '';
        return `<measure number="${i + 1}">${attrs}${body}${endBar}</measure>`;
      });
      return (
        '<?xml version="1.0" encoding="UTF-8"?>\n' +
        '<!DOCTYPE score-partwise PUBLIC "-//Recordare//DTD MusicXML 4.0 Partwise//EN" "http://www.musicxml.org/dtds/partwise.dtd">\n' +
        `<score-partwise version="4.0"><work><work-title>${esc(title)}</work-title></work>` +
        '<identification><encoding><software>AlloFlow Singing Lab</software></encoding></identification>' +
        '<part-list><score-part id="P1"><part-name>Voice</part-name></score-part></part-list>' +
        `<part id="P1">${measures.join('')}</part></score-partwise>\n`
      );
    }
    
    // ---- 6. Editing (each returns a new list; positions after an edit move with it) ----------
    
    const clone = (ev) => ev.map((e) => (e.chord ? { ...e, chord: [...e.chord] } : { ...e }));
    const clamp = (m) => Math.max(21, Math.min(108, m));
    const shiftFrom = (ev, i, by) => ev.forEach((e, k) => k >= i && (e.pos += by));
    
    const edit = {
      /** Raise or lower a note by semitones. */
      pitch(ev, i, semis) {
        const out = clone(ev);
        const by = clamp(out[i].midi + semis) - out[i].midi; // a chord moves with its top note
        out[i].midi += by;
        if (out[i].chord) out[i].chord = out[i].chord.map((m) => clamp(m + by));
        return out;
      },
      /** Keep only the top note of a chord. */
      unchord(ev, i) {
        if (!ev[i]?.chord) return ev;
        const out = clone(ev);
        delete out[i].chord;
        return out;
      },
      /** Make a note longer or shorter by `by` 16ths; everything after it moves along. */
      length(ev, i, by, min = 1) {
        const out = clone(ev);
        const len = Math.max(min, out[i].len + by);
        shiftFrom(out, i + 1, len - out[i].len);
        out[i].len = len;
        return out;
      },
      /** Remove a note and close up the time it took. */
      remove(ev, i) {
        const out = clone(ev);
        const [gone] = out.splice(i, 1);
        const next = out[i];
        // Close up this note and any rest before the next note.
        if (next) shiftFrom(out, i, -(next.pos - gone.pos));
        return out;
      },
      /** Turn a note into a rest of the same length. */
      toRest(ev, i) {
        const out = clone(ev);
        out.splice(i, 1);
        return out;
      },
      /** Join a note with the next one (a held note that was heard as two). */
      merge(ev, i) {
        if (i >= ev.length - 1) return ev;
        const out = clone(ev);
        out[i].len = out[i + 1].pos + out[i + 1].len - out[i].pos;
        out.splice(i + 1, 1);
        return out;
      },
      /** Split a note into two of (about) half the length each. */
      split(ev, i, grid = 1) {
        const out = clone(ev);
        const n = out[i];
        if (n.len < 2 * grid) return ev;
        const first = Math.max(grid, Math.round(n.len / 2 / grid) * grid);
        out.splice(i + 1, 0, { pos: n.pos + first, len: n.len - first, midi: n.midi, ...(n.chord && { chord: [...(n.chord || [])] }) });
        n.len = first;
        return out;
      },
      /** Add a note of the same pitch right after this one; the rest move along. */
      addAfter(ev, i, len) {
        const out = clone(ev);
        const n = out[i];
        const l = len ?? n.len;
        shiftFrom(out, i + 1, l);
        out.splice(i + 1, 0, { pos: n.pos + n.len, len: l, midi: n.midi });
        return out;
      },
      /** Add (by > 0) or take away (by < 0) rest before a note; everything from it on moves. */
      restBefore(ev, i, by) {
        const out = clone(ev);
        const prevEnd = i > 0 ? out[i - 1].pos + out[i - 1].len : 0;
        const room = out[i].pos - prevEnd;
        shiftFrom(out, i, Math.max(-room, by));
        return out;
      },
    };

    return { LETTERS, keyAlter, METERS, segmentNotes, STYLES, tuningOffset, estimateTempo, quantize, detectKey, keyName, KEYS, chooseClef, spell, spelledName, VALUES, pieces, eventsToMusicXML, edit };
  })();
  var mod_score_player = (function () {
    // Score player: renders a MusicXML (.musicxml or compressed .mxl) score with
    // OpenSheetMusicDisplay and plays the voice line and piano with the Web Audio API.
    //
    // Self-contained on purpose: no framework and no imports. The caller passes in the
    // OpenSheetMusicDisplay module, so the same file can run on the website and inside
    // AlloFlow (Singing Lab / Open Groove).
    //
    //   const player = new ScorePlayer({ OSMD, container, onChange });
    //   await player.load(binaryStringOrXml);
    //   player.play(); player.setTempo(0.8); player.setTranspose(-2); player.setLoop(5, 8);
    //   player.setClick(true); player.play({ countIn: true });   // metronome + one bar of count-in
    
    const VOICE_NAME = /voice|voix|voce|singstimme|stimme|soprano|mezzo|alto|tenor|bariton|bass|sopran|canto|gesang/i;
    // Some editions put the words on the piano or a string part as well; those still aren't sung parts.
    // Also never voices though they contain "bass": contrabass/Contrabbassi, bassoon, basso continuo.
    const INSTRUMENT_NAME = /piano|klavier|organ|orgel|viol|cello|flute|flöte|clarinet|oboe|horn|trumpet|guitar|gitarre|harp|harfe|recorder|contrab|kontrab|double ?bass|bassoon|fagott|continuo|cembalo|harpsichord/i;
    const LOOKAHEAD = 0.15; // seconds of audio scheduled ahead of the play head
    const TICK_MS = 25;
    
    const midiToFreq = (midi) => 440 * Math.pow(2, (midi - 69) / 12);
    
    /** The practice sounds a visitor can choose for the melody guide, starting notes and trainers. */
    const SOUNDS = { piano: 'Piano', voice: 'Soft voice (“oo”)', strings: 'Strings', flute: 'Flute' };
    
    // Half a second of white noise per audio context, for the piano's hammer and the flute's breath.
    function noiseBuffer(ctx) {
      if (!ctx.__practiceNoise) {
        const len = Math.round(ctx.sampleRate * 0.5);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        ctx.__practiceNoise = buf;
      }
      return ctx.__practiceNoise;
    }
    
    /**
     * Schedule one note of a practice sound on the audio clock. The caller stops the returned nodes at
     * `stopAt` (and can silence early through `gain`).
     * @returns {{ nodes: AudioScheduledSourceNode[], gain: GainNode, stopAt: number }}
     */
    /**
     * A messa di voce guide: one long note that starts very soft, grows smoothly to full and fades back (a sine-shaped
     * swell over the whole length), in a sustaining sound (the piano can't swell, so it uses the soft "oo").
     */
    function playSwell(ctx, out, sound, midi, at, dur, level = 1) {
      const timbre = sound === 'piano' ? 'voice' : sound;
      const shape = ctx.createGain();
      shape.connect(out);
      const steps = 64;
      const curve = new Float32Array(steps);
      for (let i = 0; i < steps; i++) curve[i] = 0.1 + 0.9 * Math.pow(Math.sin((Math.PI * i) / (steps - 1)), 2);
      shape.gain.setValueAtTime(curve[0], at);
      shape.gain.setValueCurveAtTime(curve, at + 0.001, dur);
      const r = playSound(ctx, shape, timbre, midi, at, dur, level);
      return { ...r, gain: shape };
    }
    
    function playSound(ctx, out, sound, midi, at, dur, level = 1) {
      const f = midiToFreq(midi);
      const len = Math.max(0.08, dur);
      const env = ctx.createGain();
      env.connect(out);
      const nodes = [];
      const osc = (type, freq, dest) => {
        const o = ctx.createOscillator();
        o.type = type;
        o.frequency.value = freq;
        o.connect(dest);
        o.start(at);
        nodes.push(o);
        return o;
      };
      // Vibrato that eases in after the note has settled (sung and bowed sounds).
      const vibrato = (oscs, rate, depth, delay) => {
        const lfo = ctx.createOscillator();
        lfo.frequency.value = rate;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0, at);
        g.gain.linearRampToValueAtTime(f * depth, at + Math.min(delay, len));
        lfo.connect(g);
        for (const o of oscs) g.connect(o.frequency);
        lfo.start(at);
        nodes.push(lfo);
      };
    
      if (sound === 'voice') {
        // Soft, slightly breathy "oo" with delayed vibrato: a guide melody, not an imitation singer.
        env.gain.setValueAtTime(0, at);
        env.gain.linearRampToValueAtTime(0.9 * level, at + Math.min(0.06, len / 3));
        env.gain.setValueAtTime(0.9 * level, at + Math.max(0.06, len - 0.07));
        env.gain.linearRampToValueAtTime(0, at + len);
        const o1 = osc('sine', f, env);
        const h2 = ctx.createGain();
        h2.gain.value = 0.08;
        h2.connect(env);
        const o2 = osc('triangle', f * 2, h2);
        vibrato([o1, o2], 5.4, 0.006, 0.45);
        return { nodes, gain: env, stopAt: at + len + 0.05 };
      }
    
      if (sound === 'strings') {
        // A small string section: six bowed voices, each a little out of step (detune, vibrato speed), so they blend
        // instead of buzzing; the tone opens as the bow bites, a wooden body warms the low mids, the top is rolled off,
        // and a breath of rosin noise starts each note.
        const peak = 0.54 * level; // about as loud as the old strings (measured), with a softer top
        const bite = Math.min(0.2, len / 2);
        env.gain.setValueAtTime(0, at);
        env.gain.linearRampToValueAtTime(peak * 0.85, at + bite);
        env.gain.linearRampToValueAtTime(peak, at + Math.min(len, bite + 0.3));
        env.gain.setValueAtTime(peak, at + Math.max(bite + 0.01, len - 0.05));
        env.gain.setTargetAtTime(0, at + len, 0.16);
        const open = Math.min(4200, f * 3.2 + 600);
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.Q.value = 0.5;
        lp.frequency.setValueAtTime(open * 0.45, at);
        lp.frequency.linearRampToValueAtTime(open, at + bite + 0.15);
        const top = ctx.createBiquadFilter();
        top.type = 'highshelf';
        top.frequency.value = 2500;
        top.gain.value = -9;
        const wood = ctx.createBiquadFilter();
        wood.type = 'peaking';
        wood.frequency.value = 450;
        wood.Q.value = 1;
        wood.gain.value = 3;
        lp.connect(top).connect(wood).connect(env);
        [-9, -4, -1, 2, 5, 10].forEach((cents, k) => {
          const g = ctx.createGain();
          g.gain.value = 0.42; // six voices that don't line up add up to about one
          g.connect(lp);
          const o = osc('sawtooth', f * Math.pow(2, cents / 1200), g);
          vibrato([o], 4.8 + k * 0.17, 0.0035 + (k % 3) * 0.0006, 0.3 + k * 0.04);
        });
        const rosin = ctx.createBufferSource();
        rosin.buffer = noiseBuffer(ctx);
        const rb = ctx.createBiquadFilter();
        rb.type = 'bandpass';
        rb.frequency.value = 3000;
        rb.Q.value = 0.8;
        const rg = ctx.createGain();
        rg.gain.setValueAtTime(0, at);
        rg.gain.linearRampToValueAtTime(0.05 * level, at + 0.03);
        rg.gain.exponentialRampToValueAtTime(0.0005, at + 0.25);
        rosin.connect(rb).connect(rg).connect(env);
        rosin.start(at);
        nodes.push(rosin);
        return { nodes, gain: env, stopAt: at + len + 0.7 };
      }
    
      if (sound === 'flute') {
        // A pure tone with a touch of overtones and breath.
        const peak = 0.8 * level; // as loud as the piano (measured)
        env.gain.setValueAtTime(0, at);
        env.gain.linearRampToValueAtTime(peak, at + Math.min(0.06, len / 3));
        env.gain.setValueAtTime(peak, at + Math.max(0.06, len - 0.05));
        env.gain.setTargetAtTime(0, at + len, 0.05);
        const o1 = osc('sine', f, env);
        const h = ctx.createGain();
        h.gain.value = 0.1;
        h.connect(env);
        const o2 = osc('sine', f * 2, h);
        const h3 = ctx.createGain();
        h3.gain.value = 0.04;
        h3.connect(env);
        const o3 = osc('sine', f * 3, h3);
        const nz = ctx.createBufferSource();
        nz.buffer = noiseBuffer(ctx);
        nz.loop = true;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = Math.min(8000, f * 2);
        bp.Q.value = 2;
        const ng = ctx.createGain();
        ng.gain.value = 0.05;
        nz.connect(bp).connect(ng).connect(env);
        nz.start(at);
        nodes.push(nz);
        vibrato([o1, o2, o3], 4.8, 0.003, 0.4);
        return { nodes, gain: env, stopAt: at + len + 0.35 };
      }
    
      // Piano: a few overtones (a little sharp, as on real strings) that ring and die away on their own,
      // high ones first and low notes longest; two strings for the fundamental and a soft hammer knock.
      // Holding a key longer than it rings just lets it fade, so long notes never drone.
      const ring = Math.max(0.35, Math.min(2.4, 1.9 - (midi - 52) * 0.03));
      env.gain.setValueAtTime(0.24 * level, at);
      env.gain.setTargetAtTime(0, at + len, 0.09); // the damper
      const AMPS = [1, 0.42, 0.26, 0.14, 0.09, 0.05];
      AMPS.forEach((a, i) => {
        const n = i + 1;
        const fn = f * n * Math.sqrt(1 + 0.00035 * n * n);
        if (fn > 12000) return;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0, at);
        g.gain.linearRampToValueAtTime(a, at + 0.004);
        g.gain.setTargetAtTime(0, at + 0.004, ring / (1 + 0.7 * i));
        g.connect(env);
        for (const cents of n === 1 ? [-1.2, 1.2] : [0]) osc('sine', fn * Math.pow(2, cents / 1200), g);
      });
      const nz = ctx.createBufferSource();
      nz.buffer = noiseBuffer(ctx);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = Math.min(6000, f * 3);
      bp.Q.value = 1.2;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.25, at);
      ng.gain.exponentialRampToValueAtTime(0.001, at + 0.03);
      nz.connect(bp).connect(ng).connect(env);
      nz.start(at);
      nodes.push(nz);
      return { nodes, gain: env, stopAt: at + Math.min(len + 0.6, ring * 4 + 0.2) };
    }
    
    // Common short words of the languages songs here are in: enough to tell a verse from a singing
    // translation printed under it (scores rarely mark which line is which).
    const LANG_WORDS = {
      en: 'the and of to my thy thou thee is in i me with that you your all be for on not his her o oh are was will what when how',
      de: 'und der die das ich du mein dein nicht ist zu mit ein mir dich sich im wie auf den dem ach nur noch so es er sie wenn',
      fr: 'le la les et de des je tu mon ma mes que qui est un une dans pour pas sur ton ta du au ne se plus',
      it: 'il e di che mi ti non per un una del della mio mia io con si al se ch più cor',
      la: 'et in est non ad cum qui quae quod deus domine dominus te nobis nos tu sancta sanctus mater pro',
      es: 'el los las y que en mi no por con es del yo tus mis como más',
    };
    const LANG_SETS = Object.fromEntries(Object.entries(LANG_WORDS).map(([k, v]) => [k, new Set(v.split(' '))]));
    
    /** The likely language of some lyric text ('en', 'de', ...), or '' when it can't tell. */
    function guessLanguage(text) {
      const words = String(text).toLowerCase().normalize('NFC').split(/[^a-zà-ÿœæß]+/).filter(Boolean);
      const scores = Object.entries(LANG_SETS)
        .map(([k, set]) => [k, words.reduce((n, w) => n + (set.has(w) ? 1 : 0), 0)])
        .sort((a, b) => b[1] - a[1]);
      const [best, second] = scores;
      return best[1] >= 3 && best[1] >= second[1] * 1.6 ? best[0] : '';
    }
    
    // Does a tie from note a to note b jump over other notes? True when a pitched note of a's own voice begins strictly
    // between them. A tie joins neighbours; some community transcriptions carry one that skips over notes (a slip, found
    // in PDMX piano arrangements such as Santa Lucia, Annie Laurie and Ich liebe dich). A tie that merely spans a bar line
    // or an unfilled beat is fine and is NOT a jump: there is nothing between its notes (the long held notes of "All the
    // World Awakes Today" are written as a half note in a 3/4 bar, tied on, with the last beat of each bar empty).
    function jumpsOver(a, b) {
      const from = a.getAbsoluteTimestamp().RealValue;
      const to = b.getAbsoluteTimestamp().RealValue;
      if (to <= from) return false; // a tie back across a repeat: nothing lies between in written order
      for (const ve of a.ParentVoiceEntry.ParentVoice.VoiceEntries) {
        if (ve === a.ParentVoiceEntry || ve === b.ParentVoiceEntry || ve.IsGrace) continue;
        const first = ve.Notes.find((n) => !n.isRest() && n.Pitch);
        if (!first) continue;
        const t = first.getAbsoluteTimestamp().RealValue;
        if (t > from + 1e-6 && t < to - 1e-6) return true;
      }
      return false;
    }
    
    // Is this note below the top of its chord? (The top note is a voice's line; the rest sound with the other voices.)
    function belowChordTop(n) {
      const top = [...(n.ParentVoiceEntry.Notes || [])].filter((x) => !x.isRest() && x.Pitch).sort((a, b) => b.Pitch.Frequency - a.Pitch.Frequency)[0];
      return top !== n;
    }
    
    // The run of tied notes this note belongs to: the notes of its tie up to the first jump. Merging across a jump
    // stretched the first note over the ones after it (so the sung line overlapped itself) and dropped the far note from
    // the melody. So a tie is cut at each jump into runs: a run is one note (its head, with the run's total length), and
    // notes past a jump keep their own place and length. In a sung part a tie also stops where it runs on underneath a
    // higher note (a tied D under a new E: the line has moved up to the E, so the D must not be held over it) and where it
    // crosses into another voice of the staff (that voice's note is its own line; this voice starts a new note meanwhile).
    function tiedRun(tie, note, sung = false) {
      const all = tie.Notes;
      let run = [all[0]];
      for (let k = 1; k <= all.length; k++) {
        const next = all[k];
        const prev = run[run.length - 1];
        const lineMovesOn = sung && next && (belowChordTop(next) || next.ParentVoiceEntry.ParentVoice !== prev.ParentVoiceEntry.ParentVoice);
        if (next && !jumpsOver(prev, next) && !lineMovesOn) run.push(next);
        else {
          if (run.includes(note)) return run;
          run = next ? [next] : [];
        }
      }
      return [note];
    }
    
    // A note's lyric syllables by verse number, each with a trailing hyphen when the word continues ("Wid-").
    function lyricsOf(voiceEntry) {
      const out = new Map();
      const dict = voiceEntry.LyricsEntries;
      if (!dict || !dict.size || !dict.size()) return out;
      for (const verse of dict.keys()) {
        const entry = dict.getValue(verse);
        // Some editions write the verse number into the first syllable ("2.Swift"): not a word to sing.
        // OSMD joins elided syllables with the music-font glyph U+E551, which text fonts lack: use the plain undertie.
        const text = entry && entry.Text ? entry.Text.replace(/^\(?\d+[.)]\s*/, '').replaceAll('\uE551', '\u203F') : '';
        if (text) out.set(verse, text + (entry.syllabic === 'begin' || entry.syllabic === 'middle' ? '-' : ''));
      }
      return out;
    }
    
    /**
     * iPhones and iPads mute Web Audio when the side switch is on silent (videos still play).
     * Declare this page's sound as media playback (Safari 17+), and on older iOS start a silent
     * looping <audio> element, which moves the page into the media channel. Call from a tap.
     * Shared with the trainers (lib/training/common.js) and kept self-contained here.
     */
    function routeAudioAsMedia() {
      try {
        if (navigator.audioSession && navigator.audioSession.type === 'auto') navigator.audioSession.type = 'playback';
      } catch {}
      const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && 'ontouchend' in document);
      if (!ios || routeAudioAsMedia.el) return;
      // A few hundred milliseconds of silent 8 kHz WAV, built here so there's no extra file.
      const n = 2000;
      const bytes = new Uint8Array(44 + n);
      const dv = new DataView(bytes.buffer);
      [..."RIFF"].forEach((ch, i) => (bytes[i] = ch.charCodeAt(0)));
      dv.setUint32(4, 36 + n, true);
      [..."WAVEfmt "].forEach((ch, i) => (bytes[8 + i] = ch.charCodeAt(0)));
      dv.setUint32(16, 16, true);
      dv.setUint16(20, 1, true);
      dv.setUint16(22, 1, true);
      dv.setUint32(24, 8000, true);
      dv.setUint32(28, 8000, true);
      dv.setUint16(32, 1, true);
      dv.setUint16(34, 8, true);
      [..."data"].forEach((ch, i) => (bytes[36 + i] = ch.charCodeAt(0)));
      dv.setUint32(40, n, true);
      bytes.fill(128, 44);
      let bin = '';
      bytes.forEach((b) => (bin += String.fromCharCode(b)));
      const el = document.createElement('audio');
      el.setAttribute('x-webkit-airplay', 'deny');
      el.loop = true;
      el.src = 'data:audio/wav;base64,' + btoa(bin);
      el.play().catch(() => {});
      routeAudioAsMedia.el = el;
    }
    
    class ScorePlayer {
      /**
       * @param {{ OSMD: any, container: HTMLElement, onChange?: (state: object) => void, osmdOptions?: object, zoom?: number, language?: string }} opts
       *   language: the song's language ('de', 'en', 'fr', 'it', 'la', 'es'), to tell its verses from printed translations.
       *   firstBars: in a longer score, draw this many bars first so the opening shows sooner (0 = draw it all at once).
       */
      constructor({ OSMD, container, onChange, osmdOptions = {}, zoom, language = '', extraVerses = [], sound = 'piano', firstBars = 12 }) {
        this.language = language;
        this.firstBars = firstBars;
        this.sound = SOUNDS[sound] ? sound : 'piano'; // the melody guide's sound (see SOUNDS)
        // Verses printed as text below the music (no syllables under the notes): sung as extra passes,
        // shown line by line in currentWords(). An array of stanzas, each an array of lines.
        this.extraVerses = Array.isArray(extraVerses) ? extraVerses.filter((v) => Array.isArray(v) && v.length) : [];
        this.OSMD = OSMD;
        this.container = container;
        this.onChange = onChange || (() => {});
        this.osmd = new OSMD.OpenSheetMusicDisplay(container, {
          autoResize: true,
          backend: 'svg',
          drawTitle: false,
          drawSubtitle: false,
          drawComposer: false,
          drawLyricist: false,
          drawPartNames: true,
          followCursor: true,
          ...osmdOptions,
        });
        this.zoom = zoom || 1; // smaller on phones so lyrics have room
        this.tempo = 1; // playback rate: 1 = the score's tempo
        this.transpose = 0; // semitones
        this.melodyOctave = 0; // the singer's octave: moves the melody guide and targets, not the notation or piano
        this.parts = { voice: true, piano: true, choir: true }; // choir: the other sung parts
        this.click = false; // metronome click on every beat
        this.loop = null; // { from, to } measure indexes, inclusive
        this.lap = 1; // times round the loop so far
        this.speedUp = 0; // speed added each time round a loop (0.05 = 5%), up to speedTop
        this.speedTop = 1;
        this.echo = null; // echo practice: { phrases, i, turn, melody } (see setEcho)
        this.take = null; // the singer's own recording, heard with the music (see setTake)
        this.playing = false;
        this.ctx = null;
        this.active = new Set();
        this.cursorStep = -1;
      }
    
      /** Load a score: XML text, or the binary string of a compressed .mxl file. */
      async load(source) {
        this.stop();
        this.headColors = new Map(); // a new score: no grade colours, new graphics
        this.noteGfx = null;
        this.voiceByVi = null;
        await this.osmd.load(source);
        if (this.OSMD.TransposeCalculator) this.osmd.TransposeCalculator = new this.OSMD.TransposeCalculator();
        this.osmd.Zoom = this.zoom; // OSMD spells it Zoom, and loading a score resets it
        // Every redraw (key change, resize, coloured noteheads) makes new lyric text: mark the verse again.
        if (!this.osmd.__versePatched) {
          const render = this.osmd.render.bind(this.osmd);
          this.osmd.render = (...a) => {
            const r = render(...a);
            this._uniqueIds();
            this._plainElisions();
            this.verseLabels = null;
            this.shownVerse = undefined;
            this._markVerse();
            // Graphics are new after a redraw: look them up again and put the grade colours back on the noteheads.
            this.noteGfx = null;
            this.voiceByVi = null;
            if (this.headColors?.size && this.timeline) for (const [vi, color] of this.headColors) this._paintHead(vi, color);
            return r;
          };
          this.osmd.__versePatched = true;
        }
        // A long score: draw the opening, let it show, then draw everything (a 255-bar song takes ~8 s to draw on a
        // phone; the opening ~1.5 s).
        const bars = this.osmd.Sheet?.SourceMeasures?.length ?? 0;
        if (this.firstBars && bars > 2 * this.firstBars) {
          this.osmd.setOptions({ drawUpToMeasureNumber: this.firstBars });
          this.osmd.render();
          await new Promise((r) => {
            requestAnimationFrame(() => setTimeout(r, 0));
            setTimeout(r, 200); // a hidden tab has no frames
          });
          this.osmd.setOptions({ drawUpToMeasureNumber: Number.MAX_SAFE_INTEGER });
        }
        this.osmd.render();
        this.timeline = this._buildTimeline();
        this.myPart = this.timeline.voiceParts[0]?.key ?? null;
        this._applyRoles();
        this.position = 0;
        this._showCursorAt(0);
        this._emit();
        return this.info();
      }
    
      // OSMD joins elided syllables ("mi‿al") with the music-font glyph U+E551, but lyrics are set in Times New Roman,
      // which lacks it (a private-use character has no fallback): every elision showed as a box. Use the ordinary undertie.
      _plainElisions() {
        for (const t of this.container.querySelectorAll('svg text')) if (t.textContent.includes('\uE551')) t.textContent = t.textContent.replaceAll('\uE551', '\u203F');
      }
    
      // VexFlow gives every staff's measure the same id ("1", "Voice0-1"), and a slur broken over two lines is drawn
      // twice with one id: duplicate ids on every song page (and across two scores on one page). Rename the second and
      // later copies only, so OSMD's own getElementById lookups (stems, ledger lines) still find the same element.
      _uniqueIds() {
        const root = this.container;
        const taken = new Set();
        for (const el of document.querySelectorAll('[id]')) if (!root.contains(el)) taken.add(el.id);
        for (const el of root.querySelectorAll('[id]')) {
          if (!taken.has(el.id)) {
            taken.add(el.id);
            continue;
          }
          let k = 2;
          while (taken.has(`${el.id}~${k}`)) k++;
          el.id = `${el.id}~${k}`;
          taken.add(el.id);
        }
      }
    
      info() {
        const t = this.timeline;
        return {
          measures: t.measureStarts.length,
          performedMeasures: t.measures.length,
          verses: t.verses,
          seconds: t.total,
          bpm: t.bpm,
          hasVoice: t.events.some((e) => e.part === 'voice'),
          voiceParts: t.voiceParts,
          myPart: this.myPart,
          firstVoiceMidi: t.events.find((e) => e.part === 'voice')?.midi ?? null,
        };
      }
    
      /**
       * Follow the cursor by scrolling a box (e.g. the score's own container) instead of the whole
       * page, so things above the score stay in view. Pass null to go back to page scrolling.
       */
      setFollow(el) {
        this.followEl = el || null;
        this.osmd.FollowCursor = !el;
        if (el) this._scrollBoxToCursor();
      }
    
      _scrollBoxToCursor() {
        const img = this.osmd.cursor?.cursorElement;
        const box = this.followEl;
        if (!img || !box) return;
        const r = img.getBoundingClientRect();
        const top = r.top - box.getBoundingClientRect().top + box.scrollTop;
        if (top < box.scrollTop + 16 || top + r.height > box.scrollTop + box.clientHeight - 16) {
          box.scrollTo({ top: Math.max(0, top - box.clientHeight * 0.2), behavior: (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) ? 'auto' : 'smooth' });
        }
      }
    
      /** The melody note sounding at the play head (with transposition), or null. For sing-along feedback. */
      currentVoiceMidi() {
        if (!this.playing) return null;
        const pos = this._now();
        const e = this.timeline.events.find((v) => v.part === 'voice' && v.sec <= pos && pos < v.sec + v.dur);
        return e ? e.midi + this.transpose + 12 * this.melodyOctave : null;
      }
    
      /** The pitch to sing at a score time (key and octave applied), or null in a rest. For judging a reading stamped with that time. */
      voiceMidiAt(sec) {
        const e = this.timeline?.events.find((v) => v.part === 'voice' && v.sec <= sec + 1e-6 && sec < v.sec + v.dur);
        return e ? e.midi + this.transpose + 12 * this.melodyOctave : null;
      }
    
      /** Melody notes around the play head, in real seconds relative to now (negative = past). */
      voiceWindow(before, after) {
        const pos = this.playing ? this._now() : this.position;
        const from = pos - before * this.tempo;
        const to = pos + after * this.tempo;
        const out = [];
        for (const e of this.timeline.events) {
          if (e.part !== 'voice' || e.sec + e.dur < from) continue;
          if (e.sec > to) break;
          out.push({ start: (e.sec - pos) / this.tempo, dur: e.dur / this.tempo, midi: e.midi + this.transpose + 12 * this.melodyOctave });
        }
        return out;
      }
    
      // Walk the score once with OSMD's cursor (which already takes a repeat once, with its endings and
      // D.C./D.S. jumps), add passes so every verse of a strophic song is sung, and time the result.
      _buildTimeline() {
        const sheet = this.osmd.Sheet;
        // Sung parts: instruments with lyrics or a voice name. (No lyrics anywhere: the first instrument.)
        const vocal = new Set(sheet.Instruments.filter((inst) => !INSTRUMENT_NAME.test(inst.Name || '') && (VOICE_NAME.test(inst.Name || '') || inst.HasLyrics)));
        // None looks like a voice: the parts with words are sung (editions that enter voices as instruments: a choir as
        // recorders or horns, the Queen of the Night as a cello); with no words anywhere, the first part.
        if (!vocal.size) {
          for (const inst of sheet.Instruments) if (inst.HasLyrics) vocal.add(inst);
          if (!vocal.size && sheet.Instruments.length > 1) vocal.add(sheet.Instruments[0]);
        }
        const partVoices = new Map(); // part key -> { inst index, voice id }
    
        // 1. The walk: one entry per cursor position, with its notes and lyric syllables (by verse).
        const cursor = this.osmd.cursor;
        cursor.reset();
        const it = cursor.Iterator;
        const walk = [];
        const seen = new Map(); // "measure|time" -> how many times the walk has been there
        let bpm = sheet.SourceMeasures[0]?.TempoInBPM || sheet.DefaultStartTempoInBpm || 100;
        const firstBpm = bpm;
        while (!it.EndReached) {
          const whole = it.currentTimeStamp.RealValue;
          const measure = it.CurrentMeasureIndex;
          bpm = it.CurrentMeasure?.TempoInBPM || bpm;
          const where = `${measure}|${whole}`;
          const pass = (seen.get(where) || 0) + 1;
          seen.set(where, pass);
          const entries = [];
          for (const ve of it.CurrentVoiceEntries) {
            if (ve.IsGrace) continue;
            const inst = ve.ParentSourceStaffEntry?.ParentStaff?.ParentInstrument;
            const isVocal = vocal.has(inst);
            const instIndex = sheet.Instruments.indexOf(inst);
            // A choir staff can hold two parts (e.g. soprano and alto): one part per voice in the staff.
            const pk = `${instIndex}:${ve.ParentVoice?.VoiceId ?? 0}`;
            if (isVocal && !partVoices.has(pk)) partVoices.set(pk, { instIndex, voiceId: ve.ParentVoice?.VoiceId ?? 0, name: inst?.Name || '' });
            // In a chord on one sung part, the top note is the part's line; the rest sound with the other voices.
            const sungNotes = [...ve.Notes].filter((n) => !n.isRest() && n.Pitch).sort((a, b) => b.Pitch.Frequency - a.Pitch.Frequency);
            const notes = [];
            for (const note of ve.Notes) {
              if (note.isRest() || !note.Pitch) continue;
              let len = note.Length.RealValue;
              const tie = note.NoteTie;
              if (tie) {
                const run = tiedRun(tie, note, isVocal);
                if (run[0] !== note) continue; // a real continuation: already counted with the head of its run
                len = run.reduce((sum, n) => sum + n.Length.RealValue, 0);
              }
              notes.push({ note, len, midi: Math.round(69 + 12 * Math.log2(note.Pitch.Frequency / 440)), sub: sungNotes[0] !== note });
            }
            entries.push({ pk, isVocal, notes, lyrics: isVocal ? lyricsOf(ve) : null });
          }
          walk.push({ whole, measure, bpm, pass, entries });
          it.moveToNext();
        }
        cursor.reset();
        // A choir part printed without words (common in hymn editions: words under the top line only)
        // borrows the syllables sung at the same moment by the nearest part that has them.
        const worded = new Set();
        for (const st of walk) for (const e of st.entries) if (e.lyrics?.size) worded.add(e.pk);
        for (const st of walk) {
          for (const e of st.entries) {
            if (!e.isVocal || worded.has(e.pk) || !e.notes.length) continue;
            const donor = st.entries.find((d) => d !== e && d.isVocal && d.lyrics?.size && d.notes.length);
            if (donor) e.lyrics = donor.lyrics;
          }
        }
        // How long each position lasts (whole notes): to the next one, or to the end of its measure
        // before a jump (so the last beat before a repeat isn't swallowed by the first beat after it).
        walk.forEach((st, j) => {
          const next = walk[j + 1];
          const sm = sheet.SourceMeasures[st.measure];
          const mEnd = (sm?.AbsoluteTimestamp?.RealValue ?? st.whole) + (sm?.Duration?.RealValue ?? 0);
          st.len = next && next.whole > st.whole + 1e-9 && next.whole <= mEnd + 1e-6 ? next.whole - st.whole : Math.max(0, mEnd - st.whole);
        });
    
        // 2. Verses: lyric lines that run through at least half as many measures as the fullest one.
        const cover = new Map();
        for (const st of walk) {
          for (const e of st.entries) {
            if (!e.lyrics) continue;
            for (const k of e.lyrics.keys()) {
              if (!cover.has(k)) cover.set(k, new Set());
              cover.get(k).add(st.measure);
            }
          }
        }
        const most = Math.max(0, ...[...cover.values()].map((m) => m.size));
        const fullest = [...cover.values()].find((m) => m.size === most) || new Set();
        // A line counts as a verse when it covers most of what the fullest line has in the same stretch
        // of music (verse 2 is often written only under a repeated section) and isn't a stray fragment.
        let verses = [...cover.keys()]
          .filter((k) => {
            const mine = cover.get(k);
            if (mine === fullest) return true;
            const lo = Math.min(...mine);
            const hi = Math.max(...mine);
            let there = 0;
            for (const m of fullest) if (m >= lo && m <= hi) there++;
            return mine.size >= Math.max(3, most * 0.2) && mine.size >= there * 0.6;
          })
          .sort((a, b) => (parseInt(a, 10) || 0) - (parseInt(b, 10) || 0));
        // A line in another language is a singing translation printed under the verse, not a new verse.
        if (verses.length > 1) {
          const text = new Map(verses.map((k) => [k, '']));
          for (const st of walk) {
            if (st.pass !== 1) continue;
            for (const e of st.entries) {
              if (!e.lyrics) continue;
              for (const k of verses) {
                const syl = e.lyrics.get(k);
                if (syl) text.set(k, text.get(k) + (syl.endsWith('-') ? syl.slice(0, -1) : syl + ' '));
              }
            }
          }
          const langs = new Map(verses.map((k) => [k, guessLanguage(text.get(k))]));
          // The song's own language when known (the original may be printed under a translation),
          // otherwise the first line's.
          const want = this.language && [...langs.values()].includes(this.language) ? this.language : langs.get(verses[0]);
          if (want) verses = verses.filter((k) => !langs.get(k) || langs.get(k) === want);
        }
        // Verses printed below the music add passes after the ones under the notes.
        const extraCount = verses.length >= 1 ? this.extraVerses.length : 0;
        const verseCount = Math.max(1, verses.length) + extraCount;
    
        // 3. The performance: walk positions with the pass (verse) each is sung in. More verses than
        // the score's own repeat gives: the repeated section again for each further verse; no repeat at
        // all (a strophic song written out once): the whole song once per verse.
        const maxPass = Math.max(1, ...walk.map((st) => st.pass));
        let perf = walk.map((st, j) => ({ j, pass: st.pass }));
        if (verseCount > maxPass) {
          if (maxPass === 1) {
            perf = [];
            for (let k = 1; k <= verseCount; k++) walk.forEach((_, j) => perf.push({ j, pass: k }));
          } else {
            const a = walk.findIndex((st) => st.pass === 2);
            let b = a;
            while (b + 1 < walk.length && walk[b + 1].pass === 2) b++;
            const extra = [];
            for (let k = 3; k <= verseCount; k++) for (let j = a; j <= b; j++) extra.push({ j, pass: k });
            perf = [...perf.slice(0, b + 1), ...extra, ...perf.slice(b + 1)];
          }
        }
        const lyricFor = (lyrics, pass) => {
          if (!lyrics || !lyrics.size) return '';
          if (pass > verses.length && extraCount) return ''; // a printed verse: no syllables under the notes
          const want = verses[Math.min(pass, verses.length) - 1];
          if (want !== undefined && lyrics.has(want)) return lyrics.get(want);
          return lyrics.size === 1 ? [...lyrics.values()][0] : ''; // a refrain, sung the same every time
        };
    
        // 4. Time it.
        // Seconds a note of `len` whole notes lasts from walk position j: at that position's tempo, unless the tempo changes
        // while it is held (a long tied note over a ritardando), then piece by piece. (Without a change inside the note,
        // this is exactly len * 4 * 60 / bpm, as before.) A note timed at its starting tempo alone could run past the next
        // note's start, so the sung line overlapped itself in seconds though not on the page.
        const heldSeconds = (j, len) => {
          const first = walk[j];
          let changes = false;
          for (let k = j + 1; walk[k] && walk[k].whole < first.whole + len - 1e-9; k++) {
            if (walk[k].bpm !== first.bpm) { changes = true; break; }
          }
          if (!changes) return len * 4 * (60 / first.bpm);
          let left = len;
          let secs = 0;
          let bpmNow = first.bpm;
          for (let k = j; walk[k] && left > 1e-9; k++) {
            bpmNow = walk[k].bpm;
            const part = Math.min(left, walk[k].len);
            secs += part * 4 * (60 / bpmNow);
            left -= part;
          }
          return left > 1e-9 ? secs + left * 4 * (60 / bpmNow) : secs;
        };
        const events = [];
        const steps = []; // one per performed cursor position: { sec, measure, walk, pass }
        const measures = []; // performed measures in order: { m, pass, start, bpm }
        const measureStarts = []; // each written measure's first appearance
        let sec = 0;
        perf.forEach((pp, i) => {
          const st = walk[pp.j];
          const prev = i ? perf[i - 1] : null;
          if (!prev || walk[prev.j].measure !== st.measure || pp.j !== prev.j + 1 || prev.pass !== pp.pass) measures.push({ m: st.measure, pass: pp.pass, start: sec, bpm: st.bpm });
          if (measureStarts[st.measure] === undefined) measureStarts[st.measure] = sec;
          steps.push({ sec, measure: st.measure, walk: pp.j, pass: pp.pass });
          for (const e of st.entries) {
            for (const n of e.notes) {
              events.push({ sec, dur: heldSeconds(pp.j, n.len), at: st.whole, len: n.len, midi: n.midi, part: 'piano', measure: st.measure, pass: pp.pass, note: n.note, pk: e.pk, vocal: e.isVocal, sub: n.sub, lyric: e.isVocal && !n.sub ? lyricFor(e.lyrics, pp.pass) : '' });
            }
          }
          sec += st.len * 4 * (60 / st.bpm); // whole notes -> quarter beats -> seconds
        });
        const total = Math.max(sec, ...events.map((e) => e.sec + e.dur));
        for (let m = 0; m < measureStarts.length; m++) if (measureStarts[m] === undefined) measureStarts[m] = measureStarts[m - 1] ?? 0;
        events.sort((a, b) => a.sec - b.sec);
        // One voice sings one note at a time. Whatever the score says (a stray tie, a tie into another voice, a doubled
        // unison), a sung note ends where the same voice's next note begins, so the sung line never overlaps itself. (The
        // tie rules above keep lengths right wherever the notation allows; this is the guarantee for what they don't cover.)
        const lastSung = new Map();
        for (const e of events) {
          if (!e.vocal || e.sub) continue;
          const prev = lastSung.get(e.pk);
          if (prev && prev.sec + prev.dur > e.sec + 1e-6) {
            if (e.sec - prev.sec < 1e-6) {
              // Two notes at once in one voice (a doubled note): the one that carries the word is the line, the other sounds with the choir.
              const keep = prev.lyric || !e.lyric ? prev : e;
              const drop = keep === prev ? e : prev;
              drop.sub = true;
              drop.lyric = '';
              lastSung.set(e.pk, keep);
              continue;
            }
            prev.dur = e.sec - prev.sec;
          }
          lastSung.set(e.pk, e);
        }
        const clicks = this._buildClicks(sheet, measures, total);
        // The sung parts a singer can choose as theirs, in score order; a staff with two parts gets upper/lower.
        const counts = {};
        for (const e of events) if (e.vocal && !e.sub) counts[e.pk] = (counts[e.pk] || 0) + 1;
        const keys = [...partVoices.keys()].filter((k) => (counts[k] || 0) >= 8).sort((a, b) => {
          const [ia, va] = a.split(':').map(Number);
          const [ib, vb] = b.split(':').map(Number);
          return ia - ib || va - vb;
        });
        const perInst = {};
        for (const k of keys) perInst[k.split(':')[0]] = (perInst[k.split(':')[0]] || 0) + 1;
        const seenInInst = {};
        const voiceParts = keys.map((k) => {
          const v = partVoices.get(k);
          const n = (seenInInst[v.instIndex] = (seenInInst[v.instIndex] || 0) + 1);
          const base = (v.name || 'Voice').replace(/\s+/g, ' ').trim();
          const many = perInst[v.instIndex];
          return { key: k, name: many === 2 ? `${base} (${n === 1 ? 'upper' : 'lower'})` : many > 2 ? `${base} ${n}` : base };
        });
        const passes = Math.max(1, ...perf.map((pp) => pp.pass));
        return { events, steps, measures, measureStarts, total, bpm: firstBpm, clicks, voiceParts, verses: verseCount, verseKeys: verses, noteVerses: verses.length, passes, firstBeat: clicks[1] ? clicks[1].sec - clicks[0].sec : 60 / firstBpm, beatsPerBar: this._beatsIn(sheet.SourceMeasures[0]) };
      }
    
      // A metronome beat: the denominator note, or the dotted beat in compound time (6/8 = two beats).
      _beatsIn(measure) {
        const sig = measure?.ActiveTimeSignature;
        const num = sig?.Numerator || 4;
        const den = sig?.Denominator || 4;
        const compound = den >= 8 && num % 3 === 0 && num > 3;
        return { beats: compound ? num / 3 : num, beatWhole: (compound ? 3 : 1) / den };
      }
    
      // Click times for every beat of every performed measure, accented on each downbeat.
      // A short pickup bar counts back from its end.
      _buildClicks(sheet, measures, total) {
        const clicks = [];
        measures.forEach((pm, i) => {
          const { beatWhole } = this._beatsIn(sheet.SourceMeasures[pm.m]);
          const beatSec = beatWhole * 4 * (60 / (pm.bpm || 100));
          const start = pm.start;
          const end = i + 1 < measures.length ? measures[i + 1].start : total;
          const full = (sheet.SourceMeasures[pm.m]?.Duration?.RealValue || 1) * 4 * (60 / (pm.bpm || 100));
          const pickup = end - start < full - 1e-3;
          const offset = pickup ? (end - start) % beatSec : 0;
          for (let t = start + offset, k = 0; t < end - 1e-3; t += beatSec, k++) clicks.push({ sec: t, accent: k === 0 && !pickup });
        });
        return clicks;
      }
    
      // ---- Transport -----------------------------------------------------------
    
      /** @param {{ countIn?: boolean }} [opts] countIn: one bar of clicks before the music starts. */
      async play({ countIn = false } = {}) {
        if (this.playing || this.starting || !this.timeline) return;
        if (this.rec) return this._playRecording();
        this._ensureAudio();
        // Start the clock only once audio is really running, or the play head would sit still.
        if (this.ctx.state !== 'running') {
          this.starting = true;
          try {
            await this.ctx.resume();
          } finally {
            this.starting = false;
          }
        }
        if (this.position >= this.timeline.total - 0.01) this.position = this.loop ? this._loopBounds().start : 0;
        this.playing = true;
        const beat = this.timeline.firstBeat / this.tempo;
        const lead = countIn ? this.timeline.beatsPerBar.beats * beat : 0;
        this._startFrom(this.position, lead);
        for (let k = 0; countIn && k < this.timeline.beatsPerBar.beats; k++) this._click(this.startCtx - lead + k * beat, k === 0);
        this.timer = setInterval(() => this._tick(), TICK_MS);
        const frame = () => {
          if (!this.playing) return;
          this.position = Math.max(this.startSec, this._now());
          this._showCursorAt(this.position);
          this._emit();
          this.raf = requestAnimationFrame(frame);
        };
        this.raf = requestAnimationFrame(frame);
        this._emit();
      }
    
      pause() {
        if (!this.playing) return;
        if (this.rec) {
          this.position = Math.max(0, Math.min(this.timeline.total, this._now()));
          this.rec.audio.pause();
          this.playing = false;
          cancelAnimationFrame(this.raf);
          this._emit();
          return;
        }
        this.position = Math.max(this.startSec, this._now());
        this.playing = false;
        clearInterval(this.timer);
        cancelAnimationFrame(this.raf);
        this._silence();
        this._emit();
      }
    
      stop() {
        this.pause();
        this.position = this.loop && this.timeline ? this._loopBounds().start : 0;
        if (this.timeline) this._showCursorAt(this.position);
        this._emit();
      }
    
      /**
       * Follow a recording instead of playing the practice sounds: audio is an <audio> element, map comes from
       * align() (toAudio/toScore). The cursor, scoreTime(), currentVoiceMidi() and so on then follow the performance;
       * the speed setting is the recording's playback rate (pitch kept). Pass null to go back to the practice sounds.
       */
      useRecording(audio, map) {
        this.pause();
        if (this.rec && this.rec.audio !== audio) this.rec.audio.pause();
        this.rec = audio ? { audio, map } : null;
        this._emit();
      }
    
      async _playRecording() {
        const { audio, map } = this.rec;
        if (this.position >= this.timeline.total - 0.01) this.position = this.loop ? this._loopBounds().start : 0;
        audio.preservesPitch = true;
        audio.playbackRate = this.tempo;
        audio.currentTime = Math.max(0, map.toAudio(this.position));
        this.playing = true;
        try {
          await audio.play();
        } catch {
          this.playing = false;
          this._emit();
          return;
        }
        const frame = () => {
          if (!this.playing || !this.rec) return;
          let pos = map.toScore(audio.currentTime);
          const end = this.loop ? this._loopBounds().end : this.timeline.total;
          if (pos >= end || audio.ended) {
            if (this.loop) {
              this._nextLap();
              audio.playbackRate = this.tempo;
              pos = this._loopBounds().start;
              audio.currentTime = Math.max(0, map.toAudio(pos));
            } else {
              this.pause();
              this.position = this.timeline.total;
              this._emit();
              return;
            }
          }
          this.position = Math.max(0, pos);
          this._showCursorAt(this.position);
          this._emit();
          this.raf = requestAnimationFrame(frame);
        };
        this.raf = requestAnimationFrame(frame);
        this._emit();
      }
    
      /** Go to a written measure (0-based), in the verse being sung now if it comes round again. */
      seekToMeasure(index) {
        const m = Math.max(0, Math.min(index, this.timeline.measureStarts.length - 1));
        const inst = this._instanceOf(m);
        this._seek(inst ? inst.start : this.timeline.measureStarts[m]);
      }
    
      /** Go to the i-th performed measure (counting every repeat and verse), 0-based. */
      seekToPerformed(i) {
        const ms = this.timeline.measures;
        this._seek(ms[Math.max(0, Math.min(i, ms.length - 1))].start);
      }
    
      /** Playback speed as a fraction of the score's tempo (e.g. 0.75 = 75%). */
      setTempo(rate) {
        const wasPlaying = this.playing;
        if (wasPlaying) this.pause();
        this.tempo = Math.max(0.25, Math.min(2, rate));
        if (wasPlaying) this.play();
        this._emit();
      }
    
      /** Transpose audio and notation by semitones. */
      setTranspose(semitones) {
        const wasPlaying = this.playing;
        if (wasPlaying) this.pause();
        this.transpose = Math.max(-12, Math.min(12, Math.round(semitones)));
        if (this.osmd.TransposeCalculator) {
          this.osmd.Sheet.Transpose = this.transpose;
          this.osmd.updateGraphic();
          this.osmd.render();
          this.cursorStep = -1;
          this._showCursorAt(this.position);
        }
        if (wasPlaying) this.play();
        this._emit();
      }
    
      /**
       * Sing the melody an octave (or two) lower or higher than written, as tenors, baritones and basses
       * do with treble-clef songs. Moves the melody guide, targets and starting note; notation and piano stay.
       */
      setMelodyOctave(n) {
        this.melodyOctave = Math.max(-2, Math.min(2, Math.round(n) || 0));
        if (this.playing) this._seek(this._now());
        this._emit();
      }
    
      /**
       * Choose which sung part is yours (a key from info().voiceParts): it becomes the melody guide and the
       * feedback target; the other sung parts play softly as "other voices".
       */
      setMyPart(key) {
        if (!this.timeline.voiceParts.some((v) => v.key === key)) return;
        this.myPart = key;
        this._applyRoles();
        if (this.playing) this._seek(this._now());
        this._emit();
      }
    
      _applyRoles() {
        // Which events are "voice" may change (another part): the note indexes mean something else now, so drop the colours
        // (under the old numbering) before renumbering.
        if (this.headColors?.size) this.clearVoiceNoteColors();
        let vi = 0;
        for (const e of this.timeline.events) {
          e.part = !e.vocal ? 'piano' : e.pk === this.myPart && !e.sub ? 'voice' : 'choir';
          e.vi = e.part === 'voice' ? vi++ : -1; // index into voiceNotes()
        }
        this.voiceByVi = null;
      }
    
      /**
       * What a scrolling note lane needs around the play head, in real seconds relative to `at`
       * (default: the play head): the melody's notes ({ start, dur, midi, lyric, i } where i indexes
       * voiceNotes()) and the bar lines ({ start, n } with n counted from 1).
       */
      laneWindow(before, after, at = this.scoreTime()) {
        const from = at - before * this.tempo;
        const to = at + after * this.tempo;
        const shift = this.transpose + 12 * this.melodyOctave;
        const notes = [];
        for (const e of this.timeline.events) {
          if (e.part !== 'voice' || e.sec + e.dur < from) continue;
          if (e.sec > to) break;
          notes.push({ start: (e.sec - at) / this.tempo, dur: e.dur / this.tempo, midi: e.midi + shift, lyric: e.lyric, i: e.vi });
        }
        // Bar lines of the performance; `verse` is set on the first bar of each new verse.
        const bars = [];
        const ms = this.timeline.measures;
        ms.forEach((pm, k) => {
          if (pm.start < from || pm.start > to) return;
          const newVerse = this.timeline.verses > 1 && k > 0 && pm.pass !== ms[k - 1].pass;
          bars.push({ start: (pm.start - at) / this.tempo, n: pm.m + 1, verse: newVerse ? Math.min(pm.pass, this.timeline.verses) : 0 });
        });
        return { notes, bars };
      }
    
      /**
       * The words being sung now, for a caption: { verse, verses, printed, words: [{ text, state }] }
       * (state 'past' | 'now' | 'next', one phrase around the play head), or for a printed verse
       * { verse, verses, printed: true, line, lines } (the stanza's lines, advancing through the pass).
       * Null when nothing is sung here.
       */
      currentWords() {
        const t = this.timeline;
        if (!t) return null;
        const at = this.scoreTime();
        const pass = this.pass || 1;
        const verse = Math.min(pass, t.verses);
        if (t.noteVerses && pass > t.noteVerses && this.extraVerses.length) {
          const lines = this.extraVerses[Math.min(pass - t.noteVerses, this.extraVerses.length) - 1];
          const inPass = t.measures.filter((pm) => pm.pass === pass);
          if (!lines || !inPass.length) return null;
          const start = inPass[0].start;
          const next = t.measures[t.measures.indexOf(inPass[inPass.length - 1]) + 1];
          const end = next ? next.start : t.total;
          const k = Math.max(0, Math.min(lines.length - 1, Math.floor(((at - start) / Math.max(1e-6, end - start)) * lines.length)));
          return { verse, verses: t.verses, printed: true, line: k, lines };
        }
        const ck = `${pass}|${this.myPart}`;
        if (this.wordsCache?.key !== ck) this.wordsCache = { key: ck, sung: t.events.filter((e) => e.part === 'voice' && e.pass === pass) };
        const sung = this.wordsCache.sung;
        if (!sung.length) return null;
        let i = sung.findIndex((e) => e.sec + e.dur > at);
        if (i < 0) i = sung.length - 1;
        // A phrase: back to the last breath (a gap, or punctuation), forward to the next one.
        const ends = (k) => /[,;:.!?]$/.test(sung[k].lyric) || (sung[k + 1] && sung[k + 1].sec - (sung[k].sec + sung[k].dur) > 0.5);
        let a = i;
        while (a > 0 && !ends(a - 1) && i - a < 14) a--;
        let b = i;
        while (b < sung.length - 1 && !ends(b) && b - a < 16) b++;
        const words = [];
        for (let k = a; k <= b; k++) {
          if (!sung[k].lyric) continue;
          const state = sung[k].sec + sung[k].dur <= at ? 'past' : sung[k].sec <= at ? 'now' : 'next';
          words.push({ text: sung[k].lyric, state });
        }
        return words.length ? { verse, verses: t.verses, printed: false, words } : null;
      }
    
      // In the score, the verse being sung stands out and the other lines of words step back.
      _markVerse() {
        const t = this.timeline;
        if (!t || t.verses < 2) return;
        this.shownVerse = this.pass || 1;
        const key = t.verseKeys[(this.pass || 1) - 1]; // undefined for a printed verse: none is under the notes
        if (!this.verseLabels) {
          this.verseLabels = [];
          for (const staves of this.osmd.GraphicSheet?.MeasureList || []) {
            for (const gm of staves || []) {
              for (const se of gm?.staffEntries || []) {
                for (const le of se.LyricsEntries || []) {
                  const node = le.GraphicalLabel?.SVGNode;
                  if (node) this.verseLabels.push({ node, verse: le.LyricsEntry?.VerseNumber });
                }
              }
            }
          }
        }
        for (const { node, verse } of this.verseLabels) {
          const mine = verse === key;
          node.style.opacity = mine ? '1' : '0.35';
          // The label may be a group: colour its text itself (the text's own fill attribute wins over inheritance).
          for (const el of node.tagName === 'text' ? [node] : node.querySelectorAll?.('text') || []) {
            el.style.fill = mine ? '#7a1f33' : '';
            el.style.fontWeight = mine ? '700' : '';
          }
        }
      }
    
      /** Move the play head to a time in score seconds (keeps playing if it was). */
      seek(sec) {
        this._seek(sec);
      }
    
      /** The measure index under a point on the page (e.g. a click on the score), or -1. */
      measureAtPoint(clientX, clientY) {
        const svg = this.container.querySelector('svg');
        const list = this.osmd.GraphicSheet?.MeasureList;
        if (!svg || !list) return -1;
        const r = svg.getBoundingClientRect();
        const scale = (r.width / (svg.width?.baseVal?.value || r.width)) * 10 * this.osmd.Zoom; // OSMD units are 10 px at zoom 1
        const x = (clientX - r.left) / scale;
        const y = (clientY - r.top) / scale;
        let best = -1;
        let bestDist = Infinity;
        list.forEach((staves, m) => {
          const boxes = (staves || []).filter(Boolean).map((g) => g.PositionAndShape);
          if (!boxes.length) return;
          const left = boxes[0].AbsolutePosition.x + boxes[0].BorderLeft;
          const right = boxes[0].AbsolutePosition.x + boxes[0].BorderRight;
          if (x < left || x > right) return;
          // The system's height: from the top staff to the bottom staff, with room for lyrics below.
          const top = Math.min(...boxes.map((b) => b.AbsolutePosition.y + b.BorderTop)) - 2;
          const bottom = Math.max(...boxes.map((b) => b.AbsolutePosition.y + b.BorderBottom)) + 4;
          const dist = y < top ? top - y : y > bottom ? y - bottom : 0;
          if (dist < bestDist) {
            bestDist = dist;
            best = m;
          }
        });
        return bestDist <= 6 ? best : -1;
      }
    
      /** Metronome click on every beat while playing. */
      setClick(on) {
        this.click = !!on;
        if (this.playing) this._seek(this._now());
        this._emit();
      }
    
      /** Score time in seconds at the play head; negative-going (before startSec) during a count-in. */
      scoreTime() {
        return this.playing ? this._now() : this.position;
      }
    
      /**
       * The sung line as written, first time through (no repeats or extra verses), in the current key: { notes: [{ at,
       * len, midi }] with at/len in whole notes from the start, num, den (time signature), bpm (quarter notes) }.
       * For editing a copy of the tune elsewhere.
       */
      writtenMelody() {
        const sig = this.osmd.Sheet.SourceMeasures[0]?.ActiveTimeSignature;
        const notes = [];
        const seen = new Set();
        for (const e of this.timeline.events) {
          if (e.part !== 'voice' || e.pass !== 1 || seen.has(e.at)) continue;
          seen.add(e.at);
          notes.push({ at: e.at, len: e.len, midi: e.midi + this.transpose });
        }
        notes.sort((a, b) => a.at - b.at);
        return { notes, num: sig?.Numerator || 4, den: sig?.Denominator || 4, bpm: this.timeline.bpm };
      }
    
      /** The melody's notes in order: { sec, dur, midi } in score seconds (before any count-in). */
      voiceNotes() {
        return this.timeline.events.filter((e) => e.part === 'voice').map(({ sec, dur, midi }) => ({ sec, dur, midi: midi + this.transpose + 12 * this.melodyOctave }));
      }
    
      /**
       * Colour the melody's noteheads, e.g. to show which sung notes were right.
       * colors: an array matching voiceNotes() (a CSS color, or null for the default); omit to clear.
       */
      markVoiceNotes(colors = []) {
        const voice = this.timeline.events.filter((e) => e.part === 'voice');
        voice.forEach((e, i) => (e.note.NoteheadColor = colors[i] || undefined));
        this.osmd.render();
        this.cursorStep = -1;
        this._showCursorAt(this.position);
      }
    
      /**
       * Where the melody note at the cursor sits on the page, for drawing feedback on the music: { x, y, space, parent,
       * midi } or null (a rest, nothing drawn yet). x/y = the notehead's centre and `space` = one staff space, in pixels in
       * `parent`'s coordinates (the element the cursor image lives in: append with position:absolute); midi = the pitch
       * to sing there (key and octave applied).
       */
      voiceAnchor() {
        const cur = this.osmd?.cursor;
        const img = cur?.cursorElement;
        const svg = this.container.querySelector('svg');
        if (!this.timeline || !img?.parentElement || !svg || !cur.GNotesUnderCursor) return null;
        const pos = this.scoreTime();
        const e = this.timeline.events.find((v) => v.part === 'voice' && v.sec <= pos + 1e-6 && pos < v.sec + v.dur);
        if (!e) return null;
        const inst = (g) => g.sourceNote?.ParentStaffEntry?.ParentStaff?.ParentInstrument;
        const mine = (cur.GNotesUnderCursor() || []).filter((g) => !g.sourceNote.isRest() && inst(g) === inst({ sourceNote: e.note }));
        // The note itself; else (a tie runs on under the cursor) the same pitch or the nearest one in this part.
        const g = mine.find((q) => q.sourceNote === e.note) || mine.find((q) => q.sourceNote.halfTone === e.note.halfTone) || mine[0];
        if (!g) return null;
        const sr = svg.getBoundingClientRect();
        const parent = img.parentElement;
        const pr = parent.getBoundingClientRect();
        const scale = (sr.width / (svg.width?.baseVal?.value || sr.width)) * 10 * this.osmd.Zoom;
        const a = g.PositionAndShape.AbsolutePosition;
        return {
          x: sr.left - pr.left + parent.scrollLeft + a.x * scale,
          y: sr.top - pr.top + parent.scrollTop + a.y * scale,
          space: scale,
          parent,
          midi: e.midi + this.transpose + 12 * this.melodyOctave,
        };
      }
    
      /**
       * Colour one melody note's notehead in place (no redraw; vi indexes voiceNotes()); null puts it back. The colours are
       * kept across redraws (resize, key change) until clearVoiceNoteColors().
       */
      colorVoiceNote(vi, color) {
        this.headColors = this.headColors ?? new Map();
        if (color) this.headColors.set(vi, color);
        else this.headColors.delete(vi);
        this._paintHead(vi, color || '');
      }
    
      clearVoiceNoteColors() {
        const was = this.headColors;
        this.headColors = new Map();
        if (was) for (const vi of was.keys()) this._paintHead(vi, '');
      }
    
      // The drawn note for each written note, and the melody's notes by their index (looked up again after a redraw).
      _noteGraphics() {
        if (!this.noteGfx) {
          this.noteGfx = new Map();
          for (const staves of this.osmd.GraphicSheet?.MeasureList || [])
            for (const gm of staves || [])
              for (const se of gm?.staffEntries || [])
                for (const gve of se.graphicalVoiceEntries || []) for (const gn of gve.notes || []) this.noteGfx.set(gn.sourceNote, gn);
        }
        this.voiceByVi = this.voiceByVi ?? new Map(this.timeline.events.filter((e) => e.part === 'voice').map((e) => [e.vi, e]));
      }
    
      _paintHead(vi, color) {
        this._noteGraphics();
        const e = this.voiceByVi.get(vi);
        const heads = e && this.noteGfx.get(e.note)?.getNoteheadSVGs?.();
        for (const head of heads || []) {
          head.style.fill = color;
          for (const k of head.querySelectorAll('*')) k.style.fill = color;
        }
      }
    
      setPart(part, on) {
        this.parts[part] = !!on;
        if (this.playing) this._seek(this._now()); // reschedule without the muted part
        this._emit();
      }
    
      /** Loop measures `from`..`to` (0-based, inclusive). Pass null to stop looping. */
      setLoop(from, to) {
        this.lap = 1;
        if (this.echo) this._endEcho();
        if (from === null || from === undefined) {
          this.loop = null;
        } else {
          const last = this.timeline.measureStarts.length - 1;
          const a = Math.max(0, Math.min(from, last));
          const b = Math.max(a, Math.min(to, last));
          // Loop these measures as they come in the verse being sung now (or their first appearance).
          const ms = this.timeline.measures;
          const first = this._instanceOf(a);
          const startIdx = first ? ms.indexOf(first) : 0;
          let endIdx = ms.findIndex((pm, k) => k >= startIdx && pm.m === b);
          if (endIdx < 0) endIdx = startIdx;
          this.loop = { from: a, to: b, startIdx, endIdx };
          const { start, end } = this._loopBounds();
          if (this.position < start || this.position >= end) this._seek(start);
        }
        this._emit();
      }
    
      /**
       * Loop practice that speeds up: each time round a loop adds `step` to the speed (0.05 = 5%), up to `top` (full
       * speed). Start slow with setTempo, then setLoop. 0 = the same speed every time.
       */
      setSpeedUp(step, top = 1) {
        this.speedUp = Math.max(0, Number(step) || 0);
        this.speedTop = top;
        this._emit();
      }
    
      /**
       * Echo practice: each phrase ({ startIdx, endIdx } performed measures, from phrases.js findPhrases) is played once
       * with the melody, then again without it for the singer to sing back, a beat's breath between; then the next phrase.
       * Starts at phrase `from`. Pass null to stop (the melody setting is restored). Not with a recording.
       */
      setEcho(phrases, { from = 0 } = {}) {
        if (!phrases?.length || this.rec) {
          this._endEcho();
          return;
        }
        const wasPlaying = this.playing;
        if (wasPlaying) this.pause();
        const melody = this.echo ? this.echo.melody : this.parts.voice;
        this.echo = { phrases, i: Math.max(0, Math.min(from, phrases.length - 1)), turn: false, melody };
        this.lap = 1;
        this._echoLoop();
        this.position = this._loopBounds().start;
        this._showCursorAt(this.position);
        if (wasPlaying) this.play();
        this._emit();
      }
    
      _echoLoop() {
        const e = this.echo;
        const p = e.phrases[e.i];
        const ms = this.timeline.measures;
        this.loop = { from: ms[p.startIdx].m, to: ms[p.endIdx].m, startIdx: p.startIdx, endIdx: p.endIdx };
        this.parts.voice = !e.turn;
      }
    
      _endEcho() {
        if (!this.echo) return;
        this.parts.voice = this.echo.melody;
        this.echo = null;
        this.loop = null;
        this._emit();
      }
    
      // The loop came round: count it, speed up or move echo practice on. Returns the pause before the next time round
      // (seconds), or null when echo practice has run out of phrases.
      _nextLap() {
        this.lap++;
        const e = this.echo;
        if (e) {
          if (!e.turn) e.turn = true;
          else {
            e.turn = false;
            e.i++;
          }
          if (e.i >= e.phrases.length) {
            this._endEcho();
            this.position = this.timeline.measures[e.phrases[e.phrases.length - 1].endIdx + 1]?.start ?? this.timeline.total;
            return null;
          }
          this._echoLoop();
          this._emit();
          return this.timeline.firstBeat / this.tempo; // a beat to breathe
        }
        if (this.speedUp && this.tempo < this.speedTop) this.tempo = Math.min(this.speedTop, Math.round((this.tempo + this.speedUp) * 100) / 100);
        this._emit();
        return 0;
      }
    
      /**
       * The singer's own recording, to hear with the music: { buffer (an AudioBuffer from decodeTake), scoreStart (score
       * time of its first sample), lag (seconds the voice in it lags the music the singer heard: output + input latency),
       * tempo, transpose (what it was sung at), on }. While `on`, playing at that tempo and key plays it in time with the
       * parts from wherever playback starts (loops too). Pass null to forget it.
       */
      setTake(take) {
        this.take = take || null;
        if (this.playing) this._seek(this._now());
        this._emit();
      }
    
      /** Decode a recording (ArrayBuffer) on this player's audio clock, for setTake. */
      async decodeTake(data) {
        this._ensureAudio();
        return this.ctx.decodeAudioData(data);
      }
    
      _startTake(sec) {
        const k = this.take;
        if (!k?.on || Math.abs(k.tempo - this.tempo) > 1e-3 || k.transpose !== this.transpose) return;
        const off = (sec - k.scoreStart) / this.tempo + k.lag; // where the take is at score time `sec`
        if (off >= k.buffer.duration) return;
        const src = this.ctx.createBufferSource();
        src.buffer = k.buffer;
        const gain = this.ctx.createGain();
        gain.gain.value = k.level ?? 1;
        src.connect(gain).connect(this.ctx.destination);
        const when = this.startCtx + Math.max(0, -off);
        src.start(when, Math.max(0, off));
        this._track([src], gain, when + k.buffer.duration + 1);
      }
    
      /** The melody guide's sound: a key of SOUNDS (the accompaniment stays piano, other choir parts "oo"). */
      setSound(sound) {
        if (!SOUNDS[sound]) return;
        this.sound = sound;
        if (this.playing) this._seek(this._now());
      }
    
      /** Play the singer's first note (in the current key) so they can find their pitch. */
      playStartingNote(seconds = 1.6) {
        const midi = this.info().firstVoiceMidi;
        if (midi === null) return;
        this._ensureAudio();
        if (this.ctx.state === 'suspended') this.ctx.resume();
        const t = this.ctx.currentTime + 0.03;
        this.noteUntil = t + seconds + 0.5;
        const sung = midi + this.transpose + 12 * this.melodyOctave;
        this._note(this.sound, sung, t, seconds, this.ctx.destination, this.sound === 'piano' ? 1.6 : 1);
      }
    
      /**
       * True while the starting note can be heard: for VoiceAnalyzer.setIgnore, so a microphone without
       * headphones doesn't take it for the singer. (Playback itself isn't covered: use headphones.)
       */
      sounding() {
        if (!this.ctx || !this.noteUntil) return false;
        const lat = Math.max(0, Math.min(0.5, (this.ctx.outputLatency || 0) + (this.ctx.baseLatency || 0)));
        return this.ctx.currentTime - lat < this.noteUntil + 0.15;
      }
    
      destroy() {
        this.pause();
        this.rec?.audio.pause();
        this.ctx?.close();
        this.osmd.clear?.();
      }
    
      // ---- Internals -------------------------------------------------------------
    
      _loopBounds() {
        const ms = this.timeline.measures;
        const end = ms[this.loop.endIdx + 1];
        return { start: ms[this.loop.startIdx].start, end: end ? end.start : this.timeline.total };
      }
    
      // A written measure as it is played in the current verse (or its first appearance).
      _instanceOf(m) {
        const ms = this.timeline.measures;
        return ms.find((pm) => pm.m === m && pm.pass === (this.pass || 1)) || ms.find((pm) => pm.m === m) || null;
      }
    
      _seek(sec) {
        const wasPlaying = this.playing;
        if (wasPlaying) this.pause();
        this.position = Math.max(0, Math.min(sec, this.timeline.total));
        this._showCursorAt(this.position);
        if (wasPlaying) this.play();
        this._emit();
      }
    
      _now() {
        if (this.rec) return this.rec.map.toScore(this.rec.audio.currentTime);
        return this.startSec + (this.ctx.currentTime - this.startCtx) * this.tempo;
      }
    
      _startFrom(sec, lead = 0) {
        this.startSec = sec;
        this.startCtx = this.ctx.currentTime + 0.06 + lead;
        const ev = this.timeline.events;
        let i = 0;
        while (i < ev.length && ev[i].sec < sec - 1e-6) i++;
        this.next = i;
        const cl = this.timeline.clicks;
        let c = 0;
        while (c < cl.length && cl[c].sec < sec - 1e-6) c++;
        this.nextClick = c;
        this._startTake(sec);
      }
    
      _tick() {
        const now = this._now();
        const end = this.loop ? this._loopBounds().end : this.timeline.total;
        if (now >= end) {
          if (this.loop) {
            this._silence();
            const lead = this._nextLap();
            if (lead === null) {
              // Echo practice finished: stop at the end of the last phrase.
              this.pause();
              return;
            }
            this._startFrom(this._loopBounds().start, lead);
          } else {
            this.pause();
            this.position = this.timeline.total;
            this._emit();
          }
          return;
        }
        const horizon = now + LOOKAHEAD * this.tempo;
        const ev = this.timeline.events;
        while (this.next < ev.length && ev[this.next].sec <= horizon && ev[this.next].sec < end) {
          const e = ev[this.next++];
          if (!this.parts[e.part]) continue;
          const at = this.startCtx + (e.sec - this.startSec) / this.tempo;
          const dur = Math.min(e.dur, end - e.sec) / this.tempo;
          if (e.part === 'voice') this._note(this.sound, e.midi + this.transpose + 12 * this.melodyOctave, at, dur, this.voiceBus, this.sound === 'piano' ? 1.5 : 1);
          else if (e.part === 'choir') this._note('voice', e.midi + this.transpose, at, dur, this.choirBus);
          else this._note('piano', e.midi + this.transpose, at, dur, this.pianoBus, 2.2);
        }
        const cl = this.timeline.clicks;
        while (this.nextClick < cl.length && cl[this.nextClick].sec <= horizon && cl[this.nextClick].sec < end - 1e-3) {
          const c = cl[this.nextClick++];
          if (this.click) this._click(this.startCtx + (c.sec - this.startSec) / this.tempo, c.accent);
        }
      }
    
      // A short woodblock-like tick, higher on the downbeat.
      _click(at, accent) {
        const ctx = this.ctx;
        const o = ctx.createOscillator();
        o.type = 'sine';
        o.frequency.value = accent ? 1500 : 1000;
        const env = ctx.createGain();
        env.gain.setValueAtTime(0, at);
        env.gain.linearRampToValueAtTime(accent ? 0.5 : 0.32, at + 0.002);
        env.gain.exponentialRampToValueAtTime(0.001, at + 0.05);
        o.connect(env).connect(this.clickBus);
        o.start(at);
        this._track([o], env, at + 0.06);
      }
    
      _ensureAudio() {
        routeAudioAsMedia(); // every Play/Starting note is a tap, so this runs inside one
        if (this.ctx) return;
        const Ctx = window.AudioContext || window.webkitAudioContext;
        this.ctx = new Ctx();
        const comp = this.ctx.createDynamicsCompressor();
        comp.connect(this.ctx.destination);
        this.voiceBus = this.ctx.createGain();
        this.voiceBus.gain.value = 0.55;
        this.pianoBus = this.ctx.createGain();
        this.pianoBus.gain.value = 0.32;
        this.clickBus = this.ctx.createGain();
        this.clickBus.gain.value = 0.6;
        this.choirBus = this.ctx.createGain();
        this.choirBus.gain.value = 0.22;
        this.choirBus.connect(comp);
        this.voiceBus.connect(comp);
        this.pianoBus.connect(comp);
        this.clickBus.connect(comp);
      }
    
      _track(nodes, gain, stopAt) {
        const entry = { nodes, gain };
        this.active.add(entry);
        nodes[0].onended = () => this.active.delete(entry);
        for (const n of nodes) n.stop(stopAt);
      }
    
      _silence() {
        if (!this.ctx) return;
        const t = this.ctx.currentTime;
        for (const { nodes, gain } of this.active) {
          gain.gain.cancelScheduledValues(t);
          gain.gain.setTargetAtTime(0, t, 0.015);
          for (const n of nodes) {
            try { n.stop(t + 0.08); } catch {}
          }
        }
        this.active.clear();
      }
    
      // One note of a practice sound (see playSound), tracked so pause/seek can silence it.
      _note(sound, midi, at, dur, out, level = 1) {
        const { nodes, gain, stopAt } = playSound(this.ctx, out, sound, midi, at, dur, level);
        this._track(nodes, gain, stopAt);
      }
    
      // Keep OSMD's cursor on the note being played.
      _showCursorAt(sec) {
        const steps = this.timeline?.steps;
        if (!steps?.length) return;
        let lo = 0;
        let hi = steps.length - 1;
        while (lo < hi) {
          const mid = (lo + hi + 1) >> 1;
          if (steps[mid].sec <= sec + 1e-6) lo = mid;
          else hi = mid - 1;
        }
        // The cursor follows OSMD's own walk of the score; extra verses map back onto the repeated
        // section's positions, so step its iterator there (one visual update, not one per step).
        const cursor = this.osmd.cursor;
        const target = steps[lo].walk;
        if (this.cursorStep < 0 || target < this.cursorStep) {
          cursor.reset();
          cursor.show();
          this.cursorStep = 0;
        }
        const moved = this.cursorStep !== target;
        if (moved) {
          while (this.cursorStep < target && !cursor.Iterator.EndReached) {
            cursor.Iterator.moveToNext();
            this.cursorStep++;
          }
          cursor.update();
        }
        this.measure = steps[lo].measure;
        this.pass = steps[lo].pass;
        if (this.shownVerse !== this.pass) this._markVerse();
        // Which performed measure this is.
        const ms = this.timeline.measures;
        let a = 0;
        let b = ms.length - 1;
        while (a < b) {
          const mid = (a + b + 1) >> 1;
          if (ms[mid].start <= sec + 1e-6) a = mid;
          else b = mid - 1;
        }
        this.performedIndex = a;
        if (moved && this.followEl) this._scrollBoxToCursor();
      }
    
      _emit() {
        if (!this.timeline) return;
        this.onChange({
          playing: this.playing,
          measure: this.measure ?? 0,
          measures: this.timeline.measureStarts.length,
          // Repeats and verses: which pass this is, how many verses, and the place in the whole performance.
          pass: this.pass ?? 1,
          verses: this.timeline.verses,
          passes: this.timeline.passes,
          performed: this.performedIndex ?? 0,
          performedCount: this.timeline.measures.length,
          tempo: this.tempo,
          bpm: Math.round(this.timeline.bpm * this.tempo),
          transpose: this.transpose,
          melodyOctave: this.melodyOctave,
          parts: { ...this.parts },
          myPart: this.myPart,
          click: this.click,
          loop: this.loop ? { ...this.loop } : null,
          lap: this.lap,
          speedUp: this.speedUp,
          echo: this.echo ? { phrase: this.echo.i, phrases: this.echo.phrases.length, turn: this.echo.turn } : null,
        });
      }
    }

    return { SOUNDS, playSwell, playSound, guessLanguage, routeAudioAsMedia, ScorePlayer };
  })();
  var mod_common = (function () {
    // Shared pieces for the Practice Room trainers: seeded randomness, voice types and a small synth.
    // Framework-free; its one import is the practice sounds shared with the score player (an AlloFlow
    // port needs both files).
    var playSound = mod_score_player.playSound, playSwell = mod_score_player.playSwell, SOUNDS = mod_score_player.SOUNDS;
    // ---- The practice sound (one choice for the whole Practice Room) ------------------------
    const SOUND_KEY = 'rp-sound';
    
    /** The visitor's chosen practice sound: a key of SOUNDS ('piano' unless they picked another). */
    function loadSound() {
      try {
        const v = localStorage.getItem(SOUND_KEY);
        return v && SOUNDS[v] ? v : 'piano';
      } catch {
        return 'piano';
      }
    }
    
    /** Remember a new choice and tell every player and trainer on the page (event 'sound:change'). */
    function saveSound(sound) {
      if (!SOUNDS[sound]) return;
      try {
        localStorage.setItem(SOUND_KEY, sound);
      } catch (e) { console.warn('[Singing] sound preset storage write failed:', (e && e.name) || 'Error'); }
      document.dispatchEvent(new CustomEvent('sound:change', { detail: sound }));
    }
    
    
    
    // ---- Seeded randomness -------------------------------------------------------------
    // The same seed always gives the same exercise, so a teacher can hand out a code (or a link)
    // and every student gets the identical melody or rhythm.
    
    /** FNV-1a: a string to a 32-bit seed. */
    function hashSeed(str) {
      let h = 0x811c9dc5;
      for (let i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 0x01000193);
      }
      return h >>> 0;
    }
    
    /** mulberry32: a fast, good-enough PRNG returning numbers in [0, 1). */
    function seededRandom(seed) {
      let a = typeof seed === 'number' ? seed >>> 0 : hashSeed(String(seed));
      const rand = () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
      rand.int = (lo, hi) => lo + Math.floor(rand() * (hi - lo + 1)); // inclusive
      rand.pick = (list) => list[Math.floor(rand() * list.length)];
      /** Pick from [[value, weight], ...]. */
      rand.weighted = (pairs) => {
        const total = pairs.reduce((s, [, w]) => s + Math.max(0, w), 0);
        let r = rand() * total;
        for (const [v, w] of pairs) {
          r -= Math.max(0, w);
          if (r < 0) return v;
        }
        return pairs[pairs.length - 1][0];
      };
      return rand;
    }
    
    // No 0/O, 1/I/L: codes are read aloud and typed by students.
    const CODE_CHARS = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
    
    /** A short, friendly exercise code like "K7QX2". */
    function newCode(length = 5) {
      const buf = new Uint32Array(length);
      crypto.getRandomValues(buf);
      return Array.from(buf, (n) => CODE_CHARS[n % CODE_CHARS.length]).join('');
    }
    
    /** Today's date as YYYYMMDD in the visitor's own time zone (not UTC). */
    function todayStamp(d = new Date()) {
      return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
    }
    
    // ---- Voice types -------------------------------------------------------------------
    // Comfortable practice ranges (MIDI), deliberately inside the full professional ranges.
    // Tenors read treble clef an octave down; baritones and basses read bass clef.
    
    const VOICE_TYPES = {
      soprano: { label: 'Soprano', low: 60, high: 79, clef: 'treble' },
      mezzo: { label: 'Mezzo-soprano', low: 57, high: 76, clef: 'treble' },
      alto: { label: 'Alto', low: 53, high: 72, clef: 'treble' },
      tenor: { label: 'Tenor', low: 48, high: 67, clef: 'treble8' },
      baritone: { label: 'Baritone', low: 45, high: 64, clef: 'bass' },
      bass: { label: 'Bass', low: 40, high: 60, clef: 'bass' },
    };
    
    const VOICE_KEY = 'rp-voice-type';
    
    function loadVoiceType() {
      try {
        const v = localStorage.getItem(VOICE_KEY);
        return VOICE_TYPES[v] ? v : 'mezzo';
      } catch {
        return 'mezzo';
      }
    }
    
    function saveVoiceType(v) {
      try {
        localStorage.setItem(VOICE_KEY, v);
      } catch (e) { console.warn('[Singing] voice type storage write failed:', (e && e.name) || 'Error'); }
    }
    
    // ---- Notes -------------------------------------------------------------------------
    
    const NAMES = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
    const SHARP_NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
    const FLAT_NAMES = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
    /** Note name with octave. spelling: 'sharps' or 'flats' to follow a key; by default the common mix. */
    const noteLabel = (midi, spelling) =>
      `${(spelling === 'sharps' ? SHARP_NAMES : spelling === 'flats' ? FLAT_NAMES : NAMES)[((midi % 12) + 12) % 12]}${Math.floor(midi / 12) - 1}`;
    const midiToHz = (midi) => 440 * Math.pow(2, (midi - 69) / 12);
    
    // ---- A small synth -----------------------------------------------------------------
    
    /**
     * iPhones and iPads mute Web Audio when the side switch is on silent (videos still play), so
     * declare the sound as media playback (Safari 17+) and, on older iOS, start a silent looping
     * <audio> element that moves the page into the media channel. Must run inside a tap.
     * (Same as routeAudioAsMedia in score-player.js; each module stays import-free.)
     */
    function routeAudioAsMedia() {
      try {
        if (navigator.audioSession && navigator.audioSession.type === 'auto') navigator.audioSession.type = 'playback';
      } catch {}
      const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && 'ontouchend' in document);
      if (!ios) return;
      // Already made: play it again if iOS refused the first time (it does when a finger is only going down).
      if (routeAudioAsMedia.el) {
        if (routeAudioAsMedia.el.paused) routeAudioAsMedia.el.play().catch(() => {});
        return;
      }
      const n = 2000; // a quarter second of silent 8 kHz, 8-bit WAV
      const bytes = new Uint8Array(44 + n);
      const dv = new DataView(bytes.buffer);
      const put = (at, s) => [...s].forEach((ch, i) => (bytes[at + i] = ch.charCodeAt(0)));
      put(0, 'RIFF');
      dv.setUint32(4, 36 + n, true);
      put(8, 'WAVEfmt ');
      dv.setUint32(16, 16, true);
      dv.setUint16(20, 1, true);
      dv.setUint16(22, 1, true);
      dv.setUint32(24, 8000, true);
      dv.setUint32(28, 8000, true);
      dv.setUint16(32, 1, true);
      dv.setUint16(34, 8, true);
      put(36, 'data');
      dv.setUint32(40, n, true);
      bytes.fill(128, 44);
      let bin = '';
      bytes.forEach((b) => (bin += String.fromCharCode(b)));
      const el = document.createElement('audio');
      el.setAttribute('x-webkit-airplay', 'deny');
      el.loop = true;
      el.src = 'data:audio/wav;base64,' + btoa(bin);
      el.play().catch(() => {});
      routeAudioAsMedia.el = el;
    }
    // One AudioContext per page; every sound is scheduled on its clock so rhythms stay exact.
    
    class Tones {
      get ctx() {
        if (!this._ctx) {
          this._ctx = new (window.AudioContext || window.webkitAudioContext)();
          this.out = this._ctx.createDynamicsCompressor();
          // Everything passes one last gain, so hush() can fade whatever is sounding without a click.
          this.master = this._ctx.createGain();
          this.out.connect(this.master);
          this.master.connect(this._ctx.destination);
          this._armUnlock();
        }
        return this._ctx;
      }
    
      // Browsers only let sound start from a real gesture, and on phones a finger going DOWN doesn't count (iPhones
      // need it to lift: touchend/pointerup/click). A piano key reacts on the way down, so start the audio again on
      // the next gesture that counts, and keep the iPhone's media routing (silent switch) trying too.
      _armUnlock() {
        if (typeof document === 'undefined') return;
        const unlock = () => {
          routeAudioAsMedia();
          const c = this._ctx;
          if (!c || c.state === 'running') {
            for (const ev of EVENTS) document.removeEventListener(ev, unlock, true);
            return;
          }
          c.resume().catch(() => {});
        };
        const EVENTS = ['pointerup', 'touchend', 'click', 'keydown'];
        for (const ev of EVENTS) document.addEventListener(ev, unlock, true);
      }
    
      async ready() {
        routeAudioAsMedia();
        const c = this.ctx;
        if (c.state !== 'running') {
          // resume() may be refused (iPhone: a finger going down) or wait for a gesture: either way, carry on once the
          // audio really runs, which the next lift, click or key press brings (see #armUnlock).
          const running = new Promise((resolve) => {
            const on = () => {
              if (c.state !== 'running') return;
              c.removeEventListener('statechange', on);
              resolve();
            };
            c.addEventListener('statechange', on);
          });
          c.resume().catch(() => {});
          if (c.state !== 'running') await running;
        }
        // resume() can resolve before the audio clock starts moving (seconds, on a busy device).
        // Anything scheduled or timed before then drifts, so wait until the clock is really running.
        const t0 = performance.now();
        while (performance.now() - t0 < 4000) {
          const ts = c.getOutputTimestamp?.();
          if (c.currentTime > 0.02 && (!ts || ts.contextTime > 0)) break;
          await new Promise((r) => setTimeout(r, 20));
        }
        return c;
      }
    
      now() {
        return this.ctx.currentTime;
      }
    
      // Until when (audio clock) something this synth scheduled can still be heard, tail included.
      _busy(end) {
        this.until = Math.max(this.until || 0, end);
      }
    
      /**
       * True while one of these sounds can be heard (or is about to start): pass it to
       * VoiceAnalyzer.setIgnore so a microphone without headphones doesn't take the site's own piano
       * or chime for the singer. Allows for speaker delay and the analysis window.
       */
      sounding() {
        const c = this._ctx;
        if (!c || !this.until) return false;
        const lat = Math.max(0, Math.min(0.5, (c.outputLatency || 0) + (c.baseLatency || 0)));
        return c.currentTime - lat < this.until + 0.15;
      }
    
      /**
       * The audio-clock time the listener was HEARING when an input event happened. People tap along
       * to the speakers, which run behind the clock (Bluetooth by 0.2 s or more), so taps are compared
       * with what was audible, not with what was being scheduled.
       */
      heardTime(timeStamp) {
        const c = this.ctx;
        const ts = c.getOutputTimestamp?.();
        // getOutputTimestamp pairs the context time now leaving the speakers with a performance.now() time.
        if (ts && ts.performanceTime > 0 && typeof timeStamp === 'number') return ts.contextTime + (timeStamp - ts.performanceTime) / 1000;
        return c.currentTime - Math.max(0, Math.min(0.4, (c.outputLatency || 0) + (c.baseLatency || 0)));
      }
    
      /**
       * A note in the visitor's chosen practice sound (piano unless they picked another; see loadSound).
       * Pass `sound` to force one.
       */
      piano(midi, at = this.now(), dur = 0.9, level = 1, sound = loadSound()) {
        const { nodes, stopAt } = playSound(this.ctx, this.out, sound, midi, at, dur, level * 1.6);
        this._track(nodes, stopAt);
      }
    
      /** A messa di voce guide: one note swelling from very soft to full and back over `dur` (see playSwell). */
      swell(midi, at = this.now(), dur = 6, level = 0.75, sound = loadSound()) {
        const { nodes, stopAt } = playSwell(this.ctx, this.out, sound, midi, at, dur, level * 1.6);
        this._track(nodes, stopAt);
      }
    
      // Notes that are sounding or scheduled, so hush() can end them early.
      _live = new Set();
      _track(nodes, stopAt) {
        for (const n of nodes) {
          n.stop(stopAt);
          this._live.add(n);
          n.addEventListener?.('ended', () => this._live.delete(n));
        }
        this._busy(stopAt);
      }
    
      /**
       * Silence every note that is sounding or already scheduled (a long guide note would otherwise ring on after
       * "Stop"): a 40 ms fade, the notes ended, the level restored for whatever plays next (from 60 ms on).
       */
      hush() {
        const c = this._ctx;
        if (!c || !this._live.size) return;
        const t = c.currentTime;
        const g = this.master.gain;
        g.cancelScheduledValues(t);
        g.setValueAtTime(g.value, t);
        g.linearRampToValueAtTime(0, t + 0.04);
        g.setValueAtTime(1, t + 0.06);
        for (const n of this._live) {
          try {
            n.stop(t + 0.05);
          } catch {}
        }
        this._live.clear();
        this.until = Math.min(this.until || 0, t + 0.06);
      }
    
      chord(midis, at = this.now(), dur = 1.2) {
        midis.forEach((m) => this.piano(m, at, dur, 0.55));
      }
    
      /** Metronome tick, higher on the downbeat. */
      click(at = this.now(), accent = false, level = 1) {
        const c = this.ctx;
        const o = c.createOscillator();
        o.frequency.value = accent ? 1500 : 1000;
        const env = c.createGain();
        env.gain.setValueAtTime(0, at);
        env.gain.linearRampToValueAtTime((accent ? 0.45 : 0.28) * level, at + 0.002);
        env.gain.exponentialRampToValueAtTime(0.001, at + 0.05);
        o.connect(env).connect(this.out);
        o.start(at);
        o.stop(at + 0.06);
        this._busy(at + 0.08);
      }
    
      /** A woodblock-ish knock for rhythm patterns, distinct from the metronome. */
      knock(at = this.now(), level = 1) {
        const c = this.ctx;
        const o = c.createOscillator();
        o.type = 'triangle';
        o.frequency.setValueAtTime(820, at);
        o.frequency.exponentialRampToValueAtTime(520, at + 0.06);
        const env = c.createGain();
        env.gain.setValueAtTime(0, at);
        env.gain.linearRampToValueAtTime(0.6 * level, at + 0.002);
        env.gain.exponentialRampToValueAtTime(0.001, at + 0.12);
        o.connect(env).connect(this.out);
        o.start(at);
        o.stop(at + 0.14);
        this._busy(at + 0.16);
      }
    
      /**
       * A soft, warm "ding" for success: two round bell tones a sixth apart (E5, then C6), a gentle 12 ms swell
       * instead of a hammer strike, the highest overtones filtered off and a long quiet fade; about 7 dB quieter than
       * the old piano chime (C6 + G6, bright and sharp), measured offline through the output compressor.
       */
      chime(at = this.now()) {
        const c = this.ctx;
        const bus = c.createGain();
        bus.gain.value = 0.14;
        const soft = c.createBiquadFilter();
        soft.type = 'lowpass';
        soft.frequency.value = 2600;
        bus.connect(soft).connect(this.out);
        const bell = (midi, t, level) => {
          const f = 440 * Math.pow(2, (midi - 69) / 12);
          // A struck bell's fundamental rings longest; its octave and a soft high partial fade sooner.
          for (const [mult, gain, ring] of [[1, 1, 1.7], [2, 0.16, 0.8], [3, 0.04, 0.35]]) {
            const o = c.createOscillator();
            o.type = 'sine';
            o.frequency.value = f * mult;
            const env = c.createGain();
            env.gain.setValueAtTime(0, t);
            env.gain.linearRampToValueAtTime(level * gain, t + 0.012);
            env.gain.exponentialRampToValueAtTime(0.0005, t + ring);
            o.connect(env).connect(bus);
            o.start(t);
            o.stop(t + ring + 0.05);
          }
        };
        bell(76, at, 1);
        bell(84, at + 0.11, 0.8);
        this._busy(at + 1.85);
      }
    }

    return { loadSound, saveSound, hashSeed, seededRandom, newCode, todayStamp, VOICE_TYPES, loadVoiceType, saveVoiceType, noteLabel, midiToHz, routeAudioAsMedia, Tones, SOUNDS };
  })();
  var mod_rhythm = (function () {
    // Rhythm clap-back: seeded rhythm generator, notation (MusicXML) and the tap scorer.
    // scoreRhythm() is ported from AlloFlow's Music Lab (stem_tool_music.js), where it has its own tests.
    
    // Durations are in sixteenths (4 = a quarter note). A cell fills one beat or more; 'r' marks a rest.
    // Simple time: the beat is a quarter (4). Compound time (6/8): the beat is a dotted quarter (6).
    const SIMPLE_CELLS = [
      { d: [4], level: 1 },
      { d: [8], level: 1 },
      { d: ['r4'], level: 1 },
      { d: [2, 2], level: 2 },
      { d: [6, 2], level: 2 },
      { d: [12], level: 2 },
      { d: ['r2', 2], level: 3 },
      { d: [3, 1], level: 3 },
      { d: [2, 1, 1], level: 3 },
      { d: [1, 1, 2], level: 3 },
      { d: [1, 1, 1, 1], level: 3 },
      { d: [2, 4, 2], level: 4 }, // syncopation across the beat
      { d: [1, 2, 1], level: 4 },
      { d: [1, 3], level: 4 }, // Scotch snap
      { d: ['r1', 1, 2], level: 4 },
      { d: [2, 'r2'], level: 4 },
    ];
    const COMPOUND_CELLS = [
      { d: [6], level: 1 },
      { d: [12], level: 1 },
      { d: [4, 2], level: 1 },
      { d: [2, 2, 2], level: 2 },
      { d: ['r6'], level: 2 },
      { d: [3, 1, 2], level: 3 },
      { d: [2, 4], level: 3 },
      { d: ['r2', 2, 2], level: 3 },
      { d: [1, 1, 2, 2], level: 4 },
      { d: [2, 1, 1, 2], level: 4 },
      { d: [2, 'r2', 2], level: 4 },
    ];
    
    const METERS = {
      '4/4': { beats: 4, beat: 4, num: 4, den: 4 },
      '3/4': { beats: 3, beat: 4, num: 3, den: 4 },
      '2/4': { beats: 2, beat: 4, num: 2, den: 4 },
      '6/8': { beats: 2, beat: 6, num: 6, den: 8 },
    };
    
    const RHYTHM_LEVELS = [
      { level: 1, name: 'Level 1: quarters and halves', meters: ['4/4', '3/4'], bars: 1 },
      { level: 2, name: 'Level 2: eighth notes and dots', meters: ['4/4', '3/4', '2/4'], bars: 1 },
      { level: 3, name: 'Level 3: sixteenths and rests', meters: ['4/4', '3/4', '6/8'], bars: 2 },
      { level: 4, name: 'Level 4: syncopation', meters: ['4/4', '3/4', '6/8', '2/4'], bars: 2 },
    ];
    
    /**
     * Generate a rhythm. Returns { meter, bars: [[{ dur, rest }]], onsets: [beats...], beats }.
     * Onsets are in beats from the start (the unit the scorer works in).
     * length: how many bars (1, 2, 4, 8 ...); omitted = the level's own length.
     */
    function generateRhythm(rand, level, meterName, length) {
      const L = RHYTHM_LEVELS[Math.max(0, Math.min(RHYTHM_LEVELS.length - 1, level - 1))];
      const meter = METERS[meterName || rand.pick(L.meters)] || METERS['4/4'];
      const name = Object.keys(METERS).find((k) => METERS[k] === meter);
      const cells = (meter.beat === 6 ? COMPOUND_CELLS : SIMPLE_CELLS).filter((c) => c.level <= L.level);
      const barLen = meter.beats * meter.beat;
      // A 2/4 bar is too short to be a rhythm by itself (at level 1 only "two quarter notes" would pass), so 2/4
      // always gets two bars and a bar there may hold a single note.
      const short = barLen <= 8;
      const asked = Number.isInteger(length) && length >= 1 && length <= 16 ? length : L.bars;
      const barCount = Math.max(asked, short ? 2 : 1);
      const minNotes = short ? 1 : 2;
      const bars = [];
      for (let b = 0; b < barCount; b++) {
        for (let attempt = 0; attempt < 40; attempt++) {
          const bar = [];
          let pos = 0;
          while (pos < barLen) {
            const fits = cells.filter((c) => {
              const len = c.d.reduce((s, x) => s + dur(x), 0);
              // Cells longer than a beat start where they read clearly: on a multiple of their own length.
              return pos + len <= barLen && (len <= meter.beat || pos % len === 0);
            });
            // Favour cells at the student's level so each level actually sounds different.
            const cell = rand.weighted(fits.map((c) => [c, c.level === L.level ? 3 : 1 + (c.d.length > 1 ? 0.5 : 0)]));
            for (const x of cell.d) bar.push({ dur: dur(x), rest: typeof x === 'string' });
            pos += cell.d.reduce((s, x) => s + dur(x), 0);
          }
          const notes = bar.filter((n) => !n.rest).length;
          // Begin the first bar on a note, keep at least two notes per bar (one in a short bar), and not too many rests.
          if ((b === 0 && bar[0].rest) || notes < minNotes || bar.filter((n) => n.rest).length > 2) continue;
          // Avoid a bar identical to the previous one (boring) unless we're out of tries.
          if (b > 0 && attempt < 30 && JSON.stringify(bar) === JSON.stringify(bars[b - 1])) continue;
          bars.push(bar);
          break;
        }
        // Out of tries (rare): a plain bar of beats, never a missing bar.
        if (bars.length === b) bars.push(Array.from({ length: meter.beats }, () => ({ dur: meter.beat, rest: false })));
      }
      const onsets = [];
      let pos = 0;
      for (const bar of bars)
        for (const n of bar) {
          if (!n.rest) onsets.push(pos / meter.beat);
          pos += n.dur;
        }
      return { meter: name, num: meter.num, den: meter.den, beatsPerBar: meter.beats, beatUnit: meter.beat, bars, onsets, beats: pos / meter.beat };
    }
    
    function dur(x) {
      return typeof x === 'string' ? Number(x.slice(1)) : x;
    }
    
    const TYPES = { 1: ['16th', 0], 2: ['eighth', 0], 3: ['eighth', 1], 4: ['quarter', 0], 6: ['quarter', 1], 8: ['half', 0], 12: ['half', 1], 16: ['whole', 0] };
    
    /** MusicXML for a one-line rhythm staff (percussion clef). */
    function rhythmToMusicXML(r, bpm) {
      const measures = r.bars
        .map((bar, i) => {
          const attrs =
            i === 0
              ? `<attributes><divisions>4</divisions><key><fifths>0</fifths></key><time><beats>${r.num}</beats><beat-type>${r.den}</beat-type></time><clef><sign>percussion</sign></clef><staff-details><staff-lines>1</staff-lines></staff-details></attributes>` +
                `<direction placement="above"><direction-type><metronome><beat-unit>quarter</beat-unit>${r.beatUnit === 6 ? '<beat-unit-dot/>' : ''}<per-minute>${bpm}</per-minute></metronome></direction-type><sound tempo="${r.beatUnit === 6 ? bpm * 1.5 : bpm}"/></direction>`
              : '';
          const beams = beamsFor(bar, r.beatUnit);
          const notes = bar
            .map((n, k) => {
              const [type, dots] = TYPES[n.dur];
              const dot = dots ? '<dot/>' : '';
              if (n.rest) return `<note><rest/><duration>${n.dur}</duration><type>${type}</type>${dot}</note>`;
              return `<note><unpitched><display-step>E</display-step><display-octave>4</display-octave></unpitched><duration>${n.dur}</duration><type>${type}</type>${dot}<stem>up</stem>${beams[k] || ''}</note>`;
            })
            .join('');
          const end = i === r.bars.length - 1 ? '<barline location="right"><bar-style>light-heavy</bar-style></barline>' : '';
          return `<measure number="${i + 1}">${attrs}${notes}${end}</measure>`;
        })
        .join('');
      return xmlDoc('Rhythm', measures);
    }
    
    /**
     * Beam elements for one bar: notes shorter than a quarter are beamed within each beat,
     * with a second beam (or hook) for sixteenths. Shared with the melody writer.
     */
    function beamsFor(bar, beat) {
      const out = new Array(bar.length).fill('');
      let pos = 0;
      const groups = new Map();
      bar.forEach((n, k) => {
        const g = Math.floor(pos / beat);
        if (!groups.has(g)) groups.set(g, []);
        groups.get(g).push(k);
        pos += n.dur;
      });
      for (const idx of groups.values()) {
        // Split each beat into runs of beamable notes (no rests, shorter than a quarter).
        let run = [];
        const flush = () => {
          if (run.length >= 2) {
            run.forEach((k, j) => {
              const b1 = j === 0 ? 'begin' : j === run.length - 1 ? 'end' : 'continue';
              let b2 = '';
              if (bar[k].dur <= 1) {
                const prev = j > 0 && bar[run[j - 1]].dur <= 1;
                const next = j < run.length - 1 && bar[run[j + 1]].dur <= 1;
                b2 = prev && next ? 'continue' : prev ? 'end' : next ? 'begin' : j === 0 ? 'forward hook' : 'backward hook';
              }
              out[k] = `<beam number="1">${b1}</beam>` + (b2 ? `<beam number="2">${b2}</beam>` : '');
            });
          }
          run = [];
        };
        for (const k of idx) {
          if (!bar[k].rest && bar[k].dur < 4) run.push(k);
          else flush();
        }
        flush();
      }
      return out;
    }
    
    function xmlDoc(partName, measures) {
      return `<?xml version="1.0" encoding="UTF-8"?>
    <!DOCTYPE score-partwise PUBLIC "-//Recordare//DTD MusicXML 4.0 Partwise//EN" "http://www.musicxml.org/dtds/partwise.dtd">
    <score-partwise version="4.0"><part-list><score-part id="P1"><part-name print-object="no">${partName}</part-name></score-part></part-list><part id="P1">${measures}</part></score-partwise>`;
    }
    
    // ---- Scoring (ported from AlloFlow) -------------------------------------------------
    
    // Grading bands as a fraction of one beat, so they scale with tempo.
    const TIGHT_FRACTION = 0.06; // on the money
    const CLOSE_FRACTION = 0.14; // recognisably the right rhythm
    const MATCH_FRACTION = 0.5; // beyond half a beat a tap belongs to another onset
    
    /**
     * Score taps against expected onsets (both in ms from the same origin). Matching is greedy over
     * the closest pairs first, so one early tap doesn't push every later tap onto the wrong onset.
     * Returns per-onset grades ('tight' | 'close' | 'loose' | 'missed'), extras, bias and accuracy 0-1.
     */
    function scoreRhythm(expectedMs, tapsMs, beatMs) {
      const expected = (expectedMs || []).slice();
      const taps = (tapsMs || []).slice().sort((a, b) => a - b);
      const beat = typeof beatMs === 'number' && isFinite(beatMs) && beatMs > 0 ? beatMs : 500;
      const matchWindow = beat * MATCH_FRACTION;
      const tightMs = beat * TIGHT_FRACTION;
      const closeMs = beat * CLOSE_FRACTION;
    
      const pairs = [];
      expected.forEach((ex, e) =>
        taps.forEach((tap, t) => {
          const delta = tap - ex;
          if (Math.abs(delta) <= matchWindow) pairs.push({ e, t, delta, abs: Math.abs(delta) });
        }),
      );
      pairs.sort((a, b) => a.abs - b.abs);
    
      const usedE = new Set();
      const usedT = new Set();
      const onsets = expected.map((ms) => ({ expectedMs: ms, tapMs: null, deltaMs: null, grade: 'missed' }));
      for (const p of pairs) {
        if (usedE.has(p.e) || usedT.has(p.t)) continue;
        usedE.add(p.e);
        usedT.add(p.t);
        onsets[p.e] = { expectedMs: expected[p.e], tapMs: taps[p.t], deltaMs: p.delta, grade: p.abs <= tightMs ? 'tight' : p.abs <= closeMs ? 'close' : 'loose' };
      }
      const extras = taps.filter((_, t) => !usedT.has(t));
      const hits = onsets.filter((o) => o.tapMs !== null);
      const abs = hits.map((o) => Math.abs(o.deltaMs));
      // Each onset earns credit by how tightly it was hit; extra taps cost as much as a miss.
      const credit = onsets.reduce((s, o) => s + ({ tight: 1, close: 0.75, loose: 0.35 }[o.grade] || 0), 0);
      return {
        onsets,
        extras,
        hit: hits.length,
        missed: onsets.length - hits.length,
        extra: extras.length,
        meanAbsMs: abs.length ? abs.reduce((a, b) => a + b, 0) / abs.length : 0,
        maxAbsMs: abs.length ? Math.max(...abs) : 0,
        biasMs: hits.length ? hits.reduce((a, o) => a + o.deltaMs, 0) / hits.length : 0, // + = behind the beat
        accuracy: Math.max(0, Math.min(1, credit / Math.max(1, expected.length + extras.length))),
        tightMs,
        closeMs,
      };
    }

    return { SIMPLE_CELLS, COMPOUND_CELLS, METERS, RHYTHM_LEVELS, generateRhythm, rhythmToMusicXML, beamsFor, xmlDoc, scoreRhythm };
  })();
  var mod_melody_gen = (function () {
    // Sight-singing melody generator. A seed always produces the same melody, so a teacher can share
    // an exercise as a code or link. Melodies follow a simple chord plan (strong beats land on chord
    // tones, leaps recover by step, phrases end with a cadence), so they sound like music rather
    // than random notes, and the levels add range, leaps, keys, rhythms and chromatic notes.
    //
    //   const m = generateMelody({ seed: 'K7QX2', level: 3, voice: VOICE_TYPES.mezzo });
    //   m.xml  -> MusicXML for the score player;  m.notes -> [{ midi, dur }] for grading
    //
    // A level is a bundle of choices (keys, meters, rhythms, leaps, range, chromatic notes). Any of them
    // can be fixed by hand instead: generateMelody({ ..., key: 2, mode: 'minor', meter: '6/8', leap: 1 }).
    
    var seededRandom = mod_common.seededRandom;
    var METERS = mod_rhythm.METERS, beamsFor = mod_rhythm.beamsFor, xmlDoc = mod_rhythm.xmlDoc;
    // Time signatures a melody can be written in. Durations are in sixteenths: `beat` is the unit the
    // rhythm cells fill (4 = simple time, 6 = compound time) and `beats` how many make a bar.
    // `mark` is the note the tempo mark counts, `speed` scales the level's tempo for it:
    //   2/2 is written like 4/4 and counted in two (half = 3/4 of the level's tempo);
    //   3/8 is one compound beat a bar, counted in three quick eighths.
    const SIGHT_METERS = {
      '4/4': { ...METERS['4/4'], mark: 'quarter', speed: 1 },
      '3/4': { ...METERS['3/4'], mark: 'quarter', speed: 1 },
      '2/4': { ...METERS['2/4'], mark: 'quarter', speed: 1 },
      '2/2': { beats: 4, beat: 4, num: 2, den: 2, mark: 'half', speed: 0.75 },
      '3/8': { beats: 1, beat: 6, num: 3, den: 8, mark: 'eighth', speed: 1.6 },
      '6/8': { ...METERS['6/8'], mark: 'dotted', speed: 0.8 },
      '9/8': { beats: 3, beat: 6, num: 9, den: 8, mark: 'dotted', speed: 0.8 },
      '12/8': { beats: 4, beat: 6, num: 12, den: 8, mark: 'dotted', speed: 0.8 },
    };
    // Quarter notes per marked note, and how the mark is written.
    const MARKS = { quarter: [1, 'quarter', false], half: [2, 'half', false], eighth: [0.5, 'eighth', false], dotted: [1.5, 'quarter', true] };
    
    /** The choices a visitor may fix by hand (the values the page offers). */
    const SIGHT_OPTIONS = {
      key: [-7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7], // sharps (+) or flats (-) in the key signature
      mode: ['major', 'minor'],
      meter: Object.keys(SIGHT_METERS),
      rhythm: [1, 2, 3, 4, 5, 6], // which level's rhythms
      leap: [1, 2, 4, 5, 7], // largest interval in scale steps: steps only, a third, a fifth, a sixth, an octave
      range: [4, 5, 7, 8, 9, 11], // the melody's span in scale steps: a fifth, a sixth, an octave, a ninth, a tenth, a twelfth
      chroma: { none: 0, some: 0.12, many: 0.3 }, // share of chromatic notes
      shortest: [4, 2, 1], // nothing shorter than a quarter, an eighth, a sixteenth (in sixteenths)
      rests: ['no', 'yes'], // no rests at all, or at least one
      start: ['tonic', 'other'], // the first note: the key note, or another note of the tonic chord
      dynamics: [true], // dynamic marks and hairpins (they change no note)
      names: ['solfege', 'solfege-la', 'numbers', 'letters'], // printed under the notes
    };
    
    // Melody rhythms, in sixteenths ('r' = rest), with the level they appear at and how often.
    // Singers find rhythm hard enough while reading pitch, so the simple cells stay most common.
    const MELODY_CELLS = {
      simple: [
        { d: [4], level: 1, w: 3 },
        { d: [8], level: 1, w: 2 },
        { d: [2, 2], level: 2, w: 1.5 },
        { d: [6, 2], level: 2, w: 1 },
        { d: [12], level: 2, w: 0.6 },
        { d: [3, 1], level: 3, w: 0.6 },
        { d: [1, 1, 2], level: 4, w: 0.45 },
        { d: [2, 1, 1], level: 4, w: 0.45 },
        { d: ['r4'], level: 4, w: 0.3 },
        { d: ['r2', 2], level: 4, w: 0.3 },
        { d: [2, 4, 2], level: 5, w: 0.6 },
        { d: [1, 1, 1, 1], level: 5, w: 0.25 },
        { d: [1, 2, 1], level: 6, w: 0.3 },
        { d: [1, 3], level: 6, w: 0.3 },
      ],
      compound: [
        { d: [6], level: 4, w: 2 },
        { d: [4, 2], level: 4, w: 2 },
        { d: [2, 2, 2], level: 4, w: 1.5 },
        { d: [12], level: 4, w: 0.8 },
        { d: [3, 1, 2], level: 5, w: 0.6 },
        { d: [2, 4], level: 5, w: 0.5 },
        { d: ['r2', 2, 2], level: 5, w: 0.3 },
        { d: [2, 1, 1, 2], level: 6, w: 0.4 },
      ],
    };
    
    // leap: largest interval in scale steps (2 = a third, 4 = a fifth, 7 = an octave).
    // chroma: share of chromatic notes. Rhythms come from MELODY_CELLS by level.
    const SIGHT_LEVELS = [
      { level: 1, name: 'Level 1: Steps', fifths: [-1, 0, 1], minor: 0, meters: ['4/4'], bars: 4, span: 5, leap: 2, chroma: 0, tempo: 72, chords: [0, 3, 4] },
      { level: 2, name: 'Level 2: Skips', fifths: [-2, -1, 0, 1, 2], minor: 0, meters: ['4/4', '3/4'], bars: 4, span: 7, leap: 4, chroma: 0, tempo: 76, chords: [0, 3, 4] },
      { level: 3, name: 'Level 3: Leaps and minor keys', fifths: [-3, -2, -1, 0, 1, 2, 3], minor: 0.35, meters: ['4/4', '3/4', '2/4'], bars: 6, span: 8, leap: 5, chroma: 0, tempo: 80, chords: [0, 1, 3, 4, 5] },
      { level: 4, name: 'Level 4: Chromatic notes and 6/8', fifths: [-4, -3, -2, -1, 0, 1, 2, 3, 4], minor: 0.4, meters: ['4/4', '3/4', '6/8'], bars: 8, span: 9, leap: 7, chroma: 0.12, tempo: 84, chords: [0, 1, 2, 3, 4, 5] },
      { level: 5, name: 'Level 5: Advanced', fifths: [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5], minor: 0.45, meters: ['4/4', '3/4', '6/8', '2/4'], bars: 8, span: 10, leap: 7, chroma: 0.2, tempo: 88, chords: [0, 1, 2, 3, 4, 5] },
      { level: 6, name: 'Level 6: Conservatory', fifths: [-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6], minor: 0.5, meters: ['4/4', '3/4', '6/8', '2/4'], bars: 8, span: 11, leap: 7, chroma: 0.3, tempo: 92, chords: [0, 1, 2, 3, 4, 5] },
    ];
    
    const MAJOR = [0, 2, 4, 5, 7, 9, 11];
    const MINOR = [0, 2, 3, 5, 7, 8, 10]; // natural; the leading tone is raised where it resolves
    const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
    const LETTER_PC = [0, 2, 4, 5, 7, 9, 11];
    const SHARP_ORDER = [3, 0, 4, 1, 5, 2, 6]; // F C G D A E B
    const FLAT_ORDER = [6, 2, 5, 1, 4, 0, 3]; // B E A D G C F
    const ROMAN = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii'];
    // Where each chord tends to go next (by scale-degree root).
    const NEXT = { 0: [3, 4, 5, 1], 1: [4, 4, 3], 2: [5, 3], 3: [4, 0, 1], 4: [0, 5, 0], 5: [1, 3, 4] };
    const TYPES = { 1: ['16th', 0], 2: ['eighth', 0], 3: ['eighth', 1], 4: ['quarter', 0], 6: ['quarter', 1], 8: ['half', 0], 12: ['half', 1], 16: ['whole', 0], 24: ['whole', 1] };
    
    const mod = (n, m) => ((n % m) + m) % m;
    const keyAlter = (letter, fifths) =>
      fifths > 0 && SHARP_ORDER.indexOf(letter) < fifths ? 1 : fifths < 0 && FLAT_ORDER.indexOf(letter) < -fifths ? -1 : 0;
    const accName = (a) => (a > 0 ? '♯'.repeat(a) : '♭'.repeat(-a));
    
    /** A written note's name as it appears in the score, e.g. D♯4. */
    const spelledName = (n) => `${LETTERS[n.letter]}${accName(n.alter)}${n.octave}`;
    
    function keyName(fifths, minor) {
      const letter = mod(4 * fifths + (minor ? 5 : 0), 7);
      return `${LETTERS[letter]}${accName(keyAlter(letter, fifths))} ${minor ? 'minor' : 'major'}`;
    }
    
    // ---- A teacher's own changes to a melody ----
    // An edit is one change; edits are applied in order to the melody the generator wrote. `i` is a place among
    // all the notes AND rests, counted as the melody stands when the edit is made (0 = the first).
    //   { t: 'p', i, s, a? }  pitch: the note moves s scale steps (+ up, - down); a = its accidental against the key's
    //                         own scale (-1 lowered, 0 as the key has it, +1 raised). Without `a`, a moved note is a
    //                         plain scale note and an unmoved one keeps what it had.
    //   { t: 'r', i }         a note becomes a rest, or a rest a note
    //   { t: 's', i }         the note or rest is split in two
    //   { t: 'j', i }         it is joined with the next one in its bar
    //   { t: 'n', i, s, a? }  as 'p', but i counts sung notes only (the form of the first links, kept so they still open)
    // In a link: "p4:1,r6,s2,j9,p3:0:1"; the first form was "4:1,5:0:1".
    
    /** Edits from a link, or from an array of edits: only whole, sensible ones are kept, in order. */
    function parseEdits(value) {
      const out = [];
      for (let e of typeof value === 'string' ? value.split(',') : Array.isArray(value) ? value : []) {
        if (typeof e === 'string') {
          const pitch = /^(p?)(\d+):(-?\d+)(?::(-?\d+))?$/.exec(e);
          const shape = /^([rsj])(\d+)$/.exec(e);
          if (pitch) e = { t: pitch[1] ? 'p' : 'n', i: Number(pitch[2]), s: Number(pitch[3]), a: pitch[4] === undefined ? undefined : Number(pitch[4]) };
          else if (shape) e = { t: shape[1], i: Number(shape[2]) };
          else continue;
        } else if (Array.isArray(e)) e = { t: 'n', i: e[0], s: e[1], a: e[2] ?? undefined };
        if (!e || typeof e !== 'object' || !Number.isInteger(e.i) || e.i < 0 || e.i > 999) continue;
        if (e.t === 'p' || e.t === 'n') {
          const a = e.a === undefined || e.a === null ? undefined : e.a;
          if (!Number.isInteger(e.s) || Math.abs(e.s) > 14 || (a !== undefined && ![-1, 0, 1].includes(a))) continue;
          if (e.s === 0 && a === undefined) continue; // changes nothing
          out.push(a === undefined ? { t: e.t, i: e.i, s: e.s } : { t: e.t, i: e.i, s: e.s, a });
        } else if (e.t === 'r' || e.t === 's' || e.t === 'j') out.push({ t: e.t, i: e.i });
        if (out.length >= 300) break;
      }
      return out;
    }
    
    /** Edits as they go in a link ("" when there are none). */
    const formatEdits = (edits) =>
      parseEdits(edits)
        .map((e) => (e.t === 'p' || e.t === 'n' ? `${e.t === 'p' ? 'p' : ''}${e.i}:${e.s}${e.a === undefined ? '' : `:${e.a}`}` : `${e.t}${e.i}`))
        .join(',');
    
    // How a note value splits in two (in sixteenths). A sixteenth doesn't.
    const SPLITS = { 2: [1, 1], 3: [2, 1], 4: [2, 2], 6: [4, 2], 8: [4, 4], 12: [8, 4], 16: [8, 8], 24: [12, 12] };
    /** The two values a note of `dur` sixteenths splits into (null when it can't); a dotted half in compound time is two beats. */
    const splitOf = (dur, compound) => (compound && dur === 12 ? [6, 6] : SPLITS[dur] || null);
    /** Can two neighbours in a bar be written as one note? (Their lengths in sixteenths.) */
    const canJoin = (a, b) => !!TYPES[a + b];
    
    /** "2 sharps: D major / B minor": a key signature as a singer would look it up. */
    function keySignatureLabel(fifths) {
      const n = Math.abs(fifths);
      const count = n === 0 ? 'No sharps or flats' : `${n} ${fifths > 0 ? 'sharp' : 'flat'}${n > 1 ? 's' : ''}`;
      return `${count}: ${keyName(fifths, false)} / ${keyName(fifths, true)}`;
    }
    
    /**
     * @param {{ seed: string, level: number, voice: { low: number, high: number, clef: string }, bars?: number,
     *   key?: number, mode?: 'major'|'minor', meter?: string, rhythm?: number, leap?: number, range?: number,
     *   chroma?: number, shortest?: number, rests?: 'no'|'yes', start?: 'tonic'|'other', dynamics?: boolean,
     *   names?: string, edits?: string | number[][] }} opts
     *   bars: the length (4, 8, 16, 32 ...); omitted = the level's own length. Longer melodies are built from
     *   four-bar phrases in eight-bar periods (a half cadence, then an answer that closes on the tonic).
     *   key ... chroma: fix one of the level's choices (see SIGHT_OPTIONS); omitted = as the level sets.
     *   shortest / rests / start: the specifications auditions use ("nothing shorter than an eighth note", "no rests",
     *   "begins on the tonic"). dynamics: add dynamic marks and hairpins; like names, they change no note.
     *   names: what to print under each note (see noteName); it never changes the melody.
     *   edits: a teacher's own changes to single notes, made after the melody is written (see parseEdits).
     *   The same seed with the same choices always gives the same melody.
     */
    function generateMelody({ seed, level, voice, bars, key, mode, meter, rhythm, leap, range, chroma, shortest, rests, start, dynamics, names, edits }) {
      const L0 = SIGHT_LEVELS[Math.max(0, Math.min(SIGHT_LEVELS.length - 1, level - 1))];
      const L = bars ? { ...L0, bars } : L0;
      const given = (v) => v !== undefined && v !== null && v !== '';
      const set = {
        key: given(key) && SIGHT_OPTIONS.key.includes(Number(key)) ? Number(key) : null,
        mode: SIGHT_OPTIONS.mode.includes(mode) ? mode : null,
        meter: SIGHT_METERS[meter] ? meter : null,
        rhythm: given(rhythm) && SIGHT_OPTIONS.rhythm.includes(Number(rhythm)) ? Number(rhythm) : null,
        leap: given(leap) && Number(leap) >= 1 && Number(leap) <= 7 ? Math.round(Number(leap)) : null,
        range: given(range) && Number(range) >= 4 && Number(range) <= 11 ? Math.round(Number(range)) : null,
        chroma: given(chroma) && Number(chroma) >= 0 && Number(chroma) <= 0.5 ? Number(chroma) : null,
        shortest: given(shortest) && SIGHT_OPTIONS.shortest.includes(Number(shortest)) ? Number(shortest) : null,
        rests: SIGHT_OPTIONS.rests.includes(rests) ? rests : null,
        start: SIGHT_OPTIONS.start.includes(start) ? start : null,
        dynamics: dynamics === true || dynamics === 'yes',
        names: SIGHT_OPTIONS.names.includes(names) ? names : null,
        edits: parseEdits(edits),
        seed,
      };
      // The level's own length keeps its old seed, so codes shared before lengths existed still work.
      // Hand-set choices are not part of the seed: the level's own pick is still drawn, then replaced, so
      // fixing a choice to what the level happened to pick usually leaves the melody as it was.
      const rand = seededRandom(`${seed}|L${L.level}|${voice.low}-${voice.high}${bars && bars !== L0.bars ? `|B${bars}` : ''}`);
      for (let attempt = 0; attempt < 600; attempt++) {
        const m = tryMelody(rand, L, voice, set);
        if (m) return { ...m, seed, level: L.level };
      }
      throw new Error('Could not generate a melody for these settings.');
    }
    
    function tryMelody(rand, L0, voice, set) {
      // ---- The level's choices, with any the visitor fixed by hand ----
      const L = { ...L0 };
      if (set.leap !== null) L.leap = set.leap;
      if (set.range !== null) L.span = set.range;
      if (set.chroma !== null) L.chroma = set.chroma;
    
      // ---- Key, mode, meter, range ----
      const levelFifths = rand.pick(L.fifths);
      const levelMinor = rand() < L.minor;
      const levelMeter = rand.pick(L.meters);
      const fifths = set.key !== null ? set.key : levelFifths;
      const minor = set.mode ? set.mode === 'minor' : levelMinor;
      const scale = minor ? MINOR : MAJOR;
      const tonicPc = mod(fifths * 7 + (minor ? 9 : 0), 12);
      const tonicLetter = mod(4 * fifths + (minor ? 5 : 0), 7);
      const meterName = set.meter || levelMeter;
      const meter = SIGHT_METERS[meterName];
      const compound = meter.beat === 6;
      const semis = (d) => 12 * Math.floor(d / 7) + scale[mod(d, 7)];
    
      // A window of `span` scale steps that contains the tonic, placed inside the voice's range.
      let span = L.span;
      let placed = null;
      for (; span >= 4 && !placed; span--) {
        const w0 = -rand.int(0, Math.min(4, span - 3));
        const fits = [];
        for (let k = 1; k <= 9; k++) {
          const t = tonicPc + 12 * k;
          if (t + semis(w0) >= voice.low && t + semis(w0 + span) <= voice.high) fits.push(t);
        }
        if (fits.length) placed = { tonic: rand.pick(fits), lo: w0, hi: w0 + span };
      }
      if (!placed) return null;
      const { tonic, lo, hi } = placed;
      const center = (lo + hi) / 2;
    
      // ---- Chord plan ----
      const n = L.bars;
      const chords = [0];
      for (let b = 1; b < n; b++) {
        if (b === n - 1) chords.push(0);
        else if (b === n - 2 || (n >= 8 && b % 8 === 3)) chords.push(4); // cadences: V before the end, half cadence mid-period
        else if (n > 8 && b % 8 === 6) chords.push(4); // a longer piece: each period closes V - I ...
        else if (n > 8 && b % 8 === 7) chords.push(0); // ... on the tonic
        else {
          const options = NEXT[chords[b - 1]].filter((c) => L.chords.includes(c));
          chords.push(options.length ? rand.pick(options) : rand.pick(L.chords));
        }
      }
      const chordTones = (c) => [c, c + 2, c + 4].map((x) => mod(x, 7)).concat(c === 4 && L.level >= 3 ? [3] : []); // V7 from level 3
    
      // ---- Rhythm ----
      const barLen = meter.beats * meter.beat;
      // Compound rhythms begin at level 4, so a compound meter chosen at an easier level gets the plainest of them.
      const ownLevel = Math.max(set.rhythm !== null ? set.rhythm : L.level, compound ? 4 : 1);
      // A shortest note value is a limit ("nothing shorter than an eighth") and also brings in the rhythms that use
      // that value, so eighths asked for at level 1 do turn up. It never brings in rests the level wouldn't have.
      const rhythmLevel = set.shortest !== null ? Math.max(ownLevel, { 4: 1, 2: 2, 1: 4 }[set.shortest]) : ownLevel;
      const hasRest = (c) => c.d.some((x) => typeof x === 'string');
      let cells = MELODY_CELLS[compound ? 'compound' : 'simple'].filter((c) => {
        if (set.shortest !== null && Math.min(...c.d.map(dur)) < set.shortest) return false;
        if (hasRest(c)) return set.rests === 'no' ? false : set.rests === 'yes' ? true : c.level <= ownLevel;
        return c.level <= rhythmLevel;
      });
      if (set.rests === 'yes') {
        // Rests were asked for: make them likelier, and give compound time a whole-beat rest (its only other rest
        // needs eighth notes).
        cells = cells.map((c) => (hasRest(c) ? { ...c, w: c.w * 3 } : c));
        if (compound) cells.push({ d: ['r6'], w: 0.6 });
      }
      const fill = (len, startPos, avoidRestAtStart) => {
        const out = [];
        let pos = 0;
        let guard = 0;
        while (pos < len && guard++ < 50) {
          const fits = cells.filter((c) => {
            const cl = c.d.reduce((s, x) => s + dur(x), 0);
            if (pos + cl > len) return false;
            if (avoidRestAtStart && pos === 0 && typeof c.d[0] === 'string') return false;
            if (set.rests === 'yes' && typeof c.d[0] === 'string' && out.length && out[out.length - 1].rest) return false; // one rest at a time
            return cl <= meter.beat || (startPos + pos) % cl === 0;
          });
          if (!fits.length) return null;
          const cell = rand.weighted(fits.map((c) => [c, c.w]));
          for (const x of cell.d) {
            out.push({ dur: dur(x), rest: typeof x === 'string', pos: startPos + pos });
            pos += dur(x);
          }
        }
        return pos === len ? out : null;
      };
      const rhythm = [];
      for (let b = 0; b < n; b++) {
        let bar;
        if (b === n - 1) {
          // The last note fills the bar where one note value can (12/8: a dotted whole); in 9/8 it is a dotted half,
          // followed by a rest or, when no rests were asked for, led into by a dotted quarter.
          const last = barLen === 16 ? 16 : barLen === 24 ? 24 : 12 <= barLen ? 12 : barLen;
          bar = barLen === 18 && set.rests === 'no' ? [{ dur: 6, rest: false, pos: 0 }, { dur: 12, rest: false, pos: 6 }] : [{ dur: last, rest: false, pos: 0 }];
        }
        else if (n >= 8 && (b % 8 === 3 || (n > 8 && b % 8 === 7))) {
          // Phrase ends (a half cadence, or a period's close in a longer piece) land on a long note.
          const long = meter.beat === 6 ? 6 : barLen === 12 ? 8 : barLen === 8 ? 4 : 8;
          const head = fill(barLen - long, 0, true);
          bar = head ? [...head, { dur: long, rest: false, pos: barLen - long }] : null;
        } else if (n >= 8 && (b % 8 === 4 || b % 8 === 5) && b < n - 2) bar = rhythm[b - 4].map((x) => ({ ...x })); // the answering phrase echoes the opening
        else bar = fill(barLen, 0, b === 0);
        if (!bar) return null;
        if (b === n - 1 && bar.length === 1 && barLen !== bar[0].dur) bar.push({ dur: barLen - bar[0].dur, rest: true, pos: bar[0].dur });
        rhythm.push(bar);
      }
      // "Include rests" means at least one inside the melody (the rest that may end the last bar doesn't count).
      if (set.rests === 'yes' && !rhythm.slice(0, n - 1).some((bar) => bar.some((x) => x.rest))) return null;
    
      // ---- Pitches ----
      // How willingly the melody leaps: by level, or by the leap chosen by hand (a wide leap asked for at an
      // easy level should actually turn up).
      const leapCost = set.leap !== null ? (L.leap >= 7 ? 0.6 : L.leap >= 5 ? 0.85 : 1) : [1, 1.0, 0.85, 0.7, 0.6, 0.5][L.level - 1];
      const IV_COST = [1.4, 0, 0.9, 1.6, 2.0, 2.6, 3.4, 2.6]; // by scale steps: repeat, step, third ... octave
      const notes = [];
      let prev = null;
      let prevIv = 0;
      let prevDur = 4;
      const recent = []; // the last few pitches, to avoid see-sawing between two notes
      let repeats = 0;
      const total = rhythm.reduce((s, bar) => s + bar.filter((x) => !x.rest).length, 0);
      let index = 0;
      let finalTonic = null;
      for (let b = 0; b < n; b++) {
        const ct = chordTones(chords[b]);
        for (const slot of rhythm[b]) {
          if (slot.rest) {
            notes.push({ rest: true, dur: slot.dur, bar: b });
            continue;
          }
          const strong = slot.pos === 0 || (barLen === 16 && slot.pos === 8) || (compound && slot.pos % 6 === 0);
          const isLast = index === total - 1;
          const isPenult = index === total - 2;
          let cands = [];
          for (let d = lo; d <= hi; d++) cands.push(d);
          // The first note: a note of the tonic chord near the middle of the range; the key note itself, or not, when asked.
          const firsts = set.start === 'tonic' ? [0] : set.start === 'other' ? [2, 4] : [0, 2, 4];
          if (prev === null) cands = cands.filter((d) => firsts.includes(mod(d, 7)) && Math.abs(d - center) <= (set.start ? 4 : 3));
          if (!cands.length) return null;
          if (isLast) cands = [finalTonic];
          if (isPenult) {
            // Approach the final tonic by step, from above (2) or below (the leading tone).
            const tonics = [];
            for (let d = lo; d <= hi; d++) if (mod(d, 7) === 0) tonics.push(d);
            const options = [];
            for (const t of tonics) for (const d of [t + 1, t - 1]) if (d >= lo && d <= hi) options.push([d, t]);
            cands = options.map(([d]) => d);
            if (!cands.length) return null;
          }
          const weights = cands.map((d) => {
            let cost = 0;
            if (prev !== null) {
              const iv = d - prev;
              const a = Math.abs(iv);
              if (a > L.leap) return [d, 0];
              cost += a <= 1 ? IV_COST[a] : IV_COST[a] * leapCost;
              if (a === 0 && repeats >= 1) cost += 4;
              // Quick notes move by step or small skip: a big leap between sixteenths is a stumble, not a challenge.
              const quick = Math.min(slot.dur, prevDur);
              if (a >= 3 && quick <= 1) return [d, 0];
              if (a >= 4 && quick <= 2) cost += 1.5;
              if (Math.abs(prevIv) === 1 && a === 1 && iv !== prevIv && d > lo && d < hi) cost += 0.5; // keep a scale moving
              if (d === recent[recent.length - 2] && a >= 1) cost += recent[recent.length - 1] === recent[recent.length - 3] ? 3 : 0.9;
              if (Math.abs(prevIv) >= 3 && (Math.sign(iv) === Math.sign(prevIv) || a > 1)) cost += L.level >= 6 ? 1 : 2.5; // recover from a leap
              if (Math.abs(prevIv) >= 2 && a >= 2 && Math.sign(iv) === Math.sign(prevIv) && Math.abs(prevIv) + a > 7) return [d, 0];
              if (mod(prev, 7) === 6 && d !== prev + 1 && L.level < 5) cost += 2.5; // leading tone wants to rise
              const semisApart = Math.abs(semis(d) - semis(prev));
              if (semisApart === 6 && L.level < 5) return [d, 0];
            }
            if (strong && !ct.includes(mod(d, 7))) cost += L.level === 1 ? 1 : 1.6;
            if (!strong && prev !== null && Math.abs(d - prev) > 1 && !ct.includes(mod(d, 7))) cost += 1.2;
            cost += 0.12 * Math.abs(d - center);
            return [d, Math.exp(-1.4 * cost)];
          });
          const d = rand.weighted(weights.filter(([, w]) => w > 0).length ? weights : [[cands[0], 1]]);
          if (prev !== null && Math.abs(d - prev) > L.leap) return null;
          if (isPenult) finalTonic = mod(d, 7) === 1 ? d - 1 : d + 1;
          if (prev !== null) {
            prevIv = d - prev;
            repeats = d === prev ? repeats + 1 : 0;
          }
          prev = d;
          recent.push(d);
          prevDur = slot.dur;
          notes.push({ d, alt: 0, dur: slot.dur, bar: b, strong, chord: chords[b] });
          index++;
        }
      }
    
      // ---- Alterations: leading tones in minor, then chromatic colour ----
      const sung = notes.filter((x) => !x.rest);
      if (minor) {
        sung.forEach((x, i) => {
          const next = sung[i + 1];
          if (mod(x.d, 7) === 6 && ((next && next.d === x.d + 1) || (x.chord === 4 && (!next || next.d >= x.d)))) x.alt = 1;
        });
        // Melodic minor: going up 6-7-8, raise the 6th too, so there's no augmented 2nd below level 5.
        sung.forEach((x, i) => {
          const next = sung[i + 1];
          if (mod(x.d, 7) === 5 && next && next.d === x.d + 1 && next.alt === 1 && (L.level < 5 || rand() < 0.6)) x.alt = 1;
        });
      }
      const midiOf = (x) => tonic + semis(x.d) + x.alt;
      if (L.chroma > 0) {
        sung.forEach((x, i) => {
          const next = sung[i + 1];
          if (!next || i === 0 || i >= sung.length - 2 || x.strong || x.alt || rand() >= L.chroma) return;
          const gap = midiOf(next) - midiOf(x);
          if (Math.abs(gap) !== 2 || Math.abs(next.d - x.d) !== 1) return;
          x.alt = gap > 0 ? 1 : -1; // approach the next note by a half step
          const back = Math.abs(midiOf(x) - midiOf(sung[i - 1]));
          if ((back === 6 && L.level < 5) || back > 12 || back === 0) x.alt = 0;
        });
      }
    
      // ---- Validate ----
      for (let i = 1; i < sung.length; i++) {
        const a = sung[i - 1];
        const b = sung[i];
        const semi = Math.abs(midiOf(b) - midiOf(a));
        const steps = Math.abs(b.d - a.d);
        if (semi === 6 && L.level < 5) return null;
        // Intervals that sound a size bigger or smaller than they are written: never when the biggest leap was
        // chosen by hand (an augmented 2nd sounds like a skip, an augmented 3rd like a fourth).
        if (steps === 1 && semi === 3 && (L.level < 5 || set.leap !== null)) return null; // augmented 2nd
        if (steps === 2 && (semi === 2 || semi === 5) && (L.level < 6 || set.leap !== null)) return null; // diminished/augmented 3rd
        if (semi > 12) return null;
      }
      const midis = sung.map(midiOf);
      if (Math.min(...midis) < voice.low || Math.max(...midis) > voice.high) return null;
    
      // ---- A teacher's own changes (after the generator's rules: the teacher has the last word) ----
      // Applied in order; `applied` says which took effect. Not made: a pitch that would leave the staff's reach
      // (below C2, above C7), a rest that would leave fewer than two notes, a split of a sixteenth, a join across a
      // bar line or into a length no single note has.
      const applied = [];
      for (const e of set.edits) {
        let done = false;
        const x = e.t === 'n' ? notes.filter((n) => !n.rest)[e.i] : notes[e.i];
        if (!x) {
          applied.push(false);
          continue;
        }
        if (e.t === 'p' || e.t === 'n') {
          if (!x.rest) {
            const was = { d: x.d, alt: x.alt };
            x.d += e.s;
            x.alt = e.a !== undefined ? e.a : e.s ? 0 : x.alt;
            if (midiOf(x) < 36 || midiOf(x) > 96) Object.assign(x, was);
            else done = x.d !== was.d || x.alt !== was.alt;
          }
        } else if (e.t === 'r') {
          if (!x.rest) {
            if (notes.filter((n) => !n.rest).length > 2) {
              notes[e.i] = { rest: true, dur: x.dur, bar: x.bar, was: { d: x.d, alt: x.alt } }; // remembers its pitch
              done = true;
            }
          } else {
            // A rest becomes a note: the pitch it had, else the note before it (or after it), as a plain scale note.
            const near = x.was || notes.slice(0, e.i).reverse().find((n) => !n.rest) || notes.slice(e.i + 1).find((n) => !n.rest);
            notes[e.i] = { d: near.d, alt: x.was ? near.alt : 0, dur: x.dur, bar: x.bar, strong: false, chord: 0 };
            done = true;
          }
        } else if (e.t === 's') {
          const halves = splitOf(x.dur, compound);
          if (halves) {
            notes.splice(e.i, 1, { ...x, dur: halves[0] }, { ...x, dur: halves[1] });
            done = true;
          }
        } else if (e.t === 'j') {
          const y = notes[e.i + 1];
          if (y && y.bar === x.bar && canJoin(x.dur, y.dur)) {
            notes.splice(e.i, 2, { ...(x.rest && !y.rest ? y : x), dur: x.dur + y.dur }); // a note joined to a rest stays a note
            done = true;
          }
        }
        applied.push(done);
      }
      const final = notes.filter((x) => !x.rest); // the sung notes as they now stand
    
      // ---- Spell and write MusicXML ----
      const out = notes.map((x) => {
        if (x.rest) return { rest: true, dur: x.dur, bar: x.bar };
        const midi = midiOf(x);
        // A chromatic note on the way DOWN is written as the upper note lowered (ti - te - la). In minor, three of
        // those would land on a doubly lowered or unusual letter (in C minor: C-flat, B-double-flat, F-flat); they
        // are written the usual way instead, as the raised 7th, 6th or 3rd (B natural, A natural, E natural).
        // Only where the next note is the half step below (B natural, B-flat), and not where it would make the
        // interval FROM the note before read as the wrong size: after D-flat, C-flat stays (D-flat to B natural
        // would be a third on paper for a whole step); after A-flat, C-flat stays too (a minor third either way
        // in sound, an augmented 2nd on paper if raised).
        const at = final.indexOf(x);
        const before = final[at - 1];
        const after = final[at + 1];
        let respell = false;
        if (minor && x.alt === -1 && [0, 3, 6].includes(mod(x.d, 7)) && before && after && midi - midiOf(after) === 1) {
          const semi = Math.abs(midiOf(before) - midi);
          const asLowered = readsTrue(Math.abs(before.d - x.d), semi);
          const asRaised = readsTrue(Math.abs(before.d - (x.d - 1)), semi);
          respell = asRaised || !asLowered;
        }
        const d = respell ? x.d - 1 : x.d;
        const letter = mod(tonicLetter + d, 7);
        const octave = Math.round((midi - LETTER_PC[letter]) / 12) - 1;
        const alter = midi - (LETTER_PC[letter] + 12 * (octave + 1));
        const degree = mod(d, 7);
        const shift = midi - (tonic + semis(d)); // against the key's own scale: +1 raised, -1 lowered
        const note = { midi, dur: x.dur, bar: x.bar, letter, octave, alter, degree, shift };
        if (set.names) note.name = noteName(note, minor, set.names);
        return note;
      });
      const [quartersPerMark] = MARKS[meter.mark];
      const beatBpm = Math.round(L.tempo * meter.speed);
      const quarterBpm = beatBpm * quartersPerMark;
      // Dynamics have their own random stream, so asking for them changes no note.
      const dynamics = set.dynamics ? planDynamics(seededRandom(`${set.seed}|dynamics`), n) : null;
      const xml = toMusicXML(out, { fifths, minor, meter, meterName, clef: voice.clef, quarterBpm, beatBpm, dynamics });
      const firstSung = out.find((x) => !x.rest);
      return {
        xml,
        notes: out,
        key: { fifths, minor, name: keyName(fifths, minor) },
        meter: meterName,
        bpm: quarterBpm,
        tonicMidi: tonic,
        firstMidi: firstSung.midi,
        dynamics,
        applied, // for each of the teacher's edits, whether it took effect
        compound, // the beat is a dotted quarter (decides how a dotted half splits)
        chords: chords.map((c) => (minor && c === 4 ? 'V' : ROMAN[c])),
      };
    }
    
    function dur(x) {
      return typeof x === 'string' ? Number(x.slice(1)) : x;
    }
    
    // Dynamics for a melody of n bars: a mark at the start, a new one at each phrase (four bars; half the melody when
    // it is shorter), and usually a crescendo or diminuendo hairpin through the bar that leads to it.
    // Returns [{ bar, mark: 'p'|'mp'|'mf'|'f' } | { bar, wedge: 'crescendo'|'diminuendo' }].
    const DYNAMIC_MARKS = ['p', 'mp', 'mf', 'f'];
    function planDynamics(rand, n) {
      const phrase = n >= 8 ? 4 : n >= 6 ? 3 : Math.max(1, Math.floor(n / 2));
      let now = rand.int(0, DYNAMIC_MARKS.length - 1);
      const plan = [{ bar: 0, mark: DYNAMIC_MARKS[now] }];
      for (let b = phrase; b < n; b += phrase) {
        const next = rand.pick(DYNAMIC_MARKS.map((_, i) => i).filter((i) => i !== now));
        if (rand() < 0.7) plan.push({ bar: b - 1, wedge: next > now ? 'crescendo' : 'diminuendo' });
        plan.push({ bar: b, mark: DYNAMIC_MARKS[next] });
        now = next;
      }
      return plan;
    }
    
    // Half steps an interval of so many scale steps may span and still read as its own size (a unison, 2nd,
    // 3rd ... octave that is perfect, major or minor; the tritone counts as a 4th or a 5th).
    const TRUE_SIZES = [[0], [1, 2], [3, 4], [5, 6], [6, 7], [8, 9], [10, 11], [12]];
    const readsTrue = (steps, semi) => steps < TRUE_SIZES.length && TRUE_SIZES[steps].includes(semi);
    
    // Movable-do syllables for each degree of the major scale: as it is, raised and lowered a half step.
    // (Mi and ti have no raised form and do and fa no lowered one: those notes are a half step from a neighbour.)
    const SOLFEGE = [
      { 0: 'do', 1: 'di' },
      { 0: 're', 1: 'ri', '-1': 'ra' },
      { 0: 'mi', '-1': 'me' },
      { 0: 'fa', 1: 'fi' },
      { 0: 'sol', 1: 'si', '-1': 'se' },
      { 0: 'la', 1: 'li', '-1': 'le' },
      { 0: 'ti', '-1': 'te' },
    ];
    
    /**
     * What to print under a note. note: { letter, alter, degree (0-6 in the key), shift (half steps against the
     * key's own scale) }.
     *   'solfege'     movable do, the tonic is do in major AND minor (minor: do re me fa sol le te)
     *   'solfege-la'  movable do, a minor key's tonic is la (la ti do re mi fa sol; raised 6th and 7th: fi, si)
     *   'numbers'     scale degrees 1-7 in the key, with a sharp or flat for a raised or lowered note
     *   'letters'     letter names as written
     * Returns '' when a system has no name for the note.
     */
    function noteName(note, minor, system) {
      if (system === 'letters') return `${LETTERS[note.letter]}${accName(note.alter)}`;
      if (system === 'numbers') return `${accName(note.shift)}${note.degree + 1}`;
      if (system !== 'solfege' && system !== 'solfege-la') return '';
      // Half steps above the tonic, then the same note seen from "do".
      const above = (minor ? MINOR : MAJOR)[note.degree] + note.shift;
      const laBased = minor && system === 'solfege-la';
      const degree = laBased ? mod(note.degree + 5, 7) : note.degree; // a minor tonic is la, the 6th degree from do
      const fromDo = laBased ? above + 9 : above;
      const alter = mod(fromDo - MAJOR[degree] + 6, 12) - 6;
      // A rare spelling with no syllable of its own (a lowered do, a doubly lowered ti) takes the name of the
      // scale note it sounds as (ti, la).
      return SOLFEGE[degree][alter] || SOLFEGE[MAJOR.indexOf(mod(fromDo, 12))]?.[0] || '';
    }
    
    function toMusicXML(notes, { fifths, minor, meter, clef, quarterBpm, beatBpm, dynamics }) {
      const direction = (inner) => `<direction placement="below"><direction-type>${inner}</direction-type></direction>`;
      const clefXml =
        clef === 'bass'
          ? '<clef><sign>F</sign><line>4</line></clef>'
          : clef === 'treble8'
            ? '<clef><sign>G</sign><line>2</line><clef-octave-change>-1</clef-octave-change></clef>'
            : '<clef><sign>G</sign><line>2</line></clef>';
      const bars = [];
      for (const x of notes) (bars[x.bar] = bars[x.bar] || []).push(x);
      const measures = bars
        .map((bar, i) => {
          const attrs =
            i === 0
              ? `<attributes><divisions>4</divisions><key><fifths>${fifths}</fifths><mode>${minor ? 'minor' : 'major'}</mode></key><time><beats>${meter.num}</beats><beat-type>${meter.den}</beat-type></time>${clefXml}</attributes>` +
                `<direction placement="above"><direction-type><metronome><beat-unit>${MARKS[meter.mark][1]}</beat-unit>${MARKS[meter.mark][2] ? '<beat-unit-dot/>' : ''}<per-minute>${beatBpm}</per-minute></metronome></direction-type><sound tempo="${quarterBpm}"/></direction>`
              : '';
          const beams = beamsFor(bar, meter.beat);
          // Dynamics sit under the bar's first sung note; a hairpin runs from there to the end of the bar.
          const mark = dynamics?.find((x) => x.bar === i && x.mark);
          const wedge = dynamics?.find((x) => x.bar === i && x.wedge);
          const firstSung = bar.findIndex((x) => !x.rest);
          const before = (mark ? direction(`<dynamics><${mark.mark}/></dynamics>`) : '') + (wedge ? direction(`<wedge type="${wedge.wedge}" number="1"/>`) : '');
          const state = new Map(); // accidentals carry through the bar
          const body = bar
            .map((x, k) => {
              const [type, dots] = TYPES[x.dur];
              const dot = dots ? '<dot/>' : '';
              if (x.rest) return `${firstSung < 0 && k === 0 ? before : ''}<note><rest/><duration>${x.dur}</duration><type>${type}</type>${dot}</note>`;
              const lead = k === Math.max(0, firstSung) ? before : '';
              const id = `${x.letter}${x.octave}`;
              const current = state.has(id) ? state.get(id) : keyAlter(x.letter, fifths);
              let acc = '';
              if (x.alter !== current) {
                acc = `<accidental>${{ 2: 'double-sharp', 1: 'sharp', 0: 'natural', '-1': 'flat', '-2': 'flat-flat' }[x.alter]}</accidental>`;
                state.set(id, x.alter);
              }
              const alter = x.alter ? `<alter>${x.alter}</alter>` : '';
              const name = x.name ? `<lyric number="1"><syllabic>single</syllabic><text>${x.name}</text></lyric>` : '';
              return `${lead}<note><pitch><step>${LETTERS[x.letter]}</step>${alter}<octave>${x.octave}</octave></pitch><duration>${x.dur}</duration><type>${type}</type>${dot}${acc}${beams[k] || ''}${name}</note>`;
            })
            .join('');
          const end = i === bars.length - 1 ? '<barline location="right"><bar-style>light-heavy</bar-style></barline>' : '';
          const wedgeEnd = wedge ? direction('<wedge type="stop" number="1"/>') : '';
          return `<measure number="${i + 1}">${attrs}${body}${wedgeEnd}${end}</measure>`;
        })
        .join('');
      return xmlDoc('Voice', measures);
    }

    return { SIGHT_METERS, SIGHT_OPTIONS, SIGHT_LEVELS, spelledName, keyName, parseEdits, formatEdits, splitOf, canJoin, keySignatureLabel, generateMelody, noteName };
  })();
  var mod_intervals = (function () {
    // Intervals for the ear trainer: names, levels and a familiar tune that starts with each one.
    // Song cues are titles only (no audio); they're the classic memory hooks voice teachers use.

    const INTERVALS = [
      { semis: 1, name: 'Minor 2nd', short: 'm2', up: 'Jaws', down: 'Joy to the World' },
      { semis: 2, name: 'Major 2nd', short: 'M2', up: 'Happy Birthday', down: 'Mary Had a Little Lamb' },
      { semis: 3, name: 'Minor 3rd', short: 'm3', up: 'Greensleeves', down: 'Hey Jude' },
      { semis: 4, name: 'Major 3rd', short: 'M3', up: 'When the Saints Go Marching In', down: 'Swing Low, Sweet Chariot' },
      { semis: 5, name: 'Perfect 4th', short: 'P4', up: 'Here Comes the Bride', down: 'Eine kleine Nachtmusik' },
      { semis: 6, name: 'Tritone', short: 'TT', up: 'Maria (West Side Story)', down: null },
      { semis: 7, name: 'Perfect 5th', short: 'P5', up: 'Twinkle, Twinkle, Little Star', down: 'The Flintstones' },
      { semis: 8, name: 'Minor 6th', short: 'm6', up: 'The Entertainer', down: null },
      { semis: 9, name: 'Major 6th', short: 'M6', up: 'My Bonnie Lies Over the Ocean', down: 'Nobody Knows the Trouble I’ve Seen' },
      { semis: 10, name: 'Minor 7th', short: 'm7', up: 'Somewhere (West Side Story)', down: null },
      { semis: 11, name: 'Major 7th', short: 'M7', up: 'Take On Me (chorus)', down: null },
      { semis: 12, name: 'Octave', short: 'P8', up: 'Somewhere Over the Rainbow', down: null },
    ];

    // Each name says exactly what the level drills (the list in `semis`).
    const INTERVAL_LEVELS = [
      { level: 1, name: 'Level 1: major 2nd and 3rd, fifth, octave', semis: [2, 4, 7, 12], down: false },
      { level: 2, name: 'Level 2: add minor 2nd and 3rd, fourth, major 6th', semis: [1, 2, 3, 4, 5, 7, 9, 12], down: false },
      { level: 3, name: 'Level 3: add the minor 6th, up and down', semis: [1, 2, 3, 4, 5, 7, 8, 9, 12], down: true },
      { level: 4, name: 'Level 4: every interval, up and down', semis: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], down: true },
    ];

    const intervalBySemis = (s) => INTERVALS.find((i) => i.semis === s);

    /**
     * What a practice session drills: the level's intervals and directions, or the visitor's own.
     * @param {number} level
     * @param {{ semis?: number[], dir?: 'up'|'down'|'both' }} [own]  semis: only these intervals (half steps, 1-12);
     *   dir: only up, only down, or both. Anything left out (or empty, or nonsense) is as the level sets.
     * @returns {{ semis: number[], up: boolean, down: boolean }}
     */
    function intervalPlan(level, own = {}) {
      const L = INTERVAL_LEVELS[Math.max(0, Math.min(INTERVAL_LEVELS.length - 1, level - 1))];
      const chosen = [...new Set((Array.isArray(own.semis) ? own.semis : []).map(Number))].filter((s) => intervalBySemis(s)).sort((a, b) => a - b);
      const dir = ['up', 'down', 'both'].includes(own.dir) ? own.dir : L.down ? 'both' : 'up';
      return { semis: chosen.length ? chosen : L.semis, up: dir !== 'down', down: dir !== 'up' };
    }

    /**
     * A question: a reference note and a target note an interval away, both inside the voice range.
     * @param {() => number} rand  random function (Math.random or seeded)
     * @param {{ level: number, low: number, high: number, avoid?: number, semis?: number[], dir?: string }} opts
     *   avoid: last interval, for variety. semis / dir: the visitor's own choice (see intervalPlan).
     */
    function makeIntervalQuestion(rand, { level, low, high, avoid, semis: ownSemis, dir: ownDir }) {
      const plan = intervalPlan(level, { semis: ownSemis, dir: ownDir });
      let pool = plan.semis.filter((s) => s !== avoid);
      if (!pool.length) pool = plan.semis;
      const semis = pool[Math.floor(rand() * pool.length)];
      const dir = !plan.up ? -1 : plan.down && rand() < 0.5 ? -1 : 1;
      // Keep both notes a little inside the range so nothing strains.
      const lo = low + 1;
      const hi = high - 1;
      const minRef = dir > 0 ? lo : lo + semis;
      const maxRef = dir > 0 ? hi - semis : hi;
      const ref = minRef + Math.floor(rand() * Math.max(1, maxRef - minRef + 1));
      return { semis, dir, ref, target: ref + dir * semis, interval: intervalBySemis(semis) };
    }

    // Spelling: a third must look like a third (C to E, D♭ to F), never C♯ to F.
    const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
    const LETTER_PC = [0, 2, 4, 5, 7, 9, 11];
    const STEPS = { 1: 1, 2: 1, 3: 2, 4: 2, 5: 3, 6: 3, 7: 4, 8: 5, 9: 5, 10: 6, 11: 6, 12: 7 }; // letters apart (tritone = augmented 4th)
    const ACC = { '-2': '𝄫', '-1': '♭', 0: '', 1: '♯', 2: '𝄪' };

    function spell(midi, letter) {
      const octave = Math.round((midi - LETTER_PC[letter]) / 12) - 1;
      const alter = midi - (LETTER_PC[letter] + 12 * (octave + 1));
      return { letter, alter, octave, name: `${LETTERS[letter]}${ACC[alter] ?? '?'}${octave}` };
    }

    /** Both notes of a question, spelled as the interval: { from: 'D♭4', to: 'F4' }. */
    function spellInterval(q) {
      // Try the plain spelling of the first note, then its sharp/flat twin, and keep the cleaner pair.
      const options = [];
      for (let letter = 0; letter < 7; letter++) {
        const a = spell(q.ref, letter);
        if (Math.abs(a.alter) > 1) continue;
        const bLetter = (letter + q.dir * STEPS[q.semis] + 70) % 7;
        const b = spell(q.target, bLetter);
        if (Math.abs(b.alter) > 2) continue;
        options.push({ from: a.name, to: b.name, cost: Math.abs(a.alter) + Math.abs(b.alter) * 1.5 });
      }
      options.sort((x, y) => x.cost - y.cost);
      return options[0] || { from: '', to: '' };
    }

    function describeInterval(q) {
      return `${q.interval.name} ${q.dir > 0 ? 'up' : 'down'}`;
    }

    /** "a major 3rd", "an octave": an interval's name in lower case with its article, for a sentence. */
    const withArticle = (name) => `${/^[aeiou]/i.test(name) ? 'an' : 'a'} ${name.toLowerCase()}`;

    function songCue(q) {
      const cue = q.dir > 0 ? q.interval.up : q.interval.down;
      return cue ? `“${cue}” starts with ${withArticle(q.interval.name)} ${q.dir > 0 ? 'up' : 'down'}.` : null;
    }

    return { INTERVALS, INTERVAL_LEVELS, intervalBySemis, intervalPlan, makeIntervalQuestion, spellInterval, describeInterval, withArticle, songCue };
  })();
  var mod_grade = (function () {
    // Grade a sung melody, note by note, from timed pitch readings.
    // notes:  [{ sec, dur, midi }] in score seconds;  frames: [{ t, midi | null }] in the same clock.

    const GRADE_BANDS = { tune: 30, near: 60 }; // cents: in tune / right note but off

    /**
     * @returns {{ grade: 'tune'|'near'|'wrong'|'missed', cents: number|null, sungMidi: number|null }[]}
     */
    function gradeSung(notes, frames, bands = GRADE_BANDS) {
      return notes.map((n) => {
        // Skip the start of each note (the singer is still arriving) and the very end.
        const from = n.sec + Math.min(0.15, n.dur * 0.3);
        const to = n.sec + n.dur - Math.min(0.06, n.dur * 0.15);
        const inside = frames.filter((f) => f.t >= from && f.t <= to);
        const offs = inside.filter((f) => f.midi !== null).map((f) => f.midi - n.midi);
        if (!offs.length || offs.length < inside.length * 0.4) return { grade: 'missed', cents: null, sungMidi: null };
        offs.sort((a, b) => a - b);
        let off = offs[Math.floor(offs.length / 2)];
        off -= 12 * Math.round(off / 12); // another octave still counts
        const cents = Math.round(off * 100);
        const a = Math.abs(cents);
        return { grade: a <= bands.tune ? 'tune' : a <= bands.near ? 'near' : 'wrong', cents, sungMidi: n.midi + Math.round(off) };
      });
    }

    return { GRADE_BANDS, gradeSung };
  })();
  var mod_sing_score = (function () {
    // Live sing-along score: grades each melody note as the play head leaves it (the same readings and
    // windows as sight-singing, grade.js) and keeps a running count.
    //
    //   const score = new SingScore(player, { onGrade: (i, level) => lane.setGrade(i, level) });
    //   score.push(scoreSec, midiOrNull);   // every pitch reading, stamped in score time
    //   score.summary();                    // { tune, near, off, wrong, missed, sung, accuracy, ... }
    //
    // Levels, by how far the sung pitch is from the note (octave-folded): 'tune' (spot on, <= 30 cents),
    // 'near' (close, <= 60), 'off' (a bit off, <= 100: still the right note, just out of tune),
    // 'wrong' (a wrong note), 'missed' (not sung).

    var gradeSung = mod_grade.gradeSung;
    /**
     * Credit for one note, 0..1: full within 25 cents, then sliding down (70% of the way by a half step
     * off) to nothing at a whole tone. Close counts for much more than far.
     */
    function noteCredit(cents) {
      const c = Math.abs(cents);
      if (c <= 25) return 1;
      if (c <= 100) return 1 - (0.7 * (c - 25)) / 75;
      if (c <= 200) return (0.3 * (200 - c)) / 100;
      return 0;
    }

    function levelFor(cents) {
      const c = Math.abs(cents);
      return c <= 30 ? 'tune' : c <= 60 ? 'near' : c <= 100 ? 'off' : 'wrong';
    }

    /**
     * The notes as the grader should see them: one line, each moment belonging to at most one note. A note that is still
     * "sounding" when the next one begins (a score that overlaps its own melody) ends where the next begins, because a
     * singer cannot sing both and the note lookup below assumes a single line. Same count and order as voiceNotes() (grades
     * are reported by that index); the input is not changed.
     */
    function gradingNotes(notes) {
      return notes.map((n, i) => {
        const next = notes[i + 1];
        return next && next.sec < n.sec + n.dur - 1e-6 ? { ...n, dur: Math.max(0.04, Math.min(n.dur, next.sec - n.sec)) } : n;
      });
    }

    class SingScore {
      /** @param {{ voiceNotes(): { sec: number, dur: number, midi: number }[] }} player */
      constructor(player, { onGrade } = {}) {
        this.player = player;
        this.onGrade = onGrade || (() => {});
        this.reset();
      }

      /** Forget every grade (e.g. after a key change, a new part, or "Start over"). */
      reset() {
        this.grades = new Map(); // note index -> { level, credit }; a note sung again (loop) keeps its latest grade
        this.cur = { i: -1, frames: [] };
        this.notes = gradingNotes(this.player.voiceNotes());
      }

      push(t, midi) {
        const i = this._noteAt(t);
        if (i !== this.cur.i) {
          this._finish();
          this.cur = { i, frames: [] };
        }
        if (i >= 0) this.cur.frames.push({ t, midi });
      }

      /** Grade the note in progress now (e.g. when the music stops). */
      flush() {
        this._finish();
        this.cur = { i: -1, frames: [] };
      }

      summary() {
        const s = { tune: 0, near: 0, off: 0, wrong: 0, missed: 0 };
        let credit = 0;
        for (const g of this.grades.values()) {
          s[g.level]++;
          credit += g.credit;
        }
        const sung = s.tune + s.near + s.off + s.wrong;
        return {
          ...s,
          sung,
          // Average credit over the notes sung: the headline "pitch accuracy".
          accuracy: sung ? Math.round((100 * credit) / sung) : null,
          // Share sung spot on.
          percent: sung ? Math.round((100 * s.tune) / sung) : null,
        };
      }

      _noteAt(t) {
        const n = this.notes;
        let lo = 0;
        let hi = n.length - 1;
        while (lo <= hi) {
          const mid = (lo + hi) >> 1;
          if (t < n[mid].sec) hi = mid - 1;
          else if (t >= n[mid].sec + n[mid].dur) lo = mid + 1;
          else return mid;
        }
        return -1;
      }

      _finish() {
        const { i, frames } = this.cur;
        if (i < 0 || !frames.length) return;
        const n = this.notes[i];
        // Only notes heard from (nearly) start to end: joining mid-note after a jump would be unfair.
        const from = n.sec + Math.min(0.15, n.dur * 0.3);
        const to = n.sec + n.dur - Math.min(0.06, n.dur * 0.15);
        if (frames[0].t > from + 0.12 || frames[frames.length - 1].t < to - 0.12) return;
        // Notes too short to measure (a couple of readings) are left out rather than guessed.
        if (frames.filter((f) => f.t >= from && f.t <= to).length < 2) return;
        const [g] = gradeSung([n], frames);
        const grade = g.grade === 'missed' ? { level: 'missed', credit: 0 } : { level: levelFor(g.cents), credit: noteCredit(g.cents) };
        this.grades.set(i, grade);
        this.onGrade(i, grade.level);
      }
    }

    /**
     * The weakest stretches of a sing-along run, to practice next: measures whose sung notes averaged under `below`
     * credit (at least `minNotes` graded; notes not sung don't count), neighbours joined up to 3 measures, worst first.
     * grades: SingScore.grades (note index -> { level, credit }); measureOf(noteIndex) -> written measure (0-based).
     * Returns [{ from, to, pct, notes }] with measures 0-based.
     */
    function troubleSpots(grades, measureOf, { max = 3, below = 0.8, minNotes = 2 } = {}) {
      const per = new Map();
      for (const [i, g] of grades) {
        if (g.level === 'missed') continue;
        const m = measureOf(i);
        if (m === null || m === undefined || m < 0) continue;
        const r = per.get(m) || { credit: 0, n: 0 };
        r.credit += g.credit;
        r.n++;
        per.set(m, r);
      }
      const weak = [...per]
        .filter(([, r]) => r.n >= minNotes && r.credit / r.n < below)
        .map(([m]) => m)
        .sort((a, b) => a - b);
      const spans = [];
      for (const m of weak) {
        const last = spans[spans.length - 1];
        if (last && m === last.to + 1 && m - last.from < 3) last.to = m;
        else spans.push({ from: m, to: m });
      }
      return spans
        .map((s) => {
          let credit = 0;
          let n = 0;
          for (let m = s.from; m <= s.to; m++) {
            credit += per.get(m).credit;
            n += per.get(m).n;
          }
          return { ...s, pct: Math.round((100 * credit) / n), notes: n };
        })
        .sort((a, b) => a.pct - b.pct || a.from - b.from)
        .slice(0, max);
    }

    return { noteCredit, levelFor, gradingNotes, SingScore, troubleSpots };
  })();
  var mod_pitch_feedback = (function () {
    // Pitch feedback helpers: the numbers behind the accuracy band, the live "you are here" marker and the voice-range
    // tint. Shared by the note lane (note-lane.js) and the pitch scope on the music (pitch-scope.js), so both agree with
    // the score (sing-score.js) on what "spot on" means. Framework-free; no DOM.
    //
    //   liveReading(sungMidi, targetMidi)  -> { cents, level, folded } | null      level: 'tune' | 'near' | 'off' | 'wrong'
    //   bandHeights(rowHeight)             -> heights of the +-30 / +-60 / +-100 cent corridors for a semitone row height
    //   zoneOf(midi, voice)                -> 'comfort' | 'stretch' | 'beyond' | null   (voice = a makeProfile result)
    //   wobble(points)                     -> { rate, extent } | null (vibrato in a short run of { t, cents })
    //   new PitchTrace({ span })           -> the last few seconds of cents for a scope

    var levelFor = mod_sing_score.levelFor;
    /** Edges of the grading bands, in cents either side of the note (the same as the score's levels). */
    const BAND_CENTS = { tune: 30, near: 60, off: 100 };

    /** `midi` moved by whole octaves to the one nearest `target`: a lower voice singing the tune an octave down is still right. */
    function foldToward(midi, target) {
      return midi - 12 * Math.round((midi - target) / 12);
    }

    /** Signed cents of `midi` from `target` within an octave: positive = sharp, negative = flat. */
    function centsFrom(midi, target) {
      return (foldToward(midi, target) - target) * 100;
    }

    /** What to show for one sung pitch against the note being sung: { cents, level, folded } (folded = the pitch in the target's octave), or null. */
    function liveReading(midi, target) {
      if (!Number.isFinite(midi) || !Number.isFinite(target)) return null;
      const cents = centsFrom(midi, target);
      return { cents, level: levelFor(cents), folded: target + cents / 100 };
    }

    /**
     * Whether two successive pitch readings (MIDI notes, in one octave) belong to one continuous line. A glide moves a little each
     * frame (a 5-semitone scoop over 0.2 s is about 0.6 a frame); a jump between readings (a new note, a slip, a misread) does not,
     * and drawing a stroke across it makes a tall spike that looks like a pitch the singer never sang.
     */
    function joins(a, b, maxStep = 1.2) {
      return Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= maxStep + 1e-9; // (61.2 - 60 is 1.2000000000000028)
    }

    /** Full heights of the three corridors around a note, for rows one semitone (100 cents) tall: true to scale. */
    function bandHeights(rowH) {
      return { tune: (rowH * 2 * BAND_CENTS.tune) / 100, near: (rowH * 2 * BAND_CENTS.near) / 100, off: (rowH * 2 * BAND_CENTS.off) / 100 };
    }

    /**
     * Where a pitch sits in a singer's voice (voice: { low, high, stretchLow?, stretchHigh? } as made by makeProfile):
     * 'comfort' (the comfortable range), 'stretch' (reachable with effort) or 'beyond'. A fractional pitch counts as its
     * nearest note. Null when there is no voice to compare with.
     */
    function zoneOf(midi, voice) {
      if (!voice || !Number.isFinite(midi) || !Number.isFinite(voice.low) || !Number.isFinite(voice.high)) return null;
      const m = Math.round(midi);
      if (m >= voice.low && m <= voice.high) return 'comfort';
      const sl = Number.isFinite(voice.stretchLow) ? voice.stretchLow : voice.low;
      const sh = Number.isFinite(voice.stretchHigh) ? voice.stretchHigh : voice.high;
      return m >= sl && m <= sh ? 'stretch' : 'beyond';
    }

    /** -1 = below the comfortable range, 1 = above it, 0 = inside it (or no voice). */
    function sideOf(midi, voice) {
      if (!voice || !Number.isFinite(midi)) return 0;
      const m = Math.round(midi);
      return m < voice.low ? -1 : m > voice.high ? 1 : 0;
    }

    /**
     * Vibrato in a short run of { t (seconds), cents }: { rate (per second), extent (+- cents) }, or null for a steady note,
     * a slow drift or too little to judge. The pitch is judged about its own middle, so it works at any tuning.
     */
    function wobble(points) {
      const p = points.filter((x) => x && Number.isFinite(x.cents));
      if (p.length < 8) return null;
      const span = p[p.length - 1].t - p[0].t;
      if (span < 0.4) return null;
      const mid = p.reduce((s, x) => s + x.cents, 0) / p.length;
      const sorted = p.map((x) => x.cents - mid).sort((a, b) => a - b);
      const q = (f) => sorted[Math.min(sorted.length - 1, Math.max(0, Math.round(f * (sorted.length - 1))))];
      const extent = (q(0.97) - q(0.03)) / 2;
      if (extent < 12) return null;
      // Count swings past +-h about the middle (hysteresis, so detector noise on the way through zero isn't a swing).
      const h = Math.max(4, 0.35 * extent);
      let state = 0;
      let flips = 0;
      let first = null;
      let last = null;
      for (const x of p) {
        const v = x.cents - mid;
        const s = v > h ? 1 : v < -h ? -1 : 0;
        if (s === 0 || s === state) continue;
        if (state !== 0) {
          flips++;
          first = first ?? x.t;
          last = x.t;
        }
        state = s;
      }
      if (flips < 3 || last - first < 0.2) return null;
      const rate = (flips - 1) / 2 / (last - first);
      if (rate < 3.5 || rate > 9) return null;
      return { rate, extent };
    }

    /** The last `span` seconds of a singer's pitch as { t, cents | null } (cents from the note; null = silence), for the scope. */
    class PitchTrace {
      constructor({ span = 1.4 } = {}) {
        this.span = span;
        this.pts = [];
      }

      push(t, cents) {
        const a = this.pts;
        if (a.length && t < a[a.length - 1].t - 0.05) a.length = 0; // time went backwards (a seek or a loop): a new run
        a.push({ t, cents: Number.isFinite(cents) ? cents : null });
        while (a.length && a[0].t < t - this.span) a.shift();
      }

      clear() {
        this.pts.length = 0;
      }

      points() {
        return this.pts;
      }

      /** The newest voiced reading; with `now` and `maxAge`, null if it is older than that. */
      latest(now, maxAge) {
        for (let i = this.pts.length - 1; i >= 0; i--) {
          const p = this.pts[i];
          if (p.cents === null) continue;
          return now !== undefined && now - p.t > maxAge ? null : p;
        }
        return null;
      }

      /** The middle of the last `window` seconds (up to `upTo`, default the newest reading): what a listener hears through the vibrato. */
      centre(window = 0.4, upTo) {
        const end = upTo ?? this.pts[this.pts.length - 1]?.t;
        if (end === undefined) return null;
        let sum = 0;
        let n = 0;
        for (const p of this.pts) {
          if (p.cents === null || p.t > end + 1e-9 || p.t <= end - window) continue;
          sum += p.cents;
          n++;
        }
        return n ? sum / n : null;
      }
    }

    return { BAND_CENTS, foldToward, centsFrom, liveReading, joins, bandHeights, zoneOf, sideOf, wobble, PitchTrace };
  })();
  var mod_voice_analyzer = (function () {
    // Voice analyzer: turns a microphone (or any Web Audio source) into live measurements for
    // singers and instrumentalists: pitch, cents, vibrato, steadiness, loudness, "ring",
    // brightness, breathiness and phrase length. Everything runs on the device; nothing is
    // recorded or sent anywhere.
    //
    // Framework-free with no imports, so it can also run inside AlloFlow (Singing Lab / Music Lab).
    //
    //   const va = new VoiceAnalyzer({ mode: 'voice' });
    //   va.onFrame((f) => draw(f));
    //   await va.startMicrophone();          // or va.connectSource(audioNode) for files/tests
    //   va.setTarget(() => player.currentVoiceMidi());   // optional: sing-along target
    //
    // The pure function analyzeBlock() is exported for testing with synthetic signals.

    const MODES = {
      voice: { minHz: 65, maxHz: 1100, clarity: 0.82, label: 'Voice' },
      instrument: { minHz: 40, maxHz: 4200, clarity: 0.8, label: 'Instrument' },
    };

    const NOTE_NAMES = CONCERT_NOTE_NAMES;
    const SILENCE_DB = -52; // below this RMS level the frame counts as silence (and loudness 0 sits here)

    /**
     * The room, chosen once for the whole site (localStorage 'rp-mic-room'): 'auto' keeps the silence level 8 dB
     * above the background it measures (never more sensitive than SILENCE_DB, never above -38 dB); 'quiet' lets very
     * soft singing through (-60 dB); 'noisy' needs a louder, clearer voice (at least -42 dB and a clearer pitch), so a
     * hum or a far-off TV isn't taken for singing.
     */
    const ROOMS = {
      auto: { label: 'Automatic' },
      quiet: { label: 'Quiet room (very soft singing)' },
      noisy: { label: 'Noisy room' },
    };
    const ROOM_KEY = 'rp-mic-room';
    function loadRoom() {
      try {
        const r = localStorage.getItem(ROOM_KEY);
        return ROOMS[r] ? r : 'auto';
      } catch {
        return 'auto';
      }
    }
    function saveRoom(room) {
      if (!ROOMS[room]) return;
      try {
        localStorage.setItem(ROOM_KEY, room);
      } catch (e) { console.warn('[Singing] room acoustic storage write failed:', (e && e.name) || 'Error'); }
      if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('microom:change', { detail: room }));
    }
    const PHRASE_GAP = 0.3; // seconds of silence that end a phrase

    const midiFromHz = (hz, a4 = 440) => 69 + 12 * Math.log2(hz / a4);
    const noteName = (midi) => formatUnifiedNoteName(midi, 'concert');

    // ---- Pure signal analysis ------------------------------------------------------

    // In-place radix-2 FFT on separate real/imaginary arrays (length must be a power of two).
    function fft(re, im) {
      const n = re.length;
      for (let i = 1, j = 0; i < n; i++) {
        let bit = n >> 1;
        for (; j & bit; bit >>= 1) j ^= bit;
        j ^= bit;
        if (i < j) {
          [re[i], re[j]] = [re[j], re[i]];
          [im[i], im[j]] = [im[j], im[i]];
        }
      }
      for (let len = 2; len <= n; len <<= 1) {
        const ang = (-2 * Math.PI) / len;
        const wr = Math.cos(ang);
        const wi = Math.sin(ang);
        for (let i = 0; i < n; i += len) {
          let cr = 1;
          let ci = 0;
          for (let k = 0; k < len / 2; k++) {
            const a = i + k;
            const b = a + len / 2;
            const tr = re[b] * cr - im[b] * ci;
            const ti = re[b] * ci + im[b] * cr;
            re[b] = re[a] - tr;
            im[b] = im[a] - ti;
            re[a] += tr;
            im[a] += ti;
            const ncr = cr * wr - ci * wi;
            ci = cr * wi + ci * wr;
            cr = ncr;
          }
        }
      }
    }

    const scratch = new Map();
    function buffers(size) {
      if (!scratch.has(size)) scratch.set(size, { re: new Float64Array(size), im: new Float64Array(size) });
      return scratch.get(size);
    }

    /**
     * Pitch by the McLeod Pitch Method (normalised square difference), with the autocorrelation
     * computed by FFT so it stays cheap enough for phones.
     * @returns {{ hz: number, clarity: number } | null}
     */
    function detectPitch(x, sampleRate, { minHz, maxHz, clarity: minClarity }) {
      const n = x.length;
      const size = 1 << Math.ceil(Math.log2(n * 2));
      const { re, im } = buffers(size);
      re.fill(0);
      im.fill(0);
      let mean = 0;
      for (let i = 0; i < n; i++) mean += x[i];
      mean /= n;
      for (let i = 0; i < n; i++) re[i] = x[i] - mean;
      fft(re, im);
      for (let i = 0; i < size; i++) {
        re[i] = re[i] * re[i] + im[i] * im[i];
        im[i] = 0;
      }
      fft(re, im); // power spectrum -> autocorrelation (unnormalised, reversed order is symmetric)
      const acf = (tau) => re[tau] / size;

      const maxLag = Math.min(n - 2, Math.floor(sampleRate / minHz));
      const minLag = Math.max(2, Math.floor(sampleRate / maxHz));
      // m'(tau) = sum of x[j]^2 + x[j+tau]^2, computed incrementally.
      let m = 2 * acf(0);
      const nsdf = new Float64Array(maxLag + 2);
      const sq = (i) => (x[i] - mean) * (x[i] - mean);
      for (let tau = 0; tau <= maxLag + 1; tau++) {
        nsdf[tau] = m > 0 ? (2 * acf(tau)) / m : 0;
        m -= sq(tau) + sq(n - 1 - tau);
      }

      // Key maxima: the highest point between each upward and downward zero crossing.
      const peaks = [];
      let tau = 1;
      while (tau < maxLag && nsdf[tau] > 0) tau++; // skip the lobe around zero lag
      while (tau < maxLag) {
        while (tau < maxLag && nsdf[tau] <= 0) tau++;
        let best = tau;
        while (tau < maxLag && nsdf[tau] > 0) {
          if (nsdf[tau] > nsdf[best]) best = tau;
          tau++;
        }
        if (best >= minLag && best < maxLag) peaks.push(best);
      }
      if (!peaks.length) return null;
      const top = Math.max(...peaks.map((p) => nsdf[p]));
      const pick = peaks.find((p) => nsdf[p] >= 0.9 * top);
      if (nsdf[pick] < minClarity) return null;
      // Parabolic interpolation around the chosen peak.
      const a = nsdf[pick - 1];
      const b = nsdf[pick];
      const c = nsdf[pick + 1];
      const shift = (a - c) / (2 * (a - 2 * b + c)) || 0;
      const period = pick + Math.max(-0.5, Math.min(0.5, shift));
      const hz = sampleRate / period;
      if (hz < minHz || hz > maxHz) return null;
      return { hz, clarity: Math.min(1, b - 0.25 * (a - c) * shift) };
    }

    /**
     * Spectral measures from a magnitude spectrum in decibels (as given by AnalyserNode).
     * ring = share of energy in 2.5–3.5 kHz (the "singer's formant") versus 0.3–2.5 kHz.
     */
    function spectralFeatures(db, sampleRate) {
      const binHz = sampleRate / 2 / db.length;
      let total = 0;
      let weighted = 0;
      let low = 0;
      let ring = 0;
      let logSum = 0;
      let count = 0;
      for (let i = 1; i < db.length; i++) {
        const hz = i * binHz;
        if (hz < 80 || hz > 8000) continue;
        const p = Math.pow(10, db[i] / 10);
        total += p;
        weighted += p * hz;
        if (hz >= 300 && hz < 2500) low += p;
        else if (hz >= 2500 && hz <= 3500) ring += p;
        logSum += Math.log(p + 1e-20);
        count++;
      }
      if (total <= 0) return { centroid: 0, ring: 0, flatness: 1 };
      return {
        centroid: weighted / total,
        ring: ring / (low + ring + 1e-12),
        flatness: Math.exp(logSum / count) / (total / count), // 1 = noise-like, near 0 = tonal
      };
    }

    /** Vibrato from a recent pitch track in cents: rate (Hz) and extent (± cents), or null. */
    function measureVibrato(times, cents) {
      const n = cents.length;
      if (n < 12 || times[n - 1] - times[0] < 0.6) return null;
      // Remove the slow line (the note itself) with a ~0.35 s moving average.
      const span = times[n - 1] - times[0];
      const w = Math.max(3, Math.round((n * 0.35) / span));
      const detr = cents.map((c, i) => {
        let s = 0;
        let k = 0;
        for (let j = Math.max(0, i - w); j <= Math.min(n - 1, i + w); j++, k++) s += cents[j];
        return c - s / k;
      });
      const edge = Math.min(w, Math.floor(n / 4));
      const core = detr.slice(edge, n - edge);
      const t = times.slice(edge, n - edge);
      // Time whole half-cycles from the first zero crossing to the last (interpolated), so
      // partial cycles at the window edges don't drag the rate down.
      const crossTimes = [];
      for (let i = 1; i < core.length; i++) {
        if ((core[i - 1] < 0) !== (core[i] < 0)) {
          const f = core[i - 1] / (core[i - 1] - core[i]);
          crossTimes.push(t[i - 1] + f * (t[i] - t[i - 1]));
        }
      }
      if (crossTimes.length < 3) return null;
      const dur = crossTimes[crossTimes.length - 1] - crossTimes[0];
      if (dur <= 0.25) return null;
      const rate = (crossTimes.length - 1) / 2 / dur;
      const rms = Math.sqrt(core.reduce((s, v) => s + v * v, 0) / core.length);
      const extent = rms * Math.SQRT2; // ± sine amplitude from its RMS
      const peakToPeakCents = extent * 2; // full peak-to-peak excursion (2× ± extent)
      if (rate < 3.5 || rate > 9 || extent < 8) return null;
      return { rate, extent, plusMinusCents: extent, peakToPeakCents, extentCents: peakToPeakCents };
    }

    // ---- Audio-thread tap ------------------------------------------------------------

    // A tiny AudioWorklet that runs on the browser's audio thread and hands the main thread a
    // window of the latest samples 40 times a second, stamped with the audio clock. A busy page
    // may receive these late, but each carries the exact time it was captured, so vibrato and
    // phrase timing stay accurate. (Inlined as a string so the module has no extra file to serve.)
    const TAP_WINDOW = 4096;
    const TAP_SOURCE = `
    class VoiceTap extends AudioWorkletProcessor {
      constructor() {
        super();
        this.ring = new Float32Array(${TAP_WINDOW});
        this.pos = 0;
        this.filled = 0;
        this.since = 0;
        this.hop = sampleRate / 40;
      }
      process(inputs) {
        const ch = inputs[0] && inputs[0][0];
        const n = ch ? ch.length : 128;
        for (let i = 0; i < n; i++) {
          this.ring[this.pos] = ch ? ch[i] : 0;
          this.pos = (this.pos + 1) % ${TAP_WINDOW};
        }
        this.filled = Math.min(${TAP_WINDOW}, this.filled + n);
        if (this.filled < ${TAP_WINDOW}) return true;
        this.since += n;
        if (this.since >= this.hop) {
          this.since -= this.hop;
          const out = new Float32Array(${TAP_WINDOW});
          out.set(this.ring.subarray(this.pos));
          out.set(this.ring.subarray(0, this.pos), ${TAP_WINDOW} - this.pos);
          this.port.postMessage({ t: currentTime + n / sampleRate, samples: out }, [out.buffer]);
        }
        return true;
      }
    }
    registerProcessor('voice-tap', VoiceTap);
    `;
    const tapModules = new WeakMap();

    /** An AudioWorkletNode that posts { t, samples } frames, or null where AudioWorklet is unavailable. */
    async function createTap(ctx) {
      if (!ctx.audioWorklet || typeof AudioWorkletNode === 'undefined') return null;
      if (!tapModules.has(ctx)) {
        const url = URL.createObjectURL(new Blob([TAP_SOURCE], { type: 'text/javascript' }));
        tapModules.set(ctx, ctx.audioWorklet.addModule(url).finally(() => URL.revokeObjectURL(url)));
      }
      try {
        await tapModules.get(ctx);
        // One silent output, connected onward, so every browser keeps pulling audio through it.
        return new AudioWorkletNode(ctx, 'voice-tap', { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [1] });
      } catch {
        tapModules.delete(ctx);
        return null;
      }
    }

    // ---- Live analyzer -------------------------------------------------------------

    class VoiceAnalyzer {
      constructor({ mode = 'voice', a4 = 440, room } = {}) {
        this.mode = mode;
        this.a4 = a4;
        this.listeners = new Set();
        this.target = null;
        this.fixedRoom = room || null; // tests pass one; otherwise the visitor's setting, followed while running
        this.room = room || (typeof localStorage !== 'undefined' ? loadRoom() : 'auto');
        this.noiseDb = []; // levels of recent frames with no pitch: the room's background
        this.noiseFloor = null;
        this.onRoom = (e) => !this.fixedRoom && (this.room = e.detail);
        this.reset();
      }

      /** The level (dB) below which a frame counts as silence, for the room setting and measured background. */
      gateDb() {
        if (this.room === 'quiet') return -60;
        const auto = this.noiseFloor === null ? SILENCE_DB : Math.min(-38, Math.max(SILENCE_DB, this.noiseFloor + 8));
        return this.room === 'noisy' ? Math.max(auto, -42) : auto;
      }

      onFrame(fn) {
        this.listeners.add(fn);
        return () => this.listeners.delete(fn);
      }

      setMode(mode) {
        this.mode = MODES[mode] ? mode : 'voice';
      }

      /** A function returning the target MIDI note right now (or null), e.g. from a score player. */
      setTarget(fn) {
        this.target = fn;
      }

      /**
       * A function that returns true while the page itself is making a sound (a reference note, a
       * success chime): those moments come through as silence, marked `ignored`, so the speakers'
       * sound isn't drawn or scored as the singer's.
       */
      setIgnore(fn) {
        this.ignore = fn;
      }

      reset() {
        this.track = []; // { t, midi } of voiced frames, last few seconds
        this.recentMidi = [];
        this.phrase = { start: null, lastVoiced: null, longest: 0, last: 0 };
        this.stats = { voicedFrames: 0, voicedSeconds: 0, targetFrames: 0, within15: 0, within25: 0, phrases: 0, lowest: null, highest: null, steadiness: [], vibratoRates: [], vibratoExtents: [] };
      }

      async startMicrophone() {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error('This browser cannot use the microphone here (it needs a secure https page).');
        // Turn off voice processing: auto gain and noise suppression distort loudness and vibrato.
        // On iPhone, tell Safari the page records AND plays, so a sing-along keeps its piano.
        try {
          if (navigator.audioSession) navigator.audioSession.type = 'play-and-record';
        } catch {}
        const prevStream = this.stream;
        const nextStream = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
        });
        if (prevStream && prevStream !== nextStream) {
          try { prevStream.getTracks().forEach((tr) => tr.stop()); } catch (_) {}
        }
        this.stream = nextStream;
        try {
          const ctx = this._context();
          if (ctx.state !== 'running') await ctx.resume();
          await this.connectSource(ctx.createMediaStreamSource(this.stream));
        } catch (err) {
          try { nextStream.getTracks().forEach((tr) => tr.stop()); } catch (_) {}
          if (this.stream === nextStream) this.stream = null;
          throw err;
        }
      }

      /**
       * Analyse any Web Audio node (an audio file, an oscillator in tests). Samples come from the
       * audio-thread tap when the browser has AudioWorklet, otherwise from a 40 Hz timer.
       * Pass { worklet: false } to force the timer.
       */
      async connectSource(node, { worklet = true } = {}) {
        const ctx = node.context;
        this.ctx = ctx;
        this._disconnect();
        if (!this.fixedRoom && typeof localStorage !== 'undefined') this.room = loadRoom();
        this.noiseDb = [];
        this.noiseFloor = null;
        if (typeof window !== 'undefined') window.addEventListener('microom:change', this.onRoom);
        this.analyser = ctx.createAnalyser();
        this.analyser.fftSize = 4096; // ~85 ms: enough cycles for low notes
        this.analyser.smoothingTimeConstant = 0.3;
        node.connect(this.analyser);
        this.input = node;
        this.time = new Float32Array(this.mode === 'instrument' ? 4096 : 2048);
        this.freq = new Float32Array(this.analyser.frequencyBinCount);
        this.running = true;
        this.t0 = performance.now();
        this.audioT0 = null;
        this.lastStep = undefined;
        const tap = worklet ? await createTap(ctx) : null;
        if (!this.running || this.input !== node) {
          tap?.disconnect();
          return; // stopped (or switched source) while the worklet loaded
        }
        if (tap) {
          this.tap = tap;
          this.clock = 'audio';
          tap.port.onmessage = (e) => this._step(e.data.samples, e.data.t);
          node.connect(tap);
          tap.connect(ctx.destination); // silent: the tap writes nothing to its output
        } else {
          this.clock = 'timer';
          this.timer = setInterval(() => this._step(), 1000 / 40);
        }
      }

      /**
       * Analyse an <audio> element (e.g. an uploaded recording) while it plays through the speakers.
       * Each element can only be connected once, so pass a fresh element per file.
       */
      async analyzeMediaElement(el) {
        const ctx = this._context();
        if (ctx.state !== 'running') await ctx.resume();
        const src = ctx.createMediaElementSource(el);
        src.connect(ctx.destination);
        await this.connectSource(src);
      }

      stop() {
        this.running = false;
        if (typeof window !== 'undefined') window.removeEventListener('microom:change', this.onRoom);
        this._disconnect();
        this.stream?.getTracks().forEach((t) => t.stop());
        this.stream = null;
        this.input = null;
        if (this.ownCtx) {
          const ctxToClose = this.ownCtx;
          this.ownCtx = null;
          try { if (ctxToClose.state !== 'closed') Promise.resolve(ctxToClose.close()).catch(() => {}); } catch (_) {}
        }
      }

      _disconnect() {
        clearInterval(this.timer);
        this.timer = null;
        if (this.tap) {
          this.tap.port.onmessage = null;
          this.tap.disconnect();
          this.tap = null;
        }
        this.input?.disconnect();
      }

      summary() {
        const s = this.stats;
        const avg = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
        return {
          seconds: s.voicedSeconds,
          phrases: s.phrases + (this.phrase.start !== null ? 1 : 0),
          longestPhrase: this.phrase.longest,
          lowest: s.lowest,
          highest: s.highest,
          steadiness: avg(s.steadiness),
          inTune15: s.targetFrames ? s.within15 / s.targetFrames : null,
          inTune25: s.targetFrames ? s.within25 / s.targetFrames : null,
          vibratoRate: avg(s.vibratoRates),
          vibratoExtent: avg(s.vibratoExtents),
        };
      }

      _context() {
        if (!this.ownCtx) this.ownCtx = new (window.AudioContext || window.webkitAudioContext)();
        return this.ownCtx;
      }

      /** One analysis frame: from a tap window stamped with audio time, or (timer) from the AnalyserNode. */
      _step(samples, audioTime) {
        if (!this.running) return;
        const cfg = MODES[this.mode];
        const size = this.mode === 'instrument' ? 4096 : 2048;
        let now;
        if (samples) {
          this.audioT0 = this.audioT0 ?? audioTime;
          now = audioTime - this.audioT0;
          this.time = samples.length > size ? samples.subarray(samples.length - size) : samples;
        } else {
          now = (performance.now() - this.t0) / 1000;
          if (this.time.length !== size) this.time = new Float32Array(size);
          this.analyser.getFloatTimeDomainData(this.time);
        }
        this.analyser.getFloatFrequencyData(this.freq);

        let sum = 0;
        for (let i = 0; i < this.time.length; i++) sum += this.time[i] * this.time[i];
        const ignored = !!(this.ignore && this.ignore());
        const db = ignored ? SILENCE_DB - 1 : 10 * Math.log10(sum / this.time.length + 1e-12);
        const gate = this.gateDb();
        const loud = !ignored && db > gate;
        const pitch = loud ? detectPitch(this.time, this.ctx.sampleRate, this.room === 'noisy' ? { ...cfg, clarity: Math.max(cfg.clarity, 0.88) } : cfg) : null;
        // The background: the quietest tenth of the last ~10 s (the moments between phrases). Every frame counts, so
        // a pitched hum or a TV is measured too; a singer who never pauses for 10 s only raises it to their softest.
        if (!ignored) {
          this.noiseDb.push(db);
          if (this.noiseDb.length > 400) this.noiseDb.shift();
          if (this.noiseDb.length >= 20 && this.noiseDb.length % 10 === 0) {
            const sorted = [...this.noiseDb].sort((a, b) => a - b);
            this.noiseFloor = sorted[Math.floor(sorted.length * 0.1)];
          }
        }

        // Median of three readings removes single-frame octave slips. (It also clips vibrato
        // peaks, so the vibrato track below keeps the raw reading whenever it agrees.)
        let midi = null;
        let raw = null;
        if (pitch) {
          raw = midiFromHz(pitch.hz, this.a4);
          this.recentMidi.push(raw);
          if (this.recentMidi.length > 3) this.recentMidi.shift();
          midi = [...this.recentMidi].sort((a, b) => a - b)[Math.floor(this.recentMidi.length / 2)];
        } else {
          this.recentMidi = [];
        }

        // Phrase timing.
        const ph = this.phrase;
        if (midi !== null) {
          if (ph.start === null || now - ph.lastVoiced > PHRASE_GAP) ph.start = now;
          ph.lastVoiced = now;
          ph.current = now - ph.start;
          ph.longest = Math.max(ph.longest, ph.current);
        } else if (ph.start !== null && now - ph.lastVoiced > PHRASE_GAP) {
          ph.last = ph.lastVoiced - ph.start;
          if (ph.last > 0.4) this.stats.phrases++;
          ph.start = null;
          ph.current = 0;
        }

        // Pitch track for vibrato and steadiness (last 1.5 s of the current note).
        if (midi !== null) {
          const prev = this.track[this.track.length - 1];
          if (prev && (now - prev.t > 0.15 || Math.abs(midi - prev.midi) > 1.2)) this.track = []; // new note
          this.track.push({ t: now, midi: Math.abs(raw - midi) < 0.6 ? raw : midi });
          while (this.track.length && now - this.track[0].t > 1.5) this.track.shift();
        } else {
          this.track = [];
        }
        let vibrato = null;
        let steadiness = null;
        if (this.track.length > 8) {
          const center = this.track.reduce((s, p) => s + p.midi, 0) / this.track.length;
          const cents = this.track.map((p) => (p.midi - center) * 100);
          vibrato = measureVibrato(this.track.map((p) => p.t), cents);
          const sd = Math.sqrt(cents.reduce((s, c) => s + c * c, 0) / cents.length);
          // Vibrato is intentional, so it doesn't count against steadiness.
          const wobble = vibrato ? Math.max(0, sd - vibrato.extent / Math.SQRT2) : sd;
          steadiness = Math.max(0, Math.min(1, 1 - wobble / 40));
          if (this.track.length % 10 === 0) {
            this.stats.steadiness.push(steadiness);
            if (vibrato) {
              this.stats.vibratoRates.push(vibrato.rate);
              this.stats.vibratoExtents.push(vibrato.extent);
            }
          }
        }

        // The pitch a listener hears: with vibrato that's the centre of the oscillation, so tuning
        // (needle, note name, sing-along scoring) uses the average of the last half second.
        let heard = midi;
        if (midi !== null) {
          const recent = this.track.filter((p) => now - p.t <= 0.5);
          if (recent.length >= 4) heard = recent.reduce((s, p) => s + p.midi, 0) / recent.length;
        }

        const spectral = loud ? spectralFeatures(this.freq, this.ctx.sampleRate) : { centroid: 0, ring: 0, flatness: 1 };
        const target = this.target ? this.target() : null;
        let targetCents = null;
        if (heard !== null && target !== null && target !== undefined) {
          // Compare within an octave: a lower voice singing the melody an octave down still counts.
          let diff = (heard - target) * 100;
          diff = ((((diff + 600) % 1200) + 1200) % 1200) - 600;
          targetCents = diff;
          this.stats.targetFrames++;
          if (Math.abs(diff) <= 15) this.stats.within15++;
          if (Math.abs(diff) <= 25) this.stats.within25++;
        }
        // Real elapsed time, not frames x 40: a busy device runs fewer frames than planned.
        const dt = this.lastStep === undefined ? 0 : Math.min(0.1, now - this.lastStep);
        this.lastStep = now;
        if (midi !== null) {
          this.stats.voicedFrames++;
          this.stats.voicedSeconds += dt;
          // Range from held notes only (half a second or more), so a passing slip doesn't count.
          if (this.track.length >= 20) {
            this.stats.lowest = Math.min(this.stats.lowest ?? Infinity, Math.round(heard));
            this.stats.highest = Math.max(this.stats.highest ?? -Infinity, Math.round(heard));
          }
        }

        const frame = {
          t: now,
          ignored,
          mode: this.mode,
          voiced: midi !== null,
          gate, // the silence level in use (dB), for the room setting
          hz: heard !== null ? this.a4 * Math.pow(2, (heard - 69) / 12) : null,
          midi, // instantaneous: the visuals show the full vibrato shimmer
          rawMidi: midi === null ? null : Math.abs(raw - midi) < 0.6 ? raw : midi, // the frame's own pitch with only octave slips removed: keeps the vibrato peaks the median clips
          heardMidi: heard,
          note: heard !== null ? noteName(heard) : null,
          cents: heard !== null ? (heard - Math.round(heard)) * 100 : null,
          clarity: pitch?.clarity ?? 0,
          db,
          loudness: Math.max(0, Math.min(1, (db - SILENCE_DB) / 45)),
          vibrato,
          steadiness,
          brightness: Math.max(0, Math.min(1, (spectral.centroid - 300) / 3500)),
          ring: Math.max(0, Math.min(1, spectral.ring * 4)),
          breathiness: loud ? Math.max(0, Math.min(1, spectral.flatness * 3 + (1 - (pitch?.clarity ?? 0)) * 0.6)) : null,
          phrase: { current: ph.current || 0, last: ph.last, longest: ph.longest },
          target,
          targetCents,
          // How late this frame is being handled, in seconds on the audio clock (0 when the page keeps up): the sound it describes ended this long
          // ago. A busy page delivers frames late and in bursts; a host that stamps readings with "now" should take this off (see the player).
          lag: this.clock === 'audio' && typeof audioTime === 'number' ? Math.max(0, this.ctx.currentTime - audioTime) : 0,
        };
        for (const fn of this.listeners) fn(frame);
      }
    }

    return { MODES, ROOMS, loadRoom, saveRoom, midiFromHz, noteName, detectPitch, spectralFeatures, measureVibrato, createTap, VoiceAnalyzer };
  })();

  // Unified Singing Lab DSP bridge: routes live pitch + spectral analysis through
  // Engine 2's radix-2 FFT McLeod Pitch Method (NSDF) + singer's formant extractor,
  // while keeping legacy detectPitch() intact for backwards compatibility.
  function detectPitchUnified(buf, sampleRate, opts) {
    if (!buf || !buf.length || !(sampleRate > 0)) return { freq: -1, clarity: 0, engine: 'nsdf-fft' };
    if (calculateRMS(buf) < 0.01) return { freq: -1, clarity: 0, engine: 'nsdf-fft' };
    var minHz = (opts && opts.minHz) || PITCH_MIN_HZ;
    var maxHz = (opts && opts.maxHz) || PITCH_MAX_HZ;
    var clarityMin = (opts && opts.clarity != null) ? opts.clarity : CLARITY_MIN;
    if (mod_voice_analyzer && typeof mod_voice_analyzer.detectPitch === 'function') {
      var res = mod_voice_analyzer.detectPitch(buf, sampleRate, { minHz: minHz, maxHz: maxHz, clarity: clarityMin });
      if (res && isFinite(res.hz) && res.hz >= minHz && res.hz <= maxHz) {
        return { freq: res.hz, clarity: Math.min(1, Math.max(0, res.clarity || 0)), engine: 'nsdf-fft' };
      }
      return { freq: -1, clarity: 0, engine: 'nsdf-fft' };
    }
    var legacy = detectPitch(buf, sampleRate);
    return { freq: legacy.freq, clarity: legacy.clarity, engine: 'legacy-nsdf' };
  }

  function extractSpectralTone(freqDb, sampleRate) {
    if (!freqDb || !freqDb.length || !(sampleRate > 0) || !mod_voice_analyzer || typeof mod_voice_analyzer.spectralFeatures !== 'function') {
      return { centroid: 0, ring: 0, flatness: 1, ringPct: 0, brightnessPct: 0 };
    }
    var sf = mod_voice_analyzer.spectralFeatures(freqDb, sampleRate);
    var ringNorm = Math.max(0, Math.min(1, (sf.ring || 0) * 4));
    var brightNorm = Math.max(0, Math.min(1, ((sf.centroid || 0) - 300) / 3500));
    return {
      centroid: sf.centroid || 0,
      ring: sf.ring || 0,
      flatness: sf.flatness != null ? sf.flatness : 1,
      ringPct: Math.round(ringNorm * 100),
      brightnessPct: Math.round(brightNorm * 100)
    };
  }

  if (typeof window !== 'undefined') {
    window.__alloSingingEngine = {
      detectPitchUnified: detectPitchUnified,
      detectPitchLegacy: detectPitch,
      extractSpectralTone: extractSpectralTone,
      analyzeVibrato: analyzeVibrato,
      measureVibrato: mod_voice_analyzer.measureVibrato,
      createSingingRingBuffer: createSingingRingBuffer,
      formatUnifiedNoteName: formatUnifiedNoteName,
      CONCERT_NOTE_NAMES: CONCERT_NOTE_NAMES,
      createTap: mod_voice_analyzer.createTap
    };
  }
  var mod_voice_visuals = (function () {
    // Voice visuals: an immersive canvas scene ("Aurora") plus optional formal meters, driven by
    // frames from VoiceAnalyzer. Framework-free, no imports: reusable in AlloFlow.
    //
    //   const vis = new VoiceVisuals(canvas, { palette: 'opera', mode: 'voice' });
    //   analyzer.onFrame((f) => vis.push(f));
    //   vis.setTargets((before, after) => player.voiceWindow(before, after)); // optional sing-along
    //   vis.start();
    //
    //   const meters = createMeters(element, { mode: 'voice' });
    //   analyzer.onFrame((f) => meters.update(f));
    
    const PALETTES = {
      opera: { label: 'Opera (burgundy & gold)', bg: ['#1b0f13', '#2c141b'], hues: [345, 20, 42], spark: '#f2d49b', target: '242,212,155', guide: '242,226,210' },
      aurora: { label: 'Northern lights', bg: ['#04121a', '#0a2430'], hues: [165, 195, 280], spark: '#b9fff1', target: '185,255,241', guide: '200,235,240' },
      dusk: { label: 'Dusk (rose & lilac)', bg: ['#140f22', '#251733'], hues: [320, 280, 25], spark: '#ffd6e8', target: '255,214,232', guide: '235,220,245' },
      jewel: { label: 'Jewel tones (sapphire & amethyst)', bg: ['#060818', '#141029'], hues: [205, 280, 330], spark: '#ffe7b0', target: '255,231,176', guide: '222,226,248' },
      prism: { label: 'Prism (a color per note)', bg: ['#07070b', '#141420'], hues: null, spark: '#ffffff', target: '255,255,255', guide: '220,220,235' },
      contrast: { label: 'High contrast', bg: ['#000000', '#000000'], hues: [55, 55, 55], spark: '#ffffff', target: '255,255,255', guide: '255,255,255', bold: true },
    };
    
    const NOTE = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
    const RANGES = { voice: [43, 84], instrument: [28, 96] }; // default MIDI view (G2–C6, E1–C7)
    
    class VoiceVisuals {
      constructor(canvas, { palette = 'opera', mode = 'voice', calm = false, history = 7, guides = true, scene = 'aurora', explore = false } = {}) {
        // explore: free play. No note lines or names, and nothing rewards being "right" (no tuning sparkles).
        this.explore = explore;
        this.canvas = canvas;
        this.g = canvas.getContext('2d');
        this.palette = palette;
        this.mode = mode;
        this.calm = calm || matchMedia('(prefers-reduced-motion: reduce)').matches;
        this.history = history; // seconds of trail on screen
        this.guides = guides;
        this.points = [];
        this.sparks = [];
        this.view = [...RANGES[mode]];
        this.targets = null;
        this.scene = scene; // aurora | silk | bloom | constellation | ripples | paint | kaleido
        this.notes = []; // finished held notes
        this.cur = null; // the note being held now
        this.hits = new Set(); // song notes sung in tune (Constellation)
        this.resize = this.resize.bind(this);
        this.ro = new ResizeObserver(this.resize);
        this.ro.observe(canvas);
        // Full effects even on a slow device (set localStorage 'rp-vis-quality' to 'high'; used for testing).
        try {
          this.forceHigh = localStorage.getItem('rp-vis-quality') === 'high';
        } catch (e) { console.warn('[Singing] visualizer quality storage read failed:', (e && e.name) || 'Error'); }
        this.resize();
      }
    
      set(options) {
        Object.assign(this, options);
        if (options.mode) this.view = [...RANGES[options.mode]];
      }
    
      /** A celebration: a burst of golden light from the voice's position (e.g. a note landed cleanly). */
      burst(count = 24) {
        const at = this.head || { x: this.w / 2, y: this.h / 2 };
        const n = this.calm ? Math.min(6, count) : count;
        for (let k = 0; k < n; k++) {
          const a = (k / n) * Math.PI * 2 + Math.random() * 0.3;
          const v = (this.calm ? 20 : 60) + Math.random() * (this.calm ? 20 : 120);
          this.sparks.push({ x: at.x, y: at.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1.2 + Math.random() * 0.5, gold: true });
        }
      }
    
      /** A function (secondsBefore, secondsAfter) -> [{ start, dur, midi }] with times relative to now. */
      setTargets(fn) {
        this.targets = fn;
      }
    
      push(f) {
        this.last = f;
        const now = performance.now() / 1000;
        this.points.push({ t: now, f });
        while (this.points.length && now - this.points[0].t > this.history * 2 + 1) this.points.shift();
        this._trackNote(f, now);
        // The view glides to follow the singer (about ±10 semitones; wider for instruments),
        // so movement fills the screen instead of hugging a thin line.
        if (f.voiced) this.center = this.center === undefined ? f.midi : this.center + (f.midi - this.center) * 0.04;
      }
    
      _updateView(targetNotes) {
        const span = this.mode === 'instrument' ? 26 : 20;
        let lo = (this.center ?? (RANGES[this.mode][0] + RANGES[this.mode][1]) / 2) - span / 2;
        let hi = lo + span;
        // Keep the song's upcoming notes in sight during a sing-along.
        for (const n of targetNotes || []) {
          lo = Math.min(lo, n.midi - 3);
          hi = Math.max(hi, n.midi + 3);
        }
        const [vl, vh] = this.view;
        this.view = [vl + (lo - vl) * 0.08, vh + (hi - vh) * 0.08];
      }
    
      // The scene draws only while its canvas can be seen: a closed panel (display: none) or a canvas scrolled off
      // screen costs nothing (on a phone, a hidden sing-along panel used to animate all through the song page).
      start() {
        this.wanted = true;
        if (!this.io && typeof IntersectionObserver !== 'undefined') {
          this.io = new IntersectionObserver((entries) => {
            this.visible = entries[entries.length - 1].isIntersecting;
            if (this.visible && this.wanted) this._run();
            else this._halt();
          });
          this.visible = false;
          this.io.observe(this.canvas);
          return; // the observer reports at once and starts the loop if the canvas is on screen
        }
        if (!this.io || this.visible) this._run();
      }
    
      stop() {
        this.wanted = false;
        this._halt();
      }
    
      _run() {
        if (this.raf) return;
        const loop = () => {
          this.draw();
          this.raf = requestAnimationFrame(loop);
        };
        this.raf = requestAnimationFrame(loop);
      }
    
      _halt() {
        cancelAnimationFrame(this.raf);
        this.raf = null;
      }
    
      destroy() {
        this.stop();
        this.ro.disconnect();
        this.io?.disconnect();
      }
    
      resize() {
        const r = this.canvas.getBoundingClientRect();
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        this.w = Math.max(1, r.width);
        this.h = Math.max(1, r.height);
        this.canvas.width = Math.round(this.w * dpr);
        this.canvas.height = Math.round(this.h * dpr);
        this.g.setTransform(dpr, 0, 0, dpr, 0, 0);
        // Glow layer at quarter resolution: stretched back up, it blurs into a soft haze for free.
        this.glow = this.glow ?? document.createElement('canvas');
        this.glow.width = Math.max(1, Math.round(this.w / 4));
        this.glow.height = Math.max(1, Math.round(this.h / 4));
        this.gg = this.glow.getContext('2d');
        this.gg.setTransform(0.25, 0, 0, 0.25, 0, 0);
      }
    
      // ---- Drawing ------------------------------------------------------------------
    
      hueFor(midi, i = 0) {
        const p = PALETTES[this.palette];
        if (!p.hues) return (((Math.round(midi) % 12) * 7) % 12) * 30; // circle of fifths around the colour wheel
        const [lo, hi] = this.view;
        const k = Math.max(0, Math.min(1, (midi - lo) / (hi - lo)));
        const a = p.hues[0];
        const b = p.hues[Math.min(p.hues.length - 1, 1 + (i % 2))];
        let d = b - a;
        if (Math.abs(d) > 180) d -= Math.sign(d) * 360;
        return (a + d * k + 360) % 360;
      }
    
      y(midi) {
        const [lo, hi] = this.view;
        const pad = this.h * 0.08;
        return this.h - pad - ((midi - lo) / (hi - lo)) * (this.h - 2 * pad);
      }
    
      draw() {
        const g = this.g;
        const { w, h } = this;
        const p = PALETTES[this.palette];
        const now = performance.now() / 1000;
        // Frame pacing: when a device can't keep up (frames averaging over 30 ms), the costliest touches
        // (bloom, bokeh, twinkling stars) step aside for a few seconds, then come back if it recovers.
        const ms = now * 1000;
        if (this.lastFrame) this.frameMs = (this.frameMs ?? 16) * 0.92 + Math.min(200, ms - this.lastFrame) * 0.08;
        this.lastFrame = ms;
        if ((this.frameMs ?? 16) > 30 && !this.forceHigh) this.lowPowerUntil = ms + 5000;
        this.lowPower = !this.forceHigh && ms < (this.lowPowerUntil || 0);
        const sing = !!this.targets;
        const headX = w * (sing ? 0.6 : 0.82); // leave room on the right for upcoming notes
        const xAt = (t) => headX - ((now - t) / this.history) * headX;
        const notes = sing ? this.targets(this.history, ((w - headX) / headX) * this.history) || [] : null;
        this._updateView(notes);
    
        g.globalCompositeOperation = 'source-over';
        g.globalAlpha = 1;
        // Free-play scenes have their own layout (no timeline, no pitch axis). Paint brings its own paper.
        if (this.scene === 'ripples' || this.scene === 'paint' || this.scene === 'kaleido') {
          if (this.scene === 'paint') this._drawPaint(g, p, now);
          else {
            this._backdrop(g, p, now);
            if (this.scene === 'ripples') this._drawRipples(g, p, now);
            else this._drawKaleido(g, p, now);
          }
          this._bloom(g, p, this.scene === 'paint' ? 0.6 : 1);
          this._vignette(g, p);
          this._drawHint(g, p, now, false);
          return;
        }
        this._backdrop(g, p, now);
    
        // Note guides: a faint line for every C, labelled, like ledger lines in the dark.
        if (this.guides && !this.explore) {
          g.font = '11px system-ui, sans-serif';
          g.textBaseline = 'middle';
          const [lo, hi] = this.view;
          for (let m = Math.ceil(lo); m <= Math.floor(hi); m++) {
            if (m % 12 !== 0 && !(p.bold && m % 12 === 7)) continue;
            const yy = this.y(m);
            g.strokeStyle = `rgba(${p.guide},${p.bold ? 0.45 : 0.12})`;
            g.lineWidth = 1;
            g.beginPath();
            g.moveTo(34, yy);
            g.lineTo(w, yy);
            g.stroke();
            g.fillStyle = `rgba(${p.guide},${p.bold ? 0.9 : 0.45})`;
            g.fillText(`${NOTE[m % 12]}${Math.floor(m / 12) - 1}`, 6, yy);
          }
        }
    
        // The singer's range, when given (vis.set({ range: { low, high, stretchLow, stretchHigh } })): a strip down the right
        // edge (green = comfortable, amber = a stretch) and a faint green wash behind the comfortable rows, so you can see
        // where your voice is in the picture. Not in free play, where nothing is judged.
        const rg = this.range;
        if (rg && !this.explore && Number.isFinite(rg.low) && Number.isFinite(rg.high)) {
          const edge = (hiM, loM) => {
            const y0 = Math.max(0, Math.min(h, this.y(hiM + 0.5)));
            const y1 = Math.max(0, Math.min(h, this.y(loM - 0.5)));
            return [y0, Math.max(0, y1 - y0)];
          };
          const [sy, sH] = edge(Number.isFinite(rg.stretchHigh) ? rg.stretchHigh : rg.high, Number.isFinite(rg.stretchLow) ? rg.stretchLow : rg.low);
          const [cy, cH] = edge(rg.high, rg.low);
          g.fillStyle = '#f59e0b';
          g.globalAlpha = p.bold ? 0.55 : 0.35;
          g.fillRect(w - 6, sy, 6, sH);
          g.fillStyle = '#34d399';
          g.globalAlpha = p.bold ? 0.95 : 0.7;
          g.fillRect(w - 6, cy, 6, cH);
          g.globalAlpha = p.bold ? 0.1 : 0.05;
          g.fillRect(0, cy, w - 6, cH);
          g.globalAlpha = 1;
        }
    
        // Sing-along: the song's notes as glowing pills. The current one pulses and lights up while you're
        // in tune with it; a note you hit stays lit as it scrolls away.
        let current = null;
        if (sing && this.scene !== 'constellation') {
          const f0 = this.last;
          const inTuneNow = !!(f0?.voiced && f0.targetCents !== null && Math.abs(f0.targetCents) <= 25 && now - (this.points[this.points.length - 1]?.t ?? 0) < 0.3);
          this.hitNotes = this.hitNotes ?? []; // { midi, t }: wall-clock start of each note sung in tune
          const isHit = (n) => this.hitNotes.some((x) => x.midi === n.midi && Math.abs(x.t - (now + n.start)) < 0.15);
          for (const n of notes) {
            const x0 = headX + (n.start / this.history) * headX;
            const x1 = headX + ((n.start + n.dur) / this.history) * headX;
            const yy = this.y(n.midi);
            const live = n.start <= 0 && n.start + n.dur > 0;
            if (live) current = n;
            if (live && inTuneNow && !isHit(n)) this.hitNotes.push({ midi: n.midi, t: now + n.start });
            const hit = isHit(n);
            const past = n.start + n.dur <= 0;
            const wdt = Math.max(4, x1 - x0 - 2);
            if (p.bold) {
              g.fillStyle = `rgba(${p.target},${live || hit ? 0.9 : 0.45})`;
              roundRect(g, x0, yy - 7, wdt, 14, 7);
              g.fill();
              continue;
            }
            // A soft halo behind the current note and the ones you hit.
            if (live || hit) {
              g.fillStyle = `rgba(${p.target},${live ? 0.16 : 0.1})`;
              roundRect(g, x0 - 5, yy - 12, wdt + 10, 24, 12);
              g.fill();
            }
            const pill = g.createLinearGradient(0, yy - 7, 0, yy + 7);
            const a = hit ? 0.8 : live ? 0.5 : past ? 0.12 : 0.26;
            pill.addColorStop(0, `rgba(${hit ? p.target : p.guide},${Math.min(1, a + 0.15)})`);
            pill.addColorStop(1, `rgba(${hit ? p.target : p.guide},${a * 0.6})`);
            g.fillStyle = pill;
            roundRect(g, x0, yy - 7, wdt, 14, 7);
            g.fill();
            if (live) {
              const pulse = this.calm ? 0.8 : 0.6 + 0.35 * Math.sin(now * 6);
              g.strokeStyle = `rgba(${p.target},${inTuneNow ? 1 : pulse})`;
              g.lineWidth = inTuneNow ? 2.2 : 1.5;
              g.stroke();
            } else if (!past) {
              g.strokeStyle = `rgba(${p.target},0.3)`;
              g.lineWidth = 1;
              g.stroke();
            }
          }
          this.hitNotes = this.hitNotes.filter((x) => now - x.t < this.history * 2 + 30);
          g.strokeStyle = `rgba(${p.guide},0.25)`;
          g.setLineDash([3, 5]);
          g.beginPath();
          g.moveTo(headX, 0);
          g.lineTo(headX, h);
          g.stroke();
          g.setLineDash([]);
        }
    
        const pts = this.points.filter((q) => now - q.t <= this.history);
        if (this.scene === 'bloom') {
          this._drawBloom(g, p, now, headX);
          this._drawPollen(g, now);
        }
        else if (this.scene === 'constellation') {
          this._milkyWay(g, p);
          this._drawConstellation(g, p, now, headX, sing, notes);
        }
        else if (this.scene === 'silk') this._drawSilk(g, p, now, headX, xAt, pts);
        else this._drawAurora(g, p, now, headX, xAt, pts);
    
        // The head: an orb whose halo grows with "ring" (or brightness for instruments).
        const f = this.last;
        if (f?.voiced && this.points.length && now - this.points[this.points.length - 1].t < 0.3) {
          const yy = this.y(f.midi);
          this.head = { x: headX, y: yy };
          const hue = this.hueFor(f.midi);
          const glow = this.mode === 'voice' ? f.ring : f.brightness;
          const r = 6 + f.loudness * 14;
          if (this.scene !== 'bloom') {
            g.globalCompositeOperation = p.bold ? 'source-over' : 'lighter';
            this._light(g, headX, yy, r * (3 + glow * 3.5), hue, 0.55 + glow * 0.35);
            this._light(g, headX, yy, r * 1.2, hue, 0.9, 60, 85);
            g.globalCompositeOperation = 'source-over';
          }
    
          // Sparkles reward steady (and, with a song, in-tune) singing.
          const inTune = f.targetCents !== null && Math.abs(f.targetCents) <= 25;
          const steady = (f.steadiness ?? 0) > 0.7;
          const sparkle = this.explore ? f.loudness > 0.35 : inTune || (!sing && steady);
          if (!this.calm && sparkle && Math.random() < 0.6) {
            for (let k = 0; k < (inTune ? 3 : 1); k++) {
              this.sparks.push({ x: headX, y: yy, vx: -40 - Math.random() * 60, vy: (Math.random() - 0.5) * 50 - 15, life: 1, gold: inTune });
            }
          }
        }
        const dt = 1 / 60;
        const sparkHue = f?.voiced ? this.hueFor(f.midi) : 40;
        g.globalCompositeOperation = p.bold ? 'source-over' : 'lighter';
        for (const s of this.sparks) {
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          s.vy += 12 * dt; // they drift down a little, like embers
          s.life -= dt * 0.9;
          // Gold for in tune; otherwise the voice's own colour, nearly white.
          this._light(g, s.x, s.y, (s.gold ? 7 : 5) * (0.6 + 0.4 * s.life), s.gold ? 42 : sparkHue, Math.max(0, s.life), s.gold ? 95 : 50, 80);
        }
        this.sparks = this.sparks.filter((s) => s.life > 0).slice(-300);
        g.globalCompositeOperation = 'source-over';
    
        this._bloom(g, p, this.scene === 'bloom' ? 0.55 : 1); // the flowers' hearts are bright already
        this._vignette(g, p);
        this._drawHint(g, p, now, sing, pts);
        this.currentTarget = current;
      }
    
      // ---- Light and atmosphere (shared by every scene) ---------------------------------
    
      // A soft round light, rendered once per colour and reused: far cheaper than a new gradient per frame.
      _sprite(hue, sat = 90, light = 68) {
        const h = ((Math.round(hue / 6) * 6) % 360 + 360) % 360;
        const key = `${h}|${sat}|${light}`;
        this.sprites = this.sprites ?? new Map();
        let s = this.sprites.get(key);
        if (!s) {
          s = document.createElement('canvas');
          s.width = s.height = 128;
          const sg = s.getContext('2d');
          const gr = sg.createRadialGradient(64, 64, 0, 64, 64, 64);
          const L = (v) => Math.max(0, Math.min(97, v));
          gr.addColorStop(0, `hsla(${h},${sat}%,${L(light + 26)}%,1)`);
          gr.addColorStop(0.12, `hsla(${h},${sat}%,${L(light + 8)}%,0.75)`);
          gr.addColorStop(0.35, `hsla(${h},${sat}%,${L(light)}%,0.22)`);
          gr.addColorStop(0.7, `hsla(${h},${sat}%,${L(light - 12)}%,0.05)`);
          gr.addColorStop(1, `hsla(${h},${sat}%,${L(light - 20)}%,0)`);
          sg.fillStyle = gr;
          sg.fillRect(0, 0, 128, 128);
          if (this.sprites.size > 300) this.sprites.clear();
          this.sprites.set(key, s);
        }
        return s;
      }
    
      _light(g, x, y, r, hue, alpha = 1, sat, light) {
        if (r <= 0 || alpha <= 0) return;
        g.globalAlpha = Math.min(1, alpha);
        g.drawImage(this._sprite(hue, sat, light), x - r, y - r, r * 2, r * 2);
        g.globalAlpha = 1;
      }
    
      // The palette's colours for the sky: its own hues, or (Prism) the voice's.
      _skyHues(p) {
        if (p.hues) return p.hues;
        const base = this.moodHue ?? 220;
        return [base, (base + 120) % 360, (base + 240) % 360];
      }
    
      // Night sky: a cached gradient, stars at several depths and a soft horizon glow; over it, a few
      // huge nebula lights drift slowly, brighten while you sound and lean toward your note's colour.
      _backdrop(g, p, now) {
        const { w, h } = this;
        const key = `${this.canvas.width}x${this.canvas.height}|${this.palette}`;
        if (this.sky?.key !== key) {
          const c = document.createElement('canvas');
          c.width = this.canvas.width;
          c.height = this.canvas.height;
          const s = c.getContext('2d');
          s.scale(c.width / w, c.height / h);
          const bg = s.createLinearGradient(0, 0, 0, h);
          bg.addColorStop(0, p.bg[1]);
          bg.addColorStop(1, p.bg[0]);
          s.fillStyle = bg;
          s.fillRect(0, 0, w, h);
          if (!p.bold) {
            const n = Math.round((w * h) / 2600);
            for (let i = 0; i < n; i++) {
              const far = Math.random() < 0.85;
              s.fillStyle = `rgba(${p.guide},${far ? 0.05 + Math.random() * 0.12 : 0.2 + Math.random() * 0.25})`;
              s.beginPath();
              s.arc(Math.random() * w, Math.random() * h, far ? 0.3 + Math.random() * 0.6 : 0.8 + Math.random() * 0.9, 0, Math.PI * 2);
              s.fill();
            }
          }
          this.sky = { key, canvas: c, twinkle: Array.from({ length: 14 }, () => ({ x: Math.random(), y: Math.random(), s: Math.random() * 7, r: 1.5 + Math.random() * 2.5 })) };
        }
        g.drawImage(this.sky.canvas, 0, 0, w, h);
        if (p.bold) return;
    
        const f = this.last;
        const live = f && f.voiced && now - (this.points[this.points.length - 1]?.t ?? 0) < 0.3;
        this.energy = (this.energy || 0) + ((live ? 0.35 + f.loudness * 0.65 : 0) - (this.energy || 0)) * 0.03;
        if (live) {
          const hue = this.hueFor(f.midi);
          this.moodHue = this.moodHue === undefined ? hue : this.moodHue + shortestTurn(this.moodHue, hue) * 0.02;
        }
        const hues = this._skyHues(p);
        const R = Math.max(w, h);
        const drift = this.calm ? 0 : now;
        g.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 3; i++) {
          const x = w * (0.5 + 0.38 * Math.sin(drift * 0.031 + i * 2.1));
          const y = h * (0.45 + 0.3 * Math.sin(drift * 0.023 + i * 1.3 + 1));
          let hue = hues[i % hues.length];
          if (this.moodHue !== undefined) hue = (hue + shortestTurn(hue, this.moodHue) * 0.35 * this.energy + 360) % 360;
          this._light(g, x, y, R * (0.42 + 0.08 * i), hue, 0.11 + this.energy * 0.12, 70, 42);
        }
        if (this.lowPower) {
          g.globalCompositeOperation = 'source-over';
          return;
        }
        // Bokeh: a few large, soft, out-of-focus lights drifting slowly in the depth of the sky.
        this.bokeh = this.bokeh ?? Array.from({ length: 9 }, (_, i) => ({ x: Math.random(), y: Math.random(), r: 0.04 + Math.random() * 0.07, s: Math.random() * 10, k: i % 3 }));
        for (const b of this.bokeh) {
          const bx = (((b.x + (this.calm ? 0 : now * 0.004 * (1 + b.k))) % 1.2) - 0.1) * w;
          const by = (b.y + (this.calm ? 0 : 0.03 * Math.sin(now * 0.1 + b.s))) * h;
          const hue = (hues[b.k] + (this.moodHue !== undefined ? shortestTurn(hues[b.k], this.moodHue) * 0.5 * this.energy : 0) + 360) % 360;
          this._light(g, bx, by, R * b.r, hue, 0.05 + 0.04 * Math.sin(now * 0.3 + b.s) + this.energy * 0.05, 60, 70);
        }
        // A few brighter stars twinkle.
        for (const s of this.sky.twinkle) {
          const tw = this.calm ? 0.5 : 0.5 + 0.5 * Math.sin(now * 1.3 + s.s);
          this._light(g, s.x * w, s.y * h, s.r * (2 + tw * 2), hues[0], 0.25 + tw * 0.35, 40, 82);
        }
        g.globalCompositeOperation = 'source-over';
      }
    
      // Bloom, like light in a camera lens: the frame shrunk twice (blurring it), squared so mostly the bright
      // parts remain, then added back over the scene.
      _bloom(g, p, strength) {
        if (p.bold || this.lowPower) return;
        const cw = this.canvas.width;
        const ch = this.canvas.height;
        const size = (c, k) => {
          const w = Math.max(1, Math.round(cw / k));
          const h = Math.max(1, Math.round(ch / k));
          if (!c || c.width !== w || c.height !== h) {
            c = document.createElement('canvas');
            c.width = w;
            c.height = h;
          }
          return c;
        };
        this.bloomA = size(this.bloomA, 4);
        this.bloomB = size(this.bloomB, 10);
        const a = this.bloomA.getContext('2d');
        const b = this.bloomB.getContext('2d');
        a.globalCompositeOperation = 'copy';
        a.imageSmoothingQuality = 'high';
        a.drawImage(this.canvas, 0, 0, this.bloomA.width, this.bloomA.height);
        a.globalCompositeOperation = 'multiply'; // squared: dim parts drop away, bright parts stay
        a.drawImage(this.bloomA, 0, 0);
        b.globalCompositeOperation = 'copy';
        b.imageSmoothingQuality = 'high';
        b.drawImage(this.bloomA, 0, 0, this.bloomB.width, this.bloomB.height);
        g.save();
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.globalCompositeOperation = 'lighter';
        g.imageSmoothingEnabled = true;
        g.imageSmoothingQuality = 'high';
        g.globalAlpha = 0.26 * strength;
        g.drawImage(this.bloomA, 0, 0, cw, ch);
        g.globalAlpha = 0.42 * strength;
        g.drawImage(this.bloomB, 0, 0, cw, ch);
        g.restore();
      }
    
      // Constellation's sky: a faint Milky Way, a diagonal band of fine star-dust with a soft glow (cached).
      _milkyWay(g, p) {
        if (p.bold) return;
        const { w, h } = this;
        const key = `${this.canvas.width}x${this.canvas.height}|${this.palette}`;
        if (this.milky?.key !== key) {
          const c = document.createElement('canvas');
          c.width = this.canvas.width;
          c.height = this.canvas.height;
          const m = c.getContext('2d');
          m.scale(c.width / w, c.height / h);
          const ax = -0.05 * w;
          const ay = 0.82 * h;
          const bx = 1.05 * w;
          const by = 0.12 * h;
          const len = Math.hypot(bx - ax, by - ay);
          const nx = -(by - ay) / len;
          const ny = (bx - ax) / len;
          const band = Math.min(w, h) * 0.13;
          const hue = (this._skyHues(p)[1] ?? 260) % 360;
          m.globalCompositeOperation = 'lighter';
          for (let i = 0; i <= 14; i++) {
            const t = i / 14;
            this._light(m, ax + (bx - ax) * t, ay + (by - ay) * t, band * (1.6 + Math.sin(i * 1.7) * 0.4), hue, 0.05, 40, 60);
          }
          const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
          for (let i = 0; i < Math.round((w * h) / 380); i++) {
            const t = Math.random();
            const o = gauss() * band;
            m.fillStyle = `rgba(${p.guide},${0.08 + Math.random() * 0.22 * (1 - Math.abs(o) / (band * 1.6))})`;
            m.fillRect(ax + (bx - ax) * t + nx * o, ay + (by - ay) * t + ny * o, 0.9, 0.9);
          }
          this.milky = { key, canvas: c };
        }
        g.drawImage(this.milky.canvas, 0, 0, w, h);
      }
    
      // A soft darkening toward the edges, like a stage: it frames the light without hiding anything.
      _vignette(g, p) {
        if (p.bold) return;
        const { w, h } = this;
        // The edges darken into a deep shade of the voice's colour rather than plain black.
        const hue = Math.round((this.moodHue ?? 280) / 10) * 10;
        if (this.vig?.key !== `${w}x${h}|${hue}`) {
          const v = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.hypot(w, h) * 0.62);
          v.addColorStop(0, `hsla(${hue},45%,4%,0)`);
          v.addColorStop(1, `hsla(${hue},45%,4%,0.5)`);
          this.vig = { key: `${w}x${h}|${hue}`, fill: v };
        }
        g.fillStyle = this.vig.fill;
        g.fillRect(0, 0, w, h);
      }
    
      // A quiet hint when nothing is coming in.
      _drawHint(g, p, now, sing, pts = this.points.filter((q) => now - q.t <= this.history)) {
        const f = this.last;
        if (!f || now - (this.points[this.points.length - 1]?.t ?? 0) > 1.5 || !pts.some((q) => q.f.voiced)) {
          g.fillStyle = `rgba(${p.guide},0.55)`;
          g.font = '15px system-ui, sans-serif';
          g.textAlign = 'center';
          g.fillText(this.hint || (sing ? 'Sing along when the music starts…' : 'Sing or play a long note…'), this.w / 2, this.h / 2);
          g.textAlign = 'start';
        }
      }
    
      // ---- Ripples (free play): every sound sends out a ring --------------------------
      // Direction = the note, around the circle of fifths; distance from the centre = how high;
      // size = loudness; a wobbling edge = vibrato; a brighter core = more ring. Rings shimmer with an
      // iridescent edge, leave drifting motes of light, and the centre star breathes with your volume.
    
      _drawRipples(g, p, now) {
        const { w, h } = this;
        const f = this.last;
        const fresh = f && this.points.length && now - this.points[this.points.length - 1].t < 0.2;
        this.rings = this.rings ?? [];
        this.motes = this.motes ?? [];
        const [lo, hi] = this.mode === 'voice' ? [40, 88] : [28, 100];
        const R = Math.min(w, h);
        const bold = !!p.bold;
        if (fresh && f.voiced && (!this.lastRing || now - this.lastRing > (this.calm ? 0.35 : 0.14))) {
          this.lastRing = now;
          const pc = ((Math.round(f.midi) % 12) + 12) % 12;
          const ang = (((pc * 7) % 12) / 12) * Math.PI * 2 - Math.PI / 2;
          const dist = 0.1 + 0.34 * Math.max(0, Math.min(1, (f.midi - lo) / (hi - lo)));
          const ring = {
            x: w / 2 + Math.cos(ang) * dist * R,
            y: h / 2 + Math.sin(ang) * dist * R,
            born: now,
            hue: this.hueFor(f.midi),
            size: 0.35 + f.loudness,
            vib: f.vibrato ? f.vibrato.extent : 0,
            glow: this.mode === 'voice' ? f.ring : f.brightness,
            seed: Math.random() * 10,
          };
          this.rings.push(ring);
          if (this.rings.length > 160) this.rings.shift();
          // Motes of light float away from where the sound landed.
          if (!this.calm && !bold) {
            for (let k = 0; k < 2; k++) {
              const a = Math.random() * Math.PI * 2;
              const v = 8 + Math.random() * 22 * ring.size;
              this.motes.push({ x: ring.x, y: ring.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 6, born: now, life: 2.5 + Math.random() * 2, hue: (ring.hue + (Math.random() - 0.5) * 30 + 360) % 360, r: 3 + Math.random() * 4 });
            }
            if (this.motes.length > 360) this.motes.splice(0, this.motes.length - 360);
          }
        }
        const life = this.calm ? 4.5 : 3.4;
        g.globalCompositeOperation = bold ? 'source-over' : 'lighter';
    
        // The centre: a slowly turning twelve-pointed star (the circle of fifths the rings sit on),
        // breathing with how loud you are.
        const L = fresh && f.voiced ? f.loudness : 0;
        this.centreLevel = (this.centreLevel || 0) + (L - (this.centreLevel || 0)) * 0.08;
        const hue = f && f.voiced ? this.hueFor(f.midi) : (this.lastHue ?? 30);
        this.lastHue = hue;
        const cr = R * (0.06 + this.centreLevel * 0.16);
        if (!bold) this._light(g, w / 2, h / 2, cr * 3, hue, 0.25 + this.centreLevel * 0.45);
        const spin = this.calm ? 0 : now * 0.05;
        const sr = R * 0.44;
        g.strokeStyle = bold ? `rgba(${p.guide},0.35)` : `hsla(${hue},60%,75%,${0.05 + this.centreLevel * 0.12})`;
        g.lineWidth = 1;
        g.beginPath();
        for (let k = 0; k <= 12; k++) {
          const a = spin + ((k * 5) % 12) * (Math.PI / 6) - Math.PI / 2; // a {12/5} star: every fifth point
          const X = w / 2 + Math.cos(a) * sr;
          const Y = h / 2 + Math.sin(a) * sr;
          if (k) g.lineTo(X, Y);
          else g.moveTo(X, Y);
        }
        g.stroke();
        g.beginPath();
        g.arc(w / 2, h / 2, sr * (0.98 + 0.02 * Math.sin(now * 0.7)), 0, Math.PI * 2);
        g.stroke();
    
        for (const r of this.rings) {
          const age = now - r.born;
          if (age > life) continue;
          const k = age / life;
          const ease = 1 - Math.pow(1 - k, 2.2); // fast at first, then gliding out like water
          const rad = 6 + ease * R * 0.26 * r.size;
          const fade = Math.pow(1 - k, 1.4);
          const wob = this.calm ? 0 : Math.min(12, r.vib / 4);
          const path = (dr) => {
            g.beginPath();
            if (!wob) {
              g.arc(r.x, r.y, Math.max(1, rad + dr), 0, Math.PI * 2);
              return;
            }
            for (let a = 0; a <= 56; a++) {
              const t = (a / 56) * Math.PI * 2;
              const rr = Math.max(1, rad + dr + wob * Math.sin(t * 6 + now * 4 + r.seed));
              const X = r.x + Math.cos(t) * rr;
              const Y = r.y + Math.sin(t) * rr;
              if (a) g.lineTo(X, Y);
              else g.moveTo(X, Y);
            }
          };
          if (bold) {
            g.strokeStyle = `hsla(${r.hue},90%,72%,${fade * 0.9})`;
            g.lineWidth = 2 + r.size * 3 * (1 - k);
            path(0);
            g.stroke();
            continue;
          }
          // A wide soft halo, the bright ring itself, and a thin iridescent fringe on either side.
          g.strokeStyle = `hsla(${r.hue},85%,60%,${fade * 0.1})`;
          g.lineWidth = 10 + r.size * 18 * (1 - k);
          path(0);
          g.stroke();
          g.strokeStyle = `hsla(${r.hue},90%,74%,${fade * 0.7})`;
          g.lineWidth = 1 + r.size * 2.6 * (1 - k);
          path(0);
          g.stroke();
          g.lineWidth = 1;
          g.strokeStyle = `hsla(${(r.hue + 40) % 360},95%,72%,${fade * 0.28})`;
          path(3 + 4 * k);
          g.stroke();
          g.strokeStyle = `hsla(${(r.hue + 320) % 360},95%,72%,${fade * 0.22})`;
          path(-3 - 3 * k);
          g.stroke();
          // Where the sound landed: a flash of light, brighter with more ring.
          if (age < 1) this._light(g, r.x, r.y, 18 + r.glow * 46 + r.size * 14, r.hue, (1 - age) * (0.5 + r.glow * 0.4));
        }
        this.rings = this.rings.filter((r) => now - r.born < life);
    
        const dt = 1 / 60;
        for (const m of this.motes) {
          const age = now - m.born;
          m.x += m.vx * dt;
          m.y += m.vy * dt;
          m.vx *= 0.995;
          m.vy = m.vy * 0.995 - 2 * dt; // a slow rise
          const a = Math.max(0, 1 - age / m.life);
          this._light(g, m.x, m.y, m.r * (0.6 + 0.4 * Math.sin(now * 3 + m.r)), m.hue, a * 0.8, 80, 78);
        }
        this.motes = this.motes.filter((m) => now - m.born < m.life);
        g.globalCompositeOperation = 'source-over';
      }
    
      // ---- Paint (free play): your sound is a brush ------------------------------------
      // The brush wanders over the page; pitch lifts it, loudness widens it, vibrato ripples it,
      // breathy sounds spatter, ring adds a sheen. Each stroke is one smooth watercolour ribbon (laid
      // down as a single wash, so it never beads), with darker pooled edges and bristle streaks.
      // Strokes stay, so a session becomes a picture (see snapshot()).
    
      _drawPaint(g, p, now) {
        const { w, h } = this;
        const dpr = this.canvas.width / w;
        const bold = !!p.bold;
        if (!this.paper || this.paper.width !== this.canvas.width || this.paper.height !== this.canvas.height) {
          const old = this.paper;
          this.paper = document.createElement('canvas');
          this.paper.width = this.canvas.width;
          this.paper.height = this.canvas.height;
          this.wet = document.createElement('canvas');
          this.wet.width = this.canvas.width;
          this.wet.height = this.canvas.height;
          const pg0 = this.paper.getContext('2d');
          pg0.setTransform(dpr, 0, 0, dpr, 0, 0);
          const bg = pg0.createLinearGradient(0, 0, 0, h);
          bg.addColorStop(0, p.bg[1]);
          bg.addColorStop(1, p.bg[0]);
          pg0.fillStyle = bg;
          pg0.fillRect(0, 0, w, h);
          if (!bold) {
            // Paper grain: faint flecks, light and dark.
            for (let i = 0; i < (w * h) / 90; i++) {
              pg0.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.06)';
              pg0.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random(), 1 + Math.random());
            }
          }
          if (old) pg0.drawImage(old, 0, 0, w, h); // keep the picture on resize
          this.stroke = null;
        }
        const pg = this.paper.getContext('2d');
        pg.setTransform(dpr, 0, 0, dpr, 0, 0);
        const f = this.last;
        const fresh = f && this.points.length && now - this.points[this.points.length - 1].t < 0.2;
        const [lo, hi] = this.mode === 'voice' ? [40, 88] : [28, 100];
        // A slow sweep across the page (about 12 s each way) with a gentle drift, so strokes cover it.
        const t = now * (this.calm ? 0.16 : 0.26);
        const lift = f && f.voiced ? Math.max(0, Math.min(1, (f.midi - lo) / (hi - lo))) : 0.5;
        const bx = w * (0.5 + 0.43 * Math.sin(t)) + w * 0.04 * Math.sin(t * 3.7);
        const by = h * (0.9 - 0.78 * lift) + h * 0.06 * Math.sin(t * 2.3);
    
        if (fresh && f.voiced) {
          const hue = this.hueFor(f.midi);
          // Vibrato pulses the stroke's width (a wobbling path would only look jittery).
          const pulse = this.calm || !f.vibrato ? 0 : Math.min(0.3, f.vibrato.extent / 120) * Math.sin(now * 2 * Math.PI * f.vibrato.rate);
          const x = bx;
          const y = by;
          const s = this.stroke;
          const lastPt = s && s.pts[s.pts.length - 1];
          // A jump (a new note far away) or a very long stroke starts a new one.
          if (s && (Math.hypot(lastPt.x - x, lastPt.y - y) > Math.max(w, h) * 0.15 || s.pts.length > 700)) this._commitStroke(pg, p);
          this.stroke = this.stroke ?? { pts: [] };
          const pts = this.stroke.pts;
          const prev = pts[pts.length - 1];
          if (!prev || Math.hypot(prev.x - x, prev.y - y) > 1.5) {
            pts.push({ x, y, w: ((bold ? 3 : 4) + f.loudness * (bold ? 16 : 34)) * (1 + pulse), hue, ring: this.mode === 'voice' ? f.ring : f.brightness });
          }
          this.stroke.last = now;
          if (!bold && (f.breathiness ?? 0) > 0.35) {
            // Breathy sounds spatter tiny drops around the brush.
            for (let k = 0; k < 5; k++) {
              const a = Math.random() * Math.PI * 2;
              const d = 6 + Math.random() * (12 + f.loudness * 34);
              pg.fillStyle = `hsla(${hue},75%,${62 + Math.random() * 14}%,${0.15 + Math.random() * 0.25})`;
              pg.beginPath();
              pg.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 0.6 + Math.random() * 1.8, 0, Math.PI * 2);
              pg.fill();
            }
          }
        } else if (this.stroke && now - this.stroke.last > 0.25) {
          this._commitStroke(pg, p);
        }
    
        g.drawImage(this.paper, 0, 0, w, h);
        // The stroke being painted shows as wet paint on top, at the strength it will dry to.
        if (this.stroke && this.stroke.pts.length > 1) {
          this._renderWet(p);
          g.globalAlpha = bold ? 1 : 0.74;
          g.drawImage(this.wet, 0, 0, w, h);
          g.globalAlpha = 1;
          if (!bold) {
            g.save();
            g.setTransform(1, 0, 0, 1, 0, 0);
            this._paintHalo(g, 0.3);
            g.restore();
          }
        }
        // Where the brush is now: a soft glow and a ring, so you can steer it.
        if (!bold) {
          g.globalCompositeOperation = 'lighter';
          this._light(g, bx, by, 26, f && f.voiced ? this.hueFor(f.midi) : 40, 0.35);
          g.globalCompositeOperation = 'source-over';
        }
        g.strokeStyle = `rgba(${p.guide},0.4)`;
        g.lineWidth = 1.5;
        g.beginPath();
        g.arc(bx, by, 10, 0, Math.PI * 2);
        g.stroke();
      }
    
      // Draw the current stroke, fully opaque, on the wet layer: one ribbon whose width follows loudness.
      _renderWet(p) {
        const wg = this.wet.getContext('2d');
        const dpr = this.canvas.width / this.w;
        wg.setTransform(1, 0, 0, 1, 0, 0);
        wg.clearRect(0, 0, this.wet.width, this.wet.height);
        wg.setTransform(dpr, 0, 0, dpr, 0, 0);
        const raw = this.stroke.pts;
        // Smooth the brush path (the voice wobbles; a brush glides): a weighted average over 9 points.
        const K = [1, 2, 3, 4, 5, 4, 3, 2, 1];
        const pts = raw.map((q, i) => {
          let x = 0;
          let y = 0;
          let wd = 0;
          let sum = 0;
          for (let j = -4; j <= 4; j++) {
            const r = raw[Math.max(0, Math.min(raw.length - 1, i + j))];
            const k = K[j + 4];
            x += r.x * k;
            y += r.y * k;
            wd += r.w * k;
            sum += k;
          }
          return { ...q, x: x / sum, y: y / sum, w: wd / sum };
        });
        const n = pts.length;
        const L = [];
        const Rt = [];
        for (let i = 0; i < n; i++) {
          const a = pts[Math.max(0, i - 1)];
          const b = pts[Math.min(n - 1, i + 1)];
          let dx = b.x - a.x;
          let dy = b.y - a.y;
          const len = Math.hypot(dx, dy) || 1;
          dx /= len;
          dy /= len;
          // Taper: a brush touches down and lifts off.
          const taper = Math.min(1, (i + 1) / 5, (n - i) / 4);
          const half = (pts[i].w / 2) * (0.35 + 0.65 * taper);
          L.push({ x: pts[i].x - dy * half, y: pts[i].y + dx * half });
          Rt.push({ x: pts[i].x + dy * half, y: pts[i].y - dx * half });
        }
        const bold = !!p.bold;
        // The body, in chunks so the colour can follow the notes.
        const CH = 8;
        for (let s = 0; s < n - 1; s += CH) {
          const e = Math.min(n - 1, s + CH);
          wg.fillStyle = `hsl(${pts[e].hue},${bold ? 90 : 78}%,${bold ? 62 : 62}%)`;
          wg.beginPath();
          wg.moveTo(L[s].x, L[s].y);
          for (let i = s + 1; i <= e; i++) wg.lineTo(L[i].x, L[i].y);
          for (let i = e; i >= s; i--) wg.lineTo(Rt[i].x, Rt[i].y);
          wg.closePath();
          wg.fill();
        }
        if (bold) return;
        // Watercolour pools at its edges: a darker, richer rim.
        wg.lineJoin = 'round';
        wg.lineCap = 'round';
        for (const edge of [L, Rt]) {
          for (let s = 0; s < n - 1; s += CH) {
            const e = Math.min(n - 1, s + CH);
            wg.strokeStyle = `hsl(${pts[e].hue},80%,50%)`;
            wg.lineWidth = 1.2;
            wg.beginPath();
            wg.moveTo(edge[s].x, edge[s].y);
            for (let i = s + 1; i <= e; i++) wg.lineTo(edge[i].x, edge[i].y);
            wg.stroke();
          }
        }
        // Granulation: pigment settles into the paper's grain as darker specks inside the stroke.
        wg.globalCompositeOperation = 'source-atop';
        // (Fixed per place in the stroke, so the wet stroke doesn't flicker as it is redrawn.)
        const grain = (i, k) => {
          const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
          return v - Math.floor(v);
        };
        for (let i = 0; i < n; i += 2) {
          const q = pts[i];
          for (let k = 0; k < 3; k++) {
            const t = grain(i, k);
            const x = L[i].x + (Rt[i].x - L[i].x) * t + (grain(i, k + 3) - 0.5) * 3;
            const y = L[i].y + (Rt[i].y - L[i].y) * t + (grain(i, k + 6) - 0.5) * 3;
            wg.fillStyle = `hsla(${q.hue},70%,${36 + grain(i, k + 9) * 14}%,0.5)`;
            wg.fillRect(x, y, 1.2, 1.2);
          }
        }
        wg.globalCompositeOperation = 'source-over';
        // Bristles: fine streaks across the stroke's width, each a little lighter or darker than the next,
        // so the stroke reads as brushed paint. Each bristle keeps its shade along the whole stroke.
        const B = 9;
        for (let k = 0; k < B; k++) {
          const off = (k + 0.5) / B;
          const shade = (grain(k, 101) - 0.5) * 24; // lighter or darker, per bristle
          for (let s = 0; s < n - 1; s += CH) {
            const e = Math.min(n - 1, s + CH);
            wg.strokeStyle = `hsla(${(pts[e].hue + shade * 0.4) % 360},80%,${62 + shade}%,${0.35 + grain(k, 202) * 0.35})`;
            wg.lineWidth = Math.max(0.7, (pts[e].w / B) * 0.9);
            wg.beginPath();
            for (let i = s; i <= e; i++) {
              const x = L[i].x + (Rt[i].x - L[i].x) * off;
              const y = L[i].y + (Rt[i].y - L[i].y) * off;
              if (i === s) wg.moveTo(x, y);
              else wg.lineTo(x, y);
            }
            wg.stroke();
          }
        }
      }
    
      // A soft glow around the wet stroke: shrunk to a sixth and stretched back, it blurs for free.
      // Drawn in device pixels (the caller resets the transform).
      _paintHalo(ctx, alpha) {
        const W = Math.max(1, Math.round(this.wet.width / 6));
        const H = Math.max(1, Math.round(this.wet.height / 6));
        if (!this.halo || this.halo.width !== W || this.halo.height !== H) {
          this.halo = document.createElement('canvas');
          this.halo.width = W;
          this.halo.height = H;
        }
        const hg = this.halo.getContext('2d');
        hg.clearRect(0, 0, W, H);
        hg.imageSmoothingQuality = 'high';
        hg.drawImage(this.wet, 0, 0, W, H);
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = alpha;
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(this.halo, 0, 0, this.wet.width, this.wet.height);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
      }
    
      // The stroke dries onto the paper as a single wash, then a fine sheen (more with ring) on top.
      _commitStroke(pg, p) {
        const st = this.stroke;
        if (!st || st.pts.length < 2) {
          this.stroke = null;
          return;
        }
        this._renderWet(p);
        this.stroke = null;
        pg.save();
        pg.setTransform(1, 0, 0, 1, 0, 0);
        pg.globalAlpha = p.bold ? 1 : 0.74;
        pg.drawImage(this.wet, 0, 0);
        if (!p.bold) this._paintHalo(pg, 0.3);
        pg.restore();
        if (p.bold) return;
        pg.globalCompositeOperation = 'lighter';
        pg.lineCap = 'round';
        pg.lineJoin = 'round';
        const pts = st.pts;
        for (let s = 0; s < pts.length - 1; s += 6) {
          const e = Math.min(pts.length - 1, s + 6);
          const ring = pts[e].ring || 0;
          pg.strokeStyle = `hsla(${(pts[e].hue + 30) % 360},95%,85%,${0.06 + ring * 0.3})`;
          pg.lineWidth = 0.8 + ring * 1.8;
          pg.beginPath();
          pg.moveTo(pts[s].x, pts[s].y);
          for (let i = s + 1; i <= e; i++) pg.lineTo(pts[i].x, pts[i].y);
          pg.stroke();
        }
        pg.globalCompositeOperation = 'source-over';
      }
    
      /** Start a fresh painting (Paint scene). */
      clearPaint() {
        this.paper = null;
        this.stroke = null;
      }
    
      /** The current picture (Paint scene) or frame, as a PNG blob. */
      snapshot() {
        if (this.scene === 'paint' && this.paper && this.stroke) {
          const pg = this.paper.getContext('2d');
          pg.setTransform(this.canvas.width / this.w, 0, 0, this.canvas.width / this.w, 0, 0);
          this._commitStroke(pg, PALETTES[this.palette]);
        }
        const src = this.scene === 'paint' && this.paper ? this.paper : this.canvas;
        return new Promise((resolve) => src.toBlob(resolve, 'image/png'));
      }
    
      // ---- Kaleidoscope (free play): your voice draws a mandala ------------------------
      // The pen turns slowly around the centre; pitch sets its distance from the middle, loudness its
      // width and speed, vibrato a shimmer. Every stroke is mirrored eight ways and slowly fades, so a
      // phrase weaves a pattern and silence lets it dissolve.
    
      _drawKaleido(g, p, now) {
        const { w, h } = this;
        const bold = !!p.bold;
        const dpr = this.canvas.width / w;
        if (!this.kal || this.kal.width !== this.canvas.width || this.kal.height !== this.canvas.height) {
          this.kal = document.createElement('canvas');
          this.kal.width = this.canvas.width;
          this.kal.height = this.canvas.height;
          this.pen = null;
        }
        const kg = this.kal.getContext('2d');
        kg.setTransform(1, 0, 0, 1, 0, 0);
        // Fade what was drawn (slowly, so a pattern builds up).
        kg.globalCompositeOperation = 'destination-out';
        kg.fillStyle = `rgba(0,0,0,${this.calm ? 0.012 : 0.02})`;
        kg.fillRect(0, 0, this.kal.width, this.kal.height);
        kg.globalCompositeOperation = bold ? 'source-over' : 'lighter';
        kg.setTransform(dpr, 0, 0, dpr, w / 2 * dpr, h / 2 * dpr);
    
        const f = this.last;
        const fresh = f && this.points.length && now - this.points[this.points.length - 1].t < 0.2;
        const [lo, hi] = this.mode === 'voice' ? [40, 88] : [28, 100];
        const R = Math.min(w, h) * 0.46;
        if (fresh && f.voiced) {
          const k = Math.max(0, Math.min(1, (f.midi - lo) / (hi - lo)));
          this.penAngle = (this.penAngle ?? 0) + (this.calm ? 0.012 : 0.022 + f.loudness * 0.04);
          // Like a spirograph: each note traces petals (3 to 7 of them, by the note's place on the circle
          // of fifths), deeper when louder; pitch sets how far out they reach.
          const pc = ((Math.round(f.midi) % 12) + 12) % 12;
          const petals = 3 + ((pc * 7) % 5);
          this.petalDepth = (this.petalDepth ?? 0.2) + ((0.12 + f.loudness * 0.35) - (this.petalDepth ?? 0.2)) * 0.05;
          this.penR = (this.penR ?? R * (0.12 + 0.86 * k)) + (R * (0.12 + 0.86 * k) - (this.penR ?? 0)) * 0.08;
          const r = this.penR * (1 - this.petalDepth + this.petalDepth * Math.cos(this.penAngle * petals));
          const shimmer = this.calm || !f.vibrato ? 1 : 1 + Math.min(0.5, f.vibrato.extent / 80) * Math.sin(now * 2 * Math.PI * f.vibrato.rate);
          const pt = { x: Math.cos(this.penAngle) * r, y: Math.sin(this.penAngle) * r };
          const hue = this.hueFor(f.midi);
          const prev = this.pen;
          if (prev && Math.hypot(prev.x - pt.x, prev.y - pt.y) < R * 0.5) {
            const width = ((bold ? 2 : 1) + f.loudness * (bold ? 4 : 5)) * shimmer;
            const glow = this.mode === 'voice' ? f.ring : f.brightness;
            const N = 8;
            for (let i = 0; i < N; i++) {
              kg.save();
              kg.rotate((i * Math.PI * 2) / N);
              if (i % 2) kg.scale(1, -1); // mirror every other copy, like a real kaleidoscope
              kg.strokeStyle = bold ? `hsl(${hue},90%,70%)` : `hsla(${hue},90%,${62 + glow * 18}%,0.55)`;
              kg.lineWidth = width;
              kg.lineCap = 'round';
              kg.beginPath();
              kg.moveTo(prev.x, prev.y);
              kg.lineTo(pt.x, pt.y);
              kg.stroke();
              if (!bold) {
                kg.strokeStyle = `hsla(${hue},90%,60%,0.08)`;
                kg.lineWidth = width * 5;
                kg.stroke();
              }
              kg.restore();
            }
          }
          this.pen = pt;
          this.penHue = hue;
        } else this.pen = null;
    
        // The pattern turns very slowly as a whole.
        const spin = this.calm ? 0 : now * 0.03;
        g.save();
        g.translate(w / 2, h / 2);
        g.rotate(spin);
        g.drawImage(this.kal, -w / 2, -h / 2, w, h);
        g.restore();
        // A soft light at the centre, and where the pen is.
        if (!bold) {
          g.globalCompositeOperation = 'lighter';
          const L = fresh && f.voiced ? f.loudness : 0;
          this.centreLevel = (this.centreLevel || 0) + (L - (this.centreLevel || 0)) * 0.08;
          this._light(g, w / 2, h / 2, R * (0.18 + this.centreLevel * 0.3), this.penHue ?? 40, 0.2 + this.centreLevel * 0.4);
          if (this.pen) {
            for (let i = 0; i < 8; i++) {
              const a = (i * Math.PI * 2) / 8 + spin;
              const x = this.pen.x * Math.cos(a) - (i % 2 ? -this.pen.y : this.pen.y) * Math.sin(a);
              const y = this.pen.x * Math.sin(a) + (i % 2 ? -this.pen.y : this.pen.y) * Math.cos(a);
              this._light(g, w / 2 + x, h / 2 + y, 14, this.penHue, 0.7, 90, 80);
            }
          }
          g.globalCompositeOperation = 'source-over';
        }
      }
    
      /** Start a fresh pattern (Kaleidoscope). */
      clearKaleido() {
        this.kal = null;
        this.pen = null;
      }
    
      // ---- Silk: strands of light flowing from the voice --------------------------------
      // Six translucent strands follow the shape of your melody across the screen, woven around it;
      // loudness billows them out, vibrato quickens their ripple, ring brightens the sheen. Silence lets
      // them settle into calm threads.
    
      _drawSilk(g, p, now, headX, xAt, pts) {
        const bold = !!p.bold;
        const voiced = pts.filter((q) => q.f.voiced);
        // The strands' path: the sung pitch (smoothed); through silences it holds the last note.
        const path = [];
        let lastY = this.silkY ?? this.h / 2;
        let loud = 0;
        for (let i = 0; i < pts.length; i += 2) {
          const q = pts[i];
          if (q.f.voiced) {
            lastY = this.y(q.f.midi);
            loud = q.f.loudness;
          } else loud *= 0.9;
          path.push({ x: xAt(q.t), y: lastY, loud, hue: q.f.voiced ? this.hueFor(q.f.midi) : null, vib: q.f.vibrato ? q.f.vibrato.rate : 0, ring: this.mode === 'voice' ? q.f.ring : q.f.brightness, age: now - q.t });
        }
        this.silkY = lastY;
        if (path.length < 2) return;
        for (let i = 1; i < path.length; i++) {
          path[i].y = path[i - 1].y + (path[i].y - path[i - 1].y) * 0.35; // ease between notes
          if (path[i].hue === null) path[i].hue = path[i - 1].hue ?? this.hueFor(this.center ?? 60);
        }
        if (path[0].hue === null) path[0].hue = path.find((q) => q.hue !== null)?.hue ?? 40;
        g.globalCompositeOperation = bold ? 'source-over' : 'lighter';
        g.lineCap = 'round';
        g.lineJoin = 'round';
        const strands = bold ? 3 : 6;
        for (let s = 0; s < strands; s++) {
          const phase = s * 1.1;
          const spread = (s - (strands - 1) / 2) / strands;
          for (const [width, alpha] of bold ? [[2.5, 1]] : [[9, 0.05], [1.6, 0.5]]) {
            // Drawn in short pieces so the colour can follow the notes and fade with age.
            for (let k = 0; k < path.length - 1; k += 6) {
              const chunk = path.slice(k, k + 7);
              const q = chunk[chunk.length - 1];
              const fade = Math.max(0, 1 - q.age / this.history);
              g.strokeStyle = `hsla(${(q.hue + s * 9) % 360},${bold ? 90 : 80}%,${bold ? 70 : 64 + q.ring * 16}%,${alpha * (bold ? 1 : fade)})`;
              g.lineWidth = width * (bold ? 1 : 0.6 + q.loud);
              g.beginPath();
              chunk.forEach((c, i) => {
                const amp = 4 + c.loud * 46 * (0.4 + Math.abs(spread) * 1.6);
                const wave = this.calm ? 0 : Math.sin(c.x * 0.013 + now * (1.2 + c.vib * 0.15) + phase) * amp;
                const yy = c.y + spread * (10 + c.loud * 60) + wave * (0.5 + 0.5 * Math.sin(phase + c.x * 0.004));
                if (i) g.lineTo(c.x, yy);
                else g.moveTo(c.x, yy);
              });
              g.stroke();
            }
          }
        }
        // Points of sheen travel along each strand, as light catches the silk.
        if (!bold && !this.calm) {
          for (let s = 0; s < strands; s++) {
            const k = Math.floor((((now * 0.18 + s * 0.17) % 1) * (path.length - 1)));
            const c = path[k];
            if (!c || c.age > this.history) continue;
            const phase = s * 1.1;
            const spread = (s - (strands - 1) / 2) / strands;
            const amp = 4 + c.loud * 46 * (0.4 + Math.abs(spread) * 1.6);
            const yy = c.y + spread * (10 + c.loud * 60) + Math.sin(c.x * 0.013 + now * (1.2 + c.vib * 0.15) + phase) * amp * (0.5 + 0.5 * Math.sin(phase + c.x * 0.004));
            this._light(g, c.x, yy, 10 + c.loud * 10, (c.hue + s * 9) % 360, 0.55 * Math.max(0, 1 - c.age / this.history), 70, 85);
          }
        }
        g.globalCompositeOperation = 'source-over';
        // Where the voice is now: the strands gather into a soft knot of light.
        const f = this.last;
        if (!bold && voiced.length && f?.voiced) this._light(g, headX, this.y(f.midi), 22 + f.loudness * 30, this.hueFor(f.midi), 0.6);
      }
    
      // ---- Aurora: a luminous band with light curtains -------------------------------
    
      _drawAurora(g, p, now, headX, xAt, pts) {
        const { w, h } = this;
        // The voice as an aurora: a luminous ribbon (thicker when louder) that shimmers with vibrato,
        // fine rays of light hanging from it and swaying, and a trail that fades.
        g.globalCompositeOperation = p.bold ? 'source-over' : 'lighter';
        const runs = [];
        let run = [];
        for (const q of pts) {
          if (q.f.voiced) run.push(q);
          else if (run.length) {
            runs.push(run);
            run = [];
          }
        }
        if (run.length) runs.push(run);
        const gg = this.gg;
        const soft = !p.bold; // the high-contrast look skips glow for maximum clarity
        if (soft) {
          gg.globalCompositeOperation = 'source-over';
          gg.clearRect(0, 0, w, h);
          gg.globalCompositeOperation = 'lighter';
        }
        const K = [1, 3, 6, 9, 10, 9, 6, 3, 1]; // smoothing weights over about 0.2 s
        for (const r of runs) {
          if (r.length < 2) continue;
          // Display pitch: one-frame blips removed (median of five), then smoothed so the line flows.
          const med = r.map((_, i) => {
            const win = [];
            for (let j = -2; j <= 2; j++) if (r[i + j]) win.push(r[i + j].f.midi);
            win.sort((x, y) => x - y);
            return win[win.length >> 1];
          });
          const sm = med.map((_, i) => {
            let s = 0;
            let n = 0;
            for (let j = -4; j <= 4; j++) {
              const m = med[i + j];
              if (m === undefined) continue;
              s += m * K[j + 4];
              n += K[j + 4];
            }
            return s / n;
          });
          const P = r.map(({ t, f }, i) => ({
            t,
            x: xAt(t),
            y: this.y(sm[i]),
            th: (p.bold ? 6 : 4) + f.loudness * (p.bold ? 10 : 30),
            hue: this.hueFor(sm[i]),
            fade: Math.max(0, 1 - (now - t) / this.history),
            vib: f.vibrato ? f.vibrato.extent : 0,
          }));
          // Taper both ends so each phrase fades in and out instead of starting with a hard edge.
          P.forEach((q, i) => (q.th *= Math.min(1, (i + 1) / 8, (P.length - i) / 6)));
          const a = P[0];
          const b = P[P.length - 1];
          const span = Math.max(1, b.x - a.x);
          // One gradient along the whole phrase: the colour follows the notes and fades with age.
          const along = (ctx, light, alpha) => {
            const gr = ctx.createLinearGradient(a.x, 0, b.x, 0);
            for (let i = 0; i < P.length; i += Math.max(1, Math.floor(P.length / 12))) {
              const q = P[i];
              gr.addColorStop(Math.max(0, Math.min(1, (q.x - a.x) / span)), `hsla(${q.hue},92%,${light}%,${alpha * (p.bold ? 1 : q.fade)})`);
            }
            gr.addColorStop(1, `hsla(${b.hue},92%,${light}%,${alpha * (p.bold ? 1 : b.fade)})`);
            return gr;
          };
          const trace = (ctx, dy = 0) => {
            ctx.beginPath();
            ctx.moveTo(P[0].x, P[0].y + dy);
            for (let i = 1; i < P.length - 1; i++) ctx.quadraticCurveTo(P[i].x, P[i].y + dy, (P[i].x + P[i + 1].x) / 2, (P[i].y + P[i + 1].y) / 2 + dy);
            ctx.lineTo(b.x, b.y + dy);
          };
    
          if (soft) {
            // Rays: fine streaks of light hanging from the ribbon, swaying slowly, two-toned like real aurora.
            if (!this.calm) {
              const top = Math.min(...P.map((q) => q.y));
              const depth = 46 + Math.max(...P.map((q) => q.th)) * 3.8;
              const curtain = gg.createLinearGradient(0, top, 0, top + depth + 30);
              curtain.addColorStop(0, `hsla(${b.hue},88%,66%,${0.36 * b.fade})`);
              curtain.addColorStop(0.5, `hsla(${(b.hue + 55) % 360},82%,56%,${0.15 * b.fade})`);
              curtain.addColorStop(1, `hsla(${(b.hue + 80) % 360},80%,45%,0)`);
              gg.fillStyle = curtain;
              // A continuous sheet of light under the ribbon, fading downward and at both ends...
              gg.globalAlpha = 0.45;
              gg.beginPath();
              P.forEach((q, i) => (i ? gg.lineTo(q.x, q.y) : gg.moveTo(q.x, q.y)));
              for (let i = P.length - 1; i >= 0; i--) {
                const taper = Math.min(1, (i + 1) / 14, (P.length - i) / 14);
                gg.lineTo(P[i].x, P[i].y + depth * 0.55 * taper);
              }
              gg.closePath();
              gg.fill();
              // ... and brighter streaks in it.
              for (let i = 0; i < P.length; i++) {
                const q = P[i];
                // Irregular streaks: waves of unrelated lengths, so the curtain never repeats like a comb,
                // over a continuous glow.
                const streak =
                  (0.5 + 0.5 * Math.sin(i * 0.37 + q.t * 0.5)) * 0.45 +
                  (0.5 + 0.5 * Math.sin(i * 0.131 - now * 0.35)) * 0.35 +
                  (0.5 + 0.5 * Math.sin(i * 0.713 + q.t * 1.3)) * 0.2;
                const taper = Math.min(1, (i + 1) / 14, (P.length - i) / 14);
                const sway = Math.sin(now * 0.6 + i * 0.05) * 4;
                gg.globalAlpha = taper * (0.18 + 0.82 * Math.pow(streak, 1.6));
                gg.fillRect(q.x + sway, q.y, 3.2, depth * (0.35 + 0.65 * streak));
              }
              gg.globalAlpha = 1;
            }
            // The ribbon: soft layered strokes with a rounded glow, shimmering with vibrato.
            gg.lineCap = 'round';
            gg.lineJoin = 'round';
            const shimmer = this.calm ? 0 : Math.sin(now * 6) * (0.5 + b.vib / 12);
            const thick = Math.max(...P.map((q) => q.th));
            for (const [k, light, alpha] of [[2.4, 58, 0.12], [1.4, 64, 0.2], [0.7, 72, 0.34]]) {
              gg.lineWidth = Math.max(2, thick * k);
              gg.strokeStyle = along(gg, light, alpha);
              trace(gg, shimmer * k);
              gg.stroke();
            }
          }
    
          // The crisp core: one continuous curve (no joins to flare), a fine bright filament over a soft one.
          g.lineCap = 'round';
          g.lineJoin = 'round';
          for (const [width, alpha, light] of p.bold ? [[4, 1, 70]] : [[5, 0.16, 70], [1.8, 0.95, 86]]) {
            g.lineWidth = width;
            g.strokeStyle = along(g, light, alpha);
            trace(g);
            g.stroke();
          }
        }
        if (soft && runs.length) {
          // Stretch the quarter-size glow layer back up: smoothing turns it into a soft haze.
          g.imageSmoothingEnabled = true;
          g.imageSmoothingQuality = 'high';
          g.drawImage(this.glow, 0, 0, w, h);
        }
      }
    
      // ---- Held notes (shared by Bloom and Constellation) ------------------------------
    
      _trackNote(f, now) {
        const c = this.cur;
        if (f.voiced) {
          if (c && (now - c.last > 0.25 || Math.abs(f.midi - c.midi) > 0.9)) this._endNote();
          if (!this.cur) this.cur = { start: now, last: now, midi: f.midi, n: 0, loud: 0, steady: 0.7, vib: 0, ring: 0, inTune: false, seed: Math.random() * 10 };
          const n = this.cur;
          n.last = now;
          n.n++;
          n.midi += ((f.heardMidi ?? f.midi) - n.midi) / Math.min(n.n, 12);
          n.loud = Math.max(n.loud, f.loudness);
          if (f.steadiness !== null) n.steady = f.steadiness;
          n.vib = f.vibrato ? f.vibrato.extent : n.vib * 0.95;
          n.ring = Math.max(n.ring, this.mode === 'voice' ? f.ring : f.brightness);
          if (f.targetCents !== null && Math.abs(f.targetCents) <= 25) n.inTune = true;
        } else if (c && now - c.last > 0.25) {
          this._endNote();
        }
      }
    
      _endNote() {
        const n = this.cur;
        this.cur = null;
        if (n && n.last - n.start >= 0.3) {
          n.end = n.last;
          this.notes.push(n);
          if (this.notes.length > 80) this.notes.shift();
        }
      }
    
      _heldNotes(now, span) {
        const list = this.notes.filter((n) => now - n.end < span);
        if (this.cur && this.cur.last - this.cur.start > 0.12 && now - this.cur.last < 0.3) list.push({ ...this.cur, end: now, growing: true });
        return list;
      }
    
      // ---- Bloom: every held note grows a flower in a slowly drifting garden -----------
    
      _drawBloom(g, p, now, headX) {
        const { h } = this;
        // Seconds of garden on screen and flower size follow the canvas, so a phone or a small preview
        // isn't packed with overlapping blooms that wash out to white.
        const span = Math.max(12, Math.min(24, this.w / 40));
        const scale = Math.max(0.5, Math.min(1, this.w / 800, this.h / 360));
        g.globalCompositeOperation = p.bold ? 'source-over' : 'lighter';
        for (const n of this._heldNotes(now, span)) {
          const x = headX - ((now - n.end) / span) * headX;
          const y = this.y(n.midi);
          const open = Math.min(1, (n.end - n.start) / 1.2); // a bloom opens over about a second
          const size = (13 + n.loud * 32) * (0.35 + 0.65 * open) * scale;
          const fade = Math.max(0, 1 - (now - n.end) / span);
          const hue = this.hueFor(n.midi);
          const sway = this.calm ? 0 : Math.sin(now * 0.8 + n.seed) * 8;
          g.strokeStyle = p.bold ? `rgba(${p.guide},0.7)` : `hsla(${hue},40%,45%,${0.35 * fade})`;
          g.lineWidth = p.bold ? 2 : 1.5;
          g.beginPath();
          g.moveTo(x, y + size * 0.3);
          g.quadraticCurveTo(x + sway, (y + h) / 2, x + sway * 0.5, h);
          g.stroke();
          // A pair of leaves partway down the stem, swaying with it.
          if (!p.bold && open > 0.4) {
            const ly = y + (h - y) * 0.45;
            const lx = x + sway * 0.75;
            const leaf = Math.min(22, 6 + size * 0.5) * open;
            g.fillStyle = `hsla(140,40%,42%,${0.24 * fade})`; // a soft natural green whatever the palette
            for (const dir of [-1, 1]) {
              g.beginPath();
              g.ellipse(lx + dir * leaf * 0.6, ly, leaf, leaf * 0.32, dir * (0.5 + (this.calm ? 0 : Math.sin(now * 0.8 + n.seed) * 0.08)), 0, Math.PI * 2);
              g.fill();
            }
          }
          if (!p.bold) this._light(g, x, y, size * 2.6, hue, 0.26 * fade);
          this._flower(g, p, x, y, size, n, hue, open, fade, now);
          // Open flowers let go of a little glowing pollen.
          if (!p.bold && !this.calm && open > 0.8 && fade > 0.5 && Math.random() < 0.04) {
            this.pollen = this.pollen ?? [];
            this.pollen.push({ x, y, vx: (Math.random() - 0.5) * 12, vy: -10 - Math.random() * 18, born: now, hue: (hue + 40) % 360 });
          }
        }
      }
    
      _drawPollen(g, now) {
        if (!this.pollen?.length) return;
        const dt = 1 / 60;
        g.globalCompositeOperation = 'lighter';
        for (const q of this.pollen) {
          q.x += q.vx * dt + Math.sin(now * 2 + q.born) * 0.3;
          q.y += q.vy * dt;
          const a = Math.max(0, 1 - (now - q.born) / 4);
          this._light(g, q.x, q.y, 5, q.hue, a * 0.8, 90, 80);
        }
        this.pollen = this.pollen.filter((q) => now - q.born < 4).slice(-200);
        g.globalCompositeOperation = 'source-over';
      }
    
      _flower(g, p, x, y, size, n, hue, open, fade, now) {
        const petals = Math.min(9, 5 + Math.floor((n.end - n.start) / 1.5)); // longer notes, fuller flowers
        const uneven = 1 - (n.steady ?? 0.7); // an unsteady note grows uneven petals
        const ripple = Math.min(1, (n.vib || 0) / 40); // vibrato ripples the petal edges
        const rot = n.seed + (this.calm ? 0 : now * 0.05);
        const tint = g.createRadialGradient(x, y, 0, x, y, size * 1.5);
        tint.addColorStop(0, `hsla(${hue},90%,82%,${(p.bold ? 1 : 0.55) * fade})`);
        tint.addColorStop(1, `hsla(${hue},90%,55%,${(p.bold ? 0.9 : 0.1) * fade})`);
        g.fillStyle = tint;
        const steps = 14;
        // Two rings of petals: the outer ones, and a smaller, lighter ring turned half a petal.
        const ring = (count, scale, turn, inner) => {
          for (let k = 0; k < count; k++) {
            const a = rot + turn + (k * Math.PI * 2) / count;
            const len = size * scale * (1 + uneven * 0.5 * Math.sin(k * 2.3 + n.seed));
            const wid = len * 0.4 * (0.6 + 0.4 * open);
            const ca = Math.cos(a);
            const sa = Math.sin(a);
            g.beginPath();
            for (let side = 1; side >= -1; side -= 2) {
              for (let s = 0; s <= steps; s++) {
                const u = side > 0 ? s / steps : 1 - s / steps;
                const r = len * u;
                const half = side * Math.sin(Math.PI * u) * wid * (1 + ripple * 0.25 * Math.sin(u * 18 + (this.calm ? 0 : now * 6)));
                g.lineTo(x + ca * r - sa * half, y + sa * r + ca * half);
              }
            }
            g.closePath();
            g.fill();
            if (!p.bold) {
              // A lit edge gives each petal its shape.
              g.strokeStyle = `hsla(${(hue + (inner ? 30 : 10)) % 360},90%,${inner ? 85 : 75}%,${0.28 * fade})`;
              g.lineWidth = 0.8;
              g.stroke();
            }
          }
        };
        ring(petals, 1, 0, false);
        if (open > 0.6 && !p.bold) {
          const light = g.createRadialGradient(x, y, 0, x, y, size);
          light.addColorStop(0, `hsla(${(hue + 30) % 360},90%,80%,${0.28 * fade})`);
          light.addColorStop(1, `hsla(${(hue + 30) % 360},90%,65%,${0.04 * fade})`);
          g.fillStyle = light;
          ring(petals, 0.6, Math.PI / petals, true);
        }
        // The glowing centre is brighter with more "ring"; an in-tune note gets a golden heart.
        const cr = 3 + size * 0.18;
        const core = g.createRadialGradient(x, y, 0, x, y, cr * (1.6 + n.ring * 1.6));
        core.addColorStop(0, n.inTune ? `rgba(${p.target},${0.85 * fade})` : `hsla(${(hue + 40) % 360},95%,76%,${0.6 * fade})`);
        core.addColorStop(1, `hsla(${hue},95%,60%,0)`);
        g.fillStyle = core;
        g.beginPath();
        g.arc(x, y, cr * (1.6 + n.ring * 1.6), 0, Math.PI * 2);
        g.fill();
      }
    
      // ---- Constellation: held notes become stars; a song's notes light up when sung ----
    
      _drawConstellation(g, p, now, headX, sing, targets) {
        const span = sing ? this.history : this.history * 2;
        const xS = (t) => headX - ((now - t) / span) * headX;
        g.globalCompositeOperation = p.bold ? 'source-over' : 'lighter';
    
        // Faint dust where the voice has passed, so the sky shows the whole line.
        g.fillStyle = `rgb(${p.guide})`;
        for (let i = 0; i < this.points.length; i += 2) {
          const { t, f } = this.points[i];
          if (!f.voiced || now - t > span) continue;
          g.globalAlpha = 0.25 * (1 - (now - t) / span);
          g.fillRect(xS(t), this.y(f.midi), 1.4, 1.4);
        }
        g.globalAlpha = 1;
    
        // The song's notes: dim stars that ignite gold once sung in tune.
        if (sing) {
          for (const n of targets) {
            const key = `${n.midi}@${Math.round((now + n.start) * 4)}`;
            const live = n.start <= 0 && n.start + n.dur > 0;
            if (live && this.last?.voiced && this.last.targetCents !== null && Math.abs(this.last.targetCents) <= 25) this.hits.add(key);
            const x = headX + ((n.start + n.dur / 2) / this.history) * headX;
            const r = Math.min(9, 3 + n.dur * 2.5);
            if (this.hits.has(key)) this._star(g, x, this.y(n.midi), r * 1.6, `${p.target}`, 1, now);
            else {
              g.strokeStyle = `rgba(${p.target},${live ? 0.75 : 0.35})`;
              g.lineWidth = 1;
              g.beginPath();
              g.arc(x, this.y(n.midi), r * (live && !this.calm ? 1 + 0.15 * Math.sin(now * 8) : 1), 0, Math.PI * 2);
              g.stroke();
            }
          }
          if (this.hits.size > 600) this.hits = new Set([...this.hits].slice(-300));
        }
    
        // The singer's held notes as stars, joined into constellations.
        const stars = this._heldNotes(now, span).map((n) => ({
          n,
          x: xS((n.start + n.end) / 2),
          y: this.y(n.midi),
          r: 2.5 + n.loud * 6 + Math.min(4, (n.end - n.start) * 1.2),
          fade: Math.max(0, 1 - (now - n.end) / span),
        }));
        for (let i = 1; i < stars.length; i++) {
          const a = stars[i - 1];
          const b = stars[i];
          if (b.n.start - a.n.end > 1.5) continue;
          // A wisp of nebula along the line, then a soft glow under a fine line.
          if (!p.bold) this._light(g, (a.x + b.x) / 2, (a.y + b.y) / 2, Math.max(30, Math.hypot(b.x - a.x, b.y - a.y) * 0.55), this.hueFor((a.n.midi + b.n.midi) / 2), 0.22 * Math.min(a.fade, b.fade), 60, 55);
          for (const [width, alpha] of p.bold ? [[1, 0.28]] : [[5, 0.06], [1, 0.32]]) {
            g.strokeStyle = `rgba(${p.guide},${alpha * Math.min(a.fade, b.fade)})`;
            g.lineWidth = width;
            g.beginPath();
            g.moveTo(a.x, a.y);
            g.lineTo(b.x, b.y);
            g.stroke();
          }
        }
        for (const s of stars) {
          const hue = this.hueFor(s.n.midi);
          this._star(g, s.x, s.y, s.r * (1 + s.n.ring * 0.6), `hsl(${hue},90%,78%)`, s.fade, now, s.n.seed);
        }
      }
    
      // A soft glowing star with four spikes that twinkle gently.
      _star(g, x, y, r, color, alpha, now, seed = 0) {
        const rgb = color.startsWith('hsl') ? null : color;
        const fill = (a) => (rgb ? `rgba(${rgb},${a})` : color.replace('hsl(', 'hsla(').replace(')', `,${a})`));
        const tw = this.calm ? 1 : 0.85 + 0.15 * Math.sin(now * 3 + seed * 7);
        // The glow from the shared light sprites: hsl colours by their hue; the song's gold otherwise.
        const hue = rgb ? 42 : Number(color.slice(4).split(',')[0]);
        this._light(g, x, y, r * 4, hue, 0.9 * alpha, rgb ? 70 : 90, rgb ? 80 : 72);
        g.strokeStyle = fill(0.7 * alpha * tw);
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(x - r * 2.6 * tw, y);
        g.lineTo(x + r * 2.6 * tw, y);
        g.moveTo(x, y - r * 2.6 * tw);
        g.lineTo(x, y + r * 2.6 * tw);
        g.stroke();
        // Fainter, shorter diagonal spikes, like light through a telescope.
        g.strokeStyle = fill(0.3 * alpha * tw);
        const d = r * 1.4 * tw;
        g.beginPath();
        g.moveTo(x - d, y - d);
        g.lineTo(x + d, y + d);
        g.moveTo(x - d, y + d);
        g.lineTo(x + d, y - d);
        g.stroke();
      }
    
    }
    
    function roundRect(g, x, y, w, h, r) {
      g.beginPath();
      g.moveTo(x + r, y);
      g.arcTo(x + w, y, x + w, y + h, r);
      g.arcTo(x + w, y + h, x, y + h, r);
      g.arcTo(x, y + h, x, y, r);
      g.arcTo(x, y, x + w, y, r);
      g.closePath();
    }
    
    // The signed smallest turn (degrees) from hue a to hue b.
    function shortestTurn(a, b) {
      return ((((b - a) % 360) + 540) % 360) - 180;
    }
    
    const noteOf = (midi) => `${NOTE[((Math.round(midi) % 12) + 12) % 12]}${Math.floor(Math.round(midi) / 12) - 1}`;
    
    // ---- Meters ------------------------------------------------------------------------
    
    /**
     * Formal meters as plain HTML (readable by screen readers, stylable by the host page).
     * Returns { update(frame), setMode(mode) }.
     */
    function createMeters(root, { mode = 'voice' } = {}) {
      root.innerHTML = `
        <div class="vm-note"><span class="vm-label">Note</span><strong data-v="note">–</strong><span data-v="hz"></span></div>
        <div class="vm-tuner"><span class="vm-label">Tuning</span>
          <svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 60 A50 50 0 0 1 110 60" class="vm-arc"/><path d="M47 13 A50 50 0 0 1 73 13" class="vm-zone"/><line x1="60" y1="60" x2="60" y2="16" class="vm-needle" data-v="needle"/></svg>
          <strong data-v="cents">–</strong></div>
        <div class="vm-bar" data-meter="steady"><span class="vm-label">Steadiness</span><i><b data-v="steady"></b></i></div>
        <div class="vm-vib"><span class="vm-label">Vibrato</span><strong data-v="vib">–</strong></div>
        <div class="vm-bar"><span class="vm-label">Loudness</span><i><b data-v="loud"></b></i></div>
        <div class="vm-bar"><span class="vm-label" data-v="ringLabel">Ring</span><i><b data-v="ring"></b></i></div>
        <div class="vm-phrase"><span class="vm-label" data-v="phraseLabel">Phrase</span><strong data-v="phrase">0.0 s</strong><span data-v="longest">longest 0.0 s</span></div>`;
      const $ = (k) => root.querySelector(`[data-v="${k}"]`);
      const pct = (v) => `${Math.round(Math.max(0, Math.min(1, v ?? 0)) * 100)}%`;
      let m = mode;
      const setMode = (next) => {
        m = next;
        $('ringLabel').textContent = m === 'voice' ? 'Ring' : 'Brightness';
        $('phraseLabel').textContent = m === 'voice' ? 'Phrase' : 'Note length';
      };
      setMode(mode);
      let lastText = 0;
      return {
        setMode,
        update(f) {
          // Numbers update ~8 times a second so they stay readable; bars move every frame.
          const now = performance.now();
          const text = now - lastText > 120;
          const c = f.targetCents ?? f.cents;
          $('needle').setAttribute('transform', `rotate(${f.voiced ? Math.max(-50, Math.min(50, c ?? 0)) * 0.9 : 0} 60 60)`);
          root.dataset.tune = !f.voiced ? 'none' : Math.abs(c) <= 15 ? 'good' : Math.abs(c) <= 30 ? 'near' : 'off';
          $('steady').style.width = pct(f.steadiness);
          $('loud').style.width = pct(f.loudness);
          $('ring').style.width = pct(m === 'voice' ? f.ring : f.brightness);
          if (!text) return;
          lastText = now;
          $('note').textContent = f.voiced ? f.note : '–';
          $('hz').textContent = f.voiced ? `${f.hz.toFixed(1)} Hz` : '';
          const rc = Math.round(c ?? 0);
          // Far from the song's note, cents stop being useful: name the note the song wants instead.
          const far = f.targetCents !== null && Math.abs(f.targetCents) > 150;
          $('cents').textContent = !f.voiced ? '–' : far ? `Song note: ${noteOf(f.target)}` : `${rc > 0 ? '+' : rc < 0 ? '−' : ''}${Math.abs(rc)} cents${f.targetCents !== null ? ' from the song' : ''}`;
          $('vib').textContent = f.vibrato ? `${f.vibrato.rate.toFixed(1)} per second · ±${Math.round(f.vibrato.plusMinusCents ?? f.vibrato.extent)}¢ (${Math.round(f.vibrato.peakToPeakCents ?? (f.vibrato.extent * 2))}¢ p-p)` : f.voiced ? 'none' : '–';
          $('phrase').textContent = `${f.phrase.current.toFixed(1)} s`;
          $('longest').textContent = `longest ${f.phrase.longest.toFixed(1)} s`;
        },
      };
    }

    return { PALETTES, VoiceVisuals, createMeters };
  })();
  var mod_note_lane = (function () {
    // Note lane: a scrolling strip that shows the singer's part as bars at their pitch, with the lyric
    // syllable under each note, flowing past a play head in time with a ScorePlayer. Sung notes take the
    // colour of their grade, and while the microphone is on the singer's own pitch is drawn as a trail.
    //
    // Framework-free, like the player, so it can be reused in AlloFlow.
    //
    //   const lane = new NoteLane(canvas, { player, onSeek: (sec) => player.seek(sec) });
    //   lane.setGrade(i, 'tune');          // i indexes player.voiceNotes(); 'tune' | 'near' | 'off' | 'wrong' | 'missed'
    //   lane.pushPitch(scoreSec, midi, rawMidi?); // the singer's pitch (or null) at a score time; rawMidi = the analyzer's unsmoothed reading (keeps vibrato peaks)
    //   lane.setScoring(true);             // draw each note as its accuracy corridor (+-30 cents spot on, +-60 close)
    //   lane.setVoice(voice);              // tint the rows by the singer's range: comfortable / stretch / beyond (null = off)
    //   lane.onLive = (r) => ...;          // { note, cents, level, vibrato, zone, target } about 8 times a second, null when silent
    //   lane.destroy();
    
    var levelFor = mod_sing_score.levelFor;
    var measureVibrato = mod_voice_analyzer.measureVibrato;
    var bandHeights = mod_pitch_feedback.bandHeights, wobble = mod_pitch_feedback.wobble, zoneOf = mod_pitch_feedback.zoneOf, foldToward = mod_pitch_feedback.foldToward, joins = mod_pitch_feedback.joins;
    const BEFORE = 2.8; // seconds of the past shown left of the play head
    const AFTER = 6; // and of the future to the right
    const HEAD = 0.3; // play head position, as a fraction of the width
    const MIN_ROW = 10; // while scoring, a pitch row (a semitone) is at least this many pixels tall: the view pans when the part is wider
    
    const LANE_COLORS = {
      bg: ['#1b1014', '#24161a'],
      grid: 'rgba(245, 236, 223, 0.07)',
      gridC: 'rgba(245, 236, 223, 0.16)',
      label: 'rgba(245, 236, 223, 0.45)',
      bar: 'rgba(245, 236, 223, 0.16)',
      note: '#d9b77e',
      glow: '#f2d49b',
      lyric: 'rgba(245, 236, 223, 0.78)',
      // On a dark stage: lighter versions of the sight-singing colours.
      tune: '#5cc58a',
      near: '#e6cf5a',
      off: '#f09a4f',
      wrong: '#ec6f86',
      missed: 'rgba(245, 236, 223, 0.32)',
    };
    
    const NAMES = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
    
    class NoteLane {
      /** @param {HTMLCanvasElement} canvas @param {{ player: any, onSeek?: (sec: number) => void, colors?: object, calm?: boolean }} opts */
      constructor(canvas, { player, onSeek, colors = {}, calm } = {}) {
        this.canvas = canvas;
        this.g = canvas.getContext('2d');
        this.player = player;
        this.onSeek = onSeek || null;
        this.c = { ...LANE_COLORS, ...colors };
        this.calm = calm ?? matchMedia('(prefers-reduced-motion: reduce)').matches;
        this.grades = new Map();
        this.trail = []; // { t (score sec), midi | null }
        this.scoring = false; // notes drawn as accuracy corridors, the pitch marker and trail emphasised
        this.voice = null; // { low, high, stretchLow, stretchHigh, label } for the range tint
        this.onLive = null;
        this.liveAt = 0;
        this.drag = null; // score time under the pointer while scrubbing
        this.dirty = true;
        this.last = '';
        this.resize = this.resize.bind(this);
        this.ro = new ResizeObserver(this.resize);
        this.ro.observe(canvas);
        this._bindPointer();
        // The loop sleeps when nothing has changed for half a second and the music isn't playing (on a phone an
        // idle loop cost ~10% of the main thread); wake() restarts it on any change, play or seek.
        this.loop = () => {
          this.raf = requestAnimationFrame(this.loop);
          if (this._frame()) this.quiet = 0;
          else if (!this.player.playing && this.drag === null && ++this.quiet > 30) {
            cancelAnimationFrame(this.raf);
            this.raf = null;
          }
        };
        this.wake();
      }
    
      /** Redraw from now on (the loop goes back to sleep by itself). */
      wake() {
        this.quiet = 0;
        if (!this.raf && this.loop) this.raf = requestAnimationFrame(this.loop);
      }
    
      setGrade(i, grade) {
        this.grades.set(i, grade);
        // A note sung spot on throws a few sparks.
        if (grade === 'tune' && !this.calm) (this.bursts = this.bursts ?? []).push({ i, at: performance.now() });
        this.dirty = true;
        this.wake();
      }
    
      clearGrades() {
        this.grades.clear();
        this.trail = [];
        this.dirty = true;
        this.wake();
      }
    
      /** On while the singer is being scored: each note shows its accuracy corridor and the pitch you sing is drawn into it. */
      setScoring(on) {
        on = !!on;
        if (on === this.scoring) return;
        this.scoring = on;
        if (!on) this._liveOut(null, true);
        this.dirty = true;
        this.wake();
      }
    
      /** The singer's range ({ low, high, stretchLow?, stretchHigh?, label? } in MIDI notes), or null: rows are tinted by where they sit in it. */
      setVoice(v) {
        this.voice = v && Number.isFinite(v.low) && Number.isFinite(v.high) ? { low: v.low, high: v.high, stretchLow: v.stretchLow, stretchHigh: v.stretchHigh, label: v.label || '' } : null;
        this.dirty = true;
        this.wake();
      }
    
      // Tells the host what is being sung (about 8 times a second, and at once when it goes quiet).
      _liveOut(r, force = false) {
        const now = performance.now();
        if (!this.onLive || (!force && r && now - this.liveAt < 120)) return;
        if (!r && !this.liveWas && !force) return;
        this.liveAt = now;
        this.liveWas = !!r;
        this.onLive(r);
      }
    
      pushPitch(t, midi, raw) {
        const tr = this.trail;
        // A jump backwards (loop, seek) starts a new trail.
        if (tr.length && t < tr[tr.length - 1].t - 0.05) tr.length = 0;
        tr.push({ t, midi, raw: raw ?? midi }); // (raw keeps the vibrato peaks the analyzer's median filter clips: the width is measured on it)
        while (tr.length && tr[0].t < t - BEFORE * 2.5 * this.player.tempo) tr.shift();
        this.dirty = true;
        this.wake();
      }
    
      resize() {
        const r = this.canvas.getBoundingClientRect();
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        this.w = r.width;
        this.h = r.height;
        this.canvas.width = Math.max(1, Math.round(r.width * dpr));
        this.canvas.height = Math.max(1, Math.round(r.height * dpr));
        this.g.setTransform(dpr, 0, 0, dpr, 0, 0);
        this.dirty = true;
        this.wake?.();
      }
    
      destroy() {
        this.loop = null;
        cancelAnimationFrame(this.raf);
        this.ro.disconnect();
      }
    
      // The pitch rows: the whole part (in the current key and octave) with a little room around it.
      _range() {
        const p = this.player;
        const key = `${p.transpose}|${p.melodyOctave}|${p.myPart}`;
        if (this.rangeKey !== key) {
          const m = p.voiceNotes().map((n) => n.midi);
          let lo = m.length ? Math.min(...m) - 2 : 57;
          let hi = m.length ? Math.max(...m) + 2 : 72;
          if (hi - lo < 12) {
            const pad = (12 - (hi - lo)) / 2;
            lo -= Math.floor(pad);
            hi += Math.ceil(pad);
          }
          this.rangeKey = key;
          this.lo = lo;
          this.hi = hi;
        }
        return [this.lo, this.hi];
      }
    
      // Draws if anything changed; returns whether it drew.
      _frame() {
        if (!this.w || !this.h || document.hidden) return false;
        if (this.bursts?.length) this.dirty = true; // sparks are still flying
        const p = this.player;
        const at = this.drag ?? p.scoreTime();
        const stamp = `${at.toFixed(3)}|${p.tempo}|${p.transpose}|${p.melodyOctave}|${p.myPart}`;
        if (!this.dirty && stamp === this.last) return false;
        this.dirty = false;
        this.last = stamp;
        this._draw(at);
        return true;
      }
    
      _draw(at) {
        const { g, w, h, c } = this;
        const p = this.player;
        const [flo, fhi] = this._range();
        const top = 20; // room for bar numbers
        const bottom = 22; // room for the lowest note's lyric
        const { notes, bars } = p.laneWindow(BEFORE + 0.5, AFTER + 0.5, at);
        // While scoring, a part too wide to show with rows of a readable height (MIN_ROW px) is seen through a window that
        // follows the notes about to be sung, so the corridors and the singer's vibrato stay big enough to see.
        let lo = flo;
        let hi = fhi;
        const rowsFit = Math.max(8, Math.floor((h - top - bottom) / MIN_ROW));
        if (this.scoring && fhi - flo + 1 > rowsFit) {
          const next = notes.filter((n) => n.start > -0.6 && n.start < 2.5);
          const half = (rowsFit - 1) / 2;
          const want = next.length ? next.reduce((s, n) => s + n.midi, 0) / next.length : this.vc ?? (flo + fhi) / 2;
          const goal = clamp(want, flo + half, fhi - half);
          // Glide while playing; jump when stopped or after a long leap in the music (a seek).
          this.vc = this.vc === undefined || !p.playing || Math.abs(goal - this.vc) > 12 ? goal : this.vc + (goal - this.vc) * 0.08;
          lo = this.vc - half;
          hi = this.vc + half;
        } else {
          this.vc = undefined;
        }
        const rowH = (h - top - bottom) / (hi - lo + 1);
        this.rowPx = rowH; // the height of a semitone row as last drawn (while scoring a wide part, rows are kept at least MIN_ROW tall)
        const y = (midi) => top + (hi - midi) * rowH; // top edge of a pitch row
        const headX = w * HEAD;
        const pps = (w - headX) / AFTER; // pixels per real second
        const x = (sec) => headX + sec * pps;
    
        const bg = g.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, c.bg[0]);
        bg.addColorStop(1, c.bg[1]);
        g.fillStyle = bg;
        g.fillRect(0, 0, w, h);
    
        // The singer's range: rows inside the comfortable range glow green, the stretch rows amber, the rest dim, and a
        // strip down the right edge keeps the zones readable under the notes.
        const voice = this.voice;
        if (voice) {
          for (let m = Math.ceil(lo); m <= Math.floor(hi); m++) {
            const zone = zoneOf(m, voice);
            g.globalAlpha = zone === 'comfort' ? 0.085 : zone === 'stretch' ? 0.06 : 0.28;
            g.fillStyle = zone === 'comfort' ? c.tune : zone === 'stretch' ? c.near : '#000';
            g.fillRect(0, y(m), w, rowH);
            if (zone !== 'beyond') {
              g.globalAlpha = zone === 'comfort' ? 0.75 : 0.5;
              g.fillRect(w - 5, y(m), 5, rowH);
            }
          }
          g.globalAlpha = 1;
          if (voice.label && voice.high >= lo && voice.low <= hi) {
            g.font = '600 10px system-ui, sans-serif';
            g.textBaseline = 'middle';
            g.textAlign = 'right';
            g.fillStyle = c.tune;
            g.globalAlpha = 0.8;
            g.fillText(voice.label, w - 10, Math.max(top + 6, y(Math.min(hi, voice.high)) + 7));
            g.globalAlpha = 1;
            g.textAlign = 'left';
          }
        }
    
        // Pitch rows: a faint line per half step, a stronger one with a label at each C.
        g.font = '600 10px system-ui, sans-serif';
        g.textBaseline = 'middle';
        for (let m = Math.ceil(lo); m <= Math.floor(hi); m++) {
          const cy = y(m) + rowH / 2;
          const isC = ((m % 12) + 12) % 12 === 0;
          g.fillStyle = isC ? c.gridC : c.grid;
          g.fillRect(0, Math.round(cy), w, 1);
          if (isC) {
            g.fillStyle = c.label;
            g.fillText(`${NAMES[0]}${Math.floor(m / 12) - 1}`, 6, cy - 7);
          }
        }
    
        // Bar lines with measure numbers.
        g.textBaseline = 'top';
        for (const b of bars) {
          const bx = Math.round(x(b.start));
          g.fillStyle = c.bar;
          g.fillRect(bx, top - 4, 1, h - top + 4);
          g.fillStyle = b.verse ? c.glow : c.label;
          g.fillText(b.verse ? `${b.n} · verse ${b.verse}` : String(b.n), bx + 4, 4);
        }
    
        // Notes.
        // Bars a little taller than a row, so wide-ranged songs still read as solid notes.
        // Bars and words grow with a taller lane (e.g. the full-screen note lane view).
        // While scoring, a note is drawn as its accuracy corridor (to scale: a row is a semitone = 100 cents, so spot on
        // is 60 cents tall, close 120) around a thin core at the exact pitch; where the lane is too short for that to be
        // seen, the corridors are drawn a little taller than true so they stay visible.
        const scoring = this.scoring;
        // Notes, words and the trail stay below the bar numbers when the window cuts through a note.
        g.save();
        g.beginPath();
        g.rect(0, top - 2, w, h - top + 2);
        g.clip();
        const bandH = bandHeights(rowH);
        const barH = scoring ? Math.max(5, Math.min(Math.max(18, h / 30), rowH * 0.5)) : Math.max(8, Math.min(Math.max(18, h / 30), rowH * 1.5));
        const nearH = Math.max(bandH.near, barH + 6);
        const tuneH = Math.max(bandH.tune, barH + 2);
        const fontPx = Math.round(Math.max(13, Math.min(22, h / 34)));
        const r = Math.min(barH / 2, 6);
        // The "now" zone: a soft column of light around the play head.
        const zone = g.createLinearGradient(headX - 60, 0, headX + 60, 0);
        zone.addColorStop(0, 'rgba(242, 212, 155, 0)');
        zone.addColorStop(0.5, 'rgba(242, 212, 155, 0.07)');
        zone.addColorStop(1, 'rgba(242, 212, 155, 0)');
        g.fillStyle = zone;
        g.fillRect(headX - 60, 0, 120, h);
        const pulse = this.calm ? 1 : 0.75 + 0.25 * Math.sin(performance.now() / 160);
        const where = new Map(); // note index -> its bar's right end, for sparks
        for (const n of notes) {
          const x0 = x(n.start);
          const x1 = Math.max(x0 + 4, x(n.start + n.dur) - 2);
          if (x1 < 0 || x0 > w) continue;
          const cy = y(n.midi) + rowH / 2;
          const now = n.start <= 0 && n.start + n.dur > 0;
          const grade = this.grades.get(n.i);
          where.set(n.i, { x: x1, y: cy });
          const base = grade ? c[grade] : c.note;
          g.save();
          if (scoring && grade !== 'missed') {
            // The corridor: close (+-60 cents) outside, spot on (+-30) inside. Notes already passed fade.
            const fade = n.start + n.dur < 0 ? 0.55 : 1;
            g.globalAlpha = 0.13 * fade;
            g.fillStyle = c.near;
            roundRect(g, x0, cy - nearH / 2, x1 - x0, nearH, Math.min(nearH / 2, 7));
            g.fill();
            g.globalAlpha = (now ? 0.3 : 0.2) * fade;
            g.fillStyle = c.tune;
            roundRect(g, x0, cy - tuneH / 2, x1 - x0, tuneH, Math.min(tuneH / 2, 6));
            g.fill();
            g.globalAlpha = 0.55 * fade;
            g.strokeStyle = c.tune;
            g.lineWidth = 1;
            roundRect(g, x0 + 0.5, cy - tuneH / 2 + 0.5, x1 - x0 - 1, tuneH - 1, Math.min(tuneH / 2, 6));
            g.stroke();
          }
          // A halo behind the current note and the ones sung spot on.
          if ((now && !grade) || grade === 'tune') {
            g.globalAlpha = now ? 0.22 * pulse : 0.18;
            g.fillStyle = now ? c.glow : c.tune;
            roundRect(g, x0 - 4, cy - barH / 2 - 4, x1 - x0 + 8, barH + 8, r + 4);
            g.fill();
          }
          g.globalAlpha = grade ? (grade === 'missed' ? 1 : 0.92) : now ? 1 : n.start < 0 ? 0.3 : 0.6;
          g.fillStyle = base;
          roundRect(g, x0, cy - barH / 2, x1 - x0, barH, r);
          g.fill();
          // Lit from above: a lighter sheen on the top half of the bar.
          if (grade !== 'missed') {
            g.globalAlpha *= 0.35;
            g.fillStyle = '#fff6e6';
            roundRect(g, x0 + 1, cy - barH / 2 + 1, Math.max(2, x1 - x0 - 2), Math.max(2, barH * 0.4), Math.min(r, barH * 0.2));
            g.fill();
          }
          g.globalAlpha = 1;
          if (now && !grade) {
            g.strokeStyle = c.glow;
            g.lineWidth = 1.5;
            roundRect(g, x0, cy - barH / 2, x1 - x0, barH, r);
            g.stroke();
          }
          g.restore();
        }
        // Sparks from notes just sung spot on.
        if (this.bursts?.length) {
          const t = performance.now();
          this.bursts = this.bursts.filter((b) => t - b.at < 900);
          for (const b of this.bursts) {
            const at = where.get(b.i);
            if (!at) continue;
            const k = (t - b.at) / 900;
            for (let j = 0; j < 9; j++) {
              const ang = (j / 9) * Math.PI * 2 + b.i;
              const d = 6 + k * 26;
              g.globalAlpha = (1 - k) * 0.9;
              g.fillStyle = j % 2 ? c.glow : c.tune;
              g.beginPath();
              g.arc(at.x + Math.cos(ang) * d, at.y + Math.sin(ang) * d * 0.7, 2 * (1 - k) + 0.6, 0, Math.PI * 2);
              g.fill();
            }
          }
          g.globalAlpha = 1;
        }
    
        // Lyrics under their notes, skipping any that would overlap the one before.
        g.textBaseline = 'top';
        let lastRight = -Infinity;
        for (const n of notes) {
          if (!n.lyric) continue;
          const x0 = x(n.start);
          const now = n.start <= 0 && n.start + n.dur > 0;
          g.font = `${now ? '700' : '400'} ${fontPx}px "Source Serif 4", Georgia, serif`;
          const tw = g.measureText(n.lyric).width;
          if (x0 < lastRight + 4 || x0 > w || x0 + tw < 0) continue;
          lastRight = x0 + tw;
          g.fillStyle = now ? c.glow : c.lyric;
          g.globalAlpha = n.start + n.dur < 0 ? 0.45 : 1;
          g.fillText(n.lyric, x0, Math.min(h - fontPx - 4, y(n.midi) + rowH / 2 + (scoring ? nearH : barH) / 2 + 3));
          g.globalAlpha = 1;
        }
    
        // The singer's pitch: folded to the octave of the note being sung, coloured by how close it is.
        // While scoring it is the instantaneous pitch, so vibrato shows as a wave through the corridor, with a marker and
        // the cents off at the play head.
        const tr = this.trail;
        let reading = null;
        if (tr.length > 1) {
          const lane = p.laneWindow(BEFORE * 2.5, 0.1, at).notes;
          const targetAt = (t) => {
            const rel = (t - at) / p.tempo;
            const n = lane.find((v) => v.start <= rel && rel < v.start + v.dur);
            return n ? n.midi : null;
          };
          g.lineWidth = scoring ? 3 : 2.5;
          g.lineCap = 'round';
          g.lineJoin = 'round';
          g.globalAlpha = scoring ? 0.92 : 0.85;
          let prev = null;
          let last = null; // the newest drawn reading
          for (const pt of tr) {
            const px = x((pt.t - at) / p.tempo);
            if (pt.midi === null || px > headX + 1) {
              prev = null;
              continue;
            }
            const target = targetAt(pt.t);
            const m = foldToward(pt.midi, target !== null ? target : (lo + hi) / 2);
            const py = clamp(y(m) + rowH / 2, top, h - bottom); // a pitch past the lane's edge runs along the edge
            const level = target === null ? null : levelFor((m - target) * 100);
            // A new note starts the line again inside its own corridor (no tall stroke joining one note's pitch to the next).
            if (scoring && prev && prev.target !== target) prev = null;
            // Nor across a jump between readings (a slip, a misread, a late entry): only a glide is joined up.
            if (scoring && prev && !joins(prev.m, m)) prev = null;
            if (prev && px - prev.x < 30) {
              g.strokeStyle = level === null ? 'rgba(245, 236, 223, 0.55)' : c[level];
              g.beginPath();
              g.moveTo(prev.x, prev.y);
              g.lineTo(px, py);
              g.stroke();
            }
            prev = { x: px, y: py, target, m };
            last = { px, py, pt, target };
          }
          g.globalAlpha = 1;
          // Where the voice is now: the middle of the last 0.4 s (what a listener hears through the vibrato), and how
          // wide the vibrato is. Not while scrubbing, and not once the last reading is old (silence).
          if (scoring && last && this.drag === null && p.playing && (at - last.pt.t) / p.tempo < 0.35) {
            const t1 = last.pt.t;
            const near = tr.filter((q) => q.midi !== null && q.t > t1 - 0.7 * p.tempo && q.t <= t1 && targetAt(q.t) === last.target);
            const recent = near.filter((q) => q.t > t1 - 0.4 * p.tempo);
            const meanMidi = recent.reduce((s, q) => s + q.midi, 0) / recent.length;
            const hasT = last.target !== null;
            const cents = hasT ? recent.reduce((s, q) => s + (foldToward(q.midi, last.target) - last.target) * 100, 0) / recent.length : null;
            // Vibrato: the analyzer's own measure (as in the Voice Mirror) on the raw pitch of this note, else a quick estimate for a short note.
            const rawCents = hasT ? near.map((q) => ({ t: q.t / p.tempo, cents: (foldToward(q.raw ?? q.midi, last.target) - last.target) * 100 })) : [];
            const vib = hasT ? measureVibrato(rawCents.map((q) => q.t), rawCents.map((q) => q.cents)) || wobble(rawCents) : null;
            const level = cents === null ? null : levelFor(cents);
            const col = level ? c[level] : c.glow;
            g.fillStyle = col;
            g.globalAlpha = 0.28;
            g.beginPath();
            g.arc(last.px, last.py, 11, 0, Math.PI * 2);
            g.fill();
            g.globalAlpha = 1;
            g.beginPath();
            g.arc(last.px, last.py, 5.5, 0, Math.PI * 2);
            g.fill();
            g.strokeStyle = '#fff6e6';
            g.lineWidth = 1.5;
            g.stroke();
            if (cents !== null) {
              const n = Math.abs(Math.round(cents));
              const tag = n === 0 ? '0¢' : `${cents > 0 ? '♯' : '♭'}${n}¢`;
              g.font = '700 11px system-ui, sans-serif';
              g.textBaseline = 'middle';
              const tw = g.measureText(tag).width;
              const tx = Math.min(w - tw - 12, last.px + 14);
              const ty = clamp(last.py, top + 8, h - bottom - 8);
              g.fillStyle = 'rgba(20, 12, 15, 0.78)';
              roundRect(g, tx - 4, ty - 8, tw + 8, 16, 5);
              g.fill();
              g.fillStyle = col;
              g.fillText(tag, tx, ty + 0.5);
            }
            const rounded = Math.round(meanMidi);
            reading = {
              note: `${NAMES[((rounded % 12) + 12) % 12]}${Math.floor(rounded / 12) - 1}`,
              midi: meanMidi,
              target: last.target,
              cents,
              level,
              vibrato: vib,
              zone: zoneOf(meanMidi, this.voice),
              below: this.voice ? meanMidi < this.voice.low - 0.5 : false,
              above: this.voice ? meanMidi > this.voice.high + 0.5 : false,
            };
          }
        }
        g.restore();
        if (scoring) this._liveOut(reading);
    
        // Play head.
        const grad = g.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, 'rgba(242, 212, 155, 0)');
        grad.addColorStop(0.15, 'rgba(242, 212, 155, 0.9)');
        grad.addColorStop(1, 'rgba(242, 212, 155, 0.6)');
        g.fillStyle = grad;
        g.fillRect(Math.round(headX) - 1, 0, 2, h);
        g.fillStyle = c.glow;
        g.beginPath();
        g.moveTo(headX - 5, 0);
        g.lineTo(headX + 5, 0);
        g.lineTo(headX, 7);
        g.closePath();
        g.fill();
      }
    
      // Tap or click to jump there; drag to scrub (the music moves when you let go).
      _bindPointer() {
        const cv = this.canvas;
        const timeAt = (clientX) => {
          const r = cv.getBoundingClientRect();
          const headX = r.width * HEAD;
          const pps = (r.width - headX) / AFTER;
          return (clientX - r.left - headX) / pps;
        };
        let start = null;
        cv.addEventListener('pointerdown', (e) => {
          if (!this.onSeek || e.button > 0) return;
          start = { x: e.clientX, at: this.player.scoreTime(), moved: false };
          cv.setPointerCapture(e.pointerId);
        });
        cv.addEventListener('pointermove', (e) => {
          if (!start) return;
          const dx = e.clientX - start.x;
          if (Math.abs(dx) > 4) start.moved = true;
          if (!start.moved) return;
          const r = cv.getBoundingClientRect();
          const pps = (r.width * (1 - HEAD)) / AFTER;
          // Dragging left pulls later music under the play head, like moving a strip of paper.
          this.drag = clamp(start.at - (dx / pps) * this.player.tempo, 0, this.player.timeline.total);
          this.dirty = true;
          this.wake();
        });
        const end = (e) => {
          if (!start) return;
          const target = start.moved ? this.drag : clamp(start.at + timeAt(e.clientX) * this.player.tempo, 0, this.player.timeline.total);
          start = null;
          this.drag = null;
          if (target !== null && e.type === 'pointerup') this.onSeek(target);
          this.dirty = true;
          this.wake();
        };
        cv.addEventListener('pointerup', end);
        cv.addEventListener('pointercancel', end);
      }
    }
    
    function clamp(v, a, b) {
      return Math.max(a, Math.min(b, v));
    }
    
    function roundRect(g, x, y, w, h, r) {
      g.beginPath();
      g.moveTo(x + r, y);
      g.lineTo(x + w - r, y);
      g.arcTo(x + w, y, x + w, y + r, r);
      g.lineTo(x + w, y + h - r);
      g.arcTo(x + w, y + h, x + w - r, y + h, r);
      g.lineTo(x + r, y + h);
      g.arcTo(x, y + h, x, y + h - r, r);
      g.lineTo(x, y + r);
      g.arcTo(x, y, x + r, y, r);
      g.closePath();
    }

    return { LANE_COLORS, NoteLane };
  })();
  var mod_pitch_scope = (function () {
    // Pitch scope: a small live "tuner strip" that rides the cursor on the written music. Its middle line is the note
    // being sung (it sits level with the notehead), the green / yellow / orange corridors are the same +-30 / +-60 /
    // +-100 cents the score grades by, and the last second or so of your pitch is drawn through them, so vibrato shows as
    // a wave and a flat or sharp note as a line off the middle. Framework-free; draws into a canvas it adds beside the
    // cursor image, and ignores the pointer.
    //
    //   const scope = new PitchScope({ player, label: 'Your pitch against the written note' });
    //   scope.push(scoreSec, midi);   // each reading, stamped like the lane's (or null for silence)
    //   scope.setActive(true);        // on while the singer is being scored
    //   scope.destroy();

    var PitchTrace = mod_pitch_feedback.PitchTrace, centsFrom = mod_pitch_feedback.centsFrom, joins = mod_pitch_feedback.joins;
    var levelFor = mod_sing_score.levelFor;
    const COLORS = { tune: '#5cc58a', near: '#e6cf5a', off: '#f09a4f', wrong: '#ec6f86' };
    const W = 132; // CSS px at the default staff size
    const H = 62;
    const SPAN = 1.3; // seconds of pitch on the strip
    const RANGE = 140; // cents from the middle to the top and bottom edge

    class PitchScope {
      /** @param {{ player: any, colors?: object, label?: string }} opts */
      constructor({ player, colors = {}, label = '' } = {}) {
        this.player = player;
        this.c = { ...COLORS, ...colors };
        this.trace = new PitchTrace({ span: SPAN });
        this.active = false;
        this.canvas = null;
        this.parent = null;
        this.placed = '';
        this.label = label;
        this.loop = this.loop.bind(this);
      }

      setActive(on) {
        on = !!on;
        if (on === this.active) return;
        this.active = on;
        if (on) {
          this.trace.clear();
          this.raf = requestAnimationFrame(this.loop);
        } else {
          cancelAnimationFrame(this.raf);
          this.raf = 0;
          if (this.canvas) this.canvas.style.display = 'none';
        }
      }

      /** One pitch reading (midi or null), stamped with the score time it describes. */
      push(scoreSec, midi) {
        const target = this.player.voiceMidiAt(scoreSec);
        const cents = midi === null || midi === undefined || target === null ? null : centsFrom(midi, target);
        this.trace.push(performance.now() / 1000, cents);
      }

      destroy() {
        this.setActive(false);
        this.canvas?.remove();
        this.canvas = null;
      }

      loop() {
        if (!this.active) return;
        this.raf = requestAnimationFrame(this.loop);
        this._frame();
      }

      _ensure(parent) {
        if (this.canvas && this.parent === parent) return this.canvas;
        this.canvas?.remove();
        const cv = document.createElement('canvas');
        cv.setAttribute('aria-hidden', 'true');
        cv.dataset.pitchScope = '';
        cv.style.cssText = 'position:absolute;pointer-events:none;z-index:6;display:none;border-radius:8px;';
        parent.appendChild(cv);
        this.canvas = cv;
        this.parent = parent;
        this.sized = '';
        return cv;
      }

      _frame() {
        const now = performance.now() / 1000;
        const pts = this.trace.points();
        const fresh = this.trace.latest(now, SPAN * 0.9);
        const anchor = this.player.playing && fresh ? this.player.voiceAnchor() : null;
        if (!anchor) {
          if (this.canvas) this.canvas.style.display = 'none';
          return;
        }
        const cv = this._ensure(anchor.parent);
        const k = Math.max(0.7, Math.min(1.6, anchor.space / 10));
        const w = Math.round(W * k);
        const h = Math.round(H * k);
        // Left of the cursor (past music is under it); on the right when there is no room on the left.
        let left = anchor.x - 20 - w;
        let side = 'left';
        if (left < 2) {
          left = anchor.x + 20;
          side = 'right';
        }
        const top = anchor.y - h / 2;
        const place = `${Math.round(left)}|${Math.round(top)}|${w}|${h}`;
        if (place !== this.placed) {
          this.placed = place;
          cv.style.left = `${Math.round(left)}px`;
          cv.style.top = `${Math.round(top)}px`;
        }
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const size = `${w}x${h}x${dpr}`;
        if (size !== this.sized) {
          this.sized = size;
          cv.style.width = `${w}px`;
          cv.style.height = `${h}px`;
          cv.width = Math.round(w * dpr);
          cv.height = Math.round(h * dpr);
        }
        cv.style.display = 'block';
        const g = cv.getContext('2d');
        if (!g) return;
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        this._draw(g, w, h, k, now, pts, fresh, side);
      }

      _draw(g, w, h, k, now, pts, fresh, side) {
        const c = this.c;
        const mid = h / 2;
        const ppc = (h / 2 - 3) / RANGE; // pixels per cent
        const yOf = (cents) => mid - Math.max(-RANGE, Math.min(RANGE, cents)) * ppc;
        g.clearRect(0, 0, w, h);
        // The plate with warm acoustic studio vignette.
        if (typeof g.createLinearGradient === 'function') {
          const plateG = g.createLinearGradient(0, 0, 0, h);
          plateG.addColorStop(0, 'rgba(26, 16, 26, 0.92)');
          plateG.addColorStop(0.5, 'rgba(18, 12, 22, 0.88)');
          plateG.addColorStop(1, 'rgba(26, 16, 26, 0.92)');
          g.fillStyle = plateG;
        } else {
          g.fillStyle = 'rgba(22, 14, 18, 0.84)';
        }
        rr(g, 0.5, 0.5, w - 1, h - 1, 8 * k);
        g.fill();
        g.strokeStyle = 'rgba(245, 236, 223, 0.32)';
        g.lineWidth = 1;
        g.stroke();
        // The corridors, to scale: close (+-60) and a bit off (+-100) behind, spot on (+-30) in front.
        g.save();
        rr(g, 1, 1, w - 2, h - 2, 7 * k);
        g.clip();
        const band = (cents, color, alpha) => {
          g.globalAlpha = alpha;
          g.fillStyle = color;
          g.fillRect(0, yOf(cents), w, yOf(-cents) - yOf(cents));
        };
        band(100, c.off, 0.1);
        band(60, c.near, 0.16);
        band(30, c.tune, 0.32);
        g.globalAlpha = 0.9;
        g.strokeStyle = c.tune;
        g.lineWidth = 1;
        for (const e of [30, -30]) {
          g.beginPath();
          g.moveTo(0, Math.round(yOf(e)) + 0.5);
          g.lineTo(w, Math.round(yOf(e)) + 0.5);
          g.stroke();
        }
        // The note itself: the middle line.
        g.globalAlpha = 0.85;
        g.strokeStyle = '#fff6e6';
        g.setLineDash([4, 3]);
        g.beginPath();
        g.moveTo(0, Math.round(mid) + 0.5);
        g.lineTo(w, Math.round(mid) + 0.5);
        g.stroke();
        g.setLineDash([]);
        g.globalAlpha = 1;
        // Your pitch through the last second, newest at the edge nearest the music.
        const xOf = (t) => {
          const f = (now - t) / SPAN; // 0 = now, 1 = oldest
          const x = 8 + f * (w - 16);
          return side === 'left' ? w - x : x;
        };
        const scaleK = Math.min(1.3, k);
        g.lineCap = 'round';
        g.lineJoin = 'round';
        let prev = null;
        for (const p of pts) {
          if (p.cents === null) {
            prev = null;
            continue;
          }
          const x = xOf(p.t);
          const y = yOf(p.cents);
          if (prev && Math.abs(x - prev.x) < w * 0.25 && joins(prev.cents / 100, p.cents / 100)) {
            const ageFade = 0.35 + 0.65 * (1 - (now - p.t) / SPAN);
            const segColor = this.c[levelFor(p.cents)];
            // Soft outer neon ribbon halo
            g.globalAlpha = ageFade * 0.32;
            g.strokeStyle = segColor;
            g.lineWidth = 5.2 * scaleK;
            g.beginPath();
            g.moveTo(prev.x, prev.y);
            g.lineTo(x, y);
            g.stroke();
            // Crisp glowing inner pitch filament
            g.globalAlpha = ageFade;
            g.lineWidth = 2.4 * scaleK;
            g.beginPath();
            g.moveTo(prev.x, prev.y);
            g.lineTo(x, y);
            g.stroke();
          }
          prev = { x, y, cents: p.cents };
        }
        g.globalAlpha = 1;
        // The voice now: luminous beacon dot where the trail ends, coloured by band.
        const level = levelFor(fresh.cents);
        const fx = xOf(fresh.t), fy = yOf(fresh.cents);
        g.save();
        g.globalAlpha = 0.35;
        g.fillStyle = this.c[level];
        g.beginPath();
        g.arc(fx, fy, 7.5 * scaleK, 0, Math.PI * 2);
        g.fill();
        g.globalAlpha = 1;
        g.shadowColor = this.c[level];
        g.shadowBlur = 8;
        g.beginPath();
        g.arc(fx, fy, 4.2 * scaleK, 0, Math.PI * 2);
        g.fill();
        g.shadowBlur = 0;
        g.strokeStyle = '#fff6e6';
        g.lineWidth = 1.2;
        g.stroke();
        g.restore();
        g.restore();
        // What a listener hears (the middle through the vibrato), as a number.
        const centre = this.trace.centre(0.4);
        if (centre !== null) {
          const n = Math.abs(Math.round(centre));
          const tag = n === 0 ? '0¢' : `${centre > 0 ? '♯' : '♭'}${n}¢`;
          g.font = `700 ${Math.round(10 * Math.min(1.3, k))}px system-ui, sans-serif`;
          g.textBaseline = 'top';
          g.fillStyle = this.c[levelFor(centre)];
          g.textAlign = side === 'left' ? 'left' : 'right';
          g.fillText(tag, side === 'left' ? 6 : w - 6, 4);
          g.textAlign = 'left';
        }
        // A pointer from the strip to the notehead.
        g.fillStyle = '#fff6e6';
        g.globalAlpha = 0.9;
        g.beginPath();
        if (side === 'left') {
          g.moveTo(w - 1, mid - 4);
          g.lineTo(w - 1, mid + 4);
          g.lineTo(w - 6, mid);
        } else {
          g.moveTo(1, mid - 4);
          g.lineTo(1, mid + 4);
          g.lineTo(6, mid);
        }
        g.closePath();
        g.fill();
        g.globalAlpha = 1;
      }
    }

    function rr(g, x, y, w, h, r) {
      g.beginPath();
      g.moveTo(x + r, y);
      g.arcTo(x + w, y, x + w, y + h, r);
      g.arcTo(x + w, y + h, x, y + h, r);
      g.arcTo(x, y + h, x, y, r);
      g.arcTo(x, y, x + w, y, r);
      g.closePath();
    }

    return { PitchScope };
  })();
  var mod_warmups = (function () {
    // Warm-up patterns and the plan for playing one through a singer's range.
    // notes: [semitones above the round's starting note, beats, sounding fraction (1 = legato, 0.4 = staccato)]
    // A starter set of standard exercises; a teacher can swap in their own.

    const WARMUPS = [
      {
        id: 'lip-trill',
        name: 'Lip trills on five notes',
        sound: 'a lip trill (“brrr”), or a hum (“mm”)',
        how: 'Keep your lips loose and let the air do the work. If lip trills are tricky, rest a finger on each cheek, or hum instead.',
        why: 'Gets breath and voice working together with almost no effort: the gentlest way to start.',
        bpm: 132,
        notes: [[0, 0.5], [2, 0.5], [4, 0.5], [5, 0.5], [7, 0.5], [5, 0.5], [4, 0.5], [2, 0.5], [0, 1.5]],
      },
      {
        id: 'siren',
        name: 'Sirens',
        sound: '“woo” or “ng” (as at the end of “sing”)',
        how: 'Slide smoothly from the low note up to the high one and back, like a siren, with no bumps or breaks. Stay light at the top.',
        why: 'Stretches the voice gently across its range and smooths the shift between low and high.',
        bpm: 72,
        notes: [[0, 1], [12, 1], [0, 2]],
      },
      {
        id: 'vowels',
        name: 'Five-note scale on the vowels',
        sound: '“mee-meh-mah-moh-moo”, one vowel per note',
        how: 'Keep the same open, relaxed space in your mouth as the vowels change, and let the “m” buzz forward on your lips.',
        why: 'Evens out your vowels and keeps the tone consistent from note to note.',
        bpm: 120,
        notes: [[0, 0.5], [2, 0.5], [4, 0.5], [5, 0.5], [7, 0.5], [5, 0.5], [4, 0.5], [2, 0.5], [0, 1.5]],
      },
      {
        id: 'arpeggio',
        name: 'Arpeggio on “ah”',
        sound: '“ah” (or “yah” to keep it light)',
        how: 'Sing up the chord and back down in one breath. Let the top note float rather than pushing up to it.',
        why: 'Builds flexibility and an easy connection between the middle and top of your voice.',
        bpm: 112,
        notes: [[0, 0.5], [4, 0.5], [7, 0.5], [12, 1], [7, 0.5], [4, 0.5], [0, 1.5]],
      },
      {
        id: 'staccato',
        name: 'Staccato “ha” arpeggio',
        sound: '“ha” on every note, short and bouncy',
        how: 'Each note is a tiny, light laugh from the belly. Let your stomach muscles bounce; keep your throat relaxed.',
        why: 'Wakes up breath support and clean, precise onsets without strain.',
        bpm: 112,
        notes: [[0, 0.5, 0.4], [4, 0.5, 0.4], [7, 0.5, 0.4], [4, 0.5, 0.4], [0, 1, 0.4]],
      },
      {
        id: 'octave',
        name: 'Octave slides on “yah”',
        sound: '“yah”',
        how: 'Leap to the top note and slide back down through every note in between. Aim for one smooth, connected sound.',
        why: 'Practices big leaps while keeping the voice connected through the middle.',
        bpm: 84,
        notes: [[0, 1], [12, 1], [0, 2]],
      },
      {
        id: 'descending',
        name: 'Bright descending scale on “nyah”',
        sound: '“nyah”, bright and a little silly',
        how: 'Start at the top and come down five notes, keeping the bright “ny” buzz as you go lower.',
        why: 'Encourages forward, ringing resonance and carries an easy top down into the lower voice.',
        bpm: 120,
        notes: [[7, 0.5], [5, 0.5], [4, 0.5], [2, 0.5], [0, 1.5]],
      },
      {
        id: 'nine-note',
        name: 'Nine-note scale (agility)',
        sound: '“ah”, or “oo” for a softer tone',
        how: 'Up nine notes and back in one breath. Keep it light and even; slow the speed down until it feels easy.',
        why: 'Builds agility and breath management for longer runs and phrases.',
        bpm: 108,
        notes: [[0, 0.5], [2, 0.5], [4, 0.5], [5, 0.5], [7, 0.5], [9, 0.5], [11, 0.5], [12, 0.5], [14, 0.5], [12, 0.5], [11, 0.5], [9, 0.5], [7, 0.5], [5, 0.5], [4, 0.5], [2, 0.5], [0, 1.5]],
      },
      {
        id: 'messa',
        name: 'Messa di voce (swell)',
        sound: '“ah” or “oo” on one long note',
        how: 'Start very soft, swell gradually to a full sound, then fade back to soft, all on one steady breath.',
        why: 'Develops breath control and the ability to change volume without the pitch or tone wobbling.',
        bpm: 72,
        notes: [[0, 8]],
      },
    ];

    /**
     * The full sequence for one warm-up: a chord in each new key, then the pattern, moving up (and/or
     * down) a half step per round, staying inside [low, high] (MIDI).
     * @returns {{ events: {kind:'chord'|'note', t:number, dur:number, midi?:number, midis?:number[], index?:number}[], rounds:number[], total:number }}
     */
    function planWarmup(w, { low, high, bpm, dir = 'updown', floor, ceil }) {
      const beat = 60 / bpm;
      const top = Math.max(...w.notes.map((n) => n[0]));
      const bottom = Math.min(...w.notes.map((n) => n[0]));
      // floor / ceil (MIDI): the lowest and highest notes to be SUNG, chosen by hand (a teacher keeping a young voice
      // in a safe range). Otherwise the rounds stay a half step inside [low, high].
      const first = Number.isFinite(floor) ? floor - bottom : low + 1;
      const last = Math.max(first, (Number.isFinite(ceil) ? ceil : high - 1) - top);
      const upRounds = [];
      for (let r = first; r <= last; r++) upRounds.push(r);
      const rounds = dir === 'up' ? upRounds : dir === 'down' ? [...upRounds].reverse() : upRounds.concat(upRounds.slice(0, -1).reverse());
      const events = [];
      let t = 0;
      for (const root of rounds) {
        // The key's chord, low in the piano, so the singer hears where the round starts.
        events.push({ kind: 'chord', t, dur: beat * 0.9, midis: [root - 12, root - 5, root, root + 4].filter((m) => m >= 33) });
        t += beat * 1.5;
        w.notes.forEach(([semi, beats, sounding = 0.95], index) => {
          events.push({ kind: 'note', t, dur: beat * beats * sounding, midi: root + semi, index });
          t += beat * beats;
        });
        t += beat; // a breath before the next round
      }
      return { events, rounds, total: t };
    }

    return { WARMUPS, planWarmup };
  })();
  var mod_song_packs = (function () {
    // Reads songs from the packs that scripts/build-song-packs.cjs writes: one index (songs.json) says which pack
    // holds each song and where; a pack is a few dozen .mxl files laid end to end. Framework-free, so it can be
    // ported into AlloFlow (Singing Lab / Music Lab) next to ScorePlayer.
    //
    //   const lib = createSongPacks({ baseUrl: 'https://alloflow-cdn.pages.dev/song_library/' });
    //   const index = await lib.load();               // { songs: [{ id, title, cid, lang, lo, hi, ... }], composers, ... }
    //   const mxl = await lib.get(index.songs[0].id); // ArrayBuffer of that song's .mxl
    //
    // Why the checks: on alloflow-cdn.pages.dev a path that does not exist answers 200 with the app's HTML page, and a
    // Canvas-hosted tool cannot tell that from a song. So every response is checked for content type, exact length
    // and (where the browser has crypto.subtle) the SHA-256 the index promises, and failures say which check failed.
    // Errors carry a `code`: HTTP, BAD_TYPE, BAD_INDEX, SIZE, HASH, UNKNOWN_SONG.

    const fail = (code, message) => Object.assign(new Error(message), { code });
    const HEX = Array.from({ length: 256 }, (_, i) => i.toString(16).padStart(2, '0'));
    const toHex = (buf) => {
      const b = new Uint8Array(buf);
      let s = '';
      for (let i = 0; i < b.length; i++) s += HEX[b[i]];
      return s;
    };

    /**
     * @param {object} o
     * @param {string} o.baseUrl        folder holding songs.json and the packs (trailing slash optional)
     * @param {typeof fetch} [o.fetchFn] defaults to the global fetch
     * @param {boolean} [o.verify]       check each pack's SHA-256 (default true when crypto.subtle exists)
     * @param {number} [o.retries]       extra attempts after a network error or HTTP error (default 1)
     * @param {number} [o.keepPacks]     decoded packs to keep in memory (default 4, each about 640 KB)
     */
    function createSongPacks({ baseUrl, fetchFn, verify, retries = 1, keepPacks = 4, timeoutMs = 20000 } = {}) {
      if (!baseUrl) throw new Error('createSongPacks needs a baseUrl');
      const base = new URL(baseUrl.endsWith('/') ? baseUrl : baseUrl + '/', globalThis.location ? globalThis.location.href : undefined).href;
      const doFetch = fetchFn || ((...a) => globalThis.fetch(...a));
      const subtle = globalThis.crypto && globalThis.crypto.subtle;
      const checkHash = verify === undefined ? !!subtle : !!verify && !!subtle;
      const reqTimeoutMs = Number.isFinite(Number(timeoutMs)) && Number(timeoutMs) > 0 ? Number(timeoutMs) : 20000;

      let indexPromise = null;
      let byId = null;
      const packs = new Map(); // file -> Promise<ArrayBuffer>, in recently-used order

      async function getBuffer(name, wantType) {
        let lastErr;
        for (let attempt = 0; attempt <= retries; attempt++) {
          const ac = typeof AbortController === 'function' ? new AbortController() : null;
          const tid = ac ? setTimeout(() => { try { ac.abort(); } catch {} }, reqTimeoutMs) : null;
          try {
            const res = ac ? await doFetch(base + name, { signal: ac.signal }) : await doFetch(base + name);
            if (!res.ok) throw fail('HTTP', `${name}: HTTP ${res.status}`);
            const type = (res.headers && res.headers.get && res.headers.get('content-type')) || '';
            // A missing path on the CDN is the app's HTML page with a 200; never mistake it for data.
            if (/text\/html/i.test(type)) throw fail('BAD_TYPE', `${name}: got a web page (${type}), not ${wantType}; is the file deployed?`);
            return await res.arrayBuffer();
          } catch (e) {
            lastErr = e;
            if (e && e.code === 'BAD_TYPE') break; // retrying a page that is not there will not help
          } finally {
            if (tid) clearTimeout(tid);
          }
        }
        throw lastErr;
      }

      function load() {
        if (!indexPromise) {
          indexPromise = (async () => {
            const buf = await getBuffer('songs.json', 'the song index');
            let idx;
            try { idx = JSON.parse(new TextDecoder().decode(buf), (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v); } catch { throw fail('BAD_INDEX', 'songs.json is not valid JSON'); }
            if (!idx || idx.v !== 1 || !Array.isArray(idx.packs) || !Array.isArray(idx.songs)) throw fail('BAD_INDEX', 'songs.json has an unexpected shape');
            byId = new Map(idx.songs.map((s) => [s.id, s]));
            return idx;
          })();
          indexPromise.catch(() => { indexPromise = null; }); // a failed load can be tried again
        }
        return indexPromise;
      }

      function pack(index, p) {
        const meta = index.packs[p];
        let got = packs.get(meta.f);
        if (got) { packs.delete(meta.f); packs.set(meta.f, got); return got; } // most recently used last
        got = (async () => {
          const buf = await getBuffer(meta.f, 'a song pack');
          if (buf.byteLength !== meta.bytes) throw fail('SIZE', `${meta.f}: ${buf.byteLength} bytes, expected ${meta.bytes} (cut off or changed)`);
          if (checkHash && toHex(await subtle.digest('SHA-256', buf)) !== meta.sha256) throw fail('HASH', `${meta.f}: contents do not match the index (stale or corrupted copy)`);
          return buf;
        })();
        packs.set(meta.f, got);
        got.catch(() => { if (packs.get(meta.f) === got) packs.delete(meta.f); });
        while (packs.size > Math.max(1, keepPacks)) packs.delete(packs.keys().next().value);
        return got;
      }

      return {
        load,
        /** Whether the loaded index has this song (call load() first). */
        has: (id) => !!byId && byId.has(id),
        /** The song's index entry (title, composer id, range, ...), or undefined. */
        meta: (id) => (byId ? byId.get(id) : undefined),
        /** The song's .mxl bytes as a fresh ArrayBuffer. */
        async get(id) {
          const index = await load();
          const s = byId.get(id);
          if (!s) throw fail('UNKNOWN_SONG', `no song "${id}" in the library`);
          const buf = await pack(index, s.p);
          return buf.slice(s.o, s.o + s.n);
        },
        /** One of the extra data files ('lyrics' or 'melodies') as parsed JSON, checked like a pack. */
        async extra(key) {
          const index = await load();
          const x = index.extras && index.extras[key];
          if (!x) throw fail('UNKNOWN_SONG', `no "${key}" file in this library`);
          const buf = await getBuffer(x.f, 'a data file');
          if (buf.byteLength !== x.bytes) throw fail('SIZE', `${x.f}: ${buf.byteLength} bytes, expected ${x.bytes}`);
          if (checkHash && toHex(await subtle.digest('SHA-256', buf)) !== x.sha256) throw fail('HASH', `${x.f}: contents do not match the index`);
          return JSON.parse(new TextDecoder().decode(buf), (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v);
        },
        /** Pack files currently held in memory (for tests). */
        cachedPacks: () => [...packs.keys()],
      };
    }

    return { createSongPacks };
  })();
  var mod_library = (function () {
    // Song-library helpers shared by the library pages (build time) and the filter script (browser).

    const VOICE_LABELS = {
      soprano: 'Soprano',
      mezzo: 'Mezzo-soprano',
      alto: 'Alto',
      tenor: 'Tenor',
      baritone: 'Baritone',
      bass: 'Bass',
    };

    // Typical written ranges (MIDI) a student of each voice can sing a song in, a little wider than
    // the trainers' comfortable practice ranges. Men usually sing treble-written songs an octave down.
    const RANGES = {
      soprano: [60, 81],
      mezzo: [57, 78],
      alto: [53, 74],
      tenor: [48, 69],
      baritone: [43, 65],
      bass: [40, 62],
    };
    const MEN = new Set(['tenor', 'baritone', 'bass']);

    /** Does a melody (lowest/highest MIDI as written) fit this voice without transposing? */
    function fitsVoice(voice, lo, hi) {
      const r = RANGES[voice];
      if (!r || lo == null || hi == null) return false;
      if (lo >= r[0] && hi <= r[1]) return true;
      return MEN.has(voice) && lo - 12 >= r[0] && hi - 12 <= r[1];
    }

    function voiceFits(lo, hi) {
      return Object.keys(RANGES).filter((v) => fitsVoice(v, lo, hi));
    }

    return { VOICE_LABELS, fitsVoice, voiceFits };
  })();
  var mod_voice_profile = (function () {
    // One voice profile for every activity. A voice type (soprano ... bass) gives a comfortable practice range; a range the
    // singer measured (the Vocal Range tool) can refine it. Every activity asks the profile for its pitches, so a melody, an
    // interval or a warm-up never starts outside what this singer can comfortably sing, unless they change the settings.
    // Framework-free; the profile can be handed straight to the melody generator (it has low, high and clef).
    //
    //   const profile = makeProfile({ type: 'tenor', source: 'measured' }, { low: 47, high: 70 });
    //   generateMelody({ seed, level, voice: profile });
    //   suggestFit(60, 79, profile);   // { key: 0, octave: -1, ... }: a treble-clef song, an octave down

    var VOICE_TYPES = mod_common.VOICE_TYPES;
    const VOICE_KEYS = Object.keys(VOICE_TYPES);
    const MIN_SPAN = 12; // an octave: a narrower measured range is not usable
    const PULL_IN = 3; // a measured range's extremes are not where a song should live: pull in a minor third each end
    const MIN_COMFORT = 9; // never pull a measured range in below this many semitones

    const usable = (m) => !!m && Number.isFinite(m.low) && Number.isFinite(m.high) && m.high - m.low >= MIN_SPAN;

    /**
     * Settings as stored { type, source: 'type' | 'measured', measured?: { low, high }, fit?: boolean } plus an optional measured
     * range from elsewhere -> what activities use. Never throws; anything unknown falls back to a mezzo-soprano's own range.
     * @returns {{ type, label, clef, low, high, stretchLow, stretchHigh, measured, source, fit }}
     */
    function makeProfile(raw, measuredRange) {
      const r = raw && typeof raw === 'object' ? raw : {};
      const type = VOICE_TYPES[r.type] ? r.type : 'mezzo';
      const base = VOICE_TYPES[type];
      const given = usable(measuredRange) ? measuredRange : usable(r.measured) ? r.measured : null;
      const measured = given ? { low: Math.round(given.low), high: Math.round(given.high) } : null;
      const useMeasured = r.source === 'measured' && !!measured;
      let low = base.low;
      let high = base.high;
      let stretchLow = base.low - PULL_IN;
      let stretchHigh = base.high + PULL_IN;
      if (useMeasured) {
        low = measured.low + PULL_IN;
        high = measured.high - PULL_IN;
        if (high - low < MIN_COMFORT) { low = measured.low; high = measured.high; }
        stretchLow = measured.low;
        stretchHigh = measured.high;
      }
      return { type, label: base.label, clef: base.clef, low, high, stretchLow, stretchHigh, measured, source: useMeasured ? 'measured' : 'type', fit: r.fit !== false };
    }

    /** The voice type a measured range suggests: the type whose comfortable range is centred nearest the middle of it. */
    function suggestVoiceType(low, high) {
      if (!Number.isFinite(low) || !Number.isFinite(high)) return 'mezzo';
      const mid = (low + high) / 2;
      let best = 'mezzo';
      let bestGap = Infinity;
      for (const k of VOICE_KEYS) {
        const gap = Math.abs((VOICE_TYPES[k].low + VOICE_TYPES[k].high) / 2 - mid);
        if (gap < bestGap) { best = k; bestGap = gap; }
      }
      return best;
    }

    /**
     * A pitch window [min, max] (MIDI) for an exercise written for a typical range, fitted into the profile's comfortable range:
     * unchanged when it already fits, trimmed to the overlap when that is still a useful size, otherwise the same size moved to
     * the nearest place inside the voice (a bass given a treble exercise gets the same notes an octave-ish down). A window wider
     * than the whole range becomes the whole range. Never throws.
     * @returns {{ min: number, max: number }}
     */
    function fitWindow(min, max, profile) {
      const lo = profile.low;
      const hi = profile.high;
      if (!Number.isFinite(min) || !Number.isFinite(max) || max <= min) return { min: lo, max: hi };
      const span = max - min;
      if (hi - lo <= span) return { min: lo, max: hi };
      const a = Math.max(min, lo);
      const b = Math.min(max, hi);
      if (b - a >= Math.min(span, 9)) return { min: a, max: b };
      const start = Math.min(Math.max(min, lo), hi - span);
      return { min: start, max: start + span };
    }

    /**
     * The key change (semitones) and octave that put a melody (lowest and highest MIDI as written) inside the profile's comfort
     * range, changing as little as possible: nothing if it already fits, then key, then octave. When no change fits (a melody
     * wider than the range) it is the placement with the least stretch beyond the range, and `fits` is false.
     * @returns {{ key, octave, lo, hi, overshoot, fits, changed }}  lo/hi: the melody as sung after the change
     */
    function suggestFit(lo, hi, profile, { maxKey = 6 } = {}) {
      const asWritten = { key: 0, octave: 0, lo, hi, overshoot: 0, fits: true, changed: false };
      if (!Number.isFinite(lo) || !Number.isFinite(hi) || !profile) return asWritten;
      let best = null;
      for (const octave of [0, -1, 1]) {
        for (let key = -maxKey; key <= maxKey; key++) {
          const slo = lo + key + 12 * octave;
          const shi = hi + key + 12 * octave;
          const overshoot = Math.max(0, profile.low - slo) + Math.max(0, shi - profile.high);
          const effort = Math.abs(key) + 5 * Math.abs(octave); // a key change up to a fifth is gentler than leaving the written octave
          if (!best || overshoot < best.overshoot || (overshoot === best.overshoot && effort < best.effort)) best = { key, octave, lo: slo, hi: shi, overshoot, effort };
        }
      }
      return { key: best.key, octave: best.octave, lo: best.lo, hi: best.hi, overshoot: best.overshoot, fits: best.overshoot === 0, changed: best.key !== 0 || best.octave !== 0 };
    }

    return { VOICE_KEYS, makeProfile, suggestVoiceType, fitWindow, suggestFit };
  })();
  var mod_phrases = (function () {
    // Sung phrases of a score, for "echo" practice (hear a phrase, then sing it back). Framework-free.
    //
    //   findPhrases(player.timeline) -> [{ startIdx, endIdx, start, end }]
    //
    // startIdx/endIdx are performed-measure indexes (timeline.measures: repeats and verses included), so a phrase can be
    // looped with the player's loop machinery; start/end are its first and last sung moments (score seconds).
    // A phrase ends at a rest in the melody (a breath of at least ~half a beat); one longer than `maxBars` measures is
    // split after its longest note (where a singer would breathe), and a phrase of a single short note joins the next.

    function findPhrases({ events, measures, firstBeat }, { maxBars = 4 } = {}) {
      const beat = firstBeat || 0.5;
      // The melody, one note per moment (a sung chord counts once).
      const notes = [];
      for (const e of events) {
        if (e.part !== 'voice') continue;
        const last = notes[notes.length - 1];
        if (last && Math.abs(last.sec - e.sec) < 1e-6) {
          last.dur = Math.max(last.dur, e.dur);
          continue;
        }
        notes.push({ sec: e.sec, dur: e.dur });
      }
      if (!notes.length || !measures?.length) return [];
      const measureAt = (sec) => {
        let lo = 0;
        let hi = measures.length - 1;
        while (lo < hi) {
          const mid = (lo + hi + 1) >> 1;
          if (measures[mid].start <= sec + 1e-6) lo = mid;
          else hi = mid - 1;
        }
        return lo;
      };
      // Split at rests.
      let groups = [];
      let cur = [notes[0]];
      for (let i = 1; i < notes.length; i++) {
        const prev = notes[i - 1];
        const gap = notes[i].sec - (prev.sec + prev.dur);
        if (gap >= 0.45 * beat - 1e-6) {
          groups.push(cur);
          cur = [];
        }
        cur.push(notes[i]);
      }
      groups.push(cur);
      // Too long to echo in one breath of memory: split after the longest note (not the last), until short enough.
      const bars = (g) => measureAt(g[g.length - 1].sec + g[g.length - 1].dur - 1e-3) - measureAt(g[0].sec) + 1;
      const split = (g) => {
        if (g.length < 4 || bars(g) <= maxBars) return [g];
        let k = 1;
        let best = -1;
        // Prefer a split near the middle: weigh each note's length by how central its end is.
        for (let i = 1; i < g.length - 2; i++) {
          const centre = 1 - Math.abs(i / (g.length - 1) - 0.5);
          const w = g[i].dur * (0.5 + centre);
          if (w > best) {
            best = w;
            k = i;
          }
        }
        return [...split(g.slice(0, k + 1)), ...split(g.slice(k + 1))];
      };
      groups = groups.flatMap(split);
      // A lone short note (a pickup sung on its own) joins the phrase after it.
      for (let i = 0; i < groups.length - 1; i++) {
        if (groups[i].length === 1 && groups[i][0].dur < 1.5 * beat) {
          groups[i + 1] = [...groups[i], ...groups[i + 1]];
          groups.splice(i, 1);
          i--;
        }
      }
      return groups.map((g) => {
        const last = g[g.length - 1];
        return { startIdx: measureAt(g[0].sec), endIdx: measureAt(last.sec + last.dur - 1e-3), start: g[0].sec, end: last.sec + last.dur };
      });
    }

    return { findPhrases };
  })();
  var mod_take_recorder = (function () {
    // Records a microphone on an AudioContext's own clock, so a take can be lined up with music scheduled on that clock
    // exactly (MediaRecorder's "start" event came ~0.2 s after capture began, with no way to measure the gap).
    // Framework-free; needs AudioWorklet.
    //
    //   const rec = new TakeRecorder(player.ctx);
    //   await rec.start(micStream);          // capturing; rec.t0 = context time of the first sample (once it arrives)
    //   const { buffer, t0 } = rec.stop();   // a mono AudioBuffer of everything since the first sample

    const WORKLET = `
    class RpTake extends AudioWorkletProcessor {
      constructor() { super(); this.buf = new Float32Array(2048); this.n = 0; this.t = 0; }
      process(inputs) {
        const ch = inputs[0] && inputs[0][0];
        if (ch) {
          if (this.n === 0) this.t = currentTime;
          this.buf.set(ch, this.n);
          this.n += ch.length;
          if (this.n + 128 > this.buf.length) {
            this.port.postMessage({ t: this.t, data: this.buf.slice(0, this.n) });
            this.n = 0;
          }
        }
        return true;
      }
    }
    registerProcessor('rp-take', RpTake);`;

    const loaded = new WeakSet();

    const canRecordTakes = () => typeof AudioWorkletNode !== 'undefined';

    class TakeRecorder {
      constructor(ctx) {
        this.ctx = ctx;
        this.chunks = [];
        this.t0 = null;
        this.onChunk = null; // (contextTime) => void, after each chunk: e.g. stop when the music jumps
      }

      async start(stream) {
        const ctx = this.ctx;
        if (!loaded.has(ctx)) {
          const url = URL.createObjectURL(new Blob([WORKLET], { type: 'text/javascript' }));
          try {
            await ctx.audioWorklet.addModule(url);
          } finally {
            URL.revokeObjectURL(url);
          }
          loaded.add(ctx);
        }
        this.src = ctx.createMediaStreamSource(stream);
        this.node = new AudioWorkletNode(ctx, 'rp-take', { numberOfInputs: 1, numberOfOutputs: 1, channelCount: 1, channelCountMode: 'explicit' });
        // A silent path to the speakers keeps the node running in every browser.
        this.mute = ctx.createGain();
        this.mute.gain.value = 0;
        this.node.port.onmessage = (e) => {
          if (!this.node) return;
          if (this.t0 === null) this.t0 = e.data.t;
          this.chunks.push(e.data.data);
          this.onChunk?.(e.data.t);
        };
        this.src.connect(this.node).connect(this.mute).connect(ctx.destination);
      }

      get seconds() {
        return this.chunks.reduce((s, c) => s + c.length, 0) / this.ctx.sampleRate;
      }

      stop() {
        if (this.node) {
          this.node.port.onmessage = null;
          this.src.disconnect();
          this.node.disconnect();
          this.mute.disconnect();
          this.node = null;
        }
        const n = this.chunks.reduce((s, c) => s + c.length, 0);
        if (!n || this.t0 === null) return null;
        const buffer = this.ctx.createBuffer(1, n, this.ctx.sampleRate);
        const out = buffer.getChannelData(0);
        let at = 0;
        for (const c of this.chunks) {
          out.set(c, at);
          at += c.length;
        }
        this.chunks = [];
        return { buffer, t0: this.t0 };
      }
    }

    /** A mono 16-bit WAV file of an AudioBuffer (to save a take). */
    function wavBlob(buffer) {
      const x = buffer.getChannelData(0);
      const sr = buffer.sampleRate;
      const data = new DataView(new ArrayBuffer(44 + x.length * 2));
      const str = (o, s) => [...s].forEach((c, i) => data.setUint8(o + i, c.charCodeAt(0)));
      str(0, 'RIFF');
      data.setUint32(4, 36 + x.length * 2, true);
      str(8, 'WAVE');
      str(12, 'fmt ');
      data.setUint32(16, 16, true);
      data.setUint16(20, 1, true);
      data.setUint16(22, 1, true);
      data.setUint32(24, sr, true);
      data.setUint32(28, sr * 2, true);
      data.setUint16(32, 2, true);
      data.setUint16(34, 16, true);
      str(36, 'data');
      data.setUint32(40, x.length * 2, true);
      for (let i = 0; i < x.length; i++) data.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x[i])) * 0x7fff, true);
      return new Blob([data], { type: 'audio/wav' });
    }

    return { canRecordTakes, TakeRecorder, wavBlob };
  })();
  var mod_find_note = (function () {
    // "Find a note": a small keyboard that drops down from the practice player (framework-free).
    // It spans the melody's range (in the current key and octave, at least two octaves), marks the starting note,
    // shades the notes the song uses, and lights the melody note while the music plays. Keys sound while held;
    // sliding across them plays each one.
    //
    //   const fn = new FindNote(panelEl, { player, tones, sound: () => 'piano' });
    //   fn.open(); fn.close();
    var playSound = mod_score_player.playSound;
    const NAMES = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
    const SPOKEN = ['C', 'C sharp', 'D', 'E flat', 'E', 'F', 'F sharp', 'G', 'A flat', 'A', 'B flat', 'B'];
    const BLACK = [1, 3, 6, 8, 10];
    const nameOf = (m) => `${NAMES[m % 12]}${Math.floor(m / 12) - 1}`;
    const spokenOf = (m) => `${SPOKEN[m % 12]} ${Math.floor(m / 12) - 1}`;

    /** The keys to show for a melody: whole octaves from the C below its lowest note, 2 to 4 octaves. */
    function keyRange(midis) {
      if (!midis.length) return { lo: 48, hi: 83 };
      let lo = Math.floor(Math.min(...midis) / 12) * 12;
      let hi = Math.ceil((Math.max(...midis) + 1) / 12) * 12 - 1;
      while (hi - lo + 1 < 24) {
        // Grow toward the side with less room around the melody.
        if (Math.min(...midis) - lo <= hi - Math.max(...midis)) lo -= 12;
        else hi += 12;
      }
      if (hi - lo + 1 > 48) hi = lo + 47;
      return { lo: Math.max(21, lo), hi: Math.min(108, hi) };
    }

    class FindNote {
      constructor(panel, { player, tones, sound = () => 'piano' }) {
        this.panel = panel;
        this.player = player;
        this.tones = tones;
        this.sound = sound;
        this.keysEl = panel.querySelector('[data-mp-keys]');
        this.scroll = panel.querySelector('[data-mp-scroll]');
        this.nowEl = panel.querySelector('[data-mp-now]');
        this.keyEls = new Map();
        this.voices = new Map(); // midi -> { g, nodes, by: Set }
        this.pointers = new Map(); // pointerId -> midi
        this.pressed = new Set(); // "midi|who" still held (a quick tap can let go before the audio is ready)
        this.sig = '';
        this.lit = null;
        this.raf = 0;
        this._bind();
      }

      get isOpen() {
        return !this.panel.hidden;
      }

      open() {
        this.panel.hidden = false;
        this.tones.ready().catch(() => {}); // start the audio now (a tap), so the first key sounds at once

        this.refresh(true);
        const loop = () => {
          this.raf = requestAnimationFrame(loop);
          this._follow();
        };
        cancelAnimationFrame(this.raf);
        loop();
      }

      close() {
        this.panel.hidden = true;
        cancelAnimationFrame(this.raf);
        this.raf = 0;
        for (const m of [...this.voices.keys()]) this._release(m);
        this.pointers.clear();
        this.pressed.clear();
        this._light(null);
      }

      /** Rebuild when the melody moved (key, octave, part); keep the starting note in view. */
      refresh(reveal = false) {
        let notes = [];
        try {
          notes = this.player.voiceNotes().map((n) => n.midi);
        } catch {}
        const { lo, hi } = keyRange(notes);
        const start = notes[0] ?? null;
        const used = new Set(notes);
        const sig = `${lo}|${hi}|${start}|${[...used].sort().join(',')}`;
        if (sig !== this.sig) {
          this.sig = sig;
          this._build(lo, hi, start, used);
          reveal = true;
        }
        if (reveal && start !== null) this._reveal(start, false);
      }

      _build(lo, hi, start, used) {
        const focused = this.keysEl.contains(document.activeElement) ? Number(document.activeElement.dataset.midi) : null;
        this.keysEl.innerHTML = '';
        this.keyEls.clear();
        let white = 0;
        const els = [];
        for (let m = lo; m <= hi; m++) {
          const black = BLACK.includes(m % 12);
          const b = document.createElement('button');
          b.type = 'button';
          b.className = `pk ${black ? 'pk-black' : 'pk-white'}${used.has(m) ? ' mp-used' : ''}${m === start ? ' mp-start' : ''}`;
          b.style.setProperty('--x', String(black ? white - 1 : white));
          b.dataset.midi = String(m);
          b.tabIndex = -1;
          b.setAttribute('aria-label', `${spokenOf(m)}${m === 60 ? ', middle C' : ''}${m === start ? ', the starting note' : used.has(m) ? ', in the song' : ''}`);
          if (!black && (m % 12 === 0 || m === start)) {
            const s = document.createElement('span');
            s.className = `pk-name${m % 12 === 0 ? ' pk-c' : ''}`;
            s.textContent = nameOf(m);
            b.append(s);
          }
          if (!black) white++;
          els.push(b);
          this.keyEls.set(m, b);
        }
        this.keysEl.style.setProperty('--whites', String(white));
        this.keysEl.append(...els);
        const home = this.keyEls.get(focused) || this.keyEls.get(start) || this.keyEls.get(lo);
        home.tabIndex = 0;
        if (focused !== null && this.keyEls.has(focused)) home.focus({ preventScroll: true });
        this.lit = null;
      }

      _reveal(m, smooth = true) {
        const el = this.keyEls.get(m);
        if (!el || this.scroll.scrollWidth <= this.scroll.clientWidth) return;
        const left = el.offsetLeft;
        if (smooth && left > this.scroll.scrollLeft + 24 && left < this.scroll.scrollLeft + this.scroll.clientWidth - 48) return;
        this.scroll.scrollTo({ left: left - this.scroll.clientWidth / 2, behavior: smooth ? 'smooth' : 'instant' });
      }

      // The melody note at the play head lights up; the range follows key/octave/part changes.
      _follow() {
        if (!this.player.timeline) return;
        const m = this.player.currentVoiceMidi();
        if (m !== this.lit) {
          this._light(m);
          if (m !== null) this._reveal(m);
        }
        if (!this.player.playing && performance.now() - (this.checked || 0) > 400) {
          this.checked = performance.now();
          this.refresh();
        }
      }

      _light(m) {
        if (this.lit !== null) this.keyEls.get(this.lit)?.classList.remove('mp-live');
        this.lit = m;
        if (m !== null) this.keyEls.get(m)?.classList.add('mp-live');
      }

      async _on(m, by, vel = 0.8) {
        this.pressed.add(`${m}|${by}`);
        // Show the key at once; the sound follows as soon as the audio is running.
        this.keyEls.get(m)?.classList.add('is-down');
        this.nowEl.textContent = `${nameOf(m)}${m === 60 ? ' · middle C' : ''}`;
        const ctx = await this.tones.ready();
        const v = this.voices.get(m);
        if (v) this._release(m);
        const g = ctx.createGain();
        g.connect(this.tones.out);
        const { nodes, stopAt } = playSound(ctx, g, this.sound(), m, ctx.currentTime + 0.005, 6, (0.35 + 0.65 * vel) * 1.6);
        for (const n of nodes) n.stop(stopAt);
        this.voices.set(m, { g, nodes, by });
        this.keyEls.get(m)?.classList.add('is-down');
        this.nowEl.textContent = `${nameOf(m)}${m === 60 ? ' · middle C' : ''}`;
        if (!this.pressed.has(`${m}|${by}`)) setTimeout(() => this.voices.get(m)?.by === by && this._release(m), 140); // already let go: a short note
      }

      _off(m, by) {
        this.pressed.delete(`${m}|${by}`);
        const v = this.voices.get(m);
        if (!v || v.by !== by) return;
        this._release(m);
      }

      _release(m) {
        const v = this.voices.get(m);
        if (!v) return;
        this.voices.delete(m);
        const t = v.g.context.currentTime;
        v.g.gain.cancelScheduledValues(t);
        v.g.gain.setValueAtTime(v.g.gain.value, t);
        v.g.gain.setTargetAtTime(0, t, 0.12);
        for (const n of v.nodes) {
          try {
            n.stop(t + 0.8);
          } catch {}
        }
        this.keyEls.get(m)?.classList.remove('is-down');
      }

      _bind() {
        const keyAt = (x, y) => {
          const el = document.elementFromPoint(x, y)?.closest?.('[data-midi]');
          return el && this.keysEl.contains(el) ? Number(el.dataset.midi) : null;
        };
        const vel = (e, m) => {
          const r = this.keyEls.get(m).getBoundingClientRect();
          return 0.55 + 0.4 * Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
        };
        this.keysEl.addEventListener('pointerdown', (e) => {
          const m = keyAt(e.clientX, e.clientY);
          if (m === null) return;
          e.preventDefault();
          this.keysEl.setPointerCapture(e.pointerId);
          this.pointers.set(e.pointerId, m);
          this._on(m, `p${e.pointerId}`, vel(e, m));
        });
        this.keysEl.addEventListener('pointermove', (e) => {
          if (!this.pointers.has(e.pointerId)) return;
          const m = keyAt(e.clientX, e.clientY);
          const was = this.pointers.get(e.pointerId);
          if (m === null || m === was) return;
          this._off(was, `p${e.pointerId}`);
          this.pointers.set(e.pointerId, m);
          this._on(m, `p${e.pointerId}`, vel(e, m));
        });
        const up = (e) => {
          const m = this.pointers.get(e.pointerId);
          if (m === undefined) return;
          this.pointers.delete(e.pointerId);
          this._off(m, `p${e.pointerId}`);
        };
        this.keysEl.addEventListener('pointerup', up);
        this.keysEl.addEventListener('pointercancel', up);
        this.keysEl.addEventListener('lostpointercapture', up);

        // Keys: arrows move between keys (not measures), Enter/Space plays, Home/End jump to the ends.
        this.keysEl.addEventListener('keydown', (e) => {
          const el = e.target.closest?.('[data-midi]');
          if (!el) return;
          const m = Number(el.dataset.midi);
          const ms = [...this.keyEls.keys()];
          const go = { ArrowRight: m + 1, ArrowLeft: m - 1, Home: ms[0], End: ms[ms.length - 1] }[e.key];
          if (go !== undefined) {
            e.preventDefault();
            e.stopPropagation();
            const next = this.keyEls.get(go);
            if (!next) return;
            el.tabIndex = -1;
            next.tabIndex = 0;
            next.focus();
            this._reveal(go);
          } else if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            e.stopPropagation();
            if (!e.repeat) this._on(m, 'k');
          }
        });
        this.keysEl.addEventListener('keyup', (e) => {
          const el = e.target.closest?.('[data-midi]');
          if (el && (e.key === 'Enter' || e.key === ' ')) this._off(Number(el.dataset.midi), 'k');
        });
      }
    }

    return { keyRange, FindNote };
  })();
  var mod_midi = (function () {
    // MIDI files -> MusicXML for the practice player (framework-free, AlloFlow-portable).
    //
    //   const midi = parseMidi(bytes);                 // tracks with notes, tempo, time and key signatures, lyrics
    //   const tracks = describeTracks(midi);           // for a "which part do you sing?" menu; tracks[i].melody = best guess
    //   const { xml, notes } = midiToMusicXML(midi, { melody: 2, others: [0, 1], title: 'Song' });
    //
    // Rhythm is rounded to sixteenths (triplets come out as the nearest sixteenths). The sung part is written as one
    // line (the top note where notes overlap); the other tracks keep their chords and inner voices, and a wide
    // keyboard part is split over two staves.
    var LETTERS = mod_transcribe.LETTERS, VALUES = mod_transcribe.VALUES, keyAlter = mod_transcribe.keyAlter, pieces = mod_transcribe.pieces, spell = mod_transcribe.spell, detectKey = mod_transcribe.detectKey, chooseClef = mod_transcribe.chooseClef;
    const VOICE_NAME = /voice|voix|voce|singstimme|stimme|soprano|mezzo|alto|tenor|bariton|bass|sopran|canto|gesang|choir|chor|vocal/i;
    const MELODY_NAME = /melod|lead|vocal|voice|tune|solo|sing|soprano|canto/i;
    const GM_FAMILY = ['Piano', 'Bells', 'Organ', 'Guitar', 'Bass guitar', 'Strings', 'Strings', 'Brass', 'Reeds', 'Flutes', 'Synth', 'Synth', 'Synth', 'Plucked', 'Percussion', 'Effects'];
    const familyOf = (program) => (program >= 52 && program <= 54 ? 'Choir' : GM_FAMILY[(program ?? 0) >> 3]);
    const NOTE_NAMES = CONCERT_NOTE_NAMES;
    const nameOf = (m) => formatUnifiedNoteName(m, 'concert');
    const esc = (s) => String(s).replace(/[<>&"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' })[c]);
    
    const isMidi = (b) => b[0] === 0x4d && b[1] === 0x54 && b[2] === 0x68 && b[3] === 0x64; // "MThd"
    
    function decodeText(bytes) {
      try {
        return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
      } catch {
        return new TextDecoder('windows-1252').decode(bytes);
      }
    }
    
    /**
     * Read a Standard MIDI File. Returns { ppq, tracks: [{ name, channel, program, notes: [{ tick, end, midi, vel }] }],
     * tempos: [{ tick, bpm }], times: [{ tick, num, den }], keys: [{ tick, fifths, minor }], lyrics: [{ tick, text }],
     * karaoke }. A track playing on several channels (type 0 files) becomes one track per channel; drums are left out.
     */
    function parseMidi(input) {
      const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
      if (!isMidi(bytes)) throw new Error('not-midi');
      const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
      const headLen = dv.getUint32(4);
      const count = dv.getUint16(10);
      const division = dv.getUint16(12);
      if (division & 0x8000) throw new Error('smpte'); // timecode-based files (very rare for music)
      const out = { ppq: division || 480, tracks: [], tempos: [], times: [], keys: [], lyrics: [], karaoke: false };
      const texts = [];
      let p = 8 + headLen;
      for (let t = 0; t < count && p + 8 <= bytes.length; ) {
        const id = String.fromCharCode(bytes[p], bytes[p + 1], bytes[p + 2], bytes[p + 3]);
        const len = dv.getUint32(p + 4);
        p += 8;
        const end = Math.min(bytes.length, p + len);
        if (id !== 'MTrk') {
          p = end;
          continue;
        }
        t++;
        const vlq = () => {
          let v = 0;
          let b;
          do {
            b = bytes[p++];
            v = v * 128 + (b & 0x7f);
          } while (b & 0x80 && p < end);
          return v;
        };
        let tick = 0;
        let run = 0;
        let name = '';
        const programs = {};
        const open = new Map(); // channel*128 + note -> [{ tick, vel }]
        const notes = [];
        const close = (key, at) => {
          const list = open.get(key);
          const on = list?.shift();
          if (!on) return;
          if (at > on.tick) notes.push({ tick: on.tick, end: at, midi: key % 128, vel: on.vel, channel: key >> 7 });
        };
        while (p < end) {
          tick += vlq();
          let status = bytes[p];
          if (status & 0x80) {
            p++;
            if (status < 0xf0) run = status;
          } else if (run) status = run; // running status
          else break;
          if (status === 0xff) {
            const type = bytes[p++];
            const l = vlq();
            const d = bytes.subarray(p, p + l);
            p += l;
            if (type === 0x2f) break;
            if (type === 0x03 && !name) name = decodeText(d).trim();
            else if (type === 0x05) out.lyrics.push({ tick, text: decodeText(d) });
            else if (type === 0x01) texts.push({ tick, text: decodeText(d) });
            else if (type === 0x51 && l >= 3) out.tempos.push({ tick, bpm: 60e6 / ((d[0] << 16) | (d[1] << 8) | d[2]) });
            else if (type === 0x58 && l >= 2) out.times.push({ tick, num: d[0], den: 2 ** d[1] });
            else if (type === 0x59 && l >= 2) out.keys.push({ tick, fifths: (d[0] << 24) >> 24, minor: d[1] === 1 });
          } else if (status === 0xf0 || status === 0xf7) {
            p += vlq();
          } else {
            const type = status & 0xf0;
            const ch = status & 0x0f;
            if (p + (type === 0xc0 || type === 0xd0 ? 1 : 2) > end) break; // cut off mid-event
            if (type === 0x90 || type === 0x80) {
              const n = bytes[p++];
              const v = bytes[p++];
              const key = ch * 128 + n;
              if (type === 0x90 && v > 0) {
                if (open.get(key)?.length) close(key, tick); // struck again without letting go
                if (!open.has(key)) open.set(key, []);
                open.get(key).push({ tick, vel: v / 127 });
              } else close(key, tick);
            } else if (type === 0xc0) {
              if (programs[ch] === undefined) programs[ch] = bytes[p];
              p++;
            } else if (type === 0xd0) p++;
            else p += 2; // aftertouch, controllers, pitch bend
          }
        }
        for (const key of open.keys()) while (open.get(key).length) close(key, tick);
        p = end;
        // One track per channel; channel 10 is drums.
        const byCh = new Map();
        for (const n of notes) {
          if (n.channel === 9) continue;
          if (!byCh.has(n.channel)) byCh.set(n.channel, []);
          byCh.get(n.channel).push(n);
        }
        for (const [channel, list] of byCh) {
          list.sort((a, b) => a.tick - b.tick || b.midi - a.midi);
          const program = programs[channel] ?? 0;
          const label = name && byCh.size > 1 ? `${name} (${familyOf(program)})` : name;
          out.tracks.push({ name: label, channel, program, notes: list.map(({ tick, end, midi, vel }) => ({ tick, end, midi, vel })) });
        }
      }
      // Karaoke (.kar) files keep their words in text events: "@" lines are headers, "/" and "\" start lines.
      if (!out.lyrics.length) {
        const words = texts.filter((x) => !/^[@%]/.test(x.text));
        if (words.length > 8) {
          out.lyrics = words;
          out.karaoke = true;
        }
      }
      out.tempos.sort((a, b) => a.tick - b.tick);
      out.times.sort((a, b) => a.tick - b.tick);
      out.lyrics.sort((a, b) => a.tick - b.tick);
      return out;
    }
    
    /** A tick's time in seconds, following the tempo changes. */
    function tickToSec(midi, tick) {
      let sec = 0;
      let at = 0;
      let bpm = 120;
      for (const t of midi.tempos) {
        if (t.tick >= tick) break;
        sec += ((t.tick - at) / midi.ppq) * (60 / bpm);
        at = t.tick;
        bpm = t.bpm;
      }
      return sec + ((tick - at) / midi.ppq) * (60 / bpm);
    }
    
    /** The tracks for a menu, with a guess at the tune: [{ index, label, count, range, poly, melody }]. */
    function describeTracks(midi) {
      const starts = midi.tracks.map((tr) => new Set(tr.notes.map((n) => n.tick)));
      const hits = starts.map((st) => (midi.lyrics.length ? midi.lyrics.filter((l) => st.has(l.tick)).length / midi.lyrics.length : 0));
      const mostHits = Math.max(...hits);
      const list = midi.tracks.map((tr, index) => {
        const ns = tr.notes;
        let overlaps = 0;
        for (let i = 1; i < ns.length; i++) if (ns[i].tick < ns[i - 1].end - midi.ppq / 16) overlaps++;
        const poly = ns.length > 1 ? overlaps / (ns.length - 1) : 0;
        const sorted = ns.map((n) => n.midi).sort((a, b) => a - b);
        const mid = sorted[Math.floor(sorted.length / 2)] ?? 60;
        // The words belong to the track they fit best (an accompaniment on the same beats fits too, but less often).
        const lyricHits = hits[index];
        const words = lyricHits > 0.5 && lyricHits === mostHits;
        let score = (words ? 6 : 2) * lyricHits + (1 - poly) * 3;
        if (MELODY_NAME.test(tr.name)) score += 4;
        else if (VOICE_NAME.test(tr.name)) score += 2;
        if (tr.program >= 52 && tr.program <= 54) score += 1.5;
        if (tr.program >= 64 && tr.program <= 79) score += 1; // reeds and flutes often carry the tune
        if (tr.program >= 32 && tr.program <= 39) score -= 3; // bass
        if (mid >= 57 && mid <= 81) score += 1;
        if (ns.length < 8) score -= 3;
        const label = tr.name || `${familyOf(tr.program)} ${index + 1}`;
        return { index, label, count: ns.length, range: ns.length ? `${nameOf(sorted[0])}–${nameOf(sorted[sorted.length - 1])}` : '', poly, lyricHits, words, score, melody: false };
      });
      const best = list.reduce((a, b) => (b.score > a.score ? b : a), list[0]);
      if (best) best.melody = true;
      return list;
    }
    
    // ---- Bars: lengths in sixteenths from the time signatures --------------------------------------------
    
    function barPlan(midi, unit, endPos) {
      const times = midi.times.length ? midi.times : [{ tick: 0, num: 4, den: 4 }];
      const bars = [];
      let pos = 0;
      let ti = 0;
      let ts = times[0];
      while (pos < endPos || !bars.length) {
        while (ti + 1 < times.length && Math.round(times[ti + 1].tick / unit) <= pos) ts = times[++ti];
        let len = (ts.num * 16) / ts.den;
        let { num, den } = ts;
        if (!Number.isInteger(len) || len <= 0) [len, num, den] = [16, 4, 4]; // 32nd-note meters: fall back to 4/4
        const beat = den === 8 && num % 3 === 0 && num > 3 ? 6 : 16 / den;
        bars.push({ start: pos, len, num, den, beat: Math.max(1, beat) });
        pos += len;
      }
      return bars;
    }
    const barIndex = (bars, pos) => {
      let lo = 0;
      let hi = bars.length - 1;
      while (lo < hi) {
        const m = (lo + hi + 1) >> 1;
        if (bars[m].start <= pos) lo = m;
        else hi = m - 1;
      }
      return lo;
    };
    
    // ---- Lines: the tune as one line, other tracks as voices of chords ------------------------------------
    
    // The top note wherever notes overlap; each note ends where the next begins.
    function melodyLine(notes) {
      const byPos = new Map();
      for (const n of notes) if (!byPos.has(n.pos) || byPos.get(n.pos).midis[0] < n.midi) byPos.set(n.pos, { pos: n.pos, len: n.len, midis: [n.midi], tick: n.tick });
      const line = [...byPos.values()].sort((a, b) => a.pos - b.pos);
      line.forEach((e, i) => line[i + 1] && e.pos + e.len > line[i + 1].pos && (e.len = line[i + 1].pos - e.pos));
      return [line];
    }
    
    // Notes that start and end together make a chord; chords are dealt to as few voices as will hold them (max 4).
    function voiceLines(notes) {
      const groups = new Map();
      for (const n of notes) {
        const k = `${n.pos}|${n.len}`;
        if (!groups.has(k)) groups.set(k, { pos: n.pos, len: n.len, midis: [] });
        if (!groups.get(k).midis.includes(n.midi)) groups.get(k).midis.push(n.midi);
      }
      const list = [...groups.values()].sort((a, b) => a.pos - b.pos || Math.max(...b.midis) - Math.max(...a.midis));
      const voices = [];
      for (const g of list) {
        g.midis.sort((a, b) => a - b);
        let v = voices.find((x) => x.end <= g.pos);
        if (!v && voices.length < 4) voices.push((v = { end: 0, items: [] }));
        if (!v) {
          v = voices.reduce((a, b) => (b.end < a.end ? b : a));
          const last = v.items[v.items.length - 1];
          if (last.pos === g.pos) {
            for (const m of g.midis) if (!last.midis.includes(m)) last.midis.push(m);
            last.midis.sort((a, b) => a - b);
            last.len = Math.min(last.len, g.len);
            v.end = last.pos + last.len;
            continue;
          }
          last.len = g.pos - last.pos;
        }
        v.items.push(g);
        v.end = g.pos + g.len;
      }
      return voices.map((v) => v.items);
    }
    
    /**
     * Convert to MusicXML. melody: the track index that is sung (written first, named as a voice, with any lyrics);
     * others: track indices played along. Returns { xml, notes (in the sung part), key, warnings }.
     */
    function midiToMusicXML(midi, { melody = 0, others = [], title = 'My music' } = {}) {
      const unit = midi.ppq / 4; // ticks per sixteenth
      const quant = (tr) =>
        tr.notes.map((n) => {
          const pos = Math.max(0, Math.round(n.tick / unit));
          return { pos, len: Math.max(1, Math.round(n.end / unit) - pos), midi: n.midi, tick: n.tick };
        });
      const chosen = [melody, ...others.filter((i) => i !== melody)].filter((i) => midi.tracks[i]?.notes.length);
      if (!chosen.length) throw new Error('no-notes');
      const qs = new Map(chosen.map((i) => [i, quant(midi.tracks[i])]));
      const endPos = Math.max(...[...qs.values()].flat().map((n) => n.pos + n.len));
      if (endPos > 16 * 3000) throw new Error('too-long'); // over 3,000 bars: a damaged file, or not a song
      const bars = barPlan(midi, unit, endPos);
      const allNotes = [...qs.values()].flat();
      const k0 = midi.keys[0];
      const key = k0 && Math.abs(k0.fifths) <= 7 ? { fifths: k0.fifths, minor: k0.minor } : detectKey(allNotes.map((n) => ({ midi: n.midi, len: n.len })));
    
      // Rhythms that don't sit on sixteenths (triplets, swung or played-in timing).
      const off = chosen.flatMap((i) => midi.tracks[i].notes).filter((n) => Math.abs(n.tick / unit - Math.round(n.tick / unit)) > 0.2).length;
      const warnings = [];
      if (off / Math.max(1, allNotes.length) > 0.08) warnings.push('Some rhythms (triplets, or timing played in by hand) were rounded to the nearest sixteenth note.');
    
      // Parts: staves of voices of items { pos, len, midis }.
      const parts = chosen.map((i, n) => {
        const tr = midi.tracks[i];
        const notes = qs.get(i);
        const sung = n === 0;
        const mids = notes.map((x) => x.midi).sort((a, b) => a - b);
        const lo = mids[Math.floor(mids.length * 0.05)];
        const hi = mids[Math.floor(mids.length * 0.95)];
        let staves;
        if (sung) {
          const line = melodyLine(notes);
          staves = [{ clef: chooseClef(line[0].map((e) => ({ midi: e.midis[0] }))), voices: line }];
        } else if (lo < 55 && hi > 64 && notes.length > 16) {
          staves = [
            { clef: 'treble', voices: voiceLines(notes.filter((x) => x.midi >= 60)) },
            { clef: 'bass', voices: voiceLines(notes.filter((x) => x.midi < 60)) },
          ];
        } else staves = [{ clef: chooseClef(notes.map((x) => ({ midi: x.midi }))), voices: voiceLines(notes) }];
        let name = tr.name || familyOf(tr.program);
        if (sung && !VOICE_NAME.test(name)) name = 'Voice';
        else if (!sung && VOICE_NAME.test(name) && tr.program >= 24 && tr.program <= 39) name = familyOf(tr.program); // "Bass" guitar isn't a singer
        else if (!sung && !tr.name) name = familyOf(tr.program);
        return { name, staves, sung };
      });
    
      // Words for the sung part: lyric events on (or within a sixteenth of) its notes.
      const lyricAt = new Map();
      if (midi.lyrics.length) {
        const line = parts[0].staves[0].voices[0];
        const byPos = new Map(line.map((e) => [e.pos, e]));
        const raw = midi.lyrics.map((l) => ({ pos: Math.round(l.tick / unit), text: l.text }));
        raw.forEach((l, i) => {
          let text = l.text.replace(/^[/\\]+/, '').replace(/\r|\n/g, '');
          const next = raw[i + 1]?.text || '';
          let cont = /-\s*$/.test(text);
          if (midi.karaoke && !cont) cont = !/\s$/.test(text) && next && !/^[\s/\\]/.test(next);
          text = text.replace(/-\s*$/, '').trim();
          if (!text) return;
          const e = byPos.get(l.pos) || byPos.get(l.pos - 1) || byPos.get(l.pos + 1);
          if (e && !lyricAt.has(e)) lyricAt.set(e, { text, cont });
        });
        let prevCont = false;
        for (const e of line) {
          const w = lyricAt.get(e);
          if (!w) continue;
          w.syllabic = prevCont ? (w.cont ? 'middle' : 'end') : w.cont ? 'begin' : 'single';
          prevCont = w.cont;
        }
      }
    
      // Tempo marks, at most one per bar.
      const tempoAt = new Map();
      const tempos = midi.tempos.length ? midi.tempos : [{ tick: 0, bpm: 120 }];
      for (const t of tempos) {
        const b = barIndex(bars, Math.round(t.tick / unit));
        tempoAt.set(b, Math.round(t.bpm * 100) / 100);
      }
    
      const clefXml = (clef, number) => {
        const n = number ? ` number="${number}"` : '';
        if (clef === 'bass') return `<clef${n}><sign>F</sign><line>4</line></clef>`;
        if (clef === 'treble8') return `<clef${n}><sign>G</sign><line>2</line><clef-octave-change>-1</clef-octave-change></clef>`;
        return `<clef${n}><sign>G</sign><line>2</line></clef>`;
      };
    
      // One voice's items cut at bar lines (tied), with rests in the gaps: segs[bar] = [{ pos, len, midis, tieIn, tieOut, item }].
      function cut(items, fill) {
        const segs = bars.map(() => []);
        const put = (pos, len, midis, item) => {
          let tieIn = false;
          while (len > 0) {
            const b = barIndex(bars, pos);
            const l = Math.min(len, bars[b].start + bars[b].len - pos);
            segs[b].push({ pos, len: l, midis, tieIn, tieOut: l < len, item });
            tieIn = true;
            pos += l;
            len -= l;
          }
        };
        let at = 0;
        for (const it of items) {
          if (it.pos > at) put(at, it.pos - at, null, null);
          put(it.pos, it.len, it.midis, it);
          at = it.pos + it.len;
        }
        const total = bars[bars.length - 1].start + bars[bars.length - 1].len;
        if (at < total) put(at, total - at, null, null);
        // A voice that isn't the staff's first is only written in bars where it plays.
        return segs.map((s) => (fill || s.some((x) => x.midis) ? s : null));
      }
    
      const partXml = parts.map((part, pi) => {
        const staves = part.staves.map((st) => ({ ...st, segs: st.voices.length ? st.voices.map((v, vi) => cut(v, vi === 0)) : [cut([], true)] }));
        const measures = bars.map((bar, b) => {
          let x = '';
          const prev = bars[b - 1];
          if (b === 0 || prev.num !== bar.num || prev.den !== bar.den) {
            x += '<attributes>';
            if (b === 0) x += `<divisions>4</divisions><key><fifths>${key.fifths}</fifths><mode>${key.minor ? 'minor' : 'major'}</mode></key>`;
            x += `<time><beats>${bar.num}</beats><beat-type>${bar.den}</beat-type></time>`;
            if (b === 0) {
              if (staves.length > 1) x += `<staves>${staves.length}</staves>`;
              x += staves.map((st, si) => clefXml(st.clef, staves.length > 1 ? si + 1 : 0)).join('');
            }
            x += '</attributes>';
          }
          if (pi === 0 && tempoAt.has(b)) {
            const bpm = tempoAt.get(b);
            x += `<direction placement="above"><direction-type><metronome><beat-unit>quarter</beat-unit><per-minute>${Math.round(bpm)}</per-minute></metronome></direction-type><sound tempo="${bpm}"/></direction>`;
          }
          // Accidentals run through the bar on each staff, in time order across its voices.
          const blocks = [];
          staves.forEach((st, si) => {
            const segs = st.segs.map((v) => v[b]).filter(Boolean);
            const state = new Map();
            const acc = new Map();
            segs
              .flat()
              .filter((s) => s.midis)
              .sort((a, b2) => a.pos - b2.pos)
              .forEach((s) => {
                for (const m of s.midis) {
                  const sp = spell(m, key);
                  const id = `${sp.letter}${sp.octave}`;
                  const current = state.has(id) ? state.get(id) : keyAlter(sp.letter, key.fifths);
                  if (sp.alter !== current && !s.tieIn) acc.set(`${s.pos}|${m}`, sp.alter);
                  state.set(id, sp.alter);
                }
              });
            st.segs.forEach((v, vi) => {
              if (!v[b]) return;
              blocks.push(voiceXml(v[b], bar, si * 4 + vi + 1, staves.length > 1 ? si + 1 : 0, acc));
            });
          });
          x += blocks.join(`<backup><duration>${bar.len}</duration></backup>`);
          if (b === bars.length - 1) x += '<barline location="right"><bar-style>light-heavy</bar-style></barline>';
          return `<measure number="${b + 1}">${x}</measure>`;
        });
        return `<part id="P${pi + 1}">${measures.join('')}</part>`;
      });
    
      function voiceXml(segs, bar, voice, staff, acc) {
        const staffXml = staff ? `<staff>${staff}</staff>` : '';
        if (segs.length === 1 && !segs[0].midis && segs[0].len === bar.len) {
          return `<note><rest measure="yes"/><duration>${bar.len}</duration><voice>${voice}</voice>${staffXml}</note>`;
        }
        let x = '';
        for (const s of segs) {
          const ps = pieces(s.pos - bar.start, s.len, bar.beat);
          ps.forEach((d, k) => {
            const [, type, dots] = VALUES.find(([v]) => v === d);
            const dot = dots ? '<dot/>' : '';
            if (!s.midis) {
              x += `<note><rest/><duration>${d}</duration><voice>${voice}</voice><type>${type}</type>${dot}${staffXml}</note>`;
              return;
            }
            const tin = k > 0 || s.tieIn;
            const tout = k < ps.length - 1 || s.tieOut;
            const w = !tin && s.item ? lyricAt.get(s.item) : null;
            s.midis.forEach((m, ci) => {
              const sp = spell(m, key);
              const a = k === 0 && acc.has(`${s.pos}|${m}`) ? acc.get(`${s.pos}|${m}`) : null;
              const accXml = a === null ? '' : `<accidental>${{ 2: 'double-sharp', 1: 'sharp', 0: 'natural', '-1': 'flat', '-2': 'flat-flat' }[a]}</accidental>`;
              const ties = `${tin ? '<tie type="stop"/>' : ''}${tout ? '<tie type="start"/>' : ''}`;
              const tied = tin || tout ? `<notations>${tin ? '<tied type="stop"/>' : ''}${tout ? '<tied type="start"/>' : ''}</notations>` : '';
              const alter = sp.alter ? `<alter>${sp.alter}</alter>` : '';
              const lyric = w && ci === 0 ? `<lyric number="1"><syllabic>${w.syllabic}</syllabic><text>${esc(w.text)}</text></lyric>` : '';
              x += `<note>${ci ? '<chord/>' : ''}<pitch><step>${LETTERS[sp.letter]}</step>${alter}<octave>${sp.octave}</octave></pitch><duration>${d}</duration>${ties}<voice>${voice}</voice><type>${type}</type>${dot}${accXml}${staffXml}${tied}${lyric}</note>`;
            });
          });
        }
        return x;
      }
    
      const xml =
        '<?xml version="1.0" encoding="UTF-8"?>\n' +
        '<!DOCTYPE score-partwise PUBLIC "-//Recordare//DTD MusicXML 4.0 Partwise//EN" "http://www.musicxml.org/dtds/partwise.dtd">\n' +
        `<score-partwise version="4.0"><work><work-title>${esc(title)}</work-title></work>` +
        '<identification><encoding><software>AlloFlow Singing Lab (from MIDI)</software></encoding></identification>' +
        `<part-list>${parts.map((p, i) => `<score-part id="P${i + 1}"><part-name>${esc(p.name)}</part-name></score-part>`).join('')}</part-list>` +
        `${partXml.join('')}</score-partwise>\n`;
      return { xml, key, warnings, notes: parts[0].staves[0].voices[0].length, lyrics: lyricAt.size };
    }

    return { isMidi, parseMidi, tickToSec, describeTracks, midiToMusicXML };
  })();
    return Object.assign({}, mod_transcribe, mod_score_player, mod_common, mod_rhythm, mod_melody_gen, mod_intervals, mod_grade, mod_sing_score, mod_pitch_feedback, mod_voice_analyzer, mod_voice_visuals, mod_note_lane, mod_pitch_scope, mod_warmups, mod_song_packs, mod_library, mod_voice_profile, mod_phrases, mod_take_recorder, mod_find_note, mod_midi, { detectPitchUnified: detectPitchUnified, extractSpectralTone: extractSpectralTone });
  })();
  // ═══ End voice studio block ═══

  // ═══════════════════════════════════════════
  // Voice studio panels (module scope, so React keeps their identity across host re-renders):
  // Voice Mirror tab, Sight Reading "Levels" mode, and Interval Singer "Name it" mode.
  // Each takes { React, t, isDark, isContrast, reducedMotion, classes, prefs, savePrefs, announce, awardXP }.
  // ═══════════════════════════════════════════

  function vsFmt(s, vars) {
    return __alloOneWord(String(s).replace(/\{(\w+)\}/g, function (whole, name) {
      return vars && Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : whole;
    }));
  }

  // The notation renderer (OpenSheetMusicDisplay, BSD-3) loads on first use, like three.js elsewhere. Gemini Canvas
  // refuses third-party CDNs, so a copy beside this script's own host (vendor/) is tried first, then jsdelivr.
  var VS_OSMD_URL = 'https://cdn.jsdelivr.net/npm/opensheetmusicdisplay@2.2.1/build/opensheetmusicdisplay.min.js';
  var _vsOsmdPromise = null;
  function vsOsmdSources() {
    var list = [];
    try {
      var own = (document.currentScript && document.currentScript.src) || (typeof VS_SCRIPT_SRC === 'string' ? VS_SCRIPT_SRC : '');
      if (own) list.push(new URL('../vendor/opensheetmusicdisplay-2.2.1/opensheetmusicdisplay.min.js', own).href);
    } catch (e) { /* jsdelivr only */ }
    if (typeof window === 'undefined' || window._isDesktopBundledApp !== true) list.push(VS_OSMD_URL);
    return list;
  }
  function vsLoadOSMD() {
    var have = function () { return window.opensheetmusicdisplay && window.opensheetmusicdisplay.OpenSheetMusicDisplay; };
    if (have()) return Promise.resolve(window.opensheetmusicdisplay);
    if (_vsOsmdPromise) return _vsOsmdPromise;
    var sources = vsOsmdSources();
    // A missing file on the CDN is an HTML page with status 200: the script "loads" but defines nothing, so
    // judge by the global it should define, then try the next source.
    _vsOsmdPromise = (function next(i) {
      if (i >= sources.length) return Promise.reject(new Error('notation library failed to load'));
      return new Promise(function (resolve) {
        var el = document.createElement('script');
        el.src = sources[i];
        if (sources[i] === VS_OSMD_URL) {
          el.integrity = 'sha384-SN393YK0P5KMe7T1cPYzMSaCAP9VHWjBHw+irRbO7IyqZxGp14EH+p3YOKBwC1KL';
          el.crossOrigin = 'anonymous';
          el.referrerPolicy = 'no-referrer';
        }
        el.async = true;
        el.onload = function () { resolve(have() ? true : false); };
        el.onerror = function () { resolve(false); };
        document.head.appendChild(el);
      }).then(function (ok) { return ok ? window.opensheetmusicdisplay : next(i + 1); });
    })(0);
    _vsOsmdPromise.catch(function () { _vsOsmdPromise = null; });
    return _vsOsmdPromise;
  }

  function vsMicError(t, e) {
    var name = e && e.name;
    if (name === 'NotAllowedError') return t('stem.singing.vs_mic_blocked', 'The browser blocked the microphone. Allow it in the address bar, then try again.');
    if (name === 'NotFoundError') return t('stem.singing.vs_mic_missing', 'No microphone was found. Plug one in or check your sound settings.');
    return vsFmt(t('stem.singing.vs_mic_failed', 'The microphone could not start: {reason}'), { reason: (e && e.message) || String(e) });
  }

  // Translated labels for the shared data (voice types, levels, intervals, key names).
  function vsVoiceLabels(t) {
    return {
      soprano: t('stem.singing.vs_voice_soprano', 'Soprano'),
      mezzo: t('stem.singing.vs_voice_mezzo', 'Mezzo-soprano'),
      alto: t('stem.singing.vs_voice_alto', 'Alto'),
      tenor: t('stem.singing.vs_voice_tenor', 'Tenor'),
      baritone: t('stem.singing.vs_voice_baritone', 'Baritone'),
      bass: t('stem.singing.vs_voice_bass', 'Bass')
    };
  }
  function vsIntervalNames(t) {
    return {
      1: t('stem.singing.vs_iv_m2', 'Minor 2nd'),
      2: t('stem.singing.vs_iv_M2', 'Major 2nd'),
      3: t('stem.singing.vs_iv_m3', 'Minor 3rd'),
      4: t('stem.singing.vs_iv_M3', 'Major 3rd'),
      5: t('stem.singing.vs_iv_P4', 'Perfect 4th'),
      6: t('stem.singing.vs_iv_TT', 'Tritone'),
      7: t('stem.singing.vs_iv_P5', 'Perfect 5th'),
      8: t('stem.singing.vs_iv_m6', 'Minor 6th'),
      9: t('stem.singing.vs_iv_M6', 'Major 6th'),
      10: t('stem.singing.vs_iv_m7', 'Minor 7th'),
      11: t('stem.singing.vs_iv_M7', 'Major 7th'),
      12: t('stem.singing.vs_iv_P8', 'Octave')
    };
  }
  function vsKeyLabel(t, key) {
    var tonic = VS.keyName(key.fifths, key.minor).split(' ')[0];
    return key.minor
      ? vsFmt(t('stem.singing.vs_key_minor', '{note} minor'), { note: tonic })
      : vsFmt(t('stem.singing.vs_key_major', '{note} major'), { note: tonic });
  }
  // "“Here Comes the Bride” starts with this interval going up." Song titles stay in English.
  function vsSongCue(t, semis, dir) {
    var iv = VS.intervalBySemis(semis);
    var song = iv && (dir > 0 ? iv.up : iv.down);
    if (!song) return '';
    return dir > 0
      ? vsFmt(t('stem.singing.vs_cue_up', '“{song}” starts with this interval going up.'), { song: song })
      : vsFmt(t('stem.singing.vs_cue_down', '“{song}” starts with this interval going down.'), { song: song });
  }
  function vsSpell(semis, dir, ref) {
    if (!semis) { var n = VS.noteLabel(ref); return { from: n, to: n }; }
    return VS.spellInterval({ ref: ref, semis: semis, dir: dir, target: ref + dir * semis });
  }

  // ───────────────────────── Voice Mirror ─────────────────────────
  function VsVoiceMirror(p) {
    var React = p.React;
    var h = React.createElement;
    var t = p.t;
    var c = p.classes;
    var prefs = Object.assign({ mode: 'voice', scene: 'aurora', palette: p.isContrast ? 'contrast' : 'opera', meters: true, guides: true, calm: !!p.reducedMotion, a4: 440, explore: false }, p.prefs || {});
    var set = function (patch) { p.savePrefs(Object.assign({}, p.prefs || {}, patch)); };
    var canvasRef = React.useRef(null);
    var holderRef = React.useRef(null);
    var visRef = React.useRef(null);
    var anRef = React.useRef(null);
    var audioRef = React.useRef(null);
    var lastRef = React.useRef(0);
    var meterS = React.useState(null); var meter = meterS[0]; var setMeter = meterS[1];
    var runS = React.useState(''); var running = runS[0]; var setRunning = runS[1];
    var errS = React.useState(''); var err = errS[0]; var setErr = errS[1];
    var sumS = React.useState(null); var summary = sumS[0]; var setSummary = sumS[1];
    var hint = t('stem.singing.vs_hint', 'Sing or play a long note…');

    React.useEffect(function () {
      var vis = new VS.VoiceVisuals(canvasRef.current, { palette: prefs.palette, mode: prefs.mode, calm: prefs.calm, guides: prefs.guides && !prefs.explore, scene: prefs.scene, explore: !!prefs.explore });
      vis.set({ hint: hint });
      vis.start();
      visRef.current = vis;
      return function () {
        if (anRef.current) anRef.current.stop();
        anRef.current = null;
        if (audioRef.current) { audioRef.current.pause(); URL.revokeObjectURL(audioRef.current.src); }
        vis.destroy();
        visRef.current = null;
      };
    }, []);
    React.useEffect(function () {
      if (visRef.current) visRef.current.set({ palette: prefs.palette, mode: prefs.mode, calm: prefs.calm, guides: prefs.guides && !prefs.explore, scene: prefs.scene, explore: !!prefs.explore, hint: hint });
      if (anRef.current) { anRef.current.setMode(prefs.mode); anRef.current.a4 = prefs.a4; }
    }, [prefs.palette, prefs.mode, prefs.calm, prefs.guides, prefs.scene, prefs.a4, prefs.explore, hint]);

    // Where your voice sits in the picture: the visuals draw your comfortable range down the right edge.
    React.useEffect(function () {
      if (visRef.current) visRef.current.set({ range: prefs.mode === 'voice' && p.voice ? { low: p.voice.low, high: p.voice.high, stretchLow: p.voice.stretchLow, stretchHigh: p.voice.stretchHigh } : null });
    }, [prefs.mode, p.voice.low, p.voice.high, p.voice.stretchLow, p.voice.stretchHigh]);

    function begin(kind, connect) {
      setErr('');
      setSummary(null);
      var a = new VS.VoiceAnalyzer({ mode: prefs.mode, a4: prefs.a4 });
      a.onFrame(function (f) {
        if (visRef.current) visRef.current.push(f);
        var now = performance.now();
        if (now - lastRef.current > 125) { lastRef.current = now; setMeter(f); }
      });
      return Promise.resolve(connect(a)).then(function () {
        anRef.current = a;
        setRunning(kind);
        if (p.announce) p.announce(kind === 'mic' ? t('stem.singing.vs_sr_listening', 'Voice Mirror is listening.') : t('stem.singing.vs_sr_analyzing', 'Analyzing the recording.'));
      }).catch(function (e) {
        a.stop();
        setErr(vsMicError(t, e));
      });
    }
    function stop() {
      var a = anRef.current;
      if (!a) return;
      var s = a.summary();
      a.stop();
      anRef.current = null;
      if (audioRef.current) audioRef.current.pause();
      setRunning('');
      setMeter(null);
      setSummary(prefs.explore ? null : s); // free play keeps no score
      if (p.announce) p.announce(t('stem.singing.vs_sr_stopped', 'Stopped. Your session summary is below.'));
      if (s.seconds >= 20 && p.awardXP) p.awardXP('singing_mirror', 5, 'Singing: Voice Mirror session');
    }
    function onFile(e) {
      var file = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!file) return;
      if (anRef.current) stop();
      // A media element can feed the analyser only once, so every file gets a fresh element.
      if (audioRef.current) { audioRef.current.pause(); URL.revokeObjectURL(audioRef.current.src); }
      var el = document.createElement('audio');
      el.controls = true;
      el.className = 'w-full mt-2';
      el.setAttribute('aria-label', vsFmt(t('stem.singing.vs_recording_label', 'Recording: {name}'), { name: file.name }));
      el.src = URL.createObjectURL(file);
      el.addEventListener('ended', stop);
      audioRef.current = el;
      if (holderRef.current) { holderRef.current.innerHTML = ''; holderRef.current.appendChild(el); }
      begin('file', function (a) { return a.analyzeMediaElement(el).then(function () { return el.play(); }); });
    }

    var voice = prefs.mode === 'voice';
    var dark = p.isDark || p.isContrast;
    var boxCls = 'rounded-lg p-2 ' + (dark ? 'bg-slate-900 border border-slate-600' : 'bg-slate-50 border border-slate-300');
    var labCls = 'text-[0.6875rem] font-bold uppercase tracking-wide ' + (dark ? 'text-slate-300' : 'text-slate-600');
    var valCls = 'text-sm font-bold ' + (dark ? 'text-white' : 'text-slate-900');
    var pct = function (v) { return Math.round(Math.max(0, Math.min(1, v || 0)) * 100); };
    var bar = function (label, v) {
      return h('div', { className: boxCls },
        h('div', { className: labCls }, label),
        h('div', { className: 'flex items-center gap-2 mt-1' },
          h('div', { className: 'flex-1 h-2 rounded-full overflow-hidden ' + (dark ? 'bg-slate-700' : 'bg-slate-200') },
            h('div', { className: 'h-2 rounded-full bg-rose-600', style: { width: pct(v) + '%' } })),
          h('span', { className: valCls + ' tabular-nums' }, meter && meter.voiced ? pct(v) + '%' : '–')));
    };
    var f = meter;
    // For the range bar: the pitch heard now (through the vibrato), which zone of your voice it is in, the vibrato.
    var voiceReading = f && f.voiced && voice && p.voice ? {
      note: f.note, midi: f.heardMidi, cents: null, level: null, vibrato: f.vibrato,
      zone: VS.zoneOf(f.heardMidi, p.voice), below: f.heardMidi < p.voice.low - 0.5, above: f.heardMidi > p.voice.high + 0.5
    } : null;
    var cents = f && f.voiced ? Math.round(f.cents || 0) : 0;
    var tune = !f || !f.voiced ? 'none' : Math.abs(cents) <= 15 ? 'good' : Math.abs(cents) <= 30 ? 'near' : 'off';
    var needleColor = tune === 'good' ? '#16a34a' : tune === 'near' ? '#d97706' : tune === 'off' ? '#e11d48' : (dark ? '#cbd5e1' : '#475569');

    var meters = prefs.meters && !prefs.explore && h('div', { className: 'grid gap-2', style: { gridTemplateColumns: 'repeat(auto-fit, minmax(9rem, 1fr))' } },
      h('div', { className: boxCls },
        h('div', { className: labCls }, t('stem.singing.vs_m_note', 'Note')),
        h('div', { className: 'text-2xl font-black ' + (dark ? 'text-white' : 'text-slate-900') }, f && f.voiced ? f.note : '–'),
        h('div', { className: 'text-xs ' + (dark ? 'text-slate-300' : 'text-slate-600') }, f && f.voiced ? f.hz.toFixed(1) + ' Hz' : '')),
      h('div', { className: boxCls },
        h('div', { className: labCls }, t('stem.singing.vs_m_tuning', 'Tuning')),
        h('svg', { viewBox: '0 0 120 64', className: 'w-full', style: { maxHeight: 56 }, 'aria-hidden': 'true' },
          h('path', { d: 'M10 60 A50 50 0 0 1 110 60', fill: 'none', stroke: dark ? '#475569' : '#cbd5e1', strokeWidth: 6, strokeLinecap: 'round' }),
          h('path', { d: 'M47 13 A50 50 0 0 1 73 13', fill: 'none', stroke: '#16a34a', strokeWidth: 6, strokeLinecap: 'round' }),
          h('line', { x1: 60, y1: 60, x2: 60, y2: 16, stroke: needleColor, strokeWidth: 3, strokeLinecap: 'round', transform: 'rotate(' + (f && f.voiced ? Math.max(-50, Math.min(50, cents)) * 0.9 : 0) + ' 60 60)' })),
        h('div', { className: valCls + ' text-center' }, f && f.voiced
          ? vsFmt(t('stem.singing.vs_m_cents', '{n} cents'), { n: (cents > 0 ? '+' : cents < 0 ? '−' : '') + Math.abs(cents) })
          : '–')),
      bar(t('stem.singing.vs_m_steadiness', 'Steadiness'), f && f.steadiness),
      h('div', { className: boxCls },
        h('div', { className: labCls }, t('stem.singing.vs_m_vibrato', 'Vibrato')),
        h('div', { className: valCls + ' mt-1' }, f && f.vibrato
          ? vsFmt(t('stem.singing.vs_m_vibrato_value', '{rate} per second · ±{extent} cents'), { rate: f.vibrato.rate.toFixed(1), extent: Math.round(f.vibrato.extent) })
          : f && f.voiced ? t('stem.singing.vs_m_none', 'none') : '–')),
      bar(t('stem.singing.vs_m_loudness', 'Loudness'), f && f.loudness),
      bar(voice ? t('stem.singing.vs_m_ring', 'Ring') : t('stem.singing.vs_m_brightness', 'Brightness'), f && (voice ? f.ring : f.brightness)),
      h('div', { className: boxCls },
        h('div', { className: labCls }, voice ? t('stem.singing.vs_m_phrase', 'Phrase') : t('stem.singing.vs_m_note_length', 'Note length')),
        h('div', { className: valCls + ' mt-1 tabular-nums' }, (f ? f.phrase.current : 0).toFixed(1) + ' s'),
        h('div', { className: 'text-xs ' + (dark ? 'text-slate-300' : 'text-slate-600') },
          vsFmt(t('stem.singing.vs_m_longest', 'longest {n} s'), { n: (f ? f.phrase.longest : 0).toFixed(1) }))));

    var summaryRows = [];
    if (summary) {
      var s = summary;
      var dur = function (sec) { var m = Math.floor(sec / 60); var r = Math.round(sec % 60); return m ? vsFmt(t('stem.singing.vs_min_sec', '{m} min {s} s'), { m: m, s: r }) : r + ' s'; };
      summaryRows.push([voice ? t('stem.singing.vs_s_singing_time', 'Singing time') : t('stem.singing.vs_s_playing_time', 'Playing time'), dur(s.seconds)]);
      if (s.phrases) summaryRows.push([voice ? t('stem.singing.vs_s_phrases', 'Phrases') : t('stem.singing.vs_s_passages', 'Passages'), String(s.phrases)]);
      summaryRows.push([voice ? t('stem.singing.vs_s_longest_phrase', 'Longest phrase') : t('stem.singing.vs_s_longest_note', 'Longest note'), s.longestPhrase.toFixed(1) + ' s']);
      if (s.lowest !== null && s.highest !== null) summaryRows.push([t('stem.singing.vs_s_range', 'Range'), s.lowest === s.highest ? VS.noteLabel(s.lowest) : VS.noteLabel(s.lowest) + ' – ' + VS.noteLabel(s.highest)]);
      if (s.steadiness !== null) summaryRows.push([t('stem.singing.vs_s_steadiness', 'Average steadiness'), Math.round(s.steadiness * 100) + '%']);
      if (s.vibratoRate) summaryRows.push([t('stem.singing.vs_m_vibrato', 'Vibrato'), vsFmt(t('stem.singing.vs_m_vibrato_value', '{rate} per second · ±{extent} cents'), { rate: s.vibratoRate.toFixed(1), extent: Math.round(s.vibratoExtent || 0) })]);
    }

    var selCls = 'px-2 py-1 rounded-lg text-xs font-semibold border ' + (dark ? 'bg-slate-800 border-slate-500 text-slate-100' : 'bg-white border-slate-400 text-slate-800');
    var segBtn = function (val, label) {
      var on = prefs.mode === val;
      return h('button', { key: val, type: 'button', 'aria-pressed': on ? 'true' : 'false', onClick: function () { set({ mode: val }); },
        className: 'px-3 py-1 text-xs font-bold ' + (on ? 'bg-rose-700 text-white' : (dark ? 'text-slate-200' : 'text-slate-700')) }, label);
    };
    var check = function (key, label) {
      return h('label', { className: 'inline-flex items-center gap-1.5 text-xs font-semibold ' + (dark ? 'text-slate-200' : 'text-slate-700') },
        h('input', { type: 'checkbox', className: 'w-4 h-4 accent-rose-600', checked: !!prefs[key], onChange: function (e) { var o = {}; o[key] = e.target.checked; set(o); } }), label);
    };

    return h('div', { className: 'space-y-3' },
      h('div', { className: 'relative rounded-xl overflow-hidden', style: { background: '#120a0d' } },
        h('canvas', { ref: canvasRef, 'aria-hidden': 'true', style: { display: 'block', width: '100%', height: 'clamp(260px, 48vh, 520px)' } }),
        !running && h('div', { className: 'absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center', style: { background: 'rgba(18,10,13,0.72)', color: '#f3e9de' } },
          h('button', { type: 'button', className: c.btnPrimary, onClick: function () { begin('mic', function (a) { return a.startMicrophone(); }); } },
            '🎤 ' + t('stem.singing.vs_mic_on', 'Turn on the microphone')),
          h('p', { className: 'text-xs max-w-md', style: { color: '#e7d9cc' } }, t('stem.singing.vs_private', 'Your sound is analyzed on this device only. Nothing is recorded or sent anywhere.')),
          h('label', { className: 'text-xs font-bold underline cursor-pointer', style: { color: '#f2d49b' } },
            h('input', { type: 'file', accept: 'audio/*', className: 'sr-only', onChange: onFile }),
            t('stem.singing.vs_analyze_recording', 'Or analyze a recording')),
          err && h('p', { role: 'alert', className: 'text-xs font-bold', style: { color: '#ffd2d2' } }, err))),
      h('div', { ref: holderRef }),
      h('div', { className: 'flex flex-wrap items-center gap-x-4 gap-y-2' },
        h('div', { role: 'group', 'aria-label': t('stem.singing.vs_what_practicing', 'What are you practicing?'), className: 'inline-flex rounded-full overflow-hidden border ' + (dark ? 'border-slate-500' : 'border-rose-300') },
          segBtn('voice', t('stem.singing.vs_voice', 'Voice')), segBtn('instrument', t('stem.singing.vs_instrument', 'Instrument'))),
        h('label', { className: 'inline-flex items-center gap-1.5 text-xs font-bold ' + (dark ? 'text-slate-200' : 'text-slate-700') }, t('stem.singing.vs_scene', 'Scene'),
          h('select', { className: selCls, value: prefs.scene, onChange: function (e) { set({ scene: e.target.value }); } },
            h('option', { value: 'aurora' }, t('stem.singing.vs_scene_aurora', 'Aurora')),
            h('option', { value: 'bloom' }, t('stem.singing.vs_scene_bloom', 'Bloom')),
            h('option', { value: 'constellation' }, t('stem.singing.vs_scene_constellation', 'Constellation')),
            h('option', { value: 'silk' }, t('stem.singing.vs_scene_silk', 'Silk')),
            h('option', { value: 'ripples' }, t('stem.singing.vs_scene_ripples', 'Ripples')),
            h('option', { value: 'paint' }, t('stem.singing.vs_scene_paint', 'Paint')),
            h('option', { value: 'kaleido' }, t('stem.singing.vs_scene_kaleido', 'Kaleidoscope')))),
        h('label', { className: 'inline-flex items-center gap-1.5 text-xs font-bold ' + (dark ? 'text-slate-200' : 'text-slate-700') }, t('stem.singing.vs_look', 'Look'),
          h('select', { className: selCls, value: prefs.palette, onChange: function (e) { set({ palette: e.target.value }); } },
            h('option', { value: 'opera' }, t('stem.singing.vs_pal_opera', 'Opera (burgundy & gold)')),
            h('option', { value: 'aurora' }, t('stem.singing.vs_pal_aurora', 'Northern lights')),
            h('option', { value: 'dusk' }, t('stem.singing.vs_pal_dusk', 'Dusk (rose & lilac)')),
            h('option', { value: 'jewel' }, t('stem.singing.vs_pal_jewel', 'Jewel tones (sapphire & amethyst)')),
            h('option', { value: 'prism' }, t('stem.singing.vs_pal_prism', 'Prism (a color per note)')),
            h('option', { value: 'contrast' }, t('stem.singing.vs_pal_contrast', 'High contrast')))),
        !prefs.explore && check('meters', t('stem.singing.vs_meters', 'Meters')),
        !prefs.explore && check('guides', t('stem.singing.vs_note_lines', 'Note lines')),
        check('calm', t('stem.singing.vs_calm', 'Calm motion')),
        check('explore', t('stem.singing.vs_free_play', 'Free play (no tuning feedback)')),
        prefs.scene === 'paint' && h('button', { type: 'button', className: c.btnSecondary, onClick: function () { if (visRef.current) visRef.current.clearPaint(); } }, t('stem.singing.vs_new_painting', 'New painting')),
        prefs.scene === 'paint' && h('button', { type: 'button', className: c.btnSecondary, onClick: function () {
          if (!visRef.current) return;
          visRef.current.snapshot().then(function (blob) {
            if (!blob) return;
            var a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = 'my-sound-painting.png';
            var okD = false;
            try { a.click(); okD = true; } finally { setTimeout(function () { try { URL.revokeObjectURL(a.href); } catch (_) {} }, okD ? 2000 : 0); }
          });
        } }, t('stem.singing.vs_save_picture', 'Save picture')),
        !prefs.explore && h('label', { className: 'inline-flex items-center gap-1.5 text-xs font-bold ' + (dark ? 'text-slate-200' : 'text-slate-700') }, t('stem.singing.vs_tuning_ref', 'Tuning'),
          h('select', { className: selCls, value: String(prefs.a4), onChange: function (e) { set({ a4: Number(e.target.value) }); } },
            h('option', { value: '440' }, 'A = 440'),
            h('option', { value: '442' }, 'A = 442'),
            h('option', { value: '415' }, t('stem.singing.vs_baroque', 'A = 415 (Baroque)')))),
        running && h('button', { type: 'button', className: c.btnSecondary + ' ml-auto', onClick: stop },
          running === 'mic' ? t('stem.singing.vs_stop_mic', 'Stop microphone') : t('stem.singing.vs_stop_analyzing', 'Stop analyzing'))),
      !prefs.explore && voice && h(VsRangeReadout, { React: React, t: t, dark: dark, voice: p.voice, reading: voiceReading, singing: !!running }),
      meters,
      summary && h('div', { className: c.cardClass, role: 'status' },
        h('h4', { className: c.headingClass + ' text-sm mb-2' }, t('stem.singing.vs_summary', 'Session summary')),
        h('dl', { className: 'grid gap-2', style: { gridTemplateColumns: 'repeat(auto-fit, minmax(11rem, 1fr))' } },
          summaryRows.map(function (r) {
            return h('div', { key: r[0] },
              h('dt', { className: labCls }, r[0]),
              h('dd', { className: valCls + ' m-0' }, r[1]));
          }))),
      prefs.explore && h('p', { className: c.subTextClass }, t('stem.singing.vs_free_play_help', 'Free play: no notes to hit and nothing to get right. Ripples sends out a ring for every sound; Paint turns your voice into a brush (higher lifts it, louder widens it).')),
      !prefs.explore && h('p', { className: c.subTextClass }, voice
        ? t('stem.singing.vs_guide_voice', 'Height is pitch, color is the note, thickness is volume, and shimmer is vibrato. Bloom grows a flower for every held note; Constellation turns them into linked stars.')
        : t('stem.singing.vs_guide_instrument', 'Instrument mode widens the pitch range and shows brightness instead of the singer’s ring.'))
    );
  }

  // ───────────────────────── Sight Reading: Levels ─────────────────────────
  // A generated melody (seeded: the same code gives the same melody), sung after a count-in and graded note by note.
  // Built for teachers preparing auditions (what audition sheets specify): every choice a level makes can be fixed by hand
  // (key signature, major/minor, time signature, range, shortest note, rests, first note, biggest leap, chromatic
  // notes, dynamics, names under the notes), a length, single notes and rests can be edited, and a melody or a sheet of
  // melodies prints (with an optional answer key) through a new window, since Canvas ignores print() on the app page.
  var VS_GRADE_COLORS = { tune: '#15803d', near: '#b45309', wrong: '#be123c', missed: '#6b7280' };
  var VS_SIGHT_OPTS = ['key', 'mode', 'time', 'range', 'shortest', 'rests', 'start', 'leap', 'chroma', 'dynamics', 'names'];
  var VS_SIGHT_BARS = [4, 8, 16, 32];
  var VS_GOLD = '#b0791a';

  // The values each choice can take ('' = the level decides), as strings the way a select holds them.
  function vsSightValues(k) {
    var o = VS.SIGHT_OPTIONS;
    if (k === 'key') return [0, 1, 2, 3, 4, 5, 6, 7, -1, -2, -3, -4, -5, -6, -7].map(String);
    if (k === 'mode') return ['major', 'minor'];
    if (k === 'time') return o.meter.map(function (m) { return m.replace('/', '-'); });
    if (k === 'range' || k === 'shortest' || k === 'leap') return o[k].map(String);
    if (k === 'rests') return ['no', 'yes'];
    if (k === 'start') return ['tonic', 'other'];
    if (k === 'chroma') return Object.keys(o.chroma);
    if (k === 'dynamics') return ['yes'];
    if (k === 'names') return o.names.slice();
    return [];
  }
  function vsSightClean(custom) {
    var out = {};
    VS_SIGHT_OPTS.forEach(function (k) {
      var v = custom && custom[k] !== undefined && custom[k] !== null ? String(custom[k]) : '';
      if (v && vsSightValues(k).indexOf(v) >= 0) out[k] = v;
    });
    return out;
  }
  // The melody's own specification (what is printed under the notes is a way of reading it, not part of it).
  function vsSightSpecKey(custom) {
    return VS_SIGHT_OPTS.filter(function (k) { return k !== 'names' && custom[k]; }).map(function (k) { return k + '=' + custom[k]; }).join(',');
  }

  // A link to an exercise: ?tool=singing&tab=sightread&level=2&voice=alto&code=K7QX2&len=8&key=-2&time=6-8&edit=p1:1,r2
  // Read once per page load; anything that makes no sense is ignored.
  var _vsSightLinkUsed = false;
  function vsReadSightLink() {
    if (_vsSightLinkUsed) return null;
    _vsSightLinkUsed = true;
    try {
      var q = new URLSearchParams(window.location.search);
      if (!/^sightread$/i.test(q.get('tab') || '')) return null;
      var code = (q.get('code') || '').toUpperCase().replace(/[^0-9A-Z]/g, '').slice(0, 12);
      if (!code) return null;
      var custom = {};
      VS_SIGHT_OPTS.forEach(function (k) { if (q.get(k) !== null) custom[k] = q.get(k); });
      var len = Number(q.get('len'));
      var voice = q.get('voice');
      return {
        level: Math.min(6, Math.max(1, Math.round(Number(q.get('level'))) || 1)),
        code: code,
        bars: VS_SIGHT_BARS.indexOf(len) >= 0 ? len : 0,
        voice: voice && VS.VOICE_TYPES[voice] ? voice : '',
        custom: vsSightClean(custom),
        edits: VS.parseEdits(q.get('edit') || '')
      };
    } catch (e) { return null; }
  }

  // A melody for a code with the given settings. names: what to print under the notes (undefined = the settings').
  function vsSightWrite(seed, s, names, edits) {
    var c = s.custom || {};
    return VS.generateMelody({
      seed: seed,
      level: s.level,
      voice: s.voice,
      bars: s.bars || undefined,
      key: c.key ? Number(c.key) : (c.key === '0' ? 0 : undefined),
      mode: c.mode || undefined,
      meter: c.time ? c.time.replace('-', '/') : undefined,
      range: Number(c.range) || undefined,
      shortest: Number(c.shortest) || undefined,
      rests: c.rests || undefined,
      start: c.start || undefined,
      leap: Number(c.leap) || undefined,
      chroma: c.chroma ? VS.SIGHT_OPTIONS.chroma[c.chroma] : undefined,
      dynamics: c.dynamics === 'yes',
      names: (names === undefined ? c.names : names) || undefined,
      edits: edits && edits.length ? edits : undefined
    });
  }

  function vsEsc(s) {
    return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]; });
  }

  function VsSightLevels(p) {
    var React = p.React;
    var h = React.createElement;
    var t = p.t;
    var c = p.classes;
    var linkRef = React.useRef(undefined);
    if (linkRef.current === undefined) linkRef.current = vsReadSightLink();
    var link = linkRef.current;
    var prefs = Object.assign({ level: 1, speed: 100, click: true, showNote: true, best: {}, bars: 0, custom: {}, printCount: 1, printKey: '' }, p.prefs || {});
    var linkSavedRef = React.useRef(false);
    if (link && !linkSavedRef.current) {
      // Until the shared settings are saved (an effect below), use them as they are in the link.
      var keepNames = (p.prefs && p.prefs.custom && p.prefs.custom.names) || '';
      prefs = Object.assign({}, prefs, { level: link.level, bars: link.bars, custom: Object.assign(keepNames ? { names: keepNames } : {}, link.custom) });
    }
    var custom = vsSightClean(prefs.custom);
    var prefsRef = React.useRef(prefs);
    prefsRef.current = prefs;
    var set = function (patch) { p.savePrefs(Object.assign({}, p.prefs || {}, patch)); };
    // A link may name the voice a melody was written for: it is used for that melody only (the shared "My voice" stays).
    var ovS = React.useState(link ? link.voice : ''); var voiceFromLink = ovS[0]; var setVoiceFromLink = ovS[1];
    var voice = voiceFromLink && voiceFromLink !== p.voice.type ? VS.makeProfile({ type: voiceFromLink }) : p.voice;
    var voiceRef = React.useRef(voice);
    voiceRef.current = voice;
    var codeS = React.useState(function () { return (link && link.code) || (p.prefs && p.prefs.code) || VS.newCode(); });
    var code = codeS[0]; var setCode = codeS[1];
    var codeRef = React.useRef(code);
    codeRef.current = code;
    // A teacher's changes to the melody on screen, in order (VS.parseEdits). They belong to this one melody, so they come
    // from a link only and are dropped whenever another melody is written.
    var opsS = React.useState(function () { return link ? link.edits : []; }); var ops = opsS[0]; var setOpsState = opsS[1];
    var opsRef = React.useRef(ops);
    function setOps(next) { opsRef.current = next; setOpsState(next); }
    var scoreRef = React.useRef(null);
    var playerRef = React.useRef(null);
    var osmdRef = React.useRef(null);
    var melRef = React.useRef(null);
    var anRef = React.useRef(null);
    var framesRef = React.useRef([]);
    var modeRef = React.useRef(null);
    var tonesRef = React.useRef(null);
    var liveAtRef = React.useRef(0);
    var lastSigRef = React.useRef(null);
    var pendRef = React.useRef(null);
    var paintRef = React.useRef(function () {});
    var loadS = React.useState('loading'); var load = loadS[0]; var setLoad = loadS[1];
    var metaS = React.useState(null); var meta = metaS[0]; var setMeta = metaS[1];
    var modeS = React.useState(null); var mode = modeS[0]; var setMode = modeS[1];
    var liveS = React.useState(''); var live = liveS[0]; var setLive = liveS[1];
    var resS = React.useState(null); var result = resS[0]; var setResult = resS[1];
    var inS = React.useState(''); var codeInput = inS[0]; var setCodeInput = inS[1];
    var errS = React.useState(''); var err = errS[0]; var setErr = errS[1];
    var noteS = React.useState(''); var note = noteS[0]; var setNote = noteS[1];
    var linkS = React.useState(''); var shareLink = linkS[0]; var setShareLink = linkS[1];
    var editS = React.useState(false); var editing = editS[0]; var setEditingState = editS[1];
    var editingRef = React.useRef(false);
    var chS = React.useState(0); var chosen = chS[0]; var setChosenState = chS[1];
    var chosenRef = React.useRef(0);
    function setChosen(i) { chosenRef.current = i; setChosenState(i); }
    var prS = React.useState(false); var printing = prS[0]; var setPrinting = prS[1];
    var openS = React.useState(function () { return !!vsSightSpecKey(custom); }); var customOpen = openS[0]; var setCustomOpen = openS[1];
    var voiceLabels = vsVoiceLabels(t);
    var levelNames = {
      1: t('stem.singing.vs_lvl1', 'Level 1: Steps'),
      2: t('stem.singing.vs_lvl2', 'Level 2: Skips'),
      3: t('stem.singing.vs_lvl3', 'Level 3: Leaps and minor keys'),
      4: t('stem.singing.vs_lvl4', 'Level 4: Chromatic notes and 6/8'),
      5: t('stem.singing.vs_lvl5', 'Level 5: Advanced'),
      6: t('stem.singing.vs_lvl6', 'Level 6: Conservatory')
    };
    var texts = {
      countIn: t('stem.singing.vs_count_in', 'Count-in…'),
      listening: t('stem.singing.vs_listening', 'Listening…'),
      singing: t('stem.singing.vs_youre_singing', 'You’re singing {note}')
    };
    var textsRef = React.useRef(texts);
    textsRef.current = texts;
    var VALUES = {
      1: t('stem.singing.vs_val_16th', 'a sixteenth'), 2: t('stem.singing.vs_val_8th', 'an eighth'), 3: t('stem.singing.vs_val_8th_dot', 'a dotted eighth'),
      4: t('stem.singing.vs_val_quarter', 'a quarter'), 6: t('stem.singing.vs_val_quarter_dot', 'a dotted quarter'), 8: t('stem.singing.vs_val_half', 'a half'),
      12: t('stem.singing.vs_val_half_dot', 'a dotted half'), 16: t('stem.singing.vs_val_whole', 'a whole'), 24: t('stem.singing.vs_val_whole_dot', 'a dotted whole')
    };

    // The "Customize the melody" choices: label + the text of every value (shared by the selects and the printed sheet).
    function ksLabel(f) {
      var n = Math.abs(f);
      var count = n === 0 ? t('stem.singing.vs_ks_none', 'No sharps or flats')
        : f > 0 ? vsFmt(n > 1 ? t('stem.singing.vs_ks_sharps', '{n} sharps') : t('stem.singing.vs_ks_sharp', '1 sharp'), { n: n })
          : vsFmt(n > 1 ? t('stem.singing.vs_ks_flats', '{n} flats') : t('stem.singing.vs_ks_flat', '1 flat'), { n: n });
      return count + ': ' + vsKeyLabel(t, { fifths: f, minor: false }) + ' / ' + vsKeyLabel(t, { fifths: f, minor: true });
    }
    var LEVEL = t('stem.singing.vs_opt_level', 'As the level sets');
    var OPTS = [
      { k: 'key', label: t('stem.singing.vs_opt_key', 'Key signature'), text: function (v) { return ksLabel(Number(v)); } },
      { k: 'mode', label: t('stem.singing.vs_opt_mode', 'Major or minor'), text: function (v) { return v === 'major' ? t('stem.singing.vs_opt_major', 'Major') : t('stem.singing.vs_opt_minor', 'Minor'); } },
      { k: 'time', label: t('stem.singing.vs_opt_time', 'Time signature'), text: function (v) { return v === '2-2' ? t('stem.singing.vs_opt_cut', '2/2 (cut time)') : v.replace('-', '/'); } },
      { k: 'range', label: t('stem.singing.vs_opt_range', 'Range'), text: function (v) { return { 4: t('stem.singing.vs_rng_5', 'A fifth'), 5: t('stem.singing.vs_rng_6', 'A sixth'), 7: t('stem.singing.vs_rng_8', 'An octave'), 8: t('stem.singing.vs_rng_9', 'A ninth'), 9: t('stem.singing.vs_rng_10', 'A tenth'), 11: t('stem.singing.vs_rng_12', 'A twelfth') }[v]; } },
      { k: 'shortest', label: t('stem.singing.vs_opt_shortest', 'Nothing shorter than'), text: function (v) { return { 4: t('stem.singing.vs_short_4', 'Quarter notes'), 2: t('stem.singing.vs_short_8', 'Eighth notes'), 1: t('stem.singing.vs_short_16', 'Sixteenth notes') }[v]; } },
      { k: 'rests', label: t('stem.singing.vs_opt_rests', 'Rests'), text: function (v) { return v === 'no' ? t('stem.singing.vs_rests_no', 'No rests') : t('stem.singing.vs_rests_yes', 'Include rests'); } },
      { k: 'start', label: t('stem.singing.vs_opt_start', 'First note'), text: function (v) { return v === 'tonic' ? t('stem.singing.vs_start_tonic', 'The tonic (key note)') : t('stem.singing.vs_start_other', 'Not the tonic'); } },
      { k: 'leap', label: t('stem.singing.vs_opt_leap', 'Biggest leap'), text: function (v) { return { 1: t('stem.singing.vs_leap_1', 'Steps only'), 2: t('stem.singing.vs_leap_3', 'Up to a third'), 4: t('stem.singing.vs_leap_5', 'Up to a fifth'), 5: t('stem.singing.vs_leap_6', 'Up to a sixth'), 7: t('stem.singing.vs_leap_8', 'Up to an octave') }[v]; } },
      { k: 'chroma', label: t('stem.singing.vs_opt_chroma', 'Chromatic notes'), text: function (v) { return { none: t('stem.singing.vs_chroma_none', 'None'), some: t('stem.singing.vs_chroma_some', 'A few'), many: t('stem.singing.vs_chroma_many', 'Many') }[v]; } },
      { k: 'dynamics', label: t('stem.singing.vs_opt_dynamics', 'Dynamics'), none: t('stem.singing.vs_dyn_none', 'None'), text: function () { return t('stem.singing.vs_dyn_yes', 'Include dynamics'); } },
      { k: 'names', label: t('stem.singing.vs_opt_names', 'Under the notes'), none: t('stem.singing.vs_names_none', 'Nothing'), text: function (v) { return { solfege: t('stem.singing.vs_names_solfege', 'Solfège (the key note is do)'), 'solfege-la': t('stem.singing.vs_names_solfege_la', 'Solfège (minor keys start on la)'), numbers: t('stem.singing.vs_names_numbers', 'Scale numbers (1 to 7)'), letters: t('stem.singing.vs_names_letters', 'Letter names') }[v]; } }
    ];
    var KEY_SYSTEMS = [
      ['', t('stem.singing.vs_akey_none', 'No answer key')],
      ['solfege', t('stem.singing.vs_akey_solfege', 'Answer key: solfège')],
      ['solfege-la', t('stem.singing.vs_akey_solfege_la', 'Answer key: solfège, minor on la')],
      ['numbers', t('stem.singing.vs_akey_numbers', 'Answer key: scale numbers')],
      ['letters', t('stem.singing.vs_akey_letters', 'Answer key: letter names')]
    ];
    var settings = { level: prefs.level, voice: voice, bars: prefs.bars, custom: custom };
    var settingsRef = React.useRef(settings);
    settingsRef.current = settings;

    // Save what a link set up (level, length, choices): a link opened in a new page load always wins.
    React.useEffect(function () {
      if (link) { set({ level: link.level, bars: link.bars, custom: prefs.custom, code: link.code }); linkSavedRef.current = true; }
    }, []);

    React.useEffect(function () {
      var alive = true;
      vsLoadOSMD().then(function (OSMD) {
        if (!alive || !scoreRef.current) return;
        osmdRef.current = OSMD;
        var narrow = window.matchMedia && window.matchMedia('(max-width: 700px)').matches;
        playerRef.current = new VS.ScorePlayer({
          OSMD: OSMD,
          container: scoreRef.current,
          zoom: narrow ? 0.75 : 1,
          osmdOptions: { drawPartNames: false, drawMetronomeMarks: true, cursorsOptions: [{ type: 0, color: '#be123c', alpha: 0.28, follow: true }] },
          onChange: function (s) { if (!s.playing && modeRef.current) finish(); }
        });
        setLoad('ready');
      }).catch(function () { if (alive) setLoad('error'); });
      // The music is drawn again on a resize or when it plays: put the chosen note's mark back.
      var timer = 0;
      var mo = typeof MutationObserver === 'function' && scoreRef.current ? new MutationObserver(function () {
        if (!editingRef.current) return;
        clearTimeout(timer);
        timer = setTimeout(function () { paintRef.current(); }, 30);
      }) : null;
      if (mo) mo.observe(scoreRef.current, { childList: true, subtree: true });
      return function () {
        alive = false;
        modeRef.current = null;
        if (mo) mo.disconnect();
        clearTimeout(timer);
        if (anRef.current) anRef.current.stop();
        if (playerRef.current) playerRef.current.destroy();
        if (tonesRef.current && tonesRef.current.hush) tonesRef.current.hush();
      };
    }, []);

    // Escape stops whatever is playing.
    React.useEffect(function () {
      if (!mode) return;
      var onKey = function (e) { if (e.key === 'Escape') stopAll(); };
      document.addEventListener('keydown', onKey);
      return function () { document.removeEventListener('keydown', onKey); };
    }, [mode]);

    // Write the melody whenever what it depends on changes. Anything that makes it another melody drops the edits.
    var sig = [prefs.level, voice.type, voice.low, voice.high, prefs.bars, code, VS_SIGHT_OPTS.filter(function (k) { return k !== 'names' && k !== 'dynamics'; }).map(function (k) { return custom[k] || ''; }).join('|')].join('/');
    var opsKey = VS.formatEdits(ops);
    React.useEffect(function () {
      if (load !== 'ready') return;
      if (lastSigRef.current !== null && lastSigRef.current !== sig && opsRef.current.length) {
        lastSigRef.current = sig;
        pendRef.current = null;
        setOps([]);
        return;
      }
      lastSigRef.current = sig;
      var player = playerRef.current;
      stopAll();
      var edits = VS.parseEdits(opsRef.current);
      var m;
      try {
        m = vsSightWrite(code, settingsRef.current, undefined, edits);
      } catch (e) {
        setErr(vsSightSpecKey(custom)
          ? t('stem.singing.vs_write_failed_custom', 'A melody could not be written with these choices. Change one of them, or press “Back to the level’s own choices”.')
          : t('stem.singing.vs_write_failed', 'That melody could not be written. Try a new melody.'));
        return;
      }
      // Changes that did nothing (a note that isn't there, a move off the staff) are forgotten.
      var kept = edits.filter(function (x, k) { return m.applied && m.applied[k]; });
      if (kept.length !== edits.length) opsRef.current = kept;
      var pend = pendRef.current;
      pendRef.current = null;
      melRef.current = m;
      if (typeof window !== 'undefined' && window.__vsTest) window.__vsTest.melody = m; // test seam (harness only)
      setErr('');
      setResult(null);
      setShareLink('');
      var all = m.notes;
      if (chosenRef.current > all.length - 1) setChosen(all.length - 1);
      player.load(m.xml).then(function () {
        player.setTempo(prefsRef.current.speed / 100);
        var bars = {};
        all.forEach(function (n) { bars[n.bar] = 1; });
        setMeta({ key: m.key, meter: m.meter, notes: all.filter(function (n) { return !n.rest; }).length, first: VS.spelledName(all.find(function (n) { return !n.rest; })), bars: Object.keys(bars).length, edited: kept.length > 0, count: all.length, rev: Math.random() });
        if (kept.length !== edits.length) setOpsState(kept);
        if (pend) {
          if (kept.length < pend.want) { if (p.announce) p.announce(t('stem.singing.vs_edit_cant', 'That can’t be done here.')); }
          else { var n = all[chosenRef.current]; sound(n); if (p.announce && pend.done) p.announce(pend.done(n)); }
        }
      });
      if ((p.prefs || {}).code !== code) set({ code: code });
    }, [load, sig, opsKey, custom.names || '', custom.dynamics || '']);

    // The chosen note or rest is gold while editing.
    function drawn() { return scoreRef.current ? Array.prototype.slice.call(scoreRef.current.querySelectorAll('svg .vf-stavenote')) : []; }
    function paintChosen() {
      drawn().forEach(function (g, i) {
        var fill = editingRef.current && i === chosenRef.current ? VS_GOLD : '';
        Array.prototype.forEach.call(g.querySelectorAll('.vf-notehead, .vf-notehead *'), function (k) { k.style.fill = fill; });
      });
    }
    paintRef.current = paintChosen;
    React.useEffect(function () { paintChosen(); }, [editing, chosen, meta]);

    function ensureMic() {
      if (anRef.current) return Promise.resolve(anRef.current);
      var a = new VS.VoiceAnalyzer({ mode: 'voice' });
      if (a.setIgnore) a.setIgnore(function () { return !!(tonesRef.current && tonesRef.current.sounding && tonesRef.current.sounding()); });
      a.onFrame(function (f) {
        if (modeRef.current !== 'sing' || !playerRef.current) return;
        var player = playerRef.current;
        var tm = player.scoreTime() - (0.06 + Math.max(0, (f.lag || 0) - 0.02)) * player.tempo; // frames arrive a little after the sound
        var now = performance.now();
        var showText = now - liveAtRef.current > 150;
        if (tm < 0) { if (showText) { liveAtRef.current = now; setLive(textsRef.current.countIn); } return; }
        framesRef.current.push({ t: tm, midi: f.voiced ? f.midi : null });
        if (showText) {
          liveAtRef.current = now;
          setLive(prefsRef.current.showNote && f.voiced ? vsFmt(textsRef.current.singing, { note: f.note }) : textsRef.current.listening);
        }
      });
      return a.startMicrophone().then(function () { anRef.current = a; return a; });
    }

    function stopAll() {
      var was = modeRef.current;
      modeRef.current = null;
      setMode(null);
      setLive('');
      if (playerRef.current && playerRef.current.playing) playerRef.current.pause();
      if (was === 'sing' && framesRef.current.length) grade();
    }
    function finish() {
      var was = modeRef.current;
      modeRef.current = null;
      setMode(null);
      setLive('');
      if (was === 'sing') grade();
      if (playerRef.current) playerRef.current.stop();
    }
    function sing() {
      if (modeRef.current === 'sing') { stopAll(); return; }
      stopAll();
      setErr('');
      if (editingRef.current) setEditing(false);
      ensureMic().then(function () {
        var player = playerRef.current;
        framesRef.current = [];
        setResult(null);
        player.markVoiceNotes();
        player.stop();
        player.setPart('voice', false);
        player.setClick(!!prefsRef.current.click);
        modeRef.current = 'sing';
        setMode('sing');
        setLive(textsRef.current.countIn);
        if (p.announce) p.announce(t('stem.singing.vs_sr_count_in', 'Count-in, then sing.'));
        player.play({ countIn: true });
      }).catch(function (e) { setErr(vsMicError(t, e)); });
    }
    function hear() {
      if (modeRef.current === 'hear') { stopAll(); return; }
      stopAll();
      var player = playerRef.current;
      player.markVoiceNotes();
      player.stop();
      player.setPart('voice', true);
      player.setClick(false);
      modeRef.current = 'hear';
      setMode('hear');
      player.play();
    }
    function tones() {
      if (!tonesRef.current) tonesRef.current = new VS.Tones();
      return tonesRef.current;
    }
    function keyAndNote() {
      stopAll();
      var m = melRef.current;
      if (!m) return;
      var tn = tones();
      tn.ready().then(function (ctx) {
        var t0 = ctx.currentTime + 0.05;
        var third = m.key.minor ? 3 : 4;
        var root = m.tonicMidi;
        while (root - m.firstMidi > 7) root -= 12;
        while (m.firstMidi - root > 12) root += 12;
        [0, third, 7, 12].forEach(function (s, i) { tn.piano(root + s, t0 + i * 0.32, 0.5, 0.8); });
        tn.chord([root, root + third, root + 7], t0 + 1.4, 1.2);
        tn.piano(m.firstMidi, t0 + 2.9, 1.4, 1);
      });
      if (p.announce && meta) p.announce(vsKeyLabel(t, m.key) + '. ' + vsFmt(t('stem.singing.vs_first_note', 'First note {note}.'), { note: meta.first }));
    }
    function sound(n) {
      if (!n || n.rest) return;
      var tn = tones();
      tn.ready().then(function (ctx) { tn.piano(n.midi, ctx.currentTime + 0.03, 0.7, 0.9); });
    }

    function bestKey() {
      var s = settingsRef.current;
      var own = vsSightSpecKey(s.custom);
      return s.level + ':' + s.voice.type + ':' + codeRef.current + (s.bars ? ':len=' + s.bars : '') + (own ? ':' + own : '') + (opsRef.current.length ? ':edit=' + VS.formatEdits(opsRef.current) : '');
    }
    function grade() {
      var player = playerRef.current;
      var m = melRef.current;
      var frames = framesRef.current;
      if (!player || !m || !frames.length) return;
      var reached = frames[frames.length - 1].t;
      var notes = player.voiceNotes().filter(function (n) { return n.sec + n.dur * 0.5 < reached; });
      if (!notes.length) return;
      var sung = m.notes.filter(function (n) { return !n.rest; });
      var spelling = m.key.fifths > 0 || m.key.minor ? 'sharps' : m.key.fifths < 0 ? 'flats' : undefined;
      var grades = VS.gradeSung(notes, frames);
      var count = { tune: 0, near: 0, wrong: 0, missed: 0 };
      var problems = [];
      grades.forEach(function (g, i) {
        count[g.grade]++;
        var where = vsFmt(t('stem.singing.vs_where', 'Bar {bar}, {note}'), { bar: (sung[i] ? sung[i].bar : 0) + 1, note: sung[i] ? VS.spelledName(sung[i]) : VS.noteLabel(notes[i].midi) });
        if (g.grade === 'missed') problems.push(where + ': ' + t('stem.singing.vs_not_heard', 'not heard'));
        else if (g.grade === 'near') problems.push(where + ': ' + (g.cents > 0 ? t('stem.singing.vs_bit_sharp', 'right note, a little sharp') : t('stem.singing.vs_bit_flat', 'right note, a little flat')));
        else if (g.grade === 'wrong') {
          var steps = g.sungMidi - notes[i].midi;
          var tmpl = Math.abs(steps) === 1
            ? (steps > 0 ? t('stem.singing.vs_sang_high_1', 'you sang {note} (a half step high)') : t('stem.singing.vs_sang_low_1', 'you sang {note} (a half step low)'))
            : (steps > 0 ? t('stem.singing.vs_sang_high', 'you sang {note} ({n} half steps high)') : t('stem.singing.vs_sang_low', 'you sang {note} ({n} half steps low)'));
          problems.push(where + ': ' + vsFmt(tmpl, { note: VS.noteLabel(g.sungMidi, spelling), n: Math.abs(steps) }));
        }
      });
      player.markVoiceNotes(grades.map(function (g) { return VS_GRADE_COLORS[g.grade]; }));
      var pct = Math.round((100 * (count.tune + count.near * 0.75)) / notes.length);
      var bk = bestKey();
      var before = (prefsRef.current.best || {})[bk] || 0;
      var best = Math.max(pct, before);
      if (pct > before) {
        var nb = Object.assign({}, prefsRef.current.best || {});
        nb[bk] = pct;
        var keys = Object.keys(nb);
        if (keys.length > 60) delete nb[keys[0]];
        p.savePrefs(Object.assign({}, p.prefs || {}, { best: nb }));
      }
      var r = { counted: notes.length, right: count.tune + count.near, pct: pct, best: best, count: count, problems: problems };
      setResult(r);
      if (p.announce) p.announce(vsFmt(t('stem.singing.vs_score_line', '{right} of {total} notes right · {pct}%'), { right: r.right, total: r.counted, pct: pct }));
      if (pct >= 80 && p.awardXP) p.awardXP('singing_sight_levels', 10, 'Singing: sight-singing level ' + prefsRef.current.level);
    }

    // ---- Choosing another melody ----
    function newMelody(next) {
      setVoiceFromLink('');
      setCode(next);
    }
    function setOpt(k, v) {
      var nc = Object.assign({}, custom);
      if (v) nc[k] = v; else delete nc[k];
      set({ custom: nc });
      if (p.announce) {
        p.announce(k === 'names' ? (v ? t('stem.singing.vs_same_names_on', 'The same melody, with note names under the notes.') : t('stem.singing.vs_same_names_off', 'The same melody, without note names.'))
          : k === 'dynamics' ? (v ? t('stem.singing.vs_same_dyn_on', 'The same melody, with dynamics.') : t('stem.singing.vs_same_dyn_off', 'The same melody, without dynamics.'))
            : t('stem.singing.vs_written_again', 'Melody written again with your choice.'));
      }
    }
    function resetOpts() {
      set({ custom: custom.names ? { names: custom.names } : {} }); // note names are a way of reading, not a choice about the melody
      if (p.announce) p.announce(t('stem.singing.vs_back_to_level', 'Back to the level’s own choices.'));
    }

    // ---- A link to this exercise ----
    function copyLink() {
      var s = settingsRef.current;
      var q = new URLSearchParams();
      q.set('tool', 'singing'); q.set('tab', 'sightread');
      q.set('level', String(s.level)); q.set('voice', s.voice.type); q.set('code', codeRef.current);
      if (s.bars) q.set('len', String(s.bars));
      VS_SIGHT_OPTS.forEach(function (k) { if (s.custom[k]) q.set(k, s.custom[k]); });
      if (opsRef.current.length) q.set('edit', VS.formatEdits(opsRef.current));
      var url = window.location.origin + window.location.pathname + '?' + q.toString().replace(/%3A/gi, ':').replace(/%2C/gi, ',');
      setShareLink(url);
      try { Promise.resolve((window.StemLab && window.StemLab.writeClipboard || function (value) { return navigator.clipboard.writeText(value); })(url)).then(function () { if (p.announce) p.announce(t('stem.singing.vs_lib_link_copied', 'Link copied.')); }, function () { /* the box shows it */ }); } catch (e) { console.warn('[Singing] share link clipboard write failed:', (e && e.name) || 'Error'); }
    }

    // ---- Edit notes ----
    function setEditing(on) {
      editingRef.current = on;
      setEditingState(on);
      if (on) {
        stopAll();
        setResult(null);
        if (playerRef.current) playerRef.current.markVoiceNotes(); // no grade colours while editing
      }
    }
    function choose(i) {
      var m = melRef.current;
      if (!m) return;
      i = Math.max(0, Math.min(m.notes.length - 1, i));
      setChosen(i);
      sound(m.notes[i]);
    }
    // One change to the chosen note or rest; the melody is written again and what happened is said.
    function change(op, done) {
      var list = opsRef.current.slice();
      var last = list[list.length - 1];
      if (op.t === 'p' && last && last.t === 'p' && last.i === op.i) {
        // Several moves of the same note are one change (and a move there and back is none).
        var merged = { t: 'p', i: op.i, s: last.s + op.s };
        var a = op.a !== undefined ? op.a : op.s ? undefined : last.a;
        if (a !== undefined) merged.a = a;
        list.pop();
        if (merged.s !== 0 || merged.a !== undefined) list.push(merged);
      } else list.push(op);
      pendRef.current = { want: list.length, done: done };
      setOps(list);
    }
    function here() { var m = melRef.current; return m && m.notes[chosenRef.current]; }
    function pitch(steps, accidental) {
      var n = here();
      if (!n || n.rest) return;
      var op = accidental === undefined ? { t: 'p', i: chosenRef.current, s: steps } : { t: 'p', i: chosenRef.current, s: 0, a: Math.max(-1, Math.min(1, (n.shift || 0) + accidental)) };
      change(op, function (x) { return vsFmt(t('stem.singing.vs_edit_now', 'Now {note}.'), { note: VS.spelledName(x) }); });
    }
    function undo() {
      var list = opsRef.current.slice(0, -1);
      pendRef.current = { want: list.length, done: function () { return list.length ? vsFmt(t('stem.singing.vs_edit_undone_n', 'Undone. Changes left: {n}.'), { n: list.length }) : t('stem.singing.vs_edit_undone_all', 'Undone. The melody is as written.'); } };
      setOps(list);
    }
    function clearEdits() {
      pendRef.current = { want: 0, done: function () { return t('stem.singing.vs_edit_cleared', 'The melody is as written again.'); } };
      setOps([]);
    }
    function onScoreClick(e) {
      if (!editingRef.current) return;
      var best = -1;
      var near = Infinity;
      drawn().forEach(function (g, i) {
        var r = (g.querySelector('.vf-notehead') || g).getBoundingClientRect();
        // A tap above or below counts for that note (its stem, the space over the staff).
        var d = Math.hypot(e.clientX - (r.left + r.width / 2), (e.clientY - (r.top + r.height / 2)) * 0.3);
        if (d < near) { near = d; best = i; }
      });
      if (best >= 0 && near <= 28) choose(best);
    }
    function onEditKey(e) {
      var m = melRef.current;
      if (!m || e.target.tagName === 'SELECT') return;
      if (e.key === 'ArrowLeft' && chosenRef.current > 0) choose(chosenRef.current - 1);
      else if (e.key === 'ArrowRight' && chosenRef.current < m.notes.length - 1) choose(chosenRef.current + 1);
      else if (e.key === 'ArrowUp') pitch(1);
      else if (e.key === 'ArrowDown') pitch(-1);
      else return;
      e.preventDefault();
    }

    // ---- Printing: a new window holding the sheet (or a downloaded page when pop-ups are blocked) ----
    function specLine() {
      var s = settingsRef.current;
      var m = melRef.current;
      var spec = [vsFmt(t('stem.singing.vs_level_n', 'Level {n}'), { n: s.level }), voiceLabels[s.voice.type]];
      var keyed = s.custom.key && s.custom.mode;
      if (keyed && m) spec.push(vsFmt(t('stem.singing.vs_print_key', 'Key: {key}'), { key: vsKeyLabel(t, m.key) }));
      OPTS.forEach(function (o) {
        var v = s.custom[o.k];
        if (!v || o.k === 'names' || (keyed && (o.k === 'key' || o.k === 'mode'))) return;
        spec.push(o.k === 'dynamics' ? t('stem.singing.vs_print_with_dyn', 'With dynamics') : o.label + ': ' + o.text(v));
      });
      if (s.bars) spec.push(vsFmt(t('stem.singing.vs_print_bars', '{n} bars'), { n: s.bars }));
      return spec.join(' · ');
    }
    // Each melody drawn off screen at paper width, kept as its SVG.
    function drawForPaper(holder, m) {
      var box = document.createElement('div');
      holder.appendChild(box);
      var pl = new VS.ScorePlayer({ OSMD: osmdRef.current, container: box, zoom: 0.9, osmdOptions: { autoResize: false, followCursor: false, drawPartNames: false, drawMetronomeMarks: true } });
      var rules = pl.osmd && pl.osmd.EngravingRules;
      if (rules) Object.assign(rules, { PageTopMargin: 1.5, PageBottomMargin: 1, PageLeftMargin: 1, PageRightMargin: 1 });
      return pl.load(m.xml).then(function () {
        var svg = box.querySelector('svg');
        if (svg && !svg.getAttribute('viewBox') && svg.getAttribute('width')) svg.setAttribute('viewBox', '0 0 ' + parseFloat(svg.getAttribute('width')) + ' ' + parseFloat(svg.getAttribute('height')));
        var out = svg ? new XMLSerializer().serializeToString(svg) : '';
        pl.destroy();
        return out;
      }, function (e) { pl.destroy(); throw e; });
    }
    function makeSheet(count, system) {
      var s = settingsRef.current;
      var m0 = melRef.current;
      var edits = opsRef.current;
      var codes = [codeRef.current];
      while (codes.length < count) { var nc = VS.newCode(); if (codes.indexOf(nc) < 0) codes.push(nc); }
      var spec = specLine();
      var num = function (i) { return count > 1 ? (i + 1) + '.  ' : ''; };
      var holder = document.createElement('div');
      holder.setAttribute('aria-hidden', 'true');
      holder.style.cssText = 'position:absolute;left:-10000px;top:0;width:690px;background:#fff';
      document.body.appendChild(holder);
      var items = [];
      var keyItems = [];
      var chain = Promise.resolve();
      codes.forEach(function (cd, i) {
        chain = chain.then(function () {
          var m = i === 0 ? m0 : vsSightWrite(cd, s);
          var cap = num(i) + vsKeyLabel(t, m.key) + ' · ' + m.meter + ' · ' + vsFmt(t('stem.singing.vs_print_exercise', 'exercise {code}'), { code: cd }) + (i === 0 && edits.length ? ' ' + t('stem.singing.vs_print_edited', '(edited: share its link)') : '');
          return drawForPaper(holder, m).then(function (svg) { items.push({ cap: cap, svg: svg }); });
        });
      });
      if (system) codes.forEach(function (cd, i) {
        chain = chain.then(function () {
          var m = vsSightWrite(cd, s, system, i === 0 ? edits : undefined);
          var first = m.notes.find(function (n) { return !n.rest; });
          var cap = num(i) + vsKeyLabel(t, m.key) + ' · ' + m.meter + ' · ' + vsFmt(t('stem.singing.vs_print_exercise', 'exercise {code}'), { code: cd }) + ' · ' + vsFmt(t('stem.singing.vs_print_starts', 'starts on {note}'), { note: VS.spelledName(first) });
          return drawForPaper(holder, m).then(function (svg) { keyItems.push({ cap: cap, svg: svg }); });
        });
      });
      return chain.then(function () {
        holder.remove();
        var block = function (list) { return list.map(function (it) { return '<div class="item"><p class="cap">' + vsEsc(it.cap) + '</p>' + it.svg + '</div>'; }).join(''); };
        var sysName = '';
        KEY_SYSTEMS.forEach(function (k) { if (k[0] === system) sysName = k[1]; });
        var title = count > 1 ? t('stem.singing.vs_print_title_many', 'Sight-Singing') : t('stem.singing.vs_print_title_one', 'Sight-Singing Melody');
        var _vsLang = vsEsc((document.documentElement && document.documentElement.lang) || 'en');
        var _vsRtl = (document.documentElement && document.documentElement.dir === 'rtl') || /^(?:ar|he|iw|fa|prs|ur|ps|sd|ug|yi|dv|ckb|ku)(?:-|$)/i.test(_vsLang);
        return '<!doctype html><html lang="' + _vsLang + '"' + (_vsRtl ? ' dir="rtl"' : '') + '><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data: blob:; font-src data:; base-uri \'none\'; form-action \'none\'; object-src \'none\'"><meta name="referrer" content="no-referrer"><title>' + vsEsc(title + ' · ' + codes[0]) + '</title><style>' +
          '@page{margin:0}html,body{margin:0;background:#fff;color:#111}body{font-family:Georgia,"Times New Roman",serif}' +
          '.sheet{padding:0.5in;-webkit-box-decoration-break:clone;box-decoration-break:clone}h1{font-size:20pt;margin:0 0 6pt}' +
          '.name{font-size:12pt;margin:0 0 6pt}.spec{font-size:9.5pt;color:#333;margin:0 0 10pt}.item{break-inside:avoid;page-break-inside:avoid;margin:0 0 4pt}' +
          '.cap{font-size:10pt;font-weight:bold;margin:6pt 0 0}svg{display:block;max-width:100%;height:auto}.foot{font-size:9pt;color:#444;margin-top:10pt}' +
          '.key{break-before:page;page-break-before:always}@media screen{body{background:#e5e7eb}.sheet{max-width:7.5in;margin:16px auto;background:#fff;box-shadow:0 1px 6px rgba(0,0,0,.2)}}' +
          '</style></head><body><div class="sheet"><h1>' + vsEsc(title) + '</h1><p class="name">' + vsEsc(t('stem.singing.vs_print_name', 'Name ______________________   Date ____________')) + '</p><p class="spec">' + vsEsc(spec) + '</p>' +
          block(items) +
          '<p class="foot">' + vsEsc(count > 1 ? t('stem.singing.vs_print_foot_many', 'To hear one of these: open the Singing Lab in AlloFlow, Sight Reading, choose the same settings and type its exercise code.') : t('stem.singing.vs_print_foot_one', 'To hear it: open the Singing Lab in AlloFlow, Sight Reading, choose the same settings and type the exercise code.')) + '</p>' +
          (system ? '<div class="key"><h1>' + vsEsc(t('stem.singing.vs_print_answer_key', 'Answer key')) + '</h1><p class="spec">' + vsEsc(sysName.replace(/^[^:]*:\s*/, '').replace(/^./, function (ch) { return ch.toUpperCase(); }) + ' · ' + spec) + '</p>' + block(keyItems) + '</div>' : '') +
          '</div></body></html>';
      }, function (e) { holder.remove(); throw e; });
    }
    function printSheet() {
      if (!melRef.current || !osmdRef.current || printing) return;
      stopAll();
      var count = Math.min(12, Math.max(1, Number(prefs.printCount) || 1));
      var system = prefs.printKey || '';
      setNote('');
      setPrinting(true);
      // The window is opened inside the click: one opened after the music is drawn would count as a pop-up.
      var w = null;
      try { w = window.open('', '_blank'); } catch (e) { w = null; }
      try { if (w) w.opener = null; } catch (_) {}
      try { if (w && w.document) w.document.write('<p style="font-family:system-ui,sans-serif;margin:2em">' + vsEsc(t('stem.singing.vs_print_preparing', 'Getting the page ready…')) + '</p>'); } catch (e) { w = null; }
      makeSheet(count, system).then(function (html) {
        if (w && !w.closed) {
          w.document.open();
          w.document.write(html);
          w.document.close();
          setTimeout(function () { try { if (w && !w.closed) w.print(); } catch (_) {} }, 250);
          setNote(t('stem.singing.vs_print_opened', 'The page to print opened in a new window.'));
        } else {
          var url = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
          var a = document.createElement('a');
          a.href = url; a.download = 'sight-singing-' + codeRef.current + '.html';
          var okD = false;
          try { document.body.appendChild(a); a.click(); okD = true; } finally { if (a.parentNode) a.parentNode.removeChild(a); setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, okD ? 2000 : 0); }
          if (okD) setNote(t('stem.singing.vs_print_downloaded', 'This browser blocked the print window, so the page was downloaded instead: open the file and it prints.'));
        }
        if (p.announce) p.announce(t('stem.singing.vs_print_ready', 'Ready to print.'));
      }).catch(function () {
        try { if (w && !w.closed) w.close(); } catch (e) { /* gone */ }
        setErr(t('stem.singing.vs_print_failed', 'The page to print could not be made. Try again.'));
      }).then(function () { setPrinting(false); });
    }

    var dark = p.isDark || p.isContrast;
    // (max-w-full + wrapping labels: the longest choices, "7 sharps: C♯ major / A♯ minor", are wider than a phone at the host's 16 px)
    var selCls = 'px-2 py-1 rounded-lg text-xs font-semibold border max-w-full min-w-0 ' + (dark ? 'bg-slate-800 border-slate-500 text-slate-100' : 'bg-white border-slate-400 text-slate-800');
    var lab = 'inline-flex flex-wrap items-center gap-1.5 text-xs font-bold max-w-full ' + (dark ? 'text-slate-200' : 'text-slate-700');
    var linkBtn = 'text-xs font-bold underline underline-offset-2 ' + (p.isContrast ? 'disabled:opacity-70 ' : 'disabled:opacity-50 ') + (dark ? 'text-rose-300' : 'text-rose-800');
    var editBtn = 'px-2 py-1 rounded-lg text-xs font-bold border disabled:opacity-40 ' + (dark ? 'bg-slate-800 border-slate-500 text-slate-100' : 'bg-white border-slate-400 text-slate-800');
    var alertCls = 'text-sm font-bold m-0 ' + (dark ? 'text-rose-300' : 'text-rose-700');
    var ready = load === 'ready' && meta;
    var nOwn = VS_SIGHT_OPTS.filter(function (k) { return k !== 'names' && custom[k]; }).length;
    var mel = melRef.current;
    var cur = ready && mel && editing ? mel.notes[Math.min(chosen, mel.notes.length - 1)] : null;
    var nxt = cur ? mel.notes[Math.min(chosen, mel.notes.length - 1) + 1] : null;
    var editNow = cur ? vsFmt(t('stem.singing.vs_edit_place', '{i} of {n}: {what}.'), {
      i: chosen + 1, n: mel.notes.length,
      what: cur.rest ? vsFmt(t('stem.singing.vs_edit_rest', '{value} rest'), { value: VALUES[cur.dur] || '' }) : vsFmt(t('stem.singing.vs_edit_note', '{note}, {value} note'), { note: VS.spelledName(cur), value: VALUES[cur.dur] || '' })
    }) + ' ' + (ops.length ? vsFmt(t('stem.singing.vs_edit_count', 'Changes so far: {n}.'), { n: ops.length }) : t('stem.singing.vs_edit_none', 'Nothing changed yet.')) : '';

    return h('div', { className: 'space-y-3' },
      h('div', { className: c.cardClass + ' space-y-3' },
        h('div', { className: 'flex flex-wrap items-center gap-x-4 gap-y-2' },
          h('label', { className: lab }, t('stem.singing.vs_level', 'Level'),
            h('select', { className: selCls, value: String(prefs.level), onChange: function (e) { setVoiceFromLink(''); set({ level: Number(e.target.value) }); } },
              [1, 2, 3, 4, 5, 6].map(function (l) { return h('option', { key: l, value: String(l) }, levelNames[l]); }))),
          h('label', { className: lab }, t('stem.singing.vs_length', 'Length'),
            h('select', { 'data-sight-bars': '', className: selCls, value: prefs.bars ? String(prefs.bars) : '', onChange: function (e) { set({ bars: Number(e.target.value) || 0 }); } },
              h('option', { value: '' }, LEVEL),
              h('option', { value: '4' }, t('stem.singing.vs_len_4', 'One line (4 bars)')),
              h('option', { value: '8' }, t('stem.singing.vs_len_8', 'Two lines (8 bars)')),
              h('option', { value: '16' }, t('stem.singing.vs_len_16', 'Half a page (16 bars)')),
              h('option', { value: '32' }, t('stem.singing.vs_len_32', 'A full page (32 bars)')))),
          h('label', { className: lab }, t('stem.singing.vs_voice_type', 'Voice'),
            h('select', { className: selCls, value: voice.type, onChange: function (e) { setVoiceFromLink(''); p.setVoice({ type: e.target.value, source: 'type' }); } },
              Object.keys(VS.VOICE_TYPES).map(function (k) { return h('option', { key: k, value: k }, voiceLabels[k]); }))),
          h('label', { className: lab }, vsFmt(t('stem.singing.vs_speed', 'Speed {n}%'), { n: prefs.speed }),
            h('input', { type: 'range', min: 50, max: 130, step: 5, value: prefs.speed, className: 'accent-rose-600',
              onChange: function (e) { var v = Number(e.target.value); set({ speed: v }); if (playerRef.current) playerRef.current.setTempo(v / 100); } })),
          h('label', { className: lab }, h('input', { type: 'checkbox', className: 'w-4 h-4 accent-rose-600', checked: !!prefs.click, onChange: function (e) { set({ click: e.target.checked }); } }), t('stem.singing.vs_click', 'Click while I sing')),
          h('label', { className: lab }, h('input', { type: 'checkbox', className: 'w-4 h-4 accent-rose-600', checked: !!prefs.showNote, onChange: function (e) { set({ showNote: e.target.checked }); } }), t('stem.singing.vs_show_note', 'Show my note'))),
        h('details', { 'data-sight-custom': '', open: customOpen, onToggle: function (e) { setCustomOpen(e.target.open); }, className: 'rounded-lg border p-2 ' + (dark ? 'border-slate-600' : 'border-slate-300') },
          h('summary', { className: 'cursor-pointer text-sm font-bold ' + (dark ? 'text-slate-100' : 'text-slate-800') },
            t('stem.singing.vs_customize', 'Customize the melody'), ' ',
            h('span', { className: 'font-normal text-xs ' + (dark ? 'text-slate-300' : 'text-slate-600') }, nOwn
              ? vsFmt(nOwn > 1 ? t('stem.singing.vs_custom_n', '{n} of your own choices') : t('stem.singing.vs_custom_1', '1 of your own choices'), { n: nOwn })
              : t('stem.singing.vs_custom_hint', 'key, time signature, range, note values, rests, dynamics'))),
          h('div', { className: 'flex flex-wrap items-center gap-x-4 gap-y-2 pt-2' },
            OPTS.map(function (o) {
              return h('label', { key: o.k, className: lab }, o.label,
                h('select', { 'data-sight-opt': o.k, className: selCls, value: custom[o.k] || '', onChange: function (e) { setOpt(o.k, e.target.value); } },
                  h('option', { value: '' }, o.none || LEVEL),
                  vsSightValues(o.k).map(function (v) { return h('option', { key: v, value: v }, o.text(v)); })));
            }),
            nOwn > 0 && h('button', { type: 'button', className: c.btnSecondary, onClick: resetOpts }, t('stem.singing.vs_custom_reset', 'Back to the level’s own choices')))),
        h('div', { className: 'flex flex-wrap gap-2' },
          h('button', { type: 'button', 'data-sight-sing': '', className: c.btnPrimary, disabled: !ready, onClick: sing }, mode === 'sing' ? t('stem.singing.vs_stop', 'Stop') : '🎤 ' + t('stem.singing.vs_sing_it', 'Sing it')),
          h('button', { type: 'button', className: c.btnSecondary, disabled: !ready, onClick: keyAndNote }, t('stem.singing.vs_key_first', 'Key + first note')),
          h('button', { type: 'button', 'data-sight-hear': '', className: c.btnSecondary, disabled: !ready, onClick: hear }, mode === 'hear' ? t('stem.singing.vs_stop', 'Stop') : t('stem.singing.vs_hear_it', 'Hear it')),
          h('button', { type: 'button', 'data-sight-new': '', className: c.btnSecondary, disabled: !ready, onClick: function () { newMelody(VS.newCode()); } }, t('stem.singing.vs_new_melody', 'New melody')),
          h('button', { type: 'button', className: c.btnSecondary, disabled: !ready, onClick: function () { newMelody('D' + VS.todayStamp()); } }, t('stem.singing.vs_today', 'Today’s melody')))),
      h('div', { className: 'flex flex-wrap items-baseline justify-between gap-2' },
        h('p', { 'data-sight-title': '', className: c.headingClass + ' text-sm m-0' }, meta
          ? [vsFmt(t('stem.singing.vs_level_n', 'Level {n}'), { n: prefs.level }), vsKeyLabel(t, meta.key), meta.meter, vsFmt(t('stem.singing.vs_print_bars', '{n} bars'), { n: meta.bars }), voiceLabels[voice.type]].join(' · ') + (meta.edited ? ' · ' + t('stem.singing.vs_edited', 'edited') : '')
          : (load === 'error' ? '' : t('stem.singing.vs_loading_music', 'Loading the music display…'))),
        h('form', { className: 'flex items-center gap-2', onSubmit: function (e) {
          e.preventDefault();
          var v = codeInput.toUpperCase().replace(/[^0-9A-Z]/g, '').slice(0, 12);
          if (v) { newMelody(v); setCodeInput(''); }
        } },
          h('span', { className: c.subTextClass }, vsFmt(t('stem.singing.vs_exercise_code', 'Exercise {code}'), { code: code })),
          h('input', { type: 'text', value: codeInput, maxLength: 12, placeholder: t('stem.singing.vs_have_code', 'Have a code?'), 'aria-label': t('stem.singing.vs_code_label', 'Exercise code'),
            onChange: function (e) { setCodeInput(e.target.value); }, className: selCls + ' w-40 uppercase' }),
          h('button', { type: 'submit', className: c.btnSecondary }, t('stem.singing.vs_go', 'Go')))),
      h('div', { className: 'flex flex-wrap items-center gap-x-4 gap-y-2' },
        h('button', { type: 'button', 'data-sight-link': '', className: linkBtn, disabled: !ready, onClick: copyLink }, t('stem.singing.vs_copy_link', 'Copy a link to this melody')),
        h('button', { type: 'button', 'data-sight-edit': '', className: linkBtn, disabled: !ready, 'aria-expanded': editing ? 'true' : 'false', onClick: function () { setEditing(!editingRef.current); } },
          editing ? t('stem.singing.vs_edit_close', 'Done editing') : t('stem.singing.vs_edit_open', 'Edit notes')),
        h('span', { className: 'inline-flex flex-wrap items-center gap-2' },
          h('select', { 'data-sight-print-count': '', className: selCls, 'aria-label': t('stem.singing.vs_print_what', 'What to print'), value: String(prefs.printCount || 1), onChange: function (e) { set({ printCount: Number(e.target.value) }); } },
            h('option', { value: '1' }, t('stem.singing.vs_print_1', 'This melody')),
            [4, 6, 8, 12].map(function (n) { return h('option', { key: n, value: String(n) }, vsFmt(t('stem.singing.vs_print_n', 'A sheet of {n} melodies'), { n: n })); })),
          h('select', { 'data-sight-print-key': '', className: selCls, 'aria-label': t('stem.singing.vs_print_key_label', 'Answer key'), value: prefs.printKey || '', onChange: function (e) { set({ printKey: e.target.value }); } },
            KEY_SYSTEMS.map(function (k) { return h('option', { key: k[0], value: k[0] }, k[1]); })),
          h('button', { type: 'button', 'data-sight-print': '', className: c.btnSecondary, disabled: !ready || printing, onClick: printSheet }, printing ? t('stem.singing.vs_print_busy', 'Getting ready…') : '🖨 ' + t('stem.singing.vs_print', 'Print')))),
      shareLink && h('label', { className: lab + ' w-full' }, t('stem.singing.vs_link_label', 'Link'),
        h('input', { type: 'text', readOnly: true, value: shareLink, 'data-sight-link-box': '', className: selCls + ' flex-1 min-w-0', onFocus: function (e) { e.target.select(); } })),
      note && h('p', { role: 'status', className: c.subTextClass + ' m-0' }, note),
      editing && h('div', { 'data-sight-editbar': '', className: 'rounded-lg border p-2 space-y-2 ' + (dark ? 'border-amber-400 bg-slate-900' : 'border-amber-500 bg-amber-50'), onKeyDown: onEditKey },
        h('p', { 'data-sight-edit-now': '', className: 'text-sm font-bold m-0 ' + (dark ? 'text-amber-200' : 'text-amber-900') }, editNow || t('stem.singing.vs_edit_tap', 'Tap a note or a rest in the music, then change it.')),
        h('div', { className: 'flex flex-wrap gap-2', role: 'group', 'aria-label': t('stem.singing.vs_edit_group', 'Change the chosen note or rest') },
          h('button', { type: 'button', 'data-e': 'prev', className: editBtn, disabled: !cur || chosen === 0, onClick: function () { choose(chosen - 1); } }, '◀ ' + t('stem.singing.vs_edit_prev', 'Before')),
          h('button', { type: 'button', 'data-e': 'next', className: editBtn, disabled: !cur || chosen >= mel.notes.length - 1, onClick: function () { choose(chosen + 1); } }, t('stem.singing.vs_edit_next', 'Next') + ' ▶'),
          h('span', { className: 'inline-flex flex-wrap gap-2', role: 'group', 'aria-label': t('stem.singing.vs_edit_pitch', 'Pitch') },
            h('button', { type: 'button', 'data-e': 'up', className: editBtn, disabled: !cur || cur.rest, onClick: function () { pitch(1); } }, t('stem.singing.vs_edit_up', 'Up a step')),
            h('button', { type: 'button', 'data-e': 'down', className: editBtn, disabled: !cur || cur.rest, onClick: function () { pitch(-1); } }, t('stem.singing.vs_edit_down', 'Down a step')),
            h('button', { type: 'button', 'data-e': 'sharp', className: editBtn, disabled: !cur || cur.rest, onClick: function () { pitch(0, 1); } }, t('stem.singing.vs_edit_sharp', 'Raise (♯)')),
            h('button', { type: 'button', 'data-e': 'flat', className: editBtn, disabled: !cur || cur.rest, onClick: function () { pitch(0, -1); } }, t('stem.singing.vs_edit_flat', 'Lower (♭)'))),
          h('span', { className: 'inline-flex flex-wrap gap-2', role: 'group', 'aria-label': t('stem.singing.vs_edit_rhythm', 'Rhythm') },
            h('button', { type: 'button', 'data-e': 'rest', className: editBtn, disabled: !cur || (!cur.rest && mel.notes.filter(function (x) { return !x.rest; }).length <= 2),
              onClick: function () { change({ t: 'r', i: chosen }, function (n) { return n.rest ? vsFmt(t('stem.singing.vs_edit_now_rest', 'Now {value} rest.'), { value: VALUES[n.dur] || '' }) : vsFmt(t('stem.singing.vs_edit_now_note', 'Now a note: {note}.'), { note: VS.spelledName(n) }); }); } },
              cur && cur.rest ? t('stem.singing.vs_edit_to_note', 'Make it a note') : t('stem.singing.vs_edit_to_rest', 'Make it a rest')),
            h('button', { type: 'button', 'data-e': 'split', className: editBtn, disabled: !cur || !VS.splitOf(cur.dur, mel.compound),
              onClick: function () { change({ t: 's', i: chosen }, function (n) { return vsFmt(n.rest ? t('stem.singing.vs_edit_split_rests', 'Split: two rests, this one {value}.') : t('stem.singing.vs_edit_split_notes', 'Split: two notes, this one {value}.'), { value: VALUES[n.dur] || '' }); }); } },
              t('stem.singing.vs_edit_split', 'Split in two')),
            h('button', { type: 'button', 'data-e': 'join', className: editBtn, disabled: !cur || !nxt || nxt.bar !== cur.bar || !VS.canJoin(cur.dur, nxt.dur),
              onClick: function () { change({ t: 'j', i: chosen }, function (n) { return vsFmt(n.rest ? t('stem.singing.vs_edit_joined_rest', 'Joined: {value} rest.') : t('stem.singing.vs_edit_joined_note', 'Joined: {value} note.'), { value: VALUES[n.dur] || '' }); }); } },
              t('stem.singing.vs_edit_join', 'Join with the next'))),
          h('button', { type: 'button', 'data-e': 'undo', className: editBtn, disabled: !ops.length, onClick: undo }, t('stem.singing.vs_edit_undo', 'Undo')),
          h('button', { type: 'button', 'data-e': 'clear', className: editBtn, disabled: !ops.length, onClick: clearEdits }, t('stem.singing.vs_edit_clear', 'Start over')),
          h('button', { type: 'button', 'data-e': 'done', className: editBtn, onClick: function () { setEditing(false); } }, t('stem.singing.vs_edit_done', 'Done'))),
        h('p', { className: c.subTextClass + ' m-0' }, t('stem.singing.vs_edit_tip', 'Your changes are part of the link and the printed page. Bars always keep their length: to make a longer note, join two; for shorter ones, split. A new melody starts fresh.'))),
      live && h('p', { className: alertCls, role: 'status' }, '● ' + live),
      err && h('p', { role: 'alert', className: alertCls }, err),
      load === 'error' && h('p', { role: 'alert', className: alertCls }, t('stem.singing.vs_osmd_failed', 'The music display could not load. Check the internet connection, then reopen this tab.')),
      h('div', { ref: scoreRef, role: 'img', 'data-sight-score': '', onClick: onScoreClick, className: 'rounded-xl border overflow-x-auto' + (editing ? ' cursor-pointer' : ''), style: { background: '#fff', minHeight: 140, borderColor: editing ? VS_GOLD : '#cbd5e1' },
        'aria-label': meta ? vsFmt(t('stem.singing.vs_score_label', 'Melody in {key}, {meter} time, {n} notes, starting on {first}'), { key: vsKeyLabel(t, meta.key), meter: meta.meter, n: meta.notes, first: meta.first }) : t('stem.singing.vs_score_loading', 'Sight-singing melody') }),
      result && h('div', { className: c.cardClass + ' space-y-2', role: 'status' },
        h('p', { className: c.headingClass + ' text-base m-0' }, vsFmt(t('stem.singing.vs_score_line', '{right} of {total} notes right · {pct}%'), { right: result.right, total: result.counted, pct: result.pct }) +
          (result.best > result.pct ? ' · ' + vsFmt(t('stem.singing.vs_best', 'your best: {pct}%'), { pct: result.best }) : '')),
        h('ul', { className: 'flex flex-wrap gap-x-4 gap-y-1 text-xs m-0 p-0 list-none' },
          [['tune', t('stem.singing.vs_g_tune', 'In tune')], ['near', t('stem.singing.vs_g_near', 'Right note, a little off')], ['wrong', t('stem.singing.vs_g_wrong', 'Wrong note')], ['missed', t('stem.singing.vs_g_missed', 'Not heard')]].map(function (g) {
            return h('li', { key: g[0], className: 'inline-flex items-center gap-1.5 ' + (dark ? 'text-slate-200' : 'text-slate-700') },
              h('span', { 'aria-hidden': 'true', className: 'inline-block w-3 h-3 rounded-full', style: { background: VS_GRADE_COLORS[g[0]] } }), g[1] + ': ' + result.count[g[0]]);
          })),
        result.problems.length > 0 && h('ul', { className: 'list-disc pl-5 text-xs space-y-0.5 ' + (dark ? 'text-slate-200' : 'text-slate-700') },
          result.problems.slice(0, 8).map(function (pr, i) { return h('li', { key: i }, pr); })),
        h('p', { className: c.subTextClass + ' italic m-0' }, result.pct >= 90
          ? t('stem.singing.vs_tip_great', 'Lovely. Try the next level, or a new melody at a faster speed.')
          : result.pct >= 60
            ? t('stem.singing.vs_tip_good', 'Good work. Press “Hear it” to check the tricky spots, then sing it again.')
            : t('stem.singing.vs_tip_slow', 'Take it slower: lower the speed, play “Key + first note”, and hum through it once before you sing.'))),
      h('p', { className: c.subTextClass }, t('stem.singing.vs_sight_help', 'Every melody has a code: share it and everyone gets the same melody. “Today’s melody” is the same for everyone all day. Singing in another octave still counts.')),
      // Stays on screen while music plays: the score follows the notes, which can carry the buttons above out of view.
      mode && h('button', { type: 'button', 'data-sight-stop-float': '', onClick: stopAll,
        className: 'fixed z-[9999] px-5 py-3 rounded-full font-bold shadow-lg bg-rose-700 text-white border-2 border-white',
        style: { left: '50%', bottom: 'calc(16px + env(safe-area-inset-bottom, 0px))', transform: 'translateX(-50%)' } },
        '■ ' + (mode === 'sing' ? t('stem.singing.vs_stop_singing', 'Stop singing') : t('stem.singing.vs_stop', 'Stop')))
    );
  }

  // ───────────────────────── Interval Singer: Name it ─────────────────────────
  function VsIntervalName(p) {
    var React = p.React;
    var h = React.createElement;
    var t = p.t;
    var c = p.classes;
    var prefs = Object.assign({ level: 1, harmonic: false, semis: [], dir: '' }, p.prefs || {});
    var set = function (patch) { p.savePrefs(Object.assign({}, p.prefs || {}, patch)); };
    var tonesRef = React.useRef(null);
    var qS = React.useState(null); var q = qS[0]; var setQ = qS[1];
    var ownSemis = (Array.isArray(prefs.semis) ? prefs.semis : []).filter(function (x) { return x >= 1 && x <= 12; });
    var plan = VS.intervalPlan(prefs.level, { semis: ownSemis, dir: prefs.dir }); // the level's set, or the visitor's own
    var openS = React.useState(function () { return ownSemis.length > 0 || !!prefs.dir; }); var chooserOpen = openS[0]; var setChooserOpen = openS[1];
    var ansS = React.useState(null); var answer = ansS[0]; var setAnswer = ansS[1];
    var tallyS = React.useState({ right: 0, asked: 0, streak: 0 }); var tally = tallyS[0]; var setTally = tallyS[1];
    var names = vsIntervalNames(t);
    var voiceLabels = vsVoiceLabels(t);
    // (names say exactly what each level adds; the older vs_ilvl1-4 keys were vaguer)
    var levelNames = {
      1: t('stem.singing.vs_ilevel_1', 'Level 1: major 2nd and 3rd, fifth, octave'),
      2: t('stem.singing.vs_ilevel_2', 'Level 2: add minor 2nd and 3rd, fourth, major 6th'),
      3: t('stem.singing.vs_ilevel_3', 'Level 3: add the minor 6th, up and down'),
      4: t('stem.singing.vs_ilevel_4', 'Level 4: every interval, up and down')
    };
    function setChoice(patch) { set(patch); setQ(null); setAnswer(null); }

    function play(question) {
      if (!tonesRef.current) tonesRef.current = new VS.Tones();
      var tones = tonesRef.current;
      tones.ready().then(function (ctx) {
        var t0 = ctx.currentTime + 0.05;
        if (prefs.harmonic) tones.chord([question.ref, question.target], t0, 1.4);
        else { tones.piano(question.ref, t0, 0.75); tones.piano(question.target, t0 + 0.85, 1.1); }
      });
    }
    function next() {
      var v = p.voice; // both notes are chosen inside the shared voice's comfortable range
      var nq = VS.makeIntervalQuestion(Math.random, { level: prefs.level, low: v.low, high: v.high, avoid: q && q.semis, semis: ownSemis, dir: prefs.dir });
      if (typeof window !== 'undefined' && window.__vsTest) window.__vsTest.question = nq; // test seam (harness only)
      setQ(nq);
      setAnswer(null);
      setTally(function (x) { return Object.assign({}, x, { asked: x.asked + 1 }); });
      play(nq);
    }
    function choose(semis) {
      if (!q || answer) return;
      var ok = semis === q.semis;
      setAnswer({ semis: semis, ok: ok });
      setTally(function (x) { return { right: x.right + (ok ? 1 : 0), asked: x.asked, streak: ok ? x.streak + 1 : 0 }; });
      if (ok && tonesRef.current) tonesRef.current.chime(tonesRef.current.now() + 0.05);
      var sp = vsSpell(q.semis, q.dir, q.ref);
      var desc = prefs.harmonic ? names[q.semis] : vsFmt(q.dir > 0 ? t('stem.singing.vs_iv_up', '{name} up') : t('stem.singing.vs_iv_down', '{name} down'), { name: names[q.semis] });
      var msg = (ok ? t('stem.singing.vs_yes', 'Yes!') : t('stem.singing.vs_not_quite', 'Not quite.')) + ' ' + desc + ' (' + (prefs.harmonic ? sp.from + ' + ' + sp.to : sp.from + ' → ' + sp.to) + '). ' + (prefs.harmonic ? '' : vsSongCue(t, q.semis, q.dir));
      if (p.announce) p.announce(msg);
      if (ok && p.awardXP && (tally.streak + 1) % 5 === 0) p.awardXP('singing_interval_ear', 5, 'Singing: interval ear training streak');
    }

    var dark = p.isDark || p.isContrast;
    var selCls = 'px-2 py-1 rounded-lg text-xs font-semibold border max-w-full min-w-0 box-border ' + (dark ? 'bg-slate-800 border-slate-500 text-slate-100' : 'bg-white border-slate-400 text-slate-800');
    var lab = 'inline-flex flex-wrap items-center gap-1.5 max-w-full min-w-0 text-xs font-bold ' + (dark ? 'text-slate-200' : 'text-slate-700');
    var feedback = '';
    if (q && answer) {
      var sp = vsSpell(q.semis, q.dir, q.ref);
      var desc = prefs.harmonic ? names[q.semis] : vsFmt(q.dir > 0 ? t('stem.singing.vs_iv_up', '{name} up') : t('stem.singing.vs_iv_down', '{name} down'), { name: names[q.semis] });
      feedback = (answer.ok
        ? t('stem.singing.vs_yes', 'Yes!') + ' ' + desc
        : vsFmt(t('stem.singing.vs_it_was', 'Not quite. It was: {answer}. You chose: {guess}.'), { answer: desc, guess: names[answer.semis] })) +
        ' (' + (prefs.harmonic ? sp.from + ' + ' + sp.to : sp.from + ' → ' + sp.to) + ') ' + (prefs.harmonic ? '' : vsSongCue(t, q.semis, q.dir));
    }
    return h('div', { className: 'space-y-3' },
      h('div', { className: c.cardClass + ' space-y-3' },
        h('p', { className: c.subTextClass + ' m-0' }, t('stem.singing.vs_name_intro', 'Listen to two notes and name the interval between them. Use a song you know to find it in your head.')),
        h('div', { className: 'flex flex-wrap items-center gap-x-4 gap-y-2' },
          h('label', { className: lab }, t('stem.singing.vs_level', 'Level'),
            h('select', { className: selCls + ' max-w-full', value: String(prefs.level), onChange: function (e) { setChoice({ level: Number(e.target.value) }); } },
              [1, 2, 3, 4].map(function (l) { return h('option', { key: l, value: String(l) }, levelNames[l]); }))),
          h('label', { className: lab }, t('stem.singing.vs_voice_type', 'Voice'),
            h('select', { className: selCls, value: p.voice.type, onChange: function (e) { p.setVoice({ type: e.target.value, source: 'type' }); setQ(null); setAnswer(null); } },
              Object.keys(VS.VOICE_TYPES).map(function (k) { return h('option', { key: k, value: k }, voiceLabels[k]); }))),
          h('label', { className: lab }, h('input', { type: 'checkbox', className: 'w-4 h-4 accent-rose-600', checked: !!prefs.harmonic, onChange: function (e) { set({ harmonic: e.target.checked }); } }), t('stem.singing.vs_together', 'Play both notes together')),
          h('button', { type: 'button', className: c.btnPrimary, onClick: function () { if (!q || answer) next(); else play(q); } },
            !q ? '▶ ' + t('stem.singing.vs_play', 'Play') : answer ? t('stem.singing.vs_next', 'Next') + ' →' : '🔁 ' + t('stem.singing.vs_play_again', 'Play again')),
          tally.asked > 0 && h('span', { className: c.subTextClass + ' ml-auto tabular-nums' },
            vsFmt(t('stem.singing.vs_tally', '{right} of {asked} right · streak {streak}'), tally))),
        // Choose the intervals: none ticked = the level's set.
        h('details', { 'data-int-custom': '', open: chooserOpen, onToggle: function (e) { setChooserOpen(e.target.open); }, className: 'rounded-lg border p-2 ' + (dark ? 'border-slate-600' : 'border-slate-300') },
          h('summary', { className: 'cursor-pointer text-sm font-bold ' + (dark ? 'text-slate-100' : 'text-slate-800') },
            t('stem.singing.vs_int_choose', 'Choose the intervals'), ' ',
            h('span', { className: 'font-normal text-xs ' + (dark ? 'text-slate-300' : 'text-slate-600') }, ownSemis.length
              ? vsFmt(t('stem.singing.vs_int_chosen', '{n} chosen'), { n: ownSemis.length })
              : t('stem.singing.vs_int_level_set', 'the level’s intervals'))),
          h('fieldset', { className: 'pt-2 m-0 border-0 p-0' },
            h('legend', { className: 'sr-only' }, t('stem.singing.vs_int_choose', 'Choose the intervals')),
            h('div', { className: 'grid gap-1', style: { gridTemplateColumns: 'repeat(auto-fill, minmax(9rem, 1fr))' } },
              [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(function (s) {
                var on = ownSemis.indexOf(s) >= 0;
                return h('label', { key: s, className: lab },
                  h('input', { type: 'checkbox', 'data-int': String(s), className: 'w-4 h-4 accent-rose-600', checked: on, onChange: function () {
                    var next = on ? ownSemis.filter(function (x) { return x !== s; }) : ownSemis.concat([s]).sort(function (a, b) { return a - b; });
                    setChoice({ semis: next });
                  } }), names[s]);
              }))),
          h('div', { className: 'flex flex-wrap items-center gap-x-4 gap-y-2 pt-2' },
            h('label', { className: lab }, t('stem.singing.vs_int_dir', 'Direction'),
              h('select', { 'data-int-dir': '', className: selCls, value: prefs.dir || '', onChange: function (e) { setChoice({ dir: e.target.value }); } },
                h('option', { value: '' }, t('stem.singing.vs_int_dir_level', 'As the level sets')),
                h('option', { value: 'up' }, t('stem.singing.vs_int_dir_up', 'Up only')),
                h('option', { value: 'down' }, t('stem.singing.vs_int_dir_down', 'Down only')),
                h('option', { value: 'both' }, t('stem.singing.vs_int_dir_both', 'Up and down')))),
            (ownSemis.length > 0 || prefs.dir) && h('button', { type: 'button', className: c.btnSecondary, onClick: function () { setChoice({ semis: [], dir: '' }); } }, t('stem.singing.vs_int_reset', 'Back to the level’s intervals')))),
        q && !answer && !prefs.harmonic && h('p', { className: c.subTextClass + ' m-0' }, plan.up && plan.down ? t('stem.singing.vs_up_or_down', 'It may go up or down.') : plan.down ? t('stem.singing.vs_goes_down', 'It goes down.') : t('stem.singing.vs_goes_up', 'It goes up.'))),
      h('div', { role: 'group', 'aria-label': t('stem.singing.vs_your_answer', 'Your answer'), className: 'grid gap-2', style: { gridTemplateColumns: 'repeat(auto-fill, minmax(8.5rem, 1fr))' } },
        plan.semis.map(function (s) {
          var isAnswer = answer && s === q.semis;
          var isWrong = answer && !answer.ok && s === answer.semis;
          return h('button', { key: s, type: 'button', disabled: !q || !!answer, onClick: function () { choose(s); },
            className: 'px-2 py-2 rounded-lg text-sm font-bold border transition-colors motion-reduce:transition-none ' +
              (isAnswer ? 'bg-green-700 border-green-700 text-white' : isWrong ? 'bg-rose-700 border-rose-700 text-white'
                : (dark ? 'bg-slate-800 border-slate-500 text-slate-100 hover:border-rose-400' : 'bg-white border-slate-400 text-slate-800 hover:border-rose-600')) +
              ((!q || answer) && !isAnswer && !isWrong ? ' opacity-60' : '') },
            names[s] + (isAnswer ? ' ✓' : isWrong ? ' ✗' : ''));
        })),
      feedback && h('p', { role: 'status', className: 'text-sm font-bold m-0 ' + (answer && answer.ok ? (dark ? 'text-green-300' : 'text-green-800') : (dark ? 'text-rose-300' : 'text-rose-800')) }, feedback)
    );
  }

  // Translated warm-up texts (same wording as the exercise data in the voice-studio block).
  function vsWarmupText(t) {
    return {
      'lip-trill': {
        name: t('stem.singing.vs_wu_lip_trill_name', 'Lip trills on five notes'),
        sound: t('stem.singing.vs_wu_lip_trill_sound', 'a lip trill (“brrr”), or a hum (“mm”)'),
        how: t('stem.singing.vs_wu_lip_trill_how', 'Keep your lips loose and let the air do the work. If lip trills are tricky, rest a finger on each cheek, or hum instead.'),
        why: t('stem.singing.vs_wu_lip_trill_why', 'Gets breath and voice working together with almost no effort: the gentlest way to start.'),
      },
      'siren': {
        name: t('stem.singing.vs_wu_siren_name', 'Sirens'),
        sound: t('stem.singing.vs_wu_siren_sound', '“woo” or “ng” (as at the end of “sing”)'),
        how: t('stem.singing.vs_wu_siren_how', 'Slide smoothly from the low note up to the high one and back, like a siren, with no bumps or breaks. Stay light at the top.'),
        why: t('stem.singing.vs_wu_siren_why', 'Stretches the voice gently across its range and smooths the shift between low and high.'),
      },
      'vowels': {
        name: t('stem.singing.vs_wu_vowels_name', 'Five-note scale on the vowels'),
        sound: t('stem.singing.vs_wu_vowels_sound', '“mee-meh-mah-moh-moo”, one vowel per note'),
        how: t('stem.singing.vs_wu_vowels_how', 'Keep the same open, relaxed space in your mouth as the vowels change, and let the “m” buzz forward on your lips.'),
        why: t('stem.singing.vs_wu_vowels_why', 'Evens out your vowels and keeps the tone consistent from note to note.'),
      },
      'arpeggio': {
        name: t('stem.singing.vs_wu_arpeggio_name', 'Arpeggio on “ah”'),
        sound: t('stem.singing.vs_wu_arpeggio_sound', '“ah” (or “yah” to keep it light)'),
        how: t('stem.singing.vs_wu_arpeggio_how', 'Sing up the chord and back down in one breath. Let the top note float rather than pushing up to it.'),
        why: t('stem.singing.vs_wu_arpeggio_why', 'Builds flexibility and an easy connection between the middle and top of your voice.'),
      },
      'staccato': {
        name: t('stem.singing.vs_wu_staccato_name', 'Staccato “ha” arpeggio'),
        sound: t('stem.singing.vs_wu_staccato_sound', '“ha” on every note, short and bouncy'),
        how: t('stem.singing.vs_wu_staccato_how', 'Each note is a tiny, light laugh from the belly. Let your stomach muscles bounce; keep your throat relaxed.'),
        why: t('stem.singing.vs_wu_staccato_why', 'Wakes up breath support and clean, precise onsets without strain.'),
      },
      'octave': {
        name: t('stem.singing.vs_wu_octave_name', 'Octave slides on “yah”'),
        sound: t('stem.singing.vs_wu_octave_sound', '“yah”'),
        how: t('stem.singing.vs_wu_octave_how', 'Leap to the top note and slide back down through every note in between. Aim for one smooth, connected sound.'),
        why: t('stem.singing.vs_wu_octave_why', 'Practices big leaps while keeping the voice connected through the middle.'),
      },
      'descending': {
        name: t('stem.singing.vs_wu_descending_name', 'Bright descending scale on “nyah”'),
        sound: t('stem.singing.vs_wu_descending_sound', '“nyah”, bright and a little silly'),
        how: t('stem.singing.vs_wu_descending_how', 'Start at the top and come down five notes, keeping the bright “ny” buzz as you go lower.'),
        why: t('stem.singing.vs_wu_descending_why', 'Encourages forward, ringing resonance and carries an easy top down into the lower voice.'),
      },
      'nine-note': {
        name: t('stem.singing.vs_wu_nine_note_name', 'Nine-note scale (agility)'),
        sound: t('stem.singing.vs_wu_nine_note_sound', '“ah”, or “oo” for a softer tone'),
        how: t('stem.singing.vs_wu_nine_note_how', 'Up nine notes and back in one breath. Keep it light and even; slow the speed down until it feels easy.'),
        why: t('stem.singing.vs_wu_nine_note_why', 'Builds agility and breath management for longer runs and phrases.'),
      },
      'messa': {
        name: t('stem.singing.vs_wu_messa_name', 'Messa di voce (swell)'),
        sound: t('stem.singing.vs_wu_messa_sound', '“ah” or “oo” on one long note'),
        how: t('stem.singing.vs_wu_messa_how', 'Start very soft, swell gradually to a full sound, then fade back to soft, all on one steady breath.'),
        why: t('stem.singing.vs_wu_messa_why', 'Develops breath control and the ability to change volume without the pitch or tone wobbling.'),
      },
    };
  }


  // ───────────────────────── Guided warm-ups ─────────────────────────
  // The piano plays the key's chord, then the pattern, moving a half step per round through the voice's range.
  // As on the site (2026-11-17): a lowest and highest note can be set by hand, a setting changed mid-exercise acts at
  // once (a new speed carries on from the round being sung; anything that changes the rounds starts again), Stop
  // silences notes already sounding, and each button names its exercise for screen readers.
  var VS_WU_LIMITS = (function () { var a = []; for (var m = 36; m <= 84; m++) a.push(m); return a; })();
  function VsWarmups(p) {
    var React = p.React;
    var h = React.createElement;
    var t = p.t;
    var c = p.classes;
    var prefs = Object.assign({ speed: 100, dir: 'updown', stretch: 0, floor: '', ceil: '' }, p.prefs || {});
    var set = function (patch) { p.savePrefs(Object.assign({}, p.prefs || {}, patch)); };
    var texts = vsWarmupText(t);
    var voiceLabels = vsVoiceLabels(t);
    var tonesRef = React.useRef(null);
    var runRef = React.useRef(null);
    var startingRef = React.useRef(0); // a newer Start retires one still waiting for the audio
    var activeS = React.useState(null); var active = activeS[0]; var setActive = activeS[1];
    var dotS = React.useState(-1); var dot = dotS[0]; var setDot = dotS[1];
    var nowS = React.useState(''); var nowText = nowS[0]; var setNowText = nowS[1];
    var limit = function (v) { return v === '' || v === null || v === undefined || !isFinite(Number(v)) ? undefined : Number(v); };

    // silence: also end the notes already sounding (a messa di voce guide lasts eight beats). Not when an exercise
    // finishes by itself: its last note should ring out.
    function stop(silence) {
      var r = runRef.current;
      if (!r) return;
      clearInterval(r.timer);
      cancelAnimationFrame(r.raf);
      if (silence !== false && tonesRef.current && tonesRef.current.hush) tonesRef.current.hush();
      runRef.current = null;
      setActive(null);
      setDot(-1);
    }
    React.useEffect(function () { return function () { startingRef.current++; stop(); }; }, []);

    // again: the exercise that is running, started over because a setting changed. again.round = carry on from that
    // round (a new speed); without it, from the top with the new plan.
    function start(w, again, s) {
      s = s || prefs;
      var was = runRef.current && runRef.current.id;
      var mine = ++startingRef.current;
      stop();
      if (was === w.id && !again) { setNowText(''); return; } // the button toggles
      if (!tonesRef.current) tonesRef.current = new VS.Tones();
      var tones = tonesRef.current;
      var voice = p.voice; // the shared voice's comfortable range (plus any "stretch" the singer asks for)
      var floor = limit(s.floor);
      var ceil = limit(s.ceil);
      var plan = VS.planWarmup(w, { low: voice.low - s.stretch, high: voice.high + s.stretch, bpm: w.bpm * (s.speed / 100), dir: s.dir, floor: floor, ceil: ceil });
      if (typeof window !== 'undefined' && window.__vsTest) window.__vsTest.plan = plan; // test seam (harness only)
      var name = (texts[w.id] || {}).name || w.name;
      // A pattern wider than the room between the two limits is sung once from the lowest note, and says so.
      var top = Math.max.apply(null, w.notes.map(function (n) { return n[0]; }));
      var reach = plan.rounds[0] + top;
      var over = ceil !== undefined && reach > ceil ? ' ' + vsFmt(t('stem.singing.vs_wu_over', 'This pattern is wider than your limits: it goes up to {note}.'), { note: VS.noteLabel(reach) }) : '';
      // Carrying on from a round: everything from that round's chord on, timed from now.
      var chords = plan.events.filter(function (e) { return e.kind === 'chord'; });
      var first = Math.max(0, Math.min(chords.length - 1, again && typeof again.round === 'number' ? again.round : 0));
      var skip = chords[first].t;
      var events = plan.events.filter(function (e) { return e.t >= skip - 1e-9; }).map(function (e) { return Object.assign({}, e, { t: e.t - skip }); });
      var total = plan.total - skip;
      var changed = again && typeof again.round !== 'number' ? ' ' + t('stem.singing.vs_wu_restarted', 'Started again with your new settings.') : '';
      tones.ready().then(function (ctx) {
        if (mine !== startingRef.current) return; // another Start (or a setting) came in while the audio was waking up
        var t0 = ctx.currentTime + 0.15;
        var run = { id: w.id, timer: 0, raf: 0, next: 0, round: first, plan: plan };
        runRef.current = run;
        setActive(w.id);
        var schedule = function () {
          if (runRef.current !== run) return;
          var horizon = ctx.currentTime + 0.3;
          while (run.next < events.length && t0 + events[run.next].t <= horizon) {
            var e = events[run.next++];
            if (e.kind === 'chord') tones.chord(e.midis, t0 + e.t, e.dur);
            // A messa di voce: the guide swells and fades with the singer over the whole note, softly.
            else if (w.id === 'messa' && tones.swell) tones.swell(e.midi, t0 + e.t, e.dur, 0.7);
            // Otherwise the guide gives each note; the singer does the holding.
            else tones.piano(e.midi, t0 + e.t, Math.min(e.dur, 1.4), 0.9);
          }
          if (run.next >= events.length && ctx.currentTime > t0 + total + 0.5) {
            stop(false);
            setNowText(t('stem.singing.vs_wu_done', 'Done. Nicely warmed up!'));
          }
        };
        run.timer = setInterval(schedule, 40);
        schedule();
        var lastRound = -1;
        var frame = function () {
          if (runRef.current !== run) return;
          var tt = tones.heardTime(performance.now()) - t0;
          var cur = null;
          var round = first - 1;
          for (var i = 0; i < events.length; i++) {
            var ev = events[i];
            if (ev.t > tt) break;
            if (ev.kind === 'chord') round++;
            else if (tt < ev.t + ev.dur) cur = ev;
          }
          setDot(cur ? cur.index : -1);
          if (round !== lastRound && round >= first) {
            var opening = lastRound < 0;
            lastRound = round;
            run.round = round;
            // The note the singer starts on, which isn't the key note when a pattern begins at the top.
            setNowText(vsFmt(t('stem.singing.vs_wu_round', '{name}: round {n} of {total}, starting on {note}'), { name: name, n: round + 1, total: plan.rounds.length, note: VS.noteLabel(plan.rounds[round] + w.notes[0][0]) }) + '.' + over + (opening ? changed : ''));
          }
          run.raf = requestAnimationFrame(frame);
        };
        run.raf = requestAnimationFrame(frame);
      });
    }
    // A setting changed while an exercise runs takes effect at once.
    function change(patch) {
      var next = Object.assign({}, prefs, patch);
      // The highest note can't sit below the lowest: moving one past the other brings the other along.
      if (limit(next.floor) !== undefined && limit(next.ceil) !== undefined && limit(next.ceil) < limit(next.floor)) {
        if ('floor' in patch) next.ceil = next.floor; else next.floor = next.ceil;
        patch = Object.assign({}, patch, { floor: next.floor, ceil: next.ceil });
      }
      set(patch);
      var r = runRef.current;
      if (!r) return;
      var w = VS.WARMUPS.find(function (x) { return x.id === r.id; });
      if (Object.keys(patch).length === 1 && 'speed' in patch) start(w, { round: r.round }, next);
      else start(w, {}, next);
    }
    // The shared voice changed (here or in the "My voice" bar): a running exercise starts again in the new range.
    var voiceKey = p.voice.type + ':' + p.voice.low + ':' + p.voice.high;
    var voiceKeyRef = React.useRef(voiceKey);
    React.useEffect(function () {
      if (voiceKeyRef.current === voiceKey) return;
      voiceKeyRef.current = voiceKey;
      var r = runRef.current;
      if (r) start(VS.WARMUPS.find(function (x) { return x.id === r.id; }), {});
    }, [voiceKey]);

    var dark = p.isDark || p.isContrast;
    var selCls = 'px-2 py-1 rounded-lg text-xs font-semibold border max-w-full ' + (dark ? 'bg-slate-800 border-slate-500 text-slate-100' : 'bg-white border-slate-400 text-slate-800');
    var lab = 'inline-flex flex-wrap items-center gap-1.5 text-xs font-bold max-w-full ' + (dark ? 'text-slate-200' : 'text-slate-700');
    var limitName = function (m) { return VS.noteLabel(m) + (m === 60 ? ' ' + t('stem.singing.vs_wu_middle_c', '(middle C)') : ''); };
    var limitSelect = function (key, label) {
      return h('label', { className: lab }, label,
        h('select', { 'data-wu-limit': key, className: selCls, value: prefs[key] === '' || prefs[key] === undefined ? '' : String(prefs[key]), onChange: function (e) { var patch = {}; patch[key] = e.target.value === '' ? '' : Number(e.target.value); change(patch); } },
          h('option', { value: '' }, t('stem.singing.vs_wu_as_voice', 'As my voice sets')),
          VS_WU_LIMITS.map(function (m) { return h('option', { key: m, value: String(m) }, limitName(m)); })));
    };
    return h('div', { className: c.cardClass + ' space-y-3' },
      h('h3', { className: c.headingClass + ' text-sm' }, '🎹 ' + t('stem.singing.vs_wu_title', 'Guided warm-ups with piano')),
      h('p', { className: c.subTextClass + ' m-0' }, t('stem.singing.vs_wu_intro', 'Pick your voice and press Start: the piano plays each pattern, moving up a half step at a time and back down again.')),
      h('div', { className: 'flex flex-wrap items-center gap-x-4 gap-y-2' },
        h('label', { className: lab }, t('stem.singing.vs_voice_type', 'Voice'),
          h('select', { className: selCls, value: p.voice.type, onChange: function (e) { p.setVoice({ type: e.target.value, source: 'type' }); } },
            Object.keys(VS.VOICE_TYPES).map(function (k) { return h('option', { key: k, value: k }, voiceLabels[k]); }))),
        h('label', { className: lab }, vsFmt(t('stem.singing.vs_speed', 'Speed {n}%'), { n: prefs.speed }),
          h('input', { type: 'range', 'data-wu-speed': '', min: 60, max: 140, step: 5, value: prefs.speed, className: 'accent-rose-600', onChange: function (e) { change({ speed: Number(e.target.value) }); } })),
        h('label', { className: lab }, t('stem.singing.vs_wu_direction', 'Direction'),
          h('select', { 'data-wu-dir': '', className: selCls, value: prefs.dir, onChange: function (e) { change({ dir: e.target.value }); } },
            h('option', { value: 'updown' }, t('stem.singing.vs_wu_updown', 'Up, then back down')),
            h('option', { value: 'up' }, t('stem.singing.vs_wu_up', 'Up only')),
            h('option', { value: 'down' }, t('stem.singing.vs_wu_down', 'Down only (from the top)')))),
        h('label', { className: lab }, t('stem.singing.vs_wu_range', 'Range'),
          h('select', { className: selCls, value: String(prefs.stretch), onChange: function (e) { change({ stretch: Number(e.target.value) }); } },
            h('option', { value: '-2' }, t('stem.singing.vs_wu_gentle', 'Gentle (stay in the middle)')),
            h('option', { value: '0' }, t('stem.singing.vs_wu_comfortable', 'Comfortable')),
            h('option', { value: '2' }, t('stem.singing.vs_wu_stretch', 'Stretch (a little higher and lower)')))),
        limitSelect('floor', t('stem.singing.vs_wu_lowest', 'Lowest note')),
        limitSelect('ceil', t('stem.singing.vs_wu_highest', 'Highest note'))),
      h('p', { role: 'status', 'aria-live': 'polite', 'data-wu-now': '', className: 'text-sm font-bold m-0 ' + (dark ? 'text-rose-300' : 'text-rose-700') + (nowText ? '' : ' sr-only') }, nowText),
      h('div', { className: 'grid gap-2', style: { gridTemplateColumns: 'repeat(auto-fill, minmax(17rem, 1fr))' } },
        VS.WARMUPS.map(function (w) {
          var tx = texts[w.id] || w;
          var on = active === w.id;
          var top = Math.max.apply(null, [12].concat(w.notes.map(function (n) { return n[0]; })));
          return h('div', { key: w.id, className: 'rounded-lg p-3 space-y-1 border ' + (on ? 'border-rose-600 ring-2 ring-rose-300' : (dark ? 'border-slate-600' : 'border-slate-300')) },
            h('div', { className: 'flex items-center justify-between gap-2' },
              h('h4', { className: c.headingClass + ' text-sm m-0' }, tx.name),
              h('button', { type: 'button', 'data-wu-start': w.id, className: on ? c.btnSecondary : c.btnPrimary, onClick: function () { start(w); },
                'aria-label': (on ? t('stem.singing.vs_stop', 'Stop') : t('stem.singing.vs_wu_start', 'Start')) + ': ' + tx.name },
                on ? t('stem.singing.vs_stop', 'Stop') : t('stem.singing.vs_wu_start', 'Start'))),
            h('p', { className: 'text-xs m-0 ' + (dark ? 'text-rose-300' : 'text-rose-800') }, vsFmt(t('stem.singing.vs_wu_sing_on', 'Sing on: {sound}'), { sound: tx.sound })),
            h('p', { className: c.subTextClass + ' m-0' }, tx.how),
            h('p', { className: c.subTextClass + ' m-0 italic' }, tx.why),
            h('svg', { viewBox: '0 0 ' + (w.notes.length * 22 + 10) + ' 64', className: 'w-full', style: { maxWidth: '20rem', height: 'auto' }, 'aria-hidden': 'true' },
              w.notes.map(function (n, i) {
                return h('circle', { key: i, cx: i * 22 + 16, cy: 56 - (n[0] / top) * 44, r: 6, fill: on && dot === i ? '#be123c' : (dark ? '#64748b' : '#cbd5e1') });
              })));
        })),
      h('p', { className: c.subTextClass + ' m-0' }, t('stem.singing.vs_wu_care', 'Warm up gently: stay light, sip water, and stop if anything feels scratchy or tight.')));
  }

  // ═══════════════════════════════════════════
  // Song Library tab: browse the public-domain song library (served from the CDN as packs, see
  // song-packs.js) and practise a song: score with a following cursor, piano + melody guide, a scrolling
  // note lane, and live "% on pitch" while you sing. Everything runs on this device; the microphone
  // is only open during a run and no audio leaves the page.
  // ═══════════════════════════════════════════

  // The song library sits beside stem_lab/ on whatever host served this script (the CDN, or a district's own
  // copy). A page can say otherwise with window.__alloSongLibraryBase; the CDN address is the last resort.
  var VS_SCRIPT_SRC = (function () {
    try { return (document.currentScript && document.currentScript.src) || ''; } catch (e) { return ''; }
  })();
  function vsLibBases() {
    var list = [];
    try {
      if (typeof window !== 'undefined' && window.__alloSongLibraryBase) list.push(String(window.__alloSongLibraryBase));
      if (VS_SCRIPT_SRC) list.push(new URL('../song_library/', VS_SCRIPT_SRC).href);
    } catch (e) { /* fall through to the CDN */ }
    list.push('https://alloflow-cdn.pages.dev/song_library/');
    return list.filter(function (b, i) { return list.indexOf(b) === i; });
  }
  var _vsLibPromise = null;
  // Opens the library once per page: the first base whose index loads wins ({ lib, index }).
  function vsOpenLibrary() {
    if (_vsLibPromise) return _vsLibPromise;
    var bases = vsLibBases();
    _vsLibPromise = (function next(i, lastErr) {
      if (i >= bases.length) return Promise.reject(lastErr || new Error('no song library'));
      var lib = VS.createSongPacks({ baseUrl: bases[i] });
      return lib.load().then(function (index) {
        // Search text per song, folded to plain lower case so "Faure" finds Fauré.
        index._hay = index.songs.map(function (s) {
          var c = index.composers[s.cid];
          return vsFold([s.title, c && c.name, s.poet, s.set, s.group, s.lang].join(' '));
        });
        return { lib: lib, index: index };
      }, function (e) { return next(i + 1, e); });
    })(0, null);
    _vsLibPromise.catch(function () { _vsLibPromise = null; });
    return _vsLibPromise;
  }
  // A link to a practice setup: ?song=<id>&key=-2&oct=-1&speed=80&loop=9-16&part=Alto. Read once per page load; anything
  // that makes no sense (an unknown song, a key of 99) is ignored.
  var _vsSetupUsed = false;
  function vsReadSetup() {
    if (_vsSetupUsed) return null;
    try {
      var q = new URLSearchParams(window.location.search);
      var song = q.get('song');
      if (!song) return null;
      var num = function (k) { var v = q.get(k); return v !== null && v !== '' && isFinite(Number(v)) ? Number(v) : null; };
      var loop = /^(\d+)-(\d+)$/.exec(q.get('loop') || '');
      return { song: song, key: num('key'), oct: num('oct'), speed: num('speed'), loop: loop ? [Number(loop[1]), Number(loop[2])] : null, part: q.get('part') || '' };
    } catch (e) { return null; }
  }
  var _vsFoldMarks = new RegExp('[' + String.fromCharCode(0x300) + '-' + String.fromCharCode(0x36f) + ']', 'g');
  function vsFold(s) {
    return String(s || '').normalize('NFD').replace(_vsFoldMarks, '').toLowerCase().replace(/ß/g, 'ss');
  }
  var _vsLyricsPromise = null;
  // Verses printed below the music (not under the notes) are sung as extra passes.
  function vsPrintedVerses(lib, id) {
    if (!_vsLyricsPromise) _vsLyricsPromise = lib.extra('lyrics').catch(function () { _vsLyricsPromise = null; return {}; });
    return _vsLyricsPromise.then(function (all) { var w = all && all[id]; return (w && w.printed) || []; });
  }
  // A pack holds raw .mxl bytes; the score player wants the file as a binary string.
  function vsBinaryString(buf) {
    var b = new Uint8Array(buf);
    var s = '';
    for (var i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
    return s;
  }
  function vsClock(sec) {
    sec = Math.max(0, Math.round(sec));
    return Math.floor(sec / 60) + ':' + (sec % 60 < 10 ? '0' : '') + (sec % 60);
  }

  // ───────────────────────── Your own music ─────────────────────────
  // A MusicXML (.musicxml, .mxl, .xml) or MIDI (.mid, .kar) file from this device, opened in the same player as the library
  // songs. Nothing is uploaded; the file is read here and forgotten when you leave. MIDI has no real notation, so you choose
  // the part you sing and the rest play along (rhythm is rounded to sixteenths).
  function VsOwnMusic(props) {
    var p = props.p;
    var React = p.React;
    var h = React.createElement;
    var t = p.t;
    var c = p.classes;
    var dark = p.isDark || p.isContrast;
    var errS = React.useState(''); var err = errS[0]; var setErr = errS[1];
    var midiS = React.useState(null); var pending = midiS[0]; var setPending = midiS[1]; // { name, midi, tracks, sing, along: {} }
    var errCls = 'text-sm font-bold m-0 ' + (dark ? 'text-rose-300' : 'text-rose-700');
    function fail(key, english) { setErr(t('stem.singing.' + key, english)); }
    function toSource(bytes, name) {
      if (bytes[0] === 0x50 && bytes[1] === 0x4b) return vsBinaryString(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)); // a compressed .mxl stays binary
      var utf16 = (bytes[0] === 0xff && bytes[1] === 0xfe) || (bytes[0] === 0xfe && bytes[1] === 0xff);
      var text = new TextDecoder(utf16 ? (bytes[0] === 0xff ? 'utf-16le' : 'utf-16be') : 'utf-8').decode(bytes);
      if (!/<score-(partwise|timewise)[\s>]/.test(text)) return null;
      return text;
    }
    function onFile(e) {
      var file = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!file) return;
      setErr('');
      setPending(null);
      var name = file.name.replace(/\.(musicxml|mxl|xml|mid|midi|kar)$/i, '');
      if (/\.(pdf|jpe?g|png|heic|heif|webp|gif|tiff?)$/i.test(file.name) || file.type === 'application/pdf' || (file.type || '').indexOf('image/') === 0) {
        fail('vs_own_paper', 'PDFs and pictures cannot be played. Open the score in MuseScore (File, Import PDF) or a scanning app such as PlayScore 2, export MusicXML, then open that file here.');
        return;
      }
      file.arrayBuffer().then(function (buf) {
        var bytes = new Uint8Array(buf);
        if (VS.isMidi(bytes)) return openMidi(bytes, name);
        if (/\.(mid|midi|kar)$/i.test(file.name)) return fail('vs_own_not_midi', 'That file does not look like a MIDI file. Try exporting it again from the app that made it.');
        var source = null;
        try { source = toSource(bytes, name); } catch (x) { source = null; }
        if (source === null) return fail('vs_own_not_xml', 'That file does not look like MusicXML. Choose a .musicxml, .mxl or .xml file exported from a notation app.');
        props.onOpen({ name: name, source: source, note: '' });
      }, function () { fail('vs_own_unreadable', 'That file could not be read.'); });
    }
    function openMidi(bytes, name) {
      var midi;
      try { midi = VS.parseMidi(bytes); } catch (x) {
        return fail(x && x.message === 'smpte' ? 'vs_own_smpte' : 'vs_own_midi_bad', x && x.message === 'smpte' ? 'This MIDI file uses a timing format (SMPTE) that cannot be read here. Open it in MuseScore and export MusicXML.' : 'That MIDI file could not be read. It may be damaged; try exporting it again.');
      }
      if (!midi.tracks.length) return fail('vs_own_midi_empty', 'That MIDI file has no notes to sing (only drums, or nothing at all).');
      var tracks = VS.describeTracks(midi);
      if (tracks.length === 1) return convert(midi, name, 0, []);
      var busiest = {};
      tracks.slice().sort(function (a, b) { return b.count - a.count; }).slice(0, 6).forEach(function (x) { busiest[x.index] = true; }); // a huge score is slow to draw
      var best = tracks.find(function (x) { return x.melody; }) || tracks[0];
      setPending({ name: name, midi: midi, tracks: tracks, sing: best.index, along: busiest });
    }
    function convert(midi, name, sing, others) {
      var out;
      try { out = VS.midiToMusicXML(midi, { melody: sing, others: others, title: name }); } catch (x) {
        return fail(x && x.message === 'too-long' ? 'vs_own_midi_long' : 'vs_own_midi_bad', x && x.message === 'too-long' ? 'That MIDI file is too long to be a song.' : 'That MIDI file could not be read. It may be damaged; try exporting it again.');
      }
      setPending(null);
      props.onOpen({ name: name, source: out.xml, note: t('stem.singing.vs_own_midi_note', 'This is a MIDI file, which has no real notation: rhythms are rounded to sixteenth notes. For tidier music, open the file in MuseScore and export MusicXML.') });
    }
    var small = c.subTextClass + ' m-0';
    var chosen = pending && pending.tracks.length ? pending : null;
    return h('div', { className: c.cardClass + ' space-y-2', 'data-own-music': '' },
      h('p', { className: c.headingClass + ' text-sm m-0' }, t('stem.singing.vs_own_title', 'Your own music')),
      h('p', { className: small }, t('stem.singing.vs_own_intro', 'Practise any song you have as a MusicXML (.musicxml, .mxl, .xml) or MIDI (.mid) file, with the piano, the note lane and live pitch feedback. The file stays on this device.')),
      !chosen && h('label', { className: c.btnSecondary + ' inline-block cursor-pointer' },
        h('input', { type: 'file', accept: '.musicxml,.mxl,.xml,.mid,.midi,.kar,application/vnd.recordare.musicxml+xml,audio/midi', className: 'sr-only', 'data-own-file': '', onChange: onFile }),
        t('stem.singing.vs_own_open', 'Open a file')),
      err && h('p', { role: 'alert', className: errCls }, err),
      chosen && h('div', { className: 'space-y-2' },
        h('p', { className: 'text-sm font-bold m-0 ' + (dark ? 'text-slate-100' : 'text-slate-800') }, vsFmt(t('stem.singing.vs_own_pick_title', 'Which part do you sing? ({name}, {n} parts)'), { name: chosen.name, n: chosen.tracks.length })),
        h('p', { className: small }, t('stem.singing.vs_own_pick_help', 'The part you sing is the melody guide and what you are scored on. The parts you tick play along.')),
        h('ul', { className: 'list-none m-0 p-0 space-y-1' }, chosen.tracks.map(function (tr) {
          var mine = tr.index === chosen.sing;
          return h('li', { key: tr.index, className: 'flex flex-wrap items-center gap-x-4 gap-y-1' },
            h('label', { className: 'inline-flex items-center gap-2 text-sm ' + (dark ? 'text-slate-100' : 'text-slate-800') },
              h('input', { type: 'radio', name: 'vs-own-sing', checked: mine, className: 'accent-rose-600', onChange: function () { setPending(Object.assign({}, chosen, { sing: tr.index })); } }),
              h('span', null, h('strong', null, tr.label), ' ', h('span', { className: 'text-xs ' + (dark ? 'text-slate-300' : 'text-slate-600') }, vsFmt(t('stem.singing.vs_own_notes', '{n} notes · {range}'), { n: tr.count, range: tr.range }) + (tr.words ? ' · ' + t('stem.singing.vs_own_words', 'has words') : '')))),
            h('label', { className: 'inline-flex items-center gap-1.5 text-xs font-bold ' + (dark ? 'text-slate-200' : 'text-slate-700') },
              h('input', { type: 'checkbox', disabled: mine, checked: mine || !!chosen.along[tr.index], className: 'w-4 h-4 accent-rose-600', onChange: function (e) { var a = Object.assign({}, chosen.along); a[tr.index] = e.target.checked; setPending(Object.assign({}, chosen, { along: a })); } }),
              mine ? t('stem.singing.vs_own_your_part', 'Your part') : t('stem.singing.vs_own_along', 'Play along')));
        })),
        h('div', { className: 'flex flex-wrap gap-2' },
          h('button', { type: 'button', className: c.btnPrimary, onClick: function () {
            var others = chosen.tracks.map(function (x) { return x.index; }).filter(function (i) { return i !== chosen.sing && chosen.along[i]; });
            convert(chosen.midi, chosen.name, chosen.sing, others);
          } }, t('stem.singing.vs_own_go', 'Open it')),
          h('button', { type: 'button', className: c.btnSecondary, onClick: function () { setPending(null); setErr(''); } }, t('stem.singing.vs_own_cancel', 'Choose another file')))));
  }

  // ───────────────────────── Song Library: browse ─────────────────────────
  function VsSongLibrary(p) {
    var React = p.React;
    var h = React.createElement;
    var t = p.t;
    var c = p.classes;
    var dark = p.isDark || p.isContrast;
    var errCls = 'text-sm font-bold m-0 ' + (dark ? 'text-rose-300' : 'text-rose-700');
    var prefs = Object.assign({ col: 'all', fits: false, best: {} }, p.prefs || {});
    var prefsRef = React.useRef(prefs);
    prefsRef.current = prefs;
    var set = function (patch) { p.savePrefs(Object.assign({}, p.prefs || {}, patch)); };
    var openS = React.useState({ status: 'loading' }); var open = openS[0]; var setOpen = openS[1];
    var songS = React.useState(null); var songId = songS[0]; var setSongId = songS[1];
    var qS = React.useState(''); var query = qS[0]; var setQuery = qS[1];
    var limS = React.useState(30); var limit = limS[0]; var setLimit = limS[1];
    var ownS = React.useState(null); var own = ownS[0]; var setOwn = ownS[1]; // a file from this device: { name, source, note, song }
    var setupS = React.useState(null); var setup = setupS[0]; var setSetup = setupS[1]; // from a shared link
    React.useEffect(function () {
      if (open.status !== 'ready') return;
      var su = vsReadSetup();
      if (su && open.index.songs.some(function (x) { return x.id === su.song; })) { _vsSetupUsed = true; setSetup(su); setSongId(su.song); }
    }, [open.status]);
    var voiceLabels = vsVoiceLabels(t);
    var colLabels = {
      all: t('stem.singing.vs_lib_col_all', 'All songs'),
      essentials: t('stem.singing.vs_lib_col_essentials', 'Teaching essentials'),
      choral: t('stem.singing.vs_lib_col_choral', 'Choir pieces'),
      lieder: t('stem.singing.vs_lib_col_lieder', 'Art songs')
    };

    function connect() {
      setOpen({ status: 'loading' });
      vsOpenLibrary().then(function (r) { setOpen({ status: 'ready', lib: r.lib, index: r.index }); },
        function () { setOpen({ status: 'error' }); });
    }
    React.useEffect(function () {
      var alive = true;
      vsOpenLibrary().then(function (r) { if (alive) setOpen({ status: 'ready', lib: r.lib, index: r.index }); },
        function () { if (alive) setOpen({ status: 'error' }); });
      return function () { alive = false; };
    }, []);

    var selCls = 'px-2 py-1 rounded-lg text-xs font-semibold border max-w-full min-w-0 box-border ' + (dark ? 'bg-slate-800 border-slate-500 text-slate-100' : 'bg-white border-slate-400 text-slate-800');
    var lab = 'inline-flex flex-wrap items-center gap-1.5 max-w-full min-w-0 text-xs font-bold ' + (dark ? 'text-slate-200' : 'text-slate-700');

    if (open.status === 'loading') return h('div', { className: c.cardClass }, h('p', { className: c.subTextClass + ' m-0', role: 'status' }, t('stem.singing.vs_lib_loading', 'Opening the song library…')));
    if (open.status === 'error') {
      return h('div', { className: c.cardClass + ' space-y-3' },
        h('p', { role: 'alert', className: errCls }, t('stem.singing.vs_lib_unavailable', 'The song library could not be reached. Check the internet connection, then try again.')),
        h('button', { type: 'button', className: c.btnPrimary, onClick: connect }, t('stem.singing.vs_lib_retry', 'Try again')));
    }

    var index = open.index;
    var songs = index.songs;
    if (own) {
      return h(VsSongPlayer, {
        key: 'own-' + own.n, p: p, song: own.song, lib: open.lib, composer: '', own: own,
        prefs: prefs, prefsRef: prefsRef, onBack: function () { setOwn(null); }
      });
    }
    if (songId) {
      var song = songs.find(function (s) { return s.id === songId; });
      if (song) {
        return h(VsSongPlayer, {
          key: song.id, p: p, song: song, lib: open.lib, composer: (index.composers[song.cid] || {}).name || '', setup: setup,
          prefs: prefs, prefsRef: prefsRef, onBack: function () { setSongId(null); setSetup(null); }
        });
      }
    }

    var words = vsFold(query).split(/\s+/).filter(Boolean);
    var rows = [];
    for (var i = 0; i < songs.length; i++) {
      var s = songs[i];
      if (prefs.col !== 'all' && s.col !== prefs.col) continue;
      if (prefs.fits) { var fr = VS.suggestFit(s.lo, s.hi, p.voice); if (!(fr.fits && fr.key === 0)) continue; } // fits the shared voice, an octave shift allowed
      var hay = index._hay[i];
      if (words.every(function (w) { return hay.indexOf(w) >= 0; })) rows.push(s);
    }
    var shown = rows.slice(0, limit);
    var last = prefs.last && songs.find(function (x) { return x.id === prefs.last; });

    return h('div', { className: 'space-y-3' },
      h(VsOwnMusic, { p: p, onOpen: function (o) { setOwn(Object.assign({}, o, { n: Date.now(), song: { id: 'own', title: o.name, lo: 60, hi: 72, sec: 0, measures: 0, lang: '', col: 'own' } })); } }),
      h('div', { className: c.cardClass + ' space-y-3' },
        h('p', { className: c.subTextClass + ' m-0' }, vsFmt(t('stem.singing.vs_lib_intro', '{n} public-domain songs to sing with piano: art songs, folk songs, spirituals and choir pieces. Pick one, then press “Sing along”.'), { n: songs.length })),
        h('div', { className: 'flex flex-wrap items-center gap-x-4 gap-y-2' },
          h('label', { className: lab }, t('stem.singing.vs_lib_search', 'Search'),
            h('input', { type: 'search', value: query, placeholder: t('stem.singing.vs_lib_search_ph', 'Title, composer or poet'), className: selCls + ' w-56',
              onChange: function (e) { setQuery(e.target.value); setLimit(30); } })),
          h('label', { className: lab }, t('stem.singing.vs_lib_collection', 'Collection'),
            h('select', { className: selCls, value: prefs.col, onChange: function (e) { set({ col: e.target.value }); setLimit(30); } },
              ['all', 'essentials', 'choral', 'lieder'].map(function (k) { return h('option', { key: k, value: k }, colLabels[k]); }))),
          h('label', { className: lab }, t('stem.singing.vs_voice_type', 'Voice'),
            h('select', { className: selCls, value: p.voice.type, onChange: function (e) { p.setVoice({ type: e.target.value, source: 'type' }); setLimit(30); } },
              Object.keys(VS.VOICE_TYPES).map(function (k) { return h('option', { key: k, value: k }, voiceLabels[k]); }))),
          h('label', { className: lab },
            h('input', { type: 'checkbox', className: 'w-4 h-4 accent-rose-600', checked: !!prefs.fits, onChange: function (e) { set({ fits: e.target.checked }); setLimit(30); } }),
            t('stem.singing.vs_lib_fits_voice', 'Only songs that fit my voice (an octave shift is fine)'))),
        last && h('div', null,
          h('button', { type: 'button', className: c.btnSecondary, onClick: function () { setSongId(last.id); } },
            vsFmt(t('stem.singing.vs_lib_continue', 'Continue: {title}'), { title: last.title })))),
      h('p', { className: c.subTextClass + ' m-0', role: 'status' }, vsFmt(t('stem.singing.vs_lib_count', '{n} songs'), { n: rows.length })),
      rows.length === 0
        ? h('p', { className: c.subTextClass }, t('stem.singing.vs_lib_none', 'No songs match. Try fewer words, or turn off the voice filter.'))
        : h('ul', { className: 'list-none p-0 m-0 grid gap-2 sm:grid-cols-2' },
          shown.map(function (s) {
            var comp = (index.composers[s.cid] || {}).name || '';
            var best = (prefs.best || {})[s.id];
            var meta = [s.lang, VS.noteLabel(s.lo) + '–' + VS.noteLabel(s.hi), vsClock(s.sec), s.col === 'lieder' ? '' : s.group].filter(Boolean).join(' · ');
            var rowFit = VS.suggestFit(s.lo, s.hi, p.voice);
            var fitsYou = rowFit.fits && rowFit.key === 0;
            return h('li', { key: s.id },
              h('button', { type: 'button', onClick: function () { setSongId(s.id); },
                className: 'w-full text-left rounded-xl border p-3 transition-colors motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 ' +
                  (dark ? 'bg-slate-800 border-slate-600 hover:bg-slate-700 text-slate-100' : 'bg-white border-slate-300 hover:bg-rose-50 text-slate-800') },
                h('span', { className: 'block text-sm font-bold' }, s.title),
                h('span', { className: 'block text-xs ' + (dark ? 'text-slate-300' : 'text-slate-600') }, comp),
                h('span', { className: 'block text-xs ' + (dark ? 'text-slate-400' : 'text-slate-500') }, meta),
                fitsYou && h('span', { className: 'block text-xs font-bold ' + (dark ? 'text-emerald-300' : 'text-emerald-700') }, '✓ ' + t('stem.singing.vs_lib_fits_chip', 'Fits your voice')),
                best && h('span', { className: 'block text-xs font-bold ' + (dark ? 'text-emerald-300' : 'text-emerald-700') }, vsFmt(t('stem.singing.vs_lib_best_chip', 'Your best: {pct}%'), { pct: best.best }))));
          })),
      rows.length > shown.length && h('div', null,
        h('button', { type: 'button', className: c.btnSecondary, onClick: function () { setLimit(limit + 30); } },
          vsFmt(t('stem.singing.vs_lib_more', 'Show more ({n} left)'), { n: rows.length - shown.length }))),
      h('p', { className: c.subTextClass }, t('stem.singing.vs_lib_privacy', 'Your voice is analysed on this device and is never recorded or sent anywhere. Headphones help the microphone hear you instead of the piano.')));
  }

  // ───────────────────────── Song Library: one song ─────────────────────────
  var VS_LANE_LEVELS = { tune: '#15803d', near: '#b45309', off: '#c2410c', wrong: '#be123c', missed: '#6b7280' };

  // "Find a note": the keyboard the engine (find-note.js) builds inside the control bar. Its keys use these classes.
  var VS_FINDNOTE_CSS = [
    '.vs-mp{border-radius:12px;border:1px solid rgba(245,236,223,.14);background:linear-gradient(#2a1519,#1b1013);color:#f5ecdf;overflow:hidden}',
    '.vs-mp[hidden]{display:none}',
    '.vs-mp .mp-head{display:flex;flex-wrap:wrap;align-items:center;gap:.4rem 1.2rem;padding:.5rem .6rem .5rem 1rem}',
    '.vs-mp .mp-now{margin:0;min-width:7rem;font-size:1.3rem;font-weight:800;color:#f2d49b}',
    '.vs-mp .mp-legend{display:flex;flex-wrap:wrap;gap:.25rem 1rem;margin:0;font-size:.82rem;color:#e0d2c2}',
    '.vs-mp .mp-legend span{display:inline-flex;align-items:center;gap:.35rem}',
    '.vs-mp .mp-chip{display:inline-block;width:.8rem;height:.8rem;border-radius:2px}',
    '.vs-mp .mp-chip-start{border-radius:50%;background:#c58a12;box-shadow:0 0 6px rgba(242,212,155,.8)}',
    '.vs-mp .mp-chip-used{background:#f1e2c4;box-shadow:inset 0 -3px 0 #d9b77e}',
    '.vs-mp .mp-chip-now{background:#e2788f;box-shadow:0 0 6px rgba(226,120,143,.9)}',
    '.vs-mp .mp-close{margin-left:auto;color:#f5ecdf;border:1px solid rgba(245,236,223,.35);background:transparent;border-radius:8px;min-width:2.4rem;font-size:1.2rem;line-height:1;padding:.2rem .5rem;cursor:pointer}',
    '.vs-mp .mp-scroll{overflow-x:auto;overscroll-behavior-x:contain;padding:.6rem .6rem .7rem;background:linear-gradient(180deg,#7a1f33 0,#5a1828 .4rem,transparent .45rem)}',
    '.vs-mp .mp-keys{position:relative;height:6.5rem;width:max(100%,calc(var(--whites) * 1.7rem));touch-action:none;user-select:none;-webkit-user-select:none}',
    '.vs-mp .pk{position:absolute;top:0;padding:0;border:0;font:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}',
    '.vs-mp .pk-white{bottom:0;left:calc(var(--x) * 100% / var(--whites));width:calc(100% / var(--whites));display:flex;align-items:flex-end;justify-content:center;background:linear-gradient(180deg,#e9dfcd 0,#fffdf7 12%,#fbf6ec 80%,#ece2cf 100%);border-right:1px solid #c9bba4;border-radius:0 0 5px 5px;box-shadow:inset 0 -6px 0 #e3d7c1,inset 0 -7px 0 #cdbfa6}',
    '.vs-mp .pk-black{z-index:1;height:62%;left:calc((var(--x) + 1) * 100% / var(--whites) - 0.31 * 100% / var(--whites));width:calc(0.62 * 100% / var(--whites));background:linear-gradient(180deg,#120a0d 0,#2c1a1f 80%,#3a252b 92%,#1a0f12 100%);border-radius:0 0 4px 4px;box-shadow:inset 0 -5px 0 #3e2a30,0 3px 4px rgba(0,0,0,.45)}',
    '.vs-mp .pk-white.is-down,.vs-mp .pk-white.is-play{background:linear-gradient(180deg,#e2d4bc 0,#f4ead8 30%,#f1dfba 100%);box-shadow:inset 0 -2px 0 #d8c7a8,inset 0 -18px 22px rgba(242,212,155,.75)}',
    '.vs-mp .pk-black.is-down,.vs-mp .pk-black.is-play{background:linear-gradient(180deg,#24141a 0,#5a3a3f 70%,#8a5c3c 100%);box-shadow:inset 0 -2px 0 #3e2a30,0 0 12px rgba(242,212,155,.7)}',
    '.vs-mp .pk:focus-visible{outline:3px solid #c58a12;outline-offset:-3px;z-index:3}',
    '.vs-mp .pk-name{margin-bottom:.8rem;font-size:.68rem;font-weight:700;color:#7d6a5c;pointer-events:none}',
    '.vs-mp .pk-name.pk-c{color:#7a1f33}',
    '.vs-mp .pk-white.mp-used{background:linear-gradient(180deg,#e6d6b8 0,#fbf1dc 12%,#f6e8cb 80%,#e8d4ad 100%);box-shadow:inset 0 -6px 0 #d9b77e,inset 0 -7px 0 #c39a55}',
    '.vs-mp .pk-black.mp-used{box-shadow:inset 0 -5px 0 #8a6a3c,0 3px 4px rgba(0,0,0,.45)}',
    '.vs-mp .mp-start::before{content:"";position:absolute;left:50%;bottom:.3rem;width:.6rem;height:.6rem;margin-left:-.3rem;border-radius:50%;background:#c58a12;box-shadow:0 0 8px rgba(242,212,155,.95)}',
    '.vs-mp .pk-black.mp-start::before{bottom:.45rem}',
    '.vs-mp .pk.mp-live{z-index:2}',
    '.vs-mp .pk-white.mp-live{background:linear-gradient(180deg,#f2c7d0 0,#f9dfe4 40%,#f1b5c2 100%);box-shadow:inset 0 -16px 20px rgba(226,120,143,.6),0 0 14px rgba(226,120,143,.7)}',
    '.vs-mp .pk-black.mp-live{background:linear-gradient(180deg,#3a1a24 0,#8a3a50 70%,#c25a74 100%);box-shadow:0 0 14px rgba(226,120,143,.9)}',
    '@media (max-width:700px){.vs-mp .mp-keys{width:max(100%,calc(var(--whites) * 2.2rem))}}'
  ].join('');

  // Where you are, in your voice and against the song: a range bar (your comfortable and stretch zones, the song's
  // notes in this key, a marker for your pitch now) and, while singing, a plain-words line: the note, how far off it
  // is, the vibrato, and which zone of your voice it is in. The live reading arrives on `bus` from the note lane, so
  // only this small piece redraws about 8 times a second, not the whole player.
  function VsRangeReadout(props) {
    var React = props.React;
    var h = React.createElement;
    var t = props.t;
    var dark = props.dark;
    var v = props.voice;
    var rS = React.useState(null); var live = rS[0]; var setR = rS[1];
    React.useEffect(function () {
      if (!props.bus) return undefined;
      props.bus.fn = function (x) { setR(x); };
      return function () { props.bus.fn = null; };
    }, []);
    var r = props.bus ? live : props.reading; // from the lane's bus (song player), or handed in (Voice Mirror)
    var hasSong = typeof props.lo === 'number';
    var sl = isFinite(v.stretchLow) ? v.stretchLow : v.low;
    var sh = isFinite(v.stretchHigh) ? v.stretchHigh : v.high;
    var a = Math.min(sl, hasSong ? props.lo : sl) - 2;
    var b = Math.max(sh, hasSong ? props.hi : sh) + 2;
    var X0 = 14, XW = 572;
    var x = function (m) { return X0 + (Math.max(a, Math.min(b, m)) - a) / (b - a) * XW; };
    var muted = dark ? '#94a3b8' : '#64748b';
    var levelText = { tune: t('stem.singing.vs_live_l_tune', 'spot on'), near: t('stem.singing.vs_live_l_near', 'close'), off: t('stem.singing.vs_live_l_off', 'a bit off'), wrong: t('stem.singing.vs_live_l_wrong', 'a different note') };
    var line = null;
    if (props.singing) {
      if (!r) line = t('stem.singing.vs_live_listening', 'Listening… sing a note.');
      else {
        var parts = [vsFmt(t('stem.singing.vs_live_singing', 'Singing {note}'), { note: r.note })];
        if (r.cents !== null) {
          var n = Math.round(Math.abs(r.cents));
          parts.push((n < 5 ? t('stem.singing.vs_live_exact', 'right on the note') : vsFmt(r.cents > 0 ? t('stem.singing.vs_live_sharp', '{n} cents sharp') : t('stem.singing.vs_live_flat', '{n} cents flat'), { n: n })) + ' (' + levelText[r.level] + ')');
        }
        if (r.vibrato) parts.push(vsFmt(t('stem.singing.vs_live_vibrato', 'vibrato ±{n} cents, {r} a second'), { n: Math.round(r.vibrato.extent), r: r.vibrato.rate.toFixed(1) }));
        var zone = r.zone === 'comfort' ? t('stem.singing.vs_live_z_comfort', 'in your comfortable range')
          : r.zone === 'stretch' ? (r.below ? t('stem.singing.vs_live_z_stretch_low', 'a low stretch for your voice') : t('stem.singing.vs_live_z_stretch_high', 'a high stretch for your voice'))
          : r.zone === 'beyond' ? (r.below ? t('stem.singing.vs_live_z_beyond_low', 'below your range') : t('stem.singing.vs_live_z_beyond_high', 'above your range')) : '';
        if (zone) parts.push(zone);
        line = parts.join(' · ');
      }
    }
    var ticks = [];
    for (var m = Math.ceil(a); m <= Math.floor(b); m++) {
      if (m % 12 === 0) ticks.push(h('g', { key: m },
        h('line', { x1: x(m), x2: x(m), y1: 32, y2: 38, stroke: muted, strokeWidth: 1 }),
        h('text', { x: x(m), y: 56, fontSize: 11, textAnchor: 'middle', fill: muted }, VS.noteLabel(m))));
    }
    var mark = r ? (r.level ? VS_LANE_LEVELS[r.level] : (dark ? '#f1f5f9' : '#0f172a')) : null;
    var label = hasSong
      ? vsFmt(t('stem.singing.vs_rb_aria', 'Your comfortable range {lo}–{hi}. This song in your key: {slo}–{shi}.'), { lo: VS.noteLabel(v.low), hi: VS.noteLabel(v.high), slo: VS.noteLabel(props.lo), shi: VS.noteLabel(props.hi) })
      : vsFmt(t('stem.singing.vs_rb_aria_voice', 'Your comfortable range {lo}–{hi}.'), { lo: VS.noteLabel(v.low), hi: VS.noteLabel(v.high) });
    var chip = function (color, text, bar) {
      return h('span', { className: 'inline-flex items-center gap-1.5' },
        h('span', { 'aria-hidden': 'true', className: 'inline-block ' + (bar ? 'w-4 h-1.5' : 'w-3 h-3') + ' rounded-sm', style: { background: color } }), text);
    };
    var small = 'text-xs ' + (dark ? 'text-slate-300' : 'text-slate-600');
    return h('div', { className: 'space-y-1' },
      h('svg', { viewBox: '0 0 600 62', role: 'img', 'aria-label': label, className: 'w-full', style: { maxHeight: 72 } },
        h('rect', { x: X0, y: 14, width: XW, height: 16, rx: 8, fill: dark ? '#334155' : '#e2e8f0' }),
        h('rect', { x: x(sl - 0.5), y: 14, width: Math.max(2, x(sh + 0.5) - x(sl - 0.5)), height: 16, rx: 8, fill: '#f59e0b', fillOpacity: 0.5 }),
        h('rect', { x: x(v.low - 0.5), y: 14, width: Math.max(2, x(v.high + 0.5) - x(v.low - 0.5)), height: 16, rx: 8, fill: dark ? '#34d399' : '#22c55e', fillOpacity: 0.75 }),
        hasSong && h('rect', { x: x(props.lo - 0.5), y: 42, width: Math.max(3, x(props.hi + 0.5) - x(props.lo - 0.5)), height: 6, rx: 3, fill: dark ? '#fb7185' : '#be123c' }),
        ticks,
        r && h('g', null,
          h('line', { x1: x(r.midi), x2: x(r.midi), y1: 10, y2: 34, stroke: mark, strokeWidth: 2.5 }),
          h('polygon', { points: (x(r.midi) - 7) + ',1 ' + (x(r.midi) + 7) + ',1 ' + x(r.midi) + ',12', fill: mark, stroke: dark ? '#0f172a' : '#fff', strokeWidth: 1 }))),
      h('div', { className: 'flex flex-wrap gap-x-4 gap-y-1 ' + small, 'aria-hidden': 'true' },
        chip(dark ? '#34d399' : '#22c55e', t('stem.singing.vs_rb_comfort', 'Comfortable')),
        chip('#f59e0b', t('stem.singing.vs_rb_stretch', 'Stretch')),
        hasSong && chip(dark ? '#fb7185' : '#be123c', t('stem.singing.vs_rb_song', 'This song'), true),
        props.bands && chip(VS_LANE_LEVELS.tune, t('stem.singing.vs_band_tune', 'Spot on: within 30 cents')),
        props.bands && chip(VS_LANE_LEVELS.near, t('stem.singing.vs_band_near', 'Close: within 60')),
        props.bands && chip(VS_LANE_LEVELS.off, t('stem.singing.vs_band_off', 'A bit off: within a half step'))),
      line && h('p', { className: 'text-sm font-bold m-0 ' + (dark ? 'text-slate-100' : 'text-slate-800'), 'aria-hidden': 'true' }, line));
  }

  function VsSongPlayer(props) {
    var p = props.p;
    var React = p.React;
    var h = React.createElement;
    var t = p.t;
    var c = p.classes;
    var song = props.song;
    var dark = p.isDark || p.isContrast;
    var errCls = 'text-sm font-bold m-0 ' + (dark ? 'text-rose-300' : 'text-rose-700');
    var prefs = props.prefs;
    var prefsRef = props.prefsRef;
    var set = function (patch) { p.savePrefs(Object.assign({}, prefsRef.current, patch)); };
    var boxEl = React.useRef(null);
    var scoreEl = React.useRef(null);
    var laneEl = React.useRef(null);
    var playerRef = React.useRef(null);
    var laneRef = React.useRef(null);
    var scopeRef = React.useRef(null); // the live tuner strip drawn on the music
    var rootEl = React.useRef(null);
    var phrasesRef = React.useRef([]); // sung phrases of this song, for echo practice
    var sayRef = React.useRef({ at: 0, text: '' }); // the last spoken cue (see sayLive)
    var findEl = React.useRef(null); // the "Find a note" keyboard's panel
    var findRef = React.useRef(null);
    var findS = React.useState(false); var findOpen = findS[0]; var setFindOpen = findS[1];
    var takeRef = React.useRef({ rec: null, url: '', hearing: false, melodyBefore: true });
    var takeS = React.useState(null); var take = takeS[0]; var setTakeInfo = takeS[1]; // your last recording: { dur, from, speed, key, url }
    var loopS = React.useState({ a: '1', b: '' }); var loopIn = loopS[0]; var setLoopIn = loopS[1];
    var setupOnS = React.useState(!!props.setup && (props.setup.key !== null || props.setup.oct !== null || props.setup.speed !== null || !!props.setup.loop || !!props.setup.part)); var setupOn = setupOnS[0]; var setSetupOn = setupOnS[1]; // "set up from a shared link" note
    var linkS = React.useState(''); var link = linkS[0]; var setLink = linkS[1]; // the link to this setup, once asked for
    var visNoteS = React.useState(false); var visNote = visNoteS[0]; var setVisNote = visNoteS[1]; // the scene was switched off because the device struggled
    var narrowS = React.useState(false); var narrow = narrowS[0]; var setNarrow = narrowS[1]; // a phone-width screen: a compact control bar
    var moreS = React.useState(false); var more = moreS[0]; var setMore = moreS[1]; // ...with the secondary tools behind "More"
    React.useEffect(function () {
      if (typeof window === 'undefined' || !window.matchMedia) return undefined;
      var mq = window.matchMedia('(max-width: 700px)');
      var on = function () { setNarrow(mq.matches); };
      on();
      if (mq.addEventListener) mq.addEventListener('change', on); else mq.addListener(on);
      return function () { if (mq.removeEventListener) mq.removeEventListener('change', on); else mq.removeListener(on); };
    }, []);
    var visEl = React.useRef(null); // the scene canvas (Aurora, Bloom, Constellation, Silk) with this song's notes as targets
    var visRef = React.useRef(null);
    var fullS = React.useState(false); var full = fullS[0]; var setFull = fullS[1];
    var viewS = React.useState('all'); var view = viewS[0]; var setView = viewS[1]; // all | music | lane | feedback
    var busRef = React.useRef({ fn: null }); // lane -> VsRangeReadout: what is being sung now
    var singRef = React.useRef(null);
    var anRef = React.useRef(null);
    var modeRef = React.useRef(null);
    var stateRef = React.useRef(null);
    var loadS = React.useState('loading'); var load = loadS[0]; var setLoad = loadS[1];
    var infoS = React.useState(null); var info = infoS[0]; var setInfo = infoS[1];
    var psS = React.useState(null); var ps = psS[0]; var setPs = psS[1];
    var modeS = React.useState(null); var mode = modeS[0]; var setMode = modeS[1];
    var liveS = React.useState(null); var live = liveS[0]; var setLive = liveS[1];
    var resS = React.useState(null); var result = resS[0]; var setResult = resS[1];
    var spotsS = React.useState([]); var spots = spotsS[0]; var setSpots = spotsS[1];
    var wordsS = React.useState(null); var words = wordsS[0]; var setWords = wordsS[1];
    var errS = React.useState(''); var err = errS[0]; var setErr = errS[1];
    var shiftS = React.useState(0); var shift = shiftS[0]; var setShift = shiftS[1];
    var octS = React.useState(0); var octave = octS[0]; var setOctave = octS[1];
    var voiceRef = React.useRef(p.voice); // the shared voice: songs are fitted into its comfortable range
    voiceRef.current = p.voice;
    var fitKeyRef = React.useRef('');
    var voiceLabels = vsVoiceLabels(t);

    // Score, player, lane and live score are made when the song is opened and torn down when it is left.
    React.useEffect(function () {
      var alive = true;
      var player = null;
      var lane = null;
      Promise.all([vsLoadOSMD(), props.own ? Promise.resolve(null) : props.lib.get(song.id), props.own ? Promise.resolve([]) : vsPrintedVerses(props.lib, song.id)]).then(function (r) {
        if (!alive || !scoreEl.current) return null;
        var narrow = window.matchMedia && window.matchMedia('(max-width: 700px)').matches;
        player = new VS.ScorePlayer({
          OSMD: r[0],
          container: scoreEl.current,
          language: song.lang || '',
          extraVerses: r[2],
          sound: prefsRef.current.sound || 'piano',
          zoom: narrow ? 0.75 : 1,
          osmdOptions: { drawPartNames: false, drawMetronomeMarks: true, cursorsOptions: [{ type: 0, color: '#be123c', alpha: 0.28, follow: true }] },
          onChange: onPlayerChange
        });
        playerRef.current = player;
        if (typeof window !== 'undefined' && window.__vsTest) window.__vsTest.player = player; // test seam: only exists in the test harness
        return player.load(props.own ? props.own.source : vsBinaryString(r[1])).then(function (inf) {
          if (!alive) return;
          var pr = prefsRef.current;
          if (boxEl.current) player.setFollow(boxEl.current); // the cursor scrolls this box, not the page
          player.setTempo((pr.speed || 100) / 100);
          player.setClick(!!pr.click);
          player.setPart('voice', pr.guide !== false);
          player.setPart('piano', pr.piano !== false);
          player.setSpeedUp(pr.speedUp || 0);
          try { phrasesRef.current = VS.findPhrases(player.timeline); } catch (e) { phrasesRef.current = []; }
          fitKeyRef.current = voiceKey(voiceRef.current);
          if (props.own) { // a file from this device: its range is whatever the melody turns out to span
            var ns = player.voiceNotes().map(function (n) { return n.midi; });
            if (ns.length) { song.lo = Math.min.apply(null, ns); song.hi = Math.max.apply(null, ns); }
            song.measures = inf.measures; song.sec = Math.round(inf.seconds);
          }
          applyFit(player);
          if (props.setup) applySetup(player, props.setup, inf);
          lane = new VS.NoteLane(laneEl.current, { player: player, calm: !!p.reducedMotion, onSeek: function (sec) { stopAll(); player.seek(sec); } });
          laneRef.current = lane;
          lane.onLive = function (x) { if (busRef.current.fn) busRef.current.fn(x); sayLive(x); };
          if (findEl.current) findRef.current = new VS.FindNote(findEl.current, { player: player, tones: new VS.Tones(), sound: function () { return prefsRef.current.sound || 'piano'; } });
          if (typeof window !== 'undefined' && window.__vsTest) window.__vsTest.findNote = findRef.current; // test seam (harness only)
          lane.setVoice(laneVoice(voiceRef.current));
          scopeRef.current = new VS.PitchScope({ player: player });
          if (typeof window !== 'undefined' && window.__vsTest) { window.__vsTest.lane = lane; window.__vsTest.scope = scopeRef.current; } // test seam (harness only)
          singRef.current = new VS.SingScore(player, { onGrade: function (i, level) { lane.setGrade(i, level); player.colorVoiceNote(i, VS_LANE_LEVELS[level]); refreshLive(); } });
          if (typeof window !== 'undefined' && window.__vsTest) window.__vsTest.score = singRef.current; // test seam (harness only)
          setInfo(inf);
          setLoad('ready');
          if (!props.own) set({ last: song.id });
        });
      }).catch(function (e) {
        if (!alive) return;
        setErr(e && e.code === 'BAD_TYPE' || e && e.code === 'HTTP' || e && e.code === 'SIZE' || e && e.code === 'HASH'
          ? t('stem.singing.vs_lib_song_failed', 'This song could not be downloaded. Check the internet connection and try again.')
          : t('stem.singing.vs_osmd_failed', 'The music display could not load. Check the internet connection, then reopen this tab.'));
        setLoad('error');
      });
      return function () {
        alive = false;
        modeRef.current = null;
        stopMic();
        if (findRef.current) { findRef.current.close(); findRef.current = null; }
        stopTake();
        if (takeRef.current.url) URL.revokeObjectURL(takeRef.current.url);
        takeRef.current.url = '';
        if (scopeRef.current) scopeRef.current.destroy();
        if (laneRef.current) laneRef.current.destroy();
        if (playerRef.current) playerRef.current.destroy();
        laneRef.current = null; playerRef.current = null; singRef.current = null; scopeRef.current = null;
      };
    }, [song.id]);

    // The lane tints its rows by the shared voice (comfortable / stretch / beyond).
    function laneVoice(v) {
      return { low: v.low, high: v.high, stretchLow: v.stretchLow, stretchHigh: v.stretchHigh };
    }
    React.useEffect(function () {
      if (load === 'ready' && laneRef.current) laneRef.current.setVoice(laneVoice(p.voice));
    }, [load, p.voice.low, p.voice.high, p.voice.stretchLow, p.voice.stretchHigh]);
    // While you sing, the lane draws each note as its accuracy corridor and the music carries the pitch scope.
    React.useEffect(function () {
      var sing = mode === 'sing';
      if (laneRef.current) laneRef.current.setScoring(sing);
      if (scopeRef.current) scopeRef.current.setActive(sing && prefs.scope !== false);
    }, [mode, load, prefs.scope]);

    // A struggling device: the Visuals scene is the costly part, and the pitch feedback matters more. While singing with the scene on, watch
    // how long frames take; averaging over ~90 ms for 2.5 s, switch the scene off (the setting stays off until you turn it back on).
    React.useEffect(function () {
      if (mode !== 'sing' || prefs.visuals !== true) return undefined;
      var raf = 0;
      var last = 0;
      var ema = 16;
      var slowSince = 0;
      var tick = function (now) {
        if (last) {
          ema = ema * 0.9 + Math.min(1000, now - last) * 0.1;
          if (ema > 90) {
            if (!slowSince) slowSince = now;
            else if (now - slowSince > 2500) { setVisNote(true); set({ visuals: false }); return; }
          } else slowSince = 0;
        }
        last = now;
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      return function () { cancelAnimationFrame(raf); };
    }, [mode, prefs.visuals]);

    // The scene canvas (Aurora, Bloom, Constellation, Silk): this song's notes as targets, your range down the right edge.
    function rangeOf(v) { return { low: v.low, high: v.high, stretchLow: v.stretchLow, stretchHigh: v.stretchHigh }; }
    React.useEffect(function () {
      var pr = prefsRef.current;
      var vis = new VS.VoiceVisuals(visEl.current, { palette: pr.look || (p.isContrast ? 'contrast' : 'opera'), mode: 'voice', calm: !!p.reducedMotion, scene: pr.scene || 'aurora' });
      vis.setTargets(function (before, after) { var pl = playerRef.current; return pl && pl.timeline ? pl.voiceWindow(before, after) : []; });
      vis.set({ range: rangeOf(voiceRef.current) });
      vis.start();
      visRef.current = vis;
      if (typeof window !== 'undefined' && window.__vsTest) window.__vsTest.vis = vis; // test seam (harness only)
      return function () { vis.destroy(); visRef.current = null; };
    }, []);
    React.useEffect(function () {
      if (visRef.current) visRef.current.set({ scene: prefs.scene || 'aurora', palette: prefs.look || (p.isContrast ? 'contrast' : 'opera'), calm: !!p.reducedMotion, range: rangeOf(p.voice) });
    }, [prefs.scene, prefs.look, p.voice.low, p.voice.high, p.voice.stretchLow, p.voice.stretchHigh]);

    // A shared link's settings, applied over the fit; they are not saved as your own preferences.
    function applySetup(pl, su, inf) {
      if (su.part && inf.voiceParts && inf.voiceParts.some(function (v) { return v.key === su.part; })) pl.setMyPart(su.part);
      if (su.key !== null) { var k = Math.max(-6, Math.min(6, Math.round(su.key))); pl.setTranspose(k); setShift(k); }
      if (su.oct !== null) { var o = Math.max(-1, Math.min(1, Math.round(su.oct))); pl.setMelodyOctave(o); setOctave(o); }
      if (su.speed !== null) pl.setTempo(Math.max(50, Math.min(130, Math.round(su.speed / 5) * 5)) / 100);
      if (su.loop) { var last = inf.measures; var a = Math.max(1, Math.min(last, su.loop[0])); var b = Math.max(a, Math.min(last, su.loop[1])); pl.setLoop(a - 1, b - 1); }
    }
    function backToUsual() {
      var pl = playerRef.current;
      if (!pl) return;
      stopAll();
      pl.setLoop(null);
      pl.setTempo((prefsRef.current.speed || 100) / 100);
      applyFit(pl);
      resetScore();
      setSetupOn(false);
    }
    // A link to this setup: the song and whatever is not at its usual value (key, octave, speed, loop, part).
    function copyLink() {
      var q = new URLSearchParams();
      q.set('tool', 'singing'); q.set('tab', 'library'); q.set('song', song.id);
      if (shift) q.set('key', String(shift));
      if (octave) q.set('oct', String(octave));
      if (speedNow !== 100) q.set('speed', String(speedNow));
      if (ps && ps.loop) q.set('loop', (ps.loop.from + 1) + '-' + (ps.loop.to + 1));
      if (info && info.voiceParts && info.voiceParts.length > 1 && ps && ps.myPart) q.set('part', ps.myPart);
      var url = window.location.origin + window.location.pathname + '?' + q.toString();
      setLink(url);
      try { Promise.resolve((window.StemLab && window.StemLab.writeClipboard || function (value) { return navigator.clipboard.writeText(value); })(url)).then(function () { if (p.announce) p.announce(t('stem.singing.vs_lib_link_copied', 'Link copied.')); }, function () { /* the box shows it */ }); } catch (e) { console.warn('[Singing] library link clipboard write failed:', (e && e.name) || 'Error'); }
    }

    // An optional spoken cue for people who cannot see the lane (a setting, off by default): the verdict on what you are singing,
    // only when it changes and at most every 2.5 s, so it never talks over the music; silence says nothing.
    function sayLive(x) {
      if (!x || !prefsRef.current.sayLive || !p.announce) return;
      var sy = sayRef.current;
      var text;
      if (x.level === 'tune') text = t('stem.singing.vs_say_tune', 'Spot on');
      else if (x.level === 'near') text = x.cents > 0 ? t('stem.singing.vs_say_sharp', 'A little sharp') : t('stem.singing.vs_say_flat', 'A little flat');
      else if (x.level === 'off') text = x.cents > 0 ? t('stem.singing.vs_say_off_sharp', 'Too sharp') : t('stem.singing.vs_say_off_flat', 'Too flat');
      else if (x.level === 'wrong') text = t('stem.singing.vs_say_wrong', 'Not the written note');
      else return;
      if (x.zone === 'stretch') text += ', ' + (x.below ? t('stem.singing.vs_live_z_stretch_low', 'a low stretch for your voice') : t('stem.singing.vs_live_z_stretch_high', 'a high stretch for your voice'));
      else if (x.zone === 'beyond') text += ', ' + (x.below ? t('stem.singing.vs_live_z_beyond_low', 'below your range') : t('stem.singing.vs_live_z_beyond_high', 'above your range'));
      var now = Date.now();
      if (text === sy.text || now - sy.at < 2500) return;
      sy.text = text;
      sy.at = now;
      p.announce(text);
    }

    // Opening a song brings its controls to the top of the screen (the list above it was a long page).
    React.useEffect(function () {
      var el = rootEl.current;
      if (el && el.scrollIntoView) { try { el.scrollIntoView({ block: 'start' }); } catch (e) { /* stays where it is */ } }
    }, []);

    // Full screen: the browser's own, and where there is none (iPhone) the same window-filling layout without it.
    var fullRef = React.useRef(false);
    fullRef.current = full;
    function exitFull() {
      setFull(false); setView('all');
      try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) { /* the window-filling layout goes with the state */ }
    }
    React.useEffect(function () {
      var el = rootEl.current;
      if (full) { try { if (el && el.requestFullscreen && !document.fullscreenElement) el.requestFullscreen().catch(function () { /* the window-filling layout still applies */ }); } catch (e) { /* same */ } }
      var tm = setTimeout(function () { try { window.dispatchEvent(new Event('resize')); } catch (e) { /* the music re-lays itself out for its new width */ } }, 150);
      return function () { clearTimeout(tm); };
    }, [full]);
    React.useEffect(function () {
      function onFs() { if (!document.fullscreenElement && fullRef.current) { setFull(false); setView('all'); } }
      document.addEventListener('fullscreenchange', onFs);
      return function () { document.removeEventListener('fullscreenchange', onFs); try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) { /* already out */ } };
    }, []);

    function onPlayerChange(s) {
      var prev = stateRef.current;
      stateRef.current = s;
      var loopKey = function (x) { return x && x.loop ? x.loop.from + ':' + x.loop.to : ''; };
      var echoKey = function (x) { return x && x.echo ? x.echo.phrase + ':' + (x.echo.turn ? 1 : 0) : ''; };
      if (!prev || prev.playing !== s.playing || prev.measure !== s.measure || prev.myPart !== s.myPart || prev.transpose !== s.transpose || loopKey(prev) !== loopKey(s) || prev.lap !== s.lap || prev.tempo !== s.tempo || echoKey(prev) !== echoKey(s)) {
        setPs(s);
        if (!prev || prev.playing !== s.playing) { if (laneRef.current) laneRef.current.wake(); }
      }
      // Speed-up loops change the speed by themselves: keep the slider's saved speed in step.
      if (s.playing && prev && prev.tempo !== s.tempo && Math.round(s.tempo * 100) !== (prefsRef.current.speed || 100)) p.savePrefs(Object.assign({}, prefsRef.current, { speed: Math.round(s.tempo * 100) }));
      // A recording of your singing follows the music: it starts when the music does, and ends when it stops or a loop comes round.
      if (s.playing && (!prev || !prev.playing)) startTake();
      if (!s.playing && prev && prev.playing) { stopTake(); endHearing(); }
      if (s.playing && prev && prev.lap !== s.lap) stopTake();
      if (!s.playing && modeRef.current) finish();
    }

    // The words line follows the music while it plays.
    React.useEffect(function () {
      var raf = 0;
      var lastKey = null;
      var tick = function () {
        var pl = playerRef.current;
        var w = pl && prefsRef.current.words !== false ? pl.currentWords() : null;
        var key = w ? JSON.stringify(w.printed ? [w.verse, w.line] : [w.verse, w.words.map(function (x) { return x.text + x.state; }).join('|')]) : '';
        if (key !== lastKey) { lastKey = key; setWords(w); }
        if (ps && ps.playing) raf = requestAnimationFrame(tick);
      };
      tick();
      return function () { if (raf) cancelAnimationFrame(raf); };
    }, [ps && ps.playing, ps && ps.measure, load, prefs.words]);

    function refreshLive() {
      if (singRef.current) setLive(singRef.current.summary());
    }
    function resetScore() {
      if (singRef.current) singRef.current.reset();
      if (laneRef.current) laneRef.current.clearGrades();
      if (playerRef.current) playerRef.current.clearVoiceNoteColors();
      setLive(null); setResult(null); setSpots([]);
    }
    var micReqIdRef = React.useRef(0);
    function stopMic() {
      micReqIdRef.current++;
      if (anRef.current) { try { anRef.current.stop(); } catch (e) { /* already stopped */ } anRef.current = null; }
    }
    function ensureMic() {
      if (anRef.current) return Promise.resolve(anRef.current);
      var reqId = ++micReqIdRef.current;
      var a = new VS.VoiceAnalyzer({ mode: 'voice' });
      a.setIgnore(function () { return playerRef.current ? playerRef.current.sounding() : false; }); // the starting note is not the singer
      a.onFrame(function (f) {
        var pl = playerRef.current;
        if (visRef.current && modeRef.current === 'sing') visRef.current.push(f);
        if (modeRef.current !== 'sing' || !pl || !pl.playing) return;
        if (pl.echo && !pl.echo.turn) return; // echo practice: the music is playing the phrase, not you
        // A reading describes sound from a moment earlier; on a busy page the frame also arrives late (f.lag, audio-clock seconds beyond the
        // usual ~20 ms), so credit it to when its sound was captured, not when this callback finally ran.
        var tm = pl.scoreTime() - (0.06 + Math.max(0, (f.lag || 0) - 0.02)) * pl.tempo;
        if (tm < 0) return; // count-in
        var midi = f.voiced ? f.midi : null;
        if (singRef.current) singRef.current.push(tm, midi);
        if (laneRef.current) laneRef.current.pushPitch(tm, midi, f.rawMidi);
        if (scopeRef.current) scopeRef.current.push(tm, midi);
      });
      return a.startMicrophone().then(function () {
        if (reqId !== micReqIdRef.current) {
          try { a.stop(); } catch (_) {}
          return null;
        }
        anRef.current = a;
        return a;
      });
    }

    function stopAll() {
      var was = modeRef.current;
      modeRef.current = null;
      setMode(null);
      if (playerRef.current && playerRef.current.playing) playerRef.current.pause();
      if (playerRef.current && playerRef.current.echo) playerRef.current.setEcho(null);
      if (was === 'sing') endRun();
      stopMic();
    }
    // On a phone the control bar slims down when the music starts and the lane sits below the key and octave rows: bring the lane
    // into view under the bar, so the live feedback is what you see.
    function revealLane() {
      if (typeof window === 'undefined' || !window.matchMedia || !window.matchMedia('(max-width: 700px)').matches) return;
      setTimeout(function () {
        var lane = laneEl.current;
        var bar = rootEl.current && rootEl.current.querySelector('[data-song-bar]');
        if (!lane || !bar || !lane.offsetParent) return;
        var lr = lane.getBoundingClientRect();
        var br = bar.getBoundingClientRect();
        var room = window.innerHeight - br.bottom;
        if (lr.top >= br.bottom - 1 && lr.bottom <= window.innerHeight - 4) return; // already in view under the bar
        // centre it in the space below the bar
        var want = br.bottom + Math.max(0, (room - lr.height) / 2);
        window.scrollBy({ top: lr.top - want, behavior: 'auto' });
      }, 250);
    }
    // Echo practice (a setting): the music plays a phrase, then the same phrase without the melody for you to sing back.
    function beginEcho(pl) {
      if (prefsRef.current.echo && phrasesRef.current.length) pl.setEcho(phrasesRef.current, { from: 0 });
      else if (pl.echo) pl.setEcho(null);
    }
    // Your take: with "Record my singing" on, the microphone is recorded on the player's own audio clock while you sing
    // along, so it can be played back in time with the piano. It stays in this page (memory) unless you save it.
    function takeShift() { return Number(prefsRef.current.takeShift) || 0; }
    function startTake() {
      var pl = playerRef.current; var an = anRef.current; var tk = takeRef.current;
      if (!prefsRef.current.take || modeRef.current !== 'sing' || !an || !an.stream || tk.rec || !pl || !pl.ctx || !VS.canRecordTakes()) return;
      var ctx = pl.ctx;
      var run = { startCtx: pl.startCtx, startSec: pl.startSec, tempo: pl.tempo, transpose: pl.transpose };
      var track = an.stream.getAudioTracks()[0];
      var inLat = track && track.getSettings ? track.getSettings().latency : undefined;
      // How late the voice lands in the recording: you hear the music late (output) and the microphone hands the voice over late (input).
      var lag = Math.min(0.5, (ctx.outputLatency || 0) + (ctx.baseLatency || 0) + (typeof inLat === 'number' ? inLat : 0.01)) - takeShift() / 1000;
      var rec = new VS.TakeRecorder(ctx);
      tk.rec = rec;
      rec.onChunk = function () { var q = playerRef.current; if (!q || q.startCtx !== run.startCtx || !q.playing) stopTake(); };
      rec.finish = function () {
        var got = null;
        try { got = rec.stop(); } catch (e) { got = null; }
        if (!got || got.buffer.duration < 1.5) return; // nothing, or a stray second: not a take
        var q = playerRef.current;
        if (!q) return;
        var scoreStart = run.startSec + (got.t0 - run.startCtx) * run.tempo;
        if (tk.url) URL.revokeObjectURL(tk.url);
        tk.url = URL.createObjectURL(VS.wavBlob(got.buffer));
        q.setTake({ buffer: got.buffer, scoreStart: scoreStart, lag: lag, tempo: run.tempo, transpose: run.transpose, on: false });
        var ms = q.timeline.measures;
        var k = 0;
        while (k + 1 < ms.length && ms[k + 1].start <= Math.max(scoreStart, run.startSec) + 1e-6) k++; // the measure the music started in
        setTakeInfo({ dur: got.buffer.duration, from: (ms[k] ? ms[k].m : 0) + 1, speed: Math.round(run.tempo * 100), key: run.transpose, url: tk.url });
      };
      rec.start(an.stream).catch(function () { if (tk.rec === rec) tk.rec = null; });
    }
    function stopTake() {
      var tk = takeRef.current;
      var rec = tk.rec;
      if (!rec) return;
      tk.rec = null;
      if (rec.finish) rec.finish();
    }
    function endHearing() {
      var tk = takeRef.current;
      if (!tk.hearing) return;
      tk.hearing = false;
      var q = playerRef.current;
      if (!q) return;
      if (q.take) q.setTake(Object.assign({}, q.take, { on: false }));
      q.setPart('voice', tk.melodyBefore);
    }
    function hearTake() {
      var q = playerRef.current; var k = q && q.take; var tk = takeRef.current;
      if (!k) return;
      stopAll();
      if (q.loop) q.setLoop(null);
      if (Math.abs(q.tempo - k.tempo) > 1e-3) q.setTempo(k.tempo); // back to how it was sung: the same speed and key
      if (q.transpose !== k.transpose) { q.setTranspose(k.transpose); setShift(k.transpose); }
      tk.melodyBefore = q.parts.voice;
      q.setPart('voice', false); // you, not the melody guide
      tk.hearing = true;
      // Each of these emits a not-playing state: do them before the mode is set, or they read as "the music ended".
      q.setTake(Object.assign({}, k, { on: true }));
      q.seek(k.scoreStart);
      modeRef.current = 'hear';
      setMode('hear');
      q.play();
    }
    function nudgeTake(dir) { // "Later" = your voice should come later in the mix; a positive lag plays the take earlier
      var q = playerRef.current;
      var d = 20 * dir;
      var next = Math.max(-400, Math.min(400, takeShift() + d));
      set({ takeShift: next });
      if (q && q.take) q.setTake(Object.assign({}, q.take, { lag: q.take.lag - d / 1000 }));
    }
    function dropTake() {
      endHearing();
      if (playerRef.current) playerRef.current.setTake(null);
      if (takeRef.current.url) URL.revokeObjectURL(takeRef.current.url);
      takeRef.current.url = '';
      setTakeInfo(null);
    }
    function finish() { // the music reached its end (or was stopped from outside)
      var was = modeRef.current;
      modeRef.current = null;
      setMode(null);
      if (was === 'sing') endRun();
      stopMic();
      if (playerRef.current && playerRef.current.timeline && playerRef.current.position >= playerRef.current.timeline.total - 0.05) playerRef.current.stop();
    }
    function listen() {
      if (mode === 'hear') { stopAll(); return; }
      stopAll();
      setErr('');
      beginEcho(playerRef.current); // before the mode: this emits a not-playing state, which would read as "the music ended"
      modeRef.current = 'hear';
      setMode('hear');
      playerRef.current.play();
      revealLane();
    }
    function singAlong() {
      if (mode === 'sing') { stopAll(); return; }
      stopAll();
      setErr('');
      ensureMic().then(function () {
        var pl = playerRef.current;
        if (!pl) { stopMic(); return; }
        sayRef.current = { at: 0, text: '' };
        beginEcho(pl); // before the mode, as in listen()
        modeRef.current = 'sing';
        setMode('sing');
        setResult(null);
        if (p.announce) p.announce(t('stem.singing.vs_sr_count_in', 'Count-in, then sing.'));
        pl.play({ countIn: !!prefsRef.current.countIn });
        revealLane();
      }).catch(function (e) { setErr(vsMicError(t, e)); });
    }
    function restart() {
      stopAll();
      playerRef.current.setLoop(null);
      playerRef.current.stop();
      resetScore();
    }

    function endRun() {
      var sc = singRef.current;
      var pl = playerRef.current;
      if (!sc || !pl) return;
      sc.flush();
      var s = sc.summary();
      setLive(s);
      if (!s.sung) return;
      var total = pl.voiceNotes().length;
      var counts = s.sung >= Math.max(8, total * 0.25);
      var measures = pl.timeline.measures;
      var measureOfNote = function (i) {
        var n = sc.notes[i];
        var k = 0;
        while (k + 1 < measures.length && measures[k + 1].start <= n.sec + 1e-6) k++;
        return measures[k] ? measures[k].m : null;
      };
      setSpots(VS.troubleSpots(sc.grades, measureOfNote));
      var best = prefsRef.current.best || {};
      var prev = best[song.id] || null;
      var isBest = !props.own && counts && (!prev || s.accuracy > prev.best); // a file from this device has no fixed address to keep a best under
      if (isBest) {
        var nb = Object.assign({}, best);
        nb[song.id] = { best: s.accuracy, sung: s.sung, total: total, at: Date.now() };
        var ids = Object.keys(nb);
        if (ids.length > 80) {
          ids.sort(function (a, b) { return nb[a].at - nb[b].at; });
          delete nb[ids[0]];
        }
        p.savePrefs(Object.assign({}, prefsRef.current, { best: nb }));
      }
      setResult({ s: s, total: total, counts: counts, isBest: isBest, prev: prev });
      if (p.announce) p.announce(vsFmt(t('stem.singing.vs_lib_sr_result', 'Pitch accuracy {pct}%. {tune} spot on, {near} close, {off} a bit off, {wrong} wrong, out of {n} notes sung.'), { pct: s.accuracy, tune: s.tune, near: s.near, off: s.off, wrong: s.wrong, n: s.sung }));
      if (!props.own && counts && s.accuracy >= 80 && (!prev || prev.best < 80) && p.awardXP) p.awardXP('singing_library', 10, 'Singing: ' + song.title);
    }

    function changeKey(n) {
      stopAll();
      setShift(n);
      playerRef.current.setTranspose(n);
      resetScore();
    }
    function changeOctave(n) {
      stopAll();
      setOctave(n);
      playerRef.current.setMelodyOctave(n);
      resetScore();
    }
    // The key and octave that put this song inside the shared voice's comfortable range (or as written when "fit" is off).
    function applyFit(player) {
      var v = voiceRef.current;
      var f = v.fit ? VS.suggestFit(song.lo, song.hi, v) : { key: 0, octave: 0 };
      if (f.key !== player.transpose) player.setTranspose(f.key);
      if (f.octave !== player.melodyOctave) player.setMelodyOctave(f.octave);
      setShift(f.key);
      setOctave(f.octave);
    }
    function voiceKey(v) { return [v.type, v.low, v.high, v.fit].join('|'); }
    // Changing the voice (here or in My voice) refits the open song; a hand-set key or octave stays until then.
    React.useEffect(function () {
      var pl = playerRef.current;
      if (load !== 'ready' || !pl) return;
      var key = voiceKey(p.voice);
      if (fitKeyRef.current === key) return;
      fitKeyRef.current = key;
      stopAll();
      applyFit(pl);
      resetScore();
    }, [load, p.voice.type, p.voice.low, p.voice.high, p.voice.fit]);
    function changePart(key) {
      stopAll();
      playerRef.current.setMyPart(key);
      resetScore();
    }
    function onScoreClick(e) {
      var pl = playerRef.current;
      if (!pl || load !== 'ready') return;
      var m = pl.measureAtPoint(e.clientX, e.clientY);
      if (typeof m === 'number' && m >= 0) { stopAll(); pl.seekToMeasure(m); }
    }

    var ready = load === 'ready' && info;
    var selCls = 'px-2 py-1 rounded-lg text-xs font-semibold border max-w-full min-w-0 box-border ' + (dark ? 'bg-slate-800 border-slate-500 text-slate-100' : 'bg-white border-slate-400 text-slate-800');
    var lab = 'inline-flex flex-wrap items-center gap-1.5 max-w-full min-w-0 text-xs font-bold ' + (dark ? 'text-slate-200' : 'text-slate-700');
    var chk = function (label, key, on, apply) {
      return h('label', { className: lab },
        h('input', { type: 'checkbox', className: 'w-4 h-4 accent-rose-600', checked: !!on, onChange: function (e) { var v = e.target.checked; var patch = {}; patch[key] = v; set(patch); if (apply && playerRef.current) apply(v); } }), label);
    };
    var sungLo = song.lo + shift + 12 * octave;
    var sungHi = song.hi + shift + 12 * octave;
    var inRange = sungLo >= p.voice.low && sungHi <= p.voice.high;
    var best = VS.suggestFit(song.lo, song.hi, p.voice);
    var atFit = shift === best.key && octave === best.octave;
    var octBtn = function (n, label) {
      var on = octave === n;
      return h('button', { key: n, type: 'button', disabled: !ready, 'aria-pressed': on ? 'true' : 'false', onClick: function () { changeOctave(n); },
        className: 'px-2.5 py-1 text-xs font-bold ' + (on ? 'bg-rose-700 text-white' : (dark ? 'text-slate-200 bg-slate-800' : 'text-slate-700 bg-white')) }, label);
    };
    var meta = [props.composer, song.lang, song.set && (song.no ? song.set + ', ' + song.no : song.set), VS.noteLabel(song.lo) + '–' + VS.noteLabel(song.hi), vsClock(song.sec)].filter(Boolean).join(' · ');
    var credit = props.own
      ? t('stem.singing.vs_own_credit', 'Your own file. It stays on this device: nothing is uploaded.')
      : song.col === 'lieder'
      ? t('stem.singing.vs_lib_credit_lieder', 'Score from the OpenScore Lieder Corpus (github.com/OpenScore/Lieder), transcribed by volunteers and dedicated to the public domain (CC0). Check notes and words against your own edition.')
      : vsFmt(t('stem.singing.vs_lib_credit_pdmx', 'Score shared on MuseScore by its transcriber and marked public domain or CC0, from the PDMX dataset (Long et al., 2024, CC BY 4.0). Community transcriptions can contain mistakes; check them against your own edition.{notice}'), { notice: song.notice ? ' ' + vsFmt(t('stem.singing.vs_lib_credit_notice', 'File notice: “{text}”.'), { text: String(song.notice).replace(/\s+/g, ' ').slice(0, 160) }) : '' });

    var show = function (what) { return view === 'all' || view === what; };
    // Phones: while the music plays the bar keeps only the play controls and where you are; the secondary tools wait behind "More".
    var slim = narrow && !!(ps && ps.playing) && !findOpen && !full;
    var showMore = !narrow || (more && !slim);
    var whereText = ps ? (ps.verses > 1
      ? vsFmt(t('stem.singing.vs_lib_where_verse', 'Measure {m} of {n} · verse {v} of {vs}'), { m: ps.measure + 1, n: ps.measures, v: Math.min(ps.pass || 1, ps.verses), vs: ps.verses })
      : vsFmt(t('stem.singing.vs_lib_where', 'Measure {m} of {n}'), { m: ps.measure + 1, n: ps.measures })) : '';
    var loopText = ps && ps.loop ? (ps.loop.from === ps.loop.to ? vsFmt(t('stem.singing.vs_lib_loop_one', 'looping measure {a}'), { a: ps.loop.from + 1 }) : vsFmt(t('stem.singing.vs_lib_loop_many', 'looping measures {a}–{b}'), { a: ps.loop.from + 1, b: ps.loop.to + 1 })) : '';
    var step = function (d) {
      if (!playerRef.current || !ps) return;
      stopAll();
      playerRef.current.seekToPerformed((ps.performed || 0) + d);
    };
    var speedNow = ps ? Math.round(ps.tempo * 100) : (prefs.speed || 100);
    var iconBtn = c.btnSecondary + ' !px-3.5 !py-1 text-sm';
    var viewOpts = [['all', t('stem.singing.vs_view_all', 'Everything')], ['music', t('stem.singing.vs_view_music', 'Music only')], ['lane', t('stem.singing.vs_view_lane', 'Note lane only')], ['feedback', t('stem.singing.vs_view_feedback', 'Sing-along feedback only')]];
    var scenes = [['aurora', t('stem.singing.vs_scene_aurora', 'Aurora')], ['bloom', t('stem.singing.vs_scene_bloom', 'Bloom')], ['constellation', t('stem.singing.vs_scene_constellation', 'Constellation')], ['silk', t('stem.singing.vs_scene_silk', 'Silk')]];
    var looks = [['opera', t('stem.singing.vs_pal_opera', 'Opera (burgundy & gold)')], ['aurora', t('stem.singing.vs_pal_aurora', 'Northern lights')], ['dusk', t('stem.singing.vs_pal_dusk', 'Dusk (rose & lilac)')], ['jewel', t('stem.singing.vs_pal_jewel', 'Jewel tones (sapphire & amethyst)')], ['prism', t('stem.singing.vs_pal_prism', 'Prism (a color per note)')], ['contrast', t('stem.singing.vs_pal_contrast', 'High contrast')]];

    return h('div', { ref: rootEl, className: 'space-y-3', style: full ? { position: 'fixed', top: 0, right: 0, bottom: 0, left: 0, zIndex: 60, overflow: 'auto', padding: 12, background: dark ? '#0f172a' : '#f8fafc' } : undefined },
      // The control bar stays in view while the music scrolls: play, sing, start over, where you are in the song.
      h('div', { className: c.cardClass + ' space-y-2 sticky top-0 z-20 shadow-md', 'data-song-bar': '' },
        h('div', { className: 'flex items-center justify-between gap-2' + (narrow ? '' : ' flex-wrap') },
          h('div', { className: 'min-w-0' },
            h('h3', { className: c.headingClass + ' text-base m-0' + (narrow ? ' truncate' : '') }, song.title),
            !narrow && h('p', { className: c.subTextClass + ' m-0 text-xs' }, meta)),
          h('button', { type: 'button', className: c.btnSecondary, 'aria-label': narrow ? t('stem.singing.vs_lib_back', 'All songs') : undefined, onClick: function () { stopAll(); if (full) exitFull(); props.onBack(); } }, narrow ? '←' : '← ' + t('stem.singing.vs_lib_back', 'All songs'))),
        h('div', { className: 'flex flex-wrap items-center ' + (narrow ? 'gap-1.5' : 'gap-2') },
          h('button', { type: 'button', className: c.btnPrimary + (narrow ? ' !px-3' : ''), disabled: !ready, onClick: singAlong }, mode === 'sing' ? t('stem.singing.vs_stop', 'Stop') : (narrow ? '' : '🎤 ') + t('stem.singing.vs_lib_sing_along', 'Sing along')),
          h('button', { type: 'button', className: c.btnSecondary + (narrow ? ' !px-2.5' : ''), disabled: !ready, onClick: listen }, mode === 'hear' ? t('stem.singing.vs_stop', 'Stop') : '▶ ' + t('stem.singing.vs_lib_listen', 'Listen')),
          h('button', { type: 'button', className: c.btnSecondary + (narrow ? ' !px-3' : ''), disabled: !ready, 'aria-label': narrow ? t('stem.singing.vs_lib_restart', 'Start over') : undefined, onClick: restart }, narrow ? '⏮' : '⏮ ' + t('stem.singing.vs_lib_restart', 'Start over')),
          narrow && !slim && h('button', { type: 'button', className: c.btnSecondary + ' !px-3', 'aria-label': t('stem.singing.vs_lib_more_tools', 'More'), 'aria-expanded': more ? 'true' : 'false', onClick: function () { setMore(!more); } }, '⋯'),
          showMore && h('button', { type: 'button', className: c.btnSecondary, disabled: !ready, onClick: function () { stopAll(); playerRef.current.playStartingNote(); } }, t('stem.singing.vs_lib_start_note', 'Starting note')),
          showMore && h('button', { type: 'button', className: c.btnSecondary, disabled: !ready, 'aria-pressed': findOpen ? 'true' : 'false', 'aria-controls': 'vs-find-note',
            onClick: function () { var fn = findRef.current; if (!fn) return; if (fn.isOpen) { fn.close(); setFindOpen(false); } else { fn.open(); setFindOpen(true); } } }, '🎹 ' + t('stem.singing.vs_lib_find_note', 'Find a note')),
          showMore && h('button', { type: 'button', className: c.btnSecondary, disabled: !ready, onClick: function () { if (full) exitFull(); else { setFull(true); } } }, full ? t('stem.singing.vs_lib_exit_full', 'Exit full screen') : '⛶ ' + t('stem.singing.vs_lib_full', 'Full screen')),
          showMore && h('label', { className: lab }, t('stem.singing.vs_lib_view', 'View'),
            h('select', { className: selCls, value: view, disabled: !ready, onChange: function (e) { var v = e.target.value; if (v === 'all') exitFull(); else { setView(v); setFull(true); } } },
              viewOpts.map(function (o) { return h('option', { key: o[0], value: o[0] }, o[1]); })))),
        h('div', { ref: findEl, id: 'vs-find-note', className: 'vs-mp', hidden: true },
          h('style', null, VS_FINDNOTE_CSS),
          h('div', { className: 'mp-head' },
            h('p', { className: 'mp-now', 'data-mp-now': '', 'aria-live': 'polite' }, t('stem.singing.vs_fn_press', 'Press a key to hear it.')),
            h('p', { className: 'mp-legend' },
              h('span', null, h('i', { className: 'mp-chip mp-chip-start', 'aria-hidden': 'true' }), t('stem.singing.vs_fn_start', 'Starting note')),
              h('span', null, h('i', { className: 'mp-chip mp-chip-used', 'aria-hidden': 'true' }), t('stem.singing.vs_fn_used', 'Notes in the song')),
              h('span', null, h('i', { className: 'mp-chip mp-chip-now', 'aria-hidden': 'true' }), t('stem.singing.vs_fn_now', 'The melody now'))),
            h('button', { type: 'button', className: 'mp-close', 'aria-label': t('stem.singing.vs_fn_close', 'Close the keyboard'), onClick: function () { if (findRef.current) findRef.current.close(); setFindOpen(false); } }, '×')),
          h('div', { className: 'mp-scroll', 'data-mp-scroll': '' },
            h('div', { className: 'mp-keys', 'data-mp-keys': '', role: 'group', 'aria-label': t('stem.singing.vs_fn_keys', 'Keyboard to find a note: arrow keys move, Enter plays') }))),
        ps && h('div', { className: 'flex items-center gap-2' },
          h('button', { type: 'button', className: iconBtn, disabled: !ready || ps.performed <= 0, 'aria-label': t('stem.singing.vs_lib_prev_measure', 'Previous measure'), onClick: function () { step(-1); } }, '‹'),
          h('input', { type: 'range', min: 0, max: Math.max(0, (ps.performedCount || 1) - 1), step: 1, value: ps.performed || 0, disabled: !ready, className: 'flex-1 accent-rose-600', 'aria-label': t('stem.singing.vs_lib_measure_slider', 'Measure'), 'aria-valuetext': whereText,
            onChange: function (e) { stopAll(); playerRef.current.seekToPerformed(Number(e.target.value)); } }),
          h('button', { type: 'button', className: iconBtn, disabled: !ready || ps.performed >= (ps.performedCount || 1) - 1, 'aria-label': t('stem.singing.vs_lib_next_measure', 'Next measure'), onClick: function () { step(1); } }, '›')),
        ps && h('p', { className: c.subTextClass + ' m-0 text-xs', role: 'status' }, whereText + (info && info.bpm ? ' · ' + vsFmt(t('stem.singing.vs_lib_bpm', '{n} beats per minute'), { n: Math.round(info.bpm * speedNow / 100) }) : '') + (loopText ? ' · ' + loopText : '')),
        ps && ps.loop && !ps.echo && h('div', null, h('button', { type: 'button', className: c.btnSecondary + ' !py-1 text-xs', onClick: function () { playerRef.current.setLoop(null); } }, t('stem.singing.vs_lib_clear_loop', 'Stop looping'))),
        ps && ps.echo && h('div', { className: 'flex flex-wrap items-center gap-2 rounded-lg px-3 py-1.5 ' + (dark ? 'bg-amber-900/40 text-amber-100' : 'bg-amber-100 text-amber-900'), 'data-echo-bar': '' },
          h('span', { role: 'status', className: 'text-sm font-bold' }, vsFmt(t('stem.singing.vs_echo_where', 'Phrase {i} of {n}'), { i: ps.echo.phrase + 1, n: ps.echo.phrases }) + ' · ' + (ps.echo.turn ? t('stem.singing.vs_echo_turn', 'Your turn') : t('stem.singing.vs_echo_listen', 'Listen'))),
          h('button', { type: 'button', className: c.btnSecondary + ' !py-1 text-xs', onClick: function () { var q = playerRef.current; if (q) q.setEcho(phrasesRef.current, { from: ps.echo.phrase }); } }, t('stem.singing.vs_echo_again', 'Same phrase again')),
          h('button', { type: 'button', className: c.btnSecondary + ' !py-1 text-xs', onClick: stopAll }, t('stem.singing.vs_echo_stop', 'Stop echo'))),
        h('details', { style: slim ? { display: 'none' } : undefined, className: 'rounded-lg border px-3 py-2 ' + (dark ? 'border-slate-600' : 'border-slate-300') },
          h('summary', { className: 'cursor-pointer text-sm font-bold ' + (dark ? 'text-slate-100' : 'text-slate-800') },
            t('stem.singing.vs_lib_settings', 'Practice settings'), !narrow && h('span', { className: 'font-normal ml-2 ' + (dark ? 'text-slate-300' : 'text-slate-600') }, t('stem.singing.vs_lib_settings_hint', 'speed, part, sound, click, words'))),
          h('div', { className: 'space-y-3 pt-3' },
            h('div', { className: 'flex flex-wrap items-center gap-x-4 gap-y-2' },
              h('label', { className: lab }, vsFmt(t('stem.singing.vs_speed', 'Speed {n}%'), { n: speedNow }),
                h('input', { type: 'range', min: 50, max: 130, step: 5, value: speedNow, className: 'accent-rose-600', 'data-speed': '',
                  onChange: function (e) { var v = Number(e.target.value); stopAll(); set({ speed: v }); if (playerRef.current) playerRef.current.setTempo(v / 100); } })),
              info && info.voiceParts && info.voiceParts.length > 1 && h('label', { className: lab }, t('stem.singing.vs_lib_part', 'My part'),
                h('select', { className: selCls, value: (ps && ps.myPart) || info.myPart || '', onChange: function (e) { changePart(e.target.value); } },
                  info.voiceParts.map(function (v) { return h('option', { key: v.key, value: v.key }, v.name); }))),
              h('label', { className: lab }, t('stem.singing.vs_lib_sound', 'Sound'),
                h('select', { className: selCls, value: prefs.sound || 'piano', onChange: function (e) { var v = e.target.value; set({ sound: v }); if (playerRef.current) playerRef.current.setSound(v); } },
                  Object.keys(VS.SOUNDS).map(function (k) { return h('option', { key: k, value: k }, VS.SOUNDS[k]); })))),
            h('div', { className: 'flex flex-wrap items-center gap-x-4 gap-y-2' },
              chk(t('stem.singing.vs_lib_guide', 'Hear the melody'), 'guide', prefs.guide !== false, function (v) { stopAll(); playerRef.current.setPart('voice', v); }),
              chk(t('stem.singing.vs_lib_piano', 'Piano'), 'piano', prefs.piano !== false, function (v) { stopAll(); playerRef.current.setPart('piano', v); }),
              chk(t('stem.singing.vs_lib_count_in', 'Count-in'), 'countIn', prefs.countIn !== false, null),
              chk(t('stem.singing.vs_lib_click', 'Click'), 'click', !!prefs.click, function (v) { playerRef.current.setClick(v); }),
              chk(t('stem.singing.vs_lib_scope', 'Pitch scope on the music'), 'scope', prefs.scope !== false, null),
              chk(t('stem.singing.vs_lib_words', 'Words'), 'words', prefs.words !== false, null)),
            h('div', { className: 'flex flex-wrap items-center gap-x-4 gap-y-2' },
              h('span', { className: lab }, t('stem.singing.vs_lib_loop_measures', 'Loop measures'),
                h('input', { type: 'number', min: 1, max: ps ? ps.measures : 1, value: loopIn.a, className: selCls + ' w-16', 'aria-label': t('stem.singing.vs_lib_loop_from', 'Loop from measure'), onChange: function (e) { setLoopIn({ a: e.target.value, b: loopIn.b }); } }),
                t('stem.singing.vs_lib_loop_to', 'to'),
                h('input', { type: 'number', min: 1, max: ps ? ps.measures : 1, value: loopIn.b, placeholder: ps ? String(ps.measures) : '', className: selCls + ' w-16', 'aria-label': t('stem.singing.vs_lib_loop_until', 'Loop to measure'), onChange: function (e) { setLoopIn({ a: loopIn.a, b: e.target.value }); } })),
              h('button', { type: 'button', className: c.btnSecondary + ' !py-1 text-xs', disabled: !ready || !ps, onClick: function () {
                var last = ps.measures;
                var a = Math.max(1, Math.min(last, parseInt(loopIn.a, 10) || 1));
                var b = Math.max(a, Math.min(last, parseInt(loopIn.b, 10) || last));
                stopAll();
                playerRef.current.setLoop(a - 1, b - 1);
              } }, t('stem.singing.vs_lib_loop_go', 'Loop these measures')),
              h('label', { className: lab }, t('stem.singing.vs_lib_speed_up', 'Each time round the loop'),
                h('select', { className: selCls, value: String(prefs.speedUp || 0), disabled: !ready, onChange: function (e) { var v = Number(e.target.value); set({ speedUp: v }); if (playerRef.current) playerRef.current.setSpeedUp(v); } },
                  h('option', { value: '0' }, t('stem.singing.vs_lib_su_same', 'the same speed')), h('option', { value: '0.05' }, t('stem.singing.vs_lib_su_5', '5% faster')), h('option', { value: '0.1' }, t('stem.singing.vs_lib_su_10', '10% faster'))))),
            !props.own && h('div', { className: 'flex flex-wrap items-center gap-2' },
              h('button', { type: 'button', className: c.btnSecondary + ' !py-1 text-xs', disabled: !ready, onClick: copyLink }, t('stem.singing.vs_lib_copy_link', 'Copy a link to this practice setup')),
              link && h('input', { type: 'text', readOnly: true, value: link, 'aria-label': t('stem.singing.vs_lib_link_label', 'Link to this practice setup'), className: selCls + ' flex-1', style: { minWidth: '12rem' }, 'data-share-link': '', onFocus: function (e) { e.target.select(); } })),
            h('div', { className: 'flex flex-wrap items-center gap-x-4 gap-y-2' },
              chk(t('stem.singing.vs_lib_echo', 'Echo practice: hear a phrase, then sing it back'), 'echo', !!prefs.echo, function (v) { stopAll(); }),
              chk(t('stem.singing.vs_lib_say', 'Say how I am doing while I sing (spoken, for screen readers)'), 'sayLive', !!prefs.sayLive, null),
              VS.canRecordTakes() && chk(t('stem.singing.vs_lib_take', 'Record my singing, to hear it back with the piano'), 'take', !!prefs.take, null))))),
      setupOn && h('p', { className: c.subTextClass + ' m-0 flex flex-wrap items-center gap-2', role: 'status', 'data-setup-note': '' }, '🔗 ' + t('stem.singing.vs_lib_setup_note', 'Set up from a shared link: the key, octave, speed and loop are the sender’s.'),
        h('button', { type: 'button', className: c.btnSecondary + ' !py-1 text-xs', onClick: backToUsual }, t('stem.singing.vs_lib_setup_back', 'Back to my usual settings'))),
      // Key and octave: where this song sits in your voice. Always in view, because it decides whether the song is comfortable.
      h('div', { className: 'flex flex-wrap items-center gap-x-4 gap-y-2' },
        h('label', { className: lab }, t('stem.singing.vs_lib_key', 'Key'),
          h('select', { className: selCls, value: String(shift), disabled: !ready, onChange: function (e) { changeKey(Number(e.target.value)); } },
            [-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6].map(function (n) { return h('option', { key: n, value: String(n) }, n === 0 ? t('stem.singing.vs_lib_key_written', 'As written') : (n > 0 ? '+' : '') + n); }))),
        h('span', { role: 'group', 'aria-label': t('stem.singing.vs_lib_octave', 'Octave'), className: 'inline-flex rounded-full overflow-hidden border ' + (dark ? 'border-slate-500' : 'border-rose-300') },
          octBtn(-1, t('stem.singing.vs_lib_oct_lower', 'Octave lower')), octBtn(0, t('stem.singing.vs_lib_oct_written', 'As written')), octBtn(1, t('stem.singing.vs_lib_oct_higher', 'Octave higher'))),
        h('button', { type: 'button', className: c.btnSecondary + ' !px-2 !py-1 text-xs', disabled: !ready || atFit, onClick: function () { stopAll(); applyFit(playerRef.current); resetScore(); } }, t('stem.singing.vs_lib_fit_me', 'Fit to my voice'))),
      h('p', { className: c.subTextClass + ' m-0', role: 'status' },
        vsFmt(t('stem.singing.vs_lib_your_notes', 'Your notes: {lo}–{hi}'), { lo: VS.noteLabel(sungLo), hi: VS.noteLabel(sungHi) }) + ' · ' + vsFmt(t('stem.singing.vs_lib_comfort', 'comfortable range {lo}–{hi}'), { lo: VS.noteLabel(p.voice.low), hi: VS.noteLabel(p.voice.high) }) +
        (inRange ? ' ✓' : '')),
      p.voice.fit && best.changed && atFit && h('p', { className: c.subTextClass + ' m-0' }, '🎯 ' + vsFmt(t('stem.singing.vs_lib_fitted', 'Fitted to your voice: {how}. Change Key or Octave any time.'), { how: [best.key ? vsFmt(best.key > 0 ? t('stem.singing.vs_lib_fit_up', 'key up {n}') : t('stem.singing.vs_lib_fit_down', 'key down {n}'), { n: Math.abs(best.key) }) : '', best.octave ? (best.octave < 0 ? t('stem.singing.vs_lib_fit_oct_down', 'an octave lower') : t('stem.singing.vs_lib_fit_oct_up', 'an octave higher')) : ''].filter(Boolean).join(', ') })),
      !inRange && h('p', { className: c.subTextClass + ' m-0' }, atFit && p.voice.fit
        ? t('stem.singing.vs_lib_wider', 'This song is wider than your comfortable range, so a few notes will be a stretch. The green zone on the note lane shows where you are comfortable.')
        : t('stem.singing.vs_lib_out_of_range', 'Some notes are outside your comfortable range. Press “Fit to my voice”, or change Key or Octave.')),
      err && h('p', { role: 'alert', className: errCls }, err),
      load === 'loading' && h('p', { className: c.subTextClass + ' m-0', role: 'status' }, t('stem.singing.vs_loading_music', 'Loading the music display…')),
      (show('lane') || show('feedback')) && h('div', { className: 'flex flex-wrap items-center gap-x-4 gap-y-2' },
        chk(t('stem.singing.vs_lib_lane', 'Note lane'), 'lane', prefs.lane !== false, function () { if (laneRef.current) laneRef.current.wake(); }),
        chk(t('stem.singing.vs_lib_visuals', 'Visuals'), 'visuals', prefs.visuals === true, function () { setVisNote(false); }),
        prefs.visuals === true && h('label', { className: lab }, t('stem.singing.vs_scene', 'Scene'),
          h('select', { className: selCls, value: prefs.scene || 'aurora', onChange: function (e) { set({ scene: e.target.value }); } },
            scenes.map(function (o) { return h('option', { key: o[0], value: o[0] }, o[1]); }))),
        prefs.visuals === true && h('label', { className: lab }, t('stem.singing.vs_look', 'Look'),
          h('select', { className: selCls, value: prefs.look || (p.isContrast ? 'contrast' : 'opera'), onChange: function (e) { set({ look: e.target.value }); } },
            looks.map(function (o) { return h('option', { key: o[0], value: o[0] }, o[1]); })))),
      visNote && h('p', { className: c.subTextClass + ' m-0', role: 'status', 'data-visuals-off': '' }, t('stem.singing.vs_lib_visuals_off', 'The visuals were turned off because this device is struggling to keep up. Your pitch feedback is unaffected. Turn Visuals back on any time.')),
      h('div', { style: { display: prefs.lane !== false && show('lane') && load !== 'error' ? 'block' : 'none' } },
        h('canvas', { ref: laneEl, 'aria-hidden': 'true', style: { width: '100%', height: view === 'lane' ? 'calc(100vh - 240px)' : 230, display: 'block', borderRadius: 12, background: '#1b1014', touchAction: 'pan-y' } })),
      h('div', { style: { display: prefs.visuals === true && show('feedback') && load !== 'error' ? 'block' : 'none' } },
        h('canvas', { ref: visEl, 'aria-hidden': 'true', style: { width: '100%', height: view === 'feedback' ? 'calc(100vh - 300px)' : 'clamp(220px, 34vh, 360px)', display: 'block', borderRadius: 12, background: '#120a0d' } })),
      show('feedback') && ready && h(VsRangeReadout, { React: React, t: t, dark: dark, voice: p.voice, lo: sungLo, hi: sungHi, bus: busRef.current, singing: mode === 'sing', bands: mode === 'sing' }),
      show('feedback') && live && (live.sung || live.missed) ? h('div', { className: 'flex flex-wrap items-baseline gap-x-3 gap-y-1' },
        h('span', { className: c.headingClass + ' text-lg' }, live.accuracy === null ? '–' : live.accuracy + '%'),
        h('span', { className: c.subTextClass }, vsFmt(t('stem.singing.vs_lib_live', 'on pitch · {n} notes sung: {tune} spot on, {near} close, {off} a bit off, {wrong} wrong, {missed} not sung'), { n: live.sung, tune: live.tune, near: live.near, off: live.off, wrong: live.wrong, missed: live.missed }))) : null,
      show('music') && words && h('p', { className: 'text-base m-0 ' + (dark ? 'text-slate-100' : 'text-slate-800'), 'aria-hidden': 'true' },
        words.verses > 1 && h('span', { className: 'text-xs font-bold mr-2 ' + (dark ? 'text-slate-400' : 'text-slate-500') }, vsFmt(t('stem.singing.vs_lib_verse', 'Verse {v} of {n}'), { v: words.verse, n: words.verses })),
        words.printed
          ? h('span', { className: 'font-semibold' }, words.lines[words.line])
          : words.words.map(function (w, i) {
            return h('span', { key: i, className: w.state === 'now' ? 'font-bold ' + (dark ? 'text-rose-300' : 'text-rose-700') : (w.state === 'past' ? (dark ? 'text-slate-400' : 'text-slate-500') : ''), style: { marginRight: /[-–]$/.test(w.text) ? 0 : '0.3em' } }, w.text.replace(/[-–]+$/, ''));
          })),
      // The music scrolls inside its own box while it plays (setFollow), so the buttons above stay in view; the box is
      // a focusable region so the keyboard can scroll it.
      h('div', { ref: boxEl, tabIndex: show('music') ? 0 : -1, 'aria-hidden': show('music') ? undefined : 'true', role: 'region', 'aria-label': t('stem.singing.vs_lib_score_region', 'Sheet music (scrolls as the song plays)'),
        // Hidden views keep the score's width (a zero-width OSMD would redraw badly) and only collapse its height.
        className: 'rounded-xl border', style: show('music') ? { background: '#fff', borderColor: '#cbd5e1', maxHeight: full ? 'none' : '60vh', overflow: 'auto' } : { background: '#fff', borderColor: '#cbd5e1', height: 0, maxHeight: 0, overflow: 'hidden', borderWidth: 0 } },
        h('div', { ref: scoreEl, role: 'img', onClick: onScoreClick, style: { minHeight: 140, cursor: ready ? 'pointer' : 'default' },
          'aria-label': vsFmt(t('stem.singing.vs_lib_score_label', 'Sheet music for {title} by {composer}'), { title: song.title, composer: props.composer }) })),
      result && h('div', { className: c.cardClass + ' space-y-2', role: 'status' },
        h('p', { className: c.headingClass + ' text-base m-0' }, vsFmt(t('stem.singing.vs_lib_result', 'Pitch accuracy {pct}% · {n} notes sung'), { pct: result.s.accuracy, n: result.s.sung })),
        h('ul', { className: 'flex flex-wrap gap-x-4 gap-y-1 text-xs m-0 p-0 list-none' },
          [['tune', t('stem.singing.vs_g_tune', 'In tune'), result.s.tune], ['near', t('stem.singing.vs_g_near', 'Right note, a little off'), result.s.near + result.s.off], ['wrong', t('stem.singing.vs_g_wrong', 'Wrong note'), result.s.wrong], ['missed', t('stem.singing.vs_g_missed', 'Not heard'), result.s.missed]].map(function (g) {
            return h('li', { key: g[0], className: 'inline-flex items-center gap-1.5 ' + (dark ? 'text-slate-200' : 'text-slate-700') },
              h('span', { 'aria-hidden': 'true', className: 'inline-block w-3 h-3 rounded-full', style: { background: VS_LANE_LEVELS[g[0]] } }), g[1] + ': ' + g[2]);
          })),
        result.isBest && h('p', { className: 'text-sm font-bold m-0 ' + (dark ? 'text-emerald-300' : 'text-emerald-700') },
          result.prev ? vsFmt(t('stem.singing.vs_lib_new_best', 'New best! Your last best was {pct}%.'), { pct: result.prev.best }) : t('stem.singing.vs_lib_first_best', 'First score kept on this device. Beat it next time!')),
        !result.counts && h('p', { className: c.subTextClass + ' m-0' }, t('stem.singing.vs_lib_too_short', 'Sing at least a quarter of the song for a score to keep.')),
        spots.length > 0 && h('div', { className: 'space-y-1' },
          h('p', { className: c.subTextClass + ' m-0 font-bold' }, t('stem.singing.vs_lib_trouble', 'Practise these next:')),
          h('div', { className: 'flex flex-wrap gap-2' }, spots.map(function (sp) {
            var where = sp.from === sp.to ? vsFmt(t('stem.singing.vs_lib_m_one', 'Measure {a}'), { a: sp.from + 1 }) : vsFmt(t('stem.singing.vs_lib_m_many', 'Measures {a}–{b}'), { a: sp.from + 1, b: sp.to + 1 });
            return h('button', { key: sp.from + '-' + sp.to, type: 'button', className: c.btnSecondary,
              'aria-label': vsFmt(t('stem.singing.vs_lib_loop_aria', 'Loop {where}, {pct}% pitch accuracy there'), { where: where, pct: sp.pct }),
              onClick: function () { stopAll(); playerRef.current.setLoop(sp.from, sp.to); } }, where + ' · ' + sp.pct + '%');
          })))),
      take && h('div', { className: c.cardClass + ' space-y-2', 'data-take': '' },
        h('p', { className: c.subTextClass + ' m-0', role: 'status' }, vsFmt(t('stem.singing.vs_take_info', 'Your take: {dur} from measure {m}{speed}{key}.'), { dur: vsClock(take.dur), m: take.from, speed: take.speed !== 100 ? ' · ' + take.speed + '%' : '', key: take.key ? ' · ' + vsFmt(take.key > 0 ? t('stem.singing.vs_lib_fit_up', 'key up {n}') : t('stem.singing.vs_lib_fit_down', 'key down {n}'), { n: Math.abs(take.key) }) : '' })),
        h('div', { className: 'flex flex-wrap items-center gap-2' },
          h('button', { type: 'button', className: c.btnPrimary, onClick: function () { if (mode === 'hear' && takeRef.current.hearing) stopAll(); else hearTake(); } }, mode === 'hear' && takeRef.current.hearing ? t('stem.singing.vs_stop', 'Stop') : '▶ ' + t('stem.singing.vs_take_hear', 'Hear my take with the piano')),
          h('button', { type: 'button', className: c.btnSecondary + ' !py-1 text-xs', onClick: function () { nudgeTake(-1); } }, t('stem.singing.vs_take_earlier', 'My voice earlier')),
          h('span', { className: c.subTextClass + ' text-xs tabular-nums', 'aria-live': 'polite' }, ((Number(prefs.takeShift) || 0) > 0 ? '+' : '') + (Number(prefs.takeShift) || 0) + ' ms'),
          h('button', { type: 'button', className: c.btnSecondary + ' !py-1 text-xs', onClick: function () { nudgeTake(1); } }, t('stem.singing.vs_take_later', 'My voice later')),
          h('a', { href: take.url, download: song.title + ' - my take.wav', className: c.btnSecondary + ' !py-1 text-xs' }, t('stem.singing.vs_take_save', 'Save (WAV)')),
          h('button', { type: 'button', className: c.btnSecondary + ' !py-1 text-xs', onClick: dropTake }, t('stem.singing.vs_take_delete', 'Delete'))),
        h('p', { className: c.subTextClass + ' m-0 text-xs' }, t('stem.singing.vs_take_note', 'The recording stays in this page only, and is gone when you leave unless you save it. If your voice sounds early or late against the piano, nudge it.'))),
      h('p', { className: c.subTextClass }, t('stem.singing.vs_lib_help', 'Sing along: the piano plays, notes scroll by, and each note is checked as it passes. Singing in another octave still counts. Click a measure in the music to jump there.')),
      props.own && props.own.note && h('p', { className: c.subTextClass + ' text-xs' }, props.own.note),
      h('p', { className: c.subTextClass + ' text-xs' }, credit));
  }

  // ═══════════════════════════════════════════
  // My voice: ONE voice profile for every activity in the lab. Pick a voice type (or measure your range in Vocal Range and
  // use that) and Sight Reading, Intervals, Warm-ups and the Song Library all ask for pitches inside your comfortable range.
  // The profile comes from VS.makeProfile (p.voice); p.setVoice(patch) saves a change; p.goTo(tab) switches tabs.
  // ═══════════════════════════════════════════

  function VsVoiceBar(p) {
    var React = p.React;
    var h = React.createElement;
    var t = p.t;
    var c = p.classes;
    var v = p.voice;
    var dark = p.isDark || p.isContrast;
    var labels = vsVoiceLabels(t);
    // The room: one choice for the whole lab (like the voice). A running microphone follows a change at once (the analyzer listens).
    var roomS = React.useState(VS.loadRoom()); var room = roomS[0]; var setRoom = roomS[1];
    React.useEffect(function () {
      function sync(e) { setRoom((e && e.detail) || VS.loadRoom()); }
      window.addEventListener('microom:change', sync);
      return function () { window.removeEventListener('microom:change', sync); };
    }, []);
    var roomLabels = { auto: t('stem.singing.vs_room_auto', 'Automatic'), quiet: t('stem.singing.vs_room_quiet', 'Quiet room (very soft singing)'), noisy: t('stem.singing.vs_room_noisy', 'Noisy room') };
    var selCls = 'px-2 py-1 rounded-lg text-xs font-semibold border max-w-full min-w-0 box-border ' + (dark ? 'bg-slate-800 border-slate-500 text-slate-100' : 'bg-white border-slate-400 text-slate-800');
    var lab = 'inline-flex flex-wrap items-center gap-1.5 max-w-full min-w-0 text-xs font-bold ' + (dark ? 'text-slate-200' : 'text-slate-700');
    var note = function (m) { return VS.noteLabel(m); };
    var m = v.measured;
    var suggested = m ? VS.suggestVoiceType(m.low, m.high) : null;
    // A thin keyboard-length strip: where this voice's comfortable range (and, paler, the stretch range) sits from C2 to E6.
    var SC_LO = 36;
    var SC_HI = 88;
    var pct = function (x) { return Math.max(0, Math.min(100, ((x - SC_LO) / (SC_HI - SC_LO)) * 100)); };
    var strip = h('div', { 'aria-hidden': 'true', className: 'relative rounded-full overflow-hidden', style: { width: 168, height: 10, background: dark ? '#334155' : '#e2e8f0' } },
      h('div', { style: { position: 'absolute', top: 0, bottom: 0, left: pct(v.stretchLow) + '%', width: (pct(v.stretchHigh) - pct(v.stretchLow)) + '%', background: dark ? '#9f1239' : '#fda4af', opacity: 0.55 } }),
      h('div', { style: { position: 'absolute', top: 0, bottom: 0, left: pct(v.low) + '%', width: (pct(v.high) - pct(v.low)) + '%', background: dark ? '#fb7185' : '#be123c' } }));
    var btn = c.btnSecondary + ' !px-2 !py-1 text-xs';
    return h('div', { role: 'group', 'aria-label': t('stem.singing.vs_myvoice', 'My voice'),
      className: 'mt-2 rounded-xl border px-3 py-2 flex flex-wrap items-center gap-x-4 gap-y-2 ' + (dark ? 'bg-slate-900 border-slate-600' : 'bg-rose-50 border-rose-200') },
      h('span', { className: c.headingClass + ' text-sm m-0' }, '🎤 ' + t('stem.singing.vs_myvoice', 'My voice')),
      h('label', { className: lab }, t('stem.singing.vs_voice_type', 'Voice'),
        h('select', { className: selCls, value: v.type, onChange: function (e) { p.setVoice({ type: e.target.value, source: 'type' }); } },
          Object.keys(VS.VOICE_TYPES).map(function (k) { return h('option', { key: k, value: k }, labels[k]); }))),
      h('span', { className: 'inline-flex items-center gap-2 text-xs ' + (dark ? 'text-slate-200' : 'text-slate-700') },
        strip,
        h('span', { className: 'font-bold tabular-nums' }, note(v.low) + '–' + note(v.high)),
        h('span', null, v.source === 'measured' ? t('stem.singing.vs_range_measured', 'your measured range') : t('stem.singing.vs_range_typical', 'typical for this voice'))),
      m && v.source !== 'measured' && h('button', { type: 'button', className: btn, onClick: function () { p.setVoice({ source: 'measured' }); } },
        vsFmt(t('stem.singing.vs_use_measured', 'Use my measured range ({lo}–{hi})'), { lo: note(m.low), hi: note(m.high) })),
      m && v.source === 'measured' && h('button', { type: 'button', className: btn, onClick: function () { p.setVoice({ source: 'type' }); } }, t('stem.singing.vs_use_typical', 'Use the typical range')),
      m && suggested && suggested !== v.type && h('button', { type: 'button', className: btn, onClick: function () { p.setVoice({ type: suggested, source: 'measured' }); } },
        vsFmt(t('stem.singing.vs_set_suggested', 'Set voice to {type} (matches your range)'), { type: labels[suggested] })),
      !m && h('button', { type: 'button', className: btn, onClick: function () { p.goTo('range'); } }, t('stem.singing.vs_find_range', 'Find my range')),
      h('label', { className: lab },
        h('input', { type: 'checkbox', className: 'w-4 h-4 accent-rose-600', checked: !!v.fit, onChange: function (e) { p.setVoice({ fit: e.target.checked }); } }),
        t('stem.singing.vs_fit_all', 'Fit songs and exercises to my voice')),
      h('label', { className: lab, title: t('stem.singing.vs_room_hint', 'How much background noise there is where you sing') }, t('stem.singing.vs_room', 'Room'),
        h('select', { className: selCls, value: room, onChange: function (e) { VS.saveRoom(e.target.value); setRoom(e.target.value); } },
          Object.keys(VS.ROOMS).map(function (k) { return h('option', { key: k, value: k }, roomLabels[k] || VS.ROOMS[k].label); }))));
  }

  var SING_CHAIN_STUDY_CFG = {
    attr: 'data-singing-3d', rot: { x: 24, y: -16 }, fov: 33, fitSlack: 1.2,
    lights: function (T, sc) { window.StemLab.studyLights(T, sc, 0.78); },
    build: function (T, S, m) {
      var hc = !!m.hc;
      var activeIdx = Number(m.stage) || 0;
      var shade = window.StemLab.studyBackdrop(T, S, hc ? 0 : 0x160718, hc ? 0 : 0x33102d);
      shade(0, -0.5, 0, 6.2, 4.0, 0.5);
      var mkLbl = window.StemLab.makeStudyLabel;
      var deck = new T.Mesh(new T.BoxGeometry(5.2, 0.12, 2.0), new T.MeshStandardMaterial({ color: hc ? 0x000000 : 0x1b0b1d, roughness: 0.84 }));
      deck.position.set(0, -0.06, 0); S.model.add(deck);
      var stages = [
        { x: -1.80, lbl: '1 Breath', sub: 'Airflow' },
        { x: -0.60, lbl: '2 Pitch f0', sub: 'Hz · Cents' },
        { x: 0.60, lbl: '3 Formants', sub: 'Tone · Ring' },
        { x: 1.80, lbl: '4 Phrasing', sub: 'Vibrato' }
      ];
      var railCol = hc ? 0xffff00 : 0xfda4af;
      var rail = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 3.8, 10), new T.MeshStandardMaterial({ color: railCol, emissive: railCol, emissiveIntensity: 0.25 }));
      rail.rotation.z = Math.PI / 2; rail.position.set(0, 0.52, 0); S.model.add(rail);
      stages.forEach(function (st, i) {
        var on = i === activeIdx;
        var col = on ? (hc ? 0x00ff66 : 0xf43f5e) : (hc ? 0x00ffff : 0x9f1239);
        var hex = on ? (hc ? '#00ff66' : '#fecdd3') : (hc ? '#00ffff' : '#fda4af');
        var ped = new T.Mesh(new T.CylinderGeometry(0.36, 0.42, 0.28, 16), new T.MeshStandardMaterial({ color: hc ? 0x0a0a0a : 0x2d1128, roughness: 0.6 }));
        ped.position.set(st.x, 0.14, 0); S.model.add(ped);
        if (i === 0) {
          var cyl = new T.Mesh(new T.CylinderGeometry(0.18, 0.18, 0.56, 16), new T.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: on ? 0.45 : 0.2, roughness: 0.42 }));
          cyl.position.set(st.x, 0.56, 0); S.model.add(cyl);
        } else if (i === 1) {
          var pts = [];
          for (var k = 0; k <= 14; k++) { var u = k / 14; pts.push(new T.Vector3(st.x - 0.34 + u * 0.68, 0.56 + Math.sin(u * Math.PI * 2) * 0.24, 0)); }
          S.model.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 24, 0.045, 8, false), new T.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: on ? 0.5 : 0.25 })));
        } else if (i === 2) {
          [0.24, 0.36].forEach(function (r) {
            var ring = new T.Mesh(new T.TorusGeometry(r, 0.032, 10, 24), new T.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: on ? 0.45 : 0.22 }));
            ring.position.set(st.x, 0.56, 0); S.model.add(ring);
          });
        } else {
          var vpts = [];
          for (var v = 0; v <= 18; v++) { var w = v / 18; vpts.push(new T.Vector3(st.x - 0.34 + w * 0.68, 0.42 + w * 0.26 + Math.sin(w * Math.PI * 5) * 0.07, 0)); }
          S.model.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(vpts), 28, 0.036, 8, false), new T.MeshStandardMaterial({ color: hc ? 0xffff00 : 0xfbbf24, emissive: hc ? 0xffff00 : 0xd97706, emissiveIntensity: on ? 0.52 : 0.28 })));
        }
        if (mkLbl) {
          S.model.add(mkLbl(T, st.lbl, { pos: [st.x, 1.12, 0], color: '#fff1f2', border: hex, height: 0.15, hc: hc }));
          S.model.add(mkLbl(T, st.sub, { pos: [st.x, 0.18, 0.72], color: '#fecdd3', border: hex, height: 0.12, hc: hc }));
        }
      });
      S.target.set(0, 0.56, 0.05);
      S.fitPts = [
        new T.Vector3(-2.55, -0.15, -0.95),
        new T.Vector3(2.55, -0.15, 1.05),
        new T.Vector3(-2.55, 1.40, 1.05),
        new T.Vector3(2.55, 1.40, -0.95)
      ];
    }
  };

  window.StemLab.registerTool('singing', {
    icon: '\uD83C\uDFA4',
    label: 'Singing Lab',
    desc: 'Pitch training, vocal range, vibrato analysis, interval singing & music theory',
    color: 'rose',
    category: 'art',
    themeMode: 'native',
    questHooks: [
      { id: 'find_range', label: 'Discover your vocal range', icon: '\uD83C\uDFBC',
        check: function(d) { return d.rangeLow && d.rangeHigh; },
        progress: function(d) { return (d.rangeLow && d.rangeHigh) ? '\u2713' : '\u2014'; } },
      { id: 'sing_5_intervals', label: 'Sing 5 intervals correctly', icon: '\uD83C\uDFB5',
        check: function(d) { return (d.intervalsCorrect || 0) >= 5; },
        progress: function(d) { return (d.intervalsCorrect || 0) + '/5'; } },
      { id: 'healthy_vibrato', label: 'Achieve healthy vibrato rating', icon: '\uD83C\uDF0A',
        check: function(d) { return d.achievedHealthyVibrato; },
        progress: function(d) { return d.achievedHealthyVibrato ? '\u2713' : '\u2014'; } }
    ],

    render: function(ctx) {
      try { __alloEnsureSingingW22A11yCss(); } catch (e) {}
      var __alloT = function (k, fb) { var v; try { v = (typeof ctx.t === "function") ? ctx.t(k, fb) : null; } catch (e) { v = null; } return (v == null) ? (fb != null ? fb : k) : v; };
      // Message templates with named placeholders. ctx.t takes no interpolation
      // arguments, so anything carrying a value is substituted here rather than
      // glued together with + — fragments cannot be reordered by a translator.
      /**
       * Language directive for AI prompts. The host keeps window.__alloTextLanguage
       * in step with the UI language, but callGemini does not consult it, so an
       * explanation came back in English for a student reading Spanish.
       */
      function aiLanguageSuffix() {
        var lang = (typeof window !== 'undefined' && window.__alloTextLanguage) || 'English';
        return (lang && lang !== 'English') ? ' Write the entire response in ' + lang + '.' : '';
      }
      var __alloFmt = function (k, fb, vars) {
        var out = __alloT(k, fb);
        if (!vars) return out;
        return __alloOneWord(String(out).replace(/\{(\w+)\}/g, function (whole, name) {
          return Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : whole;
        }));
      };
      var React = ctx.React;
      var h = React.createElement;
      var labToolData = ctx.toolData;
      var setLabToolData = ctx.setToolData;
      var setStemLabTool = ctx.setStemLabTool;
      var addToast = ctx.addToast;
      var t = ctx.t;
      var ArrowLeft = ctx.icons.ArrowLeft;
      var announceToSR = ctx.announceToSR;
      var awardStemXP = ctx.awardXP;
      var stemCelebrate = ctx.celebrate;
      var stemBeep = ctx.beep;
      var callGemini = (ctx.aiAvailable !== false && !_singIsAiBlocked(ctx.callGemini)) ? ctx.callGemini : null;
      var callTTS = ctx.callTTS;
      var gradeLevel = ctx.gradeLevel;
      var isDark = ctx.isDark;
      var reducedMotion = typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var isContrast = ctx.isContrast;
      var canvasNarrate = ctx.canvasNarrate;

      return (function() {
        var _rawSing = labToolData && labToolData.singing;
        var d = (_rawSing && typeof _rawSing === 'object' && !Array.isArray(_rawSing)) ? _rawSing : {};
        var isSingLocked = !!(ctx.locked || ctx.teacherLocked || ctx.isLocked);
        var upd = function(key, val) {
          var _k = {};
          _k[key] = val;
          setLabToolData(function(prev) {
            var base = (prev && typeof prev === 'object' && !Array.isArray(prev)) ? prev : {};
            var prevSing = (base.singing && typeof base.singing === 'object' && !Array.isArray(base.singing)) ? base.singing : {};
            return Object.assign({}, base, { singing: Object.assign({}, prevSing, _k) });
          });
        };
        var updAll = function(patch) {
          setLabToolData(function(prev) {
            var base = (prev && typeof prev === 'object' && !Array.isArray(prev)) ? prev : {};
            var prevSing = (base.singing && typeof base.singing === 'object' && !Array.isArray(base.singing)) ? base.singing : {};
            return Object.assign({}, base, { singing: Object.assign({}, prevSing, patch) });
          });
        };

        // Canvas narration
        if (typeof canvasNarrate === 'function') {
          canvasNarrate('singing', 'init', {
            first: 'Singing and Vocal Lab loaded. This tool helps you train your pitch, discover your vocal range, analyze vibrato, and practice singing intervals. Start by clicking the microphone button.',
            repeat: 'Singing Lab active.',
            terse: 'Singing Lab.'
          }, { debounce: 800 });
        }

        // ── Persisted state ──
        var _singInt = function(v) { return (typeof v === 'number' && isFinite(v) && v >= 0) ? Math.floor(v) : 0; };
        var rangeLow = (typeof d.rangeLow === 'number' && isFinite(d.rangeLow) && d.rangeLow >= 21 && d.rangeLow <= 108) ? Math.round(d.rangeLow) : null;
        var rangeHigh = (typeof d.rangeHigh === 'number' && isFinite(d.rangeHigh) && d.rangeHigh >= 21 && d.rangeHigh <= 108) ? Math.round(d.rangeHigh) : null;
        var rangeHistory = Array.isArray(d.rangeHistory) ? d.rangeHistory : [];
        var intervalsCorrect = _singInt(d.intervalsCorrect);
        var intervalScores = (d.intervalScores && typeof d.intervalScores === 'object' && !Array.isArray(d.intervalScores)) ? d.intervalScores : {};
        var achievedHealthyVibrato = !!d.achievedHealthyVibrato;
        var warmUpsCompleted = _singInt(d.warmUpsCompleted);
        var bestStreak = _singInt(d.bestStreak);

        // ── Tab state ──
        var TABS = [
          { id: 'pitch', label: t('stem.singing.pitch_detective', 'Pitch Detective'), icon: '\uD83C\uDFAF' },
          { id: 'mirror', label: t('stem.singing.vs_tab_mirror', 'Voice Mirror'), icon: '\u2728' },
          { id: 'library', label: t('stem.singing.vs_tab_library', 'Song Library'), icon: '🎶' },
          { id: 'range', label: t('stem.singing.vocal_range', 'Vocal Range'), icon: '\uD83C\uDFB9' },
          { id: 'vibrato', label: t('stem.singing.vibrato_lab', 'Vibrato Lab'), icon: '\uD83C\uDF0A' },
          { id: 'intervals', label: t('stem.singing.interval_singer', 'Interval Singer'), icon: '\uD83C\uDFB5' },
          { id: 'warmups', label: 'Warm-ups', icon: '\u2764\uFE0F' },
          { id: 'sightread', label: t('stem.singing.sight_reading', 'Sight Reading'), icon: '\uD83C\uDFBC' },
          { id: 'resoHunt', label: t('stem.singing.resonance_lab', 'Resonance Lab'), icon: '\uD83C\uDF99\uFE0F' }
        ];

        // A link can open this lab on a given tab: .../app/?tool=singing&tab=library lands on the Song Library. Only for a
        // link to this tool, and only a tab that exists; anything else starts on Pitch Detective, as before.
        var tabState = React.useState(function () {
          try {
            var q = new URLSearchParams(window.location.search || '');
            var linkTool = String(q.get('tool') || '').toLowerCase().replace(/[\s_-]+/g, '');
            var wantTab = String(q.get('tab') || '').toLowerCase();
            if (linkTool === 'singing' && wantTab) {
              for (var ti = 0; ti < TABS.length; ti++) if (String(TABS[ti].id).toLowerCase() === wantTab) return TABS[ti].id;
            }
          } catch (e) { /* no window or no query string: the usual first tab */ }
          return 'pitch';
        });
        var activeTab = tabState[0];
        var setActiveTab = tabState[1];

        // ── Audio engine refs ──
        var audioCtxRef = React.useRef(null);
        var analyserRef = React.useRef(null);
        var streamRef = React.useRef(null);
        var animFrameRef = React.useRef(null);
        var sourceRef = React.useRef(null);
        var tapNodeRef = React.useRef(null);
        var workletSamplesRef = React.useRef(null);
        var audioClockRef = React.useRef('analyser');
        var canvasRafRef = React.useRef(null);
        var holdGateActiveRef = React.useRef(false);

        // ── Recording state ──
        var recordingState = React.useState(false);
        var isRecording = recordingState[0];
        var setIsRecording = recordingState[1];

        var micErrorState = React.useState(null);
        var micError = micErrorState[0];
        var setMicError = micErrorState[1];

        // ── High-frequency pitch & vibrato ring-buffer refs (no 25 Hz React re-renders) ──
        var pitchHistoryRef = React.useRef(null);
        if (!pitchHistoryRef.current) pitchHistoryRef.current = createSingingRingBuffer(300);
        var vibratoHistoryRef = React.useRef(null);
        if (!vibratoHistoryRef.current) vibratoHistoryRef.current = createSingingRingBuffer(150);
        var latestPitchRef = React.useRef({ note: '--', octave: 0, cents: 0, midi: 0, freq: 0, noteStr: '--', concertStr: '--', enharmonicStr: '--', clarity: 0, ring: 0, centroid: 0 });
        var vibratoResultRef = React.useRef({ rate: 0, depth: 0, extentCents: 0, plusMinusCents: 0, peakToPeakCents: 0, sampleHz: 0, reliable: false, sampleCount: 0 });

        var currentNoteState = React.useState({ note: '--', octave: 0, cents: 0, midi: 0, freq: 0, concertStr: '--', enharmonicStr: '--' });
        var currentNote = currentNoteState[0];
        var setCurrentNote = currentNoteState[1];

        var spectralInfoState = React.useState({ ring: 0, ringPct: 0, centroid: 0, brightnessPct: 0, engine: 'nsdf-fft', clock: 'analyser' });
        var spectralInfo = spectralInfoState[0];
        var setSpectralInfo = spectralInfoState[1];

        // ── Canvas refs ──
        var pitchRollCanvasRef = React.useRef(null);
        var centsMeterCanvasRef = React.useRef(null);
        var vibratoCanvasRef = React.useRef(null);
        var rangeKeyboardCanvasRef = React.useRef(null);
        var intervalStaffCanvasRef = React.useRef(null);

        // ── Ref tone state ──
        var refTonePlayingState = React.useState(null);
        var refTonePlaying = refTonePlayingState[0];
        var setRefTonePlaying = refTonePlayingState[1];

        // ── Pitch match game state ──
        var pitchMatchState = React.useState('idle'); // 'idle' | 'playing' | 'matched'
        var pitchMatchMode = pitchMatchState[0];
        var setPitchMatchMode = pitchMatchState[1];

        var pitchMatchTargetState = React.useState(null);
        var pitchMatchTarget = pitchMatchTargetState[0];
        var setPitchMatchTarget = pitchMatchTargetState[1];

        var pitchMatchScoreState = React.useState(null);
        var pitchMatchScore = pitchMatchScoreState[0];
        var setPitchMatchScore = pitchMatchScoreState[1];

        var pitchMatchTimerRef = React.useRef(null);
        var pitchMatchStartRef = React.useRef(null);
        var pitchMatchLockedRef = React.useRef(0);

        // ── Vocal range finder state ──
        var rangeStepState = React.useState(0); // 0=idle, 1=finding low, 2=finding high, 3=done
        var rangeStep = rangeStepState[0];
        var setRangeStep = rangeStepState[1];

        var rangeLowTempState = React.useState(null);
        var rangeLowTemp = rangeLowTempState[0];
        var setRangeLowTemp = rangeLowTempState[1];

        var rangeHighTempState = React.useState(null);
        var rangeHighTemp = rangeHighTempState[0];
        var setRangeHighTemp = rangeHighTempState[1];

        var rangeStableCountRef = React.useRef(0);
        var rangeLastMidiRef = React.useRef(0);

        // ── Vibrato HUD state (throttled <= 4.5 Hz; live samples stay in vibratoHistoryRef) ──
        var vibratoResultState = React.useState({ rate: 0, depth: 0, extentCents: 0, plusMinusCents: 0, peakToPeakCents: 0, sampleHz: 0, reliable: false, sampleCount: 0 });
        var vibratoResult = vibratoResultState[0];
        var setVibratoResult = vibratoResultState[1];

        var vibratoExerciseState = React.useState(null);
        var vibratoExercise = vibratoExerciseState[0];
        var setVibratoExercise = vibratoExerciseState[1];

        // ── Interval singer state ──
        var intervalLevelState = React.useState(1);
        var intervalLevel = intervalLevelState[0];
        var setIntervalLevel = intervalLevelState[1];

        var intervalDirectionState = React.useState('up');
        var intervalDirection = intervalDirectionState[0];
        var setIntervalDirection = intervalDirectionState[1];

        var intervalActiveState = React.useState(null); // { interval, refMidi, targetMidi, direction }
        var intervalActive = intervalActiveState[0];
        var setIntervalActive = intervalActiveState[1];

        var intervalResultState = React.useState(null);
        var intervalResult = intervalResultState[0];
        var setIntervalResult = intervalResultState[1];

        var intervalStreakState = React.useState(0);
        var intervalStreak = intervalStreakState[0];
        var setIntervalStreak = intervalStreakState[1];

        var intervalStartRef = React.useRef(null);
        var intervalLockedRef = React.useRef(0);

        // ── Warm-up state ──
        var warmupActiveState = React.useState(null);
        var warmupActive = warmupActiveState[0];
        var setWarmupActive = warmupActiveState[1];

        var warmupTimerState = React.useState(0);
        var warmupTimer = warmupTimerState[0];
        var setWarmupTimer = warmupTimerState[1];

        var warmupTimerRefId = React.useRef(null);
        var warmupPlayingRef = React.useRef(false);

        // ── Vocal anatomy state ──
        var anatomyOpenState = React.useState(false);
        var anatomyOpen = anatomyOpenState[0];
        var setAnatomyOpen = anatomyOpenState[1];

        var anatomyRegionState = React.useState(null);
        var anatomyRegion = anatomyRegionState[0];
        var setAnatomyRegion = anatomyRegionState[1];

        var anatomyAnimState = React.useState('none'); // 'none'|'breathing'|'phonation'|'vowel'
        var anatomyAnim = anatomyAnimState[0];
        var setAnatomyAnim = anatomyAnimState[1];

        var anatomyPitchHighState = React.useState(false);
        var anatomyPitchHigh = anatomyPitchHighState[0];
        var setAnatomyPitchHigh = anatomyPitchHighState[1];

        var anatomyVowelIdxState = React.useState(0);
        var anatomyVowelIdx = anatomyVowelIdxState[0];
        var setAnatomyVowelIdx = anatomyVowelIdxState[1];

        var anatomyCanvasRef = React.useRef(null);
        var anatomyAnimFrameRef = React.useRef(0);
        var anatomyRafRef = React.useRef(null);
        var anatomyBreathPhaseRef = React.useRef(0);

        // ── Vocal health tips state ──
        var healthTipsState = React.useState(null);
        var healthTips = healthTipsState[0];
        var setHealthTips = healthTipsState[1];

        var healthLoadingState = React.useState(false);
        var healthLoading = healthLoadingState[0];
        var setHealthLoading = healthLoadingState[1];

        // ── Sight reading state ──
        var srDifficultyState = React.useState('easy');
        var srDifficulty = srDifficultyState[0];
        var setSrDifficulty = srDifficultyState[1];

        var srSourceState = React.useState('levels'); // 'levels' | 'generate' | 'melody' | 'ai'
        var srSource = srSourceState[0];
        var setSrSource = srSourceState[1];

        var srMelodyIdState = React.useState('mary');
        var srMelodyId = srMelodyIdState[0];
        var setSrMelodyId = srMelodyIdState[1];

        var srNotesState = React.useState(null); // array of {midi, dur} or null
        var srNotes = srNotesState[0];
        var setSrNotes = srNotesState[1];

        var srModeState = React.useState('idle'); // 'idle' | 'preview' | 'singing' | 'done'
        var srMode = srModeState[0];
        var setSrMode = srModeState[1];

        var srCurrentIdxState = React.useState(-1);
        var srCurrentIdx = srCurrentIdxState[0];
        var setSrCurrentIdx = srCurrentIdxState[1];

        var srResultsState = React.useState([]); // [{correct, cents, attempts}]
        var srResults = srResultsState[0];
        var setSrResults = srResultsState[1];

        var srTempoState = React.useState(60);
        var srTempo = srTempoState[0];
        var setSrTempo = srTempoState[1];

        var srStartTimeState = React.useState(null);
        var srStartTime = srStartTimeState[0];
        var setSrStartTime = srStartTimeState[1];

        var srLockedRef = React.useRef(0);
        var srAttemptsRef = React.useRef(0);
        var srCentsAccRef = React.useRef(0);
        var srCentsSamplesRef = React.useRef(0);
        var srPreviewTimerRef = React.useRef(null);
        var srAiLoadingState = React.useState(false);
        var srAiLoading = srAiLoadingState[0];
        var setSrAiLoading = srAiLoadingState[1];

        var sightReadCanvasRef = React.useRef(null);

        // Track whether a timed hold-gate exercise is actively listening so throttled HUD ticks keep hold gates responsive
        holdGateActiveRef.current = (pitchMatchMode === 'playing') || (rangeStep === 1 || rangeStep === 2) || (srMode === 'singing') || (!!intervalActive && !intervalResult);
        var achievedVibratoRef = React.useRef(achievedHealthyVibrato);
        achievedVibratoRef.current = achievedHealthyVibrato;

        // ════════════════════════════════════════
        // Audio Engine: Start / Stop (Unified FFT McLeod NSDF + AudioWorklet VoiceTap + Ring Buffers)
        // ══════════════════════════════════════════

        var startingMicRef = React.useRef(false);
        var singingMountedRef = React.useRef(true);
        var _cleanupMicAudio = React.useCallback(function() {
          if (animFrameRef.current) {
            cancelAnimationFrame(animFrameRef.current);
            animFrameRef.current = null;
          }
          if (tapNodeRef.current) {
            try { if (tapNodeRef.current.port) tapNodeRef.current.port.onmessage = null; } catch (_) {}
            try { tapNodeRef.current.disconnect(); } catch (_) {}
            tapNodeRef.current = null;
          }
          workletSamplesRef.current = null;
          audioClockRef.current = 'analyser';
          if (streamRef.current) {
            try { streamRef.current.getTracks().forEach(function(track) { track.stop(); }); } catch (_) {}
            streamRef.current = null;
          }
          if (sourceRef.current) {
            try { sourceRef.current.disconnect(); } catch (_) {}
            sourceRef.current = null;
          }
          if (audioCtxRef.current) {
            var ctxToClose = audioCtxRef.current;
            audioCtxRef.current = null;
            try { if (ctxToClose.state !== 'closed') Promise.resolve(ctxToClose.close()).catch(function() {}); } catch (_) {}
          }
          analyserRef.current = null;
        }, []);

        var startMic = React.useCallback(function() {
          if (isRecording || startingMicRef.current) return;
          setMicError(null);

          // A non-secure origin (file:// in the desktop shell) leaves mediaDevices
          // undefined; calling through it threw past the .catch below and left a
          // dead button with no message.
          if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
            var noMicMsg = __alloT('stem.singing.mic_unavailable', 'Microphone capture is not available here. Open the web version over https to use the pitch tools.');
            setMicError(noMicMsg);
            if (announceToSR) announceToSR(noMicMsg);
            return;
          }

          startingMicRef.current = true;
          // Browser voice processing is on by default and it fights this analysis:
          // auto gain control flattens the loudness Vocal Range measures, and
          // noise suppression smears the amplitude Vibrato Lab reads.
          navigator.mediaDevices.getUserMedia({
            audio: {
              echoCancellation: false,
              noiseSuppression: false,
              autoGainControl: false
            }
          })
            .then(function(stream) {
              startingMicRef.current = false;
              if (!singingMountedRef.current) {
                try { stream.getTracks().forEach(function(tr) { tr.stop(); }); } catch (_) {}
                return;
              }
              _cleanupMicAudio();
              streamRef.current = stream;
              var AudioCtxCtor = window.AudioContext || window.webkitAudioContext;
              var audioCtx = new AudioCtxCtor();
              audioCtxRef.current = audioCtx;
              if (audioCtx.state === 'suspended') { try { Promise.resolve(audioCtx.resume()).catch(function() {}); } catch (_) {} }
              var source = audioCtx.createMediaStreamSource(stream);
              sourceRef.current = source;
              var analyser = audioCtx.createAnalyser();
              analyser.fftSize = 4096;
              analyser.smoothingTimeConstant = 0.3;
              source.connect(analyser);
              analyserRef.current = analyser;

              // Attach AudioWorklet VoiceTap (Engine 2) when supported; transparently falls back to AnalyserNode
              audioClockRef.current = 'analyser';
              workletSamplesRef.current = null;
              if (VS && typeof VS.createTap === 'function') {
                Promise.resolve(VS.createTap(audioCtx)).then(function(tap) {
                  if (!tap) return;
                  if (!singingMountedRef.current || audioCtxRef.current !== audioCtx || sourceRef.current !== source) {
                    try { tap.disconnect(); } catch (_) {}
                    return;
                  }
                  tapNodeRef.current = tap;
                  audioClockRef.current = 'worklet';
                  tap.port.onmessage = function(ev) {
                    if (ev && ev.data && ev.data.samples) workletSamplesRef.current = ev.data.samples;
                  };
                  try {
                    source.connect(tap);
                    tap.connect(audioCtx.destination);
                  } catch (_) {
                    audioClockRef.current = 'analyser';
                  }
                }).catch(function() { audioClockRef.current = 'analyser'; });
              }

              setIsRecording(true);

              if (announceToSR) announceToSR(__alloT('stem.singing.sr_mic_active', 'Microphone active. Sing or hum to see your pitch visualized.'));

              var bufLen = analyser.fftSize;
              var buf = new Float32Array(bufLen);
              var freqBuf = new Float32Array(analyser.frequencyBinCount);
              var sampleRate = audioCtx.sampleRate;

              // Analysis runs on its own 25 Hz DSP clock writing into pre-allocated ring-buffer
              // refs (zero React re-renders per frame). React HUD numeric readouts are throttled
              // to <= 4.5 Hz (HUD_UPDATE_MS = 220 ms) while HiDPI canvases repaint smoothly in rAF.
              var ANALYSIS_MS = 40;
              var HUD_UPDATE_MS = 220;
              var ROLL_WINDOW_MS = 6000;
              var VIBRATO_WINDOW_MS = 3000;
              var lastAnalysis = -Infinity;
              var lastHudEmitMs = -Infinity;
              var recentHz = [];
              var lastEmitted = null;

              function analyzeLoop(frameTime) {
                if (!analyserRef.current) return;
                animFrameRef.current = requestAnimationFrame(analyzeLoop);
                if (typeof document !== 'undefined' && document.hidden) return;

                var stamp = typeof frameTime === 'number' ? frameTime : 0;
                if (stamp - lastAnalysis < ANALYSIS_MS) return;
                lastAnalysis = stamp;

                var sampleInput = workletSamplesRef.current;
                if (!sampleInput || sampleInput.length < 2048) {
                  analyser.getFloatTimeDomainData(buf);
                  sampleInput = buf;
                }
                analyser.getFloatFrequencyData(freqBuf);

                var detected = (VS && typeof VS.detectPitchUnified === 'function')
                  ? VS.detectPitchUnified(sampleInput, sampleRate)
                  : detectPitch(sampleInput, sampleRate);
                var spectral = (VS && typeof VS.extractSpectralTone === 'function')
                  ? VS.extractSpectralTone(freqBuf, sampleRate)
                  : { centroid: 0, ring: 0, flatness: 1, ringPct: 0, brightnessPct: 0 };
                var nowWall = Date.now();

                if (detected.freq > 0) {
                  // Median of the last 3 readings: one bad frame can no longer
                  // throw the needle (or a stored vocal range) an octave.
                  recentHz.push(detected.freq);
                  if (recentHz.length > 3) recentHz.shift();
                  var ordered = recentHz.slice().sort(function(a, b) { return a - b; });
                  var pitch = ordered[Math.floor(ordered.length / 2)];

                  var noteInfo = frequencyToNote(pitch);
                  noteInfo.noteStr = noteInfo.note + noteInfo.octave;
                  noteInfo.time = nowWall;
                  noteInfo.clarity = detected.clarity;
                  noteInfo.ring = spectral.ring;
                  noteInfo.centroid = spectral.centroid;
                  // Fractional MIDI for smooth vibrato tracking
                  noteInfo.midi = 69 + 12 * Math.log2(pitch / 440);

                  latestPitchRef.current = noteInfo;

                  // Append directly to zero-GC ring-buffer refs (no 25 Hz setState re-render storm!)
                  pitchHistoryRef.current.push(noteInfo);
                  pitchHistoryRef.current.trimBefore(noteInfo.time - ROLL_WINDOW_MS);

                  vibratoHistoryRef.current.push(noteInfo);
                  vibratoHistoryRef.current.trimBefore(noteInfo.time - VIBRATO_WINDOW_MS);

                  // Throttle React HUD numeric readouts to <= 4.5 Hz (>= 220 ms) and only when moved (or hold gate active)
                  var noteMoved = !lastEmitted || lastEmitted.noteStr !== noteInfo.noteStr ||
                    Math.abs((lastEmitted.cents || 0) - (noteInfo.cents || 0)) >= 2;
                  if ((nowWall - lastHudEmitMs >= HUD_UPDATE_MS) && (noteMoved || holdGateActiveRef.current)) {
                    lastHudEmitMs = nowWall;
                    lastEmitted = noteInfo;
                    setCurrentNote(noteInfo);
                    setSpectralInfo({
                      ring: spectral.ring,
                      ringPct: spectral.ringPct,
                      centroid: Math.round(spectral.centroid || 0),
                      brightnessPct: spectral.brightnessPct,
                      engine: detected.engine || 'nsdf-fft',
                      clock: audioClockRef.current
                    });
                    var vibCount = vibratoHistoryRef.current.length;
                    if (vibCount >= 20) {
                      var result = analyzeVibrato(vibratoHistoryRef.current.toArray());
                      result.sampleCount = vibCount;
                      vibratoResultRef.current = result;
                      setVibratoResult(result);

                      // Check for healthy vibrato achievement
                      var _isHealthyVibDone = !!achievedVibratoRef.current;
                      if (!_isHealthyVibDone && !achievedHealthyVibrato && result.reliable &&
                          result.rate >= 5 && result.rate <= 7 &&
                          result.extentCents >= VIB_HEALTHY_MIN && result.extentCents <= VIB_HEALTHY_MAX) {
                        achievedVibratoRef.current = true;
                        upd('achievedHealthyVibrato', true);
                        if (addToast) addToast(__alloT('stem.singing.healthy_vibrato_achieved', 'Healthy vibrato achieved!'), 'success');
                        if (stemCelebrate) stemCelebrate();
                        if (awardStemXP) awardStemXP('singing_vibrato', 15, 'Singing: healthy vibrato');
                      }
                    }
                  }
                } else {
                  recentHz.length = 0;
                  latestPitchRef.current = { note: '--', octave: 0, cents: 0, midi: 0, freq: 0, noteStr: '--', concertStr: '--', enharmonicStr: '--', clarity: 0, ring: 0, centroid: 0 };
                  if ((!lastEmitted || lastEmitted.note !== '--') && (nowWall - lastHudEmitMs >= HUD_UPDATE_MS)) {
                    lastHudEmitMs = nowWall;
                    lastEmitted = { note: '--', octave: 0, cents: 0, midi: 0, freq: 0, noteStr: '--', concertStr: '--', enharmonicStr: '--' };
                    setCurrentNote({ note: '--', octave: 0, cents: 0, midi: 0, freq: 0, concertStr: '--', enharmonicStr: '--', time: nowWall });
                  }
                }
              }

              animFrameRef.current = requestAnimationFrame(analyzeLoop);
            })
            .catch(function(err) {
              startingMicRef.current = false;
              console.warn('[Singing] Mic error:', err);
              var name = (err && err.name) || '';
              var msg;
              if (name === 'NotAllowedError' || name === 'SecurityError') {
                msg = __alloT('stem.singing.mic_denied', 'Microphone permission was blocked. Allow microphone access for this page, then try again.');
              } else if (name === 'NotFoundError' || name === 'OverconstrainedError') {
                msg = __alloT('stem.singing.mic_missing', 'No microphone was found. Plug one in or pick one in your system sound settings, then try again.');
              } else if (name === 'NotReadableError') {
                msg = __alloT('stem.singing.mic_busy', 'The microphone is in use by another app. Close it and try again.');
              } else {
                msg = __alloT('stem.singing.mic_failed', 'Could not access the microphone. Please allow microphone permissions and try again.');
              }
              setMicError(msg);
              if (announceToSR) announceToSR(msg);
            });
        }, [isRecording, _cleanupMicAudio]);

        var stopMic = React.useCallback(function() {
          _cleanupMicAudio();
          setIsRecording(false);
        }, [_cleanupMicAudio]);

        // Cleanup on unmount — guarantees AudioContext, MediaStream, AudioWorklet, and timers never leak
        React.useEffect(function() {
          singingMountedRef.current = true;
          return function() {
            singingMountedRef.current = false;
            startingMicRef.current = false;
            _cleanupMicAudio();
            if (canvasRafRef.current) {
              cancelAnimationFrame(canvasRafRef.current);
              canvasRafRef.current = null;
            }
            stopRefTone();
            if (warmupTimerRefId.current) clearInterval(warmupTimerRefId.current);
            if (pitchMatchTimerRef.current) clearTimeout(pitchMatchTimerRef.current);
            if (srPreviewTimerRef.current) clearTimeout(srPreviewTimerRef.current);
          };
        }, [_cleanupMicAudio]);

        // ════════════════════════════════════════
        // Direct HiDPI Canvas Render Loop (rAF + ResizeObserver, decoupled from React state)
        // ════════════════════════════════════════

        React.useEffect(function() {
          var rollLabels = { isDark: isDark, emptyLabel: __alloT('stem.singing.roll_empty', 'Start singing to see your pitch') };
          var centsLabels = {
            flat: __alloT('stem.singing.canvas_flat', 'Flat'),
            sharp: __alloT('stem.singing.canvas_sharp', 'Sharp')
          };
          var vibLabels = {
            empty: __alloT('stem.singing.canvas_vibrato_empty', 'Sustain a note to see vibrato waveform')
          };

          function paintLiveCanvases() {
            if (pitchRollCanvasRef.current) {
              drawPitchRoll(pitchRollCanvasRef.current, pitchHistoryRef.current, rollLabels);
            }
            if (centsMeterCanvasRef.current) {
              var liveCents = isRecording ? latestPitchRef.current.cents : currentNote.cents;
              drawCentsMeter(centsMeterCanvasRef.current, liveCents, isDark, centsLabels);
            }
            if (vibratoCanvasRef.current) {
              drawVibratoTrace(vibratoCanvasRef.current, vibratoHistoryRef.current, isDark, vibLabels);
            }
          }

          paintLiveCanvases();

          var ro = null;
          if (typeof ResizeObserver === 'function') {
            ro = new ResizeObserver(function() { paintLiveCanvases(); });
            if (pitchRollCanvasRef.current) ro.observe(pitchRollCanvasRef.current);
            if (centsMeterCanvasRef.current) ro.observe(centsMeterCanvasRef.current);
            if (vibratoCanvasRef.current) ro.observe(vibratoCanvasRef.current);
          }

          var active = true;
          function tickCanvas() {
            if (!active) return;
            if (typeof document === 'undefined' || !document.hidden) {
              paintLiveCanvases();
            }
            if (isRecording) {
              canvasRafRef.current = requestAnimationFrame(tickCanvas);
            } else {
              canvasRafRef.current = null;
            }
          }

          if (isRecording) {
            canvasRafRef.current = requestAnimationFrame(tickCanvas);
          }

          return function() {
            active = false;
            if (canvasRafRef.current) {
              cancelAnimationFrame(canvasRafRef.current);
              canvasRafRef.current = null;
            }
            if (ro) {
              try { ro.disconnect(); } catch (_) {}
            }
          };
        }, [isRecording, isDark, activeTab]);

        // Range keyboard canvas
        React.useEffect(function() {
          if (rangeKeyboardCanvasRef.current) {
            drawPianoKeyboard(
              rangeKeyboardCanvasRef.current,
              36, 84, // C2 to C6
              rangeLow || rangeLowTemp,
              rangeHigh || rangeHighTemp,
              isDark
            );
          }
        }, [rangeLow, rangeHigh, rangeLowTemp, rangeHighTemp, isDark]);

        // Interval staff canvas
        React.useEffect(function() {
          if (intervalStaffCanvasRef.current && intervalActive) {
            drawIntervalStaff(
              intervalStaffCanvasRef.current,
              intervalActive.refMidi,
              intervalActive.targetMidi,
              currentNote.midi > 0 ? currentNote.midi : null,
              isDark,
              {
                reference: __alloT('stem.singing.canvas_reference', 'Reference'),
                target: __alloT('stem.singing.canvas_target', 'Target'),
                you: __alloT('stem.singing.canvas_you', 'You')
              }
            );
          }
        }, [intervalActive, currentNote, isDark]);

        // Sight reading staff canvas
        React.useEffect(function() {
          if (sightReadCanvasRef.current && srNotes) {
            drawSightReadStaff(
              sightReadCanvasRef.current,
              srNotes,
              srCurrentIdx,
              srResults,
              (srMode === 'singing' && currentNote.midi > 0) ? currentNote.midi : null,
              { isDark: isDark }
            );
          }
        }, [srNotes, srCurrentIdx, srResults, currentNote, isDark, srMode]);

        // Vocal anatomy animation loop
        React.useEffect(function() {
          if (anatomyAnim === 'none') {
            // Static draw
            var vowel = (anatomyAnim === 'vowel') ? VOWEL_SHAPES[anatomyVowelIdx] : null;
            drawVocalAnatomy(anatomyCanvasRef.current, anatomyRegion, 0, isDark, 'none', {
              breathPhase: 0,
              pitchHigh: anatomyPitchHigh,
              vowelShape: vowel,
              title: __alloT('stem.singing.canvas_anatomy_title', 'Sagittal Cross-Section of the Vocal Tract')
            });
            return;
          }

          var running = true;
          var lastTime = 0;
          var BREATH_CYCLE_MS = 3000; // 3 second breathing cycle

          function tick(timestamp) {
            if (!running) return;
            if (typeof document !== 'undefined' && document.hidden) {
              anatomyRafRef.current = requestAnimationFrame(tick);
              return;
            }
            anatomyAnimFrameRef.current++;
            var frame = anatomyAnimFrameRef.current;

            var breathPhase = 0;
            if (anatomyAnim === 'breathing') {
              anatomyBreathPhaseRef.current = (timestamp % BREATH_CYCLE_MS) / BREATH_CYCLE_MS;
              breathPhase = anatomyBreathPhaseRef.current;
            }

            var vowelShape = null;
            if (anatomyAnim === 'vowel') {
              // Cycle through vowels every 2 seconds, or use selected
              var cycleIdx = Math.floor((timestamp / 2000) % VOWEL_SHAPES.length);
              vowelShape = VOWEL_SHAPES[anatomyVowelIdx !== undefined ? anatomyVowelIdx : cycleIdx];
            }

            drawVocalAnatomy(anatomyCanvasRef.current, anatomyRegion, frame, isDark, anatomyAnim, {
              breathPhase: breathPhase,
              pitchHigh: anatomyPitchHigh,
              vowelShape: vowelShape,
              title: __alloT('stem.singing.canvas_anatomy_title', 'Sagittal Cross-Section of the Vocal Tract')
            });

            anatomyRafRef.current = requestAnimationFrame(tick);
          }

          anatomyAnimFrameRef.current = 0;
          anatomyRafRef.current = requestAnimationFrame(tick);

          return function() {
            running = false;
            if (anatomyRafRef.current) {
              cancelAnimationFrame(anatomyRafRef.current);
              anatomyRafRef.current = null;
            }
          };
        }, [anatomyAnim, anatomyRegion, isDark, anatomyPitchHigh, anatomyVowelIdx]);

        // Static redraw when region changes and no animation is active
        React.useEffect(function() {
          if (anatomyAnim !== 'none') return;
          drawVocalAnatomy(anatomyCanvasRef.current, anatomyRegion, 0, isDark, 'none', { title: __alloT('stem.singing.canvas_anatomy_title', 'Sagittal Cross-Section of the Vocal Tract') });
        }, [anatomyRegion, isDark, anatomyAnim]);

        // Sight reading pitch detection logic
        React.useEffect(function() {
          if (srMode !== 'singing' || !srNotes || srCurrentIdx < 0 || srCurrentIdx >= srNotes.length) return;
          if (currentNote.midi <= 0) {
            accrueHold(srLockedRef, Date.now(), -1);
            return;
          }

          var targetMidi = srNotes[srCurrentIdx].midi;
          var diff = Math.abs(currentNote.midi - targetMidi);
          var centsOff = diff * 100;

          if (centsOff <= 25) {
            // Within tolerance
            var srHeldMs = accrueHold(srLockedRef, Date.now(), 1);
            srCentsAccRef.current += centsOff;
            srCentsSamplesRef.current++;

            if (srHeldMs >= HOLD_SIGHTREAD_MS) {
              // Note matched — advance. Average over the samples actually taken
              // rather than an assumed 30, which skewed the reported accuracy.
              var avgCents = Math.round(srCentsAccRef.current / Math.max(1, srCentsSamplesRef.current));
              var isCorrect = srAttemptsRef.current === 0;
              var result = { correct: isCorrect, cents: avgCents, attempts: srAttemptsRef.current };

              setSrResults(function(prev) { return prev.concat([result]); });

              var nextIdx = srCurrentIdx + 1;
              if (nextIdx >= srNotes.length) {
                // Exercise complete
                setSrCurrentIdx(nextIdx);
                setSrMode('done');
                stopRefTone();
                if (stemBeep) { stemBeep(988, 0.06, 0.10); setTimeout(function() { stemBeep(1319, 0.16, 0.10); }, 70); }
                if (stemCelebrate) stemCelebrate();
                if (awardStemXP) awardStemXP('singing_sightread', 15, 'Singing: sight reading complete');
              } else {
                setSrCurrentIdx(nextIdx);
                resetHold(srLockedRef);
                srAttemptsRef.current = 0;
                srCentsAccRef.current = 0;
                srCentsSamplesRef.current = 0;
                if (stemBeep) { stemBeep(988, 0.06, 0.10); setTimeout(function() { stemBeep(1319, 0.16, 0.10); }, 70); }
              }
            }
          } else {
            // Outside tolerance — count as missed frame
            accrueHold(srLockedRef, Date.now(), -2);
            if (centsOff > 50) {
              srAttemptsRef.current++;
            }
          }
        }, [currentNote, srMode, srCurrentIdx, srNotes]);

        // ════════════════════════════════════════
        // Pitch match game logic
        // ════════════════════════════════════════

        React.useEffect(function() {
          if (pitchMatchMode !== 'playing' || !pitchMatchTarget) return;
          if (currentNote.midi <= 0) {
            resetHold(pitchMatchLockedRef);
            return;
          }
          var diff = Math.abs(currentNote.midi - pitchMatchTarget);
          if (diff * 100 <= 10) { // within 10 cents
            if (accrueHold(pitchMatchLockedRef, Date.now(), 1) >= HOLD_MATCH_MS) {
              var elapsed = (Date.now() - pitchMatchStartRef.current) / 1000;
              var score = Math.max(0, Math.round(100 - elapsed * 10));
              setPitchMatchScore(score);
              setPitchMatchMode('matched');
              stopRefTone();
              if (addToast) addToast(__alloFmt('stem.singing.toast_pitch_matched', 'Pitch matched! Score: {score}', { score: score }), 'success');
              if (stemCelebrate) stemCelebrate();
              if (awardStemXP) awardStemXP('singing_pitch_match', 5, 'Singing: pitch match');
              if (stemBeep) { stemBeep(988, 0.06, 0.10); setTimeout(function() { stemBeep(1319, 0.16, 0.10); }, 70); }
            }
          } else {
            accrueHold(pitchMatchLockedRef, Date.now(), -2);
          }
        }, [currentNote, pitchMatchMode, pitchMatchTarget]);

        // ════════════════════════════════════════
        // Vocal range detection logic
        // ════════════════════════════════════════

        React.useEffect(function() {
          if (rangeStep === 0 || rangeStep === 3) return;
          if (currentNote.midi <= 0) {
            resetHold(rangeStableCountRef);
            return;
          }

          var roundedMidi = Math.round(currentNote.midi);
          var rangeHeldMs = 0;
          if (Math.abs(roundedMidi - rangeLastMidiRef.current) <= 1) {
            rangeHeldMs = accrueHold(rangeStableCountRef, Date.now(), 1);
          } else {
            resetHold(rangeStableCountRef);
            rangeLastMidiRef.current = roundedMidi;
          }

          if (rangeHeldMs >= HOLD_RANGE_MS) {
            if (rangeStep === 1) {
              setRangeLowTemp(roundedMidi);
              setRangeStep(2);
              resetHold(rangeStableCountRef);
              rangeLastMidiRef.current = 0;
              if (addToast) addToast(__alloFmt('stem.singing.toast_lowest_note', 'Lowest note captured: {note}', { note: midiToNoteName(roundedMidi).str }), 'success');
              if (stemBeep) { stemBeep(988, 0.06, 0.10); setTimeout(function() { stemBeep(1319, 0.16, 0.10); }, 70); }
            } else if (rangeStep === 2) {
              setRangeHighTemp(roundedMidi);
              setRangeStep(3);
              resetHold(rangeStableCountRef);

              // Save to persistent state
              var low = rangeLowTemp || roundedMidi;
              var high = roundedMidi;
              if (low > high) { var tmp = low; low = high; high = tmp; }
              updAll({
                rangeLow: low,
                rangeHigh: high,
                rangeHistory: (rangeHistory || []).concat([{
                  date: new Date().toISOString().slice(0, 10),
                  low: low,
                  high: high,
                  span: high - low
                }])
              });
              if (addToast) addToast(__alloFmt('stem.singing.toast_range_found', 'Vocal range found! {low} to {high}', { low: midiToNoteName(low).str, high: midiToNoteName(high).str }), 'success');
              if (stemCelebrate) stemCelebrate();
              if (awardStemXP) awardStemXP('singing_range', 20, 'Singing: vocal range discovered');
            }
          }
        }, [currentNote, rangeStep]);

        // ════════════════════════════════════════
        // Interval singing detection logic
        // ════════════════════════════════════════

        React.useEffect(function() {
          if (!intervalActive || intervalResult) return;
          if (currentNote.midi <= 0) {
            resetHold(intervalLockedRef);
            return;
          }

          var diff = Math.abs(currentNote.midi - intervalActive.targetMidi);
          if (diff * 100 <= 15) { // within 15 cents = correct
            if (accrueHold(intervalLockedRef, Date.now(), 1) >= HOLD_INTERVAL_MS) {
              var elapsed = (Date.now() - intervalStartRef.current) / 1000;
              var centsOff = Math.round(diff * 100);
              var score = Math.max(0, Math.round(100 - centsOff - elapsed * 5));

              setIntervalResult({ correct: true, centsOff: centsOff, time: elapsed, score: score });
              var newStreak = intervalStreak + 1;
              setIntervalStreak(newStreak);
              stopRefTone();

              var newCorrect = intervalsCorrect + 1;
              var scorePatch = {};
              var intName = intervalActive.interval.name;
              var prev = intervalScores[intName] || { attempts: 0, correct: 0 };
              scorePatch[intName] = { attempts: prev.attempts + 1, correct: prev.correct + 1 };
              updAll({
                intervalsCorrect: newCorrect,
                intervalScores: Object.assign({}, intervalScores, scorePatch),
                bestStreak: Math.max(bestStreak, newStreak)
              });

              if (stemBeep) { stemBeep(988, 0.06, 0.10); setTimeout(function() { stemBeep(1319, 0.16, 0.10); }, 70); }
              if (newCorrect >= 5 && newCorrect - 1 < 5) {
                if (stemCelebrate) stemCelebrate();
                if (addToast) addToast(__alloT('stem.singing.quest_complete_5_intervals', 'Quest complete: 5 intervals!'), 'success');
                if (awardStemXP) awardStemXP('singing_intervals', 25, 'Singing: 5 intervals correct');
              } else {
                if (awardStemXP) awardStemXP('singing_intervals', 5, 'Singing: correct interval');
              }
            }
          } else {
            accrueHold(intervalLockedRef, Date.now(), -2);
          }
        }, [currentNote, intervalActive, intervalResult]);

        // ════════════════════════════════════════
        // Shared styles
        // ════════════════════════════════════════

        var cardClass = isDark
          ? 'bg-slate-800 border border-slate-700 rounded-xl p-4 text-slate-100'
          : 'bg-white border border-slate-400 rounded-xl p-4 shadow-sm';
        // ★ Same pair as the Oratory Lab, same failure: these drive the whole
        // tool chrome, which paints no ground and so sits on the HOST surface -
        // a white card in light AND dark, but pure BLACK in the contrast theme,
        // where the light branch put slate-900 on black at 1.18:1.
        var headingClass = (isDark || ctx.isContrast) ? 'text-white font-bold' : 'text-slate-900 font-bold';
        var subTextClass = (isDark || ctx.isContrast) ? 'text-slate-200 text-xs' : 'text-slate-600 text-xs';
        var btnPrimary = 'px-4 py-2 rounded-lg font-bold text-sm transition-colors motion-reduce:transition-none focus:outline-none focus:ring-2 focus:ring-offset-2 ' +
          (isDark ? 'transition-colors bg-rose-600 hover:bg-rose-700 text-white focus:ring-rose-400 active:scale-[0.97]' : 'transition-colors bg-rose-600 hover:bg-rose-700 text-white focus:ring-rose-500 active:scale-[0.97]');
        var btnSecondary = 'px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors focus:outline-none focus:ring-2 ' +
          (isDark ? 'transition-colors bg-slate-700 hover:bg-slate-600 text-slate-200 focus:ring-slate-500 active:scale-[0.97]' : 'transition-colors bg-slate-100 hover:bg-slate-200 text-slate-700 focus:ring-slate-400 active:scale-[0.97]');
        var btnDanger = 'px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors focus:outline-none focus:ring-2 ' +
          (isDark ? 'transition-colors bg-red-700 hover:bg-red-600 text-white focus:ring-red-400 active:scale-[0.97]' : 'transition-colors bg-red-100 hover:bg-red-200 text-red-800 focus:ring-red-400 active:scale-[0.97]');

        // ════════════════════════════════════════
        // Mic toggle button (shared across tabs)
        // ════════════════════════════════════════

        // My voice: ONE voice profile for every activity (a voice type, optionally refined by the range measured in Vocal Range).
        // Older versions kept a voice per panel: the first one found seeds the shared voice.
        var vsVoiceRaw = d.vs_voice || { type: (d.vs_sight || {}).voice || (d.vs_library || {}).voice || (d.vs_warmups || {}).voice || (d.vs_intervalName || {}).voice };
        var vsVoice = VS.makeProfile(vsVoiceRaw, (typeof d.rangeLow === 'number' && typeof d.rangeHigh === 'number') ? { low: d.rangeLow, high: d.rangeHigh } : null);
        function vsSetVoice(patch) { upd('vs_voice', Object.assign({}, vsVoiceRaw, patch)); }
        // Classic fixed-pitch patterns (warm-ups), moved by key and octave to sit inside the shared voice's comfortable range.
        function vsFitNotes(notes) {
          if (!vsVoice.fit || !notes || !notes.length) return notes;
          var ms = notes.map(function (n) { return n.midi; });
          var f = VS.suggestFit(Math.min.apply(null, ms), Math.max.apply(null, ms), vsVoice, { maxKey: 11 });
          var by = f.key + 12 * f.octave;
          return by ? notes.map(function (n) { return Object.assign({}, n, { midi: n.midi + by }); }) : notes;
        }
        // Props for the voice-studio panels; each keeps its settings under its own toolData key.
        function vsProps(key) {
          return {
            React: React,
            t: t,
            isDark: isDark,
            isContrast: !!ctx.isContrast,
            reducedMotion: reducedMotion,
            classes: { cardClass: cardClass, headingClass: headingClass, subTextClass: subTextClass, btnPrimary: btnPrimary, btnSecondary: btnSecondary },
            prefs: d['vs_' + key],
            savePrefs: function (v) { upd('vs_' + key, v); },
            voice: vsVoice,
            setVoice: vsSetVoice,
            goTo: setActiveTab,
            announce: announceToSR,
            awardXP: awardStemXP
          };
        }

        function renderMicToggle() {
          return h('div', { className: 'flex items-center gap-3 mb-3' },
            h('button', { type: 'button',
              className: isRecording
                ? (btnDanger + ' flex items-center gap-2')
                : (btnPrimary + ' flex items-center gap-2'),
              onClick: function() {
                if (isRecording) stopMic();
                else startMic();
              },
              'aria-label': isRecording ? 'Stop microphone' : 'Start microphone'
            },
              h('span', null, isRecording ? '\u23F9' : '\uD83C\uDFA4'),
              isRecording ? 'Stop Mic' : 'Start Mic'),
            isRecording && h('div', {
              className: 'flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold ' +
                (isDark ? 'bg-red-900/50 text-red-300' : 'bg-red-50 text-red-700'),
              role: 'status',
              'aria-live': 'polite'
            }, h('span', { className: 'inline-block w-2 h-2 rounded-full bg-red-500' + (reducedMotion ? '' : ' animate-pulse') }), t('stem.singing.listening', 'Listening')),
            micError && h('div', {
              className: 'text-xs text-red-500 ml-2',
              role: 'alert'
            }, micError)
          );
        }

        // ════════════════════════════════════════
        // Tab 1: Pitch Detective
        // ════════════════════════════════════════

        function renderPitchDetective() {
          // Note display color
          var centsAbs = Math.abs(currentNote.cents || 0);
          var noteColor = currentNote.midi <= 0 ? (isDark ? '#94a3b8' : '#475569')
            : centsAbs <= 10 ? '#22c55e'
            : centsAbs <= 25 ? '#eab308'
            : '#ef4444';
          var noteLabel = currentNote.midi <= 0 ? '--'
            : centsAbs <= 10 ? 'On Pitch'
            : centsAbs <= 25 ? 'Close'
            : 'Off Pitch';

          return h('div', { className: 'space-y-4' },
            renderMicToggle(),

            // Note display
            h('div', { className: cardClass + ' text-center' },
              h('div', {
                className: 'text-5xl font-black mb-1',
                style: { color: noteColor },
                role: 'status',
                'aria-live': 'polite',
                'aria-label': __alloFmt('stem.singing.aria_current_note', 'Current note: {note}', { note: (currentNote.note || '--') + (currentNote.octave || '') })
              }, currentNote.note !== '--' ? currentNote.note + currentNote.octave : '--'),
              h('div', {
                className: 'text-sm font-semibold mb-2',
                style: { color: noteColor }
              }, noteLabel),
              currentNote.freq > 0 && h('div', { className: subTextClass },
                Math.round(currentNote.freq) + ' Hz' + (currentNote.enharmonicStr && currentNote.enharmonicStr.indexOf('/') !== -1 ? ' \u00B7 ' + currentNote.enharmonicStr : '')),
              h('div', {
                'data-sing-spectral-hud': 'true',
                className: 'mt-2 flex flex-wrap justify-center gap-2 text-xs font-mono ' + (isDark ? 'text-slate-300' : 'text-slate-600')
              },
                h('span', { className: 'px-2 py-0.5 rounded-full ' + (isDark ? 'bg-slate-700/80 text-rose-200' : 'bg-rose-50 text-rose-700') },
                  'Engine: FFT-NSDF' + (spectralInfo.clock === 'worklet' ? ' (AudioWorklet)' : '')),
                h('span', { className: 'px-2 py-0.5 rounded-full ' + (isDark ? 'bg-slate-700/80 text-amber-200' : 'bg-amber-50 text-amber-800') },
                  "Singer's Formant Ring (2.5\u20133.5 kHz): " + (spectralInfo.ringPct || 0) + '%'),
                h('span', { className: 'px-2 py-0.5 rounded-full ' + (isDark ? 'bg-slate-700/80 text-sky-200' : 'bg-sky-50 text-sky-800') },
                  'Spectral Centroid: ' + (spectralInfo.centroid ? spectralInfo.centroid + ' Hz' : '\u2014'))
              )
            ),

            // Cents meter
            h('div', { className: cardClass },
              h('h3', { className: headingClass + ' text-sm mb-2 flex items-center gap-2' },
                '\u2194\uFE0F', t('stem.singing.cents_meter', 'Cents Meter')),
              h('p', { className: subTextClass + ' mb-2' },
                t('stem.singing.how_sharp_or_flat_you_are_aim_for_the_', 'How sharp or flat you are. Aim for the green center zone (\u00B110 cents).')),
              h('canvas', { tabIndex: 0, 
                ref: centsMeterCanvasRef,
                width: 400,
                height: 40,
                className: 'w-full rounded',
                role: 'img',
                'aria-label': __alloFmt('stem.singing.aria_cents_meter', 'Cents deviation meter showing {cents} cents', { cents: currentNote.cents || 0 })
              })
            ),

            // Piano roll
            h('div', { className: cardClass },
              h('h3', { className: headingClass + ' text-sm mb-2 flex items-center gap-2' },
                '\uD83C\uDFB9', t('stem.singing.piano_roll', 'Piano Roll')),
              h('p', { className: subTextClass + ' mb-2' },
                t('stem.singing.your_pitch_over_time_mapped_to_musical', 'Your pitch over time, mapped to musical notes. Green = on pitch, yellow = close, red = off.')),
              h('div', { 'data-allo-fs-stage': 'true', ref: function (node) { if (node && typeof window.__alloStemFsBind === 'function') window.__alloStemFsBind(node.querySelector('[data-allo-fs-btn]'), node); }, style: { position: 'relative' } },
                h('button', {
                  type: 'button',
                  'data-allo-fs-btn': 'true',
                  'aria-pressed': 'false',
                  'aria-label': t('stem.singing.enter_fullscreen', 'View the piano roll fullscreen'),
                  'data-fs-out': t('stem.singing.enter_fullscreen', 'View the piano roll fullscreen'),
                  'data-fs-in': t('stem.singing.exit_fullscreen', 'Exit fullscreen piano roll (Escape)'),
                  style: { position: 'absolute', top: 8, right: 8, zIndex: 20, width: 34, height: 34, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(15,23,42,0.88)', border: '1px solid rgba(148,163,184,0.55)', color: '#e2e8f0', fontSize: 16, fontWeight: 700, cursor: 'pointer' }
                }, h('span', { 'aria-hidden': 'true' }, '⛶')),
              h('canvas', { tabIndex: 0, 
                ref: pitchRollCanvasRef,
                width: 600,
                height: 200,
                className: 'w-full rounded border ' + (isDark ? 'border-slate-600' : 'border-slate-200'),
                role: 'img',
                'aria-label': t('stem.singing.piano_roll_showing_pitch_history_green', 'Piano roll showing pitch history. Green line indicates on-pitch singing (within 10 cents), yellow indicates close (within 25 cents), red indicates off-pitch (beyond 25 cents).')
              })
              )
            ),

            // Reference tone generator
            h('div', { className: cardClass },
              h('h3', { className: headingClass + ' text-sm mb-2 flex items-center gap-2' },
                '\uD83D\uDD0A', t('stem.singing.reference_tones', 'Reference Tones')),
              h('p', { className: subTextClass + ' mb-2' },
                t('stem.singing.click_a_note_to_hear_the_tone_try_to_m', 'Click a note to hear the tone. Try to match it with your voice!')),
              h('div', { className: 'flex flex-wrap gap-1.5 mb-2' },
                REF_TONE_NOTES.map(function(rn) {
                  var isActive = refTonePlaying === rn.midi;
                  return h('button', { type: 'button',
                    key: rn.midi,
                    className: 'px-2 py-1.5 rounded text-xs font-mono font-bold transition-colors ' +
                      (isActive
                        ? 'bg-rose-700 text-white ring-2 ring-rose-300'
                        : (isDark ? 'transition-colors bg-slate-700 hover:bg-slate-600 text-slate-200 active:scale-[0.97]' : 'transition-colors bg-slate-100 hover:bg-slate-200 text-slate-700 active:scale-[0.97]')),
                    onClick: function() {
                      if (isActive) {
                        stopRefTone();
                        setRefTonePlaying(null);
                      } else {
                        playMidiNote(rn.midi, 0, 0.12);
                        setRefTonePlaying(rn.midi);
                      }
                    },
                    'aria-label': __alloFmt('stem.singing.aria_play_ref_tone', 'Play reference tone {note}', { note: rn.label })
                  }, rn.label);
                })
              ),
              refTonePlaying !== null && h('button', { type: 'button',
                className: btnSecondary,
                onClick: function() {
                  stopRefTone();
                  setRefTonePlaying(null);
                }
              }, t('stem.singing.stop_tone', '\u23F9 Stop Tone'))
            ),

            // Pitch match game
            h('div', { className: cardClass },
              h('h3', { className: headingClass + ' text-sm mb-2 flex items-center gap-2' },
                '\uD83C\uDFAE', t('stem.singing.pitch_match_game', 'Pitch Match Game')),
              h('p', { className: subTextClass + ' mb-2' },
                t('stem.singing.a_tone_plays_match_it_with_your_voice_', 'A tone plays \u2014 match it with your voice! Hold the correct pitch for 1 second. Score is based on speed.')),

              pitchMatchMode === 'idle' && h('button', { type: 'button',
                className: btnPrimary,
                onClick: function() {
                  if (!isRecording) {
                    if (addToast) addToast(__alloT('stem.singing.start_your_microphone_first', 'Start your microphone first!'), 'warning');
                    return;
                  }
                  // Pick a random note in comfortable range
                  var targetMidi = vsVoice.low + 1 + Math.floor(Math.random() * Math.max(1, vsVoice.high - vsVoice.low - 1)); // inside the shared voice's comfortable range
                  if (typeof window !== 'undefined' && window.__vsTest) window.__vsTest.target = targetMidi; // test seam (harness only)
                  setPitchMatchTarget(targetMidi);
                  setPitchMatchMode('playing');
                  setPitchMatchScore(null);
                  resetHold(pitchMatchLockedRef);
                  pitchMatchStartRef.current = Date.now();
                  playMidiNote(targetMidi, 0, 0.12);
                  setRefTonePlaying(targetMidi);
                  if (announceToSR) announceToSR(__alloFmt('stem.singing.sr_match_this_note', 'Match this note: {note}', { note: midiToNoteName(targetMidi).str }));
                }
              }, t('stem.singing.play_round', '\uD83C\uDFB2 Play Round')),

              pitchMatchMode === 'playing' && h('div', { className: 'space-y-2' },
                h('div', {
                  className: 'text-center text-3xl font-black  tracking-tight' + (isDark ? 'text-rose-300' : 'text-rose-600'),
                  role: 'status'
                }, 'Match: ' + (pitchMatchTarget ? midiToNoteName(pitchMatchTarget).str : '')),
                h('div', { className: 'text-center ' + subTextClass },
                  t('stem.singing.sing_this_note_and_hold_it_within_10_c', 'Sing this note and hold it within 10 cents for 1 second')),
                h('button', { type: 'button',
                  className: btnSecondary,
                  'aria-label': t('stem.singing.cancel_pitch_match_game', 'Cancel pitch match game'),
                  onClick: function() {
                    stopRefTone();
                    setRefTonePlaying(null);
                    setPitchMatchMode('idle');
                  }
                }, t('stem.singing.cancel', 'Cancel'))
              ),

              pitchMatchMode === 'matched' && h('div', { className: 'space-y-2 text-center' },
                h('div', {
                  className: 'text-2xl font-black  tracking-tight' + (isDark ? 'text-green-400' : 'text-green-600')
                }, t('stem.singing.matched', '\u2705 Matched!')),
                h('div', { className: headingClass + ' text-lg' },
                  'Score: ' + pitchMatchScore),
                h('button', { type: 'button',
                  className: btnPrimary + ' mt-2',
                  onClick: function() {
                    setPitchMatchMode('idle');
                    setPitchMatchScore(null);
                    setRefTonePlaying(null);
                  }
                }, t('stem.singing.play_again', 'Play Again'))
              )
            )
          );
        }

        // ════════════════════════════════════════
        // Tab 2: Vocal Range Finder
        // ════════════════════════════════════════

        function renderVocalRange() {
          var voiceType = (rangeLow || rangeLowTemp) ? classifyVoiceType(rangeLow || rangeLowTemp) : null;
          var displayLow = rangeLow || rangeLowTemp;
          var displayHigh = rangeHigh || rangeHighTemp;
          var span = (displayLow && displayHigh) ? displayHigh - displayLow : 0;

          return h('div', { className: 'space-y-4' },
            renderMicToggle(),

            // Your saved range: one button makes it the voice every activity uses.
            (rangeLow && rangeHigh) ? h('div', { className: cardClass + ' space-y-2' },
              h('h3', { className: headingClass + ' text-sm flex items-center gap-2' }, '\uD83C\uDFA4', t('stem.singing.vs_saved_range_title', 'Your saved range')),
              h('p', { className: subTextClass + ' m-0' },
                __alloFmt('stem.singing.vs_range_best_match', 'Best match for your range: {type} (typical {lo}\u2013{hi})', { type: (VS.VOICE_TYPES[VS.suggestVoiceType(rangeLow, rangeHigh)] || {}).label, lo: VS.noteLabel(VS.VOICE_TYPES[VS.suggestVoiceType(rangeLow, rangeHigh)].low), hi: VS.noteLabel(VS.VOICE_TYPES[VS.suggestVoiceType(rangeLow, rangeHigh)].high) })),
              h('div', { className: 'flex flex-wrap items-center gap-3' },
                h('button', { type: 'button',
                  className: btnPrimary,
                  onClick: function() {
                    vsSetVoice({ type: VS.suggestVoiceType(rangeLow, rangeHigh), source: 'measured' });
                    if (announceToSR) announceToSR(t('stem.singing.vs_range_now_used', 'Every activity now uses your measured range.'));
                  }
                }, '\uD83C\uDFA4 ' + t('stem.singing.vs_use_range_everywhere', 'Use this range for all activities')),
                (vsVoice.source === 'measured') && h('span', { className: subTextClass, role: 'status' }, '\u2713 ' + t('stem.singing.vs_range_now_used', 'Every activity now uses your measured range.')))
            ) : null,

            // Range finder flow
            h('div', { className: cardClass },
              h('h3', { className: headingClass + ' text-sm mb-3 flex items-center gap-2' },
                '\uD83C\uDFBC', t('stem.singing.find_your_range', 'Find Your Range')),

              rangeStep === 0 && h('div', { className: 'space-y-3' },
                h('p', { className: subTextClass },
                  t('stem.singing.this_will_guide_you_through_finding_yo', 'This will guide you through finding your lowest and highest comfortable notes. Make sure your microphone is on.')),
                h('button', { type: 'button',
                  className: btnPrimary,
                  onClick: function() {
                    if (!isRecording) {
                      if (addToast) addToast(__alloT('stem.singing.start_your_microphone_first_2', 'Start your microphone first!'), 'warning');
                      return;
                    }
                    setRangeStep(1);
                    setRangeLowTemp(null);
                    setRangeHighTemp(null);
                    resetHold(rangeStableCountRef);
                    rangeLastMidiRef.current = 0;
                    if (announceToSR) announceToSR(__alloT('stem.singing.step_1_sing_your_lowest_comfortable_no', 'Step 1: Sing your lowest comfortable note and hold it.'));
                  }
                }, t('stem.singing.start_range_test', '\uD83C\uDFAF Start Range Test'))
              ),

              rangeStep === 1 && h('div', { className: 'space-y-2' },
                h('div', {
                  className: 'text-center p-4 rounded-lg ' + (isDark ? 'bg-blue-900/30 border border-blue-700' : 'bg-blue-50 border border-blue-200')
                },
                  h('div', { className: 'text-2xl mb-2' }, '\u2B07\uFE0F'),
                  h('div', { className: headingClass + ' text-lg', role: 'status', 'aria-live': 'polite' },
                    t('stem.singing.sing_your_lowest_comfortable_note', 'Sing your LOWEST comfortable note')),
                  h('div', { className: subTextClass + ' mt-1' },
                    t('stem.singing.hold_the_note_steady_for_about_1_secon', 'Hold the note steady for about 1 second.')),
                  currentNote.midi > 0 && h('div', {
                    className: 'mt-2 text-lg font-bold tracking-tight',
                    style: { color: '#3b82f6' }
                  }, 'Detecting: ' + currentNote.note + currentNote.octave)
                ),
                h('button', { type: 'button',
                  className: btnSecondary,
                  'aria-label': t('stem.singing.cancel_vocal_range_test_low_range', 'Cancel vocal range test (low range)'),
                  onClick: function() { setRangeStep(0); }
                }, t('stem.singing.cancel_2', 'Cancel'))
              ),

              rangeStep === 2 && h('div', { className: 'space-y-2' },
                h('div', {
                  className: 'text-center p-4 rounded-lg ' + (isDark ? 'bg-purple-900/30 border border-purple-700' : 'bg-purple-50 border border-purple-200')
                },
                  h('div', { className: 'text-2xl mb-2' }, '\u2B06\uFE0F'),
                  h('div', { className: headingClass + ' text-lg', role: 'status', 'aria-live': 'polite' },
                    t('stem.singing.now_sing_your_highest_comfortable_note', 'Now sing your HIGHEST comfortable note')),
                  h('div', { className: subTextClass + ' mt-1' },
                    'Hold it steady for about 1 second. Low note captured: ' +
                    (rangeLowTemp ? midiToNoteName(rangeLowTemp).str : '...')),
                  currentNote.midi > 0 && h('div', {
                    className: 'mt-2 text-lg font-bold tracking-tight',
                    style: { color: '#a855f7' }
                  }, 'Detecting: ' + currentNote.note + currentNote.octave)
                ),
                h('button', { type: 'button',
                  className: btnSecondary,
                  'aria-label': t('stem.singing.cancel_vocal_range_test_high_range', 'Cancel vocal range test (high range)'),
                  onClick: function() { setRangeStep(0); }
                }, t('stem.singing.cancel_3', 'Cancel'))
              ),

              rangeStep === 3 && h('div', { className: 'space-y-3' },
                h('div', {
                  className: 'text-center p-4 rounded-lg ' + (isDark ? 'bg-green-900/30 border border-green-700' : 'bg-green-50 border border-green-200')
                },
                  h('div', { className: 'text-2xl mb-2' }, '\u2705'),
                  h('div', { className: headingClass + ' text-lg' }, t('stem.singing.range_found', 'Range Found!')),
                  h('div', { className: 'flex justify-center gap-6 mt-3' },
                    h('div', null,
                      h('div', { className: subTextClass }, t('stem.singing.lowest', 'Lowest')),
                      h('div', { className: headingClass + ' text-xl' },
                        displayLow ? midiToNoteName(displayLow).str : '--')),
                    h('div', null,
                      h('div', { className: subTextClass }, t('stem.singing.highest', 'Highest')),
                      h('div', { className: headingClass + ' text-xl' },
                        displayHigh ? midiToNoteName(displayHigh).str : '--')),
                    h('div', null,
                      h('div', { className: subTextClass }, t('stem.singing.span', 'Span')),
                      h('div', { className: headingClass + ' text-xl' },
                        span + ' semitones'))
                  ),
                  voiceType && !(rangeLow && rangeHigh) && h('div', { className: 'mt-3' },
                    h('span', { className: subTextClass }, t('stem.singing.closest_range_template', 'Closest range template: ')),
                    h('span', {
                      className: 'font-bold text-sm',
                      style: { color: voiceType.color }
                    }, voiceType.type),
                    h('span', { className: subTextClass + ' ml-2' }, '(' + voiceType.range + ')'),
                    h('div', { className: subTextClass + ' mt-1 text-xs italic' }, t('stem.singing.estimated_from_your_lowest_note_true_v', 'Estimated from your lowest note — true voice type also depends on comfortable range (tessitura) and timbre, not range alone.')))
                ),
                h('button', { type: 'button',
                  className: btnPrimary + ' mt-2',
                  'aria-label': t('stem.singing.restart_vocal_range_test', 'Restart vocal range test'),
                  onClick: function() { setRangeStep(0); }
                }, t('stem.singing.test_again', '\uD83D\uDD01 Test Again'))
              )
            ),

            // Piano keyboard visualization
            h('div', { className: cardClass },
              h('h3', { className: headingClass + ' text-sm mb-2 flex items-center gap-2' },
                '\uD83C\uDFB9', t('stem.singing.your_range_on_the_keyboard', 'Your Range on the Keyboard')),
              h('p', { className: subTextClass + ' mb-2' },
                displayLow && displayHigh
                  ? 'Green keys show your vocal range from ' + midiToNoteName(displayLow).str + ' to ' + midiToNoteName(displayHigh).str + '.'
                  : 'Complete the range test above to see your range highlighted.'),
              h('canvas', { 
                ref: rangeKeyboardCanvasRef,
                width: 600,
                height: 80,
                tabIndex: 0,
                className: 'w-full rounded border ' + (isDark ? 'border-slate-600' : 'border-slate-200') + ' focus:outline-none focus:ring-2 focus:ring-rose-400',
                role: 'img',
                'aria-label': t('stem.singing.piano_keyboard_showing_vocal_range_use', 'Piano keyboard showing vocal range. Use Left/Right arrows to navigate notes, Enter or Space to play.'),
                onClick: function(e) {
                  var cvs = rangeKeyboardCanvasRef.current;
                  if (!cvs || !cvs._keyRects) return;
                  var rect = cvs.getBoundingClientRect();
                  if (!rect || rect.width <= 0 || rect.height <= 0) return;
                  var scaleX = cvs.width / rect.width;
                  var scaleY = cvs.height / rect.height;
                  var cx = (e.clientX - rect.left) * scaleX;
                  var cy = (e.clientY - rect.top) * scaleY;
                  // Check black keys first (they're on top)
                  var clicked = null;
                  for (var ki = cvs._keyRects.length - 1; ki >= 0; ki--) {
                    var kr = cvs._keyRects[ki];
                    if (cx >= kr.x && cx <= kr.x + kr.w && cy >= kr.y && cy <= kr.y + kr.h) {
                      clicked = kr;
                      break;
                    }
                  }
                  if (clicked) {
                    playMidiNote(clicked.midi, 1.5, 0.12);
                    setRefTonePlaying(clicked.midi);
                    setTimeout(function() { setRefTonePlaying(null); }, 1600);
                  }
                },
                onKeyDown: function(e) {
                  if (e.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
                  var cvs = rangeKeyboardCanvasRef.current;
                  if (!cvs || !cvs._keyRects || cvs._keyRects.length === 0) return;
                  // Initialize focused key index if not set
                  if (typeof cvs._focusedKeyIdx !== 'number') cvs._focusedKeyIdx = 0;
                  if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    cvs._focusedKeyIdx = Math.min(cvs._focusedKeyIdx + 1, cvs._keyRects.length - 1);
                    var kr = cvs._keyRects[cvs._focusedKeyIdx];
                    if (announceToSR) announceToSR(midiToNoteName(kr.midi).str);
                  } else if (e.key === 'ArrowLeft') {
                    e.preventDefault();
                    cvs._focusedKeyIdx = Math.max(cvs._focusedKeyIdx - 1, 0);
                    var kr = cvs._keyRects[cvs._focusedKeyIdx];
                    if (announceToSR) announceToSR(midiToNoteName(kr.midi).str);
                  } else if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    var kr = cvs._keyRects[cvs._focusedKeyIdx];
                    if (kr) {
                      playMidiNote(kr.midi, 1.5, 0.12);
                      setRefTonePlaying(kr.midi);
                      setTimeout(function() { setRefTonePlaying(null); }, 1600);
                    }
                  }
                }
              })
            ),

            // Range history
            (rangeHistory && rangeHistory.length > 0) && h('div', { className: cardClass },
              h('h3', { className: headingClass + ' text-sm mb-2 flex items-center gap-2' },
                '\uD83D\uDCCA', t('stem.singing.range_history', 'Range History')),
              h('div', { className: 'space-y-1' },
                rangeHistory.map(function(entry, idx) {
                  return h('div', {
                    key: idx,
                    className: 'flex items-center justify-between text-xs p-2 rounded ' +
                      (isDark ? 'bg-slate-700' : 'bg-slate-50')
                  },
                    h('span', { className: subTextClass }, entry.date),
                    h('span', { className: headingClass },
                      midiToNoteName(entry.low).str + ' \u2014 ' + midiToNoteName(entry.high).str),
                    h('span', { className: subTextClass }, entry.span + ' semitones')
                  );
                })
              )
            )
          );
        }

        // ════════════════════════════════════════
        // Tab 3: Vibrato Lab
        // ════════════════════════════════════════

        function renderVibratoLab() {
          var rate = vibratoResult.rate;
          var extentCents = vibratoResult.extentCents || 0;
          var plusMinusCents = vibratoResult.plusMinusCents != null ? vibratoResult.plusMinusCents : (extentCents / 2);
          var vibratoReliable = !!vibratoResult.reliable;
          var vibSamples = Math.max(vibratoResult.sampleCount || 0, vibratoHistoryRef.current ? vibratoHistoryRef.current.length : 0);

          // Quality assessment
          var quality = { label: t('stem.singing.no_signal', 'No Signal'), color: 'var(--allo-stem-text-soft, #94a3b8)', desc: t('stem.singing.start_singing_a_sustained_note', 'Start singing a sustained note.') };
          if (vibSamples >= 20 && currentNote.midi > 0 && !vibratoReliable) {
            // Too few pitch readings per second for zero-crossing counting to mean
            // anything. Saying nothing beats calling a healthy vibrato a wobble.
            quality = { label: t('stem.singing.vibrato_measuring', 'Measuring\u2026'), color: '#94a3b8', desc: t('stem.singing.vibrato_low_sample_rate', 'This device is producing too few pitch readings per second to measure vibrato rate. Close other tabs or apps and try again.') };
          } else if (vibSamples >= 20 && currentNote.midi > 0) {
            if (extentCents < VIB_STRAIGHT_MAX) {
              quality = { label: t('stem.singing.straight_tone', 'Straight Tone'), color: '#6366f1', desc: t('stem.singing.very_little_pitch_variation_good_for_c', 'Very little pitch variation. Good for choral blend!') };
            } else if (rate > 8) {
              quality = { label: t('stem.singing.too_fast_tremolo', 'Too Fast (Tremolo)'), color: '#f97316', desc: t('stem.singing.vibrato_rate_is_above_8_hz_try_to_rela', 'Vibrato rate is above 8 Hz. Try to relax and slow down.') };
            } else if (rate < 4 && extentCents > VIB_STRAIGHT_MAX) {
              quality = { label: t('stem.singing.too_slow_wobble', 'Too Slow (Wobble)'), color: '#f97316', desc: t('stem.singing.vibrato_rate_is_below_4_hz_try_to_ener', 'Vibrato rate is below 4 Hz. Try to energize your airflow.') };
            } else if (extentCents > VIB_WIDE_MAX) {
              quality = { label: t('stem.singing.too_wide', 'Too Wide'), color: '#f97316', desc: t('stem.singing.vibrato_width_too_wide', 'Vibrato width exceeds 140 cents peak to peak. Try for a narrower oscillation.') };
            } else if (rate >= 5 && rate <= 7 && extentCents >= VIB_HEALTHY_MIN && extentCents <= VIB_HEALTHY_MAX) {
              quality = { label: t('stem.singing.healthy_vibrato', 'Healthy Vibrato'), color: '#22c55e', desc: t('stem.singing.beautiful_rate_and_depth_are_in_the_id', 'Beautiful! Rate and depth are in the ideal range.') };
            } else if (rate >= 4 && rate <= 8 && extentCents >= VIB_DEVELOPING_MIN && extentCents <= VIB_WIDE_MAX) {
              quality = { label: t('stem.singing.developing_vibrato', 'Developing Vibrato'), color: '#eab308', desc: t('stem.singing.getting_there_aim_for_width', 'Getting there! Aim for a 5-7 Hz rate and a 42-113 cent width.') };
            }
          }

          // Vibrato exercises
          var exercises = [
            { id: 'straight', label: t('stem.singing.steady_tone', 'Steady Tone'), desc: t('stem.singing.sustain_a_note_with_no_vibrato_practic', 'Sustain a note with NO vibrato. Practice controlling your voice to hold it perfectly still.'), target: 'Straight tone (< 10\u00A2 variation)' },
            { id: 'add', label: t('stem.singing.add_vibrato', 'Add Vibrato'), desc: t('stem.singing.sustain_a_note_and_let_your_natural_vi', 'Sustain a note and let your natural vibrato emerge. Don\'t force it \u2014 relax and let it happen.'), target: 'Natural vibrato (5-7 Hz, 30-80\u00A2)' },
            { id: 'speed', label: t('stem.singing.speed_control', 'Speed Control'), desc: t('stem.singing.try_to_vibrate_at_exactly_6_hz_6_oscil', 'Try to vibrate at exactly 6 Hz (6 oscillations per second). Watch the rate readout.'), target: 'Rate: 6 Hz' },
            { id: 'width', label: t('stem.singing.width_control', 'Width Control'), desc: t('stem.singing.try_to_keep_vibrato_width', 'Try to keep the vibrato width around 75 cents peak to peak. Not too wide, not too narrow.'), target: 'Depth: ~50\u00A2' }
          ];

          return h('div', { className: 'space-y-4' },
            renderMicToggle(),

            // Vibrato trace
            h('div', { className: cardClass },
              h('h3', { className: headingClass + ' text-sm mb-2 flex items-center gap-2' },
                '\uD83C\uDF0A', t('stem.singing.vibrato_waveform', 'Vibrato Waveform')),
              h('p', { className: subTextClass + ' mb-2' },
                t('stem.singing.sustain_a_note_to_see_your_vibrato_pat', 'Sustain a note to see your vibrato pattern. The center line is your average pitch.')),
              h('canvas', { tabIndex: 0, 
                ref: vibratoCanvasRef,
                width: 600,
                height: 160,
                className: 'w-full rounded border ' + (isDark ? 'border-slate-600' : 'border-slate-200'),
                role: 'img',
                'aria-label': t('stem.singing.vibrato_waveform_trace_showing_pitch_d', 'Vibrato waveform trace showing pitch deviation over time')
              })
            ),

            // Rate + Depth + Quality display
            h('div', { className: 'grid grid-cols-3 gap-3' },
              h('div', { className: cardClass + ' text-center' },
                h('div', { className: subTextClass + ' mb-1' }, t('stem.singing.rate', 'Rate')),
                h('div', { className: headingClass + ' text-2xl' }, vibratoReliable ? rate.toFixed(1) + ' Hz' : '\u2014'),
                h('div', { className: subTextClass }, t('stem.singing.ideal_5_7_hz', 'Ideal: 5-7 Hz'))),
              h('div', { className: cardClass + ' text-center' },
                h('div', { className: subTextClass + ' mb-1' }, t('stem.singing.width', 'Width')),
                h('div', { className: headingClass + ' text-2xl' }, Math.round(extentCents) + '\u00A2'),
                h('div', { className: 'text-xs font-mono font-semibold ' + (isDark ? 'text-sky-300' : 'text-sky-700') }, '\u00B1' + Math.round(plusMinusCents) + '\u00A2 (half-width) \u00B7 ' + Math.round(extentCents) + '\u00A2 peak-to-peak'),
                h('div', { className: subTextClass }, t('stem.singing.ideal_width_range', 'Ideal: 42-113\u00A2 peak to peak'))),
              h('div', { className: cardClass + ' text-center' },
                h('div', { className: subTextClass + ' mb-1' }, t('stem.singing.quality', 'Quality')),
                h('div', {
                  className: 'text-lg font-bold tracking-tight',
                  style: { color: quality.color }
                }, quality.label),
                h('div', { className: subTextClass }, quality.desc))
            ),

            // Exercises
            h('div', { className: cardClass },
              h('h3', { className: headingClass + ' text-sm mb-3 flex items-center gap-2' },
                '\uD83C\uDFAF', t('stem.singing.vibrato_exercises', 'Vibrato Exercises')),
              h('div', { className: 'grid grid-cols-2 gap-2' },
                exercises.map(function(ex) {
                  var isActive = vibratoExercise === ex.id;
                  return h('button', { type: 'button',
                    key: ex.id,
                    'aria-label': __alloFmt('stem.singing.aria_vibrato_exercise', 'Vibrato exercise: {name} — {desc}', { name: ex.label, desc: ex.desc }),
                    className: 'text-left p-3 rounded-lg border transition-colors ' +
                      (isActive
                        ? (isDark ? 'border-rose-500 bg-rose-900/30' : 'border-rose-400 bg-rose-50')
                        : (isDark ? 'transition-colors border-slate-600 bg-slate-700 hover:bg-slate-600 active:scale-[0.97]' : 'transition-colors border-slate-200 bg-slate-50 hover:bg-slate-100 active:scale-[0.97]')),
                    onClick: function() {
                      setVibratoExercise(isActive ? null : ex.id);
                      if (vibratoHistoryRef.current) vibratoHistoryRef.current.clear();
                      setVibratoResult({ rate: 0, depth: 0, extentCents: 0, plusMinusCents: 0, peakToPeakCents: 0, sampleHz: 0, reliable: false, sampleCount: 0 });
                    }
                  },
                    h('div', { className: headingClass + ' text-xs mb-1' }, ex.label),
                    h('div', { className: subTextClass }, ex.desc),
                    h('div', {
                      className: 'mt-1 text-xs font-mono ' + (isDark ? 'text-rose-300' : 'text-rose-700')
                    }, 'Target: ' + ex.target)
                  );
                })
              )
            )
          );
        }

        // ════════════════════════════════════════
        // Tab 4: Interval Singer
        // ════════════════════════════════════════

        function renderIntervalSinger() {
          var vsIvMode = d.vsIntervalMode === 'name' ? 'name' : 'sing';
          function intervalModeSwitch() {
            return h('div', { role: 'group', 'aria-label': t('stem.singing.vs_iv_mode', 'Interval exercise'), className: 'inline-flex rounded-full overflow-hidden border ' + (isDark ? 'border-slate-500' : 'border-rose-300') },
              [['sing', t('stem.singing.vs_iv_sing_it', 'Sing it')], ['name', t('stem.singing.vs_iv_name_it', 'Name it (ear training)')]].map(function (m) {
                var on = vsIvMode === m[0];
                return h('button', { key: m[0], type: 'button', 'aria-pressed': on ? 'true' : 'false', onClick: function () { upd('vsIntervalMode', m[0]); },
                  className: 'px-3 py-1.5 text-xs font-bold ' + (on ? 'bg-rose-700 text-white' : (isDark ? 'text-slate-200' : 'text-slate-700')) }, m[1]);
              }));
          }
          if (vsIvMode === 'name') return h('div', { className: 'space-y-4' }, intervalModeSwitch(), h(VsIntervalName, vsProps('intervalName')));
          // Available intervals for selected level
          var availableIntervals = INTERVALS.filter(function(iv) { return iv.level <= intervalLevel; });

          function startNewInterval() {
            if (!isRecording) {
              if (addToast) addToast(__alloT('stem.singing.start_your_microphone_first_3', 'Start your microphone first!'), 'warning');
              return;
            }
            // Pick random interval from available
            var interval = availableIntervals[Math.floor(Math.random() * availableIntervals.length)];
            // Pick random starting note in comfortable range
            var semitones = interval.semitones;
            // Both notes inside the shared voice's comfortable range (My voice), a semitone in from each edge.
            var vLo = vsVoice.low + 1;
            var vHi = vsVoice.high - 1;
            var minRef = intervalDirection === 'up' ? vLo : vLo + semitones;
            var maxRef = intervalDirection === 'up' ? vHi - semitones : vHi;
            var refMidi = minRef + Math.floor(Math.random() * Math.max(1, maxRef - minRef + 1));
            if (typeof window !== 'undefined' && window.__vsTest) window.__vsTest.interval = { ref: refMidi, target: intervalDirection === 'up' ? refMidi + semitones : refMidi - semitones }; // test seam (harness only)
            var targetMidi = intervalDirection === 'up' ? refMidi + semitones : refMidi - semitones;

            setIntervalActive({
              interval: interval,
              refMidi: refMidi,
              targetMidi: targetMidi,
              direction: intervalDirection
            });
            setIntervalResult(null);
            resetHold(intervalLockedRef);
            intervalStartRef.current = Date.now();

            // Play the reference note
            playMidiNote(refMidi, 2, 0.12);
            setRefTonePlaying(refMidi);
            setTimeout(function() { setRefTonePlaying(null); }, 2100);

            if (announceToSR) {
              announceToSR(__alloFmt('stem.singing.sr_sing_interval', 'Sing a {interval} {direction} from {note}', { interval: interval.name, direction: intervalDirection, note: midiToNoteName(refMidi).str }));
            }
          }

          return h('div', { className: 'space-y-4' },
            intervalModeSwitch(),
            renderMicToggle(),

            // Controls
            h('div', { className: cardClass },
              h('div', { className: 'flex flex-wrap items-center gap-4 mb-3' },
                // Level selector
                h('div', null,
                  h('label', { className: subTextClass + ' block mb-1' }, t('stem.singing.difficulty_level', 'Difficulty Level')),
                  h('div', { className: 'flex gap-1' },
                    [1, 2, 3, 4, 5, 6].map(function(lvl) {
                      return h('button', { type: 'button',
                        key: lvl,
                        className: 'w-8 h-8 rounded-lg text-xs font-bold transition-colors ' +
                          (intervalLevel >= lvl
                            ? (isDark ? 'bg-rose-600 text-white' : 'bg-rose-700 text-white')
                            : (isDark ? 'bg-slate-700 text-slate-200' : 'bg-slate-100 text-slate-600')),
                        onClick: function() { setIntervalLevel(lvl); },
                        'aria-label': __alloFmt('stem.singing.aria_set_level', 'Set level to {level}', { level: lvl })
                      }, lvl.toString());
                    })
                  )
                ),
                // Direction selector
                h('div', null,
                  h('label', { className: subTextClass + ' block mb-1' }, t('stem.singing.direction', 'Direction')),
                  h('div', { className: 'flex gap-1' },
                    h('button', { type: 'button',
                      className: 'px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ' +
                        (intervalDirection === 'up'
                          ? (isDark ? 'bg-blue-600 text-white' : 'bg-blue-700 text-white')
                          : (isDark ? 'bg-slate-700 text-slate-200' : 'bg-slate-100 text-slate-600')),
                      'aria-label': t('stem.singing.set_interval_direction_to_up', 'Set interval direction to up'),
                      onClick: function() { setIntervalDirection('up'); }
                    }, t('stem.singing.up', '\u2B06 UP')),
                    h('button', { type: 'button',
                      className: 'px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ' +
                        (intervalDirection === 'down'
                          ? (isDark ? 'bg-blue-600 text-white' : 'bg-blue-700 text-white')
                          : (isDark ? 'bg-slate-700 text-slate-200' : 'bg-slate-100 text-slate-600')),
                      'aria-label': t('stem.singing.set_interval_direction_to_down', 'Set interval direction to down'),
                      onClick: function() { setIntervalDirection('down'); }
                    }, t('stem.singing.down', '\u2B07 DOWN'))
                  )
                ),
                // Streak
                h('div', { className: 'text-center' },
                  h('div', { className: subTextClass }, t('stem.singing.streak', 'Streak')),
                  h('div', { className: headingClass + ' text-xl' }, intervalStreak.toString()),
                  bestStreak > 0 && h('div', { className: subTextClass }, 'Best: ' + bestStreak))
              ),

              // Available intervals display
              h('div', { className: 'flex flex-wrap gap-1 mb-3' },
                availableIntervals.map(function(iv) {
                  var sc = intervalScores[iv.name];
                  var accuracy = sc && sc.attempts > 0 ? Math.round((sc.correct / sc.attempts) * 100) : null;
                  return h('span', {
                    key: iv.name,
                    className: 'px-2 py-1 rounded text-xs ' +
                      (isDark ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-600'),
                    title: accuracy !== null ? accuracy + '% accuracy' : 'Not attempted'
                  }, iv.name + (accuracy !== null ? ' (' + accuracy + '%)' : ''));
                })
              ),

              // Start button
              !intervalActive && h('button', { type: 'button',
                className: btnPrimary + ' w-full',
                onClick: startNewInterval
              }, t('stem.singing.new_interval', '\uD83C\uDFB5 New Interval')),

              // Active interval challenge
              intervalActive && !intervalResult && h('div', { className: 'space-y-3' },
                h('div', {
                  className: 'text-center p-4 rounded-lg ' +
                    (isDark ? 'bg-rose-900/30 border border-rose-700' : 'bg-rose-50 border border-rose-200')
                },
                  h('div', { className: 'text-lg font-bold  tracking-tight' + (isDark ? 'text-rose-300' : 'text-rose-600') },
                    'Sing a ' + intervalActive.interval.name + ' ' + intervalActive.direction.toUpperCase()),
                  h('div', { className: headingClass + ' text-2xl mt-2' },
                    (function () { var sp = vsSpell(intervalActive.interval.semitones, intervalActive.direction === 'down' ? -1 : 1, intervalActive.refMidi); return vsFmt(t('stem.singing.vs_from_to', 'From {from} \u2192 target {to}'), sp); })()),
                  currentNote.midi > 0 && h('div', {
                    className: 'mt-2 text-sm',
                    style: { color: Math.abs(currentNote.midi - intervalActive.targetMidi) * 100 <= 15 ? '#22c55e' : '#ef4444' }
                  }, 'You: ' + currentNote.note + currentNote.octave +
                    ' (' + Math.round(Math.abs(currentNote.midi - intervalActive.targetMidi) * 100) + '\u00A2 off)')
                ),
                // Staff canvas
                h('canvas', { tabIndex: 0, 
                  ref: intervalStaffCanvasRef,
                  width: 400,
                  height: 120,
                  className: 'w-full rounded border ' + (isDark ? 'border-slate-600' : 'border-slate-200'),
                  role: 'img',
                  'aria-label': t('stem.singing.staff_notation_showing_reference_targe', 'Staff notation showing reference, target, and your current note')
                }),
                h('div', { className: 'flex gap-2' },
                  h('button', { type: 'button',
                    className: btnSecondary,
                    onClick: function() {
                      playMidiNote(intervalActive.refMidi, 1.5, 0.12);
                      setRefTonePlaying(intervalActive.refMidi);
                      setTimeout(function() { setRefTonePlaying(null); }, 1600);
                    }
                  }, t('stem.singing.replay_reference', '\uD83D\uDD0A Replay Reference')),
                  h('button', { type: 'button',
                    className: btnSecondary,
                    onClick: function() {
                      playMidiNote(intervalActive.targetMidi, 1.5, 0.12);
                      setRefTonePlaying(intervalActive.targetMidi);
                      setTimeout(function() { setRefTonePlaying(null); }, 1600);
                    }
                  }, t('stem.singing.hear_target', '\uD83D\uDCA1 Hear Target')),
                  h('button', { type: 'button',
                    className: btnSecondary,
                    'aria-label': t('stem.singing.skip_this_interval', 'Skip this interval'),
                    onClick: function() {
                      stopRefTone();
                      setRefTonePlaying(null);
                      setIntervalActive(null);
                      setIntervalStreak(0);
                    }
                  }, t('stem.singing.skip', 'Skip'))
                )
              ),

              // Result
              intervalResult && h('div', { className: 'space-y-3' },
                h('div', {
                  className: 'text-center p-4 rounded-lg ' +
                    (isDark ? 'bg-green-900/30 border border-green-700' : 'bg-green-50 border border-green-200')
                },
                  h('div', { className: 'text-2xl mb-1' }, '\u2705'),
                  h('div', { className: headingClass + ' text-lg' },
                    intervalActive.interval.name + ' ' + intervalActive.direction.toUpperCase() + ' \u2014 Correct!'),
                  vsSongCue(t, intervalActive.interval.semitones, intervalActive.direction === 'down' ? -1 : 1) && h('p', { className: subTextClass + ' mt-1' }, vsSongCue(t, intervalActive.interval.semitones, intervalActive.direction === 'down' ? -1 : 1)),
                  h('div', { className: 'flex justify-center gap-6 mt-2' },
                    h('div', null,
                      h('div', { className: subTextClass }, t('stem.singing.accuracy', 'Accuracy')),
                      h('div', { className: headingClass }, intervalResult.centsOff + '\u00A2 off')),
                    h('div', null,
                      h('div', { className: subTextClass }, t('stem.singing.time', 'Time')),
                      h('div', { className: headingClass }, intervalResult.time.toFixed(1) + 's')),
                    h('div', null,
                      h('div', { className: subTextClass }, t('stem.singing.score', 'Score')),
                      h('div', { className: headingClass }, intervalResult.score))
                  )
                ),
                h('button', { type: 'button',
                  className: btnPrimary + ' w-full',
                  onClick: function() {
                    setIntervalActive(null);
                    setIntervalResult(null);
                    setTimeout(startNewInterval, 100);
                  }
                }, t('stem.singing.next_interval', '\u27A1\uFE0F Next Interval'))
              )
            ),

            // Score tracking per interval
            Object.keys(intervalScores).length > 0 && h('div', { className: cardClass },
              h('h3', { className: headingClass + ' text-sm mb-2 flex items-center gap-2' },
                '\uD83D\uDCCA', t('stem.singing.interval_accuracy', 'Interval Accuracy')),
              h('div', { className: 'space-y-1.5' },
                Object.keys(intervalScores).map(function(name) {
                  var sc = intervalScores[name];
                  var pct = sc.attempts > 0 ? Math.round((sc.correct / sc.attempts) * 100) : 0;
                  return h('div', {
                    key: name,
                    className: 'flex items-center gap-2'
                  },
                    h('span', { className: headingClass + ' text-xs w-28' }, name),
                    h('div', {
                      className: 'flex-1 h-3 rounded-full overflow-hidden ' + (isDark ? 'bg-slate-700' : 'bg-slate-200')
                    },
                      h('div', {
                        className: 'h-full rounded-full transition-all',
                        style: {
                          width: pct + '%',
                          backgroundColor: pct >= 80 ? '#22c55e' : pct >= 50 ? '#eab308' : '#ef4444'
                        }
                      })
                    ),
                    h('span', { className: subTextClass + ' w-14 text-right' },
                      sc.correct + '/' + sc.attempts + ' (' + pct + '%)')
                  );
                })
              )
            )
          );
        }

        // ════════════════════════════════════════
        // Tab 5: Vocal Health & Warm-ups
        // ════════════════════════════════════════

        function renderWarmups() {
          function startWarmup(exercise) {
            setWarmupActive(exercise);
            setWarmupTimer(0);
            warmupPlayingRef.current = true;

            // Start timer
            if (warmupTimerRefId.current) clearInterval(warmupTimerRefId.current);
            warmupTimerRefId.current = setInterval(function() {
              setWarmupTimer(function(prev) { return prev + 1; });
            }, 1000);

            // Play reference tones
            if (exercise.notes && exercise.notes.length > 0) {
              playNoteSequence(exercise.notes, 0.10);
            }
          }

          function completeWarmup() {
            if (warmupTimerRefId.current) {
              clearInterval(warmupTimerRefId.current);
              warmupTimerRefId.current = null;
            }
            stopRefTone();
            warmupPlayingRef.current = false;

            var newCount = warmUpsCompleted + 1;
            upd('warmUpsCompleted', newCount);
            setWarmupActive(null);
            setWarmupTimer(0);

            if (addToast) addToast(__alloT('stem.singing.warm_up_complete', 'Warm-up complete!'), 'success');
            if (stemBeep) { stemBeep(988, 0.06, 0.10); setTimeout(function() { stemBeep(1319, 0.16, 0.10); }, 70); }
            if (awardStemXP) awardStemXP('singing_warmup', 5, 'Singing: warm-up completed');
          }

          function cancelWarmup() {
            if (warmupTimerRefId.current) {
              clearInterval(warmupTimerRefId.current);
              warmupTimerRefId.current = null;
            }
            stopRefTone();
            warmupPlayingRef.current = false;
            setWarmupActive(null);
            setWarmupTimer(0);
          }

          function loadHealthTips() {
            if (healthLoading || !callGemini) return;
            setHealthLoading(true);
            var prompt = 'Give 6 short vocal health tips appropriate for a grade ' +
              (gradeLevel || 5) + ' student learning to sing. ' +
              'Cover: hydration, vocal rest, warning signs of strain, posture, breathing, and warm-up importance. ' +
              'Use simple, encouraging language. Format as a numbered list. Keep each tip to 1-2 sentences.';
            prompt += aiLanguageSuffix();
            callGemini(prompt).then(function(response) {
              setHealthTips(response);
              setHealthLoading(false);
            }).catch(function(err) {
              console.warn('[Singing] Health tips error:', err);
              setHealthTips('1. Drink water often to keep your vocal cords hydrated.\n2. Rest your voice if it feels tired or scratchy.\n3. If your throat hurts when singing, stop and rest.\n4. Stand up straight with shoulders relaxed for better breath support.\n5. Take deep belly breaths before singing.\n6. Always warm up before singing loudly or for a long time.');
              setHealthLoading(false);
            });
          }

          return h('div', { className: 'space-y-4' },
            h(VsWarmups, vsProps('warmups')),
            renderMicToggle(),

            // ── Interactive Vocal Anatomy ──
            h('div', { className: cardClass },
              h('button', { type: 'button',
                className: 'w-full flex items-center justify-between text-left',
                onClick: function() { setAnatomyOpen(!anatomyOpen); },
                'aria-expanded': anatomyOpen ? 'true' : 'false',
                'aria-controls': 'anatomy-panel'
              },
                h('h3', { className: headingClass + ' text-sm flex items-center gap-2' },
                  '\uD83E\uDEC1', t('stem.singing.vocal_anatomy_explorer', 'Vocal Anatomy Explorer')),
                h('span', { className: subTextClass + ' text-lg transition-transform ' + (anatomyOpen ? 'rotate-180' : '') },
                  '\u25BC')),

              anatomyOpen && h('div', {
                id: 'anatomy-panel',
                className: 'mt-4 space-y-4'
              },
                h('p', { className: subTextClass + ' mb-2' },
                  t('stem.singing.explore_how_your_body_makes_sound_clic', 'Explore how your body makes sound. Click a region to learn about it, or turn on animations to see it in action.')),

                // Canvas diagram
                h('div', { className: 'flex justify-center' },
                  h('canvas', { 
                    ref: anatomyCanvasRef,
                    width: 500,
                    height: 400,
                    tabIndex: 0,
                    role: 'img',
                    'aria-label': t('stem.singing.sagittal_cross_section_diagram_of_the_', 'Sagittal cross-section diagram of the human vocal tract. Use Left/Right arrows to cycle regions, Enter or Space to select.'),
                    className: 'rounded-lg border ' + (isDark ? 'border-slate-600' : 'border-slate-200') + ' focus:outline-none focus:ring-2 focus:ring-rose-400',
                    style: { maxWidth: '100%', height: 'auto', cursor: 'pointer' },
                    onClick: function(e) {
                      // Click-to-select region based on canvas position
                      var rect = e.target.getBoundingClientRect();
                      if (!rect || rect.width <= 0 || rect.height <= 0) return;
                      var x = (e.clientX - rect.left) / rect.width * 500;
                      var y = (e.clientY - rect.top) / rect.height * 400;
                      // Hit test regions by approximate bounding boxes
                      var hit = null;
                      if (y > 280 && y < 395) hit = 'lungs';
                      else if (y > 185 && y < 230) hit = 'larynx';
                      else if (y > 110 && y < 185 && x > 150) hit = 'pharynx';
                      else if (y < 70 && x < 200) hit = 'nasal';
                      else if (y > 70 && y < 140 && x < 170) hit = 'mouth';
                      else if (y > 95 && y < 130 && x > 150 && x < 190) hit = 'velum';
                      setAnatomyRegion(hit === anatomyRegion ? null : hit);
                    },
                    onKeyDown: function(e) {
                      if (e.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
                      var regionIds = ANATOMY_REGIONS.map(function(r) { return r.id; });
                      var currentIdx = anatomyRegion ? regionIds.indexOf(anatomyRegion) : -1;
                      if (e.key === 'ArrowRight') {
                        e.preventDefault();
                        var nextIdx = (currentIdx + 1) % regionIds.length;
                        setAnatomyRegion(regionIds[nextIdx]);
                        if (announceToSR) announceToSR(ANATOMY_REGIONS[nextIdx].label);
                      } else if (e.key === 'ArrowLeft') {
                        e.preventDefault();
                        var prevIdx = (currentIdx - 1 + regionIds.length) % regionIds.length;
                        setAnatomyRegion(regionIds[prevIdx]);
                        if (announceToSR) announceToSR(ANATOMY_REGIONS[prevIdx].label);
                      } else if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        if (currentIdx >= 0) {
                          // Toggle current region off/on
                          setAnatomyRegion(null);
                        } else {
                          setAnatomyRegion(regionIds[0]);
                          if (announceToSR) announceToSR(ANATOMY_REGIONS[0].label);
                        }
                      }
                    }
                  })
                ),

                // Animation controls
                h('div', { className: 'space-y-2' },
                  h('div', { className: headingClass + ' text-xs mb-1' }, t('stem.singing.animations', 'Animations')),
                  h('div', { className: 'flex flex-wrap gap-2' },
                    ['none', 'breathing', 'phonation', 'vowel'].map(function(mode) {
                      var labels = { none: 'None', breathing: 'Breathing', phonation: 'Phonation', vowel: 'Vowel Shaping' };
                      var icons = { none: '\u23F9', breathing: '\uD83C\uDF2C\uFE0F', phonation: '\uD83C\uDFB5', vowel: '\uD83D\uDDE3\uFE0F' };
                      var isActive = anatomyAnim === mode;
                      return h('button', { type: 'button',
                        key: mode,
                        className: 'px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors border ' +
                          (isActive
                            ? ('bg-rose-600 border-rose-500 text-white')
                            : (isDark ? 'transition-colors bg-slate-700 border-slate-600 text-slate-300 hover:bg-slate-600 active:scale-[0.97]' : 'transition-colors bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 active:scale-[0.97]')),
                        onClick: function() { setAnatomyAnim(mode); }
                      }, icons[mode] + ' ' + labels[mode]);
                    })
                  ),

                  // Phonation sub-controls: pitch toggle
                  anatomyAnim === 'phonation' && h('div', { className: 'flex items-center gap-3 mt-2 pl-1' },
                    h('span', { className: subTextClass }, 'Pitch:'),
                    h('button', { type: 'button',
                      className: 'px-3 py-1 rounded text-xs font-semibold transition-colors ' +
                        (!anatomyPitchHigh
                          ? ('bg-indigo-600 text-white')
                          : (isDark ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-600')),
                      onClick: function() { setAnatomyPitchHigh(false); }
                    }, t('stem.singing.low_pitch_slow_vibration', 'Low Pitch (slow vibration)')),
                    h('button', { type: 'button',
                      className: 'px-3 py-1 rounded text-xs font-semibold transition-colors ' +
                        (anatomyPitchHigh
                          ? ('bg-indigo-600 text-white')
                          : (isDark ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-600')),
                      onClick: function() { setAnatomyPitchHigh(true); }
                    }, t('stem.singing.high_pitch_fast_vibration', 'High Pitch (fast vibration)'))
                  ),

                  // Vowel sub-controls: vowel selector
                  anatomyAnim === 'vowel' && h('div', { className: 'flex items-center gap-2 mt-2 pl-1 flex-wrap' },
                    h('span', { className: subTextClass }, 'Vowel:'),
                    VOWEL_SHAPES.map(function(v, vi) {
                      var isActive = anatomyVowelIdx === vi;
                      return h('button', { type: 'button',
                        key: v.id,
                        className: 'px-3 py-1 rounded text-xs font-semibold transition-colors ' +
                          (isActive
                            ? ('bg-emerald-700 text-white')
                            : (isDark ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-600')),
                        onClick: function() { setAnatomyVowelIdx(vi); }
                      }, v.label);
                    })
                  )
                ),

                // Region selector buttons
                h('div', { className: 'space-y-2' },
                  h('div', { className: headingClass + ' text-xs mb-1' }, t('stem.singing.explore_a_region', 'Explore a Region')),
                  h('div', { className: 'flex flex-wrap gap-2' },
                    ANATOMY_REGIONS.map(function(region) {
                      var isActive = anatomyRegion === region.id;
                      return h('button', { type: 'button',
                        key: region.id,
                        className: 'px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border-2 ' +
                          (isActive
                            ? 'text-white shadow-md'
                            : (isDark ? 'transition-colors text-slate-300 hover:text-white' : 'transition-colors text-slate-600 hover:text-slate-900')),
                        style: isActive
                          ? { backgroundColor: region.color, borderColor: region.color }
                          : { borderColor: region.color + '60', backgroundColor: 'transparent' },
                        onClick: function() {
                          setAnatomyRegion(isActive ? null : region.id);
                        }
                      }, region.label);
                    })
                  )
                ),

                // Region explanation panel
                anatomyRegion && (function() {
                  var region = ANATOMY_REGIONS.find(function(r) { return r.id === anatomyRegion; });
                  if (!region) return null;
                  return h('div', {
                    className: 'p-4 rounded-lg border-l-4 ' +
                      (isDark ? 'bg-slate-700/50' : 'bg-slate-50'),
                    style: { borderLeftColor: region.color },
                    role: 'region',
                    'aria-label': region.label + ' information'
                  },
                    h('h4', {
                      className: headingClass + ' text-sm mb-2',
                      style: { color: region.color }
                    }, region.label),
                    h('div', { className: 'space-y-2 text-xs ' + (isDark ? 'text-slate-300' : 'text-slate-700') },
                      h('div', null,
                        h('span', { className: 'font-bold' }, t('stem.singing.what_is_it', 'What is it? ')),
                        region.what),
                      h('div', null,
                        h('span', { className: 'font-bold' }, t('stem.singing.role_in_singing', 'Role in singing: ')),
                        region.singing),
                      h('div', {
                        className: 'p-2 rounded ' + (isDark ? 'bg-amber-900/30' : 'bg-amber-50')
                      },
                        h('span', { className: 'font-bold' }, t('stem.singing.fun_fact', '\u2728 Fun fact: ')),
                        region.funFact),
                      h('div', {
                        className: 'p-2 rounded ' + (isDark ? 'bg-green-900/30' : 'bg-green-50')
                      },
                        h('span', { className: 'font-bold' }, t('stem.singing.try_this', '\uD83C\uDFAF Try this: ')),
                        region.tryThis),
                      region.injuries && h('div', {
                        className: 'p-2 rounded mt-1 ' + (isDark ? 'bg-red-900/30 border border-red-800/50' : 'bg-red-50 border border-red-200')
                      },
                        h('span', { className: 'font-bold ' + (isDark ? 'text-red-300' : 'text-red-700') }, t('stem.singing.common_injuries', '\u26A0\uFE0F Common injuries: ')),
                        region.injuries),
                      region.prevention && h('div', {
                        className: 'p-2 rounded mt-1 ' + (isDark ? 'bg-blue-900/30 border border-blue-800/50' : 'bg-blue-50 border border-blue-200')
                      },
                        h('span', { className: 'font-bold ' + (isDark ? 'text-blue-300' : 'text-blue-700') }, t('stem.singing.prevention', '\uD83D\uDEE1\uFE0F Prevention: ')),
                        region.prevention)
                    )
                  );
                })()
              )
            ),

            // Vocal Injuries & Prevention
            h('div', { className: cardClass },
              h('button', { type: 'button',
                className: 'w-full flex items-center justify-between text-left ' + headingClass + ' text-sm',
                'aria-expanded': d.injuriesOpen || false,
                onClick: function() { upd('injuriesOpen', !(d.injuriesOpen || false)); }
              },
                h('span', { className: 'flex items-center gap-2' }, '\uD83C\uDFE5', t('stem.singing.vocal_injuries_prevention', 'Vocal Injuries & Prevention')),
                h('span', { className: 'text-lg' }, (d.injuriesOpen ? '\u25B2' : '\u25BC'))),
              (d.injuriesOpen || false) && h('div', { className: 'mt-4 space-y-4' },
                // Prevention tips grid
                h('div', null,
                  h('h4', { className: headingClass + ' text-xs mb-2 flex items-center gap-2' },
                    '\uD83D\uDEE1\uFE0F', t('stem.singing.top_prevention_tips', 'Top Prevention Tips')),
                  h('div', { className: 'grid grid-cols-1 sm:grid-cols-2 gap-2' },
                    PREVENTION_TIPS.map(function(tip, tipIdx) {
                      var priorityColor = tip.priority === 'critical'
                        ? (isDark ? 'border-red-500 bg-red-900/20' : 'border-red-300 bg-red-50')
                        : tip.priority === 'essential'
                          ? (isDark ? 'border-amber-500 bg-amber-900/20' : 'border-amber-300 bg-amber-50')
                          : (isDark ? 'border-slate-600 bg-slate-700/30' : 'border-slate-200 bg-slate-50');
                      return h('div', {
                        key: tip.title,
                        className: 'p-3 rounded-lg border ' + priorityColor
                      },
                        h('div', { className: 'flex items-center gap-2 mb-1' },
                          h('span', { className: 'text-lg' }, tip.icon),
                          h('span', { className: 'font-bold text-xs ' + (isDark ? 'text-white' : 'text-slate-800') }, __alloT('stem.singing.prevention_' + tipIdx + '_title', tip.title)),
                          tip.priority === 'critical' && h('span', {
                            className: 'text-[0.6875rem] font-bold uppercase px-1.5 py-0.5 rounded ' +
                              (isDark ? 'bg-red-600 text-white' : 'bg-red-100 text-red-700')
                          }, t('stem.singing.critical', 'Critical'))),
                        h('p', { className: 'text-[0.6875rem] leading-relaxed ' + (isDark ? 'text-slate-300' : 'text-slate-600') }, __alloT('stem.singing.prevention_' + tipIdx + '_tip', tip.tip)));
                    }))),
                // Common injuries reference
                h('div', { className: 'mt-3' },
                  h('h4', { className: headingClass + ' text-xs mb-2 flex items-center gap-2' },
                    '\u26A0\uFE0F', t('stem.singing.common_vocal_injuries', 'Common Vocal Injuries')),
                  h('p', { className: subTextClass + ' text-[0.6875rem] mb-2 italic' },
                    t('stem.singing.understanding_these_conditions_helps_y', 'Understanding these conditions helps you recognize warning signs early. If you experience persistent symptoms, see a doctor.')),
                  h('div', { className: 'space-y-2' },
                    VOCAL_INJURIES.map(function(injury) {
                      var isExpanded = d.expandedInjury === injury.name;
                      var sevColor = injury.severity === 'serious'
                        ? (isDark ? 'text-red-400' : 'text-red-600')
                        : injury.severity === 'moderate'
                          ? (isDark ? 'text-amber-400' : 'text-amber-600')
                          : (isDark ? 'text-blue-400' : 'text-blue-600');
                      return h('div', {
                        key: injury.name,
                        className: 'rounded-lg border ' + (isDark ? 'border-slate-600 bg-slate-700/30' : 'border-slate-200 bg-white')
                      },
                        h('button', { type: 'button',
                          className: 'w-full p-3 flex items-center justify-between text-left',
                          'aria-expanded': isExpanded,
                          onClick: function() { upd('expandedInjury', isExpanded ? null : injury.name); }
                        },
                          h('span', { className: 'flex items-center gap-2' },
                            h('span', { className: 'text-lg' }, injury.emoji),
                            h('span', { className: 'font-bold text-xs ' + (isDark ? 'text-white' : 'text-slate-800') }, injury.name),
                            h('span', {
                              className: 'text-[0.6875rem] font-bold uppercase px-1.5 py-0.5 rounded ml-1 ' +
                                (injury.severity === 'serious' ? (isDark ? 'bg-red-900/50 text-red-300' : 'bg-red-100 text-red-700')
                                  : injury.severity === 'moderate' ? (isDark ? 'bg-amber-900/50 text-amber-300' : 'bg-amber-100 text-amber-700')
                                    : (isDark ? 'bg-blue-900/50 text-blue-300' : 'bg-blue-100 text-blue-700'))
                            }, injury.severity)),
                          h('span', { className: 'text-xs' }, isExpanded ? '\u25B2' : '\u25BC')),
                        isExpanded && h('div', {
                          className: 'px-3 pb-3 space-y-2 text-[0.6875rem] leading-relaxed ' + (isDark ? 'text-slate-300' : 'text-slate-600')
                        },
                          h('div', null, h('span', { className: 'font-bold' }, t('stem.singing.what_is_it_2', 'What is it? ')), injury.what),
                          h('div', null, h('span', { className: 'font-bold' }, 'Causes: '), injury.causes),
                          h('div', null, h('span', { className: 'font-bold' }, 'Symptoms: '), injury.symptoms),
                          h('div', null, h('span', { className: 'font-bold' }, t('stem.singing.who_gets_it', 'Who gets it? ')), injury.whoGetsIt),
                          h('div', {
                            className: 'p-2 rounded ' + (isDark ? 'bg-green-900/30 border border-green-800/50' : 'bg-green-50 border border-green-200')
                          },
                            h('span', { className: 'font-bold ' + (isDark ? 'text-green-300' : 'text-green-700') }, t('stem.singing.treatment', '\uD83D\uDC8A Treatment: ')),
                            injury.treatment)));
                    })),
                  h('div', {
                    className: 'mt-3 p-3 rounded-lg text-center text-xs italic ' +
                      (isDark ? 'bg-violet-900/30 text-violet-300 border border-violet-700' : 'bg-violet-50 text-violet-700 border border-violet-200')
                  },
                    t('stem.singing.this_information_is_educational_only_i', '\uD83D\uDC68\u200D\u2695\uFE0F This information is educational only. It is not medical advice. If you have concerns about your voice, see an otolaryngologist (ENT doctor) or speech-language pathologist.')))
              )
            ),

            // Warm-up exercises
            h('div', { className: cardClass },
              h('h3', { className: headingClass + ' text-sm mb-3 flex items-center gap-2' },
                '\uD83C\uDFB6', t('stem.singing.vocal_warm_ups', 'Vocal Warm-ups')),
              h('p', { className: subTextClass + ' mb-3' },
                'Complete a warm-up before singing practice. Reference tones play to guide you. ' +
                '(' + warmUpsCompleted + ' completed so far)'),

              warmupActive && h('div', {
                className: 'p-4 rounded-lg mb-3 ' +
                  (isDark ? 'bg-rose-900/30 border border-rose-700' : 'bg-rose-50 border border-rose-200')
              },
                h('div', { className: 'flex items-center gap-2 mb-2' },
                  h('span', { className: 'text-xl' }, warmupActive.icon),
                  h('span', { className: headingClass + ' text-sm' }, warmupActive.label)),
                h('p', { className: subTextClass + ' mb-2 italic' }, warmupActive.desc),
                h('div', { className: 'flex items-center gap-4' },
                  h('div', null,
                    h('span', { className: subTextClass }, 'Time: '),
                    h('span', { className: headingClass }, warmupTimer + 's')),
                  h('div', {
                    className: 'flex-1 h-2 rounded-full ' + (isDark ? 'bg-slate-700' : 'bg-slate-200')
                  },
                    h('div', {
                      className: 'h-full rounded-full bg-rose-500 transition-all',
                      style: { width: Math.min(100, (warmupTimer / warmupActive.duration) * 100) + '%' }
                    })
                  )
                ),
                h('div', { className: 'flex gap-2 mt-3' },
                  h('button', { type: 'button',
                    className: btnPrimary,
                    onClick: completeWarmup
                  }, t('stem.singing.complete', '\u2705 Complete')),
                  h('button', { type: 'button',
                    className: btnSecondary,
                    onClick: function() {
                      // Replay reference tones
                      if (warmupActive.notes && warmupActive.notes.length > 0) {
                        playNoteSequence(warmupActive.notes, 0.10);
                      }
                    }
                  }, t('stem.singing.replay_tones', '\uD83D\uDD01 Replay Tones')),
                  h('button', { type: 'button',
                    className: btnSecondary,
                    'aria-label': t('stem.singing.cancel_warm_up_exercise', 'Cancel warm-up exercise'),
                    onClick: cancelWarmup
                  }, t('stem.singing.cancel_4', 'Cancel')))
              ),

              !warmupActive && h('div', { className: 'grid gap-2' },
                WARMUP_EXERCISES.map(function(ex) {
                  return h('button', { type: 'button',
                    key: ex.id,
                    className: 'text-left p-3 rounded-lg border transition-colors ' +
                      (isDark ? 'transition-colors border-slate-600 bg-slate-700 hover:bg-slate-600 active:scale-[0.97]' : 'transition-colors border-slate-200 bg-slate-50 hover:bg-slate-100 active:scale-[0.97]'),
                    onClick: function() { var fx = Object.assign({}, ex, { notes: vsFitNotes(ex.notes) }); if (typeof window !== 'undefined' && window.__vsTest) window.__vsTest.warmup = fx; startWarmup(fx); }
                  },
                    h('div', { className: 'flex items-center gap-2 mb-1' },
                      h('span', { className: 'text-lg' }, ex.icon),
                      h('span', { className: headingClass + ' text-sm' }, ex.label),
                      h('span', { className: subTextClass + ' ml-auto' }, '~' + ex.duration + 's')),
                    h('div', { className: subTextClass }, __alloT('stem.singing.' + (ex.id) + '_desc', ex.desc))
                  );
                })
              )
            ),

            // Vocal health tips (AI-generated)
            callGemini && h('div', { className: cardClass },
              h('h3', { className: headingClass + ' text-sm mb-3 flex items-center gap-2' },
                '\u2764\uFE0F', t('stem.singing.vocal_health_tips', 'Vocal Health Tips')),

              !healthTips && !healthLoading && h('div', { className: 'space-y-2' },
                h('p', { className: subTextClass },
                  t('stem.singing.get_personalized_vocal_health_tips_app', 'Get personalized vocal health tips appropriate for your grade level.')),
                h('button', { type: 'button',
                  className: btnPrimary,
                  onClick: loadHealthTips
                }, t('stem.singing.get_tips', '\uD83D\uDCA1 Get Tips'))
              ),

              healthLoading && h('div', {
                className: 'text-center py-4 ' + subTextClass,
                role: 'status'
              }, t('stem.singing.loading_tips', 'Loading tips...')),

              healthTips && h('div', { className: 'space-y-2' },
                h('div', {
                  className: 'text-sm whitespace-pre-wrap ' + (isDark ? 'text-slate-300' : 'text-slate-700'),
                  style: { lineHeight: '1.6' }
                }, healthTips),
                h('button', { type: 'button',
                  className: btnSecondary + ' mt-2',
                  onClick: function() {
                    setHealthTips(null);
                    loadHealthTips();
                  }
                }, t('stem.singing.refresh_tips', '\uD83D\uDD01 Refresh Tips'))
              )
            ),

            // Quick reference: breathing diagram
            h('details', { 'data-singing-breathing': 'true', className: cardClass },
              h('summary', { className: headingClass + ' text-sm cursor-pointer select-none' },
                '\uD83C\uDF2C\uFE0F ' + t('stem.singing.breathing_for_singing', 'Breathing for Singing')),
              h('div', { className: 'grid grid-cols-3 gap-3 text-center mt-2' },
                h('div', {
                  className: 'p-3 rounded-lg ' + (isDark ? 'bg-blue-900/30' : 'bg-blue-50')
                },
                  h('div', { className: 'text-2xl mb-1' }, '\u2B07\uFE0F'),
                  h('div', { className: headingClass + ' text-xs' }, t('stem.singing.1_inhale', '1. Inhale')),
                  h('div', { className: subTextClass }, t('stem.singing.breathe_deep_into_your_belly_diaphragm', 'Breathe deep into your belly (diaphragm), not your chest.'))),
                h('div', {
                  className: 'p-3 rounded-lg ' + (isDark ? 'bg-green-900/30' : 'bg-green-50')
                },
                  h('div', { className: 'text-2xl mb-1' }, '\u23F8\uFE0F'),
                  h('div', { className: headingClass + ' text-xs' }, t('stem.singing.2_support', '2. Support')),
                  h('div', { className: subTextClass }, t('stem.singing.keep_your_core_engaged_to_control_airf', 'Keep your core engaged to control airflow while singing.'))),
                h('div', {
                  className: 'p-3 rounded-lg ' + (isDark ? 'bg-purple-900/30' : 'bg-purple-50')
                },
                  h('div', { className: 'text-2xl mb-1' }, '\uD83C\uDF0A'),
                  h('div', { className: headingClass + ' text-xs' }, t('stem.singing.3_release', '3. Release')),
                  h('div', { className: subTextClass }, t('stem.singing.let_the_air_flow_smoothly_and_evenly_t', 'Let the air flow smoothly and evenly through your vocal folds.')))
              )
            ),

            // Posture tips
            h('details', { 'data-singing-posture': 'true', className: cardClass },
              h('summary', { className: headingClass + ' text-sm cursor-pointer select-none' },
                '\uD83E\uDDD1\u200D\uD83C\uDFA4 ' + t('stem.singing.singing_posture', 'Singing Posture')),
              h('div', { className: 'space-y-2 mt-2' },
                h('div', { className: 'flex items-start gap-2' },
                  h('span', null, '\u2705'),
                  h('span', { className: 'text-xs ' + (isDark ? 'text-slate-300' : 'text-slate-600') },
                    t('stem.singing.feet_shoulder_width_apart_weight_balan', 'Feet shoulder-width apart, weight balanced evenly'))),
                h('div', { className: 'flex items-start gap-2' },
                  h('span', null, '\u2705'),
                  h('span', { className: 'text-xs ' + (isDark ? 'text-slate-300' : 'text-slate-600') },
                    t('stem.singing.shoulders_relaxed_and_rolled_back_not_', 'Shoulders relaxed and rolled back (not hunched)'))),
                h('div', { className: 'flex items-start gap-2' },
                  h('span', null, '\u2705'),
                  h('span', { className: 'text-xs ' + (isDark ? 'text-slate-300' : 'text-slate-600') },
                    t('stem.singing.chin_level_not_tilted_up_or_down', 'Chin level \u2014 not tilted up or down'))),
                h('div', { className: 'flex items-start gap-2' },
                  h('span', null, '\u2705'),
                  h('span', { className: 'text-xs ' + (isDark ? 'text-slate-300' : 'text-slate-600') },
                    t('stem.singing.jaw_relaxed_and_slightly_dropped_when_', 'Jaw relaxed and slightly dropped when singing'))),
                h('div', { className: 'flex items-start gap-2' },
                  h('span', null, '\u274C'),
                  h('span', { className: 'text-xs ' + (isDark ? 'text-slate-300' : 'text-slate-600') },
                    t('stem.singing.avoid_locking_knees_tensing_neck_or_cl', 'Avoid: locking knees, tensing neck, or clenching jaw')))
              )
            )
          );
        }

        // ════════════════════════════════════════
        // Tab 6: Sight Reading
        // ════════════════════════════════════════

        function renderSightReading() {
          // Exercise source buttons, shared by the classic trainer and the Levels trainer.
          function srSourceTabs() {
            return h('div', { className: 'flex flex-wrap gap-1 mb-3' },
                h('button', { type: 'button',
                  className: 'px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ' +
                    (srSource === 'levels'
                      ? (isDark ? 'bg-rose-600 text-white' : 'bg-rose-700 text-white')
                      : (isDark ? 'transition-colors bg-slate-700 text-slate-300 hover:bg-slate-600 active:scale-[0.97]' : 'transition-colors bg-slate-100 text-slate-600 hover:bg-slate-200 active:scale-[0.97]')),
                  'aria-pressed': srSource === 'levels' ? 'true' : 'false',
                  onClick: function() { setSrSource('levels'); }
                }, t('stem.singing.vs_levels', 'Levels 1–6')),
                h('button', { type: 'button',
                  className: 'px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ' +
                    (srSource === 'generate'
                      ? (isDark ? 'bg-rose-600 text-white' : 'bg-rose-700 text-white')
                      : (isDark ? 'transition-colors bg-slate-700 text-slate-300 hover:bg-slate-600 active:scale-[0.97]' : 'transition-colors bg-slate-100 text-slate-600 hover:bg-slate-200 active:scale-[0.97]')),
                  onClick: function() { setSrSource('generate'); }
                }, t('stem.singing.random', 'Random')),
                h('button', { type: 'button',
                  className: 'px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ' +
                    (srSource === 'melody'
                      ? (isDark ? 'bg-rose-600 text-white' : 'bg-rose-700 text-white')
                      : (isDark ? 'transition-colors bg-slate-700 text-slate-300 hover:bg-slate-600 active:scale-[0.97]' : 'transition-colors bg-slate-100 text-slate-600 hover:bg-slate-200 active:scale-[0.97]')),
                  onClick: function() { setSrSource('melody'); }
                }, t('stem.singing.melodies', 'Melodies')),
                callGemini && h('button', { type: 'button',
                  className: 'px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ' +
                    (srSource === 'ai'
                      ? (isDark ? 'bg-rose-600 text-white' : 'bg-rose-700 text-white')
                      : (isDark ? 'transition-colors bg-slate-700 text-slate-300 hover:bg-slate-600 active:scale-[0.97]' : 'transition-colors bg-slate-100 text-slate-600 hover:bg-slate-200 active:scale-[0.97]')),
                  onClick: function() { setSrSource('ai'); }
                }, t('stem.singing.ai_generate', 'AI Generate'))
              );
          }

          if (srSource === 'levels') {
            return h('div', { className: 'space-y-4' },
              h('div', { className: cardClass },
                h('h3', { className: headingClass + ' text-sm mb-3 flex items-center gap-2' }, '\uD83C\uDFBC', t('stem.singing.sight_reading_trainer', 'Sight Reading Trainer')),
                srSourceTabs(),
                h('p', { className: subTextClass }, t('stem.singing.vs_levels_intro', 'A new melody every time, written for your voice. Sing it in time after a count-in, and every note is checked.'))),
              h(VsSightLevels, vsProps('sight')));
          }
          // Persisted scores
          var srScores = d.sightReadScores || {}; // { easy: {stars, time}, medium: ..., hard: ... }

          function loadExercise() {
            var notes;
            if (srSource === 'melody') {
              var mel = SIGHT_READ_MELODIES.find(function(m) { return m.id === srMelodyId; });
              notes = mel ? mel.notes.slice() : SIGHT_READ_MELODIES[0].notes.slice();
            } else {
              notes = generateSightReadExercise(srDifficulty, vsVoice.fit ? vsVoice : null);
            }
            setSrNotes(notes);
            setSrMode('idle');
            setSrCurrentIdx(-1);
            setSrResults([]);
            resetHold(srLockedRef);
            srAttemptsRef.current = 0;
            srCentsAccRef.current = 0;
            srCentsSamplesRef.current = 0;
            setSrStartTime(null);
          }

          function loadAiExercise() {
            if (!callGemini || srAiLoading) return;
            setSrAiLoading(true);
            var prompt = 'Generate a sight-reading singing exercise for a grade ' +
              (gradeLevel || 5) + ' student. Difficulty: ' + srDifficulty + '. ' +
              'Return ONLY a JSON array of objects, each with "midi" (MIDI note number, e.g. 60=C4) and "dur" (duration in beats, 1=quarter, 2=half, 4=whole). ' +
              'Use notes in C major (no sharps/flats for easy, some for medium/hard). ' +
              'Easy: 4-8 notes C4-C5. Medium: 6-12 notes B3-G5. Hard: 8-16 notes A3-A5. ' +
              'Prefer stepwise motion with occasional leaps. Return ONLY the JSON array, no other text.';
            prompt += aiLanguageSuffix();
            callGemini(prompt).then(function(response) {
              try {
                // Extract JSON from response
                var jsonStr = response;
                var match = response.match(/\[[\s\S]*\]/);
                if (match) jsonStr = match[0];
                var parsed = _singSafeJsonParse(jsonStr, null);
                var validNotes = Array.isArray(parsed) ? parsed.filter(function(n) {
                  return n && typeof n === 'object' && Number.isFinite(Number(n.midi)) && Number(n.midi) >= 21 && Number(n.midi) <= 108;
                }).map(function(n) {
                  return { midi: Math.round(Number(n.midi)), dur: (Number.isFinite(Number(n.dur)) && Number(n.dur) > 0) ? Math.min(8, Number(n.dur)) : 1 };
                }) : [];
                if (validNotes.length > 0) {
                  setSrNotes(validNotes);
                  setSrMode('idle');
                  setSrCurrentIdx(-1);
                  setSrResults([]);
                  if (addToast) addToast(__alloT('stem.singing.ai_exercise_generated', 'AI exercise generated!'), 'success');
                } else {
                  throw new Error('Invalid format');
                }
              } catch(e) {
                console.warn('[Singing] AI exercise parse error:', e);
                if (addToast) addToast(__alloT('stem.singing.could_not_parse_ai_response_using_rand', 'Could not parse AI response. Using random exercise.'), 'warning');
                setSrNotes(generateSightReadExercise(srDifficulty, vsVoice.fit ? vsVoice : null));
                setSrMode('idle');
                setSrCurrentIdx(-1);
                setSrResults([]);
              }
              setSrAiLoading(false);
            }).catch(function(err) {
              console.warn('[Singing] AI exercise error:', err);
              if (addToast) addToast(__alloT('stem.singing.ai_unavailable_using_random_exercise', 'AI unavailable. Using random exercise.'), 'warning');
              setSrNotes(generateSightReadExercise(srDifficulty, vsVoice.fit ? vsVoice : null));
              setSrMode('idle');
              setSrCurrentIdx(-1);
              setSrResults([]);
              setSrAiLoading(false);
            });
          }

          function startPreview() {
            if (!srNotes || srNotes.length === 0) return;
            setSrMode('preview');
            setSrCurrentIdx(0);
            var beatDur = 60 / srTempo; // seconds per beat
            var idx = 0;

            function playNext() {
              if (idx >= srNotes.length) {
                setSrMode('idle');
                setSrCurrentIdx(-1);
                stopRefTone();
                srPreviewTimerRef.current = null;
                return;
              }
              var note = srNotes[idx];
              var durSec = note.dur * beatDur;
              setSrCurrentIdx(idx);
              playMidiNote(note.midi, durSec * 0.9, 0.12);
              idx++;
              srPreviewTimerRef.current = setTimeout(playNext, durSec * 1000);
            }
            playNext();
          }

          function stopPreview() {
            if (srPreviewTimerRef.current) {
              clearTimeout(srPreviewTimerRef.current);
              srPreviewTimerRef.current = null;
            }
            stopRefTone();
            setSrMode('idle');
            setSrCurrentIdx(-1);
          }

          function startSinging() {
            if (!srNotes || srNotes.length === 0) return;
            if (!isRecording) {
              if (addToast) addToast(__alloT('stem.singing.start_your_microphone_first_4', 'Start your microphone first!'), 'warning');
              return;
            }
            setSrMode('singing');
            setSrCurrentIdx(0);
            setSrResults([]);
            setSrStartTime(Date.now());
            resetHold(srLockedRef);
            srAttemptsRef.current = 0;
            srCentsAccRef.current = 0;
            srCentsSamplesRef.current = 0;
            if (announceToSR) announceToSR(__alloT('stem.singing.sight_reading_started_sing_each_note_s', 'Sight reading started. Sing each note shown on the staff.'));
          }

          function stopSinging() {
            setSrMode('idle');
            setSrCurrentIdx(-1);
            stopRefTone();
          }

          // Compute final score when done
          var finalScore = null;
          if (srMode === 'done' && srResults.length > 0 && srNotes) {
            var correctFirst = srResults.filter(function(r) { return r.correct; }).length;
            var totalNotes = srNotes.length;
            var elapsed = srStartTime ? Math.round((Date.now() - srStartTime) / 1000) : 0;
            var avgCents = Math.round(srResults.reduce(function(s, r) { return s + r.cents; }, 0) / srResults.length);
            var errors = totalNotes - correctFirst;
            var stars = errors === 0 ? 3 : errors <= 2 ? 2 : 1;

            finalScore = {
              correctFirst: correctFirst,
              total: totalNotes,
              time: elapsed,
              avgCents: avgCents,
              stars: stars
            };

            // Persist best score
            var diffKey = srSource === 'melody' ? srMelodyId : srDifficulty;
            var prevBest = srScores[diffKey];
            if (!prevBest || stars > prevBest.stars || (stars === prevBest.stars && elapsed < prevBest.time)) {
              var newScores = Object.assign({}, srScores);
              newScores[diffKey] = { stars: stars, time: elapsed, correctFirst: correctFirst, total: totalNotes };
              upd('sightReadScores', newScores);
            }
          }

          // Current target note info
          var currentTargetInfo = (srNotes && srCurrentIdx >= 0 && srCurrentIdx < srNotes.length)
            ? midiToNoteName(srNotes[srCurrentIdx].midi)
            : null;

          return h('div', { className: 'space-y-4' },
            renderMicToggle(),

            // Exercise source selector
            h('div', { className: cardClass },
              h('h3', { className: headingClass + ' text-sm mb-3 flex items-center gap-2' },
                '\uD83C\uDFBC', t('stem.singing.sight_reading_trainer', 'Sight Reading Trainer')),
              h('p', { className: subTextClass + ' mb-3' },
                t('stem.singing.read_the_notes_on_the_staff_and_sing_t', 'Read the notes on the staff and sing them in order. Real-time pitch detection checks your accuracy.')),

              srSourceTabs(),

              // Difficulty selector (for generate & ai modes)
              (srSource === 'generate' || srSource === 'ai') && h('div', { className: 'flex items-center gap-3 mb-3' },
                h('label', { className: subTextClass }, 'Difficulty:'),
                h('div', { className: 'flex gap-1' },
                  ['easy', 'medium', 'hard'].map(function(lvl) {
                    var colors = { easy: '#166534', medium: '#a16207', hard: '#b91c1c' };
                    var isActive = srDifficulty === lvl;
                    return h('button', { type: 'button',
                      key: lvl,
                      className: 'px-3 py-1.5 rounded-lg text-xs font-bold transition-colors motion-reduce:transition-none ' +
                        (isActive
                          ? 'text-white'
                          : (isDark ? 'transition-colors bg-slate-700 text-slate-300 hover:bg-slate-600 active:scale-[0.97]' : 'transition-colors bg-slate-100 text-slate-600 hover:bg-slate-200 active:scale-[0.97]')),
                      style: isActive ? { backgroundColor: colors[lvl] } : {},
                      onClick: function() { setSrDifficulty(lvl); }
                    }, lvl.charAt(0).toUpperCase() + lvl.slice(1));
                  })
                ),
                // Show best score badge
                srScores[srDifficulty] && h('span', {
                  className: 'text-xs font-bold ' + (isDark ? 'text-yellow-300' : 'text-yellow-600')
                }, '\u2B50'.repeat(srScores[srDifficulty].stars))
              ),

              // Melody selector (for melody mode)
              srSource === 'melody' && h('div', { className: 'mb-3' },
                h('label', { className: subTextClass + ' block mb-1' }, t('stem.singing.choose_a_melody', 'Choose a melody:')),
                h('div', { className: 'grid grid-cols-2 gap-1.5' },
                  SIGHT_READ_MELODIES.map(function(mel) {
                    var isActive = srMelodyId === mel.id;
                    var bestMel = srScores[mel.id];
                    return h('button', { type: 'button',
                      key: mel.id,
                      className: 'text-left px-3 py-2 rounded-lg text-xs font-semibold transition-colors ' +
                        (isActive
                          ? (isDark ? 'bg-rose-600 text-white' : 'bg-rose-700 text-white')
                          : (isDark ? 'transition-colors bg-slate-700 text-slate-300 hover:bg-slate-600 active:scale-[0.97]' : 'transition-colors bg-slate-100 text-slate-600 hover:bg-slate-200 active:scale-[0.97]')),
                      onClick: function() { setSrMelodyId(mel.id); }
                    },
                      h('span', null, mel.label),
                      bestMel && h('span', { className: 'ml-2' }, '\u2B50'.repeat(bestMel.stars)),
                      h('span', { className: 'ml-1 opacity-60' }, '(' + mel.notes.length + ' notes)')
                    );
                  })
                )
              ),

              // Generate / Load button
              h('div', { className: 'flex gap-2' },
                srSource !== 'ai' && h('button', { type: 'button',
                  className: btnPrimary,
                  onClick: loadExercise
                }, srNotes ? '\uD83D\uDD01 New Exercise' : '\uD83C\uDFBC Load Exercise'),
                srSource === 'ai' && h('button', { type: 'button',
                  className: btnPrimary,
                  disabled: srAiLoading,
                  onClick: loadAiExercise
                }, srAiLoading ? 'Generating...' : '\u2728 Generate with AI')
              )
            ),

            // Staff notation canvas
            srNotes && h('div', { className: cardClass },
              h('h3', { className: headingClass + ' text-sm mb-2 flex items-center gap-2' },
                '\uD83C\uDFB5', t('stem.singing.staff', 'Staff')),
              h('canvas', { tabIndex: 0, 
                ref: sightReadCanvasRef,
                width: 700,
                height: 160,
                className: 'w-full rounded border ' + (isDark ? 'border-slate-600' : 'border-slate-200'),
                role: 'img',
                'aria-label': __alloFmt('stem.singing.aria_staff_notation', 'Staff notation showing sight reading exercise with {count} notes', { count: srNotes.length })
              }),

              // Current note display during singing
              srMode === 'singing' && currentTargetInfo && h('div', {
                className: 'flex items-center justify-between mt-2'
              },
                h('div', null,
                  h('span', { className: subTextClass }, 'Target: '),
                  h('span', { className: headingClass + ' text-lg', style: { color: '#eab308' } },
                    currentTargetInfo.str)),
                currentNote.midi > 0 && h('div', null,
                  h('span', { className: subTextClass }, 'You: '),
                  h('span', {
                    className: 'font-bold text-lg tracking-tight',
                    style: { color: Math.abs(currentNote.midi - srNotes[srCurrentIdx].midi) * 100 <= 25 ? '#22c55e' : '#ef4444' }
                  }, currentNote.note + currentNote.octave)),
                h('div', null,
                  h('span', { className: subTextClass }, t('stem.singing.note', 'Note ')),
                  h('span', { className: headingClass }, (srCurrentIdx + 1) + '/' + srNotes.length))
              )
            ),

            // Controls: Preview + Sing
            srNotes && h('div', { className: cardClass },
              h('div', { className: 'flex flex-wrap items-center gap-3' },
                // Preview controls
                srMode === 'idle' && h('button', { type: 'button',
                  className: btnSecondary + ' flex items-center gap-1',
                  onClick: startPreview
                }, '\uD83D\uDD0A', t('stem.singing.preview', ' Preview')),

                srMode === 'preview' && h('button', { type: 'button',
                  className: btnDanger + ' flex items-center gap-1',
                  onClick: stopPreview
                }, '\u23F9', t('stem.singing.stop_preview', ' Stop Preview')),

                // Sing controls
                (srMode === 'idle' || srMode === 'done') && h('button', { type: 'button',
                  className: btnPrimary + ' flex items-center gap-1',
                  onClick: startSinging
                }, '\uD83C\uDFA4', srMode === 'done' ? ' Try Again' : ' Start Singing'),

                srMode === 'singing' && h('button', { type: 'button',
                  className: btnDanger + ' flex items-center gap-1',
                  onClick: stopSinging
                }, '\u23F9', t('stem.singing.stop', ' Stop')),

                // Tempo slider
                h('div', { className: 'flex items-center gap-2 ml-auto' },
                  h('label', { className: subTextClass }, 'Tempo:'),
                  h('input', {
                    type: 'range', 'aria-valuetext': srTempo + ' BPM', 
                    min: 40,
                    max: 120,
                    value: srTempo,
                    onChange: function(e) { setSrTempo(parseInt(e.target.value, 10)); },
                    className: 'w-24 accent-rose-500',
                    'aria-label': t('stem.singing.preview_tempo', 'Preview tempo')
                  }),
                  h('span', { className: headingClass + ' text-xs w-12 text-right' }, srTempo + ' BPM')
                )
              ),

              // Hear current target note button during singing
              srMode === 'singing' && currentTargetInfo && h('div', { className: 'mt-2' },
                h('button', { type: 'button',
                  className: btnSecondary + ' text-xs',
                  onClick: function() {
                    if (srNotes && srCurrentIdx >= 0 && srCurrentIdx < srNotes.length) {
                      playMidiNote(srNotes[srCurrentIdx].midi, 1.5, 0.12);
                    }
                  }
                }, t('stem.singing.hear_target_note', '\uD83D\uDCA1 Hear Target Note'))
              )
            ),

            // Score display when done
            srMode === 'done' && finalScore && h('div', { className: cardClass },
              h('div', {
                className: 'text-center p-4 rounded-lg ' +
                  (isDark ? 'bg-green-900/30 border border-green-700' : 'bg-green-50 border border-green-200')
              },
                h('div', { className: 'text-3xl mb-2' },
                  '\u2B50'.repeat(finalScore.stars) + '\u2606'.repeat(3 - finalScore.stars)),
                h('div', { className: headingClass + ' text-lg mb-3' }, t('stem.singing.exercise_complete', 'Exercise Complete!')),
                h('div', { className: 'grid grid-cols-4 gap-4' },
                  h('div', null,
                    h('div', { className: subTextClass }, t('stem.singing.correct_1st_try', 'Correct 1st Try')),
                    h('div', { className: headingClass + ' text-xl' },
                      finalScore.correctFirst + '/' + finalScore.total)),
                  h('div', null,
                    h('div', { className: subTextClass }, t('stem.singing.avg_deviation', 'Avg. Deviation')),
                    h('div', { className: headingClass + ' text-xl' },
                      finalScore.avgCents + '\u00A2')),
                  h('div', null,
                    h('div', { className: subTextClass }, t('stem.singing.time_2', 'Time')),
                    h('div', { className: headingClass + ' text-xl' },
                      finalScore.time + 's')),
                  h('div', null,
                    h('div', { className: subTextClass }, t('stem.singing.stars', 'Stars')),
                    h('div', { className: headingClass + ' text-xl' },
                      finalScore.stars + '/3'))
                ),
                h('div', { className: 'mt-3 ' + subTextClass },
                  finalScore.stars === 3 ? 'Perfect! All notes correct on the first try!' :
                  finalScore.stars === 2 ? 'Great job! Only a couple of tricky spots.' :
                  'You finished it! Keep practicing and you will get better.')
              )
            ),

            // Per-note result breakdown when done
            srMode === 'done' && srResults.length > 0 && srNotes && h('div', { className: cardClass },
              h('h3', { className: headingClass + ' text-sm mb-2 flex items-center gap-2' },
                '\uD83D\uDCCA', t('stem.singing.note_by_note_results', 'Note-by-Note Results')),
              h('div', { className: 'flex flex-wrap gap-1.5' },
                srResults.map(function(r, idx) {
                  var nInfo = midiToNoteName(srNotes[idx].midi);
                  return h('div', {
                    key: idx,
                    className: 'flex flex-col items-center p-2 rounded-lg text-xs ' +
                      (r.correct
                        ? (isDark ? 'bg-green-900/40 border border-green-700' : 'bg-green-50 border border-green-200')
                        : (isDark ? 'bg-red-900/40 border border-red-700' : 'bg-red-50 border border-red-200')),
                    title: r.correct ? 'Correct first try' : 'Needed ' + r.attempts + ' extra attempts'
                  },
                    h('div', { className: 'font-bold ' + (r.correct ? 'text-green-500' : 'text-red-500') },
                      nInfo.str),
                    h('div', { className: subTextClass }, r.cents + '\u00A2'),
                    h('div', { className: 'text-xs' }, r.correct ? '\u2705' : '\u274C')
                  );
                })
              )
            ),

            // High scores
            Object.keys(srScores).length > 0 && h('div', { className: cardClass },
              h('h3', { className: headingClass + ' text-sm mb-2 flex items-center gap-2' },
                '\uD83C\uDFC6', t('stem.singing.best_scores', 'Best Scores')),
              h('div', { className: 'space-y-1.5' },
                Object.keys(srScores).map(function(key) {
                  var sc = srScores[key];
                  // Try to find a melody label for the key
                  var mel = SIGHT_READ_MELODIES.find(function(m) { return m.id === key; });
                  var label = mel ? mel.label : key.charAt(0).toUpperCase() + key.slice(1);
                  return h('div', {
                    key: key,
                    className: 'flex items-center justify-between p-2 rounded ' +
                      (isDark ? 'bg-slate-700' : 'bg-slate-50')
                  },
                    h('span', { className: headingClass + ' text-xs' }, label),
                    h('span', null, '\u2B50'.repeat(sc.stars)),
                    h('span', { className: subTextClass },
                      sc.correctFirst + '/' + sc.total + ' in ' + sc.time + 's')
                  );
                })
              )
            )
          );
        }

        // ════════════════════════════════════════
        // Quests summary (sidebar card)
        // ════════════════════════════════════════

        function renderQuestSummary() {
          var quests = [
            { icon: '\uD83C\uDFBC', label: t('stem.singing.discover_your_vocal_range', 'Discover your vocal range'),
              done: !!(rangeLow && rangeHigh),
              progress: (rangeLow && rangeHigh) ? '\u2713' : '\u2014' },
            { icon: '\uD83C\uDFB5', label: t('stem.singing.sing_5_intervals_correctly', 'Sing 5 intervals correctly'),
              done: intervalsCorrect >= 5,
              progress: intervalsCorrect + '/5' },
            { icon: '\uD83C\uDF0A', label: t('stem.singing.achieve_healthy_vibrato', 'Achieve healthy vibrato'),
              done: !!achievedHealthyVibrato,
              progress: achievedHealthyVibrato ? '\u2713' : '\u2014' }
          ];

          return h('div', { className: cardClass, style: { padding: '8px 12px' } },
            h('h3', { className: headingClass + ' text-xs mb-1.5 flex items-center gap-2' },
              '\uD83C\uDFC6', t('stem.singing.quests', 'Quests')),
            h('div', { className: 'grid grid-cols-1 sm:grid-cols-3 gap-1.5', role: 'list' },
              quests.map(function(q, idx) {
                return h('div', {
                  key: idx,
                  className: 'flex items-center gap-2 px-2.5 py-1.5 rounded-lg min-w-0 ' +
                    (q.done
                      ? (isDark ? 'bg-green-900/30 border border-green-700' : 'bg-green-50 border border-green-200')
                      : (isDark ? 'bg-slate-800 border border-slate-700' : 'bg-slate-50 border border-slate-400')),
                  role: 'listitem'
                },
                  h('span', { className: 'text-lg' }, q.done ? '\u2705' : q.icon),
                  h('div', { className: 'flex-1' },
                    h('div', { className: headingClass + ' text-xs' }, q.label),
                    h('div', { className: subTextClass }, q.progress)),
                  q.done && h('span', { className: 'text-green-500 font-bold text-xs' }, 'DONE')
                );
              })
            )
          );
        }

        // ════════════════════════════════════════
        // Main render: header + tabs + content
        // ════════════════════════════════════════

        return h('div', {
          className: 'space-y-4 max-w-4xl mx-auto pb-8',
          role: 'main',
          'aria-label': t('stem.singing.singing_and_vocal_lab', 'Singing and Vocal Lab'),
          // Own the ground in dark (2026-08-23): the card system and header
          // inks are designed for a dark page, but the host renders tools on a
          // white card even under the dark theme - the subtitle measured
          // 1.23:1 there. Light mode is untouched.
          style: isDark ? { background: 'var(--allo-stem-surface, #0f172a)', color: 'var(--allo-stem-text, #f1f5f9)', borderRadius: 12, padding: 12 } : undefined
        },
          // Header — Bespoke Vocal Acoustics & Singing Studio Workbench
          (function() {
            var rangeText = (rangeLow && rangeHigh)
              ? (midiToNoteName(rangeLow).str + '\u2013' + midiToNoteName(rangeHigh).str)
              : __alloT('stem.singing.range_unmeasured', 'Not mapped yet');
            var activeAcousticStage = (activeTab === 'warmups') ? 0
              : (activeTab === 'pitch' || activeTab === 'range' || activeTab === 'mirror') ? 1
              : (activeTab === 'resoHunt') ? 2 : 3;
            var isSingAssessTab = activeTab === 'intervals' || activeTab === 'sightread' || activeTab === 'resoHunt';
            var activeTabMeta = TABS.find(function(tb) { return tb.id === activeTab; }) || TABS[0];
            return h('section', { className: 'sing-studio-hero', 'aria-label': __alloT('stem.singing.hero_aria', 'Singing Studio workbench header') },
              h('div', { className: 'sing-hero-top' },
                h('div', { className: 'sing-hero-identity' },
                  (!(ctx && ctx.hostOwnsBack) ? (h('button', {
                    type: 'button',
                    className: 'sing-back-btn',
                    onClick: function() {
                      if (isRecording) stopMic();
                      stopRefTone();
                      setStemLabTool(null);
                    },
                    'aria-label': __alloT('stem.singing.go_back_to_stem_lab_tool_list', 'Go back to STEAM Lab tool list')
                  },
                    ArrowLeft && h(ArrowLeft, { size: 15 }),
                    __alloT('stem.singing.back', 'Back'))) : null),
                  h('div', { className: 'sing-emblem-box', 'aria-hidden': 'true' },
                    h('svg', { width: 32, height: 32, viewBox: '0 0 36 36', fill: 'none' },
                      h('rect', { x: 13, y: 5, width: 10, height: 15, rx: 5, stroke: '#fda4af', strokeWidth: 2, fill: 'rgba(244,63,94,0.22)' }),
                      h('path', { d: 'M9 17 a9 9 0 0 0 18 0', stroke: '#fecdd3', strokeWidth: 2, strokeLinecap: 'round', fill: 'none' }),
                      h('line', { x1: 18, y1: 26, x2: 18, y2: 31, stroke: '#fda4af', strokeWidth: 2, strokeLinecap: 'round' }),
                      h('line', { x1: 13, y1: 31, x2: 23, y2: 31, stroke: '#fda4af', strokeWidth: 2, strokeLinecap: 'round' }),
                      h('path', { d: 'M3 14 Q 6 9, 8 14', stroke: '#38bdf8', strokeWidth: 1.8, strokeLinecap: 'round', fill: 'none' }),
                      h('path', { d: 'M28 14 Q 30 9, 33 14', stroke: '#38bdf8', strokeWidth: 1.8, strokeLinecap: 'round', fill: 'none' })
                    )
                  ),
                  h('div', { style: { flex: 1, minWidth: 0 } },
                    h('span', { className: 'sing-subject-badge' }, __alloT('stem.singing.subject_badge', 'Vocal Acoustics · Intonation · Ear Training')),
                    h('h2', { className: 'text-lg font-black text-white flex items-center gap-2 mt-1 mb-0' },
                      __alloT('stem.singing.singing_lab', 'Singing Lab')),
                    h('p', { className: 'text-xs text-rose-100 mt-0.5 mb-0' },
                      __alloT('stem.singing.pitch_training_vocal_range_vibrato_int', 'Pitch training, vocal range, vibrato & interval singing'))
                  )
                ),
                // Recording indicator
                isRecording && h('div', {
                  className: 'flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold bg-red-900/80 border border-red-300 text-red-100',
                  role: 'status',
                  'aria-live': 'polite'
                }, h('span', { className: 'inline-block w-2 h-2 rounded-full bg-red-400' + (reducedMotion ? '' : ' animate-pulse') }), __alloT('stem.singing.listening_2', 'Listening'))
              ),
              h('details', { className: 'sing-overview-fold', style: { marginTop: 6, borderTop: '1px solid rgba(253,164,175,0.24)', paddingTop: 4 } },
                h('summary', { style: { cursor: 'pointer', fontSize: 11.5, fontWeight: 700, color: '#fecdd3', listStylePosition: 'inside', minHeight: 28 } },
                  __alloFmt('stem.singing.pill_studio', 'Studio: {m}', { m: activeTabMeta.label }) + ' · ' + __alloFmt('stem.singing.pill_range', 'Range: {r}', { r: rangeText }) + ' · ' + __alloT('stem.singing.quick_starters_label', 'Quick Sessions:')
                ),
                h('div', { className: 'sing-telemetry-strip', role: 'group', 'aria-label': __alloT('stem.singing.telemetry_aria', 'Live vocal studio telemetry') },
                  h('span', { className: 'sing-telemetry-pill' }, __alloFmt('stem.singing.pill_studio', 'Studio: {m}', { m: activeTabMeta.label })),
                  h('span', { className: 'sing-telemetry-pill' }, __alloFmt('stem.singing.pill_range', 'Range: {r}', { r: rangeText })),
                  h('span', { className: 'sing-telemetry-pill' }, isRecording ? __alloT('stem.singing.pill_mic_on', 'Mic: Listening') : __alloT('stem.singing.pill_mic_ready', 'Mic: Standby')),
                  h('span', { className: 'sing-telemetry-pill' }, __alloFmt('stem.singing.pill_streak', 'Best Streak: {n}', { n: bestStreak }))
                ),
                h('div', { className: 'sing-vocal-schematic' },
                  h('svg', {
                    viewBox: '0 0 580 54',
                    style: { width: '100%', height: 'auto', maxHeight: 56, display: 'block' },
                    role: 'img',
                    'aria-label': __alloT('stem.singing.schematic_aria', 'Vocal acoustic chain from breath support through vocal fold pitch, vocal tract resonance, and intonation analysis')
                  },
                    h('line', { x1: 126, y1: 27, x2: 156, y2: 27, stroke: '#fda4af', strokeWidth: 2, strokeDasharray: '4 3' }),
                    h('line', { x1: 272, y1: 27, x2: 302, y2: 27, stroke: '#fda4af', strokeWidth: 2, strokeDasharray: '4 3' }),
                    h('line', { x1: 418, y1: 27, x2: 448, y2: 27, stroke: '#fda4af', strokeWidth: 2, strokeDasharray: '4 3' }),
                    [
                      { x: 10, w: 116, tag: '1. BREATH', val: __alloT('stem.singing.chain_breath', 'Warm-up Flow'), idx: 0 },
                      { x: 156, w: 116, tag: '2. PITCH (f0)', val: __alloT('stem.singing.chain_pitch', 'Hz & Cents'), idx: 1 },
                      { x: 302, w: 116, tag: '3. FORMANTS', val: __alloT('stem.singing.chain_resonance', 'Tone & Ring'), idx: 2 },
                      { x: 448, w: 122, tag: '4. PHRASING', val: __alloT('stem.singing.chain_phrasing', 'Vibrato & Ear'), idx: 3 }
                    ].map(function(node) {
                      var on = activeAcousticStage === node.idx;
                      return h('g', { key: node.tag },
                        h('rect', {
                          x: node.x, y: 6, width: node.w, height: 42, rx: 9,
                          fill: on ? 'rgba(244,63,94,0.32)' : 'rgba(22,8,24,0.88)',
                          stroke: on ? '#fecdd3' : 'rgba(253,164,175,0.40)',
                          strokeWidth: on ? 2 : 1.2
                        }),
                        h('text', { x: node.x + node.w / 2, y: 22, textAnchor: 'middle', fill: '#fecdd3', fontSize: 10.5, fontWeight: 800, fontFamily: 'system-ui, sans-serif' }, node.tag),
                        h('text', { x: node.x + node.w / 2, y: 38, textAnchor: 'middle', fill: '#ffffff', fontSize: 11, fontWeight: 700, fontFamily: 'system-ui, sans-serif' }, node.val)
                      );
                    })
                  )
                ),
                (!isSingAssessTab && !isSingLocked) && h('div', { className: 'sing-starter-bar', role: 'group', 'aria-label': __alloT('stem.singing.quick_starters_aria', 'Quick vocal studio sessions') },
                  h('span', { className: 'sing-starter-label' }, __alloT('stem.singing.quick_starters_label', 'Quick Sessions:')),
                  [
                    { id: 'warmups', label: __alloT('stem.singing.starter_warmup', 'Vocal Warm-ups') },
                    { id: 'pitch', label: __alloT('stem.singing.starter_pitch', 'Pitch Match') },
                    { id: 'mirror', label: __alloT('stem.singing.starter_mirror', 'Voice Mirror') },
                    { id: 'range', label: __alloT('stem.singing.starter_range', 'Map Vocal Range') }
                  ].map(function(stItem) {
                    return h('button', {
                      key: stItem.id,
                      type: 'button',
                      className: 'sing-starter-chip',
                      'data-active': activeTab === stItem.id ? 'true' : 'false',
                      'aria-pressed': activeTab === stItem.id ? 'true' : 'false',
                      onClick: function() { setActiveTab(stItem.id); }
                    }, stItem.label);
                  })
                )
              )
            );
          })(),

          // Tab navigation
          h('div', {
            className: 'flex flex-wrap gap-1 p-1 rounded-xl max-w-full ' + (isDark ? 'bg-slate-800' : 'bg-slate-100'),
            role: 'tablist',
            'aria-label': __alloT('stem.singing.singing_lab_sections', 'Singing Lab sections')
          },
            TABS.map(function(tab) {
              var isActive = activeTab === tab.id;
              return h('button', { type: 'button',
                key: tab.id,
                role: 'tab',
                'aria-selected': isActive ? 'true' : 'false',
                'aria-controls': 'singing-panel-' + tab.id,
                tabIndex: isActive ? 0 : -1,
                className: 'sing-tab-btn px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all focus:outline-none focus:ring-2 focus:ring-rose-400 ' +
                  (isActive
                    ? (isDark ? 'bg-rose-600 text-white shadow-sm' : 'bg-white text-rose-700 shadow-sm')
                    : (isDark ? 'transition-colors text-slate-200 hover:bg-slate-700 hover:text-white active:scale-[0.97]' : 'transition-colors text-slate-600 hover:text-slate-700')),
                onClick: function() { setActiveTab(tab.id); },
                onKeyDown: function(e) {
                  if (e.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
                  var tabIds = TABS.map(function(t) { return t.id; });
                  var idx = tabIds.indexOf(tab.id);
                  if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    var nextIdx = (idx + 1) % TABS.length;
                    setActiveTab(tabIds[nextIdx]);
                  } else if (e.key === 'ArrowLeft') {
                    e.preventDefault();
                    var prevIdx = (idx - 1 + TABS.length) % TABS.length;
                    setActiveTab(tabIds[prevIdx]);
                  }
                }
              }, tab.icon + ' ' + tab.label);
            })),

          // ── Topic-accent hero band (per tab) ──
          (function() {
            var TAB_META = {
              pitch:     { accent: '#ec4899', soft: 'rgba(236,72,153,0.10)', icon: '🎯', title: __alloT('stem.singing.pitch_detective_2', 'Pitch Detective'),           hint: __alloT('stem.singing.sing_into_the_mic_the_lab_tracks_frequ', 'Sing into the mic; the lab tracks frequency in real time. Trained singers hold pitch within ±5 cents (1/20th of a semitone) — that is what perfect-pitch matching looks like.') },
              mirror:    { accent: '#be123c', soft: 'rgba(190,18,60,0.10)', icon: '\u2728', title: __alloT('stem.singing.vs_tab_mirror_title', 'Voice Mirror — see your sound'), hint: __alloT('stem.singing.vs_tab_mirror_hint', 'Sing or play and watch it become light: pitch, tuning, vibrato, steadiness and ring, with optional meters.') },
              library:   { accent: '#be123c', soft: 'rgba(190,18,60,0.10)', icon: '🎶', title: __alloT('stem.singing.vs_tab_library_title', 'Song Library — sing with the piano'), hint: __alloT('stem.singing.vs_tab_library_hint', 'Pick a public-domain song, hear it with piano, then sing along: every note is checked as it passes and you get a score and the spots to practise.') },
              range:     { accent: '#a855f7', soft: 'rgba(168,85,247,0.10)', icon: '🎹', title: __alloT('stem.singing.vocal_range_your_tessitura', 'Vocal Range — your tessitura'), hint: __alloT('stem.singing.most_untrained_voices_span_1_5_2_octav', 'Most untrained voices span 1.5–2 octaves; trained classical singers reach 3+. Range expansion is mostly about REGISTER blending, not just stretching higher and lower.') },
              vibrato:   { accent: '#0ea5e9', soft: 'rgba(14,165,233,0.10)', icon: '🌊', title: __alloT('stem.singing.vibrato_lab_2', 'Vibrato Lab'),                hint: __alloT('stem.singing.healthy_vibrato_5_7_hz_oscillation_60_', 'Healthy vibrato: 5–7 Hz oscillation, ~60–100 cents wide. Slower = wobble; faster = tremor. Vibrato is a function of relaxed breath support, not a separate technique.') },
              intervals: { accent: '#f59e0b', soft: 'rgba(245,158,11,0.10)', icon: '🎵', title: __alloT('stem.singing.interval_singer_ear_training', 'Interval Singer — ear training'), hint: __alloT('stem.singing.major_3rd_vs_minor_3rd_is_the_single_m', 'Major 3rd vs minor 3rd is the single most-confused interval pair for beginners. Mnemonics: M3 = "Oh when the saints," m3 = "Greensleeves." Builds relative pitch.') },
              warmups:   { accent: '#16a34a', soft: 'rgba(22,163,74,0.10)',  icon: '❤️', title: __alloT('stem.singing.warm_ups', 'Warm-ups'),                  hint: __alloT('stem.singing.lip_trills_sirens_before_any_sustained', 'Lip trills + sirens before any sustained singing. 5–10 minutes of low-intensity warm-up halves the risk of vocal-fold strain. Skipping warm-ups is the #1 cause of preventable vocal injury.') },
              sightread: { accent: '#dc2626', soft: 'rgba(220,38,38,0.10)',  icon: '🎼', title: __alloT('stem.singing.sight_reading_2', 'Sight reading'),              hint: __alloT('stem.singing.solf_ge_do_re_mi_letter_names_for_sigh', 'Solfège (do-re-mi) > letter names for sight-singing because the syllables encode interval relationships, not just pitch labels. Movable do beats fixed do for tonal music.') },
              resoHunt:  { accent: '#0d9488', soft: 'rgba(13,148,136,0.10)', icon: '🎙️', title: __alloT('stem.singing.resonance_lab_discover_your_vocal_tone', 'Resonance Lab — discover your vocal tone'), hint: __alloT('stem.singing.two_sliders_throat_openness_and_soft_p', 'Two sliders — throat openness and soft palate lift — combine into four tone qualities (rich, bright, warm, nasal). No score, no reveal: experiment, log, and explain what you find.') }
            };
            var meta = TAB_META[activeTab] || TAB_META.pitch;
            // Accent at 55% (light) or 45% toward white (dark) clears 4.5:1 on the tint.
            var heroInk = 'rgb(' + [1, 3, 5].map(function(i) { var c = parseInt(meta.accent.substr(i, 2), 16); return Math.round(isDark ? c + (255 - c) * 0.45 : c * 0.55); }).join(',') + ')';
            return h('div', {
              className: 'sing-tab-hero mt-1.5',
              style: {
                padding: '8px 12px',
                borderRadius: 12,
                background: 'linear-gradient(135deg, ' + meta.soft + ' 0%, rgba(255,255,255,0) 100%)',
                border: '1px solid ' + meta.accent + '55',
                borderLeft: '4px solid ' + meta.accent,
                display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', maxWidth: '100%', boxSizing: 'border-box'
              }
            },
              h('div', { style: { fontSize: 22, flexShrink: 0 }, 'aria-hidden': 'true' }, meta.icon),
              h('div', { style: { flex: '1 1 180px', minWidth: 0 } },
                h('h3', { style: { color: heroInk, fontSize: 14, fontWeight: 900, margin: 0, lineHeight: 1.2 } }, meta.title),
                h('p', { style: { margin: '2px 0 0', color: isDark ? '#cbd5e1' : '#475569', fontSize: 11, lineHeight: 1.4, fontStyle: 'italic' } }, meta.hint)
              )
            );
          })(),

          // Quest summary
          renderQuestSummary(),

          h(VsVoiceBar, vsProps('voice_bar')),

          // Tab panels
          h('div', {
            id: 'singing-panel-' + activeTab,
            role: 'tabpanel',
            'aria-label': (TABS.find(function(t) { return t.id === activeTab; }) || {}).label + ' panel'
          },
            activeTab === 'pitch' && renderPitchDetective(),
            activeTab === 'mirror' && h(VsVoiceMirror, vsProps('mirror')),
            activeTab === 'library' && h(VsSongLibrary, vsProps('library')),
            activeTab === 'range' && renderVocalRange(),
            activeTab === 'vibrato' && renderVibratoLab(),
            activeTab === 'intervals' && renderIntervalSinger(),
            activeTab === 'warmups' && renderWarmups(),
            activeTab === 'sightread' && renderSightReading(),
            activeTab === 'resoHunt' && (function() {
              var iq = d._resoHunt || { throat: 50, palate: 50, hypothesis: '', stuckRevealed: false, understood: false, explanation: '', log: [] };
              function setIQ(patch) { upd('_resoHunt', Object.assign({}, iq, patch)); }
              var tone;
              if (iq.throat > 60 && iq.palate > 60) tone = 'rich';
              else if (iq.throat > 60 && iq.palate < 40) tone = 'bright';
              else if (iq.throat < 40 && iq.palate > 60) tone = 'warm';
              else tone = 'nasal';
              var tm = {
                rich:   { label: t('stem.singing.rich_open_lifted', '🎶 Rich (open + lifted)'), color: '#7c3aed', bg: '#f5f3ff', border: '#c4b5fd', desc: t('stem.singing.operatic_professional_tone_full_resona', 'Operatic / professional tone. Full resonance.') },
                bright: { label: t('stem.singing.bright_open_lowered', '✨ Bright (open + lowered)'), color: '#facc15', bg: '#fefce8', border: '#fde047', desc: t('stem.singing.forward_placement_pop_belt_style', 'Forward placement. Pop / belt style.') },
                warm:   { label: t('stem.singing.warm_narrow_lifted', '🌅 Warm (narrow + lifted)'), color: '#f97316', bg: '#fff7ed', border: '#fdba74', desc: t('stem.singing.mellow_tone_choral_acoustic', 'Mellow tone. Choral / acoustic.') },
                nasal:  { label: t('stem.singing.nasal_narrow_lowered', '🐝 Nasal (narrow + lowered)'), color: '#b91c1c', bg: '#fef2f2', border: '#fca5a5', desc: t('stem.singing.tight_resonance_often_unintended', 'Tight resonance. Often unintended.') }
              }[tone];
              return h('div', { className: cardClass + ' space-y-3' },
                h('h3', { className: 'text-sm font-black' }, t('stem.singing.resonance_discovery', '🎙️ Resonance discovery')),
                h('p', { className: 'text-[0.75rem]' }, t('stem.singing.sliders_for_throat_openness_soft_palat', 'Sliders for throat openness, soft palate lift. Discrete 4-tone classification. No score, no reveal.')),
                h('div', { className: 'p-3 rounded-lg text-center', style: { background: tm.bg, border: '2px solid ' + tm.border } },
                  h('div', { className: 'text-base font-black', style: { color: tm.color } }, tm.label),
                  h('div', { className: 'text-[0.6875rem] text-slate-700 mt-1' }, tm.desc)
                ),
                h('div', { className: 'grid grid-cols-2 gap-3' },
                  [{ k: 'throat', l: 'Throat openness (%)' }, { k: 'palate', l: 'Soft palate lift (%)' }].map(function(s) {
                    return h('div', { key: s.k },
                      h('label', { htmlFor: 'rh-' + s.k, className: 'block text-[0.6875rem] font-bold' }, s.l + ': ', h('span', { className: 'font-mono' }, iq[s.k])),
                      h('input', { id: 'rh-' + s.k, type: 'range', 'aria-valuetext': iq[s.k] + '%', min: 0, max: 100, step: 5, value: iq[s.k],
                        onChange: function(e) { var p = {}; p[s.k] = parseInt(e.target.value, 10); setIQ(p); },
                        className: 'w-full', 'aria-label': s.l }));
                  })
                ),
                h('div', { className: 'flex gap-2 items-center flex-wrap' },
                  h('button', { type: 'button', onClick: function() { setIQ({ log: (iq.log || []).concat([{ t: iq.throat, p: iq.palate, st: tone }]).slice(-8) }); }, className: 'px-2 py-1 rounded bg-slate-200 text-[0.6875rem] font-bold text-slate-700' }, t('stem.singing.log', '📋 Log')),
                  h('button', { type: 'button', onClick: function() { setIQ({ throat: 50, palate: 50, log: [], hypothesis: '', stuckRevealed: false, understood: false, explanation: '' }); }, className: 'px-2 py-1 rounded text-[0.6875rem] font-semibold border ' + (isDark ? 'text-slate-300 border-slate-600' : 'text-slate-600 border-slate-300') }, t('stem.singing.reset', '↺ Reset'))
                ),
                h('textarea', { value: iq.hypothesis || '', onChange: function(e) { setIQ({ hypothesis: e.target.value }); }, 'aria-label': t('stem.singing.hypothesis_input', 'Resonance discovery hypothesis'), placeholder: t('stem.singing.hypothesis_what_anatomical_adjustments', 'Hypothesis: What anatomical adjustments produce rich tone?'),
                  className: 'w-full text-[0.75rem] border border-slate-500 rounded p-2 font-mono leading-snug bg-white text-slate-800', rows: 3 }),
                !iq.stuckRevealed && h('button', { type: 'button', onClick: function() { setIQ({ stuckRevealed: true }); }, className: 'px-2 py-1 rounded bg-amber-50 text-[0.6875rem] font-bold text-amber-800 border border-amber-300' }, t('stem.singing.stuck_show_open_prompts', '🤔 Stuck — show open prompts')),
                iq.stuckRevealed && h('div', { className: 'p-3 rounded bg-amber-50 border border-amber-200 text-[0.6875rem] leading-relaxed' },
                  h('ul', { className: 'list-disc pl-5 space-y-1' },
                    h('li', null, t('stem.singing.why_do_classical_singers_lift_the_pala', 'Why do classical singers lift the palate?')),
                    h('li', null, t('stem.singing.how_does_throat_openness_affect_overto', 'How does throat openness affect overtone series?')))),
                h('label', { className: 'flex items-center gap-2 text-[0.75rem] font-bold cursor-pointer' },
                  h('input', { type: 'checkbox', checked: !!iq.understood, onChange: function(e) { setIQ({ understood: e.target.checked }); }, className: 'w-4 h-4' }),
                  t('stem.singing.i_understand_explain_in_own_words', 'I understand — explain in own words')),
                iq.understood && h('textarea', { value: iq.explanation || '', onChange: function(e) { setIQ({ explanation: e.target.value }); }, 'aria-label': t('stem.singing.explanation_input', 'Resonance discovery explanation'), placeholder: t('stem.singing.explain_how_resonance_cavity_shape_con', 'Explain how resonance cavity shape controls vocal tone.'),
                  className: 'w-full text-[0.75rem] border border-emerald-600 rounded p-2 font-mono leading-snug mt-2 bg-white text-slate-800', rows: 3 }),
                h('div', { className: 'text-[0.625rem] italic ' + (isDark ? 'text-slate-400' : 'text-slate-500') }, t('stem.singing.design_note_discrete_4_tone_marker_no_', 'Design note: discrete 4-tone marker; no acoustic score; no reveal — by design.'))
              );
            })()
          ),

          // Vocal Acoustics Equal-Temperament Frequency & Wavelength Proof Bench (hidden during Interval/Sight-Reading/Resonance/Library assessments)
          (activeTab === 'pitch' || activeTab === 'range' || activeTab === 'vibrato') && pitchMatchMode !== 'playing' && (function() {
            var pb = (d._pitchBench && typeof d._pitchBench === 'object') ? d._pitchBench : {};
            var NOTES = [
              { id: 'c4', label: __alloT('stem.singing.pb_c4', 'C4 Middle (261.6 Hz)'), midi: 60 },
              { id: 'a4', label: __alloT('stem.singing.pb_a4', 'A4 Concert (440.0 Hz)'), midi: 69 },
              { id: 'c5', label: __alloT('stem.singing.pb_c5', 'C5 Soprano (523.3 Hz)'), midi: 72 },
              { id: 'e5', label: __alloT('stem.singing.pb_e5', 'E5 High (659.3 Hz)'), midi: 76 }
            ];
            var curN = NOTES.filter(function(n) { return n.id === pb.id; })[0] || NOTES[1];
            var midi = (typeof pb.midi === 'number' && pb.midi >= 36 && pb.midi <= 96) ? pb.midi : curN.midi;
            var base = (pb.baseline && typeof pb.baseline === 'object' && typeof pb.baseline.midi === 'number') ? pb.baseline : null;
            var freqHz = 440 * Math.pow(2, (midi - 69) / 12);
            var lamCm = (343 / freqHz) * 100;
            var baseHz = base ? (440 * Math.pow(2, (base.midi - 69) / 12)) : null;
            var baseLam = base ? ((343 / baseHz) * 100) : null;
            var maxHz = Math.max(1000, freqHz, baseHz || 0);
            var barW = Math.max(8, Math.min(336, (freqHz / maxHz) * 336));
            var baseX = base ? (108 + Math.max(4, Math.min(336, (baseHz / maxHz) * 336))) : null;
            var isHC = !!(ctx && (ctx.isContrast || ctx.theme === 'contrast'));
            var boxBg = isHC ? '#000000' : (isDark ? '#0f172a' : '#fff1f2');
            var cardBg = isHC ? '#000000' : (isDark ? '#020617' : '#ffffff');
            var ink = isHC ? '#ffff00' : (isDark ? '#f8fafc' : '#0f172a');
            var subInk = isHC ? '#ffffff' : (isDark ? '#cbd5e1' : '#334155');
            var borderCol = isHC ? '#ffff00' : (isDark ? '#475569' : '#fda4af');
            var commitPb = function(patch, msg) {
              var next = Object.assign({ id: curN.id, midi: midi, baseline: base }, patch);
              upd('_pitchBench', next);
              if (msg && typeof ctx.announceToSR === 'function') ctx.announceToSR(msg);
            };
            return h('section', {
              'data-sing-pitch-bench': 'true',
              'aria-label': __alloT('stem.singing.pb_region_aria', 'Vocal Pitch Frequency Ratio and Wavelength Proof Bench'),
              className: 'rounded-2xl p-3 mt-2',
              style: { background: boxBg, border: (isHC ? '2px solid ' : '1px solid ') + borderCol, color: ink, maxWidth: '100%', boxSizing: 'border-box', overflowX: 'clip', overflowWrap: 'anywhere' }
            },
              h('div', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', gap: 8, marginBottom: 8 } },
                h('h3', { style: { margin: 0, fontSize: 14, fontWeight: 900, color: isHC ? '#ffff00' : (isDark ? '#fda4af' : '#9f1239') } }, __alloT('stem.singing.pb_title', 'Vocal Pitch Frequency Ratio & Wavelength Proof Bench')),
                h('span', { style: { fontSize: 12, fontFamily: 'monospace', color: subInk, overflowWrap: 'anywhere' } }, 'f = 440 \u00b7 2^((n-69)/12) \u00b7 \u03bb = 343/f \u00b7 MIDI ' + midi)
              ),
              h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }, role: 'group', 'aria-label': __alloT('stem.singing.pb_controls_aria', 'Pitch frequency ratio trials') },
                NOTES.map(function(n) {
                  var active = curN.id === n.id && midi === n.midi;
                  return h('button', {
                    key: n.id, type: 'button', 'data-sing-pitch-trial': n.id, 'aria-pressed': active ? 'true' : 'false',
                    onClick: function() { commitPb({ id: n.id, midi: n.midi }, __alloT('stem.singing.pb_sr_updated', 'Vocal pitch frequency bench updated.')); },
                    style: { minHeight: 44, padding: '6px 10px', borderRadius: 8, fontSize: 12, fontWeight: 800, cursor: 'pointer', whiteSpace: 'normal', overflowWrap: 'anywhere', background: active ? (isHC ? '#ffff00' : '#be123c') : cardBg, color: active ? (isHC ? '#000000' : '#ffffff') : ink, border: '1.5px solid ' + (active ? (isHC ? '#ffff00' : '#fda4af') : borderCol) }
                  }, n.label);
                }),
                h('button', {
                  type: 'button', 'data-sing-pitch-trial': 'octave',
                  onClick: function() { commitPb({ midi: Math.min(93, midi + 12) }, __alloT('stem.singing.pb_sr_octave', 'Raised pitch by one octave (+12 semitones).')); },
                  style: { minHeight: 44, padding: '6px 10px', borderRadius: 8, fontSize: 12, fontWeight: 800, cursor: 'pointer', whiteSpace: 'normal', overflowWrap: 'anywhere', background: isHC ? '#000000' : '#4338ca', color: isHC ? '#ffff00' : '#ffffff', border: '1.5px solid ' + (isHC ? '#ffff00' : '#818cf8') }
                }, __alloT('stem.singing.pb_octave', '+1 Octave (+12 st)')),
                h('button', {
                  type: 'button', 'data-sing-pitch-trial': 'fifth',
                  onClick: function() { commitPb({ midi: Math.min(93, midi + 7) }, __alloT('stem.singing.pb_sr_fifth', 'Raised pitch by a perfect fifth (+7 semitones).')); },
                  style: { minHeight: 44, padding: '6px 10px', borderRadius: 8, fontSize: 12, fontWeight: 800, cursor: 'pointer', whiteSpace: 'normal', overflowWrap: 'anywhere', background: isHC ? '#000000' : '#0369a1', color: isHC ? '#ffff00' : '#ffffff', border: '1.5px solid ' + (isHC ? '#ffff00' : '#38bdf8') }
                }, __alloT('stem.singing.pb_fifth', '+Perfect 5th (+7 st)')),
                h('button', {
                  type: 'button', 'data-sing-pitch-action': 'freeze',
                  onClick: function() { commitPb({ baseline: { id: curN.id, midi: midi } }, __alloT('stem.singing.pb_sr_frozen', 'Pitch baseline frozen.')); },
                  style: { minHeight: 44, padding: '6px 10px', borderRadius: 8, fontSize: 12, fontWeight: 800, cursor: 'pointer', whiteSpace: 'normal', overflowWrap: 'anywhere', background: cardBg, color: ink, border: '1.5px solid ' + borderCol }
                }, __alloT('stem.singing.pb_freeze', 'Freeze Baseline')),
                base && h('button', {
                  type: 'button', 'data-sing-pitch-action': 'restore',
                  onClick: function() { commitPb({ id: base.id, midi: base.midi }, __alloT('stem.singing.pb_sr_restored', 'Pitch baseline restored.')); },
                  style: { minHeight: 44, padding: '6px 10px', borderRadius: 8, fontSize: 12, fontWeight: 800, cursor: 'pointer', whiteSpace: 'normal', overflowWrap: 'anywhere', background: isHC ? '#000000' : '#fef3c7', color: isHC ? '#ffff00' : '#78350f', border: '1.5px solid ' + (isHC ? '#ffff00' : '#d97706') }
                }, __alloT('stem.singing.pb_restore', 'Restore Baseline')),
                base && h('button', {
                  type: 'button', 'data-sing-pitch-action': 'clear',
                  onClick: function() { commitPb({ baseline: null }, __alloT('stem.singing.pb_sr_cleared', 'Pitch baseline cleared.')); },
                  style: { minHeight: 44, padding: '6px 10px', borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: 'pointer', whiteSpace: 'normal', overflowWrap: 'anywhere', background: cardBg, color: subInk, border: '1px solid ' + borderCol }
                }, __alloT('stem.singing.pb_clear', 'Clear Baseline'))
              ),
              h('svg', { role: 'img', 'aria-label': __alloT('stem.singing.pb_svg_aria', 'Fundamental vocal frequency bar in hertz comparing current pitch against any frozen baseline.'), 'data-sing-pitch-svg': 'true', viewBox: '0 0 460 66', style: { width: '100%', maxWidth: '100%', height: 'auto', display: 'block', overflow: 'hidden', borderRadius: 8, background: cardBg, border: '1px solid ' + borderCol, marginBottom: 8 } },
                h('text', { x: 10, y: 20, fill: ink, fontSize: 10, fontWeight: 800 }, 'PITCH (Hz)'),
                h('rect', { x: 108, y: 10, width: 336, height: 18, rx: 4, fill: isHC ? '#000000' : (isDark ? '#1e293b' : '#fce7f3'), stroke: borderCol, strokeWidth: 1 }),
                h('rect', { x: 108, y: 10, width: barW, height: 18, rx: 4, fill: isHC ? '#ffff00' : '#be123c' }),
                baseX !== null && h('line', { x1: baseX, y1: 6, x2: baseX, y2: 34, stroke: isHC ? '#00ff00' : '#d97706', strokeWidth: 2, strokeDasharray: '3 2' }),
                h('text', { x: 108, y: 46, fill: ink, fontSize: 10, fontWeight: 800 }, 'f = ' + freqHz.toFixed(1) + ' Hz \u00b7 \u03bb = ' + lamCm.toFixed(1) + ' cm \u00b7 2f = ' + (freqHz * 2).toFixed(0) + ' Hz'),
                h('text', { x: 108, y: 60, fill: subInk, fontSize: 10, fontWeight: 700 }, base ? ('Baseline: ' + baseHz.toFixed(1) + ' Hz \u00b7 f ' + (freqHz / baseHz).toFixed(2) + '\u00d7 \u00b7 \u03bb ' + (lamCm / baseLam).toFixed(2) + '\u00d7') : __alloT('stem.singing.pb_hint', 'Freeze A4, then test +1 Octave (2.00\u00d7 f) or +Perfect 5th (1.50\u00d7 f).'))
              ),
              h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 150px), 1fr))', gap: 8 } },
                [
                  { id: 'freq', k: __alloT('stem.singing.pb_card_freq', 'Fundamental (f\u2080)'), v: freqHz.toFixed(1) + ' Hz', sub: '2nd harmonic: ' + (freqHz * 2).toFixed(1) + ' Hz' },
                  { id: 'lam', k: __alloT('stem.singing.pb_card_lam', 'Air Wavelength (\u03bb = c/f)'), v: lamCm.toFixed(1) + ' cm', sub: 'MIDI ' + midi + ' (c = 343 m/s)' },
                  { id: 'ratio', k: __alloT('stem.singing.pb_card_ratio', 'Ratio vs Baseline'), v: base ? ('f ' + (freqHz / baseHz).toFixed(2) + '\u00d7 \u00b7 \u03bb ' + (lamCm / baseLam).toFixed(2) + '\u00d7') : '\u2014', sub: base ? ('\u0394 ' + (midi - base.midi >= 0 ? '+' : '') + (midi - base.midi) + ' semitones') : __alloT('stem.singing.pb_no_base', 'No baseline frozen') }
                ].map(function(card) {
                  return h('div', { key: card.id, 'data-sing-pitch-delta': card.id, style: { padding: '8px 10px', borderRadius: 10, background: cardBg, border: '1px solid ' + borderCol, minWidth: 0 } },
                    h('div', { style: { fontSize: 11, fontWeight: 700, color: subInk } }, card.k),
                    h('div', { style: { fontSize: 15, fontWeight: 900, color: ink, fontVariantNumeric: 'tabular-nums' } }, card.v),
                    h('div', { style: { fontSize: 11, color: subInk } }, card.sub)
                  );
                })
              )
            );
          })(),

          // Bottom info
          h('div', { className: cardClass + ' text-center' },
            h('p', { className: subTextClass + ' italic' },
              'This singing lab uses real-time pitch detection via the Web Audio API. ' +
              'All processing happens locally in your browser \u2014 no audio is recorded or transmitted.'),
            h('p', { className: subTextClass + ' mt-1' },
              'For professional vocal training, please consult a qualified voice teacher.'))
        );
      })();
    }
  });

})();

}
