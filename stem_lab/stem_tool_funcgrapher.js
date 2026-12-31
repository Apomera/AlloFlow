// ═══════════════════════════════════════════
// stem_tool_funcgrapher.js — Function Grapher Plugin
// Standalone plugin extracted from stem_tool_math.js
// ═══════════════════════════════════════════

// ═══ Defensive StemLab guard ═══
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
// ═══ End Guard ═══

(function() {
  'use strict';
  // ── Reduced motion CSS (WCAG 2.3.3) — shared across all STEAM Lab tools ──
  (function() {
    if (document.getElementById('allo-stem-motion-reduce-css')) return;
    var st = document.createElement('style');
    st.id = 'allo-stem-motion-reduce-css';
    st.textContent = '@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; } }';
    document.head.appendChild(st);
  })();

  // ── Windows High Contrast / forced-colors parity (WCAG 1.4.11 / 2.4.7) ──
  (function() {
    if (typeof document === 'undefined' || !document.head || document.getElementById('allo-funcgrapher-forced-colors-css')) return;
    var st = document.createElement('style');
    st.id = 'allo-funcgrapher-forced-colors-css';
    var scopes = ['[data-stem-tool-shell="funcGrapher"]', '[data-funcgrapher-command]', '[data-funcgrapher-graph]'];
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

  // ── Cinema-grade live-motion SVG keyframes (GPU-composited, zero-GC, contrast & reduced-motion safe) ──
  (function() {
    if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function') return;
    if (document.getElementById('allo-funcgrapher-motion-css')) return;
    var st = document.createElement('style');
    st.id = 'allo-funcgrapher-motion-css';
    st.textContent = [
      '@keyframes fgBeaconPulse{0%{opacity:.68;transform:scale(.76)}65%{opacity:.14;transform:scale(1.68)}100%{opacity:0;transform:scale(1.95)}}',
      '@keyframes fgCurveBloom{0%,100%{opacity:.18}50%{opacity:.34}}',
      '@keyframes fgAreaShimmer{0%,100%{opacity:.78}50%{opacity:1}}',
      '@keyframes fgAsymptoteDash{0%{stroke-dashoffset:0}100%{stroke-dashoffset:-20}}',
      '@keyframes fgReticleSpin{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}',
      '@keyframes fgTraceHalo{0%,100%{opacity:.36;transform:scale(.9)}50%{opacity:.14;transform:scale(1.42)}}',
      '.fg-beacon-pulse{transform-box:fill-box;transform-origin:center;animation:fgBeaconPulse 2.4s cubic-bezier(.22,.61,.36,1) infinite;pointer-events:none}',
      '.fg-curve-bloom{animation:fgCurveBloom 3.8s ease-in-out infinite;pointer-events:none}',
      '.fg-area-shimmer{animation:fgAreaShimmer 4.2s ease-in-out infinite;pointer-events:none}',
      '.fg-asymptote-flow{animation:fgAsymptoteDash 2.2s linear infinite;pointer-events:none}',
      '.fg-trace-reticle{transform-box:fill-box;transform-origin:center;animation:fgReticleSpin 9s linear infinite;pointer-events:none}',
      '.fg-trace-halo{transform-box:fill-box;transform-origin:center;animation:fgTraceHalo 2.6s ease-in-out infinite;pointer-events:none}',
      '.theme-contrast .fg-beacon-pulse,.theme-contrast .fg-curve-bloom,.theme-contrast .fg-area-shimmer,.theme-contrast .fg-asymptote-flow,.theme-contrast .fg-trace-reticle,.theme-contrast .fg-trace-halo{animation:none !important}',
      '.theme-contrast .fg-beacon-pulse,.theme-contrast .fg-trace-halo{display:none !important}',
      '.fg-reduce-motion .fg-beacon-pulse,.fg-reduce-motion .fg-curve-bloom,.fg-reduce-motion .fg-area-shimmer,.fg-reduce-motion .fg-asymptote-flow,.fg-reduce-motion .fg-trace-reticle,.fg-reduce-motion .fg-trace-halo{animation:none !important}',
      '@media (prefers-reduced-motion: reduce){.fg-beacon-pulse,.fg-curve-bloom,.fg-area-shimmer,.fg-asymptote-flow,.fg-trace-reticle,.fg-trace-halo{animation:none !important}.fg-beacon-pulse{opacity:.24}}'
    ].join('');
    document.head.appendChild(st);
  })();


  // ── Audio (auto-injected, SD-27 global-mute aware) ──
  function isFgGlobalMuted() {
    try { if (typeof window !== 'undefined' && typeof window.__alloIsGlobalMuted === 'function' && window.__alloIsGlobalMuted()) return true; } catch (e) {}
    return !!(typeof window !== 'undefined' && (window._alloGlobalMute || window.__alloGlobalMuted === true));
  }
  var _fgMountState = { seq: 0, mounted: true, hasMountedDom: false, node: null };
  function _fgRootRef(node) {
    if (node) {
      if (_fgMountState.node !== node || !_fgMountState.mounted) {
        _fgMountState.seq += 1;
      }
      _fgMountState.node = node;
      _fgMountState.hasMountedDom = true;
      _fgMountState.mounted = true;
    } else {
      _fgMountState.seq += 1;
      _fgMountState.mounted = false;
      _fgMountState.node = null;
    }
  }
  function _isFgMounted(reqSeq, reqNode) {
    if (reqNode && reqNode.isConnected === false) return false;
    if (typeof reqSeq === 'number' && _fgMountState.seq !== reqSeq) return false;
    if (!_fgMountState.hasMountedDom) return true;
    return !!_fgMountState.mounted;
  }
  var _funcgrAC = null;
  function getFuncgrAC() { if (isFgGlobalMuted()) return null; if (!_funcgrAC) { try { _funcgrAC = (window.StemLab && window.StemLab.audioContext ? window.StemLab.audioContext() : new (window.AudioContext || window.webkitAudioContext)()); } catch(e) {} } if (_funcgrAC && _funcgrAC.state === "suspended") { try { _funcgrAC.resume(); } catch(e) {} } return _funcgrAC; }
  function funcgrTone(f,d,tp,v) { if (isFgGlobalMuted()) return; var ac = getFuncgrAC(); if (!ac) return; try { var o = ac.createOscillator(); var g = ac.createGain(); o.type = tp||"sine"; o.frequency.value = f; g.gain.setValueAtTime(v||0.07, ac.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime+(d||0.1)); o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime+(d||0.1)); } catch(e) {} }
  function sfxFuncgrClick() { funcgrTone(600, 0.03, "sine", 0.04); }

  // WCAG 4.1.3: Status live region for dynamic content announcements
  (function() {
    if (document.getElementById('allo-live-funcgrapher')) return;
    var liveRegion = document.createElement('div');
    liveRegion.id = 'allo-live-funcgrapher';
    liveRegion.setAttribute('aria-live', 'polite');
    liveRegion.setAttribute('aria-atomic', 'true');
    liveRegion.setAttribute('role', 'status');
    liveRegion.className = 'sr-only';
    liveRegion.style.cssText = 'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);border:0';
    document.body.appendChild(liveRegion);
  })();

  // stem_graph_access.js is loaded first by the STEM dependency loader.
  var graphAccess = window.StemLab._graphAccess || window.__alloGraphAccess;



  function fgTruncatedIntegral(power, epsilon) {
    power=Number(power);epsilon=Number(epsilon);
    if([.5,1,2].indexOf(power)===-1||!Number.isFinite(epsilon)||epsilon<=0||epsilon>=1)return {ok:false};
    var area=power===1?-Math.log(epsilon):(1-Math.pow(epsilon,1-power))/(1-power);
    return {ok:true,power:power,epsilon:epsilon,area:area,formula:power===.5?'2(1 − √ε)':power===1?'−ln(ε)':'1/ε − 1',limit:power===.5?'2':'unbounded'};
  }
  window.__alloImproperIntegral={truncate:fgTruncatedIntegral};

  function fgSecantStudy(evaluate, derivative, x, firstStep) {
    if(!Number.isFinite(x)||!Number.isFinite(firstStep)||firstStep<=0)return {ok:false,error:'Use a finite base point and a positive finite starting step.'};
    function value(at){if(!Number.isFinite(at))return null;try{var y=evaluate(at);return typeof y==='number'&&Number.isFinite(y)?y:null;}catch(e){return null;}}
    function slope(a,b,distance){if(a===null||b===null||!Number.isFinite(distance)||distance<=0)return null;var answer=(b-a)/distance;return Number.isFinite(answer)?answer:null;}
    var base=value(x),rows=[];
    for(var i=0;i<4;i++){
      var step=firstStep*Math.pow(10,-i),leftX=x-step,rightX=x+step,left=value(leftX),right=value(rightX);
      rows.push({step:step,leftX:leftX,rightX:rightX,left:slope(left,base,x-leftX),right:slope(base,right,rightX-x),center:base===null||leftX===x||rightX===x?null:slope(left,right,rightX-leftX),collapsed:step===0||leftX===x||rightX===x});
    }
    return {ok:true,x:x,firstStep:firstStep,value:base,derivative:typeof derivative==='number'&&Number.isFinite(derivative)?derivative:null,rows:rows};
  }
  function fgSecantMarkdown(study, reflection, revealed) {
    if(!study||!study.ok)return '# Secant-to-tangent investigation\n\nNo completed calculation.';
    function number(value){return typeof value==='number'&&Number.isFinite(value)?String(value):'Unavailable';}
    var context=study.context||{},lines=['# Secant-to-tangent investigation',context.created||'','Function: '+(context.equation||'Not recorded.'),'Family: '+(context.type||'Not recorded.'),'Parameters: a='+number(context.a)+', b='+number(context.b)+', c='+number(context.c),'Base point x₀ = '+number(study.x)+'; f(x₀) = '+number(study.value),'Starting step: '+number(study.firstStep),'Prediction: '+(context.prediction||'Not recorded.'),'Slopes use the actual represented sample spacing. The centered estimate alone does not establish a derivative.'];
    study.rows.forEach(function(row){lines.push('h = '+number(row.step)+'; left sample x = '+number(row.leftX)+'; right sample x = '+number(row.rightX)+'; left slope = '+number(row.left)+'; right slope = '+number(row.right)+'; centered estimate = '+number(row.center)+(row.collapsed?'; sample positions coincide at machine precision.':''));});
    lines.push('Analytic derivative comparison: '+(revealed?(study.derivative===null?'No finite derivative value is available from the supported function model. Check the domain, one-sided behavior, and numerical range.':'f′(x₀) = '+number(study.derivative)):'Not revealed.'));
    lines.push('Reflection: '+(String(reflection||'').trim()||'Not recorded.'));
    lines.push('Finite numerical samples cannot prove a limit. Domain boundaries, corners, and roundoff need separate attention.');
    return lines.join('\n\n');
  }
  window.__alloSecantInvestigation={study:fgSecantStudy,markdown:fgSecantMarkdown};

  // ── Transformation Lab model: y = a·f(b(x − h)) + k on a parent f. It lives under its
  // own tf key: the grader reads {type, a, b, c}, so those keys keep their meaning. ──
  var FG_TF_LIMITS = { a: [-4, 4], b: [-4, 4], h: [-6, 6], k: [-6, 6] };
  var _fgRocDrag = null; // which rate-of-change point a pointer is dragging (never in toolData)
  var _fgPanDrag = null; // 2D SVG click-drag pan state (never in toolData)
  function _fgZooLog(x) { return x > 0 ? Math.log(x) : NaN; }
  var FG_TF_PARENT_IDS = ['x', 'x2', 'abs', 'sqrt', 'recip', 'exp2', 'sin'];
  function fgTfClamp(key, v) { return Math.max(FG_TF_LIMITS[key][0], Math.min(FG_TF_LIMITS[key][1], v)); }
  function fgTfParent(id, x) {
    if (id === 'x') return x;
    if (id === 'x2') return x * x;
    if (id === 'abs') return Math.abs(x);
    if (id === 'sqrt') return Math.sqrt(x);
    if (id === 'recip') return 1 / x;
    if (id === 'exp2') return Math.pow(2, x);
    if (id === 'sin') return Math.sin(x);
    return NaN;
  }
  // What one slider change does to the picture; a sign change and a size change can both apply.
  function fgTfEffects(key, from, to) {
    if (typeof from !== 'number' || typeof to !== 'number' || from === to) return ['none'];
    if (key === 'h') return [to > from ? 'right' : 'left'];
    if (key === 'k') return [to > from ? 'up' : 'down'];
    if (to === 0) return ['flatten'];
    if (from === 0) return ['unflatten'];
    var out = [];
    if ((from < 0) !== (to < 0)) out.push(key === 'a' ? 'flip_x' : 'flip_y');
    if (Math.abs(to) > Math.abs(from)) out.push(key === 'a' ? 'stretch_v' : 'compress_h');
    if (Math.abs(to) < Math.abs(from)) out.push(key === 'a' ? 'compress_v' : 'stretch_h');
    return out;
  }
  function fgTfNormalize(raw) {
    var src = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    function val(k, fb) { var v = src[k]; return typeof v === 'number' && isFinite(v) ? fgTfClamp(k, v) : fb; }
    var out = { parent: FG_TF_PARENT_IDS.indexOf(src.parent) >= 0 ? src.parent : 'x2', a: val('a', 1), b: val('b', 1), h: val('h', 0), k: val('k', 0), predictOn: src.predictOn !== false, pending: null, last: null };
    var p = src.pending, l = src.last;
    if (p && typeof p === 'object' && FG_TF_LIMITS.hasOwnProperty(p.key) && typeof p.to === 'number' && isFinite(p.to)) out.pending = { key: p.key, to: fgTfClamp(p.key, p.to) };
    if (l && typeof l === 'object' && FG_TF_LIMITS.hasOwnProperty(l.key) && typeof l.from === 'number' && isFinite(l.from) && typeof l.to === 'number' && isFinite(l.to)) out.last = { key: l.key, from: l.from, to: l.to, pred: typeof l.pred === 'string' ? l.pred : '' };
    return out;
  }
  function fgTfNum(v) { var r = Math.round(v * 100) / 100; if (r === 0) r = 0; return r < 0 ? '−' + String(-r) : String(r); }
  function fgTfEquation(tf) {
    var inner = tf.h === 0 ? 'x' : 'x ' + (tf.h > 0 ? '− ' : '+ ') + fgTfNum(Math.abs(tf.h));
    var arg = tf.b === 1 ? inner : (tf.b === -1 ? '−' : fgTfNum(tf.b)) + (inner === 'x' ? 'x' : '(' + inner + ')');
    var simple = arg === 'x', term;
    if (tf.parent === 'recip') term = (tf.a === 1 ? '1' : tf.a === -1 ? '−1' : fgTfNum(tf.a)) + '/' + (simple ? 'x' : '(' + arg + ')');
    else {
      if (tf.parent === 'x') term = simple || tf.a === 1 ? arg : '(' + arg + ')';
      else if (tf.parent === 'x2') term = simple ? 'x²' : '(' + arg + ')²';
      else if (tf.parent === 'abs') term = '|' + arg + '|';
      else if (tf.parent === 'sqrt') term = '√(' + arg + ')';
      else if (tf.parent === 'exp2') term = simple ? '2^x' : '2^(' + arg + ')';
      else term = 'sin(' + arg + ')';
      term = (tf.a === 1 ? '' : tf.a === -1 ? '−' : fgTfNum(tf.a) + '·') + term;
    }
    return 'y = ' + term + (tf.k === 0 ? '' : (tf.k > 0 ? ' + ' : ' − ') + fgTfNum(Math.abs(tf.k)));
  }
  // Does a transformed graph match a target? Compared at probe points across the lab's window, so
  // two settings that draw the same graph (b = −1 on |x|) both count.
  var FG_TF_PROBES = [-7.3, -5.1, -3.7, -2.2, -0.9, 0.4, 1.3, 2.6, 3.9, 5.2, 6.8];
  function fgTfImage(tf, x) { return tf.a * fgTfParent(tf.parent, tf.b * (x - tf.h)) + tf.k; }
  function fgTfSameGraph(p, q) {
    var used = 0;
    for (var i = 0; i < FG_TF_PROBES.length; i++) {
      var u = fgTfImage(p, FG_TF_PROBES[i]), v = fgTfImage(q, FG_TF_PROBES[i]), fu = isFinite(u), fv = isFinite(v);
      if (fu !== fv) return false;
      if (!fu) continue;
      if (Math.abs(u - v) > 1e-9 * Math.max(1, Math.abs(v))) return false;
      used++;
    }
    return used >= 3;
  }
  var FG_TF_TARGETS = [{ parent: 'x2', a: 1, b: 1, h: 2, k: -1 }, { parent: 'abs', a: -1, b: 1, h: -3, k: 2 }, { parent: 'sqrt', a: 2, b: 1, h: 1, k: -2 }, { parent: 'exp2', a: 1, b: 1, h: 0, k: -3 }, { parent: 'sin', a: 2, b: 2, h: 0, k: 1 }];
  // Teacher-assigned targets are saved state: keep only well-formed ones.
  function fgTfTargetList(raw) {
    var out = [];
    (Array.isArray(raw) ? raw : []).forEach(function(t) {
      if (!t || typeof t !== 'object' || FG_TF_PARENT_IDS.indexOf(t.parent) < 0) return;
      var n = fgTfNormalize(t), key = fgTfEquation(n);
      if (!out.some(function(o) { return o.key === key; })) out.push({ parent: n.parent, a: n.a, b: n.b, h: n.h, k: n.k, key: key });
    });
    return out.slice(0, 12);
  }
  window.__alloTransformLab = { normalize: fgTfNormalize, effects: fgTfEffects, parent: fgTfParent, equation: fgTfEquation, sameGraph: fgTfSameGraph, targets: FG_TF_TARGETS, targetList: fgTfTargetList };

  // ── Pure Deterministic Engine (zero React/DOM, exposed as _engine & window.FuncGrapherPure) ──
  var FUNCGRAPHER_ENGINE = (function() {
    var FAMILIES = ['linear', 'quadratic', 'cubic', 'trig', 'exponential', 'absolute', 'sqrt', 'log', 'rational'];
    var READING_LEVELS = ['plain', 'grade5', 'hs'];
    var FAMILY_LABELS = {
      linear: 'Linear (y = ax + b)',
      quadratic: 'Quadratic (y = ax\u00B2 + bx + c)',
      cubic: 'Cubic (y = ax\u00B3 + bx + c)',
      trig: 'Trigonometric (y = a\u00B7sin(bx + c))',
      exponential: 'Exponential (y = a\u00B7e\u1D47\u02E3 + c)',
      absolute: 'Absolute Value (y = a|x + b| + c)',
      sqrt: 'Square Root (y = a\u221A(x + b) + c)',
      log: 'Logarithm (y = a\u00B7ln(x + b) + c)',
      rational: 'Rational (y = a/(x + b) + c)'
    };
    var MATCH_ITEM_META = {
      lin_grow: { fam: 'linear', eq: 'y = 3x + 2', a: 3, b: 2, c: 0, rate: 3, y0: 2 },
      lin_slow: { fam: 'linear', eq: 'y = 2x + 3', a: 2, b: 3, c: 0, rate: 2, y0: 3 },
      lin_add2: { fam: 'linear', eq: 'y = 2x + 2', a: 2, b: 2, c: 0, rate: 2, y0: 2 },
      lin_down: { fam: 'linear', eq: 'y = \u22122x + 8', a: -2, b: 8, c: 0, rate: -2, y0: 8 },
      exp_double: { fam: 'exponential', eq: 'y = 2 \u00B7 2^x', a: 2, b: Math.LN2, c: 0, ratio: 2, y0: 2 },
      exp_half: { fam: 'exponential', eq: 'y = 16 \u00B7 (1/2)^x', a: 16, b: -Math.LN2, c: 0, ratio: 0.5, y0: 16 },
      quad_area: { fam: 'quadratic', eq: 'y = x\u00B2', a: 1, b: 0, c: 0, y0: 0 },
      abs_door: { fam: 'absolute', eq: 'y = |x \u2212 2|', a: 1, b: -2, c: 0, vertexX: 2, y0: 2 },
      sqrt_side: { fam: 'sqrt', eq: 'y = \u221Ax', a: 1, b: 0, c: 0, y0: 0 },
      rat_share: { fam: 'rational', eq: 'y = 12/x', a: 12, b: 0, c: 0, y0: null }
    };

    function fin(v) { return typeof v === 'number' && isFinite(v); }
    function numOr(v, fb) { return fin(v) ? v : fb; }
    function cleanNum(v) {
      if (!fin(v)) return 0;
      var r = Math.round(v * 100) / 100;
      return r === 0 ? 0 : r;
    }
    function fmtNum(v) {
      if (!fin(v)) return 'undefined';
      var r = cleanNum(v);
      return r < 0 ? '\u2212' + String(-r) : String(r);
    }
    function normType(type) {
      return FAMILIES.indexOf(type) >= 0 ? type : 'linear';
    }
    function normLevel(level) {
      if (level === 'plain' || level === 'hs' || level === 'grade5') return level;
      var s = String(level || '').toLowerCase();
      if (s === 'k-2' || s === 'simple' || s === 'easy') return 'plain';
      if (s === '9-12' || s === 'high_school' || s === 'highschool' || s === 'advanced') return 'hs';
      return 'grade5';
    }

    function evaluate(type, a, b, c, x) {
      var tp = normType(type), A = numOr(a, 1), B = numOr(b, 0), C = numOr(c, 0);
      if (!fin(x)) return NaN;
      if (tp === 'linear') return A * x + B;
      if (tp === 'quadratic') return A * x * x + B * x + C;
      if (tp === 'trig') return A * Math.sin(B * x + C);
      if (tp === 'cubic') return A * x * x * x + B * x + C;
      if (tp === 'exponential') return A * Math.exp(B * x) + C;
      if (tp === 'absolute') return A * Math.abs(x + B) + C;
      if (tp === 'sqrt') return A * Math.sqrt(x + B) + C;
      if (tp === 'log') return A * Math.log(x + B) + C;
      if (tp === 'rational') return A / (x + B) + C;
      return A * x + B;
    }

    function derivative(type, a, b, c, x) {
      var tp = normType(type), A = numOr(a, 1), B = numOr(b, 0), C = numOr(c, 0);
      if (!fin(evaluate(tp, A, B, C, x))) return NaN;
      if (tp === 'quadratic') return 2 * A * x + B;
      if (tp === 'cubic') return 3 * A * x * x + B;
      if (tp === 'trig') return A * B * Math.cos(B * x + C);
      if (tp === 'exponential') return A * B * Math.exp(B * x);
      if (tp === 'absolute') return (x + B === 0) ? (A === 0 ? 0 : NaN) : A * Math.sign(x + B);
      if (tp === 'sqrt') return (x + B > 0) ? A / (2 * Math.sqrt(x + B)) : NaN;
      if (tp === 'log') return A / (x + B);
      if (tp === 'rational') return -A / ((x + B) * (x + B));
      return A;
    }

    function fmtCoeff(val, varPart, isFirst) {
      if (val === 0) return '';
      var s = '';
      if (isFirst) {
        if (val === -1 && varPart) s = '-';
        else if (val === 1 && varPart) s = '';
        else s = '' + val;
      } else {
        if (val < 0) s = (val === -1 && varPart) ? ' - ' : ' - ' + Math.abs(val);
        else s = (val === 1 && varPart) ? ' + ' : ' + ' + val;
      }
      return s + varPart;
    }
    function fmtConst(val, isFirst) {
      if (val === 0) return '';
      if (isFirst) return '' + val;
      return val < 0 ? ' - ' + Math.abs(val) : ' + ' + val;
    }

    function formatEquation(type, a, b, c) {
      var tp = normType(type), A = numOr(a, 1), B = numOr(b, 0), C = numOr(c, 0);
      var eq = 'f(x) = ';
      if (tp === 'linear') return eq + ((fmtCoeff(A, 'x', true) + fmtConst(B, A === 0)) || '0');
      if (tp === 'quadratic') return eq + ((fmtCoeff(A, 'x\u00B2', true) + fmtCoeff(B, 'x', A === 0) + fmtConst(C, A === 0 && B === 0)) || '0');
      if (tp === 'cubic') return eq + ((fmtCoeff(A, 'x\u00B3', true) + fmtCoeff(B, 'x', A === 0) + fmtConst(C, A === 0 && B === 0)) || '0');
      if (tp === 'trig') {
        var amp = A === 1 ? '' : A === -1 ? '-' : '' + A;
        var freq = B === 1 ? 'x' : B === -1 ? '-x' : B + 'x';
        var phase = C === 0 ? '' : C > 0 ? ' + ' + C : ' - ' + Math.abs(C);
        return eq + amp + 'sin(' + freq + phase + ')';
      }
      var amp2 = A === 1 ? '' : A === -1 ? '-' : '' + A;
      var inner = B === 0 ? 'x' : B > 0 ? 'x + ' + B : 'x - ' + Math.abs(B);
      if (tp === 'exponential') return eq + amp2 + 'e^(' + (B === 1 ? 'x' : B === -1 ? '-x' : B + 'x') + ')' + fmtConst(C, false);
      if (tp === 'absolute') return eq + amp2 + '|' + inner + '|' + fmtConst(C, false);
      if (tp === 'sqrt') return eq + amp2 + '\u221A(' + inner + ')' + fmtConst(C, false);
      if (tp === 'log') return eq + amp2 + 'ln(' + inner + ')' + fmtConst(C, false);
      return eq + (A === -1 ? '-1' : '' + A) + '/(' + inner + ')' + fmtConst(C, false);
    }

    function analyzeFunction(type, a, b, c) {
      var tp = normType(type), A = numOr(a, 1), B = numOr(b, 0), C = numOr(c, 0);
      var eq = formatEquation(tp, A, B, C);
      var y0Raw = evaluate(tp, A, B, C, 0);
      var yInt = { x: 0, y: fin(y0Raw) ? cleanNum(y0Raw) : null, defined: fin(y0Raw) };
      var out = {
        type: tp, a: A, b: B, c: C, equation: eq,
        isDegenerate: false,
        shape: 'line',
        direction: 'increasing',
        yIntercept: yInt,
        xIntercepts: [],
        xInterceptNote: '',
        vertex: null,
        domain: '(-\u221E, \u221E)',
        range: '(-\u221E, \u221E)',
        asymptotes: { vertical: null, horizontal: null },
        endBehavior: { left: '', right: '' },
        period: null,
        phaseShift: null,
        amplitude: null,
        parameterRoles: { a: '', b: '', c: '' },
        realWorldModel: ''
      };

      if (tp === 'linear') {
        out.isDegenerate = (A === 0);
        out.shape = A === 0 ? 'constant' : 'line';
        out.direction = A > 0 ? 'increasing' : A < 0 ? 'decreasing' : 'constant';
        if (A !== 0) out.xIntercepts = [cleanNum(-B / A)];
        else out.xInterceptNote = B === 0 ? 'every x (lies on the x-axis)' : 'none (parallel to the x-axis)';
        out.range = A === 0 ? '{' + fmtNum(B) + '}' : '(-\u221E, \u221E)';
        out.endBehavior = A > 0
          ? { left: 'y \u2192 \u2212\u221E', right: 'y \u2192 +\u221E' }
          : A < 0 ? { left: 'y \u2192 +\u221E', right: 'y \u2192 \u2212\u221E' }
          : { left: 'y stays at ' + fmtNum(B), right: 'y stays at ' + fmtNum(B) };
        out.parameterRoles = {
          a: 'a = ' + fmtNum(A) + ' is the slope (rise per 1 unit right); making a larger makes the line steeper and negating a flips uphill to downhill.',
          b: 'b = ' + fmtNum(B) + ' is the y-intercept where the line crosses x = 0; changing b slides the line vertically without changing its tilt.',
          c: 'c is not used in linear mode (y = ax + b).'
        };
        out.realWorldModel = A > 0
          ? 'Saving $' + fmtNum(A) + ' each week starting from $' + fmtNum(B) + ' (constant rate of growth).'
          : A < 0 ? 'A tank or candle starting at ' + fmtNum(B) + ' units and dropping by ' + fmtNum(Math.abs(A)) + ' each hour.'
          : 'A flat subscription fee of ' + fmtNum(B) + ' that stays the same regardless of x.';
        return out;
      }

      if (tp === 'quadratic') {
        if (A === 0) {
          var lin = analyzeFunction('linear', B, C, 0);
          lin.type = 'quadratic'; lin.a = A; lin.b = B; lin.c = C; lin.equation = eq; lin.isDegenerate = true;
          lin.parameterRoles.a = 'a = 0 collapses the x\u00B2 term into a straight line; move a away from 0 to restore a parabola.';
          return lin;
        }
        var vx = cleanNum(-B / (2 * A)), vy = cleanNum(evaluate('quadratic', A, B, C, vx));
        out.shape = 'parabola';
        out.direction = A > 0 ? 'opens-up' : 'opens-down';
        out.vertex = { x: vx, y: vy, kind: A > 0 ? 'min' : 'max' };
        out.range = A > 0 ? '[' + fmtNum(vy) + ', \u221E)' : '(-\u221E, ' + fmtNum(vy) + ']';
        var disc = B * B - 4 * A * C;
        if (disc > 1e-10) {
          var sq = Math.sqrt(disc);
          var r1 = cleanNum((-B - sq) / (2 * A)), r2 = cleanNum((-B + sq) / (2 * A));
          out.xIntercepts = r1 <= r2 ? [r1, r2] : [r2, r1];
        } else if (Math.abs(disc) <= 1e-10) {
          out.xIntercepts = [vx];
        } else {
          out.xInterceptNote = 'none (discriminant b\u00B2 \u2212 4ac < 0, so the vertex does not reach the x-axis)';
        }
        out.endBehavior = A > 0
          ? { left: 'y \u2192 +\u221E', right: 'y \u2192 +\u221E' }
          : { left: 'y \u2192 \u2212\u221E', right: 'y \u2192 \u2212\u221E' };
        out.parameterRoles = {
          a: 'a = ' + fmtNum(A) + ' sets opening direction (' + (A > 0 ? 'upward U' : 'downward arch') + ') and width (larger |a| makes the parabola narrower).',
          b: 'b = ' + fmtNum(B) + ' tilts the slope at x = 0 and shifts the vertex sideways to x = \u2212b/(2a) = ' + fmtNum(vx) + '.',
          c: 'c = ' + fmtNum(C) + ' is the y-intercept (0, ' + fmtNum(C) + '); changing c shifts the whole parabola up or down.'
        };
        out.realWorldModel = A < 0
          ? 'The arc of a thrown basketball or fountain jet rising to a peak at (' + fmtNum(vx) + ', ' + fmtNum(vy) + ') before falling back down.'
          : 'A suspension bridge cable or satellite dish curving upward symmetrically from its lowest point (' + fmtNum(vx) + ', ' + fmtNum(vy) + ').';
        return out;
      }

      if (tp === 'cubic') {
        if (A === 0) {
          var linC = analyzeFunction('linear', B, C, 0);
          linC.type = 'cubic'; linC.a = A; linC.b = B; linC.c = C; linC.equation = eq; linC.isDegenerate = true;
          linC.parameterRoles.a = 'a = 0 removes the x\u00B3 term, turning the curve into a straight line.';
          return linC;
        }
        out.shape = 's-curve';
        out.direction = A > 0 ? 'increasing' : 'decreasing';
        out.vertex = { x: 0, y: cleanNum(C), kind: 'inflection' };
        out.xInterceptNote = 'at least one real root (opposite-direction ends must cross the x-axis)';
        out.endBehavior = A > 0
          ? { left: 'y \u2192 \u2212\u221E', right: 'y \u2192 +\u221E' }
          : { left: 'y \u2192 +\u221E', right: 'y \u2192 \u2212\u221E' };
        var hasTurns = (B / A) < 0;
        var turnX = hasTurns ? cleanNum(Math.sqrt(-B / (3 * A))) : null;
        out.parameterRoles = {
          a: 'a = ' + fmtNum(A) + ' controls end behavior (' + (A > 0 ? 'low-left to high-right' : 'high-left to low-right') + ') and steepness.',
          b: 'b = ' + fmtNum(B) + (hasTurns ? ' opposes the sign of a, creating a local peak and valley at x = \u00B1' + fmtNum(turnX) + '.' : ' has the same sign as a (or 0), so the curve climbs/falls monotonically with an inflection bend at (0, ' + fmtNum(C) + ').'),
          c: 'c = ' + fmtNum(C) + ' sets the y-intercept and slides the S-curve vertically.'
        };
        out.realWorldModel = 'Volume scaling with side length (V = s\u00B3) or a rollercoaster track with one smooth rise, dip, and climb.';
        return out;
      }

      if (tp === 'trig') {
        if (A === 0 || B === 0) {
          out.isDegenerate = true;
          out.shape = 'constant';
          out.direction = 'constant';
          var flatY = cleanNum(A * Math.sin(C));
          out.range = '{' + fmtNum(flatY) + '}';
          out.endBehavior = { left: 'constant y = ' + fmtNum(flatY), right: 'constant y = ' + fmtNum(flatY) };
          out.parameterRoles = {
            a: 'a = ' + fmtNum(A) + ' is the amplitude; when a = 0 the wave flattens to y = 0.',
            b: 'b = ' + fmtNum(B) + ' is the angular frequency; when b = 0 the input never changes so y stays constant.',
            c: 'c = ' + fmtNum(C) + ' sets the constant phase angle sin(c) when b = 0.'
          };
          out.realWorldModel = 'A still water surface or silenced string with zero oscillation.';
          return out;
        }
        var amp = Math.abs(A), per = cleanNum((2 * Math.PI) / Math.abs(B)), pShift = cleanNum(-C / B);
        out.shape = 'wave';
        out.direction = 'oscillating';
        out.amplitude = cleanNum(amp);
        out.period = per;
        out.phaseShift = pShift;
        out.range = '[' + fmtNum(-amp) + ', ' + fmtNum(amp) + ']';
        out.xInterceptNote = 'repeats every half-period (' + fmtNum(per / 2) + ' units)';
        out.endBehavior = { left: 'oscillates between ' + fmtNum(-amp) + ' and ' + fmtNum(amp), right: 'oscillates between ' + fmtNum(-amp) + ' and ' + fmtNum(amp) };
        out.parameterRoles = {
          a: 'a = ' + fmtNum(A) + ' sets amplitude |a| = ' + fmtNum(amp) + ' (wave height from midline)' + (A < 0 ? ' and flips the wave upside down.' : '.'),
          b: 'b = ' + fmtNum(B) + ' sets frequency, giving period 2\u03C0/|b| \u2248 ' + fmtNum(per) + ' (larger |b| squeezes more cycles horizontally).',
          c: 'c = ' + fmtNum(C) + ' shifts the wave horizontally by \u2212c/b = ' + fmtNum(pShift) + ' (' + (pShift > 0 ? 'right ' + fmtNum(pShift) : pShift < 0 ? 'left ' + fmtNum(Math.abs(pShift)) : 'no horizontal shift') + ') \u2014 it is a phase shift, NOT a vertical shift.'
        };
        out.realWorldModel = 'Ocean tides, a Ferris wheel rider\u2019s height, or a pure musical tone oscillating smoothly between ' + fmtNum(-amp) + ' and ' + fmtNum(amp) + '.';
        return out;
      }

      if (tp === 'exponential') {
        if (A === 0 || B === 0) {
          out.isDegenerate = true;
          out.shape = 'constant';
          out.direction = 'constant';
          var flatE = cleanNum(A + C);
          out.range = '{' + fmtNum(flatE) + '}';
          out.endBehavior = { left: 'constant y = ' + fmtNum(flatE), right: 'constant y = ' + fmtNum(flatE) };
          out.parameterRoles = {
            a: 'a = ' + fmtNum(A) + ' scales the exponential curve; a = 0 collapses it to the horizontal line y = ' + fmtNum(C) + '.',
            b: 'b = ' + fmtNum(B) + ' sets growth/decay rate; b = 0 makes e^(0) = 1 everywhere.',
            c: 'c = ' + fmtNum(C) + ' shifts the curve vertically.'
          };
          out.realWorldModel = 'A population or balance with zero percent growth rate staying flat at ' + fmtNum(flatE) + '.';
          return out;
        }
        var growing = (A * B) > 0;
        out.shape = B > 0 ? 'exponential-growth' : 'exponential-decay';
        out.direction = growing ? 'increasing' : 'decreasing';
        out.asymptotes.horizontal = cleanNum(C);
        out.range = A > 0 ? '(' + fmtNum(C) + ', \u221E)' : '(-\u221E, ' + fmtNum(C) + ')';
        if ((-C / A) > 0) out.xIntercepts = [cleanNum(Math.log(-C / A) / B)];
        else out.xInterceptNote = 'none (the curve stays strictly on one side of y = ' + fmtNum(C) + ')';
        out.endBehavior = B > 0
          ? { left: 'approaches horizontal asymptote y = ' + fmtNum(C), right: A > 0 ? 'explodes toward +\u221E' : 'drops toward \u2212\u221E' }
          : { left: A > 0 ? 'explodes toward +\u221E' : 'drops toward \u2212\u221E', right: 'approaches horizontal asymptote y = ' + fmtNum(C) };
        out.parameterRoles = {
          a: 'a = ' + fmtNum(A) + ' sets distance from the asymptote at x = 0 (y-intercept is a + c = ' + fmtNum(A + C) + ') and flips the curve across y = c if negative.',
          b: 'b = ' + fmtNum(B) + ' is the continuous ' + (B > 0 ? 'growth' : 'decay') + ' rate; each +1 step in x multiplies distance from y = c by e^b \u2248 ' + fmtNum(Math.exp(B)) + '.',
          c: 'c = ' + fmtNum(C) + ' sets the horizontal asymptote y = ' + fmtNum(C) + ' that the flat tail approaches without ever crossing.'
        };
        out.realWorldModel = B > 0
          ? 'Compound interest or bacteria multiplying by a constant factor (\u00D7' + fmtNum(Math.exp(B)) + ' per unit of x) every step.'
          : 'A hot mug of cocoa cooling toward room temperature y = ' + fmtNum(C) + ' or radioactive half-life decay.';
        return out;
      }

      if (tp === 'absolute') {
        if (A === 0) {
          out.isDegenerate = true; out.shape = 'constant'; out.direction = 'constant';
          out.range = '{' + fmtNum(C) + '}';
          out.endBehavior = { left: 'y = ' + fmtNum(C), right: 'y = ' + fmtNum(C) };
          out.parameterRoles = { a: 'a = 0 flattens the V into y = ' + fmtNum(C) + '.', b: 'b shifts the corner horizontally when a \u2260 0.', c: 'c = ' + fmtNum(C) + ' shifts vertically.' };
          out.realWorldModel = 'Constant output ' + fmtNum(C) + '.';
          return out;
        }
        var ax = cleanNum(-B), ay = cleanNum(C);
        out.shape = 'v-corner';
        out.direction = A > 0 ? 'opens-up' : 'opens-down';
        out.vertex = { x: ax, y: ay, kind: A > 0 ? 'min' : 'max' };
        out.range = A > 0 ? '[' + fmtNum(ay) + ', \u221E)' : '(-\u221E, ' + fmtNum(ay) + ']';
        var rhs = -C / A;
        if (rhs > 0) out.xIntercepts = [cleanNum(-B - rhs), cleanNum(-B + rhs)];
        else if (rhs === 0) out.xIntercepts = [ax];
        else out.xInterceptNote = 'none (the V corner stays away from the x-axis)';
        out.endBehavior = A > 0 ? { left: 'y \u2192 +\u221E', right: 'y \u2192 +\u221E' } : { left: 'y \u2192 \u2212\u221E', right: 'y \u2192 \u2212\u221E' };
        out.parameterRoles = {
          a: 'a = ' + fmtNum(A) + ' sets the slope of the two straight arms (\u00B1' + fmtNum(Math.abs(A)) + ') and whether the V opens ' + (A > 0 ? 'up.' : 'down.'),
          b: 'b = ' + fmtNum(B) + ' moves the sharp corner to x = \u2212b = ' + fmtNum(ax) + ' (notice the sign flips inside |x + b|!).',
          c: 'c = ' + fmtNum(C) + ' moves the V corner up or down to y = ' + fmtNum(ay) + '.'
        };
        out.realWorldModel = 'Walking distance from a landmark at position x = ' + fmtNum(ax) + ' (distance increases linearly on both sides, with a sharp V corner at the landmark).';
        return out;
      }

      if (tp === 'sqrt') {
        var sx0 = cleanNum(-B);
        out.shape = A === 0 ? 'constant' : 'half-parabola';
        out.isDegenerate = (A === 0);
        out.direction = A > 0 ? 'increasing' : A < 0 ? 'decreasing' : 'constant';
        out.domain = '[' + fmtNum(sx0) + ', \u221E)';
        out.range = A === 0 ? '{' + fmtNum(C) + '}' : A > 0 ? '[' + fmtNum(C) + ', \u221E)' : '(-\u221E, ' + fmtNum(C) + ']';
        out.vertex = { x: sx0, y: cleanNum(C), kind: 'endpoint' };
        if (A !== 0 && (-C / A) >= 0) out.xIntercepts = [cleanNum((-C / A) * (-C / A) - B)];
        else out.xInterceptNote = 'none (starts at y = ' + fmtNum(C) + ' and moves away from the x-axis)';
        out.endBehavior = { left: 'undefined left of x = ' + fmtNum(sx0) + ' (excluded domain: x + b < 0)', right: A > 0 ? 'grows slowly toward +\u221E' : A < 0 ? 'drops slowly toward \u2212\u221E' : 'constant y = ' + fmtNum(C) };
        out.parameterRoles = {
          a: 'a = ' + fmtNum(A) + ' stretches the curve vertically' + (A < 0 ? ' and flips it downward.' : '.'),
          b: 'b = ' + fmtNum(B) + ' sets the domain starting edge x \u2265 \u2212b = ' + fmtNum(sx0) + ' because square roots require x + b \u2265 0.',
          c: 'c = ' + fmtNum(C) + ' moves the starting endpoint vertically to (' + fmtNum(sx0) + ', ' + fmtNum(C) + ').'
        };
        out.realWorldModel = 'The time for a dropped ball to fall x meters or a pendulum\u2019s swing period versus its length (starts at x = ' + fmtNum(sx0) + ' and rises with diminishing slope).';
        return out;
      }

      if (tp === 'log') {
        var lx0 = cleanNum(-B);
        out.shape = A === 0 ? 'constant' : 'logarithm';
        out.isDegenerate = (A === 0);
        out.direction = A > 0 ? 'increasing' : A < 0 ? 'decreasing' : 'constant';
        out.domain = '(' + fmtNum(lx0) + ', \u221E)';
        out.range = A === 0 ? '{' + fmtNum(C) + '}' : '(-\u221E, \u221E)';
        out.asymptotes.vertical = lx0;
        if (A !== 0) out.xIntercepts = [cleanNum(Math.exp(-C / A) - B)];
        out.endBehavior = {
          left: 'undefined for x \u2264 ' + fmtNum(lx0) + '; approaches vertical asymptote x = ' + fmtNum(lx0) + ' (y \u2192 ' + (A > 0 ? '\u2212\u221E' : '+\u221E') + ')',
          right: A > 0 ? 'rises slowly forever toward +\u221E (no ceiling!)' : A < 0 ? 'falls slowly forever toward \u2212\u221E' : 'constant y = ' + fmtNum(C)
        };
        out.parameterRoles = {
          a: 'a = ' + fmtNum(A) + ' scales the vertical climb' + (A < 0 ? ' and reflects it downward.' : '.'),
          b: 'b = ' + fmtNum(B) + ' places the vertical asymptote wall at x = \u2212b = ' + fmtNum(lx0) + ' (ln requires x + b > 0).',
          c: 'c = ' + fmtNum(C) + ' shifts the whole curve vertically by ' + fmtNum(C) + ' units.'
        };
        out.realWorldModel = 'Sound loudness in decibels, earthquake Richter magnitude, or pH acidity \u2014 where multiplying intensity by 10 adds a fixed step in y.';
        return out;
      }

      // rational: a/(x + b) + c
      var pole = cleanNum(-B);
      out.shape = A === 0 ? 'constant' : 'hyperbola';
      out.isDegenerate = (A === 0);
      out.direction = A === 0 ? 'constant' : 'hyperbolic';
      out.domain = 'x \u2260 ' + fmtNum(pole);
      out.range = A === 0 ? '{' + fmtNum(C) + '}' : 'y \u2260 ' + fmtNum(C);
      out.asymptotes.vertical = pole;
      out.asymptotes.horizontal = cleanNum(C);
      if (A !== 0 && C !== 0) out.xIntercepts = [cleanNum(-A / C - B)];
      else out.xInterceptNote = C === 0 ? 'none (horizontal asymptote sits on the x-axis y = 0)' : 'none';
      out.endBehavior = {
        left: 'levels off toward horizontal asymptote y = ' + fmtNum(C) + '; splits at vertical asymptote x = ' + fmtNum(pole),
        right: 'levels off toward horizontal asymptote y = ' + fmtNum(C) + ' as x \u2192 +\u221E'
      };
      out.parameterRoles = {
        a: 'a = ' + fmtNum(A) + ' bends the two branches farther from the asymptote cross (' + fmtNum(pole) + ', ' + fmtNum(C) + ') and swaps their quadrants if negative.',
        b: 'b = ' + fmtNum(B) + ' places the vertical asymptote at x = \u2212b = ' + fmtNum(pole) + ' where the denominator x + b becomes 0 (excluded from domain!).',
        c: 'c = ' + fmtNum(C) + ' sets the horizontal asymptote y = ' + fmtNum(C) + ' that both far ends approach.'
      };
      out.realWorldModel = 'Splitting a fixed cost or trip distance among x people or speed (twice the speed cuts travel time in half, with a vertical wall at x = ' + fmtNum(pole) + ').';
      return out;
    }

    function buildOfflineFuncCoach(type, a, b, c, eqStr, level, quiz) {
      var lvl = normLevel(level);
      var tp = normType(type), A = numOr(a, 1), B = numOr(b, 0), C = numOr(c, 0);
      var openSpoilingQuiz = !!(quiz && typeof quiz === 'object' && !quiz.answered && (quiz.mode === 'name' || quiz.mode === 'root' || quiz.mode === 'yint'));
      if (openSpoilingQuiz) {
        var guideShape = quiz.mode === 'name'
          ? 'Look at the overall silhouette first: is it straight, a U-turn, a sharp V, an S-bend, a repeating wave, or split by an invisible wall?'
          : quiz.mode === 'root'
            ? 'Look along the horizontal x-axis (where y = 0) to spot every crossing or touch point.'
            : 'Look along the vertical y-axis (where x = 0) to read the curve\u2019s starting height f(0).';
        var guideSteps = 'Use the trace slider or keyboard explorer to check exact coordinates without guessing. Full algebraic details unlock as soon as you submit your answer.';
        var safeSections = [
          { id: 'shape', title: 'How to Read This Graph', body: guideShape },
          { id: 'strategy', title: 'Investigation Strategy', body: guideSteps }
        ];
        return {
          level: lvl, type: tp, equation: 'f(x) = ?', spoilsHidden: true,
          shape: guideShape, keyFeatures: guideSteps, parameters: '', realWorld: '',
          sections: safeSections,
          summary: guideShape + ' ' + guideSteps,
          analysis: null
        };
      }

      var info = analyzeFunction(tp, A, B, C);
      var eq = (typeof eqStr === 'string' && eqStr.trim()) ? eqStr.trim() : info.equation;
      var rootList = info.xIntercepts.length
        ? info.xIntercepts.map(function(r) { return 'x = ' + fmtNum(r); }).join(', ')
        : (info.xInterceptNote || 'none in simple closed form');
      var yIntText = info.yIntercept.defined ? '(0, ' + fmtNum(info.yIntercept.y) + ')' : 'none (undefined at x = 0)';
      var asymParts = [];
      if (info.asymptotes.vertical !== null) asymParts.push('vertical wall at x = ' + fmtNum(info.asymptotes.vertical));
      if (info.asymptotes.horizontal !== null) asymParts.push('horizontal boundary at y = ' + fmtNum(info.asymptotes.horizontal));
      var asymHS = [];
      if (info.asymptotes.vertical !== null) asymHS.push('vertical asymptote x = ' + fmtNum(info.asymptotes.vertical));
      if (info.asymptotes.horizontal !== null) asymHS.push('horizontal asymptote y = ' + fmtNum(info.asymptotes.horizontal));

      var shapeText, featuresText, paramText, realText;
      if (lvl === 'plain') {
        var plainShapes = {
          line: A > 0 ? 'This graph is a straight uphill line that climbs at the same steady pace.' : 'This graph is a straight downhill line that drops at the same steady pace.',
          constant: 'This graph is a flat horizontal line that stays at the exact same height everywhere.',
          parabola: A > 0 ? 'This graph makes a smooth U-shape that opens upward like a bowl.' : 'This graph makes an upside-down U-shape like a hill or arch.',
          's-curve': 'This graph makes a smooth S-bend whose left and right ends go in opposite directions.',
          wave: 'This graph is a smooth wave that rises and falls over and over forever.',
          'exponential-growth': 'This graph stays almost flat on one side, then shoots up faster and faster on the other.',
          'exponential-decay': 'This graph starts high and drops quickly before flattening out near a steady line.',
          'v-corner': A > 0 ? 'This graph forms a sharp V-shape pointing down with two straight sides.' : 'This graph forms an upside-down V-shape pointing up with two straight sides.',
          'half-parabola': 'This graph starts at one edge dot and curves gently in only one direction.',
          logarithm: 'This graph rises fast near an invisible wall, then climbs more and more slowly forever.',
          hyperbola: 'This graph splits into two separate curved pieces separated by an invisible vertical wall.'
        };
        shapeText = (plainShapes[info.shape] || 'This graph follows the rule ' + eq + '.');
        var hasRestrictedDomain = info.domain !== '(-\u221E, \u221E)' && info.domain !== '(\u2212\u221E, \u221E)';
        featuresText = (info.yIntercept.defined
          ? 'It crosses the up-and-down line at ' + yIntText + '. '
          : 'It does not cross the up-and-down y-axis because x = 0 is outside its domain. ')
          + (info.xIntercepts.length ? 'It touches the flat x-axis at ' + rootList + '. ' : '')
          + (info.vertex ? 'Its key ' + (info.vertex.kind === 'endpoint' ? 'starting dot' : info.vertex.kind === 'inflection' ? 'center bend' : 'turning point') + ' is at (' + fmtNum(info.vertex.x) + ', ' + fmtNum(info.vertex.y) + '). ' : '')
          + (asymParts.length
            ? 'Watch for the invisible ' + asymParts.join(' and ') + '.'
            : hasRestrictedDomain
              ? 'It only exists for x in ' + info.domain + ' (undefined outside that range).'
              : 'It keeps going smoothly across the whole grid.');
        paramText = 'Changing a (' + fmtNum(A) + ') changes how tall, steep, or flipped the picture is. Changing b (' + fmtNum(B) + ') shifts or stretches it sideways' + (tp === 'linear' ? ' (actually moves the line up/down here)' : '') + '. ' + (tp === 'linear' ? '' : 'Changing c (' + fmtNum(C) + ') ' + (tp === 'trig' ? 'slides the wave sideways by \u2212c/b = ' + fmtNum(info.phaseShift || 0) + '.' : 'slides the whole graph up or down.'));
        realText = 'Real-life picture: ' + info.realWorldModel;
      } else if (lvl === 'hs') {
        shapeText = eq + ' is a ' + tp + ' function (' + info.shape.replace(/-/g, ' ') + ') with domain ' + info.domain + ' and range ' + info.range + '.';
        featuresText = 'y-intercept: ' + yIntText + '; x-intercept(s): ' + rootList + '. '
          + (info.vertex ? (info.vertex.kind === 'min' ? 'Minimum vertex' : info.vertex.kind === 'max' ? 'Maximum vertex' : info.vertex.kind === 'endpoint' ? 'Domain endpoint' : 'Inflection point') + ' at (' + fmtNum(info.vertex.x) + ', ' + fmtNum(info.vertex.y) + '). ' : '')
          + (asymHS.length ? 'Asymptotes: ' + asymHS.join(', ') + '. ' : '')
          + (info.period ? 'Amplitude |a| = ' + fmtNum(info.amplitude) + ', period 2\u03C0/|b| \u2248 ' + fmtNum(info.period) + ', phase shift \u2212c/b = ' + fmtNum(info.phaseShift) + '. ' : '')
          + 'End behavior: left ' + info.endBehavior.left + '; right ' + info.endBehavior.right + '.';
        paramText = 'Sensitivity \u2014 ' + info.parameterRoles.a + ' ' + info.parameterRoles.b + (tp === 'linear' ? '' : ' ' + info.parameterRoles.c);
        realText = 'Applied model: ' + info.realWorldModel;
      } else {
        // grade5 (default balanced mathematical explanation)
        shapeText = 'For ' + eq + ', the graph shows a ' + (info.shape === 'line' ? (A > 0 ? 'rising straight line' : 'falling straight line') : info.shape.replace(/-/g, ' ')) + ' (' + tp + ' family).';
        featuresText = 'It crosses the y-axis at ' + yIntText
          + (info.xIntercepts.length ? ' and meets the x-axis at ' + rootList : '')
          + '. ' + (info.vertex ? 'Its main ' + (info.vertex.kind === 'endpoint' ? 'starting point' : info.vertex.kind === 'inflection' ? 'middle bend' : 'turning point (vertex)') + ' is at (' + fmtNum(info.vertex.x) + ', ' + fmtNum(info.vertex.y) + '). ' : '')
          + (asymParts.length ? 'Asymptote boundary: ' + asymParts.join(' and ') + '. ' : '')
          + 'Domain: ' + info.domain + '; Range: ' + info.range + '.';
        paramText = info.parameterRoles.a + ' ' + info.parameterRoles.b + (tp === 'linear' ? '' : ' ' + info.parameterRoles.c);
        realText = 'Real-world connection: ' + info.realWorldModel;
      }

      var sections = [
        { id: 'shape', title: lvl === 'plain' ? 'What It Looks Like' : 'Graph Shape', body: shapeText },
        { id: 'features', title: lvl === 'plain' ? 'Key Spots on the Grid' : 'Intercepts, Domain & Behavior', body: featuresText },
        { id: 'params', title: lvl === 'plain' ? 'How a, b, and c Move It' : 'Parameter Sensitivity (a, b, c)', body: paramText },
        { id: 'model', title: lvl === 'plain' ? 'Real-Life Example' : 'Real-World Model', body: realText }
      ];
      return {
        level: lvl, type: tp, equation: eq, spoilsHidden: false,
        shape: shapeText, keyFeatures: featuresText, parameters: paramText, realWorld: realText,
        sections: sections,
        summary: shapeText + ' ' + featuresText + ' ' + realText,
        analysis: info
      };
    }

    function getFeaturePredictionOptions(fgQuiz) {
      if (!fgQuiz || typeof fgQuiz !== 'object' || typeof fgQuiz.mode !== 'string') return null;
      if (fgQuiz.mode === 'name') {
        return {
          prompt: 'Before choosing the family name, which structural clue stands out most on the graph?',
          options: [
            { id: 'constant_slope', label: 'Constant straight slope' },
            { id: 'turn_or_corner', label: 'Turning point or sharp corner' },
            { id: 'periodic_wave', label: 'Repeating wave cycle' },
            { id: 'asymptote_or_edge', label: 'Asymptote wall or domain edge' }
          ]
        };
      }
      if (fgQuiz.mode === 'root') {
        return {
          prompt: 'Before picking a number, where does the curve meet the x-axis?',
          options: [
            { id: 'left_of_zero', label: 'Left of 0 (negative x)' },
            { id: 'at_zero', label: 'Right at x = 0' },
            { id: 'right_of_zero', label: 'Right of 0 (positive x)' },
            { id: 'both_sides', label: 'On both sides of 0' }
          ]
        };
      }
      if (fgQuiz.mode === 'yint') {
        return {
          prompt: 'Before picking a number, where does the curve cross the y-axis?',
          options: [
            { id: 'above_axis', label: 'Above 0 (positive y)' },
            { id: 'at_origin', label: 'At the origin (y = 0)' },
            { id: 'below_axis', label: 'Below 0 (negative y)' }
          ]
        };
      }
      if (fgQuiz.mode === 'match') {
        return {
          prompt: 'Before matching, how does y change each time x goes up by 1?',
          options: [
            { id: 'constant_add', label: 'Adds a constant step (linear)' },
            { id: 'constant_mult', label: 'Multiplies by a constant ratio (exponential)' },
            { id: 'non_constant', label: 'Curved, cornered, or inverse pattern' }
          ]
        };
      }
      if (fgQuiz.mode === 'myth') {
        return {
          prompt: 'Before choosing True or False, what kind of check will settle this claim?',
          options: [
            { id: 'graph_shape', label: 'Visual shape or symmetry' },
            { id: 'test_number', label: 'Test a specific x-value (like x = 0 or 1)' },
            { id: 'extreme_edge', label: 'Check large x, asymptotes, or domain edge' }
          ]
        };
      }
      return null;
    }

    function evaluateFeaturePrediction(fgQuiz, prediction, params) {
      if (!fgQuiz || typeof fgQuiz !== 'object' || typeof prediction !== 'string' || !prediction) return null;
      var cfg = getFeaturePredictionOptions(fgQuiz);
      if (!cfg) return null;
      var optMap = {};
      cfg.options.forEach(function(o) { optMap[o.id] = o.label; });
      if (!optMap[prediction]) return null;

      var actual = null;
      if (fgQuiz.mode === 'name') {
        var tp = normType(fgQuiz.type || (params && params.type));
        actual = tp === 'linear' ? 'constant_slope'
          : (tp === 'quadratic' || tp === 'cubic' || tp === 'absolute') ? 'turn_or_corner'
          : tp === 'trig' ? 'periodic_wave'
          : 'asymptote_or_edge';
      } else if (fgQuiz.mode === 'root') {
        var rs = Array.isArray(fgQuiz.answers) && fgQuiz.answers.length ? fgQuiz.answers : [fgQuiz.answer];
        var validR = rs.filter(fin);
        var hasNeg = validR.some(function(r) { return r < -1e-9; });
        var hasPos = validR.some(function(r) { return r > 1e-9; });
        var hasZero = validR.some(function(r) { return Math.abs(r) <= 1e-9; });
        if (hasNeg && hasPos) actual = 'both_sides';
        else if (hasZero && !hasNeg && !hasPos) actual = 'at_zero';
        else if (hasNeg && !hasPos) actual = 'left_of_zero';
        else if (hasPos && !hasNeg) actual = 'right_of_zero';
        else actual = 'both_sides';
      } else if (fgQuiz.mode === 'yint') {
        var yv = fin(fgQuiz.answer) ? fgQuiz.answer : (params ? evaluate(params.type, params.a, params.b, params.c, 0) : 0);
        actual = yv > 1e-9 ? 'above_axis' : yv < -1e-9 ? 'below_axis' : 'at_origin';
      } else if (fgQuiz.mode === 'match') {
        var meta = MATCH_ITEM_META[fgQuiz.answer || fgQuiz.item];
        var fam = meta ? meta.fam : '';
        actual = fam === 'linear' ? 'constant_add' : fam === 'exponential' ? 'constant_mult' : 'non_constant';
      } else if (fgQuiz.mode === 'myth') {
        var txt = String(fgQuiz.s || '').toLowerCase();
        if (/asymptote|eventually|flattens|beats|1\/x|ln\(|√x/.test(txt)) actual = 'extreme_edge';
        else if (/y-axis|x = 0|f′\(x\)|slope|goes down|2x/.test(txt)) actual = 'test_number';
        else actual = 'graph_shape';
      }
      var matched = prediction === actual;
      return {
        mode: fgQuiz.mode,
        predicted: prediction,
        predictedLabel: optMap[prediction],
        actual: actual,
        actualLabel: optMap[actual] || '',
        matched: matched,
        summary: matched
          ? 'Feature prediction matched: ' + optMap[prediction] + '.'
          : 'You predicted "' + optMap[prediction] + '", while this graph shows "' + (optMap[actual] || '') + '".'
      };
    }

    function resolveFamilyId(val) {
      if (FAMILIES.indexOf(val) >= 0) return val;
      var s = String(val || '');
      for (var i = 0; i < FAMILIES.length; i++) {
        if (FAMILY_LABELS[FAMILIES[i]] === s) return FAMILIES[i];
      }
      var low = s.toLowerCase();
      if (low.indexOf('linear') === 0) return 'linear';
      if (low.indexOf('quadratic') === 0) return 'quadratic';
      if (low.indexOf('cubic') === 0) return 'cubic';
      if (low.indexOf('trig') === 0) return 'trig';
      if (low.indexOf('exponential') === 0) return 'exponential';
      if (low.indexOf('absolute') === 0) return 'absolute';
      if (low.indexOf('square root') === 0 || low === 'sqrt') return 'sqrt';
      if (low.indexOf('log') === 0) return 'log';
      if (low.indexOf('rational') === 0) return 'rational';
      return null;
    }

    function diagnoseFuncDistractor(fgQuiz, chosen) {
      if (!fgQuiz || typeof fgQuiz !== 'object' || typeof fgQuiz.mode !== 'string') return null;

      // Transform sign-of-vertex diagnostic (also callable directly on transform lab predictions)
      if (fgQuiz.mode === 'transform') {
        if (fgQuiz.key === 'h' && ((fgQuiz.to > fgQuiz.from && chosen === 'left') || (fgQuiz.to < fgQuiz.from && chosen === 'right'))) {
          return {
            code: 'sign_of_vertex',
            title: 'Watch the sign inside (x \u2212 h)',
            whyNot: 'In y = a\u00B7f(b(x \u2212 h)) + k, subtracting a positive h shifts the vertex RIGHT to x = +h, because x \u2212 h = 0 when x = h (not \u2212h).',
            checkStep: 'Plug x = ' + fmtNum(fgQuiz.to) + ' into (x \u2212 ' + fmtNum(fgQuiz.to) + ') to verify it resets the parent input to 0.'
          };
        }
        return null;
      }

      // Check if chosen is actually correct -> no misconception diagnosis needed
      var isCorrect = Array.isArray(fgQuiz.answers) ? fgQuiz.answers.indexOf(chosen) >= 0 : chosen === fgQuiz.answer;
      if (isCorrect) return null;

      if (fgQuiz.mode === 'root') {
        var cNum = Number(chosen);
        var roots = Array.isArray(fgQuiz.answers) && fgQuiz.answers.length ? fgQuiz.answers : [fgQuiz.answer];
        var A = numOr(fgQuiz.a, 1), B = numOr(fgQuiz.b, 0), C = numOr(fgQuiz.c, 0);
        // Sign-of-vertex / opposite-sign root trap: picked -r instead of +r (or +b/a instead of -b/a)
        var flippedRoot = roots.find(function(r) { return fin(r) && r !== 0 && Math.abs(cNum + r) < 0.06; });
        if (flippedRoot !== undefined) {
          return {
            code: 'sign_of_vertex',
            title: 'Sign flip when setting the factor to zero',
            whyNot: 'You picked x = ' + fmtNum(cNum) + ', which has the opposite sign of the root x = ' + fmtNum(flippedRoot) + '. Just like (x \u2212 h)\u00B2 shifts its vertex to +h, setting (x ' + (flippedRoot > 0 ? '\u2212 ' + fmtNum(flippedRoot) : '+ ' + fmtNum(Math.abs(flippedRoot))) + ') = 0 flips the sign when solving for x.',
            checkStep: 'Substitute x = ' + fmtNum(cNum) + ' and x = ' + fmtNum(flippedRoot) + ' into f(x): only x = ' + fmtNum(flippedRoot) + ' makes f(x) = 0.'
          };
        }
        // Slope vs y-intercept swap on linear roots
        if (fgQuiz.type === 'linear') {
          if (Math.abs(cNum - B) < 0.06) {
            return {
              code: 'slope_yint_swap',
              title: 'Y-intercept vs. root (x-intercept) swap',
              whyNot: fmtNum(cNum) + ' is b, the y-intercept where x = 0 \u2014 not the root where y = 0. To find a root of ax + b = 0, solve x = \u2212b/a.',
              checkStep: 'At x = 0, f(0) = ' + fmtNum(B) + '; to make f(x) = 0, move b to the other side and divide by slope a = ' + fmtNum(A) + '.'
            };
          }
          if (Math.abs(cNum - A) < 0.06) {
            return {
              code: 'slope_yint_swap',
              title: 'Slope vs. x-intercept confusion',
              whyNot: fmtNum(cNum) + ' is the slope a (steepness per step), not where the line crosses the x-axis. Setting ax + b = 0 gives x = \u2212b/a = ' + fmtNum(fgQuiz.answer) + '.',
              checkStep: 'Check f(' + fmtNum(cNum) + ') = ' + fmtNum(evaluate('linear', A, B, C, cNum)) + ' \u2260 0.'
            };
          }
        }
        // Quadratic vertex x-coordinate or y-intercept mistaken for root
        if (fgQuiz.type === 'quadratic' && A !== 0) {
          var vxQ = -B / (2 * A);
          if (Math.abs(cNum - vxQ) < 0.06) {
            return {
              code: 'sign_of_vertex',
              title: 'Vertex x-value vs. x-intercept',
              whyNot: 'x = ' + fmtNum(cNum) + ' is the parabola\u2019s vertex line of symmetry (\u2212b/2a), where f(' + fmtNum(cNum) + ') = ' + fmtNum(evaluate('quadratic', A, B, C, cNum)) + ' \u2260 0. The roots sit symmetrically on either side of the vertex.',
              checkStep: 'Look where the curve actually touches y = 0: x = ' + roots.map(fmtNum).join(' or x = ') + '.'
            };
          }
          if (Math.abs(cNum - C) < 0.06) {
            return {
              code: 'slope_yint_swap',
              title: 'Constant term (y-intercept) vs. root',
              whyNot: fmtNum(cNum) + ' is c = f(0), the y-intercept, not a root where f(x) = 0.',
              checkStep: 'Factor or trace along y = 0 to find where the parabola crosses the x-axis.'
            };
          }
        }
        var fVal = evaluate(fgQuiz.type || 'linear', A, B, C, cNum);
        return {
          code: 'numeric_mismatch',
          title: 'Output is not zero at your pick',
          whyNot: 'At x = ' + fmtNum(cNum) + ', the graph is at height f(' + fmtNum(cNum) + ') = ' + fmtNum(fVal) + ', which is ' + (fVal > 0 ? 'above' : 'below') + ' the x-axis rather than on y = 0.',
          checkStep: 'Follow the curve until y = 0: x = ' + roots.map(fmtNum).join(' or x = ') + '.'
        };
      }

      if (fgQuiz.mode === 'yint') {
        var yPick = Number(chosen), yA = numOr(fgQuiz.a, 1), yB = numOr(fgQuiz.b, 0), yC = numOr(fgQuiz.c, 0);
        if (fgQuiz.type === 'linear' && Math.abs(yPick - yA) < 0.06) {
          return {
            code: 'slope_yint_swap',
            title: 'Slope vs. y-intercept swap',
            whyNot: 'In y = ax + b, a = ' + fmtNum(yA) + ' is the slope (rate of change), while b = ' + fmtNum(yB) + ' is the y-intercept at x = 0. Plugging x = 0 multiplies the slope by 0, leaving only b.',
            checkStep: 'Compute f(0) = ' + fmtNum(yA) + '\u00B7(0) + ' + fmtNum(yB) + ' = ' + fmtNum(fgQuiz.answer) + '.'
          };
        }
        if ((fgQuiz.type === 'quadratic' || fgQuiz.type === 'cubic') && (Math.abs(yPick - yA) < 0.06 || Math.abs(yPick - yB) < 0.06)) {
          return {
            code: 'slope_yint_swap',
            title: 'Coefficient of x vs. constant term',
            whyNot: fmtNum(yPick) + ' multiplies a power of x, so it becomes 0 when x = 0. Only the standalone constant term c = ' + fmtNum(yC) + ' survives at x = 0.',
            checkStep: 'Set x = 0 in every term with x: f(0) = ' + fmtNum(fgQuiz.answer) + '.'
          };
        }
        if (fin(fgQuiz.answer) && fgQuiz.answer !== 0 && Math.abs(yPick + fgQuiz.answer) < 0.06) {
          return {
            code: 'sign_of_vertex',
            title: 'Sign error on the y-intercept',
            whyNot: 'You picked ' + fmtNum(yPick) + ', the opposite sign of f(0) = ' + fmtNum(fgQuiz.answer) + '. Keep the plus or minus sign in front of the constant term.',
            checkStep: 'Check whether the curve crosses the vertical y-axis above 0 (positive) or below 0 (negative).'
          };
        }
        return {
          code: 'numeric_mismatch',
          title: 'Read the height right on the y-axis (x = 0)',
          whyNot: 'The curve does not cross the vertical y-axis at y = ' + fmtNum(yPick) + '. At x = 0, its height is f(0) = ' + fmtNum(fgQuiz.answer) + '.',
          checkStep: 'Find the vertical line x = 0 and read the y-coordinate where the curve crosses it.'
        };
      }

      if (fgQuiz.mode === 'name') {
        var targetFam = normType(fgQuiz.type);
        var pickedFam = resolveFamilyId(chosen);
        // Linear vs Exponential growth trap
        if ((targetFam === 'exponential' && (pickedFam === 'linear' || pickedFam === 'quadratic')) ||
            (pickedFam === 'exponential' && (targetFam === 'linear' || targetFam === 'quadratic'))) {
          return {
            code: 'linear_vs_exponential',
            title: 'Linear / polynomial vs. exponential growth',
            whyNot: 'Linear curves keep a constant additive step (\u0394y), and quadratics form a symmetric U-turn, whereas exponential curves stay nearly flat against a horizontal asymptote on one side and multiply by a constant factor on the other.',
            checkStep: 'Compare equal x-steps: constant \u0394y means linear, constant ratio means exponential.'
          };
        }
        // Excluded domain / asymptote traps (sqrt / log / rational)
        if (targetFam === 'sqrt' || targetFam === 'log' || targetFam === 'rational' ||
            pickedFam === 'sqrt' || pickedFam === 'log' || pickedFam === 'rational') {
          var domainDetail = targetFam === 'sqrt'
            ? 'Square root (a\u221A(x + b) + c) has an excluded domain x < \u2212b and stops cleanly at a finite starting endpoint without a vertical asymptote.'
            : targetFam === 'log'
              ? 'Logarithm (a\u00B7ln(x + b) + c) excludes x \u2264 \u2212b and dives along a vertical asymptote at x = \u2212b while rising slowly forever to the right.'
              : targetFam === 'rational'
                ? 'Rational (a/(x + b) + c) excludes only x = \u2212b (division by zero), splitting into two branches around a vertical asymptote x = \u2212b and a horizontal asymptote y = c.'
                : 'Unlike sqrt, log, or rational curves, a ' + targetFam + ' function is defined across every real x with no excluded domain wall or split branch.';
          return {
            code: 'excluded_domain_trap',
            title: 'Excluded domain & asymptote check (sqrt / log / rational)',
            whyNot: domainDetail,
            checkStep: 'Check whether the curve stops at a point (sqrt), hugs a one-sided vertical wall (log), splits into two branches (rational), or spans all x.'
          };
        }
        // Absolute V-corner vs smooth quadratic U-turn
        if ((targetFam === 'absolute' && pickedFam === 'quadratic') || (targetFam === 'quadratic' && pickedFam === 'absolute')) {
          return {
            code: 'corner_vs_smooth',
            title: 'Sharp V-corner vs. smooth parabolic U-turn',
            whyNot: 'Absolute value |x + b| joins two straight constant-slope rays at a sharp corner, whereas quadratic ax\u00B2 + bx + c curves smoothly through slope 0 at its vertex.',
            checkStep: 'Zoom in near the turning point: straight sides meeting sharply = absolute value; curving bowl = quadratic.'
          };
        }
        // Cubic opposite ends vs quadratic/linear
        if (targetFam === 'cubic' || pickedFam === 'cubic') {
          return {
            code: 'odd_vs_even_ends',
            title: 'Opposite ends (cubic) vs. matching ends or straight line',
            whyNot: 'A cubic curves with an S-bend whose left and right ends go in opposite directions, unlike a parabola (both ends same way) or a straight line (no bend).',
            checkStep: 'Compare the far-left and far-right arrows and check whether the slope changes along the curve.'
          };
        }
        // Periodic wave vs non-periodic
        if (targetFam === 'trig' || pickedFam === 'trig') {
          return {
            code: 'periodic_vs_poly',
            title: 'Repeating bounded wave vs. unbounded curve',
            whyNot: 'A sine wave repeats the exact same peaks and valleys forever between \u2212|a| and +|a|, unlike algebraic curves that eventually climb or fall past every bound.',
            checkStep: 'Look for repeating identical cycles staying inside a fixed horizontal band.'
          };
        }
        return {
          code: 'family_mismatch',
          title: 'Compare key shape clues',
          whyNot: 'Your pick (' + (pickedFam || chosen) + ') has a different slope and end-behavior pattern than this ' + targetFam + ' graph.',
          checkStep: 'Check slope steadiness, turning points, and whether the curve has any boundary or asymptote.'
        };
      }

      if (fgQuiz.mode === 'match') {
        var tM = MATCH_ITEM_META[fgQuiz.answer], cM = MATCH_ITEM_META[chosen];
        if (tM && cM) {
          if (tM.fam === 'linear' && cM.fam === 'linear' && tM.rate === cM.y0 && tM.y0 === cM.rate) {
            return {
              code: 'slope_yint_swap',
              title: 'Slope vs. y-intercept swap',
              whyNot: 'You swapped the starting value (y-intercept at x = 0) and the rate per step (slope): ' + tM.eq + ' starts at ' + fmtNum(tM.y0) + ' and adds ' + fmtNum(tM.rate) + ' each step, whereas ' + cM.eq + ' starts at ' + fmtNum(cM.y0) + ' and adds ' + fmtNum(cM.rate) + '.',
              checkStep: 'Check x = 0 first for the starting value, then subtract f(1) \u2212 f(0) for the rate per step.'
            };
          }
          if ((tM.fam === 'exponential' && cM.fam === 'linear') || (tM.fam === 'linear' && cM.fam === 'exponential')) {
            return {
              code: 'linear_vs_exponential',
              title: 'Additive (linear) vs. multiplicative (exponential) change',
              whyNot: 'Linear models add the same amount each step (constant \u0394y), while exponential models multiply by the same factor each step (doubling or halving). Compare ' + tM.eq + ' with ' + cM.eq + '.',
              checkStep: 'Compute both y(1)\u2212y(0) and y(2)\u2212y(1): if they differ, check the ratio y(1)/y(0) instead.'
            };
          }
          if (tM.fam === 'sqrt' || tM.fam === 'rational' || cM.fam === 'sqrt' || cM.fam === 'rational') {
            return {
              code: 'excluded_domain_trap',
              title: 'Excluded domain / inverse-proportion check',
              whyNot: 'Square-root models (\u221Ax) require x \u2265 0 and grow slowly from (0, 0), while rational models (12/x) are undefined at x = 0 and keep x\u00B7y constant.',
              checkStep: 'Test x = 0 and x = 1: rational 12/x cannot even be evaluated at x = 0.'
            };
          }
          if ((tM.fam === 'absolute' && cM.fam === 'quadratic') || (tM.fam === 'quadratic' && cM.fam === 'absolute')) {
            return {
              code: 'sign_of_vertex',
              title: 'Shifted V-corner (|x \u2212 2|) vs. centered parabola (x\u00B2)',
              whyNot: '|x \u2212 2| reaches 0 at x = +2 (shifted right 2 units, with straight V sides), while x\u00B2 touches 0 at x = 0 with a curved U-shape.',
              checkStep: 'Plug in x = 2: |2 \u2212 2| = 0, whereas 2\u00B2 = 4.'
            };
          }
        }
        return {
          code: 'representation_mismatch',
          title: 'Cross-check two points across representations',
          whyNot: 'Your chosen representation does not produce the same (x, y) pairs as the given item.',
          checkStep: 'Test x = 0 and x = 1 in both the given item and your chosen option.'
        };
      }

      if (fgQuiz.mode === 'myth') {
        var stmt = String(fgQuiz.s || '').toLowerCase();
        var code = /asymptote|1\/x|ln\(|√x/.test(stmt) ? 'excluded_domain_trap'
          : /exponential|polynomial/.test(stmt) ? 'linear_vs_exponential'
          : /slope|y-axis|y-intercept/.test(stmt) ? 'slope_yint_swap'
          : /wider|sin\(2x\)|shift|parabola/.test(stmt) ? 'sign_of_vertex'
          : 'myth_fallacy';
        return {
          code: code,
          title: 'Why this myth trips people up',
          whyNot: fgQuiz.why || 'Test a concrete function on the graph above to verify whether the statement holds in every case.',
          checkStep: 'Try dialing the example from the explanation on the sliders to see the counterexample live.'
        };
      }

      return null;
    }

    return Object.freeze({
      FAMILIES: FAMILIES,
      FAMILY_LABELS: FAMILY_LABELS,
      READING_LEVELS: READING_LEVELS,
      evaluate: evaluate,
      derivative: derivative,
      formatEquation: formatEquation,
      analyzeFunction: analyzeFunction,
      buildOfflineFuncCoach: buildOfflineFuncCoach,
      getFeaturePredictionOptions: getFeaturePredictionOptions,
      evaluateFeaturePrediction: evaluateFeaturePrediction,
      diagnoseFuncDistractor: diagnoseFuncDistractor,
      transformLab: window.__alloTransformLab,
      secant: window.__alloSecantInvestigation,
      truncatedIntegral: fgTruncatedIntegral,
      zooLog: _fgZooLog
    });
  })();
  if (typeof window !== 'undefined') window.FuncGrapherPure = FUNCGRAPHER_ENGINE;


  // ═══ 📈 Function Grapher ═══
  // WCAG 1.4.3 high contrast: flatten the gradient Snapshot button under HC green ink.
  (function() {
    if (typeof document === 'undefined' || !document.head || document.getElementById('allo-funcgrapher-hc-css')) return;
    var st = document.createElement('style');
    st.id = 'allo-funcgrapher-hc-css';
    st.textContent = ".theme-contrast [data-stem-tool-shell=\"funcGrapher\"] .from-indigo-600.to-purple-600{background-image:none!important;background-color:#000!important}";
    document.head.appendChild(st);
  })();

  // ── Scoped studio polish & High-Contrast parity for Function Grapher ──
  (function() {
    if (typeof document === 'undefined' || !document.head || document.getElementById('allo-funcgrapher-studio-css')) return;
    var st = document.createElement('style');
    st.id = 'allo-funcgrapher-studio-css';
    st.textContent = [
      '.allo-fg-preset-chip{transition:transform .14s ease,border-color .14s ease,background-color .14s ease;}',
      '.allo-fg-preset-chip:hover{transform:translateY(-1px);}',
      '.allo-fg-preset-chip:focus-visible,[data-funcgrapher-command] button:focus-visible{outline:3px solid #38bdf8;outline-offset:2px;}',
      '@media(prefers-reduced-motion:reduce){.allo-fg-preset-chip{transition:none!important;transform:none!important;}}',
      '.theme-contrast [data-funcgrapher-command]{background:#000000!important;border:2px solid #ffff00!important;color:#ffff00!important;box-shadow:none!important;}',
      '.theme-contrast [data-funcgrapher-command] *{color:#ffff00!important;border-color:#ffff00!important;}',
      '.theme-contrast [data-funcgrapher-command] .allo-fg-step-num{background:#ffff00!important;color:#000000!important;}',
      '.theme-contrast .allo-fg-preset-chip{background:#000000!important;color:#ffff00!important;border:1px solid #ffff00!important;}',
      '.theme-contrast [data-funcgrapher-graph]{background:#000000!important;border-color:#ffff00!important;}',
      '[data-funcgrapher-root][data-funcgrapher-theme="dark"]{color:#e2e8f0;}',
      '[data-funcgrapher-root][data-funcgrapher-theme="dark"] .bg-white,[data-funcgrapher-root][data-funcgrapher-theme="dark"] .bg-slate-50,[data-funcgrapher-root][data-funcgrapher-theme="dark"] .bg-indigo-50,[data-funcgrapher-root][data-funcgrapher-theme="dark"] .bg-violet-50,[data-funcgrapher-root][data-funcgrapher-theme="dark"] .bg-orange-50,[data-funcgrapher-root][data-funcgrapher-theme="dark"] .bg-purple-50{background-color:#1e293b!important;border-color:#334155!important;color:#e2e8f0!important;}',
      '[data-funcgrapher-root][data-funcgrapher-theme="dark"] .text-slate-600,[data-funcgrapher-root][data-funcgrapher-theme="dark"] .text-slate-700,[data-funcgrapher-root][data-funcgrapher-theme="dark"] .text-slate-800,[data-funcgrapher-root][data-funcgrapher-theme="dark"] .text-indigo-700,[data-funcgrapher-root][data-funcgrapher-theme="dark"] .text-purple-800{color:#e2e8f0!important;}'
    ].join('\n');
    document.head.appendChild(st);
  })();

  // ── Wave 9 Pure Calculus Engine: Secant-to-Tangent & Riemann/Simpson Convergence ──
  var FG_CALC_PRESETS = {
    quadratic: {
      id: 'quadratic',
      label: 'f(x) = x²',
      fn: function(x) { return x * x; },
      df: function(x) { return 2 * x; },
      d2f: function() { return 2; },
      antideriv: function(x) { return (x * x * x) / 3; },
      defaultA: 0, defaultB: 2, defaultX0: 1
    },
    cubic: {
      id: 'cubic',
      label: 'f(x) = x³ − 3x',
      fn: function(x) { return x * x * x - 3 * x; },
      df: function(x) { return 3 * x * x - 3; },
      d2f: function(x) { return 6 * x; },
      antideriv: function(x) { return 0.25 * x * x * x * x - 1.5 * x * x; },
      defaultA: -1, defaultB: 2, defaultX0: 1
    },
    sine: {
      id: 'sine',
      label: 'f(x) = sin(x)',
      fn: function(x) { return Math.sin(x); },
      df: function(x) { return Math.cos(x); },
      d2f: function(x) { return -Math.sin(x); },
      antideriv: function(x) { return -Math.cos(x); },
      defaultA: 0, defaultB: Math.PI, defaultX0: 0.75
    },
    exp: {
      id: 'exp',
      label: 'f(x) = e^(0.5x)',
      fn: function(x) { return Math.exp(0.5 * x); },
      df: function(x) { return 0.5 * Math.exp(0.5 * x); },
      d2f: function(x) { return 0.25 * Math.exp(0.5 * x); },
      antideriv: function(x) { return 2 * Math.exp(0.5 * x); },
      defaultA: 0, defaultB: 2, defaultX0: 1
    },
    quartic: {
      id: 'quartic',
      label: 'f(x) = ¼x⁴ − x² + 1',
      fn: function(x) { return 0.25 * x * x * x * x - x * x + 1; },
      df: function(x) { return x * x * x - 2 * x; },
      d2f: function(x) { return 3 * x * x - 2; },
      antideriv: function(x) { return 0.05 * Math.pow(x, 5) - (x * x * x) / 3 + x; },
      defaultA: -1, defaultB: 2, defaultX0: 1
    }
  };

  function fgCompositeSimpson(evalFn, a, b, nEven) {
    var m = Math.max(2, Math.floor(nEven));
    if (m % 2 !== 0) m += 1;
    var dx = (b - a) / m;
    var sum = evalFn(a) + evalFn(b);
    for (var i = 1; i < m; i++) {
      var xi = a + i * dx;
      sum += (i % 2 === 1 ? 4 : 2) * evalFn(xi);
    }
    return (dx / 3) * sum;
  }

  function fgComputeRiemann(evalFn, a, b, n) {
    var count = Math.max(2, Math.min(400, Math.round(n)));
    var dx = (b - a) / count;
    var left = 0, right = 0, midpoint = 0;
    var rects = [];
    for (var i = 0; i < count; i++) {
      var xL = a + i * dx;
      var xR = xL + dx;
      var xM = xL + 0.5 * dx;
      var yL = evalFn(xL);
      var yR = evalFn(xR);
      var yM = evalFn(xM);
      left += yL * dx;
      right += yR * dx;
      midpoint += yM * dx;
      rects.push({ x0: xL, x1: xR, mid: xM, leftY: yL, rightY: yR, midY: yM });
    }
    var trapezoid = 0.5 * (left + right);
    var simpsonIntervals = count % 2 === 0 ? count : count + 1;
    var simpson = fgCompositeSimpson(evalFn, a, b, simpsonIntervals);
    return {
      intervals: count,
      simpsonIntervals: simpsonIntervals,
      dx: dx,
      left: left,
      right: right,
      midpoint: midpoint,
      trapezoid: trapezoid,
      simpson: simpson,
      rectangles: rects
    };
  }

  function analyzeFunctionCalculus(opts) {
    var cfg = opts && typeof opts === 'object' ? opts : {};
    var hasCustomFn = typeof cfg.fn === 'function';
    var preset = !hasCustomFn && cfg.presetId && FG_CALC_PRESETS[cfg.presetId]
      ? FG_CALC_PRESETS[cfg.presetId]
      : FG_CALC_PRESETS.quadratic;
    var evalFn = hasCustomFn ? cfg.fn : preset.fn;
    var label = hasCustomFn ? (cfg.label || 'f(x)') : preset.label;
    var x0 = (typeof cfg.x0 === 'number' && isFinite(cfg.x0)) ? cfg.x0 : preset.defaultX0;
    var rawH = (typeof cfg.h === 'number' && isFinite(cfg.h) && Math.abs(cfg.h) >= 1e-6) ? cfg.h : 0.5;
    var hStep = Math.sign(rawH) * Math.max(1e-6, Math.min(4, Math.abs(rawH)));
    var a = (typeof cfg.a === 'number' && isFinite(cfg.a)) ? cfg.a : preset.defaultA;
    var b = (typeof cfg.b === 'number' && isFinite(cfg.b)) ? cfg.b : preset.defaultB;
    var intervals = (typeof cfg.intervals === 'number' && isFinite(cfg.intervals))
      ? Math.max(2, Math.min(400, Math.round(cfg.intervals)))
      : 8;

    var fx0 = evalFn(x0);
    var dh1 = 1e-5;
    var dh2 = 1e-4;
    var centralDeriv = (evalFn(x0 + dh1) - evalFn(x0 - dh1)) / (2 * dh1);
    var centralSecond = (evalFn(x0 + dh2) - 2 * fx0 + evalFn(x0 - dh2)) / (dh2 * dh2);
    var exactDeriv = hasCustomFn ? centralDeriv : preset.df(x0);
    var exactSecond = hasCustomFn ? centralSecond : preset.d2f(x0);
    var x1 = x0 + hStep;
    var fx1 = evalFn(x1);
    var secantSlope = (fx1 - fx0) / hStep;
    var secantError = Math.abs(secantSlope - exactDeriv);
    var concavity = exactSecond > 1e-7 ? 'concave-up' : (exactSecond < -1e-7 ? 'concave-down' : 'inflection-or-linear');

    var hSteps = [2, 1, 0.5, 0.25, 0.1, 0.05, 0.01, 0.001];
    var secantConvergence = hSteps.map(function(hi) {
      var slope = (evalFn(x0 + hi) - fx0) / hi;
      return {
        h: hi,
        x1: x0 + hi,
        secantSlope: slope,
        tangentError: Math.abs(slope - exactDeriv)
      };
    });

    var riemann = fgComputeRiemann(evalFn, a, b, intervals);
    var exactIntegral = hasCustomFn
      ? fgCompositeSimpson(evalFn, a, b, 2000)
      : (preset.antideriv(b) - preset.antideriv(a));
    var errors = {
      left: Math.abs(riemann.left - exactIntegral),
      right: Math.abs(riemann.right - exactIntegral),
      midpoint: Math.abs(riemann.midpoint - exactIntegral),
      trapezoid: Math.abs(riemann.trapezoid - exactIntegral),
      simpson: Math.abs(riemann.simpson - exactIntegral)
    };

    var nList = [4, 8, 16, 32, 64];
    var convergenceSeries = nList.map(function(ni) {
      var r = fgComputeRiemann(evalFn, a, b, ni);
      return {
        n: ni,
        left: r.left,
        right: r.right,
        midpoint: r.midpoint,
        trapezoid: r.trapezoid,
        simpson: r.simpson,
        leftError: Math.abs(r.left - exactIntegral),
        rightError: Math.abs(r.right - exactIntegral),
        midpointError: Math.abs(r.midpoint - exactIntegral),
        trapezoidError: Math.abs(r.trapezoid - exactIntegral),
        simpsonError: Math.abs(r.simpson - exactIntegral)
      };
    });

    var lo = Math.min(a, b, x0, x1) - 0.6;
    var hi = Math.max(a, b, x0, x1) + 0.6;
    var samples = [];
    for (var si = 0; si <= 80; si++) {
      var sx = lo + (hi - lo) * (si / 80);
      samples.push({ x: sx, y: evalFn(sx) });
    }

    return {
      presetId: hasCustomFn ? 'custom' : preset.id,
      label: label,
      x0: x0,
      fx0: fx0,
      h: hStep,
      a: a,
      b: b,
      intervals: riemann.intervals,
      simpsonIntervals: riemann.simpsonIntervals,
      derivative: centralDeriv,
      secondDerivative: centralSecond,
      exactDerivative: exactDeriv,
      exactSecondDerivative: exactSecond,
      concavity: concavity,
      secantPoint: { x: x1, y: fx1 },
      secantSlope: secantSlope,
      secantError: secantError,
      tangentLine: { slope: exactDeriv, intercept: fx0 - exactDeriv * x0 },
      secantConvergence: secantConvergence,
      riemann: {
        left: riemann.left,
        right: riemann.right,
        midpoint: riemann.midpoint,
        trapezoid: riemann.trapezoid,
        simpson: riemann.simpson
      },
      exactIntegral: exactIntegral,
      errors: errors,
      rectangles: riemann.rectangles,
      convergenceSeries: convergenceSeries,
      samples: samples,
      plotRange: { xMin: lo, xMax: hi }
    };
  }

  if (typeof window !== 'undefined') {
    window.__alloFuncGrapherPure = {
      analyzeFunctionCalculus: analyzeFunctionCalculus,
      PRESETS: FG_CALC_PRESETS
    };
  }

  var _fgCalcCanvasCache = { react: null, comp: null };
  function getFuncGrapherCalculusCanvas(React) {
    if (_fgCalcCanvasCache.react === React && _fgCalcCanvasCache.comp) return _fgCalcCanvasCache.comp;
    var h = React.createElement;
    function FuncGrapherCalculusCanvas(props) {
      var isDark = !!(props && props.isDark);
      var isContrast = !!(props && props.isContrast);
      var announceToSR = (props && typeof props.announceToSR === 'function') ? props.announceToSR : function() {};

      var presetState = React.useState('quadratic');
      var presetId = presetState[0], setPresetId = presetState[1];
      var hIdxState = React.useState(1);
      var hIdx = hIdxState[0], setHIdx = hIdxState[1];
      var nState = React.useState(8);
      var intervals = nState[0], setIntervals = nState[1];
      var ruleState = React.useState('midpoint');
      var rule = ruleState[0], setRule = ruleState[1];
      var stepState = React.useState(0);
      var stepIdx = stepState[0], setStepIdx = stepState[1];
      var gaSummaryState = React.useState('');
      var gaSummary = gaSummaryState[0], setGaSummary = gaSummaryState[1];
      var gaPlayState = React.useState(false);
      var gaPlaying = gaPlayState[0], setGaPlaying = gaPlayState[1];
      var sizeState = React.useState({ w: 680, h: 270 });
      var canvasSize = sizeState[0], setCanvasSize = sizeState[1];

      var wrapRef = React.useRef(null);
      var canvasRef = React.useRef(null);
      var hChoices = [1.5, 0.8, 0.4, 0.15, 0.05, 0.01];
      var curH = hChoices[Math.max(0, Math.min(hChoices.length - 1, hIdx))];
      var pMeta = FG_CALC_PRESETS[presetId] || FG_CALC_PRESETS.quadratic;

      var analysis = React.useMemo(function() {
        return analyzeFunctionCalculus({
          presetId: presetId,
          x0: pMeta.defaultX0,
          h: curH,
          a: pMeta.defaultA,
          b: pMeta.defaultB,
          intervals: intervals
        });
      }, [presetId, curH, intervals, pMeta.defaultX0, pMeta.defaultA, pMeta.defaultB]);

      var gaPoints = React.useMemo(function() {
        return analysis.samples.filter(function(_, idx) { return idx % 4 === 0; }).map(function(pt) {
          return { x: Number(pt.x.toFixed(2)), y: Number(pt.y.toFixed(3)), label: 'x=' + pt.x.toFixed(2) + ', f(x)=' + pt.y.toFixed(3) };
        });
      }, [analysis]);

      var dpr = Math.max(1, Math.min(2.5, (typeof window !== 'undefined' && Number(window.devicePixelRatio)) || 1));

      React.useEffect(function() {
        var el = wrapRef.current;
        if (!el) return;
        function measure() {
          var rect = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
          var w = rect && rect.width > 120 ? Math.round(rect.width) : 680;
          var hPx = w < 480 ? 300 : 270;
          setCanvasSize(function(prev) { return (prev.w === w && prev.h === hPx) ? prev : { w: w, h: hPx }; });
        }
        measure();
        if (typeof ResizeObserver === 'function') {
          var ro = new ResizeObserver(measure);
          ro.observe(el);
          return function() { ro.disconnect(); };
        }
        if (typeof window !== 'undefined' && window.addEventListener) {
          window.addEventListener('resize', measure);
          return function() { window.removeEventListener('resize', measure); };
        }
      }, []);

      React.useEffect(function() {
        var canvas = canvasRef.current;
        if (!canvas || typeof canvas.getContext !== 'function') return;
        var ctx2d = canvas.getContext('2d');
        if (!ctx2d || typeof ctx2d.fillRect !== 'function' || typeof ctx2d.beginPath !== 'function') return;

        var W = canvasSize.w, H = canvasSize.h;
        var curDpr = Math.max(1, Math.min(2.5, (typeof window !== 'undefined' && Number(window.devicePixelRatio)) || 1));
        canvas.width = Math.round(W * curDpr);
        canvas.height = Math.round(H * curDpr);
        if (typeof ctx2d.setTransform === 'function') ctx2d.setTransform(curDpr, 0, 0, curDpr, 0, 0);

        var ast = (typeof window !== 'undefined' && window.AlloStemTheme && typeof window.AlloStemTheme.palette === 'function')
          ? window.AlloStemTheme.palette(isContrast ? 'contrast' : (isDark ? 'dark' : 'light')) : null;
        var bg = isContrast ? '#000000' : (ast ? ast.canvas : (isDark ? '#0f172a' : '#ffffff'));
        var titleInk = isContrast ? '#ffff00' : (isDark ? '#93c5fd' : '#1d4ed8');
        var ink = isContrast ? '#ffffff' : (ast ? ast.ink : (isDark ? '#f8fafc' : '#0f172a'));
        var mutedInk = isContrast ? '#fde047' : (ast ? ast.muted : (isDark ? '#94a3b8' : '#475569'));
        var gridCol = isContrast ? '#444444' : (isDark ? '#334155' : '#cbd5e1');
        var curveCol = isContrast ? '#00ffff' : (isDark ? '#818cf8' : '#4338ca');
        var tangentCol = isContrast ? '#00ff66' : (isDark ? '#34d399' : '#047857');
        var secantCol = isContrast ? '#ffff00' : (isDark ? '#fb7185' : '#e11d48');
        var rectFill = isContrast ? 'rgba(255,255,0,0.22)' : (isDark ? 'rgba(56,189,248,0.22)' : 'rgba(79,70,229,0.16)');

        ctx2d.fillStyle = bg;
        ctx2d.fillRect(0, 0, W, H);

        var splitX = Math.round(W * 0.56);
        ctx2d.strokeStyle = gridCol;
        ctx2d.lineWidth = 1;
        ctx2d.beginPath();
        ctx2d.moveTo(splitX, 12);
        ctx2d.lineTo(splitX, H - 12);
        ctx2d.stroke();

        // Left Panel: Curve + Riemann Sum + Secant/Tangent
        ctx2d.fillStyle = titleInk;
        ctx2d.font = '700 12px ui-sans-serif, system-ui, sans-serif';
        ctx2d.textAlign = 'left';
        ctx2d.fillText(analysis.label + ' · Secant→Tangent & ' + rule.toUpperCase() + ' (n=' + analysis.intervals + ')', 14, 22);

        var lx0 = 36, lx1 = splitX - 16, ly0 = H - 32, ly1 = 36;
        var lW = Math.max(60, lx1 - lx0), lH = Math.max(60, ly0 - ly1);
        var xMin = analysis.plotRange.xMin, xMax = analysis.plotRange.xMax;
        var ys = analysis.samples.map(function(s) { return s.y; }).concat([0]);
        var yMin = Math.min.apply(null, ys) - 0.5;
        var yMax = Math.max.apply(null, ys) + 0.6;
        if (yMax - yMin < 1) { yMin -= 0.5; yMax += 0.5; }
        function sx(xv) { return lx0 + ((xv - xMin) / (xMax - xMin)) * lW; }
        function sy(yv) { return ly0 - ((yv - yMin) / (yMax - yMin)) * lH; }

        // Axes
        ctx2d.strokeStyle = gridCol;
        ctx2d.lineWidth = 1;
        if (yMin <= 0 && yMax >= 0) {
          ctx2d.beginPath(); ctx2d.moveTo(lx0, sy(0)); ctx2d.lineTo(lx1, sy(0)); ctx2d.stroke();
        }
        if (xMin <= 0 && xMax >= 0) {
          ctx2d.beginPath(); ctx2d.moveTo(sx(0), ly1); ctx2d.lineTo(sx(0), ly0); ctx2d.stroke();
        }

        // Riemann rectangles or trapezoids
        var yZeroPx = sy(0);
        analysis.rectangles.forEach(function(r) {
          var rx0 = sx(r.x0), rx1 = sx(r.x1);
          ctx2d.fillStyle = rectFill;
          ctx2d.strokeStyle = curveCol;
          ctx2d.lineWidth = 1;
          ctx2d.beginPath();
          if (rule === 'trapezoid') {
            ctx2d.moveTo(rx0, yZeroPx);
            ctx2d.lineTo(rx0, sy(r.leftY));
            ctx2d.lineTo(rx1, sy(r.rightY));
            ctx2d.lineTo(rx1, yZeroPx);
          } else {
            var hVal = rule === 'left' ? r.leftY : (rule === 'right' ? r.rightY : r.midY);
            var ry = sy(hVal);
            ctx2d.rect(rx0, Math.min(ry, yZeroPx), Math.max(1, rx1 - rx0), Math.abs(yZeroPx - ry));
          }
          ctx2d.closePath();
          ctx2d.fill();
          ctx2d.stroke();
        });

        // Function curve
        ctx2d.strokeStyle = curveCol;
        ctx2d.lineWidth = 2.5;
        ctx2d.beginPath();
        analysis.samples.forEach(function(pt, i) {
          var px = sx(pt.x), py = sy(pt.y);
          if (i === 0) ctx2d.moveTo(px, py); else ctx2d.lineTo(px, py);
        });
        ctx2d.stroke();

        // Tangent line at x0
        var tSlope = analysis.exactDerivative;
        var txL = Math.max(xMin, analysis.x0 - 1.1), txR = Math.min(xMax, analysis.x0 + 1.1);
        ctx2d.strokeStyle = tangentCol;
        ctx2d.lineWidth = 2.2;
        ctx2d.beginPath();
        ctx2d.moveTo(sx(txL), sy(analysis.fx0 + tSlope * (txL - analysis.x0)));
        ctx2d.lineTo(sx(txR), sy(analysis.fx0 + tSlope * (txR - analysis.x0)));
        ctx2d.stroke();

        // Secant line through x0 and x0 + h
        if (typeof ctx2d.setLineDash === 'function') ctx2d.setLineDash([5, 4]);
        ctx2d.strokeStyle = secantCol;
        ctx2d.lineWidth = 2.2;
        ctx2d.beginPath();
        ctx2d.moveTo(sx(analysis.x0), sy(analysis.fx0));
        ctx2d.lineTo(sx(analysis.secantPoint.x), sy(analysis.secantPoint.y));
        ctx2d.stroke();
        if (typeof ctx2d.setLineDash === 'function') ctx2d.setLineDash([]);

        // Tangent & secant anchor points
        ctx2d.fillStyle = tangentCol;
        ctx2d.beginPath(); ctx2d.arc(sx(analysis.x0), sy(analysis.fx0), 5, 0, Math.PI * 2); ctx2d.fill();
        ctx2d.fillStyle = secantCol;
        ctx2d.beginPath(); ctx2d.arc(sx(analysis.secantPoint.x), sy(analysis.secantPoint.y), 5, 0, Math.PI * 2); ctx2d.fill();

        // Active stepped point highlight
        var sp = gaPoints[stepIdx];
        if (sp) {
          ctx2d.strokeStyle = ink;
          ctx2d.lineWidth = 2;
          ctx2d.beginPath(); ctx2d.arc(sx(sp.x), sy(sp.y), 7, 0, Math.PI * 2); ctx2d.stroke();
        }

        ctx2d.fillStyle = mutedInk;
        ctx2d.font = '700 12px ui-monospace, monospace';
        ctx2d.fillText('f\'(' + analysis.x0 + ')=' + analysis.exactDerivative.toFixed(3) + ' | sec(h=' + analysis.h + ')=' + analysis.secantSlope.toFixed(3), 14, H - 10);

        // Right Panel: Integral Method Error Comparison Bars
        var rxStart = splitX + 16, rW = Math.max(80, W - rxStart - 14);
        ctx2d.fillStyle = ink;
        ctx2d.font = '700 12px ui-sans-serif, system-ui, sans-serif';
        ctx2d.fillText('Integral Error vs Exact (' + analysis.exactIntegral.toFixed(4) + ')', rxStart, 22);

        var rows = [
          { name: 'Left', val: analysis.riemann.left, err: analysis.errors.left, col: secantCol },
          { name: 'Right', val: analysis.riemann.right, err: analysis.errors.right, col: isContrast ? '#ff99ff' : '#f59e0b' },
          { name: 'Mid', val: analysis.riemann.midpoint, err: analysis.errors.midpoint, col: curveCol },
          { name: 'Trap', val: analysis.riemann.trapezoid, err: analysis.errors.trapezoid, col: isContrast ? '#00ffff' : '#0284c7' },
          { name: 'Simp', val: analysis.riemann.simpson, err: analysis.errors.simpson, col: tangentCol }
        ];
        var maxErr = Math.max(1e-4, rows.reduce(function(m, r) { return Math.max(m, r.err); }, 0));
        rows.forEach(function(item, idx) {
          var rowY = 44 + idx * 38;
          ctx2d.fillStyle = ink;
          ctx2d.font = '700 12px ui-monospace, monospace';
          ctx2d.fillText(item.name + ': ' + item.val.toFixed(4) + ' (err ' + item.err.toExponential(1) + ')', rxStart, rowY);
          var barW = Math.max(3, Math.round((item.err / maxErr) * (rW - 8)));
          ctx2d.fillStyle = gridCol;
          ctx2d.fillRect(rxStart, rowY + 6, rW - 8, 10);
          ctx2d.fillStyle = item.col;
          ctx2d.fillRect(rxStart, rowY + 6, barW, 10);
        });
        ctx2d.fillStyle = mutedInk;
        ctx2d.font = '700 12px ui-monospace, monospace';
        ctx2d.fillText('f\'\'(' + analysis.x0 + ')=' + analysis.exactSecondDerivative.toFixed(2) + ' (' + analysis.concavity + ')', rxStart, H - 10);
      }, [analysis, rule, stepIdx, gaPoints, canvasSize, isDark, isContrast]);

      function getGraphAccess() {
        return (typeof window !== 'undefined' && (window.__alloGraphAccess || (window.StemLab && window.StemLab._graphAccess))) || null;
      }
      function handleDescribe() {
        var ga = getGraphAccess();
        var fallback = analysis.label + ': f\'(' + analysis.x0 + ') = ' + analysis.exactDerivative.toFixed(3) + ', secant slope (h=' + analysis.h + ') = ' + analysis.secantSlope.toFixed(3) + ', Simpson integral = ' + analysis.riemann.simpson.toFixed(4) + ' vs exact ' + analysis.exactIntegral.toFixed(4) + '.';
        if (ga && typeof ga.describeGraph === 'function') {
          var desc = ga.describeGraph(gaPoints, { name: analysis.label, xLabel: 'x', yLabel: 'f(x)' });
          var txt = (desc && desc.text) ? desc.text : fallback;
          setGaSummary(txt);
          if (typeof ga.announceNow === 'function') ga.announceNow(txt, announceToSR);
          else announceToSR(txt);
        } else {
          setGaSummary(fallback);
          announceToSR(fallback);
        }
      }
      function handleSonify() {
        var ga = getGraphAccess();
        if (!ga || typeof ga.sonifyPlan !== 'function' || typeof ga.playPlan !== 'function') {
          setGaSummary('Curve sonified across [' + analysis.a + ', ' + analysis.b + '].');
          return;
        }
        if (gaPlaying || (typeof ga.isPlaying === 'function' && ga.isPlaying('fg-calculus-curve'))) {
          if (typeof ga.stop === 'function') ga.stop();
          setGaPlaying(false);
          return;
        }
        var plan = ga.sonifyPlan(gaPoints, { name: analysis.label, xLabel: 'x', yLabel: 'f(x)' });
        ga.playPlan(plan, { key: 'fg-calculus-curve', onEnd: function() { setGaPlaying(false); } });
        setGaPlaying(true);
      }
      function handleStepKey(e) {
        var ga = getGraphAccess();
        if (ga && typeof ga.stepperKeyDown === 'function') {
          ga.stepperKeyDown(e, {
            points: gaPoints,
            index: stepIdx,
            onMove: function(nextIdx) {
              setStepIdx(nextIdx);
              var p = gaPoints[nextIdx];
              if (p) {
                var txt = (typeof ga.pointText === 'function') ? ga.pointText(p) : p.label;
                setGaSummary(txt);
                if (typeof ga.announceNow === 'function') ga.announceNow(txt, announceToSR);
              }
            }
          });
        }
      }
      function handleStepClick() {
        if (!gaPoints.length) return;
        var nextIdx = (stepIdx + 1) % gaPoints.length;
        setStepIdx(nextIdx);
        var p = gaPoints[nextIdx];
        if (p) { setGaSummary(p.label); announceToSR(p.label); }
      }

      var astPal = (typeof window !== 'undefined' && window.AlloStemTheme && typeof window.AlloStemTheme.palette === 'function')
        ? window.AlloStemTheme.palette(isContrast ? 'contrast' : (isDark ? 'dark' : 'light')) : null;
      var cardBg = isContrast ? '#000000' : (astPal ? astPal.panel : (isDark ? '#1e293b' : '#ffffff'));
      var cardInk = isContrast ? '#ffffff' : (astPal ? astPal.ink : (isDark ? '#f8fafc' : '#0f172a'));
      var cardBorder = isContrast ? '#ffff00' : (astPal ? astPal.border : (isDark ? '#334155' : '#cbd5e1'));
      var btnStyle = {
        minHeight: 44, padding: '8px 12px', borderRadius: 10, cursor: 'pointer',
        background: isContrast ? '#000000' : (astPal ? astPal.buttonBg : (isDark ? '#0f172a' : '#f1f5f9')),
        color: isContrast ? '#ffff00' : (astPal ? astPal.buttonText : cardInk),
        border: '1px solid ' + cardBorder,
        fontSize: 12, fontWeight: 700
      };
      var rules = ['left', 'right', 'midpoint', 'trapezoid'];

      return h('section', {
        'data-fg-calculus-lab': 'true',
        'aria-labelledby': 'fg-calc-heading',
        style: { marginTop: 16, padding: 14, borderRadius: 14, background: cardBg, color: cardInk, border: '1px solid ' + cardBorder }
      }, [
        h('div', { key: 'head', style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 10 } }, [
          h('div', { key: 'titles' }, [
            h('h3', { key: 'h', id: 'fg-calc-heading', style: { margin: 0, fontSize: 16, fontWeight: 800 } }, 'Secant-to-Tangent & Riemann Integral Convergence Lab'),
            h('p', { key: 'cap', id: 'fg-calc-caption', style: { margin: '4px 0 0', fontSize: 12, color: isContrast ? '#ffff00' : (astPal ? astPal.muted : (isDark ? '#cbd5e1' : '#475569')) } },
              analysis.label + ': secant slope = ' + analysis.secantSlope.toFixed(4) + ' vs tangent f\'(' + analysis.x0 + ') = ' + analysis.exactDerivative.toFixed(4) + ' | Simpson(' + analysis.simpsonIntervals + ') = ' + analysis.riemann.simpson.toFixed(5) + ' (exact ' + analysis.exactIntegral.toFixed(5) + ').')
          ]),
          h('div', { key: 'btns', style: { display: 'flex', flexWrap: 'wrap', gap: 6 } }, [
            h('button', { key: 'p-quad', type: 'button', 'data-fg-calc-preset': 'quadratic', 'aria-pressed': presetId === 'quadratic' ? 'true' : 'false', onClick: function() { setPresetId('quadratic'); }, style: btnStyle }, 'x²'),
            h('button', { key: 'p-cub', type: 'button', 'data-fg-calc-preset': 'cubic', 'aria-pressed': presetId === 'cubic' ? 'true' : 'false', onClick: function() { setPresetId('cubic'); }, style: btnStyle }, 'x³ − 3x'),
            h('button', { key: 'p-sin', type: 'button', 'data-fg-calc-preset': 'sine', 'aria-pressed': presetId === 'sine' ? 'true' : 'false', onClick: function() { setPresetId('sine'); }, style: btnStyle }, 'sin(x)'),
            h('button', { key: 'shrink-h', type: 'button', 'data-fg-calc-shrink-h': 'true', onClick: function() { setHIdx(function(i) { return (i + 1) % hChoices.length; }); }, style: btnStyle }, 'Shrink h (' + curH + ')'),
            h('button', { key: 'cycle-n', type: 'button', 'data-fg-calc-intervals': 'true', onClick: function() { setIntervals(function(n) { return n >= 64 ? 4 : n * 2; }); }, style: btnStyle }, 'Intervals n=' + intervals),
            h('button', { key: 'cycle-rule', type: 'button', 'data-fg-calc-rule': 'true', onClick: function() { setRule(function(r) { return rules[(rules.indexOf(r) + 1) % rules.length]; }); }, style: btnStyle }, 'Rule: ' + rule),
            h('button', { key: 'desc', type: 'button', 'data-fg-ga-describe': 'true', onClick: handleDescribe, style: btnStyle }, 'Describe curve'),
            h('button', { key: 'son', type: 'button', 'data-fg-ga-sonify': 'true', 'aria-pressed': gaPlaying ? 'true' : 'false', onClick: handleSonify, style: btnStyle }, gaPlaying ? 'Stop sound' : 'Sonify curve'),
            h('button', { key: 'step', type: 'button', 'data-fg-ga-step': 'true', onClick: handleStepClick, onKeyDown: handleStepKey, style: btnStyle }, 'Step curve')
          ])
        ]),
        h('div', { key: 'wrap', ref: wrapRef, style: { width: '100%', minWidth: 0 } },
          h('canvas', {
            ref: canvasRef,
            role: 'img',
            'aria-labelledby': 'fg-calc-heading fg-calc-caption',
            'data-fg-calc-canvas': 'true',
            'data-fg-calc-dpr': String(dpr),
            style: { width: '100%', height: canvasSize.h + 'px', display: 'block', borderRadius: 10, border: '1px solid ' + cardBorder }
          })
        ),
        gaSummary ? h('p', { key: 'sum', role: 'status', 'aria-live': 'polite', style: { margin: '8px 0 0', fontSize: 12, fontWeight: 700 } }, gaSummary) : null
      ]);
    }
    _fgCalcCanvasCache = { react: React, comp: FuncGrapherCalculusCanvas };
    return FuncGrapherCalculusCanvas;
  }
  var fg3dStudy = {
      attr: 'data-funcgrapher-3d', rot: { x: 22, y: -22 }, fov: 33, fitSlack: 1.18,
      lights: function (T, scene) { window.StemLab.studyLights(T, scene, 0.96); },
      build: function (T, S, m) {
        var hc = !!m.hc;
        var shade = window.StemLab.studyBackdrop(T, S, hc ? 0 : 0x071024, hc ? 0 : 0x16294b);
        shade(0, -1.65, 0, 4.4, 2.8, 0.45);
        var x0 = m.xMin, x1 = m.xMax, y0 = m.yMin, y1 = m.yMax;
        var xs = Math.max(0.01, x1 - x0), ys = Math.max(0.01, y1 - y0);
        var xMap = function (x) { return ((x - x0) / xs - 0.5) * 5.8; };
        var yMap = function (y) { return ((y - y0) / ys - 0.5) * 3.0; };
        var yZero = yMap(0);
        var clampedZero = Math.max(-1.6, Math.min(1.6, yZero));
        // Translucent horizontal y=0 plane
        var plane = new T.Mesh(new T.BoxGeometry(6.2, 0.03, m.revolve ? 3.2 : 2.6), new T.MeshStandardMaterial({ color: hc ? 0x111100 : 0x0f2544, transparent: true, opacity: hc ? 0.5 : 0.42, depthWrite: false, roughness: 0.9 }));
        plane.position.set(0, clampedZero, 0); S.model.add(plane);
        // Coordinate axes
        var axisMat = new T.MeshStandardMaterial({ color: hc ? 0xffff00 : 0x94a3b8, roughness: 0.5 });
        var xAxis = new T.Mesh(new T.CylinderGeometry(0.018, 0.018, 6.2, 8), axisMat); xAxis.rotation.z = Math.PI / 2; xAxis.position.set(0, clampedZero, 0); S.model.add(xAxis);
        var yAxis = new T.Mesh(new T.CylinderGeometry(0.018, 0.018, 3.2, 8), axisMat); yAxis.position.set(xMap(Math.max(x0, Math.min(x1, 0))), 0, 0); S.model.add(yAxis);

        var pts = m.pts || [];
        if (m.revolve) {
          // 270-degree cutaway solid of revolution around y=0 axis
          var run = [];
          var flushLathe = function () {
            if (run.length < 2 || !T.LatheGeometry) { run = []; return; }
            var lPts = [new T.Vector2(0.001, run[0].x)].concat(run.map(function (q) { return new T.Vector2(Math.max(0.008, Math.abs(q.y - clampedZero)), q.x); })).concat([new T.Vector2(0.001, run[run.length - 1].x)]);
            var lathe = new T.Mesh(new T.LatheGeometry(lPts, 32, 0, Math.PI * 1.5), new T.MeshStandardMaterial({ color: hc ? 0x00ffff : 0x6366f1, emissive: hc ? 0x006666 : 0x312e81, emissiveIntensity: 0.25, transparent: true, opacity: 0.72, side: T.DoubleSide, roughness: 0.35, metalness: 0.15 }));
            lathe.rotation.z = -Math.PI / 2;
            lathe.position.set(0, clampedZero, 0);
            S.model.add(lathe);
            run = [];
          };
          pts.forEach(function (p) { if (p[1] == null) flushLathe(); else run.push({ x: xMap(p[0]), y: yMap(p[1]) }); });
          flushLathe();
        } else {
          // Extruded 3D ribbon walls (main f(x) + optional compare g(x))
          var drawRibbon = function (idx, zOff, posHex, negHex) {
            var segPos = [], segNeg = [], tubeRuns = [[]];
            for (var i = 0; i < pts.length - 1; i++) {
              var v0 = pts[i][idx], v1 = pts[i + 1][idx];
              if (v0 == null || v1 == null) { if (tubeRuns[tubeRuns.length - 1].length) tubeRuns.push([]); continue; }
              var px0 = xMap(pts[i][0]), px1 = xMap(pts[i + 1][0]);
              var py0 = yMap(v0), py1 = yMap(v1);
              var arr = ((v0 + v1) / 2 >= 0) ? segPos : segNeg;
              arr.push(px0, clampedZero, zOff, px1, clampedZero, zOff, px1, py1, zOff, px0, clampedZero, zOff, px1, py1, zOff, px0, py0, zOff);
              if (!tubeRuns[tubeRuns.length - 1].length) tubeRuns[tubeRuns.length - 1].push(new T.Vector3(px0, py0, zOff));
              tubeRuns[tubeRuns.length - 1].push(new T.Vector3(px1, py1, zOff));
            }
            [[segPos, posHex], [segNeg, negHex]].forEach(function (pair) {
              if (!pair[0].length) return;
              var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pair[0], 3)); g.computeVertexNormals();
              S.model.add(new T.Mesh(g, new T.MeshStandardMaterial({ color: pair[1], emissive: pair[1], emissiveIntensity: 0.2, transparent: true, opacity: 0.56, side: T.DoubleSide, roughness: 0.45 })));
            });
            if (T.TubeGeometry && T.CatmullRomCurve3) {
              tubeRuns.forEach(function (tr) {
                if (tr.length < 2) return;
                S.model.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(tr), Math.min(64, tr.length * 2), 0.048, 8, false), new T.MeshStandardMaterial({ color: posHex, emissive: posHex, emissiveIntensity: 0.5, roughness: 0.25 })));
              });
            }
          };
          drawRibbon(1, 0, hc ? 0xffff00 : 0x818cf8, hc ? 0x00ffff : 0xf43f5e);
          if (m.compare) drawRibbon(2, -0.85, hc ? 0x00ff00 : 0xf59e0b, hc ? 0x00ff00 : 0xd97706);
        }
        // Root, y-intercept, and critical point pins (honoring quiz anti-leak flags!)
        var mkPin = function (x, y, hex, z) {
          var p = new T.Mesh(new T.SphereGeometry(0.088, 12, 10), new T.MeshStandardMaterial({ color: hex, emissive: hex, emissiveIntensity: 0.65 }));
          p.position.set(xMap(x), yMap(y), z || 0); S.model.add(p);
        };
        if (!m.hideRoots) (m.roots || []).slice(0, 6).forEach(function (r) { mkPin(r, 0, hc ? 0x00ffff : 0xef4444, 0); });
        if (!m.hideYInt && m.yInt != null && m.yInt >= y0 && m.yInt <= y1) mkPin(0, m.yInt, hc ? 0x00ff00 : 0x22c55e, 0);
        if (!m.quizLeaks) (m.crits || []).slice(0, 4).forEach(function (c) { mkPin(c.x, c.y, c.kind === 'max' ? 0xc084fc : 0x22d3ee, 0); });
        var mkLbl = window.StemLab.makeStudyLabel;
        if (mkLbl) {
          var lEq = mkLbl(T, m.eqLabel, { pos: (m.compare && m.eq2Label && !m.revolve) ? [-1.25, 1.95, 0.15] : [0, 1.85, 0], color: '#e0e7ff', border: '#818cf8', height: 0.27, hc: hc });
          var lZ = mkLbl(T, 'y = 0', { pos: [2.75, clampedZero + 0.24, 0.9], color: '#cbd5e1', border: '#64748b', height: 0.22, hc: hc });
          if (lEq) S.model.add(lEq); if (lZ) S.model.add(lZ);
          if (m.compare && m.eq2Label && !m.revolve) {
            var lEq2 = mkLbl(T, m.eq2Label, { pos: [1.35, 1.55, -0.85], color: '#fde68a', border: '#f59e0b', height: 0.24, hc: hc });
            if (lEq2) S.model.add(lEq2);
          }
        }
        S.target.set(0, 0.05, 0);
        S.fitPts = [
          new T.Vector3(-3.2, -1.65, -1.5), new T.Vector3(3.2, -1.65, 1.5),
          new T.Vector3(-3.1, 2.0, 1.4), new T.Vector3(3.1, 2.0, -1.4)
        ];
      }
    };
  function FuncGrapherSheetExportBar(p) {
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
        : { background: '#eef2ff', color: '#3730a3', border: '1px solid #4f46e5', borderRadius: 10, minHeight: 44, padding: '8px 14px', fontWeight: 700, fontSize: 13, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 });
    return R.createElement('div', {
      'data-funcgrapher-sheet-bar': '1',
      style: { display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 8, padding: '8px 4px', marginTop: 10, flexWrap: 'wrap' }
    },
      R.createElement('button', {
        type: 'button',
        'data-print-sheet': '1',
        'data-funcgrapher-export': 'sheet',
        onClick: p.onExport,
        'aria-label': p.ariaLabel,
        title: p.ariaLabel,
        style: btnStyle
      }, p.label)
    );
  }

  window.StemLab.registerTool('funcGrapher', {
    themeMode: 'native',
    icon: '📈',
    label: 'Function Grapher',
    desc: 'Graph and explore mathematical functions interactively',
    color: 'indigo',
    category: 'math',
    _engine: FUNCGRAPHER_ENGINE,
    questHooks: [
      { id: 'try_5_families', label: 'Explore 5 function families', icon: '📈', check: function(d) { var ft = d && d.familiesTried && typeof d.familiesTried === 'object' && !Array.isArray(d.familiesTried) ? d.familiesTried : {}; return Object.keys(ft).length >= 5; }, progress: function(d) { var ft = d && d.familiesTried && typeof d.familiesTried === 'object' && !Array.isArray(d.familiesTried) ? d.familiesTried : {}; return Object.keys(ft).length + '/5 families'; } },
      { id: 'challenge_5', label: 'Answer 5 challenges correctly', icon: '🎯', check: function(d) { return (d && typeof d.fgScore === 'number' && isFinite(d.fgScore) ? d.fgScore : 0) >= 5; }, progress: function(d) { return (d && typeof d.fgScore === 'number' && isFinite(d.fgScore) ? d.fgScore : 0) + '/5 correct'; } },
      { id: 'myth_3', label: 'Bust 3 function myths (True or False)', icon: '🧠', check: function(d) { return (d && typeof d.fgMythsDone === 'number' && isFinite(d.fgMythsDone) ? d.fgMythsDone : 0) >= 3; }, progress: function(d) { return (d && typeof d.fgMythsDone === 'number' && isFinite(d.fgMythsDone) ? d.fgMythsDone : 0) + '/3 myths'; } },
      { id: 'use_overlays', label: 'Reveal the derivative and area overlays', icon: '📉', check: function(d) { var o = d && d.overlaysUsed && typeof d.overlaysUsed === 'object' ? d.overlaysUsed : {}; return !!(o.deriv && o.area); }, progress: function(d) { var o = d && d.overlaysUsed && typeof d.overlaysUsed === 'object' ? d.overlaysUsed : {}; return ((o.deriv ? 1 : 0) + (o.area ? 1 : 0)) + '/2 overlays'; } }
    ],
    render: function(ctx) {
      // The view row, the preset heading and the legend sit on the HOST
      // surface - white in light and dark, pure BLACK in the contrast theme,
      // where each measured 2.77:1.
      var isContrast = !!(ctx.isContrast || ctx.theme === 'contrast');
      var onHostInk = isContrast ? " text-white" : "";
      // Aliases — maps ctx properties to original variable names
      var React = ctx.React;
      var h = React.createElement;
      var fgCvdSafe = !!(ctx.toolData && ctx.toolData.funcGrapher && ctx.toolData.funcGrapher._cvdPalette);
      var labToolData = ctx.toolData;
      var setLabToolData = ctx.setToolData;
      var setStemLabTool = ctx.setStemLabTool;
      var setStemLabTab = ctx.setStemLabTab;
      var stemLabTab = ctx.stemLabTab || 'explore';
      var stemLabTool = ctx.stemLabTool;
      var toolSnapshots = ctx.toolSnapshots;
      var setToolSnapshots = ctx.setToolSnapshots;
      var addToast = ctx.addToast;
      var t = (ctx.t && function(k, fb) { var v; try { v = (typeof ctx.t === 'function') ? ctx.t(k, fb) : null; } catch (e) { v = null; } return (v == null || v === k || v === '') ? (fb != null ? fb : k) : v; }) || function(k, fb) { return fb != null ? fb : k; };
      var __alloT = function (k, fb) { var v; try { v = (typeof ctx.t === "function") ? ctx.t(k, fb) : null; } catch (e) { v = null; } return (v == null || v === k || v === '') ? (fb != null ? fb : k) : v; };
      var ArrowLeft = ctx.icons.ArrowLeft;
      var Calculator = ctx.icons.Calculator;
      var Sparkles = ctx.icons.Sparkles;
      var X = ctx.icons.X;
      var GripVertical = ctx.icons.GripVertical;
      var announceToSR = ctx.announceToSR;
      var awardStemXP = ctx.awardXP;
      var getStemXP = ctx.getXP;
      var stemCelebrate = ctx.celebrate;
      var stemBeep = ctx.beep;
      var rawCallGemini = ctx.callGemini;
      var fgHostAiUsable = true;
      try {
        if (typeof window !== 'undefined' && typeof window.__alloAiUsable !== 'undefined') {
          fgHostAiUsable = typeof window.__alloAiUsable === 'function' ? !!window.__alloAiUsable('text', rawCallGemini) : !!window.__alloAiUsable;
        }
      } catch (e) { fgHostAiUsable = false; }
      var fgAiAllowed = (typeof rawCallGemini === 'function')
        && ctx.aiAvailable !== false
        && ctx.aiHintsEnabled !== false
        && !rawCallGemini._alloQrBlocked
        && !(typeof window !== 'undefined' && window.__alloStudentAiDisabled)
        && !(typeof window !== 'undefined' && window.__alloAiSecretsLocked)
        && fgHostAiUsable;
      var callGemini = fgAiAllowed ? rawCallGemini : null;
      var callTTS = ctx.callTTS;
      var callImagen = ctx.callImagen;
      var gradeLevel = ctx.gradeLevel;
      var srOnly = ctx.srOnly;
      var a11yClick = ctx.a11yClick;
      var canvasA11yDesc = ctx.canvasA11yDesc;
      var props = ctx.props;
      var canvasNarrate = ctx.canvasNarrate;
      var reduceMotion = !!(ctx && ctx.reduceMotion);
      var isEmbedded = !!(ctx && ctx.embedded);
      function fgReadAloud(text) {
        var msg = String(text || '').trim();
        if (!msg || isFgGlobalMuted() || typeof callTTS !== 'function') return false;
        try {
          var res = callTTS(msg, undefined, undefined, { force: true });
          if (res && typeof res.catch === 'function') res.catch(function() {});
          return true;
        } catch (e) { return false; }
      }

      // ── Tool body (funcGrapher) ──
      return (function() {
          var DEFAULT_FG = {
            type: 'linear', a: 1, b: 0, c: 0,
            showDeriv: false, showArea: false,
            traceX: 0, showTable: false, showLearn: false,
            compare: false, compareType: 'linear', compareA: 1, compareB: 0, compareC: 0,
            aiExplain: '', aiExplainLoading: false
          };
          const d = Object.assign({}, DEFAULT_FG, (labToolData && labToolData.funcGrapher && typeof labToolData.funcGrapher === 'object') ? labToolData.funcGrapher : {});
          if (typeof d.a !== 'number' || !Number.isFinite(d.a)) d.a = DEFAULT_FG.a;
          if (typeof d.b !== 'number' || !Number.isFinite(d.b)) d.b = DEFAULT_FG.b;
          if (typeof d.c !== 'number' || !Number.isFinite(d.c)) d.c = DEFAULT_FG.c;
          if (typeof d.compareA !== 'number' || !Number.isFinite(d.compareA)) d.compareA = DEFAULT_FG.compareA;
          if (typeof d.compareB !== 'number' || !Number.isFinite(d.compareB)) d.compareB = DEFAULT_FG.compareB;
          if (typeof d.compareC !== 'number' || !Number.isFinite(d.compareC)) d.compareC = DEFAULT_FG.compareC;

          // ── Canvas narration: init ──
          if (typeof canvasNarrate === 'function') {
            canvasNarrate('funcGrapher', 'init', {
              first: 'Function Grapher loaded. Plot mathematical functions, explore transformations, and visualize equations on an interactive coordinate plane.',
              repeat: 'Function Grapher active.',
              terse: 'Grapher.'
            }, { debounce: 800 });
          }

          const upd = (key, val) => setLabToolData(prev => ({ ...prev, funcGrapher: { ...DEFAULT_FG, ...(prev && prev.funcGrapher), [key]: val } }));

          // ── Theme + grade band (shared pattern with waterCycle) ──
          var isContrast = !!(ctx.isContrast || ctx.theme === 'contrast');
          var isDark = !isContrast && !!(ctx.isDark || ctx.theme === 'dark');
          var GRADE_BANDS = ['K-2', '3-5', '6-8', '9-12'];
          function getGradeBand() {
            var ov = d.fgGradeOverride;
            if (ov && GRADE_BANDS.indexOf(ov) >= 0) return ov;
            var gl = String(gradeLevel || '5th Grade').toLowerCase();
            if (/k|1st|2nd|pre/.test(gl)) return 'K-2';
            if (/3rd|4th|5th/.test(gl)) return '3-5';
            if (/6th|7th|8th/.test(gl)) return '6-8';
            if (/9th|10|11|12|high/.test(gl)) return '9-12';
            return '3-5';
          }
          var gradeBand = getGradeBand();

          // Type setter that also feeds the try_5_families quest hook
          function setFnType(tid) {
            setLabToolData(function(prev) {
              var cur = Object.assign({}, DEFAULT_FG, prev && prev.funcGrapher);
              var prevTried = cur.familiesTried && typeof cur.familiesTried === 'object' && !Array.isArray(cur.familiesTried) ? cur.familiesTried : {};
              var nextTried = Object.assign({}, prevTried);
              nextTried[tid] = true;
              return Object.assign({}, prev, { funcGrapher: Object.assign({}, cur, { type: tid, familiesTried: nextTried }) });
            });
          }

          const W = 440, H = 320, pad = 45;

          const rawRange = d.range || {};
          const finiteBound = (key, fallback) => Number.isFinite(rawRange[key]) ? rawRange[key] : fallback;
          let xMin = finiteBound('xMin', -10), xMax = finiteBound('xMax', 10);
          let yMin = finiteBound('yMin', -10), yMax = finiteBound('yMax', 10);
          if (!(xMax > xMin)) { xMin = -10; xMax = 10; }
          if (!(yMax > yMin)) { yMin = -10; yMax = 10; }

          const xR = { xMin: xMin, xMax: xMax };

          const yR = { yMin: yMin, yMax: yMax };

          const toSX = x => pad + ((x - xR.xMin) / (xR.xMax - xR.xMin)) * (W - 2 * pad);

          const toSY = y => (H - pad) - ((y - yR.yMin) / (yR.yMax - yR.yMin)) * (H - 2 * pad);

          // ── Comparison function evaluator ──
          const evalF2 = d.compare ? function(x) {
            // typeof check, not ||: a2 = 0 must eval as 0 so the curve matches its printed equation
            var ct = d.compareType || 'linear', ca = (typeof d.compareA === 'number' ? d.compareA : 1), cb = d.compareB || 0, cc = d.compareC || 0;
            if (ct === 'linear') return ca * x + cb;
            if (ct === 'quadratic') return ca * x * x + cb * x + cc;
            if (ct === 'trig') return ca * Math.sin(cb * x + cc);
            if (ct === 'cubic') return ca * x * x * x + cb * x + cc;
            if (ct === 'exponential') return ca * Math.pow(Math.E, cb * x) + cc;
            if (ct === 'absolute') return ca * Math.abs(x + cb) + cc;
            if (ct === 'sqrt') return ca * Math.sqrt(x + cb) + cc;
            if (ct === 'log') return ca * Math.log(x + cb) + cc;
            if (ct === 'rational') return ca / (x + cb) + cc;
            return ca * x + cb;
          } : null;



          // Evaluate functions

          const evalF = x => {

            if (d.type === 'linear') return d.a * x + d.b;

            if (d.type === 'quadratic') return d.a * x * x + d.b * x + d.c;

            if (d.type === 'trig') return d.a * Math.sin(d.b * x + d.c);

            if (d.type === 'cubic') return d.a * x * x * x + d.b * x + d.c;

            if (d.type === 'exponential') return d.a * Math.pow(Math.E, d.b * x) + d.c;

            if (d.type === 'absolute') return d.a * Math.abs(x + d.b) + d.c;

            if (d.type === 'sqrt') return d.a * Math.sqrt(x + d.b) + d.c;   // domain x ≥ −b; NaN outside (auto-skipped)

            if (d.type === 'log') return d.a * Math.log(x + d.b) + d.c;     // natural log; domain x > −b

            if (d.type === 'rational') return d.a / (x + d.b) + d.c;        // vertical asymptote at x = −b

            return d.a * x + d.b;

          };

          // Analytic derivatives for the supported function families

          const evalDeriv = x => {
            if(!Number.isFinite(evalF(x)))return NaN;
            if(d.type==='quadratic')return 2*d.a*x+d.b;
            if(d.type==='cubic')return 3*d.a*x*x+d.b;
            if(d.type==='trig')return d.a*d.b*Math.cos(d.b*x+d.c);
            if(d.type==='exponential')return d.a*d.b*Math.exp(d.b*x);
            if(d.type==='absolute')return x+d.b===0?(d.a===0?0:NaN):d.a*Math.sign(x+d.b);
            if(d.type==='sqrt')return x+d.b>0?d.a/(2*Math.sqrt(x+d.b)):NaN;
            if(d.type==='log')return d.a/(x+d.b);
            if(d.type==='rational')return -d.a/((x+d.b)*(x+d.b));
            return d.a;
          };

          // Tangent line at trace point
          var traceCandidate = Number.isFinite(d.traceX) ? d.traceX : Math.max(xR.xMin, Math.min(xR.xMax, 0));
          var traceX = Math.max(xR.xMin, Math.min(xR.xMax, traceCandidate));
          var traceY = evalF(traceX);
          var traceSlope = evalDeriv(traceX);
          var tangentInRange = Number.isFinite(traceSlope) && traceY >= yR.yMin && traceY <= yR.yMax;



          // Generate curve points

          // Curve as break-aware SEGMENTS: any invalid/out-of-range sample ends the current
          // segment so a discontinuity (e.g. a rational's vertical asymptote, or a domain edge of
          // sqrt/log) does NOT draw a spurious connecting line. Each segment renders as its own polyline.
          const segments = [];
          var curSeg = null;

          // The derivative and comparison overlays need the same break-awareness as the
          // main curve: a rational's asymptote (or a domain edge) must END the segment,
          // not get bridged by a spurious connecting line.
          const derivSegs = [];
          var curDSeg = null;

          const areaPts = [];

          const compareSegs = [];
          var curCSeg = null;

          var fgPrevSampleX = null;
          for (var px = 0; px <= W - 2 * pad; px += 2) {

            var x = xR.xMin + (px / (W - 2 * pad)) * (xR.xMax - xR.xMin);

            // A rational's pole at x = -b can fall BETWEEN two samples whose values are
            // both in range (0.5/x: -8.75 then 8.75); that pair must not be joined.
            if (fgPrevSampleX !== null) {
              if (d.type === 'rational' && (x + d.b) * (fgPrevSampleX + d.b) <= 0) { curSeg = null; curDSeg = null; }
              if (evalF2 && d.compareType === 'rational' && (x + (d.compareB || 0)) * (fgPrevSampleX + (d.compareB || 0)) <= 0) curCSeg = null;
            }
            fgPrevSampleX = x;

            var y = evalF(x);

            var dy = evalDeriv(x);

            if (isFinite(y) && y >= yR.yMin && y <= yR.yMax) { if (!curSeg) { curSeg = []; segments.push(curSeg); } curSeg.push(toSX(x) + ',' + toSY(y)); } else { curSeg = null; }

            if (isFinite(dy) && dy >= yR.yMin && dy <= yR.yMax) { if (!curDSeg) { curDSeg = []; derivSegs.push(curDSeg); } curDSeg.push(toSX(x) + ',' + toSY(dy)); } else { curDSeg = null; }

            if (d.showArea && y >= yR.yMin && y <= yR.yMax && x >= 0) areaPts.push({ sx: toSX(x), sy: toSY(y) });

            if (evalF2) { var y2c = evalF2(x); if (isFinite(y2c) && y2c >= yR.yMin && y2c <= yR.yMax) { if (!curCSeg) { curCSeg = []; compareSegs.push(curCSeg); } curCSeg.push(toSX(x) + ',' + toSY(y2c)); } else { curCSeg = null; } }

          }



          // Roots come from the shared root engine (the calculator's scanner): the chips, the
          // description and the sound all use this one list, window-edge roots included.
          var roots = [];
          var fgCore = graphAccess;
          var fgZeros = fgCore && fgCore.zerosOf ? fgCore.zerosOf(evalF, xR.xMin, xR.xMax) : { xs: [] };
          roots = (fgZeros.xs || []).slice();

          // Critical points (extrema): where f'(x) changes sign — local max/min
          var critPts = [];
          var critStep = Math.max(0.05, (xR.xMax - xR.xMin) / 400);
          for (var cx2 = xR.xMin; cx2 < xR.xMax; cx2 += critStep) {
            var d1 = evalDeriv(cx2), d2 = evalDeriv(cx2 + critStep);
            if (d1 * d2 < 0) {
              // Bisect on the sign of f': linear interpolation put the |x| corner 0.025 off,
              // labelled "min (-0.0, 0.03)" instead of (0, 0).
              var fgBisLo = cx2, fgBisHi = cx2 + critStep;
              for (var fgBisI = 0; fgBisI < 60; fgBisI++) { var fgBisMid = (fgBisLo + fgBisHi) / 2; if (evalDeriv(fgBisMid) * d1 > 0) fgBisLo = fgBisMid; else fgBisHi = fgBisMid; }
              var cpX = (fgBisLo + fgBisHi) / 2;
              if (Math.abs(cpX) < 1e-9) cpX = 0;
              var cpY = evalF(cpX);
              if (cpY >= yR.yMin && cpY <= yR.yMax && cpX >= xR.xMin && cpX <= xR.xMax) {
                critPts.push({ x: cpX, y: cpY, kind: d1 > 0 ? 'max' : 'min' });
              }
            }
          }
          // Touching roots (x², |x|, sin x − 1) come from the engine's |f| minimum search.

          // Numerical integral of f from 0 to xR.xMax (trapezoidal) — shown when Area is on
          var integral0ToMax = 0;
          var integralDefined = xR.xMax >= 0;
          var integralReason = xR.xMax < 0 ? __alloT('stem.funcgrapher.integral_nonnegative_endpoint','Choose a right endpoint at or above 0 for this overlay.') : '';
          if (d.showArea && xR.xMax > 0) {
            // A rational's asymptote inside [0, xMax] makes the integral improper and
            // divergent — no finite number is honest there.
            if (d.type === 'rational' && (-d.b) >= 0 && (-d.b) <= xR.xMax) {integralDefined = false;integralReason=d.a===0?__alloT('stem.funcgrapher.integral_undefined_point','The expression is undefined at a point in this interval.'):__alloT('stem.funcgrapher.integral_pole','The integral diverges at the vertical asymptote.');}
            if((d.type==='sqrt'&&d.b<0)||(d.type==='log'&&d.b<=0)){integralDefined=false;integralReason=__alloT('stem.funcgrapher.integral_domain_limit','The interval includes values outside the real domain or an endpoint requiring an improper-integral calculation.');}
            var iSteps = 200, iLo = 0, iHi = xR.xMax;
            var iH = (iHi - iLo) / iSteps;
            for (var ii = 0; ii < iSteps; ii++) {
              var xa = iLo + ii * iH, xb = xa + iH;
              var fa = evalF(xa), fb = evalF(xb);
              if (!Number.isFinite(fa) || !Number.isFinite(fb)) {
                if (integralDefined) integralReason = __alloT('stem.funcgrapher.integral_numeric_range','A sampled value is outside the numerical range. Try a smaller interval or coefficients.');
                integralDefined = false; break;
              }
              integral0ToMax += (fa + fb) * iH / 2;
            }
            if (!Number.isFinite(integral0ToMax)) { integralDefined = false; integralReason = __alloT('stem.funcgrapher.integral_numeric_range','A sampled value is outside the numerical range. Try a smaller interval or coefficients.'); }
          }



          // Y-intercept

          var yIntercept = evalF(0);

          // Comparison intersections (f(x) = g(x)) when compare mode is active
          var compareIntersections = [];
          if (d.compare && evalF2) {
            var cmpStep = Math.max(0.05, (xR.xMax - xR.xMin) / 260);
            var ySpanCmp = Math.max(1, yR.yMax - yR.yMin);
            for (var cix = xR.xMin; cix < xR.xMax && compareIntersections.length < 6; cix += cmpStep) {
              var cia = evalF(cix) - evalF2(cix);
              var cib = evalF(cix + cmpStep) - evalF2(cix + cmpStep);
              if (isFinite(cia) && isFinite(cib) && Math.abs(cia - cib) < ySpanCmp * 2 && cia * cib <= 0) {
                var loI = cix, hiI = cix + cmpStep, fLo = cia;
                for (var bi = 0; bi < 24; bi++) {
                  var midI = (loI + hiI) * 0.5;
                  var fMid = evalF(midI) - evalF2(midI);
                  if (!isFinite(fMid)) break;
                  if (fMid * fLo <= 0) hiI = midI; else { loI = midI; fLo = fMid; }
                }
                var ixFin = (loI + hiI) * 0.5;
                var iyFin = evalF(ixFin);
                var iyFin2 = evalF2(ixFin);
                if (isFinite(iyFin) && isFinite(iyFin2) && Math.abs(iyFin - iyFin2) < ySpanCmp * 0.04 && iyFin >= yR.yMin && iyFin <= yR.yMax) {
                  var dup = false;
                  for (var di = 0; di < compareIntersections.length; di++) {
                    if (Math.abs(compareIntersections[di].x - ixFin) < cmpStep * 0.9) { dup = true; break; }
                  }
                  if (!dup) compareIntersections.push({ x: ixFin, y: iyFin });
                }
              }
            }
          }



          // Build equation string (clean formatting — suppress ×1, +0, etc.)
          function fmtCoeff(val, varPart, isFirst) {
            if (val === 0) return '';
            var s = '';
            if (isFirst) {
              if (val === -1 && varPart) s = '-';
              else if (val === 1 && varPart) s = '';
              else s = '' + val;
            } else {
              if (val < 0) {
                if (val === -1 && varPart) s = ' - ';
                else s = ' - ' + Math.abs(val);
              } else {
                if (val === 1 && varPart) s = ' + ';
                else s = ' + ' + val;
              }
            }
            return s + varPart;
          }
          function fmtConst(val, isFirst) {
            if (val === 0) return '';
            if (isFirst) return '' + val;
            return val < 0 ? ' - ' + Math.abs(val) : ' + ' + val;
          }

          var eqStr = 'f(x) = ';
          if (d.type === 'linear') {
            var parts = fmtCoeff(d.a, 'x', true) + fmtConst(d.b, d.a === 0);
            eqStr += parts || '0';
          } else if (d.type === 'quadratic') {
            var parts = fmtCoeff(d.a, 'x\u00B2', true) + fmtCoeff(d.b, 'x', d.a === 0) + fmtConst(d.c, d.a === 0 && d.b === 0);
            eqStr += parts || '0';
          } else if (d.type === 'trig') {
            var amp = d.a === 1 ? '' : d.a === -1 ? '-' : '' + d.a;
            var freq = d.b === 1 ? 'x' : d.b === -1 ? '-x' : d.b + 'x';
            var phase = d.c === 0 ? '' : d.c > 0 ? ' + ' + d.c : ' - ' + Math.abs(d.c);
            eqStr += amp + 'sin(' + freq + phase + ')';
          } else if (d.type === 'cubic') {
            var parts = fmtCoeff(d.a, 'x\u00B3', true) + fmtCoeff(d.b, 'x', d.a === 0) + fmtConst(d.c, d.a === 0 && d.b === 0);
            eqStr += parts || '0';
          } else if (d.type === 'exponential') {
            var amp = d.a === 1 ? '' : d.a === -1 ? '-' : '' + d.a;
            var exp = d.b === 1 ? 'x' : d.b === -1 ? '-x' : d.b + 'x';
            eqStr += amp + 'e^(' + exp + ')' + fmtConst(d.c, false);
          } else if (d.type === 'absolute') {
            var amp = d.a === 1 ? '' : d.a === -1 ? '-' : '' + d.a;
            var inner = d.b === 0 ? 'x' : d.b > 0 ? 'x + ' + d.b : 'x - ' + Math.abs(d.b);
            eqStr += amp + '|' + inner + '|' + fmtConst(d.c, false);
          } else if (d.type === 'sqrt') {
            var amp = d.a === 1 ? '' : d.a === -1 ? '-' : '' + d.a;
            var inner = d.b === 0 ? 'x' : d.b > 0 ? 'x + ' + d.b : 'x - ' + Math.abs(d.b);
            eqStr += amp + '√(' + inner + ')' + fmtConst(d.c, false);
          } else if (d.type === 'log') {
            var amp = d.a === 1 ? '' : d.a === -1 ? '-' : '' + d.a;
            var inner = d.b === 0 ? 'x' : d.b > 0 ? 'x + ' + d.b : 'x - ' + Math.abs(d.b);
            eqStr += amp + 'ln(' + inner + ')' + fmtConst(d.c, false);
          } else if (d.type === 'rational') {
            var num = d.a === -1 ? '-1' : '' + d.a;
            var inner = d.b === 0 ? 'x' : d.b > 0 ? 'x + ' + d.b : 'x - ' + Math.abs(d.b);
            eqStr += num + '/(' + inner + ')' + fmtConst(d.c, false);
          }

          // Build comparison equation string
          var eqStr2 = '';
          if (d.compare) {
            var ca = (typeof d.compareA === 'number' ? d.compareA : 1), cb = d.compareB || 0, cc = d.compareC || 0, ct = d.compareType || 'linear';
            eqStr2 = 'g(x) = ';
            if (ct === 'linear') { var p = fmtCoeff(ca, 'x', true) + fmtConst(cb, ca === 0); eqStr2 += p || '0'; }
            else if (ct === 'quadratic') { var p = fmtCoeff(ca, 'x\u00B2', true) + fmtCoeff(cb, 'x', ca === 0) + fmtConst(cc, ca === 0 && cb === 0); eqStr2 += p || '0'; }
            else if (ct === 'trig') { eqStr2 += (ca === 1 ? '' : ca === -1 ? '-' : ca) + 'sin(' + (cb === 1 ? 'x' : cb + 'x') + (cc === 0 ? '' : cc > 0 ? ' + ' + cc : ' - ' + Math.abs(cc)) + ')'; }
            else if (ct === 'cubic') { var p = fmtCoeff(ca, 'x\u00B3', true) + fmtCoeff(cb, 'x', ca === 0) + fmtConst(cc, ca === 0 && cb === 0); eqStr2 += p || '0'; }
            else if (ct === 'exponential') { eqStr2 += (ca === 1 ? '' : ca) + 'e^(' + (cb === 1 ? 'x' : cb + 'x') + ')' + fmtConst(cc, false); }
            else if (ct === 'absolute') { eqStr2 += (ca === 1 ? '' : ca) + '|' + (cb === 0 ? 'x' : cb > 0 ? 'x + ' + cb : 'x - ' + Math.abs(cb)) + '|' + fmtConst(cc, false); }
            else if (ct === 'sqrt') { eqStr2 += (ca === 1 ? '' : ca === -1 ? '-' : ca) + '√(' + (cb === 0 ? 'x' : cb > 0 ? 'x + ' + cb : 'x - ' + Math.abs(cb)) + ')' + fmtConst(cc, false); }
            else if (ct === 'log') { eqStr2 += (ca === 1 ? '' : ca === -1 ? '-' : ca) + 'ln(' + (cb === 0 ? 'x' : cb > 0 ? 'x + ' + cb : 'x - ' + Math.abs(cb)) + ')' + fmtConst(cc, false); }
            else if (ct === 'rational') { eqStr2 += (ca === -1 ? '-1' : ca) + '/(' + (cb === 0 ? 'x' : cb > 0 ? 'x + ' + cb : 'x - ' + Math.abs(cb)) + ')' + fmtConst(cc, false); }
          }

          // An open challenge must not show its own answer; it is revealed once answered.
          var fgOpenMode = (d.fgQuiz && typeof d.fgQuiz === 'object' && !Array.isArray(d.fgQuiz) && typeof d.fgQuiz.mode === 'string' && !d.fgQuiz.answered) ? d.fgQuiz.mode : '';
          var hideRootAnswer = fgOpenMode === 'root', hideYIntAnswer = fgOpenMode === 'yint', hideFamilyAnswer = fgOpenMode === 'name';
          // Anything that names the family or gives a coefficient away waits for the answer.
          var fgQuizLeaks = hideRootAnswer || hideYIntAnswer || hideFamilyAnswer;
          // The trace starts at x = 0, where its readout would print f(0): hidden until the student moves it.
          var fgTraceHidden = (hideRootAnswer || hideYIntAnswer) && !(d.fgQuiz && d.fgQuiz.traceMoved === true);
          function fgFill(s, map) { return String(s).replace(/\{(\w+)\}/g, function(m, k) { return map && map[k] != null ? String(map[k]) : m; }); }

          // ── Describe and Hear (shared _graphAccess core): the current function ──
          var GA = graphAccess;
          var fgPal = GA ? GA.palette(isContrast ? 'contrast' : isDark ? 'dark' : 'light') : null;
          var fgSamples = GA ? GA.sample(evalF, xR.xMin, xR.xMax, 201) : [];
          // Zeros: the same engine list as the chips (window-edge roots such as sin x at ±2π included).
          var fgDesc = GA ? GA.describeGraph(fgSamples, { t: __alloT, name: hideFamilyAnswer ? 'f(x)' : eqStr, evaluate: evalF, zeros: fgZeros.xs, ymin: yR.yMin, ymax: yR.yMax, hide: { zeros: hideRootAnswer, yIntercept: hideYIntAnswer } }) : null;
          var fgPoints = fgDesc ? GA.explorePoints(fgSamples, fgDesc, __alloT) : [];
          var fgGaIdx = typeof d._gaIdx === 'number' && d._gaIdx >= 0 && d._gaIdx < fgPoints.length ? d._gaIdx : -1;
          var fgGaPoint = fgGaIdx >= 0 ? fgPoints[fgGaIdx] : null;
          // The main curve keeps its long-standing indigo (6.3:1 on white, 6.9:1 on slate); yellow in contrast; Okabe-Ito when CVD palette is active.
          var fgCurve = (fgCvdSafe && !isContrast) ? { color: '#0072B2', dash: [] } : { color: isContrast ? '#ffff00' : isDark ? '#818cf8' : '#4f46e5', dash: [] };
          var fgDerivCurve = (fgCvdSafe && !isContrast) ? { color: '#E69F00', dash: [6, 3] } : (fgPal ? fgPal.curve(3) : { color: '#f59e0b', dash: [6, 3] });
          var fgCompareCurve = (fgCvdSafe && !isContrast) ? { color: '#D55E00', dash: [8, 3, 2, 3] } : (fgPal ? fgPal.curve(5) : { color: '#c2410c', dash: [8, 4] });
          var fgGridInk = fgPal ? fgPal.grid : (isDark ? '#1e293b' : '#e2e8f0');
          var fgLabelInk = fgPal ? fgPal.label : (isDark ? '#94a3b8' : '#64748b');
          var fgAxisInk = fgPal ? fgPal.axis : (isDark ? '#94a3b8' : '#64748b');

          // The current function in Graphing Calculator syntax (ln is natural log there).
          function fgCalcExpr() {
            function n(v) { var r = Number(Number(v).toPrecision(12)); return isFinite(r) && r !== 0 ? r : 0; }
            var A = n(d.a), B = n(d.b), C = n(d.c);
            function poly(terms) {
              var s = '';
              terms.forEach(function(tm) {
                var v = tm[0], term = tm[1]; if (!v) return;
                var mag = Math.abs(v), body = term ? (mag === 1 ? term : mag + '*' + term) : String(mag);
                s += s ? (v < 0 ? ' - ' : ' + ') + body : (v < 0 ? '-' : '') + body;
              });
              return s || '0';
            }
            function amp(v) { return v === 1 ? '' : v === -1 ? '-' : v + '*'; }
            var tail = C ? (C < 0 ? ' - ' + Math.abs(C) : ' + ' + C) : '', shifted = poly([[1, 'x'], [B, '']]);
            if (d.type === 'quadratic') return poly([[A, 'x^2'], [B, 'x'], [C, '']]);
            if (d.type === 'cubic') return poly([[A, 'x^3'], [B, 'x'], [C, '']]);
            if (d.type === 'trig') return amp(A) + 'sin(' + poly([[B, 'x'], [C, '']]) + ')';
            if (d.type === 'exponential') return amp(A) + 'e^(' + poly([[B, 'x']]) + ')' + tail;
            if (d.type === 'absolute') return amp(A) + 'abs(' + shifted + ')' + tail;
            if (d.type === 'sqrt') return amp(A) + 'sqrt(' + shifted + ')' + tail;
            if (d.type === 'log') return amp(A) + 'ln(' + shifted + ')' + tail;
            if (d.type === 'rational') return A + '/(' + shifted + ')' + tail;
            return poly([[A, 'x'], [B, '']]);
          }
          // Hand the function to Graphing Calculator: write its row, request the plugin
          // (activating a tool does not load it), then switch.
          function fgOpenInCalculator() {
            var expr = fgCalcExpr();
            setLabToolData(function(prev) {
              var gc = Object.assign({}, prev.graphCalc && typeof prev.graphCalc === 'object' ? prev.graphCalc : {});
              var colors = ['#38bdf8', '#f472b6', '#34d399', '#fbbf24', '#a78bfa', '#fb923c'];
              var rows = Array.isArray(gc.funcs) && gc.funcs.length ? gc.funcs.slice() : colors.map(function(c) { return { expr: '', color: c }; });
              var slot = -1;
              rows.forEach(function(r, i) { if (slot < 0 && r && r.expr === expr) slot = i; });
              rows.forEach(function(r, i) { if (slot < 0 && (!r || typeof r.expr !== 'string' || !r.expr.trim())) slot = i; });
              if (slot < 0) slot = rows.length - 1;
              rows[slot] = Object.assign({ color: colors[slot % 6] }, rows[slot], { expr: expr });
              Object.assign(gc, { funcs: rows, _gaFn: slot, focusedInput: slot, _gaIdx: -1, window: { xmin: xR.xMin, xmax: xR.xMax, ymin: yR.yMin, ymax: yR.yMax } });
              return Object.assign({}, prev, { graphCalc: gc });
            });
            try { if (typeof window.__alloEnsureStemPluginLoaded === 'function') Promise.resolve(window.__alloEnsureStemPluginLoaded('graphCalc')).catch(function() {}); } catch (e) {}
            if (typeof announceToSR === 'function') announceToSR(fgFill(__alloT('stem.funcgrapher.opening_calculator', 'Opening Graphing Calculator with y = {expr}.'), { expr: expr }));
            if (typeof setStemLabTool === 'function') setStemLabTool('graphCalc');
          }

          // ── Stage B: styles for the shared core panels, the stage, rate of change, features ──
          var fgInk = isContrast ? '#ffffff' : isDark ? '#e2e8f0' : '#0f172a', fgSurface = isContrast ? '#000000' : isDark ? '#0f172a' : '#ffffff', fgEdge = isContrast ? '#facc15' : '#64748b';
          var fgBtn = { minHeight: 44, padding: '6px 12px', borderRadius: 8, border: '1px solid ' + fgEdge, background: fgSurface, color: fgInk, fontSize: 13, fontWeight: 700, cursor: 'pointer', whiteSpace: 'normal', overflowWrap: 'anywhere', maxWidth: '100%' };
          var fgCoreStyles = {
            wrap: { marginTop: 12, padding: 12, borderRadius: 12, border: '1px solid ' + fgEdge, background: fgSurface, color: fgInk, overflowWrap: 'anywhere' },
            button: fgBtn, text: { color: fgInk, fontSize: 14 }, help: { color: fgInk, fontSize: 12 },
            card: { border: '1px solid ' + fgEdge, background: fgSurface, color: fgInk },
            input: { padding: '6px 8px', borderRadius: 6, border: '1px solid ' + fgEdge, background: fgSurface, color: fgInk, fontSize: 14, boxSizing: 'border-box' }
          };
          // Function Zoo canvas colours per theme (light, dark, contrast); each label meets 4.5:1 on its background.
          var fgZooPal = isContrast ? { theme: 'contrast', bg: '#000000', axis: '#ffffff', bead: '#ffffff', glow: false, curves: ['#ffff00', '#00ffff', '#ffffff', '#ff80ff', '#80ff80', '#ffb366'] }
            : isDark ? { theme: 'dark', bg: '#020210', axis: '#64748b', bead: '#ffffff', glow: true, curves: ['#7dd3fc', '#fbbf24', '#10b981', '#f87171', '#a78bfa', '#f472b6'] }
            : { theme: 'light', bg: '#ffffff', axis: '#64748b', bead: '#0f172a', glow: false, curves: ['#1d4ed8', '#b45309', '#047857', '#b91c1c', '#6d28d9', '#be185d'] };
          // Merge a patch into one object-valued key of this tool's state.
          function fgSet(key, patch) {
            setLabToolData(function(prev) {
              var baseFg = Object.assign({}, DEFAULT_FG, prev && prev.funcGrapher);
              var cur = baseFg[key], next = {};
              next[key] = Object.assign({}, cur && typeof cur === 'object' && !Array.isArray(cur) ? cur : {}, patch);
              return Object.assign({}, prev, { funcGrapher: Object.assign({}, baseFg, next) });
            });
          }
          var fgIsTeacher = !!ctx.isTeacherMode;
          var FG_STAGES = ['explore', 'practice', 'investigate'].concat(fgIsTeacher ? ['teacher'] : []);
          // Saved work picks the stage until the student chooses one; fgStage is not a host remount key.
          var fgStage = FG_STAGES.indexOf(d.fgStage) >= 0 ? d.fgStage
            : (d.fgQuiz || typeof d.fgChallengeMode === 'string') ? 'practice'
            : (d._waveHunt || d.secantResult || d.secantPrediction || d.improperRows || d.improperPrediction) ? 'investigate' : 'explore';
          // Text in the SVGs keeps 12 CSS px on a phone: the measured px-per-unit scale enlarges it.
          var fgTextScale = typeof d._svgScale === 'number' && isFinite(d._svgScale) ? Math.max(1, Math.min(2.5, d._svgScale)) : 1;
          function fgFs(px) { return (Math.round(px * fgTextScale * 10) / 10) + 'px'; }
          function fgMeasure(node) {
            if (!node || typeof node.getBoundingClientRect !== 'function') return;
            node._fgHandleWheel = function(ev) {
              if (rocOn) return;
              ev.preventDefault();
              var rect = node.getBoundingClientRect();
              if (!rect || !rect.width || !rect.height) return;
              var sc = Math.min(rect.width / W, rect.height / H);
              if (!sc) return;
              var vx = (ev.clientX - (rect.left + (rect.width - W * sc) / 2)) / sc;
              var vy = (ev.clientY - (rect.top + (rect.height - H * sc) / 2)) / sc;
              var fx = Math.max(0, Math.min(1, (vx - pad) / (W - 2 * pad)));
              var fy = Math.max(0, Math.min(1, (vy - pad) / (H - 2 * pad)));
              var spanX = xR.xMax - xR.xMin, spanY = yR.yMax - yR.yMin;
              var mx = xR.xMin + fx * spanX, my = yR.yMax - fy * spanY;
              var factor = ev.deltaY > 0 ? 1.15 : (1 / 1.15);
              var nSpanX = Math.max(0.5, Math.min(1000, spanX * factor));
              var nSpanY = Math.max(0.5, Math.min(1000, spanY * factor));
              var nxMin = mx - fx * nSpanX, nxMax = nxMin + nSpanX;
              var nyMax = my + fy * nSpanY, nyMin = nyMax - nSpanY;
              upd('range', {
                xMin: Number(nxMin.toPrecision(6)),
                xMax: Number(nxMax.toPrecision(6)),
                yMin: Number(nyMin.toPrecision(6)),
                yMax: Number(nyMax.toPrecision(6))
              });
            };
            if (!node._fgWheelBound && typeof node.addEventListener === 'function') {
              node._fgWheelBound = function(ev) {
                if (!node.isConnected) {
                  node.removeEventListener('wheel', node._fgWheelBound);
                  node._fgWheelBound = null;
                  return;
                }
                if (typeof node._fgHandleWheel === 'function') node._fgHandleWheel(ev);
              };
              node.addEventListener('wheel', node._fgWheelBound, { passive: false });
            }
            var r = node.getBoundingClientRect();
            if (!r || !r.width || !r.height) return;
            var s = Math.min(r.width / W, r.height / H);
            var rawWant = s > 0 && s < 1 ? Math.round(100 / s) / 100 : 1;
            var want = Math.max(1, Math.min(2.5, rawWant));
            if (Math.abs(want - fgTextScale) > 0.04) upd('_svgScale', want);
          }
          // Average rate of change between two points (shared core), dragged on the graph or set by keys.
          var fgRoc = d.roc && typeof d.roc === 'object' && !Array.isArray(d.roc) ? d.roc : {};
          var rocOn = !!fgRoc.on && fgStage === 'explore' && !fgQuizLeaks && !!GA;
          function fgRocDefault(v, frac) { return v >= xR.xMin && v <= xR.xMax ? v : Math.round((xR.xMin + (xR.xMax - xR.xMin) * frac) * 10) / 10; }
          var rocX1 = Number.isFinite(fgRoc.x1) ? Math.max(xR.xMin, Math.min(xR.xMax, fgRoc.x1)) : fgRocDefault(1, 0.4);
          var rocX2 = Number.isFinite(fgRoc.x2) ? Math.max(xR.xMin, Math.min(xR.xMax, fgRoc.x2)) : fgRocDefault(3, 0.6);
          var rocPts = rocOn ? GA.rateOfChange(evalF, rocX1, rocX2) : null;
          var rocKey = JSON.stringify([d.type, d.a, d.b, d.c, rocX1, rocX2]);
          // XP for a rate the student calculated: once per point pair, at most ten pairs.
          function fgRocCorrect(key) {
            var paid = Array.isArray(fgRoc.paid) ? fgRoc.paid : [];
            if (paid.indexOf(key) >= 0) return;
            fgSet('roc', { paid: paid.concat([key]).slice(-40) });
            if (paid.length < 10 && typeof awardStemXP === 'function') awardStemXP('funcGrapher', 3, 'Rate of change calculated');
          }
          function fgPointerX(e) {
            var r = e.currentTarget.getBoundingClientRect(), s = r && r.width && r.height ? Math.min(r.width / W, r.height / H) : 0;
            if (!s) return null;
            var vx = (e.clientX - (r.left + (r.width - W * s) / 2)) / s;
            return xR.xMin + (vx - pad) / (W - 2 * pad) * (xR.xMax - xR.xMin);
          }
          function fgRocPointer(e, phase) {
            if (phase === 'up') { _fgRocDrag = null; _fgPanDrag = null; return; }
            if (rocOn) {
              var x = fgPointerX(e);
              if (x === null || !isFinite(x)) return;
              x = Math.max(xR.xMin, Math.min(xR.xMax, Math.round(x * 10) / 10));
              if (phase === 'down') { _fgRocDrag = Math.abs(x - rocX1) <= Math.abs(x - rocX2) ? 'x1' : 'x2'; try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {} }
              else if (!_fgRocDrag || (e.pointerType === 'mouse' && e.buttons !== 1)) return;
              var p = {}; p[_fgRocDrag] = x; fgSet('roc', p);
              return;
            }
            // Direct pointer drag-pan when Rate-of-Change handles are not active
            if (phase === 'down') {
              var rect = e.currentTarget.getBoundingClientRect();
              var sc = rect && rect.width && rect.height ? Math.min(rect.width / W, rect.height / H) : 0;
              if (!sc) return;
              try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
              _fgPanDrag = {
                startX: e.clientX, startY: e.clientY, scale: sc,
                range: { xMin: xR.xMin, xMax: xR.xMax, yMin: yR.yMin, yMax: yR.yMax }
              };
            } else if (phase === 'move' && _fgPanDrag) {
              if (e.pointerType === 'mouse' && e.buttons !== 1) return;
              var sr = _fgPanDrag.range;
              var dxSvg = (e.clientX - _fgPanDrag.startX) / _fgPanDrag.scale;
              var dySvg = (e.clientY - _fgPanDrag.startY) / _fgPanDrag.scale;
              var dxMath = -(dxSvg / (W - 2 * pad)) * (sr.xMax - sr.xMin);
              var dyMath = (dySvg / (H - 2 * pad)) * (sr.yMax - sr.yMin);
              upd('range', {
                xMin: Number((sr.xMin + dxMath).toPrecision(6)),
                xMax: Number((sr.xMax + dxMath).toPrecision(6)),
                yMin: Number((sr.yMin + dyMath).toPrecision(6)),
                yMax: Number((sr.yMax + dyMath).toPrecision(6))
              });
            }
          }
          // Domain, range and key features: exact, from the family rule.
          var fgKf = d.kf && typeof d.kf === 'object' && !Array.isArray(d.kf) ? d.kf : {};
          var fgKfInfo = GA ? GA.familyFeatures(d.type, d.a, d.b, d.c) : null;

          // ── Transformation labels ──
          var transformLabels = [];
          if (d.a !== 1 && d.a !== 0) {
            if (d.a === -1) transformLabels.push({ text: __alloT('stem.funcgrapher.reflected_over_x_axis', 'Reflected over x-axis'), color: 'text-rose-700 bg-rose-50 border-rose-200' });
            else if (d.a < 0) transformLabels.push({ text: 'Reflected & scaled \u00D7' + Math.abs(d.a), color: 'text-rose-700 bg-rose-50 border-rose-200' });
            else if (Math.abs(d.a) > 1) transformLabels.push({ text: 'Vertical stretch \u00D7' + d.a, color: 'text-violet-600 bg-violet-50 border-violet-200' });
            else transformLabels.push({ text: 'Vertical compression \u00D7' + d.a, color: 'text-violet-600 bg-violet-50 border-violet-200' });
          }
          if (d.type === 'trig' && d.b !== 0 && d.b !== 1) {
            transformLabels.push({ text: 'Period = 2\u03C0/' + Math.abs(d.b).toFixed(1), color: 'text-sky-700 bg-sky-50 border-sky-200' });
          }
          if (d.type === 'linear' && d.a !== 0) {
            transformLabels.push({ text: 'Slope = ' + d.a, color: 'text-blue-600 bg-blue-50 border-blue-200' });
          }
          if (d.c !== 0 && d.type === 'trig') {
            // In a·sin(bx + c) the c moves the wave sideways by −c/b (no shift when b = 0).
            var fgPhaseShift = d.b !== 0 ? -d.c / d.b : 0;
            if (fgPhaseShift !== 0) transformLabels.push({ text: (fgPhaseShift < 0 ? __alloT('stem.funcgrapher.trig_phase_shift_left', 'Phase shift −c/b: left ') : __alloT('stem.funcgrapher.trig_phase_shift_right', 'Phase shift −c/b: right ')) + Number(Math.abs(fgPhaseShift).toFixed(2)) + __alloT('stem.funcgrapher.trig_phase_shift_units', ' units'), color: 'text-teal-700 bg-teal-50 border-teal-200' });
          } else if (d.c !== 0 && d.type !== 'linear') {
            transformLabels.push({ text: 'Shifted ' + (d.c > 0 ? 'up' : 'down') + ' ' + Math.abs(d.c) + ' units', color: 'text-teal-700 bg-teal-50 border-teal-200' });
          }
          if (d.b !== 0 && d.type === 'linear') {
            transformLabels.push({ text: 'y-intercept = ' + d.b, color: 'text-green-700 bg-green-50 border-green-200' });
          }
          // Key-feature chips for the function families (domain restrictions + asymptotes + vertex)
          if (d.type === 'quadratic' && d.a !== 0) {
            transformLabels.push({ text: 'Vertex at x = ' + (-d.b / (2 * d.a)).toFixed(2), color: 'text-indigo-600 bg-indigo-50 border-indigo-200' });
          }
          if (d.type === 'sqrt') {
            transformLabels.push({ text: 'Domain: x ≥ ' + (-d.b), color: 'text-amber-800 bg-amber-50 border-amber-200' });
          }
          if (d.type === 'log') {
            transformLabels.push({ text: 'Domain: x > ' + (-d.b) + ' · asymptote x = ' + (-d.b), color: 'text-amber-800 bg-amber-50 border-amber-200' });
          }
          if (d.type === 'rational') {
            transformLabels.push({ text: 'Vertical asymptote: x = ' + (-d.b), color: 'text-rose-700 bg-rose-50 border-rose-200' });
            transformLabels.push({ text: 'Horizontal asymptote: y = ' + d.c, color: 'text-rose-700 bg-rose-50 border-rose-200' });
          }



          // Function type presets

          var TYPES = [

            { id: 'linear', label: t('stem.func_grapher.linear', 'Linear'), emoji: '\u2571' },

            { id: 'quadratic', label: t('stem.func_grapher.quadratic', 'Quadratic'), emoji: '\u2229' },

            { id: 'cubic', label: t('stem.func_grapher.cubic', 'Cubic'), emoji: '\u223F' },

            { id: 'trig', label: t('stem.func_grapher.trig', 'Trig'), emoji: '\u223C' },

            { id: 'exponential', label: t('stem.func_grapher.exponential', 'Exponential'), emoji: '\uD83D\uDCC8' },

            { id: 'absolute', label: t('stem.func_grapher.absolute', 'Absolute'), emoji: '\u22C0' },

            { id: 'sqrt', label: __alloT('stem.funcgrapher.square_root', 'Square Root'), emoji: '\u221A' },

            { id: 'log', label: __alloT('stem.funcgrapher.logarithm', 'Logarithm'), emoji: 'ln' },

            { id: 'rational', label: __alloT('stem.funcgrapher.rational', 'Rational'), emoji: '\u00F7' }

          ];

          var activeType = TYPES.filter(function(tp) { return tp.id === d.type; })[0] || TYPES[0];
          var familiesTriedCount = Object.keys(d.familiesTried || {}).length;
          var evidenceCount = roots.length + (yIntercept >= yR.yMin && yIntercept <= yR.yMax ? 1 : 0) + critPts.length;
          var overlayCount = (d.showDeriv ? 1 : 0) + (d.showArea ? 1 : 0) + (d.showTable ? 1 : 0);
          var nextMove = familiesTriedCount < 2
            ? 'Compare a second function family and notice what stays the same.'
            : overlayCount === 0
              ? 'Turn on the table or derivative to connect the graph to numerical evidence.'
              : 'Move the trace point and explain how the value and slope change together.';



          // ── Rate of change on the main graph: A, B, the secant and the slope triangle ──
          var fgNum = GA ? GA.formatNumber : function(v) { return String(Math.round(v * 100) / 100); };
          var fgRocLabel = rocPts && rocPts.rate !== null ? fgFill(__alloT('stem.funcgrapher.roc_graph_label', 'Points A ({x1}, {y1}) and B ({x2}, {y2}) are marked, joined by a dashed secant with its slope triangle.'), { x1: fgNum(rocPts.x1), y1: fgNum(rocPts.y1), x2: fgNum(rocPts.x2), y2: fgNum(rocPts.y2) }) : '';
          function fgRocOverlay() {
            if (!rocPts || rocPts.dy === null) return null;
            if (!(rocPts.y1 >= yR.yMin && rocPts.y1 <= yR.yMax && rocPts.y2 >= yR.yMin && rocPts.y2 <= yR.yMax)) return null;
            var ax = toSX(rocPts.x1), ay = toSY(rocPts.y1), bx = toSX(rocPts.x2), by = toSY(rocPts.y2);
            var ink = fgPal ? fgPal.curve(4).color : '#6d28d9', near = bx > W - 90;
            var lbl = { fill: fgLabelInk, style: { fontSize: fgFs(12), fontWeight: 'bold' } };
            return h('g', { 'data-funcgrapher-rate-overlay': true, 'aria-hidden': 'true' },
              !isContrast && h('polygon', { points: ax + ',' + ay + ' ' + bx + ',' + ay + ' ' + bx + ',' + by, fill: ink, opacity: isDark ? 0.14 : 0.09 }),
              !isContrast && h('line', { x1: ax, y1: ay, x2: bx, y2: by, stroke: ink, strokeWidth: 5.5, opacity: isDark ? 0.22 : 0.14, strokeLinecap: 'round' }),
              h('line', { x1: ax, y1: ay, x2: bx, y2: by, stroke: ink, strokeWidth: 2.5, strokeDasharray: '6 4' }),
              h('line', { 'data-rate-leg': 'dx', x1: ax, y1: ay, x2: bx, y2: ay, stroke: ink, strokeWidth: 2 }),
              h('line', { 'data-rate-leg': 'dy', x1: bx, y1: ay, x2: bx, y2: by, stroke: ink, strokeWidth: 2 }),
              h('text', Object.assign({ x: (ax + bx) / 2, y: ay + (by < ay ? 16 : -6), textAnchor: 'middle' }, lbl), 'Δx = ' + fgNum(rocPts.dx)),
              h('text', Object.assign({ x: near ? bx - 8 : bx + 8, y: (ay + by) / 2 + 4, textAnchor: near ? 'end' : 'start' }, lbl), 'Δy = ' + fgNum(rocPts.dy)),
              [['A', ax, ay], ['B', bx, by]].map(function(pt) { return h('g', { key: pt[0] }, !isContrast && h('circle', { className: 'fg-beacon-pulse', cx: pt[1], cy: pt[2], r: 10, fill: 'none', stroke: ink, strokeWidth: 1.5 }), h('circle', { 'data-rate-handle': pt[0], cx: pt[1], cy: pt[2], r: 7, fill: fgSurface, stroke: ink, strokeWidth: 3 }), h('text', Object.assign({ x: pt[1] - 4, y: pt[2] - 11 }, lbl), pt[0])); }));
          }
          function fgPanelToggle(open, onClick, label, id, extra) {
            return h('button', Object.assign({ type: 'button', 'aria-expanded': open, 'aria-controls': open ? id : undefined, onClick: onClick, style: Object.assign({}, fgBtn, open ? { borderWidth: 3 } : null) }, extra || {}), label);
          }
          function fgRenderRate() {
            if (!GA) return null;
            var open = !!fgRoc.on;
            return h('div', { 'data-funcgrapher-rate': true, style: { marginTop: 12 } },
              fgPanelToggle(open, function() { fgSet('roc', { on: !open }); }, open ? __alloT('stem.funcgrapher.roc_close', 'Hide rate of change') : __alloT('stem.funcgrapher.roc_open', 'Average rate of change between two points'), 'fg-rate'),
              open ? h('div', { id: 'fg-rate' }, fgQuizLeaks ? h('p', { style: Object.assign({ margin: '8px 0 0' }, fgCoreStyles.text) }, __alloT('stem.funcgrapher.panel_hidden_quiz', 'Hidden while a challenge question is open: it would give the answer away.'))
                : GA.ratePanel(React, { id: 'fg-rate-panel', t: __alloT, evaluate: evalF, name: eqStr, key: rocKey, x1: rocX1, x2: rocX2, min: xR.xMin, max: xR.xMax, step: 0.1, state: fgRoc, onSet: function(p) { fgSet('roc', p); }, onCorrect: fgRocCorrect, announce: announceToSR, styles: fgCoreStyles })) : null);
          }
          function fgRenderFeatures() {
            if (!GA) return null;
            var open = !!fgKf.on;
            return h('div', { 'data-funcgrapher-features': true, style: { marginTop: 12 } },
              fgPanelToggle(open, function() { fgSet('kf', { on: !open }); }, open ? __alloT('stem.funcgrapher.kf_close', 'Hide domain, range and key features') : __alloT('stem.funcgrapher.kf_open', 'Domain, range and key features'), 'fg-features'),
              open ? h('div', { id: 'fg-features' }, fgQuizLeaks ? h('p', { style: Object.assign({ margin: '8px 0 0' }, fgCoreStyles.text) }, __alloT('stem.funcgrapher.panel_hidden_quiz', 'Hidden while a challenge question is open: it would give the answer away.'))
                : GA.featuresPanel(React, { id: 'fg-features-panel', t: __alloT, info: fgKfInfo, key: JSON.stringify([d.type, d.a, d.b, d.c]), state: fgKf, onSet: function(p) { fgSet('kf', p); }, announce: announceToSR, styles: fgCoreStyles })) : null);
          }
          // ── Offline Reading-Level Function Coach (deterministic, zero-network, spoiler-safe) ──
          function fgRenderOfflineCoach(scopeId) {
            if (fgQuizLeaks && scopeId !== 'learn') return null;
            var coachLvl = (d.aiLevel === 'plain' || d.aiLevel === 'hs' || d.aiLevel === 'grade5') ? d.aiLevel : 'grade5';
            var openQuizObj = (d.fgQuiz && typeof d.fgQuiz === 'object' && !Array.isArray(d.fgQuiz) && typeof d.fgQuiz.mode === 'string') ? d.fgQuiz : null;
            var coach = FUNCGRAPHER_ENGINE.buildOfflineFuncCoach(d.type, d.a, d.b, d.c, eqStr, coachLvl, openQuizObj);
            var coachLevels = [
              { id: 'plain', label: __alloT('stem.funcgrapher.plain', 'Plain') },
              { id: 'grade5', label: __alloT('stem.funcgrapher.grade_5', 'Grade 5') },
              { id: 'hs', label: __alloT('stem.funcgrapher.high_school', 'High School') }
            ];
            var activeBg = isContrast ? '#ffff00' : isDark ? '#4338ca' : '#4f46e5';
            var activeInk = isContrast ? '#000000' : '#ffffff';
            var pillBtn = { minHeight: 32, padding: '4px 10px', borderRadius: 6, border: '1px solid ' + fgEdge, background: fgSurface, color: fgInk, fontSize: 12, fontWeight: 700, cursor: 'pointer' };
            return h('section', { 'data-funcgrapher-coach': scopeId, 'aria-labelledby': 'fg-coach-title-' + scopeId, style: Object.assign({}, fgCoreStyles.wrap, { marginTop: 12 }) },
              h('div', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginBottom: 8 } },
                h('h4', { id: 'fg-coach-title-' + scopeId, style: { margin: 0, fontSize: 14, fontWeight: 800, color: fgInk } }, t('stem.funcgrapher.coach_title', 'Function Coach (Offline)')),
                !coach.spoilsHidden && h('span', { style: { fontFamily: 'monospace', fontSize: 12, fontWeight: 700, padding: '2px 8px', borderRadius: 999, border: '1px solid ' + fgEdge } }, coach.equation),
                h('div', { role: 'group', 'aria-label': t('stem.funcgrapher.coach_level_group_aria', 'Function Coach reading level'), style: { display: 'flex', flexWrap: 'wrap', gap: 4, marginLeft: 'auto' } },
                  coachLevels.map(function(lvl) {
                    var on = coach.level === lvl.id;
                    return h('button', {
                      key: lvl.id, type: 'button', 'aria-pressed': on,
                      'aria-label': fgFill(on ? t('stem.funcgrapher.coach_level_selected_aria', 'Coach reading level: {label} (selected)') : t('stem.funcgrapher.coach_level_aria', 'Coach reading level: {label}'), { label: lvl.label }),
                      onClick: function() { upd('aiLevel', lvl.id); },
                      style: Object.assign({}, pillBtn, on ? { background: activeBg, color: activeInk, borderColor: activeBg } : null)
                    }, lvl.label);
                  })
                ),
                typeof callTTS === 'function' && h('button', {
                  type: 'button', 'data-funcgrapher-coach-read': scopeId,
                  'aria-label': t('stem.funcgrapher.coach_read_aloud_aria', 'Read Function Coach explanation aloud'),
                  onClick: function() { fgReadAloud(coach.summary); },
                  style: pillBtn
                }, t('stem.funcgrapher.read_aloud', '\uD83D\uDD0A Read Aloud'))
              ),
              h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: 8 } },
                coach.sections.map(function(sec) {
                  return h('div', { key: sec.id, 'data-coach-section': sec.id, style: Object.assign({}, fgCoreStyles.card, { padding: 8, borderRadius: 8 }) },
                    h('p', { style: { margin: '0 0 4px', fontSize: 12, fontWeight: 800, color: fgInk } }, sec.title),
                    h('p', { style: { margin: 0, fontSize: 12, lineHeight: 1.5, color: fgInk } }, sec.body)
                  );
                })
              )
            );
          }
          // ── Mode bar: Explore / Practice / Investigate (+ Teacher), a tablist like Fraction Lab's ──
          function fgModeBar() {
            var LABELS = { explore: __alloT('stem.funcgrapher.stage_explore', 'Explore'), practice: __alloT('stem.funcgrapher.stage_practice', 'Practice'), investigate: __alloT('stem.funcgrapher.stage_investigate', 'Investigate'), teacher: __alloT('stem.funcgrapher.stage_teacher', 'Teacher') };
            var NOTES = { explore: __alloT('stem.funcgrapher.stage_explore_note', 'Rate of change, key features, compare and transform'), practice: __alloT('stem.funcgrapher.stage_practice_note', 'Challenges, transformation targets and worked examples'), investigate: __alloT('stem.funcgrapher.stage_investigate_note', 'Secant slopes, unbounded area and waves'), teacher: __alloT('stem.funcgrapher.stage_teacher_note', 'Assign work and collect results') };
            function go(id) { upd('fgStage', id); if (typeof announceToSR === 'function') announceToSR(LABELS[id] + '. ' + NOTES[id]); }
            function nav(e, i) {
              var n = FG_STAGES.length, next = -1;
              if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (i + 1) % n;
              else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (i + n - 1) % n;
              else if (e.key === 'Home') next = 0;
              else if (e.key === 'End') next = n - 1;
              if (next < 0) return;
              e.preventDefault();
              var tabs = e.currentTarget.parentNode.querySelectorAll('[role="tab"]');
              if (tabs[next]) tabs[next].focus();
              go(FG_STAGES[next]);
            }
            var activeBg = isContrast ? '#ffff00' : isDark ? '#312e81' : '#e0e7ff', activeInk = isContrast ? '#000000' : fgInk;
            return h('div', { 'data-funcgrapher-modebar': true, style: { marginTop: 16, padding: 8, borderRadius: 12, border: '1px solid ' + fgEdge, background: fgSurface, color: fgInk } },
              h('div', { role: 'tablist', 'aria-label': __alloT('stem.funcgrapher.stage_label', 'Function Grapher sections'), style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 130px), 1fr))', gap: 6 } },
                FG_STAGES.map(function(id, i) {
                  var on = id === fgStage;
                  return h('button', { key: id, type: 'button', role: 'tab', id: 'fg-stage-tab-' + id, 'data-funcgrapher-stage-tab': id, 'aria-selected': on, 'aria-controls': 'fg-stage-panel', tabIndex: on ? 0 : -1, onClick: function() { go(id); }, onKeyDown: function(e) { nav(e, i); },
                    style: Object.assign({}, fgBtn, { textAlign: 'left', background: on ? activeBg : fgSurface, color: on ? activeInk : fgInk, borderWidth: on ? 3 : 1, fontWeight: on ? 800 : 600 }) },
                    h('span', { style: { display: 'block', fontSize: 15 } }, LABELS[id]), h('span', { style: { display: 'block', fontSize: 12, fontWeight: 500 } }, NOTES[id]));
                })));
          }
          // ── Teacher (teacher mode only): assign targets and match items, collect results ──
          function fgProgressRows() {
            var kfShown = fgKf.revealed && typeof fgKf.revealed === 'object' ? Object.keys(fgKf.revealed).filter(function(k) { return fgKf.revealed[k]; }).length : 0;
            var tried = Object.keys(d.familiesTried || {});
            var done = Array.isArray(d.tfDone) ? d.tfDone : [];
            return [
              [__alloT('stem.funcgrapher.pr_score', 'Challenges answered correctly'), d.fgScore || 0],
              [__alloT('stem.funcgrapher.pr_streak', 'Current streak'), d.fgStreak || 0],
              [__alloT('stem.funcgrapher.pr_myths', 'True-or-false myths answered'), d.fgMythsDone || 0],
              [__alloT('stem.funcgrapher.pr_match', 'Match 4 Ways questions started'), typeof d.fgMatchTurn === 'number' ? d.fgMatchTurn : 0],
              [__alloT('stem.funcgrapher.pr_families', 'Function families explored'), tried.length + (tried.length ? ' (' + tried.join(', ') + ')' : '')],
              [__alloT('stem.funcgrapher.pr_targets', 'Transformation targets matched'), done.length + (done.length ? ' (' + done.join('; ') + ')' : '')],
              [__alloT('stem.funcgrapher.pr_rates', 'Rates of change calculated'), Array.isArray(fgRoc.paid) ? fgRoc.paid.length : 0],
              [__alloT('stem.funcgrapher.pr_features', 'Key features revealed for the current function'), kfShown],
              [__alloT('stem.funcgrapher.pr_secant', 'Secant investigation computed'), d.secantResult ? __alloT('stem.funcgrapher.pr_yes', 'yes') : __alloT('stem.funcgrapher.pr_no', 'no')],
              [__alloT('stem.funcgrapher.pr_improper', 'Unbounded-area trials recorded'), Array.isArray(d.improperRows) ? d.improperRows.length : 0],
              [__alloT('stem.funcgrapher.pr_wave', 'Wave settings saved'), d._waveHunt && Array.isArray(d._waveHunt.log) ? d._waveHunt.log.length : 0]
            ];
          }
          function fgReportMarkdown() {
            var lines = ['# ' + __alloT('stem.funcgrapher.report_title', 'Function Grapher progress'), new Date().toISOString(), '', fgProgressRows().map(function(r) { return '- ' + r[0] + ': ' + r[1]; }).join('\n')];
            if (d.secantResult && d.secantResult.ok) lines.push('', fgSecantMarkdown(d.secantResult, d.secantReflection, !!d.secantReveal));
            return lines.join('\n');
          }
          function fgRenderTeacher() {
            if (!fgIsTeacher) return null;
            var tf = fgTfNormalize(d.tf), now = fgTfEquation(tf), assigned = fgTfTargetList(d.tfTargets);
            var matchIds = (Array.isArray(d.matchAssigned) ? d.matchAssigned : []).filter(function(id) { return MATCH_BANK.some(function(it) { return it.id === id; }); });
            var line = Object.assign({ margin: '6px 0 0' }, fgCoreStyles.text);
            function note(msg) { if (typeof announceToSR === 'function') announceToSR(msg); }
            return h('section', { 'data-funcgrapher-teacher': true, 'aria-labelledby': 'fg-teacher-title', style: fgCoreStyles.wrap },
              h('h3', { id: 'fg-teacher-title', style: { margin: 0, fontSize: 16, fontWeight: 800 } }, __alloT('stem.funcgrapher.teacher_title', 'Teacher tools')),
              h('p', { style: line }, __alloT('stem.funcgrapher.teacher_intro', 'Only you see this tab. Assignments appear first for students in Practice.')),
              h('h4', { style: { margin: '12px 0 0', fontSize: 15 } }, __alloT('stem.funcgrapher.teacher_targets', 'Transformation Lab targets')),
              h('p', { style: line }, fgFill(__alloT('stem.funcgrapher.teacher_targets_now', 'The Transformation Lab now shows {eq}. Set it up in Explore, then assign it here.'), { eq: now })),
              h('button', { type: 'button', 'data-teacher-assign-target': true, disabled: assigned.some(function(tg) { return tg.key === now; }) || assigned.length >= 12, onClick: function() { upd('tfTargets', assigned.map(function(tg) { return { parent: tg.parent, a: tg.a, b: tg.b, h: tg.h, k: tg.k }; }).concat([{ parent: tf.parent, a: tf.a, b: tf.b, h: tf.h, k: tf.k }])); note(fgFill(__alloT('stem.funcgrapher.teacher_target_added', 'Assigned {eq}.'), { eq: now })); }, style: Object.assign({ marginTop: 6 }, fgBtn) }, __alloT('stem.funcgrapher.teacher_assign_target', 'Assign this graph as a target')),
              assigned.length ? h('ul', { style: Object.assign({ margin: '6px 0 0', paddingLeft: 20 }, fgCoreStyles.text) }, assigned.map(function(tg) {
                return h('li', { key: tg.key, 'data-teacher-target': tg.key, style: { marginTop: 4 } }, h('span', { style: { fontFamily: 'monospace' } }, tg.key + ' '),
                  h('button', { type: 'button', onClick: function() { upd('tfTargets', assigned.filter(function(o) { return o.key !== tg.key; }).map(function(o) { return { parent: o.parent, a: o.a, b: o.b, h: o.h, k: o.k }; })); }, style: fgBtn, 'aria-label': fgFill(__alloT('stem.funcgrapher.teacher_remove_target', 'Remove target {eq}'), { eq: tg.key }) }, __alloT('stem.funcgrapher.teacher_remove', 'Remove')));
              })) : h('p', { style: line }, __alloT('stem.funcgrapher.teacher_no_targets', 'No targets assigned: students get the built-in set.')),
              h('fieldset', { 'data-teacher-match': true, style: Object.assign({ marginTop: 12, padding: 8, borderRadius: 8, minWidth: 0 }, fgCoreStyles.card) },
                h('legend', { style: { fontWeight: 700, padding: '0 4px' } }, __alloT('stem.funcgrapher.teacher_match', 'Match 4 Ways items to assign')),
                h('p', { style: Object.assign({}, line, { marginTop: 0 }) }, __alloT('stem.funcgrapher.teacher_match_note', 'With none checked, students get the full set for their level.')),
                MATCH_BANK.map(function(it) {
                  var on = matchIds.indexOf(it.id) >= 0;
                  return h('label', { key: it.id, style: Object.assign({ display: 'flex', alignItems: 'flex-start', gap: 8, minHeight: 44, marginTop: 4 }, fgCoreStyles.text) },
                    h('input', { type: 'checkbox', checked: on, 'data-teacher-match-item': it.id, onChange: function() { upd('matchAssigned', on ? matchIds.filter(function(x) { return x !== it.id; }) : matchIds.concat([it.id])); }, style: { width: 24, height: 24, margin: 0, flexShrink: 0 } }),
                    h('span', null, h('strong', { style: { fontFamily: 'monospace' } }, it.eq), ' ', it.story));
                })),
              h('h4', { style: { margin: '12px 0 0', fontSize: 15 } }, __alloT('stem.funcgrapher.teacher_results', 'Results')),
              h('div', { tabIndex: 0, role: 'region', 'aria-label': __alloT('stem.funcgrapher.teacher_results', 'Results'), style: { overflowX: 'auto', marginTop: 6 } },
                h('table', { 'data-teacher-progress': true, style: Object.assign({ borderCollapse: 'collapse' }, fgCoreStyles.text) },
                  h('tbody', null, fgProgressRows().map(function(r, i) { return h('tr', { key: i }, h('th', { scope: 'row', style: { textAlign: 'left', padding: '4px 8px', borderBottom: '1px solid ' + fgEdge } }, r[0]), h('td', { style: { padding: '4px 8px', borderBottom: '1px solid ' + fgEdge } }, String(r[1]))); })))),
              h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 } },
                h('button', { type: 'button', 'data-teacher-csv': true, onClick: function() { if (GA) GA.downloadText('function-grapher-progress.csv', GA.csvText([['metric', 'value']].concat(fgProgressRows())), 'text/csv'); }, style: fgBtn }, __alloT('stem.funcgrapher.teacher_csv', 'Download progress (CSV)')),
                h('button', { type: 'button', 'data-teacher-md': true, onClick: function() { if (GA) GA.downloadText('function-grapher-report.md', fgReportMarkdown(), 'text/markdown'); }, style: fgBtn }, __alloT('stem.funcgrapher.teacher_md', 'Download report (Markdown)')),
                h('button', { type: 'button', 'data-teacher-print': true, onClick: function() { var ok = GA && GA.printReport(__alloT('stem.funcgrapher.report_title', 'Function Grapher progress'), fgProgressRows(), d.secantResult && d.secantResult.ok ? fgSecantMarkdown(d.secantResult, d.secantReflection, !!d.secantReveal) : ''); if (!ok && typeof addToast === 'function') addToast(__alloT('stem.funcgrapher.teacher_print_blocked', 'The print window was blocked. Allow pop-ups, or download the report instead.'), 'warning'); }, style: fgBtn }, __alloT('stem.funcgrapher.teacher_print', 'Print report'))));
          }
          // Four-way matching items (render scope: the Practice cards and the Teacher assignment list read them).
          var MATCH_BANK = [
            { id: 'lin_grow', fam: 'linear', band: 0, eq: 'y = 3x + 2', f: function(x) { return 3 * x + 2; }, yw: [-2, 20], confuse: ['lin_slow', 'lin_add2'], story: __alloT('stem.funcgrapher.match_story_lin_grow', 'A plant is 2 cm tall and grows 3 cm every week.') },
            { id: 'lin_slow', fam: 'linear', band: 0, eq: 'y = 2x + 3', f: function(x) { return 2 * x + 3; }, yw: [-2, 20], confuse: ['lin_grow', 'lin_add2'], story: __alloT('stem.funcgrapher.match_story_lin_slow', 'A savings jar starts with $3, and $2 is added every day.') },
            { id: 'lin_add2', fam: 'linear', band: 0, eq: 'y = 2x + 2', f: function(x) { return 2 * x + 2; }, yw: [-2, 20], confuse: ['exp_double', 'lin_slow'], story: __alloT('stem.funcgrapher.match_story_lin_add2', 'A stack starts with 2 books, and 2 more books are added every day.') },
            { id: 'lin_down', fam: 'linear', band: 0, eq: 'y = −2x + 8', f: function(x) { return -2 * x + 8; }, yw: [-4, 10], confuse: ['exp_half', 'lin_slow'], story: __alloT('stem.funcgrapher.match_story_lin_down', 'A candle is 8 cm tall and burns down 2 cm every hour.') },
            { id: 'exp_double', fam: 'exponential', band: 1, eq: 'y = 2 · 2^x', f: function(x) { return 2 * Math.pow(2, x); }, yw: [-2, 34], confuse: ['lin_add2', 'quad_area'], story: __alloT('stem.funcgrapher.match_story_exp_double', 'A colony of 2 bacteria doubles every hour.') },
            { id: 'exp_half', fam: 'exponential', band: 1, eq: 'y = 16 · (1/2)^x', f: function(x) { return 16 * Math.pow(0.5, x); }, yw: [-2, 17], confuse: ['lin_down', 'rat_share'], story: __alloT('stem.funcgrapher.match_story_exp_half', 'A 16 g sample loses half of its mass every day.') },
            { id: 'quad_area', fam: 'quadratic', band: 1, eq: 'y = x²', f: function(x) { return x * x; }, yw: [-2, 26], confuse: ['exp_double', 'abs_door'], story: __alloT('stem.funcgrapher.match_story_quad_area', 'The area of a square tile whose sides are x cm long.') },
            { id: 'abs_door', fam: 'absolute', band: 1, eq: 'y = |x − 2|', f: function(x) { return Math.abs(x - 2); }, yw: [-1, 4], confuse: ['quad_area', 'lin_down'], story: __alloT('stem.funcgrapher.match_story_abs_door', 'Your distance from a door 2 m along a hallway, when you stand x m along it.') },
            { id: 'sqrt_side', fam: 'sqrt', band: 2, eq: 'y = √x', f: function(x) { return Math.sqrt(x); }, yw: [-0.5, 2.5], confuse: ['quad_area', 'rat_share'], story: __alloT('stem.funcgrapher.match_story_sqrt_side', 'The side length of a square whose area is x square metres.') },
            { id: 'rat_share', fam: 'rational', band: 2, eq: 'y = 12/x', f: function(x) { return 12 / x; }, yw: [-1, 14], tx: [1, 2, 3, 4, 5], confuse: ['exp_half', 'lin_down'], story: __alloT('stem.funcgrapher.match_story_rat_share', '12 cups of juice shared equally among x friends: the cups each friend gets.') }
          ];

          // ── Transformation Lab: y = a·f(b(x − h)) + k, parent kept as a dashed ghost. State lives
          // under d.tf; the graded {type, a, b, c} keys are never touched here. In Practice
          // (targetMode) it also shows a target to match, with hints. ──
          function fgRenderTfLab(targetMode) {
          var tf = fgTfNormalize(d.tf), pending = tf.pending;
          var ink = isContrast ? '#ffffff' : isDark ? '#e2e8f0' : '#0f172a', surface = isContrast ? '#000000' : isDark ? '#0f172a' : '#ffffff', border = isContrast ? '#facc15' : '#64748b';
          var curve = fgCurve.color, ghost = fgPal ? fgPal.muted : '#475569', grid = fgGridInk, axis = fgAxisInk;
          var btn = { minHeight: 44, padding: '6px 12px', borderRadius: 8, border: '1px solid ' + border, background: surface, color: ink, fontSize: 13, cursor: 'pointer', whiteSpace: 'normal', overflowWrap: 'anywhere', maxWidth: '100%' };
          var PARENTS = [
            { id: 'x', label: 'y = x', pts: [-2, -1, 0, 1, 2] },
            { id: 'x2', label: 'y = x²', pts: [-2, -1, 0, 1, 2] },
            { id: 'abs', label: 'y = |x|', pts: [-2, -1, 0, 1, 2] },
            { id: 'sqrt', label: 'y = √x', pts: [0, 1, 4] },
            { id: 'recip', label: 'y = 1/x', pts: [-2, -1, 1, 2] },
            { id: 'exp2', label: 'y = 2^x', pts: [-2, -1, 0, 1, 2] },
            { id: 'sin', label: 'y = sin x', pts: [-Math.PI, -Math.PI / 2, 0, Math.PI / 2, Math.PI], names: ['−π', '−π/2', '0', 'π/2', 'π'] }
          ];
          var parent = PARENTS.filter(function(p) { return p.id === tf.parent; })[0];
          var SLIDERS = [
            { key: 'a', label: __alloT('stem.funcgrapher.tf_a', 'a: vertical stretch or flip'), min: -4, max: 4, step: 0.25 },
            { key: 'b', label: __alloT('stem.funcgrapher.tf_b', 'b: horizontal stretch or flip'), min: -4, max: 4, step: 0.25 },
            { key: 'h', label: __alloT('stem.funcgrapher.tf_h', 'h: horizontal shift'), min: -6, max: 6, step: 0.5 },
            { key: 'k', label: __alloT('stem.funcgrapher.tf_k', 'k: vertical shift'), min: -6, max: 6, step: 0.5 }
          ];
          var CHOICES = { a: ['stretch_v', 'compress_v', 'flip_x'], b: ['compress_h', 'stretch_h', 'flip_y'], h: ['right', 'left'], k: ['up', 'down'] };
          var CHOICE_TEXT = {
            right: __alloT('stem.funcgrapher.tf_choice_right', 'Moves right'), left: __alloT('stem.funcgrapher.tf_choice_left', 'Moves left'),
            up: __alloT('stem.funcgrapher.tf_choice_up', 'Moves up'), down: __alloT('stem.funcgrapher.tf_choice_down', 'Moves down'),
            stretch_v: __alloT('stem.funcgrapher.tf_choice_stretch_v', 'Gets taller (vertical stretch)'), compress_v: __alloT('stem.funcgrapher.tf_choice_compress_v', 'Gets flatter (vertical compression)'),
            flip_x: __alloT('stem.funcgrapher.tf_choice_flip_x', 'Flips over the x-axis'), compress_h: __alloT('stem.funcgrapher.tf_choice_compress_h', 'Gets narrower (horizontal compression)'),
            stretch_h: __alloT('stem.funcgrapher.tf_choice_stretch_h', 'Gets wider (horizontal stretch)'), flip_y: __alloT('stem.funcgrapher.tf_choice_flip_y', 'Flips left to right')
          };
          var RESULT_TEXT = {
            right: __alloT('stem.funcgrapher.tf_result_right', 'moved right {n} units'), left: __alloT('stem.funcgrapher.tf_result_left', 'moved left {n} units'),
            up: __alloT('stem.funcgrapher.tf_result_up', 'moved up {n} units'), down: __alloT('stem.funcgrapher.tf_result_down', 'moved down {n} units'),
            stretch_v: __alloT('stem.funcgrapher.tf_result_stretch_v', 'stretched vertically (taller)'), compress_v: __alloT('stem.funcgrapher.tf_result_compress_v', 'compressed vertically (flatter)'),
            flip_x: __alloT('stem.funcgrapher.tf_result_flip_x', 'flipped over the x-axis'), compress_h: __alloT('stem.funcgrapher.tf_result_compress_h', 'compressed horizontally (narrower)'),
            stretch_h: __alloT('stem.funcgrapher.tf_result_stretch_h', 'stretched horizontally (wider)'), flip_y: __alloT('stem.funcgrapher.tf_result_flip_y', 'flipped left to right'),
            flatten: __alloT('stem.funcgrapher.tf_result_flatten', 'collapsed to a horizontal line'), unflatten: __alloT('stem.funcgrapher.tf_result_unflatten', 'came back from a horizontal line'), none: __alloT('stem.funcgrapher.tf_result_none', 'did not change')
          };
          function setTf(patch) {
            setLabToolData(function(prev) {
              var baseFg = Object.assign({}, DEFAULT_FG, prev && prev.funcGrapher);
              var cur = fgTfNormalize(baseFg.tf);
              return Object.assign({}, prev, { funcGrapher: Object.assign({}, baseFg, { tf: Object.assign({}, cur, patch) }) });
            });
          }
          function resultText(last) {
            var effects = fgTfEffects(last.key, last.from, last.to), n = fgTfNum(Math.abs(last.to - last.from));
            var text = fgFill(__alloT('stem.funcgrapher.tf_result', 'Result: the graph {effects}.'), { effects: effects.map(function(e) { return fgFill(RESULT_TEXT[e], { n: n }); }).join(' ' + __alloT('stem.funcgrapher.tf_and', 'and') + ' ') });
            if (effects.indexOf('flip_y') >= 0 && (tf.parent === 'x2' || tf.parent === 'abs')) text += ' ' + __alloT('stem.funcgrapher.tf_symmetric', 'This parent is symmetric, so the flipped graph lands on itself.');
            if (!last.pred || !CHOICE_TEXT[last.pred]) return text;
            return fgFill(effects.indexOf(last.pred) >= 0 ? __alloT('stem.funcgrapher.tf_pred_matched', 'Your prediction matched: {pred}.') : __alloT('stem.funcgrapher.tf_pred_missed', 'You predicted: {pred}. Look again.'), { pred: CHOICE_TEXT[last.pred] }) + ' ' + text;
          }
          // Practice: a dotted target graph to match, teacher-assigned targets first.
          var tgtList = [];
          if (targetMode) {
            fgTfTargetList(d.tfTargets).forEach(function(tg) { tgtList.push(Object.assign({ assigned: true }, tg)); });
            FG_TF_TARGETS.forEach(function(tg) { var k = fgTfEquation(tg); if (!tgtList.some(function(o) { return o.key === k; })) tgtList.push(Object.assign({ key: k }, tg)); });
          }
          var tgtState = d.tfTarget && typeof d.tfTarget === 'object' && !Array.isArray(d.tfTarget) ? d.tfTarget : {};
          var tgt = targetMode ? (tgtList.filter(function(tg) { return tg.key === tgtState.key; })[0] || tgtList[0]) : null;
          var tfDone = Array.isArray(d.tfDone) ? d.tfDone : [];
          var tgtHint = tgt && tgtState.hintKey === tgt.key && isFinite(tgtState.hint) ? tgtState.hint : 0;
          var tgtMatched = tgt ? fgTfSameGraph(tf, tgt) : false, tgtDone = tgt ? tfDone.indexOf(tgt.key) >= 0 : false;
          // A match pays once per target, and not after its answer was shown.
          function hitTarget(next) {
            if (!tgt || tgtDone || !fgTfSameGraph(next, tgt)) return '';
            upd('tfDone', tfDone.concat([tgt.key]).slice(-40));
            if (tgtHint < 4 && typeof awardStemXP === 'function') awardStemXP('funcGrapher', 5, 'Transformation target matched');
            return ' ' + __alloT('stem.funcgrapher.tf_target_hit', 'Matched: your graph lands on the target.');
          }
          function commit(key, to, pred) {
            var last = { key: key, from: tf[key], to: to, pred: pred || '' }, patch = { pending: null, last: last };
            patch[key] = to;
            setTf(patch);
            var said = resultText(last) + hitTarget(Object.assign({}, tf, patch));
            if (typeof announceToSR === 'function') announceToSR(said);
          }
          function onSlide(key, v) {
            if (!isFinite(v)) return;
            if (!tf.predictOn) { if (v !== tf[key]) commit(key, v, ''); return; }
            if (v === tf[key]) { setTf({ pending: null }); return; }
            if (!pending && typeof announceToSR === 'function') announceToSR(__alloT('stem.funcgrapher.tf_predict_now', 'Predict first: the change is applied after you choose.'));
            setTf({ pending: { key: key, to: v } });
          }
          var eq = fgTfEquation(tf);
          function par(x) { return fgTfParent(tf.parent, x); }
          function img(x) { return tf.a * fgTfParent(tf.parent, tf.b * (x - tf.h)) + tf.k; }
          var TW = 440, TH = 300, TP = 34, X0 = -8, X1 = 8, Y0 = -8, Y1 = 8;
          function sx(x) { return TP + (x - X0) / (X1 - X0) * (TW - 2 * TP); }
          function sy(y) { return TH - TP - (y - Y0) / (Y1 - Y0) * (TH - 2 * TP); }
          function inWin(x, y) { return typeof x === 'number' && typeof y === 'number' && isFinite(x) && isFinite(y) && x >= X0 && x <= X1 && y >= Y0 && y <= Y1; }
          function pathOf(fn) {
            if (!GA) return '';
            var out = '';
            GA.analyse(GA.sample(fn, X0, X1, 321), { evaluate: fn, ymin: Y0, ymax: Y1 }).runs.forEach(function(run) {
              if (run.length < 2) return;
              run.forEach(function(p, i) { out += (i ? ' L' : ' M') + sx(p.x).toFixed(1) + ',' + sy(Math.max(Y0 - 16, Math.min(Y1 + 16, p.y))).toFixed(1); });
            });
            return out.trim();
          }
          var rows = parent.pts.map(function(px, i) {
            var py = par(px), ix = tf.b !== 0 ? tf.h + px / tf.b : null, iy = isFinite(py) ? tf.a * py + tf.k : null;
            return { name: parent.names ? parent.names[i] : fgTfNum(px), px: px, py: py, ix: ix, iy: iy };
          });
          var imgDesc = GA ? GA.describeGraph(GA.sample(img, X0, X1, 201), { t: __alloT, evaluate: img, ymin: Y0, ymax: Y1 }) : null;
          var tgtDesc = tgt && GA ? GA.describeGraph(GA.sample(function(x) { return fgTfImage(tgt, x); }, X0, X1, 201), { t: __alloT, evaluate: function(x) { return fgTfImage(tgt, x); }, ymin: Y0, ymax: Y1 }) : null;
          var ticks = [-8, -6, -4, -2, 0, 2, 4, 6, 8];
          return h('section', { 'data-transform-lab': true, 'aria-labelledby': 'fg-tf-title', style: { marginTop: 16, padding: 14, borderRadius: 12, border: '1px solid ' + border, background: surface, color: ink, overflowWrap: 'anywhere' } },
            h('h3', { id: 'fg-tf-title', style: { fontSize: 16, fontWeight: 800, margin: 0 } }, __alloT('stem.funcgrapher.tf_title', 'Transformation Lab')),
            h('p', { style: { fontSize: 14, margin: '6px 0 10px' } }, __alloT('stem.funcgrapher.tf_intro', 'Choose a parent function, then change a, b, h and k in y = a·f(b(x − h)) + k. The dashed curve is the parent; the solid curve is the transformed graph.')),
            h('div', { role: 'group', 'aria-label': __alloT('stem.funcgrapher.tf_parent_group', 'Parent function'), style: { display: 'flex', flexWrap: 'wrap', gap: 6 } },
              PARENTS.map(function(p) { var on = p.id === tf.parent; return h('button', { key: p.id, type: 'button', 'data-tf-parent-choice': p.id, 'aria-pressed': on, onClick: function() { setTf({ parent: p.id, pending: null, last: null }); var hit = hitTarget(Object.assign({}, tf, { parent: p.id })); if (hit && typeof announceToSR === 'function') announceToSR(hit.trim()); }, style: Object.assign({}, btn, { fontWeight: on ? 800 : 500, borderWidth: on ? 3 : 1, fontFamily: 'monospace' }) }, p.label); })),
            tgt ? h('div', { 'data-tf-target-card': tgt.key, style: { marginTop: 10, padding: 10, borderRadius: 8, border: '2px solid ' + border } },
              h('p', { style: { fontSize: 14, fontWeight: 700, margin: 0 } }, __alloT('stem.funcgrapher.tf_target_title', 'Match the target')),
              h('p', { style: { fontSize: 14, margin: '4px 0 6px' } }, __alloT('stem.funcgrapher.tf_target_intro', 'Choose a parent and set a, b, h and k so your solid graph lands on the dotted target.')),
              h('div', { role: 'group', 'aria-label': __alloT('stem.funcgrapher.tf_target_pick', 'Choose a target'), style: { display: 'flex', flexWrap: 'wrap', gap: 6 } },
                tgtList.map(function(tg, i) {
                  var on = tg.key === tgt.key, done = tfDone.indexOf(tg.key) >= 0;
                  return h('button', { key: tg.key, type: 'button', 'data-tf-target-choice': i, 'aria-pressed': on, onClick: function() { upd('tfTarget', { key: tg.key }); }, style: Object.assign({}, btn, { fontWeight: on ? 800 : 500, borderWidth: on ? 3 : 1 }) },
                    fgFill(tg.assigned ? __alloT('stem.funcgrapher.tf_target_assigned', 'Target {n} (from your teacher)') : __alloT('stem.funcgrapher.tf_target_n', 'Target {n}'), { n: i + 1 }) + (done ? ' ✓' : ''));
                })),
              h('p', { 'data-tf-target-status': tgtMatched ? 'matched' : 'open', role: 'status', style: { fontSize: 14, fontWeight: 700, margin: '8px 0 0' } },
                tgtMatched ? __alloT('stem.funcgrapher.tf_target_hit', 'Matched: your graph lands on the target.') : __alloT('stem.funcgrapher.tf_target_open', 'Not matched yet: the dotted target and your solid graph differ.')),
              (tgtMatched || tgtHint >= 4) ? h('p', { 'data-tf-target-equation': true, style: { fontFamily: 'monospace', fontSize: 14, margin: '4px 0 0' } }, fgFill(__alloT('stem.funcgrapher.tf_target_eq', 'Target: {eq}'), { eq: fgTfEquation(tgt) })) : null,
              GA ? GA.hintLadder(React, { id: 'fg-tf-hints', t: __alloT, level: tgtHint, onLevel: function(n) { upd('tfTarget', { key: tgt.key, hintKey: tgt.key, hint: n }); }, announce: announceToSR, noXpNote: !tgtDone, styles: fgCoreStyles, steps: [
                __alloT('stem.funcgrapher.tf_hint_nudge', 'First pick the parent the target is built from. Then find one point you can read on it, such as its vertex, starting point or middle line.'),
                __alloT('stem.funcgrapher.tf_hint_strategy', 'Change one slider at a time: h moves the graph left or right, k moves it up or down, a stretches or flips it vertically, b squeezes or flips it horizontally.'),
                fgFill(__alloT('stem.funcgrapher.tf_hint_worked', 'The target is built from {parent} with h = {h} and k = {k}. Set those two first, then compare the shape for a and b.'), { parent: (PARENTS.filter(function(p) { return p.id === tgt.parent; })[0] || parent).label, h: fgTfNum(tgt.h), k: fgTfNum(tgt.k) }),
                fgFill(__alloT('stem.funcgrapher.tf_hint_answer', 'Set a = {a}, b = {b}, h = {h} and k = {k}: {eq}.'), { a: fgTfNum(tgt.a), b: fgTfNum(tgt.b), h: fgTfNum(tgt.h), k: fgTfNum(tgt.k), eq: fgTfEquation(tgt) })] }) : null) : null,
            h('p', { 'data-tf-equation': true, style: { fontFamily: 'monospace', fontSize: 16, fontWeight: 700, margin: '10px 0 6px' } }, eq),
            h('svg', { viewBox: '0 0 ' + TW + ' ' + TH, role: 'img', 'aria-label': fgFill(__alloT('stem.funcgrapher.tf_graph_label', 'Transformation Lab graph. Dashed parent: {parent}. Solid transformed graph: {eq}.'), { parent: parent.label, eq: eq }) + (imgDesc ? ' ' + imgDesc.short : '') + (tgtDesc ? ' ' + fgFill(__alloT('stem.funcgrapher.tf_target_desc', 'Dotted target: {desc}'), { desc: tgtDesc.short }) : ''), style: { width: '100%', maxHeight: 320, display: 'block', background: surface, borderRadius: 8 } },
              h('defs', null,
                h('clipPath', { id: 'fg-tf-clip' }, h('rect', { x: TP, y: TP, width: TW - 2 * TP, height: TH - 2 * TP, rx: 5 })),
                h('linearGradient', { id: 'fg-tf-well', x1: '0', y1: '0', x2: '0', y2: '1' },
                  h('stop', { offset: '0%', stopColor: isContrast ? '#000000' : isDark ? '#070d1e' : '#f8fafc' }),
                  h('stop', { offset: '100%', stopColor: isContrast ? '#000000' : isDark ? '#0f172a' : '#ffffff' })
                )
              ),
              h('rect', { x: TP, y: TP, width: TW - 2 * TP, height: TH - 2 * TP, rx: 5, fill: isContrast ? '#000000' : 'url(#fg-tf-well)', stroke: isContrast ? '#facc15' : isDark ? 'rgba(129,140,248,0.28)' : 'rgba(99,102,241,0.22)', strokeWidth: 1 }),
              ticks.map(function(v) { return h('g', { key: 'g' + v }, h('line', { x1: sx(v), x2: sx(v), y1: TP, y2: TH - TP, stroke: v === 0 ? axis : grid, strokeWidth: v === 0 ? 2 : 1 }), h('line', { x1: TP, x2: TW - TP, y1: sy(v), y2: sy(v), stroke: v === 0 ? axis : grid, strokeWidth: v === 0 ? 2 : 1 })); }),
              [-8, -4, 4, 8].map(function(v) { return h('g', { key: 't' + v }, h('text', { x: sx(v), y: sy(0) + 16, textAnchor: 'middle', fill: ink, style: { fontSize: fgFs(12) } }, fgTfNum(v)), h('text', { x: sx(0) - 5, y: sy(v) + 4, textAnchor: 'end', fill: ink, style: { fontSize: fgFs(12) } }, fgTfNum(v))); }),
              h('path', { 'data-tf-parent': true, d: pathOf(par), fill: 'none', stroke: ghost, strokeWidth: 2.5, strokeDasharray: '7 5', clipPath: 'url(#fg-tf-clip)' }),
              tgt ? h('path', { 'data-tf-target': true, d: pathOf(function(x) { return fgTfImage(tgt, x); }), fill: 'none', stroke: fgPal ? fgPal.curve(2).color : '#047857', strokeWidth: 3.5, strokeDasharray: '2 6', strokeLinecap: 'round', clipPath: 'url(#fg-tf-clip)' }) : null,
              !isContrast && h('path', { d: pathOf(img), fill: 'none', stroke: curve, strokeWidth: 7.5, strokeLinecap: 'round', opacity: isDark ? 0.26 : 0.14, clipPath: 'url(#fg-tf-clip)' }),
              h('path', { 'data-tf-image': true, d: pathOf(img), fill: 'none', stroke: curve, strokeWidth: 3, strokeLinecap: 'round', clipPath: 'url(#fg-tf-clip)' }),
              !isContrast && h('path', { d: pathOf(img), fill: 'none', stroke: isDark ? '#e0e7ff' : '#ffffff', strokeWidth: 0.95, strokeLinecap: 'round', opacity: isDark ? 0.65 : 0.45, clipPath: 'url(#fg-tf-clip)' }),
              rows.map(function(r, i) {
                return h('g', { key: 'p' + i },
                  inWin(r.px, r.py) && h('circle', { cx: sx(r.px), cy: sy(r.py), r: 4, fill: surface, stroke: ghost, strokeWidth: 2 }),
                  inWin(r.ix, r.iy) && !isContrast && h('circle', { cx: sx(r.ix), cy: sy(r.iy), r: 8.5, fill: curve, opacity: 0.2 }),
                  inWin(r.ix, r.iy) && h('circle', { cx: sx(r.ix), cy: sy(r.iy), r: 5, fill: curve, stroke: isContrast ? '#000000' : '#ffffff', strokeWidth: 1.2 }));
              })),
            h('p', { style: { fontSize: 12, margin: '4px 0 8px' } }, __alloT('stem.funcgrapher.tf_window', 'Fixed window: x and y from −8 to 8. Hollow dots: parent points. Filled dots: where they move.')),
            h('label', { style: { display: 'flex', alignItems: 'center', gap: 8, minHeight: 44, fontSize: 14 } },
              h('input', { type: 'checkbox', checked: tf.predictOn, onChange: function(e) { setTf({ predictOn: e.target.checked, pending: null }); }, style: { width: 24, height: 24, margin: 0, flexShrink: 0 } }),
              __alloT('stem.funcgrapher.tf_predict_toggle', 'Predict before each change')),
            h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 10 } },
              SLIDERS.map(function(s) {
                var isPending = pending && pending.key === s.key, shown = isPending ? pending.to : tf[s.key];
                return h('div', { key: s.key, style: { padding: 8, borderRadius: 8, border: (isPending ? '2px solid ' : '1px solid ') + border } },
                  h('label', { htmlFor: 'fg-tf-' + s.key, style: { display: 'block', fontSize: 14, fontWeight: 700 } }, s.label + ' = ' + fgTfNum(shown) + (isPending ? ' ' + __alloT('stem.funcgrapher.tf_pending_mark', '(not applied yet)') : '')),
                  h('input', { id: 'fg-tf-' + s.key, type: 'range', min: s.min, max: s.max, step: s.step, value: shown, onChange: function(e) { onSlide(s.key, parseFloat(e.target.value)); }, style: { width: '100%', minHeight: 28, accentColor: curve } }));
              })),
            pending ? h('div', { role: 'group', 'aria-labelledby': 'fg-tf-predict-q', 'data-tf-predict': pending.key, style: { marginTop: 10, padding: 10, borderRadius: 8, border: '2px solid ' + border } },
              h('p', { id: 'fg-tf-predict-q', style: { fontSize: 14, fontWeight: 700, margin: '0 0 6px' } }, fgFill(__alloT('stem.funcgrapher.tf_predict_q', 'You are changing {p} from {from} to {to}. Predict: what will the graph do?'), { p: pending.key, from: fgTfNum(tf[pending.key]), to: fgTfNum(pending.to) })),
              h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 6 } },
                CHOICES[pending.key].map(function(c) { return h('button', { key: c, type: 'button', 'data-tf-choice': c, onClick: function() { commit(pending.key, pending.to, c); }, style: btn }, CHOICE_TEXT[c]); }),
                h('button', { type: 'button', 'data-tf-choice': 'skip', onClick: function() { commit(pending.key, pending.to, ''); }, style: btn }, __alloT('stem.funcgrapher.tf_skip', 'Apply without predicting')),
                h('button', { type: 'button', 'data-tf-choice': 'cancel', onClick: function() { setTf({ pending: null }); }, style: btn }, __alloT('stem.funcgrapher.tf_cancel', 'Cancel this change')))) : null,
            tf.last ? h('p', { 'data-tf-result': true, style: { fontSize: 14, fontWeight: 600, margin: '10px 0 0' } }, resultText(tf.last)) : null,
            tf.last && typeof callTTS === 'function' ? h('button', { type: 'button', 'data-tf-read': true, 'aria-label': t('stem.funcgrapher.tf_read_aloud_aria', 'Read transformation explanation aloud'), onClick: function() { fgReadAloud(resultText(tf.last)); }, style: Object.assign({}, btn, { marginTop: 6, minHeight: 34, padding: '4px 10px', fontSize: 12 }) }, t('stem.funcgrapher.read_aloud', '\uD83D\uDD0A Read Aloud')) : null,
            tf.b === 0 ? h('p', { style: { fontSize: 13, margin: '8px 0 0' } }, __alloT('stem.funcgrapher.tf_b_zero', 'With b = 0 every input becomes 0, so the graph is a flat line, or nothing at all when f(0) is undefined.')) : null,
            h('div', { tabIndex: 0, role: 'region', 'aria-label': __alloT('stem.funcgrapher.tf_table_caption', 'Parent points and where they move'), style: { overflowX: 'auto', marginTop: 10 } },
              h('table', { 'data-tf-table': true, style: { width: '100%', borderCollapse: 'collapse', fontSize: 14 } },
                h('caption', { style: { textAlign: 'left', fontWeight: 700, color: ink } }, __alloT('stem.funcgrapher.tf_table_caption', 'Parent points and where they move')),
                h('thead', null, h('tr', null,
                  h('th', { scope: 'col', style: { textAlign: 'left', padding: 6, borderBottom: '1px solid ' + border } }, __alloT('stem.funcgrapher.tf_col_parent', 'Parent point (x, y)')),
                  h('th', { scope: 'col', style: { textAlign: 'left', padding: 6, borderBottom: '1px solid ' + border } }, __alloT('stem.funcgrapher.tf_col_image', 'Transformed point')))),
                h('tbody', null, rows.map(function(r, i) {
                  return h('tr', { key: i },
                    h('td', { style: { padding: 6, fontFamily: 'monospace' } }, '(' + r.name + ', ' + fgTfNum(r.py) + ')'),
                    h('td', { style: { padding: 6, fontFamily: 'monospace' } }, r.ix === null || r.iy === null ? '—' : '(' + fgTfNum(r.ix) + ', ' + fgTfNum(r.iy) + ')'));
                })))),
            h('p', { style: { fontSize: 13, margin: '6px 0 0' } }, __alloT('stem.funcgrapher.tf_rule', 'Each parent point (x, y) moves to (h + x/b, a·y + k).')),
            h('button', { type: 'button', onClick: function() { setTf({ a: 1, b: 1, h: 0, k: 0, pending: null, last: null }); }, style: Object.assign({}, btn, { marginTop: 10 }) }, __alloT('stem.funcgrapher.tf_reset', 'Reset a, b, h and k')));
          }

          // ── Keyboard shortcuts (WCAG 2.1.1): 1-6 pick function type, D/A/T/L toggle overlays ──
          function onFgKey(e) {
            var tgt = e.target || {};
            var tn = (tgt.tagName || '').toUpperCase();
            if (tn === 'INPUT' || tn === 'TEXTAREA' || tn === 'SELECT' || tgt.isContentEditable) return;
            var k = e.key;
            if (k >= '1' && k <= '9') {
              var idx = parseInt(k, 10) - 1;
              if (TYPES[idx]) {
                e.preventDefault();
                setFnType(TYPES[idx].id);
                if (typeof announceToSR === 'function') announceToSR(TYPES[idx].label + ' selected.');
              }
            } else if (k === 'd' || k === 'D') { e.preventDefault(); upd('showDeriv', !d.showDeriv); }
            else if (k === 'a' || k === 'A') { e.preventDefault(); upd('showArea', !d.showArea); }
            else if (k === 't' || k === 'T') { e.preventDefault(); upd('showTable', !d.showTable); }
            else if (k === 'l' || k === 'L') { e.preventDefault(); upd('showLearn', !d.showLearn); }
          }
          return React.createElement("div", {
              ref: _fgRootRef,
              "data-funcgrapher-root": "true",
              "data-funcgrapher-theme": isContrast ? "contrast" : (isDark ? "dark" : "light"),
              "data-funcgrapher-tool": "true",
              "data-cvd-palette": fgCvdSafe ? "okabe-ito" : "standard",
              className: "max-w-5xl mx-auto animate-in fade-in duration-200" + (reduceMotion ? " fg-reduce-motion" : ""),
              role: "region",
              "aria-label": __alloT('stem.funcgrapher.function_grapher_keyboard_shortcuts_1_', "Function Grapher. Keyboard shortcuts: 1 through 9 pick a function type, D derivative, A area, T table, L learn."),
              tabIndex: 0,
              onKeyDown: onFgKey
            },

            React.createElement("section", { "data-funcgrapher-command": "true", className: "mb-2 overflow-hidden rounded-2xl border border-indigo-200 bg-gradient-to-br from-slate-950 via-indigo-950 to-violet-900 text-white shadow-xl" },
              React.createElement("div", { className: "p-2.5 sm:p-3" },
                React.createElement("div", { className: "flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between" },
                  React.createElement("div", { className: "min-w-0" },
                    React.createElement("div", { className: "flex items-center gap-1.5 flex-wrap" },
                      !isEmbedded && (!(ctx && ctx.hostOwnsBack) ? (React.createElement("button", { type: 'button', onClick: () => setStemLabTool(null), className: "shrink-0 rounded-lg border border-white/20 bg-white/10 p-2 text-white hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-cyan-300", 'aria-label': __alloT('stem.funcgrapher.back_to_tools', 'Back to tools') }, React.createElement(ArrowLeft, { size: 18 }))) : null),
                      React.createElement("span", { className: "rounded-full bg-cyan-300/15 px-2.5 py-0.5 text-[0.625rem] font-black uppercase tracking-[0.16em] text-cyan-100 ring-1 ring-cyan-200/30" }, __alloT('stem.funcgrapher.subject_badge', 'Mathematics · Graph Exploration Console')),
                      !hideFamilyAnswer && React.createElement("span", { className: "rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-mono font-bold text-cyan-100 ring-1 ring-white/20" }, eqStr),
                      React.createElement("button", {
                        type: "button",
                        "data-cvd-toggle": "1",
                        "aria-pressed": fgCvdSafe ? "true" : "false",
                        onClick: function() {
                          var nextCvd = !fgCvdSafe;
                          upd('_cvdPalette', nextCvd);
                          if (typeof announceToSR === 'function') {
                            announceToSR(nextCvd
                              ? 'Okabe-Ito colorblind-safe multi-function curve palette with dash and marker cues enabled.'
                              : 'Standard function grapher curve palette restored.');
                          }
                        },
                        className: "rounded-lg border px-2.5 py-0.5 text-xs font-bold transition-colors",
                        style: fgCvdSafe
                          ? { background: '#0072B2', color: '#ffffff', borderColor: '#56B4E9', minHeight: 30 }
                          : { background: '#0f172a', color: '#f8fafc', borderColor: '#94a3b8', minHeight: 30 }
                      }, (fgCvdSafe ? '\u2713 ' : '') + 'Colorblind Palette')
                    ),
                    React.createElement("div", { className: "mt-1.5 flex items-center gap-2.5" },
                      React.createElement("svg", { width: 34, height: 34, viewBox: "0 0 44 44", "aria-hidden": "true", style: { flexShrink: 0, display: 'block' } },
                        React.createElement("rect", { x: 1.5, y: 1.5, width: 41, height: 41, rx: 11, fill: "#0f172a", stroke: fgCvdSafe ? "#56B4E9" : "#67e8f9", strokeWidth: 1.4 }),
                        React.createElement("line", { x1: 7, y1: 22, x2: 37, y2: 22, stroke: "#64748b", strokeWidth: 1.2 }),
                        React.createElement("line", { x1: 22, y1: 7, x2: 22, y2: 37, stroke: "#64748b", strokeWidth: 1.2 }),
                        React.createElement("path", { d: "M8 31 Q15 9 22 22 T36 13", fill: "none", stroke: fgCvdSafe ? "#56B4E9" : "#38bdf8", strokeWidth: 2.4, strokeLinecap: "round" }),
                        React.createElement("path", { d: "M9 12 Q22 36 35 12", fill: "none", stroke: fgCvdSafe ? "#D55E00" : "#c084fc", strokeWidth: 1.8, strokeDasharray: "3 2.5", strokeLinecap: "round" }),
                        React.createElement("circle", { cx: 22, cy: 22, r: 3, fill: fgCvdSafe ? "#E69F00" : "#fbbf24" })
                      ),
                      React.createElement("div", { className: "min-w-0" },
                        React.createElement("h2", { className: "mt-3 text-xl font-black tracking-tight sm:text-2xl" }, __alloT('stem.funcgrapher.function_grapher', "\uD83D\uDCC8 Function Grapher")),
                        React.createElement("p", { className: "mt-0.5 max-w-2xl text-xs leading-snug text-indigo-100" }, __alloT('stem.funcgrapher.hero_subtitle', "Change a rule, observe its shape, then use values and rates to explain the pattern."))
                      )
                    ),
                    React.createElement("div", { className: "mt-1.5 rounded-lg border border-white/15 bg-white/10 px-2.5 py-1 flex flex-wrap items-center gap-x-2 gap-y-0.5" },
                      React.createElement("span", { className: "text-[0.625rem] font-black uppercase tracking-[0.14em] text-cyan-200" }, __alloT('stem.funcgrapher.next_move_label', "Recommended next move") + ":"),
                      React.createElement("span", { className: "text-xs font-semibold text-white" }, nextMove)
                    )
                  ),
                  React.createElement("div", { className: "grid grid-cols-1 sm:grid-cols-3 gap-1.5 lg:w-[20rem]" },
                    [
                      { label: 'Family', value: hideFamilyAnswer ? __alloT('stem.funcgrapher.challenge_family_hidden', '? Answer the challenge') : activeType.emoji + ' ' + activeType.label },
                      { label: 'Evidence', value: String(evidenceCount) },
                      { label: 'Tools on', value: String(overlayCount) }
                    ].map(function(metric) {
                      return React.createElement("div", { key: metric.label, className: "min-w-0 rounded-lg border border-white/15 bg-white/10 px-2 py-1.5 text-center" },
                        React.createElement("div", { className: "truncate text-xs font-black text-white", title: metric.value }, metric.value),
                        React.createElement("div", { className: "mt-0.5 text-[0.625rem] leading-tight font-bold uppercase tracking-wider text-indigo-200" }, metric.label)
                      );
                    })
                  )
                ),
                React.createElement("ol", { className: "mt-1.5 grid gap-1.5 text-[0.6875rem] grid-cols-1 sm:grid-cols-3", "aria-label": __alloT('stem.funcgrapher.a11y_function_investigation_pathway', 'Function investigation pathway') },
                  [
                    { n: '1', title: 'Choose', detail: 'Pick a function family.' },
                    { n: '2', title: 'Transform', detail: 'Adjust coefficients and trace.' },
                    { n: '3', title: 'Explain', detail: 'Use intercepts, slope, or a table.' }
                  ].map(function(step) {
                    return React.createElement("li", { key: step.n, className: "flex items-center gap-1.5 rounded-lg border border-white/10 bg-black/15 px-2 py-1" },
                      React.createElement("span", { className: "allo-fg-step-num flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-cyan-300 text-[0.625rem] font-black text-slate-950" }, step.n),
                      React.createElement("span", { className: "min-w-0 truncate" }, React.createElement("strong", { className: "text-white" }, step.title), React.createElement("span", { className: "hidden md:inline text-indigo-200 ml-1" }, step.detail))
                    );
                  })
                ),
                fgCvdSafe && React.createElement("div", {
                  "data-funcgrapher-cvd-legend": "1",
                  role: "note",
                  "aria-label": __alloT('stem.funcgrapher.cvd_legend_aria', 'Okabe-Ito multi-function curve key with dash and marker styles'),
                  style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6, marginTop: 12, padding: '6px 10px', borderRadius: 10, background: '#0f172a', border: '1.5px solid #56B4E9', color: '#f8fafc', fontSize: 11 }
                },
                  [
                    { k: 'main', txt: '\u25CF Primary f(x) \u2014 Solid Curve', bg: '#0072B2', fg: '#ffffff' },
                    { k: 'deriv', txt: '\u25B2 Derivative f\u2032(x) \u2014 Dashed Curve', bg: '#E69F00', fg: '#0f172a' },
                    { k: 'cmp', txt: '\u25A0 Compare g(x) \u2014 Dash-Dot Curve', bg: '#D55E00', fg: '#ffffff' },
                    { k: 'pts', txt: '\u25C6 Intercepts & Extrema \u2014 Distinct Markers', bg: '#009E73', fg: '#ffffff' }
                  ].map(function(item) {
                    return React.createElement("span", {
                      key: item.k,
                      style: { display: 'inline-flex', alignItems: 'center', gap: 4, padding: '2px 8px', borderRadius: 999, fontWeight: 800, background: item.bg, color: item.fg, border: '1px solid rgba(255,255,255,0.45)' }
                    }, item.txt);
                  })
                )
              )
            ),

            // Function type buttons + Curated Starter Presets

            React.createElement("div", { className: "mb-2 rounded-xl border p-2 shadow-sm " + (isContrast ? "border-yellow-400 bg-black text-white" : isDark ? "border-slate-700 bg-slate-900" : "border-slate-200 bg-white") },
              React.createElement("p", { className: "mb-1 px-1 text-[0.625rem] font-black uppercase tracking-[0.16em] " + (isContrast ? "text-yellow-300" : isDark ? "text-slate-300" : "text-slate-600") }, __alloT('stem.funcgrapher.choose_family', "Choose a function family")),
              React.createElement("div", { className: "grid grid-cols-2 gap-1 sm:grid-cols-3 lg:grid-cols-5", role: "group", "aria-label": __alloT('stem.funcgrapher.a11y_function_families', 'Function families') },
                TYPES.map(function(tp) { return React.createElement("button", { type: 'button', key: tp.id, onClick: function() { setFnType(tp.id); },
                  className: "min-h-[2.25rem] min-w-0 whitespace-normal break-words px-2 py-1 rounded-lg text-xs font-bold transition-all focus:outline-none focus:ring-2 focus:ring-indigo-400 " + (d.type === tp.id && !hideFamilyAnswer ? 'bg-indigo-600 text-white shadow-md' : (isContrast ? 'bg-black text-white border border-yellow-400 hover:bg-neutral-900' : isDark ? 'bg-slate-800 text-slate-200 hover:bg-slate-700' : 'bg-slate-100 text-slate-700 hover:bg-indigo-50'))
                }, tp.emoji + " " + tp.label); })
              ),
              !fgQuizLeaks && React.createElement("details", { 'data-funcgrapher-presets': 'true', className: "mt-1.5 pt-1.5 border-t " + (isContrast ? "border-yellow-400" : isDark ? "border-slate-700" : "border-slate-200") },
                React.createElement("summary", { className: "cursor-pointer select-none text-[0.6875rem] font-bold uppercase tracking-wider " + (isContrast ? "text-yellow-300" : isDark ? "text-slate-300" : "text-slate-600") }, __alloT('stem.funcgrapher.presets_label', 'Presets:') + ' (7)'),
                React.createElement("div", { className: "mt-2 flex items-center gap-1.5 flex-wrap", role: "group", "aria-label": __alloT('stem.funcgrapher.starter_presets_aria', 'Curated function presets') },
                  [
                    { label: '2x − 1', type: 'linear', a: 2, b: -1, c: 0 },
                    { label: 'x² − 4', type: 'quadratic', a: 1, b: 0, c: -4 },
                    { label: '−0.5x² + 4', type: 'quadratic', a: -0.5, b: 0, c: 4 },
                    { label: '2 sin(x)', type: 'trig', a: 2, b: 1, c: 0 },
                    { label: 'e^(0.5x)', type: 'exponential', a: 1, b: 0.5, c: 0 },
                    { label: '2 / x', type: 'rational', a: 2, b: 0, c: 0 },
                    { label: '0.2x³ − x', type: 'cubic', a: 0.2, b: -1, c: 0 }
                  ].map(function(pr) {
                    return React.createElement("button", {
                      key: pr.label, type: "button",
                      className: "allo-fg-preset-chip px-2.5 py-1 rounded-full text-xs font-mono font-bold border " + (isContrast ? "border-yellow-400 bg-black text-yellow-300 hover:bg-neutral-900" : isDark ? "border-indigo-500/40 bg-indigo-950/60 text-indigo-200 hover:bg-indigo-900/70" : "border-indigo-200 bg-indigo-50 text-indigo-800 hover:bg-indigo-100"),
                      onClick: function() {
                        setLabToolData(function(prev) {
                          var fg = Object.assign({}, DEFAULT_FG, prev && prev.funcGrapher);
                          fg.type = pr.type; fg.a = pr.a; fg.b = pr.b; fg.c = pr.c;
                          fg.familiesTried = Object.assign({}, fg.familiesTried);
                          fg.familiesTried[pr.type] = true;
                          return Object.assign({}, prev, { funcGrapher: fg });
                        });
                        if (typeof announceToSR === 'function') announceToSR('Loaded preset ' + pr.label);
                      }
                    }, pr.label);
                  })
                )
              )
            ),

            // SVG Graph

            // The accessible name carries the key features (with an open question's answer withheld).
            (function () {
              var fgSvg2d = React.createElement("svg", { role: "img", "data-funcgrapher-graph": true, ref: fgMeasure, "aria-label": __alloT('stem.funcgrapher.a11y_function_graph_showing_the_configured_curve', 'Function graph showing the configured curve') + (fgDesc ? '. ' + fgDesc.short : '') + (rocPts && rocPts.rate !== null ? ' ' + fgRocLabel : ''), viewBox: "0 0 " + W + " " + H, className: "w-full rounded-xl border-2 shadow-sm " + (isContrast ? "bg-black border-yellow-400" : isDark ? "bg-slate-900 border-indigo-800" : "bg-white border-indigo-200"), style: { maxHeight: "340px", touchAction: "none", cursor: rocOn ? "crosshair" : "grab" },
              onPointerDown: function(e) { fgRocPointer(e, 'down'); }, onPointerMove: function(e) { fgRocPointer(e, 'move'); }, onPointerUp: function(e) { fgRocPointer(e, 'up'); }, onPointerCancel: function(e) { fgRocPointer(e, 'up'); } },

              // Studio coordinate well defs (gradients, clipPath, luminous area fill)
              React.createElement("defs", null,
                React.createElement("linearGradient", { id: "fg-studio-well-bg", x1: "0", y1: "0", x2: "0", y2: "1" },
                  React.createElement("stop", { offset: "0%", stopColor: isContrast ? "#000000" : isDark ? "#070d1e" : "#f8fafc" }),
                  React.createElement("stop", { offset: "52%", stopColor: isContrast ? "#000000" : isDark ? "#0d162d" : "#ffffff" }),
                  React.createElement("stop", { offset: "100%", stopColor: isContrast ? "#000000" : isDark ? "#070d1e" : "#f1f5f9" })
                ),
                React.createElement("linearGradient", { id: "fg-area-grad", x1: "0", y1: "0", x2: "0", y2: "1" },
                  React.createElement("stop", { offset: "0%", stopColor: isDark ? "#818cf8" : "#4f46e5", stopOpacity: isDark ? 0.36 : 0.22 }),
                  React.createElement("stop", { offset: "55%", stopColor: isDark ? "#38bdf8" : "#6366f1", stopOpacity: isDark ? 0.14 : 0.09 }),
                  React.createElement("stop", { offset: "100%", stopColor: isDark ? "#38bdf8" : "#6366f1", stopOpacity: 0.03 })
                ),
                React.createElement("linearGradient", { id: "fg-area-shimmer-grad", x1: "0", y1: "0", x2: "1", y2: "1" },
                  React.createElement("stop", { offset: "0%", stopColor: isDark ? "#c7d2fe" : "#818cf8", stopOpacity: 0.02 }),
                  React.createElement("stop", { offset: "50%", stopColor: isDark ? "#38bdf8" : "#6366f1", stopOpacity: isDark ? 0.22 : 0.12 }),
                  React.createElement("stop", { offset: "100%", stopColor: isDark ? "#c7d2fe" : "#818cf8", stopOpacity: 0.02 })
                ),
                React.createElement("clipPath", { id: "fg-main-plot-clip" },
                  React.createElement("rect", { x: pad, y: pad, width: W - 2 * pad, height: H - 2 * pad, rx: 6 })
                )
              ),

              // Recessed studio coordinate well frame
              React.createElement("rect", { x: pad, y: pad, width: W - 2 * pad, height: H - 2 * pad, rx: 6, fill: isContrast ? "#000000" : "url(#fg-studio-well-bg)", stroke: isContrast ? "#facc15" : isDark ? "rgba(129,140,248,0.28)" : "rgba(99,102,241,0.22)", strokeWidth: 1.2 }),

              // Rate of change: the secant through A and B with its slope triangle (drawn under the labels).
              fgRocOverlay(),

              // Grid lines: crisp minor subdivision path + major grid hierarchy (rendered behind curves)

              (function () {

                var gridLines = [];

                var fgNiceStep = function(span) {
                  var raw = Math.max(1, span / 10);
                  var pow = Math.pow(10, Math.floor(Math.log10(raw)));
                  var frac = raw / pow;
                  var nice = frac <= 1 ? 1 : frac <= 2 ? 2 : frac <= 5 ? 5 : 10;
                  return Math.max(1, nice * pow);
                };
                var xSpanG = Math.max(1e-6, xR.xMax - xR.xMin);
                var ySpanG = Math.max(1e-6, yR.yMax - yR.yMin);
                var xStep = xSpanG <= 10 ? 1 : xSpanG <= 30 ? 5 : fgNiceStep(xSpanG);
                var yStep = ySpanG <= 10 ? 1 : ySpanG <= 30 ? 5 : fgNiceStep(ySpanG);

                if (!isContrast) {
                  var minorD = '';
                  var xHalf = xStep / 2, yHalf = yStep / 2;
                  for (var mgx = Math.ceil(xR.xMin / xHalf) * xHalf; mgx <= xR.xMax; mgx += xHalf) {
                    if (Math.abs((mgx / xStep) - Math.round(mgx / xStep)) < 1e-6) continue;
                    var msx = toSX(mgx);
                    if (msx > pad && msx < W - pad) minorD += 'M' + msx.toFixed(1) + ' ' + pad + 'V' + (H - pad);
                  }
                  for (var mgy = Math.ceil(yR.yMin / yHalf) * yHalf; mgy <= yR.yMax; mgy += yHalf) {
                    if (Math.abs((mgy / yStep) - Math.round(mgy / yStep)) < 1e-6) continue;
                    var msy = toSY(mgy);
                    if (msy > pad && msy < H - pad) minorD += 'M' + pad + ' ' + msy.toFixed(1) + 'H' + (W - pad);
                  }
                  if (minorD) gridLines.push(React.createElement("path", { key: 'minorGrid', d: minorD, fill: "none", stroke: fgGridInk, strokeWidth: 0.65, opacity: isDark ? 0.32 : 0.42 }));
                }

                for (var gx = Math.ceil(xR.xMin / xStep) * xStep; gx <= xR.xMax; gx += xStep) {

                  var sx = toSX(gx);

                  if (sx > pad && sx < W - pad) {

                    gridLines.push(React.createElement("line", { key: 'gx' + gx, x1: sx, y1: pad, x2: sx, y2: H - pad, stroke: fgGridInk, strokeWidth: 1 }));

                  }

                }

                for (var gy = Math.ceil(yR.yMin / yStep) * yStep; gy <= yR.yMax; gy += yStep) {

                  var sy = toSY(gy);

                  if (sy > pad && sy < H - pad) {

                    gridLines.push(React.createElement("line", { key: 'gy' + gy, x1: pad, y1: sy, x2: W - pad, y2: sy, stroke: fgGridInk, strokeWidth: 1 }));

                  }

                }

                return gridLines;

              })(),

              // Glowing principal axes + origin reticle + precision arrows + subtle quadrant indicators

              !isContrast && toSY(0) >= pad && toSY(0) <= H - pad && React.createElement("line", { x1: pad, y1: toSY(0), x2: W - pad, y2: toSY(0), stroke: isDark ? "rgba(129,140,248,0.28)" : "rgba(79,70,229,0.14)", strokeWidth: 5 }),
              !isContrast && toSX(0) >= pad && toSX(0) <= W - pad && React.createElement("line", { x1: toSX(0), y1: pad, x2: toSX(0), y2: H - pad, stroke: isDark ? "rgba(129,140,248,0.28)" : "rgba(79,70,229,0.14)", strokeWidth: 5 }),

              React.createElement("line", { x1: pad, y1: toSY(0), x2: W - pad, y2: toSY(0), stroke: fgAxisInk, strokeWidth: 2 }),

              React.createElement("line", { x1: toSX(0), y1: pad, x2: toSX(0), y2: H - pad, stroke: fgAxisInk, strokeWidth: 2 }),

              !isContrast && toSY(0) >= pad && toSY(0) <= H - pad && React.createElement("path", { d: "M" + (W - pad - 6) + " " + (toSY(0) - 3.5) + "L" + (W - pad) + " " + toSY(0) + "L" + (W - pad - 6) + " " + (toSY(0) + 3.5), fill: "none", stroke: fgAxisInk, strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" }),
              !isContrast && toSX(0) >= pad && toSX(0) <= W - pad && React.createElement("path", { d: "M" + (toSX(0) - 3.5) + " " + (pad + 6) + "L" + toSX(0) + " " + pad + "L" + (toSX(0) + 3.5) + " " + (pad + 6), fill: "none", stroke: fgAxisInk, strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" }),

              (0 > xR.xMin && 0 < xR.xMax && 0 > yR.yMin && 0 < yR.yMax) && React.createElement("g", { "aria-hidden": "true" },
                !isContrast && React.createElement("circle", { cx: toSX(0), cy: toSY(0), r: 6.5, fill: isDark ? "rgba(129,140,248,0.14)" : "rgba(79,70,229,0.08)", stroke: fgAxisInk, strokeWidth: 0.8, opacity: 0.55 }),
                React.createElement("circle", { cx: toSX(0), cy: toSY(0), r: 3.5, fill: "none", stroke: fgAxisInk, strokeWidth: 1.5, opacity: 0.7 })
              ),

              React.createElement("g", { "aria-hidden": "true", opacity: isContrast ? 0.85 : 0.45 },
                React.createElement("text", { x: W - pad - 10, y: pad + 14, textAnchor: "end", fill: fgLabelInk, style: { fontSize: fgFs(12), fontWeight: '700' } }, "I"),
                React.createElement("text", { x: pad + 10, y: pad + 14, textAnchor: "start", fill: fgLabelInk, style: { fontSize: fgFs(12), fontWeight: '700' } }, "II"),
                React.createElement("text", { x: pad + 10, y: H - pad - 8, textAnchor: "start", fill: fgLabelInk, style: { fontSize: fgFs(12), fontWeight: '700' } }, "III"),
                React.createElement("text", { x: W - pad - 10, y: H - pad - 8, textAnchor: "end", fill: fgLabelInk, style: { fontSize: fgFs(12), fontWeight: '700' } }, "IV")
              ),

              // Axis labels

              React.createElement("text", { x: W - pad + 5, y: toSY(0) + 4, fill: fgLabelInk, style: { fontSize: fgFs(13), fontWeight: 'bold' } }, "x"),

              React.createElement("text", { x: toSX(0) + 5, y: pad - 5, fill: fgLabelInk, style: { fontSize: fgFs(13), fontWeight: 'bold' } }, "y"),

              // Area under curve (positive x) with luminous gradient wash & translucent shimmer

              d.showArea && integralDefined && areaPts.length > 1 && React.createElement("g", { clipPath: "url(#fg-main-plot-clip)" },
                React.createElement("polygon", {
                  "data-function-area": true,
                  points: toSX(0) + ',' + toSY(0) + ' ' + areaPts.map(p => p.sx + ',' + p.sy).join(' ') + ' ' + areaPts[areaPts.length - 1].sx + ',' + toSY(0),
                  fill: isContrast ? "rgba(250,204,21,0.22)" : "url(#fg-area-grad)", stroke: "none"
                }),
                !isContrast && React.createElement("polygon", {
                  className: "fg-area-shimmer",
                  points: toSX(0) + ',' + toSY(0) + ' ' + areaPts.map(p => p.sx + ',' + p.sy).join(' ') + ' ' + areaPts[areaPts.length - 1].sx + ',' + toSY(0),
                  fill: "url(#fg-area-shimmer-grad)", stroke: "none"
                }),
                !isContrast && React.createElement("polyline", {
                  points: areaPts.map(p => p.sx + ',' + p.sy).join(' '),
                  fill: "none", stroke: isDark ? "rgba(165,180,252,0.55)" : "rgba(79,70,229,0.35)", strokeWidth: 1.5, strokeLinecap: "round"
                })
              ),

              // Dashed luminous asymptotes (vertical & horizontal boundary energy dashes)

              d.type === 'rational' && (-d.b) > xR.xMin && (-d.b) < xR.xMax && React.createElement("g", null,
                !isContrast && React.createElement("line", { x1: toSX(-d.b), y1: pad, x2: toSX(-d.b), y2: H - pad, stroke: isDark ? "rgba(251,113,133,0.28)" : "rgba(225,29,72,0.18)", strokeWidth: 5 }),
                React.createElement("line", { className: isContrast ? undefined : "fg-asymptote-flow", x1: toSX(-d.b), y1: pad, x2: toSX(-d.b), y2: H - pad, stroke: isContrast ? "#facc15" : isDark ? "#fb7185" : "#e11d48", strokeWidth: 1.4, strokeDasharray: "6 4", "aria-label": fgFill(t('stem.funcgrapher.vertical_asymptote_aria', 'vertical asymptote at x = {x}'), { x: -d.b }) }),
                !isContrast && React.createElement("path", { "aria-hidden": "true", d: "M" + (toSX(-d.b) - 4) + " " + (pad + 1) + "H" + (toSX(-d.b) + 4) + "M" + (toSX(-d.b) - 4) + " " + (H - pad - 1) + "H" + (toSX(-d.b) + 4), stroke: isDark ? "#fb7185" : "#e11d48", strokeWidth: 1.6, strokeLinecap: "round" })
              ),
              d.type === 'rational' && d.c > yR.yMin && d.c < yR.yMax && React.createElement("g", { "aria-hidden": "true" },
                !isContrast && React.createElement("line", { x1: pad, y1: toSY(d.c), x2: W - pad, y2: toSY(d.c), stroke: isDark ? "rgba(56,189,248,0.24)" : "rgba(14,165,233,0.16)", strokeWidth: 4.5 }),
                React.createElement("line", { className: isContrast ? undefined : "fg-asymptote-flow", x1: pad, y1: toSY(d.c), x2: W - pad, y2: toSY(d.c), stroke: isContrast ? "#00ffff" : isDark ? "#38bdf8" : "#0284c7", strokeWidth: 1.3, strokeDasharray: "6 4" }),
                !isContrast && React.createElement("path", { d: "M" + (pad + 1) + " " + (toSY(d.c) - 4) + "V" + (toSY(d.c) + 4) + "M" + (W - pad - 1) + " " + (toSY(d.c) - 4) + "V" + (toSY(d.c) + 4), stroke: isDark ? "#38bdf8" : "#0284c7", strokeWidth: 1.5, strokeLinecap: "round" })
              ),
              d.type === 'log' && (-d.b) > xR.xMin && (-d.b) < xR.xMax && React.createElement("g", { "aria-hidden": "true" },
                !isContrast && React.createElement("line", { x1: toSX(-d.b), y1: pad, x2: toSX(-d.b), y2: H - pad, stroke: isDark ? "rgba(251,191,36,0.24)" : "rgba(217,119,6,0.16)", strokeWidth: 4.5 }),
                React.createElement("line", { className: isContrast ? undefined : "fg-asymptote-flow", x1: toSX(-d.b), y1: pad, x2: toSX(-d.b), y2: H - pad, stroke: isContrast ? "#facc15" : isDark ? "#fbbf24" : "#d97706", strokeWidth: 1.3, strokeDasharray: "6 4" }),
                !isContrast && React.createElement("path", { d: "M" + (toSX(-d.b) - 4) + " " + (pad + 1) + "H" + (toSX(-d.b) + 4) + "M" + (toSX(-d.b) - 4) + " " + (H - pad - 1) + "H" + (toSX(-d.b) + 4), stroke: isDark ? "#fbbf24" : "#d97706", strokeWidth: 1.5, strokeLinecap: "round" })
              ),
              d.type === 'exponential' && d.a !== 0 && d.b !== 0 && d.c > yR.yMin && d.c < yR.yMax && React.createElement("g", { "aria-hidden": "true" },
                !isContrast && React.createElement("line", { x1: pad, y1: toSY(d.c), x2: W - pad, y2: toSY(d.c), stroke: isDark ? "rgba(56,189,248,0.22)" : "rgba(14,165,233,0.14)", strokeWidth: 4 }),
                React.createElement("line", { className: isContrast ? undefined : "fg-asymptote-flow", x1: pad, y1: toSY(d.c), x2: W - pad, y2: toSY(d.c), stroke: isContrast ? "#00ffff" : isDark ? "#38bdf8" : "#0284c7", strokeWidth: 1.25, strokeDasharray: "6 4" }),
                !isContrast && React.createElement("path", { d: "M" + (pad + 1) + " " + (toSY(d.c) - 4) + "V" + (toSY(d.c) + 4) + "M" + (W - pad - 1) + " " + (toSY(d.c) - 4) + "V" + (toSY(d.c) + 4), stroke: isDark ? "#38bdf8" : "#0284c7", strokeWidth: 1.5, strokeLinecap: "round" })
              ),

              // Derivative trace (dual-pass luminous glow + accessible dash)

              d.showDeriv && derivSegs.map(function (seg, si) {
                if (seg.length <= 1) return null;
                var pts = seg.join(" ");
                return React.createElement("g", { key: 'dseg' + si, clipPath: "url(#fg-main-plot-clip)" },
                  !isContrast && React.createElement("polyline", { className: "fg-curve-bloom", points: pts, fill: "none", stroke: fgDerivCurve.color, strokeWidth: 6.5, strokeLinecap: "round", opacity: isDark ? 0.24 : 0.14 }),
                  React.createElement("polyline", { points: pts, "data-function-curve": "derivative", fill: "none", stroke: fgDerivCurve.color, strokeWidth: 2.5, strokeLinecap: "round", strokeDasharray: fgDerivCurve.dash.join(' ') || "6 3" })
                );
              }),

              // Main curve: silky phosphor curve bloom + primary 3px stroke + crisp specular core filament

              segments.map(function (seg, si) {
                if (seg.length <= 1) return null;
                var pts = seg.join(" ");
                return React.createElement("g", { key: 'seg' + si, clipPath: "url(#fg-main-plot-clip)" },
                  !isContrast && React.createElement("polyline", { className: "fg-curve-bloom", points: pts, fill: "none", stroke: fgCurve.color, strokeWidth: 9.5, strokeLinecap: "round", strokeLinejoin: "round", opacity: isDark ? 0.28 : 0.17 }),
                  !isContrast && React.createElement("polyline", { points: pts, fill: "none", stroke: fgCurve.color, strokeWidth: 5.2, strokeLinecap: "round", strokeLinejoin: "round", opacity: isDark ? 0.34 : 0.2 }),
                  React.createElement("polyline", { points: pts, "data-function-curve": "main", fill: "none", stroke: fgCurve.color, strokeWidth: 3, strokeLinecap: "round", strokeLinejoin: "round", style: { filter: isContrast ? 'none' : 'drop-shadow(0 0 4px rgba(' + (isDark ? '129,140,248,0.72' : '79,70,229,0.45') + '))' } }),
                  !isContrast && React.createElement("polyline", { points: pts, fill: "none", stroke: isDark ? "#e0e7ff" : "#ffffff", strokeWidth: 1, strokeLinecap: "round", strokeLinejoin: "round", opacity: isDark ? 0.72 : 0.52 })
                );
              }),

              // Comparison curve (dual-pass glow + accessible dash)
              d.compare && compareSegs.map(function (seg, si) {
                if (seg.length <= 1) return null;
                var pts = seg.join(" ");
                return React.createElement("g", { key: 'cseg' + si, clipPath: "url(#fg-main-plot-clip)" },
                  !isContrast && React.createElement("polyline", { className: "fg-curve-bloom", points: pts, fill: "none", stroke: fgCompareCurve.color, strokeWidth: 6.5, strokeLinecap: "round", opacity: isDark ? 0.22 : 0.13 }),
                  React.createElement("polyline", { points: pts, "data-function-curve": "compare", fill: "none", stroke: fgCompareCurve.color, strokeWidth: 2.5, strokeLinecap: "round", strokeDasharray: fgCompareCurve.dash.join(' ') || "8 4" })
                );
              }),

              // Tangent line at traceX (luminous laser tangent + pointer-trace crosshair reticle + animated tangent-slope halo)
              tangentInRange && (function() {
                var tLen = 3;
                var x1 = traceX - tLen, x2 = traceX + tLen;
                var y1t = traceY + traceSlope * (x1 - traceX);
                var y2t = traceY + traceSlope * (x2 - traceX);
                var txPx = toSX(traceX), tyPx = toSY(traceY);
                return React.createElement('g', null,
                  !isContrast && React.createElement('line', { x1: txPx, y1: pad, x2: txPx, y2: H - pad, stroke: isDark ? 'rgba(244,114,182,0.22)' : 'rgba(236,72,153,0.16)', strokeWidth: 1, strokeDasharray: '3 3', clipPath: 'url(#fg-main-plot-clip)' }),
                  !isContrast && React.createElement('line', { x1: pad, y1: tyPx, x2: W - pad, y2: tyPx, stroke: isDark ? 'rgba(244,114,182,0.22)' : 'rgba(236,72,153,0.16)', strokeWidth: 1, strokeDasharray: '3 3', clipPath: 'url(#fg-main-plot-clip)' }),
                  !isContrast && React.createElement('line', { x1: toSX(x1), y1: toSY(y1t), x2: toSX(x2), y2: toSY(y2t), stroke: 'rgba(236,72,153,0.28)', strokeWidth: 6, strokeLinecap: 'round', clipPath: 'url(#fg-main-plot-clip)' }),
                  React.createElement('line', { className: isContrast ? undefined : 'fg-asymptote-flow', x1: toSX(x1), y1: toSY(y1t), x2: toSX(x2), y2: toSY(y2t), stroke: '#ec4899', strokeWidth: 2, strokeDasharray: '6 4', clipPath: 'url(#fg-main-plot-clip)' }),
                  !isContrast && React.createElement('circle', { className: 'fg-trace-halo', cx: txPx, cy: tyPx, r: 12, fill: 'none', stroke: '#ec4899', strokeWidth: 1.5 }),
                  !isContrast && React.createElement('circle', { className: 'fg-trace-reticle', cx: txPx, cy: tyPx, r: 9.5, fill: 'none', stroke: isDark ? 'rgba(244,114,182,0.72)' : 'rgba(219,39,119,0.58)', strokeWidth: 1.2, strokeDasharray: '4 4' }),
                  !isContrast && React.createElement('path', { d: 'M' + (txPx - 13) + ' ' + tyPx + 'H' + (txPx - 6) + 'M' + (txPx + 6) + ' ' + tyPx + 'H' + (txPx + 13) + 'M' + txPx + ' ' + (tyPx - 13) + 'V' + (tyPx - 6) + 'M' + txPx + ' ' + (tyPx + 6) + 'V' + (tyPx + 13), stroke: 'rgba(236,72,153,0.68)', strokeWidth: 1.15, strokeLinecap: 'round' }),
                  React.createElement('circle', { cx: txPx, cy: tyPx, r: 10, fill: '#ec4899', opacity: 0.2 }),
                  React.createElement('circle', { cx: txPx, cy: tyPx, r: 5, fill: '#ec4899', stroke: 'white', strokeWidth: 1.6 }),
                  !isContrast && React.createElement('circle', { cx: txPx - 1.3, cy: tyPx - 1.3, r: 1.4, fill: '#ffffff', opacity: 0.85 }),
                  !fgTraceHidden && React.createElement('text', {
                    x: txPx > W - pad - 135 ? txPx - 12 : txPx + 12,
                    y: tyPx < pad + 34 ? tyPx + 24 : tyPx - 20,
                    textAnchor: txPx > W - pad - 135 ? 'end' : 'start',
                    fill: isContrast ? '#ffff00' : isDark ? '#f472b6' : '#be185d',
                    style: { fontSize: fgFs(12), fontWeight: 'bold', paintOrder: 'stroke', stroke: isContrast ? 'none' : (isDark ? '#0f172a' : '#ffffff'), strokeWidth: 3.5, strokeLinejoin: 'round' }
                  }, '(' + traceX.toFixed(1) + ', ' + traceY.toFixed(2) + ') m=' + traceSlope.toFixed(2))
                );
              })(),

              // Roots — pulsing tracking beacons (non-spoiler in root quiz mode)

              roots.map(function (r, i) {
                var rxPx = toSX(r), ryPx = toSY(0);
                var nearYAxis = Math.abs(rxPx - toSX(0)) < 26;
                var nearTrace = tangentInRange && Math.hypot(rxPx - toSX(traceX), ryPx - toSY(traceY)) < 40;
                var shiftLeft = nearYAxis || nearTrace;
                return React.createElement("g", { key: 'root' + i },
                  !isContrast && !hideRootAnswer && React.createElement("circle", { className: "fg-beacon-pulse", cx: rxPx, cy: ryPx, r: 9.5, fill: "none", stroke: "#ef4444", strokeWidth: 1.5 }),
                  !isContrast && React.createElement("path", { d: "M" + (rxPx - 10) + " " + ryPx + "H" + (rxPx + 10) + "M" + rxPx + " " + (ryPx - 10) + "V" + (ryPx + 10), stroke: "rgba(239,68,68,0.55)", strokeWidth: 1 }),
                  React.createElement("circle", { cx: rxPx, cy: ryPx, r: 9.5, fill: "#ef4444", opacity: isDark ? 0.24 : 0.16 }),
                  React.createElement("circle", { cx: rxPx, cy: ryPx, r: 4.5, fill: "#ef4444", stroke: "white", strokeWidth: 1.5, style: { filter: isContrast ? 'none' : 'drop-shadow(0 0 3px rgba(239,68,68,0.75))' } }),
                  !isContrast && React.createElement("circle", { cx: rxPx - 1.2, cy: ryPx - 1.2, r: 1.3, fill: "#ffffff", opacity: 0.85 }),
                  !hideRootAnswer && React.createElement("text", {
                    x: shiftLeft ? rxPx - 12 : rxPx,
                    y: ryPx - 12,
                    textAnchor: shiftLeft ? "end" : "middle",
                    fill: isContrast ? "#ff8080" : isDark ? "#fca5a5" : "#dc2626",
                    style: { fontSize: fgFs(12), fontWeight: 'bold', paintOrder: 'stroke', stroke: isContrast ? 'none' : (isDark ? '#0f172a' : '#ffffff'), strokeWidth: 3.5, strokeLinejoin: 'round' }
                  }, r.toFixed(2))
                );

              }),

              // Y-intercept — pulsing emerald tracking beacon (non-spoiler in y-int quiz mode)

              yIntercept >= yR.yMin && yIntercept <= yR.yMax && (function() {
                var yxPx = toSX(0), yyPx = toSY(yIntercept);
                var nearOrigin = Math.abs(yyPx - toSY(0)) < 26 || (tangentInRange && Math.hypot(yxPx - toSX(traceX), yyPx - toSY(traceY)) < 40);
                return React.createElement("g", null,
                  !isContrast && !hideYIntAnswer && React.createElement("circle", { className: "fg-beacon-pulse", cx: yxPx, cy: yyPx, r: 9.5, fill: "none", stroke: "#22c55e", strokeWidth: 1.5 }),
                  !isContrast && React.createElement("path", { d: "M" + (yxPx - 10) + " " + yyPx + "H" + (yxPx + 10) + "M" + yxPx + " " + (yyPx - 10) + "V" + (yyPx + 10), stroke: "rgba(34,197,94,0.55)", strokeWidth: 1 }),
                  React.createElement("circle", { cx: yxPx, cy: yyPx, r: 9.5, fill: "#22c55e", opacity: isDark ? 0.24 : 0.16 }),
                  React.createElement("circle", { cx: yxPx, cy: yyPx, r: 4.5, fill: "#22c55e", stroke: "white", strokeWidth: 1.5, style: { filter: isContrast ? 'none' : 'drop-shadow(0 0 3px rgba(34,197,94,0.75))' } }),
                  !isContrast && React.createElement("circle", { cx: yxPx - 1.2, cy: yyPx - 1.2, r: 1.3, fill: "#ffffff", opacity: 0.85 }),
                  !hideYIntAnswer && React.createElement("text", {
                    x: yxPx + 12,
                    y: nearOrigin ? yyPx + 18 : yyPx + 4,
                    fill: isContrast ? "#80ff80" : isDark ? "#4ade80" : "#15803d",
                    style: { fontSize: fgFs(12), fontWeight: 'bold', paintOrder: 'stroke', stroke: isContrast ? 'none' : (isDark ? '#0f172a' : '#ffffff'), strokeWidth: 3.5, strokeLinejoin: 'round' }
                  }, "(0, " + yIntercept.toFixed(1) + ")")
                );
              })(),

              // Critical points (local max / min) — pulsing violet/cyan extremum tracking beacons (non-spoiler)
              critPts.map(function (cp, i) {
                var isMax = cp.kind === 'max';
                var color = isMax ? (isContrast ? '#ff80ff' : isDark ? '#c084fc' : '#a855f7') : (isContrast ? '#00ffff' : isDark ? '#22d3ee' : '#0891b2');
                var cxPx = toSX(cp.x), cyPx = toSY(cp.y);
                return React.createElement("g", { key: 'cp' + i },
                  !isContrast && !fgQuizLeaks && !(hideYIntAnswer && cp.x === 0) && React.createElement("circle", { className: "fg-beacon-pulse", cx: cxPx, cy: cyPx, r: 9.5, fill: "none", stroke: color, strokeWidth: 1.5 }),
                  !isContrast && React.createElement("path", { d: "M" + (cxPx - 10) + " " + cyPx + "H" + (cxPx + 10) + "M" + cxPx + " " + (cyPx - 10) + "V" + (cyPx + 10), stroke: color, strokeWidth: 1, opacity: 0.5 }),
                  !isContrast && React.createElement("circle", { cx: cxPx, cy: cyPx, r: 9, fill: color, opacity: 0.18 }),
                  React.createElement("circle", {
                    cx: cxPx, cy: cyPx, r: 5,
                    fill: isContrast ? '#000000' : isDark ? '#0f172a' : '#ffffff', stroke: color, strokeWidth: 2,
                    style: { filter: isContrast ? 'none' : 'drop-shadow(0 0 3px ' + color + ')' }
                  }),
                  React.createElement("circle", { cx: cxPx, cy: cyPx, r: 2, fill: color }),
                  // A turning point on the y-axis would label the y-intercept.
                  !(hideYIntAnswer && cp.x === 0) && React.createElement("text", {
                    x: cxPx, y: cyPx + (isMax ? -11 : 17),
                    textAnchor: 'middle', fill: color,
                    style: { fontSize: fgFs(12), fontWeight: 'bold' }
                  }, (isMax ? '▲ max ' : '▼ min ') + '(' + cp.x.toFixed(1) + ', ' + cp.y.toFixed(2) + ')')
                );
              }),

              // Comparison intersections f(x) = g(x) — pulsing amber tracking beacons (non-spoiler)
              d.compare && !fgQuizLeaks && compareIntersections.map(function (pt, i) {
                var ixPx = toSX(pt.x), iyPx = toSY(pt.y);
                var iCol = isContrast ? '#ffff00' : (isDark ? '#fbbf24' : '#d97706');
                return React.createElement("g", { key: 'cint' + i, "aria-hidden": "true" },
                  !isContrast && React.createElement("circle", { className: "fg-beacon-pulse", cx: ixPx, cy: iyPx, r: 10, fill: "none", stroke: iCol, strokeWidth: 1.5 }),
                  !isContrast && React.createElement("circle", { cx: ixPx, cy: iyPx, r: 8, fill: iCol, opacity: 0.2 }),
                  React.createElement("circle", { cx: ixPx, cy: iyPx, r: 4.5, fill: iCol, stroke: isContrast ? '#000000' : '#ffffff', strokeWidth: 1.5 })
                );
              }),

              // Keyboard explorer position (Describe and Hear panel)
              fgGaPoint && fgGaPoint.x >= xR.xMin && fgGaPoint.x <= xR.xMax && React.createElement("g", { "data-function-explore-marker": true, "aria-hidden": "true" },
                React.createElement("line", { x1: toSX(fgGaPoint.x), y1: pad, x2: toSX(fgGaPoint.x), y2: H - pad, stroke: fgLabelInk, strokeWidth: 1.5, strokeDasharray: "4 4" }),
                fgGaPoint.y !== null && fgGaPoint.y >= yR.yMin && fgGaPoint.y <= yR.yMax && React.createElement("circle", { cx: toSX(fgGaPoint.x), cy: toSY(fgGaPoint.y), r: 8, fill: "none", stroke: fgLabelInk, strokeWidth: 3 })),

              // Grid text labels (rendered AFTER curves so they appear on top)

              (function () {

                var gridLabels = [];

                var xStep = (xR.xMax - xR.xMin) <= 10 ? 1 : (xR.xMax - xR.xMin) <= 30 ? 5 : 10;
                while ((W - 2 * pad) * xStep / (xR.xMax - xR.xMin) < 28 * fgTextScale) xStep *= 2;

                for (var gx = Math.ceil(xR.xMin / xStep) * xStep; gx <= xR.xMax; gx += xStep) {

                  var sx = toSX(gx);

                  if (sx > pad && sx < W - pad) {

                    gridLabels.push(React.createElement("text", { key: 'tx' + gx, x: sx, y: H - pad + 14, textAnchor: "middle", fill: fgLabelInk, style: { fontSize: fgFs(12), fontWeight: '600' } }, gx));

                  }

                }

                var yStep = (yR.yMax - yR.yMin) <= 10 ? 1 : (yR.yMax - yR.yMin) <= 30 ? 5 : 10;
                while ((H - 2 * pad) * yStep / (yR.yMax - yR.yMin) < 18 * fgTextScale) yStep *= 2;

                for (var gy = Math.ceil(yR.yMin / yStep) * yStep; gy <= yR.yMax; gy += yStep) {

                  var sy = toSY(gy);

                  if (sy > pad && sy < H - pad) {

                    gridLabels.push(React.createElement("text", { key: 'ty' + gy, x: pad - 5, y: sy + 3, textAnchor: "end", fill: fgLabelInk, style: { fontSize: fgFs(12), fontWeight: '600' } }, gy));

                  }

                }

                return gridLabels;

              })(),

              // Equation label

              React.createElement("text", { x: d.compare ? W / 3 : W / 2, y: H - 5, textAnchor: "middle", fill: isContrast ? "#ffff00" : isDark ? "#a5b4fc" : "#3730a3", style: { fontSize: fgFs(12), fontWeight: 'bold' } }, hideFamilyAnswer ? __alloT('stem.funcgrapher.challenge_equation_hidden', 'f(x) = ?') : eqStr),

              // Comparison equation label
              d.compare && eqStr2 && React.createElement("text", { x: W * 2 / 3, y: H - 5, textAnchor: "middle", fill: isContrast ? "#fbbf24" : isDark ? "#fb923c" : "#c2410c", style: { fontSize: fgFs(12), fontWeight: 'bold' } }, eqStr2)

            );
              if (!window.StemLab || !window.StemLab.StudyStage) return fgSvg2d;
              var fgSamples3d = [];
              var fgN = 56;
              var fgXSpan = Math.max(0.01, xR.xMax - xR.xMin);
              var fgYSpan = Math.max(0.01, yR.yMax - yR.yMin);
              for (var si = 0; si <= fgN; si++) {
                var sx = xR.xMin + (si / fgN) * fgXSpan;
                var sy = evalF(sx);
                var sg = d.compare ? evalF2(sx) : NaN;
                fgSamples3d.push([sx, Number.isFinite(sy) ? Math.max(yR.yMin, Math.min(yR.yMax, sy)) : null, Number.isFinite(sg) ? Math.max(yR.yMin, Math.min(yR.yMax, sg)) : null]);
              }
              var eqLbl = hideFamilyAnswer ? 'f(x) = ?' : (eqStr.trim() === 'f(x) =' ? ('f(x) = ' + (fmtCoeff(d.a, 'x', true) + fmtConst(d.b, d.a === 0) || '0')) : eqStr);
              var eq2Lbl = (d.compare && eqStr2) ? eqStr2 : '';
              var fgSig = [d.type, d.a, d.b, d.c, xR.xMin, xR.xMax, yR.yMin, yR.yMax, d.compare ? 1 : 0, eq2Lbl, isContrast ? 1 : 0, fgQuizLeaks ? 1 : 0].join('|');
              var fgCap = eqLbl + ' on [' + xR.xMin + ', ' + xR.xMax + '] (drag to orbit).';
              var fgLeg = [
                { color: isContrast ? '#ffff00' : '#818cf8', label: __alloT('stem.funcgrapher.study_leg_pos', 'f(x) ≥ 0') },
                { color: isContrast ? '#00ffff' : '#f43f5e', label: __alloT('stem.funcgrapher.study_leg_neg', 'f(x) < 0') },
                { color: isContrast ? '#00ffff' : '#ef4444', label: __alloT('stem.funcgrapher.study_leg_root', 'Roots') },
                { color: isContrast ? '#00ff00' : '#22c55e', label: __alloT('stem.funcgrapher.study_leg_yint', 'y-intercept') }
              ];
              var fgModelBase = {
                sig: fgSig, hc: isContrast, pts: fgSamples3d,
                xMin: xR.xMin, xMax: xR.xMax, yMin: yR.yMin, yMax: yR.yMax,
                compare: !!d.compare, roots: roots, yInt: yIntercept, crits: critPts,
                hideRoots: !!hideRootAnswer, hideYInt: !!hideYIntAnswer, quizLeaks: !!fgQuizLeaks,
                eqLabel: eqLbl, eq2Label: eq2Lbl
              };
              return React.createElement(window.StemLab.StudyStage, {
                React: React, t: ctx.t, name: 'funcgrapher', keepWidth: true, compareColumns: 420,
                cfg: fg3dStudy, height: 'clamp(240px,32vw,330px)', contrast: isContrast,
                editorLabel: __alloT('stem.funcgrapher.study_2d', '2D graph'),
                title: __alloT('stem.funcgrapher.study_views', 'Function graph views'),
                views: [
                  { label: __alloT('stem.funcgrapher.study_3d_ribbon', '3D ribbon'), description: fgCap, caption: fgCap, legend: fgLeg, model: Object.assign({ revolve: false }, fgModelBase, { sig: 'rib|' + fgSig }) },
                  { label: __alloT('stem.funcgrapher.study_3d_revolve', 'Revolve 3D'), description: fgCap, caption: eqLbl + ' revolved 270° around y = 0 (cutaway).', legend: [{ color: isContrast ? '#00ffff' : '#6366f1', label: __alloT('stem.funcgrapher.study_leg_solid', 'Solid shell') }, { color: isContrast ? '#00ffff' : '#ef4444', label: __alloT('stem.funcgrapher.study_leg_root', 'Roots') }], model: Object.assign({ revolve: true }, fgModelBase, { sig: 'rev|' + fgSig }) },
                  { label: __alloT('stem.funcgrapher.study_compare', 'Compare'), paired: true, description: fgCap, caption: fgCap, legend: fgLeg, model: Object.assign({ revolve: false }, fgModelBase, { sig: 'cmp|' + fgSig }) }
                ]
              }, fgSvg2d);
            })(),

            // ── Describe and Hear + keyboard explorer (shared core), and the calculator link ──
            fgDesc && (function() {
              var ink = isContrast ? '#ffffff' : isDark ? '#e2e8f0' : '#0f172a', surface = isContrast ? '#000000' : isDark ? '#0f172a' : '#ffffff', border = isContrast ? '#facc15' : '#64748b';
              var btn = { minHeight: 44, padding: '6px 12px', borderRadius: 8, border: '1px solid ' + border, background: surface, color: ink, fontSize: 13, fontWeight: 700, cursor: 'pointer', whiteSpace: 'normal', overflowWrap: 'anywhere', maxWidth: '100%' };
              return h('div', { 'data-funcgrapher-access': true, style: { marginTop: 8, padding: 10, borderRadius: 12, border: '1px solid ' + border, background: surface, color: ink } },
                GA.panel(React, {
                  id: 'funcgrapher-ga', t: __alloT, desc: fgDesc, points: fgPoints, index: fgGaIdx, samples: fgSamples,
                  // Clicks mark the engine's roots, the same list as the chips; no values are spoken.
                  sonify: { evaluate: evalF, zeros: fgZeros.xs, ymin: yR.yMin, ymax: yR.yMax },
                  open: !!d._gaOpen, onToggle: function() { upd('_gaOpen', !d._gaOpen); }, onIndex: function(i) { upd('_gaIdx', i); },
                  onChange: function() { upd('_gaTick', (typeof d._gaTick === 'number' ? d._gaTick : 0) + 1); }, announce: announceToSR, callTTS: callTTS,
                  extra: fgQuizLeaks ? null : h('button', { type: 'button', 'data-funcgrapher-open-calc': true, onClick: fgOpenInCalculator, style: btn }, __alloT('stem.funcgrapher.open_in_calculator', 'Open in Graphing Calculator')),
                  styles: { button: btn, text: { color: ink, fontSize: 14 }, region: { padding: '8px 10px', minHeight: 44, borderRadius: 8, border: '2px solid ' + border, background: surface, color: ink, fontFamily: 'monospace', fontSize: 14 }, help: { color: ink, fontSize: 12 } }
                }));
            })(),

            // ── Zoom / Pan Controls ──
            React.createElement("div", { className: "flex items-center gap-1.5 mt-2 mb-1 flex-wrap" },
              React.createElement("span", { className: "text-[0.6875rem] font-bold text-slate-600 uppercase tracking-wider mr-1" + onHostInk }, __alloT('stem.funcgrapher.view', "\uD83D\uDD0D View")),
              React.createElement("button", { type: 'button', onClick: function() { var cx = (xR.xMin + xR.xMax) / 2, cy = (yR.yMin + yR.yMax) / 2, hw = Math.max(0.5, (xR.xMax - xR.xMin) / 4), hh = Math.max(0.5, (yR.yMax - yR.yMin) / 4); upd('range', { xMin: cx - hw, xMax: cx + hw, yMin: cy - hh, yMax: cy + hh }); }, className: "px-2 py-1 rounded-md text-[0.6875rem] font-bold bg-slate-100 text-slate-600 hover:bg-indigo-50 border border-slate-400 transition-all", 'aria-label': __alloT('stem.funcgrapher.zoom_in', 'Zoom in') }, __alloT('stem.funcgrapher.zoom_in_2', "\u2795 Zoom In")),
              React.createElement("button", { type: 'button', onClick: function() { var cx = (xR.xMin + xR.xMax) / 2, cy = (yR.yMin + yR.yMax) / 2, hw = Math.min(500, (xR.xMax - xR.xMin)), hh = Math.min(500, (yR.yMax - yR.yMin)); upd('range', { xMin: cx - hw, xMax: cx + hw, yMin: cy - hh, yMax: cy + hh }); }, className: "px-2 py-1 rounded-md text-[0.6875rem] font-bold bg-slate-100 text-slate-600 hover:bg-indigo-50 border border-slate-400 transition-all", 'aria-label': __alloT('stem.funcgrapher.zoom_out', 'Zoom out') }, __alloT('stem.funcgrapher.zoom_out_2', "\u2796 Zoom Out")),
              React.createElement("button", { type: 'button', onClick: function() { var dx = (xR.xMax - xR.xMin) * 0.25; upd('range', { xMin: xR.xMin - dx, xMax: xR.xMax - dx, yMin: yR.yMin, yMax: yR.yMax }); }, className: "px-2 py-1 rounded-md text-[0.6875rem] font-bold bg-slate-100 text-slate-600 hover:bg-indigo-50 border border-slate-400 transition-all", 'aria-label': __alloT('stem.funcgrapher.pan_left', 'Pan left') }, "\u2B05"),
              React.createElement("button", { type: 'button', onClick: function() { var dx = (xR.xMax - xR.xMin) * 0.25; upd('range', { xMin: xR.xMin + dx, xMax: xR.xMax + dx, yMin: yR.yMin, yMax: yR.yMax }); }, className: "px-2 py-1 rounded-md text-[0.6875rem] font-bold bg-slate-100 text-slate-600 hover:bg-indigo-50 border border-slate-400 transition-all", 'aria-label': __alloT('stem.funcgrapher.pan_right', 'Pan right') }, "\u27A1"),
              React.createElement("button", { type: 'button', onClick: function() { var dy = (yR.yMax - yR.yMin) * 0.25; upd('range', { xMin: xR.xMin, xMax: xR.xMax, yMin: yR.yMin + dy, yMax: yR.yMax + dy }); }, className: "px-2 py-1 rounded-md text-[0.6875rem] font-bold bg-slate-100 text-slate-600 hover:bg-indigo-50 border border-slate-400 transition-all", 'aria-label': __alloT('stem.funcgrapher.pan_up', 'Pan up') }, "\u2B06"),
              React.createElement("button", { type: 'button', onClick: function() { var dy = (yR.yMax - yR.yMin) * 0.25; upd('range', { xMin: xR.xMin, xMax: xR.xMax, yMin: yR.yMin - dy, yMax: yR.yMax - dy }); }, className: "px-2 py-1 rounded-md text-[0.6875rem] font-bold bg-slate-100 text-slate-600 hover:bg-indigo-50 border border-slate-400 transition-all", 'aria-label': __alloT('stem.funcgrapher.pan_down', 'Pan down') }, "\u2B07"),
              React.createElement("button", { type: 'button', onClick: function() { upd('range', { xMin: -10, xMax: 10, yMin: -10, yMax: 10 }); }, className: "px-2 py-1 rounded-md text-[0.6875rem] font-bold bg-indigo-50 text-indigo-600 hover:bg-indigo-100 border border-indigo-600 transition-all", 'aria-label': __alloT('stem.funcgrapher.reset_view', 'Reset view') }, __alloT('stem.funcgrapher.reset', "\u21BA Reset")),
              React.createElement("span", { className: "text-[0.6875rem] text-slate-600 ml-1" + onHostInk }, "x:[" + xR.xMin.toFixed(0) + "," + xR.xMax.toFixed(0) + "] y:[" + yR.yMin.toFixed(0) + "," + yR.yMax.toFixed(0) + "]")
            ),

            // ── Ghost Parent & One-Click Transformation Lab ──
            !fgQuizLeaks && (function() {
              var parentFor = function(tp) {
                return { type: tp, a: 1, b: (tp === 'trig' || tp === 'exponential') ? 1 : 0, c: 0 };
              };
              var pBase = parentFor(d.type);
              var isComparingParent = !!d.compare && (d.compareType || 'linear') === d.type && d.compareA === pBase.a && d.compareB === pBase.b && d.compareC === pBase.c;
              var applyTransform = function(kind) {
                setLabToolData(function(prev) {
                  var cur = Object.assign({}, DEFAULT_FG, prev && prev.funcGrapher);
                  var pb = parentFor(cur.type || 'linear');
                  var next = Object.assign({}, cur, {
                    compare: true, compareType: pb.type, compareA: pb.a, compareB: pb.b, compareC: pb.c
                  });
                  if (kind === 'resetParent') {
                    next.a = pb.a; next.b = pb.b; next.c = pb.c;
                  } else if (kind === 'shiftUp' || kind === 'shiftDown') {
                    var delta = kind === 'shiftUp' ? 2 : -2;
                    if (cur.type === 'linear') next.b = Math.round(((cur.b || 0) + delta) * 100) / 100;
                    else next.c = Math.round(((cur.c || 0) + delta) * 100) / 100;
                  } else if (kind === 'stretch2') {
                    var baseA = (typeof cur.a === 'number' && cur.a !== 0) ? cur.a : 1;
                    next.a = Math.max(-10, Math.min(10, Math.round(baseA * 2 * 100) / 100));
                  } else if (kind === 'reflect') {
                    var rA = (typeof cur.a === 'number' && cur.a !== 0) ? cur.a : 1;
                    next.a = Math.round(-rA * 100) / 100;
                  }
                  return Object.assign({}, prev, { funcGrapher: next });
                });
              };
              var tx = Number.isFinite(d.traceX) ? d.traceX : 0;
              var fAtTx = evalF(tx);
              var gAtTx = evalF2 ? evalF2(tx) : NaN;
              var fAt0 = evalF(0);
              var gAt0 = evalF2 ? evalF2(0) : NaN;
              var fmtVal = function(v) { return Number.isFinite(v) ? String(Math.round(v * 100) / 100) : '—'; };
              var ruleParts = [];
              if (d.a < 0) ruleParts.push('Reflected across x-axis');
              if (Math.abs(Math.abs(d.a) - 1) > 0.01) ruleParts.push(Math.abs(d.a) > 1 ? ('Vertical stretch ×' + fmtVal(Math.abs(d.a))) : ('Vertical shrink ×' + fmtVal(Math.abs(d.a))));
              var vShift = d.type === 'linear' ? (d.b || 0) : (d.c || 0);
              if (Math.abs(vShift) > 0.01) ruleParts.push('Vertical shift ' + (vShift > 0 ? '+' : '') + fmtVal(vShift));
              var xformSummary = ruleParts.length ? ruleParts.join(' · ') : 'Matches parent curve';
              var btnCls = isContrast
                ? 'min-h-[44px] px-2.5 py-1 rounded-lg text-xs font-bold border border-yellow-400 bg-black text-yellow-300'
                : isDark
                  ? 'min-h-[44px] px-2.5 py-1 rounded-lg text-xs font-bold border border-indigo-500/50 bg-slate-800 text-indigo-100 hover:bg-slate-700'
                  : 'min-h-[44px] px-2.5 py-1 rounded-lg text-xs font-bold border border-indigo-300 bg-white text-indigo-900 hover:bg-indigo-50';
              return React.createElement('section', {
                'data-fg-transform-lab': 'true',
                'aria-label': __alloT('stem.funcgrapher.xform_bench_label', 'Transform vs. Parent g(x):'),
                className: 'mt-2 mb-2 rounded-xl border p-2.5 space-y-2 ' + (isContrast ? 'border-yellow-400 bg-black text-white' : isDark ? 'border-indigo-700/60 bg-slate-900/90 text-slate-100' : 'border-indigo-200 bg-indigo-50/60 text-slate-900')
              },
                React.createElement('div', { className: 'flex flex-wrap items-center gap-1.5' },
                  React.createElement('span', { className: 'text-xs font-black mr-1 ' + (isContrast ? 'text-yellow-300' : isDark ? 'text-indigo-200' : 'text-indigo-900') }, __alloT('stem.funcgrapher.xform_bench_label', 'Transform vs. Parent g(x):')),
                  React.createElement('button', {
                    type: 'button', 'data-fg-parent-compare': 'true', 'aria-pressed': isComparingParent,
                    onClick: function() {
                      if (isComparingParent) upd('compare', false);
                      else setLabToolData(function(prev) {
                        var cur = Object.assign({}, DEFAULT_FG, prev && prev.funcGrapher);
                        return Object.assign({}, prev, { funcGrapher: Object.assign({}, cur, { compare: true, compareType: pBase.type, compareA: pBase.a, compareB: pBase.b, compareC: pBase.c }) });
                      });
                    },
                    className: 'min-h-[44px] px-2.5 py-1 rounded-lg text-xs font-bold border ' + (isComparingParent ? (isContrast ? 'bg-yellow-300 text-black border-yellow-300' : 'bg-indigo-700 text-white border-indigo-700') : (isContrast ? 'bg-black text-yellow-300 border-yellow-400' : 'bg-white text-indigo-800 border-indigo-400 hover:bg-indigo-50'))
                  }, isComparingParent ? __alloT('stem.funcgrapher.xform_hide_parent', 'Hide Parent g(x)') : __alloT('stem.funcgrapher.xform_compare_parent', '👻 Compare with Parent')),
                  React.createElement('button', { type: 'button', 'data-fg-xform': 'shiftUp', onClick: function() { applyTransform('shiftUp'); }, className: btnCls }, __alloT('stem.funcgrapher.xform_shift_up', '⬆️ Shift +2')),
                  React.createElement('button', { type: 'button', 'data-fg-xform': 'shiftDown', onClick: function() { applyTransform('shiftDown'); }, className: btnCls }, __alloT('stem.funcgrapher.xform_shift_down', '⬇️ Shift −2')),
                  React.createElement('button', { type: 'button', 'data-fg-xform': 'stretch2', onClick: function() { applyTransform('stretch2'); }, className: btnCls }, __alloT('stem.funcgrapher.xform_stretch', '↕️ Stretch ×2')),
                  React.createElement('button', { type: 'button', 'data-fg-xform': 'reflect', onClick: function() { applyTransform('reflect'); }, className: btnCls }, __alloT('stem.funcgrapher.xform_reflect', '🪞 Reflect −f(x)')),
                  React.createElement('button', { type: 'button', 'data-fg-xform': 'resetParent', onClick: function() { applyTransform('resetParent'); }, className: btnCls }, __alloT('stem.funcgrapher.xform_reset_parent', '↺ Reset to Parent'))
                ),
                d.compare && evalF2 && React.createElement('div', {
                  'data-fg-transform-diff': 'true',
                  className: 'grid gap-1.5 text-xs',
                  style: { gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 10rem), 1fr))' }
                },
                  [
                    { label: __alloT('stem.funcgrapher.xform_diff_trace', 'At x = {x}').replace('{x}', fmtVal(tx)), val: 'f=' + fmtVal(fAtTx) + ' · g=' + fmtVal(gAtTx), sub: (Number.isFinite(fAtTx) && Number.isFinite(gAtTx)) ? ('Δy = ' + (fAtTx - gAtTx >= 0 ? '+' : '') + fmtVal(fAtTx - gAtTx)) : 'Outside domain' },
                    { label: __alloT('stem.funcgrapher.xform_diff_yint', 'y-intercept Δ'), val: fmtVal(gAt0) + ' → ' + fmtVal(fAt0), sub: (Number.isFinite(fAt0) && Number.isFinite(gAt0)) ? ('Δ = ' + (fAt0 - gAt0 >= 0 ? '+' : '') + fmtVal(fAt0 - gAt0)) : 'No y-intercept' },
                    { label: __alloT('stem.funcgrapher.xform_diff_rule', 'Active Transform'), val: xformSummary, sub: eqStr + ' vs ' + (eqStr2 || 'g(x)') }
                  ].map(function(card) {
                    return React.createElement('div', {
                      key: card.label,
                      className: 'min-w-0 break-words rounded-lg border px-2.5 py-1.5 ' + (isContrast ? 'border-yellow-400 bg-black text-white' : isDark ? 'border-slate-700 bg-slate-800 text-slate-100' : 'border-indigo-200 bg-white text-slate-900')
                    },
                      React.createElement('div', { className: 'text-[0.625rem] font-black uppercase tracking-wider ' + (isContrast ? 'text-yellow-300' : isDark ? 'text-indigo-300' : 'text-indigo-700') }, card.label),
                      React.createElement('div', { className: 'font-mono font-black text-xs mt-0.5' }, card.val),
                      React.createElement('div', { className: 'text-[0.6875rem] opacity-80 mt-0.5' }, card.sub)
                    );
                  })
                )
              );
            })(),

            // ── Transformation Labels ──
            // Hidden during an open Name That Graph (chips such as "Slope" or "Vertex" name the
            // family) and Y-Intercept question ("y-intercept = b", "Shifted up c").
            // Find the Root too: "Slope = a" and "y-intercept = b" together give -b/a.
            transformLabels.length > 0 && !fgQuizLeaks && React.createElement("div", { className: "flex flex-wrap gap-1.5 mb-1" },
              transformLabels.map(function(tl, ti) {
                return React.createElement("span", { key: ti, className: "px-2 py-0.5 rounded-full text-[0.6875rem] font-bold border " + tl.color }, tl.text);
              })
            ),

            // Toggles

            React.createElement("div", { role: "group", "aria-label": __alloT("stem.funcgrapher.graph_options", "Graph options"), "data-function-options": true, className: "flex gap-2 mt-3 mb-2 flex-wrap" },

              React.createElement("button", { type: 'button', 'aria-pressed': !!d.showDeriv, style: { minHeight: 44, whiteSpace: 'normal', overflowWrap: 'anywhere' }, onClick: () => { if (!d.showDeriv) upd('overlaysUsed', Object.assign({}, d.overlaysUsed, { deriv: true })); upd('showDeriv', !d.showDeriv); }, className: "px-3 py-1.5 rounded-lg text-xs font-bold transition-all " + (d.showDeriv ? 'bg-amber-700 text-white' : 'bg-amber-50 text-amber-800 border border-amber-600') }, __alloT("stem.funcgrapher.derivative_overlay", "Derivative f′(x)")),

              React.createElement("button", { type: 'button', 'aria-pressed': !!d.showArea, style: { minHeight: 44, whiteSpace: 'normal', overflowWrap: 'anywhere' }, onClick: () => { if (!d.showArea) upd('overlaysUsed', Object.assign({}, d.overlaysUsed, { area: true })); upd('showArea', !d.showArea); }, className: "px-3 py-1.5 rounded-lg text-xs font-bold transition-all " + (d.showArea ? 'bg-indigo-600 text-white' : 'bg-indigo-50 text-indigo-600 border border-indigo-600') }, __alloT("stem.funcgrapher.signed_area_overlay", "Signed area")),

              d.showArea && React.createElement("span", { className: "px-2 py-1.5 bg-indigo-50 text-indigo-700 rounded-lg text-[0.6875rem] font-mono font-bold border border-indigo-300" }, "\u222B\u2080^" + xR.xMax.toFixed(0) + " f(x)dx " + (integralDefined ? "\u2248 " + integral0ToMax.toFixed(2) : integralReason)),

              React.createElement("button", { type: 'button', 'aria-pressed': !!d.showTable, style: { minHeight: 44, whiteSpace: 'normal', overflowWrap: 'anywhere' }, onClick: () => upd('showTable', !d.showTable), className: "px-3 py-1.5 rounded-lg text-xs font-bold transition-all " + (d.showTable ? 'bg-cyan-700 text-white' : 'bg-cyan-50 text-cyan-700 border border-cyan-600') }, __alloT("stem.funcgrapher.values_table_toggle", "Table of values")),

              React.createElement("button", { type: 'button', 'aria-pressed': !!d.showLearn, style: { minHeight: 44, whiteSpace: 'normal', overflowWrap: 'anywhere' }, onClick: () => upd('showLearn', !d.showLearn), className: "px-3 py-1.5 rounded-lg text-xs font-bold transition-all " + (d.showLearn ? 'bg-emerald-700 text-white' : 'bg-emerald-50 text-emerald-700 border border-emerald-600') }, __alloT("stem.funcgrapher.function_guide", "Function guide")),

              roots.length > 0 && React.createElement("span", { className: "px-2 py-1.5 bg-red-50 text-red-700 rounded-lg text-[0.6875rem] font-bold border border-red-200" }, hideRootAnswer ? "\uD83D\uDCCD " + __alloT('stem.funcgrapher.challenge_roots_hidden', 'Roots hidden until you answer') : "\uD83D\uDCCD " + roots.length + " root" + (roots.length > 1 ? 's' : '') + ": x = " + roots.map(r => r.toFixed(2)).join(', ')),

              yIntercept >= yR.yMin && yIntercept <= yR.yMax && React.createElement("span", { className: "px-2 py-1.5 bg-green-50 text-green-700 rounded-lg text-[0.6875rem] font-bold border border-green-200" }, hideYIntAnswer ? "\uD83D\uDFE2 " + __alloT('stem.funcgrapher.challenge_yint_hidden', 'y-intercept hidden until you answer') : "\uD83D\uDFE2 y-int: " + yIntercept.toFixed(2))

            ),

            // Legend

            React.createElement("div", { className: "mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.6875rem] text-slate-600" + onHostInk },

              React.createElement("span", null, __alloT('stem.funcgrapher.f_x', "\u2014\u2014 f(x)")),

              d.showDeriv && React.createElement("span", null, __alloT('stem.funcgrapher.f_x_2', "- - - f\u2032(x)")),

              d.compare && React.createElement("span", { style: { color: '#c2410c' } }, __alloT('stem.funcgrapher.g_x', "- \u2500 - g(x)")),

              React.createElement("span", null, __alloT('stem.funcgrapher.roots', "\uD83D\uDD34 Roots")),

              React.createElement("span", null, __alloT('stem.funcgrapher.y_intercept_2', "\uD83D\uDFE2 y-intercept"))

            ),

            // ── Tangent Line Trace Slider ──
            React.createElement("div", { className: "bg-pink-50 rounded-lg p-2 border border-pink-200 mt-1" },
              React.createElement("div", { className: "flex flex-wrap items-center gap-2" },
                React.createElement("span", { className: "text-xs font-bold text-pink-700" }, "\uD83D\uDCCC Trace: x = " + traceX.toFixed(1)),
                React.createElement("input", { type: "range", min: xR.xMin, max: xR.xMax, step: 0.1, value: traceX, onChange: e => { upd('traceX', parseFloat(e.target.value)); if (fgTraceHidden) upd('fgQuiz', Object.assign({}, d.fgQuiz, { traceMoved: true })); }, className: "flex-1 accent-pink-500", 'aria-label': __alloT('stem.funcgrapher.trace_x_position', 'Trace x position') }),
                React.createElement("span", { 'data-function-trace':true,role:'status',className: "text-xs font-mono text-pink-700",style:{overflowWrap:'anywhere'} }, fgTraceHidden ? __alloT('stem.funcgrapher.trace_hidden_quiz', 'Move the trace slider to read values for this question.') : !Number.isFinite(traceY)?__alloT('stem.funcgrapher.trace_undefined','The function is undefined at this x.'): 'f(' + traceX.toFixed(1) + ') = ' + traceY.toFixed(2) + (Number.isFinite(traceSlope)?', slope = '+traceSlope.toFixed(2):'; '+__alloT('stem.funcgrapher.trace_no_derivative','no finite derivative at this point.')))
              )
            ),

            // ── Table of Values (collapsible) ──
            d.showTable && React.createElement("div", { className: "mt-2 bg-cyan-50 rounded-xl border border-cyan-200 p-3 overflow-x-auto" },
              React.createElement("div", { className: "flex flex-wrap items-center gap-2 mb-2" },
                React.createElement("p", { className: "text-[0.6875rem] font-bold text-cyan-700 uppercase tracking-wider" }, __alloT('stem.funcgrapher.table_of_values', "\uD83D\uDCCB Table of Values")),
                GA && React.createElement("button", { type: "button", "data-funcgrapher-diffs": true, "aria-pressed": !!d.showDiffs, onClick: function() { upd('showDiffs', !d.showDiffs); }, style: { minHeight: 36 }, className: "ml-auto px-2 py-1 rounded-lg text-xs font-bold " + (d.showDiffs ? 'bg-cyan-700 text-white' : 'bg-white text-cyan-800 border border-cyan-700') }, __alloT('stem.funcgrapher.table_show_diffs', '\u0394y and ratio'))),
              React.createElement("table", { className: "w-full text-xs" },
                React.createElement("caption", { className: "sr-only" }, __alloT('stem.funcgrapher.funcgrapher_data_table', "funcgrapher data table")), React.createElement("thead", null,
                  React.createElement("tr", { className: "border-b border-cyan-200" },
                    React.createElement("th", { scope: "col", className: "px-2 py-1 text-left font-bold text-cyan-800" }, "x"),
                    React.createElement("th", { scope: "col", className: "px-2 py-1 text-left font-bold text-indigo-700" }, "f(x)"),
                    d.showDeriv && React.createElement("th", { scope: "col", className: "px-2 py-1 text-left font-bold text-amber-700" }, "f\u2032(x)"),
                    d.showDiffs && GA && React.createElement("th", { scope: "col", className: "px-2 py-1 text-left font-bold text-cyan-800" }, __alloT('stem.funcgrapher.table_diff_col', '\u0394y (change from the row above)')),
                    d.showDiffs && GA && React.createElement("th", { scope: "col", className: "px-2 py-1 text-left font-bold text-cyan-800" }, __alloT('stem.funcgrapher.table_ratio_col', 'Ratio (y \u00f7 the y above)'))
                  )
                ),
                React.createElement("tbody", null,
                  (function() {
                    var rows = [], xs = [];
                    var txStart = Math.ceil(xR.xMin), txEnd = Math.floor(xR.xMax);
                    var txStep = Math.max(1, Math.ceil(Math.max(1, txEnd - txStart) / 40));
                    for (var tx0 = txStart; tx0 <= txEnd; tx0 += txStep) xs.push(tx0);
                    // Differences and ratios from the shared core (equal steps of 1 in x).
                    var diffs = d.showDiffs && GA ? GA.differencesTable(xs.map(function(x) { var v = evalF(x); return { x: x, y: isFinite(v) ? v : null }; })) : null;
                    function cell(v) { return typeof v === 'number' && isFinite(v) ? String(Number(v.toPrecision(6))) : '\u2014'; }
                    xs.forEach(function(tx, ri) {
                      var fy = evalF(tx);
                      var fdy = evalDeriv(tx);
                      rows.push(React.createElement("tr", { key: tx, className: "border-b border-cyan-100 hover:bg-cyan-100 transition-colors" },
                        React.createElement("td", { className: "px-2 py-0.5 font-mono text-cyan-800" }, tx),
                        React.createElement("td", { className: "px-2 py-0.5 font-mono text-indigo-700" }, isFinite(fy) ? fy.toFixed(2) : 'undefined'),
                        d.showDeriv && React.createElement("td", { className: "px-2 py-0.5 font-mono text-amber-700" }, isFinite(fdy) ? fdy.toFixed(2) : 'undefined'),
                        diffs && React.createElement("td", { className: "px-2 py-0.5 font-mono text-cyan-800" }, cell(diffs.rows[ri].dy)),
                        diffs && React.createElement("td", { className: "px-2 py-0.5 font-mono text-cyan-800" }, cell(diffs.rows[ri].ratio))
                      ));
                    });
                    return rows;
                  })()
                )
              ),
              d.showDiffs && GA && React.createElement("p", { "data-funcgrapher-diff-summary": true, className: "mt-2 text-xs font-semibold text-cyan-900" },
                GA.differencesSummary(GA.differencesTable((function() { var out = []; var sxStart = Math.ceil(xR.xMin), sxEnd = Math.floor(xR.xMax); var sxStep = Math.max(1, Math.ceil(Math.max(1, sxEnd - sxStart) / 40)); for (var sx2 = sxStart; sx2 <= sxEnd; sx2 += sxStep) { var sv = evalF(sx2); out.push({ x: sx2, y: isFinite(sv) ? sv : null }); } return out; })()), __alloT))
            ),

            // ── Educational Learn Panel (collapsible) ──
            d.showLearn && React.createElement("div", { className: "mt-2 bg-emerald-50 rounded-xl border border-emerald-200 p-4" },
              React.createElement("h3", { className: "text-sm font-bold text-emerald-800 mb-2" }, __alloT('stem.funcgrapher.understanding_functions', "\uD83D\uDCD6 Understanding Functions")),
              React.createElement("div", { className: "grid grid-cols-1 gap-2 text-xs text-emerald-900" },
                React.createElement("div", { className: "bg-white rounded-lg p-2 border border-emerald-100" },
                  React.createElement("span", { className: "font-bold text-red-600" }, __alloT('stem.funcgrapher.roots_x_intercepts', "\uD83D\uDD34 Roots (x-intercepts): ")),
                  __alloT('stem.funcgrapher.root_meaning_refined', 'A root has f(x) = 0. The graph can cross or touch the x-axis there. Numerical searches can miss roots, so use algebra or the table to check.')
                ),
                React.createElement("div", { className: "bg-white rounded-lg p-2 border border-emerald-100" },
                  React.createElement("span", { className: "font-bold text-green-700" }, __alloT('stem.funcgrapher.y_intercept', "\uD83D\uDFE2 Y-intercept: ")),
                  __alloT('stem.funcgrapher.where_the_function_crosses_the_y_axis_', "Where the function crosses the y-axis. This is the value of f(0) — simply plug in x = 0.")
                ),
                React.createElement("div", { className: "bg-white rounded-lg p-2 border border-emerald-100" },
                  React.createElement("span", { className: "font-bold text-pink-700" }, __alloT('stem.funcgrapher.slope_tangent_line', "\uD83D\uDCCC Slope & Tangent Line: ")),
                  __alloT('stem.funcgrapher.tangent_meaning_refined', 'A tangent describes the local slope where the derivative exists. It can cross the curve or meet it again. Corners and domain boundaries need special care.')
                ),
                React.createElement("div", { className: "bg-white rounded-lg p-2 border border-emerald-100" },
                  React.createElement("span", { className: "font-bold text-amber-800" }, __alloT('stem.funcgrapher.derivative_f_x', "\uD83D\uDCC9 Derivative f\u2032(x): ")),
                  __alloT('stem.funcgrapher.derivative_stationary_points_refined', 'The derivative measures the rate of change. A zero derivative can mark a local maximum, a local minimum, or neither: x³ has derivative zero at 0 and keeps increasing. Compare behavior on both sides.')
                ),
                React.createElement("div", { className: "bg-white rounded-lg p-2 border border-emerald-100" },
                  React.createElement("span", { className: "font-bold text-indigo-600" }, __alloT('stem.funcgrapher.area_under_the_curve', "\u222B Area Under the Curve: ")),
                  __alloT('stem.funcgrapher.the_shaded_area_represents_the_integra', "The shaded area represents the integral — the total \"accumulation\" of f(x). In real life, this could mean distance traveled, energy consumed, or probability.")
                ),
                d.type === 'quadratic' && !hideFamilyAnswer && React.createElement("div", { className: "bg-white rounded-lg p-2 border border-emerald-100" },
                  React.createElement("span", { className: "font-bold text-purple-600" }, __alloT('stem.funcgrapher.parabolas', "\u2229 Parabolas: ")),
                  __alloT('stem.funcgrapher.when_a_0_the_parabola_opens_up_when_a_', "When a > 0, the parabola opens up (\u23E3). When a < 0, it opens down (\u23E2). The vertex is the turning point. Try changing 'a' to see!")
                ),
                d.type === 'trig' && !hideFamilyAnswer && React.createElement("div", { className: "bg-white rounded-lg p-2 border border-emerald-100" },
                  React.createElement("span", { className: "font-bold text-purple-600" }, __alloT('stem.funcgrapher.trig_functions', "\u223C Trig Functions: ")),
                  __alloT('stem.funcgrapher.trig_guide_phase_shift_cb', "Amplitude |a| sets the height and b sets how many cycles fit in each 2\u03C0, so the period is 2\u03C0/|b|. The c inside sin(bx + c) shifts the wave sideways by \u2212c/b: with b positive, a positive c moves it left and a negative c moves it right.")
                )
              ),
              fgRenderOfflineCoach('learn')
            ),

            // Sliders (f(x)). In Find the Root and Y-Intercept their values give the answer away
            // (b is the linear y-intercept, -b/a its root), so they wait for the answer.

            (hideRootAnswer || hideYIntAnswer) ? React.createElement("p", { "data-funcgrapher-sliders-hidden": true, className: "mt-2 rounded-lg border border-slate-300 bg-slate-50 p-2 text-xs font-semibold text-slate-700" }, __alloT('stem.funcgrapher.sliders_hidden_quiz', 'The a, b and c sliders are hidden until you answer: their values would give the answer away.')) : React.createElement("div", { className: "grid grid-cols-1 sm:grid-cols-3 gap-3 mt-2" },

              [{ k: 'a', label: 'a', min: -5, max: 5, step: 0.1 }, { k: 'b', label: 'b', min: -5, max: 5, step: 0.1 }, { k: 'c', label: 'c', min: -5, max: 5, step: 0.1 }].map(s =>

                React.createElement("div", { key: s.k, className: "text-center bg-slate-50 rounded-lg p-2 border" },

                  React.createElement("label", { className: "text-xs font-bold text-indigo-600" }, s.label + " = " + d[s.k]),

                  React.createElement("input", { type: "range", min: Math.min(s.min, Math.floor(d[s.k])), max: Math.max(s.max, Math.ceil(d[s.k])), step: s.step, value: d[s.k], onChange: e => upd(s.k, parseFloat(e.target.value)), className: "w-full accent-indigo-600", "aria-label": fgFill(t('stem.funcgrapher.parameter_aria', 'Parameter {name}'), { name: s.label }) })

                )

              )

            ),

            fgModeBar(),
            h('div', { id: 'fg-stage-panel', role: 'tabpanel', 'aria-labelledby': 'fg-stage-tab-' + fgStage, 'data-funcgrapher-stage': fgStage },
            fgStage === 'explore' && fgRenderRate(),
            fgStage === 'explore' && fgRenderFeatures(),
            // ── Compare Mode Toggle + Sliders ──
            fgStage === 'explore' && React.createElement("div", { className: "mt-2 flex flex-wrap items-center gap-2" },
              React.createElement("button", { type: 'button', 'aria-pressed': !!d.compare, onClick: function() { upd('compare', !d.compare); }, className: "px-3 py-1.5 rounded-lg text-xs font-bold transition-all " + (d.compare ? 'bg-orange-700 text-white shadow-md' : 'bg-orange-50 text-orange-700 border border-orange-600') }, d.compare ? '\u2705 Comparing' : '\uD83D\uDD00 Compare'),
              d.compare && React.createElement("div", { className: "flex flex-wrap gap-1.5" },
                TYPES.map(function(tp) {
                  // Named by family, not by its glyph; an unset compareType graphs as linear.
                  var cmpActive = (d.compareType || 'linear') === tp.id;
                  return React.createElement("button", { type: 'button', key: 'cmp-' + tp.id, 'aria-label': tp.label, 'aria-pressed': cmpActive, onClick: function() { upd('compareType', tp.id); }, className: "px-2 py-1 rounded text-[0.6875rem] font-bold transition-all " + (cmpActive ? 'bg-orange-700 text-white' : 'bg-slate-100 text-slate-600') }, tp.emoji);
                })
              )
            ),
            fgStage === 'explore' && d.compare && React.createElement("div", { className: "grid grid-cols-1 sm:grid-cols-3 gap-3 mt-1" },
              [{ k: 'compareA', label: 'a\u2082', min: -5, max: 5, step: 0.1 }, { k: 'compareB', label: 'b\u2082', min: -5, max: 5, step: 0.1 }, { k: 'compareC', label: 'c\u2082', min: -5, max: 5, step: 0.1 }].map(function(s) {
                return React.createElement("div", { key: s.k, className: "text-center bg-orange-50 rounded-lg p-2 border border-orange-200" },
                  React.createElement("label", { className: "text-xs font-bold text-orange-700" }, s.label + ' = ' + (d[s.k] || 0)),
                  React.createElement("input", { type: 'range', min: Math.min(s.min, Math.floor(d[s.k])), max: Math.max(s.max, Math.ceil(d[s.k])), step: s.step, value: d[s.k] || 0, onChange: function(e) { upd(s.k, parseFloat(e.target.value)); }, className: 'w-full accent-orange-500', 'aria-label': fgFill(t('stem.funcgrapher.compare_parameter_aria', 'Compare parameter {name}'), { name: s.label }) })
                );
              })
            ),

            // ── Transformation Lab (Explore): y = a·f(b(x − h)) + k on its own tf key ──
            fgStage === 'explore' && fgRenderTfLab(false),


            fgStage === 'investigate' && (function(){
              var rawStep=d.secantStep==null?'1':String(d.secantStep),step=Number(rawStep);
              var key=JSON.stringify([d.type,d.a,d.b,d.c,traceX,rawStep,d.secantPrediction||'']);
              var current=d.secantResult&&d.secantResultKey===key,study=current?d.secantResult:null;
              var ink=isContrast?'#ffffff':isDark?'#e2e8f0':'#0f172a',surface=isContrast?'#000000':isDark?'#0f172a':'#ffffff',border=isContrast?'#facc15':'#64748b';
              var field={padding:10,minHeight:44,border:'1px solid '+border,borderRadius:6,background:surface,color:ink,maxWidth:'100%',boxSizing:'border-box'};
              function set(patch){setLabToolData(function(prev){return Object.assign({},prev,{funcGrapher:Object.assign({},DEFAULT_FG,prev&&prev.funcGrapher,patch)});});}
              function number(value){return typeof value==='number'&&Number.isFinite(value)?Number(value.toPrecision(9)).toString():'Unavailable';}
              return h('details',{'data-secant-investigation':true,style:{marginTop:16,padding:14,border:'1px solid '+border,borderRadius:12,color:ink,background:surface,overflowWrap:'anywhere'}},
                h('summary',{style:{fontSize:16,fontWeight:700,cursor:'pointer'}},'From secant slopes to a tangent'),
                h('p',null,'Use the current function and trace point. Move the trace slider above to investigate another point. Compare slopes on both sides as a positive step h shrinks.'),
                h('p',{'data-secant-base':true},'Base point x₀ = '+traceX+'; f(x₀) = '+number(traceY)+'.'),
                h('p',null,'Left: [f(x₀) − f(x₀ − h)] / h. Right: [f(x₀ + h) − f(x₀)] / h. The centered estimate uses the two outer samples; by itself it can hide a corner.'),
                h('label',{style:{display:'block'}},'Starting secant step h',h('input',{type:'number',step:'any',value:rawStep,style:Object.assign({},field,{display:'block',width:'100%'}),onChange:function(e){set({secantStep:e.target.value,secantNotice:''});}})),
                h('label',{style:{display:'block',marginTop:10}},'Predict the left and right slopes',h('select',{value:typeof d.secantPrediction==='string'?d.secantPrediction:'',style:Object.assign({},field,{display:'block',width:'100%'}),onChange:function(e){set({secantPrediction:e.target.value,secantNotice:''});}},
                  h('option',{value:''},'Choose a prediction'),h('option',{value:'same'},'They approach the same finite slope'),h('option',{value:'different'},'They approach different slopes'),h('option',{value:'unavailable'},'A finite two-sided slope is unavailable'),h('option',{value:'unsure'},'I need more evidence'))),
                h('button',{type:'button',style:Object.assign({},field,{marginTop:10}),onClick:function(){
                  if(current){set({secantNotice:'These inputs are already calculated. Change the step, trace point, function, or prediction to investigate another case.'});return;}
                  var result=fgSecantStudy(evalF,traceSlope,traceX,step);
                  if(!result.ok){set({secantNotice:result.error});return;}
                  if(!d.secantPrediction){set({secantNotice:'Choose a prediction before calculating.'});return;}
                  result.context={equation:eqStr,type:d.type,a:d.a,b:d.b,c:d.c,prediction:d.secantPrediction,created:new Date().toISOString()};
                  set({secantResult:result,secantResultKey:key,secantReveal:false,secantReflection:'',secantNotice:'Four step sizes calculated. Compare the left and right slopes before revealing the derivative.'});
                  if(announceToSR)announceToSR('Secant slope investigation calculated.');
                }},'Compute secant slopes'),
                (typeof d.secantNotice === 'string' && d.secantNotice)?h('p',{role:'status'},d.secantNotice):null,
                d.secantResult&&!current?h('p',{role:'status'},'The function, trace point, step, or prediction changed. Compute again to refresh the investigation.'):null,
                study?h('div',{'data-secant-results':true},
                  study.value===null?h('p',null,'The function is undefined or non-finite at the base point, so a derivative there is unavailable.'):null,
                  study.rows.some(function(row){return row.collapsed;})?h('p',null,'Some sample positions coincide at machine precision. A smaller step cannot resolve a slope there.'):null,
                  h('div',{tabIndex:0,role:'region','aria-label':__alloT('stem.funcgrapher.secant_slope_comparison_table','Secant slope comparison table'),style:{overflowX:'auto',marginTop:12}},h('table',{style:{width:'100%',borderCollapse:'collapse',fontSize:13}},
                    h('caption',{style:{color:ink,textAlign:'left'}},'Four shrinking steps at x₀ = '+study.x),
                    h('thead',null,h('tr',null,['Step h','Left slope ≈','Right slope ≈','Centered estimate ≈'].map(function(label){return h('th',{key:label,scope:'col',style:{padding:8,textAlign:'left',borderBottom:'1px solid '+border,color:ink}},label);}))),
                    h('tbody',null,study.rows.map(function(row,i){return h('tr',{key:i},[row.step,row.left,row.right,row.center].map(function(value,j){return h('td',{key:j,style:{padding:8,borderBottom:'1px solid '+border,color:ink,whiteSpace:'nowrap'}},number(value));}));})))),
                  h('p',null,'Unavailable values can reflect domain restrictions, overflow, or steps too small for the computer to distinguish. Very small steps can amplify roundoff; four rows do not prove a limit.'),
                  h('button',{type:'button',style:field,onClick:function(){upd('secantReveal',!d.secantReveal);}},d.secantReveal?'Hide derivative comparison':'Compare with the derivative'),
                  d.secantReveal?h('p',{'data-secant-derivative':true,role:'status'},study.derivative===null?'No finite derivative value is available here. Compare the one-sided evidence and check the domain and numerical range.':'Analytic derivative f′(x₀) = '+number(study.derivative)+'. Compare each side with this value; a zero derivative alone does not establish a turning point.'):null,
                  h('label',{style:{display:'block',marginTop:12}},'Explain what the two sides show',h('textarea',{rows:3,maxLength:1500,value:d.secantReflection||'',style:Object.assign({},field,{display:'block',width:'100%'}),onChange:function(e){upd('secantReflection',e.target.value);}})),
                  h('button',{type:'button',style:Object.assign({},field,{marginTop:10}),onClick:function(){
                    var url=URL.createObjectURL(new Blob([fgSecantMarkdown(study,d.secantReflection,!!d.secantReveal)],{type:'text/markdown;charset=utf-8'})),a=document.createElement('a'),okD=false;a.href=url;a.download='secant-to-tangent-investigation.md';try{document.body.appendChild(a);a.click();okD=true;}finally{if(a.parentNode)a.parentNode.removeChild(a);setTimeout(function(){try{URL.revokeObjectURL(url);}catch(_){}},okD?1000:0);}
                  }},'Export secant investigation')):null);
            })(),

            // A separate endpoint investigation: the selected family graph above is unchanged.
            fgStage === 'investigate' && (function(){
              var power=[.5,1,2].indexOf(Number(d.improperPower))!==-1?Number(d.improperPower):.5;
              var epsilon=d.improperEpsilon==null?'.1':String(d.improperEpsilon);
              var rows=(Array.isArray(d.improperRows)?d.improperRows:[]).filter(function(r){return r&&fgTruncatedIntegral(r.power,r.epsilon).ok;}).slice(-18);
              var sample=fgTruncatedIntegral(power,epsilon);
              var ink=isContrast?'#ffffff':isDark?'#e2e8f0':'#0f172a',surface=isContrast?'#000000':isDark?'#0f172a':'#ffffff',border=isContrast?'#facc15':'#64748b';
              var field={padding:10,border:'1px solid '+border,borderRadius:6,background:surface,color:ink,maxWidth:'100%',boxSizing:'border-box'};
              function set(patch){setLabToolData(function(prev){return Object.assign({},prev,{funcGrapher:Object.assign({},DEFAULT_FG,prev&&prev.funcGrapher,patch)});});}
              return h('details',{'data-improper-investigation':true,style:{marginTop:16,padding:14,border:'1px solid '+border,borderRadius:12,color:ink,background:surface}},
                h('summary',{style:{fontSize:16,fontWeight:700,cursor:'pointer'}},'Can an unbounded function have finite area?'),
                h('p',null,'Compare 1/√x, 1/x, and 1/x² from 0 to 1. All are undefined at zero. Start at a positive cutoff ε and move it toward zero to investigate the missing endpoint.'),
                h('div',{style:{display:'flex',gap:10,flexWrap:'wrap'}},
                  h('label',null,'Endpoint example',h('select',{'aria-label':__alloT('stem.funcgrapher.endpoint_example','Endpoint example'),value:power,style:field,onChange:function(e){set({improperPower:Number(e.target.value),improperReveal:false,improperNotice:''});}},
                    h('option',{value:.5},'1/√x'),h('option',{value:1},'1/x'),h('option',{value:2},'1/x²'))),
                  h('label',null,'Cutoff ε',h('input',{'aria-label':__alloT('stem.funcgrapher.positive_endpoint_cutoff','Positive endpoint cutoff'),type:'number',step:'any',min:.000001,max:.999999,value:epsilon,style:field,onChange:function(e){set({improperEpsilon:e.target.value,improperNotice:''});}}))),
                h('label',{style:{display:'block',marginTop:12}},'Predict what happens as ε approaches zero',
                  h('select',{value:typeof d.improperPrediction==='string'?d.improperPrediction:'',style:Object.assign({},field,{display:'block'}),onChange:function(e){upd('improperPrediction',e.target.value);}},
                    h('option',{value:''},'Choose a prediction'),h('option',{value:'finite'},'Area approaches a finite value'),h('option',{value:'unbounded'},'Area grows without bound'),h('option',{value:'unsure'},'I need more evidence'))),
                h('button',{type:'button',style:Object.assign({},field,{marginTop:10,minHeight:44}),onClick:function(){
                  if(!sample.ok){set({improperNotice:'Enter a positive cutoff less than 1.'});return;}
                  if(!d.improperPrediction){set({improperNotice:'Record a prediction before adding a trial.'});return;}
                  if(rows.some(function(r){return Number(r.power)===power&&Number(r.epsilon)===sample.epsilon;})){set({improperNotice:'That cutoff is already recorded for this example. Try a smaller value.'});return;}
                  set({improperRows:rows.concat([{power:power,epsilon:sample.epsilon,prediction:d.improperPrediction}]).slice(-18),improperNotice:'Trial recorded. Try ε / 10, then compare how much area was added.'});
                }},'Record cutoff trial'),
                (typeof d.improperNotice === 'string' && d.improperNotice)?h('p',{role:'status'},d.improperNotice):null,
                rows.length?h('div',{tabIndex:0,role:'region','aria-label':__alloT('stem.funcgrapher.endpoint_trial_table','Endpoint trial table'),style:{overflowX:'auto'}},h('table',{style:{width:'100%',fontSize:13,borderCollapse:'collapse',color:ink}},
                  h('caption',{style:{color:ink}},'Recent cutoff trials: area from ε to 1'),
                  h('thead',null,h('tr',null,['Function','Cutoff ε','Area ≈','Prediction'].map(function(label){return h('th',{key:label,scope:'col',style:{padding:8,textAlign:'left',borderBottom:'1px solid '+border,color:ink}},label);}))),
                  h('tbody',null,rows.map(function(row,i){var r=fgTruncatedIntegral(row.power,row.epsilon);return h('tr',{key:i},[r.power===.5?'1/√x':r.power===1?'1/x':'1/x²',r.epsilon,Number(r.area.toPrecision(7)),row.prediction].map(function(v,j){return h('td',{key:j,style:{padding:8,borderBottom:'1px solid '+border,color:ink}},String(v));}));})))):null,
                h('p',null,'Each trial integrates over a finite interval. An increasing table alone does not show that the total is infinite; compare the antiderivative and its limit.'),
                h('button',{type:'button',disabled:!rows.some(function(r){return Number(r.power)===power;}),style:Object.assign({},field,{minHeight:44}),onClick:function(){upd('improperReveal',!d.improperReveal);}},d.improperReveal?'Hide limit explanation':'Compare with the limit'),
                d.improperReveal?h('p',{'data-improper-limit':true,role:'status'},power===.5?'Area = 2(1 − √ε). As ε approaches zero, √ε approaches zero, so the area approaches 2. The integrand is unbounded, but this improper integral converges.':power===1?'Area = −ln(ε). As ε approaches zero from above, this grows without bound. The improper integral diverges.':'Area = 1/ε − 1. As ε approaches zero from above, this grows without bound. The improper integral diverges.'):null,
                h('label',{style:{display:'block',marginTop:12}},'Explain how the trials support or change your prediction',
                  h('textarea',{rows:3,maxLength:1500,value:d.improperReflection||'',style:Object.assign({},field,{display:'block',width:'100%'}),onChange:function(e){upd('improperReflection',e.target.value);}})),
                h('p',{style:{fontSize:12}},'Trials use antiderivative formulas and rounded display values. The last 18 trials and your explanation are retained in this AlloFlow project.'))
            })(),

            fgStage === 'investigate' && !fgQuizLeaks && h('details', { 'data-funcgrapher-coach-drawer': 'investigate', style: Object.assign({}, fgCoreStyles.wrap, { marginTop: 12 }) },
              h('summary', { style: { fontSize: 15, fontWeight: 700, cursor: 'pointer', color: fgInk } }, t('stem.funcgrapher.investigate_coach_summary', 'Function Coach (Works Offline)')),
              fgRenderOfflineCoach('investigate')
            ),

            // ── AI Explain Button (auto-falls back to deterministic Offline Function Coach when AI is gated or errors) ──
            // Its prompt sends roots, intercept and equation: not while a question is open.
            fgStage === 'explore' && typeof rawCallGemini === 'function' && !fgQuizLeaks && React.createElement("div", { className: "mt-2" },
              React.createElement("button", { type: "button", onClick: function() {
                if (d.aiExplainLoading) return;
                var offlineSummary = FUNCGRAPHER_ENGINE.buildOfflineFuncCoach(d.type, d.a, d.b, d.c, eqStr, d.aiLevel || 'grade5', null).summary;
                if (!fgAiAllowed) {
                  setLabToolData(function(prev) { return Object.assign({}, prev, { funcGrapher: Object.assign({}, DEFAULT_FG, prev && prev.funcGrapher, { aiExplainLoading: false, aiExplain: offlineSummary }) }); });
                  if (typeof announceToSR === 'function') announceToSR(__alloT('stem.funcgrapher.sr_explanation_ready', 'Explanation ready.'));
                  return;
                }
                upd('aiExplainLoading', true);
                upd('aiExplain', '');
                var prompt = 'You are a math tutor. Explain the behavior of this function to a ' + (gradeLevel || '5th Grade') + ' student in 3-4 short, friendly sentences. ' +
                  'Function: ' + eqStr + '. Type: ' + d.type + '. ' +
                  'Parameters: a=' + d.a + ', b=' + d.b + ', c=' + d.c + '. ' +
                  'Roots at x=' + (roots.length > 0 ? roots.map(function(r) { return r.toFixed(2); }).join(', ') : 'none visible') + '. ' +
                  'Y-intercept: ' + yIntercept.toFixed(2) + '. ' +
                  'Visible range: x=[' + xR.xMin + ',' + xR.xMax + '], y=[' + yR.yMin + ',' + yR.yMax + ']. ' +
                  'Describe the shape, key features, and what happens as x increases. Use simple language.';
                var reqSeq = _fgMountState.seq;
                var reqNode = _fgMountState.node;
                var req;
                try { req = callGemini(prompt, true, false, 0.7); } catch (syncErr) { req = Promise.reject(syncErr); }
                Promise.resolve(req).then(function(resp) {
                  if (!_isFgMounted(reqSeq, reqNode)) return;
                  var txt = (typeof resp === 'string' && resp.trim()) ? resp.trim() : offlineSummary;
                  upd('aiExplain', txt);
                  upd('aiExplainLoading', false);
                }).catch(function() {
                  if (!_isFgMounted(reqSeq, reqNode)) return;
                  upd('aiExplain', offlineSummary);
                  upd('aiExplainLoading', false);
                });
              }, disabled: d.aiExplainLoading, className: "px-3 py-1.5 rounded-lg text-xs font-bold transition-all " + (d.aiExplainLoading ? 'bg-purple-700 text-white cursor-wait' : 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:from-purple-600 hover:to-indigo-600 shadow-md') }, d.aiExplainLoading ? t('stem.funcgrapher.thinking', '\u23F3 Thinking...') : t('stem.funcgrapher.explain_this_graph', '\u2728 Explain This Graph')),
              d.aiExplain && React.createElement("div", { className: "mt-2 p-3 bg-purple-50 rounded-xl border border-purple-200 text-xs text-purple-900 leading-relaxed" },
                React.createElement("div", { className: "flex items-center gap-1.5 mb-1" },
                  React.createElement("span", { className: "text-[0.6875rem] font-bold text-purple-600 uppercase tracking-wider" }, fgAiAllowed ? __alloT('stem.funcgrapher.ai_explanation', "\uD83E\uDDE0 AI Explanation") : t('stem.funcgrapher.offline_coach_badge', "\uD83E\uDDE0 Offline Function Coach")),
                  typeof callTTS === 'function' && React.createElement("button", {
                    type: "button",
                    "data-funcgrapher-explain-read": "true",
                    "aria-label": t('stem.funcgrapher.explain_read_aloud_aria', 'Read graph explanation aloud'),
                    onClick: function() { fgReadAloud(d.aiExplain); },
                    className: "ml-auto px-2 py-0.5 rounded border border-purple-400 bg-white text-[0.6875rem] font-bold text-purple-800 hover:bg-purple-100"
                  }, t('stem.funcgrapher.read_aloud', '\uD83D\uDD0A Read Aloud'))
                ),
                d.aiExplain
              )
            ),

            // Presets

            fgStage === 'explore' && React.createElement("div", { className: "mt-3 border-t border-slate-200 pt-3" },

              React.createElement("p", { className: "text-[0.6875rem] font-bold text-slate-600 uppercase tracking-wider mb-2" + onHostInk }, __alloT('stem.funcgrapher.quick_presets', "\u26A1 Quick Presets")),

              React.createElement("div", { className: "flex flex-wrap gap-1.5" },

                [

                  { label: __alloT('stem.funcgrapher.y_2x_1', 'y = 2x + 1'), type: 'linear', a: 2, b: 1, c: 0, tip: __alloT('stem.funcgrapher.slope_2_y_intercept_1', 'Slope 2, y-intercept 1') },

                  { label: __alloT('stem.funcgrapher.y_x', 'y = x\u00B2'), type: 'quadratic', a: 1, b: 0, c: 0, tip: __alloT('stem.funcgrapher.standard_parabola', 'Standard parabola') },

                  { label: __alloT('stem.funcgrapher.y_x_4', 'y = -x\u00B2 + 4'), type: 'quadratic', a: -1, b: 0, c: 4, tip: __alloT('stem.funcgrapher.inverted_parabola_vertex_at_0_4', 'Inverted parabola, vertex at (0,4)') },

                  { label: __alloT('stem.funcgrapher.y_sin_x', 'y = sin(x)'), type: 'trig', a: 1, b: 1, c: 0, tip: __alloT('stem.funcgrapher.standard_sine_wave', 'Standard sine wave') },

                  { label: __alloT('stem.funcgrapher.y_2sin_3x', 'y = 2sin(3x)'), type: 'trig', a: 2, b: 3, c: 0, tip: __alloT('stem.funcgrapher.amplitude_2_period_2_3', 'Amplitude=2, period=2\u03C0/3') },

                  { label: __alloT('stem.funcgrapher.y_x_2', 'y = x\u00B3'), type: 'cubic', a: 1, b: 0, c: 0, tip: __alloT('stem.funcgrapher.cubic_with_inflection_at_origin', 'Cubic with inflection at origin') },

                  { label: __alloT('stem.funcgrapher.y_e_x', 'y = e^x'), type: 'exponential', a: 1, b: 1, c: 0, tip: __alloT('stem.funcgrapher.natural_exponential_growth', 'Natural exponential growth') },

                  { label: __alloT('stem.funcgrapher.y_x_3', 'y = |x|'), type: 'absolute', a: 1, b: 0, c: 0, tip: __alloT('stem.funcgrapher.v_shaped_absolute_value', 'V-shaped absolute value') },

                ].map(function (p) {

                  return React.createElement("button", { type: 'button', key: p.label, onClick: function () {

                      setFnType(p.type); upd('a', p.a); upd('b', p.b); upd('c', p.c);

                      if (typeof addToast === 'function') addToast(fgFill(t('stem.funcgrapher.toast_preset_loaded', '\uD83D\uDCC8 {tip}'), { tip: p.tip }), 'success');

                    }, className: "px-2 py-1 rounded-lg text-[0.6875rem] font-bold bg-indigo-50 text-indigo-700 border border-indigo-600 hover:bg-indigo-100 transition-all"

                  }, p.label);

                })

              )

            ),

            // ── Challenges: Name That Graph, Find the Root, What's the y-intercept? ──

            fgStage === 'practice' && (() => {

              // Read as fgQuiz.mode / .s / .answered / .options.map, so a
              // string or bare {} is not a usable quiz.
              var fgQuiz = (d.fgQuiz && typeof d.fgQuiz === 'object' && !Array.isArray(d.fgQuiz)
                && typeof d.fgQuiz.mode === 'string') ? d.fgQuiz : null;

              var fgScore = d.fgScore || 0;

              var fgStreak = d.fgStreak || 0;

              var challengeMode = d.fgChallengeMode || 'name'; // 'name' | 'root' | 'yint'



              // ── Family labels + visual signatures (drive both quiz options and the
              // corrective feedback — the signature is HOW you tell that family apart) ──

              var FG_LABELS = { linear: 'Linear (y = ax + b)', quadratic: 'Quadratic (y = ax² + bx + c)', trig: 'Trigonometric (y = a·sin(bx + c))', cubic: 'Cubic (y = ax³ + bx + c)', exponential: 'Exponential (y = a·eᵇˣ + c)', absolute: 'Absolute Value (y = a|x + b| + c)', sqrt: 'Square Root (y = a√(x + b) + c)', log: 'Logarithm (y = a·ln(x + b) + c)', rational: 'Rational (y = a/(x + b) + c)' };
              // The same translator as the render's, declared here so the challenge banks below stay
              // self-contained (the engine tests run this section on its own, with no ctx).
              function __alloT(k, fb) { var v; try { v = (typeof ctx !== 'undefined' && ctx && typeof ctx.t === 'function') ? ctx.t(k, fb) : null; } catch (e) { v = null; } return (v == null || v === k || v === '') ? (fb != null ? fb : k) : v; }

              var FG_TRAITS = {
                linear: __alloT('stem.funcgrapher.trait_linear', 'a perfectly straight line — the slope never changes'),
                quadratic: __alloT('stem.funcgrapher.trait_quadratic', 'a single U-turn (the vertex) with both arms heading the SAME direction'),
                trig: __alloT('stem.funcgrapher.trait_trig', 'a wave that repeats the same cycle forever'),
                cubic: __alloT('stem.funcgrapher.trait_cubic', 'an S-bend whose two ends head in OPPOSITE directions'),
                exponential: __alloT('stem.funcgrapher.trait_exponential', 'nearly flat on one side, then exploding upward on the other'),
                absolute: __alloT('stem.funcgrapher.trait_absolute', 'a sharp V corner — two straight pieces meeting at a point'),
                sqrt: __alloT('stem.funcgrapher.trait_sqrt', 'half a sideways parabola that STARTS at an edge point and only goes one way'),
                log: __alloT('stem.funcgrapher.trait_log', 'a fast climb that flattens out, with a vertical wall (asymptote) on one side'),
                rational: __alloT('stem.funcgrapher.trait_rational', 'two separate branches split by a vertical asymptote the curve never touches')
              };

              // Family pool grows with grade band
              var FG_BAND_TYPES = {
                'K-2':  ['linear', 'quadratic', 'absolute'],
                '3-5':  ['linear', 'quadratic', 'absolute', 'trig'],
                '6-8':  ['linear', 'quadratic', 'trig', 'cubic', 'exponential', 'absolute'],
                '9-12': ['linear', 'quadratic', 'trig', 'cubic', 'exponential', 'absolute', 'sqrt', 'log', 'rational']
              };

              // Unbiased in-place Fisher-Yates — the Math.random()-0.5 comparator it
              // replaces left the correct answer disproportionately near where it
              // was inserted (position bias).
              function fgShuffle(arr) {
                for (var fi = arr.length - 1; fi > 0; fi--) {
                  var fj = Math.floor(Math.random() * (fi + 1));
                  var ft = arr[fi]; arr[fi] = arr[fj]; arr[fj] = ft;
                }
                return arr;
              }

              // ── Name That Graph generator (grade-banded pool) ──

              function makeFgQuiz() {

                var types = FG_BAND_TYPES[gradeBand] || FG_BAND_TYPES['3-5'];

                var tp = types[Math.floor(Math.random() * types.length)];

                var opts = [FG_LABELS[tp]];

                while (opts.length < Math.min(4, types.length)) { var r = FG_LABELS[types[Math.floor(Math.random() * types.length)]]; if (opts.indexOf(r) < 0) opts.push(r); }

                return { mode: 'name', type: tp, answer: FG_LABELS[tp], opts: fgShuffle(opts), answered: false };

              }



              // ── Find the Root generator ──

              function makeRootQuiz() {

                // Pick linear or quadratic with guaranteed nice roots.
                // Younger bands stay linear-only; quadratics unlock at 6-8.

                var pick = (gradeBand === 'K-2' || gradeBand === '3-5') ? 0 : Math.random();

                var qa, qb, qc, qtype, rootAnswer, rootAnswers;

                if (pick < 0.5) {

                  // Linear: a*x + b = 0 → root = -b/a

                  qa = [1, 2, -1, -2, 3][Math.floor(Math.random() * 5)];

                  qb = [-6, -4, -2, 0, 2, 4, 6][Math.floor(Math.random() * 7)];

                  qc = 0; qtype = 'linear';

                  rootAnswer = Math.round((-qb / qa) * 100) / 100;

                  rootAnswers = [rootAnswer];

                } else {

                  // Quadratic: a*(x - r1)*(x - r2), pick small integer roots

                  var r1 = Math.floor(Math.random() * 7) - 3;

                  var r2 = r1 + Math.floor(Math.random() * 4) + 1;

                  qa = 1; qb = -(r1 + r2); qc = r1 * r2; qtype = 'quadratic';

                  rootAnswer = r1;

                  // BOTH roots are correct answers to "what is one root": r2 must never be
                  // generated as a "wrong" option, and must grade correct if picked.
                  rootAnswers = [r1, r2];

                }

                // Build 4 numeric options including the correct answer

                var opts = [rootAnswer];

                while (opts.length < 4) {

                  // Round like the answer: -1.33 + 1 is -0.33000000000000007 on the button.
                  var wrong = Math.round((rootAnswer + (Math.floor(Math.random() * 7) - 3)) * 100) / 100;

                  if (rootAnswers.indexOf(wrong) < 0 && opts.indexOf(wrong) < 0) opts.push(wrong);

                }

                return { mode: 'root', type: qtype, a: qa, b: qb, c: qc, answer: rootAnswer, answers: rootAnswers, opts: fgShuffle(opts), answered: false };

              }



              // ── What's the y-intercept? generator ──

              function makeYIntQuiz() {

                // Banded: K-2/3-5 linear only, 6-8 adds quadratic, 9-12 adds cubic
                var pick = (gradeBand === 'K-2' || gradeBand === '3-5') ? 0 : (gradeBand === '6-8' ? Math.random() * 0.8 : Math.random());

                var qa, qb, qc, qtype, yIntAnswer;

                if (pick < 0.4) {

                  qa = [1, 2, -1, -2, 3][Math.floor(Math.random() * 5)];

                  qb = Math.floor(Math.random() * 11) - 5; qc = 0; qtype = 'linear';

                  yIntAnswer = qb; // f(0) = a*0 + b

                } else if (pick < 0.8) {

                  qa = [1, -1, 2][Math.floor(Math.random() * 3)];

                  qb = Math.floor(Math.random() * 7) - 3;

                  qc = Math.floor(Math.random() * 9) - 4; qtype = 'quadratic';

                  yIntAnswer = qc; // f(0) = a*0 + b*0 + c

                } else {

                  qa = [1, -1, 2][Math.floor(Math.random() * 3)];

                  qb = Math.floor(Math.random() * 7) - 3;

                  qc = Math.floor(Math.random() * 9) - 4; qtype = 'cubic';

                  yIntAnswer = qc; // f(0) = c for cubic a*x³ + b*x + c

                }

                var opts = [yIntAnswer];

                while (opts.length < 4) {

                  var wrong = yIntAnswer + (Math.floor(Math.random() * 7) - 3);

                  if (wrong !== yIntAnswer && opts.indexOf(wrong) < 0) opts.push(wrong);

                }

                return { mode: 'yint', type: qtype, a: qa, b: qb, c: qc, answer: yIntAnswer, opts: fgShuffle(opts), answered: false };

              }



              // ── Misconception bank (True/False "myth busting") ──
              // Each entry targets a documented student misconception; the `why` is the
              // corrective explanation shown after EVERY answer, right or wrong.
              var FG_MYTHS = {
                '3-5': [
                  { s: __alloT('stem.funcgrapher.myth_g35_0_s', 'A steeper line has a bigger slope number.'), t: true, why: __alloT('stem.funcgrapher.myth_g35_0_why', 'Slope counts how much the line climbs for each step to the right — steeper climb, bigger number.') },
                  { s: __alloT('stem.funcgrapher.myth_g35_1_s', 'The line y = 2x goes DOWN as you move right.'), t: false, why: __alloT('stem.funcgrapher.myth_g35_1_why', 'The slope 2 is positive, so the line climbs. Only negative slopes go downhill.') },
                  { s: __alloT('stem.funcgrapher.myth_g35_2_s', 'A graph can cross the y-axis in two different places.'), t: false, why: __alloT('stem.funcgrapher.myth_g35_2_why', 'A function gives exactly one output at x = 0, so it has exactly ONE y-intercept.') },
                  { s: __alloT('stem.funcgrapher.myth_g35_3_s', 'Making "a" negative in y = a·x flips the line downhill.'), t: true, why: __alloT('stem.funcgrapher.myth_g35_3_why', 'A negative slope trades climbing for falling — the line reflects over the x-axis.') },
                  { s: __alloT('stem.funcgrapher.myth_g35_4_s', 'Adding 3 to a function (y = x + 3) slides the whole line up 3.'), t: true, why: __alloT('stem.funcgrapher.myth_g35_4_why', 'Every point gets 3 added to its height — same shape, shifted up.') }
                ],
                '6-8': [
                  { s: __alloT('stem.funcgrapher.myth_g68_0_s', 'A bigger "a" in y = ax² makes the parabola wider.'), t: false, why: __alloT('stem.funcgrapher.myth_g68_0_why', 'Bigger |a| makes it NARROWER — each step in x now costs more height. Wide parabolas come from |a| < 1.') },
                  { s: __alloT('stem.funcgrapher.myth_g68_1_s', 'y = x² + 3 has the same shape as y = x², just moved up.'), t: true, why: __alloT('stem.funcgrapher.myth_g68_1_why', 'Adding a constant lifts every point 3 units — the shape is untouched.') },
                  { s: __alloT('stem.funcgrapher.myth_g68_2_s', 'sin(2x) is twice as TALL as sin(x).'), t: false, why: __alloT('stem.funcgrapher.myth_g68_2_why', 'The 2 INSIDE squeezes the wave to twice the cycles (shorter period). Height comes from the number in FRONT — the amplitude.') },
                  { s: __alloT('stem.funcgrapher.myth_g68_3_s', 'Every parabola crosses the x-axis twice.'), t: false, why: __alloT('stem.funcgrapher.myth_g68_3_why', 'Lift the vertex above the x-axis and it never crosses — a parabola can have 0, 1, or 2 roots.') },
                  { s: __alloT('stem.funcgrapher.myth_g68_4_s', 'y = |x| has a sharp corner at the origin.'), t: true, why: __alloT('stem.funcgrapher.myth_g68_4_why', 'Left of 0 the slope is −1, right of 0 it is +1. That sudden switch is the V corner — no smooth turn.') },
                  { s: __alloT('stem.funcgrapher.myth_g68_5_s', 'If two graphs cross, they are equal at that x-value.'), t: true, why: __alloT('stem.funcgrapher.myth_g68_5_why', 'A crossing point is exactly where both functions give the same output — that is what solving f(x) = g(x) finds.') }
                ],
                '9-12': [
                  { s: __alloT('stem.funcgrapher.myth_g912_0_s', 'The graph of y = 1/x eventually touches the x-axis.'), t: false, why: __alloT('stem.funcgrapher.myth_g912_0_why', 'It gets infinitely close but never arrives — the x-axis is a horizontal ASYMPTOTE, a boundary the curve approaches forever.') },
                  { s: __alloT('stem.funcgrapher.myth_g912_1_s', 'Exponential growth eventually beats ANY polynomial.'), t: true, why: __alloT('stem.funcgrapher.myth_g912_1_why', 'For big enough x, eˣ outruns x², x³, even x¹⁰⁰. Growth proportional to current size always wins the long game.') },
                  { s: __alloT('stem.funcgrapher.myth_g912_2_s', 'ln(x) flattens out and approaches a maximum height.'), t: false, why: __alloT('stem.funcgrapher.myth_g912_2_why', 'It grows forever — just very slowly. It has no horizontal asymptote and eventually passes ANY height.') },
                  { s: __alloT('stem.funcgrapher.myth_g912_3_s', 'Wherever f′(x) = 0, the function has a max or a min.'), t: false, why: __alloT('stem.funcgrapher.myth_g912_3_why', 'y = x³ at x = 0: the slope is 0 but it is a flat S-bend (an inflection), not a peak or valley. Zero slope is necessary, not sufficient.') },
                  { s: __alloT('stem.funcgrapher.myth_g912_4_s', 'Shifting a graph up can change how many roots it has.'), t: true, why: __alloT('stem.funcgrapher.myth_g912_4_why', 'Raise y = x² − 1 by one unit and its two roots merge into one; raise it more and they vanish. Vertical shifts move the axis crossings.') },
                  { s: __alloT('stem.funcgrapher.myth_g912_5_s', '√x is just x² in reverse, so its graph is a full parabola.'), t: false, why: __alloT('stem.funcgrapher.myth_g912_5_why', 'It is HALF a sideways parabola — the square root only returns the non-negative answer, so the graph starts at the edge and goes one way.') }
                ]
              };
              function mythBankForBand() { return FG_MYTHS[gradeBand === 'K-2' ? '3-5' : gradeBand] || FG_MYTHS['6-8']; }

              function makeMythQuiz() {
                var bank = mythBankForBand();
                var lastIdx = typeof d.fgLastMythIdx === 'number' ? d.fgLastMythIdx : -1;
                var mi = Math.floor(Math.random() * bank.length);
                if (mi === lastIdx) mi = (mi + 1) % bank.length; // avoid immediate repeat
                var m = bank[mi];
                return { mode: 'myth', mythIdx: mi, s: m.s, answer: m.t, why: m.why, opts: [true, false], answered: false };
              }

              // Evaluate a quiz's stored function at x — powers the diagnostic feedback
              function evalQ(q, x) {
                if (q.type === 'linear') return q.a * x + q.b;
                if (q.type === 'quadratic') return q.a * x * x + q.b * x + q.c;
                if (q.type === 'cubic') return q.a * x * x * x + q.b * x + q.c;
                return NaN;
              }

              // Hint ladders for Find the Root and Y-Intercept: every number comes from the question's rule.
              function fgQuizHints(q) {
                var rule = eqStr.replace(/^f\(x\) = /, '');
                function n(v) { var r = Math.round(v * 100) / 100; return String(r === 0 ? 0 : r); }
                if (q.mode === 'yint') {
                  return [
                    __alloT('stem.funcgrapher.hint_yint_nudge', 'The y-intercept is where the graph crosses the y-axis.'),
                    __alloT('stem.funcgrapher.hint_yint_strategy', 'Every point on the y-axis has x = 0, so work out f(0).'),
                    fgFill(__alloT('stem.funcgrapher.hint_yint_worked', 'Put x = 0 into {rule}: every term with an x becomes 0.'), { rule: rule }),
                    fgFill(__alloT('stem.funcgrapher.hint_yint_answer', 'f(0) = {y}, so the graph crosses the y-axis at (0, {y}).'), { y: n(evalQ(q, 0)) })];
                }
                var answers = Array.isArray(q.answers) ? q.answers : [q.answer];
                var worked = q.type === 'quadratic'
                  ? fgFill(__alloT('stem.funcgrapher.hint_root_worked_quadratic', '{rule} = 0 factors as {factored} = 0, and a product is 0 only when a factor is 0.'), { rule: rule, factored: answers.map(function(r) { return r === 0 ? 'x' : '(x ' + (r > 0 ? '− ' : '+ ') + n(Math.abs(r)) + ')'; }).join('') })
                  : fgFill(__alloT('stem.funcgrapher.hint_root_worked_linear', '{rule} = 0, so {a}x = {nb} and x = {nb} ÷ {a}.'), { rule: rule, a: n(q.a), nb: n(-q.b) });
                return [
                  __alloT('stem.funcgrapher.hint_root_nudge', 'A root is where the graph meets the x-axis: the x-value that makes f(x) = 0.'),
                  __alloT('stem.funcgrapher.hint_root_strategy', 'Set the rule equal to 0 and solve for x, or move the trace slider and watch for f(x) to reach 0.'),
                  worked,
                  fgFill(__alloT('stem.funcgrapher.hint_root_answer', 'x = {list}'), { list: answers.map(n).join(' or x = ') })];
              }

              // ── Corrective feedback: explain WHY, not just reveal the answer ──
              // Wrong answers get a diagnosis of the mistake (e.g. "f(your pick) isn't 0");
              // right answers get a one-line reinforcement of the underlying rule.
              function buildFeedback(q, chosen, correct) {
                if (q.mode === 'match') {
                  var tItem = matchItem(q.answer), cItem = matchItem(chosen);
                  if (!tItem) return '';
                  var tail = fgFill(__alloT('stem.funcgrapher.match_answer_is', 'The match: {eq} goes with "{story}"'), { eq: tItem.eq, story: tItem.story });
                  var steps = matchStepNote(tItem);
                  if (correct) return fgFill(__alloT('stem.funcgrapher.match_correct', 'Signature spotted: {trait}.'), { trait: FG_TRAITS[tItem.fam] }) + ' ' + steps + ' ' + tail;
                  var why, famType = TYPES.filter(function(tp) { return tp.id === tItem.fam; })[0];
                  if (cItem && cItem.fam === tItem.fam) {
                    why = fgFill(__alloT('stem.funcgrapher.match_same_family', 'Both are {family}, so compare the details: at x = 0 this one is {t0} and your choice is {c0}; each step in x adds {td} here and {cd} in your choice.'), { family: famType ? famType.label : tItem.fam, t0: Number(tItem.f(0).toFixed(2)), c0: Number(cItem.f(0).toFixed(2)), td: Number((tItem.f(1) - tItem.f(0)).toFixed(2)), cd: Number((cItem.f(1) - cItem.f(0)).toFixed(2)) });
                  } else {
                    why = fgFill(__alloT('stem.funcgrapher.match_diff_family', 'Your choice shows {chosen}. This {from} shows {target}.'), { chosen: cItem ? FG_TRAITS[cItem.fam] : '?', from: MATCH_REP_NAMES[q.from], target: FG_TRAITS[tItem.fam] });
                  }
                  var myth = MATCH_MYTHS[tItem.fam] || (cItem && MATCH_MYTHS[cItem.fam]);
                  return why + ' ' + steps + (myth ? ' ' + __alloT('stem.funcgrapher.match_myth_check', 'Myth check:') + ' “' + myth.s + '” ' + (myth.t ? __alloT('stem.funcgrapher.match_true', 'TRUE') : __alloT('stem.funcgrapher.match_false', 'FALSE')) + ' — ' + myth.why : '') + ' ' + tail;
                }
                if (q.mode === 'myth') {
                  return (q.answer ? __alloT('stem.funcgrapher.match_true', 'TRUE') : __alloT('stem.funcgrapher.match_false', 'FALSE')) + ' — ' + q.why;
                }
                if (q.mode === 'root') {
                  if (correct) return 'f(' + chosen + ') = 0 — the curve crosses the x-axis exactly there.';
                  var fAt = evalQ(q, chosen);
                  return 'A root is where the curve meets the x-axis — where f(x) = 0. It may cross or just touch. At your pick x = ' + chosen + ', f(' + chosen + ') = ' + (isFinite(fAt) ? Math.round(fAt * 100) / 100 : '?') + ', not 0. Look where the curve meets the axis: x = ' + (q.answers ? q.answers.join(' or x = ') : q.answer) + '.';
                }
                if (q.mode === 'yint') {
                  if (correct) return 'f(0) = ' + q.answer + ' — the y-intercept is always just the function evaluated at x = 0.';
                  return 'The y-intercept is f(0): set x = 0 and every x-term vanishes. What remains is ' + q.answer + '. (You picked ' + chosen + ' — the curve may pass that height, but not at x = 0.)';
                }
                // name mode — chosen is a label string; map it back to its family
                var chosenId = null;
                for (var fk in FG_LABELS) { if (FG_LABELS[fk] === chosen) { chosenId = fk; break; } }
                if (correct) return fgFill(__alloT('stem.funcgrapher.match_correct', 'Signature spotted: {trait}.'), { trait: FG_TRAITS[q.type] });
                return 'You picked ' + chosen + ' — that family shows ' + (chosenId && FG_TRAITS[chosenId] ? FG_TRAITS[chosenId] : 'a different shape') + '. This graph instead shows ' + FG_TRAITS[q.type] + '.';
              }

              // Start a challenge based on the current mode

              // ── Four-way matching: graph ↔ equation ↔ table ↔ story ──
              // Its own items, drawn in the question card: the student's graph and the graded
              // {type, a, b, c} are untouched. `confuse` lists the distractors worth offering first.
              var MATCH_PAIRS = [['graph', 'equation'], ['equation', 'table'], ['table', 'story'], ['story', 'graph'], ['graph', 'table'], ['equation', 'story'], ['table', 'graph'], ['story', 'equation'], ['graph', 'story'], ['table', 'equation'], ['equation', 'graph'], ['story', 'table']];
              var MATCH_REP_NAMES = { graph: __alloT('stem.funcgrapher.match_rep_graph', 'graph'), equation: __alloT('stem.funcgrapher.match_rep_equation', 'equation'), table: __alloT('stem.funcgrapher.match_rep_table', 'table'), story: __alloT('stem.funcgrapher.match_rep_story', 'story') };
              // Corrective myths from the existing bank, by family.
              var MATCH_MYTHS = { linear: FG_MYTHS['3-5'][0], exponential: FG_MYTHS['9-12'][1], absolute: FG_MYTHS['6-8'][4], rational: FG_MYTHS['9-12'][0], sqrt: FG_MYTHS['9-12'][5] };
              function matchItem(id) { return MATCH_BANK.filter(function(it) { return it.id === id; })[0] || null; }
              function matchXs(item) { return item.tx || [0, 1, 2, 3, 4]; }
              function makeMatchQuiz() {
                var level = gradeBand === '9-12' ? 2 : gradeBand === '6-8' ? 1 : 0;
                var bank = MATCH_BANK.filter(function(it) { return it.band <= level; });
                var turn = typeof d.fgMatchTurn === 'number' && isFinite(d.fgMatchTurn) ? d.fgMatchTurn : 0;
                // Items a teacher assigned come first; distractors stay at the student's level.
                var assigned = (Array.isArray(d.matchAssigned) ? d.matchAssigned : []).map(matchItem).filter(Boolean);
                var pool = assigned.length ? assigned : bank;
                var target = pool[Math.floor(Math.random() * pool.length)], pair = MATCH_PAIRS[turn % MATCH_PAIRS.length];
                var others = MATCH_BANK.filter(function(it) { return it.id !== target.id && it.band <= Math.max(level, target.band); });
                var picks = fgShuffle(others.filter(function(it) { return target.confuse.indexOf(it.id) >= 0; })).concat(fgShuffle(others.filter(function(it) { return target.confuse.indexOf(it.id) < 0; }))).slice(0, 2);
                return { mode: 'match', item: target.id, from: pair[0], to: pair[1], answer: target.id, opts: fgShuffle([target.id].concat(picks.map(function(p) { return p.id; }))), answered: false };
              }
              function matchStepNote(item) {
                if (!GA) return '';
                return GA.differencesSummary(GA.differencesTable(matchXs(item).map(function(x) { return { x: x, y: item.f(x) }; })), __alloT);
              }
              function matchMiniGraph(item, id) {
                var GW = 200, GH = 150, GP = 24, xw = [-1, 5], yw = item.yw;
                function gx(x) { return GP + (x - xw[0]) / (xw[1] - xw[0]) * (GW - GP - 6); }
                function gy(y) { return GH - GP - (y - yw[0]) / (yw[1] - yw[0]) * (GH - GP - 6); }
                var s = GA ? GA.sample(item.f, xw[0], xw[1], 121) : [], path = '';
                if (GA) GA.analyse(s, { evaluate: item.f, ymin: yw[0], ymax: yw[1] }).runs.forEach(function(run) {
                  if (run.length < 2) return;
                  run.forEach(function(p, i) { path += (i ? ' L' : ' M') + gx(p.x).toFixed(1) + ',' + gy(Math.max(yw[0] - 50, Math.min(yw[1] + 50, p.y))).toFixed(1); });
                });
                var desc = GA ? GA.describeGraph(s, { t: __alloT, evaluate: item.f, ymin: yw[0], ymax: yw[1] }).short : '';
                var yTicks = [yw[0] < 0 ? 0 : yw[0], yw[1]].concat(yw[1] > 8 ? [Math.round(yw[1] / 2)] : []);
                // The question card is light in every theme, so the thumbnail keeps the light palette.
                var ink = '#0f172a', gridInk = '#c3cedb', axisInk = '#334155';
                return h('svg', { id: id, viewBox: '0 0 ' + GW + ' ' + GH, role: 'img', 'aria-label': fgFill(__alloT('stem.funcgrapher.match_graph_label', 'Graph for x from −1 to 5. {desc}'), { desc: desc }), style: { width: '100%', maxWidth: 260, display: 'block', background: '#ffffff', borderRadius: 6 } },
                  h('defs', null, h('clipPath', { id: id + '-clip' }, h('rect', { x: GP, y: 6, width: GW - GP - 6, height: GH - GP - 6 }))),
                  [0, 1, 2, 3, 4, 5].map(function(v) { return h('line', { key: 'x' + v, x1: gx(v), x2: gx(v), y1: 6, y2: GH - GP, stroke: v === 0 ? axisInk : gridInk, strokeWidth: v === 0 ? 2 : 1 }); }),
                  h('line', { x1: GP, x2: GW - 6, y1: gy(0), y2: gy(0), stroke: axisInk, strokeWidth: 2 }),
                  [1, 3, 5].map(function(v) { return h('text', { key: 'tx' + v, x: gx(v), y: GH - 8, textAnchor: 'middle', fill: ink, style: { fontSize: '12px' } }, v); }),
                  yTicks.map(function(v) { return h('text', { key: 'ty' + v, x: GP - 3, y: gy(v) + 4, textAnchor: 'end', fill: ink, style: { fontSize: '12px' } }, v); }),
                  h('path', { d: path, fill: 'none', stroke: '#1d4ed8', strokeWidth: 3, strokeLinecap: 'round', clipPath: 'url(#' + id + '-clip)' }));
              }
              function matchRep(item, kind, id) {
                if (kind === 'graph') return matchMiniGraph(item, id);
                if (kind === 'equation') return h('p', { id: id, className: 'font-mono text-base font-bold', style: { margin: 0 } }, item.eq);
                if (kind === 'story') return h('p', { id: id, className: 'text-sm', style: { margin: 0 } }, item.story);
                return h('table', { id: id, className: 'text-sm font-mono', style: { borderCollapse: 'collapse' } },
                  h('caption', { className: 'sr-only' }, __alloT('stem.funcgrapher.match_table_caption', 'Table of x and y values')),
                  h('thead', null, h('tr', null, h('th', { scope: 'col', style: { padding: '2px 10px', borderBottom: '1px solid #64748b' } }, 'x'), h('th', { scope: 'col', style: { padding: '2px 10px', borderBottom: '1px solid #64748b' } }, 'y'))),
                  h('tbody', null, matchXs(item).map(function(x) { var y = item.f(x); return h('tr', { key: x }, h('td', { style: { padding: '2px 10px', textAlign: 'right' } }, x), h('td', { style: { padding: '2px 10px', textAlign: 'right' } }, String(Number(y.toFixed(2))))); })));
              }


              function clearFgAutoNext() {
                if (typeof window !== 'undefined' && window._fgAutoNextTimer) {
                  clearTimeout(window._fgAutoNextTimer);
                  window._fgAutoNextTimer = null;
                }
              }

              function startChallenge() {
                clearFgAutoNext();

                var q;

                if (challengeMode === 'root') { q = makeRootQuiz(); }

                else if (challengeMode === 'yint') { q = makeYIntQuiz(); }

                else if (challengeMode === 'myth') { q = makeMythQuiz(); upd('fgLastMythIdx', q.mythIdx); }

                else if (challengeMode === 'match') { q = makeMatchQuiz(); upd('fgMatchTurn', (typeof d.fgMatchTurn === 'number' && isFinite(d.fgMatchTurn) ? d.fgMatchTurn : 0) + 1); }

                else { q = makeFgQuiz(); }

                upd('fgQuiz', q);

                if (q.a !== undefined) upd('a', q.a);

                if (q.b !== undefined) upd('b', q.b);

                if (q.c !== undefined) upd('c', q.c);

                if (q.type) upd('type', q.type);

                // Name That Graph keeps the student's coefficients. a = 0 (or b = 0 for the wave
                // and exponential families) draws a flat line that matches no family name.
                if (q.mode === 'name') {
                  if (!d.a) upd('a', 1);
                  if ((q.type === 'trig' || q.type === 'exponential') && !d.b) upd('b', 1);
                }

              }



              // Challenge mode buttons

              var CHALLENGE_MODES = [

                { id: 'name', label: __alloT('stem.funcgrapher.name_that_graph', '🎯 Name That Graph'), color: 'violet' },

                { id: 'root', label: __alloT('stem.funcgrapher.find_the_root', '📍 Find the Root'), color: 'red' },

                { id: 'yint', label: __alloT('stem.funcgrapher.y_intercept_3', '🟢 Y-Intercept?'), color: 'emerald' },

                { id: 'myth', label: __alloT('stem.funcgrapher.true_or_false', '🧠 True or False?'), color: 'amber' },

                { id: 'match', label: __alloT('stem.funcgrapher.match_mode', '🔗 Match 4 Ways'), color: 'indigo' }

              ];



              // Prompt text per mode

              var promptText = challengeMode === 'root' ? 'What is one root (x-intercept) of this function?'

                : challengeMode === 'yint' ? 'What is the y-intercept of this function?'

                  : challengeMode === 'myth' ? ((fgQuiz && fgQuiz.mode === 'myth') ? '“' + fgQuiz.s + '”' : 'True or false?')

                  : challengeMode === 'match' ? ((fgQuiz && fgQuiz.mode === 'match') ? fgFill(__alloT('stem.funcgrapher.match_prompt', 'Which {to} matches this {from}?'), { to: MATCH_REP_NAMES[fgQuiz.to] || fgQuiz.to, from: MATCH_REP_NAMES[fgQuiz.from] || fgQuiz.from }) : __alloT('stem.funcgrapher.match_intro', 'Match a graph, an equation, a table and a story that show the same function.'))

                    : 'What type of function is graphed above?';



              // One answer path for every mode; the match cards call it too.
              function answerQuiz(opt) {
                if (!fgQuiz || fgQuiz.answered) return;
                clearFgAutoNext();
                // Root questions can have TWO correct answers (either root of a quadratic)
                var correct = fgQuiz.answers ? fgQuiz.answers.indexOf(opt) >= 0 : opt === fgQuiz.answer;

                var fb = buildFeedback(fgQuiz, opt, correct);

                // Once the hint ladder showed the answer, a right answer is not scored and earns no XP.
                var answerShown = typeof fgQuiz.hint === 'number' && fgQuiz.hint >= 4;
                if (answerShown) fb += ' ' + __alloT('stem.funcgrapher.hint_answer_shown', 'The answer was shown in the hints, so this one earns no XP.');

                // Per-distractor misconception diagnosis + pre-answer feature prediction check (post-commit only)
                var whyNot = !correct ? FUNCGRAPHER_ENGINE.diagnoseFuncDistractor(fgQuiz, opt) : null;
                var predEval = (typeof fgQuiz.featurePred === 'string' && fgQuiz.featurePred)
                  ? FUNCGRAPHER_ENGINE.evaluateFeaturePrediction(fgQuiz, fgQuiz.featurePred, { type: d.type, a: d.a, b: d.b, c: d.c })
                  : null;

                // Deduped challenge & streak XP keys (computed purely outside setLabToolData updater)
                var quizXpKey = fgQuiz.mode === 'myth'
                  ? ('myth:' + gradeBand + ':' + fgQuiz.mythIdx)
                  : fgQuiz.mode === 'match'
                    ? ('match:' + fgQuiz.item + ':' + fgQuiz.from + ':' + fgQuiz.to)
                    : fgQuiz.mode === 'name'
                      ? ('name:' + fgQuiz.type + ':' + d.a + ':' + d.b + ':' + d.c)
                      : (fgQuiz.mode + ':' + fgQuiz.type + ':' + fgQuiz.a + ':' + fgQuiz.b + ':' + fgQuiz.c);
                var prevXpIds = Array.isArray(d._fgQuizXpIds) ? d._fgQuizXpIds : [];
                var prevMilestones = Array.isArray(d._fgStreakMilestones) ? d._fgStreakMilestones : [];
                var curScore = typeof d.fgScore === 'number' && Number.isFinite(d.fgScore) ? d.fgScore : 0;
                var curStreak = typeof d.fgStreak === 'number' && Number.isFinite(d.fgStreak) ? d.fgStreak : 0;
                var nextStreak = correct ? (answerShown ? curStreak : curStreak + 1) : 0;
                var canEarnQuizXp = !!(correct && !answerShown && prevXpIds.indexOf(quizXpKey) < 0);
                var streakMilestone = (correct && !answerShown && nextStreak >= 5 && nextStreak % 5 === 0) ? String(nextStreak) : '';
                var canEarnStreakXp = !!(streakMilestone && prevMilestones.indexOf(streakMilestone) < 0);

                var answeredQuiz = Object.assign({}, fgQuiz, {
                  answered: true, chosen: opt, correct: correct, fb: fb, noXp: answerShown,
                  xpEarned: canEarnQuizXp, whyNot: whyNot, predEval: predEval
                });

                // Single pure batched updater (React 18 StrictMode safe — zero side effects inside updater)
                setLabToolData(function(prev) {
                  var baseFg = Object.assign({}, DEFAULT_FG, prev && prev.funcGrapher);
                  var baseScore = typeof baseFg.fgScore === 'number' && Number.isFinite(baseFg.fgScore) ? baseFg.fgScore : 0;
                  var baseStreak = typeof baseFg.fgStreak === 'number' && Number.isFinite(baseFg.fgStreak) ? baseFg.fgStreak : 0;
                  var baseMyths = typeof baseFg.fgMythsDone === 'number' && Number.isFinite(baseFg.fgMythsDone) ? baseFg.fgMythsDone : 0;
                  var ids = Array.isArray(baseFg._fgQuizXpIds) ? baseFg._fgQuizXpIds.slice() : [];
                  if (canEarnQuizXp && ids.indexOf(quizXpKey) < 0) ids.push(quizXpKey);
                  var milestones = Array.isArray(baseFg._fgStreakMilestones) ? baseFg._fgStreakMilestones.slice() : [];
                  if (canEarnStreakXp && milestones.indexOf(streakMilestone) < 0) milestones.push(streakMilestone);
                  var patch = {
                    fgQuiz: answeredQuiz,
                    fgScore: baseScore + (correct && !answerShown ? 1 : 0),
                    fgStreak: correct ? (answerShown ? baseStreak : baseStreak + 1) : 0,
                    _fgQuizXpIds: ids.slice(-120),
                    _fgStreakMilestones: milestones.slice(-40)
                  };
                  if (fgQuiz.mode === 'myth') patch.fgMythsDone = baseMyths + 1;
                  return Object.assign({}, prev, { funcGrapher: Object.assign({}, baseFg, patch) });
                });

                if (typeof announceToSR === 'function') announceToSR((correct ? 'Correct. ' : 'Not quite. ') + fb + (whyNot ? ' ' + whyNot.whyNot : ''));

                var scheduleAutoNext = function() {
                  if (fgQuiz.mode === 'myth' || fgQuiz.mode === 'match') return;
                  clearFgAutoNext();
                  if (typeof window !== 'undefined') {
                    window._fgAutoNextTimer = setTimeout(function () {
                      window._fgAutoNextTimer = null;
                      if (typeof document !== 'undefined' && !document.querySelector('[data-function-options]')) return;
                      startChallenge();
                    }, 2200);
                  }
                };

                if (correct && answerShown) {

                  if (typeof addToast === 'function') addToast('\u2705 ' + __alloT('stem.funcgrapher.correct_no_xp', 'Correct (no XP: the answer was shown)'), 'success');

                  scheduleAutoNext();

                } else if (correct) {

                  if (canEarnQuizXp) {
                    if (typeof addToast === 'function') addToast(t('stem.funcgrapher.toast_correct_xp', '\u2705 Correct! +5 XP'), 'success');
                    if (typeof awardStemXP === 'function') awardStemXP('funcGrapher', 5, 'Function Grapher challenge');
                  } else {
                    if (typeof addToast === 'function') addToast(t('stem.funcgrapher.toast_correct_already_credited', '\u2705 Correct! (XP already earned for this question)'), 'success');
                  }

                  // Streak bonus at multiples of 5 (deduped per milestone)
                  if (canEarnStreakXp) {
                    if (typeof addToast === 'function') addToast(fgFill(t('stem.funcgrapher.toast_streak_bonus_xp', '\uD83D\uDD25 {n}-streak! +10 bonus XP'), { n: nextStreak }), 'success');
                    if (typeof awardStemXP === 'function') awardStemXP('funcGrapher', 10, 'Function Grapher streak bonus');
                  }

                  // Auto-advance — except in myth and match modes, where the "why" deserves a read
                  scheduleAutoNext();

                } else {

                  if (typeof addToast === 'function') addToast(t('stem.funcgrapher.toast_not_quite', '\u274C Not quite \u2014 see why below'), 'error');

                }

              }

              var fgPredCfg = (fgQuiz && !fgQuiz.answered) ? FUNCGRAPHER_ENGINE.getFeaturePredictionOptions(fgQuiz) : null;

              return React.createElement("div", { className: "border-t border-slate-200 pt-3 mt-3 mb-2" },

                // Mode selector row

                React.createElement("div", { className: "flex flex-wrap items-center gap-1.5 mb-2" },

                  CHALLENGE_MODES.map(function (cm) {

                    var isActive = challengeMode === cm.id;

                    return React.createElement("button", { type: 'button', key: cm.id, "aria-pressed": isActive, onClick: function () { clearFgAutoNext(); upd('fgChallengeMode', cm.id); upd('fgQuiz', null); },

                      className: "px-2.5 py-1 rounded-lg text-[0.6875rem] font-bold transition-all " + (isActive ? (({ indigo: 'bg-indigo-700', violet: 'bg-violet-700', red: 'bg-red-700', emerald: 'bg-emerald-700', amber: 'bg-amber-700' }[cm.color]) || 'bg-indigo-700') + ' text-white shadow-md' : 'bg-slate-100 text-slate-600 hover:bg-slate-200')

                    }, cm.label);

                  }),

                  fgScore > 0 && React.createElement("span", { className: "text-xs font-bold text-emerald-700 ml-auto" }, '⭐ ' + fgScore + ' | 🔥 ' + fgStreak)

                ),

                // Grade-band selector — challenges scale their content to the band
                React.createElement("div", { className: "flex items-center gap-1.5 mb-2", role: "group", "aria-label": __alloT('stem.funcgrapher.challenge_level', "Challenge level") },
                  React.createElement("span", { className: "text-[0.625rem] font-bold text-slate-500 uppercase tracking-wider" }, __alloT('stem.funcgrapher.level', "Level:")),
                  GRADE_BANDS.map(function (gb) {
                    var active = gradeBand === gb;
                    return React.createElement("button", {
                      type: 'button',
                      key: gb,
                      onClick: function () { clearFgAutoNext(); upd('fgGradeOverride', gb); upd('fgQuiz', null); },
                      "aria-pressed": active,
                      className: "px-2 py-0.5 rounded-full text-[0.625rem] font-bold transition-all " + (active ? 'bg-indigo-600 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-indigo-50')
                    }, gb);
                  })
                ),

                // Start / New Challenge button

                React.createElement("button", { type: 'button', "aria-label": __alloT('stem.funcgrapher.start_challenge', "Start Challenge"),

                  onClick: startChallenge,

                  className: "px-3 py-1.5 rounded-lg text-xs font-bold mb-2 " + (fgQuiz ? 'bg-slate-100 text-slate-600' : 'bg-violet-600 text-white') + " hover:opacity-90 transition-all"

                }, fgQuiz ? '🔄 New Challenge' : '🚀 Start Challenge'),

                // Optional Predict-Before-Check step (zero pre-commit reveal; kept outside [data-funcgrapher-match])
                fgPredCfg && React.createElement("div", { "data-funcgrapher-predict-box": "true", style: Object.assign({}, fgCoreStyles.card, { borderRadius: 10, padding: 10, marginBottom: 10 }) },
                  React.createElement("p", { style: { margin: '0 0 6px', fontSize: 12, fontWeight: 700, color: fgInk } }, t('stem.funcgrapher.predict_before_check_label', 'Predict a feature first (optional): ') + fgPredCfg.prompt),
                  React.createElement("div", { role: "group", "aria-label": t('stem.funcgrapher.predict_feature_group_aria', 'Optional feature prediction'), style: { display: 'flex', flexWrap: 'wrap', gap: 6 } },
                    fgPredCfg.options.map(function(pOpt) {
                      var picked = fgQuiz.featurePred === pOpt.id;
                      return React.createElement("button", {
                        key: pOpt.id, type: "button",
                        "data-funcgrapher-predict-opt": pOpt.id,
                        "aria-pressed": picked,
                        "aria-label": fgFill(t('stem.funcgrapher.predict_choice_aria', 'Predict feature: {label}'), { label: pOpt.label }),
                        onClick: function() { upd('fgQuiz', Object.assign({}, fgQuiz, { featurePred: picked ? '' : pOpt.id })); },
                        style: Object.assign({}, fgBtn, { minHeight: 34, padding: '4px 10px', fontSize: 12, borderWidth: picked ? 3 : 1, background: picked ? (isContrast ? '#ffff00' : isDark ? '#312e81' : '#e0e7ff') : fgSurface, color: picked && isContrast ? '#000000' : fgInk })
                      }, pOpt.label);
                    })
                  ),
                  fgQuiz.featurePred && React.createElement("p", { "data-funcgrapher-predict-locked": fgQuiz.featurePred, style: { margin: '6px 0 0', fontSize: 11, color: fgInk } }, t('stem.funcgrapher.predict_locked_note', 'Prediction saved — choose your answer below to check both.'))
                ),



                // Quiz card

                // Four-way match card: one given representation, three options in another.
                fgQuiz && !fgQuiz.answered && fgQuiz.mode === 'match' && (function () {
                  var item = matchItem(fgQuiz.item), letters = ['A', 'B', 'C', 'D'];
                  if (!item) return null;
                  return React.createElement("div", { "data-funcgrapher-match": fgQuiz.from + '-' + fgQuiz.to, className: "bg-violet-50 rounded-xl p-3 border border-violet-200 text-slate-800" },
                    React.createElement("p", { className: "text-sm font-bold text-violet-800 mb-2" }, promptText),
                    React.createElement("div", { "data-match-given": fgQuiz.from, className: "mb-3 rounded-lg border border-violet-300 bg-white p-2" },
                      React.createElement("p", { className: "text-xs font-bold text-violet-800 mb-1" }, fgFill(__alloT('stem.funcgrapher.match_given', 'This {from}:'), { from: MATCH_REP_NAMES[fgQuiz.from] })),
                      matchRep(item, fgQuiz.from, 'fg-match-given')),
                    React.createElement("div", { className: "grid gap-2", style: { gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))' } },
                      (Array.isArray(fgQuiz.opts) ? fgQuiz.opts : []).map(function (opt, oi) {
                        var oItem = matchItem(opt), repId = 'fg-match-opt-' + oi;
                        if (!oItem) return null;
                        return React.createElement("div", { key: String(opt), "data-match-option": oi, className: "rounded-lg border-2 border-slate-300 bg-white p-2 flex flex-col gap-2" },
                          React.createElement("p", { className: "text-xs font-bold text-slate-700", style: { margin: 0 } }, fgFill(__alloT('stem.funcgrapher.match_option', 'Option {n}'), { n: letters[oi] })),
                          matchRep(oItem, fgQuiz.to, repId),
                          React.createElement("button", { type: "button", "aria-describedby": repId, onClick: function () { answerQuiz(opt); }, style: { minHeight: 44 }, className: "px-2 py-1.5 rounded-lg text-xs font-bold border-2 bg-violet-700 text-white border-violet-700 hover:bg-violet-800" }, fgFill(__alloT('stem.funcgrapher.match_choose', 'Choose option {n}'), { n: letters[oi] })));
                      })));
                })(),

                fgQuiz && !fgQuiz.answered && fgQuiz.mode !== 'match' && React.createElement("div", { className: "bg-violet-50 rounded-xl p-3 border border-violet-200" },

                  React.createElement("p", { className: "text-sm font-bold text-violet-800 mb-2" }, promptText),

                  React.createElement("div", { className: "grid grid-cols-2 gap-2" },

                    (Array.isArray(fgQuiz.opts) ? fgQuiz.opts : []).map(function (opt) {

                      var optLabel = fgQuiz.mode === 'myth' ? (opt ? '\u2705 True' : '\u274C False')
                        : challengeMode === 'name' ? opt
                          : (challengeMode === 'yint' ? 'y = ' + opt : 'x = ' + opt);

                      return React.createElement("button", { type: 'button', "aria-label": fgFill(t('stem.funcgrapher.select_answer_aria', 'Select answer: {val}'), { val: fgQuiz.mode === 'myth' ? (opt ? t('stem.funcgrapher.answer_true', 'True') : t('stem.funcgrapher.answer_false', 'False')) : String(opt) }),

                        key: String(opt), onClick: function () { answerQuiz(opt); }, className: "px-2 py-1.5 rounded-lg text-xs font-bold border-2 bg-white text-slate-700 border-slate-200 hover:border-violet-400 hover:bg-violet-50 transition-all"

                      }, optLabel);

                    })

                  ),

                  // Nudge, strategy, worked step, answer for the root and y-intercept questions.
                  GA && (fgQuiz.mode === 'root' || fgQuiz.mode === 'yint') && GA.hintLadder(React, { id: 'fg-quiz-hints', t: __alloT, level: fgQuiz.hint, onLevel: function(n) { upd('fgQuiz', Object.assign({}, fgQuiz, { hint: n })); }, announce: announceToSR, noXpNote: true, styles: fgCoreStyles, steps: fgQuizHints(fgQuiz) })

                ),

                // Result card — headline + corrective explanation + feature prediction check + per-distractor whyNot

                fgQuiz && fgQuiz.answered && React.createElement("div", { className: "p-3 rounded-xl " + (fgQuiz.correct ? 'bg-emerald-50 border border-emerald-200' : 'bg-red-50 border border-red-200'), role: "status" },

                  React.createElement("div", { className: "flex items-center flex-wrap gap-2 mb-1" },
                    React.createElement("p", { className: "text-sm font-bold " + (fgQuiz.correct ? 'text-emerald-700' : 'text-red-700') },
                      fgQuiz.correct ? (fgQuiz.noXp ? '\u2705 ' + __alloT('stem.funcgrapher.correct_no_xp', 'Correct (no XP: the answer was shown)') : (fgQuiz.xpEarned === false ? t('stem.funcgrapher.result_correct_credited', '\u2705 Correct!') : t('stem.funcgrapher.toast_correct_xp', '\u2705 Correct! +5 XP'))) : t('stem.funcgrapher.result_not_quite', '\u274C Not quite')
                    ),
                    typeof callTTS === 'function' && React.createElement("button", {
                      type: "button",
                      "data-funcgrapher-feedback-read": "true",
                      "aria-label": t('stem.funcgrapher.feedback_read_aloud_aria', 'Read challenge feedback aloud'),
                      onClick: function() {
                        var parts = [fgQuiz.fb || ''];
                        if (fgQuiz.predEval && fgQuiz.predEval.summary) parts.push(fgQuiz.predEval.summary);
                        if (fgQuiz.whyNot && fgQuiz.whyNot.whyNot) parts.push(fgQuiz.whyNot.whyNot);
                        fgReadAloud(parts.join(' '));
                      },
                      className: "ml-auto px-2 py-0.5 rounded border border-slate-400 bg-white text-[0.6875rem] font-bold text-slate-800 hover:bg-slate-100"
                    }, t('stem.funcgrapher.read_aloud', '\uD83D\uDD0A Read Aloud'))
                  ),

                  fgQuiz.fb && React.createElement("p", { className: "text-xs leading-relaxed " + (fgQuiz.correct ? 'text-emerald-800' : 'text-red-800') }, fgQuiz.fb),

                  fgQuiz.predEval && typeof fgQuiz.predEval === 'object' && fgQuiz.predEval.summary && React.createElement("p", {
                    "data-funcgrapher-pred-eval": fgQuiz.predEval.matched ? "match" : "miss",
                    className: "mt-2 rounded-lg border border-indigo-200 bg-white p-2 text-xs font-semibold text-indigo-900"
                  }, fgQuiz.predEval.summary),

                  !fgQuiz.correct && fgQuiz.whyNot && typeof fgQuiz.whyNot === 'object' && fgQuiz.whyNot.whyNot && React.createElement("div", {
                    "data-funcgrapher-whynot": fgQuiz.whyNot.code || "diag",
                    className: "mt-2 rounded-lg border border-amber-300 bg-white p-2.5 text-xs text-slate-800"
                  },
                    React.createElement("p", { className: "font-bold text-amber-900 mb-0.5" }, t('stem.funcgrapher.whynot_heading', 'Why not that choice? ') + (fgQuiz.whyNot.title || '')),
                    React.createElement("p", { className: "leading-relaxed" }, fgQuiz.whyNot.whyNot),
                    fgQuiz.whyNot.checkStep && React.createElement("p", { className: "mt-1 font-semibold text-indigo-800" }, t('stem.funcgrapher.whynot_check_prefix', 'Quick check: ') + fgQuiz.whyNot.checkStep)
                  )

                )

              );

            })(),

            fgStage === 'practice' && fgRenderOfflineCoach('practice'),

            fgStage === 'explore' && React.createElement("button", { type: 'button', "aria-label": __alloT('stem.funcgrapher.snapshot', "Snapshot"), onClick: () => { setToolSnapshots(prev => [...prev, { id: 'fg-' + Date.now(), tool: 'funcGrapher', label: d.type + ': a=' + d.a + ' b=' + d.b, data: { ...d }, timestamp: Date.now() }]); if (typeof addToast === 'function') addToast(t('stem.funcgrapher.toast_snapshot_saved', '\uD83D\uDCF8 Snapshot saved!'), 'success'); }, className: "mt-3 ml-auto px-4 py-2 text-xs font-bold text-white bg-gradient-to-r from-indigo-600 to-purple-600 rounded-full hover:from-indigo-600 hover:to-purple-600 shadow-md hover:shadow-lg transition-all" }, __alloT('stem.funcgrapher.snapshot_2', "\uD83D\uDCF8 Snapshot")),

            // ── AI Function Tutor (reading-level aware, with automatic Offline Function Coach fallback) ──
            fgStage === 'explore' && (function () {
              if (fgQuizLeaks) return null; // the explanation names the family and its features
              if (typeof rawCallGemini !== 'function') return null; // hidden on default explore mount when ctx hands no AI
              var aiLevel = d.aiLevel || 'grade5';
              // Own state key: sharing d.aiExplain with the "Explain This Graph" button
              // above made each panel display the other's output.
              var aiText = typeof d.aiTutorText === 'string' ? d.aiTutorText : '';
              var aiLoading = !!d.aiLoading;
              var aiError = typeof d.aiError === 'string' ? d.aiError : '';
              var LEVELS = [
                { id: 'plain', label: __alloT('stem.funcgrapher.plain', 'Plain'), hint: __alloT('stem.funcgrapher.using_simple_everyday_words_and_short_', 'using simple everyday words and short sentences, no jargon') },
                { id: 'grade5', label: __alloT('stem.funcgrapher.grade_5', 'Grade 5'), hint: __alloT('stem.funcgrapher.for_a_5th_grade_student', 'for a 5th grade student') },
                { id: 'hs', label: __alloT('stem.funcgrapher.high_school', 'High School'), hint: __alloT('stem.funcgrapher.for_a_high_school_algebra_or_pre_calc_', 'for a high school algebra or pre-calc student, including vocabulary like slope, intercept, vertex, period, amplitude') }
              ];
              function applyOfflineTutor(levelId) {
                var offlineText = FUNCGRAPHER_ENGINE.buildOfflineFuncCoach(d.type, d.a, d.b, d.c, eqStr, levelId, null).summary;
                setLabToolData(function(prev) {
                  return Object.assign({}, prev, { funcGrapher: Object.assign({}, DEFAULT_FG, prev && prev.funcGrapher, { aiLoading: false, aiError: '', aiTutorText: offlineText }) });
                });
                if (typeof announceToSR === 'function') announceToSR(__alloT('stem.funcgrapher.sr_explanation_ready', 'Explanation ready.'));
              }
              function explain() {
                if (!fgAiAllowed) { applyOfflineTutor(aiLevel); return; }
                upd('aiLoading', true); upd('aiError', ''); upd('aiTutorText', '');
                var lv = LEVELS.find(function (L) { return L.id === aiLevel; }) || LEVELS[1];
                // eqStr is the graphed equation for every family (sqrt, log and rational
                // used to fall through to the absolute-value formula here).
                var prompt = 'Explain this function ' + lv.hint + '. '
                  + 'Function: ' + eqStr + '. Type: ' + d.type + '. '
                  + 'In 3 short sentences: (1) What the graph looks like. (2) Which coefficient changes the graph in what way. (3) One real-world situation this function models. '
                  + 'No markdown, no bullets, no headings. Plain prose.';
                var reqSeq = _fgMountState.seq;
                var reqNode = _fgMountState.node;
                var req;
                try { req = callGemini(prompt, false, false, 0.5); } catch (syncErr) { req = Promise.reject(syncErr); }
                Promise.resolve(req).then(function (resp) {
                  if (!_isFgMounted(reqSeq, reqNode)) return;
                  var cleaned = String(resp || '').trim();
                  if (!cleaned) cleaned = FUNCGRAPHER_ENGINE.buildOfflineFuncCoach(d.type, d.a, d.b, d.c, eqStr, aiLevel, null).summary;
                  upd('aiTutorText', cleaned); upd('aiLoading', false);
                  if (typeof announceToSR === 'function') announceToSR(__alloT('stem.funcgrapher.sr_explanation_ready', 'Explanation ready.'));
                }).catch(function () {
                  if (!_isFgMounted(reqSeq, reqNode)) return;
                  applyOfflineTutor(aiLevel);
                });
              }
              return React.createElement("div", { className: "mt-3 p-3 rounded-xl border-2 border-purple-200 bg-purple-50", role: "region" },
                React.createElement("div", { className: "flex items-center flex-wrap gap-2 mb-1.5" },
                  React.createElement("span", { className: "text-sm font-bold text-purple-700" }, __alloT('stem.funcgrapher.explain_at_my_level', "\u2728 Explain at my level")),
                  React.createElement("div", { className: "ml-auto flex gap-1", role: "group", "aria-label": __alloT('stem.funcgrapher.reading_level', "Reading level") },
                    LEVELS.map(function (L) {
                      var active = aiLevel === L.id;
                      return React.createElement("button", {
                        key: L.id,
                        type: "button",
                        onClick: function () { upd('aiLevel', L.id); },
                        "aria-label": fgFill(active ? t('stem.funcgrapher.reading_level_selected_aria', 'Reading level: {label} (selected)') : t('stem.funcgrapher.reading_level_aria', 'Reading level: {label}'), { label: L.label }),
                        "aria-pressed": active,
                        className: "px-2 py-0.5 rounded text-[0.625rem] font-bold " + (active ? 'bg-purple-600 text-white' : 'bg-white text-purple-700 border border-purple-600 hover:bg-purple-100')
                      }, L.label);
                    })
                  ),
                  React.createElement("button", {
                    type: "button",
                    onClick: explain,
                    disabled: aiLoading,
                    "aria-label": fgFill(t('stem.funcgrapher.generate_ai_explanation_aria', 'Generate AI explanation at {level} level'), { level: (LEVELS.find(function (L) { return L.id === aiLevel; }) || {}).label || __alloT('stem.funcgrapher.grade_5', 'Grade 5') }),
                    className: "px-3 py-1 rounded-lg text-[0.6875rem] font-bold bg-purple-600 text-white hover:bg-purple-700 disabled:opacity-50"
                  }, aiLoading ? t('stem.funcgrapher.thinking', '\u23F3 Thinking...') : (aiText ? t('stem.funcgrapher.re_explain', '\uD83D\uDD04 Re-explain') : t('stem.funcgrapher.explain_btn', '\uD83E\uDDE0 Explain'))),
                  aiText && typeof callTTS === 'function' && React.createElement("button", {
                    type: "button",
                    "data-funcgrapher-tutor-read": "true",
                    "aria-label": t('stem.funcgrapher.tutor_read_aloud_aria', 'Read level explanation aloud'),
                    onClick: function() { fgReadAloud(aiText); },
                    className: "px-2 py-1 rounded-lg text-[0.6875rem] font-bold bg-white text-purple-800 border border-purple-500 hover:bg-purple-100"
                  }, t('stem.funcgrapher.read_aloud', '\uD83D\uDD0A Read Aloud'))
                ),
                aiError && React.createElement("p", { className: "text-[0.6875rem] text-rose-600", role: "alert" }, aiError),
                aiText && React.createElement("p", { className: "text-xs text-slate-700 leading-relaxed bg-white rounded-lg p-2 border border-purple-100" }, aiText),
                !aiText && !aiLoading && !aiError && React.createElement("p", { className: "text-[0.6875rem] italic text-slate-600" }, __alloT('stem.funcgrapher.click_explain_for_the_ai_tutor_to_desc', "Click \u201CExplain\u201D for the AI tutor to describe this function at your chosen reading level."))
              );
            })(),

            // \u2550\u2550\u2550 FUNCTION ZOO \u2550\u2550\u2550
            fgStage === 'explore' && React.createElement('div', { className: 'mt-5 rounded-2xl border border-indigo-300 bg-white p-3 shadow-sm' },
              React.createElement('div', { className: 'flex items-center gap-2 mb-2' },
                React.createElement('span', { className: 'text-lg' }, '\uD83D\uDCCA'),
                React.createElement('h3', { className: 'text-sm font-bold text-indigo-700' }, __alloT('stem.funcgrapher.function_zoo_six_common_function_shape', 'Function Zoo \u2014 Six common function shapes'))
              ),
              React.createElement('div', { 'data-allo-fs-stage': 'true', ref: function (node) { if (node && typeof window.__alloStemFsBind === 'function') window.__alloStemFsBind(node.querySelector('[data-allo-fs-btn]'), node); },
                className: 'rounded-xl overflow-hidden border border-indigo-200', style: { position: 'relative', background: fgZooPal.bg, aspectRatio: '16/6' } },
                React.createElement('button', {
                  type: 'button',
                  'data-allo-fs-btn': 'true',
                  'aria-pressed': 'false',
                  'aria-label': __alloT('stem.funcgrapher.enter_fullscreen', 'View the Function Zoo fullscreen'),
                  'data-fs-out': __alloT('stem.funcgrapher.enter_fullscreen', 'View the Function Zoo fullscreen'),
                  'data-fs-in': __alloT('stem.funcgrapher.exit_fullscreen', 'Exit fullscreen Function Zoo (Escape)'),
                  style: { position: 'absolute', top: 8, right: 8, zIndex: 20, width: 34, height: 34, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(15,23,42,0.88)', border: '1px solid rgba(165,180,252,0.6)', color: '#e0e7ff', fontSize: 16, fontWeight: 700, cursor: 'pointer' }
                }, React.createElement('span', { 'aria-hidden': 'true' }, '⛶')),
                React.createElement('p', { id: 'funcgrapher-zoo-description', className: typeof srOnly === 'string' ? srOnly : 'sr-only', style: srOnly && typeof srOnly === 'object' ? srOnly : undefined }, 'Six coordinate plots compare common function shapes: linear is a straight rising line, quadratic is a U-shaped curve, cubic is an S-shaped curve, exponential rises increasingly quickly, logarithmic rises increasingly slowly, and sine repeats in a wave.'),
                React.createElement('canvas', {
                  role: 'img',
                  'aria-label': __alloT('stem.funcgrapher.a11y_function_zoo_comparison_of_six_common_function', 'Function Zoo comparison of six common function shapes'),
                  'aria-describedby': 'funcgrapher-zoo-description',
                  'data-a11y-static': 'true',
                  ref: function(cvEl) {
                    if (!cvEl) return;
                    // Literal canvas colours per app theme (canvas cannot read CSS var()); a theme change redraws.
                    cvEl._fzPal = fgZooPal;
                    var fzReduceNow = !!(ctx && ctx.reduceMotion);
                    if (!fzReduceNow && typeof document !== 'undefined') {
                      fzReduceNow = !!((document.documentElement && document.documentElement.classList && document.documentElement.classList.contains('reduce-motion')) || (document.body && document.body.classList && document.body.classList.contains('reduce-motion')));
                    }
                    if (!fzReduceNow) { try { fzReduceNow = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (_) {} }
                    cvEl._fzReduce = fzReduceNow;
                    if (cvEl._fzAnim) {
                      if ((cvEl._fzTheme !== fgZooPal.theme || cvEl._fzLastReduce !== fzReduceNow) && typeof cvEl._fzDraw === 'function') {
                        cvEl._fzTheme = fgZooPal.theme;
                        cvEl._fzLastReduce = fzReduceNow;
                        cvEl._fzDraw();
                        if (typeof cvEl._fzSyncLoop === 'function') cvEl._fzSyncLoop();
                      }
                      return;
                    }
                    cvEl._fzTheme = fgZooPal.theme;
                    cvEl._fzLastReduce = fzReduceNow;
                    var c2 = cvEl.getContext('2d');
                    if (!c2) return;
                    var W = cvEl.offsetWidth || 600;
                    var H = cvEl.offsetHeight || 220;
                    function fzApplyCanvasSize() {
                      var dpr = Math.min(2.5, Math.max(1, (typeof window !== 'undefined' && window.devicePixelRatio) || 1));
                      cvEl.width = Math.round(W * dpr);
                      cvEl.height = Math.round(H * dpr);
                      if (typeof c2.setTransform === 'function') c2.setTransform(dpr, 0, 0, dpr, 0, 0);
                      else c2.scale(dpr, dpr);
                    }
                    fzApplyCanvasSize();
                    var start = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
                    var fzReduce = fzReduceNow;
                    var fzFuncs = [
                      { name: __alloT('stem.funcgrapher.linear', 'Linear'), f: function(x) { return x; }, color: '#7dd3fc' },
                      { name: __alloT('stem.funcgrapher.quadratic', 'Quadratic'), f: function(x) { return x * x / 4; }, color: '#fbbf24' },
                      { name: __alloT('stem.funcgrapher.cubic', 'Cubic'), f: function(x) { return x * x * x / 16; }, color: '#10b981' },
                      { name: __alloT('stem.funcgrapher.exponential', 'Exponential'), f: function(x) { return Math.exp(x / 3) - 1; }, color: '#dc2626' },
                      { name: __alloT('stem.funcgrapher.zoo_log', 'Log'), f: _fgZooLog, color: '#a78bfa', domainPos: true, asymptoteX: 0 },
                      { name: __alloT('stem.funcgrapher.sine', 'Sine'), f: function(x) { return Math.sin(x); }, color: '#f472b6' }
                    ];
                    var FZ_COUNT = 6, FZ_MAX_PTS = 180, FZ_TAIL = 10;
                    var fzPtX = new Float32Array(FZ_COUNT * FZ_MAX_PTS);
                    var fzPtY = new Float32Array(FZ_COUNT * FZ_MAX_PTS);
                    var fzPtValid = new Uint8Array(FZ_COUNT * FZ_MAX_PTS);
                    var fzPtLen = new Int32Array(FZ_COUNT);
                    var fzCellX = new Float32Array(FZ_COUNT);
                    var fzCellY = new Float32Array(FZ_COUNT);
                    var fzOx = new Float32Array(FZ_COUNT);
                    var fzOy = new Float32Array(FZ_COUNT);
                    var fzXSpan = new Float32Array(FZ_COUNT);
                    var fzTailX = new Float32Array(FZ_TAIL);
                    var fzTailY = new Float32Array(FZ_TAIL);
                    var cellW = W / 3, cellH = H / 2;

                    function fzBuildGeo() {
                      cellW = Math.max(40, W / 3);
                      cellH = Math.max(40, H / 2);
                      for (var fi = 0; fi < FZ_COUNT; fi++) {
                        var col = fi % 3, row = fi < 3 ? 0 : 1;
                        var cx0 = col * cellW, cy0 = row * cellH;
                        var ox = cx0 + cellW * 0.5, oy = cy0 + cellH * 0.5 - 4;
                        var xSpan = Math.max(12, Math.floor(cellW * 0.36));
                        fzCellX[fi] = cx0; fzCellY[fi] = cy0;
                        fzOx[fi] = ox; fzOy[fi] = oy; fzXSpan[fi] = xSpan;
                        var step = Math.max(2, Math.ceil((xSpan * 2) / (FZ_MAX_PTS - 2)));
                        var base = fi * FZ_MAX_PTS, count = 0;
                        var fn = fzFuncs[fi].f;
                        var isPosOnly = !!fzFuncs[fi].domainPos;
                        if (isPosOnly) {
                          // Sample strictly on x > 0 with fine resolution near the x = 0+ vertical asymptote
                          var posPts = [0.25, 0.5, 0.9, 1.4, 2.0];
                          for (var xp = 3; xp <= xSpan; xp += Math.max(1, step)) posPts.push(xp);
                          for (var pk = 0; pk < posPts.length && count < FZ_MAX_PTS; pk++) {
                            var xPos = posPts[pk];
                            var yvP = fn(xPos / 12);
                            var pyP = oy - yvP * 7.5;
                            var idxP = base + count;
                            fzPtX[idxP] = ox + xPos;
                            if (isFinite(pyP) && pyP >= cy0 + 8 && pyP <= cy0 + cellH - 20) {
                              fzPtY[idxP] = pyP; fzPtValid[idxP] = 1;
                            } else {
                              fzPtY[idxP] = oy; fzPtValid[idxP] = 0;
                            }
                            count++;
                          }
                        } else {
                          for (var x = -xSpan; x <= xSpan && count < FZ_MAX_PTS; x += step) {
                            var yv = fn(x / 12);
                            var py = oy - yv * 7.5;
                            var idx = base + count;
                            fzPtX[idx] = ox + x;
                            if (isFinite(py) && py >= cy0 + 8 && py <= cy0 + cellH - 20) {
                              fzPtY[idx] = py; fzPtValid[idx] = 1;
                            } else {
                              fzPtY[idx] = oy; fzPtValid[idx] = 0;
                            }
                            count++;
                          }
                        }
                        fzPtLen[fi] = count;
                      }
                    }
                    fzBuildGeo();

                    function rrect(ctx2, x, y, w, h2, rad) {
                      var r = Math.min(rad, w / 2, h2 / 2);
                      ctx2.beginPath();
                      ctx2.moveTo(x + r, y);
                      ctx2.lineTo(x + w - r, y);
                      ctx2.quadraticCurveTo(x + w, y, x + w, y + r);
                      ctx2.lineTo(x + w, y + h2 - r);
                      ctx2.quadraticCurveTo(x + w, y + h2, x + w - r, y + h2);
                      ctx2.lineTo(x + r, y + h2);
                      ctx2.quadraticCurveTo(x, y + h2, x, y + h2 - r);
                      ctx2.lineTo(x, y + r);
                      ctx2.quadraticCurveTo(x, y, x + r, y);
                      ctx2.closePath();
                    }
                    function traceCached(fi) {
                      var base = fi * FZ_MAX_PTS, len = fzPtLen[fi], open = false;
                      c2.beginPath();
                      for (var pi = 0; pi < len; pi++) {
                        var idx = base + pi;
                        if (!fzPtValid[idx]) { open = false; continue; }
                        if (!open) { c2.moveTo(fzPtX[idx], fzPtY[idx]); open = true; }
                        else c2.lineTo(fzPtX[idx], fzPtY[idx]);
                      }
                    }
                    function traceAreaUnder(fi, oy) {
                      var base = fi * FZ_MAX_PTS, len = fzPtLen[fi];
                      var firstX = 0, lastX = 0, hasRun = false;
                      c2.beginPath();
                      for (var pi = 0; pi < len; pi++) {
                        var idx = base + pi;
                        if (!fzPtValid[idx]) {
                          if (hasRun) { c2.lineTo(lastX, oy); c2.lineTo(firstX, oy); c2.closePath(); hasRun = false; }
                          continue;
                        }
                        var px = fzPtX[idx], py = fzPtY[idx];
                        if (!hasRun) { firstX = px; c2.moveTo(px, oy); c2.lineTo(px, py); hasRun = true; }
                        else c2.lineTo(px, py);
                        lastX = px;
                      }
                      if (hasRun) { c2.lineTo(lastX, oy); c2.lineTo(firstX, oy); c2.closePath(); }
                    }

                    function drawFz() {
                      if (!cvEl.isConnected) {
                        if (cvEl._fzRafId && typeof cancelAnimationFrame === 'function') { cancelAnimationFrame(cvEl._fzRafId); cvEl._fzRafId = 0; }
                        return;
                      }
                      var now = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
                      var ZP = cvEl._fzPal || fgZooPal;
                      var isContrastZoo = ZP.theme === 'contrast';
                      var reduceNow = !!(cvEl._fzReduce || fzReduce);
                      var fzTime = (reduceNow || isContrastZoo) ? 1.8 : (now - start) / 1000;
                      c2.fillStyle = ZP.bg;
                      c2.fillRect(0, 0, W, H);
                      if (!isContrastZoo && typeof c2.createLinearGradient === 'function') {
                        var bgG = c2.createLinearGradient(0, 0, 0, H);
                        if (bgG && typeof bgG.addColorStop === 'function') {
                          bgG.addColorStop(0, ZP.theme === 'dark' ? '#070b1e' : '#f8fafc');
                          bgG.addColorStop(1, ZP.theme === 'dark' ? '#020410' : '#eef2ff');
                          c2.fillStyle = bgG;
                          c2.beginPath(); c2.rect(0, 0, W, H); c2.fill();
                        }
                      }
                      for (var fi = 0; fi < FZ_COUNT; fi++) {
                        var fn = fzFuncs[fi];
                        var cx0 = fzCellX[fi], cy0 = fzCellY[fi];
                        var ox = fzOx[fi], oy = fzOy[fi], xSpan = fzXSpan[fi];
                        // Recessed studio tile well
                        rrect(c2, cx0 + 5, cy0 + 5, Math.max(8, cellW - 10), Math.max(8, cellH - 10), 8);
                        c2.fillStyle = isContrastZoo ? '#000000' : (ZP.theme === 'dark' ? 'rgba(15,23,42,0.72)' : 'rgba(255,255,255,0.92)');
                        c2.fill();
                        c2.strokeStyle = isContrastZoo ? '#ffffff' : (ZP.theme === 'dark' ? 'rgba(129,140,248,0.22)' : 'rgba(148,163,184,0.34)');
                        c2.lineWidth = 1;
                        c2.stroke();
                        // Subtle minor grid inside tile
                        if (!isContrastZoo) {
                          c2.strokeStyle = ZP.theme === 'dark' ? 'rgba(148,163,184,0.12)' : 'rgba(148,163,184,0.22)';
                          c2.lineWidth = 0.7;
                          c2.beginPath();
                          var gxStep = cellW * 0.2, gyStep = cellH * 0.2;
                          c2.moveTo(ox - gxStep, oy - cellH * 0.34); c2.lineTo(ox - gxStep, oy + cellH * 0.34);
                          c2.moveTo(ox + gxStep, oy - cellH * 0.34); c2.lineTo(ox + gxStep, oy + cellH * 0.34);
                          c2.moveTo(ox - cellW * 0.38, oy - gyStep); c2.lineTo(ox + cellW * 0.38, oy - gyStep);
                          c2.moveTo(ox - cellW * 0.38, oy + gyStep); c2.lineTo(ox + cellW * 0.38, oy + gyStep);
                          c2.stroke();
                        }
                        // Principal axes
                        c2.strokeStyle = ZP.axis; c2.lineWidth = 1.1;
                        c2.beginPath();
                        c2.moveTo(ox - cellW * 0.38, oy); c2.lineTo(ox + cellW * 0.38, oy);
                        c2.moveTo(ox, oy - cellH * 0.34); c2.lineTo(ox, oy + cellH * 0.34);
                        c2.stroke();
                        // Dashed vertical asymptote at x = 0 for Log tile (strictly x > 0 domain)
                        if (fn.asymptoteX === 0) {
                          c2.save();
                          c2.strokeStyle = isContrastZoo ? '#facc15' : (ZP.theme === 'dark' ? '#fbbf24' : '#d97706');
                          c2.lineWidth = 1.4;
                          c2.setLineDash([4, 3]);
                          c2.beginPath();
                          c2.moveTo(ox, cy0 + 9);
                          c2.lineTo(ox, cy0 + cellH - 20);
                          c2.stroke();
                          c2.setLineDash([]);
                          c2.restore();
                        }
                        // Curve — translucent area shimmer + silky phosphor glow + specular filament + comet bead
                        c2.save();
                        var ink = ZP.curves[fi] || fn.color;
                        var breath = (reduceNow || isContrastZoo) ? 0 : Math.sin(fzTime * 1.9 + fi * 1.05);
                        if (!isContrastZoo) {
                          c2.save();
                          c2.globalAlpha = (ZP.glow ? 0.11 : 0.065) + breath * 0.025;
                          c2.fillStyle = ink;
                          traceAreaUnder(fi, oy);
                          c2.fill();
                          c2.restore();
                        }
                        c2.lineCap = 'round'; c2.lineJoin = 'round';
                        if (!isContrastZoo) {
                          c2.save();
                          c2.globalAlpha = (ZP.glow ? 0.25 : 0.15) + breath * 0.05;
                          c2.strokeStyle = ink; c2.lineWidth = 6.8 + breath * 0.8;
                          traceCached(fi); c2.stroke();
                          c2.restore();
                        }
                        c2.shadowColor = ink; c2.shadowBlur = ZP.glow ? 8 : 0;
                        c2.strokeStyle = ink; c2.lineWidth = ZP.glow ? 2.2 : 2.5;
                        traceCached(fi); c2.stroke();
                        c2.shadowBlur = 0;
                        if (!isContrastZoo) {
                          c2.strokeStyle = ZP.glow ? 'rgba(255,255,255,0.68)' : 'rgba(255,255,255,0.45)';
                          c2.lineWidth = 0.85;
                          traceCached(fi); c2.stroke();
                        }
                        // Origin/intercept micro-beacon pulse (or (1, 0) x-intercept for Log)
                        if (!isContrastZoo) {
                          var pPhase = (fzTime * 0.55 + fi * 0.17) % 1;
                          var anchorX = fn.domainPos ? (ox + 12) : ox;
                          var anchorVal = fn.domainPos ? fn.f(1) : fn.f(0);
                          var origY = oy - anchorVal * 7.5;
                          if (isFinite(origY) && origY > cy0 + 10 && origY < cy0 + cellH - 22) {
                            c2.save();
                            c2.globalAlpha = (1 - pPhase) * (ZP.glow ? 0.52 : 0.34);
                            c2.strokeStyle = ink; c2.lineWidth = 1.2;
                            c2.beginPath(); c2.arc(anchorX, origY, 2.5 + pPhase * 7.5, 0, Math.PI * 2); c2.stroke();
                            c2.restore();
                          }
                        }
                        // Silky comet tail + glowing light bead along curve (zero-GC scratch tail)
                        var uHead = (fzTime * 0.22 + fi * 0.13) % 1;
                        var xMinBead = fn.domainPos ? 0.8 : -xSpan;
                        var xMaxBead = xSpan;
                        var beadX = xMinBead + uHead * (xMaxBead - xMinBead);
                        var beadY = oy - fn.f(beadX / 12) * 7.5;
                        if (!isContrastZoo && !reduceNow) {
                          var tailCount = 0;
                          for (var ti = 0; ti < FZ_TAIL; ti++) {
                            var uT = uHead - ti * 0.016;
                            if (uT < 0) break;
                            var tx = xMinBead + uT * (xMaxBead - xMinBead);
                            var ty = oy - fn.f(tx / 12) * 7.5;
                            if (isFinite(ty) && ty > cy0 + 9 && ty < cy0 + cellH - 21) {
                              fzTailX[tailCount] = ox + tx; fzTailY[tailCount] = ty; tailCount++;
                            } else break;
                          }
                          if (tailCount > 1) {
                            for (var tj = 0; tj < tailCount - 1; tj++) {
                              var frac = 1 - tj / tailCount;
                              c2.save();
                              c2.globalAlpha = frac * (ZP.glow ? 0.62 : 0.38);
                              c2.strokeStyle = ink;
                              c2.lineWidth = 1 + frac * 3.2;
                              c2.beginPath();
                              c2.moveTo(fzTailX[tj], fzTailY[tj]);
                              c2.lineTo(fzTailX[tj + 1], fzTailY[tj + 1]);
                              c2.stroke();
                              c2.restore();
                            }
                          }
                        }
                        if (isFinite(beadY) && beadY > cy0 + 10 && beadY < cy0 + cellH - 22) {
                          if (!isContrastZoo && typeof c2.createRadialGradient === 'function') {
                            var halo = c2.createRadialGradient(ox + beadX, beadY, 0.5, ox + beadX, beadY, 10);
                            if (halo && typeof halo.addColorStop === 'function') {
                              halo.addColorStop(0, ink);
                              halo.addColorStop(1, 'rgba(0,0,0,0)');
                              c2.save(); c2.globalAlpha = ZP.glow ? 0.62 : 0.34;
                              c2.fillStyle = halo; c2.beginPath(); c2.arc(ox + beadX, beadY, 10, 0, Math.PI * 2); c2.fill();
                              c2.restore();
                            }
                          }
                          c2.fillStyle = ZP.bead;
                          c2.beginPath(); c2.arc(ox + beadX, beadY, 2.7, 0, Math.PI * 2); c2.fill();
                        }
                        c2.restore();
                        // Label
                        c2.font = 'bold 12px sans-serif'; c2.fillStyle = ink; c2.textAlign = 'center';
                        c2.fillText(fn.name, ox, cy0 + cellH - 10);
                      }
                    }

                    cvEl._fzInView = true;
                    function fzIsVisible() {
                      if (!cvEl.isConnected || cvEl._fzInView === false) return false;
                      if (typeof document !== 'undefined' && document.hidden) return false;
                      if (cvEl.offsetWidth === 0 && cvEl.offsetHeight === 0 && typeof document !== 'undefined' && document.body && document.body.contains(cvEl)) {
                        var rectV = typeof cvEl.getBoundingClientRect === 'function' ? cvEl.getBoundingClientRect() : null;
                        if (rectV && rectV.width === 0 && rectV.height === 0) return false;
                      }
                      return true;
                    }
                    function fzTick() {
                      cvEl._fzRafId = 0;
                      if (!cvEl.isConnected) {
                        if (cvEl._fzVisHandler && typeof document !== 'undefined') {
                          document.removeEventListener('visibilitychange', cvEl._fzVisHandler);
                          cvEl._fzVisHandler = null;
                        }
                        if (cvEl._fzIO) { cvEl._fzIO.disconnect(); cvEl._fzIO = null; }
                        return;
                      }
                      var ZP = cvEl._fzPal || fgZooPal;
                      if (cvEl._fzReduce || fzReduce || ZP.theme === 'contrast' || !fzIsVisible()) return;
                      drawFz();
                      if (typeof requestAnimationFrame === 'function') cvEl._fzRafId = requestAnimationFrame(fzTick);
                    }
                    function fzSyncLoop() {
                      var ZP = cvEl._fzPal || fgZooPal;
                      var want = !cvEl._fzReduce && !fzReduce && ZP.theme !== 'contrast' && fzIsVisible() && typeof requestAnimationFrame === 'function';
                      if (want && !cvEl._fzRafId) cvEl._fzRafId = requestAnimationFrame(fzTick);
                      else if (!want && cvEl._fzRafId && typeof cancelAnimationFrame === 'function') { cancelAnimationFrame(cvEl._fzRafId); cvEl._fzRafId = 0; }
                    }

                    cvEl._fzAnim = 1;
                    cvEl._fzDraw = drawFz;
                    cvEl._fzSyncLoop = fzSyncLoop;
                    drawFz();
                    fzSyncLoop();
                    if (typeof IntersectionObserver === 'function') {
                      cvEl._fzIO = new IntersectionObserver(function(entries) {
                        var vis = entries && entries.length ? !!entries[entries.length - 1].isIntersecting : true;
                        cvEl._fzInView = vis;
                        fzSyncLoop();
                      }, { threshold: 0.01 });
                      cvEl._fzIO.observe(cvEl);
                    }
                    if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
                      cvEl._fzVisHandler = function() {
                        if (!cvEl.isConnected) {
                          document.removeEventListener('visibilitychange', cvEl._fzVisHandler);
                          cvEl._fzVisHandler = null;
                          if (cvEl._fzIO) { cvEl._fzIO.disconnect(); cvEl._fzIO = null; }
                          if (cvEl._fzRafId && typeof cancelAnimationFrame === 'function') { cancelAnimationFrame(cvEl._fzRafId); cvEl._fzRafId = 0; }
                          return;
                        }
                        fzSyncLoop();
                      };
                      document.addEventListener('visibilitychange', cvEl._fzVisHandler);
                    }
                    var ro = typeof ResizeObserver === 'function' ? new ResizeObserver(function() {
                      if (!cvEl.isConnected) {
                        ro.disconnect();
                        if (cvEl._fzIO) { cvEl._fzIO.disconnect(); cvEl._fzIO = null; }
                        if (cvEl._fzRafId && typeof cancelAnimationFrame === 'function') { cancelAnimationFrame(cvEl._fzRafId); cvEl._fzRafId = 0; }
                        return;
                      }
                      W = cvEl.offsetWidth || 600; H = cvEl.offsetHeight || 220;
                      fzApplyCanvasSize();
                      fzBuildGeo();
                      drawFz();
                      fzSyncLoop();
                    }) : null;
                    if (ro) ro.observe(cvEl);
                  },
                  style: { width: '100%', height: '100%', display: 'block' }
                })
              )
            ),
            fgStage === 'explore' && React.createElement(getFuncGrapherCalculusCanvas(React), {
              isDark: isDark,
              isContrast: isContrast,
              announceToSR: announceToSR
            }),
            // Wave investigation: linked representations and visible comparison evidence.
            fgStage === 'investigate' && (function() {
              var iq = d._waveHunt || {};
              function setIQ(patch) { upd('_waveHunt', Object.assign({}, iq, patch)); }
              function bounded(value, fallback, min, max) { return Number.isFinite(value) ? Math.max(min, Math.min(max, value)) : fallback; }
              var current = { a: bounded(iq.amp, 1, -3, 3), f: bounded(iq.freq, 1, 0, 3), p: bounded(iq.phase, 0, -3.2, 3.2) };
              function keyFor(record) { return [record.a, record.f, record.p].map(function(v) { return Number(v.toPrecision(12)); }).join('|'); }
              function display(value) { return String(Number(value.toFixed(2))); }
              function equation(record) { return 'y = ' + display(record.a) + ' sin(' + display(record.f) + 'x ' + (record.p < 0 ? '− ' : '+ ') + display(Math.abs(record.p)) + ')'; }
              function valueAt(record, x) { return record.a * Math.sin(record.f * x + record.p); }
              function constant(record) { return record.a === 0 || record.f === 0; }
              var records = [], seen = {};
              (Array.isArray(iq.log) ? iq.log : []).forEach(function(entry) {
                if (!entry || (typeof entry.p !== 'number' && typeof entry.p !== 'string') || String(entry.p).trim() === '') return;
                var record = { a: entry.a, f: entry.f, p: Number(entry.p) };
                if (![record.a, record.f, record.p].every(Number.isFinite) || Math.abs(record.a) > 3 || record.f < 0 || record.f > 3 || Math.abs(record.p) > 3.2) return;
                var key = keyFor(record);
                if (!seen[key]) { seen[key] = true; records.push(record); }
              });
              records = records.slice(-8);
              var currentKey = keyFor(current), savedIndex = records.findIndex(function(record) { return keyFor(record) === currentKey; });
              var reference = records.find(function(record) { return keyFor(record) === iq.referenceKey; }) || records[0] || null;
              var referenceKey = reference ? keyFor(reference) : '';
              var referenceIndex = reference ? records.indexOf(reference) : -1;
              var changed = reference ? ['a', 'f', 'p'].filter(function(key) { return Math.abs(current[key] - reference[key]) > 1e-10; }) : [];
              var symbols = { a: 'a', f: 'b', p: 'φ' };
              var isConstant = constant(current), period = isConstant ? null : 2 * Math.PI / current.f, shift = isConstant ? null : -current.p / current.f;
              var focusOptions = [
                { id: 'height', control: 'amp', label: __alloT('stem.funcgrapher.wave_focus_height', 'Height'), question: __alloT('stem.funcgrapher.wave_height_question', 'How does a change the height and orientation? Keep b and φ fixed.') },
                { id: 'spacing', control: 'freq', label: __alloT('stem.funcgrapher.wave_focus_spacing', 'Spacing'), question: __alloT('stem.funcgrapher.wave_spacing_question', 'How does b change the distance between repeats? Keep a and φ fixed.') },
                { id: 'shift', control: 'phase', label: __alloT('stem.funcgrapher.wave_focus_shift', 'Shift'), question: __alloT('stem.funcgrapher.wave_shift_question', 'Which direction does the wave move as φ increases? Keep a and b fixed.') }
              ];
              var focus = focusOptions.find(function(option) { return option.id === iq.focus; }) || focusOptions[0];
              var panel = 'var(--allo-stem-panel,#fff)', ink = 'var(--allo-stem-text,#0f172a)', softInk = 'var(--allo-stem-text-soft,#475569)';
              var curveInk = isContrast ? '#ffff00' : isDark ? '#a5b4fc' : '#4338ca';
              var fieldStyle = { width: '100%', minWidth: 0, background: panel, color: ink, border: '1px solid ' + softInk, borderRadius: 6, padding: 8, fontSize: 13 };
              var buttonStyle = { minHeight: 44, padding: '6px 12px', borderRadius: 7, border: '1px solid ' + softInk, background: panel, color: ink, fontSize: 13, cursor: 'pointer' };
              var xLeft = -2 * Math.PI, xRight = 2 * Math.PI;
              function sx(x) { return 32 + (x - xLeft) / (xRight - xLeft) * 392; }
              function sy(y) { return 212 - (y + 3.5) / 7 * 192; }
              function pathFor(record) {
                var path = '';
                for (var i = 0; i <= 320; i++) {
                  var x = xLeft + (xRight - xLeft) * i / 320;
                  path += (i ? ' L' : 'M') + sx(x).toFixed(2) + ',' + sy(valueAt(record, x)).toFixed(2);
                }
                return path;
              }
              function saveSetting() {
                if (savedIndex >= 0) return;
                var nextRecords = records.concat([current]).slice(-8);
                var nextReference = nextRecords.some(function(record) { return keyFor(record) === referenceKey; }) ? referenceKey : keyFor(nextRecords[0]);
                setIQ({ log: nextRecords, referenceKey: nextReference, showLog: true });
              }
              var savedLabel = __alloT('stem.funcgrapher.wave_saved_setting', 'Saved setting');
              var comparison = !reference ? __alloT('stem.funcgrapher.wave_start_comparison', 'Save a starting setting, then move one slider to compare the curves.') : changed.length === 0 ? __alloT('stem.funcgrapher.wave_same_settings', 'The current parameters match the saved reference.') : changed.length === 1 ? __alloT('stem.funcgrapher.wave_one_change', 'One parameter changed: ') + symbols[changed[0]] + '. ' + __alloT('stem.funcgrapher.wave_held_fixed', 'Held fixed: ') + ['a', 'f', 'p'].filter(function(key) { return key !== changed[0]; }).map(function(key) { return symbols[key]; }).join(', ') + '.' : __alloT('stem.funcgrapher.wave_multiple_changes', 'Several parameters changed. Restore the reference and change one slider to isolate its effect.');
              return h('section', { 'data-wave-investigation': true, 'aria-labelledby': 'wave-investigation-title', className: 'mt-3 p-3 rounded-xl space-y-3', style: { background: panel, color: ink, border: '1px solid ' + softInk } },
                h('h3', { id: 'wave-investigation-title', className: 'text-base font-bold' }, __alloT('stem.funcgrapher.wave_investigation_title', 'Wave investigation')),
                h('p', { className: 'text-sm' }, __alloT('stem.funcgrapher.wave_investigation_intro', 'Explore y = a sin(bx + φ). Save a setting and change one parameter; the dashed curve keeps your reference visible.')),
                h('div', { role: 'group', 'aria-label': __alloT('stem.funcgrapher.wave_focus_label', 'Choose a wave investigation'), className: 'flex flex-wrap gap-2' },
                  focusOptions.map(function(option) { return h('button', { key: option.id, type: 'button', 'aria-pressed': option.id === focus.id, onClick: function() { setIQ({ focus: option.id }); }, style: Object.assign({}, buttonStyle, { fontWeight: option.id === focus.id ? 800 : 400, borderWidth: option.id === focus.id ? 2 : 1 }) }, option.label); })),
                h('p', { 'data-wave-question': focus.id, className: 'text-sm font-bold' }, focus.question),
                h('div', { 'data-wave-model-controls': true, style: { display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'start' } },
                h('figure', { style: { margin: 0, flex: '2 1 440px', minWidth: 0 } },
                  h('div', { 'data-wave-equation': true, className: 'text-sm font-mono font-bold mb-2' }, equation(current)),
                  h('svg', { viewBox: '0 0 440 240', role: 'img', 'aria-label': __alloT('stem.funcgrapher.wave_plot_description', 'Wave plot linked to a, b, and φ. Solid curve: ') + equation(current) + (reference && iq.showReference !== false ? '. ' + savedLabel + ' ' + (referenceIndex + 1) + ': ' + equation(reference) : ''), style: { width: '100%', display: 'block' } },
                    h('rect', { x: 32, y: 20, width: 392, height: 192, fill: 'none', stroke: softInk, opacity: 0.45 }),
                    [-3, 0, 3].map(function(y) { return h('g', { key: y }, h('line', { x1: 32, x2: 424, y1: sy(y), y2: sy(y), stroke: softInk, opacity: y === 0 ? 0.85 : 0.25 }), h('text', { x: 26, y: sy(y) + 5, textAnchor: 'end', fontSize: Math.max(16, Math.round(12 * fgTextScale)), fill: ink }, y)); }),
                    [-Math.PI * 2, -Math.PI, 0, Math.PI, Math.PI * 2].map(function(x) { return h('line', { key: x, x1: sx(x), x2: sx(x), y1: 20, y2: 212, stroke: softInk, opacity: x === 0 ? 0.85 : 0.2 }); }),
                    reference && iq.showReference !== false && h('path', { 'data-wave-reference': referenceKey, d: pathFor(reference), fill: 'none', stroke: softInk, strokeWidth: 3, strokeDasharray: '8 6' }),
                    h('path', { 'data-wave-current': true, d: pathFor(current), fill: 'none', stroke: curveInk, strokeWidth: 3 }),
                    h('circle', { cx: sx(0), cy: sy(valueAt(current, 0)), r: 4, fill: curveInk, stroke: panel, strokeWidth: 1.5 })),
                  h('div', { 'aria-hidden': true, className: 'flex justify-between text-xs', style: { margin: '-8px 3.6% 6px 7.3%' } }, ['−2π', '−π', '0', 'π', '2π'].map(function(label) { return h('span', { key: label }, label); })),
                  h('figcaption', { className: 'text-xs', style: { color: softInk } }, __alloT('stem.funcgrapher.wave_plot_window', 'Fixed window: x from −2π to 2π radians, y from −3.5 to 3.5.')),
                  h('p', { 'data-wave-zero-value': valueAt(current, 0), className: 'text-sm mt-1' }, __alloT('stem.funcgrapher.wave_at_zero', 'At x = 0, y ≈ ') + valueAt(current, 0).toFixed(3))),
                h('div', { className: 'grid grid-cols-1 gap-3', style: { flex: '1 1 240px', minWidth: 0 } },
                  [{ k: 'amp', symbol: 'a', label: __alloT('stem.funcgrapher.wave_vertical_multiplier', 'Vertical multiplier a'), value: current.a, min: -3, max: 3 },
                   { k: 'freq', symbol: 'b', label: __alloT('stem.funcgrapher.wave_inside_multiplier', 'Inside multiplier b'), value: current.f, min: 0, max: 3 },
                   { k: 'phase', symbol: 'φ', label: __alloT('stem.funcgrapher.wave_phase_radians', 'Phase φ (radians)'), value: current.p, min: -3.2, max: 3.2 }].map(function(control) {
                    return h('div', { key: control.k, style: { padding: 8, borderRadius: 7, border: (focus.control === control.k ? '2px solid ' : '1px solid ') + softInk } },
                      h('label', { htmlFor: 'wa-' + control.k, className: 'block text-sm font-bold' }, control.label + ': ' + display(control.value)),
                      h('input', { id: 'wa-' + control.k, type: 'range', min: control.min, max: control.max, step: 0.1, value: control.value, 'aria-label': control.label, onChange: function(e) { var patch = {}; patch[control.k] = Number(e.target.value); setIQ(patch); }, style: { width: '100%', minHeight: 28, accentColor: curveInk } })); }))),
                h('div', { 'data-wave-measures': true, className: 'grid grid-cols-1 sm:grid-cols-3 gap-2 text-sm' },
                  h('p', null, __alloT('stem.funcgrapher.wave_amplitude_measure', 'Amplitude: '), h('strong', { 'data-wave-amplitude': isConstant ? 0 : Math.abs(current.a) }, display(isConstant ? 0 : Math.abs(current.a)))),
                  h('p', null, __alloT('stem.funcgrapher.wave_period_measure', 'Period: '), h('strong', { 'data-wave-measure': 'period', 'data-wave-period': period }, period === null ? __alloT('stem.funcgrapher.wave_no_fundamental_period', 'No fundamental period') : '≈ ' + period.toFixed(2))),
                  h('p', null, __alloT('stem.funcgrapher.wave_shift_measure', 'Horizontal shift: '), h('strong', { 'data-wave-measure': 'shift', 'data-wave-shift': shift }, shift === null ? __alloT('stem.funcgrapher.wave_shift_not_unique', 'Not unique') : '≈ ' + shift.toFixed(2)))),
                h('p', { 'data-wave-meaning': true, className: 'text-sm' }, isConstant ? __alloT('stem.funcgrapher.wave_constant_meaning', 'This is a constant function: no oscillation, no fundamental period, and no unique horizontal shift.') : __alloT('stem.funcgrapher.wave_formula_meaning', 'Amplitude is |a|, period is 2π/b, and one horizontal shift is −φ/b. Negative a reflects the wave across y = 0. A negative shift moves it left.')),
                !isConstant && period > xRight - xLeft && h('p', { className: 'text-xs' }, __alloT('stem.funcgrapher.wave_long_period', 'A full period extends beyond this window.')),
                h('div', { className: 'flex flex-wrap gap-2' },
                  h('button', { type: 'button', onClick: saveSetting, disabled: savedIndex >= 0, style: Object.assign({}, buttonStyle, { cursor: savedIndex >= 0 ? 'default' : 'pointer' }) }, savedIndex >= 0 ? __alloT('stem.funcgrapher.wave_already_saved', 'Already saved as setting ') + (savedIndex + 1) : __alloT('stem.funcgrapher.wave_save_setting', 'Save setting')),
                  h('button', { type: 'button', onClick: function() { setIQ({ amp: 1, freq: 1, phase: 0, log: [], referenceKey: '', showReference: true, showLog: true, hypothesis: '', understood: false, explanation: '', focus: 'height' }); }, style: buttonStyle }, __alloT('stem.funcgrapher.wave_reset_investigation', 'Reset investigation'))),
                reference && h('div', { className: 'space-y-2' },
                  h('label', { htmlFor: 'wave-reference-select', className: 'block text-sm font-bold' }, __alloT('stem.funcgrapher.wave_compare_with', 'Compare with')),
                  h('select', { id: 'wave-reference-select', value: referenceKey, onChange: function(e) { setIQ({ referenceKey: e.target.value }); }, style: fieldStyle }, records.map(function(record, index) { return h('option', { key: keyFor(record), value: keyFor(record) }, savedLabel + ' ' + (index + 1) + ': a=' + display(record.a) + ', b=' + display(record.f) + ', φ=' + display(record.p)); })),
                  h('label', { className: 'flex items-center gap-2 text-sm', style: { minHeight: 44 } }, h('input', { type: 'checkbox', checked: iq.showReference !== false, onChange: function(e) { setIQ({ showReference: e.target.checked }); }, style: { width: 24, height: 24, margin: 0, flexShrink: 0 } }), __alloT('stem.funcgrapher.wave_show_reference', 'Show saved reference (dashed)')),
                  h('button', { type: 'button', onClick: function() { setIQ({ amp: reference.a, freq: reference.f, phase: reference.p }); }, style: buttonStyle }, __alloT('stem.funcgrapher.wave_restore_reference', 'Restore reference'))),
                h('p', { 'data-wave-comparison': true, role: 'status', className: 'text-sm' }, comparison),
                reference && h('div', null,
                  h('button', { type: 'button', 'aria-expanded': iq.showLog !== false, 'aria-controls': 'wave-saved-settings', onClick: function() { setIQ({ showLog: iq.showLog === false }); }, style: buttonStyle }, __alloT('stem.funcgrapher.wave_saved_settings', 'Saved settings') + ' (' + records.length + '/8)'),
                  h('ol', { id: 'wave-saved-settings', hidden: iq.showLog === false, className: 'grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2', style: { listStyle: 'none', padding: 0, display: iq.showLog === false ? 'none' : undefined } }, records.map(function(record, index) { return h('li', { key: keyFor(record), 'data-wave-record': keyFor(record), className: 'p-2 rounded text-sm', style: { border: '1px solid ' + softInk } }, h('strong', null, savedLabel + ' ' + (index + 1)), h('p', { className: 'font-mono' }, equation(record)), h('p', null, __alloT('stem.funcgrapher.wave_at_zero', 'At x = 0, y ≈ ') + valueAt(record, 0).toFixed(3))); })),
                  h('p', { className: 'text-xs mt-1' }, __alloT('stem.funcgrapher.wave_record_limit', 'Keeps the latest eight distinct settings. Values shown are rounded.'))),
                h('label', { htmlFor: 'wave-working-explanation', className: 'block text-sm font-bold' }, __alloT('stem.funcgrapher.wave_working_explanation', 'What do you notice?')),
                h('textarea', { id: 'wave-working-explanation', value: typeof iq.hypothesis === 'string' ? iq.hypothesis : '', onChange: function(e) { setIQ({ hypothesis: e.target.value }); }, placeholder: __alloT('stem.funcgrapher.wave_observation_placeholder', 'Compare two settings. Which parameter changed, and what stayed the same?'), style: fieldStyle, rows: 2 }),
                h('label', { className: 'flex items-center gap-2 text-sm', style: { minHeight: 44 } }, h('input', { type: 'checkbox', checked: !!iq.understood, onChange: function(e) { setIQ({ understood: e.target.checked }); }, style: { width: 24, height: 24, margin: 0, flexShrink: 0 } }), __alloT('stem.funcgrapher.wave_explain_with_evidence', 'Explain using saved settings')),
                iq.understood && h('textarea', { 'aria-label': __alloT('stem.funcgrapher.explanation_input', 'Function grapher explanation'), value: typeof iq.explanation === 'string' ? iq.explanation : '', onChange: function(e) { setIQ({ explanation: e.target.value }); }, placeholder: __alloT('stem.funcgrapher.wave_evidence_placeholder', 'Name two saved settings. Use the graph and measurements to explain the effect you observed.'), style: fieldStyle, rows: 3 })
              );
            })(),
            fgStage === 'practice' && fgRenderTfLab(true),
            fgStage === 'practice' && GA && GA.workedPanel(React, { id: 'fg-worked', t: __alloT, state: d.we && typeof d.we === 'object' ? d.we : {}, onSet: function(st) { upd('we', st); }, announce: announceToSR, styles: fgCoreStyles }),
            fgStage === 'teacher' && fgRenderTeacher()
            ),
            h(FuncGrapherSheetExportBar, {
              React: React,
              isDark: !!(ctx.isDark || ctx.theme === 'dark'),
              isContrast: isContrast,
              onExport: function() {
                var esc = function(s) {
                  return String(s == null ? '' : s)
                    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
                };
                var fam = String(d.type || 'linear');
                var overlays = [];
                if (d.showDeriv) overlays.push("Derivative f'(x)");
                if (d.showArea) overlays.push('Area / Integral');
                if (d.showTable) overlays.push('Value Table');
                if (d.compare) overlays.push('Compare g(x): ' + String(d.compareType || 'linear'));
                var metaRows = [
                  ['Function Family', fam],
                  ['Parameters', 'a = ' + String(d.a) + ', b = ' + String(d.b) + ', c = ' + String(d.c)],
                  ['Trace Point x', String(d.traceX != null ? d.traceX : 0)],
                  ['Active Overlays', overlays.length ? overlays.join(', ') : 'Primary curve f(x)'],
                  ['Colorblind-Safe Palette', fgCvdSafe ? 'Okabe-Ito CVD Active' : 'Standard Palette']
                ].map(function(r) {
                  return '<tr><th scope="row">' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td></tr>';
                }).join('');
                var html = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
                  '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; script-src \'none\'; connect-src \'none\'; object-src \'none\'; base-uri \'none\'; form-action \'none\'">' +
                  '<meta name="referrer" content="no-referrer"><title>Function Grapher Lab Sheet</title>' +
                  '<style>body{font-family:system-ui,-apple-system,sans-serif;max-width:780px;margin:24px auto;padding:0 16px;color:#0f172a;line-height:1.5;}h1{color:#3730a3;margin:0 0 6px;}h2{color:#4338ca;margin:18px 0 6px;font-size:16px;}.idbar{display:flex;flex-wrap:wrap;gap:14px;border:1px solid #cbd5e1;border-radius:8px;padding:10px 12px;margin:12px 0;font-size:13px;}table{width:100%;border-collapse:collapse;margin:12px 0;}th,td{border:1px solid #cbd5e1;padding:8px 10px;text-align:left;vertical-align:top;}th{background:#eef2ff;}.box{border:1.5px solid #4f46e5;border-radius:8px;padding:12px;background:#eef2ff;margin-top:14px;}@media print{body{margin:0;}}@media (prefers-reduced-motion: reduce){*{animation:none!important;transition:none!important;}}@media (forced-colors: active){.box,.idbar,th,td{border-color:CanvasText;}}</style></head><body><main>' +
                  '<h1>AlloFlow Function Grapher Lab Sheet</h1>' +
                  '<p>Zero-PII printable offline mathematics lab sheet \u00B7 Function families, parameter transformations, derivatives, and area under a curve.</p>' +
                  '<div class="idbar"><span><strong>Name:</strong> ________________________</span><span><strong>Date:</strong> ______________</span><span><strong>Class:</strong> ______________</span></div>' +
                  '<table><tbody>' + metaRows + '</tbody></table>' +
                  '<h2>Function Transformation Guide</h2><table><thead><tr><th>Parameter</th><th>Graphical Effect</th></tr></thead><tbody>' +
                  '<tr><td><strong>a (Vertical Scale / Reflection)</strong></td><td>Stretches or compresses vertically; negative values reflect across the x-axis.</td></tr>' +
                  '<tr><td><strong>b, c (Shift / Frequency)</strong></td><td>Controls horizontal/linear behavior and vertical translation (y-intercept).</td></tr>' +
                  '</tbody></table>' +
                  '<div class="box"><strong>Student Function Analysis Reflection</strong>' +
                  '<p>1. For the ' + esc(fam) + ' family with a = ' + esc(String(d.a)) + ', b = ' + esc(String(d.b)) + ', c = ' + esc(String(d.c)) + ', describe the key intercepts and end behavior:<br>________________________________________________________________________</p>' +
                  '<p>2. How does changing parameter a from positive to negative affect the derivative f\'(x)?<br>________________________________________________________________________</p></div>' +
                  '</main></body></html>';
                try {
                  var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
                  var url = URL.createObjectURL(blob);
                  var a = document.createElement('a');
                  a.href = url;
                  a.download = 'alloflow-funcgrapher-lab-sheet.html';
                  a.rel = 'noopener noreferrer';
                  document.body.appendChild(a);
                  a.click();
                  document.body.removeChild(a);
                  setTimeout(function() { try { URL.revokeObjectURL(url); } catch (_) {} }, 1200);
                  var srMsg = __alloT('stem.funcgrapher.sr_sheet_exported', 'Exported printable zero-PII Function Grapher Lab Sheet (.html).');
                  if (typeof announceToSR === 'function') announceToSR(srMsg);
                  if (typeof addToast === 'function') addToast(__alloT('stem.funcgrapher.toast_sheet_exported', 'Function Grapher Lab Sheet (.html) downloaded'), 'success');
                } catch (_) {}
              },
              ariaLabel: __alloT('stem.funcgrapher.export_lab_sheet_aria', 'Export printable zero-PII Function Grapher Lab Sheet HTML'),
              label: '\uD83D\uDDA8\uFE0F ' + __alloT('stem.funcgrapher.export_lab_sheet', 'Lab Sheet (.html)')
            })
          )
      })();
    }
  });

  console.log('[StemLab] stem_tool_funcgrapher.js loaded — Function Grapher');
})();
