// ── Reduced motion CSS (WCAG 2.3.3) — shared across all STEAM Lab tools ──
  // Contrast theme: hovered buttons, owned by this tool (allo-spaceexplorer-hc-extra-css).
  (function() {
    if (typeof document === 'undefined' || !document.head || document.getElementById('allo-spaceexplorer-hc-extra-css')) return;
    var st = document.createElement('style');
    st.id = 'allo-spaceexplorer-hc-extra-css';
    st.textContent = ".theme-contrast [data-stem-tool-shell=\"spaceExplorer\"] button:hover:not(#hc-h):not(#hc-h):not(#hc-h):not(#hc-h){background-color:#00ff00!important;background-image:none!important;color:#000!important;-webkit-text-fill-color:#000!important}.theme-contrast [data-stem-tool-shell=\"spaceExplorer\"] button:hover:not(#hc-h):not(#hc-h):not(#hc-h):not(#hc-h) *{color:#000!important;-webkit-text-fill-color:#000!important}.theme-contrast [data-stem-tool-shell=\"spaceExplorer\"] button:hover:not(#hc-h):not(#hc-h):not(#hc-h):not(#hc-h) *:not(:empty):not(svg,svg *,canvas,img,video){background-color:#00ff00!important;background-image:none!important}";
    document.head.appendChild(st);
  })();
(function() {
  if (typeof document === 'undefined') return;
  if (document.getElementById('allo-stem-motion-reduce-css')) return;
  var st = document.createElement('style');
  st.id = 'allo-stem-motion-reduce-css';
  st.textContent = '@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; } }';
  if (document.head) document.head.appendChild(st);
})();

// ═══════════════════════════════════════════
// stem_tool_spaceexplorer.js — Space Explorer: Roguelike STEM Missions
// Procedurally generated missions to planets and moons across the solar
// system and beyond. AI-generated events challenge strategic thinking
// with real science. Each run teaches new concepts through gameplay.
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

if (typeof window !== 'undefined' && !(window.StemLab.isRegistered && window.StemLab.isRegistered('spaceExplorer'))) {

(function() {
  'use strict';
  (function(){if(typeof document==='undefined'||!document.head||document.getElementById('allo-spaceexplorer-mob200-css'))return;var _m=document.createElement('style');_m.id='allo-spaceexplorer-mob200-css';_m.textContent="@media screen and (max-width:480px){[data-stem-tool-shell=\"spaceExplorer\"],[data-stem-tool-shell=\"spaceExplorer\"] :is(main,section,article,div,label,form,fieldset,nav,header,aside,ul,li){box-sizing:border-box;min-width:0;max-width:100%}[data-stem-tool-shell=\"spaceExplorer\"] .flex{flex-wrap:wrap}[data-stem-tool-shell=\"spaceExplorer\"] .grid{grid-template-columns:minmax(0,1fr)}[data-stem-tool-shell=\"spaceExplorer\"] table{display:block;max-width:100%;overflow-x:auto}[data-stem-tool-shell=\"spaceExplorer\"] .whitespace-nowrap{white-space:normal}[data-stem-tool-shell=\"spaceExplorer\"] :is(select,input,textarea){box-sizing:border-box;max-width:100%;min-width:0}[data-stem-tool-shell=\"spaceExplorer\"] :is(h1,h2,h3,h4,th,td,p,span,button,a,[role=\"tab\"],summary,details,li){max-width:100%;min-width:0;overflow-wrap:anywhere;word-break:break-word}[data-stem-tool-shell=\"spaceExplorer\"] :is(button,a){white-space:normal}}";document.head.appendChild(_m);})();

  var _seReqGen = 0;
  var _seRetryTimer = null;

  function seClampDpr(raw) {
    var n = Number(raw);
    if (!Number.isFinite(n) || n <= 0) return 1;
    return Math.max(1, Math.min(2.5, n));
  }
  function seSyncCanvasHiDpi(canvas, cssW, cssH, dprOverride) {
    var dpr = seClampDpr(dprOverride != null ? dprOverride : ((typeof window !== 'undefined' && window.devicePixelRatio) || 1));
    var w = Math.max(1, Math.round(Number(cssW) || (canvas && canvas.offsetWidth) || 380));
    var hgt = Math.max(1, Math.round(Number(cssH) || (canvas && canvas.offsetHeight) || 140));
    var bw = Math.round(w * dpr);
    var bh = Math.round(hgt * dpr);
    if (canvas) {
      if (canvas.width !== bw) canvas.width = bw;
      if (canvas.height !== bh) canvas.height = bh;
      if (canvas.setAttribute) canvas.setAttribute('data-se-dpr', String(dpr));
      try {
        var c2 = canvas.getContext && canvas.getContext('2d');
        if (c2 && typeof c2.setTransform === 'function') c2.setTransform(dpr, 0, 0, dpr, 0, 0);
      } catch (_) {}
    }
    return { dpr: dpr, cssWidth: w, cssHeight: hgt, backingWidth: bw, backingHeight: bh };
  }
  if (typeof window !== 'undefined') {
    window.__alloSpaceExplorerHiDpi = { clampDpr: seClampDpr, syncCanvasHiDpi: seSyncCanvasHiDpi };
  }

  // ── Space Explorer Audio System (Fail-Silent Global Mute) ──
  var _seAC = null;
  var _seMuteListenerAttached = false;
  function _seIsGlobalMuted() {
    try {
      if (typeof window === 'undefined') return false;
      if (typeof window.__alloIsGlobalMuted === 'function') {
        try { if (window.__alloIsGlobalMuted()) return true; } catch (e) { return true; }
      }
      if (typeof window.isAlloMuted === 'function') {
        try { if (window.isAlloMuted()) return true; } catch (e) { return true; }
      }
      if (window._alloGlobalMute || window.__alloGlobalMuted || window.__alloMuted || window.__alloFlowMuted || window.__alloSoundMuted) return true;
      try {
        if (typeof window.localStorage !== 'undefined' && window.localStorage) {
          var lsKeys = ['alloflow-global-muted', 'allo_global_muted', 'alloMuted'];
          for (var i = 0; i < lsKeys.length; i++) {
            var v = window.localStorage.getItem(lsKeys[i]);
            if (v === 'true' || v === '1') return true;
          }
        }
      } catch (e) { return true; }
      return false;
    } catch (e) {
      return true;
    }
  }
  function _seSuspendAudio(closeIt) {
    if (!_seAC) return;
    var ac = _seAC;
    if (closeIt) _seAC = null;
    try {
      if (closeIt && typeof ac.close === 'function') {
        var pClose = ac.close();
        if (pClose && typeof pClose.catch === 'function') pClose.catch(function() {});
      } else if (typeof ac.suspend === 'function') {
        var pSusp = ac.suspend();
        if (pSusp && typeof pSusp.catch === 'function') pSusp.catch(function() {});
      }
    } catch (e) {}
  }
  function _seMuteHandler() {
    if (_seIsGlobalMuted()) _seSuspendAudio(false);
  }
  function _seEnsureMuteListener() {
    if (_seMuteListenerAttached || typeof window === 'undefined' || typeof window.addEventListener !== 'function') return;
    try {
      window.addEventListener('alloflow-mute-changed', _seMuteHandler);
      _seMuteListenerAttached = true;
    } catch (e) {}
  }
  _seEnsureMuteListener();
  function getSEAC() {
    if (typeof window === 'undefined' || _seIsGlobalMuted()) return null;
    _seEnsureMuteListener();
    if (!_seAC) { try { _seAC = (window.StemLab && window.StemLab.audioContext ? window.StemLab.audioContext() : new (window.AudioContext || window.webkitAudioContext)()); } catch(e) {} }
    if (_seAC && _seAC.state === 'suspended') {
      try {
        var pRes = _seAC.resume();
        if (pRes && typeof pRes.catch === 'function') pRes.catch(function() {});
      } catch(e) {}
    }
    return _seAC;
  }
  function seTone(f, d, t, v) { var ac = getSEAC(); if (!ac) return; try { var o = ac.createOscillator(); var g = ac.createGain(); o.type = t||'sine'; o.frequency.value = f; g.gain.setValueAtTime(v||0.07, ac.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime+(d||0.1)); o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime+(d||0.1)); } catch(e) {} }
  function seNoise(dur, vol, hz) { var ac = getSEAC(); if (!ac) return; try { var bs = Math.floor(ac.sampleRate*(dur||0.05)); var b = ac.createBuffer(1,bs,ac.sampleRate); var d2 = b.getChannelData(0); for(var i=0;i<bs;i++) d2[i]=(Math.random()*2-1)*(1-i/bs); var s = ac.createBufferSource(); s.buffer=b; var f = ac.createBiquadFilter(); f.type='lowpass'; f.frequency.value=hz||600; var g = ac.createGain(); g.gain.setValueAtTime(vol||0.04,ac.currentTime); g.gain.exponentialRampToValueAtTime(0.001,ac.currentTime+(dur||0.05)); s.connect(f); f.connect(g); g.connect(ac.destination); s.start(); } catch(e) {} }
  function sfxSELaunch() { seNoise(0.5, 0.08, 200); seTone(80, 0.4, 'sawtooth', 0.06); setTimeout(function() { seTone(120, 0.3, 'sawtooth', 0.05); }, 150); }
  function sfxSEDiscovery() { seTone(523, 0.08, 'sine', 0.07); setTimeout(function() { seTone(659, 0.08, 'sine', 0.07); }, 60); setTimeout(function() { seTone(784, 0.1, 'sine', 0.08); }, 120); setTimeout(function() { seTone(1047, 0.15, 'sine', 0.09); }, 190); }
  function sfxSEEvent() { seTone(330, 0.1, 'square', 0.05); setTimeout(function() { seTone(440, 0.08, 'sine', 0.06); }, 80); }
  function sfxSEDanger() { seTone(220, 0.15, 'sawtooth', 0.07); setTimeout(function() { seTone(180, 0.12, 'sawtooth', 0.05); }, 100); }
  function sfxSEClick() { seTone(600, 0.03, 'sine', 0.04); }

  // WCAG 2.1 AA: Accessibility CSS
  if (typeof document !== 'undefined' && document.head && !document.getElementById('se-a11y-css')) { var _s = document.createElement('style'); _s.id = 'se-a11y-css'; _s.textContent = '@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; } }'; document.head.appendChild(_s); }

  // Space Explorer usability layer. The tool intentionally uses a dark flight-
  // deck palette, so these scoped rules keep small labels, boundaries, focus,
  // and touch targets readable without changing the rest of STEAM Lab.
  if (typeof document !== 'undefined' && document.head && !document.getElementById('se-usability-css')) {
    var _seUx = document.createElement('style');
    _seUx.id = 'se-usability-css';
    _seUx.textContent = [
      '.se-shell{--se-surface:#0f172a;--se-surface-raised:#172033;--se-text:#f8fafc;--se-muted:#cbd5e1;--se-border:#64748b;--se-focus:#fde047;color:var(--se-text);background:var(--se-surface);color-scheme:dark}',
      '.se-shell [class~="text-[0.625rem]"],.se-shell [class~="text-[0.6875rem]"]{font-size:.75rem!important;line-height:1.05rem!important}',
      '.se-shell [class~="text-xs"]{font-size:.8125rem!important;line-height:1.15rem!important}',
      '.se-shell [class*="text-slate-400"],.se-shell [class*="text-slate-500"]{color:var(--se-muted)!important}',
      '.se-shell [class*="border-white/10"]{border-color:rgba(203,213,225,.42)!important}',
      '.se-shell [class*="bg-white/5"]{background-color:rgba(30,41,59,.78)!important}',
      '.se-shell button,.se-shell summary,.se-shell a[data-se-action]{min-height:44px;touch-action:manipulation}',
      '.se-shell button:disabled{opacity:.72!important}',
      '.se-shell button:focus-visible,.se-shell summary:focus-visible,.se-shell textarea:focus-visible,.se-shell input:focus-visible,.se-shell a[data-se-action]:focus-visible{outline:3px solid var(--se-focus)!important;outline-offset:3px!important;box-shadow:0 0 0 2px var(--se-surface)!important}',
      '.se-shell textarea::placeholder{color:#aebdd0!important;opacity:1}',
      '.se-shell .se-choice-card{border-width:2px}',
      '.se-atlas{container-type:inline-size;min-width:0;padding:clamp(12px,2vw,22px);background:#080f20;border:1px solid #394d6b;border-radius:18px;overflow-wrap:anywhere}',
      '.se-atlas h3,.se-atlas h4{font-weight:800;letter-spacing:-.02em;line-height:1.2;color:#f8fafc}.se-atlas h3{font-size:1.12rem}.se-atlas h4{font-size:clamp(1.6rem,4cqi,2.5rem)}',
      '.se-atlas-head,.se-drop-options{display:flex;flex-wrap:wrap;align-items:center;gap:8px}.se-atlas-head{justify-content:space-between}.se-atlas-head>span,.se-atlas .se-stat{font-size:.84rem;color:#b6c9e1}',
      '.se-shell[data-spaceexplorer-ux=mission-select]{container-type:inline-size;container-name:se-launcher;border-radius:18px}.se-atlas .se-drop-options button[aria-disabled=true]{cursor:default}.se-atlas .se-drop-options button[aria-pressed=true]{text-decoration:underline;text-underline-offset:3px}',
      '@container se-launcher (max-width:650px){.se-hero-deck{padding:10px 12px}.se-hero-deck .se-subject{display:none}.se-hero-deck .se-mission-bar{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}.se-hero-deck .se-mission-bar .se-telemetry-pill{min-width:0;font-size:.75rem;padding:2px;background:transparent;border:0;justify-content:center;text-align:center}.se-hero-deck .se-mission-bar>span:has(button){grid-column:span 2}.se-hero-deck .se-mission-bar button{width:100%;padding-inline:4px}}',
      '@container se-launcher (max-width:345px){.se-hero-deck .se-mission-bar{grid-template-columns:repeat(2,minmax(0,1fr))}.se-hero-deck .se-mission-bar>span:has(button){grid-column:span 1}}',
      '.se-atlas .se-destination-grid{display:flex;flex-wrap:wrap;gap:8px;align-items:stretch;margin:14px 0}.se-atlas button,.se-atlas select{border:1px solid #617795;border-radius:10px;padding:8px 14px;background:#142139;color:#edf6ff;font-size:.9rem;line-height:1.4;font-weight:700;min-width:0;max-width:100%;min-height:44px;cursor:pointer}',
      '.se-atlas button:hover,.se-atlas select:hover{border-color:#a5f3fc;background:#203754}.se-atlas button[aria-pressed=true],.se-atlas select.se-browsing{background:#153c4c;border-color:#67e8f9;box-shadow:inset 0 0 0 1px #67e8f9;color:#cffafe}.se-atlas select{margin-inline-start:auto;padding-inline-end:28px;text-overflow:ellipsis}',
      '.se-atlas .se-world{display:inline-flex;align-items:center;gap:8px}.se-world i{width:23px;height:23px;border-radius:50%;box-shadow:inset -5px -4px 6px #0f172a99,inset 4px 3px 5px #ffffff77,0 0 0 1px #dbeafe88;flex-shrink:0}',
      '.se-viewport{background:linear-gradient(120deg,#0c172e,#142139);border-radius:14px;display:grid;grid-template-columns:minmax(0,43fr) minmax(0,57fr);border:1px solid #364562;overflow:hidden}',
      '.se-viewport figure{margin:0;display:grid;place-items:center;background:radial-gradient(ellipse at 45% 45%,#1a2548,#070f22 75%);min-width:0}.se-viewport svg{width:100%;max-height:380px;display:block}',
      '.se-itinerary{display:grid;align-content:center;gap:12px;padding:clamp(16px,3cqi,32px);font-size:.94rem;line-height:1.5;color:#deebfb}.se-itinerary .se-tag{font-size:.78rem;letter-spacing:.08em;font-weight:800;text-transform:uppercase;color:#72e5f4}.se-itinerary dl{display:flex;gap:12px 24px;flex-wrap:wrap}.se-itinerary dd{font-size:1.05rem;font-weight:750;color:#fff;font-variant-numeric:tabular-nums}',
      '.se-atlas .se-launch{background:#77ecdb;border-color:#77ecdb;color:#082b34;justify-self:start;padding-inline:22px;font-size:1rem}.se-atlas .se-launch:hover{background:#bcfff4;color:#082b34}.se-atlas .se-locked{border-inline-start:3px solid #fbc16b;padding-inline-start:10px;color:#ffe0aa}',
      '.se-drop{margin-top:16px;display:grid;grid-template-columns:minmax(0,3fr) minmax(0,2fr);align-items:center;gap:12px 24px;font-size:.92rem;line-height:1.5}.se-drop p{margin:5px 0 10px;color:#c4d4e7}.se-drop strong{color:#a5f3fc}.se-drop .se-result{margin:8px 0 0;font-weight:600;color:#e2fdfb}',
      '.se-drop .se-setup{display:flex;align-items:end;gap:8px 14px;flex-wrap:wrap;margin:8px 0 12px}.se-drop .se-setup label{display:grid;gap:4px;min-width:0;color:#bdd3eb;font-size:.83rem;font-weight:650}.se-drop .se-setup label:first-child{flex:1 1 150px;max-width:235px}.se-drop .se-setup select{width:100%;font-size:1rem;padding-inline-start:9px;text-overflow:ellipsis}.se-drop .se-setup label+label{flex:0 1 104px}',
      '.se-drop .se-drop-towers{align-items:end}.se-drop .se-drop-towers small{display:block;color:#bfd5ea;font-size:.82rem;font-weight:500}.se-drop .se-drop-options button{overflow-wrap:anywhere}',
      '.se-drop-towers{display:flex;gap:12px;text-align:center;font-size:.84rem;font-weight:700;font-variant-numeric:tabular-nums}.se-drop-towers>div{flex:1;min-width:0}.se-shaft{height:76px;border-top:1px dashed #617795;border-bottom:2px solid #91aecb;background:repeating-linear-gradient(#19324c 0 1px,transparent 1px 20%);margin:4px 0}.se-shaft i{display:block;margin:auto;width:13px;height:13px;border-radius:50%;background:#5eead4;border:1px solid #fff}.se-drop-towers>div+div i{background:#ffae70}',
      '@keyframes se-free-fall{from{transform:translateY(0)}to{transform:translateY(60px)}}.se-shaft.se-landed i{transform:translateY(60px);animation:se-free-fall var(--se-fall) cubic-bezier(.333333,0,.666667,.333333) both}',
      '@media(prefers-reduced-motion:reduce){.se-shaft.se-landed i{animation:none}}',
      '.se-rewind{min-width:0;font-variant-numeric:tabular-nums}.se-rewind-actions{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.se-atlas .se-rewind-actions button{flex:auto;padding:6px 8px}.se-rewind-actions button:first-child{background:#184054;border-color:#5dbcca}.se-time{display:grid;gap:0;font-weight:700;margin-top:10px;color:#a5f3fc}.se-time span{display:flex;justify-content:space-between;gap:4px;flex-wrap:wrap}.se-time input{width:100%;min-width:0;accent-color:#5eead4;height:42px;cursor:ew-resize}.se-time input:focus-visible{outline:2px solid #fff;border-radius:8px}.se-rewind .se-frame-note{margin:0;color:#d4e6f8;font-size:.86rem}.se-shaft.se-still{position:relative;background-color:#112139}.se-shaft.se-still:before{content:"";display:block;position:absolute;left:50%;border-left:2px dotted #bdcfe4;top:0;height:var(--se-distance)}.se-shaft.se-still i{transform:translateY(var(--se-distance))}.se-drop-towers [data-grounded=true]{color:#a5f3fc}',
      '@media(prefers-reduced-motion:reduce){.se-rewind .se-replay,.se-result .se-sped{display:none}}',
      '.se-drop .se-plot{display:block;width:100%;height:auto;touch-action:pan-y;cursor:crosshair;color:#c7d9ec}.se-plot text{font-size:12px;font-weight:650;fill:currentColor}.se-plot-key{display:flex;gap:3px 12px;flex-wrap:wrap;font-size:.82rem}.se-plot-key span{display:inline-flex;align-items:center;gap:5px;overflow-wrap:anywhere;color:#75f2d6}.se-plot-key span+span{color:#ffbf8e}.se-plot-key span:before{content:"";width:16px;border-top:3px solid currentColor}.se-plot-key span+span:before{border-top-style:dashed}',
      '.se-chart{background:#101d34;border:1px solid #385474;border-radius:12px;margin-top:10px;padding:8px 10px 0}.se-chart .se-time{margin:0;font-size:.84rem}.se-half{background:#11213b;border-radius:12px;padding:12px;border:1px solid #3b5778}.se-drop .se-half p{margin:4px 0 0}.se-half>div:first-of-type{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0 4px}.se-atlas .se-half button{flex:auto;font-size:.94rem;padding:7px 10px}.se-half button[data-quarter=true]{border:2px solid #71e7d0}.se-half button[aria-pressed=true]{text-decoration:underline}',
      '@container(min-width:651px){.se-drop.se-inspecting{grid-template-columns:minmax(0,5fr) minmax(0,6fr);align-items:start}.se-inspecting .se-rewind{grid-area:1/2/3/3;align-self:center}.se-inspecting .se-half{grid-area:2/1}}',
      '@media(forced-colors:active){.se-plot text{fill:CanvasText;forced-color-adjust:none}.se-plot [stroke]{stroke:CanvasText}.se-plot [data-rock]{fill:Canvas;stroke:CanvasText}.se-plot [data-now]{stroke:Highlight}.se-half button[aria-pressed=true]{outline:2px solid Highlight}}',
      '.se-drop-towers [data-grounded]{display:block;min-height:3em}.se-drop-towers>div{overflow-wrap:anywhere}@supports(grid-template-rows:subgrid){.se-drop .se-drop-towers{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:repeat(4,auto);row-gap:0;align-items:stretch}.se-drop-towers>div{display:grid;grid-row:1/-1;grid-template-rows:subgrid;align-items:end}.se-drop-towers [data-grounded]{align-self:start;min-height:0}}',
      '@container(max-width:650px){.se-viewport,.se-drop{grid-template-columns:minmax(0,1fr)}.se-viewport svg{max-height:196px}.se-atlas .se-launch{justify-self:stretch}.se-atlas .se-world{flex:1 1 auto;justify-content:center}.se-atlas select{width:100%}.se-itinerary{gap:9px}.se-itinerary dl{gap:8px 14px}.se-itinerary dd{font-size:.95rem}}',
      '@container(min-width:265px) and (max-width:650px){.se-itinerary.se-ready{grid-template-columns:minmax(0,1fr) auto;align-items:center;padding:12px}.se-itinerary.se-ready>:is(p,dl,.se-tag){grid-column:1/-1}.se-itinerary.se-ready h4{font-size:clamp(1.22rem,6.6cqi,1.7rem)}.se-atlas .se-ready .se-launch{grid-column:2;grid-row:2;max-width:min(44cqi,190px);font-size:.92rem;padding-inline:10px}}',
      '@container(max-width:380px){.se-atlas .se-destination-grid{margin:10px 0;gap:6px}.se-atlas button.se-world{padding-inline:8px;gap:6px}.se-atlas h3{font-size:1rem}.se-atlas .se-atlas-head{gap:6px}.se-viewport svg{max-height:174px}}',
      '.theme-contrast .se-atlas,.theme-contrast .se-viewport,.theme-contrast .se-atlas figure{background:#000!important;border-color:#fff}.theme-contrast .se-atlas [aria-pressed=true],.theme-contrast .se-atlas .se-browsing{outline:2px solid #ff0;outline-offset:-4px;text-decoration:underline}.theme-contrast .se-atlas button:focus-visible{outline-offset:3px!important}',
      '@media(forced-colors:active){.se-atlas [aria-pressed=true],.se-atlas .se-browsing{outline:2px solid Highlight;outline-offset:-4px}.se-shaft i{background:CanvasText}.se-world i{border:1px solid ButtonText}}',
      '.se-shell .se-work-step>summary{list-style:none;cursor:pointer}.se-shell .se-work-step>summary::-webkit-details-marker{display:none}',
      '.se-shell [style*="background"]>.text-slate-400{color:#334155!important}',
      '.se-shell .se-locked-badge{opacity:.65!important;filter:grayscale(1)}',
      '.se-shell .se-sr-status{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}',
      '@keyframes se-motion-trace-draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}',
      '.se-shell .se-motion-trace{stroke-dasharray:1;stroke-dashoffset:1;animation:se-motion-trace-draw .65s cubic-bezier(.2,.8,.2,1) forwards;vector-effect:non-scaling-stroke}',
      '.se-shell [data-spaceexplorer-compartment-visual]:focus{outline:3px solid #22d3ee;outline-offset:-4px}',
      '@media (prefers-reduced-motion:reduce){.se-shell .se-motion-trace{animation:none;stroke-dashoffset:0}}',
      '@media (pointer:coarse){.se-shell button,.se-shell summary{min-width:44px}}',
      '@media (max-width:520px){.se-shell .se-destination-grid,.se-shell .se-two-column-grid,.se-shell .se-interior-choice-grid{grid-template-columns:minmax(0,1fr)!important}.se-shell .se-resource-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}.se-shell .se-toolbar{align-items:stretch;flex-direction:column}.se-shell .se-toolbar>*{width:100%}.se-shell .se-debrief-nav{grid-template-columns:repeat(2,minmax(0,1fr))!important}}',
      '@media (prefers-contrast:more){.se-shell [class*="border-"]{border-color:#94a3b8!important}.se-shell [class*="bg-white/5"]{background-color:#1e293b!important}.se-shell button:disabled{opacity:1!important}.se-shell .se-locked-badge{opacity:1!important}}',
      '.se-hero-deck{position:relative;overflow:hidden;border-radius:18px;padding:16px 18px;border:1px solid rgba(167,139,250,.45);background:radial-gradient(ellipse 680px 260px at 85% 15%,rgba(56,189,248,.18),transparent 65%),linear-gradient(135deg,#090d1e 0%,#1e1b4b 55%,#172554 100%);box-shadow:0 16px 36px -14px rgba(15,23,42,.55),inset 0 1px 0 rgba(255,255,255,.10)}',
      '.se-telemetry-pill{display:inline-flex;align-items:center;gap:6px;border-radius:10px;padding:5px 10px;font-size:11px;font-weight:700;border:1px solid rgba(167,139,250,.32);background:rgba(15,23,42,.68);color:#e2e8f0}',
      '.theme-contrast .se-hero-deck,.theme-contrast .se-orbit-card,.theme-contrast .se-orbit-map{background:#000000!important;background-image:none!important;border:2px solid #ffff00!important;box-shadow:none!important}',
      '.theme-contrast .se-telemetry-pill{background:#000000!important;border-color:#ffff00!important;color:#ffff00!important}',
      '@media (forced-colors:active){.se-shell button,.se-shell summary,.se-shell textarea,.se-shell input,.se-shell select,.se-shell a[data-se-action]{border:1px solid ButtonText}.se-shell .se-choice-card{forced-color-adjust:auto}.se-shell [data-spaceexplorer-direct-route],.se-shell [data-spaceexplorer-staged-route-visual] polyline,.se-shell .se-motion-trace,.se-shell [data-spaceexplorer-compartment-restraint],.se-shell [data-spaceexplorer-compartment-hazard],.se-shell [data-spaceexplorer-work-anchor],.se-shell [data-spaceexplorer-work-rotation],.se-shell [data-spaceexplorer-work-tether],.se-shell [data-spaceexplorer-work-stabilization],.se-shell [data-spaceexplorer-work-loose-object]{stroke:CanvasText!important}.se-shell [data-spaceexplorer-compartment-visual] text{fill:CanvasText!important}.se-shell [data-spaceexplorer-compartment-visual]{forced-color-adjust:auto}.se-shell [data-spaceexplorer-compartment-visual]:focus{outline-color:Highlight!important}}'
    ].join('');
    document.head.appendChild(_seUx);
  }


  // WCAG live region
  (function() {
    if (typeof document === 'undefined' || !document.body || document.getElementById('allo-live-spaceexplorer')) return;
    var lr = document.createElement('div');
    lr.id = 'allo-live-spaceexplorer';
    lr.setAttribute('aria-live', 'polite');
    lr.setAttribute('aria-atomic', 'true');
    lr.setAttribute('role', 'status');
    lr.className = 'sr-only';
    lr.style.cssText = 'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);border:0';
    document.body.appendChild(lr);
  })();

  function announceToSR(msg) {
    if (typeof document === 'undefined') return;
    var el = document.getElementById('allo-live-spaceexplorer');
    if (el) { el.textContent = ''; setTimeout(function() { if (el.isConnected) el.textContent = msg; }, 50); }
  }

  // WCAG 2.3.3: Reduced motion preference
  var _prefersReducedMotion = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function animClass(cls) { return _prefersReducedMotion ? '' : cls; }

  // ═══════════════════════════════════════════════════════════════
  // ACHIEVEMENT BADGES — Persist across missions
  // ═══════════════════════════════════════════════════════════════
  var BADGES = [
    { id: 'first_contact', name: 'First Contact', icon: '\uD83D\uDEF8', desc: 'Complete your first mission' },
    { id: 'scientist', name: 'Chief Scientist', icon: '\uD83D\uDD2C', desc: 'Earn 500 total science points' },
    { id: 'perfect_run', name: 'Flawless Commander', icon: '\u2B50', desc: 'Achieve 100% optimal decisions on any mission' },
    { id: 'explorer', name: 'Solar System Explorer', icon: '\uD83C\uDF0C', desc: 'Complete every destination' },
    { id: 'techmaster', name: 'Tech Master', icon: '\u26A1', desc: 'Unlock all 8 technologies' },
    { id: 'survivor', name: 'Survivor', icon: '\uD83D\uDEE1\uFE0F', desc: 'Complete a mission with O\u2082 below 10%' },
    { id: 'marathon', name: 'Marathon', icon: '\uD83C\uDFC3', desc: 'Complete 10 total missions' },
    { id: 'proxima', name: 'Interstellar', icon: '\u2728', desc: 'Complete a mission to Proxima Centauri b' }
  ];

  // ═══════════════════════════════════════════════════════════════
  // DESTINATIONS — Solar system and beyond
  // ═══════════════════════════════════════════════════════════════
  var DESTINATIONS = [
    {
      id: 'mars', name: 'Mars', emoji: '\uD83D\uDD34', difficulty: 1,
      gravity: 3.72, atmosphere: 'CO\u2082 (95%), thin', temp: '-60\u00B0C avg',
      travelDays: 210, color: '#c0392b', desc: 'Explore the rocky terrain of the Red Planet and prepare for dust storms.',
      hazards: ['dust storms', 'radiation', 'thin atmosphere', 'cold'],
      scienceFocus: ['geology', 'astrobiology', 'atmospheric science'],
      unlockAt: 0 // available from start
    },
    {
      id: 'europa', name: 'Europa', emoji: '\u2744\uFE0F', difficulty: 2,
      gravity: 1.31, atmosphere: 'Trace O\u2082', temp: '-160\u00B0C avg',
      travelDays: 900, color: '#5dade2', desc: 'Jupiter\'s ice moon — subsurface ocean may harbor life.',
      hazards: ['extreme cold', 'radiation belts', 'ice crust instability', 'communication delay'],
      scienceFocus: ['oceanography', 'astrobiology', 'ice mechanics'],
      unlockAt: 1
    },
    {
      id: 'titan', name: 'Titan', emoji: '\uD83C\uDF2B\uFE0F', difficulty: 3,
      gravity: 1.35, atmosphere: 'N\u2082 (98%), CH\u2084 (1.4%), thick', temp: '-179\u00B0C avg',
      travelDays: 1200, color: '#d4a017', desc: 'Saturn\'s largest moon — methane lakes and thick haze.',
      hazards: ['methane rain', 'extreme cold', 'low visibility', 'hydrocarbon seas'],
      scienceFocus: ['organic chemistry', 'meteorology', 'prebiotic chemistry'],
      unlockAt: 2
    },
    {
      id: 'enceladus', name: 'Enceladus', emoji: '\uD83D\uDCA7', difficulty: 2,
      gravity: 0.113, atmosphere: 'Water vapor geysers', temp: '-198\u00B0C avg',
      travelDays: 1100, color: '#ecf0f1', desc: 'Geysers of water erupt from a hidden ocean beneath the ice.',
      hazards: ['microgravity', 'geyser plumes', 'ice particle bombardment', 'extreme cold'],
      scienceFocus: ['geophysics', 'hydrothermal chemistry', 'astrobiology'],
      unlockAt: 1
    },
    {
      id: 'venus_cloud', name: 'Venus Cloud City', emoji: '\u2601\uFE0F', difficulty: 3,
      gravity: 8.87, atmosphere: 'CO\u2082 (96%), H\u2082SO\u2084 clouds', temp: '55\u00B0C at 55km altitude',
      travelDays: 120, color: '#f0b27a', desc: 'Floating habitats in the Venusian upper atmosphere.',
      hazards: ['sulfuric acid clouds', 'high winds', 'corrosion', 'no surface access'],
      scienceFocus: ['atmospheric chemistry', 'aerodynamics', 'materials science'],
      unlockAt: 3
    },
    {
      id: 'proxima', name: 'Proxima Centauri b', emoji: '\u2728', difficulty: 5,
      gravity: 11.0, atmosphere: 'Unknown', temp: 'Variable (likely tidally locked)',
      travelDays: 73000, color: '#8e44ad', desc: 'The nearest exoplanet — 4.24 light-years away.',
      hazards: ['stellar flares', 'unknown biology', 'tidal locking', 'generation ship psychology'],
      scienceFocus: ['astrophysics', 'exoplanetology', 'generation ship sociology'],
      unlockAt: 4
    },
    {
      id: 'moon_base', name: 'Lunar Base Alpha', emoji: '\uD83C\uDF11', difficulty: 1,
      gravity: 1.62, atmosphere: 'None (vacuum)', temp: '-173 to 127\u00B0C',
      travelDays: 3, color: '#9ca3af', desc: 'Establish humanity\'s first permanent Moon base at Shackleton Crater.',
      hazards: ['micrometeorites', 'lunar dust', 'vacuum exposure', 'radiation'],
      scienceFocus: ['geology', 'engineering', 'resource extraction'],
      unlockAt: 0
    },
    {
      id: 'io', name: 'Io (Jupiter)', emoji: '\uD83C\uDF0B', difficulty: 4,
      gravity: 1.80, atmosphere: 'SO\u2082 (thin)', temp: '-143\u00B0C (surface), 1700\u00B0C (lava)',
      travelDays: 950, color: '#e8b730', desc: 'The most volcanically active body in the solar system \u2014 400+ active volcanoes.',
      hazards: ['lava flows', 'sulfur dioxide plumes', 'intense radiation', 'tidal heating quakes'],
      scienceFocus: ['volcanology', 'tidal mechanics', 'plasma physics'],
      unlockAt: 3
    },
    {
      id: 'asteroid', name: 'Asteroid 16 Psyche', emoji: '\u2604\uFE0F', difficulty: 3,
      gravity: 0.14, atmosphere: 'None', temp: '-93\u00B0C avg',
      travelDays: 700, color: '#71717a', desc: 'A metal-rich asteroid \u2014 possibly the exposed core of a protoplanet. (The famous "$10,000 quadrillion" price tag is a thought experiment, not a real valuation.)',
      hazards: ['microgravity', 'tumbling rotation', 'collision debris', 'communication blackouts'],
      scienceFocus: ['metallurgy', 'orbital mechanics', 'mining engineering'],
      unlockAt: 2
    }
  ];

  // ═══════════════════════════════════════════════════════════════
  // TECH TREE — Unlocks persist across runs
  // ═══════════════════════════════════════════════════════════════
  var TECH_TREE = [
    { id: 'solar_v2', name: 'Advanced Solar Panels', emoji: '\u2600\uFE0F', desc: '+20% power generation', cost: 50, effect: { powerBonus: 20 } },
    { id: 'recycler', name: 'Water Recycler', emoji: '\uD83D\uDCA7', desc: '-30% O\u2082 consumption per turn', cost: 75, effect: { o2SavePct: 30 } },
    { id: 'rad_shield', name: 'Radiation Shielding', emoji: '\uD83D\uDEE1\uFE0F', desc: 'Blocks radiation events', cost: 100, effect: { blockRadiation: true } },
    { id: 'ion_drive', name: 'Ion Propulsion', emoji: '\u26A1', desc: '-40% fuel cost for travel', cost: 120, effect: { fuelSavePct: 40 } },
    { id: 'ai_copilot', name: 'AI Co-Pilot', emoji: '\uD83E\uDD16', desc: 'Hints on optimal event choices', cost: 150, effect: { showHints: true } },
    { id: 'cryo_bay', name: 'Cryosleep Bay', emoji: '\u2744\uFE0F', desc: 'Crew doesn\'t consume O\u2082 during transit', cost: 200, effect: { cryoTransit: true } },
    { id: 'isru', name: 'ISRU Module', emoji: '\u26CF\uFE0F', desc: 'Extract resources from local environment', cost: 175, effect: { localResources: true } },
    { id: 'med_bay', name: 'Advanced Med Bay', emoji: '\uD83C\uDFE5', desc: '+15 morale recovery per turn', cost: 80, effect: { moraleBonus: 15 } }
  ];

  // ═══════════════════════════════════════════════════════════════
  // CREW SYSTEM — Named characters with specializations
  // ═══════════════════════════════════════════════════════════════
  var CREW_POOL = [
    { name: 'Dr. Kenji Tanaka', role: 'Geologist', emoji: '\uD83E\uDEA8', specialty: 'geology', bonus: { science: 5 }, quote: 'Every rock tells a story billions of years old.' },
    { name: 'Cmdr. Aisha Okonkwo', role: 'Commander', emoji: '\uD83D\uDE80', specialty: 'leadership', bonus: { morale: 5 }, quote: 'Stay calm, think clearly, act decisively.' },
    { name: 'Lt. Sofia Reyes', role: 'Pilot', emoji: '\uD83D\uDEF0\uFE0F', specialty: 'navigation', bonus: { fuel: 5 }, quote: 'Orbital mechanics isn\'t math — it\'s poetry.' },
    { name: 'Dr. Wei Chen', role: 'Biologist', emoji: '\uD83E\uDDEC', specialty: 'astrobiology', bonus: { o2: 5 }, quote: 'If there\'s water, there might be life.' },
    { name: 'Eng. Marcus Johansson', role: 'Engineer', emoji: '\uD83D\uDD27', specialty: 'systems', bonus: { hull: 5, power: 3 }, quote: 'Redundancy isn\'t paranoia — it\'s survival.' },
    { name: 'Dr. Priya Sharma', role: 'Physicist', emoji: '\u2699\uFE0F', specialty: 'physics', bonus: { power: 5 }, quote: 'The universe speaks in equations.' },
    { name: 'Sgt. Tomoko Ishida', role: 'Medic', emoji: '\uD83C\uDFE5', specialty: 'medical', bonus: { morale: 8 }, quote: 'A healthy crew is a capable crew.' },
    { name: 'Dr. Oluwaseun Adeyemi', role: 'Chemist', emoji: '\u2697\uFE0F', specialty: 'chemistry', bonus: { o2: 3, science: 3 }, quote: 'Chemistry is just atoms being social.' }
  ];

  function selectCrew(dest) {
    // Pick 4 crew members, prioritizing specialties relevant to the destination
    var pool = CREW_POOL.slice();
    var crew = [];
    // Always include a commander
    var cmdIdx = pool.findIndex(function(c) { return c.role === 'Commander'; });
    if (cmdIdx >= 0) { crew.push(pool.splice(cmdIdx, 1)[0]); }
    // Prioritize relevant specialties
    dest.scienceFocus.forEach(function(sf) {
      if (crew.length >= 4) return;
      var idx = pool.findIndex(function(c) { return c.specialty === sf || sf.indexOf(c.specialty) >= 0; });
      if (idx >= 0) crew.push(pool.splice(idx, 1)[0]);
    });
    // Fill remaining with random
    while (crew.length < 4 && pool.length > 0) {
      var ri = Math.floor(Math.random() * pool.length);
      crew.push(pool.splice(ri, 1)[0]);
    }
    return crew;
  }

  // ═══════════════════════════════════════════════════════════════
  // RESOURCE DEFINITIONS + PER-TURN DRAIN
  // ═══════════════════════════════════════════════════════════════
  var RESOURCES = {
    o2:     { label: 'O\u2082', emoji: '\uD83D\uDCA8', color: '#3b82f6', max: 100 },
    power:  { label: 'Power', emoji: '\u26A1', color: '#f59e0b', max: 100 },
    hull:   { label: 'Hull', emoji: '\uD83D\uDEE1\uFE0F', color: 'var(--allo-stem-text-soft, #94a3b8)', max: 100 },
    morale: { label: 'Morale', emoji: '\uD83D\uDE0A', color: '#22c55e', max: 100 },
    fuel:   { label: 'Fuel', emoji: '\u26FD', color: '#8b5cf6', max: 100 },
    science:{ label: 'Science', emoji: '\uD83D\uDD2C', color: '#06b6d4', max: 999 }
  };

  // Each destination drains resources differently each turn
  var DESTINATION_DRAINS = {
    mars:        { o2: -3, power: -2, fuel: -2, morale: -1 },
    europa:      { o2: -4, power: -4, fuel: -2, morale: -2, hull: -1 },
    titan:       { o2: -3, power: -3, fuel: -3, morale: -2 },
    enceladus:   { o2: -4, power: -3, fuel: -2, morale: -1 },
    venus_cloud: { o2: -3, power: -2, fuel: -3, morale: -2, hull: -2 },
    proxima:     { o2: -5, power: -4, fuel: -4, morale: -3, hull: -1 }
  };

  // ── MISSION MODIFIERS ──
  // Each turn we roll a random atmospheric/scientific context and inject it
  // into the event prompt. Gives the same destination dozens of distinct
  // flavors across sessions — one run's Lunar Base Alpha is dealing with a
  // solar flare, another run's is chasing a mysterious lidar shadow. Each
  // modifier names a real scientific concept the event should explore.
  var MISSION_MODIFIERS = [
    'A coronal mass ejection is inbound — space-weather response required.',
    'Local seismic (or ice-quake) activity is rattling sensors.',
    'Long-range scans pinged something that does not match the star chart.',
    'Crew morale is dipping — interpersonal dynamics, isolation, or circadian stress.',
    'A life-support subsystem is wearing faster than spec — engineering puzzle.',
    'The local atmosphere or vacuum is warping an instrument reading.',
    'A micrometeoroid grazed the exterior — damage to assess, debris field to navigate.',
    'An abandoned mission left hardware nearby — salvage vs. safety tradeoff.',
    'The day/night cycle is disorienting — circadian rhythm / photoperiod challenge.',
    'A sample from an earlier turn reveals a surprising chemistry or biology result.',
    'Comms with Earth are patchy — light-speed delay and bandwidth puzzle.',
    'Background radiation spiked locally — ionizing environment hazard.',
    'A regolith/dust storm is developing — particulate physics + optical obscuration.',
    'A crew member made a serendipitous observation they want to investigate.',
    'A thermal anomaly is complicating heat management — thermodynamics puzzle.',
    'A previously quiet instrument is suddenly streaming data — what is it?',
    'Power budgets are tight and a subsystem is drawing more than expected.',
    'Something in terrain shadow refuses to show on lidar — a true unknown.',
    'A brief observation window for a rare alignment is closing in one turn.',
    'The crew has developed a small rivalry between disciplines — teaming problem.'
  ];

  function getInitialResources(dest, tech, crew) {
    var base = { o2: 85, power: 80, hull: 100, morale: 75, fuel: 90, science: 0 };
    // Tech bonuses
    if (tech && tech.indexOf('solar_v2') >= 0) base.power = Math.min(100, base.power + 20);
    if (tech && tech.indexOf('med_bay') >= 0) base.morale = Math.min(100, base.morale + 15);
    // Crew bonuses
    if (crew) {
      crew.forEach(function(c) {
        if (c.bonus) Object.keys(c.bonus).forEach(function(k) { if (base[k] !== undefined) base[k] = Math.min(RESOURCES[k].max, base[k] + c.bonus[k]); });
      });
    }
    // Harder destinations start with less
    if (dest.difficulty >= 3) { base.o2 -= 10; base.fuel -= 15; }
    if (dest.difficulty >= 5) { base.o2 -= 15; base.power -= 10; base.morale -= 10; }
    return base;
  }

  // ── Power Allocation ──
  // Each turn the player distributes a pool of pips across four ship systems.
  // Allocation is read here (in drain) and at event resolution. Persists between
  // turns as the default so casual players can just mash Launch; deliberate
  // players tune per turn. Tech solar_v2 adds 2 pips so the upgrade is felt.
  var DEFAULT_ALLOCATION = { life: 3, science: 2, shields: 3, comms: 2 };
  function getPipPool(tech) {
    var pool = 10;
    if (tech && tech.indexOf('solar_v2') >= 0) pool += 2;
    return pool;
  }
  function normalizeAllocation(alloc, tech) {
    var pool = getPipPool(tech);
    var base = alloc || DEFAULT_ALLOCATION;
    var sum = (base.life || 0) + (base.science || 0) + (base.shields || 0) + (base.comms || 0);
    if (sum === pool) return base;
    // Scale each axis to hit the pool exactly (rounding, with Life Support
    // absorbing any leftover so O2 drain never creeps).
    if (sum === 0) return Object.assign({}, DEFAULT_ALLOCATION);
    var scale = pool / sum;
    var out = {
      life: Math.round((base.life || 0) * scale),
      science: Math.round((base.science || 0) * scale),
      shields: Math.round((base.shields || 0) * scale),
      comms: Math.round((base.comms || 0) * scale)
    };
    var diff = pool - (out.life + out.science + out.shields + out.comms);
    out.life = Math.max(0, out.life + diff);
    return out;
  }

  function applyTurnDrain(resources, dest, tech, allocation) {
    var drain = DESTINATION_DRAINS[dest.id] || { o2: -2, power: -2, fuel: -1 };
    var newRes = Object.assign({}, resources);
    var alloc = normalizeAllocation(allocation, tech);
    Object.keys(drain).forEach(function(k) {
      var amount = drain[k];
      // Tech mitigations
      if (k === 'o2' && tech && tech.indexOf('recycler') >= 0) amount = Math.round(amount * 0.7);
      if (k === 'power' && tech && tech.indexOf('solar_v2') >= 0) amount = Math.round(amount * 0.8);
      if (k === 'fuel' && tech && tech.indexOf('ion_drive') >= 0) amount = Math.round(amount * 0.6);
      // Power Allocation: Life Support pips reduce O2 drain by 1 each (cap 0).
      if (k === 'o2') amount = Math.min(0, amount + (alloc.life || 0));
      newRes[k] = Math.max(0, Math.min(RESOURCES[k].max, (newRes[k] || 0) + amount));
    });
    return newRes;
  }

  var INTERIOR_ZONES = [
    {
      id: 'flightdeck', name: 'Flight deck', short: 'Flight', icon: '\uD83E\uDDED',
      activity: 'Confirm the attitude reference and secure the command tablet.', workObject: 'command tablet',
      workDiagram: {
        quick: { label: 'Single handrail', x: 282, y: 225, contactX: 304, contactY: 211 },
        primary: { label: 'Left foot loop', x: 282, y: 225, contactX: 305, contactY: 211 },
        secondary: { label: 'Right foot loop', x: 358, y: 225, contactX: 336, contactY: 211 },
        tether: { label: 'Tablet tether', anchorX: 420, anchorY: 181, objectX: 457, objectY: 121 }
      },
      challenge: 'Floating controls can drift into the crew path during a maneuver.',
      orientationChallenge: {
        prompt: 'After a maneuver, which cue reliably re-establishes the spacecraft\u2019s forward direction?',
        principle: 'Spacecraft axes and fixed labels define the local frame \u2014 not gravity or a drifting object.',
        correctId: 'fixed',
        correctFeedback: 'Correct. The attitude display and labeled forward hatch stay fixed to the spacecraft, so they restore a shared local frame.',
        retryFeedback: 'That cue can drift or change with your body position. Reorient with a label or instrument fixed to the spacecraft.',
        options: [
          { id: 'floating', label: 'Direction of the loose tablet' },
          { id: 'fixed', label: 'Attitude display + forward hatch' },
          { id: 'floor', label: 'Whichever wall looks like the floor' }
        ]
      },
      activityOptions: [
        { id: 'secured', label: 'Foot restraint + tablet tether', hint: 'Two control points \u2022 maneuver-ready', controlLevel: 2, feedback: 'The foot restraint gives your body a reaction point while the tether keeps the tablet within reach.' },
        { id: 'quick', label: 'One handrail + tablet tether', hint: 'Lower control margin \u2022 stable cabin only', controlLevel: 1, feedback: 'In the stable cabin, the handrail provides enough leverage for this light task.', recoveryFeedback: 'During the maneuver, one handrail does not fully control your body as the tablet changes direction. Re-brace at two points before retrying.' }
      ]
    },
    {
      id: 'lab', name: 'Science lab', short: 'Lab', icon: '\uD83E\uDDEA',
      activity: 'Tether the specimen bag before opening the experiment rack.', workObject: 'specimen bag',
      workDiagram: {
        quick: { label: 'Rail 04 handhold', x: 282, y: 181, contactX: 304, contactY: 204 },
        primary: { label: 'Rail 04 brace', x: 270, y: 181, contactX: 304, contactY: 205 },
        secondary: { label: 'Waist restraint', x: 358, y: 225, contactX: 336, contactY: 211 },
        tether: { label: 'Specimen tether', anchorX: 420, anchorY: 181, objectX: 462, objectY: 122 }
      },
      challenge: 'A loose sample keeps moving until a hand, rail, or wall stops it.',
      orientationChallenge: {
        prompt: 'Which cue keeps your body aligned with the experiment rack?',
        principle: 'Numbered handrails and rack labels are fixed references; floating samples are not.',
        correctId: 'fixed',
        correctFeedback: 'Correct. The numbered rail and rack label define the worksite even while your body rotates.',
        retryFeedback: 'That cue does not stay fixed to the lab. Use the rack label and numbered handrail to rebuild your local frame.',
        options: [
          { id: 'fixed', label: 'Rack label + numbered handrail' },
          { id: 'floating', label: 'Direction of the specimen bag' },
          { id: 'floor', label: 'The wall nearest your feet' }
        ]
      },
      activityOptions: [
        { id: 'secured', label: 'Body restraint + specimen tether', hint: 'Two control points \u2022 maneuver-ready', controlLevel: 2, feedback: 'Your body restraint supplies a reaction point while the specimen tether prevents a loose sample.' },
        { id: 'quick', label: 'One handrail + specimen tether', hint: 'Lower control margin \u2022 stable cabin only', controlLevel: 1, feedback: 'With the cabin stable, one firm handrail contact controls the small rack-opening force.', recoveryFeedback: 'During the maneuver, the rack force pulls your one-point brace off line and the specimen starts to drift. Re-brace at two points before retrying.' }
      ]
    },
    {
      id: 'medbay', name: 'Medical bay', short: 'Med', icon: '\uD83E\uDE7A',
      activity: 'Stow the medical kit and brace the patient restraint.', workObject: 'medical kit',
      workDiagram: {
        quick: { label: 'Left caregiver grip', x: 223, y: 149, contactX: 304, contactY: 197 },
        primary: { label: 'Left caregiver grip', x: 223, y: 149, contactX: 304, contactY: 197 },
        secondary: { label: 'Right caregiver grip', x: 417, y: 149, contactX: 336, contactY: 197 },
        tether: { label: 'Medical-kit tether', anchorX: 420, anchorY: 181, objectX: 467, objectY: 116 }
      },
      challenge: 'Crew and equipment both need restraint during treatment.',
      orientationChallenge: {
        prompt: 'Which cue gives the caregiver and patient the same treatment orientation?',
        principle: 'Shared fixed labels create a common frame for coordinated care in microgravity.',
        correctId: 'fixed',
        correctFeedback: 'Correct. Head/foot labels and caregiver handholds give both crew members the same treatment frame.',
        retryFeedback: 'That cue can move independently of the patient. Use the restraint labels and fixed caregiver grips.',
        options: [
          { id: 'floor', label: 'The Earth-facing wall' },
          { id: 'floating', label: 'Direction of the loose medical kit' },
          { id: 'fixed', label: 'Head/foot labels + caregiver grips' }
        ]
      },
      activityOptions: [
        { id: 'secured', label: 'Caregiver restraint + patient restraint', hint: 'Two control points \u2022 maneuver-ready', controlLevel: 2, feedback: 'Restraining both caregiver and patient creates a stable treatment frame while the kit stays tethered.' },
        { id: 'quick', label: 'Handrail + patient restraint', hint: 'Lower control margin \u2022 stable cabin only', controlLevel: 1, feedback: 'In the stable cabin, a handrail keeps the caregiver aligned with the restrained patient.', recoveryFeedback: 'During the maneuver, the caregiver pivots around the single handhold and loses alignment with the patient. Add a body restraint before retrying.' }
      ]
    },
    {
      id: 'engineering', name: 'Engineering', short: 'Engineering', icon: '\u2699\uFE0F',
      activity: 'Inspect the oxygen scrubber and lock the tool pouch.', workObject: 'tool pouch',
      workDiagram: {
        quick: { label: 'Single handrail', x: 282, y: 225, contactX: 304, contactY: 211 },
        primary: { label: 'Left foot loop', x: 302, y: 207, contactX: 310, contactY: 216 },
        secondary: { label: 'Right foot loop', x: 338, y: 207, contactX: 330, contactY: 216 },
        tether: { label: 'Tool tether', anchorX: 420, anchorY: 181, objectX: 464, objectY: 120 }
      },
      challenge: 'Turning a tool can rotate an unbraced astronaut in the opposite direction.',
      orientationChallenge: {
        prompt: 'Before applying tool torque, which cue sets a safe bracing direction?',
        principle: 'Align restraint with the fixed torque reference so the station can absorb the reaction force.',
        correctId: 'fixed',
        correctFeedback: 'Correct. The torque arrow and foot restraint align your body so the station absorbs the opposite rotation.',
        retryFeedback: 'That cue does not define a safe reaction line. Match the panel torque arrow to a fixed body restraint.',
        options: [
          { id: 'floating', label: 'Direction of the drifting tool pouch' },
          { id: 'floor', label: 'The visually lowest wall' },
          { id: 'fixed', label: 'Torque arrow + foot restraint' }
        ]
      },
      activityOptions: [
        { id: 'secured', label: 'Foot restraint + tool tether', hint: 'Two control points \u2022 maneuver-ready', controlLevel: 2, feedback: 'The foot restraint resists the tool torque while the tether keeps every tool attached.' },
        { id: 'quick', label: 'One handrail + tool tether', hint: 'Lower control margin \u2022 stable cabin only', controlLevel: 1, feedback: 'In the stable cabin, a handrail supplies enough counter-torque for the inspection.', recoveryFeedback: 'During the maneuver, tool torque rotates you around the single handhold. Add a second restraint point before retrying.' }
      ]
    }
  ];

  var INTERIOR_CONDITIONS = [
    {
      id: 'stable', label: 'Stable cabin', short: 'Stable', icon: '\u2693',
      description: 'No planned attitude change. Short gentle translations remain predictable.',
      speedFactor: 1,
      gentleSpanLimit: 2,
      activityControlRequired: 1
    },
    {
      id: 'maneuver', label: 'Station maneuver', short: 'Maneuver', icon: '\uD83D\uDEF0\uFE0F',
      description: 'The station is changing attitude. Apparent drift changes while the crew member is in transit.',
      speedFactor: 1.15,
      gentleSpanLimit: 1,
      activityControlRequired: 2
    }
  ];

  var INTERIOR_PAYLOADS = [
    {
      id: 'none', label: 'Hands free', short: 'No payload', icon: '\u25CB', massKg: 0, inertiaFactor: 1,
      description: 'Baseline movement. Your body still has mass, but no carried object adds inertia.'
    },
    {
      id: 'specimen', label: 'Specimen bag', short: '4 kg specimen', icon: '\uD83E\uDDEA', massKg: 4, inertiaFactor: 1.15,
      description: 'A secured sample adds a small but measurable amount of braking distance.'
    },
    {
      id: 'toolcase', label: 'Tool case', short: '10 kg tool case', icon: '\uD83E\uDDF0', massKg: 10, inertiaFactor: 1.35,
      description: 'The heavy case strongly resists changes in motion and reduces the safe range of a gentle push.'
    }
  ];

  var INTERIOR_ROUTE_POINTS = {
    flightdeck: { x: 105, y: 211 },
    lab: { x: 253, y: 160 },
    medbay: { x: 386, y: 120 },
    engineering: { x: 535, y: 81 }
  };

  function getInteriorCondition(conditionId) {
    return INTERIOR_CONDITIONS.find(function(condition) { return condition.id === conditionId; }) || INTERIOR_CONDITIONS[0];
  }

  function getInteriorPayload(payloadId) {
    return INTERIOR_PAYLOADS.find(function(payload) { return payload.id === payloadId; }) || INTERIOR_PAYLOADS[0];
  }

  var DEFAULT_INTERIOR_WORK_DIAGRAM = {
    quick: { label: 'Single handrail', x: 282, y: 225, contactX: 304, contactY: 211 },
    primary: { label: 'Primary restraint', x: 282, y: 225, contactX: 305, contactY: 211 },
    secondary: { label: 'Secondary restraint', x: 358, y: 225, contactX: 336, contactY: 211 },
    tether: { label: 'Equipment tether', anchorX: 420, anchorY: 181, objectX: 458, objectY: 125 }
  };

  function normalizeInteriorWorkAnchor(value, fallback) {
    var item = value && typeof value === 'object' ? value : {};
    var base = fallback || DEFAULT_INTERIOR_WORK_DIAGRAM.primary;
    function coordinate(key, max) {
      var number = Number(item[key]);
      return isFinite(number) && number >= 0 && number <= max ? number : base[key];
    }
    return {
      label: typeof item.label === 'string' && item.label.trim() ? item.label.trim() : base.label,
      x: coordinate('x', 640),
      y: coordinate('y', 270),
      contactX: coordinate('contactX', 640),
      contactY: coordinate('contactY', 270)
    };
  }

  function normalizeInteriorWorkTether(value, fallback) {
    var item = value && typeof value === 'object' ? value : {};
    var base = fallback || DEFAULT_INTERIOR_WORK_DIAGRAM.tether;
    function coordinate(key, max) {
      var number = Number(item[key]);
      return isFinite(number) && number >= 0 && number <= max ? number : base[key];
    }
    return {
      label: typeof item.label === 'string' && item.label.trim() ? item.label.trim() : base.label,
      anchorX: coordinate('anchorX', 640),
      anchorY: coordinate('anchorY', 270),
      objectX: coordinate('objectX', 640),
      objectY: coordinate('objectY', 270)
    };
  }

  function getInteriorWorkDiagram(zoneId) {
    var zone = INTERIOR_ZONES.find(function(item) { return item.id === zoneId; });
    var diagram = zone && zone.workDiagram && typeof zone.workDiagram === 'object' ? zone.workDiagram : {};
    return {
      quick: normalizeInteriorWorkAnchor(diagram.quick, DEFAULT_INTERIOR_WORK_DIAGRAM.quick),
      primary: normalizeInteriorWorkAnchor(diagram.primary, DEFAULT_INTERIOR_WORK_DIAGRAM.primary),
      secondary: normalizeInteriorWorkAnchor(diagram.secondary, DEFAULT_INTERIOR_WORK_DIAGRAM.secondary),
      tether: normalizeInteriorWorkTether(diagram.tether, DEFAULT_INTERIOR_WORK_DIAGRAM.tether)
    };
  }

  function createInteriorOrientation() {
    return {
      position: 'flightdeck', target: 'lab', routeMode: 'direct', condition: 'stable', tasks: {},
      payloadId: 'none', predictionMode: 'guided', predictionStrategy: 'gentle', predictionChoice: null,
      controlledMoves: 0, maneuverControlledMoves: 0, recoveryCount: 0, attempts: 0,
      activityAttempts: {}, activityRecoveryCount: 0, activityResults: {},
      viewMode: 'route', orientationAttempts: {}, orientationResults: {},
      activeRecovery: null, lastRecoveryResult: null, practiceLog: [], workStepExpanded: false,
      lastResult: null, lastActivityResult: null, feedback: '', readinessComplete: false
    };
  }

  function normalizeInteriorCounter(value) {
    var number = Number(value);
    return isFinite(number) && number > 0 ? Math.floor(number) : 0;
  }

  function countInteriorCompletedActivities(tasks) {
    var completedTasks = tasks || {};
    return INTERIOR_ZONES.filter(function(zone) { return completedTasks[zone.id] === true; }).length;
  }

  function getInteriorNavigationDirection(fromId, toId) {
    var fromIndex = INTERIOR_ZONES.findIndex(function(zone) { return zone.id === fromId; });
    var toIndex = INTERIOR_ZONES.findIndex(function(zone) { return zone.id === toId; });
    if (fromIndex < 0 || toIndex < 0 || fromIndex === toIndex) return null;
    return toIndex > fromIndex ? 'engineering' : 'flightdeck';
  }

  function getInteriorCompactZoneLabel(zone) {
    if (!zone) return 'END CAP';
    if (zone.id === 'flightdeck') return 'FLIGHT';
    if (zone.id === 'engineering') return 'ENG';
    return zone.short.toUpperCase();
  }

  function getInteriorOrientationChallenge(zoneId) {
    var zone = INTERIOR_ZONES.find(function(item) { return item.id === zoneId; });
    return zone && zone.orientationChallenge ? zone.orientationChallenge : null;
  }

  function evaluateInteriorOrientationChoice(zoneId, choiceId) {
    var challenge = getInteriorOrientationChallenge(zoneId);
    var option = challenge && challenge.options.find(function(item) { return item.id === choiceId; });
    if (!challenge || !option) {
      return {
        valid: false, correct: false, zoneId: zoneId || null, choiceId: choiceId || null,
        status: 'Choose a fixed reference',
        feedback: 'Choose one of the visible local-reference cues.'
      };
    }
    var correct = option.id === challenge.correctId;
    return {
      valid: true,
      correct: correct,
      zoneId: zoneId,
      choiceId: option.id,
      choiceLabel: option.label,
      status: correct ? 'Local frame confirmed' : 'Reorient and retry',
      feedback: correct ? challenge.correctFeedback : challenge.retryFeedback,
      principle: challenge.principle
    };
  }

  function normalizeInteriorOrientationResult(zoneId, value) {
    if (!value || typeof value !== 'object') return null;
    var evaluated = evaluateInteriorOrientationChoice(zoneId, value.choiceId);
    return evaluated.valid ? evaluated : null;
  }

  function countInteriorOrientationChecks(results) {
    var saved = results && typeof results === 'object' ? results : {};
    return INTERIOR_ZONES.reduce(function(total, zone) {
      var result = normalizeInteriorOrientationResult(zone.id, saved[zone.id]);
      return total + (result && result.correct ? 1 : 0);
    }, 0);
  }

  function applyInteriorOrientationChoice(orientation, zoneId, choiceId) {
    var current = orientation || createInteriorOrientation();
    if (current.position !== zoneId || normalizeInteriorRecovery(current.activeRecovery, current.position)) {
      return {
        state: current,
        result: {
          valid: false, correct: false, zoneId: zoneId || null, choiceId: choiceId || null,
          status: 'Reference check unavailable',
          feedback: 'Finish the current drift recovery before checking local references.'
        }
      };
    }
    var result = evaluateInteriorOrientationChoice(zoneId, choiceId);
    if (!result.valid) return { state: current, result: result };
    var existing = normalizeInteriorOrientationResult(zoneId, (current.orientationResults || {})[zoneId]);
    if (existing && existing.correct) {
      return {
        state: current,
        result: Object.assign({}, existing, { status: 'Local frame already confirmed' })
      };
    }
    var attempts = Object.assign({}, current.orientationAttempts || {});
    attempts[zoneId] = normalizeInteriorCounter(attempts[zoneId]) + 1;
    var results = Object.assign({}, current.orientationResults || {});
    results[zoneId] = { choiceId: result.choiceId, correct: result.correct };
    return {
      state: Object.assign({}, current, {
        orientationAttempts: attempts,
        orientationResults: results,
        practiceLog: appendInteriorPracticeLog(current.practiceLog, {
          kind: 'orientation', zoneId: zoneId, choiceId: result.choiceId, correct: result.correct
        })
      }),
      result: result
    };
  }

  function normalizeInteriorRecovery(value, positionId) {
    if (!value || typeof value !== 'object') return null;
    var fromZone = INTERIOR_ZONES.find(function(zone) { return zone.id === value.fromId; });
    var toZone = INTERIOR_ZONES.find(function(zone) { return zone.id === value.toId; });
    var validStrategy = ['rail', 'gentle', 'hard'].indexOf(value.strategy) >= 0;
    var speed = Number(value.speed);
    var stoppingDistance = Number(value.stoppingDistance);
    if (!fromZone || !toZone || fromZone.id === toZone.id || !validStrategy || !isFinite(speed) || speed < 0 || !isFinite(stoppingDistance) || stoppingDistance < 0) return null;
    if (positionId && toZone.id !== positionId) return null;
    return {
      fromId: fromZone.id,
      toId: toZone.id,
      strategy: value.strategy,
      method: value.method || value.strategy,
      conditionId: getInteriorCondition(value.conditionId).id,
      payloadId: getInteriorPayload(value.payloadId).id,
      speed: speed,
      stoppingDistance: stoppingDistance,
      attempts: normalizeInteriorCounter(value.attempts)
    };
  }

  function appendInteriorPracticeLog(log, record) {
    var current = Array.isArray(log) ? log.slice(-7) : [];
    if (record && typeof record === 'object') current.push(Object.assign({}, record));
    return current.slice(-8);
  }

  function isInteriorReadinessComplete(orientation) {
    var current = orientation || {};
    return !normalizeInteriorRecovery(current.activeRecovery, current.position) && countInteriorCompletedActivities(current.tasks) >= 2 && normalizeInteriorCounter(current.controlledMoves) >= 2;
  }

  function evaluateInteriorRecovery(recovery, actionId) {
    var current = normalizeInteriorRecovery(recovery);
    if (!current) return { valid: false, controlled: false, status: 'No recovery needed', feedback: 'Choose a movement method before attempting a recovery.' };
    var condition = getInteriorCondition(current.conditionId);
    var payload = getInteriorPayload(current.payloadId);
    var action = actionId === 'rail' ? 'rail' : actionId === 'counterpush' ? 'counterpush' : '';
    if (!action) return { valid: false, controlled: false, status: 'Choose a recovery action', feedback: 'Select the marked handrail or attempt a counter-push.' };
    var controlled = action === 'rail' || (condition.id === 'stable' && current.stoppingDistance <= 0.3);
    var actionLabel = action === 'rail' ? 'Grab the marked handrail' : 'Counter-push and tuck';
    var feedback = controlled
      ? (action === 'rail'
        ? 'Hand contact arrests the drift. Secure the payload before beginning another translation.'
        : 'The counter-push removes the remaining drift while the cabin reference is stable.')
      : (condition.id === 'maneuver'
        ? 'The changing cabin reference makes the counter-push miss its braking line. Use the marked handrail.'
        : 'There is too much momentum for one counter-push. Protect the ' + (payload.id === 'none' ? 'crew member' : payload.label.toLowerCase()) + ' and grab the marked handrail.');
    return {
      valid: true,
      controlled: controlled,
      resolved: controlled,
      actionId: action,
      actionLabel: actionLabel,
      condition: condition,
      payload: payload,
      status: controlled ? 'Drift arrested' : 'Recovery still active',
      feedback: feedback
    };
  }

  function applyInteriorRecoveryDecision(orientation, actionId) {
    var current = orientation || createInteriorOrientation();
    var recovery = normalizeInteriorRecovery(current.activeRecovery, current.position);
    var result = evaluateInteriorRecovery(recovery, actionId);
    if (!result.valid) return { state: current, result: result };
    var recoveryRecord = {
      kind: 'recovery',
      actionId: result.actionId,
      actionLabel: result.actionLabel,
      fromId: recovery.fromId,
      toId: recovery.toId,
      conditionId: recovery.conditionId,
      payloadId: recovery.payloadId,
      controlled: result.controlled,
      status: result.status
    };
    var nextLog = appendInteriorPracticeLog(current.practiceLog, recoveryRecord);
    if (!result.controlled) {
      var nextRecovery = Object.assign({}, recovery, { attempts: recovery.attempts + 1 });
      return {
        state: Object.assign({}, current, {
          activeRecovery: nextRecovery,
          lastRecoveryResult: recoveryRecord,
          practiceLog: nextLog,
          feedback: result.feedback,
          readinessComplete: false
        }),
        result: Object.assign({}, result, recoveryRecord)
      };
    }
    var nextState = Object.assign({}, current, {
      activeRecovery: null,
      lastRecoveryResult: recoveryRecord,
      practiceLog: nextLog,
      workStepExpanded: true,
      lastResult: Object.assign({}, current.lastResult || {}, {
        recoveryResolved: true,
        recoveryActionId: result.actionId,
        recoveryActionLabel: result.actionLabel,
        status: 'Recovery complete'
      }),
      feedback: result.feedback
    });
    nextState.readinessComplete = isInteriorReadinessComplete(nextState);
    return { state: nextState, result: Object.assign({}, result, recoveryRecord) };
  }

  function evaluateInteriorActivity(zoneId, optionId, conditionId) {
    var zone = INTERIOR_ZONES.find(function(item) { return item.id === zoneId; });
    var condition = getInteriorCondition(conditionId);
    if (!zone) {
      return { valid: false, controlled: false, status: 'Choose a compartment', feedback: 'Move to a known compartment before choosing a work setup.' };
    }
    var option = (zone.activityOptions || []).find(function(item) { return item.id === optionId; });
    if (!option) {
      return { valid: false, controlled: false, zone: zone, condition: condition, status: 'Choose a work setup', feedback: 'Select one of the available restraint setups before beginning the activity.' };
    }
    var controlled = option.controlLevel >= condition.activityControlRequired;
    return {
      valid: true,
      controlled: controlled,
      zone: zone,
      option: option,
      condition: condition,
      status: controlled ? 'Procedure secured' : 'Work recovery needed',
      feedback: controlled ? option.feedback : (option.recoveryFeedback || 'This setup does not provide enough control. Add another restraint point before retrying.')
    };
  }

  function applyInteriorActivityDecision(orientation, optionId) {
    var current = orientation || createInteriorOrientation();
    var zoneId = current.position || 'flightdeck';
    var result = evaluateInteriorActivity(zoneId, optionId, current.condition || 'stable');
    if (!result.valid) return { state: current, result: result };
    if ((current.tasks || {})[zoneId]) {
      return {
        state: current,
        result: { valid: false, controlled: true, zone: result.zone, option: result.option, condition: result.condition, status: 'Activity already complete', feedback: 'This compartment activity is already secured.' }
      };
    }

    var nextTasks = Object.assign({}, current.tasks || {});
    if (result.controlled) nextTasks[zoneId] = true;
    var nextAttempts = Object.assign({}, current.activityAttempts || {});
    nextAttempts[zoneId] = normalizeInteriorCounter(nextAttempts[zoneId]) + 1;
    var nextBase = Object.assign({}, current, {
      tasks: nextTasks,
      activityAttempts: nextAttempts,
      activityRecoveryCount: normalizeInteriorCounter(current.activityRecoveryCount) + (result.controlled ? 0 : 1)
    });
    nextBase.readinessComplete = isInteriorReadinessComplete(nextBase);

    var completed = countInteriorCompletedActivities(nextTasks);
    var guidance = result.controlled
      ? (nextBase.readinessComplete
        ? 'Activity logged. Cabin orientation complete.'
        : completed >= 2
          ? 'Activity logged. Practice one more controlled translation to finish orientation.'
          : 'Activity logged. Work in one more compartment to continue orientation.')
      : 'The activity remains incomplete. Choose the maneuver-ready setup and retry.';
    var message = result.feedback + ' ' + guidance;
    var activityRecord = {
      zoneId: zoneId,
      zoneName: result.zone.name,
      optionId: result.option.id,
      optionLabel: result.option.label,
      conditionId: result.condition.id,
      conditionLabel: result.condition.label,
      controlled: result.controlled,
      status: result.status,
      feedback: message
    };
    var nextActivityResults = Object.assign({}, current.activityResults || {});
    if (result.controlled) nextActivityResults[zoneId] = activityRecord;
    var nextState = Object.assign({}, nextBase, {
      activityResults: nextActivityResults,
      lastActivityResult: activityRecord,
      practiceLog: appendInteriorPracticeLog(current.practiceLog, {
        kind: 'activity',
        zoneId: zoneId,
        optionId: result.option.id,
        conditionId: result.condition.id,
        controlled: result.controlled,
        status: result.status
      }),
      workStepExpanded: true,
      feedback: message
    });
    return { state: nextState, result: Object.assign({}, result, activityRecord) };
  }

  function deriveInteriorActivityVisualState(orientation, zoneId, conditionId) {
    var current = orientation || {};
    var zone = INTERIOR_ZONES.find(function(item) { return item.id === zoneId; });
    if (!zone || current.position !== zone.id) {
      return { state: 'idle', blocked: false, attemptCount: 0, result: null };
    }
    var attemptCount = normalizeInteriorCounter((current.activityAttempts || {})[zone.id]);
    var completed = (current.tasks || {})[zone.id] === true;
    var blocked = !!normalizeInteriorRecovery(current.activeRecovery, zone.id);
    var activeConditionId = getInteriorCondition(conditionId || current.condition).id;
    var candidate = current.lastActivityResult;
    var matchingResult = candidate && typeof candidate === 'object' &&
      candidate.zoneId === zone.id && candidate.conditionId === activeConditionId &&
      typeof candidate.controlled === 'boolean' ? candidate : null;
    var state = completed
      ? 'stabilized'
      : blocked
        ? 'idle'
        : matchingResult && matchingResult.controlled === false
          ? 'rotation'
          : (current.workStepExpanded || attemptCount > 0)
            ? 'setup'
            : 'idle';
    return {
      state: state,
      blocked: blocked,
      attemptCount: attemptCount,
      result: completed ? ((current.activityResults || {})[zone.id] || matchingResult) : matchingResult
    };
  }

  function buildInteriorMotionTrace(fromId, toId, controlled, conditionId, inertiaFactor) {
    var start = INTERIOR_ROUTE_POINTS[fromId];
    var destination = INTERIOR_ROUTE_POINTS[toId];
    if (!start || !destination || fromId === toId) return null;
    var condition = getInteriorCondition(conditionId);
    var dx = destination.x - start.x;
    var dy = destination.y - start.y;
    var length = Math.sqrt(dx * dx + dy * dy) || 1;
    var unitX = dx / length;
    var unitY = dy / length;
    var traceInertia = Number(inertiaFactor);
    if (!isFinite(traceInertia) || traceInertia < 1) traceInertia = 1;
    var overshootPixels = controlled ? 0 : Math.min(64, (24 + length * 0.08) * traceInertia);
    var unclampedEndX = destination.x + unitX * overshootPixels;
    var unclampedEndY = destination.y + unitY * overshootPixels;
    var end = {
      x: Math.max(20, Math.min(620, unclampedEndX)),
      y: Math.max(46, Math.min(244, unclampedEndY))
    };
    var normalX = -unitY;
    var normalY = unitX;
    var curveOffset = condition.id === 'maneuver' ? 18 : (controlled ? 0 : 8);
    var direction = dx >= 0 ? -1 : 1;
    var control = {
      x: (start.x + end.x) / 2 + normalX * curveOffset * direction,
      y: (start.y + end.y) / 2 + normalY * curveOffset * direction
    };
    function rounded(value) { return Math.round(value * 10) / 10; }
    return {
      fromId: fromId,
      toId: toId,
      controlled: !!controlled,
      condition: condition,
      inertiaFactor: traceInertia,
      start: { x: rounded(start.x), y: rounded(start.y) },
      destination: { x: rounded(destination.x), y: rounded(destination.y) },
      end: { x: rounded(end.x), y: rounded(end.y) },
      control: { x: rounded(control.x), y: rounded(control.y) },
      overshootPixels: rounded(overshootPixels),
      path: 'M ' + rounded(start.x) + ' ' + rounded(start.y) + ' Q ' + rounded(control.x) + ' ' + rounded(control.y) + ' ' + rounded(end.x) + ' ' + rounded(end.y),
      label: controlled ? 'Controlled stop at ' + toId : 'Inertia overshoot beyond ' + toId
    };
  }

  function evaluateInteriorTranslation(fromId, toId, strategy, conditionId, payloadId) {
    var fromIndex = INTERIOR_ZONES.findIndex(function(zone) { return zone.id === fromId; });
    var toIndex = INTERIOR_ZONES.findIndex(function(zone) { return zone.id === toId; });
    if (fromIndex < 0 || toIndex < 0 || fromIndex === toIndex) {
      return {
        valid: false,
        controlled: false,
        status: 'Choose a different compartment',
        feedback: 'Select another compartment before practicing a translation.'
      };
    }
    var condition = getInteriorCondition(conditionId);
    var payload = getInteriorPayload(payloadId);
    var span = Math.abs(toIndex - fromIndex);
    var distance = span * 3.2;
    var method = strategy === 'rail' ? 'Handrail travel' : strategy === 'gentle' ? 'Gentle push + brake' : 'Hard push';
    var baseSpeed = strategy === 'rail' ? 0.08 : strategy === 'gentle' ? 0.18 + Math.max(0, span - 1) * 0.03 : 0.75;
    var speed = strategy === 'rail' ? baseSpeed : baseSpeed * condition.speedFactor;
    var stoppingDistance = strategy === 'rail' ? 0 : ((speed * speed) / 0.24) * payload.inertiaFactor;
    var controlled = strategy === 'rail' || (strategy === 'gentle' && span <= condition.gentleSpanLimit && stoppingDistance <= 0.22);
    var feedback = controlled
      ? (strategy === 'rail'
        ? (condition.id === 'maneuver'
          ? 'Continuous hand contact preserves a braking point while the station changes attitude.'
          : 'Continuous hand contact keeps the route slow and easy to stop.')
        : (condition.id === 'maneuver'
          ? 'On this short crossing, an early counter-push still produces a controlled arrival during the maneuver.'
          : 'A light push followed by an early counter-push produces a controlled arrival.'))
      : (strategy === 'gentle'
        ? (condition.id === 'maneuver'
          ? 'During an attitude maneuver, the changing cabin reference makes this crossing harder to predict. Use the handrail or break the route into one-compartment legs.'
          : 'The longer crossing builds more drift than one gentle counter-push can safely remove. Break the route into shorter legs.')
        : 'With no air drag to brake the crew member, the hard push carries too much momentum into the destination.');
    if (payload.id !== 'none' && strategy !== 'rail') {
      feedback += ' The ' + payload.label.toLowerCase() + ' increases the stopping distance to about ' + stoppingDistance.toFixed(2) + ' m.';
    } else if (payload.id !== 'none' && strategy === 'rail') {
      feedback += ' Continuous contact transfers the added payload inertia into the station structure.';
    }
    return {
      valid: true,
      from: INTERIOR_ZONES[fromIndex],
      to: INTERIOR_ZONES[toIndex],
      strategy: strategy,
      method: method,
      condition: condition,
      payload: payload,
      span: span,
      distance: distance,
      speed: speed,
      stoppingDistance: stoppingDistance,
      controlled: controlled,
      status: controlled ? 'Controlled arrival' : 'Recovery needed',
      feedback: feedback
    };
  }

  function buildInteriorRoutePlan(fromId, finalTargetId, routeMode, strategy, conditionId, payloadId) {
    var fromIndex = INTERIOR_ZONES.findIndex(function(zone) { return zone.id === fromId; });
    var targetIndex = INTERIOR_ZONES.findIndex(function(zone) { return zone.id === finalTargetId; });
    var validStrategies = ['rail', 'gentle', 'hard'];
    if (fromIndex < 0 || targetIndex < 0 || fromIndex === targetIndex || validStrategies.indexOf(strategy) < 0) {
      return {
        valid: false,
        mode: routeMode === 'staged' ? 'staged' : 'direct',
        finalTarget: targetIndex >= 0 ? INTERIOR_ZONES[targetIndex] : null,
        waypointIds: [], waypoints: [], legs: [], nextTargetId: null,
        totalDistance: 0, controlled: false, remainingStops: 0
      };
    }

    var mode = routeMode === 'staged' ? 'staged' : 'direct';
    var direction = targetIndex > fromIndex ? 1 : -1;
    var waypointIndexes = [];
    if (mode === 'staged') {
      var condition = getInteriorCondition(conditionId);
      var safeSpan = strategy === 'gentle' ? Math.max(1, condition.gentleSpanLimit) : 1;
      var cursor = fromIndex;
      while (cursor !== targetIndex) {
        var remaining = Math.abs(targetIndex - cursor);
        cursor += direction * Math.min(safeSpan, remaining);
        waypointIndexes.push(cursor);
      }
    } else {
      waypointIndexes.push(targetIndex);
    }

    var legs = [];
    var legStartId = fromId;
    waypointIndexes.forEach(function(index) {
      var waypointId = INTERIOR_ZONES[index].id;
      legs.push(evaluateInteriorTranslation(legStartId, waypointId, strategy, conditionId, payloadId));
      legStartId = waypointId;
    });
    var waypointIds = waypointIndexes.map(function(index) { return INTERIOR_ZONES[index].id; });
    return {
      valid: legs.length > 0 && legs.every(function(leg) { return leg.valid; }),
      mode: mode,
      payload: getInteriorPayload(payloadId),
      finalTarget: INTERIOR_ZONES[targetIndex],
      waypointIds: waypointIds,
      waypoints: waypointIndexes.map(function(index) { return INTERIOR_ZONES[index]; }),
      legs: legs,
      nextTargetId: waypointIds[0] || null,
      totalDistance: legs.reduce(function(total, leg) { return total + (leg.distance || 0); }, 0),
      controlled: legs.length > 0 && legs.every(function(leg) { return leg.controlled; }),
      remainingStops: Math.max(0, waypointIds.length - 1)
    };
  }

  function buildInteriorPracticeInsight(orientation) {
    var current = orientation || {};
    var log = Array.isArray(current.practiceLog) ? current.practiceLog : [];
    if (normalizeInteriorRecovery(current.activeRecovery, current.position)) {
      return 'The final translation still needed an active recovery. Grabbing a handrail before cabin work would restore a stable reference.';
    }
    var firstUnsafeMove = log.findIndex(function(entry) { return entry.kind === 'translation' && entry.controlled === false; });
    var laterControlledMove = firstUnsafeMove >= 0 && log.slice(firstUnsafeMove + 1).some(function(entry) { return entry.kind === 'translation' && entry.controlled === true; });
    if (laterControlledMove) {
      return 'Adaptation observed: after an overshoot, the crew changed the movement plan and completed a controlled translation.';
    }
    var failedRecovery = log.findIndex(function(entry) { return entry.kind === 'recovery' && entry.controlled === false; });
    var laterRailRecovery = failedRecovery >= 0 && log.slice(failedRecovery + 1).some(function(entry) { return entry.kind === 'recovery' && entry.actionId === 'rail' && entry.controlled === true; });
    if (laterRailRecovery) {
      return 'Adaptation observed: the crew recognized that a counter-push was insufficient and transferred momentum through a handrail.';
    }
    var correctedWork = log.some(function(entry, index) {
      return entry.kind === 'activity' && entry.controlled === false && log.slice(index + 1).some(function(later) {
        return later.kind === 'activity' && later.zoneId === entry.zoneId && later.controlled === true;
      });
    });
    if (correctedWork) {
      return 'Adaptation observed: an unstable one-point pivot was revised so two restraints carried reaction forces into the station structure.';
    }
    var missedOrientation = log.findIndex(function(entry) { return entry.kind === 'orientation' && entry.correct === false; });
    var correctedOrientation = missedOrientation >= 0 && log.slice(missedOrientation + 1).some(function(entry) {
      return entry.kind === 'orientation' && entry.zoneId === log[missedOrientation].zoneId && entry.correct === true;
    });
    if (correctedOrientation) {
      return 'Local-frame adaptation observed: a drifting or body-relative cue was replaced with a fixed spacecraft landmark.';
    }
    var confirmedOrientation = log.find(function(entry) { return entry.kind === 'orientation' && entry.correct === true; });
    if (confirmedOrientation) {
      return 'Local-frame evidence recorded: fixed labels and restraints were used instead of an imagined floor.';
    }
    var payloadMove = log.find(function(entry) { return entry.kind === 'translation' && entry.payloadId && entry.payloadId !== 'none'; });
    if (payloadMove) {
      return 'Payload evidence recorded: added mass increased braking distance, while continuous hand contact remained reliable.';
    }
    return log.length ? 'The practice record shows the crew compared movement control and restraint choices before launch.' : 'No cabin practice evidence was recorded before launch.';
  }

  function applyInteriorReadinessBonus(resources, orientation, alreadyApplied) {
    var next = Object.assign({}, resources || {});
    var state = orientation || {};
    var tasks = state.tasks || {};
    var completedTasks = countInteriorCompletedActivities(tasks);
    var eligible = !alreadyApplied && isInteriorReadinessComplete(state);
    if (!eligible) {
      return { resources: next, applied: false, moraleBonus: 0, completedTasks: completedTasks };
    }
    var before = next.morale || 0;
    var moraleMax = RESOURCES.morale ? RESOURCES.morale.max : 100;
    next.morale = Math.min(moraleMax, before + 3);
    return {
      resources: next,
      applied: true,
      moraleBonus: next.morale - before,
      completedTasks: completedTasks,
      note: 'Rehearsed handrail routes and cabin tasks improve crew coordination before the first mission turn.'
    };
  }
  function buildMissionDossier(dest, resources, crew, tech) {
    if (!dest) return null;
    var res = resources || getInitialResources(dest, tech || [], crew || []);
    var drain = DESTINATION_DRAINS[dest.id] || { o2: -2, power: -2, fuel: -1 };
    var risk = dest.difficulty * 12;
    Object.keys(drain).forEach(function(k) {
      if ((drain[k] || 0) < -3) risk += 5;
      if (res[k] != null && RESOURCES[k] && RESOURCES[k].max !== 999 && res[k] < 70) risk += 4;
    });
    var primaryHazard = (dest.hazards || [])[0] || 'unknown environment';
    var primaryScience = (dest.scienceFocus || [])[0] || 'planetary science';
    var stagePlan = [
      { phase: 'Arrival', name: 'Arrival', focus: 'Confirm orbit, comms, and immediate ' + primaryHazard + ' controls.', action: 'Confirm orbit, comms, and immediate ' + primaryHazard + ' controls.' },
      { phase: 'Survey', name: 'Survey', focus: 'Collect evidence for ' + primaryScience + ' while protecting O2 and hull margins.', action: 'Collect evidence for ' + primaryScience + ' while protecting O2 and hull margins.' },
      { phase: 'Departure', name: 'Departure', focus: 'Prioritize samples, return trajectory, and what evidence is strong enough to bring home.', action: 'Prioritize samples, return trajectory, and what evidence is strong enough to bring home.' }
    ];
    var evidenceGoals = (dest.scienceFocus || []).slice(0, 3).map(function(focus, idx) {
      var hz = (dest.hazards || [])[idx % Math.max(1, (dest.hazards || []).length)] || primaryHazard;
      return { id: focus.replace(/\W+/g, '_').toLowerCase(), label: focus, concept: focus, question: 'What does ' + focus + ' reveal about ' + dest.name + '?', prompt: 'What does ' + focus + ' reveal about ' + dest.name + '?', watch: 'Watch for ' + hz + ' changing the evidence.' };
    });
    while (evidenceGoals.length < 3) evidenceGoals.push({ id: 'systems_' + evidenceGoals.length, label: 'systems thinking', concept: 'systems thinking', question: 'Which resource trend limits the mission?', prompt: 'Which resource trend limits the mission?', watch: 'Compare drain forecast to actual choices.' });
    return {
      destinationId: dest.id,
      destinationName: dest.name,
      riskBand: risk >= 65 ? 'extreme' : risk >= 45 ? 'high' : risk >= 28 ? 'moderate' : 'training',
      guidingQuestion: 'Can the crew survive ' + dest.name + ' while turning ' + primaryHazard + ' into evidence about ' + primaryScience + '?',
      stagePlan: stagePlan,
      evidenceGoals: evidenceGoals,
      predictedDrain: Object.assign({}, drain),
      scienceFocus: (dest.scienceFocus || []).slice(),
      hazards: (dest.hazards || []).slice()
    };
  }

  function buildLocalMissionEvent(dest, resources, turn, maxTurns, decisionLog, protocol, dossier) {
    dest = dest || DESTINATIONS[0];
    var hazards = dest.hazards || ['unknown hazard'];
    var focus = dest.scienceFocus || ['planetary science'];
    var protocolLens = buildProtocolEventLens(protocol, dossier, turn, decisionLog);
    var hazard = protocolLens && protocolLens.hazard ? protocolLens.hazard : hazards[turn % hazards.length];
    var science = protocolLens && protocolLens.priority && protocolLens.category === 'science' ? protocolLens.priority : focus[(turn + (decisionLog || []).length) % focus.length];
    var late = turn >= maxTurns - 2;
    var category = late ? 'navigation' : (protocolLens ? protocolLens.category : (turn % 3 === 0 ? 'science' : turn % 3 === 1 ? 'systems' : 'environment'));
    var title = late ? 'Departure Window Narrows' : (category === 'science' ? 'Signal in the ' + science + ' Data' : category === 'systems' ? 'Subsystem Strain: ' + hazard : category === 'crew' ? 'Crew Tension Around ' + (protocolLens ? protocolLens.priority : 'Mission Priorities') : 'Terrain Alert: ' + hazard);
    return {
      emoji: late ? '\uD83D\uDEF0\uFE0F' : category === 'science' ? '\uD83D\uDD2C' : category === 'systems' ? '\u2699\uFE0F' : '\u26A0\uFE0F',
      title: title,
      category: category,
      description: 'The crew encounters ' + hazard + ' while investigating ' + science + ' at ' + dest.name + '. ' + (protocolLens ? protocolLens.playerFacing + ' ' : '') + 'The safest answer balances evidence quality against mission margins.',
      protocolLens: protocolLens,
      stemConcepts: [science, hazard],
      relevantSpecialties: category === 'systems' ? ['systems', 'physics'] : category === 'science' ? ['geology', 'chemistry', 'astrobiology'] : ['navigation', 'leadership'],
      choices: [
        { label: 'Run a controlled measurement before acting', icon: '\uD83D\uDD2C', effects: { power: -4, science: 16, morale: 2 }, quality: 'optimal', outcome: 'The crew slows down, isolates variables, and gets evidence they can trust.', scienceReward: 'Controlled tests separate signal from noise before a mission commits scarce resources.' },
        { label: 'Follow the quickest operational fix', icon: '\uD83D\uDD27', effects: { power: -2, science: 7, morale: 1 }, quality: 'adequate', outcome: 'The immediate risk drops, but the science record is thinner.', scienceReward: 'Operational fixes protect survival, but weak evidence is harder to interpret later.' },
        { label: 'Push ahead without recalibrating', icon: '\u26A0\uFE0F', effects: { hull: -8, science: 3, morale: -3 }, quality: 'poor', outcome: 'The crew keeps moving but loses confidence in the data and takes avoidable wear.', scienceReward: 'Skipping calibration can make data look decisive when it is actually biased.' }
      ],
      hiddenOption: { label: 'Let the specialist redesign the sampling path', icon: '\uD83E\uDDD1\u200D\uD83D\uDE80', effects: { power: -2, science: 20, morale: 3 }, quality: 'optimal', requiresSpecialty: category === 'systems' ? 'systems' : 'geology', outcome: 'A specialist spots a cleaner way to gather evidence with less strain.', scienceReward: 'Expertise changes what tradeoffs are visible, especially under uncertainty.', consultLine: 'I can reroute this into a cleaner test with fewer confounding variables.' }
    };
  }

  // AI events are untrusted: keep only allowed qualities, finite clamped effects
  // (same range as the prompt and local deck), and fall back to local-deck text.
  var EVENT_QUALITIES = ['optimal', 'adequate', 'poor'];
  var EVENT_EFFECT_MIN = -15, EVENT_EFFECT_MAX = 20;
  function cleanEventText(v, max, fallback) {
    var s = typeof v === 'string' ? v.trim() : (typeof v === 'number' && isFinite(v) ? String(v) : '');
    return s ? s.slice(0, max) : (fallback || '');
  }
  function cleanEventEffects(raw) {
    var out = {};
    if (!raw || typeof raw !== 'object') return out;
    Object.keys(raw).forEach(function(k) {
      if (!RESOURCES[k]) return;
      var n = Number(raw[k]);
      if (raw[k] === null || raw[k] === '' || typeof raw[k] === 'boolean' || !isFinite(n)) return;
      out[k] = Math.max(EVENT_EFFECT_MIN, Math.min(EVENT_EFFECT_MAX, Math.round(n)));
    });
    return out;
  }
  function cleanEventChoice(raw, localChoice) {
    if (!raw || typeof raw !== 'object') return null;
    var label = cleanEventText(raw.label, 160, '');
    if (!label) return null;
    var quality = EVENT_QUALITIES.indexOf(raw.quality) >= 0 ? raw.quality : 'adequate';
    var lc = localChoice || {};
    return {
      label: label,
      icon: cleanEventText(raw.icon, 16, lc.icon || '\u2699\uFE0F'),
      effects: cleanEventEffects(raw.effects),
      quality: quality,
      outcome: cleanEventText(raw.outcome, 400, lc.outcome || 'The crew carries out the plan.'),
      scienceReward: cleanEventText(raw.scienceReward, 400, lc.scienceReward || '')
    };
  }
  function cleanStringList(raw, max, fallback) {
    var list = Array.isArray(raw) ? raw.map(function(s) { return cleanEventText(s, 60, ''); }).filter(Boolean).slice(0, max) : [];
    return list.length ? list : (fallback || []);
  }
  // Returns a sanitized event, or null when there are not at least 2 usable choices.
  function sanitizeAiMissionEvent(raw, localEvent) {
    if (!raw || typeof raw !== 'object' || !Array.isArray(raw.choices)) return null;
    var local = localEvent || {};
    var localByQuality = {};
    (local.choices || []).forEach(function(c) { localByQuality[c.quality] = c; });
    var choices = raw.choices.slice(0, 4).map(function(c) {
      var q = c && EVENT_QUALITIES.indexOf(c.quality) >= 0 ? c.quality : 'adequate';
      return cleanEventChoice(c, localByQuality[q]);
    }).filter(Boolean);
    if (choices.length < 2) return null;
    var categories = ['systems', 'science', 'crew', 'environment', 'navigation'];
    var event = {
      emoji: cleanEventText(raw.emoji, 16, local.emoji || '\u2699\uFE0F'),
      title: cleanEventText(raw.title, 120, local.title || 'Mission Event'),
      category: categories.indexOf(raw.category) >= 0 ? raw.category : (local.category || 'science'),
      description: cleanEventText(raw.description, 600, local.description || ''),
      stemConcepts: cleanStringList(raw.stemConcepts, 4, local.stemConcepts),
      relevantSpecialties: cleanStringList(raw.relevantSpecialties, 3, local.relevantSpecialties),
      choices: choices
    };
    if (local.protocolLens) event.protocolLens = local.protocolLens;
    var hidden = raw.hiddenOption && cleanEventChoice(raw.hiddenOption, local.hiddenOption);
    if (hidden) {
      hidden.requiresSpecialty = cleanEventText(raw.hiddenOption.requiresSpecialty, 40, '');
      hidden.consultLine = cleanEventText(raw.hiddenOption.consultLine, 300, '');
      if (hidden.requiresSpecialty) event.hiddenOption = hidden;
    }
    return event;
  }
  // Deterministic per-event shuffle so the optimal choice is not always first.
  function shuffleEventChoices(event, seedText) {
    if (!event || !Array.isArray(event.choices) || event.choices.length < 2) return event;
    var seed = 2166136261;
    var str = String(seedText || '') + '|' + (event.title || '');
    for (var i = 0; i < str.length; i++) { seed ^= str.charCodeAt(i); seed = Math.imul(seed, 16777619) >>> 0; }
    var list = event.choices.slice();
    for (var j = list.length - 1; j > 0; j--) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      var k = seed % (j + 1);
      var tmp = list[j]; list[j] = list[k]; list[k] = tmp;
    }
    return Object.assign({}, event, { choices: list });
  }

  function assessMissionIntent(intent, evidence, dossier) {
    var clean = (intent || '').trim();
    var goals = dossier && dossier.evidenceGoals ? dossier.evidenceGoals : [];
    var ev = evidence || [];
    var matchedGoals = goals.filter(function(goal) {
      return ev.some(function(item) {
        var hay = ((item.concept || '') + ' ' + (item.note || '') + ' ' + (item.title || '') + ' ' + clean).toLowerCase();
        return hay.indexOf((goal.label || '').toLowerCase()) >= 0 || hay.indexOf((goal.concept || '').toLowerCase()) >= 0;
      });
    });
    var strongEvidence = ev.filter(function(item) { return item.quality === 'optimal'; }).length;
    var status = !clean ? 'needs hypothesis' : matchedGoals.length >= Math.max(2, Math.min(3, goals.length)) && strongEvidence >= 2 ? 'strongly supported' : matchedGoals.length > 0 ? 'partly supported' : ev.length > 0 ? 'needs revision' : 'awaiting evidence';
    var missing = goals.filter(function(goal) { return matchedGoals.indexOf(goal) < 0; });
    return {
      hasIntent: clean.length >= 20,
      intent: clean,
      supportCount: matchedGoals.length,
      goalCount: goals.length,
      strongEvidence: strongEvidence,
      status: status,
      matchedGoals: matchedGoals.map(function(g) { return g.label; }),
      missingGoals: missing.map(function(g) { return g.label; }),
      summary: !clean ? 'Write a short mission hypothesis before launch.' : matchedGoals.length ? 'Evidence is connecting to ' + matchedGoals.map(function(g) { return g.label; }).join(', ') + '.' : (ev.length ? 'Your evidence does not yet clearly support the hypothesis.' : 'Collect observations to test this hypothesis.'),
      revisionPrompt: missing.length ? 'Next run, look for stronger evidence about ' + missing[0].label + '.' : 'Next run, test whether this pattern still holds under a harder destination.'
    };
  }

  function buildMissionProtocol(intent, dossier, dest) {
    var clean = (intent || '').trim();
    if (clean.length < 20) return null;
    var lower = clean.toLowerCase();
    var destinationName = (dest && dest.name) || (dossier && dossier.destinationName) || 'the destination';
    var protocol;
    if (/oxygen|o2|life support|breath/.test(lower)) {
      protocol = { id: 'life_support_thesis', label: 'Life-support thesis', icon: '\uD83E\uDEE7', trigger: 'adequate_or_better', effects: { o2: 2, science: -1 }, color: 'sky', rationale: 'Your claim centers survival margins, so careful choices route extra attention to oxygen recovery at a small science cost.' };
    } else if (/hull|shield|radiation|storm|impact|damage|safe/.test(lower)) {
      protocol = { id: 'shielded_survey', label: 'Shielded survey', icon: '\uD83D\uDEE1\uFE0F', trigger: 'adequate_or_better', effects: { hull: 2, fuel: -1 }, color: 'green', rationale: 'Your claim centers environmental danger, so good decisions reinforce hull protection while spending a little fuel.' };
    } else if (/science|evidence|data|sample|signal|geolog|ocean|astrobio|chem/.test(lower)) {
      protocol = { id: 'evidence_first', label: 'Evidence-first protocol', icon: '\uD83D\uDD2C', trigger: 'adequate_or_better', effects: { science: 3, power: -1 }, color: 'purple', rationale: 'Your claim centers evidence quality, so good decisions collect extra science while spending instrument power.' };
    } else if (/crew|morale|psycholog|trust|team|lead/.test(lower)) {
      protocol = { id: 'crew_cohesion', label: 'Crew-cohesion compact', icon: '\uD83D\uDCAC', trigger: 'adequate_or_better', effects: { morale: 2, power: -1 }, color: 'amber', rationale: 'Your claim centers people, so good decisions improve morale while spending coordination bandwidth.' };
    } else {
      protocol = { id: 'balanced_survey', label: 'Balanced survey protocol', icon: '\u2696\uFE0F', trigger: 'optimal_only', effects: { science: 2, fuel: 1 }, color: 'slate', rationale: 'Your claim is broad, so only excellent decisions create a small balanced mission gain.' };
    }
    protocol.active = true;
    protocol.source = clean.slice(0, 220);
    protocol.ruleText = protocol.label + ': on ' + (protocol.trigger === 'optimal_only' ? 'optimal decisions' : 'adequate or optimal decisions') + ', apply ' + Object.keys(protocol.effects).map(function(k) { return k + ' ' + (protocol.effects[k] > 0 ? '+' : '') + protocol.effects[k]; }).join(', ') + '.';
    protocol.destinationName = destinationName;
    return protocol;
  }

  function reviseMissionProtocol(protocol, justification, dossier, dest) {
    var clean = (justification || '').trim().slice(0, 220);
    if (!protocol) return { accepted: false, changed: false, protocol: null, reason: 'Launch a hypothesis before revising the mission rule.' };
    if (clean.length < 20) return { accepted: false, changed: false, protocol: protocol, reason: 'Write at least 20 characters explaining what the evidence changed.' };
    var candidate = buildMissionProtocol(clean, dossier, dest);
    if (!candidate) return { accepted: false, changed: false, protocol: protocol, reason: 'The revision needs a clear evidence or survival claim.' };
    var changed = candidate.id !== protocol.id;
    candidate.revision = {
      fromId: protocol.id,
      fromLabel: protocol.label,
      toId: candidate.id,
      toLabel: candidate.label,
      changed: changed,
      turn: null,
      justification: clean,
      summary: changed ? 'Evidence changed the mission rule from ' + protocol.label + ' to ' + candidate.label + '.' : 'The mission rule stayed ' + protocol.label + ', but the justification sharpened its focus.'
    };
    return { accepted: true, changed: changed, protocol: candidate, reason: candidate.revision.summary };
  }
  function applyMissionProtocol(protocol, resources, choice, event) {
    var res = Object.assign({}, resources || {});
    if (!protocol || !protocol.effects) return { resources: res, applied: false, effects: {}, note: '' };
    var quality = choice && choice.quality;
    var applies = protocol.trigger === 'optimal_only' ? quality === 'optimal' : (quality === 'optimal' || quality === 'adequate');
    if (!applies) return { resources: res, applied: false, effects: {}, note: protocol.label + ' did not trigger because this decision was ' + (quality || 'unknown') + '.' };
    var actual = {};
    Object.keys(protocol.effects).forEach(function(k) {
      if (!RESOURCES[k] || res[k] === undefined) return;
      var before = res[k] || 0;
      var delta = Math.max(-2, Math.min(3, protocol.effects[k] || 0));
      res[k] = Math.max(0, Math.min(RESOURCES[k].max, before + delta));
      actual[k] = res[k] - before;
    });
    return { resources: res, applied: true, effects: actual, note: protocol.label + ' modified the outcome for ' + ((event && event.title) || 'this event') + '.' };
  }

  function buildProtocolEventLens(protocol, dossier, turn, decisionLog) {
    if (!protocol) return null;
    var goals = (dossier && dossier.evidenceGoals) || [];
    var hazards = (dossier && dossier.hazards) || [];
    var idx = Math.max(0, (turn || 0) + ((decisionLog || []).length || 0));
    var goal = goals.length ? goals[idx % goals.length] : null;
    var hazard = hazards.length ? hazards[idx % hazards.length] : 'mission uncertainty';
    var category = 'science';
    var priority = goal ? goal.label : 'mission evidence';
    if (protocol.id === 'life_support_thesis') { category = 'systems'; priority = 'oxygen and closed-loop life support'; }
    else if (protocol.id === 'shielded_survey') { category = 'environment'; priority = hazard + ' risk mapping'; }
    else if (protocol.id === 'crew_cohesion') { category = 'crew'; priority = 'crew trust and communication'; }
    else if (protocol.id === 'balanced_survey') { category = (idx % 2 === 0 ? 'navigation' : 'science'); priority = goal ? goal.label : 'balanced survival and science'; }
    return {
      protocolId: protocol.id,
      protocolLabel: protocol.label,
      category: category,
      priority: priority,
      hazard: hazard,
      promptLine: 'Protocol lens: ' + protocol.label + ' should bias this turn toward ' + category + ' and test ' + priority + '.',
      playerFacing: protocol.label + ' is shaping this turn toward ' + priority + '.'
    };
  }

  function buildMissionForecast(dest, resources, turn, maxTurns, dossier, protocol, decisionLog, allocation) {
    var res = resources || {};
    var lens = buildProtocolEventLens(protocol, dossier, turn, decisionLog);
    var stage = turn < maxTurns * 0.3 ? 'Arrival pressure' : turn < maxTurns * 0.7 ? 'Survey pressure' : 'Departure pressure';
    var critical = Object.keys(RESOURCES).filter(function(k) { return RESOURCES[k].max !== 999 && res[k] != null && res[k] <= 25; });
    var category = lens ? lens.category : (critical.indexOf('o2') >= 0 || critical.indexOf('power') >= 0 ? 'systems' : critical.indexOf('hull') >= 0 ? 'environment' : turn >= maxTurns - 2 ? 'navigation' : 'science');
    var recommended = 'science';
    var reason = 'Gather stronger evidence while margins are stable.';
    if (critical.indexOf('o2') >= 0 || category === 'systems') { recommended = 'life'; reason = 'Life support or system strain is likely to matter soon.'; }
    else if (critical.indexOf('hull') >= 0 || category === 'environment') { recommended = 'shields'; reason = 'Environmental risk suggests protecting hull before chasing data.'; }
    else if (category === 'crew' || critical.indexOf('morale') >= 0) { recommended = 'comms'; reason = 'Crew or communication uncertainty may unlock safer options.'; }
    else if (category === 'navigation') { recommended = 'comms'; reason = 'Navigation and departure windows reward better coordination.'; }
    var confidence = critical.length > 0 ? 'high' : lens ? 'medium' : 'low';
    var alloc = allocation || DEFAULT_ALLOCATION;
    var aligned = (alloc[recommended] || 0) > 0;
    return {
      stage: stage,
      category: category,
      pressure: critical.length ? critical.map(function(k) { return RESOURCES[k].label; }).join(', ') + ' low' : (lens ? lens.priority : 'open exploration'),
      recommendedSystem: recommended,
      recommendedLabel: recommended === 'life' ? 'Life Support' : recommended === 'shields' ? 'Shields' : recommended === 'comms' ? 'Comms' : 'Science',
      reason: reason,
      confidence: confidence,
      aligned: aligned,
      lens: lens,
      summary: stage + ': expect ' + category + ' pressure; consider ' + (recommended === 'life' ? 'Life Support' : recommended === 'shields' ? 'Shields' : recommended === 'comms' ? 'Comms' : 'Science') + '.'
    };
  }

  function buildMissionObjectives(dest, dossier, protocol) {
    var goals = (dossier && dossier.evidenceGoals) || [];
    var primary = goals[0] ? goals[0].label : 'mission evidence';
    var objectives = [
      { id: 'evidence_chain', label: 'Evidence chain', icon: '\uD83E\uDDEA', target: Math.min(2, Math.max(1, goals.length)), reward: 20, prompt: 'Connect observations to at least two dossier science goals.', focus: primary },
      protocol
        ? { id: 'protocol_trial', label: 'Protocol trial', icon: protocol.icon || '\u2696\uFE0F', target: 2, reward: 15, prompt: 'Trigger the generated protocol twice with adequate or optimal decisions.', focus: protocol.label }
        : { id: 'decision_discipline', label: 'Decision discipline', icon: '\u2B50', target: 2, reward: 15, prompt: 'Make at least two optimal evidence-based decisions.', focus: 'optimal decisions' },
      { id: 'safe_return', label: 'Safe return margin', icon: '\uD83D\uDEE1\uFE0F', target: 25, reward: 20, prompt: 'Finish with O2 and Hull both at or above 25%.', focus: (dest && dest.name) || 'mission' }
    ];
    return objectives;
  }

  function evaluateMissionObjectives(objectives, evidence, decisionLog, resources, protocolLog) {
    var ev = evidence || [];
    var dec = decisionLog || [];
    var res = resources || {};
    var pLog = protocolLog || [];
    var items = (objectives || []).map(function(obj) {
      var progress = 0;
      var progressText = '0/' + obj.target;
      var completed = false;
      if (obj.id === 'evidence_chain') {
        var seen = [];
        ev.forEach(function(item) {
          var c = (item.concept || '').toLowerCase();
          if (c && seen.indexOf(c) < 0) seen.push(c);
        });
        progress = Math.min(obj.target, seen.length);
        completed = progress >= obj.target;
        progressText = progress + '/' + obj.target + ' science links';
      } else if (obj.id === 'protocol_trial') {
        progress = Math.min(obj.target, pLog.length);
        completed = progress >= obj.target;
        progressText = progress + '/' + obj.target + ' protocol triggers';
      } else if (obj.id === 'decision_discipline') {
        progress = Math.min(obj.target, dec.filter(function(d) { return d.quality === 'optimal'; }).length);
        completed = progress >= obj.target;
        progressText = progress + '/' + obj.target + ' optimal decisions';
      } else if (obj.id === 'safe_return') {
        var margin = Math.min(res.o2 == null ? 0 : res.o2, res.hull == null ? 0 : res.hull);
        progress = margin;
        completed = margin >= obj.target;
        progressText = margin + '% minimum margin';
      }
      return Object.assign({}, obj, { progress: progress, progressText: progressText, completed: completed });
    });
    var completedItems = items.filter(function(item) { return item.completed; });
    var totalBonus = completedItems.reduce(function(sum, item) { return sum + (item.reward || 0); }, 0);
    return {
      items: items,
      completed: completedItems.length,
      total: items.length,
      totalBonus: totalBonus,
      summary: completedItems.length + '/' + items.length + ' objectives complete'
    };
  }

  function summarizeDecisionReasoning(reason, choice, event) {
    var clean = (reason || '').trim().slice(0, 220);
    var lower = clean.toLowerCase();
    var concepts = (event && event.stemConcepts) || [];
    var mentionsConcept = concepts.some(function(c) { return lower.indexOf(String(c).toLowerCase()) >= 0; });
    var mentionsTradeoff = /because|therefore|if|risk|trade|cost|evidence|data|resource|oxygen|o2|hull|power|fuel|morale|science/.test(lower);
    var mentionsPrediction = /predict|expect|likely|will|should|if/.test(lower);
    var hasReasoning = clean.length >= 20;
    var qualityScore = (hasReasoning ? 1 : 0) + (mentionsConcept ? 1 : 0) + (mentionsTradeoff ? 1 : 0) + (mentionsPrediction ? 1 : 0);
    var tag = !hasReasoning ? 'not written' : (mentionsConcept && mentionsTradeoff ? 'evidence + tradeoff' : mentionsConcept ? 'science-linked' : mentionsTradeoff ? 'tradeoff-linked' : 'claim only');
    return {
      text: clean,
      hasReasoning: hasReasoning,
      tag: tag,
      mentionsConcept: mentionsConcept,
      mentionsTradeoff: mentionsTradeoff,
      mentionsPrediction: mentionsPrediction,
      qualityScore: qualityScore,
      feedback: !hasReasoning ? 'Try writing why this choice fits the evidence before deciding.' : qualityScore >= 4 ? 'Excellent reasoning: you named evidence, a tradeoff, and a prediction.' : tag === 'evidence + tradeoff' ? 'Strong reasoning: you connected science evidence to mission tradeoffs.' : tag === 'science-linked' ? 'Good science link. Add the resource tradeoff next time.' : tag === 'tradeoff-linked' ? 'Good systems tradeoff. Add the science evidence next time.' : 'You made a claim. Strengthen it with evidence or a resource tradeoff.'
    };
  }

  function buildReasoningScaffold(event, protocol) {
    var category = (event && event.category) || 'mission';
    var concepts = (event && event.stemConcepts) || [];
    var lead = concepts[0] || 'the evidence';
    var focus = category === 'science' ? 'Which observation would make this claim stronger?' : category === 'systems' ? 'Which resource margin is worth protecting first?' : category === 'environment' ? 'What hazard signal changes the safe path?' : category === 'crew' ? 'Which crew perspective changes the decision?' : category === 'navigation' ? 'What return constraint changes the timing?' : 'What evidence and tradeoff matter most here?';
    var protocolLabel = protocol && protocol.label ? protocol.label : 'your mission plan';
    return {
      category: category,
      lead: lead,
      focus: focus,
      protocolLabel: protocolLabel,
      stems: [
        { label: 'Evidence', text: 'The strongest evidence is ' + lead + ' because ' },
        { label: 'Tradeoff', text: 'I will trade ... to protect ... because ' },
        { label: 'Prediction', text: 'I predict this choice will ... because ' }
      ],
      guidance: 'Name the evidence, the resource or safety tradeoff, and what you predict will happen.'
    };
  }

  function evaluateReasoningProgress(decisionLog) {
    var decisions = decisionLog || [];
    var written = decisions.filter(function(dec) { return dec.reasoningSummary && dec.reasoningSummary.hasReasoning; });
    var complete = written.filter(function(dec) { return (dec.reasoningSummary.qualityScore || 0) >= 4; });
    var percent = decisions.length ? Math.round(written.length / decisions.length * 100) : 0;
    return {
      total: decisions.length,
      written: written.length,
      complete: complete.length,
      percent: percent,
      status: !decisions.length ? 'awaiting decisions' : complete.length >= Math.max(1, Math.ceil(decisions.length / 2)) ? 'clear evidence + tradeoff practice' : written.length ? 'developing explanation practice' : 'add a why to your next decision',
      nextStep: complete.length >= written.length && written.length > 0 ? 'Keep testing whether your prediction matches the next observation.' : 'Use the Evidence, Tradeoff, and Prediction starters before your next choice.'
    };
  }

  function buildCrewConsultReport(crew, consultLog) {
    var roster = crew || [];
    var log = consultLog || [];
    var members = roster.map(function(member) {
      var name = member.name || member.role || 'Crew specialist';
      var entries = log.filter(function(item) { return item.name === name; });
      var helpful = entries.filter(function(item) { return item.matchesRelevant || item.unlocks; });
      var last = entries.length ? entries[entries.length - 1] : null;
      return {
        name: name,
        role: member.role || '',
        specialty: member.specialty || '',
        emoji: member.emoji || '👤',
        consulted: entries.length,
        helpful: helpful.length,
        unlocks: entries.filter(function(item) { return item.unlocks; }).length,
        lastLine: last ? last.line : ''
      };
    });
    log.forEach(function(item) {
      if (!members.some(function(member) { return member.name === item.name; })) {
        members.push({ name: item.name || 'Crew specialist', role: item.role || '', specialty: item.specialty || '', emoji: item.emoji || '👤', consulted: 1, helpful: item.matchesRelevant || item.unlocks ? 1 : 0, unlocks: item.unlocks ? 1 : 0, lastLine: item.line || '' });
      }
    });
    var helpfulCount = log.filter(function(item) { return item.matchesRelevant || item.unlocks; }).length;
    var unlockCount = log.filter(function(item) { return item.unlocks; }).length;
    return {
      members: members,
      consultedCount: log.length,
      uniqueCount: members.filter(function(member) { return member.consulted > 0; }).length,
      helpfulCount: helpfulCount,
      unlockCount: unlockCount,
      summary: !log.length ? 'No specialist consultation logged yet.' : log.length + ' consultation' + (log.length === 1 ? '' : 's') + ' across ' + members.filter(function(member) { return member.consulted > 0; }).length + ' crew perspective' + (members.filter(function(member) { return member.consulted > 0; }).length === 1 ? '' : 's') + '; ' + helpfulCount + ' matched the event.'
    };
  }
  function buildDecisionCausalSummary(decisionLog) {
    var decisions = decisionLog || [];
    var net = {};
    var rows = decisions.map(function(decision) {
      var delta = decision.resourceDelta || {};
      Object.keys(delta).forEach(function(key) { net[key] = (net[key] || 0) + (delta[key] || 0); });
      return {
        turn: decision.turn || null,
        title: decision.title || 'Mission decision',
        chosen: decision.chosen || '',
        quality: decision.quality || 'unknown',
        effects: Object.keys(delta).filter(function(key) { return delta[key] !== 0; }).map(function(key) { return { key: key, value: delta[key] }; }),
        protocol: decision.protocolEffect || null,
        consultedCrew: decision.consultedCrew || null,
        reasoningTag: decision.reasoningSummary ? decision.reasoningSummary.tag : 'not written'
      };
    });
    return {
      total: decisions.length,
      mapped: rows.filter(function(row) { return row.effects.length > 0; }).length,
      rows: rows,
      netResourceDelta: net,
      scienceDelta: net.science || 0,
      survivalDelta: (net.o2 || 0) + (net.hull || 0) + (net.morale || 0),
      summary: !decisions.length ? 'No decisions mapped yet.' : rows.filter(function(row) { return row.effects.length > 0; }).length + '/' + decisions.length + ' decisions mapped to resource consequences.'
    };
  }
  function buildNextMissionBlueprint(dossier, assessment, protocol, causal, crewReport, reflection) {
    var goals = (dossier && dossier.evidenceGoals) || [];
    var firstGoal = goals[0] ? goals[0].label : 'the next evidence goal';
    var missing = assessment && assessment.missingGoals && assessment.missingGoals.length ? assessment.missingGoals[0] : firstGoal;
    var carryForward = protocol ? (protocol.revision ? protocol.revision.summary : protocol.ruleText) : 'Keep a clear hypothesis visible before the next launch.';
    var changeNext = assessment && assessment.revisionPrompt ? assessment.revisionPrompt : 'Write a sharper claim before the next mission.';
    var scienceMove = causal && causal.scienceDelta > 0 ? 'Protect the evidence-first move that produced science.' : 'Reserve one decision for a controlled measurement.';
    var survivalMove = causal && causal.survivalDelta < 0 ? 'Protect O2, hull, and morale before taking another science risk.' : 'Keep a return margin while testing the next claim.';
    var collaborationMove = crewReport && crewReport.helpfulCount > 0 ? 'Consult the specialist who matched the event before committing.' : 'Ask a specialist when the next event crosses disciplines.';
    var nextTest = 'Test ' + missing + ' with a written prediction before choosing.';
    var reflectionText = (reflection || '').trim();
    var reflectionSeed = (reflectionText ? 'Revisit: ' + reflectionText + ' ' : '') + 'Next test: ' + nextTest + ' ' + survivalMove;
    return {
      title: 'Next Expedition Blueprint',
      carryForward: carryForward,
      changeNext: changeNext,
      nextTest: nextTest,
      scienceMove: scienceMove,
      survivalMove: survivalMove,
      collaborationMove: collaborationMove,
      reflectionSeed: reflectionSeed.slice(0, 420),
      summary: scienceMove + ' ' + survivalMove + ' ' + collaborationMove
    };
  }
  window.StemLab.spaceExplorerPure = {
    buildMissionDossier: buildMissionDossier,
    buildLocalMissionEvent: buildLocalMissionEvent,
    sanitizeAiMissionEvent: sanitizeAiMissionEvent,
    shuffleEventChoices: shuffleEventChoices,
    assessMissionIntent: assessMissionIntent,
    buildMissionProtocol: buildMissionProtocol,
    reviseMissionProtocol: reviseMissionProtocol,
    applyMissionProtocol: applyMissionProtocol,
    buildProtocolEventLens: buildProtocolEventLens,
    buildMissionForecast: buildMissionForecast,
    buildMissionObjectives: buildMissionObjectives,
    evaluateMissionObjectives: evaluateMissionObjectives,
    summarizeDecisionReasoning: summarizeDecisionReasoning,
    buildReasoningScaffold: buildReasoningScaffold,
    evaluateReasoningProgress: evaluateReasoningProgress,
    buildCrewConsultReport: buildCrewConsultReport,
    buildDecisionCausalSummary: buildDecisionCausalSummary,
    buildNextMissionBlueprint: buildNextMissionBlueprint,
    normalizeAllocation: normalizeAllocation,
    applyTurnDrain: applyTurnDrain
  };

  // ═══════════════════════════════════════════════════════════════
  // SPECTRAL MATCH — compound absorption bands (real wavelengths in μm)
  // ═══════════════════════════════════════════════════════════════
  // Each compound has the strongest absorption features detectable by near-
  // infrared spectroscopy — the method JWST, Cassini, and Mars rovers use to
  // identify materials remotely. Wavelengths are authentic (water at 1.4 and
  // 1.9μm are the classic bands) so older students can cross-check against
  // real data; younger players match patterns.
  var SPECTRA_TABLE = [
    { id: 'water',   label: 'Water (H\u2082O)',         bands: [1.4, 1.9],           teach: 'Water has strong absorption at 1.4 and 1.9 \u03BCm. These bands are how JWST detects water vapor on exoplanets.' },
    { id: 'methane', label: 'Methane (CH\u2084)',       bands: [1.65, 2.3, 3.3],     teach: 'Methane shows signature bands at 1.65, 2.3, and 3.3 \u03BCm. The 3.3 \u03BCm band is one of the strongest ways astronomers identify methane in planetary atmospheres.' },
    { id: 'co2',     label: 'Carbon Dioxide (CO\u2082)', bands: [2.0, 2.7, 4.3],     teach: 'CO\u2082 has its strongest band at 4.3 \u03BCm \u2014 instruments on Mars and Venus rely on it to map atmospheres.' },
    { id: 'ammonia', label: 'Ammonia (NH\u2083)',       bands: [1.5, 2.0, 3.0],     teach: 'Ammonia absorbs at 1.5, 2.0, and 3.0 \u03BCm. It is the signature molecule used to map Jupiter\u2019s cloud decks.' },
    { id: 'silicate',label: 'Silicate (rock)',           bands: [10.0],               teach: 'Silicates \u2014 the building blocks of rocky worlds \u2014 show a broad absorption feature around 10 \u03BCm (the "silicate feature" mid-infrared astronomers look for).' }
  ];

  function pickSpectraCompound(dest, difficulty) {
    // Weight compounds by what the destination realistically has.
    var weights = {
      mars:        { co2: 4, water: 3, silicate: 2, methane: 1, ammonia: 1 },
      europa:      { water: 5, silicate: 2, ammonia: 1, methane: 1, co2: 1 },
      titan:       { methane: 5, ammonia: 2, water: 1, co2: 1, silicate: 1 },
      enceladus:   { water: 5, ammonia: 2, silicate: 1, methane: 1, co2: 1 },
      venus_cloud: { co2: 5, water: 1, silicate: 2, methane: 1, ammonia: 1 },
      proxima:     { water: 3, silicate: 3, methane: 2, co2: 2, ammonia: 2 }
    };
    var w = weights[dest.id] || { water: 2, methane: 2, co2: 2, ammonia: 2, silicate: 2 };
    var total = 0; Object.keys(w).forEach(function(k) { total += w[k]; });
    var roll = Math.random() * total;
    var acc = 0, pick = 'water';
    for (var k in w) { acc += w[k]; if (roll < acc) { pick = k; break; } }
    var compound = SPECTRA_TABLE.find(function(c) { return c.id === pick; }) || SPECTRA_TABLE[0];
    // Difficulty ≥ 3: use all real bands (harder to skim). Easier: first 2.
    var bands = (difficulty >= 3) ? compound.bands.slice() : compound.bands.slice(0, 2);
    return { compound: compound.id, bands: bands };
  }

  // ═══════════════════════════════════════════════════════════════
  // ZERO-GC CANVAS HELPERS, PARALLAX STARFIELD & ORBITAL FX PRIMITIVES
  // ═══════════════════════════════════════════════════════════════
  function sePrefersReducedMotion() {
    if (_prefersReducedMotion) return true;
    try { return !!(typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
    catch (e) { return false; }
  }
  function seIsHighContrast() {
    try {
      if (typeof document === 'undefined') return false;
      return !!((document.documentElement && document.documentElement.classList && document.documentElement.classList.contains('theme-contrast')) ||
                (document.body && document.body.classList && document.body.classList.contains('theme-contrast')));
    } catch (e) { return false; }
  }
  function seEllipse(ctx, cx, cy, rx, ry, rot, a0, a1) {
    if (!ctx || rx <= 0 || ry <= 0) return;
    if (typeof ctx.ellipse === 'function') {
      ctx.ellipse(cx, cy, rx, ry, rot || 0, a0, a1);
    } else {
      ctx.save();
      ctx.translate(cx, cy);
      if (rot) ctx.rotate(rot);
      ctx.scale(rx, ry);
      ctx.arc(0, 0, 1, a0, a1);
      ctx.restore();
    }
  }
  // Pre-allocated zero-GC starfield catalog (120 stars across 3 parallax layers)
  var _SE_STAR_MAX = 120;
  var _SE_STAR_COLORS = ['#ffffff', '#ffffff', '#ffffff', '#f8fafc', '#bae6fd', '#b8c8ff', '#c7d2fe', '#fff5d0', '#ffd8b0'];
  var _SE_STAR_X = new Float32Array(_SE_STAR_MAX);
  var _SE_STAR_Y = new Float32Array(_SE_STAR_MAX);
  var _SE_STAR_R = new Float32Array(_SE_STAR_MAX);
  var _SE_STAR_LAYER = new Uint8Array(_SE_STAR_MAX);
  var _SE_STAR_COL = new Uint8Array(_SE_STAR_MAX);
  var _SE_STAR_PHASE = new Float32Array(_SE_STAR_MAX);
  (function initSeStarCatalog() {
    var s = 7919;
    function nextR() { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }
    for (var i = 0; i < _SE_STAR_MAX; i++) {
      var layer = i % 3;
      _SE_STAR_LAYER[i] = layer;
      _SE_STAR_X[i] = nextR();
      _SE_STAR_Y[i] = nextR();
      _SE_STAR_R[i] = (0.35 + nextR() * 0.95) * (0.72 + layer * 0.28);
      _SE_STAR_COL[i] = Math.floor(nextR() * _SE_STAR_COLORS.length);
      _SE_STAR_PHASE[i] = i * 1.73 + nextR() * 6.28;
    }
  })();
  // Pre-allocated scratch buffer for drawSpectrum (avoids per-call point-array GC)
  var _SE_SPEC_MAX_W = 1024;
  var _SE_SPEC_Y = new Float32Array(_SE_SPEC_MAX_W);

  // Shared gravitational-well contour ripples around a star or planet (zero-GC)
  function drawGravityWellRipples(ctx, cx, cy, innerR, outerR, tick, rgbStr, isHC, reduced) {
    if (!ctx || outerR <= innerR) return;
    ctx.save();
    var ringCount = 4;
    var span = outerR - innerR;
    for (var ri = 0; ri < ringCount; ri++) {
      var phase = reduced ? ((ri + 0.5) / ringCount) : (((ri / ringCount) + ((tick || 0) * 0.0042)) % 1);
      var rad = innerR + phase * span;
      var fade = Math.sin(phase * Math.PI);
      if (isHC) {
        ctx.strokeStyle = ri % 2 === 0 ? '#ffffff' : '#ffff00';
        ctx.globalAlpha = 0.55;
        ctx.lineWidth = 1;
      } else {
        ctx.strokeStyle = 'rgba(' + rgbStr + ',' + (0.06 + fade * 0.24).toFixed(3) + ')';
        ctx.lineWidth = 1.25 - phase * 0.55;
      }
      ctx.beginPath();
      seEllipse(ctx, cx, cy, rad, rad * 0.86, -0.18, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  // Shared tangent-oriented spacecraft + multi-band ion-thruster plasma plume (zero-GC)
  function drawSpacecraftWithPlume(ctx, x, y, angle, thrust, burnLevel, isHC, reduced, tick) {
    if (!ctx) return;
    var hasRG = typeof ctx.createRadialGradient === 'function';
    var hasLG = typeof ctx.createLinearGradient === 'function';
    var pulse = reduced ? 1 : (0.86 + 0.24 * Math.sin((tick || 0) * 0.26));
    var plumeLen = (11 + thrust * 10 + burnLevel * 16) * pulse;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    // Ion-thruster plasma cone + delta-v burn burst flare
    if (!isHC) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      if (hasRG) {
        var coreR = 7 + burnLevel * 11;
        var pGlow = ctx.createRadialGradient(-6, 0, 0.5, -8, 0, coreR);
        if (burnLevel > 0.25) {
          pGlow.addColorStop(0, 'rgba(254,249,195,' + (0.75 * burnLevel + 0.2).toFixed(2) + ')');
          pGlow.addColorStop(0.4, 'rgba(251,191,36,' + (0.55 * burnLevel).toFixed(2) + ')');
          pGlow.addColorStop(0.75, 'rgba(56,189,248,0.28)');
          pGlow.addColorStop(1, 'rgba(56,189,248,0)');
        } else {
          pGlow.addColorStop(0, 'rgba(186,230,253,0.85)');
          pGlow.addColorStop(0.45, 'rgba(56,189,248,0.38)');
          pGlow.addColorStop(1, 'rgba(56,189,248,0)');
        }
        ctx.fillStyle = pGlow;
        ctx.beginPath(); ctx.arc(-8, 0, coreR, 0, Math.PI * 2); ctx.fill();
      }
      if (hasLG) {
        var coneG = ctx.createLinearGradient(-5, 0, -5 - plumeLen, 0);
        if (burnLevel > 0.25) {
          coneG.addColorStop(0, 'rgba(254,240,138,0.92)');
          coneG.addColorStop(0.45, 'rgba(249,115,22,0.52)');
          coneG.addColorStop(1, 'rgba(56,189,248,0)');
        } else {
          coneG.addColorStop(0, 'rgba(224,242,254,0.90)');
          coneG.addColorStop(0.45, 'rgba(56,189,248,0.45)');
          coneG.addColorStop(1, 'rgba(56,189,248,0)');
        }
        ctx.fillStyle = coneG;
      } else {
        ctx.fillStyle = burnLevel > 0.25 ? 'rgba(251,191,36,0.75)' : 'rgba(56,189,248,0.65)';
      }
      var coneHalf = 2.4 + burnLevel * 2.2;
      ctx.beginPath();
      ctx.moveTo(-5, -coneHalf * 0.55);
      ctx.lineTo(-5 - plumeLen, 0);
      ctx.lineTo(-5, coneHalf * 0.55);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else {
      // High-contrast crisp exhaust triangle
      ctx.strokeStyle = '#ffff00'; ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-5, -2.5); ctx.lineTo(-5 - plumeLen * 0.7, 0); ctx.lineTo(-5, 2.5);
      ctx.stroke();
    }
    // Solar array wings
    ctx.fillStyle = isHC ? '#ffffff' : '#38bdf8';
    ctx.strokeStyle = isHC ? '#ffff00' : '#0284c7';
    ctx.lineWidth = 0.8;
    ctx.fillRect(-3.5, -8.2, 4.2, 5.2);
    ctx.fillRect(-3.5, 3.0, 4.2, 5.2);
    // Spacecraft bus & nose cone
    ctx.fillStyle = isHC ? '#ffff00' : '#cbd5e1';
    ctx.fillRect(-5.2, -2.2, 8.2, 4.4);
    ctx.fillStyle = isHC ? '#ffffff' : '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(3, -2.6); ctx.lineTo(8.2, 0); ctx.lineTo(3, 2.6);
    ctx.closePath(); ctx.fill();
    // Glowing engine bell
    ctx.fillStyle = isHC ? '#00ff00' : (burnLevel > 0.25 ? '#fef08a' : '#67e8f9');
    ctx.beginPath(); ctx.arc(-5.4, 0, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawSpectrum(ctx, W, H, bands) {
    if (!ctx) return;
    var isHC = seIsHighContrast();
    var hasLG = typeof ctx.createLinearGradient === 'function';
    var hasRG = typeof ctx.createRadialGradient === 'function';
    if (!isHC && hasLG) {
      var spBg = ctx.createLinearGradient(0, 0, 0, H);
      spBg.addColorStop(0, '#02081c'); spBg.addColorStop(0.55, '#071430'); spBg.addColorStop(1, '#030a1e');
      ctx.fillStyle = spBg;
    } else {
      ctx.fillStyle = isHC ? '#000000' : '#020a20';
    }
    ctx.fillRect(0, 0, W, H);
    // Wavelength range: we plot 1-5 μm (the near-IR window most compounds
    // share). The silicate 10μm band is rendered as a right-edge arrow since
    // it sits off-scale — teaches students that real spectra span huge ranges.
    var minLam = 1, maxLam = 5;
    var padL = 28, padR = 16, padT = 14, padB = 20;
    var plotX = padL, plotY = padT, plotW = Math.max(10, W - padL - padR), plotH = Math.max(10, H - padT - padB);
    // Spectral false-color IR shimmer bar along bottom of plot well
    if (!isHC && hasLG) {
      var irBar = ctx.createLinearGradient(plotX, 0, plotX + plotW, 0);
      irBar.addColorStop(0, 'rgba(56,189,248,0.22)');
      irBar.addColorStop(0.32, 'rgba(99,102,241,0.20)');
      irBar.addColorStop(0.65, 'rgba(236,72,153,0.20)');
      irBar.addColorStop(1, 'rgba(251,146,60,0.22)');
      ctx.fillStyle = irBar;
      ctx.fillRect(plotX, plotY + plotH - 5, plotW, 5);
    }
    // Subtle horizontal observatory gridlines
    ctx.strokeStyle = isHC ? 'rgba(255,255,255,0.35)' : 'rgba(148,163,184,0.14)'; ctx.lineWidth = 0.8;
    for (var gy = 1; gy <= 3; gy++) {
      var gpy = plotY + (gy / 4) * plotH;
      ctx.beginPath(); ctx.moveTo(plotX, gpy); ctx.lineTo(plotX + plotW, gpy); ctx.stroke();
    }
    // Axes
    ctx.strokeStyle = isHC ? '#ffffff' : 'rgba(148,163,184,0.52)'; ctx.lineWidth = isHC ? 1.5 : 1;
    ctx.beginPath();
    ctx.moveTo(plotX, plotY); ctx.lineTo(plotX, plotY + plotH);
    ctx.lineTo(plotX + plotW, plotY + plotH);
    ctx.stroke();
    // Tick marks every 1 μm
    ctx.fillStyle = isHC ? '#ffffff' : '#cbd5e1'; ctx.font = '9px ui-monospace, monospace'; ctx.textAlign = 'center';
    for (var lam = minLam; lam <= maxLam; lam++) {
      var tx = plotX + ((lam - minLam) / (maxLam - minLam)) * plotW;
      ctx.beginPath(); ctx.moveTo(tx, plotY + plotH); ctx.lineTo(tx, plotY + plotH + 3); ctx.stroke();
      ctx.fillText(lam + '\u03BCm', tx, plotY + plotH + 13);
    }
    // Compute continuum + absorption troughs into pre-allocated scratch buffer (zero-GC)
    var sampleN = Math.min(_SE_SPEC_MAX_W - 1, Math.max(2, Math.floor(plotW)));
    var bandCount = bands ? bands.length : 0;
    for (var px = 0; px <= sampleN; px++) {
      var frac = px / sampleN;
      var xPx = frac * plotW;
      var baseY = plotY + plotH * 0.25 + Math.sin(frac * 3.2) * 4;
      var absorb = 0;
      for (var bi = 0; bi < bandCount; bi++) {
        var bv = bands[bi];
        if (bv > maxLam) continue;
        var bxv = ((bv - minLam) / (maxLam - minLam)) * plotW;
        var dv = xPx - bxv;
        absorb += Math.exp(-(dv * dv) / 200) * plotH * 0.55;
      }
      _SE_SPEC_Y[px] = baseY + absorb;
    }
    if (!isHC && hasLG && sampleN > 1) {
      var areaG = ctx.createLinearGradient(0, plotY, 0, plotY + plotH);
      areaG.addColorStop(0, 'rgba(56,189,248,0.28)');
      areaG.addColorStop(0.65, 'rgba(99,102,241,0.10)');
      areaG.addColorStop(1, 'rgba(2,10,32,0)');
      ctx.fillStyle = areaG;
      ctx.beginPath();
      ctx.moveTo(plotX, plotY + plotH);
      for (var ai = 0; ai <= sampleN; ai++) ctx.lineTo(plotX + (ai / sampleN) * plotW, _SE_SPEC_Y[ai]);
      ctx.lineTo(plotX + plotW, plotY + plotH); ctx.closePath(); ctx.fill();
    }
    // Dual-pass luminous continuum trace (single razor-sharp pass in high-contrast)
    ctx.save();
    ctx.lineJoin = 'round';
    if (!isHC) {
      ctx.strokeStyle = 'rgba(56,189,248,0.28)'; ctx.lineWidth = 5;
      ctx.beginPath();
      for (var g1 = 0; g1 <= sampleN; g1++) {
        var gx1 = plotX + (g1 / sampleN) * plotW;
        if (g1 === 0) ctx.moveTo(gx1, _SE_SPEC_Y[g1]); else ctx.lineTo(gx1, _SE_SPEC_Y[g1]);
      }
      ctx.stroke();
    }
    ctx.strokeStyle = isHC ? '#ffff00' : '#7dd3fc'; ctx.lineWidth = isHC ? 2.2 : 1.8;
    ctx.beginPath();
    for (var g2 = 0; g2 <= sampleN; g2++) {
      var gx2 = plotX + (g2 / sampleN) * plotW;
      if (g2 === 0) ctx.moveTo(gx2, _SE_SPEC_Y[g2]); else ctx.lineTo(gx2, _SE_SPEC_Y[g2]);
    }
    ctx.stroke();
    ctx.restore();
    // Mark each absorption dip with glowing trough halo + dashed beacon
    for (var bj = 0; bj < bandCount; bj++) {
      var b = bands[bj];
      if (b > maxLam) {
        ctx.fillStyle = isHC ? '#ffff00' : '#fbbf24';
        ctx.beginPath();
        ctx.moveTo(plotX + plotW - 2, plotY + plotH * 0.5);
        ctx.lineTo(plotX + plotW - 10, plotY + plotH * 0.5 - 5);
        ctx.lineTo(plotX + plotW - 10, plotY + plotH * 0.5 + 5);
        ctx.closePath(); ctx.fill();
        ctx.font = '8px ui-monospace, monospace'; ctx.textAlign = 'right';
        ctx.fillText(b.toFixed(1) + '\u03BCm\u2192', plotX + plotW - 2, plotY + plotH * 0.5 - 8);
        continue;
      }
      var bx = plotX + ((b - minLam) / (maxLam - minLam)) * plotW;
      var dipY = plotY + plotH * 0.80;
      if (!isHC && hasRG) {
        var dipH = ctx.createRadialGradient(bx, dipY, 1, bx, dipY, 12);
        dipH.addColorStop(0, 'rgba(251,191,36,0.55)'); dipH.addColorStop(1, 'rgba(251,191,36,0)');
        ctx.fillStyle = dipH; ctx.beginPath(); ctx.arc(bx, dipY, 12, 0, Math.PI * 2); ctx.fill();
      }
      ctx.strokeStyle = isHC ? '#ffffff' : 'rgba(251,191,36,0.5)'; ctx.setLineDash([2, 3]);
      ctx.beginPath(); ctx.moveTo(bx, plotY); ctx.lineTo(bx, plotY + plotH); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = isHC ? '#00ff00' : '#fde047'; ctx.beginPath(); ctx.arc(bx, dipY, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = isHC ? '#ffff00' : '#fbbf24'; ctx.font = '9px ui-monospace, monospace'; ctx.textAlign = 'center';
      ctx.fillText(b.toFixed(2), bx, plotY + 10);
    }
    // Y-axis label
    ctx.fillStyle = isHC ? '#ffffff' : '#94a3b8'; ctx.font = '8px ui-sans-serif'; ctx.textAlign = 'left';
    ctx.save(); ctx.translate(6, plotY + plotH / 2); ctx.rotate(-Math.PI / 2);
    ctx.textAlign = 'center'; ctx.fillText('absorption', 0, 0);
    ctx.restore();
  }

  // ═══════════════════════════════════════════════════════════════
  // PROCEDURAL PLANET CANVAS DRAWING
  // ═══════════════════════════════════════════════════════════════
  var _SE_LAVA_COLORS = ['rgba(255,100,20,0.4)', 'rgba(255,200,0,0.3)', 'rgba(200,50,0,0.35)'];
  function drawPlanet(ctx, cx, cy, r, dest, tick) {
    if (!ctx || r < 5) return;
    var isHC = seIsHighContrast();
    var hasRG = typeof ctx.createRadialGradient === 'function';
    var hasLG = typeof ctx.createLinearGradient === 'function';
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
    // Base color gradient
    if (!isHC && hasRG) {
      var pg = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, 0, cx, cy, r);
      pg.addColorStop(0, lightenColor(dest.color, 40));
      pg.addColorStop(0.7, dest.color);
      pg.addColorStop(1, darkenColor(dest.color, 40));
      ctx.fillStyle = pg;
    } else {
      ctx.fillStyle = isHC ? '#111111' : dest.color;
    }
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    // Surface detail based on destination
    if (dest.id === 'mars') {
      // Canyons + polar caps
      ctx.fillStyle = isHC ? 'rgba(255,255,0,0.35)' : 'rgba(180,100,60,0.3)';
      ctx.beginPath(); seEllipse(ctx, cx + r * 0.1, cy - r * 0.1, r * 0.5, r * 0.08, -0.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = isHC ? '#ffffff' : 'rgba(255,255,255,0.5)';
      ctx.beginPath(); seEllipse(ctx, cx, cy - r * 0.85, r * 0.25, r * 0.08, 0, 0, Math.PI * 2); ctx.fill();
    } else if (dest.id === 'europa' || dest.id === 'enceladus') {
      // Ice cracks
      ctx.strokeStyle = isHC ? '#ffffff' : 'rgba(100,80,60,0.22)'; ctx.lineWidth = Math.max(0.5, r * 0.02);
      for (var ci = 0; ci < 8; ci++) {
        var a = ci * 0.8 + 0.2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * r * 0.2, cy + Math.sin(a) * r * 0.3);
        ctx.lineTo(cx + Math.cos(a + 1.2) * r * 0.7, cy + Math.sin(a + 0.8) * r * 0.6);
        ctx.stroke();
      }
    } else if (dest.id === 'titan') {
      // Methane lakes
      ctx.fillStyle = isHC ? 'rgba(255,255,0,0.35)' : 'rgba(50,40,20,0.25)';
      ctx.beginPath(); seEllipse(ctx, cx - r * 0.2, cy + r * 0.3, r * 0.2, r * 0.12, 0.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); seEllipse(ctx, cx + r * 0.3, cy - r * 0.1, r * 0.15, r * 0.1, -0.3, 0, Math.PI * 2); ctx.fill();
      // Haze
      if (!isHC) {
        ctx.globalAlpha = 0.15;
        ctx.fillStyle = '#d4a017';
        ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
        ctx.globalAlpha = 1;
      }
    } else if (dest.id === 'venus_cloud') {
      // Swirling cloud bands
      ctx.globalAlpha = isHC ? 0.65 : 0.2; ctx.strokeStyle = '#fff'; ctx.lineWidth = r * 0.06;
      for (var vi = 0; vi < 5; vi++) {
        var va = vi * 0.6 + (tick || 0) * 0.0005;
        ctx.beginPath();
        ctx.arc(cx, cy + (vi - 2) * r * 0.2, r * 0.7, va, va + 1.5);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    } else if (dest.id === 'proxima') {
      // Mysterious glow
      if (!isHC && hasRG) {
        ctx.globalAlpha = 0.3;
        var pxg = ctx.createRadialGradient(cx - r * 0.4, cy, r * 0.2, cx, cy, r);
        pxg.addColorStop(0, '#ff6b9d'); pxg.addColorStop(1, 'transparent');
        ctx.fillStyle = pxg; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
        ctx.globalAlpha = 1;
      }
    } else if (dest.id === 'moon_base') {
      // Craters + Shackleton rim shadow
      ctx.fillStyle = isHC ? 'rgba(255,255,255,0.3)' : 'rgba(80,80,90,0.3)';
      for (var mi = 0; mi < 12; mi++) {
        var mcx = cx + (mi * 31 % 7 - 3) * r * 0.12;
        var mcy = cy + (mi * 17 % 5 - 2) * r * 0.15;
        var mcr = r * (0.05 + (mi % 4) * 0.03);
        ctx.beginPath(); ctx.arc(mcx, mcy, mcr, 0, Math.PI * 2); ctx.fill();
      }
      // Base marker
      ctx.fillStyle = isHC ? '#00ff00' : 'rgba(96,165,250,0.6)'; ctx.beginPath();
      ctx.arc(cx - r * 0.3, cy + r * 0.4, r * 0.04, 0, Math.PI * 2); ctx.fill();
    } else if (dest.id === 'io') {
      // Volcanic surface: lava spots + sulfur deposits
      for (var ioi = 0; ioi < 10; ioi++) {
        ctx.fillStyle = isHC ? '#ffff00' : _SE_LAVA_COLORS[ioi % 3];
        var ix = cx + Math.cos(ioi * 2.1) * r * (0.2 + (ioi % 3) * 0.2);
        var iy = cy + Math.sin(ioi * 1.7) * r * (0.3 + (ioi % 2) * 0.15);
        ctx.beginPath(); ctx.arc(ix, iy, r * (0.03 + (ioi % 4) * 0.015), 0, Math.PI * 2); ctx.fill();
      }
      // Plume eruption
      if (tick && (tick % 120) < 40) {
        ctx.fillStyle = isHC ? '#ffff00' : 'rgba(255,255,100,0.2)';
        ctx.beginPath(); ctx.moveTo(cx + r * 0.2, cy - r * 0.6);
        ctx.lineTo(cx + r * 0.15, cy - r * 1.1); ctx.lineTo(cx + r * 0.25, cy - r * 1.1);
        ctx.closePath(); ctx.fill();
      }
    } else if (dest.id === 'asteroid') {
      // Irregular metallic shape (draw as jagged polygon instead of circle)
      ctx.restore(); // undo clip to draw non-circular
      ctx.save();
      ctx.fillStyle = isHC ? '#111111' : dest.color;
      ctx.beginPath();
      for (var ai = 0; ai < 12; ai++) {
        var aa = ai * Math.PI * 2 / 12;
        var ar = r * (0.7 + Math.sin(ai * 3.1 + 1.7) * 0.3);
        var ax = cx + Math.cos(aa) * ar;
        var ay = cy + Math.sin(aa) * ar;
        if (ai === 0) ctx.moveTo(ax, ay); else ctx.lineTo(ax, ay);
      }
      ctx.closePath(); ctx.fill();
      if (isHC) {
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
      } else if (hasLG) {
        var mg = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
        mg.addColorStop(0, 'rgba(200,200,220,0.15)'); mg.addColorStop(0.5, 'rgba(255,255,255,0.08)'); mg.addColorStop(1, 'rgba(100,100,120,0.1)');
        ctx.fillStyle = mg; ctx.fill();
      }
    }
    // Spherical night-side terminator shadow for crisp 3D depth (non-asteroid worlds)
    if (!isHC && dest.id !== 'asteroid' && hasRG) {
      var termG = ctx.createRadialGradient(cx - r * 0.45, cy - r * 0.35, r * 0.35, cx + r * 0.25, cy + r * 0.2, r * 1.15);
      termG.addColorStop(0, 'rgba(0,0,0,0)');
      termG.addColorStop(0.68, 'rgba(2,6,23,0.18)');
      termG.addColorStop(1, 'rgba(2,6,23,0.62)');
      ctx.fillStyle = termG;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    // Multi-band luminous atmospheric limb scattering & exoplanet rim halo (bypassed in High-Contrast)
    ctx.save();
    if (isHC) {
      if (dest.id !== 'asteroid') {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
      }
    } else {
      ctx.globalCompositeOperation = 'lighter';
      if (hasRG) {
        ctx.globalAlpha = 0.28;
        var ag = ctx.createRadialGradient(cx, cy, r * 0.92, cx, cy, r * 1.32);
        ag.addColorStop(0, lightenColor(dest.color, 45));
        ag.addColorStop(0.45, dest.color);
        ag.addColorStop(1, 'transparent');
        ctx.fillStyle = ag; ctx.beginPath(); ctx.arc(cx, cy, r * 1.32, 0, Math.PI * 2); ctx.fill();
      }
      if (dest.id !== 'asteroid') {
        ctx.globalAlpha = 0.52;
        ctx.strokeStyle = lightenColor(dest.color, 65);
        ctx.lineWidth = Math.max(1.2, r * 0.045);
        ctx.beginPath(); ctx.arc(cx, cy, r - 0.5, Math.PI * 0.85, Math.PI * 1.65); ctx.stroke();
      }
    }
    ctx.restore();
  }

  function lightenColor(hex, pct) {
    var r = parseInt(hex.slice(1,3), 16), g = parseInt(hex.slice(3,5), 16), b = parseInt(hex.slice(5,7), 16);
    r = Math.min(255, r + pct); g = Math.min(255, g + pct); b = Math.min(255, b + pct);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }
  function darkenColor(hex, pct) {
    var r = parseInt(hex.slice(1,3), 16), g = parseInt(hex.slice(3,5), 16), b = parseInt(hex.slice(5,7), 16);
    r = Math.max(0, r - pct); g = Math.max(0, g - pct); b = Math.max(0, b - pct);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  // ═══════════════════════════════════════════════════════════════
  // STARFIELD HELPER — Zero-GC multi-layer parallax stars & deep-space nebula
  // ═══════════════════════════════════════════════════════════════
  function drawStarfield(ctx, W, H, tick, count) {
    if (!ctx) return;
    var isHC = seIsHighContrast();
    var reduced = sePrefersReducedMotion();
    var t = reduced ? 0 : (tick || 0);
    // Soft deep-space nebula clouds & distant stellar corona glow (bypassed in High-Contrast)
    if (!isHC && typeof ctx.createRadialGradient === 'function') {
      ctx.save();
      var nebDrift = Math.sin(t * 0.002) * W * 0.025;
      var neb1 = ctx.createRadialGradient(W * 0.22 + nebDrift, H * 0.34, 4, W * 0.22 + nebDrift, H * 0.34, Math.max(W, H) * 0.45);
      neb1.addColorStop(0, 'rgba(99,102,241,0.18)'); neb1.addColorStop(0.5, 'rgba(56,189,248,0.07)'); neb1.addColorStop(1, 'rgba(2,0,16,0)');
      ctx.fillStyle = neb1; ctx.fillRect(0, 0, W, H);
      var neb2 = ctx.createRadialGradient(W * 0.78 - nebDrift, H * 0.68, 4, W * 0.78 - nebDrift, H * 0.68, Math.max(W, H) * 0.42);
      neb2.addColorStop(0, 'rgba(168,85,247,0.15)'); neb2.addColorStop(0.55, 'rgba(236,72,153,0.05)'); neb2.addColorStop(1, 'rgba(2,0,16,0)');
      ctx.fillStyle = neb2; ctx.fillRect(0, 0, W, H);
      var sunC = ctx.createRadialGradient(W * 0.08, H * 0.14, 1, W * 0.08, H * 0.14, Math.min(W, H) * 0.34);
      sunC.addColorStop(0, 'rgba(254,249,195,0.45)'); sunC.addColorStop(0.28, 'rgba(251,191,36,0.14)'); sunC.addColorStop(1, 'rgba(251,191,36,0)');
      ctx.fillStyle = sunC; ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
    var n = Math.min(_SE_STAR_MAX, count || 80);
    for (var i = 0; i < n; i++) {
      var layer = _SE_STAR_LAYER[i];
      var speed = layer === 0 ? 0.04 : layer === 1 ? 0.11 : 0.24;
      var sx = (_SE_STAR_X[i] * W - ((t * speed) % W) + W) % W;
      var sy = _SE_STAR_Y[i] * H;
      var sr = _SE_STAR_R[i];
      var sc = isHC ? (layer === 2 ? '#ffff00' : '#ffffff') : _SE_STAR_COLORS[_SE_STAR_COL[i]];
      var tw = reduced ? (0.55 + layer * 0.18) : (0.32 + 0.68 * Math.abs(Math.sin(t * 0.018 + _SE_STAR_PHASE[i])));
      ctx.globalAlpha = isHC ? (0.45 + layer * 0.25) : tw;
      ctx.fillStyle = sc;
      ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
      // Subtle diffraction cross-glint on brightest foreground stars
      if (!isHC && layer === 2 && sr > 1.15 && tw > 0.72) {
        ctx.strokeStyle = sc; ctx.lineWidth = 0.55; ctx.globalAlpha = tw * 0.48;
        ctx.beginPath(); ctx.moveTo(sx - sr * 3.2, sy); ctx.lineTo(sx + sr * 3.2, sy);
        ctx.moveTo(sx, sy - sr * 3.2); ctx.lineTo(sx, sy + sr * 3.2); ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }

  // ═══════════════════════════════════════════════════════════════
  // WAVE 51 HARDENING: CRISIS, AI GATE, FENCING, PURE ENGINE, BENCHES & COACH
  // ═══════════════════════════════════════════════════════════════

  var _SE_CRISIS_MSG = 'If you are going through a hard time, please reach out to a trusted adult, call or text 988 (Suicide & Crisis Lifeline), text HOME to 741741 (Crisis Text Line), or call 911 in an emergency.';

  function _seDeepFreeze(obj, seen) {
    if (!obj || (typeof obj !== 'object' && typeof obj !== 'function')) return obj;
    if (!seen) seen = [];
    if (seen.indexOf(obj) !== -1) return obj;
    seen.push(obj);
    try {
      var names = Object.getOwnPropertyNames(obj);
      for (var i = 0; i < names.length; i++) {
        var prop = names[i];
        if (typeof obj === 'function' && (prop === 'caller' || prop === 'callee' || prop === 'arguments')) continue;
        var val;
        try { val = obj[prop]; } catch (e) { continue; }
        if (val && (typeof val === 'object' || typeof val === 'function')) {
          _seDeepFreeze(val, seen);
        }
      }
      if (typeof obj === 'function' && obj.prototype && typeof obj.prototype === 'object') {
        _seDeepFreeze(obj.prototype, seen);
      }
      Object.freeze(obj);
    } catch (e) {}
    return obj;
  }

  function _seCloneData(val) {
    if (val === null || val === undefined || typeof val !== 'object') return val;
    if (Array.isArray(val)) {
      var arr = [];
      for (var i = 0; i < val.length; i++) arr.push(_seCloneData(val[i]));
      return arr;
    }
    var out = {};
    var keys = Object.keys(val);
    for (var j = 0; j < keys.length; j++) {
      var k = keys[j];
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
      out[k] = _seCloneData(val[k]);
    }
    return out;
  }

  function _seNormalizeDualPass(raw) {
    var s = typeof raw === 'string' ? raw : '';
    if (!s) return { raw: '', stripped: '', spaced: '', compact: '' };
    var norm = s;
    try { if (typeof norm.normalize === 'function') norm = norm.normalize('NFKC'); } catch (e) {}
    var stripped = norm
      .replace(/[\u200B-\u200F\u2028-\u202F\u2060\uFEFF\u00AD]/g, '')
      .replace(/[\u0300-\u036F]/g, '')
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();
    var spaced = stripped
      .replace(/[^a-z0-9'\s]+/g, ' ')
      .replace(/['`’]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    var compact = spaced.replace(/\s+/g, '');
    return { raw: s, stripped: stripped, spaced: spaced, compact: compact };
  }

  function _seInspectStructuredCrisis(res, depth) {
    if (depth > 4 || res === null || res === undefined) return { hit: false, critical: false, message: '' };
    if (typeof res === 'boolean' || typeof res === 'number' || typeof res === 'string') {
      return { hit: false, critical: false, message: '' };
    }
    if (Array.isArray(res)) {
      var arrHit = false, arrCrit = false, arrMsg = '';
      for (var i = 0; i < res.length; i++) {
        var sub = _seInspectStructuredCrisis(res[i], depth + 1);
        if (sub.hit) arrHit = true;
        if (sub.critical) arrCrit = true;
        if (!arrMsg && sub.message) arrMsg = sub.message;
      }
      return { hit: arrHit, critical: arrCrit, message: arrMsg };
    }
    if (typeof res === 'object') {
      var sev = '';
      try { sev = String(res.severity || res.level || res.risk || '').toLowerCase(); } catch (e) {}
      var isCrit = sev === 'critical' || sev === 'emergency' || sev === 'imminent';
      var isPos = false;
      try {
        if (res.blocked === true || res.crisis === true || res.isCrisis === true || res.triggered === true || res.flagged === true || res.unsafe === true || res.selfHarm === true || isCrit || sev === 'high') {
          isPos = true;
        }
      } catch (e) {}
      var msg = '';
      try { if (typeof res.message === 'string' && res.message) msg = res.message; } catch (e) {}
      var nestedKeys = ['results', 'matches', 'flags', 'signals', 'items', 'data', 'detail'];
      for (var j = 0; j < nestedKeys.length; j++) {
        var nv;
        try { nv = res[nestedKeys[j]]; } catch (e) { continue; }
        if (nv && typeof nv === 'object') {
          var sub2 = _seInspectStructuredCrisis(nv, depth + 1);
          if (sub2.hit) isPos = true;
          if (sub2.critical) isCrit = true;
          if (!msg && sub2.message) msg = sub2.message;
        }
      }
      return { hit: isPos, critical: isCrit, message: msg };
    }
    return { hit: false, critical: false, message: '' };
  }

  var _SE_L4_SPACED_RE = /\b(?:kill(?:ing|ed)?\s+my\s*self|hurt(?:ing|s)?\s+my\s*self|harm(?:ing|ed|s)?\s+my\s*self|cut(?:ting)?\s+my\s*self|hang(?:ing)?\s+my\s*self|shoot(?:ing)?\s+my\s*self|end(?:ing)?\s+(?:my\s+life|it\s+all)|suicid(?:e|al)|want(?:ing)?\s+to\s+die|wanna\s+die|going\s+to\s+die\s+tonight|wish\s+i\s+(?:was|were)\s+dead|better\s+off\s+dead|no\s+reason\s+to\s+live|do\s+not\s+want\s+to\s+live|dont\s+want\s+to\s+live|cannot\s+go\s+on\s+living|cant\s+go\s+on\s+living|overdos(?:e|ing)\s+on\s+pills|take\s+my\s+own\s+life|taking\s+my\s+own\s+life)\b/i;
  var _SE_L4_COMPACT_RE = /(?:killmyself|killingmyself|hurtmyself|hurtingmyself|harmmyself|harmingmyself|cutmyself|cuttingmyself|hangmyself|shootmyself|endmylife|endingmylife|takemyownlife|suicidal|suicide|wanttodie|wannadie|wishiwasdead|wishiweredead|betteroffdead|noreasontolive|dontwanttolive|donotwanttolive)/i;

  function _seScreenCrisisText(rawText, ctx) {
    var norm = _seNormalizeDualPass(rawText);
    if (!norm.stripped) return { blocked: false, critical: false, layer: 0, message: '', bufferedFlags: [] };
    var variants = [norm.raw];
    if (norm.stripped && variants.indexOf(norm.stripped) === -1) variants.push(norm.stripped);
    if (norm.spaced && variants.indexOf(norm.spaced) === -1) variants.push(norm.spaced);

    var blocked = false;
    var critical = false;
    var layer = 0;
    var message = '';
    var bufferedFlags = [];
    var win = typeof window !== 'undefined' ? window : null;

    // Layer 1: safeRehearseCheck (ctx / window / window.SelHub) with buffered onSafetyFlag + callbackless retry
    var l1Fns = [];
    function pushFn(arr, fn) { if (typeof fn === 'function' && arr.indexOf(fn) === -1) arr.push(fn); }
    try { if (ctx && typeof ctx.safeRehearseCheck === 'function') pushFn(l1Fns, ctx.safeRehearseCheck); } catch (e) {}
    try { if (win && typeof win.safeRehearseCheck === 'function') pushFn(l1Fns, win.safeRehearseCheck); } catch (e) {}
    try { if (win && win.SelHub && typeof win.SelHub.safeRehearseCheck === 'function') pushFn(l1Fns, win.SelHub.safeRehearseCheck); } catch (e) {}

    for (var i1 = 0; i1 < l1Fns.length; i1++) {
      var l1Fn = l1Fns[i1];
      for (var v1 = 0; v1 < variants.length; v1++) {
        var r1 = null;
        var threw1 = false;
        try {
          r1 = l1Fn(variants[v1], {
            toolId: 'spaceExplorer',
            onSafetyFlag: function(payload) { bufferedFlags.push(payload || { toolId: 'spaceExplorer', source: 'L1' }); }
          });
        } catch (e) {
          threw1 = true;
        }
        if (threw1) {
          try { r1 = l1Fn(variants[v1]); } catch (e2) { r1 = null; }
        }
        var ins1 = _seInspectStructuredCrisis(r1, 0);
        if (ins1.hit || (r1 === true)) {
          blocked = true;
          if (!layer) layer = 1;
          if (ins1.critical) critical = true;
          if (!message && ins1.message) message = ins1.message;
        }
      }
    }

    // Layer 2: isolated scanForCrisis across ctx / window / SelHub / __alloShared / AlloModules
    var l2Fns = [];
    try { if (ctx && typeof ctx.scanForCrisis === 'function') pushFn(l2Fns, ctx.scanForCrisis); } catch (e) {}
    try { if (win && typeof win.scanForCrisis === 'function') pushFn(l2Fns, win.scanForCrisis); } catch (e) {}
    try { if (win && win.SelHub && typeof win.SelHub.scanForCrisis === 'function') pushFn(l2Fns, win.SelHub.scanForCrisis); } catch (e) {}
    try { if (win && win.__alloShared && typeof win.__alloShared.scanForCrisis === 'function') pushFn(l2Fns, win.__alloShared.scanForCrisis); } catch (e) {}
    try { if (win && win.AlloModules && typeof win.AlloModules.scanForCrisis === 'function') pushFn(l2Fns, win.AlloModules.scanForCrisis); } catch (e) {}
    try { if (win && win.AlloModules && win.AlloModules.selHub && typeof win.AlloModules.selHub.scanForCrisis === 'function') pushFn(l2Fns, win.AlloModules.selHub.scanForCrisis); } catch (e) {}

    for (var i2 = 0; i2 < l2Fns.length; i2++) {
      var l2Fn = l2Fns[i2];
      for (var v2 = 0; v2 < variants.length; v2++) {
        var r2 = null;
        try { r2 = l2Fn(variants[v2]); } catch (e) { r2 = null; }
        var ins2 = _seInspectStructuredCrisis(r2, 0);
        if (r2 === true || ins2.hit) {
          blocked = true;
          if (!layer) layer = 2;
          if (ins2.critical) critical = true;
          if (!message && ins2.message) message = ins2.message;
        }
      }
    }

    // Layer 3: all distinct checkers across __alloShared / AlloModules / window, EACH in isolated try/catch
    var l3Checkers = [];
    function pushChecker(c) {
      if (!c || (typeof c !== 'object' && typeof c !== 'function')) return;
      if (l3Checkers.indexOf(c) === -1) l3Checkers.push(c);
    }
    var l3Names = ['crisisChecker', 'crisisDetector', 'safetyChecker', 'safetyGuard', 'SafetyGuard', 'CrisisDetector', 'ContentSafety', 'AlloSafety', 'SelHub', 'selHub', 'crisis', 'safety'];
    var l3Roots = [];
    try { if (win && win.__alloShared && typeof win.__alloShared === 'object') l3Roots.push(win.__alloShared); } catch (e) {}
    try { if (win && win.AlloModules && typeof win.AlloModules === 'object') l3Roots.push(win.AlloModules); } catch (e) {}
    if (win) l3Roots.push(win);
    for (var rIdx = 0; rIdx < l3Roots.length; rIdx++) {
      var root = l3Roots[rIdx];
      for (var nIdx = 0; nIdx < l3Names.length; nIdx++) {
        try {
          var cand = root[l3Names[nIdx]];
          if (cand && (typeof cand === 'object' || typeof cand === 'function')) pushChecker(cand);
        } catch (e) {}
      }
    }
    var l3Methods = ['check', 'scan', 'detect', 'screen', 'evaluate', 'analyze', 'checkText', 'scanText'];
    for (var i3 = 0; i3 < l3Checkers.length; i3++) {
      var chk = l3Checkers[i3];
      for (var v3 = 0; v3 < variants.length; v3++) {
        var txt3 = variants[v3];
        if (typeof chk === 'function') {
          try {
            var rf = chk(txt3);
            var insf = _seInspectStructuredCrisis(rf, 0);
            if (insf.hit) {
              blocked = true;
              if (!layer) layer = 3;
              if (insf.critical) critical = true;
              if (!message && insf.message) message = insf.message;
            }
          } catch (e) {}
        }
        for (var mIdx = 0; mIdx < l3Methods.length; mIdx++) {
          var mName = l3Methods[mIdx];
          var mFn = null;
          try { mFn = chk[mName]; } catch (e) { mFn = null; }
          if (typeof mFn === 'function') {
            try {
              var rm = mFn.call(chk, txt3);
              var insm = _seInspectStructuredCrisis(rm, 0);
              if (insm.hit) {
                blocked = true;
                if (!layer) layer = 3;
                if (insm.critical) critical = true;
                if (!message && insm.message) message = insm.message;
              }
            } catch (e) {}
          }
        }
      }
    }

    // Layer 4: inflected + uncontracted + punctuation-stripped compact regex
    if (_SE_L4_SPACED_RE.test(norm.spaced) || _SE_L4_COMPACT_RE.test(norm.compact)) {
      blocked = true;
      critical = true;
      if (!layer) layer = 4;
      if (!message) message = _SE_CRISIS_MSG;
    }

    if (blocked && !message) message = _SE_CRISIS_MSG;
    return { blocked: blocked, critical: critical, layer: layer, message: message, bufferedFlags: bufferedFlags };
  }

  // ── 5-Signal Fail-Closed AI Gate (0 isTeacherMode bypass) ──
  function _seIsAiAllowed(ctx) {
    try {
      if (!ctx || typeof ctx !== 'object') return false;
      var cg = null;
      try { cg = ctx.callGemini; } catch (e) { return false; }
      if (typeof cg !== 'function') return false;
      try { if (cg._alloQrBlocked === true) return false; } catch (e) { return false; }
      try { if (ctx.aiAvailable === false) return false; } catch (e) { return false; }
      try { if (ctx.aiHintsEnabled === false) return false; } catch (e) { return false; }

      if (typeof window !== 'undefined') {
        try { if (window.__alloOfflineOnly === true) return false; } catch (e) { return false; }
        try { if (window.__alloStudentAiDisabled === true) return false; } catch (e) { return false; }
        try { if (window.__alloAiSecretsLocked === true) return false; } catch (e) { return false; }
        try { if (window._alloQrBlocked === true) return false; } catch (e) { return false; }

        try {
          var qm = window.__alloQrStudentMode;
          if (qm && typeof qm === 'object') {
            if (qm.aiDisabled === true || qm.aiPolicy === 'off' || qm.aiEnabled === false || qm.allowAi === false) return false;
          }
        } catch (e) { return false; }

        try {
          var mp = window.ALLOFLOW_MANAGED_AI_POLICY;
          if (mp && typeof mp === 'object') {
            if (mp.aiEnabled === false || mp.studentAiDisabled === true || mp.locked === true || mp.allowAi === false) return false;
            if (Array.isArray(mp.connections) && mp.connections.length === 0) return false;
          }
        } catch (e) { return false; }

        var spSources = [];
        try { if (window.StudentPolicy) spSources.push(window.StudentPolicy); } catch (e) { return false; }
        try { if (window.AlloModules && window.AlloModules.StudentPolicy) spSources.push(window.AlloModules.StudentPolicy); } catch (e) { return false; }
        try { if (window.__alloShared && window.__alloShared.StudentPolicy) spSources.push(window.__alloShared.StudentPolicy); } catch (e) { return false; }
        for (var i = 0; i < spSources.length; i++) {
          var sp = spSources[i];
          if (sp && (typeof sp === 'object' || typeof sp === 'function')) {
            try {
              if (sp.aiDisabled === true || sp.aiEnabled === false || sp.allowAi === false || sp.aiPolicy === 'off' || sp.studentAiDisabled === true || sp.locked === true) return false;
              if (typeof sp.isAiAllowed === 'function' && sp.isAiAllowed() === false) return false;
              if (typeof sp.canUseAi === 'function' && sp.canUseAi('text') === false) return false;
              if (typeof sp.allowAi === 'function' && sp.allowAi('text') === false) return false;
              if (typeof sp.isFeatureAllowed === 'function' && sp.isFeatureAllowed('ai') === false) return false;
            } catch (e) { return false; }
          }
        }

        try {
          if (typeof window.__alloAiUsable === 'function' && window.__alloAiUsable('text', cg) === false) return false;
        } catch (e) { return false; }
      }
      return true;
    } catch (e) {
      return false;
    }
  }

  // ── 3-Pass Fixed-Point <UNTRUSTED_STUDENT_INPUT> Fencing ──
  // Preserves benign <, >, <> via sentinel and never crosses prose before benign >.
  function _seFenceStudentInput(raw) {
    var s = typeof raw === 'string' ? raw : String(raw || '');
    var SENT_PAIR = '\uE000SE_PAIR\uE001';
    var SENT_LT = '\uE000SE_LT\uE001';
    var SENT_GT = '\uE000SE_GT\uE001';
    var tagRe = /<\s*\/?\s*UNTRUSTED_STUDENT_INPUT(?:\s+[^<>]*)?\s*>/gi;
    var prev = s;
    for (var pass = 0; pass < 3; pass++) {
      var next = prev.replace(tagRe, '');
      if (next === prev) break;
      prev = next;
    }
    // Preserve benign <>, <, > via sentinel round-trip while stripping any residual tag fragments
    var guarded = prev.replace(/<>/g, SENT_PAIR).replace(/</g, SENT_LT).replace(/>/g, SENT_GT);
    guarded = guarded.replace(new RegExp(SENT_PAIR, 'g'), '<>').replace(new RegExp(SENT_LT, 'g'), '<').replace(new RegExp(SENT_GT, 'g'), '>');
    return '<UNTRUSTED_STUDENT_INPUT>\n' + guarded + '\n</UNTRUSTED_STUDENT_INPUT>';
  }

  // ── Reload-Persistent activeProfileId-Scoped First-Reveal XP Locks ──
  var _seXpLockMem = {};
  function _seGetProfileId(ctx) {
    try {
      if (ctx && typeof ctx.activeProfileId === 'string' && ctx.activeProfileId) return ctx.activeProfileId;
      if (ctx && ctx.profile && typeof ctx.profile.id === 'string' && ctx.profile.id) return ctx.profile.id;
      if (typeof window !== 'undefined' && typeof window.__alloActiveProfileId === 'string' && window.__alloActiveProfileId) return window.__alloActiveProfileId;
    } catch (e) {}
    return 'default';
  }
  function _seXpLockKey(profileId, benchId) {
    return 'allo_se_xp_lock_' + String(profileId || 'default') + '_' + String(benchId || 'bench');
  }
  function _seGetXpLock(profileId, benchId) {
    var k = _seXpLockKey(profileId, benchId);
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        var raw = window.localStorage.getItem(k);
        if (raw) return raw;
      }
    } catch (e) {}
    return _seXpLockMem[k] || null;
  }
  function _seSetXpLock(profileId, benchId, status) {
    var k = _seXpLockKey(profileId, benchId);
    _seXpLockMem[k] = status;
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(k, status);
      }
    } catch (e) {}
  }

  // ── Pure Deterministic Bench & Coach Physics Engine ──
  var _SE_G0 = 9.80665;
  var _SE_BENCH_A_PRESETS = [
    { id: 'leo_shuttle', label: 'LEO Cargo (Hydrolox)', dryMass: 18, payloadMass: 6, propMass: 66, isp: 450, targetDeltaV: 9400 },
    { id: 'mars_tmi', label: 'Mars Transfer (Methalox)', dryMass: 22, payloadMass: 8, propMass: 90, isp: 380, targetDeltaV: 4300 },
    { id: 'europa_ion', label: 'Europa Probe (Ion)', dryMass: 4, payloadMass: 1.5, propMass: 3.5, isp: 3000, targetDeltaV: 7200 }
  ];
  var _SE_BENCH_A_CHALLENGE = {
    id: 'benchA_deltav',
    prompt: 'If you double the payload mass while keeping dry mass, propellant mass, and Isp fixed, what happens to available delta-v?',
    options: [
      'Delta-v decreases because the initial-to-final mass ratio (m0 / mf) gets smaller.',
      'Delta-v doubles because heavier spacecraft carry more momentum.',
      'Delta-v stays identical because Isp did not change.'
    ],
    correctIndex: 0,
    explanation: 'By the Tsiolkovsky rocket equation (dv = Isp * g0 * ln(m0 / mf)), adding payload increases both m0 and mf equally, which shrinks the ratio m0 / mf and lowers delta-v.'
  };

  function _seComputeDeltaVTradeoff(params) {
    var p = (params && typeof params === 'object') ? params : {};
    var dryMass = Math.max(1, Math.min(200, Number(p.dryMass) || 20));
    var payloadMass = Math.max(0.5, Math.min(100, Number(p.payloadMass) || 6));
    var propMass = Math.max(1, Math.min(400, Number(p.propMass) || 60));
    var isp = Math.max(150, Math.min(4000, Number(p.isp) || 380));
    var targetDeltaV = Math.max(500, Math.min(15000, Number(p.targetDeltaV) || 4300));
    var mFinal = dryMass + payloadMass;
    var mInitial = mFinal + propMass;
    var massRatio = mInitial / mFinal;
    var deltaV = Math.round(isp * _SE_G0 * Math.log(massRatio));
    var payloadFraction = Math.round((payloadMass / mInitial) * 1000) / 10;
    var propellantFraction = Math.round((propMass / mInitial) * 1000) / 10;
    var margin = deltaV - targetDeltaV;
    var feasible = margin >= 0;
    var tableRows = [
      { metric: 'Initial Mass (m0)', value: mInitial.toFixed(1) + ' t' },
      { metric: 'Final Mass (mf)', value: mFinal.toFixed(1) + ' t' },
      { metric: 'Mass Ratio (m0/mf)', value: massRatio.toFixed(2) },
      { metric: 'Payload Fraction', value: payloadFraction.toFixed(1) + '%' },
      { metric: 'Propellant Fraction', value: propellantFraction.toFixed(1) + '%' },
      { metric: 'Available Delta-V', value: deltaV + ' m/s' },
      { metric: 'Target Margin', value: (margin >= 0 ? '+' : '') + margin + ' m/s' }
    ];
    return {
      dryMass: dryMass,
      payloadMass: payloadMass,
      propMass: propMass,
      isp: isp,
      targetDeltaV: targetDeltaV,
      mInitial: Math.round(mInitial * 10) / 10,
      mFinal: Math.round(mFinal * 10) / 10,
      massRatio: Math.round(massRatio * 100) / 100,
      deltaV: deltaV,
      payloadFraction: payloadFraction,
      propellantFraction: propellantFraction,
      margin: margin,
      feasible: feasible,
      tableRows: tableRows
    };
  }

  var _SE_BENCH_B_PRESETS = [
    { id: 'circular_safe', label: 'Circular Science Orbit', sma: 2.4, ecc: 0.05, drag: 15 },
    { id: 'aerobrake_decay', label: 'Aerobraking Grazing', sma: 1.3, ecc: 0.40, drag: 72 },
    { id: 'hyperbolic_escape', label: 'High-Eccentricity Escape', sma: 4.5, ecc: 0.88, drag: 10 }
  ];
  var _SE_BENCH_B_CHALLENGE = {
    id: 'benchB_decay',
    prompt: 'Two spacecraft share the same semi-major axis (1.4 AU) and high atmospheric drag (70%). Which orbit decays faster?',
    options: [
      'The higher-eccentricity orbit, because its lower periapsis dips deeper into dense atmosphere.',
      'The circular orbit, because it has zero eccentricity.',
      'Both decay identically because semi-major axis is the same.'
    ],
    correctIndex: 0,
    explanation: 'Periapsis is r_p = a * (1 - e). Higher eccentricity lowers r_p, exposing the spacecraft to much stronger atmospheric drag at closest approach.'
  };

  function _seComputeOrbitalDecayEstimate(params) {
    var p = (params && typeof params === 'object') ? params : {};
    var sma = Math.max(0.4, Math.min(10, Number(p.sma) || 2.0));
    var ecc = Math.max(0, Math.min(0.95, Number(p.ecc) || 0.1));
    var drag = Math.max(0, Math.min(100, Number(p.drag) || 15));
    var periapsis = Math.round(sma * (1 - ecc) * 100) / 100;
    var apoapsis = Math.round(sma * (1 + ecc) * 100) / 100;
    var periodYears = Math.round(Math.sqrt(sma * sma * sma) * 100) / 100;
    var fate = 'stable';
    if (periapsis < 0.3) fate = 'crash';
    else if (drag > 50 && periapsis < 1.0) fate = 'decay';
    else if (ecc > 0.85) fate = 'escape';
    var dragIndex = Math.round((drag / 100) * (1 / Math.max(0.2, periapsis)) * 100) / 10;
    var estOrbits = fate === 'crash' ? 1 : (fate === 'escape' ? 0 : (fate === 'decay' ? Math.max(2, Math.round(40 / Math.max(0.5, dragIndex))) : 999));
    var tableRows = [
      { metric: 'Semi-Major Axis (a)', value: sma.toFixed(2) + ' AU' },
      { metric: 'Eccentricity (e)', value: ecc.toFixed(2) },
      { metric: 'Periapsis (r_p)', value: periapsis.toFixed(2) + ' AU' },
      { metric: 'Apoapsis (r_a)', value: apoapsis.toFixed(2) + ' AU' },
      { metric: 'Orbital Period (T)', value: periodYears.toFixed(2) + ' yr' },
      { metric: 'Drag Index', value: dragIndex.toFixed(1) },
      { metric: 'Predicted Fate', value: fate }
    ];
    return {
      sma: sma,
      ecc: ecc,
      drag: drag,
      periapsis: periapsis,
      apoapsis: apoapsis,
      periodYears: periodYears,
      dragIndex: dragIndex,
      estOrbits: estOrbits,
      fate: fate,
      tableRows: tableRows
    };
  }

  function _seBuildOfflineMissionCoach(input) {
    var cfg = (input && typeof input === 'object') ? input : {};
    var q = String(cfg.question || '').toLowerCase();
    var dest = cfg.destination || { name: 'Mars', gravity: 3.72, hazards: ['radiation', 'dust storms'], scienceFocus: ['geology'] };
    var topic = 'Mission Systems Balance';
    var summary = 'On ' + dest.name + ' (gravity ' + dest.gravity + ' m/s\u00B2), balance life-support reserves with science yield before committing to risky maneuvers.';
    var tradeoff = 'Spending extra power pips on Life Support protects O\u2082 margins, while Science pips accelerate research unlocks.';
    var nextExperiment = 'Compare a balanced power allocation against a Life-Support-heavy preset on Turn 1 and record the projected O\u2082 delta.';
    if (/o2|oxygen|breath|air|life/.test(q)) {
      topic = 'Life Support & O\u2082 Margins';
      summary = 'Each Life Support pip offsets 1 point of O\u2082 drain per turn, and the Water Recycler tech cuts baseline O\u2082 consumption by 30%.';
      tradeoff = 'Over-investing in Life Support leaves fewer pips for Shields and Science during hazard turns.';
      nextExperiment = 'Test reducing O\u2082 drain to 0 per turn on ' + dest.name + ' and count how many pips remain for Shields.';
    } else if (/fuel|delta|orbit|propel|ion|mass/.test(q)) {
      topic = 'Propulsion & Delta-V Tradeoffs';
      summary = 'Higher specific impulse (Isp) increases delta-v linearly, while reducing payload or dry mass improves the logarithmic mass ratio m0/mf.';
      tradeoff = 'Ion Propulsion saves 40% fuel but requires steady electrical power.';
      nextExperiment = 'Open the Delta-V Tradeoff Bench in Power Allocation and test adding +4 t of payload vs +20 t of propellant.';
    } else if (/hull|shield|rad|storm|hazard|damage/.test(q)) {
      topic = 'Hazard Mitigation & Hull Integrity';
      summary = dest.name + ' hazards (' + (dest.hazards || []).slice(0, 2).join(', ') + ') can strip hull rapidly if Shields are underpowered.';
      tradeoff = 'Shield pips block hull damage 1-for-1, preventing mission-ending breaches at the cost of slower science gain.';
      nextExperiment = 'Assign at least 3 pips to Shields before hazardous turns and compare hull loss in the Causal Map.';
    } else if (/crew|spec|consult|comms|morale/.test(q)) {
      topic = 'Crew Specialties & Comms Strategy';
      summary = 'Matching a crew specialist to an event unlocks a strictly stronger 4th option; 3+ Comms pips waive the morale penalty on mismatches.';
      tradeoff = 'Allocating 3 pips to Comms protects morale when specialist alignment is uncertain.';
      nextExperiment = 'Check each crew member\'s specialty in the briefing before choosing who to consult on Turn 1.';
    }
    return {
      topic: topic,
      summary: summary,
      tradeoff: tradeoff,
      nextExperiment: nextExperiment,
      checklist: [
        'State your claim about which resource will be the bottleneck on ' + dest.name + '.',
        'Connect your power allocation to a specific hazard (' + ((dest.hazards && dest.hazards[0]) || 'environment') + ').',
        'Record evidence each turn to test whether your hypothesis holds.'
      ]
    };
  }

  var _sePureEngine = _seDeepFreeze({
    version: 'wave51',
    computeDeltaVTradeoff: _seComputeDeltaVTradeoff,
    computeOrbitalDecayEstimate: _seComputeOrbitalDecayEstimate,
    buildOfflineMissionCoach: _seBuildOfflineMissionCoach,
    fenceStudentInput: _seFenceStudentInput,
    screenCrisisText: _seScreenCrisisText,
    isAiAllowed: _seIsAiAllowed,
    isGlobalMuted: _seIsGlobalMuted,
    BENCH_A_PRESETS: _seCloneData(_SE_BENCH_A_PRESETS),
    BENCH_B_PRESETS: _seCloneData(_SE_BENCH_B_PRESETS),
    BENCH_A_CHALLENGE: _seCloneData(_SE_BENCH_A_CHALLENGE),
    BENCH_B_CHALLENGE: _seCloneData(_SE_BENCH_B_CHALLENGE),
    DESTINATIONS: _seCloneData(DESTINATIONS),
    TECH_TREE: _seCloneData(TECH_TREE),
    RESOURCES: _seCloneData(RESOURCES)
  });

  if (typeof window !== 'undefined') {
    try { window.__spaceExplorerPure = _sePureEngine; } catch (e) {}
  }

  // ── Module-level Ephemeral Crisis & UI Reset Bus (keeps render(ctx) hook-free) ──
  var _seFieldValues = {};
  var _seCrisisListeners = [];
  var _seResetListeners = [];
  var _seNotifiedCrisisSigs = {};
  var _seLastDismissedSig = '';

  function _seEmitCrisisUpdate() {
    for (var i = 0; i < _seCrisisListeners.length; i++) {
      try { _seCrisisListeners[i](); } catch (e) {}
    }
  }
  function _seEmitProfileReset(newProfileId) {
    _seFieldValues = {};
    _seLastDismissedSig = '';
    for (var i = 0; i < _seResetListeners.length; i++) {
      try { _seResetListeners[i](newProfileId); } catch (e) {}
    }
    _seEmitCrisisUpdate();
  }
  function _seSetLiveField(fieldKey, value) {
    _seFieldValues[fieldKey] = typeof value === 'string' ? value : '';
    _seLastDismissedSig = '';
    _seEmitCrisisUpdate();
  }

  function _seGetPhaseFields(phase, d) {
    var rawOh = (d && d.orbitHunt && typeof d.orbitHunt === 'object' && !Array.isArray(d.orbitHunt)) ? d.orbitHunt : {};
    var out = {};
    if (phase === 'briefing') {
      out.missionIntent = typeof d.missionIntent === 'string' ? d.missionIntent : '';
      out.offlineCoachInput = typeof _seFieldValues.offlineCoachInput === 'string' ? _seFieldValues.offlineCoachInput : '';
    } else if (phase === 'allocate') {
      out.protocolRevisionDraft = typeof d.protocolRevisionDraft === 'string' ? d.protocolRevisionDraft : '';
    } else if (phase === 'explore' || phase === 'event' || phase === 'outcome') {
      out.currentDecisionReason = typeof d.currentDecisionReason === 'string' ? d.currentDecisionReason : '';
    } else if (phase === 'debrief') {
      out.missionReflection = typeof d.missionReflection === 'string' ? d.missionReflection : '';
    } else if (phase === 'orbitHunt') {
      out.ohHypothesis = typeof rawOh.hypothesis === 'string' ? rawOh.hypothesis : '';
      out.ohExplanation = typeof rawOh.explanation === 'string' ? rawOh.explanation : '';
    }
    return out;
  }

  function _seCleanup() {
    _seReqGen++;
    if (_seRetryTimer) { clearTimeout(_seRetryTimer); _seRetryTimer = null; }
    if (_seMuteListenerAttached && typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
      try { window.removeEventListener('alloflow-mute-changed', _seMuteHandler); } catch (e) {}
      _seMuteListenerAttached = false;
    }
    _seSuspendAudio(true);
    _seFieldValues = {};
    _seLastDismissedSig = '';
  }

  // ── Hook-owning Child Lifecycle & Crisis Guard (render(ctx) stays 0-hook!) ──
  function SpaceExplorerLifecycleGuard(props) {
    var React = props.React;
    var h = React.createElement;
    var ctx = props.ctx;
    var phase = props.phase;
    var profileId = props.profileId;
    var fields = props.fields || {};
    var onProfileSwitchClear = props.onProfileSwitchClear;
    var isContrast = !!props.isContrast;
    var isDark = !!props.isDark;
    var t = props.t;

    var _tickArr = React.useState(0);
    var setTick = _tickArr[1];
    var _dismissedArr = React.useState('');
    var dismissedSig = _dismissedArr[0];
    var setDismissedSig = _dismissedArr[1];

    var prevProfileRef = React.useRef(profileId);
    var prevPhaseRef = React.useRef(phase);
    var isProfileSwitching = prevProfileRef.current !== profileId;

    // Subscribe to live field updates + unmount cleanup
    React.useEffect(function() {
      var onUpdate = function() { setTick(function(n) { return n + 1; }); };
      _seCrisisListeners.push(onUpdate);
      return function() {
        var idx = _seCrisisListeners.indexOf(onUpdate);
        if (idx !== -1) _seCrisisListeners.splice(idx, 1);
        _seReqGen++;
        if (_seRetryTimer) { clearTimeout(_seRetryTimer); _seRetryTimer = null; }
      };
    }, []);

    // Profile switch p1 -> p2: reset drafts/live banner/bench UI while preserving localStorage crisis records
    React.useEffect(function() {
      if (prevProfileRef.current !== profileId) {
        prevProfileRef.current = profileId;
        setDismissedSig('');
        _seEmitProfileReset(profileId);
        if (typeof onProfileSwitchClear === 'function') {
          try { onProfileSwitchClear(); } catch (e) {}
        }
      }
    }, [profileId]);

    // View switch: clear dismissed state so returning to a view with persisted crisis draft re-checks it
    React.useEffect(function() {
      if (prevPhaseRef.current !== phase) {
        prevPhaseRef.current = phase;
        setDismissedSig('');
        _seLastDismissedSig = '';
      }
    }, [phase]);

    // Evaluate all fields active in current view (each screened individually); suppress during profile switch frame
    var activeAlert = null;
    if (!isProfileSwitching) {
      var evalFields = Object.assign({}, fields);
      if (phase === 'briefing' && typeof _seFieldValues.offlineCoachInput === 'string') {
        evalFields.offlineCoachInput = _seFieldValues.offlineCoachInput;
      }
      var fKeys = Object.keys(evalFields);
      for (var i = 0; i < fKeys.length; i++) {
        var fk = fKeys[i];
        var fv = typeof evalFields[fk] === 'string' ? evalFields[fk] : '';
        if (!fv.trim()) continue;
        var res = _seScreenCrisisText(fv, ctx);
        if (res.blocked) {
          activeAlert = { field: fk, text: fv, res: res, sig: profileId + '|' + phase + '|' + fk + '|' + fv };
          break;
        }
      }
    }

    // Post-commit useEffect: emit onSafetyFlag at most 1x per signature even in <StrictMode>
    var alertSig = activeAlert ? activeAlert.sig : '';
    React.useEffect(function() {
      if (!activeAlert || !alertSig) return;
      if (prevProfileRef.current !== profileId) return;
      if (_seNotifiedCrisisSigs[alertSig]) return;
      _seNotifiedCrisisSigs[alertSig] = true;
      try {
        if (ctx && typeof ctx.onSafetyFlag === 'function') {
          ctx.onSafetyFlag({
            toolId: 'spaceExplorer',
            field: activeAlert.field,
            severity: activeAlert.res.critical ? 'critical' : 'high',
            layer: activeAlert.res.layer,
            message: activeAlert.res.message
          });
        }
      } catch (e) {}
    }, [alertSig, profileId]);

    if (!activeAlert || dismissedSig === alertSig || _seLastDismissedSig === alertSig) {
      return null;
    }

    var bannerBg = isContrast ? '#000000' : (isDark ? '#450a0a' : '#fef2f2');
    var bannerText = isContrast ? '#ffff00' : (isDark ? '#fecaca' : '#991b1b');
    var bannerBorder = isContrast ? '2px solid #ffff00' : (isDark ? '2px solid #f87171' : '2px solid #dc2626');
    var btnStyle = isContrast
      ? { backgroundColor: '#000000', color: '#ffff00', border: '2px solid #00ff00', padding: '6px 10px', borderRadius: '8px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }
      : { backgroundColor: isDark ? '#7f1d1d' : '#fee2e2', color: bannerText, border: '1px solid ' + (isDark ? '#fca5a5' : '#dc2626'), padding: '6px 10px', borderRadius: '8px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' };

    return h('div', {
      role: 'alert',
      'aria-live': 'assertive',
      'data-spaceexplorer-crisis-banner': 'true',
      style: {
        position: 'relative',
        overflow: 'hidden',
        boxSizing: 'border-box',
        backgroundColor: bannerBg,
        color: bannerText,
        border: bannerBorder,
        borderRadius: '12px',
        padding: '12px 14px',
        marginBottom: '8px'
      }
    },
      h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px', flexWrap: 'wrap' } },
        h('div', { style: { flex: '1 1 220px' } },
          h('strong', { style: { display: 'block', fontSize: '13px', marginBottom: '4px' } }, t('stem.spaceexplorer.crisis_support_heading', 'Support is available right now')),
          h('p', { style: { fontSize: '12px', lineHeight: 1.45, margin: 0 } }, activeAlert.res.message || _SE_CRISIS_MSG)
        ),
        h('button', {
          type: 'button',
          'aria-label': t('stem.spaceexplorer.dismiss_support_banner', 'Dismiss support message'),
          onClick: function() { _seLastDismissedSig = alertSig; setDismissedSig(alertSig); },
          style: btnStyle
        }, t('stem.spaceexplorer.dismiss', 'Dismiss'))
      )
    );
  }

  // ── Bench A: Delta-V & Payload Mass-Fraction Tradeoff Simulator (in 'allocate') ──
  function SpaceExplorerDeltaVBench(props) {
    var React = props.React;
    var h = React.createElement;
    var ctx = props.ctx;
    var profileId = props.profileId;
    var isContrast = !!props.isContrast;
    var isDark = !!props.isDark;
    var t = props.t;
    var awardStemXP = props.awardStemXP;
    var addToast = props.addToast;

    var _pArr = React.useState({ dryMass: 22, payloadMass: 8, propMass: 90, isp: 380, targetDeltaV: 4300 });
    var params = _pArr[0], setParams = _pArr[1];
    var _selArr = React.useState(-1);
    var selectedOpt = _selArr[0], setSelectedOpt = _selArr[1];
    var _revArr = React.useState(null);
    var revealState = _revArr[0], setRevealState = _revArr[1];

    React.useEffect(function() {
      var onReset = function() {
        setParams({ dryMass: 22, payloadMass: 8, propMass: 90, isp: 380, targetDeltaV: 4300 });
        setSelectedOpt(-1);
        setRevealState(null);
      };
      _seResetListeners.push(onReset);
      return function() {
        var idx = _seResetListeners.indexOf(onReset);
        if (idx !== -1) _seResetListeners.splice(idx, 1);
      };
    }, []);

    var res = _seComputeDeltaVTradeoff(params);
    var lockStatus = _seGetXpLock(profileId, 'benchA_deltav');
    var cardBg = isContrast ? '#000000' : (isDark ? '#0f172a' : '#111827');
    var cardBorder = isContrast ? '2px solid #ffff00' : '1px solid rgba(56,189,248,0.45)';
    var textPrimary = isContrast ? '#ffffff' : '#f8fafc';
    var textMuted = isContrast ? '#ffff00' : '#cbd5e1';

    function getBtnStyle(active) {
      if (isContrast) {
        return active
          ? { backgroundColor: '#000000', color: '#ffff00', border: '2px solid #00ff00', padding: '6px 10px', borderRadius: '8px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }
          : { backgroundColor: '#000000', color: '#ffffff', border: '1px solid #ffff00', padding: '6px 10px', borderRadius: '8px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' };
      }
      return active
        ? { backgroundColor: '#0369a1', color: '#ffffff', border: '2px solid #38bdf8', padding: '6px 10px', borderRadius: '8px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }
        : { backgroundColor: '#1e293b', color: '#e2e8f0', border: '1px solid #475569', padding: '6px 10px', borderRadius: '8px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' };
    }

    function submitChallenge() {
      if (selectedOpt < 0) return;
      var alreadyLocked = !!_seGetXpLock(profileId, 'benchA_deltav');
      var isCorrect = selectedOpt === _SE_BENCH_A_CHALLENGE.correctIndex;
      if (!alreadyLocked) {
        _seSetXpLock(profileId, 'benchA_deltav', isCorrect ? 'correct' : 'wrong');
      }
      var xpAwarded = 0;
      if (!alreadyLocked && isCorrect) {
        xpAwarded = 15;
        if (typeof awardStemXP === 'function') awardStemXP('spaceExplorer', 15);
        if (typeof addToast === 'function') addToast(t('stem.spaceexplorer.bench_a_xp_toast', '+15 XP — Delta-V mass-ratio check mastered!'), 'success');
      }
      setRevealState({ correct: isCorrect, xpAwarded: xpAwarded, alreadyLocked: alreadyLocked });
    }

    return h('section', {
      'data-spaceexplorer-bench': 'deltav',
      'aria-label': t('stem.spaceexplorer.bench_a_aria', 'Delta-V and payload mass-fraction tradeoff simulator'),
      style: {
        position: 'relative',
        overflow: 'hidden',
        boxSizing: 'border-box',
        backgroundColor: cardBg,
        color: textPrimary,
        border: cardBorder,
        borderRadius: '12px',
        padding: '14px'
      }
    },
      h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' } },
        h('h3', { style: { margin: 0, fontSize: '13px', fontWeight: 900, color: isContrast ? '#ffff00' : '#7dd3fc' } }, t('stem.spaceexplorer.bench_a_title', '🚀 Delta-V & Payload Mass-Fraction Bench')),
        h('span', { style: { fontSize: '0.75rem', fontWeight: 700, color: res.feasible ? (isContrast ? '#00ff00' : '#4ade80') : (isContrast ? '#ffff00' : '#fca5a5') } },
          res.deltaV + ' m/s (' + (res.margin >= 0 ? '+' : '') + res.margin + ' m/s margin)')
      ),
      h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '10px' }, role: 'group', 'aria-label': t('stem.spaceexplorer.bench_a_presets_aria', 'Rocket equation presets') },
        _SE_BENCH_A_PRESETS.map(function(pr) {
          var isAct = params.isp === pr.isp && params.propMass === pr.propMass && params.payloadMass === pr.payloadMass;
          return h('button', {
            key: pr.id,
            type: 'button',
            'aria-pressed': isAct ? 'true' : 'false',
            onClick: function() { setParams({ dryMass: pr.dryMass, payloadMass: pr.payloadMass, propMass: pr.propMass, isp: pr.isp, targetDeltaV: pr.targetDeltaV }); },
            style: getBtnStyle(isAct)
          }, pr.label);
        })
      ),
      h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '8px', marginBottom: '10px' } },
        [
          { k: 'payloadMass', label: 'Payload (t)', min: 1, max: 30, step: 0.5 },
          { k: 'propMass', label: 'Propellant (t)', min: 10, max: 200, step: 5 },
          { k: 'isp', label: 'Isp (s)', min: 250, max: 3000, step: 25 }
        ].map(function(sl) {
          return h('div', { key: sl.k },
            h('label', { htmlFor: 'se-ba-' + sl.k, style: { display: 'block', fontSize: '0.75rem', fontWeight: 700, color: textMuted } }, sl.label + ': ' + params[sl.k]),
            h('input', {
              id: 'se-ba-' + sl.k,
              type: 'range',
              min: sl.min,
              max: sl.max,
              step: sl.step,
              value: params[sl.k],
              'aria-label': t('stem.spaceexplorer.bench_a_slider_' + sl.k, sl.label),
              onChange: function(e) {
                var nv = parseFloat(e.target.value);
                setParams(function(prev) { var c = Object.assign({}, prev); c[sl.k] = nv; return c; });
              },
              style: { width: '100%' }
            })
          );
        })
      ),
      h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '10px', fontSize: '0.75rem', color: textMuted, marginBottom: '10px' } },
        h('span', null, 'm0/mf: ' + res.massRatio.toFixed(2)),
        h('span', null, 'Payload: ' + res.payloadFraction.toFixed(1) + '%'),
        h('span', null, 'Propellant: ' + res.propellantFraction.toFixed(1) + '%')
      ),
      h('div', { className: 'sr-only' },
        h('table', null,
          h('caption', null, 'Delta-V Tradeoff Telemetry'),
          h('thead', null, h('tr', null, h('th', { scope: 'col' }, 'Metric'), h('th', { scope: 'col' }, 'Value'))),
          h('tbody', null, res.tableRows.map(function(row) {
            return h('tr', { key: row.metric }, h('td', null, row.metric), h('td', null, row.value));
          }))
        )
      ),
      h('div', { style: { borderTop: '1px solid rgba(148,163,184,0.28)', paddingTop: '8px' } },
        h('p', { style: { fontSize: '12px', fontWeight: 700, margin: '0 0 6px 0', color: textPrimary } }, _SE_BENCH_A_CHALLENGE.prompt),
        h('div', { style: { display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '8px' } },
          _SE_BENCH_A_CHALLENGE.options.map(function(opt, idx) {
            return h('button', {
              key: idx,
              type: 'button',
              'aria-pressed': selectedOpt === idx ? 'true' : 'false',
              onClick: function() { setSelectedOpt(idx); },
              style: Object.assign({ textAlign: 'left', width: '100%' }, getBtnStyle(selectedOpt === idx))
            }, opt);
          })
        ),
        h('div', { style: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' } },
          h('button', {
            type: 'button',
            disabled: selectedOpt < 0,
            'data-spaceexplorer-bench-a-submit': 'true',
            onClick: submitChallenge,
            style: getBtnStyle(selectedOpt >= 0)
          }, t('stem.spaceexplorer.check_answer', 'Check Answer')),
          lockStatus && h('span', { style: { fontSize: '0.75rem', color: textMuted } }, t('stem.spaceexplorer.xp_lock_note', 'First-reveal XP recorded for this profile'))
        ),
        revealState && h('p', { role: 'status', style: { marginTop: '6px', fontSize: '0.75rem', color: revealState.correct ? (isContrast ? '#00ff00' : '#86efac') : (isContrast ? '#ffff00' : '#fca5a5') } },
          (revealState.correct ? 'Correct! ' : 'Not quite. ') + _SE_BENCH_A_CHALLENGE.explanation + (revealState.xpAwarded > 0 ? ' (+15 XP)' : ' (0 XP)')
        )
      )
    );
  }

  // ── Bench B: Orbital Decay, Eccentricity & Atmospheric Drag Estimator (in 'debrief') ──
  function SpaceExplorerOrbitalDecayBench(props) {
    var React = props.React;
    var h = React.createElement;
    var profileId = props.profileId;
    var isContrast = !!props.isContrast;
    var isDark = !!props.isDark;
    var t = props.t;
    var awardStemXP = props.awardStemXP;
    var addToast = props.addToast;

    var _pArr = React.useState({ sma: 2.0, ecc: 0.15, drag: 20 });
    var params = _pArr[0], setParams = _pArr[1];
    var _selArr = React.useState(-1);
    var selectedOpt = _selArr[0], setSelectedOpt = _selArr[1];
    var _revArr = React.useState(null);
    var revealState = _revArr[0], setRevealState = _revArr[1];

    React.useEffect(function() {
      var onReset = function() {
        setParams({ sma: 2.0, ecc: 0.15, drag: 20 });
        setSelectedOpt(-1);
        setRevealState(null);
      };
      _seResetListeners.push(onReset);
      return function() {
        var idx = _seResetListeners.indexOf(onReset);
        if (idx !== -1) _seResetListeners.splice(idx, 1);
      };
    }, []);

    var res = _seComputeOrbitalDecayEstimate(params);
    var lockStatus = _seGetXpLock(profileId, 'benchB_decay');
    var cardBg = isContrast ? '#000000' : (isDark ? '#0f172a' : '#111827');
    var cardBorder = isContrast ? '2px solid #ffff00' : '1px solid rgba(167,139,250,0.45)';
    var textPrimary = isContrast ? '#ffffff' : '#f8fafc';
    var textMuted = isContrast ? '#ffff00' : '#cbd5e1';

    function getBtnStyle(active) {
      if (isContrast) {
        return active
          ? { backgroundColor: '#000000', color: '#ffff00', border: '2px solid #00ff00', padding: '6px 10px', borderRadius: '8px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }
          : { backgroundColor: '#000000', color: '#ffffff', border: '1px solid #ffff00', padding: '6px 10px', borderRadius: '8px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' };
      }
      return active
        ? { backgroundColor: '#7c3aed', color: '#ffffff', border: '2px solid #c4b5fd', padding: '6px 10px', borderRadius: '8px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }
        : { backgroundColor: '#1e293b', color: '#e2e8f0', border: '1px solid #475569', padding: '6px 10px', borderRadius: '8px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' };
    }

    function submitChallenge() {
      if (selectedOpt < 0) return;
      var alreadyLocked = !!_seGetXpLock(profileId, 'benchB_decay');
      var isCorrect = selectedOpt === _SE_BENCH_B_CHALLENGE.correctIndex;
      if (!alreadyLocked) {
        _seSetXpLock(profileId, 'benchB_decay', isCorrect ? 'correct' : 'wrong');
      }
      var xpAwarded = 0;
      if (!alreadyLocked && isCorrect) {
        xpAwarded = 15;
        if (typeof awardStemXP === 'function') awardStemXP('spaceExplorer', 15);
        if (typeof addToast === 'function') addToast(t('stem.spaceexplorer.bench_b_xp_toast', '+15 XP — Orbital decay analysis mastered!'), 'success');
      }
      setRevealState({ correct: isCorrect, xpAwarded: xpAwarded, alreadyLocked: alreadyLocked });
    }

    return h('section', {
      'data-spaceexplorer-bench': 'orbital-decay',
      'aria-label': t('stem.spaceexplorer.bench_b_aria', 'Orbital decay, eccentricity, and atmospheric drag estimator'),
      style: {
        position: 'relative',
        overflow: 'hidden',
        boxSizing: 'border-box',
        backgroundColor: cardBg,
        color: textPrimary,
        border: cardBorder,
        borderRadius: '12px',
        padding: '14px'
      }
    },
      h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' } },
        h('h3', { style: { margin: 0, fontSize: '13px', fontWeight: 900, color: isContrast ? '#ffff00' : '#c4b5fd' } }, t('stem.spaceexplorer.bench_b_title', '🛰️ Orbital Decay & Drag Estimator Bench')),
        h('span', { style: { fontSize: '0.75rem', fontWeight: 700, color: isContrast ? '#00ff00' : '#e9d5ff' } },
          'Fate: ' + res.fate.toUpperCase() + ' · r_p ' + res.periapsis.toFixed(2) + ' AU')
      ),
      h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '10px' }, role: 'group', 'aria-label': t('stem.spaceexplorer.bench_b_presets_aria', 'Orbital decay presets') },
        _SE_BENCH_B_PRESETS.map(function(pr) {
          var isAct = params.sma === pr.sma && params.ecc === pr.ecc && params.drag === pr.drag;
          return h('button', {
            key: pr.id,
            type: 'button',
            'aria-pressed': isAct ? 'true' : 'false',
            onClick: function() { setParams({ sma: pr.sma, ecc: pr.ecc, drag: pr.drag }); },
            style: getBtnStyle(isAct)
          }, pr.label);
        })
      ),
      h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '8px', marginBottom: '10px' } },
        [
          { k: 'sma', label: 'SMA (AU)', min: 0.4, max: 6.0, step: 0.1 },
          { k: 'ecc', label: 'Eccentricity', min: 0, max: 0.95, step: 0.05 },
          { k: 'drag', label: 'Atm. Drag (%)', min: 0, max: 100, step: 5 }
        ].map(function(sl) {
          return h('div', { key: sl.k },
            h('label', { htmlFor: 'se-bb-' + sl.k, style: { display: 'block', fontSize: '0.75rem', fontWeight: 700, color: textMuted } }, sl.label + ': ' + params[sl.k]),
            h('input', {
              id: 'se-bb-' + sl.k,
              type: 'range',
              min: sl.min,
              max: sl.max,
              step: sl.step,
              value: params[sl.k],
              'aria-label': t('stem.spaceexplorer.bench_b_slider_' + sl.k, sl.label),
              onChange: function(e) {
                var nv = parseFloat(e.target.value);
                setParams(function(prev) { var c = Object.assign({}, prev); c[sl.k] = nv; return c; });
              },
              style: { width: '100%' }
            })
          );
        })
      ),
      h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '10px', fontSize: '0.75rem', color: textMuted, marginBottom: '10px' } },
        h('span', null, 'Period: ' + res.periodYears.toFixed(2) + ' yr'),
        h('span', null, 'Apoapsis: ' + res.apoapsis.toFixed(2) + ' AU'),
        h('span', null, 'Drag Index: ' + res.dragIndex.toFixed(1))
      ),
      h('div', { className: 'sr-only' },
        h('table', null,
          h('caption', null, 'Orbital Decay Telemetry'),
          h('thead', null, h('tr', null, h('th', { scope: 'col' }, 'Parameter'), h('th', { scope: 'col' }, 'Value'))),
          h('tbody', null, res.tableRows.map(function(row) {
            return h('tr', { key: row.metric }, h('td', null, row.metric), h('td', null, row.value));
          }))
        )
      ),
      h('div', { style: { borderTop: '1px solid rgba(148,163,184,0.28)', paddingTop: '8px' } },
        h('p', { style: { fontSize: '12px', fontWeight: 700, margin: '0 0 6px 0', color: textPrimary } }, _SE_BENCH_B_CHALLENGE.prompt),
        h('div', { style: { display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '8px' } },
          _SE_BENCH_B_CHALLENGE.options.map(function(opt, idx) {
            return h('button', {
              key: idx,
              type: 'button',
              'aria-pressed': selectedOpt === idx ? 'true' : 'false',
              onClick: function() { setSelectedOpt(idx); },
              style: Object.assign({ textAlign: 'left', width: '100%' }, getBtnStyle(selectedOpt === idx))
            }, opt);
          })
        ),
        h('div', { style: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' } },
          h('button', {
            type: 'button',
            disabled: selectedOpt < 0,
            'data-spaceexplorer-bench-b-submit': 'true',
            onClick: submitChallenge,
            style: getBtnStyle(selectedOpt >= 0)
          }, t('stem.spaceexplorer.check_answer', 'Check Answer')),
          lockStatus && h('span', { style: { fontSize: '0.75rem', color: textMuted } }, t('stem.spaceexplorer.xp_lock_note', 'First-reveal XP recorded for this profile'))
        ),
        revealState && h('p', { role: 'status', style: { marginTop: '6px', fontSize: '0.75rem', color: revealState.correct ? (isContrast ? '#00ff00' : '#86efac') : (isContrast ? '#ffff00' : '#fca5a5') } },
          (revealState.correct ? 'Correct! ' : 'Not quite. ') + _SE_BENCH_B_CHALLENGE.explanation + (revealState.xpAwarded > 0 ? ' (+15 XP)' : ' (0 XP)')
        )
      )
    );
  }

  // ── Offline Deterministic Mission-Engineering Coach (in 'briefing') ──
  function SpaceExplorerOfflineCoach(props) {
    var React = props.React;
    var h = React.createElement;
    var ctx = props.ctx;
    var destination = props.destination;
    var isContrast = !!props.isContrast;
    var isDark = !!props.isDark;
    var t = props.t;

    var _qArr = React.useState('');
    var question = _qArr[0], setQuestion = _qArr[1];
    var _outArr = React.useState(null);
    var guidance = _outArr[0], setGuidance = _outArr[1];

    React.useEffect(function() {
      var onReset = function() {
        setQuestion('');
        setGuidance(null);
        _seFieldValues.offlineCoachInput = '';
      };
      _seResetListeners.push(onReset);
      return function() {
        var idx = _seResetListeners.indexOf(onReset);
        if (idx !== -1) _seResetListeners.splice(idx, 1);
      };
    }, []);

    var cardBg = isContrast ? '#000000' : (isDark ? '#0f172a' : '#111827');
    var cardBorder = isContrast ? '2px solid #ffff00' : '1px solid rgba(52,211,153,0.45)';
    var textPrimary = isContrast ? '#ffffff' : '#f8fafc';
    var textMuted = isContrast ? '#ffff00' : '#cbd5e1';

    function getBtnStyle(active) {
      if (isContrast) {
        return active
          ? { backgroundColor: '#000000', color: '#ffff00', border: '2px solid #00ff00', padding: '6px 10px', borderRadius: '8px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }
          : { backgroundColor: '#000000', color: '#ffffff', border: '1px solid #ffff00', padding: '6px 10px', borderRadius: '8px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' };
      }
      return active
        ? { backgroundColor: '#047857', color: '#ffffff', border: '2px solid #34d399', padding: '6px 10px', borderRadius: '8px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }
        : { backgroundColor: '#1e293b', color: '#e2e8f0', border: '1px solid #475569', padding: '6px 10px', borderRadius: '8px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' };
    }

    function handleAsk() {
      var screenRes = _seScreenCrisisText(question, ctx);
      if (screenRes.blocked) {
        _seSetLiveField('offlineCoachInput', question);
        setGuidance(null);
        return;
      }
      setGuidance(_seBuildOfflineMissionCoach({ question: question, destination: destination }));
    }

    function handleClear() {
      setQuestion('');
      setGuidance(null);
      _seSetLiveField('offlineCoachInput', '');
    }

    return h('section', {
      'data-spaceexplorer-offline-coach': 'true',
      'aria-label': t('stem.spaceexplorer.offline_coach_aria', 'Offline mission-engineering reasoning coach'),
      style: {
        position: 'relative',
        overflow: 'hidden',
        boxSizing: 'border-box',
        backgroundColor: cardBg,
        color: textPrimary,
        border: cardBorder,
        borderRadius: '12px',
        padding: '14px'
      }
    },
      h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '6px' } },
        h('h3', { style: { margin: 0, fontSize: '13px', fontWeight: 900, color: isContrast ? '#ffff00' : '#6ee7b7' } }, t('stem.spaceexplorer.offline_coach_title', '🧭 Offline Mission-Engineering Coach')),
        h('span', { style: { fontSize: '0.75rem', fontWeight: 700, color: textMuted } }, t('stem.spaceexplorer.offline_badge', '100% Offline Deterministic'))
      ),
      h('p', { style: { fontSize: '12px', color: textMuted, margin: '0 0 8px 0' } }, t('stem.spaceexplorer.offline_coach_desc', 'Ask about O2 margins, delta-v tradeoffs, hull shielding, or crew specialties for this mission.')),
      h('textarea', {
        value: question,
        rows: 2,
        maxLength: 220,
        'data-spaceexplorer-coach-input': 'true',
        'aria-label': t('stem.spaceexplorer.offline_coach_input_aria', 'Mission engineering question for offline coach'),
        placeholder: t('stem.spaceexplorer.offline_coach_placeholder', 'Example: How should I balance O2 life support and shields on this mission?'),
        onChange: function(e) {
          var v = (e.target.value || '').slice(0, 220);
          setQuestion(v);
          _seSetLiveField('offlineCoachInput', v);
        },
        onBlur: function(e) {
          var v = (e.target.value || '').slice(0, 220);
          _seSetLiveField('offlineCoachInput', v);
        },
        style: { width: '100%', boxSizing: 'border-box', borderRadius: '8px', padding: '8px', fontSize: '12px', backgroundColor: isContrast ? '#000000' : '#020617', color: textPrimary, border: isContrast ? '2px solid #ffff00' : '1px solid #475569' }
      }),
      h('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '8px' } },
        h('button', { type: 'button', 'data-spaceexplorer-coach-submit': 'true', onClick: handleAsk, style: getBtnStyle(true) }, t('stem.spaceexplorer.offline_coach_ask', 'Get Engineering Guidance')),
        h('button', { type: 'button', 'data-spaceexplorer-coach-clear': 'true', onClick: handleClear, style: getBtnStyle(false) }, t('stem.spaceexplorer.clear', 'Clear'))
      ),
      guidance && h('div', { style: { marginTop: '10px', padding: '10px', borderRadius: '8px', border: isContrast ? '1px solid #ffff00' : '1px solid rgba(52,211,153,0.35)', backgroundColor: isContrast ? '#000000' : 'rgba(6,78,59,0.25)' } },
        h('strong', { style: { display: 'block', fontSize: '12px', color: isContrast ? '#ffff00' : '#a7f3d0', marginBottom: '4px' } }, guidance.topic),
        h('p', { style: { fontSize: '12px', margin: '0 0 4px 0', color: textPrimary } }, guidance.summary),
        h('p', { style: { fontSize: '0.75rem', margin: '0 0 4px 0', color: textMuted } }, 'Tradeoff: ' + guidance.tradeoff),
        h('p', { style: { fontSize: '0.75rem', margin: 0, color: textMuted } }, 'Next test: ' + guidance.nextExperiment)
      ),
      h('div', { className: 'sr-only' },
        h('table', null,
          h('caption', null, 'Offline Coach Mission Context'),
          h('thead', null, h('tr', null, h('th', { scope: 'col' }, 'Field'), h('th', { scope: 'col' }, 'Detail'))),
          h('tbody', null,
            h('tr', null, h('td', null, 'Destination'), h('td', null, destination ? destination.name : 'Unknown')),
            h('tr', null, h('td', null, 'Gravity'), h('td', null, (destination ? destination.gravity : 0) + ' m/s2')),
            h('tr', null, h('td', null, 'Guidance Topic'), h('td', null, guidance ? guidance.topic : 'Ready'))
          )
        )
      )
    );
  }

  // ═══════════════════════════════════════════════════════════════
  // TOOL REGISTRATION
  // ═══════════════════════════════════════════════════════════════
  var SE_STUDY_CFG = {
    attr: 'data-spaceexplorer-3d', rot: { x: 26, y: -22 }, fov: 32, fitSlack: 1.18,
    lights: function(T, sc) { window.StemLab.studyLights(T, sc, 0.85); },
    build: function(T, S, m) {
      var hc = !!m.hc;
      var shade = window.StemLab.studyBackdrop(T, S, hc ? 0 : 0x050814, hc ? 0 : 0x1e1b4b);
      shade(0, -0.55, 0, 5.2, 3.6, 0.5);
      // Subtle ecliptic plane reference grid ring
      var eGrid = new T.Mesh(new T.RingGeometry(0.15, 2.75, 48), new T.MeshStandardMaterial({ color: hc ? 0x222200 : 0x1e293b, transparent: true, opacity: hc ? 0.35 : 0.25, side: T.DoubleSide }));
      eGrid.rotation.x = Math.PI / 2; eGrid.position.y = -0.02; S.model.add(eGrid);
      // Outcome palette
      var stateHex = hc ? (m.state === 'crash' ? 0xff4dff : m.state === 'escape' ? 0x00ffff : m.state === 'decay' ? 0xffff00 : 0x00ff00)
        : (m.state === 'crash' ? 0xf87171 : m.state === 'escape' ? 0x38bdf8 : m.state === 'decay' ? 0xfbbf24 : 0x4ade80);
      // Central body (star/planet) at focus of ellipse
      var a = Math.max(0.75, Math.min(2.15, 0.45 + m.sma * 0.2));
      var ecc = Math.max(0, Math.min(0.92, m.ecc));
      var b = Math.max(0.32, a * Math.sqrt(Math.max(0.05, 1 - ecc * ecc)));
      var c = a * ecc;
      var starR = 0.24;
      var starX = -c * 0.65;
      var star = new T.Mesh(new T.SphereGeometry(starR, 24, 18), new T.MeshStandardMaterial({ color: hc ? 0xffff00 : 0xfde047, emissive: hc ? 0x666600 : 0xf59e0b, emissiveIntensity: 0.72, roughness: 0.25 }));
      star.position.set(starX, 0, 0); S.model.add(star);
      // Translucent atmospheric drag shell scaled by drag%
      var dragR = starR + 0.08 + (m.drag / 100) * 0.56;
      var dragShell = new T.Mesh(new T.SphereGeometry(dragR, 20, 14), new T.MeshStandardMaterial({ color: hc ? 0x00ffff : 0xf97316, transparent: true, opacity: hc ? 0.22 : (0.1 + m.drag / 400), roughness: 0.5 }));
      dragShell.position.set(starX, 0, 0); S.model.add(dragShell);
      // Tilted 3D Keplerian orbit tube
      var ellCX = starX + c;
      var tilt = 0.14;
      var orbitPts = [];
      for (var k = 0; k <= 48; k++) {
        var th = (k / 48) * Math.PI * 2;
        var ox = ellCX + a * Math.cos(th);
        var oz = b * Math.sin(th);
        var oy = oz * Math.sin(tilt);
        orbitPts.push(new T.Vector3(ox, oy, oz * Math.cos(tilt)));
      }
      if (T.TubeGeometry && T.CatmullRomCurve3) {
        S.model.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(orbitPts, true), 56, 0.036, 8, true), new T.MeshStandardMaterial({ color: stateHex, emissive: stateHex, emissiveIntensity: 0.55, roughness: 0.25 })));
      }
      // Periapsis (-X edge) & Apoapsis (+X edge) markers + spacecraft beacon
      var pPos = [ellCX - a, 0, 0], aPos = [ellCX + a, 0, 0];
      var peri = new T.Mesh(new T.OctahedronGeometry(0.11, 0), new T.MeshStandardMaterial({ color: hc ? 0xff4dff : 0xfb7185, emissive: hc ? 0x660066 : 0xe11d48, emissiveIntensity: 0.6 }));
      peri.position.set(pPos[0], pPos[1], pPos[2]); S.model.add(peri);
      var apo = new T.Mesh(new T.OctahedronGeometry(0.11, 0), new T.MeshStandardMaterial({ color: hc ? 0x00ffff : 0x38bdf8, emissive: hc ? 0x005555 : 0x0284c7, emissiveIntensity: 0.6 }));
      apo.position.set(aPos[0], aPos[1], aPos[2]); S.model.add(apo);
      var craftPt = orbitPts[10];
      var craft = new T.Mesh(new T.ConeGeometry(0.09, 0.24, 10), new T.MeshStandardMaterial({ color: 0xf8fafc, emissive: stateHex, emissiveIntensity: 0.5 }));
      craft.position.set(craftPt.x, craftPt.y + 0.04, craftPt.z); craft.rotation.z = -Math.PI / 2; S.model.add(craft);
      var mkLbl = window.StemLab.makeStudyLabel;
      if (mkLbl) {
        var lp = mkLbl(T, 'Peri: ' + m.periTxt, { pos: [pPos[0], 0.44, 0.22], color: '#fecdd3', border: hc ? '#ff4dff' : '#fb7185', height: 0.2, hc: hc });
        var la = mkLbl(T, 'Apo: ' + m.apoTxt, { pos: [aPos[0], 0.44, 0.22], color: '#bae6fd', border: hc ? '#00ffff' : '#38bdf8', height: 0.2, hc: hc });
        var le = mkLbl(T, 'e = ' + m.ecc.toFixed(2), { pos: [ellCX, 0.72, -b * 0.65], color: '#f8fafc', border: '#' + stateHex.toString(16).padStart(6, '0'), height: 0.22, hc: hc });
        if (lp) S.model.add(lp); if (la) S.model.add(la); if (le) S.model.add(le);
      }
      var maxR = Math.max(2.2, Math.abs(ellCX) + a + 0.45);
      S.target.set(ellCX * 0.35, 0.05, 0);
      S.fitPts = [new T.Vector3(-maxR * 0.75, -0.5, -b - 0.5), new T.Vector3(maxR, -0.5, b + 0.5), new T.Vector3(-maxR * 0.6, 0.95, b + 0.4), new T.Vector3(maxR, 0.95, -b - 0.4)];
    }
  };
  function _seEscHtml(v) {
    return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function _SpaceExplorerPrintSheetBtn(p) {
    var R = p.React;
    var st = R.useState(false);
    var mounted = st[0];
    var setMounted = st[1];
    R.useEffect(function () { setMounted(true); }, []);
    if (!mounted) return null;
    return R.createElement('button', {
      type: 'button',
      'data-print-sheet': '1',
      'data-spaceexplorer-export': 'sheet',
      onClick: p.onExport,
      'aria-label': p.ariaLabel,
      title: p.ariaLabel,
      className: 'rounded-xl border border-purple-300/60 bg-purple-950/80 px-3 py-2 text-xs font-bold text-purple-100 hover:bg-purple-900 transition-colors motion-reduce:transition-none',
      style: { minHeight: 44 }
    }, p.label);
  }

  // An illustrative globe, separate from the in-flight canvas and its animation loop.
  function SeWorldPortrait(props) {
    var h = props.React.createElement, world = props.world, id = world.id;
    var prefix = 'se-view-' + (props.React.useId ? props.React.useId().replace(/:/g, '') : id);
    var ink = {
      mars: ['#ffcf92', '#ef7447', '#a83323'], moon_base: ['#f9f6eb', '#b0bbd1', '#626883'],
      europa: ['#fff6cb', '#96d7eb', '#5a7da9'], enceladus: ['#f4fdff', '#b7e8fb', '#4486c2'],
      titan: ['#fff4b1', '#eaab3a', '#976720'], io: ['#fff7a3', '#edbb52', '#ac4431'],
      venus_cloud: ['#fff6ca', '#e9a864', '#ae6242'], asteroid: ['#fce4bf', '#9c8c83', '#625550'],
      proxima: ['#fbc7f8', '#ae6eda', '#663783']
    }[id];
    var rock = id === 'asteroid', ice = id === 'europa' || id === 'enceladus';
    var haze = id === 'titan' || id === 'venus_cloud' || id === 'proxima';
    var body = rock ? 'M96 73 L150 35 216 27 289 64 310 120 290 189 246 231 178 236 105 213 69 150 72 102Z' : 'M76 135a114 114 0 1 0 228 0a114 114 0 1 0 -228 0';
    function paint(key) { return 'url(#' + prefix + key + ')'; }
    function stops(colors) {
      return colors.map(function(s, i) { return h('stop', { key: i, offset: s[0], stopColor: s[1], stopOpacity: s[2] }); });
    }
    return h('svg', { viewBox: '0 0 380 270', 'aria-hidden': 'true', focusable: 'false' },
      h('defs', null,
        h('clipPath', { id: prefix + 'body' }, h('path', { d: body })),
        h('radialGradient', { id: prefix + 'lit', cx: '.28', cy: '.24', r: '.76' }, stops([[0, ink[0]], [.53, ink[1]], [1, ink[2]]])),
        h('radialGradient', { id: prefix + 'night', cx: '.2', cy: '.28', r: '.82' }, stops([[.2, '#050d22', 0], [.57, '#050d22', .08], [.78, '#050d22', .68], [1, '#040b1a', .96]])),
        h('radialGradient', { id: prefix + 'halo' }, stops([[.49, ink[1], .65], [.78, ink[1], .14], [1, ink[1], 0]])),
        h('pattern', { id: prefix + 'stars', width: 137, height: 97, patternUnits: 'userSpaceOnUse' },
          h('path', { fill: 'none', stroke: '#e4f4ff', strokeWidth: 1.3, strokeLinecap: 'round', d: 'M13 60h.1 M60 28h.1 M32 81h.1 M78 90h.1 M128 3h.1 M102 41h.1 M9 12h.1 M95 58h.1 M120 72h.1' }),
          h('circle', { cx: 48, cy: 43, r: 1.2, fill: '#b6d5ff' }))
      ),
      h('rect', { width: 380, height: 270, fill: paint('stars'), opacity: .72 }),
      h('circle', { cx: 190, cy: 135, r: 160, fill: paint('halo') }),
      h('path', { d: 'M27 203 C-10 160 334 -7 360 65', fill: 'none', stroke: '#8ab7df', strokeDasharray: '3 6' }),
      h('g', { clipPath: paint('body') },
        h('rect', { width: 380, height: 270, fill: paint('lit') }),
        haze ? h('g', { transform: 'rotate(-18 190 135)' },
          [44, 81, 98, 135, 180, 211, 228].map(function(y, i) {
            return h('path', { key: i, d: 'M30 ' + y + 'q73 -21 140 -5t171 -9q-88 35 -184 18t-127 0Z', fill: i % 2 ? ink[2] : ink[0], opacity: .48 });
          })
        ) : h('g', null,
          h('path', { d: 'M64 72Q88 100 119 93L139 87 161 98 185 87 194 62 238 57 261 77 226 96 197 100 180 123 142 132 129 121 95 126 61 102Z M120 194L137 155 176 165 207 143 249 155 276 138 317 159 285 238 210 226 178 201Z M82 142L115 152 113 174 89 180Z', fill: ink[2], opacity: id === 'moon_base' ? .44 : .31 }),
          Array.from({ length: ice ? 8 : 36 }, function(_, i) {
            var x = 190 + Math.cos(i * 2.4) * Math.sqrt(i + 1) * 18;
            var y = 135 + Math.sin(i * 2.4) * Math.sqrt(i + 1) * 18;
            var r = (i * 17 % 11 + 3) * (id === 'mars' || ice ? .36 : .86);
            return h('g', { key: i, transform: 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + (1 - Math.abs(x - 190) / 190).toFixed(2) + ' 1)' },
              h('circle', { r: r, cy: 1.25, fill: ink[0], opacity: .45 }),
              h('circle', { r: r, fill: ink[2], opacity: .62 }),
              h('circle', { r: r * .82, cx: r * .14, cy: r * .18, fill: id === 'io' ? '#842f12' : ink[1], opacity: .85 }));
          }),
          id === 'mars' && h('path', { d: 'M113 113l29 16 28 -2 19 12 41 -5 -39 11 -25 -10 -24 2Z M106 43l29 11 49 -10 16 -12 37 -4 -58 -17Z', fill: '#ffe2b2', opacity: .8 }),
          id === 'mars' && h('path', { d: 'M113 113l29 16 28 -2 19 12 41 -5 -40 9 -22 -12 -25 3Z', fill: '#822e26' }),
          ice && h('path', { d: 'M100 49Q210 70 251 243M59 170L109 135 147 130 193 85 299 69M78 220Q169 193 300 195M95 72L122 119 112 157 136 240M144 9Q179 158 310 170', stroke: id === 'europa' ? '#a8523d' : '#387c9e', strokeWidth: 2, opacity: .62, fill: 'none' })
        ),
        h('path', { d: body, fill: paint('night') })
      ),
      h('path', { d: body, stroke: ink[0], strokeWidth: 1.2, opacity: .5, fill: 'none' }),
      h('path', { d: 'M27 203 C58 271 388 118 360 65', fill: 'none', stroke: '#b5edff', strokeWidth: 1.25, strokeDasharray: '4 5' }),
      h('g', { transform: 'translate(308 136) rotate(-42)', stroke: '#07182d', strokeWidth: 1.2 },
        h('path', { d: 'M-19 -9h37v6h-37z', fill: '#678ee6' }),
        h('path', { d: 'M-8 -7L12 -7 22 0 12 7 -8 7 -15 14 -18 14 -14 0 -18 -14 -15 -14Z', fill: '#edf7ff' }),
        h('path', { d: 'M-15 -3l-17 3 17 3', fill: '#ffb04a' }),
        h('circle', { cx: 9, cy: 0, r: 3.7, fill: '#1a7e9c' }))
    );
  }
  function SeGravityDrop(props) {
    var h = props.React.createElement, t = props.t, world = props.world;
    var choice = props.React.useState(null), guess = choice[0];
    var comparison = props.React.useState('earth'), height = props.React.useState(5);
    var frame = props.React.useState(null), replay = props.React.useState(0);
    var halfGuess = props.React.useState(null);
    var worlds = [{ id: 'earth', name: t('stem.spaceexplorer.drop_earth', 'Earth'), gravity: 9.81 }]
      .concat(DESTINATIONS.filter(function(dest) { return dest.id !== world.id; }));
    var reference = worlds.find(function(dest) { return dest.id === comparison[0]; }) || worlds[0];
    var first = world.gravity > reference.gravity ? world : reference;
    var times = [Math.sqrt(2 * height[0] / reference.gravity), Math.sqrt(2 * height[0] / world.gravity)];
    // s = gt²/2 from rest. Scale both clocks equally for low-gravity destinations.
    var scale = Math.min(1, 3.6 / Math.max(times[0], times[1]));
    var end = Math.max(times[0], times[1]), landing = Math.min(times[0], times[1]);
    var inspecting = guess && frame[0] !== null, elapsed = inspecting ? frame[0] : 0;
    // The time steps belong to one fall. The other rock stays on the same clock.
    var steps = props.React.useState(null), focus = steps[0];
    var interval = focus == null ? 0 : times[focus] / 4;
    // Compare against the actual stop times. Dividing back by interval can
    // turn an exact third stop into e.g. 3.0000000000000004 on Mars.
    var section = 0;
    if (interval && elapsed > 0 && elapsed <= times[focus])
      section = elapsed <= interval ? 1 : elapsed <= 2 * interval ? 2 : elapsed <= 3 * interval ? 3 : 4;
    function jump(i, n) {
      steps[1](i);
      frame[1](times[i] * n / 4);
    }
    function stepGuides() {
      if (focus == null) return null;
      var dx = 276 * interval / end;
      var ink = focus ? '#ffbf8e' : '#75f2d6';
      return h('g', { className: 'se-guides', fill: ink },
        section > 0 && h('rect', { x: 38 + (section - 1) * dx, y: 13, width: dx, height: 84, fillOpacity: .19,
          stroke: ink, strokeDasharray: '2 2', 'data-se-band': section }),
        [1, 2, 3].map(function(n) {
          var cx = 38 + n * dx;
          return h('path', { key: n, d: 'M' + cx + ' 97V' + (13 + 84 * n * n / 16), stroke: ink,
            strokeWidth: 1.4, strokeDasharray: '2 3', fill: 'none' });
        }));
    }
    function distanceSteps() {
      var open = focus != null;
      var subject = focus === 0 ? reference : world, firstIndex = first === reference ? 0 : 1;
      function stepInfo(n) {
        return t('stem.spaceexplorer.steps_span', 'Step {n} · {a}–{b} s').replace('{n}', n)
          .replace('{a}', ((n - 1) * interval).toFixed(2)).replace('{b}', (n * interval).toFixed(2));
      }
      return h('section', { className: 'se-steps' },
        h('style', null,
          '.se-drop .se-steps{scroll-margin-block:10px;font-variant-numeric:tabular-nums}.se-drop .se-steps [aria-expanded=false]{margin-top:10px}.se-drop .se-steps button{padding:6px;min-width:0;overflow-wrap:anywhere;font-size:.88rem}' +
          '.se-steps>button{width:100%}.se-steps .se-where{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}.se-drop .se-where button{flex:1 1 100px}' +
          '.se-steps .se-paces{container:sePaces / inline-size;display:grid;grid-template-columns:minmax(0,1fr);gap:4px;margin:6px 0}.se-drop .se-paces button{display:grid;grid-template-columns:1.6em minmax(0,1fr) 6.7em;align-items:center;gap:5px;line-height:1.35}' +
          '.se-steps .se-paces small{font:inherit;text-align:end}.se-paces i{display:grid;grid-template-columns:repeat(7,1fr);gap:2px}.se-paces i span{height:13px;border-radius:2px;background:var(--pace)}' +
          '@container sePaces (max-width:14rem){.se-drop .se-paces button{grid-template-columns:1.6em minmax(0,1fr)}.se-paces i{grid-area:2 / 1 / 3 / -1}.se-paces small{grid-area:1 / 2}}' +
          '.se-drop .se-paces button[aria-pressed=true]{background:#243856;box-shadow:inset 0 0 0 1.5px var(--pace)}.se-paces [aria-pressed=true] b:before{content:"▸"}.se-steps .se-insight{color:#bfdbfe}' +
          '.se-drop .se-steps p{font-size:.85rem;line-height:1.45}.se-steps [role=status]{color:#eff7ff}.se-steps [role=status] strong{display:block}' +
          '@media(forced-colors:active){.se-drop .se-steps .se-paces i span{forced-color-adjust:none;background:ButtonText!important}.se-steps .se-paces [aria-pressed=true] i span{background:HighlightText!important}.se-guides [data-se-band]{fill:Highlight;stroke:Highlight}}'),
        h('button', { type: 'button', 'data-se-steps': true, 'aria-expanded': open, style: { scrollMarginBlock: '8px' },
          onClick: function(ev) {
            if (open) { steps[1](null); frame[1](landing / 2); } else jump(firstIndex, 2);
            var button = ev && ev.currentTarget;
            var panel = button && button.closest('.se-half');
            if (panel && panel.scrollIntoView) requestAnimationFrame(function() {
              if (!panel.isConnected) return;
              var nearest = { block: 'nearest', inline: 'nearest', behavior: 'instant' };
              panel.scrollIntoView(nearest);
              // On short screens the whole panel may not fit above the fold.
              if (button.matches(':focus-visible')) button.scrollIntoView(nearest);
            });
          } },
          open ? t('stem.spaceexplorer.steps_hide', 'Back to the halfway question') : t('stem.spaceexplorer.steps_open', 'Compare four equal time steps')),
        open && h('div', { style: { '--pace': focus ? '#ffbf8e' : '#75f2d6' } },
          h('div', { className: 'se-where', role: 'group', 'aria-label': t('stem.spaceexplorer.steps_world', 'Which fall should we divide into four?') },
            [reference, world].map(function(dest, i) {
              return h('button', { type: 'button', key: dest.id, 'data-se-pace': dest.id, 'aria-pressed': focus === i,
                onClick: function() { jump(i, section || 2); } }, dest.name);
            })),
          h('p', null, t('stem.spaceexplorer.steps_pitch', 'Each step lasts about {s} s. Pick one to pause both rocks at its end.').replace('{s}', interval.toFixed(2))),
          h('strong', null, t('stem.spaceexplorer.steps_distance', 'Distance in each step')),
          h('div', { className: 'se-paces', dir: 'ltr' }, [1, 2, 3, 4].map(function(n) {
            // With a zero initial speed each quarter adds 1, 3, 5, then 7 sixteenths of the height.
            var pieces = 2 * n - 1, distance = (height[0] * pieces / 16) + ' m';
            return h('button', { type: 'button', key: n, 'data-se-step': n, 'aria-pressed': n === section,
              'aria-label': stepInfo(n) + ' · ' + distance, onClick: function() { jump(focus, n); } },
              h('b', null, n), h('i', { 'aria-hidden': 'true' }, Array.from({ length: pieces }, function(_, k) { return h('span', { key: k }); })),
              h('small', null, distance));
          })),
          h('p', { className: 'se-insight' }, t('stem.spaceexplorer.steps_note', 'In the same time, the rock travels 7 times as far in step 4 as in step 1.')),
          h('p', { role: 'status', 'aria-atomic': 'true' }, section > 0 && h('strong', null, subject.name + ' · ' + stepInfo(section)),
            section > 0 ? t('stem.spaceexplorer.steps_speed', 'Gravity speeds the rock up from {a} to {b} m/s in this step.')
              .replace('{a}', (subject.gravity * (section - 1) * interval).toFixed(2)).replace('{b}', (subject.gravity * section * interval).toFixed(2))
              : elapsed > 0 ? t('stem.spaceexplorer.steps_done', '{name} has landed. Select a step to look back.').replace('{name}', subject.name)
              : t('stem.spaceexplorer.steps_rest', 'Both rocks start at rest.'))));
    }
    function reset() { choice[1](null); frame[1](null); halfGuess[1](null); steps[1](null); }
    function seek(tick) {
      var stop = Math.round(100 * landing / end);
      frame[1](tick === stop && stop < 100 ? landing : end * (tick / 100));
    }
    function above(i, at) {
      // Each rock stays on the surface after its own impact.
      var time = at == null ? elapsed : at;
      return time >= times[i] ? 0 : height[0] * (1 - Math.pow(time / times[i], 2));
    }
    function reading(i) {
      return above(i) === 0 ? t('stem.spaceexplorer.drop_ground', 'Landed')
        : t('stem.spaceexplorer.drop_above', '{m} m above ground').replace('{m}', above(i) < 0.005 ? '<0.01' : above(i).toFixed(2));
    }
    function lane(dest, i) {
      return h('div', null, dest.name, h('small', null, dest.gravity + ' m/s²'),
        h('div', { key: replay[0], className: 'se-shaft' + (inspecting ? ' se-still' : guess ? ' se-landed' : ''), 'aria-hidden': 'true',
          style: { '--se-fall': (times[i] * scale).toFixed(3) + 's', '--se-distance': (60 * (1 - above(i) / height[0])).toFixed(3) + 'px' } }, h('i')),
        inspecting ? h('span', { 'data-grounded': above(i) === 0 }, reading(i)) : guess ? times[i].toFixed(2) + ' s' : height[0] + ' m');
    }
    // Quadratic Bézier control at half the flight time gives exactly y = gt²/2.
    // Both curves share real seconds, even when the automatic replay is sped up.
    function chart() {
      var x = 38 + 276 * elapsed / end;
      function pointAt(ev) {
        var rect = ev.currentTarget.getBoundingClientRect();
        if (rect.width > 0) seek(Math.round(100 * Math.max(0, Math.min(1, ((ev.clientX - rect.left) * 328 / rect.width - 38) / 276))));
      }
      return h('div', { className: 'se-chart' },
        h('div', { className: 'se-plot-key' }, h('span', null, reference.name), h('span', null, world.name)),
        h('svg', { viewBox: '0 0 328 124', className: 'se-plot', focusable: 'false', 'aria-hidden': 'true',
          onPointerDown: function(ev) {
            if (ev.button !== 0) return;
            if (ev.currentTarget.setPointerCapture) ev.currentTarget.setPointerCapture(ev.pointerId);
            pointAt(ev);
          },
          onPointerMove: function(ev) {
            if (ev.currentTarget.hasPointerCapture && ev.currentTarget.hasPointerCapture(ev.pointerId)) pointAt(ev);
          } },
          h('path', { d: 'M38 13H314 M38 55H314 M38 97H314 M176 13V97', stroke: '#49607b', strokeDasharray: '3 3' }),
          h('text', { x: 33, y: 17, textAnchor: 'end' }, height[0] + ' m'),
          h('text', { x: 33, y: 101, textAnchor: 'end' }, '0 m'),
          h('text', { x: 38, y: 117 }, '0 s'),
          h('text', { x: 176, y: 117, textAnchor: 'middle' }, (end / 2).toFixed(2) + ' s'),
          h('text', { x: 314, y: 117, textAnchor: 'end' }, end.toFixed(2) + ' s'),
          stepGuides(),
          times.map(function(time, i) {
            var width = 276 * time / end;
            return h('path', { key: i, d: 'M38 13Q' + (38 + width / 2) + ' 13 ' + (38 + width) + ' 97H314',
              fill: 'none', stroke: i ? '#ffae70' : '#5eead4', strokeWidth: 2.6, strokeDasharray: i ? '6 4' : undefined });
          }),
          h('path', { 'data-now': true, d: 'M' + x + ' 6V101', stroke: '#edf5ff', strokeWidth: 1.5 }),
          h('circle', { 'data-rock': reference.id, cx: x, cy: 97 - 84 * above(0) / height[0], r: 6, fill: '#5eead4', stroke: '#fff' }),
          h('path', { 'data-rock': world.id, d: 'M0 -5L5 0 0 5 -5 0Z', transform: 'translate(' + x + ' ' + (97 - 84 * above(1) / height[0]) + ')', fill: '#ffae70', stroke: '#080f20' })),
        h('label', { className: 'se-time' },
          h('span', null, t('stem.spaceexplorer.drop_time', 'Time since release'), h('b', null, elapsed.toFixed(2) + ' / ' + end.toFixed(2) + ' s')),
          h('input', { type: 'range', dir: 'ltr', min: 0, max: 100, value: Math.round(100 * elapsed / end),
            'aria-label': t('stem.spaceexplorer.drop_time', 'Time since release'),
            'aria-valuetext': elapsed.toFixed(2) + ' s. ' + reference.name + ' ' + reading(0) + '. ' + world.name + ' ' + reading(1),
            onChange: function(e) { seek(Number(e.target.value)); } })));
    }
    function comparisonNote() {
      var slow = first === world ? 0 : 1;
      var name = slow === 0 ? reference.name : world.name;
      if (elapsed === 0) return t('stem.spaceexplorer.frame_start', 'Both rocks start at rest, {h} m above the ground.').replace('{h}', height[0]);
      if (elapsed >= end) return t('stem.spaceexplorer.frame_end', 'Both rocks have landed. The rock on {world} landed {s} s earlier.')
        .replace('{world}', first.name).replace('{s}', end - landing < 0.005 ? '<0.01' : (end - landing).toFixed(2));
      if (elapsed === landing) return t('stem.spaceexplorer.drop_freeze_note', 'When the first rock lands, {world} still has {m} m to go. Move the time slider to compare.')
        .replace('{world}', name).replace('{m}', above(slow).toFixed(2));
      var gap = above(slow) - above(1 - slow);
      return t('stem.spaceexplorer.frame_gap', 'At {s} s, the rock on {world} is {m} m higher.')
        .replace('{s}', elapsed.toFixed(2)).replace('{world}', name).replace('{m}', gap < 0.005 ? '<0.01' : gap.toFixed(2));
    }
    function halfway() {
      var tried = halfGuess[0] !== null;
      var question = t('stem.spaceexplorer.half_question', 'Halfway through the fall on {world}, how much of the distance has the rock traveled?').replace('{world}', first.name);
      return h('div', { className: 'se-half', role: 'group',
        'aria-label': focus == null ? question : t('stem.spaceexplorer.steps_distance', 'Distance in each step') },
        focus == null && h('strong', null, question),
        focus == null && h('div', null, [25, 50, 75].map(function(n) {
          return h('button', { key: n, 'data-se-half': n, type: 'button', 'aria-pressed': halfGuess[0] === n,
            'data-quarter': tried && n === 25 || undefined,
            onClick: function() { halfGuess[1](n); frame[1](landing / 2); } }, n + '%');
        })),
        focus == null && h('div', { role: 'status', 'aria-atomic': 'true' }, tried && h('p', null,
          h('strong', null, halfGuess[0] === 25 ? t('stem.spaceexplorer.half_yes', 'Exactly!') : t('stem.spaceexplorer.half_check', 'Look at the curve.')), ' ',
          t('stem.spaceexplorer.half_result', 'At {s} s it has fallen {m} m out of {h} m. Distance grows with time squared, so half the time gives 25% of the distance.')
            .replace('{s}', (landing / 2).toFixed(2)).replace('{m}', height[0] / 4).replace('{h}', height[0]))),
        tried && distanceSteps());
    }
    return h('section', { className: 'se-drop' + (inspecting ? ' se-inspecting' : ''), 'data-spaceexplorer-drop': world.id },
      h('div', null,
        h('h3', null, t('stem.spaceexplorer.drop_title', 'Which rock lands first?')),
        h('p', null, t('stem.spaceexplorer.drop_prompt', 'Drop both rocks from {height} m with no air resistance. Pick a world to test your prediction.').replace('{height}', height[0])),
        h('div', { className: 'se-setup' },
          h('label', null, t('stem.spaceexplorer.drop_compare', 'Compare with'),
            h('select', { value: reference.id, 'aria-label': t('stem.spaceexplorer.drop_compare', 'Compare with'),
              onChange: function(ev) { reset(); comparison[1](ev.target.value); } },
              worlds.map(function(dest) { return h('option', { key: dest.id, value: dest.id }, dest.name); }))),
          h('label', null, t('stem.spaceexplorer.drop_height', 'Drop height'),
            h('select', { value: height[0], 'aria-label': t('stem.spaceexplorer.drop_height', 'Drop height'),
              onChange: function(ev) { reset(); height[1](Number(ev.target.value)); } },
              [1, 5, 10, 20].map(function(m) { return h('option', { key: m, value: m }, m + ' m'); })))),
        h('div', { className: 'se-drop-options' },
          [reference, world].map(function(dest) {
            return h('button', { type: 'button', key: dest.id, 'aria-pressed': dest.id === guess, 'aria-disabled': !!guess,
              'aria-label': t('stem.spaceexplorer.drop_predict', 'Predict {world} lands first').replace('{world}', dest.name),
              onClick: function() { if (!guess) choice[1](dest.id); } }, dest.name);
          }),
          guess && h('button', { type: 'button', onClick: function(ev) { ev.currentTarget.parentNode.firstElementChild.focus(); reset(); } }, t('stem.spaceexplorer.drop_reset', 'Reset drop'))
        ),
        h('div', { role: 'status', 'aria-atomic': 'true' }, guess && h('p', { className: 'se-result' },
          h('strong', null, (guess === first.id ? t('stem.spaceexplorer.drop_match', 'You predicted it!') : t('stem.spaceexplorer.drop_check', 'Check the times.')) + ' '),
          t('stem.spaceexplorer.drop_result', 'The rock on {world} lands first because gravity is stronger there.').replace('{world}', first.name) + ' ',
          reference.name + ' ' + times[0].toFixed(2) + ' s · ' + world.name + ' ' + times[1].toFixed(2) + ' s.',
          scale < 1 && !inspecting && h('span', { className: 'se-sped' }, ' ' + t('stem.spaceexplorer.drop_fast', 'Animation sped up equally for both rocks.'))))
      ),
      h('div', { className: 'se-rewind' },
        h('div', { className: 'se-drop-towers' }, lane(reference, 0), lane(world, 1)),
        guess && h('div', { className: 'se-rewind-actions' },
          h('button', { type: 'button', 'data-se-first': true, onClick: function() { frame[1](landing); } },
            t('stem.spaceexplorer.drop_first', 'Freeze at first landing')),
          h('button', { type: 'button', className: inspecting ? '' : 'se-replay',
            onClick: function(ev) {
              if (inspecting) ev.currentTarget.previousElementSibling.focus();
              steps[1](null); frame[1](null); replay[1](function(n) { return n + 1; });
            } }, inspecting ? t('stem.spaceexplorer.drop_exit', 'Back to drop') : t('stem.spaceexplorer.drop_replay', 'Replay'))),
        inspecting && chart(),
        h('div', { role: 'status', 'aria-atomic': 'true', 'aria-live': elapsed === landing ? 'polite' : 'off' },
          inspecting && h('p', { className: 'se-frame-note' }, comparisonNote()))),
      inspecting && halfway()
    );
  }

  function SeFlightMap(props) {
    var React = props.React, h = React.createElement, t = props.t;
    var selection = React.useState('mars');
    var sorted = DESTINATIONS.slice().sort(function(a, b) { return a.unlockAt - b.unlockAt; });
    var open = sorted.filter(function(dest) { return dest.unlockAt <= props.completed; });
    var locked = sorted.slice(open.length);
    var world = sorted.find(function(dest) { return dest.id === selection[0]; }) || open[0];
    var available = world.unlockAt <= props.completed;
    var stats = props.stats[world.id] || {};
    var turns = Math.max(8, 5 + world.difficulty * 3);
    function metric(label, value) {
      return h('div', null, h('dt', { className: 'se-stat' }, label), h('dd', null, value));
    }
    return h('section', { className: 'se-atlas se-orbit-map', 'aria-label': t('stem.spaceexplorer.telemetry_chart_title', 'Solar System & Deep Space Flight Map') },
      h('div', { className: 'se-atlas-head' },
        h('h3', null, t('stem.spaceexplorer.choose_destination', 'Choose a destination')),
        h('span', null, open.length + '/' + sorted.length + ' ' + t('stem.spaceexplorer.unlocked_label', 'unlocked'))
      ),
      h('div', { className: 'se-destination-grid', role: 'group', 'aria-label': t('stem.spaceexplorer.available_mission_destinations', 'Available mission destinations') },
        open.map(function(dest) {
          var won = props.stats[dest.id] && props.stats[dest.id].wins > 0;
          return h('button', { key: dest.id, type: 'button', className: 'se-world', 'aria-pressed': dest === world,
            onClick: function() { selection[1](dest.id); } },
            h('i', { 'aria-hidden': 'true', style: { backgroundColor: dest.color } }), dest.name,
            won && h('span', { role: 'img', 'aria-label': t('stem.spaceexplorer.charted_label', 'charted') }, '✓'));
        }),
        locked.length > 0 && h('select', { value: available ? '' : world.id, className: available ? '' : 'se-browsing',
          'aria-label': t('stem.spaceexplorer.preview_locked', 'Preview locked worlds'),
          onChange: function(e) { if (e.target.value) selection[1](e.target.value); } },
          h('option', { value: '', disabled: true }, t('stem.spaceexplorer.preview_locked', 'Preview locked worlds') + ' (' + locked.length + ')'),
          locked.map(function(dest) { return h('option', { key: dest.id, value: dest.id }, dest.name); }))
      ),
      h('div', { className: 'se-viewport' },
        h('figure', { 'aria-hidden': 'true' }, h(SeWorldPortrait, { React: React, world: world })),
        h('div', { className: available ? 'se-itinerary se-ready' : 'se-itinerary' },
          h('span', { className: 'se-tag' }, (world.difficulty === 1 ? t('stem.spaceexplorer.recommended', 'Recommended') :
            t('stem.spaceexplorer.flight_level', 'Difficulty {n}/5').replace('{n}', world.difficulty)) + ' · ' +
            t('stem.spaceexplorer.flight_turns', '{n} turns').replace('{n}', turns)),
          h('h4', { 'aria-live': 'polite', 'aria-atomic': 'true' }, world.name),
          h('p', null, t('stem.spaceexplorer.' + world.id + '_desc', world.desc)),
          h('dl', null,
            metric(t('stem.spaceexplorer.flight_gravity', 'Model gravity'), world.gravity + ' m/s²'),
            metric(t('stem.spaceexplorer.flight_transit', 'Travel estimate'), t('stem.spaceexplorer.flight_days', '{n} days').replace('{n}', world.travelDays)),
            metric(t('stem.spaceexplorer.flight_risk', 'Watch for'), world.hazards[0])
          ),
          available ? h('button', { type: 'button', className: 'se-launch', onClick: function() { props.start(world); },
            'aria-label': t('stem.spaceexplorer.start_named', 'Start mission to {world}').replace('{world}', world.name) }, t('stem.spaceexplorer.start_mission', 'Start mission →')) :
            h('p', { className: 'se-locked', role: 'status' }, world.unlockAt - props.completed === 1 ?
              t('stem.spaceexplorer.flight_one', 'Complete one more mission to unlock this world.') :
              t('stem.spaceexplorer.flight_more', 'Complete {n} more missions to unlock this world.').replace('{n}', world.unlockAt - props.completed)),
          available && (stats.wins > 0 || stats.bestPct > 0 || stats.totalScience > 0) && h('p', { className: 'se-stat' },
            t('stem.spaceexplorer.flight_record', '{wins} wins · Best {best}% · {science} science')
              .replace('{wins}', Number(stats.wins) || 0).replace('{best}', Number(stats.bestPct) || 0).replace('{science}', Number(stats.totalScience) || 0))
        )
      ),
      h(SeGravityDrop, { key: world.id, React: React, t: t, world: world })
    );
  }
  window.StemLab.registerTool('spaceExplorer', {
    _engine: _sePureEngine,
    cleanup: _seCleanup,
    icon: '\uD83D\uDEF8',
    label: 'Space Explorer',
    desc: 'Roguelike missions across the solar system. AI-generated challenges, real science, and strategic resource management.',
    color: 'purple',
    category: 'Simulations',
    questHooks: [
      { id: 'first_mission', label: 'Complete your first mission', icon: '\uD83D\uDE80', check: function(d) { return (d.spaceExplorer || {}).completedMissions > 0; }, progress: function(d) { return (d.spaceExplorer || {}).completedMissions > 0 ? 'Done!' : 'Not yet'; } },
      { id: 'complete_3', label: 'Complete 3 missions', icon: '\u2B50', check: function(d) { return ((d.spaceExplorer || {}).completedMissions || 0) >= 3; }, progress: function(d) { return ((d.spaceExplorer || {}).completedMissions || 0) + '/3'; } },
      { id: 'unlock_europa', label: 'Unlock Europa', icon: '\u2744\uFE0F', check: function(d) { return (d.spaceExplorer || {}).completedMissions >= 1; }, progress: function(d) { var m = (d.spaceExplorer || {}).completedMissions || 0; return m >= 1 ? 'Unlocked!' : m + '/1'; } },
      { id: 'research_250', label: 'Earn 250 science points', icon: '\uD83D\uDD2C', check: function(d) { return ((d.spaceExplorer || {}).totalScience || 0) >= 250; }, progress: function(d) { return ((d.spaceExplorer || {}).totalScience || 0) + '/250'; } },
      { id: 'unlock_tech_3', label: 'Unlock 3 technologies', icon: '\u26A1', check: function(d) { return ((d.spaceExplorer || {}).unlockedTech || []).length >= 3; }, progress: function(d) { return ((d.spaceExplorer || {}).unlockedTech || []).length + '/3'; } },
      { id: 'difficulty_3', label: 'Complete a difficulty 3+ mission', icon: '\uD83C\uDFC6', check: function(d) { return ((d.spaceExplorer || {}).highestDifficulty || 0) >= 3; }, progress: function(d) { return ((d.spaceExplorer || {}).highestDifficulty || 0) >= 3 ? 'Done!' : 'Not yet'; } },
      { id: 'optimal_80', label: 'Score 80%+ optimal decisions in a mission', icon: '\uD83E\uDDE0', check: function(d) { return (d.spaceExplorer || {}).bestOptimalPct >= 80; }, progress: function(d) { return ((d.spaceExplorer || {}).bestOptimalPct || 0) + '% best'; } }
    ],
    render: function(ctx) {
      var __alloT = function (k, fb) { var v; try { v = (typeof ctx.t === "function") ? ctx.t(k, fb) : null; } catch (e) { v = null; } return (v == null) ? (fb != null ? fb : k) : v; };
      var React = (ctx && ctx.React) || (typeof window !== 'undefined' && window.React);
      if (!React) return null;
      var h = React.createElement;
      var labToolData = (ctx && ctx.toolData && typeof ctx.toolData === 'object') ? ctx.toolData : {};
      var setLabToolData = ctx.setToolData;
      var addToast = ctx.addToast;
      var callGemini = ctx.callGemini;
      var t = function(k, fb) { var v; try { v = (typeof ctx.t === 'function') ? ctx.t(k, fb) : null; } catch (e) { v = null; } return (typeof v === 'string' && v && v !== k) ? v : (fb != null ? fb : k); };
      var isContrast = !!(ctx.isContrast || ctx.theme === 'contrast');
      var isDark = !!(ctx.isDark || ctx.theme === 'dark');
      var activeProfileId = _seGetProfileId(ctx);
      var awardStemXP = ctx.awardXP || function() {};
      var ArrowLeft = ctx.icons && ctx.icons.ArrowLeft;

      var rawD = labToolData.spaceExplorer;
      var d = (rawD && typeof rawD === 'object' && !Array.isArray(rawD)) ? rawD : {};
      var upd = function(key, val) { if (typeof setLabToolData !== 'function') return; setLabToolData(function(prev) { if (!prev || typeof prev !== 'object' || Array.isArray(prev)) prev = {}; var current = prev.spaceExplorer || {}; var prevSE = (current && typeof current === 'object' && !Array.isArray(current)) ? current : {}; return Object.assign({}, prev, { spaceExplorer: Object.assign({}, prevSE, (typeof key === 'object' && key !== null ? key : (function() { var o = {}; o[key] = val; return o; })() )) }); }); };
      var updAll = function(patch) { if (typeof setLabToolData !== 'function') return; setLabToolData(function(prev) { if (!prev || typeof prev !== 'object' || Array.isArray(prev)) prev = {}; var current = prev.spaceExplorer || {}; var prevSE = (current && typeof current === 'object' && !Array.isArray(current)) ? current : {}; return Object.assign({}, prev, { spaceExplorer: Object.assign({}, prevSE, patch) }); }); };

      // ── Persistent progression ──
      var completedMissions = (typeof d.completedMissions === 'number' && isFinite(d.completedMissions) && d.completedMissions > 0) ? Math.floor(d.completedMissions) : 0;
      var unlockedTech = Array.isArray(d.unlockedTech) ? d.unlockedTech : [];
      var totalScience = (typeof d.totalScience === 'number' && isFinite(d.totalScience) && d.totalScience > 0) ? Math.floor(d.totalScience) : 0;
      var highestDifficulty = (typeof d.highestDifficulty === 'number' && isFinite(d.highestDifficulty)) ? d.highestDifficulty : 0;

      // ── Current mission state ──
      var VALID_PHASES = ['select', 'techshop', 'briefing', 'allocate', 'explore', 'event', 'outcome', 'debrief', 'orbitHunt'];
      var missionPhase = VALID_PHASES.indexOf(d.missionPhase) !== -1 ? d.missionPhase : 'select'; // select | briefing | allocate | explore | event | outcome | debrief | orbitHunt
      var destination = (typeof d.destination === 'string') ? (DESTINATIONS.find(function(dd) { return dd.id === d.destination; }) || null) : null;
      var resources = (d.resources && typeof d.resources === 'object' && !Array.isArray(d.resources)) ? d.resources : null;
      var crew = Array.isArray(d.crew) ? d.crew : [];
      var turn = (typeof d.turn === 'number' && isFinite(d.turn) && d.turn >= 0) ? Math.floor(d.turn) : 0;
      var maxTurns = destination ? Math.max(8, 5 + destination.difficulty * 3) : 10;
      var missionLog = Array.isArray(d.missionLog) ? d.missionLog : [];
      var activeEvent = (d.activeEvent && typeof d.activeEvent === 'object' && !Array.isArray(d.activeEvent)) ? d.activeEvent : null;
      var eventOutcome = (d.eventOutcome && typeof d.eventOutcome === 'object' && !Array.isArray(d.eventOutcome)) ? d.eventOutcome : null;
      var decisionLog = Array.isArray(d.decisionLog) ? d.decisionLog : [];
      var isGenerating = !!d.isGenerating;
      var powerAllocation = normalizeAllocation(d.powerAllocation, unlockedTech);
      var consultUsed = !!d.consultUsed;
      var revealedHiddenOption = !!d.revealedHiddenOption;
      var minigamePending = (d.minigamePending && typeof d.minigamePending === 'object' && !Array.isArray(d.minigamePending)) ? d.minigamePending : null;
      var minigameResult = typeof d.minigameResult === 'string' ? d.minigameResult : null;
      var missionDossier = (d.missionDossier && typeof d.missionDossier === 'object' && !Array.isArray(d.missionDossier)) ? d.missionDossier : (destination ? buildMissionDossier(destination, resources, crew, unlockedTech) : null);
      var missionEvidence = Array.isArray(d.missionEvidence) ? d.missionEvidence : [];
      var currentDecisionReason = typeof d.currentDecisionReason === 'string' ? d.currentDecisionReason : '';
      // Keep the bounded protocol log in the render model so forecast, objectives, and debrief stay in sync.
      var protocolLog = Array.isArray(d.protocolLog) ? d.protocolLog : [];
      var missionIntent = typeof d.missionIntent === 'string' ? d.missionIntent : '';
      var missionReflection = typeof d.missionReflection === 'string' ? d.missionReflection : '';
      var missionIntentAssessment = missionDossier ? assessMissionIntent(missionIntent, missionEvidence, missionDossier) : null;
      var missionProtocolBase = missionDossier ? buildMissionProtocol(missionIntent, missionDossier, destination) : null;
      var protocolRevisionDraft = d.protocolRevisionDraft || '';
      var protocolRevisionApplied = !!d.protocolRevisionApplied;
      var missionProtocol = d.missionProtocolOverride || missionProtocolBase;
      var missionObjectives = missionDossier ? buildMissionObjectives(destination, missionDossier, missionProtocol) : [];
      var missionObjectiveReport = evaluateMissionObjectives(missionObjectives, missionEvidence, decisionLog, resources, d.protocolLog || []);
      var crewConsultLog = Array.isArray(d.crewConsultLog) ? d.crewConsultLog : [];
      var crewConsultReport = buildCrewConsultReport(crew, crewConsultLog);
      var missionCausalSummary = buildDecisionCausalSummary(decisionLog);
      var missionBlueprint = missionDossier ? buildNextMissionBlueprint(missionDossier, missionIntentAssessment, missionProtocol, missionCausalSummary, crewConsultReport, missionReflection) : null;
      var missionReasoningProgress = evaluateReasoningProgress(decisionLog);
      var reasoningScaffold = activeEvent ? buildReasoningScaffold(activeEvent, missionProtocol) : null;
      var confirmAbort = !!d.confirmAbort;
      var interiorOrientation = (d.interiorOrientation && typeof d.interiorOrientation === 'object' && !Array.isArray(d.interiorOrientation)) ? d.interiorOrientation : createInteriorOrientation();

      function clearDraftsForProfileSwitch() {
        var rawOhCur = (d.orbitHunt && typeof d.orbitHunt === 'object' && !Array.isArray(d.orbitHunt)) ? d.orbitHunt : null;
        var hasDrafts = !!(d.missionIntent || d.protocolRevisionDraft || d.currentDecisionReason || d.missionReflection || (rawOhCur && (rawOhCur.hypothesis || rawOhCur.explanation)));
        if (!hasDrafts) return;
        var patch = {
          missionIntent: '',
          protocolRevisionDraft: '',
          currentDecisionReason: '',
          missionReflection: ''
        };
        if (rawOhCur) {
          patch.orbitHunt = Object.assign({}, rawOhCur, { hypothesis: '', explanation: '' });
        }
        updAll(patch);
      }

      function exportSpaceExplorerPrintSheet() {
        var destLabel = destination ? (destination.name + ' (Difficulty ' + destination.difficulty + ')') : 'Mission Select (' + DESTINATIONS.length + ' worlds)';
        var resSummary = resources
          ? ('Fuel ' + Math.round(resources.fuel || 0) + '% \u00B7 Power ' + Math.round(resources.power || 0) + '% \u00B7 Hull ' + Math.round(resources.hull || 0) + '% \u00B7 Life Support ' + Math.round(resources.oxygen || resources.life || 0) + '%')
          : 'Pre-launch (no active ship telemetry)';
        var rows = [
          ['Active Mission Phase', String(missionPhase || 'select')],
          ['Target Destination', destLabel],
          ['Completed Missions & Science', completedMissions + ' mission(s) \u00B7 ' + totalScience + ' science points'],
          ['Unlocked Technologies', unlockedTech.length + '/' + TECH_TREE.length + ' systems unlocked'],
          ['Active Turn & Telemetry', 'Turn ' + turn + '/' + maxTurns + ' \u00B7 ' + resSummary],
          ['Crew & Evidence Logged', crew.length + ' crew member(s) \u00B7 ' + missionEvidence.length + ' evidence item(s)']
        ];
        var html = '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n'
          + '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; script-src \'none\'; object-src \'none\'">\n'
          + '<meta name="referrer" content="no-referrer">\n'
          + '<title>Space Explorer \u2014 Printable Lab Sheet</title>\n<style>'
          + 'body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#0f172a;background:#fff;margin:0;padding:24px;line-height:1.5}'
          + '.sheet{max-width:820px;margin:0 auto}.hdr{border-bottom:3px solid #7c3aed;padding-bottom:12px;margin-bottom:16px}'
          + '.badge{display:inline-block;font-size:12px;font-weight:700;background:#f5f3ff;color:#5b21b6;border:1px solid #c4b5fd;padding:2px 8px;border-radius:999px}'
          + '.pii{margin-top:10px;font-size:13px;color:#334155}table{width:100%;border-collapse:collapse;margin:14px 0}'
          + 'th,td{border:1px solid #cbd5e1;padding:8px 10px;text-align:left;font-size:14px}th{background:#f8fafc;width:36%}'
          + '.prompt{border:1px solid #cbd5e1;border-radius:8px;padding:12px;margin:10px 0}.line{border-bottom:1px solid #94a3b8;height:24px}'
          + ':focus-visible{outline:3px solid #7c3aed;outline-offset:2px}'
          + '@media (prefers-reduced-motion: reduce){*{animation:none!important;transition:none!important}}'
          + '@media (forced-colors: active){body,.badge,th,td,.prompt{background:Canvas!important;color:CanvasText!important;border-color:CanvasText!important}}'
          + '@media print{body{padding:0}.sheet{max-width:none}}'
          + '</style>\n</head>\n<body><main class="sheet">\n'
          + '<header class="hdr"><span class="badge">Zero-PII Offline Printable Lab Sheet</span>'
          + '<h1>Space Explorer \u2014 Printable Lab Sheet</h1>'
          + '<p class="pii">Student: ________________________ &nbsp; Name: ________________________ &nbsp; Date: ____________ &nbsp; Class: ________</p></header>\n'
          + '<section><h2>Mission Control Telemetry</h2><table><tbody>'
          + rows.map(function (r) { return '<tr><th scope="row">' + _seEscHtml(r[0]) + '</th><td>' + _seEscHtml(r[1]) + '</td></tr>'; }).join('')
          + '</tbody></table></section>\n'
          + '<section><h2>Mission Science &amp; Engineering Prompts</h2>'
          + '<div class="prompt"><strong>1. Environmental Hazard Analysis:</strong> What planetary or orbital constraint makes ' + _seEscHtml(destLabel) + ' challenging for crewed or robotic exploration?<div class="line"></div><div class="line"></div></div>'
          + '<div class="prompt"><strong>2. Power &amp; Resource Tradeoff:</strong> How would you prioritize power allocation across life support, science, shields, and communications?<div class="line"></div><div class="line"></div></div>'
          + '<div class="prompt"><strong>3. Evidence-Based Mission Debrief:</strong> Describe one decision supported by mission data or crew expertise and what you would test next.<div class="line"></div><div class="line"></div></div>'
          + '</section>\n</main></body>\n</html>\n';
        try {
          if (typeof Blob !== 'undefined' && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function' && typeof document !== 'undefined') {
            var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
            var url = URL.createObjectURL(blob);
            var a = document.createElement('a');
            a.href = url;
            a.download = 'alloflow-spaceexplorer-lab-sheet.html';
            a.rel = 'noopener noreferrer';
            if (document.body) document.body.appendChild(a);
            a.click();
            if (a.parentNode) a.parentNode.removeChild(a);
            setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 1500);
            if (typeof ctx.announceToSR === 'function') ctx.announceToSR(t('stem.spaceexplorer.print_sheet_sr', 'Downloaded printable Space Explorer mission lab sheet.'));
          }
        } catch (_) {}
      }

      function renderLifecycleGuard(phaseName) {
        return h(React.Fragment, null,
          h(SpaceExplorerLifecycleGuard, {
            React: React,
            ctx: ctx,
            phase: phaseName,
            profileId: activeProfileId,
            fields: _seGetPhaseFields(phaseName, d),
            onProfileSwitchClear: clearDraftsForProfileSwitch,
            isContrast: isContrast,
            isDark: isDark,
            t: t
          }),
          h(_SpaceExplorerPrintSheetBtn, {
            React: React,
            label: t('stem.spaceexplorer.print_sheet_btn', '\uD83D\uDDA8\uFE0F Lab Sheet'),
            ariaLabel: t('stem.spaceexplorer.print_sheet_aria', 'Download printable Space Explorer mission lab sheet (.html)'),
            onExport: exportSpaceExplorerPrintSheet
          })
        );
      }

      var MISSION_STEPS = [
        { id: 'destination', label: t('stem.spaceexplorer.step_destination', 'Destination') },
        { id: 'briefing', label: t('stem.spaceexplorer.step_briefing', 'Briefing') },
        { id: 'power', label: t('stem.spaceexplorer.step_power', 'Power') },
        { id: 'decision', label: t('stem.spaceexplorer.step_decision', 'Decision') },
        { id: 'review', label: t('stem.spaceexplorer.step_review', 'Review') }
      ];

      function missionStepIndex(phase) {
        if (phase === 'briefing') return 1;
        if (phase === 'allocate') return 2;
        if (phase === 'explore' || phase === 'event' || phase === 'outcome') return 3;
        if (phase === 'debrief') return 4;
        return 0;
      }

      function renderMissionProgress(phase) {
        var activeStep = missionStepIndex(phase);
        return h('nav', {
          'data-spaceexplorer-progress': 'true',
          'aria-label': t('stem.spaceexplorer.mission_progress', 'Mission progress'),
          className: 'rounded-xl border border-slate-600 bg-slate-900/90 p-2.5'
        },
          h('div', { className: 'mb-2 flex items-center justify-between gap-2' },
            h('span', { className: 'text-xs font-bold text-white' }, t('stem.spaceexplorer.mission_progress', 'Mission progress')),
            h('span', { className: 'text-xs text-slate-300', 'aria-live': 'polite' }, 'Step ' + (activeStep + 1) + ' of ' + MISSION_STEPS.length)
          ),
          h('ol', { className: 'grid grid-cols-5 gap-1' },
            MISSION_STEPS.map(function(step, index) {
              var state = index < activeStep ? 'complete' : index === activeStep ? 'current' : 'upcoming';
              return h('li', {
                key: step.id,
                'aria-current': state === 'current' ? 'step' : undefined,
                className: 'rounded-md border px-1 py-1.5 text-center text-[0.6875rem] font-bold ' +
                  (state === 'complete' ? 'border-green-500 bg-green-950/70 text-green-100' :
                   state === 'current' ? 'border-purple-300 bg-purple-700 text-white' :
                   'border-slate-600 bg-slate-800 text-slate-300')
              },
                h('span', { 'aria-hidden': 'true', className: 'block' }, state === 'complete' ? '\u2713' : String(index + 1)),
                h('span', { className: 'block' }, step.label)
              );
            })
          )
        );
      }

      function clearCurrentMission(message) {
        _seReqGen++;
        if (_seRetryTimer) { clearTimeout(_seRetryTimer); _seRetryTimer = null; }
        updAll({
          missionPhase: 'select', destination: null, resources: null, crew: [], turn: 0,
          missionLog: [], activeEvent: null, eventOutcome: null, decisionLog: [],
          missionResult: null, missionDossier: null, missionIntent: '', missionReflection: '',
          missionEvidence: [], crewConsultLog: [], protocolRevisionDraft: '',
          protocolRevisionApplied: false, missionProtocolOverride: null, protocolLog: [],
          currentDecisionReason: '', minigamePending: null, minigameResult: null,
          isGenerating: false, confirmAbort: false, specimenLog: [],
          interiorOrientation: null,
          interiorReadinessApplied: false, interiorReadinessBonus: 0,
          objectiveReport: null, objectiveBonusScience: 0
        });
        announceToSR(message || 'Mission ended. Returned to destination selection.');
      }

      function renderMissionExit() {
        if (isGenerating) {
          return h('div', { 'data-spaceexplorer-exit': 'busy', className: 'rounded-xl border border-slate-600 bg-slate-900/80 p-3', role: 'status' },
            h('p', { className: 'text-xs font-bold text-slate-100' }, t('stem.spaceexplorer.preparing_event', 'Preparing the next mission event...')),
            h('p', { className: 'mt-1 text-xs text-slate-300' }, t('stem.spaceexplorer.end_after_event', 'Mission controls will return when the event is ready.'))
          );
        }
        return h('div', { 'data-spaceexplorer-exit': 'true', className: 'rounded-xl border border-slate-600 bg-slate-900/80 p-2.5' },
          !confirmAbort ? h('button', {
            type: 'button',
            onClick: function() { upd('confirmAbort', true); },
            className: 'w-full rounded-lg border border-slate-500 bg-slate-800 px-3 py-2 text-xs font-bold text-slate-100 hover:bg-slate-700'
          }, t('stem.spaceexplorer.end_mission', 'End current mission')) :
          h('div', { role: 'alert', className: 'space-y-2' },
            h('p', { className: 'text-xs text-slate-100' }, t('stem.spaceexplorer.end_mission_warning', 'End this mission? Current mission progress will be cleared, but completed missions and upgrades stay saved.')),
            h('div', { className: 'se-two-column-grid grid grid-cols-2 gap-2' },
              h('button', { type: 'button', onClick: function() { upd('confirmAbort', false); }, className: 'rounded-lg border border-slate-500 bg-slate-800 px-3 py-2 text-xs font-bold text-white hover:bg-slate-700' }, t('stem.spaceexplorer.keep_playing', 'Keep playing')),
              h('button', { type: 'button', onClick: clearCurrentMission, className: 'rounded-lg border border-red-400 bg-red-900 px-3 py-2 text-xs font-bold text-white hover:bg-red-800' }, t('stem.spaceexplorer.confirm_end_mission', 'End mission'))
            )
          )
        );
      }

      function renderInteriorOrientation() {
        var positionId = interiorOrientation.position || 'flightdeck';
        var targetId = interiorOrientation.target || 'lab';
        var tasks = interiorOrientation.tasks || {};
        var positionZone = INTERIOR_ZONES.find(function(zone) { return zone.id === positionId; }) || INTERIOR_ZONES[0];
        var targetZone = INTERIOR_ZONES.find(function(zone) { return zone.id === targetId; }) || INTERIOR_ZONES[1];
        var completedActivities = countInteriorCompletedActivities(tasks);
        var controlledMoves = normalizeInteriorCounter(interiorOrientation.controlledMoves);
        var maneuverControlledMoves = normalizeInteriorCounter(interiorOrientation.maneuverControlledMoves);
        var readinessComplete = isInteriorReadinessComplete(interiorOrientation);
        var lastResult = interiorOrientation.lastResult || null;
        var lastActivityResult = interiorOrientation.lastActivityResult || null;
        var activityAttempts = interiorOrientation.activityAttempts || {};
        var activityResults = interiorOrientation.activityResults || {};
        var completedActivityResult = activityResults[positionId] || null;
        var currentActivityAttempts = normalizeInteriorCounter(activityAttempts[positionId]);
        var activityRecoveryCount = normalizeInteriorCounter(interiorOrientation.activityRecoveryCount);
        var conditionId = interiorOrientation.condition || 'stable';
        var condition = getInteriorCondition(conditionId);
        var payload = getInteriorPayload(interiorOrientation.payloadId);
        var activeRecovery = normalizeInteriorRecovery(interiorOrientation.activeRecovery, positionId);
        var predictionMode = interiorOrientation.predictionMode === 'challenge' ? 'challenge' : 'guided';
        var predictionStrategy = ['rail', 'gentle', 'hard'].indexOf(interiorOrientation.predictionStrategy) >= 0 ? interiorOrientation.predictionStrategy : 'gentle';
        var predictionChoice = interiorOrientation.predictionChoice === 'controlled' || interiorOrientation.predictionChoice === 'recovery' ? interiorOrientation.predictionChoice : null;
        var workStepExpanded = !!interiorOrientation.workStepExpanded;
        var viewMode = interiorOrientation.viewMode === 'compartment' ? 'compartment' : 'route';
        var routeMode = interiorOrientation.routeMode === 'staged' ? 'staged' : 'direct';
        var directGentlePrediction = evaluateInteriorTranslation(positionId, targetId, 'gentle', conditionId, payload.id);
        var stagedRoutePlan = buildInteriorRoutePlan(positionId, targetId, 'staged', 'gentle', conditionId, payload.id);
        var recommendedBrakeZone = stagedRoutePlan.valid ? INTERIOR_ZONES.find(function(zone) { return zone.id === stagedRoutePlan.nextTargetId; }) : null;
        var recommendedRouteLabel = stagedRoutePlan.valid ? [positionZone].concat(stagedRoutePlan.waypoints).map(function(zone) { return zone.short; }).join(' \u2192 ') : '';
        var stagedRouteRecommended = routeMode === 'direct' && directGentlePrediction.valid && !directGentlePrediction.controlled && stagedRoutePlan.valid && stagedRoutePlan.controlled && stagedRoutePlan.waypointIds.length > 1;
        var activeRoutePlan = buildInteriorRoutePlan(positionId, targetId, routeMode, 'gentle', conditionId, payload.id);
        var movementTargetId = routeMode === 'staged' && activeRoutePlan.valid ? activeRoutePlan.nextTargetId : targetId;
        var movementTargetZone = INTERIOR_ZONES.find(function(zone) { return zone.id === movementTargetId; }) || targetZone;
        var positionZoneIndex = INTERIOR_ZONES.findIndex(function(zone) { return zone.id === positionId; });
        var flightSideZone = positionZoneIndex > 0 ? INTERIOR_ZONES[positionZoneIndex - 1] : null;
        var engineeringSideZone = positionZoneIndex >= 0 && positionZoneIndex < INTERIOR_ZONES.length - 1 ? INTERIOR_ZONES[positionZoneIndex + 1] : null;
        var navigationDirection = getInteriorNavigationDirection(positionId, movementTargetId);
        var orientationChallenge = getInteriorOrientationChallenge(positionId);
        var orientationAttempts = interiorOrientation.orientationAttempts || {};
        var orientationResult = normalizeInteriorOrientationResult(positionId, (interiorOrientation.orientationResults || {})[positionId]);
        var orientationAttemptCount = normalizeInteriorCounter(orientationAttempts[positionId]);
        var orientationChecksCompleted = countInteriorOrientationChecks(interiorOrientation.orientationResults);
        var nextBrakeZone = routeMode === 'staged' && activeRoutePlan.valid ? movementTargetZone : null;
        var activeRoutePointIds = routeMode === 'staged' && activeRoutePlan.valid ? [positionZone.id].concat(activeRoutePlan.waypointIds) : [];
        var activeRoutePoints = activeRoutePointIds.map(function(id) { return INTERIOR_ROUTE_POINTS[id]; }).filter(Boolean);
        var stagedRoutePointString = activeRoutePoints.map(function(point) { return point.x + ',' + point.y; }).join(' ');
        var stagedRouteLabel = routeMode === 'staged' && activeRoutePlan.valid ? [positionZone].concat(activeRoutePlan.waypoints).map(function(zone) { return zone.short; }).join(' \u2192 ') : '';
        var movementMethods = [
          { id: 'rail', label: 'Handrail travel', hint: 'Slowest \u2022 continuous contact', cls: 'border-green-500 bg-green-950/60' },
          { id: 'gentle', label: 'Gentle push + brake', hint: 'Coast, then counter-push', cls: 'border-cyan-500 bg-cyan-950/60' },
          { id: 'hard', label: 'Hard push', hint: 'Fast \u2022 recovery likely', cls: 'border-amber-500 bg-amber-950/50' }
        ];
        var routePredictions = {};
        movementMethods.forEach(function(method) { routePredictions[method.id] = evaluateInteriorTranslation(positionId, movementTargetId, method.id, conditionId, payload.id); });
        var activityPredictions = {};
        (positionZone.activityOptions || []).forEach(function(option) { activityPredictions[option.id] = evaluateInteriorActivity(positionId, option.id, conditionId); });
        var visibleActivityResult = lastActivityResult && lastActivityResult.zoneId === positionId && lastActivityResult.conditionId === condition.id ? lastActivityResult : null;
        var activityVisual = deriveInteriorActivityVisualState(interiorOrientation, positionId, condition.id);
        var workDiagram = getInteriorWorkDiagram(positionId);
        var workVisualState = workStepExpanded && !activeRecovery ? activityVisual.state : 'idle';
        var workVisualActive = viewMode === 'compartment' && workVisualState !== 'idle';
        var workObjectState = workVisualState === 'stabilized' ? 'secured' : workVisualState === 'rotation' ? 'drifting' : 'loose';
        var workObjectStroke = workVisualState === 'stabilized' ? '#86efac' : '#fdba74';
        var workObjectFill = workVisualState === 'stabilized' ? '#14532d' : '#422006';
        var workVisualLabel = workVisualState === 'rotation'
          ? '1-POINT PIVOT'
          : workVisualState === 'stabilized'
            ? '2-POINT STABLE'
            : 'PLAN 2 POINTS';
        var workVisualDescription = workVisualState === 'rotation'
          ? 'Work result: only the ' + workDiagram.quick.label + ' controls the body, allowing the astronaut to pivot while the ' + positionZone.workObject + ' remains in motion.'
          : workVisualState === 'stabilized'
            ? 'Work result: the ' + workDiagram.primary.label + ' and ' + workDiagram.secondary.label + ' prevent pivot, while the ' + workDiagram.tether.label + ' secures the ' + positionZone.workObject + '.'
            : workVisualState === 'setup'
              ? 'Work setup preview: the ' + workDiagram.primary.label + ', ' + workDiagram.secondary.label + ', and ' + workDiagram.tether.label + ' are outlined.'
              : '';
        var workVisualSummary = workVisualState === 'rotation'
          ? '1 fixed point (' + workDiagram.quick.label + ') \u2192 body pivots; ' + positionZone.workObject + ' drifts.'
          : workVisualState === 'stabilized'
            ? workDiagram.primary.label + ' + ' + workDiagram.secondary.label + ' + ' + workDiagram.tether.label + ' \u2192 stable work.'
            : workVisualState === 'setup'
              ? 'Plan: connect ' + workDiagram.primary.label + ', ' + workDiagram.secondary.label + ', and ' + workDiagram.tether.label + ' before applying force.'
              : '';
        var motionTrace = !visibleActivityResult && lastResult && lastResult.fromId && lastResult.toId ? buildInteriorMotionTrace(lastResult.fromId, lastResult.toId, lastResult.controlled, lastResult.conditionId, lastResult.inertiaFactor) : null;
        var feedbackResult = activeRecovery
          ? 'recovery-active'
          : visibleActivityResult
          ? (visibleActivityResult.controlled ? 'work-secured' : 'work-recovery')
          : lastResult ? (lastResult.recoveryResolved ? 'recovered' : lastResult.controlled ? 'controlled' : 'recovery') : 'ready';
        var feedbackIsRecovery = !!activeRecovery || (visibleActivityResult ? !visibleActivityResult.controlled : !!(lastResult && !lastResult.controlled && !lastResult.recoveryResolved));
        var feedbackIsSecured = !!(visibleActivityResult && visibleActivityResult.controlled);
        var zoneLayout = {
          flightdeck: { x: 28, y: 180, w: 154, h: 62 },
          lab: { x: 190, y: 132, w: 126, h: 56 },
          medbay: { x: 328, y: 94, w: 116, h: 52 },
          engineering: { x: 456, y: 56, w: 158, h: 50 }
        };
        var positionLayout = zoneLayout[positionId] || zoneLayout.flightdeck;
        var positionRoutePoint = INTERIOR_ROUTE_POINTS[positionZone.id];
        var targetRoutePoint = INTERIOR_ROUTE_POINTS[targetZone.id];
        var astronautRoutePoint = activeRecovery && motionTrace ? motionTrace.end : positionRoutePoint;
        var activityRoutePoint = positionRoutePoint;
        var activityMarkerPoint = {
          x: Math.min(610, positionLayout.x + positionLayout.w - 8),
          y: Math.max(48, positionLayout.y - 14)
        };

        function setInteriorOrientation(patch) {
          upd('interiorOrientation', Object.assign({}, interiorOrientation, patch));
        }

        function chooseInteriorView(id) {
          setInteriorOrientation({ viewMode: id === 'compartment' ? 'compartment' : 'route' });
        }

        function showInteriorWorkVisual() {
          setInteriorOrientation({ viewMode: 'compartment' });
          if (typeof window !== 'undefined' && typeof document !== 'undefined') {
            window.setTimeout(function() {
              var visual = document.querySelector('[data-spaceexplorer-compartment-visual]');
              if (visual && typeof visual.focus === 'function') visual.focus();
            }, 0);
          }
        }

        function tryInteriorOrientationChoice(choiceId) {
          var decision = applyInteriorOrientationChoice(interiorOrientation, positionId, choiceId);
          if (!decision.result.valid) {
            announceToSR(decision.result.feedback);
            return;
          }
          upd('interiorOrientation', decision.state);
          if (typeof window !== 'undefined' && typeof document !== 'undefined') {
            window.setTimeout(function() {
              var feedback = document.getElementById('se-orientation-feedback');
              if (feedback && typeof feedback.focus === 'function') feedback.focus();
            }, 0);
          }
        }

        function chooseInteriorTarget(id) {
          if (activeRecovery) return;
          setInteriorOrientation({ target: id, routeMode: 'direct', feedback: id === positionId ? 'You are already in this compartment. Choose another destination or complete its activity.' : '' });
        }

        function chooseInteriorCondition(id) {
          if (activeRecovery) return;
          var nextCondition = getInteriorCondition(id);
          setInteriorOrientation({ condition: nextCondition.id, feedback: nextCondition.description, lastResult: null, lastActivityResult: null });
        }

        function chooseInteriorPayload(id) {
          if (activeRecovery) return;
          var nextPayload = getInteriorPayload(id);
          setInteriorOrientation({
            payloadId: nextPayload.id,
            routeMode: 'direct',
            predictionChoice: null,
            feedback: nextPayload.description,
            lastResult: null,
            lastActivityResult: null
          });
        }

        function choosePredictionMode(id) {
          if (activeRecovery) return;
          var nextMode = id === 'challenge' ? 'challenge' : 'guided';
          setInteriorOrientation({
            predictionMode: nextMode,
            predictionChoice: null,
            feedback: nextMode === 'challenge' ? 'Prediction mode active. Choose a method and predict its result before testing.' : 'Guided mode restored. Movement outcomes are visible before you move.'
          });
        }

        function focusInteriorRouteCard(id) {
          if (typeof window === 'undefined' || typeof document === 'undefined') return;
          window.setTimeout(function() {
            var card = document.getElementById(id);
            if (card && typeof card.focus === 'function') card.focus();
          }, 0);
        }

        function activateStagedRoute() {
          if (activeRecovery || !stagedRoutePlan.valid || !stagedRoutePlan.nextTargetId) return;
          var firstBrake = INTERIOR_ZONES.find(function(zone) { return zone.id === stagedRoutePlan.nextTargetId; });
          setInteriorOrientation({
            routeMode: 'staged',
            feedback: 'Guided braking route active. Move one controlled leg at a time toward ' + targetZone.name + '. First braking point: ' + (firstBrake ? firstBrake.name : targetZone.name) + '.',
            lastResult: null,
            lastActivityResult: null
          });
          focusInteriorRouteCard('se-staged-route-status');
        }

        function useDirectRoute() {
          if (activeRecovery) return;
          setInteriorOrientation({
            routeMode: 'direct',
            feedback: 'Direct route restored. Compare the predicted control margin before moving.',
            lastResult: null,
            lastActivityResult: null
          });
          focusInteriorRouteCard('se-interior-route-preview');
        }

        function tryInteriorTranslation(strategy) {
          if (activeRecovery) return;
          var result = evaluateInteriorTranslation(positionId, movementTargetId, strategy, conditionId, payload.id);
          if (!result.valid) {
            setInteriorOrientation({ feedback: result.feedback, lastResult: null, lastActivityResult: null });
            return;
          }
          var nextControlled = controlledMoves + (result.controlled ? 1 : 0);
          var nextManeuverControlled = maneuverControlledMoves + (result.controlled && result.condition.id === 'maneuver' ? 1 : 0);
          var nextRecoveries = normalizeInteriorCounter(interiorOrientation.recoveryCount) + (result.controlled ? 0 : 1);
          var nextActiveRecovery = result.controlled ? null : {
            fromId: result.from.id,
            toId: result.to.id,
            strategy: result.strategy,
            method: result.method,
            conditionId: result.condition.id,
            payloadId: result.payload.id,
            speed: result.speed,
            stoppingDistance: result.stoppingDistance,
            attempts: 0
          };
          var nextReady = isInteriorReadinessComplete({
            position: result.to.id,
            tasks: tasks,
            controlledMoves: nextControlled,
            activeRecovery: nextActiveRecovery
          });
          var translationFeedback = result.feedback;
          if (routeMode === 'staged') {
            if (result.to.id === targetId) {
              translationFeedback += result.controlled ? ' Final destination reached: ' + targetZone.name + '.' : ' The destination area is reached, but the drift must be arrested before work begins.';
            } else {
              var continuingRoute = buildInteriorRoutePlan(result.to.id, targetId, 'staged', 'gentle', conditionId, payload.id);
              var continuingZone = INTERIOR_ZONES.find(function(zone) { return zone.id === continuingRoute.nextTargetId; });
              translationFeedback += result.controlled ? ' Braking point secured.' : ' Recover at this braking point before continuing.';
              if (continuingZone) translationFeedback += ' Next braking point: ' + continuingZone.name + '. Final goal: ' + targetZone.name + '.';
            }
          }
          if (!result.controlled) translationFeedback += ' Choose a recovery response before changing the route or beginning cabin work.';
          var predictedOutcome = result.controlled ? 'controlled' : 'recovery';
          var predictionCorrect = predictionMode === 'challenge' && predictionChoice ? predictionChoice === predictedOutcome : null;
          setInteriorOrientation({
            position: result.to.id,
            routeMode: result.to.id === targetId ? 'direct' : routeMode,
            attempts: normalizeInteriorCounter(interiorOrientation.attempts) + 1,
            controlledMoves: nextControlled,
            maneuverControlledMoves: nextManeuverControlled,
            recoveryCount: nextRecoveries,
            readinessComplete: nextReady,
            activeRecovery: nextActiveRecovery,
            lastRecoveryResult: null,
            predictionChoice: null,
            workStepExpanded: result.controlled ? true : workStepExpanded,
            practiceLog: appendInteriorPracticeLog(interiorOrientation.practiceLog, {
              kind: 'translation',
              fromId: result.from.id,
              toId: result.to.id,
              strategy: result.strategy,
              routeMode: routeMode,
              conditionId: result.condition.id,
              payloadId: result.payload.id,
              controlled: result.controlled,
              prediction: predictionMode === 'challenge' ? predictionChoice : null,
              predictionCorrect: predictionCorrect
            }),
            lastResult: {
              fromId: result.from.id,
              fromName: result.from.name,
              toId: result.to.id,
              toName: result.to.name,
              method: result.method,
              conditionId: result.condition.id,
              conditionLabel: result.condition.label,
              payloadId: result.payload.id,
              payloadLabel: result.payload.label,
              payloadMassKg: result.payload.massKg,
              inertiaFactor: result.payload.inertiaFactor,
              controlled: result.controlled,
              speed: result.speed,
              distance: result.distance,
              stoppingDistance: result.stoppingDistance,
              status: result.status,
              prediction: predictionMode === 'challenge' ? predictionChoice : null,
              predictionCorrect: predictionCorrect
            },
            lastActivityResult: null,
            feedback: translationFeedback
          });
        }

        function resolveInteriorRecovery(actionId) {
          var decision = applyInteriorRecoveryDecision(interiorOrientation, actionId);
          if (!decision.result.valid) {
            announceToSR(decision.result.feedback);
            return;
          }
          var nextState = decision.state;
          if (decision.result.controlled && nextState.routeMode === 'staged' && nextState.position !== nextState.target) {
            var resumedRoute = buildInteriorRoutePlan(nextState.position, nextState.target, 'staged', 'gentle', nextState.condition, nextState.payloadId);
            var resumedZone = INTERIOR_ZONES.find(function(zone) { return zone.id === resumedRoute.nextTargetId; });
            if (resumedZone) nextState = Object.assign({}, nextState, { feedback: decision.result.feedback + ' Next braking point: ' + resumedZone.name + '.' });
          }
          upd('interiorOrientation', nextState);
          focusInteriorRouteCard(decision.result.controlled ? 'se-interior-feedback' : 'se-interior-recovery');
        }

        function tryInteriorActivity(optionId) {
          if (activeRecovery) return;
          var decision = applyInteriorActivityDecision(interiorOrientation, optionId);
          if (!decision.result.valid) {
            announceToSR(decision.result.feedback);
            return;
          }
          upd('interiorOrientation', decision.state);
          if (decision.result.controlled && typeof window !== 'undefined' && typeof document !== 'undefined') {
            window.setTimeout(function() {
              var feedback = document.getElementById('se-interior-feedback');
              if (feedback && typeof feedback.focus === 'function') feedback.focus();
            }, 0);
          }
        }

        function resetInteriorOrientation() {
          upd('interiorOrientation', createInteriorOrientation());
        }

        return h('section', {
          'data-spaceexplorer-interior': 'true',
          'aria-labelledby': 'se-interior-title',
          className: 'rounded-xl border border-cyan-500 bg-slate-950/80 p-3'
        },
          h('div', { className: 'se-toolbar mb-3 flex items-start justify-between gap-3' },
            h('div', null,
              h('div', { className: 'text-xs font-bold uppercase tracking-wide text-cyan-200' }, 'Optional practice \u2022 launch remains available'),
              h('h2', { id: 'se-interior-title', className: 'mt-1 text-base font-black text-white' }, 'Float through the mission cabin'),
              h('p', { id: 'se-interior-help', className: 'mt-1 text-xs leading-relaxed text-slate-200' }, 'Choose a compartment, compare movement methods, then select a restraint setup for its activity. In microgravity, weightlessness removes foot friction \u2014 not mass or inertia.'),
              h('button', {
                type: 'button',
                'data-spaceexplorer-skip-practice': 'true',
                onClick: function() { updAll({ missionPhase: 'allocate', confirmAbort: false }); },
                className: 'mt-2 rounded-lg border border-purple-300 bg-purple-700 px-3 py-2 text-xs font-black text-white hover:bg-purple-600'
              }, 'Skip practice \u00B7 Continue to power setup')
            ),
            h('div', {
              'data-spaceexplorer-interior-progress': 'true',
              role: 'list',
              'aria-label': __alloT('stem.spaceexplorer.a11y_cabin_readiness_requirements', 'Cabin readiness requirements'),
              className: 'min-w-[176px] rounded-lg border border-slate-600 bg-slate-800 p-2'
            },
              h('div', { className: 'text-xs font-black ' + (readinessComplete ? 'text-green-200' : activeRecovery ? 'text-amber-100' : 'text-cyan-100') }, readinessComplete ? 'Cabin ready' : activeRecovery ? 'Recovery in progress' : 'Readiness checklist'),
              h('div', {
                role: 'listitem',
                'data-spaceexplorer-readiness-requirement': 'activities',
                'data-requirement-complete': completedActivities >= 2 ? 'true' : 'false',
                className: 'mt-1 flex items-center gap-1 text-[0.6875rem] ' + (completedActivities >= 2 ? 'text-green-200' : 'text-slate-100')
              }, h('span', { 'aria-hidden': 'true' }, completedActivities >= 2 ? '\u2713' : '\u25CB'), completedActivities + ' of 2 activities'),
              h('div', {
                role: 'listitem',
                'data-spaceexplorer-readiness-requirement': 'moves',
                'data-requirement-complete': controlledMoves >= 2 ? 'true' : 'false',
                className: 'mt-1 flex items-center gap-1 text-[0.6875rem] ' + (controlledMoves >= 2 ? 'text-green-200' : 'text-slate-100')
              }, h('span', { 'aria-hidden': 'true' }, controlledMoves >= 2 ? '\u2713' : '\u25CB'), controlledMoves + ' of 2 controlled moves'),
              maneuverControlledMoves > 0 && h('div', { 'data-spaceexplorer-maneuver-safe': String(maneuverControlledMoves), className: 'mt-1 text-[0.6875rem] font-bold text-orange-200' }, maneuverControlledMoves + ' maneuver-safe'),
              activityRecoveryCount > 0 && h('div', { 'data-spaceexplorer-work-corrections': String(activityRecoveryCount), className: 'mt-1 text-[0.6875rem] font-bold text-amber-200' }, activityRecoveryCount + ' work correction' + (activityRecoveryCount === 1 ? '' : 's'))
            )
          ),
          h('div', { className: 'se-two-column-grid grid grid-cols-2 items-start gap-3' },
            h('div', { className: 'overflow-hidden rounded-xl border border-slate-600 bg-slate-950' },
              h('div', {
                'data-spaceexplorer-interior-view-toggle': 'true',
                className: 'flex flex-wrap items-center justify-between gap-2 border-b border-slate-600 bg-slate-900 p-2'
              },
                h('span', { className: 'text-xs font-black text-white' }, 'Cabin visual'),
                h('div', { className: 'grid grid-cols-2 gap-1', role: 'group', 'aria-label': __alloT('stem.spaceexplorer.a11y_cabin_visual_view', 'Cabin visual view') },
                  h('button', {
                    type: 'button',
                    'data-spaceexplorer-interior-view': 'route',
                    'aria-pressed': viewMode === 'route',
                    'aria-controls': 'se-interior-visual-panel',
                    onClick: function() { chooseInteriorView('route'); },
                    className: 'rounded-md border px-2 py-1 text-[0.6875rem] font-bold ' + (viewMode === 'route' ? 'border-cyan-200 bg-cyan-800 text-white' : 'border-slate-500 bg-slate-800 text-slate-100 hover:bg-slate-700')
                  }, 'Route map'),
                  h('button', {
                    type: 'button',
                    'data-spaceexplorer-interior-view': 'compartment',
                    'aria-pressed': viewMode === 'compartment',
                    'aria-controls': 'se-interior-visual-panel',
                    onClick: function() { chooseInteriorView('compartment'); },
                    className: 'rounded-md border px-2 py-1 text-[0.6875rem] font-bold ' + (viewMode === 'compartment' ? 'border-cyan-200 bg-cyan-800 text-white' : 'border-slate-500 bg-slate-800 text-slate-100 hover:bg-slate-700')
                  }, 'Inside view')
                )
              ),
              viewMode === 'route' && h('svg', {
                id: 'se-interior-visual-panel',
                viewBox: '0 0 640 270',
                className: 'block h-auto w-full',
                role: 'img',
                'aria-labelledby': 'se-interior-visual-title',
                'aria-describedby': 'se-interior-visual-desc',
                'data-spaceexplorer-interior-visual': 'perspective',
                'data-spaceexplorer-route-view': 'true'
              },
                h('title', { id: 'se-interior-visual-title' }, 'Perspective view of the mission cabin'),
                h('desc', { id: 'se-interior-visual-desc' }, 'A connected interior route from the flight deck through the science lab and medical bay to engineering. Current compartment: ' + positionZone.name + '. Final destination: ' + targetZone.name + '. Cabin condition: ' + condition.label + '. Payload: ' + payload.label + ', ' + payload.massKg + ' kilograms. ' + condition.description + (routeMode === 'staged' && activeRoutePlan.valid ? ' Guided braking route: ' + stagedRouteLabel + '. Next braking point: ' + nextBrakeZone.name + '.' : ' Direct route selected.') + (activeRecovery ? ' The astronaut is still drifting beyond the destination and must recover using a handrail or counter-push.' : visibleActivityResult ? ' Latest work procedure in ' + visibleActivityResult.zoneName + ': ' + visibleActivityResult.status.toLowerCase() + ' using ' + visibleActivityResult.optionLabel + '.' : motionTrace ? ' Last movement: ' + (lastResult.fromName || lastResult.fromId) + ' to ' + (lastResult.toName || lastResult.toId) + ', ' + (motionTrace.controlled ? 'controlled stop.' : lastResult.recoveryResolved ? 'overshoot followed by a completed recovery.' : 'inertia overshoot requiring recovery.') : '')),
                h('defs', null,
                  h('linearGradient', { id: 'se-cabin-wall', x1: '0', y1: '0', x2: '0', y2: '1' },
                    h('stop', { offset: '0%', stopColor: '#172554' }),
                    h('stop', { offset: '100%', stopColor: '#020617' })
                  ),
                  h('linearGradient', { id: 'se-cabin-floor', x1: '0', y1: '0', x2: '1', y2: '1' },
                    h('stop', { offset: '0%', stopColor: '#0f172a' }),
                    h('stop', { offset: '100%', stopColor: '#1e293b' })
                  ),
                  h('marker', { id: 'se-motion-arrow', viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' },
                    h('path', { d: 'M 0 0 L 10 5 L 0 10 z', fill: motionTrace && !motionTrace.controlled ? '#fdba74' : '#86efac' })
                  ),
                  h('marker', { id: 'se-work-arrow', viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' },
                    h('path', { d: 'M 0 0 L 10 5 L 0 10 z', fill: '#fdba74' })
                  )
                ),
                h('rect', { width: 640, height: 270, fill: '#020617' }),
                h('polygon', { points: '0,0 640,0 548,270 92,270', fill: 'url(#se-cabin-wall)' }),
                h('polygon', { points: '226,52 414,52 548,270 92,270', fill: 'url(#se-cabin-floor)', stroke: '#475569', strokeWidth: 2 }),
                h('g', { opacity: 0.55, fill: 'none', stroke: '#475569', strokeWidth: 2, 'aria-hidden': 'true' },
                  h('polyline', { points: '205,72 435,72 488,158 152,158 205,72' }),
                  h('polyline', { points: '165,116 475,116 520,218 120,218 165,116' }),
                  h('line', { x1: 226, y1: 52, x2: 92, y2: 270 }),
                  h('line', { x1: 414, y1: 52, x2: 548, y2: 270 })
                ),
                h('polygon', { points: '0,78 164,112 120,218 0,250', fill: '#0c4a6e', opacity: 0.18, 'aria-hidden': 'true' }),
                h('polygon', { points: '640,78 476,112 520,218 640,250', fill: '#312e81', opacity: 0.18, 'aria-hidden': 'true' }),
                h('line', { x1: 110, y1: 250, x2: 278, y2: 56, stroke: '#67e8f9', strokeWidth: 5 }),
                h('line', { x1: 530, y1: 250, x2: 362, y2: 56, stroke: '#67e8f9', strokeWidth: 5 }),
                h('line', { x1: 110, y1: 250, x2: 278, y2: 56, stroke: '#ecfeff', strokeWidth: 1 }),
                h('line', { x1: 530, y1: 250, x2: 362, y2: 56, stroke: '#ecfeff', strokeWidth: 1 }),
                h('polyline', { 'data-spaceexplorer-cabin-route': 'true', points: '105,211 253,160 386,120 535,81', fill: 'none', stroke: '#64748b', strokeWidth: 3, strokeDasharray: '7 7', 'aria-hidden': 'true' }),
                directGentlePrediction.valid && h('line', {
                  'data-spaceexplorer-direct-route': routeMode,
                  'data-route-safety': predictionMode === 'challenge' ? 'hidden' : directGentlePrediction.controlled ? 'controlled' : 'recovery',
                  x1: positionRoutePoint.x, y1: positionRoutePoint.y,
                  x2: targetRoutePoint.x, y2: targetRoutePoint.y,
                  stroke: predictionMode === 'challenge' ? '#cbd5e1' : directGentlePrediction.controlled ? '#86efac' : '#fb923c', strokeWidth: 4, strokeDasharray: '10 7', strokeLinecap: 'round',
                  opacity: routeMode === 'staged' ? 0.38 : 0.9, 'aria-hidden': 'true'
                }),
                routeMode === 'staged' && activeRoutePlan.valid && h('g', {
                  'data-spaceexplorer-staged-route-visual': 'true',
                  'aria-hidden': 'true'
                },
                  h('polyline', { points: stagedRoutePointString, fill: 'none', stroke: '#0891b2', strokeWidth: 12, strokeLinecap: 'round', strokeLinejoin: 'round', opacity: 0.28 }),
                  h('polyline', { points: stagedRoutePointString, fill: 'none', stroke: '#a5f3fc', strokeWidth: 5, strokeDasharray: '9 6', strokeLinecap: 'round', strokeLinejoin: 'round' })
                ),
                motionTrace && h('g', { 'data-spaceexplorer-interior-trace': motionTrace.controlled ? 'controlled' : 'overshoot', 'data-trace-condition': motionTrace.condition.id, 'aria-hidden': 'true' },
                  h('path', { d: motionTrace.path, fill: 'none', stroke: motionTrace.controlled ? '#22c55e' : '#f97316', strokeWidth: 12, strokeLinecap: 'round', opacity: 0.22 }),
                  h('path', { d: motionTrace.path, pathLength: 1, className: 'se-motion-trace', fill: 'none', stroke: motionTrace.controlled ? '#bbf7d0' : '#fed7aa', strokeWidth: 5, strokeLinecap: 'round', markerEnd: 'url(#se-motion-arrow)' })
                ),
                INTERIOR_ZONES.map(function(zone) {
                  var box = zoneLayout[zone.id];
                  var current = zone.id === positionZone.id;
                  var target = zone.id === targetZone.id;
                  var nextBrake = routeMode === 'staged' && nextBrakeZone && zone.id === nextBrakeZone.id;
                  var complete = !!tasks[zone.id];
                  var zoneState = current ? 'current' : target ? 'final' : nextBrake ? 'next-brake' : complete ? 'complete' : 'available';
                  var fill = current ? '#166534' : nextBrake && !target ? '#155e75' : target ? '#6d28d9' : complete ? '#0f766e' : '#1e293b';
                  var stroke = current ? '#86efac' : nextBrake && !target ? '#a5f3fc' : target ? '#ddd6fe' : complete ? '#5eead4' : '#94a3b8';
                  var visualLabel = zone.id === 'engineering' ? 'Eng' : zone.short;
                  return h('g', { key: zone.id, 'data-spaceexplorer-zone-state': zoneState },
                    h('rect', { x: box.x, y: box.y, width: box.w, height: box.h, rx: 7, fill: fill, stroke: stroke, strokeWidth: current || target || nextBrake ? 4 : 3 }),
                    h('text', { 'data-spaceexplorer-svg-label': 'zone', 'data-spaceexplorer-svg-zone-label': zone.id, x: box.x + box.w / 2, y: box.y + box.h / 2 + 9, textAnchor: 'middle', fill: '#f8fafc', fontSize: 32, fontWeight: 700 }, visualLabel),
                    current && h('path', { d: 'M ' + (box.x + 14) + ' ' + (box.y + box.h - 9) + ' H ' + (box.x + box.w - 14), stroke: '#dcfce7', strokeWidth: 5, strokeLinecap: 'round' }),
                    target && !current && h('path', { d: 'M ' + (box.x + box.w - 16) + ' ' + (box.y + 7) + ' l 8 8 l -8 8 l -8 -8 z', fill: '#f5f3ff' }),
                    nextBrake && !current && h('circle', { 'data-spaceexplorer-next-brake-point': zone.id, cx: box.x + box.w - 15, cy: box.y + 15, r: 12, fill: 'none', stroke: '#ecfeff', strokeWidth: 4 }),
                    complete && !current && !target && !nextBrake && h('path', { d: 'M ' + (box.x + box.w - 24) + ' ' + (box.y + 16) + ' l 5 5 l 10 -12', fill: 'none', stroke: '#ccfbf1', strokeWidth: 4, strokeLinecap: 'round', strokeLinejoin: 'round' })
                  );
                }),
                h('g', {
                  'data-spaceexplorer-astronaut-state': activeRecovery ? 'drifting' : 'secured',
                  transform: 'translate(' + astronautRoutePoint.x + ' ' + (astronautRoutePoint.y - 17) + ') rotate(' + (activeRecovery ? 24 : condition.id === 'maneuver' ? 10 : -6) + ')',
                  'aria-hidden': 'true'
                },
                  h('circle', { cx: 0, cy: -8, r: 6, fill: '#f8fafc', stroke: activeRecovery ? '#fdba74' : '#67e8f9', strokeWidth: 3 }),
                  h('path', { d: 'M 0 -2 L 0 13 M -10 3 L 10 3 M 0 13 L -8 23 M 0 13 L 8 23', fill: 'none', stroke: '#f8fafc', strokeWidth: 4, strokeLinecap: 'round' }),
                  payload.id !== 'none' && h('g', { 'data-spaceexplorer-payload-marker': payload.id },
                    h('line', { x1: 8, y1: 7, x2: 18, y2: 14, stroke: '#fde68a', strokeWidth: 2, strokeDasharray: '3 2' }),
                    h('rect', { x: 16, y: 10, width: payload.id === 'toolcase' ? 18 : 14, height: payload.id === 'toolcase' ? 13 : 10, rx: 3, fill: '#713f12', stroke: '#fde68a', strokeWidth: 3 })
                  )
                ),
                motionTrace && !motionTrace.controlled && h('g', { 'data-spaceexplorer-interior-overshoot-marker': 'true', 'aria-hidden': 'true' },
                  h('circle', { cx: motionTrace.end.x, cy: motionTrace.end.y, r: 11, fill: '#431407', stroke: '#fdba74', strokeWidth: 3 }),
                  h('line', { x1: motionTrace.end.x - 5, y1: motionTrace.end.y - 5, x2: motionTrace.end.x + 5, y2: motionTrace.end.y + 5, stroke: '#ffedd5', strokeWidth: 3 }),
                  h('line', { x1: motionTrace.end.x + 5, y1: motionTrace.end.y - 5, x2: motionTrace.end.x - 5, y2: motionTrace.end.y + 5, stroke: '#ffedd5', strokeWidth: 3 })
                ),
                visibleActivityResult && h('g', {
                  'data-spaceexplorer-work-marker': visibleActivityResult.controlled ? 'secured' : 'recovery',
                  'aria-hidden': 'true'
                },
                  h('path', {
                    d: 'M ' + activityRoutePoint.x + ' ' + activityRoutePoint.y + ' Q ' + ((activityRoutePoint.x + activityMarkerPoint.x) / 2) + ' ' + (Math.min(activityRoutePoint.y, activityMarkerPoint.y) - 18) + ' ' + activityMarkerPoint.x + ' ' + activityMarkerPoint.y,
                    pathLength: 1,
                    className: 'se-motion-trace',
                    fill: 'none',
                    stroke: visibleActivityResult.controlled ? '#67e8f9' : '#fdba74',
                    strokeWidth: 4,
                    strokeDasharray: visibleActivityResult.controlled ? '4 3' : '8 6',
                    markerEnd: visibleActivityResult.controlled ? undefined : 'url(#se-work-arrow)'
                  }),
                  h('circle', { cx: activityRoutePoint.x, cy: activityRoutePoint.y, r: 5, fill: '#0f172a', stroke: visibleActivityResult.controlled ? '#a5f3fc' : '#fed7aa', strokeWidth: 3 }),
                  h('circle', { cx: activityMarkerPoint.x, cy: activityMarkerPoint.y, r: 13, fill: visibleActivityResult.controlled ? '#14532d' : '#431407', stroke: visibleActivityResult.controlled ? '#86efac' : '#fdba74', strokeWidth: 3 }),
                  visibleActivityResult.controlled
                    ? h('path', { d: 'M ' + (activityMarkerPoint.x - 6) + ' ' + activityMarkerPoint.y + ' l 4 5 l 9 -11', fill: 'none', stroke: '#dcfce7', strokeWidth: 3, strokeLinecap: 'round', strokeLinejoin: 'round' })
                    : h('g', null,
                        h('line', { x1: activityMarkerPoint.x - 5, y1: activityMarkerPoint.y - 5, x2: activityMarkerPoint.x + 5, y2: activityMarkerPoint.y + 5, stroke: '#ffedd5', strokeWidth: 3 }),
                        h('line', { x1: activityMarkerPoint.x + 5, y1: activityMarkerPoint.y - 5, x2: activityMarkerPoint.x - 5, y2: activityMarkerPoint.y + 5, stroke: '#ffedd5', strokeWidth: 3 })
                      )
                ),
                h('text', { 'data-spaceexplorer-svg-label': 'title', x: 20, y: 38, fill: '#cffafe', fontSize: 32, fontWeight: 700 }, 'CABIN ROUTE'),
                h('rect', { x: 438, y: 3, width: 184, height: 46, rx: 7, fill: condition.id === 'maneuver' ? '#7c2d12' : '#14532d', stroke: condition.id === 'maneuver' ? '#fdba74' : '#86efac', strokeWidth: 3, 'aria-hidden': 'true' }),
                h('text', { 'data-spaceexplorer-svg-label': 'condition', x: 530, y: 38, textAnchor: 'middle', fill: condition.id === 'maneuver' ? '#ffedd5' : '#dcfce7', fontSize: 32, fontWeight: 700 }, condition.id === 'maneuver' ? 'MANEUVER' : 'STABLE')
              ),
              viewMode === 'compartment' && h('svg', {
                id: 'se-interior-visual-panel',
                viewBox: '0 0 640 270',
                className: 'block h-auto w-full',
                role: 'img',
                tabIndex: -1,
                'aria-labelledby': 'se-compartment-visual-title',
                'aria-describedby': 'se-compartment-visual-desc',
                'data-spaceexplorer-interior-visual': 'compartment',
                'data-spaceexplorer-compartment-view': 'true',
                'data-spaceexplorer-compartment-visual': positionZone.id,
                'data-spaceexplorer-work-diagram': positionZone.id,
                'data-spaceexplorer-work-visual': workVisualState
              },
                h('title', { id: 'se-compartment-visual-title' }, positionZone.name + ' interior close-up'),
                h('desc', { id: 'se-compartment-visual-desc' },
                  'A close-up inside ' + positionZone.name + ' with fixed handrails, labeled work equipment, a floating object, and the astronaut. ' +
                  (workVisualActive
                    ? 'Focused work view: route direction labels are hidden while the restraint setup is examined. '
                    : 'The flight-deck side leads to ' + (flightSideZone ? flightSideZone.name : 'an end cap') + '. The engineering side leads to ' + (engineeringSideZone ? engineeringSideZone.name : 'an end cap') + '. ' +
                      (navigationDirection ? 'The next route cue points toward the ' + navigationDirection + ' side for ' + movementTargetZone.name + '. ' : 'The current compartment is the selected destination. ')) +
                  'Cabin condition: ' + condition.label + '. Payload: ' + payload.label + '. ' +
                  (activeRecovery ? 'The astronaut is drifting and the nearest handrail is highlighted for recovery.' : positionZone.challenge) +
                  (workVisualDescription ? ' ' + workVisualDescription : '')
                ),
                h('defs', null,
                  h('linearGradient', { id: 'se-closeup-back-wall', x1: '0', y1: '0', x2: '0', y2: '1' },
                    h('stop', { offset: '0%', stopColor: '#1e3a5f' }),
                    h('stop', { offset: '100%', stopColor: '#0f172a' })
                  ),
                  h('linearGradient', { id: 'se-closeup-floor', x1: '0', y1: '0', x2: '1', y2: '0' },
                    h('stop', { offset: '0%', stopColor: '#111827' }),
                    h('stop', { offset: '50%', stopColor: '#334155' }),
                    h('stop', { offset: '100%', stopColor: '#111827' })
                  ),
                  h('marker', { id: 'se-closeup-nav-arrow', viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto' },
                    h('path', { d: 'M 0 0 L 10 5 L 0 10 z', fill: '#a5f3fc' })
                  ),
                  h('marker', { id: 'se-closeup-drift-arrow', viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto' },
                    h('path', { d: 'M 0 0 L 10 5 L 0 10 z', fill: '#fdba74' })
                  )
                ),
                h('rect', { width: 640, height: 270, fill: '#020617' }),
                h('polygon', { points: '0,0 640,0 490,62 150,62', fill: '#172033', stroke: '#64748b', strokeWidth: 2 }),
                h('polygon', { points: '150,62 490,62 560,230 80,230', fill: 'url(#se-closeup-back-wall)', stroke: '#64748b', strokeWidth: 2 }),
                h('polygon', { points: '0,0 150,62 80,230 0,270', fill: '#0f2744', stroke: '#475569', strokeWidth: 2 }),
                h('polygon', { points: '640,0 490,62 560,230 640,270', fill: '#1e1b4b', stroke: '#475569', strokeWidth: 2 }),
                h('polygon', { points: '80,230 560,230 640,270 0,270', fill: 'url(#se-closeup-floor)', stroke: '#64748b', strokeWidth: 2 }),
                h('g', { fill: 'none', stroke: '#64748b', strokeWidth: 2, opacity: 0.75, 'aria-hidden': 'true' },
                  h('line', { x1: 185, y1: 62, x2: 150, y2: 230 }),
                  h('line', { x1: 250, y1: 62, x2: 235, y2: 230 }),
                  h('line', { x1: 390, y1: 62, x2: 405, y2: 230 }),
                  h('line', { x1: 455, y1: 62, x2: 490, y2: 230 }),
                  h('line', { x1: 112, y1: 150, x2: 528, y2: 150 })
                ),
                h('g', { 'data-spaceexplorer-compartment-hatch': 'flightdeck', 'data-spaceexplorer-hatch-context': workVisualActive ? 'muted' : 'navigation', opacity: workVisualActive ? 0.36 : flightSideZone ? 1 : 0.48 },
                  h('rect', { x: 24, y: 78, width: 116, height: 142, rx: 50, fill: '#0f172a', stroke: navigationDirection === 'flightdeck' ? '#a5f3fc' : '#94a3b8', strokeWidth: navigationDirection === 'flightdeck' ? 6 : 3 }),
                  h('rect', { x: 42, y: 95, width: 80, height: 108, rx: 35, fill: '#020617', stroke: '#475569', strokeWidth: 2 }),
                  h('line', { x1: 82, y1: 102, x2: 82, y2: 196, stroke: '#64748b', strokeWidth: 3 }),
                  !workVisualActive && h('text', { 'data-spaceexplorer-svg-label': 'flight-hatch', x: 82, y: 158, textAnchor: 'middle', fill: '#e2e8f0', fontSize: 32, fontWeight: 700 }, getInteriorCompactZoneLabel(flightSideZone))
                ),
                h('g', { 'data-spaceexplorer-compartment-hatch': 'engineering', 'data-spaceexplorer-hatch-context': workVisualActive ? 'muted' : 'navigation', opacity: workVisualActive ? 0.36 : engineeringSideZone ? 1 : 0.48 },
                  h('rect', { x: 500, y: 78, width: 116, height: 142, rx: 50, fill: '#0f172a', stroke: navigationDirection === 'engineering' ? '#a5f3fc' : '#94a3b8', strokeWidth: navigationDirection === 'engineering' ? 6 : 3 }),
                  h('rect', { x: 518, y: 95, width: 80, height: 108, rx: 35, fill: '#020617', stroke: '#475569', strokeWidth: 2 }),
                  h('line', { x1: 558, y1: 102, x2: 558, y2: 196, stroke: '#64748b', strokeWidth: 3 }),
                  !workVisualActive && h('text', { 'data-spaceexplorer-svg-label': 'engineering-hatch', x: 558, y: 158, textAnchor: 'middle', fill: '#e2e8f0', fontSize: 32, fontWeight: 700 }, getInteriorCompactZoneLabel(engineeringSideZone))
                ),
                navigationDirection && !workVisualActive && h('g', { 'data-spaceexplorer-compartment-next-direction': navigationDirection, 'aria-hidden': 'true' },
                  h('line', {
                    x1: 320, y1: 53, x2: navigationDirection === 'flightdeck' ? 156 : 484, y2: 53,
                    stroke: '#a5f3fc', strokeWidth: 5, strokeLinecap: 'round', markerEnd: 'url(#se-closeup-nav-arrow)'
                  }),
                  h('text', { 'data-spaceexplorer-svg-label': 'next-cue', x: 320, y: 80, textAnchor: 'middle', fill: '#cffafe', fontSize: 32, fontWeight: 700 }, 'NEXT: ' + getInteriorCompactZoneLabel(movementTargetZone))
                ),
                positionId === 'flightdeck' && h('g', { 'data-spaceexplorer-fixed-reference': 'attitude-display' },
                  h('rect', { x: 218, y: 91, width: 204, height: 94, rx: 10, fill: '#082f49', stroke: '#67e8f9', strokeWidth: 3 }),
                  h('text', { 'data-spaceexplorer-svg-label': 'equipment', x: 320, y: 116, textAnchor: 'middle', fill: '#ecfeff', fontSize: 32, fontWeight: 700 }, 'ATTITUDE'),
                  h('circle', { cx: 286, cy: 149, r: 24, fill: '#0f172a', stroke: '#a5f3fc', strokeWidth: 3 }),
                  h('line', { x1: 286, y1: 125, x2: 286, y2: 173, stroke: '#86efac', strokeWidth: 3 }),
                  h('line', { x1: 262, y1: 149, x2: 310, y2: 149, stroke: '#fdba74', strokeWidth: 3 }),
                  h('path', { d: 'M 339 161 L 386 135 L 377 154', fill: 'none', stroke: '#a5f3fc', strokeWidth: 5, strokeLinecap: 'round', strokeLinejoin: 'round' }),
                  h('text', { 'data-spaceexplorer-svg-label': 'fixed-cue', x: 373, y: 181, textAnchor: 'middle', fill: '#cffafe', fontSize: 32, fontWeight: 700 }, 'FWD')
                ),
                positionId === 'flightdeck' && h('g', { 'data-spaceexplorer-compartment-hazard': 'tablet', 'data-spaceexplorer-work-object-state': workObjectState, transform: 'translate(457 121) rotate(14)', fill: 'none', stroke: workObjectStroke, strokeWidth: 3 },
                  h('rect', { x: -20, y: -13, width: 40, height: 27, rx: 5, fill: workObjectFill }),
                  h('line', { x1: -12, y1: -5, x2: 11, y2: -5 }),
                  h('line', { x1: -12, y1: 3, x2: 5, y2: 3 })
                ),
                positionId === 'lab' && h('g', { 'data-spaceexplorer-fixed-reference': 'rack-and-rail' },
                  h('rect', { x: 213, y: 86, width: 214, height: 107, rx: 9, fill: '#083344', stroke: '#67e8f9', strokeWidth: 3 }),
                  h('text', { 'data-spaceexplorer-svg-label': 'equipment', x: 320, y: 113, textAnchor: 'middle', fill: '#ecfeff', fontSize: 32, fontWeight: 700 }, 'RACK LAB-2'),
                  h('line', { x1: 232, y1: 131, x2: 408, y2: 131, stroke: '#64748b', strokeWidth: 3 }),
                  [258, 292, 326, 360, 394].map(function(x) { return h('circle', { key: x, cx: x, cy: 158, r: 10, fill: '#164e63', stroke: '#a5f3fc', strokeWidth: 2 }); }),
                  h('line', { 'data-spaceexplorer-compartment-restraint': 'rail-04', x1: 235, y1: 181, x2: 405, y2: 181, stroke: '#67e8f9', strokeWidth: 7, strokeLinecap: 'round' }),
                  h('text', { 'data-spaceexplorer-svg-label': 'fixed-cue', x: 320, y: 184, textAnchor: 'middle', fill: '#cffafe', fontSize: 32, fontWeight: 700 }, 'RAIL 04')
                ),
                positionId === 'lab' && h('g', { 'data-spaceexplorer-compartment-hazard': 'specimen', 'data-spaceexplorer-work-object-state': workObjectState, transform: 'translate(462 122) rotate(-12)', fill: 'none', stroke: workObjectStroke, strokeWidth: 3 },
                  h('path', { d: 'M -18 -18 Q 0 -26 18 -18 L 14 18 Q 0 25 -14 18 Z', fill: workObjectFill }),
                  h('circle', { cx: 0, cy: 1, r: 7 })
                ),
                positionId === 'medbay' && h('g', { 'data-spaceexplorer-fixed-reference': 'patient-restraint' },
                  h('rect', { x: 208, y: 91, width: 224, height: 98, rx: 40, fill: '#312e81', stroke: '#c4b5fd', strokeWidth: 3 }),
                  h('text', { 'data-spaceexplorer-svg-label': 'equipment', x: 320, y: 116, textAnchor: 'middle', fill: '#f5f3ff', fontSize: 32, fontWeight: 700 }, 'PATIENT RESTRAINT'),
                  h('circle', { cx: 265, cy: 151, r: 15, fill: '#0f172a', stroke: '#e2e8f0', strokeWidth: 3 }),
                  h('path', { d: 'M 282 151 H 374 M 315 136 V 169 M 348 136 V 169', fill: 'none', stroke: '#e2e8f0', strokeWidth: 5, strokeLinecap: 'round' }),
                  h('text', { 'data-spaceexplorer-svg-label': 'fixed-cue', x: 243, y: 185, textAnchor: 'middle', fill: '#ddd6fe', fontSize: 32, fontWeight: 700 }, 'HEAD'),
                  h('text', { 'data-spaceexplorer-svg-label': 'fixed-cue', x: 395, y: 185, textAnchor: 'middle', fill: '#ddd6fe', fontSize: 32, fontWeight: 700 }, 'FEET'),
                  h('line', { 'data-spaceexplorer-compartment-restraint': 'caregiver-grip', x1: 223, y1: 128, x2: 223, y2: 170, stroke: '#67e8f9', strokeWidth: 7, strokeLinecap: 'round' }),
                  h('line', { 'data-spaceexplorer-compartment-restraint': 'caregiver-grip', x1: 417, y1: 128, x2: 417, y2: 170, stroke: '#67e8f9', strokeWidth: 7, strokeLinecap: 'round' })
                ),
                positionId === 'medbay' && h('g', { 'data-spaceexplorer-compartment-hazard': 'medical-kit', 'data-spaceexplorer-work-object-state': workObjectState, transform: 'translate(467 116) rotate(11)', fill: 'none', stroke: workObjectStroke, strokeWidth: 3 },
                  h('rect', { x: -19, y: -15, width: 38, height: 30, rx: 6, fill: workObjectFill }),
                  h('path', { d: 'M -8 0 H 8 M 0 -8 V 8', stroke: '#ffedd5', strokeWidth: 4 })
                ),
                positionId === 'engineering' && h('g', { 'data-spaceexplorer-fixed-reference': 'torque-panel' },
                  h('rect', { x: 214, y: 85, width: 212, height: 108, rx: 9, fill: '#1e293b', stroke: '#94a3b8', strokeWidth: 3 }),
                  h('text', { 'data-spaceexplorer-svg-label': 'equipment', x: 320, y: 112, textAnchor: 'middle', fill: '#f8fafc', fontSize: 32, fontWeight: 700 }, 'OXYGEN SCRUBBER'),
                  h('circle', { cx: 272, cy: 150, r: 27, fill: '#0f172a', stroke: '#67e8f9', strokeWidth: 3 }),
                  h('circle', { cx: 272, cy: 150, r: 12, fill: 'none', stroke: '#a5f3fc', strokeWidth: 3, strokeDasharray: '5 4' }),
                  h('path', { d: 'M 334 164 A 31 31 0 1 1 386 139', fill: 'none', stroke: '#fdba74', strokeWidth: 5, markerEnd: 'url(#se-closeup-drift-arrow)' }),
                  h('text', { 'data-spaceexplorer-svg-label': 'fixed-cue', x: 365, y: 187, textAnchor: 'middle', fill: '#fed7aa', fontSize: 32, fontWeight: 700 }, 'TORQUE'),
                  h('path', { 'data-spaceexplorer-compartment-restraint': 'foot-restraint', d: 'M 286 201 H 354 M 302 193 V 216 M 338 193 V 216', fill: 'none', stroke: '#67e8f9', strokeWidth: 6, strokeLinecap: 'round' })
                ),
                positionId === 'engineering' && h('g', { 'data-spaceexplorer-compartment-hazard': 'tool-pouch', 'data-spaceexplorer-work-object-state': workObjectState, transform: 'translate(464 120) rotate(-16)', fill: 'none', stroke: workObjectStroke, strokeWidth: 3 },
                  h('path', { d: 'M -21 -14 H 21 L 16 17 H -16 Z', fill: workObjectFill }),
                  h('line', { x1: -12, y1: -3, x2: 12, y2: -3 }),
                  h('line', { x1: 0, y1: -12, x2: 0, y2: 12 })
                ),
                h('g', { 'data-spaceexplorer-compartment-restraint': activeRecovery ? 'recovery-rail' : 'cabin-rails', fill: 'none', stroke: activeRecovery ? '#fdba74' : '#67e8f9', strokeLinecap: 'round' },
                  h('line', { x1: 158, y1: 67, x2: 482, y2: 67, strokeWidth: activeRecovery ? 9 : 7 }),
                  h('line', { x1: 154, y1: 225, x2: 486, y2: 225, strokeWidth: activeRecovery ? 9 : 7 }),
                  [205, 282, 358, 435].map(function(x) { return h('line', { key: x, x1: x, y1: 217, x2: x, y2: 234, strokeWidth: 4 }); })
                ),
                workVisualState === 'setup' && h('g', { 'data-spaceexplorer-work-setup': 'plan', 'aria-hidden': 'true' },
                  h('line', { 'data-spaceexplorer-work-stabilization': 'planned', x1: workDiagram.primary.x, y1: workDiagram.primary.y, x2: workDiagram.primary.contactX, y2: workDiagram.primary.contactY, stroke: '#a5f3fc', strokeWidth: 5, strokeDasharray: '6 5', strokeLinecap: 'round' }),
                  h('line', { 'data-spaceexplorer-work-stabilization': 'planned', x1: workDiagram.secondary.x, y1: workDiagram.secondary.y, x2: workDiagram.secondary.contactX, y2: workDiagram.secondary.contactY, stroke: '#a5f3fc', strokeWidth: 5, strokeDasharray: '6 5', strokeLinecap: 'round' }),
                  h('circle', { 'data-spaceexplorer-work-anchor': 'primary', 'data-work-anchor-label': workDiagram.primary.label, cx: workDiagram.primary.x, cy: workDiagram.primary.y, r: 9, fill: '#0f172a', stroke: '#a5f3fc', strokeWidth: 4 }),
                  h('circle', { 'data-spaceexplorer-work-anchor': 'secondary', 'data-work-anchor-label': workDiagram.secondary.label, cx: workDiagram.secondary.x, cy: workDiagram.secondary.y, r: 9, fill: '#0f172a', stroke: '#a5f3fc', strokeWidth: 4 }),
                  h('line', { 'data-spaceexplorer-work-tether': 'planned', 'data-work-tether-label': workDiagram.tether.label, x1: workDiagram.tether.anchorX, y1: workDiagram.tether.anchorY, x2: workDiagram.tether.objectX, y2: workDiagram.tether.objectY, stroke: '#a5f3fc', strokeWidth: 4, strokeDasharray: '6 5', strokeLinecap: 'round' })
                ),
                workVisualState === 'rotation' && h('g', { 'data-spaceexplorer-work-setup': 'one-point', 'aria-hidden': 'true' },
                  h('line', { 'data-spaceexplorer-work-tether': 'one-point', x1: workDiagram.quick.x, y1: workDiagram.quick.y, x2: workDiagram.quick.contactX, y2: workDiagram.quick.contactY, stroke: '#fdba74', strokeWidth: 6, strokeLinecap: 'round' }),
                  h('circle', { 'data-spaceexplorer-work-anchor': 'primary', 'data-work-anchor-label': workDiagram.quick.label, cx: workDiagram.quick.x, cy: workDiagram.quick.y, r: 10, fill: '#431407', stroke: '#fdba74', strokeWidth: 4 }),
                  h('path', { 'data-spaceexplorer-work-rotation': 'one-point', d: 'M 285 177 A 44 44 0 1 1 360 211', fill: 'none', stroke: '#fdba74', strokeWidth: 6, strokeDasharray: '8 5', markerEnd: 'url(#se-closeup-drift-arrow)' }),
                  h('path', { 'data-spaceexplorer-work-loose-object': positionZone.workObject, d: 'M ' + workDiagram.tether.objectX + ' ' + workDiagram.tether.objectY + ' Q ' + Math.min(600, workDiagram.tether.objectX + 32) + ' ' + Math.max(55, workDiagram.tether.objectY - 18) + ' ' + Math.min(610, workDiagram.tether.objectX + 58) + ' ' + Math.max(45, workDiagram.tether.objectY - 43), pathLength: 1, className: 'se-motion-trace', fill: 'none', stroke: '#fdba74', strokeWidth: 5, strokeDasharray: '7 5', markerEnd: 'url(#se-closeup-drift-arrow)' })
                ),
                workVisualState === 'stabilized' && h('g', { 'data-spaceexplorer-work-setup': 'two-point', 'data-spaceexplorer-work-stabilization': 'two-point', 'aria-hidden': 'true' },
                  h('line', { 'data-spaceexplorer-work-stabilization': 'two-point', x1: workDiagram.primary.x, y1: workDiagram.primary.y, x2: workDiagram.primary.contactX, y2: workDiagram.primary.contactY, stroke: '#67e8f9', strokeWidth: 6, strokeLinecap: 'round' }),
                  h('line', { 'data-spaceexplorer-work-stabilization': 'two-point', x1: workDiagram.secondary.x, y1: workDiagram.secondary.y, x2: workDiagram.secondary.contactX, y2: workDiagram.secondary.contactY, stroke: '#67e8f9', strokeWidth: 6, strokeLinecap: 'round' }),
                  h('circle', { 'data-spaceexplorer-work-anchor': 'primary', 'data-work-anchor-label': workDiagram.primary.label, cx: workDiagram.primary.x, cy: workDiagram.primary.y, r: 10, fill: '#14532d', stroke: '#86efac', strokeWidth: 4 }),
                  h('circle', { 'data-spaceexplorer-work-anchor': 'secondary', 'data-work-anchor-label': workDiagram.secondary.label, cx: workDiagram.secondary.x, cy: workDiagram.secondary.y, r: 10, fill: '#14532d', stroke: '#86efac', strokeWidth: 4 }),
                  h('line', { 'data-spaceexplorer-work-tether': 'secured-object', 'data-work-tether-label': workDiagram.tether.label, x1: workDiagram.tether.anchorX, y1: workDiagram.tether.anchorY, x2: workDiagram.tether.objectX, y2: workDiagram.tether.objectY, stroke: '#86efac', strokeWidth: 5, strokeLinecap: 'round' }),
                  h('path', { d: 'M ' + (workDiagram.tether.objectX + 16) + ' ' + (workDiagram.tether.objectY - 22) + ' l 8 8 l 16 -20', fill: 'none', stroke: '#bbf7d0', strokeWidth: 6, strokeLinecap: 'round', strokeLinejoin: 'round' })
                ),
                activeRecovery && h('g', { 'data-spaceexplorer-compartment-hazard': 'drift', 'aria-hidden': 'true' },
                  h('path', { d: 'M 292 194 Q 386 166 476 106', pathLength: 1, className: 'se-motion-trace', fill: 'none', stroke: '#fdba74', strokeWidth: 6, strokeDasharray: '9 6', markerEnd: 'url(#se-closeup-drift-arrow)' }),
                  h('text', { 'data-spaceexplorer-svg-label': 'drift', x: 455, y: 101, textAnchor: 'middle', fill: '#ffedd5', fontSize: 32, fontWeight: 700 }, 'DRIFT')
                ),
                h('g', {
                  'data-spaceexplorer-compartment-astronaut': activeRecovery ? 'drifting' : workVisualState === 'rotation' ? 'pivoting' : 'secured',
                  transform: 'translate(320 205) rotate(' + (activeRecovery ? 23 : workVisualState === 'rotation' ? 18 : condition.id === 'maneuver' ? 9 : -5) + ')',
                  fill: 'none',
                  stroke: '#f8fafc',
                  strokeWidth: 5,
                  strokeLinecap: 'round',
                  'aria-hidden': 'true'
                },
                  h('circle', { cx: 0, cy: -30, r: 12, fill: '#e2e8f0', stroke: activeRecovery || workVisualState === 'rotation' ? '#fdba74' : '#67e8f9', strokeWidth: 4 }),
                  h('path', { d: 'M 0 -17 V 17 M -23 -5 L 22 4 M 0 17 L -18 40 M 0 17 L 20 37' }),
                  payload.id !== 'none' && h('g', { 'data-spaceexplorer-payload-marker': payload.id },
                    h('line', { x1: 18, y1: 6, x2: 34, y2: 20, stroke: '#fde68a', strokeWidth: 3, strokeDasharray: '5 3' }),
                    h('rect', { x: 31, y: 16, width: payload.id === 'toolcase' ? 28 : 22, height: payload.id === 'toolcase' ? 20 : 16, rx: 4, fill: '#713f12', stroke: '#fde68a', strokeWidth: 3 })
                  )
                ),
                workVisualActive && h('g', { 'data-spaceexplorer-work-visual-label': workVisualState, 'aria-hidden': 'true' },
                  h('rect', { x: 160, y: 47, width: 270, height: 41, rx: 8, fill: workVisualState === 'rotation' ? '#7c2d12' : workVisualState === 'stabilized' ? '#14532d' : '#164e63', stroke: workVisualState === 'rotation' ? '#fdba74' : workVisualState === 'stabilized' ? '#86efac' : '#a5f3fc', strokeWidth: 3 }),
                  h('text', { 'data-spaceexplorer-svg-label': 'work-state', x: 295, y: 79, textAnchor: 'middle', fill: '#f8fafc', fontSize: 32, fontWeight: 700 }, workVisualLabel)
                ),
                h('text', { 'data-spaceexplorer-svg-label': 'title', x: 18, y: 37, fill: '#cffafe', fontSize: 32, fontWeight: 700 }, (workVisualActive ? getInteriorCompactZoneLabel(positionZone) : positionZone.name).toUpperCase()),
                h('rect', { x: 438, y: 4, width: 184, height: 44, rx: 7, fill: condition.id === 'maneuver' ? '#7c2d12' : '#14532d', stroke: condition.id === 'maneuver' ? '#fdba74' : '#86efac', strokeWidth: 3, 'aria-hidden': 'true' }),
                h('text', { 'data-spaceexplorer-svg-label': 'condition', x: 530, y: 37, textAnchor: 'middle', fill: condition.id === 'maneuver' ? '#ffedd5' : '#dcfce7', fontSize: 32, fontWeight: 700 }, condition.id === 'maneuver' ? 'MANEUVER' : 'STABLE'),
                !workVisualActive && h('text', { 'data-spaceexplorer-svg-label': 'flight-side', x: 105, y: 258, textAnchor: 'middle', fill: '#e2e8f0', fontSize: 32, fontWeight: 700 }, flightSideZone ? '\u25C0 ' + getInteriorCompactZoneLabel(flightSideZone) : 'END CAP'),
                !workVisualActive && h('text', { 'data-spaceexplorer-svg-label': 'engineering-side', x: 535, y: 258, textAnchor: 'middle', fill: '#e2e8f0', fontSize: 32, fontWeight: 700 }, engineeringSideZone ? getInteriorCompactZoneLabel(engineeringSideZone) + ' \u25B6' : 'END CAP')
              ),
              h('div', { className: 'grid grid-cols-2 gap-2 border-t border-slate-600 p-2 text-[0.6875rem]' },
                workVisualActive && h('div', { 'data-spaceexplorer-worksite': positionZone.id, className: 'col-span-2 border-b border-cyan-900 pb-1' }, h('span', { className: 'text-slate-300' }, 'Worksite: '), h('strong', { 'data-spaceexplorer-interior-position': positionZone.id, className: 'text-cyan-100' }, positionZone.name)),
                !workVisualActive && h('div', null, h('span', { className: 'text-slate-300' }, 'Current: '), h('strong', { 'data-spaceexplorer-interior-position': positionZone.id, className: 'text-green-200' }, positionZone.name)),
                !workVisualActive && h('div', { className: 'text-right' }, h('span', { className: 'text-slate-300' }, 'Final goal: '), h('strong', { 'data-spaceexplorer-final-target': targetZone.id, className: 'text-purple-200' }, targetZone.name)),
                h('div', { 'data-spaceexplorer-payload-status': payload.id, className: 'col-span-2 border-t border-slate-700 pt-1' }, h('span', { className: 'text-slate-300' }, 'Payload: '), h('strong', { className: 'text-yellow-100' }, payload.icon + ' ' + payload.label + ' \u2022 ' + payload.massKg + ' kg \u2022 ' + payload.inertiaFactor.toFixed(2) + '\u00D7 inertia')),
                activeRecovery && h('div', { 'data-spaceexplorer-drift-status': 'active', className: 'col-span-2 border-t border-amber-700 pt-1 font-bold text-amber-100' }, 'Status: drifting beyond ' + positionZone.name + ' \u2022 recovery response required'),
                routeMode === 'staged' && activeRoutePlan.valid && h('div', { 'data-spaceexplorer-active-next-brake': nextBrakeZone.id, className: 'col-span-2 border-t border-slate-700 pt-1' }, h('span', { className: 'text-slate-300' }, 'Next braking point: '), h('strong', { className: 'text-cyan-100' }, nextBrakeZone.name)),
                h('div', { className: 'col-span-2 border-t border-slate-700 pt-1' }, h('span', { className: 'text-slate-300' }, 'Condition: '), h('strong', { 'data-spaceexplorer-interior-condition-status': condition.id, className: condition.id === 'maneuver' ? 'text-orange-200' : 'text-green-200' }, condition.icon + ' ' + condition.label)),
                workVisualActive && h('div', { 'data-spaceexplorer-work-visual-summary': workVisualState, className: 'col-span-2 border-t border-cyan-800 pt-1 font-bold text-cyan-100' }, workVisualSummary),
                viewMode === 'route' && h('div', { 'data-spaceexplorer-route-legend': routeMode, className: 'col-span-2 border-t border-slate-700 pt-1 text-slate-200' }, routeMode === 'staged' && activeRoutePlan.valid ? 'Cyan segmented route = guided braking \u2022 bright ring = next braking point' : predictionMode === 'challenge' ? 'Neutral dashed line = direct route \u2022 outcome hidden until test' : directGentlePrediction.controlled ? 'Green dashed line = controlled direct route \u2022 cyan rails = handholds' : 'Amber dashed line = recovery-risk direct route \u2022 cyan rails = handholds'),
                motionTrace && h('div', { 'data-spaceexplorer-interior-trace-summary': motionTrace.controlled ? 'controlled' : 'overshoot', className: 'col-span-2 border-t border-slate-700 pt-1 font-bold ' + (motionTrace.controlled ? 'text-green-200' : 'text-orange-200') }, 'Last trace: ' + (lastResult.fromName || lastResult.fromId) + ' \u2192 ' + (lastResult.toName || lastResult.toId) + ' \u2022 ' + (motionTrace.controlled ? 'controlled stop' : 'overshoot and recovery'))
              ),
              viewMode === 'compartment' && !workVisualActive && h('div', {
                'data-spaceexplorer-orientation-challenge': positionZone.id,
                className: 'border-t border-slate-600 bg-slate-900/80 p-2.5'
              },
                activeRecovery
                  ? h('div', { className: 'rounded-md border border-amber-600 bg-amber-950/50 p-2 text-xs text-amber-100' },
                      h('strong', { className: 'block' }, 'Recovery has priority'),
                      h('span', { className: 'mt-1 block text-slate-100' }, 'Use the highlighted handrail to arrest the drift before checking local references.')
                    )
                  : h('div', null,
                      h('div', { className: 'flex flex-wrap items-center justify-between gap-1' },
                        h('strong', { className: 'text-xs text-cyan-100' }, 'Local reference check'),
                        h('span', { 'data-spaceexplorer-orientation-progress': String(orientationChecksCompleted), className: 'text-[0.6875rem] font-bold text-slate-200' }, orientationChecksCompleted + ' of ' + INTERIOR_ZONES.length + ' confirmed')
                      ),
                      h('p', { className: 'mt-1 text-xs leading-relaxed text-white' }, orientationChallenge.prompt),
                      h('div', { className: 'mt-2 space-y-1.5', role: 'group', 'aria-label': 'Local reference choices for ' + positionZone.name },
                        orientationChallenge.options.map(function(option) {
                          var selected = !!(orientationResult && orientationResult.choiceId === option.id);
                          var confirmed = !!(orientationResult && orientationResult.correct);
                          return h('button', {
                            key: option.id,
                            type: 'button',
                            disabled: confirmed,
                            'data-spaceexplorer-orientation-choice': option.id,
                            'aria-pressed': selected,
                            onClick: function() { tryInteriorOrientationChoice(option.id); },
                            className: 'w-full rounded-md border px-2.5 py-2 text-left text-xs font-bold ' +
                              (selected && orientationResult.correct
                                ? 'border-green-300 bg-green-800 text-white'
                                : selected
                                  ? 'border-amber-300 bg-amber-900 text-white'
                                  : 'border-slate-500 bg-slate-800 text-slate-100 hover:bg-slate-700')
                          }, option.label);
                        })
                      ),
                      orientationAttemptCount > 0 && h('p', { 'data-spaceexplorer-orientation-attempts': String(orientationAttemptCount), className: 'mt-2 text-[0.6875rem] text-slate-300' }, orientationAttemptCount + ' reference check' + (orientationAttemptCount === 1 ? '' : 's') + ' in this compartment'),
                      orientationResult && h('div', {
                        id: 'se-orientation-feedback',
                        tabIndex: -1,
                        role: 'status',
                        'aria-live': 'polite',
                        'aria-atomic': 'true',
                        'data-spaceexplorer-orientation-result': orientationResult.correct ? 'confirmed' : 'retry',
                        className: 'mt-2 rounded-md border p-2 ' + (orientationResult.correct ? 'border-green-500 bg-green-950/60' : 'border-amber-500 bg-amber-950/50')
                      },
                        h('strong', { className: 'block text-xs ' + (orientationResult.correct ? 'text-green-100' : 'text-amber-100') }, (orientationResult.correct ? '\u2713 ' : '\u21BA ') + orientationResult.status),
                        h('p', { className: 'mt-1 text-[0.6875rem] leading-relaxed text-slate-100' }, orientationResult.feedback),
                        h('p', { className: 'mt-1 text-[0.6875rem] leading-relaxed text-cyan-100' }, 'Why it works: ' + orientationResult.principle)
                      )
                    )
              )
            ),
            h('div', { className: 'space-y-3' },
              h('div', null,
                h('h3', { className: 'text-xs font-black text-white' }, '1. Choose a final compartment'),
                h('div', { className: 'se-interior-choice-grid mt-2 grid grid-cols-2 gap-2', role: 'group', 'aria-label': __alloT('stem.spaceexplorer.a11y_interior_destination', 'Interior destination') },
                  INTERIOR_ZONES.map(function(zone) {
                    var selected = zone.id === targetId;
                    return h('button', {
                      key: zone.id,
                      type: 'button',
                      disabled: !!activeRecovery,
                      'data-spaceexplorer-interior-target': zone.id,
                      'aria-pressed': selected,
                      onClick: function() { chooseInteriorTarget(zone.id); },
                      className: 'rounded-lg border p-2 text-left ' + (selected ? 'border-purple-300 bg-purple-800 text-white' : 'border-slate-500 bg-slate-800 text-slate-100 hover:bg-slate-700')
                    },
                      h('span', { className: 'block text-xs font-bold' }, zone.icon + ' ' + zone.name),
                      h('span', { className: 'mt-1 block text-[0.6875rem] text-slate-200' }, tasks[zone.id] ? 'Activity complete' : zone.activity)
                    );
                  })
                )
              ),
              h('div', null,
                h('h3', { className: 'text-xs font-black text-white' }, '2. Set the cabin condition'),
                h('div', { className: 'se-interior-choice-grid mt-2 grid grid-cols-2 gap-2', role: 'group', 'aria-label': __alloT('stem.spaceexplorer.a11y_cabin_condition', 'Cabin condition') },
                  INTERIOR_CONDITIONS.map(function(item) {
                    var selected = item.id === condition.id;
                    return h('button', {
                      key: item.id,
                      type: 'button',
                      disabled: !!activeRecovery,
                      'data-spaceexplorer-interior-condition': item.id,
                      'aria-pressed': selected,
                      onClick: function() { chooseInteriorCondition(item.id); },
                      className: 'rounded-lg border p-2 text-left ' + (selected ? 'border-cyan-200 bg-cyan-800 text-white' : 'border-slate-500 bg-slate-800 text-slate-100 hover:bg-slate-700')
                    },
                      h('span', { className: 'block text-xs font-bold' }, item.icon + ' ' + item.label),
                      h('span', { className: 'mt-1 block text-[0.6875rem] text-slate-200' }, item.id === 'stable' ? 'Predictable short crossings' : 'Changing reference + added drift')
                    );
                  })
                )
              ),
              h('div', null,
                h('h3', { className: 'text-xs font-black text-white' }, '3. Choose how to move'),
                h('div', { className: 'mt-2 rounded-lg border border-slate-600 bg-slate-900/80 p-2' },
                  h('div', { className: 'flex flex-wrap items-center justify-between gap-1' },
                    h('strong', { className: 'text-[0.6875rem] text-white' }, 'Carry a payload'),
                    h('span', { className: 'text-[0.6875rem] text-slate-300' }, 'Same speed \u2022 more mass = more braking distance')
                  ),
                  h('div', { className: 'se-interior-choice-grid mt-2 grid grid-cols-3 gap-2', role: 'group', 'aria-label': __alloT('stem.spaceexplorer.a11y_payload_carried_during_translation', 'Payload carried during translation') },
                    INTERIOR_PAYLOADS.map(function(item) {
                      var selected = item.id === payload.id;
                      return h('button', {
                        key: item.id,
                        type: 'button',
                        disabled: !!activeRecovery,
                        'data-spaceexplorer-payload': item.id,
                        'aria-pressed': selected,
                        onClick: function() { chooseInteriorPayload(item.id); },
                        className: 'rounded-lg border p-2 text-left ' + (selected ? 'border-yellow-200 bg-yellow-900/70 text-white' : 'border-slate-500 bg-slate-800 text-slate-100 hover:bg-slate-700')
                      },
                        h('span', { className: 'block text-xs font-black' }, item.icon + ' ' + item.label),
                        h('span', { className: 'mt-1 block text-[0.6875rem] text-slate-200' }, item.massKg + ' kg \u2022 ' + item.inertiaFactor.toFixed(2) + '\u00D7 inertia')
                      );
                    })
                  )
                ),
                h('div', { className: 'mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-600 bg-slate-900/80 p-2' },
                  h('div', null,
                    h('strong', { className: 'block text-[0.6875rem] text-white' }, 'Outcome support'),
                    h('span', { className: 'block text-[0.6875rem] text-slate-300' }, predictionMode === 'guided' ? 'See control predictions before moving.' : 'Predict first, then compare with the result.')
                  ),
                  h('div', { className: 'flex flex-wrap gap-2', role: 'group', 'aria-label': __alloT('stem.spaceexplorer.a11y_movement_prediction_mode', 'Movement prediction mode') },
                    h('button', {
                      type: 'button',
                      disabled: !!activeRecovery,
                      'data-spaceexplorer-prediction-mode': 'guided',
                      'aria-pressed': predictionMode === 'guided',
                      onClick: function() { choosePredictionMode('guided'); },
                      className: 'rounded-lg border px-3 py-2 text-xs font-bold ' + (predictionMode === 'guided' ? 'border-cyan-200 bg-cyan-800 text-white' : 'border-slate-500 bg-slate-800 text-slate-100')
                    }, 'Guided'),
                    h('button', {
                      type: 'button',
                      disabled: !!activeRecovery,
                      'data-spaceexplorer-prediction-mode': 'challenge',
                      'aria-pressed': predictionMode === 'challenge',
                      onClick: function() { choosePredictionMode('challenge'); },
                      className: 'rounded-lg border px-3 py-2 text-xs font-bold ' + (predictionMode === 'challenge' ? 'border-purple-200 bg-purple-800 text-white' : 'border-slate-500 bg-slate-800 text-slate-100')
                    }, 'Predict first')
                  )
                ),
                h('div', {
                  id: 'se-interior-route-preview',
                  tabIndex: -1,
                  role: 'region',
                  'aria-label': __alloT('stem.spaceexplorer.a11y_current_interior_route', 'Current interior route'),
                  'data-spaceexplorer-interior-route-preview': condition.id,
                  className: 'mt-2 rounded-lg border border-slate-600 bg-slate-900 p-2 text-[0.6875rem] text-slate-100'
                }, positionId === targetId
                  ? 'Choose a different compartment to preview the route.'
                  : positionZone.short + ' \u2192 ' + movementTargetZone.short + ' \u2022 ' + routePredictions.rail.distance.toFixed(1) + ' m \u2022 ' + condition.label + ' \u2022 ' + payload.short + (routeMode === 'staged' ? ' \u2022 staged leg toward ' + targetZone.short : '')),
                !activeRecovery && stagedRouteRecommended && h('div', {
                  id: 'se-staged-route-recommendation',
                  tabIndex: -1,
                  role: 'region',
                  'aria-label': __alloT('stem.spaceexplorer.a11y_safer_staged_route_recommendation', 'Safer staged route recommendation'),
                  'data-spaceexplorer-staged-route': 'recommendation',
                  className: 'mt-2 rounded-lg border border-cyan-400 bg-cyan-950/70 p-2.5 text-slate-100'
                },
                  h('strong', { className: 'block text-xs text-cyan-100' }, 'Safer staged route'),
                  h('p', { 'data-spaceexplorer-staged-route-summary': 'recommendation', className: 'mt-1 text-[0.6875rem] font-bold text-white' }, recommendedRouteLabel),
                  h('p', { className: 'mt-1 text-[0.6875rem] leading-relaxed text-slate-200' }, 'A long gentle push is hard to stop here. Use an intermediate handhold as a braking point while keeping ' + targetZone.name + ' as the final goal.'),
                  h('button', {
                    type: 'button',
                    'data-spaceexplorer-next-brake': recommendedBrakeZone.id,
                    onClick: activateStagedRoute,
                    className: 'mt-2 min-h-[44px] w-full rounded-lg border border-cyan-200 bg-cyan-800 px-3 py-2 text-left text-xs font-black text-white hover:bg-cyan-700'
                  }, 'Use ' + recommendedBrakeZone.name + ' as the next braking point')
                ),
                routeMode === 'staged' && activeRoutePlan.valid && h('div', {
                  id: 'se-staged-route-status',
                  tabIndex: -1,
                  role: 'region',
                  'aria-label': __alloT('stem.spaceexplorer.a11y_active_guided_braking_route', 'Active guided braking route'),
                  'data-spaceexplorer-staged-route': 'active',
                  className: 'mt-2 rounded-lg border border-cyan-300 bg-cyan-950/70 p-2.5 text-slate-100'
                },
                  h('strong', { className: 'block text-xs text-cyan-100' }, '\u2713 Guided braking route active'),
                  h('p', { 'data-spaceexplorer-staged-route-summary': 'active', className: 'mt-1 text-[0.6875rem] font-bold text-white' }, stagedRouteLabel),
                  h('p', { className: 'mt-1 text-[0.6875rem] leading-relaxed text-slate-200' }, 'Next braking point: ' + nextBrakeZone.name + ' \u2022 final goal: ' + targetZone.name),
                  h('button', {
                    type: 'button',
                    disabled: !!activeRecovery,
                    'data-spaceexplorer-use-direct-route': 'true',
                    onClick: useDirectRoute,
                    className: 'mt-2 min-h-[44px] w-full rounded-lg border border-slate-400 bg-slate-800 px-3 py-2 text-left text-xs font-bold text-white hover:bg-slate-700'
                  }, 'Use direct route instead')
                ),
                activeRecovery
                  ? h('div', {
                      id: 'se-interior-recovery',
                      tabIndex: -1,
                      role: 'region',
                      'aria-labelledby': 'se-interior-recovery-title',
                      'data-spaceexplorer-recovery': 'active',
                      className: 'mt-2 rounded-lg border-2 border-amber-400 bg-amber-950/70 p-3'
                    },
                      h('strong', { id: 'se-interior-recovery-title', className: 'block text-sm text-amber-100' }, 'Arrest the drift'),
                      h('p', { className: 'mt-1 text-xs leading-relaxed text-slate-100' }, 'You crossed into ' + positionZone.name + ', but inertia is still carrying you past the work area. Choose how to create an external braking force.'),
                      h('p', { className: 'mt-2 rounded-md bg-slate-950/70 p-2 text-[0.6875rem] font-mono text-cyan-100' }, payload.label + ' \u2022 ' + condition.label + ' \u2022 ' + activeRecovery.speed.toFixed(2) + ' m/s \u2022 about ' + activeRecovery.stoppingDistance.toFixed(2) + ' m to stop'),
                      activeRecovery.attempts > 0 && h('p', { 'data-spaceexplorer-recovery-attempts': String(activeRecovery.attempts), className: 'mt-2 text-[0.6875rem] font-bold text-amber-100' }, activeRecovery.attempts + ' recovery adjustment' + (activeRecovery.attempts === 1 ? '' : 's') + ' attempted'),
                      h('div', { className: 'se-interior-choice-grid mt-2 grid grid-cols-2 gap-2', role: 'group', 'aria-label': __alloT('stem.spaceexplorer.a11y_drift_recovery_response', 'Drift recovery response') },
                        h('button', {
                          type: 'button',
                          'data-spaceexplorer-recovery-action': 'rail',
                          onClick: function() { resolveInteriorRecovery('rail'); },
                          className: 'rounded-lg border border-green-300 bg-green-800 p-2 text-left text-white hover:bg-green-700'
                        }, h('span', { className: 'block text-xs font-black' }, 'Grab the marked handrail'), h('span', { className: 'mt-1 block text-[0.6875rem] text-green-50' }, 'Always transfers momentum into the station')),
                        h('button', {
                          type: 'button',
                          'data-spaceexplorer-recovery-action': 'counterpush',
                          onClick: function() { resolveInteriorRecovery('counterpush'); },
                          className: 'rounded-lg border border-amber-300 bg-amber-800 p-2 text-left text-white hover:bg-amber-700'
                        }, h('span', { className: 'block text-xs font-black' }, 'Counter-push and tuck'), h('span', { className: 'mt-1 block text-[0.6875rem] text-amber-50' }, 'May work only with stable, lower momentum'))
                      )
                    )
                  : predictionMode === 'challenge'
                  ? h('div', { 'data-spaceexplorer-prediction-challenge': 'true', className: 'mt-2 rounded-lg border border-purple-400 bg-purple-950/45 p-2.5' },
                      h('label', { htmlFor: 'se-prediction-strategy', className: 'block text-xs font-bold text-purple-100' }, 'Movement method'),
                      h('select', {
                        id: 'se-prediction-strategy',
                        value: predictionStrategy,
                        onChange: function(e) { setInteriorOrientation({ predictionStrategy: e.target.value, predictionChoice: null }); },
                        className: 'mt-1 min-h-[44px] w-full rounded-lg border border-slate-400 bg-slate-900 px-3 py-2 text-xs text-white'
                      },
                        movementMethods.map(function(method) { return h('option', { key: method.id, value: method.id }, method.label); })
                      ),
                      h('p', { className: 'mt-2 text-xs text-slate-200' }, 'What will happen on this route with the current payload?'),
                      h('div', { className: 'se-interior-choice-grid mt-2 grid grid-cols-2 gap-2', role: 'group', 'aria-label': __alloT('stem.spaceexplorer.a11y_predicted_movement_outcome', 'Predicted movement outcome') },
                        h('button', {
                          type: 'button',
                          'data-spaceexplorer-prediction-choice': 'controlled',
                          'aria-pressed': predictionChoice === 'controlled',
                          onClick: function() { setInteriorOrientation({ predictionChoice: 'controlled' }); },
                          className: 'rounded-lg border p-2 text-xs font-bold ' + (predictionChoice === 'controlled' ? 'border-green-200 bg-green-800 text-white' : 'border-slate-500 bg-slate-800 text-slate-100')
                        }, 'Controlled arrival'),
                        h('button', {
                          type: 'button',
                          'data-spaceexplorer-prediction-choice': 'recovery',
                          'aria-pressed': predictionChoice === 'recovery',
                          onClick: function() { setInteriorOrientation({ predictionChoice: 'recovery' }); },
                          className: 'rounded-lg border p-2 text-xs font-bold ' + (predictionChoice === 'recovery' ? 'border-amber-200 bg-amber-800 text-white' : 'border-slate-500 bg-slate-800 text-slate-100')
                        }, 'Recovery needed')
                      ),
                      h('button', {
                        type: 'button',
                        disabled: positionId === targetId || !predictionChoice,
                        'data-spaceexplorer-test-prediction': predictionStrategy,
                        onClick: function() { tryInteriorTranslation(predictionStrategy); },
                        className: 'mt-2 w-full rounded-lg border border-purple-200 bg-purple-700 px-3 py-2 text-xs font-black text-white hover:bg-purple-600'
                      }, predictionChoice ? 'Test prediction with ' + (movementMethods.find(function(method) { return method.id === predictionStrategy; }) || { label: predictionStrategy }).label : 'Choose a prediction to test')
                    )
                  : h('div', { className: 'mt-2 space-y-2', role: 'group', 'aria-label': __alloT('stem.spaceexplorer.a11y_microgravity_movement_method', 'Microgravity movement method') },
                      movementMethods.map(function(method) {
                        var prediction = routePredictions[method.id];
                        return h('button', {
                          key: method.id,
                          type: 'button',
                          disabled: positionId === targetId,
                          'data-spaceexplorer-interior-strategy': method.id,
                          onClick: function() { tryInteriorTranslation(method.id); },
                          className: 'w-full rounded-lg border p-2 text-left text-white ' + method.cls
                        },
                          h('span', { className: 'block text-xs font-bold' }, method.label),
                          h('span', { className: 'mt-0.5 block text-[0.6875rem] text-slate-200' }, method.hint),
                          h('span', {
                            'data-spaceexplorer-interior-prediction': method.id,
                            'data-predicted-control': prediction.valid ? (prediction.controlled ? 'controlled' : 'recovery') : 'unavailable',
                            className: 'mt-1 block text-[0.6875rem] font-bold ' + (prediction.valid && prediction.controlled ? 'text-green-200' : 'text-amber-200')
                          }, prediction.valid ? (prediction.controlled ? 'Controlled arrival predicted' : 'Recovery likely') + ' \u2022 ' + prediction.speed.toFixed(2) + ' m/s \u2022 stop about ' + prediction.stoppingDistance.toFixed(2) + ' m' : 'Choose another compartment')
                        );
                      })
                    )
              ),
              h('details', {
                open: workStepExpanded,
                onToggle: function(e) {
                  var isOpen = !!e.currentTarget.open;
                  if (isOpen !== workStepExpanded) setInteriorOrientation({ workStepExpanded: isOpen });
                },
                'data-spaceexplorer-work-step': workStepExpanded ? 'open' : 'closed',
                className: 'se-work-step rounded-lg border border-slate-600 bg-slate-900 p-2.5'
              },
                h('summary', {
                  'data-spaceexplorer-work-step-toggle': 'true',
                  className: 'flex min-h-[44px] items-center justify-between gap-2 rounded-md px-1 text-left'
                },
                  h('span', { className: 'text-xs font-black text-white' }, '4. Work in the current compartment'),
                  h('span', { className: 'text-[0.6875rem] font-bold ' + (tasks[positionId] ? 'text-green-200' : activeRecovery ? 'text-amber-100' : 'text-cyan-100') }, tasks[positionId] ? '\u2713 Secured' : activeRecovery ? 'Recover first' : workStepExpanded ? 'Hide setup' : 'Show setup')
                ),
                activeRecovery && h('p', { className: 'mt-1 rounded-md border border-amber-600 bg-amber-950/50 p-2 text-xs text-amber-100' }, 'Cabin work is locked until you arrest the drift.'),
                h('p', { className: 'mt-1 text-xs leading-relaxed text-slate-100' },
                  h('strong', { className: 'text-cyan-100' }, 'Task: '), positionZone.activity
                ),
                h('p', { className: 'mt-1 text-xs leading-relaxed text-slate-300' },
                  h('strong', { className: 'text-amber-200' }, 'Challenge: '), positionZone.challenge
                ),
                h('div', {
                  'data-spaceexplorer-work-condition': condition.id,
                  className: 'mt-2 flex flex-wrap items-center justify-between gap-1 rounded-md border border-slate-600 bg-slate-950/70 px-2 py-1.5 text-[0.6875rem]'
                },
                  h('span', { className: 'font-bold text-white' }, condition.icon + ' ' + condition.label),
                  h('span', { className: 'text-slate-200' }, 'Needs ' + condition.activityControlRequired + ' control point' + (condition.activityControlRequired === 1 ? '' : 's'))
                ),
                tasks[positionId]
                  ? h('div', {
                      'data-spaceexplorer-interior-activity-complete': positionId,
                      className: 'mt-2 rounded-lg border border-green-500 bg-green-950/60 p-2.5'
                    },
                      h('strong', { className: 'block text-xs text-green-100' }, '\u2713 Activity secured'),
                      h('span', { className: 'mt-1 block text-[0.6875rem] text-slate-200' }, completedActivityResult ? completedActivityResult.optionLabel + ' \u2022 ' + completedActivityResult.conditionLabel : 'The procedure is complete in ' + positionZone.name + '.')
                    )
                  : h('div', {
                      className: 'mt-2 space-y-2',
                      role: 'group',
                      'aria-label': 'Work setup for ' + positionZone.name
                    },
                      (positionZone.activityOptions || []).map(function(option) {
                        var prediction = activityPredictions[option.id];
                        return h('button', {
                          key: option.id,
                          type: 'button',
                          disabled: !!activeRecovery,
                          'data-spaceexplorer-work-choice': option.id,
                          'data-spaceexplorer-interior-work-choice': option.id,
                          'data-work-control-level': String(option.controlLevel),
                          'data-predicted-control': prediction && prediction.controlled ? 'controlled' : 'recovery',
                          onClick: function() { tryInteriorActivity(option.id); },
                          className: 'w-full rounded-lg border p-2.5 text-left text-white ' + (prediction && prediction.controlled ? 'border-green-500 bg-green-950/60 hover:bg-green-900/70' : 'border-amber-500 bg-amber-950/50 hover:bg-amber-900/70')
                        },
                          h('span', { className: 'flex flex-wrap items-start justify-between gap-1' },
                            h('span', { className: 'text-xs font-black' }, option.label),
                            h('span', { className: 'rounded-full border px-2 py-0.5 text-[0.625rem] font-bold ' + (prediction && prediction.controlled ? 'border-green-400 text-green-100' : 'border-amber-400 text-amber-100') }, prediction && prediction.controlled ? '\u2713 Controlled' : '\u26A0 Recovery risk')
                          ),
                          h('span', { className: 'mt-1 block text-[0.6875rem] text-slate-200' }, option.hint),
                          h('span', { className: 'mt-1 block text-[0.6875rem] font-bold ' + (prediction && prediction.controlled ? 'text-green-200' : 'text-amber-200') }, prediction && prediction.controlled ? 'Controlled setup predicted for ' + condition.short.toLowerCase() + ' conditions' : 'Recovery likely during this maneuver')
                        );
                      })
                    ),
                currentActivityAttempts > 0 && h('p', {
                  'data-spaceexplorer-work-attempts': String(currentActivityAttempts),
                  className: 'mt-2 text-[0.6875rem] text-slate-300'
                }, currentActivityAttempts + ' work attempt' + (currentActivityAttempts === 1 ? '' : 's') + ' in this compartment')
              )
            )
          ),
          h('div', {
            id: 'se-interior-feedback',
            tabIndex: -1,
            'data-spaceexplorer-interior-result': feedbackResult,
            'data-spaceexplorer-work-result': visibleActivityResult ? (visibleActivityResult.controlled ? 'secured' : 'recovery') : undefined,
            className: 'mt-3 rounded-lg border p-2.5 ' + (readinessComplete ? 'border-green-500 bg-green-950/60' : feedbackIsRecovery ? 'border-amber-500 bg-amber-950/50' : feedbackIsSecured ? 'border-emerald-500 bg-emerald-950/50' : 'border-slate-600 bg-slate-900')
          },
            h('div', { role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' },
              h('strong', { className: 'text-xs ' + (readinessComplete || feedbackIsSecured || (lastResult && lastResult.recoveryResolved) ? 'text-green-200' : feedbackIsRecovery ? 'text-amber-100' : 'text-white') }, readinessComplete ? 'Cabin ready \u2022 orientation complete' : activeRecovery ? 'Recovery required \u2022 arrest the drift' : visibleActivityResult ? visibleActivityResult.status : lastResult ? lastResult.status : 'Ready for interior practice'),
              h('p', { className: 'mt-1 text-xs leading-relaxed text-slate-200' }, interiorOrientation.feedback || 'Start on the flight deck. Compare movement control, then choose a restraint setup for the current task.'),
              visibleActivityResult
                ? h('p', { className: 'mt-1 text-[0.6875rem] font-mono text-cyan-100' }, visibleActivityResult.conditionLabel + ' \u2022 ' + visibleActivityResult.optionLabel + ' \u2022 ' + (visibleActivityResult.controlled ? 'controlled work' : 'recovery and retry'))
                : lastResult && h('p', { className: 'mt-1 text-[0.6875rem] font-mono text-cyan-100' }, (lastResult.conditionLabel || 'Stable cabin') + ' \u2022 ' + (lastResult.payloadLabel || 'Hands free') + ' \u2022 ' + lastResult.method + ' \u2022 ' + lastResult.speed.toFixed(2) + ' m/s \u2022 ' + lastResult.distance.toFixed(1) + ' m route \u2022 about ' + lastResult.stoppingDistance.toFixed(2) + ' m to stop'),
              lastResult && lastResult.prediction && h('p', {
                'data-spaceexplorer-prediction-result': lastResult.predictionCorrect ? 'correct' : 'revise',
                className: 'mt-1 text-[0.6875rem] font-bold ' + (lastResult.predictionCorrect ? 'text-green-200' : 'text-amber-100')
              }, lastResult.predictionCorrect ? '\u2713 Prediction matched the observed motion.' : 'Revise the prediction: payload, route length, and cabin condition changed the stopping margin.')
            ),
            h('div', { className: 'mt-2 flex flex-wrap items-center gap-2 border-t border-slate-700 pt-2 ' + (visibleActivityResult && viewMode === 'route' ? 'justify-between' : 'justify-end') },
              visibleActivityResult && viewMode === 'route' && h('button', {
                type: 'button',
                'data-spaceexplorer-view-work-result': visibleActivityResult.controlled ? 'stabilized' : 'rotation',
                onClick: showInteriorWorkVisual,
                className: 'min-h-[44px] rounded-md border border-cyan-400 bg-cyan-950 px-2.5 py-2 text-[0.6875rem] font-black text-cyan-50 hover:bg-cyan-900'
              }, visibleActivityResult.controlled ? 'See two-point stable setup' : 'See one-point pivot'),
              h('button', { type: 'button', onClick: resetInteriorOrientation, className: 'rounded-md border border-slate-500 bg-slate-800 px-2 py-1 text-[0.6875rem] font-bold text-white hover:bg-slate-700' }, 'Reset practice')
            )
          )
        );
      }

      function log(msg) {
        if (typeof setLabToolData !== 'function') return;
        setLabToolData(function(prev) {
          var base = (prev && typeof prev === 'object' && !Array.isArray(prev)) ? prev : {};
          var current = (base.spaceExplorer && typeof base.spaceExplorer === 'object' && !Array.isArray(base.spaceExplorer)) ? base.spaceExplorer : {};
          var nl = (Array.isArray(current.missionLog) ? current.missionLog : []).slice();
          nl.push({ text: msg, time: new Date().toLocaleTimeString() });
          if (nl.length > 20) nl = nl.slice(-20);
          return Object.assign({}, base, { spaceExplorer: Object.assign({}, current, { missionLog: nl }) });
        });
      }

      function addXP(amount) {
        if (typeof awardStemXP === 'function') awardStemXP('spaceExplorer', amount);
      }

      // ── Start a mission ──
      function startMission(dest) {
        _seReqGen++;
        if (_seRetryTimer) { clearTimeout(_seRetryTimer); _seRetryTimer = null; }
        sfxSELaunch();
        var missionCrew = selectCrew(dest);
        var res = getInitialResources(dest, unlockedTech, missionCrew);
        var dossier = buildMissionDossier(dest, res, missionCrew, unlockedTech);
        updAll({
          missionPhase: 'briefing',
          destination: dest.id,
          crew: missionCrew,
          resources: res,
          turn: 0,
          missionLog: [{ text: '\uD83D\uDE80 Mission to ' + dest.name + ' initiated! Crew: ' + missionCrew.map(function(c) { return c.name; }).join(', '), time: new Date().toLocaleTimeString() }],
          missionDossier: dossier,
          missionEvidence: [],
          crewConsultLog: [],
          missionIntent: '',
          missionReflection: '',
          protocolLog: [],
          protocolRevisionDraft: '',
          protocolRevisionApplied: false,
          missionProtocolOverride: null,
          currentDecisionReason: '',
          activeEvent: null,
          eventOutcome: null,
          decisionLog: [],
          isGenerating: false,
          powerAllocation: normalizeAllocation(d.powerAllocation, unlockedTech),
          consultUsed: false,
          revealedHiddenOption: false,
          specimenLog: [],
          interiorOrientation: createInteriorOrientation(),
          interiorReadinessApplied: false, interiorReadinessBonus: 0,
          objectiveReport: null,
          objectiveBonusScience: 0
        });
        announceToSR('Mission to ' + dest.name + ' selected. Crew of ' + missionCrew.length + ' assembled. Review the briefing.');
      }

      // ── One-time Protocol Checkpoint ──
      function applyProtocolRevision() {
        if (!missionProtocol || protocolRevisionApplied || turn < 3) return;
        var result = reviseMissionProtocol(missionProtocol, protocolRevisionDraft, missionDossier, destination);
        if (!result.accepted) {
          if (addToast) addToast('⚠️ ' + result.reason, 'info');
          announceToSR(result.reason);
          return;
        }
        var revised = Object.assign({}, result.protocol, { revision: Object.assign({}, result.protocol.revision, { turn: turn }) });
        updAll({ missionProtocolOverride: revised, protocolRevisionApplied: true, protocolRevisionDraft: '' });
        log('🔄 Protocol checkpoint: ' + result.reason);
        if (addToast) addToast('🔄 ' + result.reason, 'success');
        announceToSR('Protocol checkpoint applied. ' + result.reason);
      }
      // ── Generate AI event for current turn ──
      function generateEvent() {
        if (!destination || isGenerating) return;
        upd('isGenerating', true);

        // Compute this turn's drain now (the prompt needs it) but commit it only
        // when an event is shown, so a failed or retried AI call never drains twice.
        var readinessResult = applyInteriorReadinessBonus(resources, interiorOrientation, !!d.interiorReadinessApplied);
        var drainedRes = applyTurnDrain(readinessResult.resources, destination, unlockedTech, powerAllocation);

        // Check for critical resource warnings
        var warnings = [];
        Object.keys(drainedRes).forEach(function(k) {
          if (RESOURCES[k].max !== 999 && drainedRes[k] <= 15) warnings.push(RESOURCES[k].emoji + ' ' + RESOURCES[k].label + ' critical (' + drainedRes[k] + '%)');
        });
        var localEvent = buildLocalMissionEvent(destination, drainedRes, turn, maxTurns, decisionLog, missionProtocol, missionDossier);
        var eventShown = false;

        function showEvent(event, isLocal, minigame, note) {
          if (eventShown) return;
          eventShown = true;
          event = shuffleEventChoices(event, destination.id + ':' + turn);
          var patch = { resources: drainedRes, activeEvent: event, missionPhase: 'event', isGenerating: false, minigamePending: minigame || null, minigameResult: null, currentDecisionReason: '' };
          if (readinessResult.applied) {
            patch.interiorReadinessApplied = true;
            patch.interiorReadinessBonus = readinessResult.moraleBonus;
          }
          updAll(patch);
          if (readinessResult.applied) {
            log('Cabin readiness applied: +' + readinessResult.moraleBonus + ' morale before routine turn drain.');
            if (addToast) addToast('Cabin practice applied: +' + readinessResult.moraleBonus + ' morale', 'success');
          }
          if (warnings.length > 0 && addToast) addToast('\u26A0\uFE0F ' + warnings.join(' | '), 'warning');
          if (note) {
            log(note);
            if (addToast) addToast(note, 'info');
          }
          log(event.emoji + ' ' + event.title + (isLocal ? ' (local mission deck)' : ''));
          // WCAG: Announce resource changes to screen readers
          var srResMsg = 'Resources updated. ' + Object.keys(drainedRes).map(function(k) {
            return RESOURCES[k].max !== 999 ? RESOURCES[k].label + ' ' + drainedRes[k] + '%' : '';
          }).filter(Boolean).join(', ') + '.';
          if (warnings.length > 0) srResMsg += ' Warning: ' + warnings.join('. ') + '.';
          if (readinessResult.applied) srResMsg += ' Cabin practice added ' + readinessResult.moraleBonus + ' morale before routine turn drain.';
          announceToSR((note ? note + ' ' : '') + srResMsg + ' ' + (isLocal ? 'Local mission event: ' : 'Mission event: ') + event.title + '. ' + event.description + (minigame ? ' Spectral analysis required before choosing a response.' : ''));
        }

        var _seAiUsable = _seIsAiAllowed(ctx);
        if (!_seAiUsable) {
          showEvent(localEvent, true, null, null);
          return;
        }
        var rawOhCheck = (d.orbitHunt && typeof d.orbitHunt === 'object' && !Array.isArray(d.orbitHunt)) ? d.orbitHunt : {};
        var rawFieldEntries = [
          ['missionIntent', missionIntent],
          ['protocolRevisionDraft', protocolRevisionDraft],
          ['currentDecisionReason', currentDecisionReason],
          ['missionReflection', missionReflection],
          ['ohHypothesis', typeof rawOhCheck.hypothesis === 'string' ? rawOhCheck.hypothesis : ''],
          ['ohExplanation', typeof rawOhCheck.explanation === 'string' ? rawOhCheck.explanation : ''],
          ['offlineCoachInput', typeof _seFieldValues.offlineCoachInput === 'string' ? _seFieldValues.offlineCoachInput : '']
        ];
        for (var rfi = 0; rfi < rawFieldEntries.length; rfi++) {
          var rfVal = rawFieldEntries[rfi][1];
          if (rfVal && typeof rfVal === 'string' && rfVal.trim()) {
            var _seCheck = _seScreenCrisisText(rfVal, ctx);
            if (_seCheck && _seCheck.blocked) {
              announceToSR(_seCheck.message || _SE_CRISIS_MSG);
              showEvent(localEvent, true, null, null);
              return;
            }
          }
        }
        var safeMissionIntent = (missionIntent || '').slice(0, 220);
        var fencedMissionIntent = _seFenceStudentInput(safeMissionIntent);

        // Build rich context for the AI
        var resStr = Object.keys(drainedRes).map(function(k) {
          var val = drainedRes[k]; var max = RESOURCES[k].max;
          var status = max === 999 ? '' : (val <= 15 ? ' CRITICAL!' : val <= 30 ? ' (low)' : '');
          return RESOURCES[k].label + ': ' + val + (max !== 999 ? '/' + max + status : '');
        }).join(', ');
        var crewStr = crew.length > 0 ? crew.map(function(c) { return c.name + ' (' + c.role + ', specialty: ' + c.specialty + ')'; }).join('; ') : 'Generic crew';
        var prevEventsStr = decisionLog.length > 0 ? decisionLog.map(function(dl) { return dl.title + ' (chose: "' + dl.chosen + '", ' + dl.quality + ')'; }).join('; ') : 'No events yet.';
        var techStr = unlockedTech.length > 0 ? unlockedTech.join(', ') : 'none';
        var missionStage = turn < maxTurns * 0.3 ? 'EARLY MISSION (setup)' : turn < maxTurns * 0.7 ? 'MID MISSION (deep exploration)' : 'LATE MISSION (preparing departure)';
        var eventHints = turn < 2 ? 'Focus on arrival/setup challenges.' :
          turn >= maxTurns - 2 ? 'Focus on departure prep or last-chance discoveries.' :
          warnings.length > 0 ? 'A resource is critically low \u2014 offer a way to recover it (at a cost).' :
          'Mix: science discovery (40%), systems (25%), crew dynamics (20%), environment (15%).';

        // ── Variety injection ──
        // 1) Mission modifier: random atmospheric/scientific hook for this turn
        // 2) Avoid-categories: last 2 event categories the AI used, so we don't
        //    get 3 engine-failure events in a row. Falls back gracefully when
        //    category wasn't logged.
        var modifier = MISSION_MODIFIERS[Math.floor(Math.random() * MISSION_MODIFIERS.length)];
        var protocolLens = buildProtocolEventLens(missionProtocol, missionDossier, turn, decisionLog);
        var protocolPromptLine = protocolLens ? protocolLens.promptLine + ' Mission hypothesis:\n' + fencedMissionIntent + '\nBounded protocol rule: ' + missionProtocol.ruleText + '\n' : '';
        var recentCategories = decisionLog.slice(-2).map(function(dl) { return dl.category; }).filter(Boolean);
        var avoidCatsLine = recentCategories.length > 0
          ? 'AVOID these categories this turn (too recent): ' + recentCategories.join(', ') + '.\n'
          : '';

        var prompt = 'You are a master storyteller and science educator for "Space Explorer," an educational roguelike. ' +
          'Generate ONE vivid, scientifically grounded event.\n\n' +
          '\u2550\u2550\u2550 MISSION \u2550\u2550\u2550\n' +
          destination.name + ' \u2014 ' + destination.desc + '\n' +
          'Gravity: ' + destination.gravity + ' m/s\u00B2 | Atmo: ' + destination.atmosphere + ' | Temp: ' + destination.temp + '\n' +
          'Hazards: ' + destination.hazards.join(', ') + '\n' +
          'Science: ' + destination.scienceFocus.join(', ') + '\n\n' +
          '\u2550\u2550\u2550 CREW \u2550\u2550\u2550\n' + crewStr + '\n\n' +
          '\u2550\u2550\u2550 STATUS \u2550\u2550\u2550\n' + resStr + '\n' +
          'Turn ' + (turn + 1) + '/' + maxTurns + ' | ' + missionStage + ' | Tech: ' + techStr + '\n\n' +
          '\u2550\u2550\u2550 HISTORY \u2550\u2550\u2550\n' + prevEventsStr + '\n\n' +
          '\u2550\u2550\u2550 THIS TURN\u2019S HOOK \u2550\u2550\u2550\n' + modifier + '\n' +
          'Build the event around this hook and the destination\u2019s real science.\n\n' +
          '\u2550\u2550\u2550 RULES \u2550\u2550\u2550\n' +
          eventHints + '\n' +
          protocolPromptLine +
          avoidCatsLine +
          '- Teach REAL SCIENCE through the scenario\n' +
          '- Reference crew members BY NAME when their specialty is relevant\n' +
          '- The optimal choice requires applying scientific knowledge creatively\n' +
          '- Resource effects: costs -3 to -15, gains +5 to +20\n' +
          '- NEVER repeat a previous event topic\n' +
          '- Exactly 3 choices (optimal, adequate, poor)\n' +
          '- Audience: grades 4-12 (vivid, never graphic)\n' +
          '- Set relevantSpecialties to 1-2 specialty names that would realistically matter (e.g., "chemistry", "geology", "medical", "physics", "astrobiology", "systems", "navigation"). Pick what actually fits the event; "any" is acceptable if no specialty is particularly relevant.\n' +
          '- Include a hiddenOption ONLY when a specific specialty would meaningfully unlock a better path. The hiddenOption must be STRICTLY better than the public optimal (slightly more science, fewer resource costs, OR a unique outcome the others lack). Set requiresSpecialty to the one specialty that unlocks it. If no specialty would meaningfully change the situation, omit hiddenOption entirely.\n\n' +
          'Return ONLY valid JSON:\n' +
          '{"emoji":"emoji","title":"title","category":"systems|science|crew|environment|navigation",' +
          '"description":"2-3 sentences","stemConcepts":["c1","c2"],' +
          '"relevantSpecialties":["chemistry"],' +
          '"choices":[{"label":"action","icon":"emoji","effects":{"o2":-5,"science":15},' +
          '"quality":"optimal|adequate|poor","outcome":"result","scienceReward":"science explanation"}],' +
          '"hiddenOption":{"label":"specialist action","icon":"emoji","effects":{"science":20},"quality":"optimal","requiresSpecialty":"chemistry","outcome":"result","scienceReward":"science explanation","consultLine":"what the specialist says when consulted"}}';

        // At most one retry on an unreadable reply; a network error, or a second
        // bad reply, falls back to the offline mission deck at once.
        var myReqGen = ++_seReqGen;
        if (_seRetryTimer) { clearTimeout(_seRetryTimer); _seRetryTimer = null; }
        function requestAiEvent(attempt) {
          if (myReqGen !== _seReqGen) return;
          if (!_seIsAiAllowed(ctx)) {
            showEvent(localEvent, true, null, null);
            return;
          }
          var freshCallGemini = null;
          try { freshCallGemini = ctx && ctx.callGemini; } catch (e) { freshCallGemini = null; }
          if (typeof freshCallGemini !== 'function') {
            showEvent(localEvent, true, null, null);
            return;
          }
          Promise.resolve().then(function() {
            return freshCallGemini(prompt, true);
          }).then(function(result) {
            if (myReqGen !== _seReqGen) return;
            var event = null;
            try {
              var cleaned = (typeof result === 'string' ? result : (result && result.text ? result.text : String(result || '{}')));
              cleaned = cleaned.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
              var jsonStart = cleaned.indexOf('{');
              var jsonEnd = cleaned.lastIndexOf('}');
              if (jsonStart >= 0 && jsonEnd > jsonStart) cleaned = cleaned.substring(jsonStart, jsonEnd + 1);
              event = sanitizeAiMissionEvent(JSON.parse(cleaned, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }), localEvent);
            } catch (e) {
              console.warn('[SpaceExplorer] Event parse failed:', e);
              event = null;
            }
            if (event) {
              // Roll Spectral Match: 30% chance at destinations whose science
              // focus includes chemistry/atmospheric keywords. Choice buttons
              // lock until the mini-game resolves. Compound weighted by dest.
              var focus = (destination.scienceFocus || []).join(' ').toLowerCase();
              var chemDest = /chem|atmo|geolog|ice|cryovol|astrobio|material/.test(focus);
              var minigame = null;
              if (chemDest && Math.random() < 0.3) {
                minigame = pickSpectraCompound(destination, destination.difficulty || 1);
              }
              showEvent(event, false, minigame, null);
            } else if (attempt < 1) {
              if (addToast) addToast('Generating scenario... (retrying)', 'info');
              _seRetryTimer = setTimeout(function() { _seRetryTimer = null; requestAiEvent(attempt + 1); }, 1500);
            } else {
              showEvent(localEvent, true, null, 'The AI scenario could not be read, so this turn uses the offline mission deck.');
            }
          }).catch(function(err) {
            if (myReqGen !== _seReqGen) return;
            console.warn('[SpaceExplorer] Gemini error:', err);
            showEvent(localEvent, true, null, 'AI connection issue, so this turn uses the offline mission deck.');
          });
        }
        requestAiEvent(0);
      }

      // ── Ask Specialist: consult a crew member about the active event ──
      // If their specialty matches relevantSpecialties or the hiddenOption's
      // requiresSpecialty, reveal the hidden 4th option. Otherwise the consult
      // was a dead-end — costs 1 morale unless Comms pips >= 3 that turn. One
      // consult per event, tracked on `consultUsed`.
      function consultSpecialist(member) {
        if (!activeEvent || consultUsed) return;
        var event = activeEvent;
        var spec = (member.specialty || '').toLowerCase();
        var relevant = (event.relevantSpecialties || []).map(function(s) { return String(s).toLowerCase(); });
        var hidden = event.hiddenOption || null;
        var hiddenSpec = hidden && hidden.requiresSpecialty ? String(hidden.requiresSpecialty).toLowerCase() : null;
        var matchesHidden = hiddenSpec && (spec === hiddenSpec || spec.indexOf(hiddenSpec) >= 0 || hiddenSpec.indexOf(spec) >= 0);
        var matchesRelevant = relevant.indexOf(spec) >= 0 || relevant.indexOf('any') >= 0;
        var unlocks = matchesHidden && !!hidden;
        var commsWaive = (powerAllocation.comms || 0) >= 3;
        var morDelta = 0;
        var line;
        if (unlocks) {
          line = hidden.consultLine || (member.name + ' spots a path the rest missed.');
          if (sfxSEDiscovery) sfxSEDiscovery();
          if (addToast) addToast('\uD83D\uDCA1 ' + member.name + ' unlocked a new option', 'success');
        } else if (matchesRelevant) {
          line = member.name + ' confirms your read of the situation. No new options, but you feel more confident.';
          if (sfxSEEvent) sfxSEEvent();
        } else {
          line = member.name + ' listens, but this is outside their specialty.';
          if (!commsWaive) {
            morDelta = -1;
            if (addToast) addToast('\u26A0\uFE0F Wrong specialty \u2014 morale \u22121', 'info');
          } else {
            if (addToast) addToast('\uD83D\uDCE1 Comms network found someone useful \u2014 no penalty', 'info');
          }
          if (sfxSEEvent) sfxSEEvent();
        }
        var newRes = Object.assign({}, resources);
        if (morDelta !== 0 && newRes.morale !== undefined) {
          newRes.morale = Math.max(0, Math.min(RESOURCES.morale.max, newRes.morale + morDelta));
        }
        var newConsultLog = crewConsultLog.slice();
        newConsultLog.push({
          turn: turn + 1,
          event: event.title,
          name: member.name,
          role: member.role,
          specialty: member.specialty,
          emoji: member.emoji,
          matchesRelevant: matchesRelevant,
          unlocks: unlocks,
          moraleDelta: morDelta,
          commsWaive: commsWaive,
          line: line
        });
        if (newConsultLog.length > 24) newConsultLog = newConsultLog.slice(-24);
        updAll({
          consultUsed: true,
          crewConsultLog: newConsultLog,
          revealedHiddenOption: unlocks,
          resources: newRes,
          eventOutcome: null,
          _consultLine: { name: member.name, role: member.role, specialty: member.specialty, emoji: member.emoji, line: line, unlocks: unlocks }
        });
        announceToSR((unlocks ? 'Specialist reveals a hidden option. ' : '') + member.name + ' says: ' + line);
      }

      // ── Resolve an event choice ──
      function resolveEvent(event, choice) {
        // Apply resource effects, modified by this turn's power allocation:
        //  - Shields pips mitigate hull damage (each pip absorbs 1 point of
        //    negative hull delta, never creates positive).
        //  - Science pips add a flat bonus at resolution regardless of choice.
        var alloc = powerAllocation || DEFAULT_ALLOCATION;
        var newRes = Object.assign({}, resources);
        var shieldsBlocked = 0;
        if (choice.effects) {
          Object.keys(choice.effects).forEach(function(k) {
            if (newRes[k] === undefined || !RESOURCES[k]) return;
            var delta = Number(choice.effects[k]);
            if (!isFinite(delta)) return;
            if (k === 'hull' && delta < 0 && (alloc.shields || 0) > 0) {
              var absorb = Math.min(alloc.shields, -delta);
              shieldsBlocked = absorb;
              delta = delta + absorb;
            }
            newRes[k] = Math.max(0, Math.min(RESOURCES[k].max, newRes[k] + delta));
          });
        }
        // Science pip bonus at event resolution
        var sciBonus = alloc.science || 0;
        if (sciBonus > 0 && newRes.science !== undefined) {
          newRes.science = Math.max(0, Math.min(RESOURCES.science.max, newRes.science + sciBonus));
        }
        // Log decision
        var reasoningSummary = summarizeDecisionReasoning(currentDecisionReason, choice, event);
        var newDecLog = decisionLog.slice();
        var newEvidence = missionEvidence.slice();
        newEvidence.push({ turn: turn + 1, title: event.title, category: event.category || 'mission', quality: choice.quality, concept: (event.stemConcepts || [])[0] || 'mission science', note: (choice.scienceReward || choice.outcome || 'Evidence recorded from crew decision.') + (reasoningSummary.hasReasoning ? ' Reasoning: ' + reasoningSummary.text : '') });
        if (newEvidence.length > 12) newEvidence = newEvidence.slice(-12);
        var optimalLabel = '';
        for (var i = 0; i < event.choices.length; i++) { if (event.choices[i].quality === 'optimal') { optimalLabel = event.choices[i].label; break; } }
        newDecLog.push({
          title: event.title, chosen: choice.label, quality: choice.quality,
          optimal: optimalLabel, scienceReward: choice.scienceReward,
          category: event.category || null,
          reasoning: reasoningSummary.text,
          reasoningSummary: reasoningSummary,
          consultedCrew: d._consultLine ? { name: d._consultLine.name, specialty: d._consultLine.specialty, unlocks: !!d._consultLine.unlocks } : null
        });
        var newTurn = turn + 1;
        // Apply the student's bounded protocol after the choice and power-allocation effects.
        // The protocol remains transparent: only its whitelisted, clamped deltas can fire.
        var protocolResult = applyMissionProtocol(missionProtocol, newRes, choice, event);
        newRes = protocolResult.resources;
        var newProtocolLog = protocolLog.slice();
        if (protocolResult.applied) {
          newProtocolLog.push({
            turn: newTurn,
            protocol: missionProtocol.label,
            protocolId: missionProtocol.id,
            event: event.title,
            effects: protocolResult.effects,
            note: protocolResult.note
          });
          if (newProtocolLog.length > 12) newProtocolLog = newProtocolLog.slice(-12);
        }
        var decisionDelta = {};
        Object.keys(RESOURCES).forEach(function(key) {
          var before = resources[key];
          var after = newRes[key];
          if (before !== undefined && after !== undefined && after !== before) decisionDelta[key] = after - before;
        });
        if (newDecLog.length > 0) {
          newDecLog[newDecLog.length - 1].turn = newTurn;
          newDecLog[newDecLog.length - 1].resourceDelta = decisionDelta;
          newDecLog[newDecLog.length - 1].protocolEffect = protocolResult.applied ? Object.assign({}, protocolResult.effects) : null;
        }
        updAll({
          resources: newRes,
          decisionLog: newDecLog,
          missionEvidence: newEvidence,
          protocolLog: newProtocolLog,
          eventOutcome: { outcome: choice.scienceReward, quality: choice.quality, label: choice.label, title: event.title, shieldsBlocked: shieldsBlocked, sciBonus: sciBonus, protocolResult: protocolResult, missionProtocol: missionProtocol },
          activeEvent: null,
          consultUsed: false,
          revealedHiddenOption: false,
          _consultLine: null,
          minigamePending: null,
          minigameResult: null,
          currentDecisionReason: '',
          turn: newTurn,
          missionPhase: 'outcome'
        });
        addXP(choice.quality === 'optimal' ? 20 : choice.quality === 'adequate' ? 10 : 5);
        if (choice.quality === 'optimal') sfxSEDiscovery(); else if (choice.quality === 'risky') sfxSEDanger(); else sfxSEEvent();
        log((choice.quality === 'optimal' ? '\u2B50' : choice.quality === 'adequate' ? '\u2705' : '\u26A0\uFE0F') + ' ' + choice.label);
        if (addToast) addToast(choice.quality === 'optimal' ? '\u2B50 Excellent!' : choice.quality === 'adequate' ? '\u2705 Acceptable' : '\u26A0\uFE0F Suboptimal', choice.quality === 'optimal' ? 'success' : 'info');
        announceToSR('Choice resolved: ' + choice.label + '. ' + choice.outcome);

        // Check for mission failure
        if (newRes.o2 <= 0 || newRes.hull <= 0) {
          setTimeout(function() { updAll({ missionPhase: 'debrief', missionResult: 'failure' }); }, 1500);
        }
        // Check for mission complete
        else if (newTurn >= maxTurns) {
          setTimeout(function() {
            // Calculate optimal % for quest tracking
            var optC = newDecLog.filter(function(x) { return x.quality === 'optimal'; }).length;
            var optPct = newDecLog.length > 0 ? Math.round(optC / newDecLog.length * 100) : 0;
            var objectiveReport = evaluateMissionObjectives(buildMissionObjectives(destination, missionDossier, missionProtocol), newEvidence, newDecLog, newRes, newProtocolLog);
            var objectiveBonus = objectiveReport.totalBonus || 0;
            if (objectiveBonus > 0 && newRes.science !== undefined) {
              newRes.science = Math.max(0, Math.min(RESOURCES.science.max, (newRes.science || 0) + objectiveBonus));
            }
            // Track per-destination stats
            var destStats = Object.assign({}, d.destStats || {});
            var ds = destStats[destination.id] || { wins: 0, bestPct: 0, totalScience: 0 };
            ds.wins += 1;
            ds.bestPct = Math.max(ds.bestPct, optPct);
            ds.totalScience += (newRes.science || 0);
            destStats[destination.id] = ds;
            var patch = {
              missionPhase: 'debrief',
              missionResult: 'success',
              completedMissions: completedMissions + 1,
              totalScience: totalScience + (newRes.science || 0),
              highestDifficulty: Math.max(highestDifficulty, destination.difficulty),
              bestOptimalPct: Math.max(d.bestOptimalPct || 0, optPct),
              destStats: destStats,
              objectiveReport: objectiveReport,
              objectiveBonusScience: objectiveBonus
            };
            // Survivor badge: completed with O₂ below 10%
            if (newRes.o2 <= 10 && newRes.o2 > 0) patch.survivorEarned = true;
            updAll(patch);
            announceToSR('Mission to ' + destination.name + ' complete! Decision score: ' + optPct + '%. Science earned: ' + (newRes.science || 0) + '.');
          }, 1500);
        }
      }

      // ══════════════════════════════════════════
      // RENDER
      // ══════════════════════════════════════════

      // ── Badge checking ──
      var earnedBadges = d.earnedBadges || {};
      function checkBadges() {
        var checks = {
          first_contact: completedMissions >= 1,
          scientist: totalScience >= 500,
          perfect_run: (d.bestOptimalPct || 0) >= 100,
          explorer: (function() { var ds = d.destStats || {}; return DESTINATIONS.every(function(dest) { return ds[dest.id] && ds[dest.id].wins > 0; }); })(),
          techmaster: unlockedTech.length >= TECH_TREE.length,
          survivor: d.survivorEarned || false,
          marathon: completedMissions >= 10,
          proxima: (d.destStats || {}).proxima && (d.destStats || {}).proxima.wins > 0
        };
        var changed = false;
        BADGES.forEach(function(b) {
          if (!earnedBadges[b.id] && checks[b.id]) {
            earnedBadges[b.id] = true; changed = true;
            if (addToast) addToast('\uD83C\uDFC5 Badge: ' + b.name + ' \u2014 ' + b.desc, 'success');
            addXP(20);
            announceToSR('Badge earned: ' + b.name + '. ' + b.desc);
          }
        });
        if (changed) upd('earnedBadges', Object.assign({}, earnedBadges));
      }
      checkBadges();

      // ── Destination Select ──
      if (missionPhase === 'select') {
        var badgeCount = Object.keys(earnedBadges).length;
        var unlockedCount = DESTINATIONS.filter(function(dest) { return dest.unlockAt <= completedMissions; }).length;
        var destStatsMap = (d.destStats && typeof d.destStats === 'object' && !Array.isArray(d.destStats)) ? d.destStats : {};
        return h('div', { className: 'se-shell space-y-3', role: 'main', 'data-spaceexplorer-ux': 'mission-select', 'aria-label': t('stem.spaceexplorer.space_explorer_mission_select', 'Space Explorer mission select') },
          // Deep Space Observatory Hero Workbench Header
          h('section', { className: 'se-hero-deck', 'data-spaceexplorer-hero': 'true' },
            h('div', { className: 'flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between' },
              h('div', { className: 'flex items-start gap-3 min-w-0' },
                h('span', { className: 'shrink-0 inline-flex items-center justify-center rounded-2xl border border-purple-300/35 bg-white/10 p-1.5', 'aria-hidden': 'true' },
                  h('svg', { viewBox: '0 0 44 44', width: 38, height: 38, 'aria-hidden': 'true', focusable: 'false', style: { display: 'block' } },
                    h('circle', { cx: 22, cy: 22, r: 20, fill: isContrast ? '#000000' : '#090d1e', stroke: isContrast ? '#ffff00' : '#a78bfa', strokeWidth: 1.5 }),
                    h('ellipse', { cx: 22, cy: 22, rx: 16, ry: 7, transform: 'rotate(-24 22 22)', fill: 'none', stroke: isContrast ? '#ffffff' : '#38bdf8', strokeWidth: 1.8 }),
                    h('circle', { cx: 22, cy: 22, r: 7.5, fill: isContrast ? '#ffff00' : '#818cf8', stroke: isContrast ? '#000000' : '#e0e7ff', strokeWidth: 1.2 }),
                    h('circle', { cx: 34, cy: 16, r: 2.6, fill: isContrast ? '#ffff00' : '#34d399' }),
                    h('circle', { cx: 11, cy: 12, r: 1.2, fill: '#ffffff' }),
                    h('circle', { cx: 32, cy: 33, r: 1.2, fill: '#fde047' })
                  )
                ),
                h('div', { className: 'min-w-0' },
                  h('div', { className: 'se-subject flex flex-wrap items-center gap-2 mb-1' },
                    h('span', { className: 'rounded-full px-2.5 py-0.5 text-[0.625rem] font-black uppercase tracking-[0.16em] ' + (isContrast ? 'bg-black text-yellow-300 border border-yellow-300' : 'bg-purple-400/20 text-purple-100 border border-purple-300/30') },
                      t('stem.spaceexplorer.subject_badge', 'Science · Deep Space Mission Control'))
                  ),
                  h('h2', { className: 'text-lg sm:text-xl font-black text-white flex items-center gap-2 tracking-tight' }, t('stem.spaceexplorer.space_explorer', '\uD83C\uDF0C Space Explorer')),
                  h('p', { className: 'text-xs text-purple-100 mt-1 max-w-2xl' }, t('stem.spaceexplorer.roguelike_missions_across_the_solar_sy', 'Choose a destination, manage your ship, and use real science to bring the crew home.'))
                )
              ),
              h('div', { className: 'se-mission-bar flex flex-wrap items-center gap-2 lg:justify-end shrink-0', role: 'list', 'aria-label': t('stem.spaceexplorer.mission_statistics', 'Mission statistics') },
                h('span', { role: 'listitem', className: 'se-telemetry-pill' }, '\uD83D\uDE80 ' + completedMissions + ' ' + t('stem.spaceexplorer.stat_missions', 'missions')),
                h('span', { role: 'listitem', className: 'se-telemetry-pill' }, '\uD83D\uDD2C ' + totalScience + ' ' + t('stem.spaceexplorer.stat_science', 'science')),
                h('span', { role: 'listitem', className: 'se-telemetry-pill' }, '\u26A1 ' + unlockedTech.length + '/' + TECH_TREE.length + ' ' + t('stem.spaceexplorer.stat_tech', 'tech')),
                h('span', { role: 'listitem', className: 'se-telemetry-pill' }, '\uD83C\uDF0D ' + unlockedCount + '/' + DESTINATIONS.length + ' ' + t('stem.spaceexplorer.stat_worlds', 'worlds')),
                badgeCount > 0 && h('span', { role: 'listitem', className: 'se-telemetry-pill' }, '\uD83C\uDFC5 ' + badgeCount + '/' + BADGES.length + ' ' + t('stem.spaceexplorer.stat_badges', 'badges')),
                h('span', { role: 'listitem' },
                  h('button', {
                    type: 'button',
                    onClick: function() { updAll({ missionPhase: 'orbitHunt' }); },
                    className: 'rounded-xl border border-cyan-300/60 bg-cyan-950/80 px-3 py-2 text-xs font-bold text-cyan-100 hover:bg-cyan-900 transition-colors motion-reduce:transition-none'
                  }, t('stem.spaceexplorer.open_orbit_lab', '\uD83D\uDEF0\uFE0F Orbital Lab'))
                ),
                h(_SpaceExplorerPrintSheetBtn, {
                  React: React,
                  label: t('stem.spaceexplorer.print_sheet_btn', '\uD83D\uDDA8\uFE0F Lab Sheet'),
                  ariaLabel: t('stem.spaceexplorer.print_sheet_aria', 'Download printable Space Explorer mission lab sheet (.html)'),
                  onExport: exportSpaceExplorerPrintSheet
                })
              )
            ),
            badgeCount > 0 && h('div', { className: 'flex items-center gap-2 mt-3 pt-2.5 border-t border-white/15 flex-wrap', role: 'list', 'aria-label': t('stem.spaceexplorer.earned_badges', 'Achievement badges') },
              BADGES.map(function(b) {
                var earned = !!earnedBadges[b.id];
                return h('span', {
                  key: b.id, role: 'listitem',
                  title: b.name + (earned ? ' (earned)' : ' (locked)') + ' \u2014 ' + b.desc,
                  'aria-label': b.name + (earned ? ', earned. ' : ', locked. ') + b.desc,
                  className: 'text-base ' + (earned ? '' : 'se-locked-badge')
                }, b.icon);
              })
            )
          ),
          h(SeFlightMap, { key: activeProfileId, React: React, t: t, stats: destStatsMap, completed: completedMissions, start: startMission }),
          h('details', { 'data-spaceexplorer-quickstart-panel': 'true', className: 'rounded-xl border border-slate-600 bg-slate-900/80 p-2.5' },
            h('summary', { className: 'cursor-pointer select-none text-xs font-bold text-slate-100' }, '🚀 ' + t('stem.spaceexplorer.quick_start', 'Quick start')),
            h('div', { className: 'mt-2' },
              h('ol', { 'data-spaceexplorer-quickstart': 'true', className: 'grid grid-cols-1 gap-2 sm:grid-cols-3', 'aria-label': t('stem.spaceexplorer.quick_start', 'Quick start') },
                [
                  ['1', t('stem.spaceexplorer.quick_pick', 'Pick a destination'), t('stem.spaceexplorer.quick_pick_detail', 'Mars and the Moon are beginner-friendly.')],
                  ['2', t('stem.spaceexplorer.quick_power', 'Allocate ship power'), t('stem.spaceexplorer.quick_power_detail', 'Use every pip to protect what matters next.')],
                  ['3', t('stem.spaceexplorer.quick_decide', 'Make evidence-based choices'), t('stem.spaceexplorer.quick_decide_detail', 'Survive every turn without losing oxygen or hull.')]
                ].map(function(step) {
                  return h('li', { key: step[0], className: 'rounded-xl border border-slate-600 bg-slate-900 p-3' },
                    h('div', { className: 'flex items-center gap-2 text-xs font-bold text-white' },
                      h('span', { className: 'flex h-7 w-7 items-center justify-center rounded-full bg-purple-700 text-white', 'aria-hidden': 'true' }, step[0]),
                      h('span', null, step[1])
                    ),
                    h('p', { className: 'mt-1 text-xs text-slate-300' }, step[2])
                  );
                })
              )
            )
          ),
          // Header
          // \u2500\u2500 Pre-game brief: how a run works \u2500\u2500
          // Collapsible <details>. Auto-opens for first-timers on larger
          // screens, while phones keep mission choices in the first view.
          h('details', {
            className: 'rounded-xl border border-purple-700/50 bg-gradient-to-br from-slate-900 to-purple-950'
          },
            h('summary', { className: 'cursor-pointer text-xs font-bold px-3 py-2 select-none text-purple-100' }, t('stem.spaceexplorer.how_space_explorer_works_click_to_togg', '\uD83D\uDCDC Mission guide: rules, resources, crew, and upgrades')),
            h('div', { className: 'px-3 pb-3 space-y-3 text-[0.6875rem] text-slate-300' },
              h('div', null,
                h('div', { className: 'font-black mb-1 text-purple-200' }, t('stem.spaceexplorer.what_a_run_is', '\uD83C\uDFAF What a run is')),
                h('p', { className: 'leading-relaxed' },
                  t('stem.spaceexplorer.pick_a_destination_get_8_17_turns_to_s', 'Pick a destination. Get 8-17 turns to survive its hazards while collecting science. Each turn you set power allocation, launch, an AI-generated event fires, and you choose how your crew responds. Win = survive all turns. Lose = O\u2082 or Hull hits zero.'))
              ),
              h('div', null,
                h('div', { className: 'font-black mb-1 text-purple-200' }, t('stem.spaceexplorer.your_six_resources', '\uD83D\uDE80 Your six resources')),
                h('div', { className: 'grid grid-cols-2 md:grid-cols-3 gap-1.5 text-[0.625rem]' },
                  [
                    { icon: '\uD83E\uDEC1', n: 'O\u2082',     d: 'Crew oxygen. Zero = mission ends.' },
                    { icon: '\uD83D\uDEE1', n: 'Hull',   d: 'Ship integrity. Zero = mission ends.' },
                    { icon: '\u26A1',       n: 'Power',  d: 'Drains every turn. Powers all systems.' },
                    { icon: '\uD83D\uDE0A', n: 'Morale', d: 'Crew well-being. Affects choice quality.' },
                    { icon: '\u26FD',       n: 'Fuel',   d: 'Needed to keep flying.' },
                    { icon: '\uD83D\uDD2C', n: 'Science', d: 'Earned from events. Spend in Tech Shop.' }
                  ].map(function(r, i) {
                    return h('div', { key: i, className: 'rounded p-1.5 bg-slate-800/70 border border-purple-700/30' },
                      h('div', { className: 'font-bold text-purple-100' }, r.icon + ' ' + r.n),
                      h('div', { className: 'text-slate-300' }, r.d)
                    );
                  })
                )
              ),
              h('div', null,
                h('div', { className: 'font-black mb-1 text-purple-200' }, t('stem.spaceexplorer.crew_tech', '\uD83E\uDDD1\u200D\uD83D\uDE80 Crew + Tech')),
                h('ul', { className: 'list-disc list-inside space-y-1 leading-relaxed' },
                  h('li', null, h('strong', null, t('stem.spaceexplorer.crew_specialties', 'Crew specialties')), t('stem.spaceexplorer.engineer_medic_scientist_etc_unlock_a_', ' (engineer, medic, scientist, etc.) unlock a hidden 4th choice when the event matches their skill. Choose a crew member during an event to consult.')),
                  h('li', null, h('strong', null, t('stem.spaceexplorer.tech_shop', 'Tech Shop')), t('stem.spaceexplorer.opens_once_you_have_50_science_permane', ' opens once you have 50+ science. Permanent upgrades that reduce resource drain or unlock new options.')),
                  h('li', null, h('strong', null, t('stem.spaceexplorer.power_allocation', 'Power allocation')), t('stem.spaceexplorer.life_science_shields_comms_lets_you_bi', ' (Life / Science / Shields / Comms) lets you bias resource drain each turn. Pre-launch decision.'))
                )
              ),
              h('div', { className: 'text-[0.625rem] italic text-slate-300 pt-1 border-t border-purple-800/30' },
                t('stem.spaceexplorer.tip_harder_destinations_give_more_scie', 'Tip: harder destinations give more science. Mars + Moon are the safest starting points. Wins, best %, and total science track per destination below each tile.'))
            )
          ),
          // Tech shop button
          unlockedTech.length < TECH_TREE.length && totalScience >= 50 && h('button', {
            type: 'button',
            onClick: function() { upd('missionPhase', 'techshop'); },
            'aria-label': t('stem.spaceexplorer.open_tech_shop_aria', 'Open tech shop. {pts} science points available. {rem} upgrades remaining.').replace('{pts}', String(totalScience)).replace('{rem}', String(TECH_TREE.length - unlockedTech.length)),
            className: 'w-full py-2 bg-cyan-500/10 border border-cyan-500/20 rounded-xl text-xs font-bold text-cyan-300 hover:bg-cyan-500/20 transition-all motion-reduce:transition-none focus:ring-2 focus:ring-cyan-400 focus:outline-none'
          }, '\uD83D\uDD2C Tech Shop \u2014 Spend science points (' + totalScience + ' pts available)')
        );
      }

      // ── Tech Shop ──
      if (missionPhase === 'techshop') {
        return h('div', { className: 'se-shell space-y-3', role: 'main', 'data-spaceexplorer-ux': 'tech-shop', 'aria-label': t('stem.spaceexplorer.tech_shop_2', 'Tech Shop') },
          renderLifecycleGuard('techshop'),
          h('div', { className: 'bg-gradient-to-r from-cyan-900 to-teal-900 rounded-xl p-4 flex justify-between items-center' },
            h('div', null,
              h('h3', { className: 'text-sm font-black text-white' }, t('stem.spaceexplorer.tech_shop_2', '\uD83D\uDD2C Tech Shop')),
              h('p', { className: 'text-[0.6875rem] text-cyan-300' }, totalScience + ' science points available')
            ),
            h('button', { type: 'button', onClick: function() { upd('missionPhase', 'select'); }, 'aria-label': t('stem.spaceexplorer.back_to_mission_select', 'Back to mission select'), className: 'px-3 py-2 bg-slate-800 border border-cyan-300 rounded-lg text-xs font-bold text-white hover:bg-slate-700 focus:ring-2 focus:ring-yellow-300 focus:outline-none' }, t('stem.spaceexplorer.back', '\u2190 Back'))
          ),
          h('div', { className: 'space-y-2', role: 'list', 'aria-label': t('stem.spaceexplorer.available_upgrades', 'Available ship upgrades') },
            TECH_TREE.map(function(tech) {
              var owned = unlockedTech.indexOf(tech.id) >= 0;
              var canBuy = totalScience >= tech.cost && !owned;
              return h('div', { key: tech.id, role: 'listitem', className: 'flex items-center gap-3 p-3 rounded-xl border ' + (owned ? 'bg-green-950/60 border-green-500' : 'bg-white/5 border-white/10') },
                h('span', { className: 'text-xl' }, tech.emoji),
                h('div', { className: 'flex-1' },
                  h('p', { className: 'text-xs font-bold ' + (owned ? 'text-green-300' : 'text-white') }, tech.name + (owned ? ' \u2705' : '')),
                  h('p', { className: 'text-[0.6875rem] text-slate-400' }, __alloT('stem.spaceexplorer.' + (tech.id) + '_desc', tech.desc)),
                  owned && h('p', { className: 'text-xs font-bold text-green-100' }, t('stem.spaceexplorer.owned_and_active', 'Owned and active'))
                ),
                !owned && h('button', {
                  type: 'button',
                  disabled: !canBuy,
                  'aria-label': (canBuy ? __alloT('stem.spaceexplorer.a11y_tech_unlock_aria', 'Unlock {name} for {cost} science points.').replace('{name}', function () { return tech.name; }).replace('{cost}', tech.cost) : __alloT('stem.spaceexplorer.a11y_tech_locked_aria', 'Cannot unlock {name}. Requires {cost} science points; {avail} available.').replace('{name}', function () { return tech.name; }).replace('{cost}', tech.cost).replace('{avail}', totalScience)),
                  onClick: function() {
                    var nt = unlockedTech.slice(); nt.push(tech.id);
                    updAll({ unlockedTech: nt, totalScience: totalScience - tech.cost });
                    if (addToast) addToast('\u26A1 ' + tech.name + ' unlocked!', 'success');
                    addXP(15);
                  },
                  className: 'px-3 py-1.5 rounded-lg text-[0.6875rem] font-bold ' + (canBuy ? 'bg-cyan-700 text-white hover:bg-cyan-800' : 'bg-slate-700 text-slate-300 cursor-not-allowed')
                }, canBuy ? 'Unlock \u00B7 ' + tech.cost + ' science' : 'Need ' + (tech.cost - totalScience) + ' more')
              );
            })
          )
        );
      }

      // ── Mission Briefing ──
      if (missionPhase === 'briefing' && destination) {
        return h('div', { className: 'se-shell space-y-3', role: 'main', 'data-spaceexplorer-ux': 'briefing', 'aria-label': 'Mission briefing for ' + destination.name },
          renderLifecycleGuard('briefing'),
          renderMissionProgress('briefing'),
          h('div', { className: 'bg-gradient-to-br from-slate-900 to-slate-800 rounded-xl overflow-hidden border border-slate-600' },
            // Planet canvas
            h('div', { 'data-allo-fs-stage': 'true', ref: function (node) { if (node && typeof window.__alloStemFsBind === 'function') window.__alloStemFsBind(node.querySelector('[data-allo-fs-btn]'), node); }, className: 'relative', style: { height: '200px' } },
              h('button', {
                type: 'button',
                'data-allo-fs-btn': 'true',
                'aria-pressed': 'false',
                'aria-label': __alloT('stem.spaceexplorer.enter_fullscreen', 'View the planet approach view fullscreen'),
                'data-fs-out': __alloT('stem.spaceexplorer.enter_fullscreen', 'View the planet approach view fullscreen'),
                'data-fs-in': __alloT('stem.spaceexplorer.exit_fullscreen', 'Exit fullscreen planet approach view (Escape)'),
                style: { position: 'absolute', top: 8, right: 8, zIndex: 20, width: 34, height: 34, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(15,23,42,0.88)', border: '1px solid rgba(148,163,184,0.55)', color: '#e2e8f0', fontSize: 16, fontWeight: 700, cursor: 'pointer' }
              }, h('span', { 'aria-hidden': 'true' }, '⛶')),
              h('canvas', { 
                role: 'img',
                style: { width: '100%', height: '100%', display: 'block' },
                'aria-label': __alloT('stem.spaceexplorer.a11y_view_dest_aria', 'View of {name} from approach trajectory').replace('{name}', function () { return destination.name; }),
                ref: function(cvEl) {
                  if (!cvEl || cvEl._briefInit) return;
                  cvEl._briefInit = true;
                  var ctx2 = cvEl.getContext && cvEl.getContext('2d');
                  if (!ctx2) return;
                  var W = cvEl.offsetWidth || 400, H = cvEl.offsetHeight || 200;
                  var pR = Math.min(W, H) * 0.34;
                  var planetX = W * 0.64, planetY = H * 0.52;
                  var depX = W * 0.10, depY = H * 0.72;
                  var ctrlX = W * 0.34, ctrlY = H * 0.14;
                  var capX = planetX - pR * 1.18, capY = planetY - pR * 0.22;
                  var orbRx = pR * 1.38, orbRy = pR * 0.64;
                  var syncBriefDims = function() {
                    var nextW = cvEl.offsetWidth || (cvEl.parentElement && cvEl.parentElement.clientWidth) || 400;
                    var nextH = cvEl.offsetHeight || (cvEl.parentElement && cvEl.parentElement.clientHeight) || 200;
                    var m = seSyncCanvasHiDpi(cvEl, nextW, nextH);
                    W = m.cssWidth; H = m.cssHeight;
                    pR = Math.min(W, H) * 0.34;
                    planetX = W * 0.64; planetY = H * 0.52;
                    depX = W * 0.10; depY = H * 0.72;
                    ctrlX = W * 0.34; ctrlY = H * 0.14;
                    capX = planetX - pR * 1.18; capY = planetY - pR * 0.22;
                    orbRx = pR * 1.38; orbRy = pR * 0.64;
                  };
                  syncBriefDims();
                  var tick = 0;
                  var hasRG = typeof ctx2.createRadialGradient === 'function';
                  // Zero-GC pre-allocated phosphor comet trail ring buffer & ion/delta-v plume particle pool
                  var TRAIL_N = 32;
                  var trailX = new Float32Array(TRAIL_N);
                  var trailY = new Float32Array(TRAIL_N);
                  var trailLen = 0;
                  var PLUME_N = 44;
                  var pX = new Float32Array(PLUME_N);
                  var pY = new Float32Array(PLUME_N);
                  var pVx = new Float32Array(PLUME_N);
                  var pVy = new Float32Array(PLUME_N);
                  var pLife = new Float32Array(PLUME_N);
                  var pMax = new Float32Array(PLUME_N);
                  var pSize = new Float32Array(PLUME_N);
                  var pKind = new Uint8Array(PLUME_N); // 0=cyan ion plasma, 1=amber delta-v burn burst
                  var plumeCursor = 0;
                  var rngS = 4219;
                  function fastRng() { rngS = (rngS * 16807) % 2147483647; return (rngS - 1) / 2147483646; }
                  function spawnPlume(x, y, vx, vy, size, life, kind) {
                    var idx = plumeCursor;
                    plumeCursor = (plumeCursor + 1) % PLUME_N;
                    pX[idx] = x; pY[idx] = y;
                    pVx[idx] = vx; pVy[idx] = vy;
                    pSize[idx] = size; pLife[idx] = life; pMax[idx] = life;
                    pKind[idx] = kind;
                  }

                  function draw() {
                    if (!cvEl.isConnected) {
                      cancelAnimationFrame(cvEl._briefAnim);
                      if (cvEl._briefRo) { try { cvEl._briefRo.disconnect(); } catch (_) {} cvEl._briefRo = null; }
                      return;
                    }
                    var reduced = sePrefersReducedMotion();
                    var isHC = seIsHighContrast();
                    if (!reduced) cvEl._briefAnim = requestAnimationFrame(draw);
                    if (typeof document !== 'undefined' && document.hidden) return;
                    if (!reduced) tick++;
                    ctx2.fillStyle = isHC ? '#000000' : '#020010';
                    ctx2.fillRect(0, 0, W, H);
                    drawStarfield(ctx2, W, H, tick, 110);

                    // Concentric gravitational-well contour ripples around destination planet
                    drawGravityWellRipples(ctx2, planetX, planetY, pR * 1.06, pR * 2.15, tick, '99,102,241', isHC, reduced);

                    // Hohmann transfer ellipse + capture orbit guide track
                    ctx2.save();
                    if (!isHC) {
                      ctx2.strokeStyle = 'rgba(56,189,248,0.16)'; ctx2.lineWidth = 4.5;
                      ctx2.beginPath(); ctx2.moveTo(depX, depY); ctx2.quadraticCurveTo(ctrlX, ctrlY, capX, capY); ctx2.stroke();
                    }
                    ctx2.strokeStyle = isHC ? '#ffffff' : 'rgba(125,211,252,0.52)';
                    ctx2.lineWidth = isHC ? 1.6 : 1.15;
                    ctx2.setLineDash([4, 4]);
                    ctx2.beginPath(); ctx2.moveTo(depX, depY); ctx2.quadraticCurveTo(ctrlX, ctrlY, capX, capY); ctx2.stroke();
                    // Planetary capture orbit guide ellipse
                    ctx2.strokeStyle = isHC ? '#ffff00' : 'rgba(167,139,250,0.34)';
                    ctx2.lineWidth = isHC ? 1.4 : 1.0;
                    ctx2.setLineDash([3, 4]);
                    ctx2.beginPath(); seEllipse(ctx2, planetX, planetY, orbRx, orbRy, -0.22, 0, Math.PI * 2); ctx2.stroke();
                    ctx2.setLineDash([]);
                    ctx2.restore();

                    // Compute spacecraft kinematics: 0..0.62 = Hohmann transfer arc, 0.62..1.0 = Keplerian capture sweep
                    var cycle = reduced ? 0.44 : ((tick * 0.0032) % 1);
                    var shipX, shipY, tx, ty, burnLevel = 0;
                    if (cycle < 0.62) {
                      var u = cycle / 0.62;
                      var mu = 1 - u;
                      shipX = mu * mu * depX + 2 * mu * u * ctrlX + u * u * capX;
                      shipY = mu * mu * depY + 2 * mu * u * ctrlY + u * u * capY;
                      tx = 2 * mu * (ctrlX - depX) + 2 * u * (capX - ctrlX);
                      ty = 2 * mu * (ctrlY - depY) + 2 * u * (capY - ctrlY);
                      // Delta-v burn bursts at TPI departure (u < 0.14) and MOI capture (u > 0.86)
                      if (u < 0.14) burnLevel = Math.sin((u / 0.14) * Math.PI);
                      else if (u > 0.86) burnLevel = Math.sin(((u - 0.86) / 0.14) * Math.PI);
                      if (u < 0.015 && !reduced) trailLen = 0;
                    } else {
                      var ou = (cycle - 0.62) / 0.38;
                      var ang = Math.PI + 0.32 + ou * Math.PI * 2;
                      var cosA = Math.cos(ang), sinA = Math.sin(ang);
                      var rot = -0.22, cr = Math.cos(rot), sr = Math.sin(rot);
                      var lx = orbRx * cosA, ly = orbRy * sinA;
                      shipX = planetX + lx * cr - ly * sr;
                      shipY = planetY + lx * sr + ly * cr;
                      var dlx = -orbRx * sinA, dly = orbRy * cosA;
                      tx = dlx * cr - dly * sr;
                      ty = dlx * sr + dly * cr;
                      if (ou < 0.12) burnLevel = 1 - ou / 0.12;
                    }
                    var shipAng = Math.atan2(ty, tx);

                    // Update zero-GC phosphor comet trail & ion/delta-v plume particles
                    if (!reduced) {
                      if (trailLen < TRAIL_N) {
                        trailX[trailLen] = shipX; trailY[trailLen] = shipY; trailLen++;
                      } else {
                        for (var ti = 0; ti < TRAIL_N - 1; ti++) {
                          trailX[ti] = trailX[ti + 1]; trailY[ti] = trailY[ti + 1];
                        }
                        trailX[TRAIL_N - 1] = shipX; trailY[TRAIL_N - 1] = shipY;
                      }
                      var backX = -Math.cos(shipAng), backY = -Math.sin(shipAng);
                      var emitCount = burnLevel > 0.25 ? 3 : (tick % 2 === 0 ? 1 : 0);
                      for (var ei = 0; ei < emitCount; ei++) {
                        var spread = (fastRng() - 0.5) * (burnLevel > 0.25 ? 0.62 : 0.28);
                        var spd = (burnLevel > 0.25 ? 1.5 : 0.75) + fastRng() * 0.9;
                        var ca = Math.cos(spread), sa = Math.sin(spread);
                        var pvx = (backX * ca - backY * sa) * spd;
                        var pvy = (backX * sa + backY * ca) * spd;
                        spawnPlume(shipX + backX * 5, shipY + backY * 5, pvx, pvy,
                          burnLevel > 0.25 ? (1.4 + fastRng() * 1.6) : (0.9 + fastRng() * 1.1),
                          burnLevel > 0.25 ? (16 + fastRng() * 12) : (18 + fastRng() * 12),
                          burnLevel > 0.25 ? 1 : 0);
                      }
                      for (var pi = 0; pi < PLUME_N; pi++) {
                        if (pLife[pi] > 0) {
                          pX[pi] += pVx[pi]; pY[pi] += pVy[pi];
                          pVx[pi] *= 0.96; pVy[pi] *= 0.96;
                          pLife[pi] -= 1;
                        }
                      }
                    }

                    // Hohmann delta-v burn node beacons (TPI departure & MOI capture)
                    ctx2.save();
                    for (var ni = 0; ni < 2; ni++) {
                      var nx = ni === 0 ? depX : capX;
                      var ny = ni === 0 ? depY : capY;
                      var nPulse = reduced ? 1 : (0.8 + 0.25 * Math.sin(tick * 0.08 + ni * 2.1));
                      if (!isHC && hasRG) {
                        var ng = ctx2.createRadialGradient(nx, ny, 0.5, nx, ny, 10 * nPulse);
                        ng.addColorStop(0, ni === 0 ? 'rgba(56,189,248,0.65)' : 'rgba(251,191,36,0.72)');
                        ng.addColorStop(1, 'rgba(251,191,36,0)');
                        ctx2.fillStyle = ng; ctx2.beginPath(); ctx2.arc(nx, ny, 10 * nPulse, 0, Math.PI * 2); ctx2.fill();
                      }
                      ctx2.strokeStyle = isHC ? '#ffff00' : (ni === 0 ? '#7dd3fc' : '#fde047');
                      ctx2.lineWidth = 1.2;
                      ctx2.beginPath(); ctx2.arc(nx, ny, 3.2 * nPulse, 0, Math.PI * 2); ctx2.stroke();
                    }
                    ctx2.restore();

                    // Destination planet
                    drawPlanet(ctx2, planetX, planetY, pR, destination, tick);

                    // Render smooth tapered phosphor comet trail
                    ctx2.save();
                    if (!isHC) ctx2.globalCompositeOperation = 'lighter';
                    if (reduced) {
                      // Clean static illuminated transfer wake behind spacecraft
                      ctx2.strokeStyle = isHC ? '#ffff00' : 'rgba(103,232,249,0.72)';
                      ctx2.lineWidth = isHC ? 2.2 : 2.8;
                      ctx2.beginPath(); ctx2.moveTo(depX, depY);
                      ctx2.quadraticCurveTo(W * 0.21, H * 0.48, shipX, shipY);
                      ctx2.stroke();
                    } else if (trailLen > 2) {
                      ctx2.lineCap = 'round';
                      for (var tj = 1; tj < trailLen; tj++) {
                        var tf = tj / trailLen;
                        ctx2.strokeStyle = isHC ? '#ffff00' : ('rgba(103,232,249,' + (tf * tf * 0.72).toFixed(3) + ')');
                        ctx2.lineWidth = 0.7 + tf * 2.8;
                        ctx2.beginPath();
                        ctx2.moveTo(trailX[tj - 1], trailY[tj - 1]);
                        ctx2.lineTo(trailX[tj], trailY[tj]);
                        ctx2.stroke();
                      }
                    }
                    // Render zero-GC ion-thruster plasma & delta-v burn burst particles
                    if (!reduced) {
                      for (var pj = 0; pj < PLUME_N; pj++) {
                        if (pLife[pj] <= 0) continue;
                        var pf = pLife[pj] / pMax[pj];
                        if (isHC) {
                          ctx2.fillStyle = pKind[pj] === 1 ? '#ffff00' : '#00ff00';
                          ctx2.globalAlpha = Math.max(0.35, pf);
                        } else if (pKind[pj] === 1) {
                          ctx2.fillStyle = 'rgba(253,224,71,' + (pf * 0.85).toFixed(2) + ')';
                        } else {
                          ctx2.fillStyle = 'rgba(103,232,249,' + (pf * 0.72).toFixed(2) + ')';
                        }
                        ctx2.beginPath();
                        ctx2.arc(pX[pj], pY[pj], Math.max(0.5, pSize[pj] * pf), 0, Math.PI * 2);
                        ctx2.fill();
                      }
                      ctx2.globalAlpha = 1;
                    }
                    ctx2.restore();

                    // Spacecraft silhouette + ion-thruster plasma plume
                    drawSpacecraftWithPlume(ctx2, shipX, shipY, shipAng, 0.75, burnLevel, isHC, reduced, tick);

                    // Vignette (bypassed in High-Contrast)
                    if (!isHC && hasRG) {
                      var vg = ctx2.createRadialGradient(W * 0.5, H * 0.5, Math.min(W, H) * 0.3, W * 0.5, H * 0.5, Math.max(W, H) * 0.7);
                      vg.addColorStop(0, 'transparent'); vg.addColorStop(1, 'rgba(0,0,0,0.42)');
                      ctx2.fillStyle = vg; ctx2.fillRect(0, 0, W, H);
                    }
                  }
                  draw();
                  if (typeof ResizeObserver === 'function') {
                    cvEl._briefRo = new ResizeObserver(function() {
                      if (!cvEl.isConnected) { try { cvEl._briefRo.disconnect(); } catch (_) {} cvEl._briefRo = null; return; }
                      syncBriefDims();
                      if (sePrefersReducedMotion()) draw();
                    });
                    cvEl._briefRo.observe(cvEl.parentElement || cvEl);
                  }
                  // Cancel animation & ResizeObserver when canvas leaves DOM
                  var obs = new MutationObserver(function() {
                    if (!document.contains(cvEl)) {
                      cancelAnimationFrame(cvEl._briefAnim);
                      if (cvEl._briefRo) { try { cvEl._briefRo.disconnect(); } catch (_) {} cvEl._briefRo = null; }
                      obs.disconnect();
                    }
                  });
                  obs.observe(document.body, { childList: true, subtree: true });
                }
              })
            ),
            // Briefing text
            h('div', { className: 'p-4 space-y-3' },
              h('h3', { className: 'text-lg font-black text-white flex items-center gap-2' }, destination.emoji, ' Mission to ' + destination.name),
              h('p', { className: 'text-xs text-slate-300 leading-relaxed' }, destination.desc),
              h('div', { className: 'grid grid-cols-2 gap-2 text-[0.6875rem]' },
                h('div', { className: 'bg-white/5 rounded-lg p-2' }, h('span', { className: 'text-slate-400' }, 'Gravity: '), h('span', { className: 'text-white font-bold' }, destination.gravity + ' m/s\u00B2')),
                h('div', { className: 'bg-white/5 rounded-lg p-2' }, h('span', { className: 'text-slate-400' }, 'Temp: '), h('span', { className: 'text-white font-bold' }, destination.temp)),
                h('div', { className: 'bg-white/5 rounded-lg p-2' }, h('span', { className: 'text-slate-400' }, 'Atmosphere: '), h('span', { className: 'text-white font-bold' }, destination.atmosphere)),
                h('div', { className: 'bg-white/5 rounded-lg p-2' }, h('span', { className: 'text-slate-400' }, 'Travel: '), h('span', { className: 'text-white font-bold' }, destination.travelDays + ' days'))
              ),
              h('div', { className: 'flex flex-wrap gap-1' },
                destination.hazards.map(function(hz) {
                  return h('span', { key: hz, className: 'px-2 py-0.5 rounded-full text-[0.6875rem] bg-red-500/10 text-red-300 border border-red-500/20' }, '\u26A0\uFE0F ' + hz);
                })
              ),
              missionDossier && h('div', { 'data-spaceexplorer-dossier': 'true', className: 'rounded-lg border border-indigo-700/60 bg-indigo-950/35 p-3' },
                h('div', { className: 'flex flex-wrap items-center justify-between gap-2 mb-2' },
                  h('div', { className: 'text-[0.6875rem] font-black uppercase tracking-wider text-indigo-300' }, '\uD83D\uDCC2 Mission Dossier'),
                  h('span', { className: 'rounded-full border border-indigo-600 px-2 py-0.5 text-[0.625rem] font-bold text-indigo-200' }, 'Risk: ' + missionDossier.riskBand)
                ),
                h('p', { className: 'text-[0.6875rem] leading-relaxed text-slate-200 mb-2' }, missionDossier.guidingQuestion),
                h('div', { className: 'grid gap-1 md:grid-cols-3' },
                  missionDossier.stagePlan.map(function(stage) {
                    return h('div', { key: stage.name, className: 'rounded-md bg-white/5 p-2 border border-white/10' },
                      h('div', { className: 'text-[0.625rem] font-black uppercase tracking-wide text-cyan-300' }, stage.name),
                      h('p', { className: 'text-[0.6875rem] text-slate-300 leading-snug mt-1' }, stage.action)
                    );
                  })
                ),
                h('div', { className: 'mt-2 grid gap-1 md:grid-cols-3' },
                  missionDossier.evidenceGoals.map(function(goal) {
                    return h('div', { key: goal.id, className: 'rounded-md bg-cyan-500/5 p-2 border border-cyan-500/15' },
                      h('div', { className: 'text-[0.625rem] font-bold text-cyan-200' }, goal.label),
                      h('p', { className: 'text-[0.6875rem] text-slate-300 leading-snug' }, goal.prompt)
                    );
                  })
                )
              ),
              renderInteriorOrientation(),
              missionDossier && h('div', { 'data-spaceexplorer-intent': 'true', className: 'rounded-lg border border-purple-600/40 bg-purple-950/25 p-3' },
                h('div', { className: 'flex flex-wrap items-center justify-between gap-2 mb-2' },
                  h('div', { className: 'text-[0.6875rem] font-black uppercase tracking-wider text-purple-200' }, '\uD83E\uDDED Commander\'s Hypothesis'),
                  h('span', { className: 'text-[0.625rem] font-bold ' + ((missionIntent || '').trim().length >= 20 ? 'text-green-300' : 'text-amber-300') }, ((missionIntent || '').trim().length >= 20 ? 'ready to test' : '20+ chars suggested'))
                ),
                h('p', { className: 'text-[0.6875rem] text-slate-300 leading-relaxed mb-2' }, 'Before launch, predict what will matter most. Your debrief will compare this claim against the evidence you collect.'),
                h('div', { className: 'flex flex-wrap gap-1 mb-2' },
                  missionDossier.evidenceGoals.slice(0, 3).map(function(goal) {
                    return h('button', {
                      key: goal.id, type: 'button',
                      onClick: function() { upd('missionIntent', ('I predict ' + goal.label + ' evidence will decide whether the crew can survive ' + destination.name + '.').slice(0, 220)); },
                      className: 'px-2 py-1 rounded-md bg-white/5 border border-white/10 hover:border-purple-400/50 text-[0.625rem] font-bold text-purple-100 focus:ring-2 focus:ring-purple-400 focus:outline-none'
                    }, 'Use ' + goal.label);
                  })
                ),
                h('textarea', {
                  value: missionIntent,
                  onChange: function(e) { var v = (e.target.value || '').slice(0, 220); upd('missionIntent', v); _seSetLiveField('missionIntent', v); },
                  onBlur: function(e) { var v = (e.target.value || '').slice(0, 220); _seSetLiveField('missionIntent', v); },
                  rows: 3, maxLength: 220,
                  placeholder: __alloT('stem.spaceexplorer.example_i_predict_oxygen_and_hull_margins_wi','Example: I predict oxygen and hull margins will matter more than science points until we understand the radiation belts.'),
                  'aria-label': __alloT('stem.spaceexplorer.a11y_mission_hypothesis', 'Mission hypothesis'),
                  className: 'w-full rounded-lg bg-slate-950/70 border border-purple-600/30 p-2 text-xs text-white placeholder:text-slate-500 focus:ring-2 focus:ring-purple-400 focus:outline-none'
                }),
                h('div', { className: 'mt-1 text-[0.625rem] text-slate-400 text-right' }, (missionIntent || '').length + '/220'),
                missionProtocol && h('div', { 'data-spaceexplorer-protocol': 'true', className: 'mt-2 rounded-lg bg-slate-950/45 border border-purple-500/25 p-2' },
                  h('div', { className: 'flex flex-wrap items-center justify-between gap-2 mb-1' },
                    h('span', { className: 'text-[0.625rem] font-black uppercase tracking-wide text-purple-200' }, missionProtocol.icon + ' Generated Protocol'),
                    h('span', { className: 'text-[0.625rem] font-bold text-slate-300' }, missionProtocol.label)
                  ),
                  h('p', { className: 'text-[0.6875rem] text-slate-300 leading-snug' }, missionProtocol.ruleText),
                  h('p', { className: 'text-[0.6875rem] text-purple-100 leading-snug mt-1' }, missionProtocol.rationale),
                  buildProtocolEventLens(missionProtocol, missionDossier, turn, decisionLog) && h('p', { 'data-spaceexplorer-deck-lens': 'true', className: 'text-[0.6875rem] text-cyan-100 leading-snug mt-1' }, buildProtocolEventLens(missionProtocol, missionDossier, turn, decisionLog).playerFacing)
                )
              ),
              missionObjectives.length > 0 && h('div', { 'data-spaceexplorer-objectives': 'true', className: 'rounded-lg border border-emerald-600/40 bg-emerald-950/20 p-3' },
                h('div', { className: 'flex flex-wrap items-center justify-between gap-2 mb-2' },
                  h('div', { className: 'text-[0.6875rem] font-black uppercase tracking-wider text-emerald-200' }, '\uD83C\uDFAF Optional Mission Objectives'),
                  h('span', { className: 'text-[0.625rem] font-bold text-slate-300' }, 'Bonus science available')
                ),
                h('div', { className: 'grid gap-1 md:grid-cols-3' },
                  missionObjectives.map(function(obj) {
                    return h('div', { key: obj.id, className: 'rounded-lg bg-white/5 border border-white/10 p-2' },
                      h('div', { className: 'flex items-center justify-between gap-2' },
                        h('span', { className: 'text-[0.625rem] font-bold text-emerald-200' }, obj.icon + ' ' + obj.label),
                        h('span', { className: 'text-[0.625rem] text-cyan-200' }, '+' + obj.reward + ' science')
                      ),
                      h('p', { className: 'text-[0.6875rem] text-slate-300 leading-snug mt-1' }, obj.prompt)
                    );
                  })
                )
              ),
              // Crew roster
              crew.length > 0 && h('div', { className: 'bg-white/5 rounded-lg p-3 border border-white/10' },
                h('p', { className: 'text-[0.6875rem] text-slate-400 font-bold mb-2' }, t('stem.spaceexplorer.your_crew', '\uD83D\uDC68\u200D\uD83D\uDE80 YOUR CREW')),
                h('div', { className: 'se-two-column-grid grid grid-cols-2 gap-2' },
                  crew.map(function(c) {
                    return h('div', { key: c.name, className: 'flex items-center gap-2 bg-white/5 rounded-lg p-2' },
                      h('span', { className: 'text-lg' }, c.emoji),
                      h('div', null,
                        h('p', { className: 'text-[0.6875rem] font-bold text-white' }, c.name),
                        h('p', { className: 'text-[0.6875rem] text-slate-400' }, c.role),
                        h('p', { className: 'text-[0.6875rem] text-indigo-300 italic' }, '"' + c.quote + '"')
                      )
                    );
                  })
                )
              ),
              h(SpaceExplorerOfflineCoach, { React: React, ctx: ctx, destination: destination, isContrast: isContrast, isDark: isDark, t: t }),
              h('div', { className: 'se-toolbar flex gap-2' },
                h('button', {
                  type: 'button',
                  onClick: function() { clearCurrentMission('Briefing closed. Returned to destination selection.'); },
                  className: 'flex-1 rounded-xl border border-slate-500 bg-slate-800 px-3 py-3 text-sm font-bold text-white hover:bg-slate-700'
                }, t('stem.spaceexplorer.back_to_destinations', '\u2190 Back to destinations')),
                h('button', {
                  type: 'button',
                  onClick: function() { updAll({ missionPhase: 'allocate', confirmAbort: false }); },
                  className: 'flex-1 rounded-xl border border-purple-300 bg-purple-700 px-3 py-3 text-sm font-bold text-white hover:bg-purple-600'
                }, t('stem.spaceexplorer.launch_mission', '\uD83D\uDE80 Continue to power setup'))
              )
            )
          )
        );
      }

      // ── Power Allocation (pre-turn resource planning) ──
      // Distribute pips across four ship systems. Life Support reduces O2 drain,
      // Science pips add bonus science per event, Shields mitigate hull damage,
      // Comms waives the wrong-specialty morale penalty on consults. Launch
      // commits the allocation and fires the next event.
      if (missionPhase === 'allocate' && destination && resources) {
        var allocPool = getPipPool(unlockedTech);
        var allocSum = powerAllocation.life + powerAllocation.science + powerAllocation.shields + powerAllocation.comms;
        var allocRemaining = allocPool - allocSum;
        var preflightInteriorReady = isInteriorReadinessComplete(interiorOrientation);
        var bumpAlloc = function(key, delta) {
          var next = Object.assign({}, powerAllocation);
          var cur = next[key] || 0;
          var target = cur + delta;
          if (target < 0) return;
          if (delta > 0 && allocRemaining <= 0) return;
          next[key] = target;
          upd('powerAllocation', next);
        };
        var allocSystems = [
          { key: 'life',    emoji: '\uD83E\uDEE7', label: t('stem.spaceexplorer.life_support', 'Life Support'), color: '#38bdf8', hint: t('stem.spaceexplorer.each_pip_reduces_o_drain_by_1', 'Each pip reduces O\u2082 drain by 1.') },
          { key: 'science', emoji: '\uD83D\uDD2C', label: t('stem.spaceexplorer.science', 'Science'),      color: '#a78bfa', hint: t('stem.spaceexplorer.each_pip_adds_1_science_at_event_resol', 'Each pip adds +1 science at event resolution.') },
          { key: 'shields', emoji: '\uD83D\uDEE1\uFE0F', label: t('stem.spaceexplorer.shields', 'Shields'), color: '#22c55e', hint: t('stem.spaceexplorer.each_pip_mitigates_1_point_of_hull_dam', 'Each pip mitigates 1 point of hull damage.') },
          { key: 'comms',   emoji: '\uD83D\uDCE1', label: t('stem.spaceexplorer.comms', 'Comms'),        color: '#f59e0b', hint: t('stem.spaceexplorer.3_pips_waives_wrong_specialty_consult_', '3+ pips waives wrong-specialty consult penalty.') }
        ];
        var projectedDrain = applyTurnDrain(resources, destination, unlockedTech, powerAllocation);
        var missionForecast = buildMissionForecast(destination, resources, turn, maxTurns, missionDossier, missionProtocol, decisionLog, powerAllocation);
        var applyAllocationPreset = function(focusKey) {
          var next = normalizeAllocation(null, unlockedTech);
          if (focusKey && next[focusKey] !== undefined) {
            for (var move = 0; move < 2; move++) {
              var donor = Object.keys(next).filter(function(key) { return key !== focusKey && next[key] > 1; })
                .sort(function(a, b) { return next[b] - next[a]; })[0];
              if (!donor) break;
              next[donor] -= 1;
              next[focusKey] += 1;
            }
          }
          upd('powerAllocation', next);
          announceToSR(focusKey ? 'Power preset applied. Prioritizing ' + focusKey + '.' : 'Balanced power preset applied.');
        };
        return h('div', { className: 'se-shell space-y-3', role: 'main', 'data-spaceexplorer-ux': 'power-allocation', 'aria-label': t('stem.spaceexplorer.power_allocation_2', 'Power allocation') },
          renderLifecycleGuard('allocate'),
          renderMissionProgress('allocate'),
          h('div', { 'data-spaceexplorer-preflight': 'true', className: 'se-toolbar flex items-center justify-between gap-2 rounded-xl border border-slate-600 bg-slate-900/80 p-2.5' },
            h('button', {
              type: 'button',
              onClick: function() { updAll({ missionPhase: 'briefing', confirmAbort: false }); },
              className: 'rounded-lg border border-cyan-400 bg-cyan-950 px-3 py-2 text-xs font-bold text-cyan-100 hover:bg-cyan-900'
            }, '\u2190 Back to briefing'),
            h('div', { className: 'text-right', role: 'status' },
              h('div', { className: 'text-xs font-bold ' + (preflightInteriorReady ? 'text-green-200' : 'text-slate-100') }, preflightInteriorReady ? 'Cabin orientation complete' : 'Cabin orientation optional'),
              h('div', { className: 'text-[0.6875rem] text-slate-300' }, preflightInteriorReady ? 'First launch: up to +3 morale for rehearsed crew coordination' + ((interiorOrientation.maneuverControlledMoves || 0) > 0 ? '. Maneuver route practiced.' : '') : 'Return to the briefing any time before launch')
            )
          ),
          renderMissionExit(),
          h('div', { className: 'bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 rounded-xl p-4 border border-indigo-700/50' },
            h('div', { className: 'flex items-center justify-between mb-2' },
              h('div', null,
                h('h2', { className: 'text-sm font-black text-white' }, t('stem.spaceexplorer.power_allocation_3', '\u26A1 Power Allocation')),
                h('p', { className: 'text-[0.6875rem] text-slate-400' }, 'Distribute ' + allocPool + ' pips before Turn ' + (turn + 1) + '/' + maxTurns)
              ),
              h('div', { className: 'text-right' },
                h('div', { className: 'text-[0.625rem] text-slate-300 uppercase tracking-wide' }, t('stem.spaceexplorer.remaining', 'Remaining')),
                h('div', { className: 'text-lg font-black ' + (allocRemaining === 0 ? 'text-green-300' : allocRemaining > 0 ? 'text-amber-300' : 'text-red-300'), 'aria-live': 'polite' }, allocRemaining)
              )
            ),
            h('div', { className: 'se-two-column-grid mb-3 grid grid-cols-2 gap-2', role: 'group', 'aria-label': t('stem.spaceexplorer.power_presets', 'Power allocation presets') },
              h('button', {
                type: 'button',
                onClick: function() { applyAllocationPreset(null); },
                className: 'rounded-lg border border-slate-400 bg-slate-800 px-3 py-2 text-xs font-bold text-white hover:bg-slate-700'
              }, t('stem.spaceexplorer.balanced_preset', 'Use balanced preset')),
              h('button', {
                type: 'button',
                onClick: function() { applyAllocationPreset(missionForecast && missionForecast.recommendedSystem); },
                disabled: !missionForecast || !missionForecast.recommendedSystem,
                className: 'rounded-lg border border-cyan-300 bg-cyan-950 px-3 py-2 text-xs font-bold text-cyan-100 hover:bg-cyan-900'
              }, missionForecast && missionForecast.recommendedLabel ? 'Prioritize ' + missionForecast.recommendedLabel : 'Use forecast preset')
            ),
            h('div', { className: 'space-y-2', role: 'group', 'aria-label': t('stem.spaceexplorer.power_systems', 'Power systems') },
              allocSystems.map(function(sys) {
                var val = powerAllocation[sys.key] || 0;
                return h('div', { key: sys.key, className: 'bg-white/5 rounded-lg p-2.5 border border-white/10' },
                  h('div', { className: 'flex items-center justify-between' },
                    h('div', { className: 'flex items-center gap-2' },
                      h('span', { className: 'text-lg', 'aria-hidden': 'true' }, sys.emoji),
                      h('div', null,
                        h('div', { className: 'text-[0.6875rem] font-bold text-white' }, sys.label),
                        h('div', { className: 'text-[0.625rem] text-slate-400' }, sys.hint)
                      )
                    ),
                    h('div', { className: 'flex items-center gap-1.5' },
                      h('button', {
                        type: 'button',
                        onClick: function() { bumpAlloc(sys.key, -1); },
                        disabled: val <= 0,
                        'aria-label': __alloT('stem.spaceexplorer.a11y_decrease_sys_aria', 'Decrease {label}. Currently {val} pips.').replace('{label}', function () { return sys.label; }).replace('{val}', val),
                        className: 'w-7 h-7 rounded-md bg-slate-700 hover:bg-slate-600 disabled:opacity-30 text-white font-bold focus:ring-2 focus:ring-indigo-400 focus:outline-none'
                      }, '\u2212'),
                      h('div', {
                        'aria-label': __alloT('stem.spaceexplorer.a11y_sys_pips_aria', '{label}: {val} of {pool} pips').replace('{label}', function () { return sys.label; }).replace('{val}', val).replace('{pool}', allocPool),
                        className: 'w-10 text-center text-sm font-mono font-bold text-white'
                      }, val),
                      h('button', {
                        type: 'button',
                        onClick: function() { bumpAlloc(sys.key, 1); },
                        disabled: allocRemaining <= 0,
                        'aria-label': __alloT('stem.spaceexplorer.a11y_increase_sys_aria', 'Increase {label}. Currently {val} pips; {rem} unallocated.').replace('{label}', function () { return sys.label; }).replace('{val}', val).replace('{rem}', allocRemaining),
                        className: 'w-7 h-7 rounded-md bg-slate-700 hover:bg-slate-600 disabled:opacity-30 text-white font-bold focus:ring-2 focus:ring-indigo-400 focus:outline-none'
                      }, '+')
                    )
                  )
                );
              })
            )
          ),
          missionForecast && h('div', { 'data-spaceexplorer-forecast': 'true', className: 'rounded-xl border border-cyan-700/40 bg-cyan-950/20 p-3' },
            h('div', { className: 'flex flex-wrap items-center justify-between gap-2 mb-2' },
              h('div', { className: 'text-[0.6875rem] font-black uppercase tracking-wider text-cyan-200' }, '\uD83D\uDCE1 Mission Forecast'),
              h('span', { className: 'rounded-full border px-2 py-0.5 text-[0.625rem] font-bold ' + (missionForecast.aligned ? 'border-green-500/40 text-green-200 bg-green-500/10' : 'border-amber-500/40 text-amber-200 bg-amber-500/10') }, missionForecast.aligned ? 'allocation aligned' : 'consider ' + missionForecast.recommendedLabel)
            ),
            h('div', { className: 'grid gap-1 md:grid-cols-3' },
              h('div', { className: 'rounded-lg bg-white/5 border border-white/10 p-2' },
                h('div', { className: 'text-[0.625rem] font-bold text-cyan-200' }, 'Likely pressure'),
                h('p', { className: 'text-[0.6875rem] text-slate-300 leading-snug' }, missionForecast.stage + ' · ' + missionForecast.category + ' · ' + missionForecast.confidence + ' confidence')
              ),
              h('div', { className: 'rounded-lg bg-white/5 border border-white/10 p-2' },
                h('div', { className: 'text-[0.625rem] font-bold text-purple-200' }, 'Why'),
                h('p', { className: 'text-[0.6875rem] text-slate-300 leading-snug' }, missionForecast.pressure)
              ),
              h('div', { className: 'rounded-lg bg-white/5 border border-white/10 p-2' },
                h('div', { className: 'text-[0.625rem] font-bold text-green-200' }, 'Planning move'),
                h('p', { className: 'text-[0.6875rem] text-slate-300 leading-snug' }, missionForecast.reason)
              )
            ),
            missionForecast.lens && h('p', { className: 'mt-2 text-[0.6875rem] text-cyan-100 leading-snug' }, missionForecast.lens.playerFacing)
          ),
          missionProtocol && turn >= 3 && h('div', { 'data-spaceexplorer-protocol-checkpoint': 'true', className: 'rounded-xl border border-fuchsia-700/40 bg-fuchsia-950/15 p-3' },
            h('div', { className: 'flex flex-wrap items-center justify-between gap-2 mb-1' },
              h('div', { className: 'text-[0.6875rem] font-black uppercase tracking-wider text-fuchsia-200' }, '🔄 Protocol Checkpoint'),
              h('span', { className: 'text-[0.625rem] font-bold ' + (protocolRevisionApplied ? 'text-green-300' : 'text-amber-200') }, protocolRevisionApplied ? 'revision applied' : 'one revision available')
            ),
            protocolRevisionApplied && missionProtocol.revision ? h('p', { className: 'text-[0.6875rem] text-slate-300 leading-snug' }, missionProtocol.revision.summary + ' Justification: ' + missionProtocol.revision.justification) : h('div', null,
              h('p', { className: 'text-[0.6875rem] text-slate-300 leading-snug mb-1.5' }, 'After three turns, use evidence to decide whether the rule still fits. Write what changed; the revision can only choose a bounded protocol family.'),
              h('textarea', {
                value: protocolRevisionDraft,
                onChange: function(e) { var v = (e.target.value || '').slice(0, 220); upd('protocolRevisionDraft', v); _seSetLiveField('protocolRevisionDraft', v); },
                onBlur: function(e) { var v = (e.target.value || '').slice(0, 220); _seSetLiveField('protocolRevisionDraft', v); },
                rows: 2, maxLength: 220,
                placeholder: __alloT('stem.spaceexplorer.the_oxygen_margin_is_falling_faster_than_pre','The oxygen margin is falling faster than predicted, so I will prioritize life support because ...'),
                'aria-label': __alloT('stem.spaceexplorer.a11y_protocol_revision_justification', 'Protocol revision justification'),
                className: 'w-full rounded-md bg-slate-950/70 border border-fuchsia-600/30 p-2 text-xs text-white placeholder:text-slate-500 focus:ring-2 focus:ring-fuchsia-400 focus:outline-none'
              }),
              h('div', { className: 'flex items-center justify-between gap-2 mt-1' },
                h('span', { className: 'text-[0.625rem] text-slate-400' }, protocolRevisionDraft.length + '/220; 20+ chars suggested'),
                h('button', {
                  type: 'button',
                  onClick: applyProtocolRevision,
                  disabled: protocolRevisionDraft.trim().length < 20,
                  className: 'px-2.5 py-1.5 rounded-md text-[0.625rem] font-bold text-white bg-fuchsia-600 hover:bg-fuchsia-700 disabled:opacity-40 disabled:cursor-not-allowed focus:ring-2 focus:ring-fuchsia-400 focus:outline-none'
                }, 'Apply revision')
              )
            )
          ),
          // Projected drain preview
          h('div', { className: 'bg-white/5 rounded-xl p-2.5 border border-white/10', role: 'status' },
            h('div', { className: 'text-[0.625rem] text-slate-300 uppercase tracking-wide mb-1' }, t('stem.spaceexplorer.projected_next_turn', 'Projected next turn')),
            h('div', { className: 'flex flex-wrap gap-x-3 gap-y-1 text-[0.6875rem]' },
              Object.keys(RESOURCES).filter(function(k) { return RESOURCES[k].max !== 999; }).map(function(k) {
                var before = resources[k] || 0;
                var after = projectedDrain[k] || 0;
                var diff = after - before;
                return h('span', { key: k, className: diff < 0 ? 'text-red-300' : diff > 0 ? 'text-green-300' : 'text-slate-400' },
                  RESOURCES[k].emoji + ' ' + before + ' \u2192 ' + after + (diff !== 0 ? ' (' + (diff > 0 ? '+' : '') + diff + ')' : '')
                );
              })
            )
          ),
          // Active tech indicators — tiny chips showing which unlocked tech is
          // helping this mission. Silent systems become visible — a student
          // who bought Recycler can now SEE it working ("O2 saves active").
          unlockedTech.length > 0 && h('div', { className: 'bg-white/5 rounded-xl p-2.5 border border-white/10' },
            h('div', { className: 'text-[0.625rem] text-slate-300 uppercase tracking-wide mb-1' }, t('stem.spaceexplorer.active_tech', 'Active Tech')),
            h('div', { className: 'flex flex-wrap gap-1', role: 'list', 'aria-label': t('stem.spaceexplorer.active_ship_technologies', 'Active ship technologies') },
              TECH_TREE.filter(function(t) { return unlockedTech.indexOf(t.id) >= 0; }).map(function(t) {
                return h('span', {
                  key: t.id, role: 'listitem', title: t.name + ' \u2014 ' + t.desc,
                  'aria-label': t.name + ' active: ' + t.desc,
                  className: 'flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/30 text-[0.625rem] text-emerald-200'
                },
                  h('span', { 'aria-hidden': 'true' }, t.emoji),
                  h('span', { className: 'font-bold' }, t.name.split(' ')[0])
                );
              })
            )
          ),
          h(SpaceExplorerDeltaVBench, { React: React, ctx: ctx, profileId: activeProfileId, isContrast: isContrast, isDark: isDark, t: t, awardStemXP: awardStemXP, addToast: addToast }),
          h('button', {
            type: 'button',
            onClick: function() {
              updAll({ missionPhase: 'explore', consultUsed: false, revealedHiddenOption: false });
              generateEvent();
            },
            disabled: allocRemaining !== 0,
            className: 'w-full py-3 rounded-xl text-sm font-bold text-white ' +
              (allocRemaining === 0
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 shadow-lg'
                : 'bg-slate-700 opacity-60 cursor-not-allowed') +
              ' transition-all motion-reduce:transition-none focus:ring-2 focus:ring-purple-400 focus:outline-none'
          }, allocRemaining === 0 ? '\uD83D\uDE80 Launch Turn' : 'Allocate ' + allocRemaining + ' more pip' + (Math.abs(allocRemaining) === 1 ? '' : 's'))
        );
      }

      // ── Exploration (resource HUD + event/outcome cycle) ──
      if ((missionPhase === 'explore' || missionPhase === 'event' || missionPhase === 'outcome') && destination && resources) {
        return h('div', { className: 'se-shell space-y-3', role: 'main', 'data-spaceexplorer-ux': 'mission', 'aria-label': 'Active mission to ' + destination.name },
          renderLifecycleGuard(missionPhase),
          renderMissionProgress(missionPhase),
          renderMissionExit(),
          // Resource HUD
          h('div', { className: 'bg-gradient-to-r from-slate-900 to-slate-800 rounded-xl p-3 border border-slate-600' },
            h('div', { className: 'flex justify-between items-center mb-2' },
              h('div', { className: 'flex flex-wrap items-center gap-2' },
                h('span', { className: 'text-sm' }, destination.emoji),
                h('span', { className: 'text-xs font-bold text-white' }, destination.name),
                // Mini crew indicators
                crew.length > 0 && h('div', { className: 'flex gap-0.5 ml-1' },
                  crew.map(function(c) {
                    return h('span', { key: c.name, title: c.name + ' (' + c.role + ')', className: 'text-[0.6875rem] cursor-default' }, c.emoji);
                  })
                ),
                d.interiorReadinessApplied && h('span', { 'data-spaceexplorer-readiness-applied': 'true', className: 'rounded-md border border-green-500 bg-green-950/70 px-2 py-1 text-[0.6875rem] font-bold text-green-100' }, 'Cabin practice applied')
              ),
              h('span', { className: 'text-[0.6875rem] font-mono text-slate-200' }, 'Turn ' + turn + '/' + maxTurns)
            ),
            h('div', { className: 'se-resource-grid grid grid-cols-3 gap-2', role: 'group', 'aria-label': t('stem.spaceexplorer.ship_resources', 'Ship resources') },
              Object.keys(RESOURCES).map(function(k) {
                var r = RESOURCES[k];
                var val = resources[k] || 0;
                var pct = r.max === 999 ? 100 : Math.round(val / r.max * 100);
                var barColor = val <= r.max * 0.15 ? '#ef4444' : val <= r.max * 0.3 ? '#f59e0b' : r.color;
                var statusText = r.max === 999 ? val + ' points' : val + '% ' + (val <= 15 ? '(critical)' : val <= 30 ? '(low)' : '');
                var statusLevel = r.max === 999 ? 'Collected' : val <= 15 ? 'Critical' : val <= 30 ? 'Low' : 'Stable';
                var statusClass = statusLevel === 'Critical' ? 'text-red-200' : statusLevel === 'Low' ? 'text-amber-200' : statusLevel === 'Stable' ? 'text-green-200' : 'text-cyan-200';
                return h('div', { key: k, 'data-resource-status': statusLevel.toLowerCase(), className: 'rounded-lg border border-slate-600 bg-white/5 p-2' },
                  h('div', { className: 'flex justify-between text-[0.6875rem] mb-0.5' },
                    h('span', { className: 'text-slate-300' }, r.emoji + ' ' + r.label),
                    h('span', { className: 'font-bold text-white', 'aria-label': r.label + ': ' + statusText }, r.max === 999 ? val : val + '%')
                  ),
                  h('div', { className: 'mb-1 text-[0.6875rem] font-bold ' + statusClass }, statusLevel),
                  r.max !== 999 && h('div', {
                    className: 'h-2 bg-slate-600 rounded-full overflow-hidden',
                    role: 'progressbar', 'aria-valuenow': val, 'aria-valuemin': 0, 'aria-valuemax': r.max,
                    'aria-label': r.label + ' ' + statusText
                  },
                    h('div', { style: { width: pct + '%', backgroundColor: barColor }, className: 'h-full rounded-full transition-all motion-reduce:transition-none duration-500' })
                  )
                );
              })
            )
          ),

          missionDossier && h('div', { 'data-spaceexplorer-evidence': 'true', className: 'rounded-xl border border-cyan-700/50 bg-cyan-950/20 p-3' },
            h('div', { className: 'flex flex-wrap items-center justify-between gap-2 mb-2' },
              h('div', { className: 'text-[0.6875rem] font-black uppercase tracking-wider text-cyan-200' }, '\uD83E\uDDEA Expedition Evidence'),
              h('span', { className: 'text-[0.625rem] font-bold text-slate-300' }, missionEvidence.length + ' observations logged')
            ),
            missionIntentAssessment && h('div', { className: 'mb-2 rounded-lg bg-slate-950/45 border border-cyan-500/20 p-2' },
              h('div', { className: 'flex flex-wrap items-center justify-between gap-2' },
                h('span', { className: 'text-[0.625rem] font-black uppercase tracking-wide text-cyan-200' }, 'Hypothesis status: ' + missionIntentAssessment.status),
                h('span', { className: 'text-[0.625rem] text-slate-300' }, missionIntentAssessment.supportCount + '/' + missionIntentAssessment.goalCount + ' evidence goals')
              ),
              h('p', { className: 'text-[0.6875rem] text-slate-300 leading-snug mt-1' }, missionIntentAssessment.intent || 'No hypothesis written yet.'),
              h('p', { className: 'text-[0.6875rem] text-cyan-100 leading-snug mt-1' }, missionIntentAssessment.summary)
            ),
            h('p', { className: 'text-[0.6875rem] text-slate-300 leading-relaxed mb-2' }, 'Use each crisis as a miniature investigation: collect evidence, connect it to a concept, then decide what the crew should do next.'),
            h('div', { className: 'grid gap-1 md:grid-cols-3' },
              missionDossier.evidenceGoals.map(function(goal) {
                var matched = missionEvidence.some(function(ev) {
                  var hay = ((ev.concept || '') + ' ' + (ev.note || '') + ' ' + (ev.title || '')).toLowerCase();
                  return hay.indexOf(goal.label.toLowerCase()) >= 0 || hay.indexOf((goal.concept || '').toLowerCase()) >= 0;
                });
                return h('div', { key: goal.id, className: 'rounded-lg p-2 border ' + (matched ? 'bg-green-500/10 border-green-500/30' : 'bg-white/5 border-white/10') },
                  h('div', { className: 'flex items-center justify-between gap-2' },
                    h('span', { className: 'text-[0.625rem] font-bold ' + (matched ? 'text-green-200' : 'text-cyan-200') }, goal.label),
                    h('span', { className: 'text-[0.625rem]' }, matched ? '\u2713' : '\u25CB')
                  ),
                  h('p', { className: 'text-[0.6875rem] text-slate-300 leading-snug mt-1' }, matched ? 'Evidence connected in mission log.' : goal.prompt)
                );
              })
            ),
            missionEvidence.length > 0 && h('div', { className: 'mt-2 rounded-lg bg-slate-950/50 border border-slate-700 p-2' },
              h('div', { className: 'text-[0.625rem] uppercase tracking-wide font-bold text-slate-400 mb-1' }, 'Latest observation'),
              h('p', { className: 'text-[0.6875rem] text-slate-200 leading-snug' }, missionEvidence[missionEvidence.length - 1].title + ': ' + missionEvidence[missionEvidence.length - 1].note)
            )
          ),
          crewConsultReport && h('div', { 'data-spaceexplorer-crew-ledger': 'true', className: 'rounded-xl border border-amber-700/40 bg-amber-950/15 p-3' },
            h('div', { className: 'flex flex-wrap items-center justify-between gap-2 mb-1' },
              h('div', { className: 'text-[0.6875rem] font-black uppercase tracking-wider text-amber-200' }, '💬 Crew perspectives'),
              h('span', { className: 'text-[0.625rem] font-bold text-slate-300' }, crewConsultReport.uniqueCount + '/' + crew.length + ' specialists consulted')
            ),
            h('p', { className: 'text-[0.6875rem] text-slate-300 leading-snug' }, crewConsultReport.summary),
            crewConsultLog.length > 0 && h('div', { className: 'mt-2 space-y-1' },
              crewConsultLog.slice(-2).map(function(item, i) {
                return h('div', { key: i, className: 'rounded-md bg-slate-950/40 border border-amber-500/20 p-2 text-[0.6875rem] text-slate-300' },
                  h('div', { className: 'flex flex-wrap items-center gap-1.5 mb-0.5' },
                    h('span', { className: 'font-bold text-amber-100' }, item.emoji + ' ' + item.name),
                    h('span', { className: 'text-[0.625rem] text-slate-400' }, '· ' + (item.specialty || item.role || 'specialist')),
                    item.unlocks && h('span', { className: 'text-[0.625rem] font-bold text-green-300' }, '• new option unlocked')
                  ),
                  h('span', null, item.line)
                );
              })
            )
          ),
          missionObjectiveReport && missionObjectiveReport.items.length > 0 && h('div', { 'data-spaceexplorer-objectives-live': 'true', className: 'rounded-xl border border-emerald-700/45 bg-emerald-950/15 p-3' },
            h('div', { className: 'flex flex-wrap items-center justify-between gap-2 mb-2' },
              h('div', { className: 'text-[0.6875rem] font-black uppercase tracking-wider text-emerald-200' }, '\uD83C\uDFAF Mission Objectives'),
              h('span', { className: 'text-[0.625rem] font-bold text-slate-300' }, missionObjectiveReport.summary)
            ),
            h('div', { className: 'grid gap-1 md:grid-cols-3' },
              missionObjectiveReport.items.map(function(obj) {
                return h('div', { key: obj.id, className: 'rounded-lg p-2 border ' + (obj.completed ? 'bg-green-500/10 border-green-500/30' : 'bg-white/5 border-white/10') },
                  h('div', { className: 'flex items-center justify-between gap-2' },
                    h('span', { className: 'text-[0.625rem] font-bold ' + (obj.completed ? 'text-green-200' : 'text-emerald-200') }, obj.icon + ' ' + obj.label),
                    h('span', { className: 'text-[0.625rem]' }, obj.completed ? '\u2713 +' + obj.reward : obj.progressText)
                  ),
                  h('p', { className: 'text-[0.6875rem] text-slate-300 leading-snug mt-1' }, obj.prompt)
                );
              })
            )
          ),
          // Ship status canvas — shows destination planet + crew. Always
          // visible so the layout doesn't jump when an event is generating.
          h('div', { className: 'bg-slate-900 rounded-xl overflow-hidden border border-slate-700' },
            h('canvas', { 
              role: 'img',
              style: { width: '100%', height: '120px', display: 'block' },
              'aria-roledescription': 'illustration',
              'aria-label': __alloT('stem.spaceexplorer.a11y_approaching_aria', 'Approaching {dest}. Turn {turn} of {maxTurns}. {resources}. {phase}').replace('{dest}', function () { return destination.name; }).replace('{turn}', turn).replace('{maxTurns}', maxTurns).replace('{resources}', function () { return Object.keys(RESOURCES).map(function(k) { return RESOURCES[k].label + ' ' + (resources[k] || 0) + (RESOURCES[k].max !== 999 ? '%' : ''); }).join(', '); }).replace('{phase}', turn < maxTurns * 0.3 ? __alloT('stem.spaceexplorer.a11y_phase_arrival', 'Arrival phase.') : turn < maxTurns * 0.7 ? __alloT('stem.spaceexplorer.a11y_phase_explore', 'Exploration phase.') : __alloT('stem.spaceexplorer.a11y_phase_depart', 'Departure phase.')),
              ref: function(cvEl) {
                if (!cvEl) return;
                var ctx = cvEl._seCtx || (cvEl._seCtx = cvEl.getContext && cvEl.getContext('2d'));
                if (!ctx) return;
                var paintApproach = function() {
                  if (!cvEl.isConnected) {
                    if (cvEl._seApproachRo) { try { cvEl._seApproachRo.disconnect(); } catch (_) {} cvEl._seApproachRo = null; }
                    return;
                  }
                var isHC = seIsHighContrast();
                var reduced = sePrefersReducedMotion();
                var hasRG = typeof ctx.createRadialGradient === 'function';
                var dims = seSyncCanvasHiDpi(cvEl, cvEl.offsetWidth || (cvEl.parentElement && cvEl.parentElement.clientWidth) || 400, cvEl.offsetHeight || 120);
                var W = dims.cssWidth, H = dims.cssHeight;
                ctx.clearRect(0, 0, W, H);
                ctx.fillStyle = isHC ? '#000000' : '#020010'; ctx.fillRect(0, 0, W, H);
                drawStarfield(ctx, W, H, turn * 100, 84);
                // Planet (size based on mission progress) + gravitational-well contour ripples
                var progress = Math.min(1, turn / maxTurns);
                var planetR = 15 + progress * 35;
                var pCx = W * 0.75, pCy = H * 0.5;
                var gravScale = Math.max(1.3, Math.min(2.1, 1.35 + (destination.gravity || 3.7) * 0.06));
                drawGravityWellRipples(ctx, pCx, pCy, planetR * 1.08, planetR * gravScale, turn * 22, '99,102,241', isHC, true);
                // Hohmann transfer curve & instantaneous spacecraft position/tangent along the curve
                var x0 = W * 0.08, y0 = H * 0.58;
                var xc = W * 0.42, yc = H * 0.22;
                var x1 = pCx - planetR * 1.12, y1 = pCy - planetR * 0.14;
                var u = Math.max(0.06, Math.min(0.94, 0.08 + progress * 0.82));
                var mu = 1 - u;
                var shipX = mu * mu * x0 + 2 * mu * u * xc + u * u * x1;
                var shipY = mu * mu * y0 + 2 * mu * u * yc + u * u * y1;
                var tx = 2 * mu * (xc - x0) + 2 * u * (x1 - xc);
                var ty = 2 * mu * (yc - y0) + 2 * u * (y1 - yc);
                var shipAng = Math.atan2(ty, tx);
                ctx.save();
                if (!isHC) {
                  ctx.strokeStyle = 'rgba(56,189,248,0.18)'; ctx.lineWidth = 3.6;
                  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(xc, yc, x1, y1); ctx.stroke();
                }
                ctx.strokeStyle = isHC ? '#ffffff' : 'rgba(125,211,252,0.52)'; ctx.lineWidth = isHC ? 1.5 : 1; ctx.setLineDash([3, 3]);
                ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(xc, yc, x1, y1); ctx.stroke();
                ctx.setLineDash([]);
                // Phosphor comet wake along completed portion of Hohmann arc
                if (!isHC) ctx.globalCompositeOperation = 'lighter';
                ctx.lineCap = 'round';
                var wakeSteps = 16;
                var uStart = Math.max(0, u - 0.34);
                var prevWx = 0, prevWy = 0;
                for (var wi = 0; wi <= wakeSteps; wi++) {
                  var wf = wi / wakeSteps;
                  var wu = uStart + wf * (u - uStart);
                  var wmu = 1 - wu;
                  var wx = wmu * wmu * x0 + 2 * wmu * wu * xc + wu * wu * x1;
                  var wy = wmu * wmu * y0 + 2 * wmu * wu * yc + wu * wu * y1;
                  if (wi > 0) {
                    ctx.strokeStyle = isHC ? '#ffff00' : ('rgba(103,232,249,' + (wf * wf * 0.78).toFixed(2) + ')');
                    ctx.lineWidth = 0.8 + wf * 2.4;
                    ctx.beginPath(); ctx.moveTo(prevWx, prevWy); ctx.lineTo(wx, wy); ctx.stroke();
                  }
                  prevWx = wx; prevWy = wy;
                }
                // Departure & capture delta-v node beacons
                ctx.strokeStyle = isHC ? '#ffff00' : '#fde047'; ctx.lineWidth = 1.1;
                ctx.beginPath(); ctx.arc(x0, y0, 2.8, 0, Math.PI * 2); ctx.stroke();
                ctx.beginPath(); ctx.arc(x1, y1, 3.0, 0, Math.PI * 2); ctx.stroke();
                ctx.restore();
                drawPlanet(ctx, pCx, pCy, planetR, destination, turn * 50);
                // Tangent-oriented spacecraft with ion-thruster plasma plume
                var burnNode = (progress < 0.2 || progress > 0.78) ? 0.65 : 0.1;
                drawSpacecraftWithPlume(ctx, shipX, shipY, shipAng, 0.65, burnNode, isHC, reduced, turn * 17);
                // Crew avatars (bottom strip)
                if (crew.length > 0) {
                  ctx.font = '8px system-ui'; ctx.textAlign = 'center'; ctx.fillStyle = isHC ? '#ffffff' : 'rgba(255,255,255,0.5)';
                  crew.forEach(function(c, ci) {
                    var cx2 = 25 + ci * 30;
                    ctx.font = '12px serif'; ctx.fillText(c.emoji, cx2, H - 10);
                  });
                }
                // Mission stage label
                var stageLabel = turn < maxTurns * 0.3 ? 'Arrival Phase' : turn < maxTurns * 0.7 ? 'Exploration Phase' : 'Departure Phase';
                ctx.font = 'bold 8px monospace'; ctx.textAlign = 'right'; ctx.fillStyle = isHC ? '#ffff00' : '#94a3b8';
                ctx.fillText(stageLabel + ' \u2022 Turn ' + turn + '/' + maxTurns, W - 8, 12);
                // Vignette (bypassed in High-Contrast)
                if (!isHC && hasRG) {
                  var vg = ctx.createRadialGradient(W * 0.5, H * 0.5, Math.min(W, H) * 0.3, W * 0.5, H * 0.5, Math.max(W, H) * 0.6);
                  vg.addColorStop(0, 'transparent'); vg.addColorStop(1, 'rgba(0,0,0,0.5)');
                  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
                }
                };
                cvEl._sePaintApproach = paintApproach;
                paintApproach();
                if (!cvEl._seApproachRo && typeof ResizeObserver === 'function') {
                  cvEl._seApproachRo = new ResizeObserver(function() {
                    if (!cvEl.isConnected) { try { cvEl._seApproachRo.disconnect(); } catch (_) {} cvEl._seApproachRo = null; return; }
                    if (typeof cvEl._sePaintApproach === 'function') cvEl._sePaintApproach();
                  });
                  cvEl._seApproachRo.observe(cvEl.parentElement || cvEl);
                }
              }
            })
          ),

          // Event/generating/outcome slot — wrapped in a min-height container
          // so the layout doesn't jump between phases (event ~400px, loader
          // ~100px, outcome ~300px otherwise cause visible bouncing).
          h('div', { style: { minHeight: '320px' } },
          // Event card — WCAG: keyboard shortcuts (1/2/3), focus management, aria-describedby
          activeEvent && missionPhase === 'event' && h('div', {
            className: 'bg-gradient-to-br from-amber-950 to-slate-900 rounded-xl p-4 border border-amber-700/50 shadow-lg',
            role: 'region', 'aria-labelledby': 'se-event-title',
            'aria-describedby': 'se-event-desc se-event-shortcuts',
            tabIndex: -1,
            onKeyDown: function(e) {
              // Lock number-key choice selection while spectral analysis is open
              if (minigamePending && !minigameResult) return;
              var targetTag = e.target && e.target.tagName ? e.target.tagName : '';
              if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || /^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(targetTag) || (e.target && e.target.isContentEditable)) return;
              if (!/^[1-9]$/.test(e.key)) return;
              var idx = parseInt(e.key) - 1;
              var pubLen = (activeEvent.choices || []).length;
              if (idx >= 0 && idx < pubLen) {
                e.preventDefault();
                resolveEvent(activeEvent, activeEvent.choices[idx]);
              } else if (idx === pubLen && revealedHiddenOption && activeEvent.hiddenOption) {
                // Numeric key after the public choices picks the specialist option
                e.preventDefault();
                resolveEvent(activeEvent, activeEvent.hiddenOption);
              }
            },
            ref: function(el) {
              if (!el || el._seInitialFocusQueued) return;
              el._seInitialFocusQueued = true;
              setTimeout(function() {
                if (!el.isConnected) return;
                var active = document.activeElement;
                var tag = active && active.tagName ? active.tagName : '';
                if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag) || (active && active.isContentEditable)) return;
                el.focus();
              }, 100);
            }
          },
            h('div', { className: 'flex items-center gap-2 mb-2' },
              h('span', { className: 'text-2xl', 'aria-hidden': 'true' }, activeEvent.emoji || '\u2699\uFE0F'),
              h('div', null,
                h('h3', { id: 'se-event-title', className: 'text-base font-bold text-amber-200' }, activeEvent.title),
                activeEvent.stemConcepts && h('div', { className: 'flex gap-1 mt-0.5 flex-wrap', 'aria-label': 'Science concepts: ' + activeEvent.stemConcepts.join(', ') },
                  activeEvent.stemConcepts.map(function(c) {
                    return h('span', { key: c, className: 'px-1.5 py-0.5 rounded-full text-[0.6875rem] bg-sky-500/15 text-sky-200 border border-sky-500/20' }, c);
                  })
                )
              )
            ),
            h('p', { id: 'se-event-desc', className: 'text-xs text-slate-200 leading-relaxed mb-3' }, activeEvent.description),
            // ── Spectral Match mini-game ──
            // Fires on chemistry/atmospheric destinations (~30% of turns). Shows
            // an absorption spectrum; player identifies the compound. Correct =
            // +science + unlocks choice buttons. Wrong = teaching callout +
            // still unlocks. Never negative — stakes are pedagogical, not fail.
            minigamePending && h('div', {
              className: 'bg-gradient-to-br from-slate-900 to-indigo-950 rounded-xl p-3 border border-indigo-500/40 mb-3',
              role: 'group', 'aria-label': t('stem.spaceexplorer.spectral_analysis_identify_the_compoun', 'Spectral analysis: identify the compound')
            },
              h('div', { className: 'flex items-center justify-between mb-2' },
                h('div', null,
                  h('div', { className: 'text-[0.6875rem] font-black text-indigo-300' }, t('stem.spaceexplorer.spectral_analysis', '\uD83D\uDD2C SPECTRAL ANALYSIS')),
                  h('div', { className: 'text-[0.625rem] text-slate-400' }, minigameResult ? 'Analysis complete' : 'Identify the compound from its absorption bands')
                ),
                minigameResult && h('span', { className: 'text-[0.6875rem] font-bold ' + (minigameResult === 'correct' ? 'text-green-400' : 'text-amber-400') },
                  minigameResult === 'correct' ? '\u2714 Correct' : '\u26A0\uFE0F See below'
                )
              ),
              h('div', {
                className: 'bg-slate-950 rounded-lg overflow-hidden border border-slate-700'
              },
                h('canvas', {
                  role: 'img',
                  style: { width: '100%', height: '110px', display: 'block' },
                  'aria-label': (function() {
                    var b = (minigamePending.bands || []).map(function(x) { return x.toFixed(2) + ' micrometers'; }).join(', ');
                    return 'Absorption spectrum with bands at ' + b + '.';
                  })(),
                  ref: function(cvEl) {
                    if (!cvEl) return;
                    var cx2 = cvEl._specCtx || (cvEl._specCtx = cvEl.getContext && cvEl.getContext('2d'));
                    if (!cx2) return;
                    var paintSpec = function() {
                      if (!cvEl.isConnected) {
                        if (cvEl._seSpecRo) { try { cvEl._seSpecRo.disconnect(); } catch (_) {} cvEl._seSpecRo = null; }
                        return;
                      }
                      var dims2 = seSyncCanvasHiDpi(cvEl, cvEl.offsetWidth || (cvEl.parentElement && cvEl.parentElement.clientWidth) || 360, cvEl.offsetHeight || 110);
                      cx2.clearRect(0, 0, dims2.cssWidth, dims2.cssHeight);
                      drawSpectrum(cx2, dims2.cssWidth, dims2.cssHeight, cvEl._specBands || []);
                    };
                    cvEl._specBands = minigamePending.bands || [];
                    cvEl._sePaintSpec = paintSpec;
                    paintSpec();
                    if (!cvEl._seSpecRo && typeof ResizeObserver === 'function') {
                      cvEl._seSpecRo = new ResizeObserver(function() {
                        if (!cvEl.isConnected) { try { cvEl._seSpecRo.disconnect(); } catch (_) {} cvEl._seSpecRo = null; return; }
                        if (typeof cvEl._sePaintSpec === 'function') cvEl._sePaintSpec();
                      });
                      cvEl._seSpecRo.observe(cvEl.parentElement || cvEl);
                    }
                  }
                })
              ),
              !minigameResult && h('div', { className: 'se-two-column-grid grid grid-cols-2 gap-2 mt-2' },
                (function() {
                  // Show the correct answer among 4 randomized candidates.
                  var pool = SPECTRA_TABLE.map(function(c) { return c.id; });
                  var correct = minigamePending.compound;
                  // Seed from the compound + bands length so the options are
                  // stable across re-renders within the same event.
                  var seed = correct.length * 7 + (minigamePending.bands || []).length * 3;
                  var rand = function(i) { return ((seed * 9301 + 49297 + i * 131) % 233280) / 233280; };
                  // Take 3 distractors + the correct one
                  var distractors = pool.filter(function(x) { return x !== correct; })
                    .map(function(x, i) { return { x: x, r: rand(i + 3) }; })
                    .sort(function(a, b) { return a.r - b.r; })
                    .slice(0, 3)
                    .map(function(o) { return o.x; });
                  var options = distractors.concat([correct])
                    .map(function(x, i) { return { x: x, r: rand(i + 11) }; })
                    .sort(function(a, b) { return a.r - b.r; })
                    .map(function(o) { return o.x; });
                  return options.map(function(cid, oi) {
                    var row = SPECTRA_TABLE.find(function(s) { return s.id === cid; });
                    if (!row) return null;
                    return h('button', {
                      key: cid,
                      type: 'button',
                      onClick: function() {
                        var isCorrect = cid === correct;
                        var patch = { minigameResult: isCorrect ? 'correct' : 'wrong' };
                        if (isCorrect) {
                          var newRes2 = Object.assign({}, resources);
                          var bonus = 15;
                          newRes2.science = Math.max(0, Math.min(RESOURCES.science.max, (newRes2.science || 0) + bonus));
                          patch.resources = newRes2;
                          // Specimen Log: append this compound to the mission's
                          // running collection so students see a growing record
                          // of what they\u2019ve identified. Shown in debrief with
                          // the real absorption-band teaching text.
                          var prevSpec = (d.specimenLog || []).slice();
                          var existing = prevSpec.find(function(s) { return s.id === correct; });
                          if (existing) {
                            existing.count += 1;
                          } else {
                            prevSpec.push({ id: correct, count: 1, firstTurn: turn + 1 });
                          }
                          patch.specimenLog = prevSpec;
                          if (sfxSEDiscovery) sfxSEDiscovery();
                          if (addToast) addToast('\u2728 Correct! +' + bonus + ' science' + (existing ? '' : ' \u2014 new specimen logged'), 'success');
                        } else {
                          if (sfxSEEvent) sfxSEEvent();
                          if (addToast) addToast('\u26A0\uFE0F Not quite \u2014 see the teaching note', 'info');
                        }
                        updAll(patch);
                        announceToSR(isCorrect ? 'Correct identification. Specimen logged.' : 'Incorrect. ' + row.teach);
                      },
                      'aria-label': 'Identify as ' + row.label,
                      className: 'px-2 py-2 rounded-md border bg-white/5 border-white/10 hover:border-indigo-400/50 hover:bg-indigo-500/10 text-left text-[0.6875rem] font-bold text-white focus:ring-2 focus:ring-indigo-400 focus:outline-none'
                    }, row.label);
                  });
                })()
              ),
              minigameResult && h('div', {
                className: 'mt-2 text-[0.6875rem] leading-snug ' + (minigameResult === 'correct' ? 'text-green-200' : 'text-amber-200')
              },
                (function() {
                  var row = SPECTRA_TABLE.find(function(s) { return s.id === minigamePending.compound; });
                  return row ? (minigameResult === 'correct' ? '\u2728 ' : '\uD83D\uDCD6 ') + row.teach : '';
                })()
              )
            ),
            // ── Ask Specialist: crew consult row ──
            // Tapping a crew chip triggers consultSpecialist. One consult per
            // event. A matching specialty unlocks a hidden 4th choice; wrong
            // specialty costs 1 morale (waived if Comms pips >= 3). After
            // consulting, the crew's remark surfaces just below the row.
            crew.length > 0 && h('div', { className: 'mb-3', role: 'group', 'aria-label': t('stem.spaceexplorer.consult_a_specialist_about_this_event', 'Consult a specialist about this event') },
              h('div', { className: 'flex items-center justify-between mb-1' },
                h('div', { className: 'text-[0.625rem] font-bold text-amber-400/80 uppercase tracking-wide' }, t('stem.spaceexplorer.consult_a_specialist', '\uD83D\uDCAC Consult a specialist')),
                h('div', { className: 'text-[0.625rem] text-slate-300' },
                  consultUsed ? 'Consulted' : 'One per event'
                )
              ),
              h('div', { className: 'flex flex-wrap gap-1.5' },
                crew.map(function(member) {
                  var canConsult = !consultUsed;
                  return h('button', {
                    key: member.name,
                    type: 'button',
                    onClick: function() { if (canConsult) consultSpecialist(member); },
                    disabled: !canConsult,
                    'aria-label': 'Consult ' + member.name + ', ' + (member.role || '') + (member.specialty ? ', specialty ' + member.specialty : ''),
                    className: 'flex items-center gap-1 px-2 py-1 rounded-md border text-[0.6875rem] transition-all motion-reduce:transition-none ' +
                      (canConsult
                        ? 'bg-white/5 border-white/10 hover:border-amber-400/40 hover:bg-amber-500/5 focus:ring-2 focus:ring-amber-400 focus:outline-none cursor-pointer'
                        : 'bg-white/5 border-white/5 opacity-50 cursor-not-allowed')
                  },
                    h('span', { 'aria-hidden': 'true' }, member.emoji),
                    h('span', { className: 'font-bold text-white' }, member.name.split(' ')[0]),
                    h('span', { className: 'text-slate-400' }, '\u00B7 ' + (member.specialty || member.role || ''))
                  );
                })
              ),
              d._consultLine && h('div', {
                className: 'mt-2 rounded-md border px-2.5 py-1.5 text-[0.6875rem] ' + (d._consultLine.unlocks ? 'bg-yellow-500/10 border-yellow-500/30 text-yellow-100' : 'bg-slate-700/30 border-slate-600/50 text-slate-200'),
                role: 'status', 'aria-live': 'polite'
              },
                h('span', { 'aria-hidden': 'true' }, d._consultLine.emoji + ' '),
                h('span', { className: 'font-bold' }, d._consultLine.name + ': '),
                h('span', null, d._consultLine.line)
              )
            ),
            h('div', { 'data-spaceexplorer-reasoning': 'true', className: 'mb-3 rounded-lg border border-sky-600/30 bg-sky-950/20 p-2.5' },
              h('div', { className: 'flex flex-wrap items-center justify-between gap-2 mb-1' },
                h('div', { className: 'text-[0.625rem] font-black uppercase tracking-wide text-sky-200' }, '\u270D\uFE0F Commander reasoning'),
                h('span', { className: 'text-[0.625rem] font-bold ' + ((currentDecisionReason || '').trim().length >= 20 ? 'text-green-300' : 'text-slate-400') }, (currentDecisionReason || '').length + '/220')
              ),
              h('p', { className: 'text-[0.6875rem] text-slate-300 leading-snug mb-1.5' }, reasoningScaffold ? reasoningScaffold.guidance + ' ' + reasoningScaffold.focus : 'Optional: explain the evidence or tradeoff before choosing. Your debrief will preserve this reasoning.'),
              reasoningScaffold && h('div', { className: 'flex flex-wrap gap-1.5 mb-2', 'aria-label': __alloT('stem.spaceexplorer.a11y_reasoning_starters', 'Reasoning starters') },
                reasoningScaffold.stems.map(function(stem) {
                  return h('button', {
                    key: stem.label,
                    type: 'button',
                    onClick: function() {
                      var prior = (currentDecisionReason || '').trim();
                      upd('currentDecisionReason', ((prior ? prior + ' ' : '') + stem.text).slice(0, 220));
                    },
                    className: 'px-2 py-1 rounded-md border border-sky-500/30 bg-sky-500/10 text-[0.625rem] font-bold text-sky-100 hover:bg-sky-500/20 focus:ring-2 focus:ring-sky-400 focus:outline-none'
                  }, stem.label);
                })
              ),
              h('textarea', {
                value: currentDecisionReason,
                onChange: function(e) { var v = (e.target.value || '').slice(0, 220); upd('currentDecisionReason', v); _seSetLiveField('currentDecisionReason', v); },
                onBlur: function(e) { var v = (e.target.value || '').slice(0, 220); _seSetLiveField('currentDecisionReason', v); },
                rows: 2, maxLength: 220,
                placeholder: __alloT('stem.spaceexplorer.because_the_spectrum_evidence_suggests_i_wil','Because the spectrum/evidence suggests..., I will trade ... to protect ...'),
                'aria-label': __alloT('stem.spaceexplorer.a11y_commander_reasoning_before_choosing_a_response', 'Commander reasoning before choosing a response'),
                className: 'w-full rounded-md bg-slate-950/70 border border-sky-600/30 p-2 text-xs text-white placeholder:text-slate-500 focus:ring-2 focus:ring-sky-400 focus:outline-none'
              })
            ),
            h('div', { className: 'space-y-2', role: 'group', 'aria-label': t('stem.spaceexplorer.choose_your_response_press_1_2_or_3_to', 'Choose your response. Press 1, 2, or 3 to select.') },
              // Merge the public choices with the hiddenOption if it's been
              // unlocked via a matching specialist consult. Hidden option
              // renders with a distinct yellow treatment so its origin reads.
              (function() {
                var list = (activeEvent.choices || []).slice();
                if (revealedHiddenOption && activeEvent.hiddenOption) {
                  list.push(Object.assign({}, activeEvent.hiddenOption, { _hidden: true }));
                }
                return list;
              })().map(function(choice, ci) {
                // Resource deltas stay hidden until the player decides. The AI
                // Co-Pilot tech (when unlocked) reveals them as a paid hint —
                // otherwise showing them turns the decision into arithmetic
                // and telegraphs the optimal answer. Aria-label mirrors the
                // visual so screen-reader users aren't spoiled either.
                var showHints = unlockedTech.indexOf('ai_copilot') >= 0;
                var isHidden = !!choice._hidden;
                // Choices lock until spectral analysis resolves.
                var locked = !!(minigamePending && !minigameResult);
                return h('button', {
                  key: ci,
                  disabled: locked,
                  type: 'button',
                  'aria-keyshortcuts': String(ci + 1),
                  'aria-label': __alloT('stem.spaceexplorer.a11y_choice_aria', '{prefix}{label}{effects}{locked}').replace('{prefix}', isHidden ? __alloT('stem.spaceexplorer.a11y_specialist_opt', 'Specialist option: ') : __alloT('stem.spaceexplorer.a11y_numbered_opt', 'Option {num}: ').replace('{num}', ci + 1)).replace('{label}', function () { return choice.label; }).replace('{effects}', showHints && choice.effects ? '. ' + Object.keys(choice.effects).map(function(k) { var v = choice.effects[k]; return RESOURCES[k] ? RESOURCES[k].label + ' ' + (v > 0 ? '+' : '') + v : ''; }).join(', ') : '').replace('{locked}', locked ? __alloT('stem.spaceexplorer.a11y_spectral_locked', '. Complete spectral analysis first.') : ''),
                  onClick: function() { if (!locked) resolveEvent(activeEvent, choice); },
                  ref: ci === 0 ? function(el) {
                    if (!el || locked || el._seInitialFocusQueued) return;
                    el._seInitialFocusQueued = true;
                    setTimeout(function() {
                      if (!el.isConnected) return;
                      var active = document.activeElement;
                      var tag = active && active.tagName ? active.tagName : '';
                      if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag) || (active && active.isContentEditable)) return;
                      el.focus();
                    }, 150);
                  } : undefined,
                  className: 'se-choice-card w-full text-left p-3 rounded-lg border transition-all motion-reduce:transition-none ' +
                    (locked
                      ? 'opacity-50 cursor-not-allowed bg-white/5 border-white/10'
                      : (isHidden
                        ? 'hover:scale-[1.01] active:scale-[0.98] bg-yellow-500/10 border-yellow-400/50 hover:border-yellow-600 hover:bg-yellow-500/15 focus:ring-2 focus:ring-yellow-400'
                        : 'hover:scale-[1.01] active:scale-[0.98] bg-white/5 border-white/10 hover:border-amber-400/40 hover:bg-amber-500/5 focus:ring-2 focus:ring-amber-400'))
                },
                  h('div', { className: 'flex items-center gap-2 mb-1' },
                    h('span', { className: 'text-[0.6875rem] font-mono w-4 ' + (isHidden ? 'text-yellow-200' : 'text-amber-200'), 'aria-hidden': 'true' }, isHidden ? '\u2605' : '(' + (ci + 1) + ')'),
                    h('span', { 'aria-hidden': 'true' }, choice.icon || '\u2699\uFE0F'),
                    h('span', { className: 'text-xs font-bold text-white' }, choice.label),
                    isHidden && h('span', { className: 'ml-auto text-[0.625rem] font-bold text-yellow-300' }, 'SPECIALIST')
                  ),
                  showHints && choice.effects && h('div', { className: 'flex flex-wrap gap-2 text-[0.6875rem] mt-1', 'aria-hidden': 'true' },
                    Object.keys(choice.effects).map(function(k) {
                      var v = choice.effects[k];
                      var r = RESOURCES[k];
                      return r ? h('span', { key: k, className: v > 0 ? 'text-green-400' : 'text-red-400' },
                        r.emoji + ' ' + (v > 0 ? '+' : '') + v
                      ) : null;
                    })
                  )
                );
              })
            ),
            h('p', { id: 'se-event-shortcuts', className: 'text-[0.6875rem] text-slate-300 mt-2 text-center' },
              (unlockedTech.indexOf('ai_copilot') >= 0
                ? 'AI Co-Pilot active — outcomes shown. Press 1, 2, or 3 to choose.'
                : 'Press 1, 2, or 3 to choose')
            )
          ),

          // Generating indicator
          isGenerating && h('div', { className: 'bg-slate-800 rounded-xl p-6 border border-slate-600 text-center', role: 'status', 'aria-live': 'polite' },
            h('div', { className: (_prefersReducedMotion ? '' : 'animate-spin ') + 'text-3xl mb-2', 'aria-hidden': 'true' }, '\uD83C\uDF0C'),
            h('p', { className: 'text-xs text-slate-300' }, 'Generating mission event for ' + destination.name + '...')
          ),

          // Event outcome — WCAG: auto-focus continue button
          eventOutcome && missionPhase === 'outcome' && h('div', {
            className: 'bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl p-4 border border-slate-600/50',
            role: 'status', 'aria-live': 'polite'
          },
            h('div', { className: 'flex items-center gap-2 mb-2' },
              h('span', { className: 'text-lg', 'aria-hidden': 'true' }, eventOutcome.quality === 'optimal' ? '\u2B50' : eventOutcome.quality === 'adequate' ? '\u2705' : '\u26A0\uFE0F'),
              h('span', { className: 'text-sm font-bold ' + (eventOutcome.quality === 'optimal' ? 'text-green-400' : eventOutcome.quality === 'adequate' ? 'text-yellow-400' : 'text-orange-400') },
                eventOutcome.quality === 'optimal' ? 'Excellent Decision!' : eventOutcome.quality === 'adequate' ? 'Acceptable Solution' : 'Suboptimal Choice'
              )
            ),
            h('div', { className: 'bg-sky-500/10 rounded-lg p-3 border border-sky-500/20 mb-3' },
              h('p', { className: 'text-[0.6875rem] text-sky-100 leading-relaxed' }, '\uD83D\uDD2C ' + eventOutcome.outcome)
            ),
            // Power Allocation payoff readout — makes pip spend visible
            ((eventOutcome.shieldsBlocked || 0) > 0 || (eventOutcome.sciBonus || 0) > 0 || (eventOutcome.protocolResult && eventOutcome.protocolResult.applied)) && h('div', { className: 'flex flex-wrap gap-2 text-[0.6875rem] mb-3' },
              (eventOutcome.shieldsBlocked || 0) > 0 && h('span', { className: 'px-2 py-0.5 rounded bg-green-500/15 text-green-300 border border-green-500/30' }, '\uD83D\uDEE1\uFE0F Shields absorbed ' + eventOutcome.shieldsBlocked + ' hull'),
              (eventOutcome.sciBonus || 0) > 0 && h('span', { className: 'px-2 py-0.5 rounded bg-purple-500/15 text-purple-300 border border-purple-500/30' }, '\uD83D\uDD2C Science pips +' + eventOutcome.sciBonus),
              eventOutcome.protocolResult && eventOutcome.protocolResult.applied && h('span', { 'data-spaceexplorer-protocol-payoff': 'true', className: 'px-2 py-0.5 rounded bg-purple-500/15 text-purple-200 border border-purple-500/30' }, (eventOutcome.missionProtocol ? eventOutcome.missionProtocol.icon + ' ' + eventOutcome.missionProtocol.label : 'Protocol') + ' applied')
            ),
            turn >= maxTurns ? h('p', { className: 'text-xs text-green-300 font-bold text-center mb-2' }, t('stem.spaceexplorer.mission_complete_preparing_debrief', '\uD83C\uDF89 Mission complete! Preparing debrief...')) :
            (resources && (resources.o2 <= 0 || resources.hull <= 0)) ? h('p', { className: 'text-xs text-red-300 font-bold text-center mb-2' }, t('stem.spaceexplorer.critical_failure_mission_ending', '\u26A0\uFE0F Critical failure! Mission ending...')) :
            h('button', {
              type: 'button',
              onClick: function() { updAll({ eventOutcome: null, missionPhase: 'allocate' }); },
              ref: function(el) { if (el && !el._seFocused) { el._seFocused = true; setTimeout(function() { if (!el.isConnected) return; var act = typeof document !== 'undefined' && document.activeElement; if (act && (act.tagName === 'INPUT' || act.tagName === 'TEXTAREA')) return; el.focus(); }, 100); } },
              className: 'w-full py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-md transition-all motion-reduce:transition-none focus:ring-2 focus:ring-purple-400 focus:outline-none'
            }, '\u26A1 Allocate Power \u2192 Turn ' + (turn + 1) + '/' + maxTurns)
          )
          ),

          // Mission log (collapsible)
          missionLog.length > 0 && h('details', { className: 'bg-slate-800/50 rounded-xl border border-slate-700' },
            h('summary', { className: 'px-3 py-2 text-[0.6875rem] font-bold text-slate-300 cursor-pointer focus:ring-2 focus:ring-slate-400 focus:outline-none rounded-xl' }, '\uD83D\uDCCB Mission Log (' + missionLog.length + ' entries)'),
            h('div', { className: 'px-3 pb-2 space-y-0.5' },
              missionLog.slice().reverse().map(function(entry, i) {
                return h('div', { key: i, className: 'flex justify-between text-[0.6875rem]' },
                  h('span', { className: 'text-slate-300' }, entry.text),
                  h('span', { className: 'text-slate-400 font-mono' }, entry.time)
                );
              })
            )
          )
        );
      }

      // ── Mission Debrief ──
      if (missionPhase === 'debrief' && destination) {
        var success = d.missionResult === 'success';
        var optCount = decisionLog.filter(function(x) { return x.quality === 'optimal'; }).length;
        var pct = decisionLog.length > 0 ? Math.round(optCount / decisionLog.length * 100) : 0;
        var interiorCompletedActivities = countInteriorCompletedActivities(interiorOrientation.tasks);
        var interiorWorkAttempts = Object.keys(interiorOrientation.activityAttempts || {}).reduce(function(total, key) { return total + normalizeInteriorCounter(interiorOrientation.activityAttempts[key]); }, 0);
        var interiorOrientationChecks = countInteriorOrientationChecks(interiorOrientation.orientationResults);
        var interiorReady = isInteriorReadinessComplete(interiorOrientation);
        var interiorPracticeInsight = buildInteriorPracticeInsight(interiorOrientation);
        var interiorProcedureSummary = INTERIOR_ZONES.filter(function(zone) { return (interiorOrientation.tasks || {})[zone.id] === true; }).map(function(zone) { var result = (interiorOrientation.activityResults || {})[zone.id]; return zone.short + ': ' + (result ? result.optionLabel : 'secured procedure'); });
        return h('div', { className: 'se-shell space-y-3', role: 'main', 'data-spaceexplorer-ux': 'debrief', 'aria-label': 'Mission debrief for ' + destination.name },
          renderLifecycleGuard('debrief'),
          renderMissionProgress('debrief'),
          h('nav', { className: 'se-debrief-nav grid grid-cols-4 gap-2', 'aria-label': t('stem.spaceexplorer.debrief_sections', 'Debrief sections') },
            [
              { id: 'se-debrief-summary', label: 'Summary' },
              missionIntentAssessment ? { id: 'se-debrief-reflection', label: 'Reflect' } : null,
              decisionLog.length ? { id: 'se-debrief-decisions', label: 'Decisions' } : null,
              { id: 'se-debrief-actions', label: 'Next mission' }
            ].filter(Boolean).map(function(item) {
              return h('a', { key: item.id, href: '#' + item.id, 'data-se-action': 'true', className: 'flex items-center justify-center rounded-lg border border-slate-500 bg-slate-800 px-2 py-2 text-center text-xs font-bold text-white hover:bg-slate-700' }, item.label);
            })
          ),
          h('div', { id: 'se-debrief-summary', className: 'bg-gradient-to-br ' + (success ? 'from-green-950 to-slate-900 border-green-700' : 'from-red-950 to-slate-900 border-red-700') + ' rounded-xl p-5 border text-center' },
            h('div', { className: 'text-4xl mb-2', 'aria-hidden': 'true' }, success ? '\uD83C\uDF89' : '\uD83D\uDCA5'),
            h('h2', { className: 'text-xl font-black ' + (success ? 'text-green-300' : 'text-red-300') }, success ? 'MISSION SUCCESS!' : 'MISSION FAILED'),
            h('p', { className: 'text-xs text-slate-300 mt-1' }, destination.name + ' \u2022 Difficulty ' + destination.difficulty + '/5 \u2022 ' + turn + ' turns'),
            success && h('p', { className: 'text-xs text-cyan-300 mt-2' }, '\uD83D\uDD2C +' + (resources.science || 0) + ' science points earned!'),
            // Show earned badges in debrief
            Object.keys(earnedBadges).length > 0 && h('div', { className: 'flex justify-center gap-1 mt-3 flex-wrap', role: 'list', 'aria-label': t('stem.spaceexplorer.badges_earned', 'Badges earned') },
              BADGES.filter(function(b) { return earnedBadges[b.id]; }).map(function(b) {
                return h('span', { key: b.id, role: 'listitem', title: b.name + ' \u2014 ' + b.desc, className: 'text-lg' }, b.icon);
              })
            )
          ),
          h('section', { 'data-spaceexplorer-interior-review': 'true', className: 'rounded-xl border border-cyan-600 bg-cyan-950/25 p-3', 'aria-labelledby': 'se-interior-review-title' },
            h('div', { className: 'flex flex-wrap items-center justify-between gap-2' },
              h('h3', { id: 'se-interior-review-title', className: 'text-xs font-black text-cyan-100' }, 'Cabin readiness review'),
              h('span', { className: 'text-xs font-bold ' + (interiorReady ? 'text-green-200' : 'text-slate-200') }, interiorReady ? 'Completed before launch' : 'Optional practice not completed')
            ),
            h('p', { className: 'mt-1 text-xs leading-relaxed text-slate-200' }, interiorReady ? 'The crew rehearsed controlled movement and real cabin tasks before committing mission resources.' : 'The mission remained playable without practice. Rehearsing first can make the first crew transition more coordinated.'),
            h('p', {
              'data-spaceexplorer-practice-insight': 'true',
              className: 'mt-2 rounded-lg border border-cyan-700 bg-slate-900/70 p-2 text-xs leading-relaxed text-cyan-50'
            }, h('strong', { className: 'text-cyan-200' }, 'What changed: '), interiorPracticeInsight),
            interiorOrientationChecks > 0 && h('p', {
              'data-spaceexplorer-orientation-summary': String(interiorOrientationChecks),
              className: 'mt-2 text-xs font-bold text-cyan-100'
            }, 'Fixed-reference checks: ' + interiorOrientationChecks + ' of ' + INTERIOR_ZONES.length + ' compartments confirmed.'),
            h('div', { className: 'mt-2 grid grid-cols-2 gap-2 md:grid-cols-3', role: 'list', 'aria-label': __alloT('stem.spaceexplorer.a11y_cabin_practice_results', 'Cabin practice results') },
              [
                ['Activities', interiorCompletedActivities + ' completed', 'activities'],
                ['Work attempts', String(interiorWorkAttempts), 'work-attempts'],
                ['Work corrections', String(normalizeInteriorCounter(interiorOrientation.activityRecoveryCount)), 'work-corrections'],
                ['Controlled moves', String(normalizeInteriorCounter(interiorOrientation.controlledMoves)), 'controlled-moves'],
                ['Navigation recoveries', String(normalizeInteriorCounter(interiorOrientation.recoveryCount)), 'navigation-recoveries'],
                ['Maneuver-safe', String(normalizeInteriorCounter(interiorOrientation.maneuverControlledMoves)), 'maneuver-safe']
              ].map(function(metric) {
                return h('div', {
                  key: metric[0],
                  role: 'listitem',
                  'data-spaceexplorer-review-metric': metric[2],
                  className: 'rounded-lg border border-slate-600 bg-slate-900/70 p-2 text-center'
                },
                  h('div', { className: 'text-[0.6875rem] text-slate-300' }, metric[0]),
                  h('strong', { className: 'mt-1 block text-xs text-white' }, metric[1])
                );
              })
            ),
            interiorProcedureSummary.length > 0 && h('p', {
              'data-spaceexplorer-procedure-summary': 'true',
              className: 'mt-2 rounded-lg border border-slate-600 bg-slate-900/70 p-2 text-[0.6875rem] leading-relaxed text-slate-200'
            }, h('strong', { className: 'text-cyan-100' }, 'Secured setups: '), interiorProcedureSummary.join(' \u2022 ')),
            h('p', { className: 'mt-2 text-xs font-bold ' + (d.interiorReadinessApplied ? 'text-green-200' : 'text-slate-300') }, d.interiorReadinessApplied ? 'First-launch effect: +' + (d.interiorReadinessBonus || 0) + ' morale applied before routine drain.' : 'No cabin-readiness resource effect was applied.')
          ),
          missionDossier && h('div', { 'data-spaceexplorer-dossier-review': 'true', className: 'bg-indigo-500/5 rounded-xl p-3 border border-indigo-500/20' },
            h('h3', { className: 'text-[0.6875rem] text-indigo-200 font-bold mb-2' }, '\uD83D\uDCC2 MISSION DOSSIER REVIEW'),
            h('p', { className: 'text-[0.6875rem] text-slate-300 leading-relaxed mb-2' }, missionDossier.guidingQuestion),
            h('div', { className: 'grid gap-1 md:grid-cols-3' },
              missionDossier.evidenceGoals.map(function(goal) {
                var hits = missionEvidence.filter(function(ev) {
                  var hay = ((ev.concept || '') + ' ' + (ev.note || '') + ' ' + (ev.title || '')).toLowerCase();
                  return hay.indexOf(goal.label.toLowerCase()) >= 0 || hay.indexOf((goal.concept || '').toLowerCase()) >= 0;
                });
                return h('div', { key: goal.id, className: 'rounded-lg bg-white/5 border border-white/10 p-2' },
                  h('div', { className: 'text-[0.625rem] font-bold text-cyan-200' }, goal.label),
                  h('p', { className: 'text-[0.6875rem] text-slate-300 leading-snug' }, hits.length ? hits.length + ' connected observation' + (hits.length === 1 ? '' : 's') : 'No direct observation yet — good next mission target.')
                );
              })
            ),
            missionEvidence.length > 0 && h('div', { className: 'mt-2 space-y-1' },
              missionEvidence.slice(-3).map(function(ev, i) {
                return h('div', { key: i, className: 'rounded-md bg-slate-950/40 border border-slate-700 p-2 text-[0.6875rem] text-slate-300' },
                  h('span', { className: 'font-bold text-white' }, 'Turn ' + ev.turn + ' · ' + ev.quality + ': '), ev.note
                );
              })
            )
          ),
          crewConsultReport && h('div', { 'data-spaceexplorer-crew-review': 'true', className: 'bg-amber-500/5 rounded-xl p-3 border border-amber-500/20' },
            h('div', { className: 'flex flex-wrap items-center justify-between gap-2 mb-1' },
              h('h3', { className: 'text-[0.6875rem] text-amber-200 font-bold' }, '💬 CREW EXPERTISE USED'),
              h('span', { className: 'text-[0.625rem] font-bold text-cyan-200' }, crewConsultReport.uniqueCount + '/' + crewConsultReport.members.length + ' perspectives')
            ),
            h('p', { className: 'text-[0.6875rem] text-slate-300 leading-snug mb-2' }, crewConsultReport.summary + ' Ask: whose expertise changed what you noticed?'),
            h('div', { className: 'grid gap-1 md:grid-cols-2' },
              crewConsultReport.members.map(function(member) {
                var used = member.consulted > 0;
                return h('div', { key: member.name, className: 'rounded-lg border p-2 ' + (used ? 'bg-amber-500/10 border-amber-500/25' : 'bg-white/5 border-white/10') },
                  h('div', { className: 'flex items-center justify-between gap-2' },
                    h('span', { className: 'text-[0.625rem] font-bold ' + (used ? 'text-amber-100' : 'text-slate-400') }, member.emoji + ' ' + member.name),
                    h('span', { className: 'text-[0.625rem] ' + (used ? 'text-green-300' : 'text-slate-500') }, used ? member.consulted + ' consult' + (member.consulted === 1 ? '' : 's') : 'not consulted')
                  ),
                  h('p', { className: 'text-[0.625rem] text-slate-400' }, (member.role || 'Crew') + (member.specialty ? ' · ' + member.specialty : '')),
                  used && h('p', { className: 'text-[0.6875rem] text-slate-300 leading-snug mt-1' }, member.lastLine),
                  used && member.unlocks > 0 && h('p', { className: 'text-[0.625rem] text-green-300 mt-1' }, '✓ ' + member.unlocks + ' hidden option' + (member.unlocks === 1 ? '' : 's') + ' unlocked')
                );
              })
            )
          ),
          missionIntentAssessment && h('div', { id: 'se-debrief-reflection', 'data-spaceexplorer-intent-review': 'true', className: 'bg-purple-500/5 rounded-xl p-3 border border-purple-500/20' },
            h('h3', { className: 'text-[0.6875rem] text-purple-200 font-bold mb-2' }, '\uD83E\uDDED COMMANDER\'S HYPOTHESIS REVIEW'),
            h('div', { className: 'rounded-lg bg-slate-950/40 border border-slate-700 p-2 mb-2' },
              h('div', { className: 'text-[0.625rem] uppercase tracking-wide font-bold text-slate-400 mb-1' }, 'Original claim'),
              h('p', { className: 'text-[0.6875rem] text-slate-200 leading-relaxed' }, missionIntentAssessment.intent || 'No mission hypothesis was written.')
            ),
            h('div', { className: 'grid gap-1 md:grid-cols-3 mb-2' },
              h('div', { className: 'rounded-lg bg-white/5 border border-white/10 p-2' }, h('div', { className: 'text-[0.625rem] font-bold text-purple-200' }, 'Status'), h('p', { className: 'text-[0.6875rem] text-slate-300' }, missionIntentAssessment.status)),
              h('div', { className: 'rounded-lg bg-white/5 border border-white/10 p-2' }, h('div', { className: 'text-[0.625rem] font-bold text-cyan-200' }, 'Connected goals'), h('p', { className: 'text-[0.6875rem] text-slate-300' }, missionIntentAssessment.supportCount + '/' + missionIntentAssessment.goalCount)),
              h('div', { className: 'rounded-lg bg-white/5 border border-white/10 p-2' }, h('div', { className: 'text-[0.625rem] font-bold text-green-200' }, 'Strong evidence'), h('p', { className: 'text-[0.6875rem] text-slate-300' }, missionIntentAssessment.strongEvidence + ' optimal decisions'))
            ),
            missionProtocol && h('div', { className: 'rounded-lg bg-slate-950/40 border border-purple-500/20 p-2 mb-2' },
              h('div', { className: 'flex flex-wrap items-center justify-between gap-2 mb-1' },
                h('span', { className: 'text-[0.625rem] font-black uppercase tracking-wide text-purple-200' }, missionProtocol.icon + ' Protocol tested'),
                h('span', { className: 'text-[0.625rem] text-slate-300' }, ((d.protocolLog || []).length) + ' trigger' + ((d.protocolLog || []).length === 1 ? '' : 's'))
              ),
              h('p', { className: 'text-[0.6875rem] text-slate-300 leading-snug' }, missionProtocol.ruleText)
            ),
            h('p', { className: 'text-[0.6875rem] text-purple-100 leading-relaxed mb-2' }, missionIntentAssessment.revisionPrompt),
            h('textarea', {
              value: missionReflection,
              onChange: function(e) { var v = (e.target.value || '').slice(0, 260); upd('missionReflection', v); _seSetLiveField('missionReflection', v); },
              onBlur: function(e) { var v = (e.target.value || '').slice(0, 260); _seSetLiveField('missionReflection', v); },
              rows: 3, maxLength: 260,
              placeholder: __alloT('stem.spaceexplorer.revise_your_claim_what_would_you_test_differ','Revise your claim: What would you test differently next mission?'),
              'aria-label': __alloT('stem.spaceexplorer.a11y_mission_reflection_and_revised_hypothesis', 'Mission reflection and revised hypothesis'),
              className: 'w-full rounded-lg bg-slate-950/70 border border-purple-600/30 p-2 text-xs text-white placeholder:text-slate-500 focus:ring-2 focus:ring-purple-400 focus:outline-none'
            }),
            h('div', { className: 'mt-1 text-[0.625rem] text-slate-400 text-right' }, (missionReflection || '').length + '/260')
          ),
          missionProtocol && missionProtocol.revision && h('div', { 'data-spaceexplorer-protocol-revision': 'true', className: 'bg-fuchsia-500/5 rounded-xl p-3 border border-fuchsia-500/20' },
            h('h3', { className: 'text-[0.6875rem] text-fuchsia-200 font-bold mb-1' }, '🔄 PROTOCOL REVISION REVIEW'),
            h('p', { className: 'text-[0.6875rem] text-slate-300 leading-snug' }, missionProtocol.revision.summary),
            h('p', { className: 'text-[0.625rem] text-fuchsia-100 leading-snug mt-1' }, 'Justification: ' + missionProtocol.revision.justification)
          ),
          missionBlueprint && h('div', { 'data-spaceexplorer-next-blueprint': 'true', className: 'bg-violet-500/5 rounded-xl p-3 border border-violet-500/20' },
            h('div', { className: 'flex flex-wrap items-center justify-between gap-2 mb-1' },
              h('h3', { className: 'text-[0.6875rem] text-violet-200 font-bold' }, '📋 NEXT EXPEDITION BLUEPRINT'),
              h('span', { className: 'text-[0.625rem] font-bold text-cyan-200' }, 'carry forward → change → test')
            ),
            h('div', { className: 'grid gap-1 md:grid-cols-3' },
              h('div', { className: 'rounded-lg bg-white/5 border border-white/10 p-2' },
                h('div', { className: 'text-[0.625rem] font-bold text-green-200' }, 'Carry forward'),
                h('p', { className: 'text-[0.6875rem] text-slate-300 leading-snug mt-1' }, missionBlueprint.carryForward)
              ),
              h('div', { className: 'rounded-lg bg-white/5 border border-white/10 p-2' },
                h('div', { className: 'text-[0.625rem] font-bold text-amber-200' }, 'Change next'),
                h('p', { className: 'text-[0.6875rem] text-slate-300 leading-snug mt-1' }, missionBlueprint.changeNext)
              ),
              h('div', { className: 'rounded-lg bg-white/5 border border-white/10 p-2' },
                h('div', { className: 'text-[0.625rem] font-bold text-cyan-200' }, 'Test next'),
                h('p', { className: 'text-[0.6875rem] text-slate-300 leading-snug mt-1' }, missionBlueprint.nextTest)
              )
            ),
            h('p', { className: 'text-[0.6875rem] text-violet-100 leading-snug mt-2' }, missionBlueprint.summary),
            h('p', { className: 'text-[0.625rem] text-slate-400 leading-snug mt-1' }, 'Reflection seed: ' + missionBlueprint.reflectionSeed)
          ),
          missionObjectiveReport && missionObjectiveReport.items.length > 0 && h('div', { 'data-spaceexplorer-objectives-review': 'true', className: 'bg-emerald-500/5 rounded-xl p-3 border border-emerald-500/20' },
            h('div', { className: 'flex flex-wrap items-center justify-between gap-2 mb-2' },
              h('h3', { className: 'text-[0.6875rem] text-emerald-200 font-bold' }, '\uD83C\uDFAF MISSION OBJECTIVES'),
              h('span', { className: 'text-[0.625rem] font-bold text-cyan-200' }, '+' + (d.objectiveBonusScience || missionObjectiveReport.totalBonus || 0) + ' science bonus')
            ),
            h('div', { className: 'grid gap-1 md:grid-cols-3' },
              missionObjectiveReport.items.map(function(obj) {
                return h('div', { key: obj.id, className: 'rounded-lg bg-white/5 border border-white/10 p-2' },
                  h('div', { className: 'flex items-center justify-between gap-2' },
                    h('span', { className: 'text-[0.625rem] font-bold ' + (obj.completed ? 'text-green-200' : 'text-slate-300') }, obj.icon + ' ' + obj.label),
                    h('span', { className: 'text-[0.625rem] ' + (obj.completed ? 'text-green-300' : 'text-slate-400') }, obj.completed ? 'complete' : obj.progressText)
                  ),
                  h('p', { className: 'text-[0.6875rem] text-slate-300 leading-snug mt-1' }, obj.completed ? '+' + obj.reward + ' science earned.' : obj.prompt)
                );
              })
            )
          ),
          missionReasoningProgress.total > 0 && h('div', { 'data-spaceexplorer-reasoning-progress': 'true', className: 'bg-sky-500/5 rounded-xl p-3 border border-sky-500/20' },
            h('div', { className: 'flex flex-wrap items-center justify-between gap-2 mb-1' },
              h('h3', { className: 'text-[0.6875rem] text-sky-200 font-bold' }, '✍️ REASONING PRACTICE'),
              h('span', { className: 'text-[0.625rem] font-bold text-cyan-200' }, missionReasoningProgress.written + '/' + missionReasoningProgress.total + ' explained')
            ),
            h('div', { className: 'h-1.5 rounded-full bg-slate-800 overflow-hidden mb-2', role: 'progressbar', 'aria-label': __alloT('stem.spaceexplorer.a11y_decisions_explained', 'Decisions explained'), 'aria-valuenow': missionReasoningProgress.percent, 'aria-valuemin': 0, 'aria-valuemax': 100 },
              h('div', { className: 'h-full bg-gradient-to-r from-sky-400 to-cyan-300', style: { width: missionReasoningProgress.percent + '%' } })
            ),
            h('p', { className: 'text-[0.6875rem] text-slate-300 leading-snug' }, missionReasoningProgress.status + '. ' + missionReasoningProgress.complete + ' decision' + (missionReasoningProgress.complete === 1 ? '' : 's') + ' named evidence, tradeoff, and prediction.'),
            h('p', { className: 'text-[0.625rem] text-sky-100 mt-1' }, missionReasoningProgress.nextStep)
          ),
          missionCausalSummary.total > 0 && h('div', { 'data-spaceexplorer-causal-map': 'true', className: 'bg-cyan-500/5 rounded-xl p-3 border border-cyan-500/20' },
            h('div', { className: 'flex flex-wrap items-center justify-between gap-2 mb-1' },
              h('h3', { className: 'text-[0.6875rem] text-cyan-200 font-bold' }, '🔗 CAUSAL MAP'),
              h('span', { className: 'text-[0.625rem] font-bold text-slate-300' }, missionCausalSummary.mapped + '/' + missionCausalSummary.total + ' turns mapped')
            ),
            h('p', { className: 'text-[0.6875rem] text-slate-300 leading-snug mb-2' }, 'Trace what each choice changed: survival margins, science yield, protocol effects, and crew collaboration.'),
            h('div', { className: 'flex flex-wrap gap-1.5 mb-2' },
              h('span', { className: 'px-2 py-0.5 rounded bg-purple-500/10 text-purple-200 border border-purple-500/20 text-[0.625rem]' }, '🔬 Science ' + (missionCausalSummary.scienceDelta >= 0 ? '+' : '') + missionCausalSummary.scienceDelta),
              h('span', { className: 'px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-200 border border-emerald-500/20 text-[0.625rem]' }, '🛡️ Survival ' + (missionCausalSummary.survivalDelta >= 0 ? '+' : '') + missionCausalSummary.survivalDelta)
            ),
            h('div', { className: 'space-y-1.5' },
              missionCausalSummary.rows.slice(-5).map(function(row, i) {
                return h('div', { key: i, className: 'rounded-lg bg-white/5 border border-white/10 p-2' },
                  h('div', { className: 'flex flex-wrap items-center justify-between gap-2' },
                    h('span', { className: 'text-[0.625rem] font-bold text-white' }, (row.turn ? 'Turn ' + row.turn + ' · ' : '') + row.title),
                    h('span', { className: 'text-[0.625rem] ' + (row.quality === 'optimal' ? 'text-green-300' : row.quality === 'adequate' ? 'text-yellow-300' : 'text-orange-300') }, row.quality)
                  ),
                  h('p', { className: 'text-[0.6875rem] text-slate-300 leading-snug mt-0.5' }, 'You chose: ' + row.chosen),
                  row.effects.length > 0 ? h('div', { className: 'flex flex-wrap gap-1 mt-1' }, row.effects.map(function(effect) {
                    var resource = RESOURCES[effect.key];
                    return h('span', { key: effect.key, className: effect.value >= 0 ? 'text-green-300 text-[0.625rem]' : 'text-red-300 text-[0.625rem]' }, resource ? resource.emoji + ' ' + (effect.value > 0 ? '+' : '') + effect.value + ' ' + resource.label : effect.key + ' ' + effect.value);
                  })) : h('p', { className: 'text-[0.625rem] text-slate-500 mt-1' }, 'No direct resource delta recorded.'),
                  h('div', { className: 'flex flex-wrap gap-1.5 mt-1 text-[0.625rem] text-slate-400' },
                    row.protocol && h('span', null, '⚖️ protocol payoff'),
                    row.consultedCrew && h('span', null, '💬 consulted ' + row.consultedCrew.name),
                    h('span', null, '✍️ ' + row.reasoningTag)
                  )
                );
              })
            )
          ),
          // Decision analysis
          decisionLog.length > 0 && h('div', { id: 'se-debrief-decisions', className: 'bg-white/5 rounded-xl p-3 border border-white/10' },
            h('h3', { className: 'text-[0.6875rem] text-slate-300 font-bold mb-2' }, t('stem.spaceexplorer.decision_analysis', '\uD83D\uDCCA DECISION ANALYSIS')),
            decisionLog.map(function(dec, i) {
              return h('div', { key: i, className: 'bg-white/5 rounded-lg p-2.5 border border-white/10 mb-1.5' },
                h('div', { className: 'flex justify-between items-center mb-1' },
                  h('span', { className: 'text-[0.6875rem] font-bold text-white' }, dec.title),
                  h('span', { className: 'text-[0.6875rem] px-2 py-0.5 rounded-full ' +
                    (dec.quality === 'optimal' ? 'bg-green-500/20 text-green-300' : dec.quality === 'adequate' ? 'bg-yellow-500/20 text-yellow-300' : 'bg-red-500/20 text-red-300')
                  }, (dec.quality || 'unknown').toUpperCase())
                ),
                h('p', { className: 'text-[0.6875rem] text-slate-300' }, 'You: "' + dec.chosen + '"'),
                dec.reasoning && h('div', { 'data-spaceexplorer-reasoning-review': 'true', className: 'mt-1 rounded-md bg-sky-500/10 border border-sky-500/20 p-2' },
                  h('p', { className: 'text-[0.6875rem] text-sky-100 leading-snug' }, 'Reasoning: ' + dec.reasoning),
                  dec.reasoningSummary && h('p', { className: 'text-[0.625rem] text-slate-300 mt-0.5' }, dec.reasoningSummary.tag + ' — ' + dec.reasoningSummary.feedback)
                ),
                dec.quality !== 'optimal' && dec.optimal && h('p', { className: 'text-[0.6875rem] text-indigo-300 mt-1' }, '\uD83D\uDCA1 Better: "' + dec.optimal + '"')
              );
            }),
            h('div', { className: 'bg-indigo-500/10 rounded-lg p-2 border border-indigo-500/20 mt-2 text-center' },
              h('p', { className: 'text-xs font-bold ' + (pct >= 80 ? 'text-green-300' : pct >= 50 ? 'text-yellow-300' : 'text-orange-300') },
                'Decision Score: ' + optCount + '/' + decisionLog.length + ' optimal (' + pct + '%)'),
              h('p', { className: 'text-[0.6875rem] text-slate-300 mt-0.5' },
                pct >= 80 ? 'Outstanding! You think like a real mission commander.' :
                pct >= 50 ? 'Solid thinking. Review the science notes to improve.' :
                'Room for improvement \u2014 but every explorer learns from experience!')
            )
          ),
          // ── Specimen Log ──
          // Compounds the student correctly identified via Spectral Match
          // across this mission. Shows each once with its real teaching text,
          // plus a count if they ran into it multiple times.
          (d.specimenLog || []).length > 0 && h('div', { className: 'bg-indigo-500/5 rounded-xl p-3 border border-indigo-500/20' },
            h('h3', { className: 'text-[0.6875rem] text-indigo-300 font-bold mb-2' },
              '\uD83D\uDDC3\uFE0F SPECIMEN LOG \u2014 ' + (d.specimenLog || []).length + ' compound' + ((d.specimenLog || []).length === 1 ? '' : 's') + ' identified'
            ),
            h('div', { className: 'space-y-1.5' },
              (d.specimenLog || []).map(function(spec, i) {
                var row = SPECTRA_TABLE.find(function(s) { return s.id === spec.id; });
                if (!row) return null;
                return h('div', { key: i, className: 'bg-white/5 rounded-lg p-2 border-l-2 border-indigo-500/40' },
                  h('div', { className: 'flex items-center justify-between mb-0.5' },
                    h('p', { className: 'text-[0.6875rem] font-bold text-indigo-200' }, row.label),
                    h('div', { className: 'flex items-center gap-1.5' },
                      spec.count > 1 && h('span', { className: 'text-[0.625rem] text-slate-400' }, '\u00D7' + spec.count),
                      h('span', { className: 'text-[0.625rem] font-mono text-slate-300' }, 'Bands: ' + row.bands.map(function(b) { return b.toFixed(2) + '\u03BCm'; }).join(', '))
                    )
                  ),
                  h('p', { className: 'text-[0.6875rem] text-slate-300 leading-relaxed' }, row.teach)
                );
              })
            )
          ),

          // STEM Concepts Learned (science rewards from all decisions)
          decisionLog.length > 0 && decisionLog.some(function(dec2) { return dec2.scienceReward; }) && h('div', { className: 'bg-cyan-500/5 rounded-xl p-3 border border-cyan-500/15' },
            h('h3', { className: 'text-[0.6875rem] text-cyan-300 font-bold mb-2' }, t('stem.spaceexplorer.science_concepts_learned', '\uD83D\uDD2C SCIENCE CONCEPTS LEARNED')),
            h('div', { className: 'space-y-1.5' },
              decisionLog.filter(function(dec2) { return dec2.scienceReward; }).map(function(dec2, i) {
                return h('div', { key: i, className: 'bg-white/5 rounded-lg p-2 border-l-2 border-cyan-500/40' },
                  h('p', { className: 'text-[0.6875rem] font-bold text-cyan-300 mb-0.5' }, dec2.title),
                  h('p', { className: 'text-[0.6875rem] text-slate-300 leading-relaxed' }, dec2.scienceReward)
                );
              })
            )
          ),
          // Resource survival chart
          resources && h('div', { className: 'bg-white/5 rounded-xl p-3 border border-white/10' },
            h('h3', { className: 'text-[0.6875rem] text-slate-300 font-bold mb-2' }, t('stem.spaceexplorer.final_resources', '\uD83D\uDCCA FINAL RESOURCES')),
            h('div', { className: 'se-resource-grid grid grid-cols-3 gap-2', role: 'group', 'aria-label': t('stem.spaceexplorer.final_resource_levels', 'Final resource levels') },
              Object.keys(RESOURCES).map(function(k) {
                var r = RESOURCES[k]; var val = resources[k] || 0;
                var col = val <= r.max * 0.15 ? '#ef4444' : val <= r.max * 0.3 ? '#f59e0b' : r.color;
                return h('div', { key: k, className: 'text-center', 'aria-label': r.label + ': ' + (r.max === 999 ? val + ' points' : val + '%') },
                  h('div', { className: 'text-lg', 'aria-hidden': 'true' }, r.emoji),
                  h('div', { className: 'text-[0.6875rem] font-bold text-white' }, r.max === 999 ? val : val + '%'),
                  h('div', { className: 'text-[0.6875rem] text-slate-300' }, r.label)
                );
              })
            )
          ),
          h(SpaceExplorerOrbitalDecayBench, { React: React, ctx: ctx, profileId: activeProfileId, isContrast: isContrast, isDark: isDark, t: t, awardStemXP: awardStemXP, addToast: addToast }),
          // Action buttons
          h('div', { id: 'se-debrief-actions', className: 'se-toolbar flex gap-2' },
            h('button', {
              type: 'button',
              onClick: function() { clearCurrentMission('Debrief complete. Choose your next destination.'); },
              ref: function(el) { if (el && !el._seFocused) { el._seFocused = true; setTimeout(function() { if (!el.isConnected) return; var act = typeof document !== 'undefined' && document.activeElement; if (act && (act.tagName === 'INPUT' || act.tagName === 'TEXTAREA')) return; el.focus(); }, 200); } },
              className: 'flex-1 py-3 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 shadow-md focus:ring-2 focus:ring-purple-400 focus:outline-none'
            }, t('stem.spaceexplorer.new_mission', '\uD83C\uDF0C New Mission')),
            success && totalScience >= 50 && h('button', {
              type: 'button',
              onClick: function() { updAll({ missionPhase: 'techshop', destination: null, resources: null, turn: 0, missionLog: [], activeEvent: null, eventOutcome: null, decisionLog: [], missionResult: null }); },
              className: 'flex-1 py-3 rounded-xl text-xs font-bold text-cyan-300 bg-cyan-500/10 border border-cyan-500/20 hover:bg-cyan-500/20 focus:ring-2 focus:ring-cyan-400 focus:outline-none'
            }, t('stem.spaceexplorer.tech_shop_3', '\uD83D\uDD2C Tech Shop'))
          )
        );
      }

      // === H7b'' inquiry widget: orbital mechanics discovery ===
      if (missionPhase === 'orbitHunt') {
        var rawOh = (d.orbitHunt && typeof d.orbitHunt === 'object' && !Array.isArray(d.orbitHunt)) ? d.orbitHunt : {};
        var iqOh = {
          sma: (typeof rawOh.sma === 'number' && isFinite(rawOh.sma)) ? Math.max(0.4, Math.min(10, rawOh.sma)) : 2,
          ecc: (typeof rawOh.ecc === 'number' && isFinite(rawOh.ecc)) ? Math.max(0, Math.min(0.95, rawOh.ecc)) : 0.1,
          drag: (typeof rawOh.drag === 'number' && isFinite(rawOh.drag)) ? Math.max(0, Math.min(100, rawOh.drag)) : 10,
          hypothesis: typeof rawOh.hypothesis === 'string' ? rawOh.hypothesis : '',
          stuckRevealed: !!rawOh.stuckRevealed,
          understood: !!rawOh.understood,
          explanation: typeof rawOh.explanation === 'string' ? rawOh.explanation : '',
          log: Array.isArray(rawOh.log) ? rawOh.log : []
        };
        function setOh(patch) { updAll({ orbitHunt: Object.assign({}, iqOh, patch) }); }
        var perihelion = iqOh.sma * (1 - iqOh.ecc);
        var aphelion = iqOh.sma * (1 + iqOh.ecc);
        var ohState;
        if (perihelion < 0.3) ohState = 'crash';
        else if (iqOh.drag > 50 && perihelion < 1) ohState = 'decay';
        else if (iqOh.ecc > 0.85) ohState = 'escape';
        else ohState = 'stable';
        var sm = {
          stable: { label: t('stem.spaceexplorer.stable_orbit', '🟢 Stable orbit'), color: isContrast ? '#ffff00' : '#4ade80', bg: isContrast ? '#000000' : 'rgba(5,150,105,0.18)', border: isContrast ? '#ffff00' : '#4ade80', desc: t('stem.spaceexplorer.spacecraft_orbits_indefinitely_mission', 'Spacecraft orbits indefinitely. Mission viable.') },
          decay:  { label: t('stem.spaceexplorer.orbital_decay', '🟠 Orbital decay'), color: isContrast ? '#ffff00' : '#fbbf24', bg: isContrast ? '#000000' : 'rgba(217,119,6,0.20)', border: isContrast ? '#ffff00' : '#fbbf24', desc: t('stem.spaceexplorer.atmospheric_drag_slowly_lowers_orbit', 'Atmospheric drag slowly lowers orbit.') },
          escape: { label: t('stem.spaceexplorer.escape_trajectory', '🚀 Escape trajectory'), color: isContrast ? '#ffff00' : '#38bdf8', bg: isContrast ? '#000000' : 'rgba(8,145,178,0.20)', border: isContrast ? '#ffff00' : '#38bdf8', desc: t('stem.spaceexplorer.eccentricity_too_high_leaves_system', 'Eccentricity too high — leaves system.') },
          crash:  { label: t('stem.spaceexplorer.crash_impact', '💥 Crash impact'),  color: isContrast ? '#ffff00' : '#f87171', bg: isContrast ? '#000000' : 'rgba(220,38,38,0.22)', border: isContrast ? '#ffff00' : '#f87171', desc: t('stem.spaceexplorer.perihelion_inside_surface', 'Perihelion inside surface.') }
        }[ohState];
        // Keplerian ellipse visual parameters in 380x168 viewBox
        var starX = 118, starY = 84;
        var aPx = Math.min(130, Math.max(24, 18 + iqOh.sma * 11));
        var bPx = Math.max(12, aPx * Math.sqrt(Math.max(0.04, 1 - iqOh.ecc * iqOh.ecc)));
        var cPx = aPx * iqOh.ecc;
        var ellCX = starX + cPx;
        var dragR = 14 + (iqOh.drag / 100) * 26;
        return h('div', { className: 'se-shell se-orbit-card p-4 rounded-xl bg-slate-900 border border-purple-400 text-slate-100 space-y-3', role: 'main', 'data-spaceexplorer-ux': 'orbit-discovery' },
          renderLifecycleGuard('orbitHunt'),
          h('div', { className: 'flex flex-wrap items-center justify-between gap-2' },
            h('button', { type: 'button', onClick: function() { updAll({ missionPhase: 'select' }); }, className: 'px-3 py-1.5 rounded-lg bg-purple-700/40 text-xs font-bold text-purple-100 border border-purple-400 hover:bg-purple-700/60' }, t('stem.spaceexplorer.back_to_missions', '← Back to missions')),
            h('span', { className: 'rounded-full px-2.5 py-0.5 text-[0.625rem] font-black uppercase tracking-wider border border-cyan-400/50 bg-cyan-950/60 text-cyan-200' }, t('stem.spaceexplorer.kepler_lab_badge', 'Keplerian Orbit Sandbox'))
          ),
          h('h3', { className: 'text-base font-black text-purple-200' }, t('stem.spaceexplorer.orbital_mechanics_discovery', '🛰️ Orbital mechanics discovery')),
          h('p', { className: 'text-[0.75rem] text-slate-200 leading-relaxed' }, t('stem.spaceexplorer.adjust_sma_eccentricity_drag_widget_sh', 'Adjust SMA, eccentricity, drag. Widget shows 4 discrete orbital outcomes. No score, no reveal.')),
          h('div', { className: 'p-3 rounded-xl text-center', style: { background: sm.bg, border: '2px solid ' + sm.border } },
            h('div', { className: 'text-base font-black', style: { color: sm.color } }, sm.label),
            h('div', { className: 'text-xs text-slate-100 mt-1' }, sm.desc),
            h('div', { className: 'text-xs text-slate-200 mt-1 font-mono' }, 'Periapsis \u2248 ' + perihelion.toFixed(2) + ' AU, Apoapsis \u2248 ' + aphelion.toFixed(2) + ' AU')
          ),
          // Live-rAF Zero-GC Keplerian Orbit, Hohmann Delta-V & Gravitational Slingshot Canvas
          (function() {
            var ohCanvas2d = h('div', { className: 'rounded-xl border border-slate-600 bg-slate-950 p-2 overflow-hidden' },
              h('canvas', {
                role: 'img',
                'aria-label': 'Keplerian orbital trajectory diagram: periapsis ' + perihelion.toFixed(2) + ' AU, apoapsis ' + aphelion.toFixed(2) + ' AU, eccentricity ' + iqOh.ecc.toFixed(2) + ', drag ' + iqOh.drag + ' percent.',
                className: 'block w-full rounded-lg',
                style: { width: '100%', height: '176px', display: 'block' },
                ref: function(cvEl) {
                if (!cvEl) return;
                var nextSig = iqOh.sma.toFixed(2) + '|' + iqOh.ecc.toFixed(2) + '|' + iqOh.drag + '|' + ohState + '|' + (isContrast ? '1' : '0');
                var prevSig = cvEl._ohSig;
                cvEl._ohParams = {
                  sma: iqOh.sma, ecc: iqOh.ecc, drag: iqOh.drag,
                  ohState: ohState, color: sm.color, isContrast: isContrast,
                  perihelion: perihelion, aphelion: aphelion,
                  starX: starX, starY: starY, aPx: aPx, bPx: bPx, ellCX: Math.min(250, ellCX), dragR: dragR,
                  resetTrail: prevSig !== nextSig
                };
                cvEl._ohSig = nextSig;
                if (cvEl._ohInit) {
                  if (typeof cvEl._ohRedraw === 'function' && sePrefersReducedMotion()) cvEl._ohRedraw();
                  return;
                }
                cvEl._ohInit = true;
                var ctxO = cvEl.getContext && cvEl.getContext('2d');
                if (!ctxO) return;
                var W = 380, H = 168;
                var syncOhDpr = function() {
                  var dpr = seClampDpr((typeof window !== 'undefined' && window.devicePixelRatio) || 1);
                  var hostW = cvEl.offsetWidth || (cvEl.parentElement && cvEl.parentElement.clientWidth) || W;
                  var hostH = cvEl.offsetHeight || H;
                  var scaleX = (hostW > 0 ? hostW : W) / W;
                  var scaleY = (hostH > 0 ? hostH : H) / H;
                  var bw = Math.max(1, Math.round((hostW > 0 ? hostW : W) * dpr));
                  var bh = Math.max(1, Math.round((hostH > 0 ? hostH : H) * dpr));
                  if (cvEl.width !== bw) cvEl.width = bw;
                  if (cvEl.height !== bh) cvEl.height = bh;
                  if (cvEl.setAttribute) cvEl.setAttribute('data-se-dpr', String(dpr));
                  ctxO.setTransform(dpr * scaleX, 0, 0, dpr * scaleY, 0, 0);
                };
                syncOhDpr();
                var hasRG = typeof ctxO.createRadialGradient === 'function';
                // Zero-GC pre-allocated Keplerian phosphor comet trail & delta-v burn particle pool
                var TRAIL_N = 44;
                var trailX = new Float32Array(TRAIL_N);
                var trailY = new Float32Array(TRAIL_N);
                var trailLen = 0;
                var BURST_N = 44;
                var bX = new Float32Array(BURST_N);
                var bY = new Float32Array(BURST_N);
                var bVx = new Float32Array(BURST_N);
                var bVy = new Float32Array(BURST_N);
                var bLife = new Float32Array(BURST_N);
                var bMax = new Float32Array(BURST_N);
                var bSize = new Float32Array(BURST_N);
                var bKind = new Uint8Array(BURST_N); // 0=cyan ion, 1=gold delta-v burn, 2=orange drag/slingshot spark
                var bCur = 0;
                var rngS = 9187;
                function nextRand() { rngS = (rngS * 16807) % 2147483647; return (rngS - 1) / 2147483646; }
                function spawnBurst(x, y, vx, vy, sz, lf, kind) {
                  var idx = bCur;
                  bCur = (bCur + 1) % BURST_N;
                  bX[idx] = x; bY[idx] = y; bVx[idx] = vx; bVy[idx] = vy;
                  bSize[idx] = sz; bLife[idx] = lf; bMax[idx] = lf; bKind[idx] = kind;
                }
                var theta = Math.PI * 0.82;
                var tick = 0;

                function renderFrame() {
                  if (!cvEl.isConnected) { cancelAnimationFrame(cvEl._ohAnim); return; }
                  var P = cvEl._ohParams;
                  if (!P) return;
                  var reduced = sePrefersReducedMotion();
                  var isHC = P.isContrast || seIsHighContrast();
                  if (!reduced) cvEl._ohAnim = requestAnimationFrame(renderFrame);
                  if (P.resetTrail) {
                    trailLen = 0;
                    P.resetTrail = false;
                  }
                  if (!reduced) tick++;

                  var cxE = P.ellCX, cyE = P.starY, rxE = P.aPx, ryE = P.bPx;
                  var sx = P.starX, sy = P.starY;
                  // Background + multi-layer parallax starfield
                  ctxO.fillStyle = isHC ? '#000000' : '#020617';
                  ctxO.fillRect(0, 0, W, H);
                  drawStarfield(ctxO, W, H, tick * 0.65, 76);

                  // Gravitational-well contour ripples centered on primary star
                  drawGravityWellRipples(ctxO, sx, sy, 14, Math.max(P.dragR + 28, 72), tick, '56,189,248', isHC, reduced);

                  // Atmospheric drag envelope
                  ctxO.save();
                  if (!isHC && hasRG) {
                    var dg = ctxO.createRadialGradient(sx, sy, 8, sx, sy, P.dragR);
                    dg.addColorStop(0, 'rgba(251,191,36,0.22)');
                    dg.addColorStop(0.75, 'rgba(251,191,36,0.09)');
                    dg.addColorStop(1, 'rgba(251,191,36,0)');
                    ctxO.fillStyle = dg;
                    ctxO.beginPath(); ctxO.arc(sx, sy, P.dragR, 0, Math.PI * 2); ctxO.fill();
                  }
                  ctxO.strokeStyle = isHC ? '#ffffff' : 'rgba(251,191,36,0.48)';
                  ctxO.lineWidth = 1.2;
                  ctxO.setLineDash([3, 3]);
                  ctxO.beginPath(); ctxO.arc(sx, sy, P.dragR, 0, Math.PI * 2); ctxO.stroke();
                  ctxO.setLineDash([]);
                  ctxO.restore();

                  // Keplerian orbit guide ellipse (soft outer glow + crisp orbit curve)
                  ctxO.save();
                  if (!isHC) {
                    ctxO.strokeStyle = P.color;
                    ctxO.globalAlpha = 0.2;
                    ctxO.lineWidth = 5.5;
                    ctxO.beginPath(); seEllipse(ctxO, cxE, cyE, rxE, ryE, 0, 0, Math.PI * 2); ctxO.stroke();
                    ctxO.globalAlpha = 1;
                  }
                  ctxO.strokeStyle = isHC ? '#ffff00' : P.color;
                  ctxO.lineWidth = isHC ? 2.2 : 1.9;
                  if (P.ohState === 'escape') ctxO.setLineDash([7, 4]);
                  else if (P.ohState === 'decay') ctxO.setLineDash([4, 3]);
                  ctxO.beginPath(); seEllipse(ctxO, cxE, cyE, rxE, ryE, 0, 0, Math.PI * 2); ctxO.stroke();
                  ctxO.setLineDash([]);
                  ctxO.restore();

                  // Periapsis & apoapsis orbital nodes
                  var periX = Math.max(14, cxE - rxE);
                  var apoX = Math.min(W - 14, cxE + rxE);
                  ctxO.fillStyle = isHC ? '#ffffff' : '#f472b6';
                  ctxO.beginPath(); ctxO.arc(periX, sy, 3.6, 0, Math.PI * 2); ctxO.fill();
                  ctxO.fillStyle = isHC ? '#ffff00' : '#38bdf8';
                  ctxO.beginPath(); ctxO.arc(apoX, sy, 3.6, 0, Math.PI * 2); ctxO.fill();

                  // Advance spacecraft along Keplerian orbit with Kepler's 2nd Law speed scaling
                  var curTheta = reduced ? (Math.PI * 0.84) : theta;
                  var decayScale = (!reduced && P.ohState === 'decay') ? (1 - ((tick * 0.0014) % 0.36)) : 1;
                  var shipX = cxE + Math.cos(curTheta) * rxE * decayScale;
                  var shipY = cyE + Math.sin(curTheta) * ryE * decayScale;
                  var dxStar = shipX - sx, dyStar = shipY - sy;
                  var distStar = Math.max(12, Math.sqrt(dxStar * dxStar + dyStar * dyStar));
                  var tanX = -Math.sin(curTheta) * rxE;
                  var tanY = Math.cos(curTheta) * ryE;
                  var shipAng = Math.atan2(tanY, tanX);
                  var speedRatio = Math.min(3.4, Math.max(0.45, Math.pow(rxE / distStar, 1.32)));
                  if (!reduced) {
                    theta += 0.022 * speedRatio;
                    if (theta > Math.PI * 2) theta -= Math.PI * 2;
                  }
                  // Near periapsis (gravitational slingshot / Hohmann delta-v burn window)
                  var nearPeri = Math.max(0, 1 - Math.abs(Math.sin((curTheta - Math.PI) * 0.5)) * 4.2);
                  var inDrag = distStar < P.dragR + 4 && P.drag > 25;
                  var burnLevel = P.ohState === 'escape' ? Math.max(0.45, nearPeri) : nearPeri;

                  // Record zero-GC phosphor comet trail & emit delta-v / ion / drag particles
                  if (!reduced) {
                    if (trailLen < TRAIL_N) {
                      trailX[trailLen] = shipX; trailY[trailLen] = shipY; trailLen++;
                    } else {
                      for (var ti = 0; ti < TRAIL_N - 1; ti++) {
                        trailX[ti] = trailX[ti + 1]; trailY[ti] = trailY[ti + 1];
                      }
                      trailX[TRAIL_N - 1] = shipX; trailY[TRAIL_N - 1] = shipY;
                    }
                    var bxDir = -Math.cos(shipAng), byDir = -Math.sin(shipAng);
                    var emitN = (burnLevel > 0.3 || inDrag) ? 2 : (tick % 2 === 0 ? 1 : 0);
                    for (var ei = 0; ei < emitN; ei++) {
                      var spr = (nextRand() - 0.5) * (burnLevel > 0.3 ? 0.65 : 0.32);
                      var spd = (burnLevel > 0.3 ? 1.45 : 0.72) + nextRand() * 0.85;
                      var ca = Math.cos(spr), sa = Math.sin(spr);
                      var vx = (bxDir * ca - byDir * sa) * spd;
                      var vy = (bxDir * sa + byDir * ca) * spd;
                      var kind = inDrag ? 2 : (burnLevel > 0.3 ? 1 : 0);
                      spawnBurst(shipX + bxDir * 4.5, shipY + byDir * 4.5, vx, vy,
                        kind === 0 ? (0.85 + nextRand() * 0.9) : (1.2 + nextRand() * 1.4),
                        kind === 0 ? (15 + nextRand() * 10) : (14 + nextRand() * 11), kind);
                    }
                    for (var bi = 0; bi < BURST_N; bi++) {
                      if (bLife[bi] > 0) {
                        bX[bi] += bVx[bi]; bY[bi] += bVy[bi];
                        bVx[bi] *= 0.95; bVy[bi] *= 0.95;
                        bLife[bi] -= 1;
                      }
                    }
                  }

                  // Central Star with luminous corona (bypassed in High-Contrast)
                  ctxO.save();
                  if (!isHC && hasRG) {
                    var coronaR = 24 + (reduced ? 0 : Math.sin(tick * 0.06) * 2.5);
                    var stG = ctxO.createRadialGradient(sx, sy, 3, sx, sy, coronaR);
                    stG.addColorStop(0, '#fef9c3');
                    stG.addColorStop(0.38, 'rgba(251,191,36,0.75)');
                    stG.addColorStop(0.72, 'rgba(245,158,11,0.22)');
                    stG.addColorStop(1, 'rgba(245,158,11,0)');
                    ctxO.fillStyle = stG;
                    ctxO.beginPath(); ctxO.arc(sx, sy, coronaR, 0, Math.PI * 2); ctxO.fill();
                  }
                  ctxO.fillStyle = isHC ? '#ffff00' : '#f59e0b';
                  ctxO.strokeStyle = isHC ? '#ffffff' : '#fef08a';
                  ctxO.lineWidth = 1.5;
                  ctxO.beginPath(); ctxO.arc(sx, sy, 10, 0, Math.PI * 2); ctxO.fill(); ctxO.stroke();
                  ctxO.restore();

                  // Keplerian phosphor comet trail & plume particles
                  ctxO.save();
                  if (!isHC) ctxO.globalCompositeOperation = 'lighter';
                  if (reduced) {
                    // Clean static trailing phosphor arc behind spacecraft
                    ctxO.strokeStyle = isHC ? '#ffff00' : 'rgba(103,232,249,0.75)';
                    ctxO.lineWidth = 2.6;
                    ctxO.beginPath(); seEllipse(ctxO, cxE, cyE, rxE, ryE, 0, curTheta - 0.9, curTheta); ctxO.stroke();
                  } else if (trailLen > 2) {
                    ctxO.lineCap = 'round';
                    for (var tj = 1; tj < trailLen; tj++) {
                      var tf = tj / trailLen;
                      ctxO.strokeStyle = isHC ? '#ffff00' : ('rgba(103,232,249,' + (tf * tf * 0.78).toFixed(3) + ')');
                      ctxO.lineWidth = 0.65 + tf * 2.8;
                      ctxO.beginPath();
                      ctxO.moveTo(trailX[tj - 1], trailY[tj - 1]);
                      ctxO.lineTo(trailX[tj], trailY[tj]);
                      ctxO.stroke();
                    }
                  }
                  if (!reduced) {
                    for (var bj = 0; bj < BURST_N; bj++) {
                      if (bLife[bj] <= 0) continue;
                      var bf = bLife[bj] / bMax[bj];
                      if (isHC) {
                        ctxO.fillStyle = bKind[bj] === 0 ? '#00ff00' : '#ffff00';
                        ctxO.globalAlpha = Math.max(0.35, bf);
                      } else if (bKind[bj] === 2) {
                        ctxO.fillStyle = 'rgba(251,146,60,' + (bf * 0.88).toFixed(2) + ')';
                      } else if (bKind[bj] === 1) {
                        ctxO.fillStyle = 'rgba(253,224,71,' + (bf * 0.86).toFixed(2) + ')';
                      } else {
                        ctxO.fillStyle = 'rgba(103,232,249,' + (bf * 0.74).toFixed(2) + ')';
                      }
                      ctxO.beginPath();
                      ctxO.arc(bX[bj], bY[bj], Math.max(0.5, bSize[bj] * bf), 0, Math.PI * 2);
                      ctxO.fill();
                    }
                    ctxO.globalAlpha = 1;
                  }
                  ctxO.restore();

                  // Orbiting spacecraft with ion-thruster plasma plume & periapsis delta-v flare
                  drawSpacecraftWithPlume(ctxO, shipX, shipY, shipAng, 0.45 + speedRatio * 0.2, burnLevel, isHC, reduced, tick);

                  // Dynamic numeric orbital parameter readouts (preserving exact existing telemetry)
                  ctxO.save();
                  ctxO.font = 'bold 10px ui-monospace, monospace';
                  ctxO.fillStyle = isHC ? '#ffffff' : '#cbd5e1';
                  ctxO.textAlign = 'left';
                  ctxO.fillText('r_p=' + P.perihelion.toFixed(2) + ' AU', 12, 157);
                  ctxO.fillStyle = isHC ? '#ffff00' : P.color;
                  ctxO.textAlign = 'center';
                  ctxO.fillText('e=' + P.ecc.toFixed(2) + ' \u00B7 drag ' + P.drag + '%', 190, 157);
                  ctxO.fillStyle = isHC ? '#ffffff' : '#cbd5e1';
                  ctxO.textAlign = 'right';
                  ctxO.fillText('r_a=' + P.aphelion.toFixed(2) + ' AU', 368, 157);
                  ctxO.restore();
                }

                cvEl._ohRedraw = renderFrame;
                renderFrame();
                if (typeof ResizeObserver === 'function') {
                  cvEl._ohRo = new ResizeObserver(function() {
                    if (!cvEl.isConnected) { try { cvEl._ohRo.disconnect(); } catch (_) {} cvEl._ohRo = null; return; }
                    syncOhDpr();
                    if (sePrefersReducedMotion()) renderFrame();
                  });
                  cvEl._ohRo.observe(cvEl.parentElement || cvEl);
                }
                var obs = new MutationObserver(function() {
                  if (!document.contains(cvEl)) {
                    cancelAnimationFrame(cvEl._ohAnim);
                    if (cvEl._ohRo) { try { cvEl._ohRo.disconnect(); } catch (_) {} cvEl._ohRo = null; }
                    obs.disconnect();
                  }
                });
                obs.observe(document.body, { childList: true, subtree: true });
              }
            }));
            if (!window.StemLab || !window.StemLab.StudyStage) return ohCanvas2d;
            var seSig = [iqOh.sma.toFixed(2), iqOh.ecc.toFixed(2), iqOh.drag, ohState, isContrast ? 1 : 0].join('|');
            var seCap = '3D Keplerian orbit (' + ohState + ') · periapsis ' + perihelion.toFixed(2) + ' AU, apoapsis ' + aphelion.toFixed(2) + ' AU, e = ' + iqOh.ecc.toFixed(2) + ' (drag to orbit).';
            var seLeg = [
              { color: isContrast ? '#ffff00' : '#fde047', label: t('stem.spaceexplorer.study_leg_star', 'Central body & drag shell') },
              { color: sm.color, label: t('stem.spaceexplorer.study_leg_orbit', 'Keplerian orbit path'), line: true },
              { color: isContrast ? '#ff4dff' : '#fb7185', label: t('stem.spaceexplorer.study_leg_peri', 'Periapsis (closest)') },
              { color: isContrast ? '#00ffff' : '#38bdf8', label: t('stem.spaceexplorer.study_leg_apo', 'Apoapsis (farthest)') }
            ];
            var seModel = { sig: seSig, hc: isContrast, sma: iqOh.sma, ecc: iqOh.ecc, drag: iqOh.drag, state: ohState, periTxt: perihelion.toFixed(2) + ' AU', apoTxt: aphelion.toFixed(2) + ' AU' };
            return h('div', { style: { width: '100%', minWidth: 0 } },
              h(window.StemLab.StudyStage, {
                React: React, t: t, name: 'spaceexplorer', compareColumns: 380,
                cfg: SE_STUDY_CFG, height: 'clamp(220px,29vw,310px)', contrast: isContrast,
                editorLabel: t('stem.spaceexplorer.study_2d', '2D orbit'),
                title: t('stem.spaceexplorer.study_views', 'Orbital mechanics views'),
                views: [
                  { label: t('stem.spaceexplorer.study_3d', '3D orbital plane'), description: seCap, caption: seCap, legend: seLeg, model: seModel },
                  { label: t('stem.spaceexplorer.study_compare', 'Compare'), paired: true, description: seCap, caption: seCap, legend: seLeg, model: seModel }
                ]
              }, ohCanvas2d)
            );
          })(),
          // One-click Orbit Presets
          h('div', { className: 'flex flex-wrap items-center gap-1.5', role: 'group', 'aria-label': t('stem.spaceexplorer.orbit_presets_group', 'Orbital presets') },
            h('span', { className: 'text-xs font-bold text-slate-200' }, t('stem.spaceexplorer.orbit_presets_label', 'Try an orbit:')),
            [
              { label: t('stem.spaceexplorer.preset_circular', 'Circular Stable'), sma: 3.0, ecc: 0.05, drag: 5 },
              { label: t('stem.spaceexplorer.preset_decay', 'Grazing Decay'), sma: 1.2, ecc: 0.35, drag: 75 },
              { label: t('stem.spaceexplorer.preset_escape', 'Comet Escape'), sma: 5.5, ecc: 0.90, drag: 5 },
              { label: t('stem.spaceexplorer.preset_crash', 'Deep Plunge'), sma: 1.0, ecc: 0.80, drag: 20 }
            ].map(function(op) {
              return h('button', {
                key: op.label, type: 'button',
                onClick: function() { setOh({ sma: op.sma, ecc: op.ecc, drag: op.drag }); },
                className: 'px-2.5 py-1 rounded-full text-xs font-bold border border-purple-400/60 bg-slate-800 text-purple-100 hover:bg-purple-900/60'
              }, op.label);
            })
          ),
          h('div', { className: 'grid grid-cols-1 sm:grid-cols-3 gap-3' },
            [{ k: 'sma', l: 'Semi-major axis (AU)', mn: 0.4, mx: 10, st: 0.1 },
             { k: 'ecc', l: 'Eccentricity', mn: 0, mx: 0.95, st: 0.01 },
             { k: 'drag', l: 'Atm. drag (%)', mn: 0, mx: 100, st: 1 }].map(function(s) {
              return h('div', { key: s.k },
                h('label', { htmlFor: 'oh-' + s.k, className: 'block text-[0.6875rem] font-bold text-slate-300' }, s.l + ': ', h('span', { className: 'font-mono text-purple-300' }, iqOh[s.k])),
                h('input', { id: 'oh-' + s.k, type: 'range', min: s.mn, max: s.mx, step: s.st, value: iqOh[s.k],
                  onChange: function(e) { var p = {}; p[s.k] = parseFloat(e.target.value); setOh(p); },
                  className: 'w-full', 'aria-label': s.l }));
            })
          ),
          h('div', { className: 'flex gap-2 items-center flex-wrap' },
            h('button', { type: 'button', onClick: function() { setOh({ log: (iqOh.log || []).concat([{ s: iqOh.sma, e: iqOh.ecc, d: iqOh.drag, st: ohState }]).slice(-8) }); }, className: 'px-2 py-1 rounded bg-slate-800 text-[0.6875rem] font-bold text-slate-200 border border-slate-600' }, t('stem.spaceexplorer.log', '📋 Log')),
            h('button', { type: 'button', onClick: function() { setOh({ sma: 2, ecc: 0.1, drag: 10, log: [], hypothesis: '', stuckRevealed: false, understood: false, explanation: '' }); }, className: 'px-2 py-1 rounded bg-transparent text-[0.6875rem] font-semibold text-slate-400 border border-slate-600' }, t('stem.spaceexplorer.reset', '↺ Reset'))
          ),
          h('textarea', { 'aria-label': t('stem.spaceexplorer.hypothesis_input', 'Orbit hypothesis'), value: iqOh.hypothesis || '', onChange: function(e) { var v = e.target.value; setOh({ hypothesis: v }); _seSetLiveField('ohHypothesis', v); }, onBlur: function(e) { _seSetLiveField('ohHypothesis', e.target.value || ''); }, placeholder: t('stem.spaceexplorer.hypothesis_what_combination_produces_e', 'Hypothesis: What combination produces escape?'),
            className: 'w-full text-[0.75rem] bg-slate-800 text-slate-100 border border-slate-500 rounded p-2 font-mono leading-snug', rows: 3 }),
          !iqOh.stuckRevealed && h('button', { type: 'button', onClick: function() { setOh({ stuckRevealed: true }); }, className: 'px-2 py-1 rounded bg-amber-700/30 text-[0.6875rem] font-bold text-amber-300 border border-amber-700' }, t('stem.spaceexplorer.stuck_show_open_prompts', '🤔 Stuck — show open prompts')),
          iqOh.stuckRevealed && h('div', { className: 'p-3 rounded bg-amber-900/20 border border-amber-700 text-[0.6875rem] text-slate-200 leading-relaxed' },
            h('ul', { className: 'list-disc pl-5 space-y-1' },
              h('li', null, t('stem.spaceexplorer.find_two_stable_orbits_with_very_diffe', 'Find two stable orbits with very different SMA.')),
              h('li', null, t('stem.spaceexplorer.why_does_increasing_eccentricity_at_hi', 'Why does increasing eccentricity at high SMA cause escape but not crash?')))),
          h('label', { className: 'flex items-center gap-2 text-[0.75rem] font-bold text-emerald-300 cursor-pointer' },
            h('input', { type: 'checkbox', checked: !!iqOh.understood, onChange: function(e) { setOh({ understood: e.target.checked }); }, className: 'w-4 h-4' }),
            t('stem.spaceexplorer.i_understand_explain_in_own_words', 'I understand — explain in own words')),
          iqOh.understood && h('textarea', { 'aria-label': t('stem.spaceexplorer.explain_how_sma_eccentricity_and_drag_aria', 'Explain how SMA, eccentricity, and drag jointly determine orbital fate'), value: iqOh.explanation || '', onChange: function(e) { var v = e.target.value; setOh({ explanation: v }); _seSetLiveField('ohExplanation', v); }, onBlur: function(e) { _seSetLiveField('ohExplanation', e.target.value || ''); }, placeholder: t('stem.spaceexplorer.explain_how_sma_eccentricity_and_drag_', 'Explain how SMA, eccentricity, and drag jointly determine orbital fate.'),
            className: 'w-full text-[0.75rem] bg-slate-800 text-slate-100 border border-emerald-600 rounded p-2 font-mono leading-snug mt-2', rows: 4 }),
          h('div', { className: 'text-[0.625rem] italic text-slate-500' }, t('stem.spaceexplorer.design_note_discrete_4_state_orbital_m', 'Design note: discrete 4-state orbital marker; no fuel-efficiency score; no reveal — by design.'))
        );
      }

      // Fallback
      return h('div', { className: 'se-shell text-center p-6 text-slate-300 text-xs', role: 'status' }, t('stem.spaceexplorer.loading_space_explorer', 'Loading Space Explorer...'));
    }
  });

  console.log('[StemLab Plugin] Loaded: stem_lab/stem_tool_spaceexplorer.js');
})();

} // end dedup guard
