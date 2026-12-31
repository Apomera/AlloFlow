// Skate Lab — a physics-first 2D / 3D motion workbench.
// One deterministic model drives both views, the numeric readouts,
// the energy ledger, and the experiment log.

function __alloOneWord(s) { if (String(s).indexOf('1 ') < 0) return s; var irr = { inches: 'inch', boxes: 'box', copies: 'copy', batches: 'batch', categories: 'category', entries: 'entry', halves: 'half', shelves: 'shelf', tries: 'try', classes: 'class', guesses: 'guess', quizzes: 'quiz', feet: 'foot', people: 'person', children: 'child', volcanoes: 'volcano' }; return String(s).replace(/(^|[^\d.,\-−\/:])([Tt]here are )?1 ((?:square|cubic|unit|equal|full|whole|live|alive|dying|new|more|fewer|extra|small|real|complete|separate|shaded|missed|remaining|plotted|turning|significant|decimal|wrong|required|sample|spaceship|part|path|trail|walking|cool|factor|zero|loose|trading|question|bottom|planned|residual|imperial|different|two-way|best-fit) )?((?:dot|row|column|square|tile|unit|piece|part|group|hop|jump|step|cup|stack|point|value|cell|face|block|marker|answer|question|problem|cube|counter|item|round|badge|generation|meter|metre|kilometer|kilometre|centimeter|centimetre|millimeter|millimetre|liter|litre|gram|kilogram|gallon|yard|mile|hectare|acre|teaspoon|tablespoon|ounce|pound|cent|dollar|coin|degree|space|place|side|second|minute|hour|day|week|month|year|apple|sticker|pencil|chair|student|bag|muffin|trial|rule|sector|shot|hundredth|tenth|thousandth|third|fourth|fifth|sixth|eighth|twelfth|quarter|whole|table|plant|marble|card|seat|ball|book|sample|ticket|tick|check|number|crayon|pack|grape|attempt|page|seed|bead|cookie|ribbon|caterpillar|feather|tray|egg|edge|mission|serving|member|dig|field|angle|birth|death|tone|parcel|prime|player|bucket|beat|pet|line|bar|slice|bin|record|response|pair|outlier|orange|crate|disk|mark|length|car|desk|tree|chocolate|challenge|section|hit|spot|landmark|pool|bee|carrot|textbook|elephant|bottle|tub|sneeze|screen|room|pin|ray|diagonal|corner|polygon|survivor|neighbour|neighbor|neighbourhood|observation|pattern|period|change|edit|stop|plan|home|wedge|figure|estimate|layer|wave|word|image|note|lesson|star|color|colour|photo|airport|event|earthquake|quake|eruption|droplet|stage|input|design|topic|case|cycle|pole|location|objective|character|credit|plate|pick|result|sound)s|inches|boxes|copies|batches|categories|entries|halves|shelves|tries|classes|guesses|quizzes|feet|people|children|volcanoes)\b( are| were| have| make| fit| remain| get| meet| need)?/g, function (m, pre, there, mod, noun, verb, at, all) { if (/(?:\b(?:Grade|Row|Column|Group|Team|Player|Level|Round|Step|Set|Part|Page|Table|Type|Day|Week|Stage|Trial|Test|Sample|Question|Problem|Card|Box|Line|Side|Figure|Item|Number|Chapter|Section|Area|Zone|Class|Tier|Unit|Lesson|Module|Generation)|[×÷+*]) $/i.test(all.slice(0, at + pre.length))) return m; if (/^(?:square|cube|round|point|change|group)s$/.test(noun) && /^ (?:to|up|down|into)\b/.test(all.slice(at + m.length))) return m; return pre + (there ? there.replace('are', 'is') : '') + '1 ' + (mod || '') + (irr[noun] || noun.slice(0, -1)) + (verb === ' are' ? ' is' : verb === ' were' ? ' was' : verb === ' have' ? ' has' : verb ? verb + 's' : ''); }).replace(/\b1 (row|group) of (\d+) make\b/g, '1 $1 of $2 makes'); }
window.StemLab = window.StemLab || {
  _registry: {},
  _order: [],
  registerTool: function(id, config) {
    config.id = id;
    config.ready = config.ready !== false;
    this._registry[id] = config;
    if (this._order.indexOf(id) === -1) this._order.push(id);
  },
  getRegisteredTools: function() {
    var self = this;
    return this._order.map(function(id) { return self._registry[id]; }).filter(Boolean);
  },
  isRegistered: function(id) { return !!this._registry[id]; },
  renderTool: function(id, ctx) {
    var tool = this._registry[id];
    if (!tool || !tool.render) return null;
    try { return tool.render(ctx); } catch (err) { return null; }
  }
};

(function() {
  'use strict';
  (function(){if(typeof document==='undefined'||!document.head||document.getElementById('allo-skatelab-mob200-css'))return;var _m=document.createElement('style');_m.id='allo-skatelab-mob200-css';_m.textContent="@media screen and (max-width:480px){[data-stem-tool-shell=\"skatelab\"],[data-stem-tool-shell=\"skatelab\"] :is(main,section,article,div,label,form,fieldset,nav,header,aside,ul,li){box-sizing:border-box;min-width:0;max-width:100%}[data-stem-tool-shell=\"skatelab\"] .flex{flex-wrap:wrap}[data-stem-tool-shell=\"skatelab\"] .grid{grid-template-columns:minmax(0,1fr)}[data-stem-tool-shell=\"skatelab\"] table{display:block;max-width:100%;overflow-x:auto}[data-stem-tool-shell=\"skatelab\"] .whitespace-nowrap{white-space:normal}[data-stem-tool-shell=\"skatelab\"] :is(select,input,textarea){box-sizing:border-box;max-width:100%;min-width:0}[data-stem-tool-shell=\"skatelab\"] :is(h1,h2,h3,h4,th,td,p,span,button,a,[role=\"tab\"],summary,details,li){max-width:100%;min-width:0;overflow-wrap:anywhere;word-break:break-word}[data-stem-tool-shell=\"skatelab\"] :is(button,a){white-space:normal}}";document.head.appendChild(_m);})();

  if (window.StemLab.isRegistered && window.StemLab.isRegistered('skatelab')) return;

  var G = 9.81;
  var M2FT = 3.28084;
  var MPS2MPH = 2.23694;
  var MPH2MPS = 0.44704;
  var RIDER_KG = 62;
  var LANDING_ZONE_M = 1.2;
  var LANDING_LANE_HALF_M = 0.9;
  var GAP_PLATFORM_HALF_M = 2.2;
  var GAP_FALL_DEPTH_M = 0.72;
  var LANDING_COMPRESSION_M = 0.45;
  var AIR_DENSITY = 1.225;

  // Rolling resistance acts as a friction force F = mu * N along the path, so
  // the heat it makes depends on distance travelled and on the normal force.
  var SURFACES = {
    wax: { id: 'wax', label: 'Waxed', rollingMu: 0.005 },
    standard: { id: 'standard', label: 'Concrete', rollingMu: 0.012 },
    rough: { id: 'rough', label: 'Rough', rollingMu: 0.03 }
  };

  var HALFPIPE_HALF_WIDTH_M = 4;
  var HALFPIPE_MIN_DROP_M = 0.3;
  var HALFPIPE_REST_HEIGHT_M = 0.001;
  // RK4 step at Earth gravity. It is scaled by sqrt(G / g) so every gravity
  // takes the same number of steps per swing and heights match exactly.
  var HALFPIPE_DT_S = 1 / 120;
  var HALFPIPE_MAX_TIME_S = 300;
  var HALFPIPE_NODE_STRIDE = 2;
  // Centre-of-mass rise during one leg extension (a pump stroke).
  var PUMP_STROKE_M = 0.3;
  var FLAT_PUSH_TIME_S = 0.5;
  var FORCE_ARROW_MAX_PX = 84;
  var PLAYBACK_SPEEDS = [0.25, 0.5, 1, 4, 10];

  // Where the rider stands up (extends) on each pass, as a fraction of wall height.
  var PUMP_TIMINGS = {
    bottom: { id: 'bottom', heightFraction: 0 },
    wall: { id: 'wall', heightFraction: 0.7 },
    lip: { id: 'lip', heightFraction: 0.9 }
  };

  // Module-level translator so the pure model text helpers can use ctx.t.
  // ctx.t takes one argument and returns undefined for a missing key, so the
  // fallback is applied here.
  var skatelabTranslate = null;
  var __alloT = function(key, fallback) {
    var value;
    try {
      value = typeof skatelabTranslate === 'function' ? skatelabTranslate(key, fallback) : null;
    } catch (err) {
      value = null;
    }
    return (value == null || value === '' || value === key) ? fallback : value;
  };
  function tr(k, fb) { return __alloT(k, fb); }

  // ── Prototype-Key Safety & Recursive Deep Freeze ──
  var _SK_UNSAFE_KEYS = Object.create(null);
  _SK_UNSAFE_KEYS['__proto__'] = true;
  _SK_UNSAFE_KEYS['constructor'] = true;
  _SK_UNSAFE_KEYS['prototype'] = true;

  function _isSafeKey(k) {
    return typeof k === 'string' && k.length > 0 && !_SK_UNSAFE_KEYS[k];
  }
  function _safeOwnGet(obj, key, fallback) {
    if (!obj || (typeof obj !== 'object' && typeof obj !== 'function')) return fallback;
    if (key == null) return fallback;
    var k = String(key);
    if (!_isSafeKey(k)) return fallback;
    return Object.prototype.hasOwnProperty.call(obj, k) ? obj[k] : fallback;
  }
  function _safeCopy(src) {
    var out = Object.create(null);
    if (!src || typeof src !== 'object' || Array.isArray(src)) return out;
    var keys = Object.keys(src);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (_isSafeKey(k)) out[k] = src[k];
    }
    return out;
  }
  function _safePlainCopy(src) {
    var out = {};
    if (!src || typeof src !== 'object' || Array.isArray(src)) return out;
    var keys = Object.keys(src);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (_isSafeKey(k)) out[k] = src[k];
    }
    return out;
  }
  function _safeMerge() {
    var out = {};
    for (var ai = 0; ai < arguments.length; ai++) {
      var src = arguments[ai];
      if (!src || typeof src !== 'object' || Array.isArray(src)) continue;
      var keys = Object.keys(src);
      for (var ki = 0; ki < keys.length; ki++) {
        var k = keys[ki];
        if (_isSafeKey(k)) out[k] = src[k];
      }
    }
    return out;
  }
  function _deepFreeze(obj, seen) {
    if (!obj || (typeof obj !== 'object' && typeof obj !== 'function')) return obj;
    if (!seen) seen = [];
    if (seen.indexOf(obj) >= 0) return obj;
    seen.push(obj);
    var isFn = typeof obj === 'function';
    var names = Object.getOwnPropertyNames(obj);
    for (var i = 0; i < names.length; i++) {
      var prop = names[i];
      if (isFn && (prop === 'arguments' || prop === 'caller' || prop === 'callee')) continue;
      var desc = null;
      try { desc = Object.getOwnPropertyDescriptor(obj, prop); } catch (_) { desc = null; }
      if (desc && 'value' in desc && desc.value && desc.value !== seen && (typeof desc.value === 'object' || typeof desc.value === 'function')) {
        _deepFreeze(desc.value, seen);
      }
    }
    try { if (!Object.isFrozen(obj)) Object.freeze(obj); } catch (_) {}
    return obj;
  }

  // ── 4-Layer Normalized Crisis Screening & Hardened <student_question> Fencing ──
  var _SK_CRISIS_MSG = 'I want to pause Skate Lab for a moment. What you typed sounds heavy, and you matter more than any activity here. Please reach out to a trusted adult, teacher, or counselor, call or text 988 (Suicide & Crisis Lifeline), text HOME to 741741 (Crisis Text Line), or call 911 in an emergency. You are not alone.';
  var _SK_NUDGE_MSG = 'Take a breath and check in with a trusted adult, teacher, or counselor if anything you typed connects to something real for you.';
  var _SK_CRISIS_RE = /\b(?:kill(?:ing|s|ed)?\s+(?:myself|my\s*self)|end(?:ing|s|ed)?\s+my\s+(?:own\s+)?life|commit(?:ting|s|ted)?\s+suicid(?:e|al)|suicid(?:e|al|ality)|want(?:ing|s|ed)?\s+to\s+die|wanna\s+die|wish(?:ing|es|ed)?\s+i\s+(?:were|was)\s+dead|don['\u2019]?t\s+want\s+to\s+(?:live|be\s+alive|exist)|no\s+reason\s+to\s+live|better\s+off\s+dead|hurt(?:ing|s)?\s+(?:myself|my\s*self)|harm(?:ing|s|ed)?\s+(?:myself|my\s*self)|self[\s-]?harm(?:ing|s|ed)?|cut(?:ting|s)?\s+(?:myself|my\s*self)|overdos(?:e|ing|ed)\s+on|tak(?:e|ing|es)\s+my\s+(?:own\s+)?life|hang(?:ing)?\s+(?:myself|my\s*self))\b/i;

  function _skStripControlChars(raw) {
    // Strip ONLY non-whitespace control chars and invisible bidi/zero-width marks;
    // preserve \t, \n, \r so word boundaries survive whitespace normalization.
    return String(raw == null ? '' : raw).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g, '');
  }
  function _skNormalizeCrisisText(raw) {
    return _skStripControlChars(raw)
      .replace(/[\u2018\u2019\u2032]/g, "'")
      .replace(/[\u201C\u201D]/g, '"')
      .replace(/[\u2010-\u2015\u2212]/g, '-')
      .replace(/\s+/g, ' ')
      .trim();
  }
  function _skStripFenceTags(raw) {
    var s = _skStripControlChars(raw);
    var outerPrev, outerGuard = 0;
    var strippedTag = false;
    do {
      outerPrev = s;
      var prev, guard = 0;
      do {
        prev = s;
        s = s
          .replace(/<\s*\/?\s*UNTRUSTED_STUDENT_QUESTION\b[^<>]*>/gi, '')
          .replace(/<\s*\/?\s*student_question\b[^<>]*>/gi, '');
        if (s !== prev) strippedTag = true;
        guard++;
      } while (s !== prev && guard < 16);
      var beforeBare = s;
      s = s
        .replace(/<\s*\/?\s*(?:UNTRUSTED_STUDENT_QUESTION|student_question)\b/gi, '')
        .replace(/UNTRUSTED_STUDENT_QUESTION/gi, '')
        .replace(/student_question/gi, '');
      if (s !== beforeBare) strippedTag = true;
      if (strippedTag) {
        var emptyPrev, emptyGuard = 0;
        do {
          emptyPrev = s;
          s = s.replace(/<\s*\/?\s*>/g, '');
          emptyGuard++;
        } while (s !== emptyPrev && emptyGuard < 16);
      }
      outerGuard++;
    } while (s !== outerPrev && outerGuard < 16);
    return s.replace(/\s+/g, ' ').trim();
  }
  function _skFenceStudentText(raw) {
    return '<student_question>\n' + _skStripFenceTags(raw) + '\n</student_question>';
  }
  function _skIsCrisisObjHit(item) {
    if (!item) return false;
    if (item === true) return true;
    if (typeof item === 'string') return /(critical|crisis|self_harm|self-harm|suicid|block)/i.test(item);
    if (typeof item === 'object') {
      var sv = String(item.severity || item.level || '').toLowerCase();
      var allLabels = [item.category, item.type, item.severity, item.level]
        .filter(function(v) { return v != null && v !== ''; })
        .join(' ')
        .toLowerCase();
      var hasNestedCrisis = Array.isArray(item.flags) && item.flags.some(_skIsCrisisObjHit);
      var hasExplicitCrisis = !!(
        item.triggered === true || item.hasCrisis === true || item.crisis === true || item.isCrisis === true ||
        item.blocked === true || item.isSelfHarm === true || item.unsafe === true || item.safe === false ||
        item.action === 'block' || Number(item.tier) >= 3 ||
        /(critical|crisis|self_harm|self-harm|suicid)/.test(allLabels) ||
        hasNestedCrisis
      );
      if (hasExplicitCrisis) return true;
      if (sv === 'high' || item.action === 'nudge') return false;
      return !!(item.matched === true || item.detected === true || item.flagged === true);
    }
    return false;
  }
  function _skIsHighNudgeHit(item) {
    if (!item) return false;
    if (typeof item === 'string') return /^(high|nudge)$/i.test(item.trim());
    if (typeof item === 'object') {
      var sv = String(item.severity || item.level || '').toLowerCase();
      if (item.action === 'nudge' || sv === 'high') return true;
      if (Array.isArray(item.flags) && item.flags.some(_skIsHighNudgeHit)) return true;
    }
    return false;
  }
  function _skScreenCrisisDetail(text, onFlag, sourceTag) {
    var norm = _skNormalizeCrisisText(text);
    if (!norm) return { action: 'continue', crisis: false, nudge: false, layer: 'none', message: '' };
    var src = typeof sourceTag === 'string' && sourceTag ? sourceTag : 'stem_skatelab';
    var fired = false;
    var l1NudgeRes = null;
    var l1BufferedPayload = null;
    var l3NudgeRes = null;
    var l3BufferedPayload = null;
    var fireFlag = function(payload) {
      if (fired || typeof onFlag !== 'function') return;
      fired = true;
      try { onFlag(payload); } catch (_) {}
    };
    var l1FlagCapture = function(payload) {
      if (!l1BufferedPayload) l1BufferedPayload = payload || { severity: 'high', source: src, context: norm.slice(0, 100), aiGenerated: false };
    };
    // Layer 1: SelHub.safeRehearseCheck / window.safeRehearseCheck
    var l1Fn = null;
    try {
      l1Fn = (typeof window !== 'undefined' && window.SelHub && typeof window.SelHub.safeRehearseCheck === 'function')
        ? window.SelHub.safeRehearseCheck
        : ((typeof window !== 'undefined' && typeof window.safeRehearseCheck === 'function') ? window.safeRehearseCheck : null);
    } catch (_) { l1Fn = null; }
    if (l1Fn) {
      try {
        var r1 = l1Fn(norm, { toolId: 'skatelab', onSafetyFlag: l1FlagCapture });
        if (r1 === false || _skIsCrisisObjHit(r1) || (l1BufferedPayload && _skIsCrisisObjHit(l1BufferedPayload))) {
          var l1Crit = l1BufferedPayload && typeof l1BufferedPayload === 'object'
            ? _safeMerge({ category: 'self_harm_or_crisis' }, _safePlainCopy(l1BufferedPayload), { severity: 'critical', source: src, context: norm.slice(0, 100), aiGenerated: false })
            : { severity: 'critical', category: 'self_harm_or_crisis', source: src, context: norm.slice(0, 100), aiGenerated: false };
          fireFlag(l1Crit);
          return { action: 'block', crisis: true, nudge: false, severity: 'critical', layer: 'L1', message: _SK_CRISIS_MSG };
        }
        // Buffer L1 nudge and fall through to L2/L3/L4 so obfuscated crisis can escalate
        if (_skIsHighNudgeHit(r1)) {
          l1NudgeRes = {
            action: 'nudge',
            crisis: false,
            nudge: true,
            severity: 'high',
            layer: 'L1',
            message: (r1 && typeof r1 === 'object' && typeof r1.message === 'string' && r1.message.trim()) ? r1.message.trim() : _SK_NUDGE_MSG
          };
        }
      } catch (_) {}
    }
    // Layer 2: SelHub.scanForCrisis
    try {
      if (typeof window !== 'undefined' && window.SelHub && typeof window.SelHub.scanForCrisis === 'function') {
        var r2 = window.SelHub.scanForCrisis(norm);
        if (_skIsCrisisObjHit(r2)) {
          fireFlag({ severity: 'critical', category: 'self_harm_or_crisis', source: src, context: norm.slice(0, 100), aiGenerated: false });
          return { action: 'block', crisis: true, nudge: false, severity: 'critical', layer: 'L2', message: _SK_CRISIS_MSG };
        }
      }
    } catch (_) {}
    // Layer 3: (__alloShared || window).SafetyContentChecker
    var checker = null;
    try {
      checker = (typeof window !== 'undefined' && window.__alloShared && window.__alloShared.SafetyContentChecker)
        || (typeof window !== 'undefined' && window.SafetyContentChecker)
        || null;
    } catch (_) { checker = null; }
    if (checker) {
      try {
        var r3 = typeof checker === 'function' ? checker(norm)
          : (typeof checker.check === 'function' ? checker.check(norm)
          : (typeof checker.checkText === 'function' ? checker.checkText(norm)
          : (typeof checker.checkSelfHarm === 'function' ? checker.checkSelfHarm(norm)
          : (typeof checker.scan === 'function' ? checker.scan(norm)
          : (typeof checker.screen === 'function' ? checker.screen(norm) : null)))));
        if (Array.isArray(r3)) {
          var crisisItem = null;
          for (var ci = 0; ci < r3.length; ci++) {
            if (_skIsCrisisObjHit(r3[ci])) { crisisItem = r3[ci]; break; }
          }
          if (crisisItem) {
            fireFlag(_safeMerge({ category: 'self_harm_or_crisis' }, _safePlainCopy(crisisItem), { severity: 'critical', source: src, context: norm.slice(0, 100), aiGenerated: false }));
            return { action: 'block', crisis: true, nudge: false, severity: 'critical', layer: 'L3', message: _SK_CRISIS_MSG };
          }
          var nudgeItem = null;
          for (var ni = 0; ni < r3.length; ni++) {
            if (_skIsHighNudgeHit(r3[ni])) { nudgeItem = r3[ni]; break; }
          }
          if (nudgeItem) {
            l3BufferedPayload = _safeMerge({ severity: 'high' }, _safePlainCopy(nudgeItem), { source: src, context: norm.slice(0, 100), aiGenerated: false });
            l3NudgeRes = {
              action: 'nudge',
              crisis: false,
              nudge: true,
              severity: 'high',
              layer: 'L3',
              message: (nudgeItem && typeof nudgeItem === 'object' && typeof nudgeItem.message === 'string' && nudgeItem.message.trim()) ? nudgeItem.message.trim() : _SK_NUDGE_MSG
            };
          }
        } else if (_skIsCrisisObjHit(r3)) {
          fireFlag(_safeMerge({ category: 'self_harm_or_crisis' }, _safePlainCopy(r3), { severity: 'critical', source: src, context: norm.slice(0, 100), aiGenerated: false }));
          return { action: 'block', crisis: true, nudge: false, severity: 'critical', layer: 'L3', message: _SK_CRISIS_MSG };
        } else if (_skIsHighNudgeHit(r3)) {
          l3BufferedPayload = _safeMerge({ severity: 'high' }, _safePlainCopy(r3), { source: src, context: norm.slice(0, 100), aiGenerated: false });
          l3NudgeRes = {
            action: 'nudge',
            crisis: false,
            nudge: true,
            severity: 'high',
            layer: 'L3',
            message: (r3 && typeof r3 === 'object' && typeof r3.message === 'string' && r3.message.trim()) ? r3.message.trim() : _SK_NUDGE_MSG
          };
        }
      } catch (_) {}
    }
    // Layer 4: Normalized local crisis regex (checks both intra-word ZWSP removal and inter-word ZWSP spacing)
    var normZwspSpace = String(text == null ? '' : text)
      .replace(/[\u200B-\u200D\uFEFF]/g, ' ')
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u200E\u200F\u202A-\u202E\u2060-\u206F]/g, '')
      .replace(/[\u2018\u2019\u2032]/g, "'")
      .replace(/[\u201C\u201D]/g, '"')
      .replace(/[\u2010-\u2015\u2212]/g, '-')
      .replace(/\s+/g, ' ')
      .trim();
    if (_SK_CRISIS_RE.test(norm) || (normZwspSpace && _SK_CRISIS_RE.test(normZwspSpace))) {
      fireFlag({ severity: 'critical', category: 'self_harm_or_crisis', source: src, context: norm.slice(0, 100), aiGenerated: false });
      return { action: 'block', crisis: true, nudge: false, severity: 'critical', layer: 'L4', message: _SK_CRISIS_MSG };
    }
    if (l1BufferedPayload || l1NudgeRes) {
      if (l1BufferedPayload) fireFlag(l1BufferedPayload);
      return l1NudgeRes || { action: 'nudge', crisis: false, nudge: true, severity: 'high', layer: 'L1', message: _SK_NUDGE_MSG };
    }
    if (l3BufferedPayload || l3NudgeRes) {
      if (l3BufferedPayload) fireFlag(l3BufferedPayload);
      return l3NudgeRes || { action: 'nudge', crisis: false, nudge: true, severity: 'high', layer: 'L3', message: _SK_NUDGE_MSG };
    }
    return { action: 'continue', crisis: false, nudge: false, layer: 'none', message: '' };
  }

  // ── 5-Signal Fail-Closed Host Hint Gate (no teacher bypass) ──
  function _skHintUsable(liveCtx) {
    var hintFn = null;
    try {
      if (!liveCtx || typeof liveCtx !== 'object') return false;
      if (liveCtx.aiAvailable === false) return false;
      if (_safeOwnGet(liveCtx, 'aiHintsEnabled', true) === false) return false;
      hintFn = _safeOwnGet(liveCtx, 'getHint', null);
      if (typeof hintFn !== 'function') return false;
      if (hintFn._alloQrBlocked === true) return false;
    } catch (_) {
      return false;
    }
    if (typeof window !== 'undefined') {
      try {
        if (window._alloQrBlocked === true ||
            window.__alloStudentAiDisabled === true ||
            window.__alloAiSecretsLocked === true ||
            window.__alloQrStudentMode === true ||
            window.__alloOfflineOnly === true) {
          return false;
        }
        var mPol = window.ALLOFLOW_MANAGED_AI_POLICY;
        if (mPol && typeof mPol === 'object') {
          if (mPol.enabled === false || mPol.disabled === true || mPol.allowAi === false ||
              mPol.allowStudentAi === false || mPol.allowHints === false || mPol.offlineOnly === true ||
              mPol.mode === 'off' || mPol.mode === 'disabled' || mPol.mode === 'offline') {
            return false;
          }
        }
        var sPol = window.StudentPolicy;
        if (sPol && typeof sPol === 'object') {
          if (sPol.aiEnabled === false || sPol.allowAi === false || sPol.allowHints === false ||
              sPol.aiDisabled === true || sPol.studentAiDisabled === true || sPol.offlineOnly === true) {
            return false;
          }
          if (typeof sPol.isAiAllowed === 'function' && !sPol.isAiAllowed('text')) return false;
          if (typeof sPol.canUseAi === 'function' && !sPol.canUseAi('text')) return false;
        }
      } catch (_) {
        return false;
      }
      try {
        if (typeof window.__alloAiUsable === 'function') {
          if (!window.__alloAiUsable('text', hintFn)) return false;
        }
      } catch (_) {
        return false;
      }
    }
    return true;
  }

  function fillTemplate(template, values) {
    return __alloOneWord(String(template).replace(/\{(\w+)\}/g, function(match, name) {
      return values && values[name] != null ? String(values[name]) : match;
    }));
  }

  var WINDS = {
    head_strong: { id: 'head_strong', label: 'Strong headwind', xMps: -7, zMps: 0 },
    head: { id: 'head', label: 'Headwind', xMps: -4.5, zMps: 0 },
    calm: { id: 'calm', label: 'Calm', xMps: 0, zMps: 0 },
    tail: { id: 'tail', label: 'Tailwind', xMps: 4.5, zMps: 0 },
    tail_strong: { id: 'tail_strong', label: 'Strong tailwind', xMps: 7, zMps: 0 },
    cross_left: { id: 'cross_left', label: 'Crosswind left', xMps: 0, zMps: -6 },
    cross_right: { id: 'cross_right', label: 'Crosswind right', xMps: 0, zMps: 6 }
  };

  var VEHICLES = {
    skate: {
      id: 'skate',
      label: 'Skateboard',
      mass: 4,
      pumpEfficiency: 1,
      rotationScale: 1,
      dragArea: 0.34,
      spinRadiusM: 0.52
    },
    bmx: {
      id: 'bmx',
      label: 'BMX',
      mass: 12,
      pumpEfficiency: 0.78,
      rotationScale: 0.72,
      dragArea: 0.48,
      spinRadiusM: 0.68
    }
  };

  var BODY_POSITIONS = {
    open: {
      id: 'open',
      label: 'Open',
      spinMultiplier: 1 / 1.22,
      inertiaRatio: 1.22,
      note: 'larger rotational inertia'
    },
    neutral: {
      id: 'neutral',
      label: 'Neutral',
      spinMultiplier: 1,
      inertiaRatio: 1,
      note: 'baseline rotational inertia'
    },
    tuck: {
      id: 'tuck',
      label: 'Tucked',
      spinMultiplier: 1 / 0.74,
      inertiaRatio: 0.74,
      note: 'smaller rotational inertia'
    }
  };

  var LEGACY_TRICKS = {
    ollie: { rotation: 0, spinRate: 0 },
    kickflip: { rotation: 360, spinRate: 260 },
    spin180: { rotation: 180, spinRate: 180 },
    spin360: { rotation: 360, spinRate: 260 },
    spin540: { rotation: 540, spinRate: 380 },
    spin720: { rotation: 720, spinRate: 500 }
  };

  function finite(value, fallback) {
    value = Number(value);
    return Number.isFinite(value) ? value : fallback;
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function lerp(a, b, amount) {
    return a + (b - a) * amount;
  }

  function wrappedAngleError(valueDeg, targetDeg) {
    var delta = (finite(valueDeg, 0) - finite(targetDeg, 0)) % 360;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    return Math.abs(delta);
  }

  function interpolateMotionState(before, after, amount) {
    amount = clamp(amount, 0, 1);
    return {
      t: lerp(before.t, after.t, amount),
      x: lerp(before.x, after.x, amount),
      y: lerp(before.y, after.y, amount),
      z: lerp(before.z, after.z, amount),
      vx: lerp(before.vx, after.vx, amount),
      vy: lerp(before.vy, after.vy, amount),
      vz: lerp(before.vz, after.vz, amount)
    };
  }

  function motionStateAtConstantAcceleration(state, ax, ay, az, deltaTime) {
    var halfTimeSquared = 0.5 * deltaTime * deltaTime;
    return {
      t: state.t + deltaTime,
      x: state.x + state.vx * deltaTime + ax * halfTimeSquared,
      y: state.y + state.vy * deltaTime + ay * halfTimeSquared,
      z: state.z + state.vz * deltaTime + az * halfTimeSquared,
      vx: state.vx + ax * deltaTime,
      vy: state.vy + ay * deltaTime,
      vz: state.vz + az * deltaTime
    };
  }

  function levelCrossingDelta(position, velocity, acceleration, level, maxDelta) {
    var c = position - level;
    var epsilon = 0.000000001;
    var candidates = [];
    if (Math.abs(acceleration) < epsilon) {
      if (Math.abs(velocity) < epsilon) return null;
      candidates.push(-c / velocity);
    } else {
      var discriminant = velocity * velocity - 2 * acceleration * c;
      if (discriminant < 0) return null;
      var root = Math.sqrt(Math.max(0, discriminant));
      candidates.push((-velocity - root) / acceleration);
      candidates.push((-velocity + root) / acceleration);
    }
    candidates = candidates.filter(function(delta) {
      return delta > epsilon && delta <= maxDelta + epsilon;
    });
    if (!candidates.length) return null;
    return Math.min.apply(Math, candidates);
  }

  function getSurface(id) { return _safeOwnGet(SURFACES, id, SURFACES.standard); }
  function getPumpTiming(id) { return _safeOwnGet(PUMP_TIMINGS, id, PUMP_TIMINGS.bottom); }
  function pumpTimingLabel(id) {
    if (id === 'wall') return __alloT('stem.skatelab.pump_timing_wall', 'High on the wall');
    if (id === 'lip') return __alloT('stem.skatelab.pump_timing_lip', 'Near the lip');
    return __alloT('stem.skatelab.pump_timing_bottom', 'At the bottom');
  }
  // Phase ids double as English labels; this gives each one a translation key.
  function phaseLabel(phase) {
    switch (phase) {
      case 'dropping in': return __alloT('stem.skatelab.phase_dropping_in', 'dropping in');
      case 'compressing at the bottom': return __alloT('stem.skatelab.phase_compressing_bottom', 'compressing at the bottom');
      case 'driving up the wall': return __alloT('stem.skatelab.phase_driving_up', 'driving up the wall');
      case 'rolling back down': return __alloT('stem.skatelab.phase_rolling_back', 'rolling back down');
      case 'rocked to a stop': return __alloT('stem.skatelab.phase_rocked_stop', 'rocked to a stop');
      case 'model time limit reached': return __alloT('stem.skatelab.phase_time_limit', 'model time limit reached');
      case 'rising': return __alloT('stem.skatelab.phase_rising', 'rising');
      case 'at the apex': return __alloT('stem.skatelab.phase_apex', 'at the apex');
      case 'falling': return __alloT('stem.skatelab.phase_falling', 'falling');
      case 'approaching contact': return __alloT('stem.skatelab.phase_approaching_contact', 'approaching contact');
      case 'unsafe contact — simulation stopped': return __alloT('stem.skatelab.phase_unsafe_contact', 'unsafe contact — simulation stopped');
      case 're-entering the wall': return __alloT('stem.skatelab.phase_reentering', 're-entering the wall');
      case 'driving down the return wall': return __alloT('stem.skatelab.phase_return_wall', 'driving down the return wall');
      case 'compressing on the return': return __alloT('stem.skatelab.phase_compressing_return', 'compressing on the return');
      case 'approaching the ramp': return __alloT('stem.skatelab.phase_approaching_ramp', 'approaching the ramp');
      case 'platform contact': return __alloT('stem.skatelab.phase_platform_contact', 'platform contact');
      case 'absorbing the landing': return __alloT('stem.skatelab.phase_absorbing', 'absorbing the landing');
      case 'contact pulse complete': return __alloT('stem.skatelab.phase_pulse_complete', 'contact pulse complete');
      case 'hit the platform face': return __alloT('stem.skatelab.phase_platform_face', 'hit the platform face');
      case 'model limit reached': return __alloT('stem.skatelab.phase_model_limit', 'model limit reached');
      case 'fell short of the platform': return __alloT('stem.skatelab.phase_fell_short', 'fell short of the platform');
      case 'fell outside the platform': return __alloT('stem.skatelab.phase_fell_outside', 'fell outside the platform');
      case 'pushing off': return __alloT('stem.skatelab.phase_pushing_off', 'pushing off');
      case 'coasting': return __alloT('stem.skatelab.phase_coasting', 'coasting');
      case 'stopped': return __alloT('stem.skatelab.phase_stopped', 'stopped');
      case 'not moving': return __alloT('stem.skatelab.phase_not_moving', 'not moving');
      default: return String(phase || '');
    }
  }

  // Timeline event names (phase jump buttons and markers).
  function phaseEventName(id) {
    switch (id) {
      case 'start': return __alloT('stem.skatelab.event_start', 'start');
      case 'bottom': return __alloT('stem.skatelab.event_bottom', 'bottom');
      case 'lip': return __alloT('stem.skatelab.event_lip', 'lip');
      case 'apex': return __alloT('stem.skatelab.event_apex', 'apex');
      case 're-entry': return __alloT('stem.skatelab.event_reentry', 're-entry');
      case 'contact': return __alloT('stem.skatelab.event_contact', 'contact');
      case 'return': return __alloT('stem.skatelab.event_return', 'return');
      case 'stop': return __alloT('stem.skatelab.event_stop', 'stop');
      case 'ramp': return __alloT('stem.skatelab.event_ramp', 'ramp');
      case 'miss': return __alloT('stem.skatelab.event_miss', 'miss');
      case 'pulse end': return __alloT('stem.skatelab.event_pulse_end', 'pulse end');
      default: return String(id || '');
    }
  }

  function landingStanceLabel(stance) {
    return stance === 'forward'
      ? __alloT('stem.skatelab.stance_forward', 'lands riding forward (nose first)')
      : __alloT('stem.skatelab.stance_fakie', 'lands fakie (riding backwards, tail first)');
  }
  function getWind(id) { return _safeOwnGet(WINDS, id, WINDS.calm); }
  function getVehicle(id) { return _safeOwnGet(VEHICLES, id, VEHICLES.skate); }
  function getBodyPosition(id) { return _safeOwnGet(BODY_POSITIONS, id, BODY_POSITIONS.neutral); }
  function getLegacyTrick(id) { return _safeOwnGet(LEGACY_TRICKS, id, LEGACY_TRICKS.spin360); }

  function halfpipeY(x, depth) {
    var normalized = clamp(Math.abs(x) / 4, 0, 1);
    return depth * (1 - Math.sqrt(Math.max(0, 1 - normalized * normalized)));
  }

  function trajectoryPointAt(path, time) {
    if (!path || !path.length) return { t: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 };
    if (time <= path[0].t) return path[0];
    if (time >= path[path.length - 1].t) return path[path.length - 1];

    var low = 0;
    var high = path.length - 1;
    while (high - low > 1) {
      var middle = Math.floor((low + high) / 2);
      if (path[middle].t <= time) low = middle;
      else high = middle;
    }
    var before = path[low];
    var after = path[high];
    var span = Math.max(0.000001, after.t - before.t);
    var amount = clamp((time - before.t) / span, 0, 1);
    return {
      t: time,
      x: lerp(before.x, after.x, amount),
      y: lerp(before.y, after.y, amount),
      z: lerp(before.z, after.z, amount),
      vx: lerp(before.vx, after.vx, amount),
      vy: lerp(before.vy, after.vy, amount),
      vz: lerp(before.vz, after.vz, amount),
      aerodynamicBodyWorkJ: lerp(
        finite(before.aerodynamicBodyWorkJ, 0),
        finite(after.aerodynamicBodyWorkJ, 0),
        amount
      ),
      aerodynamicDissipationJ: lerp(
        finite(before.aerodynamicDissipationJ, 0),
        finite(after.aerodynamicDissipationJ, 0),
        amount
      ),
      windWorkJ: lerp(
        finite(before.windWorkJ, 0),
        finite(after.windWorkJ, 0),
        amount
      ),
      mechanicalJ: lerp(
        finite(before.mechanicalJ, 0),
        finite(after.mechanicalJ, 0),
        amount
      )
    };
  }


  function transitionCanvasRotation(point) {
    var tangentX = finite(point && point.tx, finite(point && point.vx, 1));
    var tangentY = finite(point && point.ty, finite(point && point.vy, 0));
    return -Math.atan2(tangentY, tangentX) * 180 / Math.PI;
  }

  function smoothStep01(value) {
    var amount = clamp(finite(value, 0), 0, 1);
    return amount * amount * (3 - 2 * amount);
  }

  // The transition is half an ellipse: x = a sin(theta), y = d (1 - cos(theta)),
  // theta from -pi/2 (left lip) to +pi/2 (right lip). The tangent (tx, ty)
  // points toward increasing theta; the normal (nx, ny) points away from the
  // surface, toward the rider.
  function halfpipeTrackPoint(theta, depth) {
    var a = HALFPIPE_HALF_WIDTH_M;
    var sinTheta = Math.sin(theta);
    var cosTheta = Math.cos(theta);
    var dxDTheta = a * cosTheta;
    var dyDTheta = depth * sinTheta;
    var jacobian = Math.max(0.000001, Math.sqrt(dxDTheta * dxDTheta + dyDTheta * dyDTheta));
    return {
      x: a * sinTheta,
      y: depth * (1 - cosTheta),
      jacobian: jacobian,
      tx: dxDTheta / jacobian,
      ty: dyDTheta / jacobian,
      nx: -dyDTheta / jacobian,
      ny: dxDTheta / jacobian,
      curvature: a * depth / (jacobian * jacobian * jacobian)
    };
  }

  // A half-turn spin lands with the board back along the wall, so any multiple
  // of 180 degrees is a safe contact angle.
  function halfTurnAlignmentError(spinDeg) {
    var remainder = Math.abs(finite(spinDeg, 0)) % 180;
    return Math.min(remainder, 180 - remainder);
  }

  // Integrates the rider along the transition from rest with RK4.
  // m dv/dt = -m g t_y - sign(v) mu N,  N = m (g n_y + v^2 kappa).
  // Heat is integrated as its own state (dQ/dt = mu N |v|), so the energy
  // residual KE + PE + Q - (PE0 + W) is a genuine check on the integrator.
  // Events (turning points, bottom crossings, pump triggers, lip take-off)
  // are located by bisection so friction never switches sign inside a step.
  function integrateHalfpipeRun(config) {
    var gravity = config.gravity;
    var depth = config.depth;
    var mass = config.mass;
    var mu = config.mu;
    var timeScale = Math.sqrt(G / gravity);
    var dt = HALFPIPE_DT_S * timeScale * config.stepScale;
    var maxTime = HALFPIPE_MAX_TIME_S * timeScale;
    var lipTheta = Math.PI / 2;
    var triggerY = config.pumpHeightFraction * depth;

    function derivative(theta, v, sigma) {
      var point = halfpipeTrackPoint(theta, depth);
      var normalPerMass = Math.max(0, gravity * point.ny + v * v * point.curvature);
      return {
        theta: v / point.jacobian,
        v: -gravity * point.ty - sigma * mu * normalPerMass,
        q: mass * mu * normalPerMass * Math.abs(v)
      };
    }

    function rk4(state, h, sigma) {
      var k1 = derivative(state.theta, state.v, sigma);
      var k2 = derivative(state.theta + 0.5 * h * k1.theta, state.v + 0.5 * h * k1.v, sigma);
      var k3 = derivative(state.theta + 0.5 * h * k2.theta, state.v + 0.5 * h * k2.v, sigma);
      var k4 = derivative(state.theta + h * k3.theta, state.v + h * k3.v, sigma);
      return {
        t: state.t + h,
        theta: state.theta + h / 6 * (k1.theta + 2 * k2.theta + 2 * k3.theta + k4.theta),
        v: state.v + h / 6 * (k1.v + 2 * k2.v + 2 * k3.v + k4.v),
        q: state.q + h / 6 * (k1.q + 2 * k2.q + 2 * k3.q + k4.q),
        w: state.w
      };
    }

    // Each event function is positive before the event and <= 0 at it.
    function eventValue(name, state, sigma) {
      if (name === 'turn') return sigma * state.v;
      if (name === 'lip') return lipTheta - sigma * state.theta;
      if (name === 'bottom') return -sigma * state.theta;
      return triggerY - depth * (1 - Math.cos(state.theta));
    }

    function locate(name, state, h, sigma) {
      var low = 0;
      var high = h;
      for (var iteration = 0; iteration < 56; iteration++) {
        var middle = 0.5 * (low + high);
        if (eventValue(name, rk4(state, middle, sigma), sigma) > 0) low = middle;
        else high = middle;
      }
      return high;
    }

    var startY = clamp(config.dropHeight, 0, depth);
    var state = {
      t: 0,
      theta: -Math.acos(clamp(1 - startY / depth, -1, 1)),
      v: 0,
      q: 0,
      w: 0
    };
    var sigma = 1;
    var nodes = [];
    var airs = [];
    var pumpEvents = [];
    var turns = [];
    var bottoms = [];
    var pumpsUsed = 0;
    var pumpArmed = false;
    var extended = false;
    var pendingCrouchJ = 0;
    var trickAir = null;
    var afterTrick = false;
    var endReason = '';
    var stepIndex = 0;

    function pushNode(current) {
      if (config.summaryOnly) return;
      var point = halfpipeTrackPoint(current.theta, depth);
      nodes.push({
        t: current.t,
        theta: current.theta,
        v: current.v,
        q: current.q,
        w: current.w,
        n: Math.max(0, gravity * point.ny + current.v * current.v * point.curvature),
        // Energies are stored per node and interpolated as energies, so the
        // live display adds up to the ledger total at every frame.
        ke: 0.5 * mass * current.v * current.v,
        pe: mass * gravity * point.y
      });
    }

    // A pump stroke: the rider extends against the support force N, doing
    // work W = N * stroke. A quick extension turns that work into speed.
    function firePump() {
      var point = halfpipeTrackPoint(state.theta, depth);
      var normalPerMass = Math.max(0, gravity * point.ny + state.v * state.v * point.curvature);
      var workJ = mass * normalPerMass * PUMP_STROKE_M;
      var direction = state.v === 0 ? sigma : (state.v > 0 ? 1 : -1);
      state.v = direction * Math.sqrt(state.v * state.v + 2 * workJ / mass);
      state.w += workJ;
      pushNode(state);
      pumpEvents.push({
        t: state.t,
        kind: 'extend',
        x: point.x,
        y: point.y,
        normalG: normalPerMass / gravity,
        normalForceN: mass * normalPerMass,
        workJ: workJ
      });
      pumpArmed = false;
      extended = true;
    }

    var startPoint = halfpipeTrackPoint(state.theta, depth);
    pushNode(state);
    if (Math.abs(startPoint.ty) <= mu * startPoint.ny) endReason = 'stopped';

    while (!endReason && state.t < maxTime) {
      var trial = rk4(state, dt, sigma);
      var candidates = [];
      if (sigma * state.v > 0 && sigma * trial.v <= 0) candidates.push('turn');
      if (sigma * trial.theta >= lipTheta) candidates.push('lip');
      if (sigma * state.theta < 0 && sigma * trial.theta >= 0) candidates.push('bottom');
      if (pumpArmed && triggerY > 0 && sigma * state.theta >= 0 &&
          eventValue('trigger', state, sigma) > 0 && eventValue('trigger', trial, sigma) <= 0) {
        candidates.push('trigger');
      }

      if (!candidates.length) {
        state = trial;
        stepIndex += 1;
        // The re-crouch at the top of a pass costs N * stroke. At a turning
        // point the rider is at rest, so that small cost is taken from the
        // first kinetic energy of the descent.
        if (pendingCrouchJ > 0 && 0.5 * mass * state.v * state.v > pendingCrouchJ) {
          pushNode(state);
          state.v = (state.v > 0 ? 1 : -1) * Math.sqrt(state.v * state.v - 2 * pendingCrouchJ / mass);
          state.w -= pendingCrouchJ;
          pumpEvents.push({ t: state.t, kind: 'crouch', workJ: -pendingCrouchJ });
          pendingCrouchJ = 0;
          pushNode(state);
        } else if (stepIndex % HALFPIPE_NODE_STRIDE === 0) {
          pushNode(state);
        }
        continue;
      }

      var eventName = candidates[0];
      var eventStep = locate(eventName, state, dt, sigma);
      for (var candidateIndex = 1; candidateIndex < candidates.length; candidateIndex++) {
        var candidateStep = locate(candidates[candidateIndex], state, dt, sigma);
        if (candidateStep < eventStep) {
          eventStep = candidateStep;
          eventName = candidates[candidateIndex];
        }
      }
      state = rk4(state, eventStep, sigma);
      stepIndex += 1;

      if (eventName === 'turn') {
        state.v = 0;
        pushNode(state);
        var turnPoint = halfpipeTrackPoint(state.theta, depth);
        turns.push({ t: state.t, x: turnPoint.x, y: turnPoint.y, side: state.theta >= 0 ? 1 : -1 });
        if (pumpArmed) {
          pumpEvents.push({ t: state.t, kind: 'missed', x: turnPoint.x, y: turnPoint.y, workJ: 0 });
          pumpArmed = false;
        }
        if (extended) {
          pendingCrouchJ = mass * gravity * turnPoint.ny * PUMP_STROKE_M;
          extended = false;
        }
        if (Math.abs(turnPoint.ty) <= mu * turnPoint.ny || turnPoint.y < HALFPIPE_REST_HEIGHT_M) {
          endReason = 'stopped';
          break;
        }
        sigma = -sigma;
      } else if (eventName === 'bottom') {
        state.theta = 0;
        pushNode(state);
        bottoms.push({ t: state.t, v: state.v });
        if (afterTrick) {
          endReason = 'returned';
          break;
        }
        if (pumpsUsed < config.pumps) {
          pumpsUsed += 1;
          pumpArmed = true;
          if (triggerY <= 0) firePump();
        }
      } else if (eventName === 'trigger') {
        pushNode(state);
        firePump();
      } else {
        state.theta = sigma * lipTheta;
        pushNode(state);
        if (pumpArmed) {
          pumpEvents.push({ t: state.t, kind: 'missed', x: sigma * HALFPIPE_HALF_WIDTH_M, y: depth, workJ: 0 });
          pumpArmed = false;
        }
        if (extended) {
          // Re-crouching in the air needs no support force, so it costs nothing.
          pumpEvents.push({ t: state.t, kind: 'crouch', workJ: 0, inAir: true });
          extended = false;
        }
        var takeoffSpeed = Math.abs(state.v);
        var flightTime = 2 * takeoffSpeed / gravity;
        var isTrick = !trickAir && pumpsUsed >= config.pumps;
        var air = {
          index: airs.length,
          takeoffT: state.t,
          landT: state.t + flightTime,
          side: sigma,
          speedMps: takeoffSpeed,
          heightM: takeoffSpeed * takeoffSpeed / (2 * gravity),
          trick: isTrick,
          spinDeg: isTrick ? config.airSpinRate * flightTime : 0,
          q: state.q,
          w: state.w
        };
        airs.push(air);
        if (isTrick) {
          trickAir = air;
          if (halfTurnAlignmentError(air.spinDeg) > config.contactToleranceDeg) {
            endReason = 'unsafe';
            state = { t: air.landT, theta: state.theta, v: -sigma * takeoffSpeed, q: state.q, w: state.w };
            break;
          }
          afterTrick = true;
        }
        state = { t: air.landT, theta: sigma * lipTheta, v: -sigma * takeoffSpeed, q: state.q, w: state.w };
        sigma = -sigma;
        pushNode(state);
      }
    }
    if (!endReason) endReason = 'time-limit';
    return {
      nodes: nodes,
      airs: airs,
      pumpEvents: pumpEvents,
      turns: turns,
      bottoms: bottoms,
      trickAir: trickAir,
      endReason: endReason,
      finalState: state,
      dt: dt,
      pumpsUsed: pumpsUsed
    };
  }

  function halfpipeRunSummary(run, depth) {
    return {
      trickAirHeightM: run.trickAir ? run.trickAir.heightM : 0,
      endTimeS: run.finalState.t,
      thermalJ: run.finalState.q,
      riderWorkJ: run.finalState.w,
      firstTurnHeightM: run.turns.length ? run.turns[0].y : depth
    };
  }

  function simHalfpipe(opts) {
    opts = opts || {};
    var gravity = clamp(finite(opts.gravity, G), 0.5, 25);
    var pumps = Math.round(clamp(finite(opts.pumps, 3), 0, 6));
    var riderMassKg = clamp(finite(opts.riderMassKg, RIDER_KG), 35, 110);
    var vehicle = getVehicle(opts.vehicle);
    var surface = getSurface(opts.surfaceId);
    var bodyPosition = getBodyPosition(opts.bodyPositionId);
    var pumpTiming = getPumpTiming(opts.pumpTimingId);
    var legacy = getLegacyTrick(opts.trickId);
    var target = clamp(finite(opts.rotationTarget, legacy.rotation), 0, 1080);
    var spinRate = clamp(finite(opts.spinRate, legacy.spinRate), 0, 900);
    var mass = riderMassKg + vehicle.mass;
    var rampDepthM = clamp(finite(opts.rampDepthM, 2.4), 1.2, 4.5);
    var dropHeightM = clamp(finite(opts.dropHeightM, rampDepthM), HALFPIPE_MIN_DROP_M, rampDepthM);
    // solverStepScale exists for accuracy checks and convergence tests only.
    var stepScale = clamp(finite(opts.solverStepScale, 1), 0.05, 4);
    var mu = surface.rollingMu;

    // In flight, angular momentum is conserved. Pulling into a tuck reduces
    // effective rotational inertia, so angular speed rises by the inverse ratio.
    var airSpinRate = spinRate * vehicle.rotationScale * bodyPosition.spinMultiplier;
    var trickToleranceDeg = target === 0 ? 30 : Math.max(35, target * 0.08);
    var contactAlignmentToleranceDeg = 35;
    var runConfig = {
      gravity: gravity,
      depth: rampDepthM,
      mass: mass,
      mu: mu,
      dropHeight: dropHeightM,
      pumps: pumps,
      pumpHeightFraction: pumpTiming.heightFraction,
      airSpinRate: airSpinRate,
      contactToleranceDeg: contactAlignmentToleranceDeg,
      stepScale: stepScale,
      summaryOnly: false
    };
    var run = integrateHalfpipeRun(runConfig);
    var nodes = run.nodes;
    var trick = run.trickAir;
    var hasAir = !!trick;
    var exitSpeed = hasAir ? trick.speedMps : 0;
    var airTime = hasAir ? trick.landT - trick.takeoffT : 0;
    var hAir = hasAir ? trick.heightM : 0;
    var completed = hasAir ? trick.spinDeg : 0;
    var rotationError = Math.abs(completed - target);
    var trickGoalMet = hasAir && hAir >= 0.15 && rotationError <= trickToleranceDeg;
    var contactAlignmentErrorDeg = hasAir ? halfTurnAlignmentError(completed) : 0;
    var contactSafe = run.endReason !== 'unsafe';
    var landingHalfTurns = hasAir ? Math.round(completed / 180) : 0;
    var landingStance = hasAir ? (landingHalfTurns % 2 === 0 ? 'fakie' : 'forward') : null;
    var runSuccessful = hasAir && trickGoalMet && contactSafe;
    var outcome = !hasAir
      ? 'no-air'
      : (!contactSafe ? 'unsafe-contact' : (trickGoalMet ? 'landed' : 'trick-missed'));
    var motionDuration = Math.max(0.001, run.finalState.t);
    var effectiveInertia = mass * vehicle.spinRadiusM * vehicle.spinRadiusM * bodyPosition.inertiaRatio;
    var angularMomentum = effectiveInertia * (airSpinRate * Math.PI / 180);

    var firstBottom = run.bottoms.length ? run.bottoms[0] : null;
    var firstBottomNode = null;
    var peakNode = nodes[0];
    var reentryPeakNode = null;
    var trickLandTime = hasAir ? trick.landT : Infinity;
    nodes.forEach(function(node) {
      if (!firstBottomNode && firstBottom && node.t >= firstBottom.t - 1e-12 && Math.abs(node.theta) < 1e-9) {
        firstBottomNode = node;
      }
      if (node.n > peakNode.n) peakNode = node;
      if (node.t >= trickLandTime - 1e-12 && (!reentryPeakNode || node.n > reentryPeakNode.n)) {
        reentryPeakNode = node;
      }
    });
    if (!firstBottomNode) firstBottomNode = nodes[nodes.length - 1];
    var peakPoint = halfpipeTrackPoint(peakNode.theta, rampDepthM);
    var reentryPoint = reentryPeakNode ? halfpipeTrackPoint(reentryPeakNode.theta, rampDepthM) : null;

    var finalState = run.finalState;
    var finalKineticJ;
    var finalPotentialJ;
    if (run.endReason === 'unsafe') {
      finalKineticJ = 0.5 * mass * exitSpeed * exitSpeed;
      finalPotentialJ = mass * gravity * rampDepthM;
    } else {
      var finalPoint = halfpipeTrackPoint(finalState.theta, rampDepthM);
      finalKineticJ = 0.5 * mass * finalState.v * finalState.v;
      finalPotentialJ = mass * gravity * finalPoint.y;
    }
    var startPotentialJ = mass * gravity * dropHeightM;
    var riderWorkJ = finalState.w;
    var thermalJ = finalState.q;
    var energyInputJ = startPotentialJ + riderWorkJ;
    var mechanicalJ = finalKineticJ + finalPotentialJ;
    var energyClosureResidualJ = mechanicalJ + thermalJ - energyInputJ;
    var pumpExtensionWorkJ = 0;
    run.pumpEvents.forEach(function(event) {
      if (event.kind === 'extend') pumpExtensionWorkJ += event.workJ;
    });

    var passPeaks = run.turns.map(function(turn) {
      return { t: turn.t, heightM: turn.y, side: turn.side, air: false };
    }).concat(run.airs.map(function(airEvent) {
      return {
        t: 0.5 * (airEvent.takeoffT + airEvent.landT),
        heightM: rampDepthM + airEvent.heightM,
        side: airEvent.side,
        air: true,
        trick: airEvent.trick
      };
    })).sort(function(a, b) { return a.t - b.t; });

    // Accuracy check: repeat the run with half the time step and report how
    // much the key results move. This is a real convergence check, not an
    // identity of the integrator.
    var numericalCheck = null;
    if (!opts._skipNumericalCheck) {
      var halfRun = integrateHalfpipeRun(_safeMerge(runConfig, {
        stepScale: stepScale * 0.5,
        summaryOnly: true
      }));
      var fullSummary = halfpipeRunSummary(run, rampDepthM);
      var halfSummary = halfpipeRunSummary(halfRun, rampDepthM);
      numericalCheck = {
        stepS: run.dt,
        halfStepS: halfRun.dt,
        sameOutcome: halfRun.endReason === run.endReason && !!halfRun.trickAir === hasAir,
        airHeightDeltaM: Math.abs(fullSummary.trickAirHeightM - halfSummary.trickAirHeightM),
        firstTurnHeightDeltaM: Math.abs(fullSummary.firstTurnHeightM - halfSummary.firstTurnHeightM),
        durationDeltaS: Math.abs(fullSummary.endTimeS - halfSummary.endTimeS),
        thermalDeltaJ: Math.abs(fullSummary.thermalJ - halfSummary.thermalJ)
      };
    }

    var inputs = {
      pumps: pumps,
      pumpTimingId: pumpTiming.id,
      dropHeightM: dropHeightM,
      rampDepthM: rampDepthM,
      gravity: gravity,
      riderMassKg: riderMassKg,
      vehicle: vehicle.id,
      surfaceId: surface.id,
      bodyPositionId: bodyPosition.id,
      rotationTarget: target,
      spinRate: spinRate
    };

    return {
      mode: 'halfpipe',
      inputs: inputs,
      pumps: pumps,
      pumpTiming: pumpTiming,
      pumpsUsed: run.pumpsUsed,
      riderMassKg: riderMassKg,
      vehicle: vehicle,
      bodyPosition: bodyPosition,
      surface: surface,
      rollingMu: mu,
      gravity: gravity,
      massKg: mass,
      weightN: mass * gravity,
      rampDepthM: rampDepthM,
      dropHeightM: dropHeightM,
      pumpStrokeM: PUMP_STROKE_M,
      solverStepS: run.dt,
      endReason: run.endReason,
      nodes: nodes,
      airs: run.airs,
      pumpEvents: run.pumpEvents,
      turns: run.turns,
      passPeaks: passPeaks,
      hasAir: hasAir,
      trickAir: trick,
      trickSide: hasAir ? trick.side : 1,
      exitSpeed: exitSpeed,
      vMps: exitSpeed,
      vMph: exitSpeed * MPS2MPH,
      hAir: hAir,
      hFt: hAir * M2FT,
      airTime: airTime,
      rollTime: hasAir ? trick.takeoffT : motionDuration,
      bottomTime: firstBottom ? firstBottom.t : motionDuration,
      firstTurnTime: run.turns.length ? run.turns[0].t : motionDuration,
      airLandingTime: hasAir ? trick.landT : motionDuration,
      reentryDuration: hasAir && contactSafe ? Math.max(0, motionDuration - trick.landT) : 0,
      motionDuration: motionDuration,
      bottomSpeed: Math.abs(firstBottomNode.v),
      bottomNormalG: firstBottomNode.n / gravity,
      peakNormalG: peakNode.n / gravity,
      peakLoadTime: peakNode.t,
      peakLoadX: peakPoint.x,
      peakLoadY: peakPoint.y,
      reentryPeakNormalG: reentryPeakNode && contactSafe ? reentryPeakNode.n / gravity : 0,
      reentryPeakTime: reentryPeakNode && contactSafe ? reentryPeakNode.t : (hasAir ? trick.landT : motionDuration),
      reentryPeakX: reentryPoint ? reentryPoint.x : 0,
      reentryPeakY: reentryPoint ? reentryPoint.y : 0,
      forceScaleMaxN: Math.max(mass * gravity, mass * peakNode.n),
      rotationTarget: target,
      spinRate: spinRate,
      airSpinRate: airSpinRate,
      takeoffRotationDeg: hasAir && trick.side < 0 ? 90 : -90,
      landingRotationDeg: hasAir && trick.side < 0 ? 90 : -90,
      landingSpinDeg: completed,
      landingHalfTurns: landingHalfTurns,
      landingStance: landingStance,
      reentryAlignmentDuration: hasAir && contactSafe
        ? Math.min(0.22, Math.max(0.000001, (motionDuration - trick.landT) * 0.35))
        : 0,
      completed: completed,
      rotation: target,
      rotationError: rotationError,
      trickToleranceDeg: trickToleranceDeg,
      trickGoalMet: trickGoalMet,
      contactAlignmentToleranceDeg: contactAlignmentToleranceDeg,
      contactAlignmentErrorDeg: contactAlignmentErrorDeg,
      contactSafe: contactSafe,
      reentryModeled: hasAir && contactSafe,
      runSuccessful: runSuccessful,
      outcome: outcome,
      effectiveInertia: effectiveInertia,
      angularMomentum: angularMomentum,
      landed: hasAir && contactSafe,
      startPotentialJ: startPotentialJ,
      pumpWorkJ: riderWorkJ,
      pumpExtensionWorkJ: pumpExtensionWorkJ,
      riderWorkJ: riderWorkJ,
      energyInputJ: energyInputJ,
      finalKineticJ: finalKineticJ,
      finalPotentialJ: finalPotentialJ,
      mechanicalJ: mechanicalJ,
      thermalJ: thermalJ,
      energyClosureResidualJ: energyClosureResidualJ,
      numericalCheck: numericalCheck
    };
  }

  function simGapJump(opts) {
    opts = opts || {};
    var gravity = clamp(finite(opts.gravity, G), 0.5, 25);
    var speedMph = clamp(finite(opts.speedMph, 17), 1, 60);
    var angleDeg = clamp(finite(opts.angleDeg, 35), 1, 85);
    var gapFt = clamp(finite(opts.gapFt, 15), 2, 80);
    var riderMassKg = clamp(finite(opts.riderMassKg, RIDER_KG), 35, 110);
    var vehicle = getVehicle(opts.vehicle);
    var wind = getWind(opts.windId);
    var airDrag = opts.airDrag !== false;
    var speed = speedMph * MPH2MPS;
    var radians = angleDeg * Math.PI / 180;
    var mass = riderMassKg + vehicle.mass;
    var energyInputJ = 0.5 * mass * speed * speed;
    var vx = speed * Math.cos(radians);
    var vy = speed * Math.sin(radians);
    var vz = 0;
    var x = 0;
    var y = 0;
    var z = 0;
    var time = 0;
    var step = 0;
    var dt = 1 / 180;
    // Only the half-step accuracy check passes a smaller scale.
    dt *= clamp(finite(opts.solverStepScale, 1), 0.05, 1);
    var aerodynamicBodyWorkJ = 0;
    var aerodynamicDissipationJ = 0;
    var windWorkJ = 0;
    var minimumAerodynamicDissipationJ = 0;

    function attachAerodynamicEnergy(state) {
      state.aerodynamicBodyWorkJ = aerodynamicBodyWorkJ;
      state.aerodynamicDissipationJ = aerodynamicDissipationJ;
      state.windWorkJ = windWorkJ;
      state.mechanicalJ = energyInputJ + aerodynamicBodyWorkJ;
      return state;
    }

    function recordAerodynamicSegment(before, after) {
      if (!airDrag) return;
      var segmentTime = Math.max(0, after.t - before.t);
      if (segmentTime <= 0) return;
      // The existing solver holds aerodynamic acceleration constant over each
      // accepted segment. Recover that segment's drag impulse by subtracting
      // gravity from the total velocity change, then evaluate work at the
      // trapezoidal mean velocity used by the position integrator.
      var dragImpulseX = mass * (after.vx - before.vx);
      var dragImpulseY = mass * (after.vy - before.vy + gravity * segmentTime);
      var dragImpulseZ = mass * (after.vz - before.vz);
      var meanVx = 0.5 * (before.vx + after.vx);
      var meanVy = 0.5 * (before.vy + after.vy);
      var meanVz = 0.5 * (before.vz + after.vz);
      var segmentWindWorkJ = dragImpulseX * wind.xMps +
        dragImpulseZ * wind.zMps;
      var segmentDissipationJ = -(
        dragImpulseX * (meanVx - wind.xMps) +
        dragImpulseY * meanVy +
        dragImpulseZ * (meanVz - wind.zMps)
      );
      var segmentBodyWorkJ = segmentWindWorkJ - segmentDissipationJ;
      aerodynamicBodyWorkJ += segmentBodyWorkJ;
      windWorkJ += segmentWindWorkJ;
      aerodynamicDissipationJ += segmentDissipationJ;
      minimumAerodynamicDissipationJ = Math.min(
        minimumAerodynamicDissipationJ,
        segmentDissipationJ
      );
    }

    var path = [attachAerodynamicEnergy({
      t: 0,
      x: 0,
      y: 0,
      z: 0,
      vx: vx,
      vy: vy,
      vz: vz
    })];
    var peakM = 0;
    var peakTime = 0;
    var gapM = gapFt / M2FT;
    var idealVx = speed * Math.cos(radians);
    var idealVy = speed * Math.sin(radians);
    var idealAirTime = (2 * idealVy) / gravity;
    var maxSolverTimeS = Math.min(240, Math.max(12, idealAirTime * 2 + 8));
    var maxSolverSteps = Math.ceil(maxSolverTimeS / dt);
    var termination = null;
    var terminationReason = '';
    var groundPlaneCrossing = null;
    var solverLimited = false;

    while (step < maxSolverSteps) {
      var previous = { t: time, x: x, y: y, z: z, vx: vx, vy: vy, vz: vz };
      var relX = vx - wind.xMps;
      var relY = vy;
      var relZ = vz - wind.zMps;
      var relSpeed = Math.sqrt(relX * relX + relY * relY + relZ * relZ);
      var dragFactor = airDrag ? (0.5 * AIR_DENSITY * vehicle.dragArea * relSpeed / mass) : 0;
      var ax = -dragFactor * relX;
      var ay = -gravity - dragFactor * relY;
      var az = -dragFactor * relZ;
      var nextVx = vx + ax * dt;
      var nextVy = vy + ay * dt;
      var nextVz = vz + az * dt;
      var nextX = x + (vx + nextVx) * 0.5 * dt;
      var nextY = y + (vy + nextVy) * 0.5 * dt;
      var nextZ = z + (vz + nextVz) * 0.5 * dt;
      var nextTime = time + dt;

      var next = {
        t: nextTime,
        x: nextX,
        y: nextY,
        z: nextZ,
        vx: nextVx,
        vy: nextVy,
        vz: nextVz
      };
      if (![next.t, next.x, next.y, next.z, next.vx, next.vy, next.vz].every(Number.isFinite)) {
        termination = attachAerodynamicEnergy(previous);
        terminationReason = 'non-finite';
        solverLimited = true;
        break;
      }

      var stepPeakDelta = ay < 0 && previous.vy > 0 && nextVy <= 0
        ? -previous.vy / ay
        : null;
      var stepPeak = stepPeakDelta != null && stepPeakDelta <= dt
        ? motionStateAtConstantAcceleration(previous, ax, ay, az, stepPeakDelta)
        : next;
      if (stepPeak.y > peakM) {
        peakM = stepPeak.y;
        peakTime = stepPeak.t;
      }

      if ((previous.y > 0 || (previous.t === 0 && previous.vy > 0)) &&
          nextY <= 0 && nextVy < 0) {
        var deckDelta = levelCrossingDelta(previous.y, previous.vy, ay, 0, dt);
        var deckCrossing = deckDelta == null
          ? interpolateMotionState(previous, next,
            clamp(previous.y / Math.max(0.000001, previous.y - nextY), 0, 1))
          : motionStateAtConstantAcceleration(previous, ax, ay, az, deckDelta);
        deckCrossing.y = 0;
        if (!groundPlaneCrossing) groundPlaneCrossing = deckCrossing;
        if (deckCrossing.x >= gapM - 0.000001 &&
            Math.abs(deckCrossing.z) <= GAP_PLATFORM_HALF_M + 0.000001) {
          termination = deckCrossing;
          terminationReason = 'platform-top';
          recordAerodynamicSegment(previous, termination);
          attachAerodynamicEnergy(termination);
          path.push(termination);
          break;
        }
      }

      if (previous.x < gapM && nextX >= gapM && (previous.y < 0 || nextY < 0)) {
        var wallDelta = levelCrossingDelta(previous.x, previous.vx, ax, gapM, dt);
        var wallCrossing = wallDelta == null
          ? interpolateMotionState(previous, next,
            clamp((gapM - previous.x) / Math.max(0.000001, nextX - previous.x), 0, 1))
          : motionStateAtConstantAcceleration(previous, ax, ay, az, wallDelta);
        if (wallCrossing.y < 0 &&
            wallCrossing.y >= -GAP_FALL_DEPTH_M &&
            Math.abs(wallCrossing.z) <= GAP_PLATFORM_HALF_M + 0.000001) {
          wallCrossing.x = gapM;
          termination = wallCrossing;
          terminationReason = 'platform-face';
          recordAerodynamicSegment(previous, termination);
          attachAerodynamicEnergy(termination);
          path.push(termination);
          break;
        }
      }

      if (nextY <= -GAP_FALL_DEPTH_M && nextVy < 0) {
        var fallDelta = levelCrossingDelta(
          previous.y,
          previous.vy,
          ay,
          -GAP_FALL_DEPTH_M,
          dt
        );
        termination = fallDelta == null
          ? interpolateMotionState(previous, next,
            clamp((previous.y + GAP_FALL_DEPTH_M) /
              Math.max(0.000001, previous.y - nextY), 0, 1))
          : motionStateAtConstantAcceleration(previous, ax, ay, az, fallDelta);
        termination.y = -GAP_FALL_DEPTH_M;
        terminationReason = 'fall-boundary';
        recordAerodynamicSegment(previous, termination);
        attachAerodynamicEnergy(termination);
        path.push(termination);
        break;
      }

      recordAerodynamicSegment(previous, next);
      x = nextX;
      y = nextY;
      z = nextZ;
      vx = nextVx;
      vy = nextVy;
      vz = nextVz;
      time = nextTime;
      step += 1;
      if (step % 2 === 0) {
        path.push(attachAerodynamicEnergy({
          t: time,
          x: x,
          y: y,
          z: z,
          vx: vx,
          vy: vy,
          vz: vz
        }));
      }
    }

    if (!termination) {
      termination = attachAerodynamicEnergy({
        t: time,
        x: x,
        y: y,
        z: z,
        vx: vx,
        vy: vy,
        vz: vz
      });
      terminationReason = 'time-limit';
      solverLimited = true;
      if (path[path.length - 1].t !== termination.t) path.push(termination);
    }

    var rangePoint = groundPlaneCrossing || termination;
    var rangeResolved = !!groundPlaneCrossing;
    var airTime = termination.t;
    var rangeM = Math.max(0, rangePoint.x);
    var clearance = rangeM - gapM;
    var crossDriftM = rangePoint.z;
    var withinLane = Math.abs(crossDriftM) <= LANDING_LANE_HALF_M;
    var landedInDistance = clearance >= 0 && clearance <= LANDING_ZONE_M;
    var distanceOutcome = !rangeResolved
      ? null
      : (clearance < 0 ? 'short' : (clearance <= LANDING_ZONE_M ? 'zone' : 'overshoot'));
    var laneOutcome = !rangeResolved ? null : (withinLane ? 'inside' : 'outside');
    var hasTerrainContact = terminationReason === 'platform-top' ||
      terminationReason === 'platform-face';
    var hasLandingContact = terminationReason === 'platform-top';
    var contactSafe = hasLandingContact;
    var runSuccessful = hasLandingContact && landedInDistance && withinLane;
    var landed = contactSafe;
    var outcome = solverLimited
      ? 'solver-limit'
      : (terminationReason === 'platform-face'
        ? 'platform-face'
        : (hasLandingContact
          ? (runSuccessful ? 'landed' : (withinLane ? 'overshot' : 'off-lane'))
          : (clearance < 0 ? 'fell-short' : 'fell-off-platform')));
    var outcomeReason = solverLimited
      ? 'The numerical model reached its safety limit before resolving contact.'
      : (terminationReason === 'platform-face'
        ? 'The trajectory passed below deck height and reached the platform face.'
        : (terminationReason === 'fall-boundary'
          ? 'The trajectory missed the supporting platform and continued into the gap.'
          : (runSuccessful
            ? 'The rider contacted the platform inside the target distance and lane.'
            : (hasLandingContact
              ? (withinLane
                ? 'The rider contacted the deck beyond the marked landing zone.'
                : 'The rider contacted the deck outside the marked landing lane.')
              : 'The trajectory did not reach supported deck terrain.'))));
    var landingSpeed = Math.sqrt(
      termination.vx * termination.vx + termination.vy * termination.vy + termination.vz * termination.vz
    );
    var landingAngleDeg = Math.atan2(
      Math.abs(termination.vy),
      Math.max(0.01, Math.sqrt(termination.vx * termination.vx + termination.vz * termination.vz))
    ) * 180 / Math.PI;
    var landingCompressionM = clamp(
      finite(opts.landingCompressionM, LANDING_COMPRESSION_M),
      0.1,
      0.9
    );
    var landingVerticalSpeedMps = hasLandingContact ? Math.abs(termination.vy) : 0;
    var landingImpactG = hasLandingContact
      ? 1 + (termination.vy * termination.vy) / (2 * gravity * landingCompressionM)
      : 0;
    var landingStopTimeS = hasLandingContact && landingVerticalSpeedMps > 0.000001
      ? (2 * landingCompressionM) / landingVerticalSpeedMps
      : 0;
    // A half-sine support-force pulse preserves the stopping distance, net
    // impulse, and average load while avoiding an unrealistic flat force step.
    // Its peak is pi/2 times the average deceleration component.
    var landingPeakG = hasLandingContact
      ? 1 + (Math.PI / 2) * Math.max(0, landingImpactG - 1)
      : 0;
    var landingNetImpulseNs = mass * landingVerticalSpeedMps;
    var landingAbsorbedEnergyJ = 0.5 * mass * landingVerticalSpeedMps * landingVerticalSpeedMps;
    var landingGravityWorkJ = hasLandingContact
      ? mass * gravity * landingCompressionM
      : 0;
    // The support force removes the touchdown vertical kinetic energy while
    // gravity adds energy as the rider's COM moves through the stopping
    // distance. This is a work magnitude, not a claim that all energy becomes
    // heat; some may be stored elastically or absorbed by the rider.
    var landingSupportWorkAbsorbedJ = landingAbsorbedEnergyJ + landingGravityWorkJ;
    var landingAverageForceN = mass * gravity * landingImpactG;
    var landingPeakForceN = mass * gravity * landingPeakG;
    var landingContactImpulseNs = landingAverageForceN * landingStopTimeS;
    // Tangential braking and rolling resistance are intentionally outside this
    // model. Preserve the full deck-plane touchdown velocity only for the
    // vertical contact-pulse duration and report that displacement as contact
    // travel, not a stopping distance.
    var settleTime = hasLandingContact ? landingStopTimeS : 0;
    var postContactVelocityXMps = hasLandingContact ? termination.vx : 0;
    var postContactVelocityZMps = hasLandingContact ? termination.vz : 0;
    var postContactVelocityMps = Math.sqrt(
      postContactVelocityXMps * postContactVelocityXMps +
      postContactVelocityZMps * postContactVelocityZMps
    );
    var contactTravelXM = postContactVelocityXMps * settleTime;
    var contactTravelZM = postContactVelocityZMps * settleTime;
    var contactTravelM = Math.sqrt(
      contactTravelXM * contactTravelXM +
      contactTravelZM * contactTravelZM
    );
    var contactEndM = rangeM + contactTravelXM;
    var contactEndZ = crossDriftM + contactTravelZM;
    var landingKineticJ = 0.5 * mass * landingSpeed * landingSpeed;
    var terminationPotentialJ = mass * gravity * termination.y;
    var landingMechanicalJ = landingKineticJ + terminationPotentialJ;
    var aerodynamicNetWorkJ = windWorkJ - aerodynamicDissipationJ;
    var energyClosureResidualJ = landingMechanicalJ -
      (energyInputJ + aerodynamicNetWorkJ);
    var thermalJ = aerodynamicDissipationJ;
    var mechanicalJ = landingMechanicalJ;
    var rangeIdealM = speed * speed * Math.sin(2 * radians) / gravity;
    var idealFlightPath = [];
    for (var idealStep = 0; idealStep <= 72; idealStep++) {
      var idealTime = idealAirTime * idealStep / 72;
      idealFlightPath.push({
        t: idealTime,
        x: idealVx * idealTime,
        y: Math.max(0, idealVy * idealTime - 0.5 * gravity * idealTime * idealTime),
        z: 0,
        vx: idealVx,
        vy: idealVy - gravity * idealTime,
        vz: 0
      });
    }
    var rangeDeltaM = rangeM - rangeIdealM;
    // Accuracy check: rerun with half the time step. energyClosureResidualJ
    // below is an identity of the integrator, so it cannot show step error.
    var numericalCheck = null;
    if (!opts._skipNumericalCheck) {
      var halfStep = simGapJump(_safeMerge(opts, {
        solverStepScale: clamp(finite(opts.solverStepScale, 1), 0.05, 1) * 0.5,
        _skipNumericalCheck: true
      }));
      numericalCheck = {
        stepS: dt,
        halfStepS: dt * 0.5,
        sameOutcome: halfStep.outcome === outcome,
        rangeDeltaM: Math.abs(rangeM - halfStep.rangeM),
        peakDeltaM: Math.abs(peakM - halfStep.peakM),
        airTimeDeltaS: Math.abs(airTime - halfStep.airTime)
      };
    }
    var peakRelativeAirSpeed = 0;
    path.forEach(function(point) {
      var relX = point.vx - wind.xMps;
      var relZ = point.vz - wind.zMps;
      peakRelativeAirSpeed = Math.max(peakRelativeAirSpeed,
        Math.sqrt(relX * relX + point.vy * point.vy + relZ * relZ));
    });
    var peakAirForceN = airDrag
      ? 0.5 * AIR_DENSITY * vehicle.dragArea * peakRelativeAirSpeed * peakRelativeAirSpeed
      : 0;

    return {
      mode: 'gap',
      riderMassKg: riderMassKg,
      vehicle: vehicle,
      wind: wind,
      airDrag: airDrag,
      gravity: gravity,
      massKg: mass,
      speedMph: speedMph,
      speedMps: speed,
      angleDeg: angleDeg,
      gapFt: gapFt,
      gapM: gapM,
      vx: speed * Math.cos(radians),
      vy: speed * Math.sin(radians),
      vz: 0,
      airTime: airTime,
      motionDuration: 0.45 + airTime + settleTime,
      approachTime: 0.45,
      settleTime: settleTime,
      flightEndTime: airTime,
      maxSolverTimeS: maxSolverTimeS,
      solverResolved: !solverLimited,
      solverLimited: solverLimited,
      rangeResolved: rangeResolved,
      rangeM: rangeM,
      rangeFt: rangeM * M2FT,
      rangeIdealM: rangeIdealM,
      rangeDeltaM: rangeDeltaM,
      rangeDeltaFt: rangeDeltaM * M2FT,
      idealAirTime: idealAirTime,
      idealFlightPath: idealFlightPath,
      peakM: peakM,
      peakFt: peakM * M2FT,
      peakTime: peakTime,
      clearance: clearance,
      crossDriftM: crossDriftM,
      crossDriftFt: crossDriftM * M2FT,
      terminalCrossDriftM: termination.z,
      withinLane: withinLane,
      landedInDistance: landedInDistance,
      distanceOutcome: distanceOutcome,
      laneOutcome: laneOutcome,
      hasTerrainContact: hasTerrainContact,
      hasLandingContact: hasLandingContact,
      contactSafe: contactSafe,
      runSuccessful: runSuccessful,
      outcome: outcome,
      outcomeReason: outcomeReason,
      terminationReason: terminationReason,
      terminationPoint: termination,
      groundPlaneCrossing: groundPlaneCrossing,
      contactPoint: hasTerrainContact ? termination : null,
      landingContactPoint: hasLandingContact ? termination : null,
      landed: landed,
      landingSpeed: landingSpeed,
      landingAngleDeg: landingAngleDeg,
      landingCompressionM: landingCompressionM,
      landingImpactG: landingImpactG,
      landingAverageG: landingImpactG,
      landingPeakG: landingPeakG,
      landingVerticalSpeedMps: landingVerticalSpeedMps,
      landingStopTimeS: landingStopTimeS,
      landingNetImpulseNs: landingNetImpulseNs,
      landingAbsorbedEnergyJ: landingAbsorbedEnergyJ,
      landingVerticalKineticRemovedJ: landingAbsorbedEnergyJ,
      landingGravityWorkJ: landingGravityWorkJ,
      landingSupportWorkAbsorbedJ: landingSupportWorkAbsorbedJ,
      landingContactImpulseNs: landingContactImpulseNs,
      landingAverageForceN: landingAverageForceN,
      landingPeakForceN: landingPeakForceN,
      postContactVelocityMps: postContactVelocityMps,
      postContactVelocityXMps: postContactVelocityXMps,
      postContactVelocityZMps: postContactVelocityZMps,
      contactTravelM: contactTravelM,
      contactTravelXM: contactTravelXM,
      contactTravelZM: contactTravelZM,
      contactEndM: contactEndM,
      contactEndZ: contactEndZ,
      rolloutVelocityMps: 0,
      rolloutDistanceM: 0,
      rolloutEndM: rangeM,
      landingVelocity: { x: termination.vx, y: termination.vy, z: termination.vz },
      flightPath: path,
      inputs: {
        speedMph: speedMph,
        angleDeg: angleDeg,
        gapFt: gapFt,
        gravity: gravity,
        riderMassKg: riderMassKg,
        landingCompressionM: landingCompressionM,
        airDrag: airDrag,
        vehicle: vehicle.id,
        windId: wind.id
      },
      weightN: mass * gravity,
      peakAirForceN: peakAirForceN,
      forceScaleMaxN: Math.max(mass * gravity, landingPeakForceN, peakAirForceN),
      numericalCheck: numericalCheck,
      energyInputJ: energyInputJ,
      mechanicalJ: mechanicalJ,
      thermalJ: thermalJ,
      landingKineticJ: landingKineticJ,
      flightKineticEnergyJ: landingKineticJ,
      terminationPotentialJ: terminationPotentialJ,
      flightPotentialEnergyJ: terminationPotentialJ,
      landingMechanicalJ: landingMechanicalJ,
      flightMechanicalEnergyJ: landingMechanicalJ,
      aerodynamicBodyWorkJ: aerodynamicBodyWorkJ,
      aerodynamicNetWorkJ: aerodynamicNetWorkJ,
      aerodynamicDissipationJ: aerodynamicDissipationJ,
      minimumAerodynamicDissipationJ: minimumAerodynamicDissipationJ,
      windWorkJ: windWorkJ,
      energyBalanceInputJ: energyInputJ + Math.max(0, windWorkJ),
      energyBalanceOutputJ: landingMechanicalJ + aerodynamicDissipationJ +
        Math.max(0, -windWorkJ),
      energyClosureResidualJ: energyClosureResidualJ,
      landingZoneM: LANDING_ZONE_M,
      landingLaneHalfM: LANDING_LANE_HALF_M,
      platformHalfM: GAP_PLATFORM_HALF_M,
      fallDepthM: GAP_FALL_DEPTH_M
    };
  }

  function halfpipeNodeAt(nodes, time) {
    if (!nodes || !nodes.length) return { t: 0, theta: 0, v: 0, q: 0, w: 0, n: 0, ke: 0, pe: 0 };
    if (time <= nodes[0].t) return nodes[0];
    if (time >= nodes[nodes.length - 1].t) return nodes[nodes.length - 1];
    var low = 0;
    var high = nodes.length - 1;
    while (high - low > 1) {
      var middle = Math.floor((low + high) / 2);
      if (nodes[middle].t <= time) low = middle;
      else high = middle;
    }
    var before = nodes[low];
    var after = nodes[high];
    var span = after.t - before.t;
    if (span <= 0) return after;
    var amount = clamp((time - before.t) / span, 0, 1);
    return {
      t: time,
      theta: lerp(before.theta, after.theta, amount),
      v: lerp(before.v, after.v, amount),
      q: lerp(before.q, after.q, amount),
      w: lerp(before.w, after.w, amount),
      n: lerp(before.n, after.n, amount),
      ke: lerp(before.ke, after.ke, amount),
      pe: lerp(before.pe, after.pe, amount)
    };
  }

  function sampleHalfpipe(sim, progress) {
    progress = clamp(finite(progress, 0), 0, 1);
    var elapsed = progress * sim.motionDuration;
    var depth = sim.rampDepthM;
    var gravity = sim.gravity;
    var mass = sim.massKg;
    var trick = sim.trickAir;
    var airs = sim.airs || [];
    var air = null;
    for (var airIndex = 0; airIndex < airs.length; airIndex++) {
      if (elapsed >= airs[airIndex].takeoffT && elapsed < airs[airIndex].landT) {
        air = airs[airIndex];
        break;
      }
    }
    var unsafeStop = sim.endReason === 'unsafe' && trick && elapsed >= trick.landT - 0.000000001;
    var x;
    var y;
    var vx;
    var vy;
    var speedMps;
    var normalPerMass = 0;
    var nx = 0;
    var ny = 0;
    var tx = 0;
    var ty = 1;
    var rotation;
    var spinDeg = 0;
    var trickRotation = 0;
    var surfaceRotationDeg = null;
    var alignmentProgress = 0;
    var alignmentErrorDeg = 0;
    var hasSurfaceContact = false;
    var hasSupport = false;
    var airborne = false;
    var thermalJ;
    var riderWorkJ;
    var trackKineticJ = null;
    var trackPotentialJ = null;
    var signedSpeed = 0;
    var curvature = 0;
    var phase;

    if (air || unsafeStop) {
      var flight = air || trick;
      var flightTime = air ? clamp(elapsed - flight.takeoffT, 0, flight.landT - flight.takeoffT) : flight.landT - flight.takeoffT;
      var flightDuration = Math.max(0.000001, flight.landT - flight.takeoffT);
      var q = flightTime / flightDuration;
      x = flight.side * HALFPIPE_HALF_WIDTH_M;
      y = depth + flight.speedMps * flightTime - 0.5 * gravity * flightTime * flightTime;
      vx = 0;
      vy = flight.speedMps - gravity * flightTime;
      speedMps = Math.abs(vy);
      ty = flight.side;
      rotation = flight.side < 0 ? 90 : -90;
      spinDeg = flight.trick ? sim.airSpinRate * flightTime : 0;
      trickRotation = flight.trick ? spinDeg : 0;
      thermalJ = flight.q;
      riderWorkJ = flight.w;
      airborne = !unsafeStop;
      if (unsafeStop) {
        y = depth;
        vy = -flight.speedMps;
        speedMps = flight.speedMps;
        spinDeg = sim.completed;
        trickRotation = sim.completed;
        alignmentErrorDeg = finite(sim.contactAlignmentErrorDeg, halfTurnAlignmentError(sim.completed));
        hasSurfaceContact = true;
        phase = 'unsafe contact — simulation stopped';
      } else {
        phase = q < 0.46 ? 'rising' : (q < 0.54 ? 'at the apex' : (q < 0.96 ? 'falling' : 'approaching contact'));
      }
    } else {
      var node = halfpipeNodeAt(sim.nodes, elapsed);
      var point = halfpipeTrackPoint(node.theta, depth);
      signedSpeed = node.v;
      curvature = point.curvature;
      x = point.x;
      y = point.y;
      tx = point.tx;
      ty = point.ty;
      nx = point.nx;
      ny = point.ny;
      vx = node.v * point.tx;
      vy = node.v * point.ty;
      speedMps = Math.abs(node.v);
      normalPerMass = Math.max(0, gravity * point.ny + node.v * node.v * point.curvature);
      thermalJ = node.q;
      riderWorkJ = node.w;
      trackKineticJ = finite(node.ke, 0.5 * mass * node.v * node.v);
      trackPotentialJ = finite(node.pe, mass * gravity * point.y);
      surfaceRotationDeg = transitionCanvasRotation(point);
      rotation = surfaceRotationDeg;
      alignmentProgress = 1;
      hasSurfaceContact = true;
      hasSupport = true;
      var afterTrick = trick && sim.contactSafe && elapsed >= trick.landT - 0.000000001;
      if (afterTrick) {
        var sinceLanding = elapsed - trick.landT;
        var alignmentDuration = Math.max(0.000001, finite(sim.reentryAlignmentDuration, 0.2));
        var alignedSpin = 180 * finite(sim.landingHalfTurns, Math.round(sim.completed / 180));
        alignmentProgress = smoothStep01(sinceLanding / alignmentDuration);
        spinDeg = lerp(sim.completed, alignedSpin, alignmentProgress);
        alignmentErrorDeg = Math.abs(alignedSpin - spinDeg);
        trickRotation = sim.completed;
        var reentryDuration = Math.max(0.000001, sim.motionDuration - trick.landT);
        phase = sinceLanding < Math.min(0.18, reentryDuration * 0.25)
          ? 're-entering the wall'
          : (Math.abs(node.theta) <= 0.32 ? 'compressing on the return' : 'driving down the return wall');
      } else if (sim.endReason !== 'returned' && elapsed >= sim.motionDuration - 0.000000001) {
        phase = sim.endReason === 'time-limit' ? 'model time limit reached' : 'rocked to a stop';
      } else if (elapsed < sim.bottomTime) {
        phase = 'dropping in';
      } else if (Math.abs(node.theta) <= 0.32) {
        phase = 'compressing at the bottom';
      } else if (node.v * node.theta > 0) {
        phase = 'driving up the wall';
      } else {
        phase = 'rolling back down';
      }
    }

    var normalG = normalPerMass / gravity;
    var normalForceN = mass * normalPerMass;
    var frictionForceN = hasSupport && speedMps > 0.000001 ? sim.rollingMu * normalForceN : 0;
    var motionSign = signedSpeed > 0 ? 1 : (signedSpeed < 0 ? -1 : 0);
    var frictionX = -motionSign * frictionForceN * tx;
    var frictionY = -motionSign * frictionForceN * ty;
    // Rocked to a stop: static friction holds the rider, cancelling the
    // downhill part of the weight (it is at most mu N, or the model would
    // not have stopped there).
    var atRest = hasSupport && sim.endReason === 'stopped' && speedMps <= 0.000001 &&
      elapsed >= sim.motionDuration - 0.000000001;
    if (atRest) {
      var holdN = mass * gravity * ty;
      frictionX = holdN * tx;
      frictionY = holdN * ty;
      frictionForceN = Math.abs(holdN);
    }
    var peJ = trackPotentialJ !== null ? trackPotentialJ : mass * gravity * y;
    var keJ = trackKineticJ !== null ? trackKineticJ : 0.5 * mass * speedMps * speedMps;
    var loadSquat = normalG > 0
      ? clamp((normalG - 1) / Math.max(0.1, sim.peakNormalG - 1), 0, 1)
      : 0;
    return {
      x: x,
      y: y,
      z: 0,
      vx: vx,
      vy: vy,
      vz: 0,
      speedMps: speedMps,
      rotation: rotation,
      spinDeg: spinDeg,
      trickRotation: trickRotation,
      surfaceRotationDeg: surfaceRotationDeg,
      alignmentProgress: alignmentProgress,
      alignmentErrorDeg: alignmentErrorDeg,
      hasSurfaceContact: hasSurfaceContact,
      hasSupport: hasSupport,
      airborne: airborne,
      outcome: sim.outcome,
      phase: phase,
      time: elapsed,
      peJ: peJ,
      keJ: keJ,
      thermalJ: thermalJ,
      riderWorkJ: riderWorkJ,
      energyInputSoFarJ: sim.startPotentialJ + riderWorkJ,
      energyResidualJ: keJ + peJ + thermalJ - (sim.startPotentialJ + riderWorkJ),
      normalG: normalG,
      normalForceN: normalForceN,
      weightN: mass * gravity,
      frictionForceN: frictionForceN,
      frictionX: frictionX,
      frictionY: frictionY,
      frictionStatic: atRest,
      atRest: atRest,
      signedSpeedMps: signedSpeed,
      curvature: curvature,
      loadSquat: loadSquat,
      nx: nx,
      ny: ny,
      tx: tx,
      ty: ty
    };
  }

  // Flat ground: one push of constant force for FLAT_PUSH_TIME_S, then coasting.
  // On level ground N = m g, so rolling friction is the constant force mu m g
  // and the heat made over a distance d is exactly mu m g d.
  function simFlatGround(opts) {
    opts = opts || {};
    var gravity = clamp(finite(opts.gravity, G), 0.5, 25);
    var riderMassKg = clamp(finite(opts.riderMassKg, RIDER_KG), 35, 110);
    var vehicle = getVehicle(opts.vehicle);
    var surface = getSurface(opts.surfaceId);
    var pushForceN = clamp(finite(opts.pushForceN, 200), 20, 400);
    var pushTimeS = FLAT_PUSH_TIME_S;
    var mass = riderMassKg + vehicle.mass;
    var mu = surface.rollingMu;
    var weightN = mass * gravity;
    var frictionN = mu * weightN;
    var moves = pushForceN > frictionN;
    var pushAccel = moves ? (pushForceN - frictionN) / mass : 0;
    var topSpeed = pushAccel * pushTimeS;
    var pushDistanceM = 0.5 * pushAccel * pushTimeS * pushTimeS;
    var coastDecel = mu * gravity;
    var coastTimeS = moves ? topSpeed / coastDecel : 0;
    var coastDistanceM = moves ? topSpeed * topSpeed / (2 * coastDecel) : 0;
    var stopDistanceM = pushDistanceM + coastDistanceM;
    var motionDuration = Math.max(pushTimeS, pushTimeS + coastTimeS);
    var riderWorkJ = moves ? pushForceN * pushDistanceM : 0;
    var thermalJ = frictionN * stopDistanceM;
    var topKineticJ = 0.5 * mass * topSpeed * topSpeed;
    return {
      mode: 'flat',
      inputs: {
        pushForceN: pushForceN,
        gravity: gravity,
        riderMassKg: riderMassKg,
        vehicle: vehicle.id,
        surfaceId: surface.id
      },
      riderMassKg: riderMassKg,
      vehicle: vehicle,
      surface: surface,
      rollingMu: mu,
      gravity: gravity,
      massKg: mass,
      weightN: weightN,
      pushForceN: pushForceN,
      pushTimeS: pushTimeS,
      frictionN: frictionN,
      moves: moves,
      pushAccel: pushAccel,
      pushNetForceN: moves ? pushForceN - frictionN : 0,
      coastDecel: coastDecel,
      topSpeed: topSpeed,
      topSpeedMph: topSpeed * MPS2MPH,
      pushDistanceM: pushDistanceM,
      coastDistanceM: coastDistanceM,
      coastTimeS: coastTimeS,
      stopDistanceM: stopDistanceM,
      stopDistanceFt: stopDistanceM * M2FT,
      motionDuration: motionDuration,
      riderWorkJ: riderWorkJ,
      energyInputJ: riderWorkJ,
      topKineticJ: topKineticJ,
      // The run ends at rest on level ground: no kinetic or height energy left.
      mechanicalJ: 0,
      thermalJ: thermalJ,
      coastFrictionWorkJ: frictionN * coastDistanceM,
      energyClosureResidualJ: riderWorkJ - thermalJ,
      forceScaleMaxN: Math.max(weightN, pushForceN),
      outcome: moves ? 'stopped' : 'no-motion',
      runSuccessful: moves,
      contactSafe: true,
      landed: moves
    };
  }

  function sampleFlat(sim, progress) {
    progress = clamp(finite(progress, 0), 0, 1);
    var elapsed = progress * sim.motionDuration;
    var pushing = sim.moves && elapsed < sim.pushTimeS;
    var x;
    var v;
    var phase;
    var coastTime = 0;
    if (!sim.moves) {
      x = 0;
      v = 0;
      phase = 'not moving';
    } else if (pushing) {
      x = 0.5 * sim.pushAccel * elapsed * elapsed;
      v = sim.pushAccel * elapsed;
      phase = 'pushing off';
    } else {
      coastTime = clamp(elapsed - sim.pushTimeS, 0, sim.coastTimeS);
      v = Math.max(0, sim.topSpeed - sim.coastDecel * coastTime);
      x = sim.pushDistanceM + sim.topSpeed * coastTime - 0.5 * sim.coastDecel * coastTime * coastTime;
      phase = coastTime >= sim.coastTimeS - 0.000000001 ? 'stopped' : 'coasting';
    }
    var moving = v > 0.000001 || pushing;
    var frictionForceN = moving ? sim.frictionN : 0;
    var pushForceN = pushing ? sim.pushForceN : 0;
    var netForceN = pushForceN - frictionForceN;
    var keJ = 0.5 * sim.massKg * v * v;
    var thermalJ = sim.frictionN * x;
    var riderWorkJ = sim.pushForceN * Math.min(x, sim.pushDistanceM) * (sim.moves ? 1 : 0);
    var coastDistanceSoFarM = Math.max(0, x - sim.pushDistanceM);
    return {
      x: x,
      y: 0,
      z: 0,
      vx: v,
      vy: 0,
      vz: 0,
      speedMps: v,
      rotation: 0,
      spinDeg: 0,
      phase: phase,
      time: elapsed,
      outcome: sim.outcome,
      hasSurfaceContact: true,
      hasSupport: true,
      pushing: pushing,
      keJ: keJ,
      peJ: 0,
      thermalJ: thermalJ,
      riderWorkJ: riderWorkJ,
      energyInputSoFarJ: riderWorkJ,
      energyResidualJ: keJ + thermalJ - riderWorkJ,
      coastDistanceSoFarM: coastDistanceSoFarM,
      coastKineticLostJ: pushing ? 0 : 0.5 * sim.massKg * (sim.topSpeed * sim.topSpeed - v * v),
      coastFrictionWorkSoFarJ: sim.frictionN * coastDistanceSoFarM,
      frictionlessX: pushing || !sim.moves ? x : sim.pushDistanceM + sim.topSpeed * (elapsed - sim.pushTimeS),
      weightN: sim.weightN,
      normalForceN: sim.weightN,
      normalG: 1,
      pushForceN: pushForceN,
      frictionForceN: frictionForceN,
      netForceN: netForceN,
      accelerationMps2: netForceN / sim.massKg,
      nx: 0,
      ny: 1,
      tx: 1,
      ty: 0
    };
  }

  function getLandingPeakG(sim) {
    if (sim && sim.hasLandingContact === false) return 0;
    var averageG = Math.max(1, finite(sim && sim.landingImpactG, 1));
    return Math.max(1, finite(sim && sim.landingPeakG,
      1 + (Math.PI / 2) * Math.max(0, averageG - 1)));
  }

  function sampleGapJump(sim, progress) {
    progress = clamp(progress, 0, 1);
    var elapsed = progress * sim.motionDuration;
    var flightTime = elapsed - sim.approachTime;
    var point;
    var phase;
    var afterLandingTime = 0;
    var landingProgress = 0;
    var landingPulse = 0;
    var landingCompressionUsedM = 0;
    var comAccelerationYMps2 = 0;
    var hasSurfaceContact = false;
    var hasSupport = false;

    if (flightTime < 0) {
      var approachQ = clamp(elapsed / sim.approachTime, 0, 1);
      point = {
        t: 0,
        x: -sim.speedMps * sim.approachTime * (1 - approachQ),
        y: 0,
        z: 0,
        vx: sim.speedMps,
        vy: 0,
        vz: 0,
        aerodynamicBodyWorkJ: 0,
        aerodynamicDissipationJ: 0,
        windWorkJ: 0,
        mechanicalJ: sim.energyInputJ
      };
      hasSurfaceContact = true;
      hasSupport = true;
      phase = 'approaching the ramp';
    } else if (flightTime <= sim.airTime || !sim.hasLandingContact) {
      point = trajectoryPointAt(sim.flightPath, flightTime);
      if (flightTime >= sim.airTime - 0.000001) {
        if (sim.hasLandingContact) {
          hasSurfaceContact = true;
          hasSupport = true;
          phase = 'platform contact';
        } else {
          hasSurfaceContact = !!sim.hasTerrainContact;
          phase = sim.solverLimited
            ? 'model limit reached'
            : (sim.outcome === 'platform-face'
              ? 'hit the platform face'
              : (sim.outcome === 'fell-short' ? 'fell short of the platform' : 'fell outside the platform'));
        }
      } else {
        phase = Math.abs(point.vy) < 0.28 ? 'at the apex' : (point.vy > 0 ? 'rising' : 'falling');
      }
    } else {
      var touchdown = trajectoryPointAt(sim.flightPath, sim.airTime);
      afterLandingTime = Math.max(0, flightTime - sim.airTime);
      landingProgress = sim.landingStopTimeS > 0
        ? clamp(afterLandingTime / sim.landingStopTimeS, 0, 1)
        : 1;
      landingPulse = Math.sin(Math.PI * landingProgress);
      landingCompressionUsedM = sim.landingCompressionM *
        (landingProgress + Math.sin(Math.PI * landingProgress) / Math.PI);
      var verticalVelocityScale = 0.5 * (1 + Math.cos(Math.PI * landingProgress));
      // d/dt of the velocity law below: the COM acceleration of the pulse.
      comAccelerationYMps2 = sim.landingStopTimeS > 0 && landingProgress < 1
        ? -touchdown.vy * 0.5 * Math.PI * Math.sin(Math.PI * landingProgress) / sim.landingStopTimeS
        : 0;
      var postContactVelocityXMps = finite(sim.postContactVelocityXMps, touchdown.vx);
      var postContactVelocityZMps = finite(sim.postContactVelocityZMps, touchdown.vz);
      point = {
        t: touchdown.t + afterLandingTime,
        x: touchdown.x + postContactVelocityXMps * afterLandingTime,
        y: 0,
        z: touchdown.z + postContactVelocityZMps * afterLandingTime,
        vx: postContactVelocityXMps,
        vy: touchdown.vy * verticalVelocityScale,
        vz: postContactVelocityZMps,
        aerodynamicBodyWorkJ: finite(touchdown.aerodynamicBodyWorkJ, sim.aerodynamicBodyWorkJ),
        aerodynamicDissipationJ: finite(touchdown.aerodynamicDissipationJ, sim.aerodynamicDissipationJ),
        windWorkJ: finite(touchdown.windWorkJ, sim.windWorkJ),
        mechanicalJ: finite(touchdown.mechanicalJ, sim.flightMechanicalEnergyJ)
      };
      hasSurfaceContact = true;
      hasSupport = true;
      phase = afterLandingTime < sim.landingStopTimeS - 0.000001
        ? 'absorbing the landing'
        : 'contact pulse complete';
    }

    var speedMps = Math.sqrt(point.vx * point.vx + point.vy * point.vy + point.vz * point.vz);
    var keJ = 0.5 * sim.massKg * speedMps * speedMps;
    var landingContactActive = !!sim.hasLandingContact && isLandingContactPhase(phase);
    var normalG = phase === 'absorbing the landing'
      ? 1 + (getLandingPeakG(sim) - 1) * landingPulse
      : ((phase === 'approaching the ramp' ||
          phase === 'platform contact' ||
          phase === 'contact pulse complete') ? 1 : 0);
    var comCompressionRatio = sim.landingCompressionM > 0
      ? clamp(landingCompressionUsedM / sim.landingCompressionM, 0, 1)
      : 0;
    var comVerticalVelocityMps = point.vy;
    var landingVerticalKineticRemainingJ = landingContactActive
      ? 0.5 * sim.massKg * comVerticalVelocityMps * comVerticalVelocityMps
      : 0;
    var landingVerticalKineticRemovedJ = landingContactActive
      ? clamp(
        sim.landingAbsorbedEnergyJ - landingVerticalKineticRemainingJ,
        0,
        sim.landingAbsorbedEnergyJ
      )
      : 0;
    var landingGravityWorkSoFarJ = landingContactActive
      ? sim.massKg * sim.gravity * landingCompressionUsedM
      : 0;
    var landingSupportWorkAbsorbedSoFarJ = landingVerticalKineticRemovedJ +
      landingGravityWorkSoFarJ;
    var peJ = sim.massKg * sim.gravity *
      (point.y - (landingContactActive ? landingCompressionUsedM : 0));
    var aerodynamicDissipationSoFarJ = flightTime < 0
      ? 0
      : finite(point.aerodynamicDissipationJ, sim.aerodynamicDissipationJ);
    var windWorkSoFarJ = flightTime < 0
      ? 0
      : finite(point.windWorkJ, sim.windWorkJ);
    var aerodynamicNetWorkSoFarJ = windWorkSoFarJ -
      aerodynamicDissipationSoFarJ;
    var currentMechanicalEnergyJ = sim.energyInputJ +
      aerodynamicNetWorkSoFarJ - landingSupportWorkAbsorbedSoFarJ;
    var thermalJ = aerodynamicDissipationSoFarJ +
      landingSupportWorkAbsorbedSoFarJ;
    var landingNetImpulseDeliveredNs = landingContactActive
      ? clamp(
        sim.massKg * (sim.landingVerticalSpeedMps - Math.abs(comVerticalVelocityMps)),
        0,
        sim.landingNetImpulseNs
      )
      : 0;
    var landingSupportImpulseDeliveredNs = landingContactActive
      ? clamp(
        sim.massKg * sim.gravity * afterLandingTime + landingNetImpulseDeliveredNs,
        0,
        sim.landingContactImpulseNs
      )
      : 0;
    var comVelocityAngleDeg = -Math.atan2(
      comVerticalVelocityMps,
      Math.max(0.1, point.vx)
    ) * 180 / Math.PI;
    // Once supported platform contact begins, the board follows the flat deck.
    // COM velocity remains separate so the rider can continue compressing.
    var boardRotationDeg = landingContactActive ? 0 : comVelocityAngleDeg;
    var aerodynamicForceActive = !!sim.airDrag &&
      (phase === 'rising' || phase === 'at the apex' || phase === 'falling');
    var relativeAirX = aerodynamicForceActive ? point.vx - sim.wind.xMps : 0;
    var relativeAirY = aerodynamicForceActive ? point.vy : 0;
    var relativeAirZ = aerodynamicForceActive ? point.vz - sim.wind.zMps : 0;
    var relativeAirSpeedMps = Math.sqrt(
      relativeAirX * relativeAirX +
      relativeAirY * relativeAirY +
      relativeAirZ * relativeAirZ
    );
    var airForceFactor = aerodynamicForceActive
      ? 0.5 * AIR_DENSITY * sim.vehicle.dragArea * relativeAirSpeedMps
      : 0;
    var airForceX = -airForceFactor * relativeAirX;
    var airForceY = -airForceFactor * relativeAirY;
    var airForceZ = -airForceFactor * relativeAirZ;
    var airForceMagnitudeN = Math.sqrt(
      airForceX * airForceX +
      airForceY * airForceY +
      airForceZ * airForceZ
    );
    return {
      x: point.x,
      y: point.y,
      z: point.z,
      boardX: point.x,
      boardY: point.y,
      boardZ: point.z,
      vx: point.vx,
      vy: point.vy,
      vz: point.vz,
      comVerticalVelocityMps: comVerticalVelocityMps,
      comAccelerationYMps2: comAccelerationYMps2,
      speedMps: speedMps,
      rotation: boardRotationDeg,
      boardRotationDeg: boardRotationDeg,
      comVelocityAngleDeg: comVelocityAngleDeg,
      phase: phase,
      time: elapsed,
      flightTime: clamp(flightTime, 0, sim.airTime),
      landingProgress: landingProgress,
      landingPulse: landingPulse,
      landingSquat: comCompressionRatio,
      landingCompressionUsedM: landingCompressionUsedM,
      comCompressionM: landingCompressionUsedM,
      comCompressionRatio: comCompressionRatio,
      hasSurfaceContact: hasSurfaceContact,
      hasSupport: hasSupport,
      hasBoardSupport: hasSupport,
      outcome: sim.outcome,
      peJ: peJ,
      keJ: keJ,
      thermalJ: thermalJ,
      currentMechanicalEnergyJ: currentMechanicalEnergyJ,
      aerodynamicBodyWorkJ: aerodynamicNetWorkSoFarJ,
      aerodynamicNetWorkJ: aerodynamicNetWorkSoFarJ,
      aerodynamicDissipationJ: aerodynamicDissipationSoFarJ,
      windWorkJ: windWorkSoFarJ,
      energyClosureResidualJ: currentMechanicalEnergyJ -
        (keJ + peJ),
      relativeAirSpeedMps: relativeAirSpeedMps,
      airForceX: airForceX,
      airForceY: airForceY,
      airForceZ: airForceZ,
      airForceMagnitudeN: airForceMagnitudeN,
      normalG: normalG,
      supportForceN: hasSupport ? sim.massKg * sim.gravity * normalG : 0,
      weightN: sim.massKg * sim.gravity,
      landingNetImpulseDeliveredNs: landingNetImpulseDeliveredNs,
      landingSupportImpulseDeliveredNs: landingSupportImpulseDeliveredNs,
      landingVerticalKineticRemainingJ: landingVerticalKineticRemainingJ,
      landingVerticalKineticRemovedJ: landingVerticalKineticRemovedJ,
      landingGravityWorkSoFarJ: landingGravityWorkSoFarJ,
      landingSupportWorkAbsorbedSoFarJ: landingSupportWorkAbsorbedSoFarJ
    };
  }

  function isLandingContactPhase(phase) {
    return phase === 'platform contact' ||
      phase === 'absorbing the landing' ||
      phase === 'contact pulse complete';
  }

  function sampleModel(sim, progress) {
    if (sim.mode === 'halfpipe') return sampleHalfpipe(sim, progress);
    if (sim.mode === 'flat') return sampleFlat(sim, progress);
    return sampleGapJump(sim, progress);
  }

  // Simulations are deterministic, so persisted state keeps only the inputs
  // (plus a tiny summary) and paths are recomputed here. A small cache keeps
  // re-renders during playback from re-integrating the same setup.
  var SIM_CACHE = [];
  var SIM_CACHE_LIMIT = 10;

  function simInputsKey(mode, inputs) {
    var keys = Object.keys(inputs || {}).sort();
    return mode + '|' + keys.map(function(key) { return key + '=' + inputs[key]; }).join('|');
  }

  function runSimulation(mode, inputs) {
    mode = mode === 'gap' || mode === 'flat' ? mode : 'halfpipe';
    var key = simInputsKey(mode, inputs);
    for (var index = 0; index < SIM_CACHE.length; index++) {
      if (SIM_CACHE[index].key === key) return SIM_CACHE[index].sim;
    }
    var sim = mode === 'halfpipe'
      ? simHalfpipe(inputs)
      : (mode === 'flat' ? simFlatGround(inputs) : simGapJump(inputs));
    SIM_CACHE.unshift({ key: key, sim: sim });
    var resolvedKey = simInputsKey(mode, sim.inputs);
    if (resolvedKey !== key) SIM_CACHE.unshift({ key: resolvedKey, sim: sim });
    if (SIM_CACHE.length > SIM_CACHE_LIMIT) SIM_CACHE.length = SIM_CACHE_LIMIT;
    return sim;
  }

  function simInputsFromState(mode, state) {
    state = state || {};
    if (mode === 'gap') {
      return {
        speedMph: state.speedMph,
        angleDeg: state.angleDeg,
        gapFt: state.gapFt,
        gravity: state.gravity,
        riderMassKg: state.riderMassKg,
        landingCompressionM: state.landingCompressionM,
        airDrag: state.airDrag !== false,
        vehicle: state.vehicle,
        windId: state.windId
      };
    }
    if (mode === 'flat') {
      return {
        pushForceN: state.pushForceN,
        gravity: state.gravity,
        riderMassKg: state.riderMassKg,
        vehicle: state.vehicle,
        surfaceId: state.surfaceId
      };
    }
    return {
      pumps: state.pumps,
      pumpTimingId: state.pumpTimingId,
      dropHeightM: state.dropHeightM,
      rampDepthM: state.rampDepthM,
      gravity: state.gravity,
      riderMassKg: state.riderMassKg,
      vehicle: state.vehicle,
      surfaceId: state.surfaceId,
      bodyPositionId: state.bodyPositionId,
      rotationTarget: state.rotationTarget,
      spinRate: state.spinRate,
      trickId: state.trickId
    };
  }

  // Saved runs from before 2026-11 stored whole simulation objects (paths and
  // all). Rebuild their inputs so they reload as current-model runs.
  function legacyInputs(record) {
    function idOf(value) { return value && typeof value === 'object' ? value.id : value; }
    if (record.mode === 'gap') {
      return {
        speedMph: record.speedMph,
        angleDeg: record.angleDeg,
        gapFt: record.gapFt,
        gravity: record.gravity,
        riderMassKg: record.riderMassKg,
        landingCompressionM: record.landingCompressionM,
        airDrag: record.airDrag !== false,
        vehicle: idOf(record.vehicle),
        windId: idOf(record.wind)
      };
    }
    return {
      pumps: record.pumps,
      pumpTimingId: record.pumpTimingId || (record.pumpTiming && record.pumpTiming.id),
      dropHeightM: record.dropHeightM,
      rampDepthM: record.rampDepthM,
      gravity: record.gravity,
      riderMassKg: record.riderMassKg,
      vehicle: idOf(record.vehicle),
      surfaceId: idOf(record.surface) || record.surfaceId,
      bodyPositionId: idOf(record.bodyPosition) || record.bodyPositionId,
      rotationTarget: record.rotationTarget,
      spinRate: record.spinRate
    };
  }

  function hydrateSim(record) {
    if (!record || typeof record !== 'object') return null;
    if (record.mode !== 'halfpipe' && record.mode !== 'gap' && record.mode !== 'flat') return null;
    try {
      var inputs = record.inputs && typeof record.inputs === 'object'
        ? record.inputs
        : legacyInputs(record);
      return runSimulation(record.mode, inputs);
    } catch (err) {
      return null;
    }
  }

  function measuredValueFt(sim) {
    if (!sim) return 0;
    if (sim.mode === 'halfpipe') return sim.hFt;
    if (sim.mode === 'flat') return sim.stopDistanceFt;
    return sim.rangeFt;
  }

  // What toolData keeps for a run: inputs and a summary, no paths.
  function simRecord(sim) {
    sim = hydrateSim(sim) || null;
    if (!sim) return null;
    var inputs = {};
    Object.keys(sim.inputs || {}).forEach(function(key) {
      var value = sim.inputs[key];
      if (value === null || ['number', 'string', 'boolean'].indexOf(typeof value) !== -1) inputs[key] = value;
    });
    return {
      v: 2,
      mode: sim.mode,
      inputs: inputs,
      summary: {
        outcome: String(sim.outcome || ''),
        runSuccessful: !!sim.runSuccessful,
        measuredFt: finite(measuredValueFt(sim), 0)
      }
    };
  }

  // ---------- Stage B: linked representations and inquiry (pure) ----------

  function signOf(value) { return value > 0 ? 1 : (value < 0 ? -1 : 0); }

  // The rider's acceleration from the model's own motion law, used by the
  // free-body panel to check sum F = m a. `applies` is false where the model
  // stops computing contact forces (unsafe contact, a missed landing).
  function modelAcceleration(sim, sample) {
    var g = sim.gravity;
    var none = { ax: 0, ay: 0, az: 0, along: null, toward: null, applies: false };
    if (sim.mode === 'flat') {
      return { ax: finite(sample.accelerationMps2, 0), ay: 0, az: 0, along: null, toward: null, applies: true };
    }
    if (sim.mode === 'halfpipe') {
      if (!sample.hasSupport) {
        return sample.airborne ? { ax: 0, ay: -g, az: 0, along: null, toward: null, applies: true } : none;
      }
      // m dv/dt = -m g t_y - sign(v) mu N  and  N - m g n_y = m v^2 kappa
      var v = finite(sample.signedSpeedMps, 0);
      var kineticFriction = !sample.atRest && sample.frictionForceN > 0
        ? signOf(v) * sim.rollingMu * sample.normalForceN / sim.massKg
        : 0;
      var along = sample.atRest ? 0 : -g * sample.ty - kineticFriction;
      var toward = v * v * finite(sample.curvature, 0);
      return {
        ax: along * sample.tx + toward * sample.nx,
        ay: along * sample.ty + toward * sample.ny,
        az: 0,
        along: along,
        toward: toward,
        applies: true
      };
    }
    var phase = sample.phase;
    if (phase === 'approaching the ramp' || phase === 'platform contact' || phase === 'contact pulse complete') {
      return { ax: 0, ay: 0, az: 0, along: null, toward: null, applies: true };
    }
    if (phase === 'absorbing the landing') {
      return { ax: 0, ay: finite(sample.comAccelerationYMps2, 0), az: 0, along: null, toward: null, applies: true };
    }
    if (phase === 'rising' || phase === 'at the apex' || phase === 'falling') {
      return {
        ax: finite(sample.airForceX, 0) / sim.massKg,
        ay: -g + finite(sample.airForceY, 0) / sim.massKg,
        az: finite(sample.airForceZ, 0) / sim.massKg,
        along: null,
        toward: null,
        applies: true
      };
    }
    return none;
  }

  // Every force on the rider at one instant, from the same sample fields the
  // canvas arrows use, with the net force and the m a check.
  function freeBodyDiagram(sim, sample) {
    var forces = [];
    function add(id, x, y, z, drawn) {
      x = finite(x, 0);
      y = finite(y, 0);
      z = finite(z, 0);
      forces.push({ id: id, x: x, y: y, z: z, magnitudeN: Math.sqrt(x * x + y * y + z * z), drawn: drawn !== false });
    }
    add('weight', 0, -sample.weightN, 0);
    if (sim.mode === 'halfpipe') {
      if (sample.hasSupport && sample.normalForceN > 0.000001) {
        add('normal', sample.nx * sample.normalForceN, sample.ny * sample.normalForceN, 0);
      }
      if (sample.frictionForceN > 0.000001) {
        add(sample.frictionStatic ? 'staticFriction' : 'friction', sample.frictionX, sample.frictionY, 0);
      }
    } else if (sim.mode === 'flat') {
      add('normal', 0, sample.normalForceN, 0);
      if (sample.pushForceN > 0) add('push', sample.pushForceN, 0, 0);
      if (sample.frictionForceN > 0) add('friction', -sample.frictionForceN, 0, 0);
    } else {
      if (sample.supportForceN > 0.000001) add('support', 0, sample.supportForceN, 0);
      if (sample.airForceMagnitudeN > 0) {
        add('air', sample.airForceX, sample.airForceY, sample.airForceZ, sample.airForceMagnitudeN > 0.01);
      }
    }
    var netX = 0;
    var netY = 0;
    var netZ = 0;
    forces.forEach(function(force) { netX += force.x; netY += force.y; netZ += force.z; });
    var accel = modelAcceleration(sim, sample);
    var mass = sim.massKg;
    var maX = mass * accel.ax;
    var maY = mass * accel.ay;
    var maZ = mass * accel.az;
    var result = {
      mode: sim.mode,
      massKg: mass,
      forces: forces,
      netX: netX,
      netY: netY,
      netZ: netZ,
      netN: Math.sqrt(netX * netX + netY * netY + netZ * netZ),
      ax: accel.ax,
      ay: accel.ay,
      az: accel.az,
      accelerationMps2: Math.sqrt(accel.ax * accel.ax + accel.ay * accel.ay + accel.az * accel.az),
      maX: maX,
      maY: maY,
      maZ: maZ,
      maN: Math.sqrt(maX * maX + maY * maY + maZ * maZ),
      residualN: Math.sqrt((netX - maX) * (netX - maX) + (netY - maY) * (netY - maY) + (netZ - maZ) * (netZ - maZ)),
      applies: accel.applies,
      pathFrame: false,
      pixelsPerNewton: forcePixelsPerNewton(sim, 960)
    };
    if (sim.mode === 'halfpipe' && sample.hasSupport) {
      result.pathFrame = true;
      result.netAlongN = netX * sample.tx + netY * sample.ty;
      result.netTowardN = netX * sample.nx + netY * sample.ny;
      result.maAlongN = mass * accel.along;
      result.maTowardN = mass * accel.toward;
    }
    return result;
  }

  function seriesEventTimes(sim) {
    if (sim.mode === 'halfpipe') {
      var times = [];
      (sim.airs || []).forEach(function(air) { times.push(air.takeoffT, air.landT); });
      (sim.pumpEvents || []).forEach(function(event) { if (Number.isFinite(event.t)) times.push(event.t); });
      return times;
    }
    if (sim.mode === 'flat') return [sim.pushTimeS];
    return [sim.approachTime, sim.approachTime + sim.airTime, sim.approachTime + sim.airTime + finite(sim.landingStopTimeS, 0)];
  }

  function seriesPoint(sim, progress) {
    var sample = sampleModel(sim, progress);
    var fbd = freeBodyDiagram(sim, sample);
    var ke = finite(sample.keJ, 0);
    var pe = finite(sample.peJ, 0);
    var heat = finite(sample.thermalJ, 0);
    return {
      progress: progress,
      t: sample.time,
      phase: sample.phase,
      keJ: ke,
      peJ: pe,
      thermalJ: heat,
      workJ: finite(sample.riderWorkJ, 0),
      windJ: finite(sample.windWorkJ, 0),
      totalJ: ke + pe + heat,
      heightM: sim.mode === 'flat' ? finite(sample.x, 0) : finite(sample.y, 0),
      speedMps: finite(sample.speedMps, 0),
      accelMps2: fbd.applies ? (sim.mode === 'flat' ? fbd.ax : fbd.accelerationMps2) : null
    };
  }

  // Dense samples for the energy and motion graphs, cached per simulation.
  var SERIES_CACHE = [];
  function modelTimeSeries(sim) {
    for (var index = 0; index < SERIES_CACHE.length; index++) {
      if (SERIES_CACHE[index].sim === sim) return SERIES_CACHE[index].series;
    }
    var duration = Math.max(0.001, finite(sim.motionDuration, 0.001));
    var count = Math.round(clamp(duration * 40, 300, 3000));
    var progresses = [];
    for (var step = 0; step <= count; step++) progresses.push(step / count);
    seriesEventTimes(sim).forEach(function(time) {
      var at = time / duration;
      if (!(at > 0 && at < 1)) return;
      progresses.push(clamp(at - 0.000001, 0, 1), at, clamp(at + 0.000001, 0, 1));
    });
    progresses.sort(function(a, b) { return a - b; });
    var unique = [];
    progresses.forEach(function(value) {
      if (!unique.length || value - unique[unique.length - 1] > 0.0000000001) unique.push(value);
    });
    var points = unique.map(function(progress) { return seriesPoint(sim, progress); });
    var series = { duration: duration, points: points };
    SERIES_CACHE.unshift({ sim: sim, series: series });
    if (SERIES_CACHE.length > 6) SERIES_CACHE.length = 6;
    return series;
  }

  // Ordinary least squares y = slope x + intercept, with r^2 = Sxy^2/(Sxx Syy).
  function linearFit(points) {
    var clean = (points || []).filter(function(point) {
      return point && Number.isFinite(Number(point.x)) && Number.isFinite(Number(point.y));
    }).map(function(point) { return { x: Number(point.x), y: Number(point.y) }; });
    var n = clean.length;
    if (n < 2) return null;
    var meanX = 0;
    var meanY = 0;
    clean.forEach(function(point) { meanX += point.x / n; meanY += point.y / n; });
    var sxx = 0;
    var sxy = 0;
    var syy = 0;
    clean.forEach(function(point) {
      var dx = point.x - meanX;
      var dy = point.y - meanY;
      sxx += dx * dx;
      sxy += dx * dy;
      syy += dy * dy;
    });
    if (!(sxx > 1e-12 * Math.max(1, meanX * meanX))) return null;
    var slope = sxy / sxx;
    return {
      n: n,
      slope: slope,
      intercept: meanY - slope * meanX,
      r2: syy > 0 ? (sxy * sxy) / (sxx * syy) : null
    };
  }

  // Columns the experiment log can sort, plot and export. modes: h = halfpipe,
  // f = flat, g = gap.
  var LOG_COLUMNS = [
    { id: 'mass', unit: 'kg', modes: 'hfg' },
    { id: 'gravity', unit: 'm/s²', modes: 'hfg' },
    { id: 'dropHeight', unit: 'm', modes: 'h' },
    { id: 'pumps', unit: '', modes: 'h' },
    { id: 'mu', unit: '', modes: 'hf' },
    { id: 'startPE', unit: 'J', modes: 'h' },
    { id: 'bottomSpeed', unit: 'm/s', modes: 'h' },
    { id: 'bottomSpeedSq', unit: 'm²/s²', modes: 'h' },
    { id: 'bottomKE', unit: 'J', modes: 'h' },
    { id: 'firstPassHeat', unit: 'J', modes: 'h' },
    { id: 'airHeight', unit: 'm', modes: 'h' },
    { id: 'riderWork', unit: 'J', modes: 'hf' },
    { id: 'heat', unit: 'J', modes: 'hf' },
    { id: 'transitionLoad', unit: 'g', modes: 'h' },
    { id: 'inertia', unit: 'kg·m²', modes: 'h' },
    { id: 'inverseInertia', unit: '1/(kg·m²)', modes: 'h' },
    { id: 'airSpin', unit: '°/s', modes: 'h' },
    { id: 'angMomentum', unit: 'kg·m²/s', modes: 'h' },
    { id: 'pushForce', unit: 'N', modes: 'f' },
    { id: 'friction', unit: 'N', modes: 'f' },
    { id: 'netForce', unit: 'N', modes: 'f' },
    { id: 'pushAccel', unit: 'm/s²', modes: 'f' },
    { id: 'topSpeed', unit: 'm/s', modes: 'f' },
    { id: 'topSpeedSq', unit: 'm²/s²', modes: 'f' },
    { id: 'topKE', unit: 'J', modes: 'f' },
    { id: 'stopDistance', unit: 'm', modes: 'f' },
    { id: 'launchSpeed', unit: 'm/s', modes: 'g' },
    { id: 'launchSpeedSq', unit: 'm²/s²', modes: 'g' },
    { id: 'launchKE', unit: 'J', modes: 'g' },
    { id: 'angle', unit: '°', modes: 'g' },
    { id: 'dragOn', unit: '', modes: 'g' },
    { id: 'range', unit: 'm', modes: 'g' },
    { id: 'peakHeight', unit: 'm', modes: 'g' },
    { id: 'flightTime', unit: 's', modes: 'g' },
    { id: 'absorption', unit: 'm', modes: 'g' },
    { id: 'landingLoad', unit: 'g', modes: 'g' },
    { id: 'airLoss', unit: 'J', modes: 'g' }
  ];

  // True when a halfpipe run's spin, body position or pumps differ from the
  // starting setup (DEFAULTS), so landing it is the learner's own trick.
  function trickSetupChanged(sim) {
    if (!sim || sim.mode !== 'halfpipe') return false;
    // A "No spin" target has no spin to land.
    if (!(finite(sim.rotationTarget, DEFAULTS.rotationTarget) > 0)) return false;
    var body = sim.bodyPosition && sim.bodyPosition.id ? sim.bodyPosition.id : sim.bodyPositionId;
    return Math.round(finite(sim.rotationTarget, DEFAULTS.rotationTarget)) !== DEFAULTS.rotationTarget ||
      Math.round(finite(sim.spinRate, DEFAULTS.spinRate)) !== DEFAULTS.spinRate ||
      String(body || DEFAULTS.bodyPositionId) !== DEFAULTS.bodyPositionId ||
      Math.round(finite(sim.pumps, DEFAULTS.pumps)) !== DEFAULTS.pumps;
  }

  // The untouched Gap setup lands in the zone on its own, so the landing award
  // and the "safe gap landing" quest need a setup the learner changed. lockedState
  // (optional) is the starting setup with a teacher's locks applied: running that
  // unchanged is not the learner's own setup either.
  var GAP_BASELINE_SIGNATURES = Object.create(null);
  function gapBaselineSignature(state) {
    var inputs = simInputsFromState('gap', _safeMerge(DEFAULTS, state));
    var key = simInputsKey('gap', inputs);
    if (!GAP_BASELINE_SIGNATURES[key]) GAP_BASELINE_SIGNATURES[key] = simulationSignature(runSimulation('gap', inputs));
    return GAP_BASELINE_SIGNATURES[key];
  }
  function gapSetupChanged(sim, lockedState) {
    if (!sim || sim.mode !== 'gap') return false;
    var signature = simulationSignature(sim);
    if (!signature || signature === gapBaselineSignature(null)) return false;
    return !lockedState || signature !== gapBaselineSignature(lockedState);
  }
  // Log-row version (rows keep a short hash of the setup signature). Rows saved
  // before hashes were kept cannot be checked, so they still count.
  function gapLogEntryIsOwnSetup(entry, locks) {
    if (!entry || entry.mode !== 'gap') return false;
    if (!entry.sig) return true;
    if (entry.sig === signatureHash(gapBaselineSignature(null))) return false;
    return !(locks && typeof locks === 'object' && Object.keys(locks).length &&
      entry.sig === signatureHash(gapBaselineSignature(locks)));
  }
  function gapQuestDone(data) {
    data = data || {};
    var teacher = data.teacher && typeof data.teacher === 'object' ? data.teacher : null;
    var locks = teacher && teacher.locks && typeof teacher.locks === 'object' ? teacher.locks : null;
    return logEntriesOf(data.experiments).some(function(entry) {
      return entry.mode === 'gap' &&
        (typeof entry.runSuccessful === 'boolean' ? entry.runSuccessful : entry.landed) &&
        gapLogEntryIsOwnSetup(entry, locks);
    });
  }

  function peakReachM(sim) {
    var best = finite(sim.dropHeightM, 0);
    (sim.passPeaks || []).forEach(function(peak) { best = Math.max(best, finite(peak.heightM, 0)); });
    return best;
  }

  // The numbers a log row keeps (6 significant figures), computed once when
  // the run finishes so the log never has to re-run 50 simulations.
  function runValues(sim) {
    var values = {};
    function put(key, value) {
      value = Number(value);
      if (Number.isFinite(value)) values[key] = Number(value.toPrecision(6));
    }
    put('mass', sim.massKg);
    put('gravity', sim.gravity);
    if (sim.mode === 'halfpipe') {
      put('dropHeight', sim.dropHeightM);
      put('pumps', sim.pumps);
      put('mu', sim.rollingMu);
      put('startPE', sim.startPotentialJ);
      put('bottomSpeed', sim.bottomSpeed);
      put('bottomSpeedSq', sim.bottomSpeed * sim.bottomSpeed);
      put('bottomKE', 0.5 * sim.massKg * sim.bottomSpeed * sim.bottomSpeed);
      if (sim.turns && sim.turns.length) put('firstPassHeat', halfpipeNodeAt(sim.nodes, sim.turns[0].t).q);
      put('airHeight', sim.hAir);
      put('riderWork', sim.riderWorkJ);
      put('heat', sim.thermalJ);
      put('transitionLoad', sim.peakNormalG);
      put('inertia', sim.effectiveInertia);
      if (sim.effectiveInertia > 0) put('inverseInertia', 1 / sim.effectiveInertia);
      put('airSpin', sim.airSpinRate);
      put('angMomentum', sim.angularMomentum);
    } else if (sim.mode === 'flat') {
      put('mu', sim.rollingMu);
      put('pushForce', sim.pushForceN);
      put('friction', sim.frictionN);
      put('netForce', sim.pushNetForceN);
      put('pushAccel', sim.pushAccel);
      put('topSpeed', sim.topSpeed);
      put('topSpeedSq', sim.topSpeed * sim.topSpeed);
      put('topKE', sim.topKineticJ);
      put('stopDistance', sim.stopDistanceM);
      put('riderWork', sim.riderWorkJ);
      put('heat', sim.thermalJ);
    } else {
      put('launchSpeed', sim.speedMps);
      put('launchSpeedSq', sim.speedMps * sim.speedMps);
      put('launchKE', sim.energyInputJ);
      put('angle', sim.angleDeg);
      put('dragOn', sim.airDrag ? 1 : 0);
      put('range', sim.rangeM);
      put('peakHeight', sim.peakM);
      put('flightTime', sim.airTime);
      put('absorption', sim.landingCompressionM);
      if (sim.hasLandingContact) put('landingLoad', getLandingPeakG(sim));
      put('airLoss', sim.aerodynamicDissipationJ);
    }
    return values;
  }

  function csvCell(value) {
    if (value == null) return '';
    if (typeof value === 'number') return Number.isFinite(value) ? String(value) : '';
    var text = String(value);
    // Keep spreadsheet apps from running a cell as a formula.
    if (/^(?:[\t\r\n\v\f\u00A0\uFEFF ]*[=+\-@|]|[\t\r\n])/.test(text)) text = "'" + text;
    return /[",\r\n]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
  }

  // header: [{ id, label }]; rows: arrays of plain values, same order.
  function buildCsv(header, rows) {
    return [header.map(function(column) { return csvCell(column.label); }).join(',')]
      .concat(rows.map(function(row) { return row.map(csvCell).join(','); }))
      .join('\r\n');
  }

  // ---- P3-1 predictions. Every answer is computed by running the model. ----
  var PREDICTION_PROMPTS = {
    // About the run the learner is about to watch (the others compare it with a what-if run).
    hp_run: { mode: 'halfpipe', options: ['lower', 'higher', 'same'], misconceptions: {} },
    hp_mass: { mode: 'halfpipe', options: ['higher', 'same', 'lower'], misconceptions: { higher: 'heavier_higher' } },
    hp_moon: { mode: 'halfpipe', options: ['higher', 'same', 'lower'], misconceptions: { higher: 'low_gravity_higher' } },
    hp_friction: { mode: 'halfpipe', options: ['same', 'lower', 'higher'], misconceptions: { same: 'friction_only_rough' } },
    hp_spin: { mode: 'halfpipe', options: ['lower', 'same', 'higher'], misconceptions: { lower: 'spin_needs_energy' } },
    gap_weight: { mode: 'gap', options: ['none', 'weight', 'upward'], misconceptions: { none: 'weight_disappears', upward: 'motion_needs_force' } },
    gap_45: { mode: 'gap', needsDrag: true, options: ['exact', 'below', 'above'], misconceptions: { exact: 'drag_45_rule' } },
    gap_safe: { mode: 'gap', options: ['safe', 'hard', 'miss'], misconceptions: {} },
    gap_mass: { mode: 'gap', options: ['farther', 'same', 'shorter'], misconceptions: { shorter: 'heavier_falls_faster' } },
    flat_stop: { mode: 'flat', options: ['forever', 'slows', 'instant', 'still'], misconceptions: { forever: 'friction_only_rough', instant: 'motion_needs_force' } },
    flat_mass: { mode: 'flat', options: ['shorter', 'same', 'farther'], misconceptions: { farther: 'heavier_farther' } },
    flat_double: { mode: 'flat', options: ['double', 'more', 'less'], misconceptions: { double: 'double_push_double_distance' } }
  };
  // A new learner meets the first prompt of the mode: it asks about the run they are about to see.
  var PREDICTION_ORDER = ['hp_run', 'hp_friction', 'hp_moon', 'hp_mass', 'hp_spin', 'gap_weight', 'gap_safe', 'gap_45', 'gap_mass', 'flat_stop', 'flat_double', 'flat_mass'];
  var MISCONCEPTION_IDS = ['heavier_higher', 'low_gravity_higher', 'friction_only_rough', 'spin_needs_energy', 'weight_disappears',
    'drag_45_rule', 'motion_needs_force', 'heavier_falls_faster', 'heavier_farther', 'double_push_double_distance'];

  // The order the answer choices are shown in. In the stored order the model's
  // answer was the second choice for most setups, so "pick the middle one"
  // worked. This order depends on the setup and the question, and stays the
  // same for as long as both do (so the choices never jump while reading).
  function predictionOptionOrder(promptId, signature) {
    var prompt = _safeOwnGet(PREDICTION_PROMPTS, promptId, null);
    if (!prompt) return [];
    var options = prompt.options.slice();
    // The salt was chosen so the untouched default setups do not share one answer position.
    var seed = parseInt(signatureHash('order26|' + promptId + '|' + String(signature || '')), 16) >>> 0;
    for (var index = options.length - 1; index > 0; index--) {
      seed = (Math.imul ? Math.imul(seed, 1664525) : (seed * 1664525) | 0) + 1013904223 >>> 0;
      var pick = Math.floor(seed / 4294967296 * (index + 1));
      var held = options[index];
      options[index] = options[pick];
      options[pick] = held;
    }
    return options;
  }

  function predictionPromptsFor(mode, airDrag) {
    return PREDICTION_ORDER.filter(function(id) {
      var prompt = _safeOwnGet(PREDICTION_PROMPTS, id, null);
      return prompt.mode === mode && (!prompt.needsDrag || airDrag !== false);
    });
  }

  function compareValues(base, other, tolerance) {
    var relative = (other - base) / Math.max(0.000001, Math.abs(base));
    if (Math.abs(relative) <= tolerance) return 'same';
    return relative > 0 ? 'higher' : 'lower';
  }

  function quickSim(mode, inputs, patch) {
    var options = _safeMerge(inputs, patch, { _skipNumericalCheck: true });
    if (mode === 'halfpipe') return simHalfpipe(options);
    if (mode === 'flat') return simFlatGround(options);
    return simGapJump(options);
  }

  function bestGapAngle(sim) {
    var inputs = _safeMerge(sim.inputs, { gapFt: 80 });
    function rangeAt(angle) { return quickSim('gap', inputs, { angleDeg: angle }).rangeM; }
    var best = 45;
    var bestRange = -Infinity;
    for (var angle = 20; angle <= 70; angle += 1) {
      var range = rangeAt(angle);
      if (range > bestRange) { bestRange = range; best = angle; }
    }
    var coarse = best;
    for (var fine = coarse - 1; fine <= coarse + 1 + 1e-9; fine += 0.1) {
      var fineAngle = Math.round(fine * 10) / 10;
      var fineRange = rangeAt(fineAngle);
      if (fineRange > bestRange) { bestRange = fineRange; best = fineAngle; }
    }
    return { angle: best, range: bestRange, range45: rangeAt(45) };
  }

  // The one-variable change each halfpipe prompt compares against. It is the
  // "try this" patch and the after-reveal ghost run, so both always agree.
  function halfpipePromptPatch(promptId, sim) {
    if (!sim || sim.mode !== 'halfpipe') return null;
    if (promptId === 'hp_mass') {
      var lightMass = Math.min(sim.riderMassKg, 90);
      var heavyMass = lightMass + 20;
      return { riderMassKg: sim.riderMassKg === heavyMass ? lightMass : heavyMass };
    }
    if (promptId === 'hp_moon') return { gravity: sim.gravity === 1.62 ? 9.81 : 1.62 };
    if (promptId === 'hp_friction') return { pumps: 0 };
    if (promptId === 'hp_run') return { pumps: finite(sim.pumps, 0) > 0 ? 0 : 2 };
    if (promptId === 'hp_spin') return { bodyPositionId: sim.bodyPosition && sim.bodyPosition.id === 'tuck' ? 'open' : 'tuck' };
    return null;
  }

  // After a revealed halfpipe prediction: the what-if run, from the same
  // model with that prompt's patch. Null when it would repeat this run.
  function ghostSimFor(sim, promptId) {
    var patch = halfpipePromptPatch(promptId, sim);
    if (!patch) return null;
    var ghost = runSimulation('halfpipe', _safeMerge(sim.inputs, patch));
    if (!ghost || simulationSignature(ghost) === simulationSignature(sim)) return null;
    return { sim: ghost, promptId: promptId, patch: patch };
  }

  // Highest point of any pass after the drop (0 when there are none).
  function highestPassM(sim) {
    var best = 0;
    ((sim && sim.passPeaks) || []).forEach(function(peak) { best = Math.max(best, finite(peak.heightM, 0)); });
    return best;
  }

  // The short canvas tag for a ghost run.
  function ghostTag(ghost) {
    if (!ghost) return '';
    if (ghost.promptId === 'hp_moon') {
      return ghost.patch.gravity === 1.62
        ? __alloT('stem.skatelab.ghost_tag_moon', 'what-if: Moon')
        : __alloT('stem.skatelab.ghost_tag_earth', 'what-if: Earth');
    }
    if (ghost.promptId === 'hp_mass') return fillTemplate(__alloT('stem.skatelab.ghost_tag_mass', 'what-if: {mass} kg'), { mass: Math.round(ghost.patch.riderMassKg) });
    if (ghost.promptId === 'hp_friction') return __alloT('stem.skatelab.ghost_tag_pumps', 'what-if: no pumps');
    if (ghost.promptId === 'hp_run') {
      return ghost.patch.pumps > 0
        ? fillTemplate(__alloT('stem.skatelab.ghost_tag_pumps_n', 'what-if: {pumps} pumps'), { pumps: ghost.patch.pumps })
        : __alloT('stem.skatelab.ghost_tag_pumps', 'what-if: no pumps');
    }
    return fillTemplate(__alloT('stem.skatelab.ghost_tag_body', 'what-if: {body}'), { body: bodyPositionLabel(ghost.patch.bodyPositionId) });
  }

  // Where a pass peak sits on the halfpipe (model metres).
  function passPeakPoint(peak, rampDepthM) {
    return {
      x: peak.air
        ? peak.side * HALFPIPE_HALF_WIDTH_M
        : peak.side * HALFPIPE_HALF_WIDTH_M * Math.sin(Math.acos(clamp(1 - peak.heightM / rampDepthM, -1, 1))),
      y: peak.heightM
    };
  }

  // Works out the model's answer to a prediction prompt for this setup.
  // Returns { promptId, correct, facts, tryPatch, tryProgress }.
  function evaluatePrediction(promptId, sim) {
    var prompt = _safeOwnGet(PREDICTION_PROMPTS, promptId, null);
    if (!prompt || !sim || prompt.mode !== sim.mode) return null;
    var inputs = sim.inputs || {};
    var facts = {};
    var correct = null;
    var tryPatch = null;
    var tryProgress = null;
    var lightMass = Math.min(sim.riderMassKg, 90);
    var heavyMass = lightMass + 20;
    if (promptId === 'hp_run') {
      // This run itself: the highest point after the drop against the starting height.
      facts = { drop: sim.dropHeightM, top: highestPassM(sim), pumps: Math.round(finite(sim.pumps, 0)), work: sim.riderWorkJ, heat: sim.thermalJ };
      correct = compareValues(facts.drop, facts.top, 0.0001);
      // No "try this" button: the result card already offers one-change next steps (such as "No pumps at all").
    } else if (promptId === 'hp_mass') {
      var lightRider = quickSim('halfpipe', inputs, { riderMassKg: lightMass });
      var heavyRider = quickSim('halfpipe', inputs, { riderMassKg: heavyMass });
      facts = { lightMass: lightMass, heavyMass: heavyMass, lightHeight: peakReachM(lightRider), heavyHeight: peakReachM(heavyRider) };
      correct = compareValues(facts.lightHeight, facts.heavyHeight, 0.005);
      tryPatch = halfpipePromptPatch(promptId, sim);
    } else if (promptId === 'hp_moon') {
      var earth = quickSim('halfpipe', inputs, { gravity: 9.81 });
      var moon = quickSim('halfpipe', inputs, { gravity: 1.62 });
      facts = { earthHeight: peakReachM(earth), moonHeight: peakReachM(moon), earthTime: earth.airTime, moonTime: moon.airTime };
      correct = compareValues(facts.earthHeight, facts.moonHeight, 0.005);
      tryPatch = halfpipePromptPatch(promptId, sim);
    } else if (promptId === 'hp_friction') {
      var coast = quickSim('halfpipe', inputs, { pumps: 0 });
      var turn = coast.turns && coast.turns.length ? coast.turns[0] : null;
      facts = {
        drop: coast.dropHeightM,
        turnHeight: turn ? turn.y : coast.dropHeightM,
        heat: turn ? halfpipeNodeAt(coast.nodes, turn.t).q : 0,
        mu: coast.rollingMu,
        surfaceId: coast.surface.id
      };
      correct = compareValues(facts.drop, facts.turnHeight, 0.0001);
      tryPatch = halfpipePromptPatch(promptId, sim);
    } else if (promptId === 'hp_spin') {
      var open = quickSim('halfpipe', inputs, { bodyPositionId: 'open' });
      var tuck = quickSim('halfpipe', inputs, { bodyPositionId: 'tuck' });
      facts = {
        openHeight: peakReachM(open),
        tuckHeight: peakReachM(tuck),
        openOmega: open.airSpinRate,
        tuckOmega: tuck.airSpinRate,
        openL: open.angularMomentum,
        tuckL: tuck.angularMomentum
      };
      correct = compareValues(facts.openHeight, facts.tuckHeight, 0.005);
      tryPatch = halfpipePromptPatch(promptId, sim);
    } else if (promptId === 'gap_weight') {
      var apexProgress = clamp((sim.approachTime + sim.peakTime) / sim.motionDuration, 0, 1);
      var apex = sampleGapJump(sim, apexProgress);
      facts = { weight: apex.weightN, support: apex.supportForceN, air: apex.airForceMagnitudeN };
      correct = apex.supportForceN > 0.000001 ? 'upward' : 'weight';
      tryProgress = apexProgress;
    } else if (promptId === 'gap_45') {
      var best = sim.airDrag ? bestGapAngle(sim) : { angle: 45, range: sim.rangeIdealM, range45: sim.rangeIdealM };
      facts = { bestAngle: best.angle, bestRange: best.range, range45: best.range45 };
      correct = Math.abs(best.angle - 45) < 0.05 ? 'exact' : (best.angle < 45 ? 'below' : 'above');
      tryPatch = { angleDeg: Math.round(best.angle) === 45 ? 44 : Math.round(best.angle) };
    } else if (promptId === 'gap_safe') {
      var peakG = getLandingPeakG(sim);
      facts = { peakG: peakG, landed: !!sim.hasLandingContact, absorption: sim.landingCompressionM };
      correct = !sim.hasLandingContact ? 'miss' : (peakG < 4 ? 'safe' : 'hard');
      tryPatch = sim.hasLandingContact ? { landingCompressionM: peakG < 4 ? 0.15 : 0.8 } : null;
    } else if (promptId === 'gap_mass') {
      var lightJump = quickSim('gap', inputs, { riderMassKg: lightMass });
      var heavyJump = quickSim('gap', inputs, { riderMassKg: heavyMass });
      facts = { lightMass: lightMass, heavyMass: heavyMass, lightRange: lightJump.rangeM, heavyRange: heavyJump.rangeM };
      var jumpChange = compareValues(facts.lightRange, facts.heavyRange, 0.0005);
      correct = jumpChange === 'higher' ? 'farther' : (jumpChange === 'lower' ? 'shorter' : 'same');
      tryPatch = { riderMassKg: sim.riderMassKg === heavyMass ? lightMass : heavyMass };
    } else if (promptId === 'flat_stop') {
      facts = { topSpeed: sim.topSpeed, stopDistance: sim.stopDistanceM, friction: sim.frictionN, mu: sim.rollingMu, push: sim.pushForceN };
      correct = sim.moves ? 'slows' : 'still';
      tryPatch = { surfaceId: 'wax' };
    } else if (promptId === 'flat_mass') {
      var lightPush = quickSim('flat', inputs, { riderMassKg: lightMass });
      var heavyPush = quickSim('flat', inputs, { riderMassKg: heavyMass });
      facts = { lightMass: lightMass, heavyMass: heavyMass, lightDistance: lightPush.stopDistanceM, heavyDistance: heavyPush.stopDistanceM };
      var stopChange = compareValues(facts.lightDistance, facts.heavyDistance, 0.002);
      correct = stopChange === 'higher' ? 'farther' : (stopChange === 'lower' ? 'shorter' : 'same');
      tryPatch = { riderMassKg: sim.riderMassKg === heavyMass ? lightMass : heavyMass };
    } else if (promptId === 'flat_double') {
      var basePush = sim.pushForceN <= 200 ? sim.pushForceN : sim.pushForceN / 2;
      var one = quickSim('flat', inputs, { pushForceN: basePush });
      var two = quickSim('flat', inputs, { pushForceN: basePush * 2 });
      var ratio = one.stopDistanceM > 0.000001 ? two.stopDistanceM / one.stopDistanceM : Infinity;
      facts = { push: basePush, doublePush: basePush * 2, distance: one.stopDistanceM, doubleDistance: two.stopDistanceM, ratio: Number.isFinite(ratio) ? ratio : null };
      correct = Math.abs(ratio - 2) <= 0.02 ? 'double' : (ratio > 2 ? 'more' : 'less');
      tryPatch = { pushForceN: sim.pushForceN === basePush ? basePush * 2 : basePush };
    }
    Object.keys(facts).forEach(function(key) {
      if (typeof facts[key] === 'number') facts[key] = Number.isFinite(facts[key]) ? Number(facts[key].toPrecision(6)) : null;
    });
    return { promptId: promptId, correct: correct, facts: facts, tryPatch: tryPatch, tryProgress: tryProgress };
  }

  function judgePrediction(promptId, choice, evaluation) {
    var prompt = _safeOwnGet(PREDICTION_PROMPTS, promptId, null);
    if (!prompt || !evaluation) return null;
    var matched = choice === evaluation.correct;
    return {
      matched: matched,
      misconception: matched ? null : (prompt.misconceptions[choice] || null)
    };
  }

  // ---- P3-3 guided investigations. Each plan step is a setup patch. ----
  var HALFPIPE_BASE = { mode: 'halfpipe', vehicle: 'skate', gravity: 9.81, riderMassKg: 62, rampDepthM: 2.4, surfaceId: 'standard',
    pumps: 0, pumpTimingId: 'bottom', dropHeightM: 2.4, bodyPositionId: 'neutral', rotationTarget: 0, spinRate: 0 };
  var GAP_BASE = { mode: 'gap', vehicle: 'skate', gravity: 9.81, riderMassKg: 62, speedMph: 20, angleDeg: 35, gapFt: 15,
    windId: 'calm', airDrag: true, landingCompressionM: LANDING_COMPRESSION_M };
  var FLAT_BASE = { mode: 'flat', vehicle: 'skate', gravity: 9.81, riderMassKg: 62, surfaceId: 'standard', pushForceN: 200 };

  function planSteps(base, vary, values, extra) {
    return values.map(function(value) {
      var patch = _safeMerge(base, extra);
      patch[vary] = value;
      return { patch: patch, vary: vary, value: value };
    });
  }

  var INVESTIGATIONS = [
    { id: 'ke_speed_mass', ngss: 'MS-PS3-1', x: 'launchSpeedSq', y: 'launchKE', altX: 'mass',
      steps: planSteps(GAP_BASE, 'speedMph', [10, 15, 20, 25]).concat(planSteps(GAP_BASE, 'riderMassKg', [40, 85, 110])) },
    { id: 'pe_height', ngss: 'MS-PS3-2', x: 'dropHeight', y: 'startPE', altY: 'bottomKE', speed: 10,
      steps: planSteps(HALFPIPE_BASE, 'dropHeightM', [0.6, 1.2, 1.8, 2.4]) },
    { id: 'energy_where', ngss: 'MS-PS3-5', x: 'mu', y: 'firstPassHeat', altY: 'heat', speed: 10,
      steps: planSteps(HALFPIPE_BASE, 'surfaceId', ['wax', 'standard', 'rough']) },
    { id: 'net_force', ngss: 'HS-PS2-1', x: 'netForce', y: 'pushAccel',
      steps: planSteps(FLAT_BASE, 'pushForceN', [100, 200, 300, 400]).concat(planSteps(FLAT_BASE, 'riderMassKg', [100], { pushForceN: 300 })) },
    { id: 'landing_design', ngss: 'HS-PS2-3', x: 'absorption', y: 'landingLoad',
      steps: planSteps(GAP_BASE, 'landingCompressionM', [0.1, 0.3, 0.5, 0.7, 0.9], { speedMph: 19, angleDeg: 30, gapFt: 20 }) },
    { id: 'tuck_open', ngss: 'Beyond NGSS · L = Iω', x: 'inverseInertia', y: 'airSpin', altX: 'inertia', altY: 'angMomentum',
      steps: planSteps(HALFPIPE_BASE, 'bodyPositionId', ['open', 'neutral', 'tuck'], { pumps: 3, spinRate: 260, rotationTarget: 180 }) },
    { id: 'range_angle', ngss: 'HS-PS2-1 extension · 2-D projectile', x: 'angle', y: 'range', group: 'dragOn',
      steps: planSteps(GAP_BASE, 'angleDeg', [25, 35, 45, 55, 65]).concat(planSteps(GAP_BASE, 'angleDeg', [25, 45, 65], { airDrag: false })) }
  ];

  function getInvestigation(id) {
    for (var index = 0; index < INVESTIGATIONS.length; index++) {
      if (INVESTIGATIONS[index].id === id) return INVESTIGATIONS[index];
    }
    return null;
  }

  // Index of the plan step this state matches, or -1.
  function matchPlanStep(investigation, state) {
    if (!investigation || !state) return -1;
    for (var index = 0; index < investigation.steps.length; index++) {
      var patch = investigation.steps[index].patch;
      var matches = Object.keys(patch).every(function(key) {
        var want = patch[key];
        var have = key === 'airDrag' ? state[key] !== false : state[key];
        return typeof want === 'number' ? Math.abs(Number(have) - want) < 0.000001 : have === want;
      });
      if (matches) return index;
    }
    return -1;
  }

  // ---- Stage C P4-1 missions. Each one is checked from a finished model run;
  // the setup patch only opens the right scene and never solves the task. ----
  var MISSION_AIR_TARGET_M = 0.5;
  var MISSION_SMALL_DROP_M = 1.2;
  var MISSION_SMALL_DROP_AIR_M = 0.8;
  var MISSION_TUCK_MAX_SPIN = 330;
  var MISSION_FLAT_TARGET_M = 6;
  var MISSION_ROUGH_MIN_PUSH_N = 150;
  var MISSION_ROUGH_MAX_STOP_M = 3;
  var MISSION_GAP_FT = 20;
  var MISSION_MAX_LANDING_G = 4;
  var MISSION_GUESS_TOLERANCE_PCT = 10;
  var MISSIONS = [
    { id: 'spin_540', mode: 'halfpipe', xp: 20, setup: { mode: 'halfpipe', rotationTarget: 540 } },
    { id: 'tuck_360', mode: 'halfpipe', xp: 20, setup: { mode: 'halfpipe', rotationTarget: 360 } },
    { id: 'fewest_pumps', mode: 'halfpipe', xp: 20, setup: { mode: 'halfpipe', rotationTarget: 0, spinRate: 0 } },
    { id: 'small_drop_air', mode: 'halfpipe', xp: 25, setup: { mode: 'halfpipe', dropHeightM: MISSION_SMALL_DROP_M, rotationTarget: 0, spinRate: 0 } },
    { id: 'moon_hang', mode: 'halfpipe', xp: 20, guess: true, setup: { mode: 'halfpipe', gravity: 1.62 } },
    { id: 'flat_target', mode: 'flat', xp: 15, setup: { mode: 'flat' } },
    { id: 'rough_stop', mode: 'flat', xp: 15, setup: { mode: 'flat', surfaceId: 'rough' } },
    { id: 'gap_drag', mode: 'gap', xp: 20, setup: { mode: 'gap', gapFt: MISSION_GAP_FT, airDrag: true, windId: 'calm' } },
    { id: 'soft_landing', mode: 'gap', xp: 25, setup: { mode: 'gap', gapFt: MISSION_GAP_FT, speedMph: 19, angleDeg: 30, landingCompressionM: 0.1, airDrag: true, windId: 'calm' } },
    { id: 'crosswind_lane', mode: 'gap', xp: 20, setup: { mode: 'gap', windId: 'cross_right', airDrag: true } }
  ];

  function getMission(id) {
    for (var index = 0; index < MISSIONS.length; index++) {
      if (MISSIONS[index].id === id) return MISSIONS[index];
    }
    return null;
  }

  // Fewest pumps (0..sim.pumps) that still reach targetM of air, by re-running
  // the same setup; null if none does.
  function missionMinPumps(sim, targetM) {
    var inputs = sim.inputs || {};
    for (var pumps = 0; pumps <= finite(sim.pumps, 0); pumps++) {
      var trial = pumps === sim.pumps ? sim : quickSim('halfpipe', inputs, { pumps: pumps });
      if (trial.hasAir && trial.hAir >= targetM - 1e-9) return pumps;
    }
    return null;
  }

  // A typed hang-time guess as a number above 0 s, else null.
  function hangGuessOf(value) {
    if (value == null || typeof value === 'object' || String(value).trim() === '') return null;
    var guess = Number(value);
    return Number.isFinite(guess) && guess > 0 ? guess : null;
  }

  // { id, done, value, reason } for one finished run. info.guess is the
  // hang-time prediction typed before the run (moon_hang only).
  function checkMission(id, sim, info) {
    var mission = getMission(id);
    if (!mission || !sim) return null;
    info = info || {};
    var result = { id: id, done: false, value: null, reason: 'not_yet' };
    if (sim.mode !== mission.mode) {
      result.reason = 'mode';
      return result;
    }
    if (id === 'spin_540') {
      result.value = sim.hasAir ? Math.round(finite(sim.completed, 0)) : 0;
      result.done = !!sim.runSuccessful && sim.landingHalfTurns === 3;
    } else if (id === 'tuck_360') {
      result.value = Math.round(finite(sim.spinRate, 0));
      var landed360 = !!sim.runSuccessful && sim.landingHalfTurns === 2;
      result.done = landed360 && sim.spinRate <= MISSION_TUCK_MAX_SPIN + 1e-9;
      if (landed360 && !result.done) result.reason = 'too_fast';
    } else if (id === 'fewest_pumps') {
      result.value = sim.pumps;
      if (sim.hasAir && sim.hAir >= MISSION_AIR_TARGET_M - 1e-9) {
        result.done = missionMinPumps(sim, MISSION_AIR_TARGET_M) === sim.pumps;
        if (!result.done) result.reason = 'fewer_possible';
      }
    } else if (id === 'small_drop_air') {
      result.value = sim.hasAir ? sim.hAir : 0;
      result.done = sim.dropHeightM <= MISSION_SMALL_DROP_M + 1e-9 && !!sim.hasAir && sim.hAir >= MISSION_SMALL_DROP_AIR_M - 1e-9;
    } else if (id === 'moon_hang') {
      result.value = sim.airTime;
      var guess = hangGuessOf(info.guess);
      var hasGuess = guess !== null;
      if (Math.abs(sim.gravity - 1.62) > 1e-6) result.reason = 'not_moon';
      else if (!sim.hasAir) result.reason = 'no_air';
      else if (!hasGuess) result.reason = 'no_guess';
      else {
        result.guessErrorPct = Math.abs(guess - sim.airTime) / Math.max(0.000001, sim.airTime) * 100;
        result.done = result.guessErrorPct <= MISSION_GUESS_TOLERANCE_PCT;
        if (!result.done) result.reason = 'guess_off';
      }
    } else if (id === 'flat_target') {
      result.value = sim.moves ? sim.stopDistanceM : 0;
      result.done = !!sim.moves && Math.abs(sim.stopDistanceM - MISSION_FLAT_TARGET_M) <= 1;
    } else if (id === 'rough_stop') {
      result.value = sim.moves ? sim.stopDistanceM : 0;
      result.done = !!sim.surface && sim.surface.id === 'rough' && sim.pushForceN >= MISSION_ROUGH_MIN_PUSH_N - 1e-9 &&
        !!sim.moves && sim.stopDistanceM <= MISSION_ROUGH_MAX_STOP_M;
    } else if (id === 'gap_drag') {
      result.value = sim.rangeFt;
      result.done = !!sim.airDrag && sim.gapFt >= MISSION_GAP_FT - 1e-9 && !!sim.runSuccessful;
    } else if (id === 'soft_landing') {
      result.value = sim.hasLandingContact ? getLandingPeakG(sim) : null;
      result.done = sim.gapFt >= MISSION_GAP_FT - 1e-9 && !!sim.runSuccessful && !!sim.hasLandingContact &&
        getLandingPeakG(sim) < MISSION_MAX_LANDING_G;
    } else if (id === 'crosswind_lane') {
      result.value = Math.abs(finite(sim.crossDriftFt, 0));
      result.done = !!sim.airDrag && !!sim.wind && Math.abs(sim.wind.zMps) > 0 && !!sim.runSuccessful;
    }
    if (result.done) result.reason = 'done';
    return result;
  }

  // Saved log rows that can be shown (a damaged save may hold null or text).
  function logEntriesOf(list) {
    return Array.isArray(list) ? list.filter(function(entry) { return !!entry && typeof entry === 'object' && !Array.isArray(entry); }) : [];
  }

  // ---- Stage D: teacher locks that rule a mission or a plan step out. ----
  function hasTeacherLock(locks, key) {
    return !!locks && typeof locks === 'object' && _isSafeKey(key) && TEACHER_LOCK_KEYS.indexOf(key) !== -1 &&
      Object.prototype.hasOwnProperty.call(locks, key) && locks[key] != null;
  }
  function lockValueMatches(key, locked, wanted) {
    if (key === 'airDrag' || key === 'estimateChallenge') return (locked !== false) === (wanted !== false);
    if (key === 'mode') return (locked === 'gap' || locked === 'flat' ? locked : 'halfpipe') === wanted;
    if (typeof wanted === 'number') return Math.abs(Number(locked) - wanted) < 0.000001;
    return locked === wanted;
  }
  // Settings a mission cannot be done without. Found by searching every free
  // setting with the model (stage D probes); flat missions are searched live.
  var MISSION_LOCK_NEEDS = {
    moon_hang: { gravity: [1.62], estimateChallenge: [true] },
    rough_stop: { surfaceId: ['rough'] },
    small_drop_air: { surfaceId: ['wax', 'standard'] },
    gap_drag: { airDrag: [true] },
    crosswind_lane: { airDrag: [true], windId: ['cross_left', 'cross_right'] }
  };
  var FLAT_FEASIBLE_CACHE = Object.create(null);
  function flatMissionPossible(id, locks) {
    var keys = ['gravity', 'riderMassKg', 'vehicle', 'surfaceId'];
    var cacheKey = id + '|' + keys.map(function(key) { return hasTeacherLock(locks, key) ? String(locks[key]) : '*'; }).join('|');
    if (Object.prototype.hasOwnProperty.call(FLAT_FEASIBLE_CACHE, cacheKey)) return FLAT_FEASIBLE_CACHE[cacheKey];
    function options(key, all) { return hasTeacherLock(locks, key) ? [locks[key]] : all; }
    var possible = false;
    options('gravity', [9.81, 3.71, 1.62]).forEach(function(gravity) {
      options('riderMassKg', [35, 50, 62, 80, 95, 110]).forEach(function(mass) {
        options('vehicle', ['skate', 'bmx']).forEach(function(vehicle) {
          options('surfaceId', ['wax', 'standard', 'rough']).forEach(function(surfaceId) {
            for (var push = 20; push <= 400 && !possible; push += 10) {
              var trial = simFlatGround({ pushForceN: push, gravity: gravity, riderMassKg: mass, vehicle: vehicle, surfaceId: surfaceId });
              if (checkMission(id, trial).done) possible = true;
            }
          });
        });
      });
    });
    FLAT_FEASIBLE_CACHE[cacheKey] = possible;
    return possible;
  }
  // Lock keys that make this mission impossible ([] if none do).
  function missionLockConflicts(id, locks) {
    var mission = getMission(id);
    if (!mission || !locks || typeof locks !== 'object') return [];
    var needs = _safeMerge({ mode: [mission.mode] }, _safeOwnGet(MISSION_LOCK_NEEDS, id, null));
    var conflicts = Object.keys(needs).filter(function(key) {
      return hasTeacherLock(locks, key) && !needs[key].some(function(wanted) { return lockValueMatches(key, locks[key], wanted); });
    });
    if (conflicts.length) return conflicts;
    // A BMX on rough concrete never gets the 1 s of air a slow-spin 360 needs.
    if (id === 'tuck_360' && hasTeacherLock(locks, 'vehicle') && locks.vehicle === 'bmx' &&
        hasTeacherLock(locks, 'surfaceId') && locks.surfaceId === 'rough') return ['vehicle', 'surfaceId'];
    if (mission.mode === 'flat' && !flatMissionPossible(id, locks)) {
      return ['gravity', 'riderMassKg', 'vehicle', 'surfaceId'].filter(function(key) { return hasTeacherLock(locks, key); });
    }
    return [];
  }
  // Lock keys that stop a plan step from being set up ([] if none do).
  function planStepLockConflicts(step, locks) {
    if (!step || !step.patch) return [];
    return Object.keys(step.patch).filter(function(key) {
      return hasTeacherLock(locks, key) && !lockValueMatches(key, locks[key], step.patch[key]);
    });
  }
  function investigationLockConflicts(id, locks) {
    var investigation = getInvestigation(id);
    var conflicts = [];
    (investigation ? investigation.steps : []).forEach(function(step) {
      planStepLockConflicts(step, locks).forEach(function(key) { if (conflicts.indexOf(key) === -1) conflicts.push(key); });
    });
    return conflicts;
  }

  // ---- Stage C P4-2 scaffold level: Simple (6-8), Standard (9-10), Extended
  // (11-12 / AP). ctx.gradeBand is 'k2' | 'g35' | 'g68' | 'g912'; grades 11
  // and 12 are told apart from 9 and 10 by ctx.gradeLevel. ----
  var SCAFFOLD_LEVELS = ['simple', 'standard', 'extended'];
  function scaffoldLevelFor(gradeBand, gradeLevel, override) {
    if (SCAFFOLD_LEVELS.indexOf(override) !== -1) return override;
    var band = String(gradeBand || '').toLowerCase();
    if (band === 'k2' || band === 'g35' || band === 'g68') return 'simple';
    if (band === 'g912') {
      return /\b(11|12)(th)?\b|college|graduate|university|\bap\b/i.test(String(gradeLevel || '')) ? 'extended' : 'standard';
    }
    return 'standard';
  }

  // ---- Stage C P5-1 sonification, adapted from stem_tool_physics.js
  // physSonifyPlan: pitch follows height on a log scale (speed on flat
  // ground, which has no height), pan follows x, clicks mark landings. Times
  // are model seconds divided by the playback speed, so the sound stays in
  // step with the animation. ----
  var SK_SONIFY = { fMin: 220, fMax: 880, panMax: 0.8, maxSamples: 240, perSecond: 30, landingHz: 150, takeoffHz: 200, stopHz: 120 };
  function skateSonifyPlan(sim, opts) {
    opts = opts || {};
    if (!sim || !(finite(sim.motionDuration, 0) > 0)) return null;
    var speed = finite(opts.speed, 1) > 0 ? finite(opts.speed, 1) : 1;
    var from = clamp(finite(opts.fromProgress, 0), 0, 1);
    var total = sim.motionDuration;
    var startT = from * total;
    if (total - startT < 0.000001) return null;
    var byHeight = sim.mode !== 'flat';
    // Whole-run extents, so a plan that starts mid-run uses the same scale.
    var minY = Infinity;
    var maxY = -Infinity;
    var minX = Infinity;
    var maxX = -Infinity;
    var maxV = 0;
    for (var e = 0; e <= 200; e++) {
      var probe = sampleModel(sim, e / 200);
      minY = Math.min(minY, finite(probe.y, 0));
      maxY = Math.max(maxY, finite(probe.y, 0));
      minX = Math.min(minX, finite(probe.x, 0));
      maxX = Math.max(maxX, finite(probe.x, 0));
      maxV = Math.max(maxV, finite(probe.speedMps, 0));
    }
    var floorY = sim.mode === 'gap' ? Math.min(0, minY) : 0;
    var ref = byHeight ? Math.max(0.5, maxY - floorY) : Math.max(0.1, maxV);
    var ratio = SK_SONIFY.fMax / SK_SONIFY.fMin;
    function freqAt(sample) {
      var value = byHeight ? finite(sample.y, 0) - floorY : finite(sample.speedMps, 0);
      return SK_SONIFY.fMin * Math.pow(ratio, clamp(value / ref, 0, 1));
    }
    function panAt(sample) {
      var x = finite(sample.x, 0);
      if (sim.mode === 'halfpipe') return clamp(SK_SONIFY.panMax * x / HALFPIPE_HALF_WIDTH_M, -SK_SONIFY.panMax, SK_SONIFY.panMax);
      return maxX - minX > 0.000001 ? SK_SONIFY.panMax * (2 * clamp((x - minX) / (maxX - minX), 0, 1) - 1) : 0;
    }
    var count = Math.max(2, Math.min(SK_SONIFY.maxSamples, Math.ceil((total - startT) * SK_SONIFY.perSecond) + 1));
    var samples = [];
    for (var i = 0; i < count; i++) {
      var modelT = startT + (total - startT) * i / (count - 1);
      var sample = sampleModel(sim, modelT / total);
      samples.push({ t: (modelT - startT) / speed, modelT: modelT, freq: freqAt(sample), pan: panAt(sample) });
    }
    var events = [];
    if (sim.mode === 'halfpipe') {
      (sim.airs || []).forEach(function(air) {
        events.push({ kind: 'takeoff', modelT: air.takeoffT, freq: SK_SONIFY.takeoffHz });
        if (Number.isFinite(air.landT)) events.push({ kind: 'landing', modelT: air.landT, freq: SK_SONIFY.landingHz });
      });
    } else if (sim.mode === 'gap') {
      events.push({ kind: 'takeoff', modelT: sim.approachTime, freq: SK_SONIFY.takeoffHz });
      if (sim.hasLandingContact || sim.hasTerrainContact) {
        events.push({ kind: 'landing', modelT: sim.approachTime + sim.airTime, freq: SK_SONIFY.landingHz });
      }
    } else if (sim.moves) {
      events.push({ kind: 'stop', modelT: total, freq: SK_SONIFY.stopHz });
    }
    var cues = events.filter(function(cue) {
      return Number.isFinite(cue.modelT) && cue.modelT >= startT - 0.000001 && cue.modelT <= total + 0.000001;
    }).map(function(cue) {
      return { t: Math.max(0, cue.modelT - startT) / speed, modelT: cue.modelT, kind: cue.kind, freq: cue.freq };
    }).sort(function(a, b) { return a.t - b.t; });
    return {
      duration: (total - startT) / speed,
      samples: samples,
      cues: cues,
      pitchFollows: byHeight ? 'height' : 'speed',
      reference: ref,
      speed: speed,
      fromProgress: from
    };
  }

  // Schedules a plan on a Web Audio context (same shape as physSonifyPlay).
  // Returns { duration, stop } or null; onEnd runs once.
  function skateSonifyPlay(plan, ac, onEnd) {
    if (!plan || !ac || typeof ac.createOscillator !== 'function' || typeof ac.createGain !== 'function') return null;
    var nodes = [];
    var ended = false;
    var timer = null;
    function finish() {
      if (ended) return;
      ended = true;
      if (timer) clearTimeout(timer);
      if (typeof onEnd === 'function') { try { onEnd(); } catch (err) {} }
    }
    try {
      var t0 = ac.currentTime + 0.06;
      var end = t0 + plan.duration;
      var osc = ac.createOscillator();
      var gain = ac.createGain();
      var pan = typeof ac.createStereoPanner === 'function' ? ac.createStereoPanner() : null;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(plan.samples[0].freq, t0);
      if (pan) pan.pan.setValueAtTime(plan.samples[0].pan, t0);
      for (var i = 1; i < plan.samples.length; i++) {
        osc.frequency.exponentialRampToValueAtTime(plan.samples[i].freq, t0 + plan.samples[i].t);
        if (pan) pan.pan.linearRampToValueAtTime(plan.samples[i].pan, t0 + plan.samples[i].t);
      }
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(0.08, t0 + 0.04);
      gain.gain.setValueAtTime(0.08, Math.max(t0 + 0.05, end - 0.06));
      gain.gain.exponentialRampToValueAtTime(0.0001, end + 0.05);
      osc.connect(gain);
      if (pan) { gain.connect(pan); pan.connect(ac.destination); } else gain.connect(ac.destination);
      osc.start(t0);
      osc.stop(end + 0.08);
      nodes.push({ osc: osc, gain: gain });
      plan.cues.forEach(function(cue) {
        var o = ac.createOscillator();
        var g = ac.createGain();
        var at = t0 + cue.t;
        var length = cue.kind === 'landing' ? 0.05 : 0.08;
        o.type = cue.kind === 'landing' ? 'square' : 'triangle';
        o.frequency.setValueAtTime(cue.freq, at);
        g.gain.setValueAtTime(cue.kind === 'landing' ? 0.09 : 0.05, at);
        g.gain.exponentialRampToValueAtTime(0.001, at + length);
        o.connect(g);
        g.connect(ac.destination);
        o.start(at);
        o.stop(at + length + 0.02);
        nodes.push({ osc: o, gain: g });
      });
      timer = setTimeout(finish, (plan.duration + 0.4) * 1000);
    } catch (err) {
      finish();
      return null;
    }
    return {
      duration: plan.duration,
      stop: function() {
        if (ended) return;
        nodes.forEach(function(node) {
          try { node.gain.gain.cancelScheduledValues(0); node.gain.gain.setValueAtTime(0.0001, ac.currentTime); } catch (err) {}
          try { node.osc.stop(); } catch (err) {}
          try { node.osc.disconnect(); } catch (err) {}
        });
        finish();
      }
    };
  }

  // Free-body diagram label spots: each label sits past its arrow's tip; a label that would land on one already
  // placed (equal, parallel forces such as mg and ΣF at the peak) moves to the other side of the shaft or further out.
  function fbdLabelLayout(arrows, center) {
    var placed = [];
    return (arrows || []).map(function(arrow) {
      var length = Math.sqrt(arrow.dx * arrow.dx + arrow.dy * arrow.dy);
      var ux = length > 0 ? arrow.dx / length : 0;
      var uy = length > 0 ? arrow.dy / length : 0;
      var tipX = center + arrow.dx;
      var tipY = center + arrow.dy;
      var halfW = Math.max(8, String(arrow.label || '').length * 5) + 3;
      var side = Math.abs(ux) < 0.3 ? 10 : 0;
      var candidates = [
        { x: tipX + ux * 12 + side, y: tipY + uy * 12 + 4 },
        { x: tipX + ux * 12 - uy * (halfW + 6), y: tipY + uy * 12 + 4 + ux * 16 },
        { x: tipX + ux * 12 + uy * (halfW + 6), y: tipY + uy * 12 + 4 - ux * 16 },
        { x: tipX + ux * 28 + side, y: tipY + uy * 28 + 4 }
      ];
      var clear = function(spot) {
        return placed.every(function(other) { return Math.abs(spot.x - other.x) >= spot.halfW + other.halfW || Math.abs(spot.y - other.y) >= 14; });
      };
      var pick = null;
      for (var i = 0; i < candidates.length && !pick; i++) {
        candidates[i].halfW = halfW;
        if (clear(candidates[i])) pick = candidates[i];
      }
      if (!pick) pick = candidates[0];
      placed.push(pick);
      return { x: pick.x, y: pick.y };
    });
  }

  // Timeline tick names, left to right: [{ left, right }] in px. Returns a row per name: 0 (first row),
  // 1 (second row) or -1 (no room on either row: the tick stays, the name hides).
  function phaseTickRows(spans, gap) {
    var space = finite(gap, 6);
    var rowEnd = [-Infinity, -Infinity];
    return (spans || []).map(function(span) {
      if (!span || !(span.right > span.left)) return 0;
      for (var row = 0; row < rowEnd.length; row++) {
        if (span.left >= rowEnd[row] + space) { rowEnd[row] = span.right; return row; }
      }
      return -1;
    });
  }
  // Where each name sits: centered on its tick, but the first starts at its tick, the last ends at its tick, and a
  // name that would run past either end of the track is pinned the same way. ticks: [{ x, w }] in px.
  function phaseTickSpans(ticks, trackLeft, trackRight) {
    var list = ticks || [];
    return list.map(function(tick, index) {
      if (!tick || !(tick.w > 0)) return null;
      var align = 'center';
      if (index === 0 || tick.x - tick.w / 2 < trackLeft) align = 'start';
      else if (index === list.length - 1 || tick.x + tick.w / 2 > trackRight) align = 'end';
      var left = align === 'start' ? tick.x : (align === 'end' ? tick.x - tick.w : tick.x - tick.w / 2);
      return { left: left, right: left + tick.w, align: align };
    });
  }
  function layoutPhaseTicks(container) {
    if (!container || !container.querySelectorAll || !container.getBoundingClientRect) return;
    var markers = Array.prototype.slice.call(container.querySelectorAll('.sk-phase-marker'));
    var track = container.getBoundingClientRect();
    var spans = phaseTickSpans(markers.map(function(marker) {
      var name = marker.querySelector('small');
      var rect = name && name.getBoundingClientRect ? name.getBoundingClientRect() : null;
      var share = parseFloat(marker.style && marker.style.left) / 100;
      return rect && rect.width > 0 && Number.isFinite(share) ? { x: track.left + share * track.width, w: rect.width } : null;
    }), track.left, track.right);
    var rows = phaseTickRows(spans, 6);
    var twoRows = false;
    markers.forEach(function(marker, index) {
      var span = spans[index];
      marker.classList.toggle('is-start-align', !!span && span.align === 'start');
      marker.classList.toggle('is-end-align', !!span && span.align === 'end');
      marker.classList.toggle('is-row2', rows[index] === 1);
      marker.classList.toggle('is-crowded', rows[index] === -1);
      if (rows[index] === 1) twoRows = true;
    });
    container.classList.toggle('has-row2', twoRows);
    if (container.parentElement) container.parentElement.classList.toggle('sk-ticks-two-rows', twoRows);
  }

  // ---- Wave 34 Pure Physics Engines (Drag Projectile RK2, Work-Energy Braking, Offline Coach) ----
  var W34_BRAKE_SURFACES = {
    wood: { id: 'wood', label: 'Wood', mu: 0.012 },
    concrete: { id: 'concrete', label: 'Concrete', mu: 0.025 },
    wet: { id: 'wet', label: 'Wet', mu: 0.045 }
  };

  function _w34IntegrateDragFlight(speedMps, angleDeg, totalMassKg, dropHeightM, dragCoeffArea, gravity, collectPath) {
    var rad = clamp(finite(angleDeg, 45), 5, 85) * Math.PI / 180;
    var vx = speedMps * Math.cos(rad);
    var vy = speedMps * Math.sin(rad);
    var x = 0;
    var y = 0;
    var t = 0;
    var floorY = -Math.max(0, dropHeightM);
    var kOverM = (0.5 * AIR_DENSITY * Math.max(0, dragCoeffArea)) / Math.max(1, totalMassKg);
    var gSafe = Math.max(0.2, gravity);
    var vacFlightTimeS = (vy + Math.sqrt(Math.max(0, vy * vy + 2 * gSafe * Math.max(0, dropHeightM)))) / gSafe;
    var dt = 0.005;
    var maxSteps = Math.max(2400, Math.min(12000, Math.ceil((vacFlightTimeS * 1.5) / dt)));
    var peakY = 0;
    var path = collectPath ? [{ t: 0, x: 0, y: 0 }] : null;
    for (var step = 0; step < maxSteps; step++) {
      var v1 = Math.sqrt(vx * vx + vy * vy);
      var ax1 = -kOverM * v1 * vx;
      var ay1 = -gravity - kOverM * v1 * vy;
      var vxMid = vx + 0.5 * dt * ax1;
      var vyMid = vy + 0.5 * dt * ay1;
      var vMid = Math.sqrt(vxMid * vxMid + vyMid * vyMid);
      var axMid = -kOverM * vMid * vxMid;
      var ayMid = -gravity - kOverM * vMid * vyMid;
      var nx = x + dt * vxMid;
      var ny = y + dt * vyMid;
      var nvx = vx + dt * axMid;
      var nvy = vy + dt * ayMid;
      var nt = t + dt;
      if (ny > peakY) peakY = ny;
      if (step > 0 && ny <= floorY && y >= floorY) {
        var frac = (y - floorY) / Math.max(1e-9, y - ny);
        frac = clamp(frac, 0, 1);
        x = x + (nx - x) * frac;
        y = floorY;
        vx = vx + (nvx - vx) * frac;
        vy = vy + (nvy - vy) * frac;
        t = t + dt * frac;
        if (path) path.push({ t: t, x: x, y: y });
        break;
      }
      x = nx; y = ny; vx = nvx; vy = nvy; t = nt;
      if (path && (step % 4 === 0)) path.push({ t: t, x: x, y: y });
    }
    var vEndSq = vx * vx + vy * vy;
    var eStart = 0.5 * totalMassKg * speedMps * speedMps;
    var eEnd = 0.5 * totalMassKg * vEndSq + totalMassKg * gravity * y;
    var dragEnergyLostJ = Math.max(0, eStart - eEnd);
    return {
      rangeM: x,
      flightTimeS: t,
      apexM: peakY,
      impactSpeedMps: Math.sqrt(vEndSq),
      dragEnergyLostJ: dragEnergyLostJ,
      path: path || []
    };
  }

  function analyzeDragProjectile(opts) {
    opts = opts && typeof opts === 'object' ? opts : {};
    var speedMps = clamp(finite(opts.speedMps, 10), 4, 24);
    var angleDeg = clamp(finite(opts.angleDeg, 38), 10, 75);
    var riderMassKg = clamp(finite(opts.riderMassKg, RIDER_KG), 30, 120);
    var totalMassKg = riderMassKg + VEHICLES.skate.mass;
    var dropHeightM = clamp(finite(opts.dropHeightM, 0.8), 0, 4);
    var dragCoeffArea = clamp(finite(opts.dragCoeffArea, 0.38), 0.1, 0.9);
    var gravity = clamp(finite(opts.gravity, G), 1, 25);
    var rad = angleDeg * Math.PI / 180;
    var vx0 = speedMps * Math.cos(rad);
    var vy0 = speedMps * Math.sin(rad);
    var vacuumFlightTimeS = (vy0 + Math.sqrt(vy0 * vy0 + 2 * gravity * dropHeightM)) / gravity;
    var vacuumRangeM = vx0 * vacuumFlightTimeS;
    var levelVacuumRangeM = (speedMps * speedMps * Math.sin(2 * rad)) / gravity;
    var vacuumApexM = (vy0 * vy0) / (2 * gravity);
    var cosOpt = Math.sqrt((speedMps * speedMps + 2 * gravity * dropHeightM) / (2 * (speedMps * speedMps + gravity * dropHeightM)));
    var vacuumOptimalAngleDeg = Math.acos(clamp(cosOpt, 0, 1)) * 180 / Math.PI;
    var vacuumPath = [];
    for (var vi = 0; vi <= 32; vi++) {
      var vt = vacuumFlightTimeS * (vi / 32);
      vacuumPath.push({ t: vt, x: vx0 * vt, y: vy0 * vt - 0.5 * gravity * vt * vt });
    }
    var dragRun = _w34IntegrateDragFlight(speedMps, angleDeg, totalMassKg, dropHeightM, dragCoeffArea, gravity, true);
    var drag45 = _w34IntegrateDragFlight(speedMps, 45, totalMassKg, dropHeightM, dragCoeffArea, gravity, false);
    var bestAngle = 45;
    var bestRange = -Infinity;
    for (var ang = 15; ang <= 65; ang += 1) {
      var probe = _w34IntegrateDragFlight(speedMps, ang, totalMassKg, dropHeightM, dragCoeffArea, gravity, false);
      if (probe.rangeM > bestRange) {
        bestRange = probe.rangeM;
        bestAngle = ang;
      }
    }
    var coarseBest = bestAngle;
    for (var fineAng = Math.max(10, coarseBest - 1); fineAng <= Math.min(70, coarseBest + 1) + 1e-9; fineAng += 0.1) {
      var candidateAng = Math.round(fineAng * 10) / 10;
      var fineProbe = _w34IntegrateDragFlight(speedMps, candidateAng, totalMassKg, dropHeightM, dragCoeffArea, gravity, false);
      if (fineProbe.rangeM > bestRange) {
        bestRange = fineProbe.rangeM;
        bestAngle = candidateAng;
      }
    }
    var sweepAngles = [25, 35, 40, 45, 55];
    var sweepRows = sweepAngles.map(function(a) {
      var ar = a * Math.PI / 180;
      var tv = (speedMps * Math.sin(ar) + Math.sqrt(Math.pow(speedMps * Math.sin(ar), 2) + 2 * gravity * dropHeightM)) / gravity;
      var rv = speedMps * Math.cos(ar) * tv;
      var rd = _w34IntegrateDragFlight(speedMps, a, totalMassKg, dropHeightM, dragCoeffArea, gravity, false).rangeM;
      return { angleDeg: a, vacuumRangeM: rv, dragRangeM: rd, lossPct: rv > 1e-6 ? ((rv - rd) / rv) * 100 : 0 };
    });
    var lightMass = totalMassKg;
    var heavyMass = totalMassKg * 2;
    var lightDragRangeM = dragRun.rangeM;
    var heavyDragRangeM = _w34IntegrateDragFlight(speedMps, angleDeg, heavyMass, dropHeightM, dragCoeffArea, gravity, false).rangeM;
    return {
      inputs: {
        speedMps: speedMps,
        angleDeg: angleDeg,
        riderMassKg: riderMassKg,
        totalMassKg: totalMassKg,
        dropHeightM: dropHeightM,
        dragCoeffArea: dragCoeffArea,
        gravity: gravity
      },
      vacuumRangeM: vacuumRangeM,
      levelVacuumRangeM: levelVacuumRangeM,
      vacuumFlightTimeS: vacuumFlightTimeS,
      vacuumApexM: vacuumApexM,
      vacuumOptimalAngleDeg: vacuumOptimalAngleDeg,
      dragRangeM: dragRun.rangeM,
      dragFlightTimeS: dragRun.flightTimeS,
      dragApexM: dragRun.apexM,
      dragImpactSpeedMps: dragRun.impactSpeedMps,
      dragEnergyLostJ: dragRun.dragEnergyLostJ,
      rangeLossPct: vacuumRangeM > 1e-6 ? Math.max(0, ((vacuumRangeM - dragRun.rangeM) / vacuumRangeM) * 100) : 0,
      optimalDragAngleDeg: bestAngle,
      maxDragRangeM: bestRange,
      dragRangeAt45M: drag45.rangeM,
      lightMassKg: lightMass,
      heavyMassKg: heavyMass,
      lightVacuumRangeM: vacuumRangeM,
      heavyVacuumRangeM: vacuumRangeM,
      lightDragRangeM: lightDragRangeM,
      heavyDragRangeM: heavyDragRangeM,
      vacuumPath: vacuumPath,
      dragPath: dragRun.path,
      sweepRows: sweepRows
    };
  }

  function analyzeBrakingWorkEnergy(opts) {
    opts = opts && typeof opts === 'object' ? opts : {};
    var v0 = clamp(finite(opts.initialSpeedMps, 8), 1, 20);
    var riderMassKg = clamp(finite(opts.riderMassKg, RIDER_KG), 30, 120);
    var totalMassKg = riderMassKg + VEHICLES.skate.mass;
    var surface = _safeOwnGet(W34_BRAKE_SURFACES, opts.surfaceId, W34_BRAKE_SURFACES.concrete);
    var gravity = clamp(finite(opts.gravity, G), 1, 25);
    var mu = surface.mu;
    var initialKeJ = 0.5 * totalMassKg * v0 * v0;
    var normalForceN = totalMassKg * gravity;
    var frictionForceN = mu * normalForceN;
    var decelMps2 = mu * gravity;
    var stoppingDistanceM = (v0 * v0) / Math.max(1e-9, 2 * decelMps2);
    var stoppingTimeS = v0 / Math.max(1e-9, decelMps2);
    var thermalDissipatedJ = frictionForceN * stoppingDistanceM;
    var doubleMassKg = totalMassKg * 2;
    var doubleMassKeJ = 0.5 * doubleMassKg * v0 * v0;
    var doubleMassFrictionN = mu * doubleMassKg * gravity;
    var doubleMassDistanceM = doubleMassKeJ / Math.max(1e-9, doubleMassFrictionN);
    var doubleSpeedDistanceM = (4 * v0 * v0) / Math.max(1e-9, 2 * decelMps2);
    var curvePoints = [];
    for (var ci = 0; ci <= 10; ci++) {
      var frac = ci / 10;
      var xM = stoppingDistanceM * frac;
      var speedMps = v0 * Math.sqrt(Math.max(0, 1 - frac));
      var keJ = initialKeJ * (1 - frac);
      var thermalJ = initialKeJ * frac;
      curvePoints.push({ frac: frac, xM: xM, speedMps: speedMps, keJ: keJ, thermalJ: thermalJ, totalJ: keJ + thermalJ });
    }
    var surfaceComparison = ['wood', 'concrete', 'wet'].map(function(sid) {
      var surf = W34_BRAKE_SURFACES[sid];
      var dec = surf.mu * gravity;
      var dist = (v0 * v0) / Math.max(1e-9, 2 * dec);
      return {
        id: surf.id,
        label: surf.label,
        mu: surf.mu,
        frictionN: surf.mu * normalForceN,
        decelMps2: dec,
        stoppingDistanceM: dist,
        stoppingTimeS: v0 / Math.max(1e-9, dec)
      };
    });
    return {
      inputs: {
        initialSpeedMps: v0,
        riderMassKg: riderMassKg,
        totalMassKg: totalMassKg,
        surfaceId: surface.id,
        surfaceLabel: surface.label,
        mu: mu,
        gravity: gravity
      },
      initialKeJ: initialKeJ,
      normalForceN: normalForceN,
      frictionForceN: frictionForceN,
      decelMps2: decelMps2,
      signedAccelMps2: -decelMps2,
      stoppingDistanceM: stoppingDistanceM,
      stoppingTimeS: stoppingTimeS,
      thermalDissipatedJ: thermalDissipatedJ,
      doubleMassKg: doubleMassKg,
      doubleMassKeJ: doubleMassKeJ,
      doubleMassFrictionN: doubleMassFrictionN,
      doubleMassDistanceM: doubleMassDistanceM,
      doubleMassDistanceRatio: stoppingDistanceM > 1e-9 ? doubleMassDistanceM / stoppingDistanceM : 1,
      doubleSpeedDistanceM: doubleSpeedDistanceM,
      doubleSpeedDistanceRatio: stoppingDistanceM > 1e-9 ? doubleSpeedDistanceM / stoppingDistanceM : 4,
      curvePoints: curvePoints,
      surfaceComparison: surfaceComparison
    };
  }

  function offlinePhysicsCoach(input) {
    input = input && typeof input === 'object' ? input : {};
    var question = String(input.question || '');
    var safety = _skScreenCrisisDetail(question, null, 'stem_skatelab_offline_coach');
    if (safety.crisis) {
      return {
        blocked: true,
        crisis: true,
        nudge: false,
        text: tr('stem.skatelab.w34_coach_paused_safety', 'Offline coach feedback is paused while support resources are shown above.')
      };
    }
    var mode = input.mode === 'flat' ? 'flat' : (input.mode === 'gap' ? 'gap' : 'halfpipe');
    var sim = input.sim && typeof input.sim === 'object' ? input.sim : null;
    var qLower = _skNormalizeCrisisText(question).toLowerCase();
    var keJ = sim ? (mode === 'gap' ? finite(sim.flightKineticEnergyJ, 0) : (mode === 'flat' ? finite(sim.topKineticJ, 0) : finite(sim.finalKineticJ, 0))) : 0;
    var peJ = sim ? (mode === 'gap' ? finite(sim.flightPotentialEnergyJ, 0) : (mode === 'flat' ? 0 : finite(sim.finalPotentialJ, 0))) : 0;
    var thermalJ = sim ? (mode === 'gap' ? finite(sim.aerodynamicDissipationJ, 0) : finite(sim.thermalJ, 0)) : 0;
    var riderWorkJ = sim ? finite(sim.riderWorkJ, 0) : 0;
    var peakG = sim ? (mode === 'gap' ? (sim.hasLandingContact ? finite(getLandingPeakG(sim), 0) : 0) : finite(sim.peakNormalG, 1)) : 1;
    var contactText = !sim ? 'no run loaded'
      : (mode === 'gap'
        ? (sim.runSuccessful ? 'landed safely inside the target zone' : (sim.hasLandingContact ? 'deck contact outside target zone' : 'missed supported landing deck'))
        : (mode === 'flat'
          ? (sim.moves ? ('coasted to a stop in ' + rounded(sim.stopDistanceM, 2) + ' m') : 'static balance — push did not exceed rolling friction')
          : (sim.runSuccessful ? 'safe halfpipe re-entry on target' : (sim.contactSafe ? 'safe re-entry, spin off target' : 'unsafe contact angle'))));
    var baseSummary = fillTemplate(tr('stem.skatelab.w34_coach_ledger_line',
      'Live ledger: KE = {ke} J, PE = {pe} J, thermal/drag dissipation = {heat} J, rider work = {work} J, peak load = {load} g, contact verdict: {verdict}.'), {
      ke: Math.round(keJ),
      pe: Math.round(peJ),
      heat: Math.round(thermalJ),
      work: Math.round(riderWorkJ),
      load: rounded(peakG, 1),
      verdict: contactText
    });
    if (/45|angle|optimal|drag|air|wind/.test(qLower)) {
      var dragInfo = input.dragAnalysis || analyzeDragProjectile({});
      return {
        blocked: false,
        crisis: false,
        nudge: !!safety.nudge,
        text: baseSummary + ' ' + fillTemplate(tr('stem.skatelab.w34_coach_drag_tip',
          'In vacuum on level ground R = v²sin(2θ)/g peaks at 45°, independent of mass. Quadratic drag F_d = ½ρC_dAv² removes speed continuously and takeoff drop Δy extends flight time, so the optimal angle shifts down to {opt}° ({bestR} m vs {r45} m at 45°).'), {
          opt: rounded(dragInfo.optimalDragAngleDeg, 1),
          bestR: rounded(dragInfo.maxDragRangeM, 2),
          r45: rounded(dragInfo.dragRangeAt45M, 2)
        })
      };
    }
    if (/mass|heavy|weight|double|stop|brak|friction|heat|thermal|mu|μ/.test(qLower)) {
      var brkInfo = input.brakingAnalysis || analyzeBrakingWorkEnergy({});
      return {
        blocked: false,
        crisis: false,
        nudge: !!safety.nudge,
        text: baseSummary + ' ' + fillTemplate(tr('stem.skatelab.w34_coach_brake_tip',
          'Work-energy balance gives ½mv₀² = μmgd, so mass cancels on flat ground: a = −μg = {a} m/s² and d = v₀²/(2μg) = {d} m. Doubling mass doubles both initial KE ({k2} J) and friction ({f2} N), leaving stopping distance unchanged, while doubling speed quadruples d.'), {
          a: rounded(brkInfo.signedAccelMps2, 3),
          d: rounded(brkInfo.stoppingDistanceM, 2),
          k2: Math.round(brkInfo.doubleMassKeJ),
          f2: rounded(brkInfo.doubleMassFrictionN, 1)
        })
      };
    }
    if (/land|knee|load|impulse|g-load|force/.test(qLower)) {
      return {
        blocked: false,
        crisis: false,
        nudge: !!safety.nudge,
        text: baseSummary + ' ' + tr('stem.skatelab.w34_coach_load_tip',
          'Landing impulse Δp_y = m|v_y| is fixed by impact speed. Increasing knee absorption distance spreads that momentum change over a longer Δt, cutting peak g-load directly.')
      };
    }
    return {
      blocked: false,
      crisis: false,
      nudge: !!safety.nudge,
      text: baseSummary + ' ' + (mode === 'gap'
        ? tr('stem.skatelab.w34_coach_default_gap', 'Try comparing 45° against lower launch angles with drag on, and verify how takeoff drop Δy shifts the peak below 45°.')
        : tr('stem.skatelab.w34_coach_default_flat', 'Try doubling rider mass at the same coast speed: both K = ½mv² and Q = μmgd double together, keeping stopping distance d = v²/(2μg) constant.'))
    };
  }

  window.__alloSkatePhysicsPure = {
    phaseTickRows: phaseTickRows,
    phaseTickSpans: phaseTickSpans,
    fbdLabelLayout: fbdLabelLayout,
    arrowNameSpots: arrowNameSpots,
    gap3dPhoneRiderPx: function() { return GAP3D_PHONE_RIDER_PX; },
    simHalfpipe: simHalfpipe,
    simGapJump: simGapJump,
    simFlatGround: simFlatGround,
    sampleHalfpipe: sampleHalfpipe,
    sampleGapJump: sampleGapJump,
    sampleFlat: sampleFlat,
    sampleModel: sampleModel,
    runSimulation: runSimulation,
    trickSetupChanged: trickSetupChanged,
    gapSetupChanged: gapSetupChanged,
    gapQuestDone: gapQuestDone,
    halfpipeReadyPose: halfpipeReadyPose,
    readyStartLabelSpot: readyStartLabelSpot,
    ghostPeaksToDraw: ghostPeaksToDraw,
    skipToAirProgress: skipToAirProgress,
    sceneLook: sceneLook,
    sceneTone: sceneTone,
    sceneDayColors: function() { return { sky: SK_DAY_SKY.slice(), ground: SK_DAY_GROUND.slice(), tones: _safePlainCopy(SK_DAY_TONES) }; },
    riderFigure3D: riderFigure3D,
    stageLabel: function(id, level) { return stageLabel(id, level); },
    ghostSimFor: ghostSimFor,
    hydrateSim: hydrateSim,
    simRecord: simRecord,
    halfpipeTrackPoint: halfpipeTrackPoint,
    gapSceneFrame: gapSceneFrame,
    riderPose: riderPose,
    riderScaleFor: riderScaleFor,
    halfTurnAlignmentError: halfTurnAlignmentError,
    forcePixelsPerNewton: forcePixelsPerNewton,
    phaseLabel: phaseLabel,
    trajectoryPointAt: trajectoryPointAt,
    transitionCanvasRotation: transitionCanvasRotation,
    wrappedAngleError: wrappedAngleError,
    halfpipeY: halfpipeY,
    getSurface: getSurface,
    getWind: getWind,
    getBodyPosition: getBodyPosition,
    getPumpTiming: getPumpTiming,
    describeSimulationChange: describeSimulationChange,
    phaseLearningText: phaseLearningText,
    modelAcceleration: modelAcceleration,
    freeBodyDiagram: freeBodyDiagram,
    modelTimeSeries: modelTimeSeries,
    linearFit: linearFit,
    runValues: runValues,
    buildCsv: buildCsv,
    logColumns: LOG_COLUMNS,
    predictionPrompts: PREDICTION_PROMPTS,
    predictionPromptsFor: predictionPromptsFor,
    predictionOptionOrder: predictionOptionOrder,
    runResultCard: function(sim) { return runResultCard(sim); },
    nextStepIdeas: function(sim) { return nextStepIdeas(sim); },
    nextMissionId: nextMissionId,
    missionPath: function() { return MISSION_PATH.slice(); },
    slowReplayWindow: slowReplayWindow,
    predictionWhyText: function(promptId, correct) { return predictionWhyText(promptId, correct); },
    evaluatePrediction: evaluatePrediction,
    judgePrediction: judgePrediction,
    misconceptionIds: MISCONCEPTION_IDS,
    investigations: INVESTIGATIONS,
    matchPlanStep: matchPlanStep,
    checkCer: function(entry, keywords, runs) { return checkCer(entry, keywords, runs); },
    investigationRunNumbers: function(investigation, entries) { return investigationRunNumbers(investigation, entries); },
    simulationSignature: function(candidate) { return simulationSignature(candidate); },
    investigationText: function(id) { return investigationText(id); },
    missions: MISSIONS,
    getMission: getMission,
    checkMission: checkMission,
    missionMinPumps: missionMinPumps,
    missionText: function(id) { return missionText(id); },
    scaffoldLevelFor: scaffoldLevelFor,
    sonifyPlan: skateSonifyPlan,
    sonifyPlay: skateSonifyPlay,
    sonifySettings: SK_SONIFY,
    narrationText: function(sim, sample) { return narrationText(sim, sample); },
    plainSummary: function(sim) { return plainSummary(sim); },
    vocabulary: function(level) { return vocabularyList(level); },
    reportCsv: function(state) { return buildReportCsv(state); },
    reportHtml: function(state, meta) { return buildReportHtml(state, meta); },
    logEntryOutcome: function(entry) { return logEntryOutcome(entry); },
    lockableKeys: function() { return TEACHER_LOCK_KEYS.slice(); },
    missionLockConflicts: missionLockConflicts,
    planStepLockConflicts: planStepLockConflicts,
    investigationLockConflicts: investigationLockConflicts,
    analyzeDragProjectile: analyzeDragProjectile,
    analyzeBrakingWorkEnergy: analyzeBrakingWorkEnergy,
    offlinePhysicsCoach: offlinePhysicsCoach,
    w34BrakeSurfaces: W34_BRAKE_SURFACES,
    screenCrisisText: _skScreenCrisisDetail,
    fenceStudentText: _skFenceStudentText,
    hintUsable: _skHintUsable,
    constants: {
      halfpipeHalfWidthM: HALFPIPE_HALF_WIDTH_M,
      halfpipeStepS: HALFPIPE_DT_S,
      pumpStrokeM: PUMP_STROKE_M,
      flatPushTimeS: FLAT_PUSH_TIME_S,
      playbackSpeeds: PLAYBACK_SPEEDS.slice(),
      gravity: G,
      metersToFeet: M2FT,
      mpsToMph: MPS2MPH,
      riderKg: RIDER_KG,
      landingZoneM: LANDING_ZONE_M,
      landingLaneHalfM: LANDING_LANE_HALF_M,
      gapPlatformHalfM: GAP_PLATFORM_HALF_M,
      gapFallDepthM: GAP_FALL_DEPTH_M,
      landingCompressionM: LANDING_COMPRESSION_M,
      airDensity: AIR_DENSITY
    }
  };
  _deepFreeze(SURFACES);
  _deepFreeze(PUMP_TIMINGS);
  _deepFreeze(WINDS);
  _deepFreeze(VEHICLES);
  _deepFreeze(BODY_POSITIONS);
  _deepFreeze(LEGACY_TRICKS);
  _deepFreeze(W34_BRAKE_SURFACES);
  _deepFreeze(window.__alloSkatePhysicsPure);

  function installStyles() {
    if (typeof document === 'undefined' || document.getElementById('skatelab-physics-v2-css')) return;
    var style = document.createElement('style');
    style.id = 'skatelab-physics-v2-css';
    style.textContent = [
      '.skatelab-shell .sk-stage-actions{display:flex;align-items:center;justify-content:flex-end;gap:7px;flex-wrap:wrap}.skatelab-shell .sk-phase-insight{margin:4px 2px 8px;color:var(--sk-text);font-size:.8rem;line-height:1.45}.skatelab-shell .sk-phase-insight strong{color:var(--sk-cyan)}.skatelab-shell .sk-phase-jumps{display:flex;gap:6px;flex-wrap:wrap;margin-top:7px}.skatelab-shell .sk-phase-jump{min-block-size:36px;border:1px solid var(--sk-border);border-radius:8px;background:transparent;color:var(--sk-muted);padding:5px 8px;font-size:.72rem;font-weight:750;cursor:pointer}.skatelab-shell .sk-phase-jump[aria-current=true]{border-color:var(--sk-cyan);color:var(--sk-text);background:color-mix(in srgb,var(--sk-cyan) 10%,transparent)}.skatelab-shell .sk-phase-jump:disabled{opacity:.5;cursor:not-allowed}.skatelab-shell .sk-comparison-insight{display:block;margin-bottom:5px;color:var(--sk-text)}.skatelab-shell .sk-comparison-insight strong{color:var(--sk-compare)}',
      '.skatelab-shell .sk-playback{display:flex;align-items:center;gap:6px;flex-wrap:wrap;color:var(--sk-muted);font-size:.74rem;font-weight:750;max-width:100%;min-width:0}.skatelab-shell .sk-playback select{width:auto;max-width:100%;min-width:0;padding:5px 8px}.skatelab-shell .sk-ledger-work{background:var(--sk-green)}.skatelab-shell .sk-ledger-potential{background:#7aa7ff}.skatelab-shell .sk-energy-list{margin:8px 0 0;padding:0;list-style:none;display:grid;gap:3px;font-size:.76rem;color:var(--sk-muted);font-variant-numeric:tabular-nums}.skatelab-shell .sk-energy-list strong{color:var(--sk-text)}.skatelab-shell .sk-pass-peaks{margin:6px 0 0;font-size:.74rem;color:var(--sk-muted);line-height:1.45}',
      '@container(max-width:520px){.skatelab-shell .sk-stage-actions{width:100%;justify-content:flex-start}.skatelab-shell .sk-stage-actions .sk-secondary{width:auto}.skatelab-shell .sk-telemetry-detail{display:none}.skatelab-shell .sk-timeline-control{padding-bottom:12px}.skatelab-shell .sk-phase-marker small{display:none}.skatelab-shell .sk-phase-marker{bottom:5px}.skatelab-shell .sk-phase-jumps{gap:5px}.skatelab-shell .sk-phase-jump{flex:1 1 auto;padding-inline:7px}}',
      '@container(max-width:380px){.skatelab-shell .sk-canvas{aspect-ratio:1/1}.skatelab-shell .sk-metrics{grid-template-columns:1fr}.skatelab-shell .sk-live-telemetry span{padding-inline:5px}}',
      '@media(any-pointer:coarse){.skatelab-shell button,.skatelab-shell summary,.skatelab-shell select,.skatelab-shell input[type=range],.skatelab-shell .sk-radio-grid span{min-block-size:44px!important;touch-action:manipulation}.skatelab-shell input[type=range]{block-size:44px}}',
      '.skatelab-shell{--sk-bg:var(--allo-stem-canvas,#0b1220);--sk-panel:var(--allo-stem-panel,#172033);--sk-text:var(--allo-stem-text,#edf5ff);--sk-muted:var(--allo-stem-text-soft,#a8b5c7);--sk-border:var(--allo-stem-border,#34425a);--sk-accent:#f6b83f;--sk-cyan:#4ed7e8;--sk-green:#5ee092;--sk-red:#fb7185;--sk-compare:#a78bfa;color:var(--sk-text);max-width:1240px;margin:0 auto;padding:12px;font-family:Inter,ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;container-type:inline-size;overflow-x:clip}',
      // ★ Was `html:not(.theme-contrast)`, a guard that never fired — the theme
      // class lives on <main>, never on <html>, so contrast got this dark card
      // instead of its own black-and-yellow. The .theme-contrast rule below is
      // the real exclusion and wins on specificity.
      '.skatelab-shell{--sk-bg:#0f172a;--sk-panel:#1e293b;--sk-text:#e2e8f0;--sk-muted:#b6c3d5;--sk-border:#475569;--sk-cyan:#67e8f9;--sk-green:#86efac;--sk-red:#fda4af;--sk-compare:#c4b5fd;background:#0f172a}',
      // Day look (the app's light theme, set by render as data-skatelab-look="day"): a light
      // palette whose accents are the same deep inks the day canvas uses. It sits before the
      // contrast rule, so high contrast still wins wherever both could apply.
      '.skatelab-shell[data-skatelab-look=day]{--sk-bg:#eef2f7;--sk-panel:#ffffff;--sk-text:#0f172a;--sk-muted:#475569;--sk-border:#94a3b8;--sk-accent:#92400e;--sk-cyan:#155e75;--sk-green:#166534;--sk-red:#9f1239;--sk-compare:#5b21b6;--sk-pe:#1e40af;background:#eef2f7;color:#0f172a;color-scheme:light}',
      '.theme-contrast .skatelab-shell{--sk-bg:#000000;--sk-panel:#000000;--sk-text:#ffff00;--sk-muted:#ffff00;--sk-border:#ffff00;--sk-cyan:#00ffff;--sk-green:#00ff00;--sk-red:#ff6b6b;--sk-compare:#ffffff;background:#000000}',
      // With the gradient removed the run button was dark-brown text on a transparent fill over black:
      // nearly invisible. Solid yellow when it can run; black with a dashed yellow edge when it waits.
      '.theme-contrast .skatelab-shell .sk-run{background-image:none!important;background-color:#ffff00!important;color:#000000!important;-webkit-text-fill-color:#000000!important;border:2px solid #ffff00!important}',
      '.theme-contrast .skatelab-shell .sk-run[aria-disabled=true],.theme-contrast .skatelab-shell .sk-run:disabled{opacity:1!important;background:#000000!important;color:#ffff00!important;-webkit-text-fill-color:#ffff00!important;border:2px dashed #ffff00!important;box-shadow:none!important}',
      '.skatelab-shell *{box-sizing:border-box}.skatelab-shell button,.skatelab-shell input,.skatelab-shell select,.skatelab-shell textarea,.skatelab-shell summary{font:inherit}.skatelab-shell button,.skatelab-shell summary,.skatelab-shell input,.skatelab-shell select{min-block-size:40px}.skatelab-shell button:focus-visible,.skatelab-shell input:focus-visible,.skatelab-shell select:focus-visible,.skatelab-shell textarea:focus-visible,.skatelab-shell summary:focus-visible{outline:3px solid var(--sk-cyan);outline-offset:3px}',
      '.sk-header{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:6px;padding:8px 12px;border-radius:16px;background:linear-gradient(135deg,#0b1629 0%,#14233d 56%,#0f2c3a 100%);border:1px solid rgba(78,215,232,.34);box-shadow:0 14px 32px rgba(2,8,20,.28)}.sk-heading{display:flex;gap:10px;align-items:flex-start;min-width:0;flex:1 1 240px}.sk-hero-badge{display:inline-flex;align-items:center;gap:6px;padding:2px 9px;border-radius:999px;font-size:.68rem;font-weight:800;letter-spacing:.06em;text-transform:uppercase;background:rgba(78,215,232,.14);border:1px solid rgba(78,215,232,.42);color:var(--sk-cyan);margin-bottom:2px}.sk-hero-meta{display:flex;flex-wrap:wrap;align-items:center;gap:6px;width:100%;padding-top:5px;border-top:1px solid rgba(148,163,184,.2)}.sk-hero-pill{display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:999px;font-size:.73rem;font-weight:750;background:rgba(6,16,30,.65);border:1px solid rgba(148,163,184,.32);color:var(--sk-muted);white-space:normal;overflow-wrap:anywhere;max-width:100%}.sk-hero-pill strong{color:var(--sk-text);font-weight:850}.sk-preset-row{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-left:auto}.sk-preset-label{font-size:.68rem;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--sk-accent);margin-right:2px}.sk-preset-chip{min-block-size:34px!important;padding:5px 10px;border-radius:999px;font-size:.73rem;font-weight:750;background:rgba(255,255,255,.07);border:1px solid rgba(246,184,63,.38);color:var(--sk-text);cursor:pointer;transition:background-color .15s,border-color .15s}.sk-preset-chip:hover:not(:disabled){background:rgba(246,184,63,.2);border-color:var(--sk-accent)}.sk-preset-chip:disabled{opacity:.48;cursor:not-allowed}.theme-contrast .skatelab-shell .sk-header{background:#000000!important;border:2px solid #ffff00!important;box-shadow:none!important}.theme-contrast .skatelab-shell .sk-hero-badge,.theme-contrast .skatelab-shell .sk-hero-pill{background:#000000!important;border:1px solid #ffff00!important;color:#ffff00!important}.theme-contrast .skatelab-shell .sk-preset-chip{background:#000000!important;border:2px solid #00ff00!important;color:#ffff00!important}.sk-back{border:1px solid var(--sk-border);background:rgba(6,16,30,.55);color:var(--sk-text);border-radius:11px;padding:8px 11px;cursor:pointer}.sk-title{margin:0;font-size:clamp(1.45rem,3vw,2.15rem);line-height:1.05;letter-spacing:-.03em}.sk-kicker{margin:4px 0 0;color:var(--sk-muted);font-size:.86rem}.sk-view-switch{display:flex;gap:5px;padding:4px;border:1px solid var(--sk-border);background:color-mix(in srgb,var(--sk-panel) 84%,transparent);border-radius:13px}.sk-view-switch button{border:0;background:transparent;color:var(--sk-muted);border-radius:9px;padding:7px 12px;font-weight:750;cursor:pointer}.sk-view-switch button[aria-pressed=true]{background:var(--sk-accent);color:#251600;box-shadow:0 3px 12px rgba(246,184,63,.24)}',
      '.sk-workbench{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(300px,350px);gap:15px;align-items:start}.sk-stage,.sk-controls,.sk-panel,.sk-metric{border:1px solid var(--sk-border);background:color-mix(in srgb,var(--sk-panel) 91%,transparent);border-radius:17px}.sk-stage{padding:8px;min-width:0;background:linear-gradient(160deg,color-mix(in srgb,var(--sk-panel) 96%,transparent),color-mix(in srgb,var(--sk-bg) 90%,transparent))}.sk-canvas-frame{position:relative;overflow:hidden;border-radius:14px;background:#06101e;box-shadow:inset 0 0 0 1px rgba(148,163,184,.26),0 12px 34px rgba(2,8,20,.20)}.sk-canvas{display:block;width:100%;height:auto;aspect-ratio:16/9}.sk-stage-toolbar{display:flex;align-items:center;justify-content:space-between;gap:9px;flex-wrap:wrap;padding:10px 2px 4px}.sk-live-telemetry{display:flex;align-items:center;gap:0;flex-wrap:wrap;color:var(--sk-muted);font-size:.74rem;font-variant-numeric:tabular-nums}.sk-live-telemetry span{padding:3px 8px;border-right:1px solid var(--sk-border)}.sk-live-telemetry span:first-child{padding-left:0}.sk-live-telemetry span:last-child{border-right:0}.sk-live-telemetry .sk-phase{color:var(--sk-cyan);font-weight:850;text-transform:uppercase;letter-spacing:.045em}.sk-stage-legend{display:block;padding:6px 2px 2px;font-size:.72rem;color:var(--sk-muted);line-height:1.4}.sk-stage-legend b{color:var(--sk-text)}.sk-timeline{display:grid;grid-template-columns:minmax(120px,190px) minmax(0,1fr);align-items:center;gap:11px;padding:9px 10px;margin:3px 0;border-radius:11px;background:color-mix(in srgb,var(--sk-bg) 75%,transparent)}.sk-timeline label{display:flex;justify-content:space-between;gap:8px;color:var(--sk-muted);font-size:.76rem;font-weight:750}.sk-timeline output{color:var(--sk-cyan);font-variant-numeric:tabular-nums}.sk-timeline-control{position:relative;min-width:0;padding-bottom:24px}.sk-timeline input{display:block;width:100%;accent-color:var(--sk-cyan)}.sk-phase-markers{position:absolute;left:7px;right:7px;bottom:0;height:20px;pointer-events:none}.sk-phase-marker{position:absolute;bottom:0;display:grid;justify-items:center;gap:1px;transform:translateX(-50%);color:var(--sk-muted);white-space:nowrap}.sk-phase-marker:first-child{transform:none}.sk-phase-marker:last-child{transform:translateX(-100%)}.sk-phase-marker i{display:block;width:2px;height:6px;background:var(--sk-cyan);opacity:.8}.sk-phase-marker small{font-size:.75rem;line-height:1.1;text-transform:uppercase;letter-spacing:.035em}.sk-phase-marker.is-start-align{transform:none;justify-items:start}.sk-phase-marker.is-end-align{transform:translateX(-100%);justify-items:end}.sk-phase-marker.is-row2 small{position:relative;top:14px}.sk-phase-marker.is-crowded small{visibility:hidden}.sk-timeline-control.sk-ticks-two-rows{padding-bottom:40px}.sk-sr-only{position:absolute!important;width:1px!important;height:1px!important;padding:0!important;margin:-1px!important;overflow:hidden!important;clip:rect(0,0,0,0)!important;white-space:nowrap!important;border:0!important}.sk-canvas-summary{margin:8px 0 0;padding:8px 10px;border-left:3px solid var(--sk-cyan);background:color-mix(in srgb,var(--sk-cyan) 7%,transparent);font-size:.8rem;line-height:1.45;color:var(--sk-muted)}',
      '.sk-timeline{align-items:start}.sk-trace-head{display:flex;align-items:baseline;justify-content:space-between;gap:8px;flex-wrap:wrap;min-height:18px;margin-bottom:2px;color:var(--sk-muted);font-size:.7rem;font-weight:750}.sk-trace-head span:last-child{color:var(--sk-text);font-variant-numeric:tabular-nums;text-align:right}.sk-timeline-trace{display:block;width:100%;height:48px;margin:0 0 2px;overflow:visible}.sk-trace-axis,.sk-trace-reference,.sk-trace-peak,.sk-trace-previous,.sk-trace-modeled,.sk-trace-cursor,.sk-trace-current{vector-effect:non-scaling-stroke}.sk-trace-axis{stroke:var(--sk-border);stroke-width:1}.sk-trace-reference{stroke:color-mix(in srgb,var(--sk-muted) 44%,transparent);stroke-width:1}.sk-trace-peak{stroke:var(--sk-muted);stroke-width:1;stroke-dasharray:3 3}.sk-trace-previous{fill:none;stroke:var(--sk-compare);stroke-width:1.5;stroke-dasharray:3 4;stroke-linecap:round;stroke-linejoin:round}.sk-trace-modeled{fill:none;stroke:var(--sk-red);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.sk-trace-cursor{stroke:var(--sk-text);stroke-width:1;opacity:.46}.sk-trace-current{stroke:var(--sk-text);stroke-width:3;stroke-linecap:round}',
      '.sk-controls{padding:14px;display:grid;gap:13px;min-width:0;max-width:100%;background:linear-gradient(180deg,color-mix(in srgb,var(--sk-panel) 96%,transparent),color-mix(in srgb,var(--sk-panel) 87%,transparent))}.sk-mode-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.sk-mode-tabs button{border:1px solid var(--sk-border);background:transparent;color:var(--sk-muted);border-radius:10px;padding:8px;font-weight:800;cursor:pointer;overflow-wrap:anywhere}.sk-mode-tabs button[aria-selected=true]{border-color:var(--sk-accent);background:color-mix(in srgb,var(--sk-accent) 16%,transparent);color:var(--sk-text)}.sk-control-group{display:grid;gap:11px;min-width:0}.sk-control{display:grid;gap:5px;min-width:0;max-width:100%}.sk-control-head{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:6px 12px;font-size:.82rem;font-weight:750;min-width:0;max-width:100%}.sk-control-head output{max-width:100%;color:var(--sk-cyan);font-variant-numeric:tabular-nums;text-align:right;font-size:.75rem;overflow-wrap:anywhere}.sk-help{font-size:.72rem;line-height:1.4;color:var(--sk-muted);margin:0}.skatelab-shell input[type=range]{width:100%;accent-color:var(--sk-accent)}.skatelab-shell select,.skatelab-shell input[type=number],.skatelab-shell textarea{width:100%;max-width:100%;min-width:0;border:1px solid var(--sk-border);background:var(--sk-bg);color:var(--sk-text);border-radius:9px;padding:8px 10px}',
      '.sk-radio-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,78px),1fr));gap:6px;min-width:0;max-width:100%}.sk-radio-grid label{position:relative;min-width:0}.sk-radio-grid input{position:absolute;opacity:0;pointer-events:none}.sk-radio-grid span{display:flex;min-height:40px;align-items:center;justify-content:center;text-align:center;border:1px solid var(--sk-border);border-radius:9px;padding:6px;color:var(--sk-muted);font-size:.74rem;font-weight:750;cursor:pointer;white-space:normal;overflow-wrap:anywhere;max-width:100%}.sk-radio-grid input:checked+span{border-color:var(--sk-cyan);background:color-mix(in srgb,var(--sk-cyan) 13%,transparent);color:var(--sk-text);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--sk-cyan) 42%,transparent)}.sk-radio-grid input:focus-visible+span{outline:3px solid var(--sk-cyan);outline-offset:3px}.sk-checks{display:grid;grid-template-columns:1fr 1fr;gap:8px}.sk-check{display:flex;align-items:center;gap:7px;color:var(--sk-muted);font-size:.78rem}.sk-check input,.sk-switch input{accent-color:var(--sk-accent);inline-size:18px;block-size:18px}.sk-switch{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:8px;padding:9px 10px;border-radius:10px;background:color-mix(in srgb,var(--sk-bg) 60%,transparent);color:var(--sk-muted);font-size:.78rem;font-weight:750}.sk-switch output{color:var(--sk-cyan);font-size:.72rem;text-transform:uppercase;letter-spacing:.04em}',
      '.sk-advanced{border-top:1px solid var(--sk-border);padding-top:7px}.sk-advanced summary{cursor:pointer;color:var(--sk-text);font-size:.8rem;font-weight:800}.sk-advanced-body{display:grid;gap:10px;padding-top:10px}.sk-model-note{margin:0;padding:9px 10px;border-left:3px solid var(--sk-accent);background:color-mix(in srgb,var(--sk-accent) 7%,transparent);color:var(--sk-muted);font-size:.73rem;line-height:1.45}.sk-actions{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:end}.sk-run{border:0;border-radius:11px;background:linear-gradient(135deg,#ffc857,#e79024);color:#281600;font-weight:900;padding:10px 16px;cursor:pointer;box-shadow:0 8px 22px rgba(231,144,36,.24)}.sk-run:disabled{opacity:.55;cursor:not-allowed;box-shadow:none}.sk-secondary{border:1px solid var(--sk-border);border-radius:10px;background:transparent;color:var(--sk-text);padding:8px 11px;font-weight:750;cursor:pointer}.sk-status{min-height:1.4em;padding:8px 9px;border-radius:9px;background:color-mix(in srgb,var(--sk-bg) 55%,transparent);font-size:.78rem;color:var(--sk-muted);line-height:1.4}.sk-status[data-result=success]{color:var(--sk-green)}.sk-status[data-result=miss]{color:var(--sk-red)}',
      '.sk-metrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:9px;margin-top:12px}.sk-metric{position:relative;overflow:hidden;padding:11px 12px;min-width:0}.sk-metric:before{content:"";position:absolute;inset:0 auto 0 0;width:3px;background:var(--sk-cyan);opacity:.72}.sk-metric-value{display:block;font-size:clamp(1rem,2vw,1.25rem);font-weight:850;color:var(--sk-text);font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sk-metric-label{display:block;margin-top:3px;color:var(--sk-muted);font-size:.7rem;text-transform:uppercase;letter-spacing:.055em}.sk-below{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(min(100%,280px),.85fr);gap:12px;margin-top:12px}.sk-panel{padding:14px;min-width:0}.sk-panel h3{margin:0 0 9px;font-size:.92rem}.sk-ledger-row{display:flex;height:12px;border-radius:999px;overflow:hidden;background:color-mix(in srgb,var(--sk-border) 55%,transparent);margin:8px 0}.sk-ledger-mechanical{background:var(--sk-cyan)}.sk-ledger-thermal{background:var(--sk-accent)}.sk-ledger-wind{background:var(--sk-compare)}.sk-ledger-labels{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;font-size:.75rem;color:var(--sk-muted)}.sk-equation{display:block;margin-top:10px;padding:10px;border-radius:9px;background:var(--sk-bg);color:var(--sk-text);font-size:.76rem;line-height:1.58;white-space:normal}',
      '.sk-question{margin:0 0 10px;color:var(--sk-muted);font-size:.82rem;line-height:1.45}.sk-estimate{display:grid;grid-template-columns:auto minmax(90px,140px);align-items:center;gap:8px;margin-bottom:9px}.sk-estimate label{font-size:.78rem;font-weight:750}.sk-error{color:var(--sk-red);font-size:.75rem;margin:0}.sk-details{margin-top:12px;border-top:1px solid var(--sk-border);padding-top:10px}.sk-details summary{cursor:pointer;font-weight:800;color:var(--sk-text);padding:2px 0}.sk-notes{display:grid;gap:8px;margin-top:10px}.sk-table-wrap{overflow-x:auto}.sk-table{width:100%;border-collapse:collapse;font-size:.74rem}.sk-table th,.sk-table td{text-align:left;padding:7px 6px;border-bottom:1px solid var(--sk-border);white-space:nowrap}.sk-table th{color:var(--sk-muted);font-weight:750}.sk-result-good{color:var(--sk-green);font-weight:800}.sk-result-miss{color:var(--sk-red);font-weight:800}.sk-footer-note{margin:12px 2px 0;color:var(--sk-muted);font-size:.72rem;line-height:1.4}',
      '@container(max-width:900px){.sk-workbench{grid-template-columns:1fr}.sk-below{grid-template-columns:1fr}.sk-controls{order:2}.sk-stage{order:1}}@container(max-width:820px){.sk-workbench{grid-template-columns:1fr}.sk-below{grid-template-columns:1fr}.sk-metrics{grid-template-columns:repeat(auto-fit,minmax(135px,1fr))}}@container(max-width:520px){.skatelab-shell{padding:9px}.sk-header{display:grid}.sk-view-switch{width:100%}.sk-view-switch button{flex:1}.sk-canvas{aspect-ratio:4/3}.sk-stage-toolbar{align-items:flex-start}.sk-live-telemetry{width:100%}.sk-timeline{grid-template-columns:1fr;gap:5px}.sk-checks{grid-template-columns:1fr}.sk-radio-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.sk-actions{grid-template-columns:1fr}.sk-secondary{width:100%}.sk-estimate{grid-template-columns:1fr}.sk-title{font-size:1.45rem}.sk-metrics{grid-template-columns:1fr 1fr}.sk-control-head{align-items:flex-start}.sk-control-head output{max-width:55%}}',
      // Stage B: linked graphs, free-body panel, predictions, log tools, investigations.
      '.skatelab-shell{--sk-pe:#7aa7ff}.theme-contrast .skatelab-shell{--sk-pe:#ff9bff}.sk-e-ke,.sk-m-height,.sk-fbd-push,.sk-grp-0{--sk-series:var(--sk-cyan)}.sk-e-pe{--sk-series:var(--sk-pe)}.sk-e-heat,.sk-m-accel,.sk-fbd-friction,.sk-fbd-staticFriction,.sk-fbd-air,.sk-grp-1{--sk-series:var(--sk-accent)}.sk-e-work,.sk-m-speed,.sk-fbd-normal,.sk-fbd-support,.sk-grp-2{--sk-series:var(--sk-green)}.sk-e-wind,.sk-m-prev,.sk-grp-3{--sk-series:var(--sk-compare)}.sk-e-total,.sk-fbd-net{--sk-series:var(--sk-text)}.sk-fbd-weight{--sk-series:var(--sk-red)}',
      '.sk-linked{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:12px}.sk-linked>*{min-width:0}.sk-linked-wide{grid-column:1/-1}.sk-linked-panel,.sk-inv-body,.sk-log-tools,.sk-predict,.sk-cer-box,.sk-rubric,.sk-ebars{grid-template-columns:minmax(0,1fr)}.sk-linked-panel{display:grid;gap:6px;align-content:start}.sk-num-table th[scope=row]{white-space:normal}.skatelab-shell .sk-table-wrap:focus-visible{outline:3px solid var(--sk-cyan);outline-offset:2px}.sk-linked-panel h3{margin:0}.sk-ebars{list-style:none;margin:0;padding:0;display:grid;gap:5px}.sk-ebar{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(60px,1fr) auto;align-items:center;gap:8px;font-size:.74rem;color:var(--sk-muted)}.sk-ebar-track{height:10px;border-radius:999px;background:color-mix(in srgb,var(--sk-border) 55%,transparent);overflow:hidden}.sk-ebar-fill{display:block;height:100%;border-radius:999px;background:var(--sk-series)}.sk-ebar-fill.is-negative{background-image:repeating-linear-gradient(45deg,transparent 0 3px,rgba(0,0,0,.5) 3px 6px)}.sk-ebar-value{color:var(--sk-text);font-variant-numeric:tabular-nums;min-width:5em;text-align:right}',
      '.sk-chart{display:block;width:100%;height:auto;overflow:visible}.sk-chart-scrub{display:block;border-radius:10px;cursor:pointer}.sk-chart-scrub:focus-visible{outline:3px solid var(--sk-cyan);outline-offset:3px}.sk-chart-grid{stroke:color-mix(in srgb,var(--sk-border) 75%,transparent);stroke-width:1}.sk-chart-zero,.sk-chart-axis{stroke:var(--sk-muted);stroke-width:1}.sk-chart-tick{fill:var(--sk-muted);font-size:12px;font-family:inherit}.sk-chart-line{fill:none;stroke:var(--sk-series);stroke-width:2.2;stroke-linejoin:round;stroke-linecap:round}.sk-chart-line.is-dashed{stroke-dasharray:7 4}.sk-chart-line.sk-e-heat{stroke-dasharray:2 3}.sk-chart-line.sk-e-work,.sk-chart-line.sk-e-wind{stroke-dasharray:9 3 2 3}.sk-chart-line.sk-e-total{stroke-width:3}.sk-chart-cursor{stroke:var(--sk-text);stroke-width:1.5;stroke-dasharray:3 3}.sk-chart-dot{fill:var(--sk-series);stroke:var(--sk-panel);stroke-width:1.5}.sk-chart-legend{display:flex;flex-wrap:wrap;gap:4px 12px;list-style:none;margin:0;padding:0;font-size:.72rem;color:var(--sk-muted)}.sk-legend-swatch{display:inline-block;width:16px;height:4px;border-radius:2px;margin-right:5px;vertical-align:middle;background:var(--sk-series)}.sk-legend-swatch.is-dashed{background:repeating-linear-gradient(90deg,var(--sk-series) 0 5px,transparent 5px 8px)}',
      '.sk-numbers summary{cursor:pointer;font-weight:800;font-size:.8rem;color:var(--sk-text)}.sk-num-table{width:100%;border-collapse:collapse;font-size:.72rem;margin-top:6px}.sk-num-table caption{text-align:left;color:var(--sk-muted);font-size:.72rem;padding:2px 0 4px}.sk-num-table th,.sk-num-table td{text-align:right;padding:5px 6px;border-bottom:1px solid var(--sk-border);white-space:nowrap;font-variant-numeric:tabular-nums;color:var(--sk-text)}.sk-num-table thead th{color:var(--sk-muted);font-weight:750}.sk-num-table th[scope=row]{text-align:left;font-weight:750}.sk-num-table tr.is-now{background:color-mix(in srgb,var(--sk-cyan) 14%,transparent)}.sk-fbd{display:block;width:100%;max-width:260px;height:auto;margin:2px auto}.sk-fbd-body{fill:var(--sk-muted)}.sk-fbd-shaft{stroke:var(--sk-series);stroke-width:3;stroke-linecap:round}.sk-fbd-shaft.is-dashed{stroke-dasharray:5 4;stroke-width:2}.sk-fbd-head{fill:var(--sk-series)}.sk-fbd-label{fill:var(--sk-text);font-size:13px;font-weight:800;font-family:inherit}.sk-fbd-list{list-style:none;margin:0;padding:0;display:grid;gap:4px;font-size:.76rem;color:var(--sk-text);line-height:1.4}.sk-fbd-verdict{margin:0;font-size:.76rem;color:var(--sk-text);line-height:1.45}',
      '.sk-motion-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.sk-motion-figure{margin:0;min-width:0}.sk-motion-figure figcaption{font-size:.74rem;color:var(--sk-muted)}.sk-motion-figure strong{color:var(--sk-text);font-variant-numeric:tabular-nums}.sk-predict{border:1px solid var(--sk-border);border-radius:12px;padding:10px;margin:0;display:grid;gap:8px;min-width:0;background:color-mix(in srgb,var(--sk-bg) 55%,transparent)}.sk-predict legend{font-weight:850;color:var(--sk-text);padding:0 4px;font-size:.84rem}.sk-predict p{margin:0;font-size:.78rem;line-height:1.45;color:var(--sk-text)}.sk-predict .sk-help{color:var(--sk-muted)}.sk-predict-options{display:grid;gap:6px}.sk-predict-option{display:flex;gap:8px;align-items:flex-start;padding:7px 9px;border:1px solid var(--sk-border);border-radius:9px;font-size:.78rem;color:var(--sk-text);cursor:pointer;min-block-size:40px}.sk-predict-option input{inline-size:18px;block-size:18px;min-block-size:0;accent-color:var(--sk-accent);margin:1px 0 0;flex:none}.sk-predict-option:has(input:checked){border-color:var(--sk-cyan);background:color-mix(in srgb,var(--sk-cyan) 12%,transparent)}.sk-link-button{justify-self:start;border:0;background:transparent;color:var(--sk-cyan);text-decoration:underline;font-weight:750;font-size:.76rem;padding:4px 0;cursor:pointer;text-align:left}',
      '.sk-log-title{margin:12px 0 6px;font-size:.88rem}.sk-log-tools{display:grid;gap:10px;margin-bottom:10px}.sk-log-selects{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end}.sk-log-selects label{display:grid;gap:3px;font-size:.72rem;color:var(--sk-muted);font-weight:750;min-width:0;flex:1 1 140px}.sk-log-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.sk-confirm{display:inline-flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:.76rem;color:var(--sk-text)}.sk-danger{border:1px solid var(--sk-red);border-radius:10px;background:transparent;color:var(--sk-red);padding:6px 10px;font-weight:800;cursor:pointer}.skatelab-shell .sk-small{padding:4px 8px;font-size:.72rem;width:auto}.sk-scatter-figure{margin:0}.sk-scatter{display:block;width:100%;height:auto;max-width:520px}.sk-scatter-point{fill:var(--sk-series);stroke:var(--sk-panel);stroke-width:1}.sk-scatter-fit{stroke:var(--sk-series);stroke-width:2;stroke-dasharray:6 4}.sk-scatter-fits{list-style:none;margin:4px 0 0;padding:0;font-size:.74rem;color:var(--sk-text);display:grid;gap:3px}.sk-scatter-axis{font-size:.72rem;color:var(--sk-muted)}.sk-prediction-record{margin:4px 0}.sk-tally{margin:4px 0;padding-left:18px}',
      '.sk-inv-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:8px;margin:8px 0}.sk-inv-pick{display:grid;gap:2px;text-align:left;border:1px solid var(--sk-border);border-radius:11px;background:transparent;color:var(--sk-text);padding:8px 10px;cursor:pointer}.sk-inv-pick[aria-pressed=true]{border-color:var(--sk-accent);background:color-mix(in srgb,var(--sk-accent) 14%,transparent)}.sk-inv-ngss{font-size:.68rem;font-weight:850;color:var(--sk-cyan);letter-spacing:.03em}.sk-inv-name{font-weight:800;font-size:.8rem}.sk-inv-progress{font-size:.7rem;color:var(--sk-muted)}.sk-inv-body{display:grid;gap:8px;margin-top:8px;min-width:0}.sk-inv-body h4{margin:0;font-size:.95rem}.sk-inv-body h5{margin:6px 0 0;font-size:.82rem}.sk-inv-question{margin:0;font-size:.82rem;line-height:1.45}.sk-inv-vars{display:grid;grid-template-columns:minmax(0,auto) minmax(0,1fr);gap:4px 10px;margin:0;font-size:.76rem}.sk-inv-vars dt{color:var(--sk-muted);font-weight:750}.sk-inv-vars dd{margin:0;color:var(--sk-text)}.sk-inv-plan{margin:0;padding-left:20px;display:grid;gap:6px;font-size:.78rem}.sk-inv-plan li{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center}.sk-inv-step{font-weight:750;min-width:7em}.sk-inv-axes{display:flex;flex-wrap:wrap;gap:8px}.sk-cer-box{display:grid;gap:4px}.sk-cer-box label{font-weight:800;font-size:.8rem}.sk-frame{margin:0;font-size:.74rem;color:var(--sk-muted);line-height:1.4}.sk-frame span{font-weight:750}.sk-rubric{border:1px solid var(--sk-border);border-radius:10px;padding:8px 10px;margin:0;display:grid;gap:6px;min-width:0}.sk-rubric legend{font-weight:800;font-size:.8rem;padding:0 4px}.sk-rubric .sk-check{align-items:flex-start;color:var(--sk-text)}.sk-rubric.sk-teacher-locks .sk-check{align-items:center;min-height:44px}.sk-rubric.sk-teacher-locks .sk-check input{margin:0;flex:0 0 auto;min-height:0;min-width:0;block-size:18px;inline-size:18px}.sk-cer-feedback{margin:0;padding-left:18px;font-size:.78rem;color:var(--sk-text);display:grid;gap:4px}.sk-cer-feedback.is-complete{color:var(--sk-green)}.sk-hint{border-left:3px solid var(--sk-accent);padding-left:8px}',
      '@container(max-width:820px){.sk-linked{grid-template-columns:minmax(0,1fr)}.sk-motion-grid{grid-template-columns:minmax(0,1fr)}}@container(max-width:520px){.sk-ebar{grid-template-columns:minmax(0,1fr) auto}.sk-ebar-track{grid-column:1/-1;order:3}.sk-inv-vars{grid-template-columns:minmax(0,1fr)}.sk-inv-list{grid-template-columns:minmax(0,1fr)}}',
      '@media(forced-colors:active){.sk-chart-line,.sk-fbd-shaft,.sk-scatter-fit,.sk-chart-axis,.sk-chart-zero{stroke:CanvasText!important}.sk-chart-dot,.sk-fbd-head,.sk-scatter-point,.sk-fbd-body,.sk-chart-tick,.sk-fbd-label{fill:CanvasText!important}.sk-chart-cursor{stroke:Highlight!important}.sk-ebar-fill,.sk-legend-swatch{forced-color-adjust:none;background:CanvasText!important}.sk-predict,.sk-predict-option,.sk-inv-pick,.sk-rubric{border-color:CanvasText!important}}',
      '@media(forced-colors:active){.sk-trace-axis,.sk-trace-reference,.sk-trace-peak{stroke:CanvasText!important}.sk-trace-previous{stroke:LinkText!important}.sk-trace-modeled,.sk-trace-cursor,.sk-trace-current{stroke:Highlight!important}}',
      // Stage C: missions, explanation level, vocabulary, listening tools, teacher controls.
      '.sk-run[aria-disabled=true]{opacity:.62;cursor:not-allowed;box-shadow:none}.sk-predict-needed{margin:0}.sk-locked-note{color:var(--sk-text)}.sk-access{display:grid;gap:8px;margin:6px 0 4px;padding:8px 10px;border:1px solid var(--sk-border);border-radius:11px;background:color-mix(in srgb,var(--sk-bg) 60%,transparent);min-width:0}.sk-access-row{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center}.sk-access .sk-check{color:var(--sk-text)}.sk-step-panel{display:grid;gap:6px;min-width:0}.sk-step-buttons{display:flex;flex-wrap:wrap;gap:8px}.sk-step-text{margin:0;font-size:.78rem;line-height:1.45;color:var(--sk-text)}.sk-shortcuts summary{cursor:pointer;font-weight:800;font-size:.78rem;color:var(--sk-text)}.sk-shortcut-list{display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 10px;margin:6px 0 0;font-size:.76rem;color:var(--sk-text)}.sk-shortcut-list dd{margin:0}.skatelab-shell kbd{display:inline-block;min-width:1.6em;padding:1px 6px;border:1px solid var(--sk-border);border-bottom-width:2px;border-radius:5px;font:700 .74rem ui-monospace,monospace;color:var(--sk-text);text-align:center}',
      '.sk-mission-banner,.sk-assignment{border:1px solid var(--sk-accent);border-radius:11px;padding:8px 10px;display:grid;gap:6px;min-width:0;background:color-mix(in srgb,var(--sk-accent) 9%,transparent)}.sk-mission-banner p,.sk-assignment p{margin:0;font-size:.78rem;line-height:1.45;color:var(--sk-text)}.sk-assignment{margin:0 0 12px}.sk-mission-meter{height:8px;border-radius:999px;background:color-mix(in srgb,var(--sk-border) 55%,transparent);overflow:hidden;margin:6px 0}.sk-mission-meter span{display:block;height:100%;background:var(--sk-green)}.sk-mission-list{list-style:none;margin:8px 0 0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:8px}.sk-mission{border:1px solid var(--sk-border);border-radius:11px;padding:8px 10px;display:grid;gap:5px;min-width:0;align-content:start}.sk-mission.is-active{border-color:var(--sk-accent);box-shadow:inset 0 0 0 1px var(--sk-accent)}.sk-mission.is-done{border-color:var(--sk-green)}.sk-mission-title{margin:0;font-size:.84rem;display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap}.sk-mission-xp{font-size:.7rem;color:var(--sk-cyan);font-weight:850}.sk-mission-goal,.sk-mission-status{margin:0;font-size:.76rem;line-height:1.4}.sk-mission-goal{color:var(--sk-text)}.sk-mission-hints{margin:0;padding-left:18px;font-size:.74rem;color:var(--sk-text);display:grid;gap:3px}.sk-mission-guess{display:grid;gap:4px}.sk-mission-guess label{font-size:.76rem;font-weight:750;color:var(--sk-text)}.sk-mission-guess input{max-width:160px}',
      '.sk-support{margin-top:12px;display:grid;grid-template-columns:minmax(0,1fr);gap:8px}.sk-teacher,.sk-missions,.sk-access{grid-template-columns:minmax(0,1fr)}.sk-support h3{margin:0}.sk-level{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;font-size:.78rem;font-weight:750;min-width:0}.sk-level select{flex:1 1 12em;width:auto;max-width:100%;min-width:0}.sk-plain{border-left:3px solid var(--sk-green);padding:6px 10px;background:color-mix(in srgb,var(--sk-green) 8%,transparent)}.sk-plain h4{margin:0 0 4px;font-size:.82rem}.sk-plain p{margin:0;font-size:.82rem;line-height:1.5;color:var(--sk-text)}.sk-vocab{display:flex;flex-wrap:wrap;gap:6px}.sk-vocab-term{border:1px dashed var(--sk-cyan);border-radius:999px;background:transparent;color:var(--sk-text);padding:5px 10px;font-size:.74rem;font-weight:750;cursor:help}.sk-vocab-term[aria-expanded=true]{border-style:solid;background:color-mix(in srgb,var(--sk-cyan) 14%,transparent)}.sk-vocab-def{border:1px solid var(--sk-cyan);border-radius:10px;padding:8px 10px;display:grid;gap:4px}.sk-vocab-def[hidden]{display:none}.sk-vocab-def p{margin:0;font-size:.8rem;line-height:1.45;color:var(--sk-text)}.sk-maths summary{cursor:pointer;font-weight:800;font-size:.8rem;color:var(--sk-text);margin-top:8px}.sk-extended{margin-top:10px;border-left:3px solid var(--sk-compare);padding:6px 10px}.sk-extended h4{margin:0 0 4px;font-size:.82rem}.sk-extended ul{margin:0;padding-left:18px;display:grid;gap:4px;font-size:.76rem;line-height:1.45;color:var(--sk-text)}.sk-teacher{margin:0 0 12px;display:grid;gap:8px}.sk-teacher .sk-check{color:var(--sk-text)}.sk-teacher h4{margin:6px 0 0;font-size:.84rem}',
      // Engagement pass: predict + run first, start-point drag handle, ghost note, ride description.
      // Sports-labs pass: one "More controls" disclosure, a compact phone header, a quiet stage before the first run.
      '.sk-more{border:1px solid var(--sk-border);border-radius:12px;background:color-mix(in srgb,var(--sk-panel) 70%,transparent);min-width:0}.sk-more>summary{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 10px;min-block-size:44px;padding:10px 12px;cursor:pointer;color:var(--sk-text);font-weight:850;font-size:.86rem}.sk-more>summary{list-style:none}.sk-more>summary::-webkit-details-marker{display:none}.sk-more>summary .sk-more-title::before{content:"▸";display:inline-block;inline-size:1.1em;color:var(--sk-accent)}.sk-more[open]>summary .sk-more-title::before{content:"▾"}.sk-more>summary .sk-more-hint{color:var(--sk-muted);font-weight:600;font-size:.75rem}.sk-more[open]>summary{border-bottom:1px solid var(--sk-border)}.sk-more-body{display:grid;gap:13px;padding:12px;min-width:0}.sk-advanced-title{margin:0;font-size:.8rem;font-weight:800;color:var(--sk-text)}.sk-quickstart-dock{margin-top:10px}.sk-quickstart-dock .sk-quickstart{border-bottom:0;padding-bottom:0}',
      '.skatelab-shell[data-skatelab-prediction-locked=true] .sk-timeline,.skatelab-shell[data-skatelab-prediction-locked=true] .sk-phase-insight,.skatelab-shell[data-skatelab-prediction-locked=true] .sk-stage-legend{display:none}',
      '@container(max-width:560px){.sk-header{padding:10px 12px;gap:8px;margin-bottom:10px}.sk-hero-badge,.sk-kicker{display:none}.sk-heading{align-items:center}.sk-hero-pill{display:none}.sk-hero-meta{padding-top:8px;gap:6px}.sk-preset-row{margin-left:0}}',
      '@media(forced-colors:active){.sk-more{border-color:CanvasText}}',
      '.sk-result-card{margin-top:10px;padding:12px 14px;border-radius:14px;border:2px solid var(--sk-border);background:color-mix(in srgb,var(--sk-panel) 88%,transparent);display:grid;gap:7px;min-width:0;animation:sk-card-in .28s ease-out}.sk-result-card.is-good{border-color:var(--sk-green)}.sk-result-card.is-miss{border-color:var(--sk-accent)}.sk-result-card-head{display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px}.sk-result-card-mark{flex:0 0 auto;inline-size:30px;block-size:30px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-weight:900;font-size:1rem;border:2px solid currentColor;color:var(--sk-accent)}.sk-result-card.is-good .sk-result-card-mark{color:var(--sk-green)}.sk-result-card-title{margin:0;flex:1 1 200px;font-size:clamp(1.05rem,2.4vw,1.35rem);line-height:1.2;color:var(--sk-text)}.sk-result-card-detail{margin:0;color:var(--sk-text);font-weight:750;font-size:.9rem}.sk-result-card-why,.sk-result-card-next-label,.sk-result-card-mission{margin:0;color:var(--sk-muted);font-size:.82rem;line-height:1.45}.sk-result-card-next{display:grid;gap:6px;padding-top:7px;border-top:1px solid var(--sk-border)}.sk-result-card-chips{display:flex;flex-wrap:wrap;gap:7px}.sk-idea-chip{min-block-size:44px;padding:8px 14px;border-radius:999px;border:1px solid var(--sk-cyan);background:color-mix(in srgb,var(--sk-cyan) 12%,transparent);color:var(--sk-text);font-weight:800;font-size:.84rem;cursor:pointer}.sk-idea-chip:hover:not(:disabled){background:color-mix(in srgb,var(--sk-cyan) 24%,transparent)}.sk-idea-chip:disabled{opacity:.5;cursor:not-allowed}@keyframes sk-card-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}.reduce-motion .sk-result-card{animation:none}@media(prefers-reduced-motion:reduce){.sk-result-card{animation:none}}@media(forced-colors:active){.sk-result-card,.sk-idea-chip{border-color:CanvasText}}',
      '.sk-quickstart{display:grid;gap:9px;min-width:0;padding-bottom:12px;border-bottom:1px solid var(--sk-border)}.sk-quickstart .sk-run{min-block-size:48px}.sk-start-handle{position:absolute;inline-size:44px;block-size:44px;border-radius:50%;border:2px dashed #f6b83f;background:rgba(246,184,63,.12);color:#f6b83f;display:flex;align-items:center;justify-content:center;font:800 16px/1 ui-sans-serif,system-ui;cursor:ns-resize;touch-action:none;z-index:5;user-select:none}.sk-start-handle:hover{background:rgba(246,184,63,.24)}.sk-start-handle[hidden]{display:none!important}.sk-ghost-note{margin:6px 2px 0;padding:6px 9px;border-left:3px dashed var(--sk-text);color:var(--sk-text);font-size:.78rem;line-height:1.45}.sk-describe{margin-top:6px}.sk-describe summary{cursor:pointer;font-weight:800;font-size:.8rem;color:var(--sk-text)}.sk-comparison-line{margin:6px 2px 0}',
      // Day look: the few places that paint a fixed dark color instead of a palette variable.
      '.skatelab-shell[data-skatelab-look=day] .sk-header{background:linear-gradient(135deg,#ffffff 0%,#eef6fb 56%,#e2f1f7 100%);border-color:rgba(21,94,117,.42);box-shadow:0 8px 22px rgba(15,23,42,.10)}.skatelab-shell[data-skatelab-look=day] .sk-hero-badge{background:rgba(21,94,117,.09);border-color:rgba(21,94,117,.5)}.skatelab-shell[data-skatelab-look=day] .sk-hero-pill{background:#f1f5f9;border-color:#94a3b8}.skatelab-shell[data-skatelab-look=day] .sk-preset-chip{background:#fff7e6;border-color:#b45309}.skatelab-shell[data-skatelab-look=day] .sk-preset-chip:hover:not(:disabled){background:#fde9c0}.skatelab-shell[data-skatelab-look=day] .sk-back{background:#ffffff}.skatelab-shell[data-skatelab-look=day] .sk-view-switch button[aria-pressed=true]{background:#f6b83f;color:#251600}.skatelab-shell[data-skatelab-look=day] .sk-canvas-frame{background:#dff0fc;box-shadow:inset 0 0 0 1px rgba(71,85,105,.4),0 10px 26px rgba(15,23,42,.12)}.skatelab-shell[data-skatelab-look=day] .sk-start-handle{border-color:#92400e;color:#92400e;background:rgba(255,255,255,.62)}.skatelab-shell[data-skatelab-look=day] .sk-start-handle:hover{background:rgba(255,255,255,.85)}.skatelab-shell[data-skatelab-look=day] .sk-ebar-fill.is-negative{background-image:repeating-linear-gradient(45deg,transparent 0 3px,rgba(255,255,255,.65) 3px 6px)}.skatelab-shell[data-skatelab-look=day] .sk-ledger-potential{background:var(--sk-pe)}.skatelab-shell[data-skatelab-look=day] .sk-run[aria-disabled=true],.skatelab-shell[data-skatelab-look=day] .sk-run:disabled{opacity:1;background:#e7dcc6;color:#3f2a05;box-shadow:none}',
      '@media(forced-colors:active){.sk-start-handle{forced-color-adjust:none;border-color:CanvasText;color:CanvasText;background:Canvas}.sk-ghost-note,.sk-quickstart{border-color:CanvasText!important}}',
      '@media(forced-colors:active){.sk-mission,.sk-mission-banner,.sk-assignment,.sk-vocab-term,.sk-vocab-def,.sk-access{border-color:CanvasText!important}.sk-mission-meter span{forced-color-adjust:none;background:CanvasText!important}}',
      '@media(prefers-reduced-motion:reduce){.skatelab-shell *{scroll-behavior:auto!important;transition-duration:.01ms!important;animation-duration:.01ms!important;animation-iteration-count:1!important}}@media(forced-colors:active){.skatelab-shell button,.skatelab-shell input,.skatelab-shell select,.skatelab-shell textarea,.sk-stage,.sk-controls,.sk-panel,.sk-metric,.sk-switch,.sk-timeline{forced-color-adjust:auto;border-color:CanvasText!important}.skatelab-shell button:focus-visible,.skatelab-shell input:focus-visible,.skatelab-shell select:focus-visible,.skatelab-shell textarea:focus-visible,.skatelab-shell summary:focus-visible{outline:3px solid Highlight!important}.sk-canvas-frame{border:2px solid CanvasText}.sk-canvas-summary,.sk-model-note{border-color:CanvasText!important}}',
      // Wave 34: accessible sr-only tables, 3-theme safety hotline banner, and non-default Gap/Flat deep labs + offline coach.
      '.skatelab-shell .sr-only{position:absolute!important;width:1px!important;height:1px!important;padding:0!important;margin:-1px!important;overflow:hidden!important;clip:rect(0,0,0,0)!important;white-space:nowrap!important;border:0!important}',
      '.sk-safety-banner{margin:0 0 12px;padding:12px 14px;border-radius:12px;border:2px solid #f87171;background:#450a0a;color:#fef2f2;display:grid;gap:6px;font-size:.84rem;line-height:1.45}.sk-safety-banner.is-nudge{border-color:#f6b83f;background:#422006;color:#fefce8}.sk-safety-banner strong{color:inherit}.skatelab-shell[data-skatelab-look=day] .sk-safety-banner{background:#fef2f2;border-color:#b91c1c;color:#7f1d1d}.skatelab-shell[data-skatelab-look=day] .sk-safety-banner.is-nudge{background:#fffbeb;border-color:#92400e;color:#78350f}.theme-contrast .skatelab-shell .sk-safety-banner,.theme-contrast .skatelab-shell .sk-safety-banner.is-nudge{background:#000000!important;border:2px solid #ffff00!important;color:#ffff00!important}',
      '.sk-w34-wrap{display:grid;gap:12px;margin-top:12px}.sk-w34-lab{display:grid;gap:10px}.sk-w34-lab h3{margin:0;font-size:.96rem;color:var(--sk-text)}.sk-w34-lab h4{margin:0;font-size:.84rem;color:var(--sk-text)}.sk-w34-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px}.sk-w34-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px}.sk-w34-kpi{border:1px solid var(--sk-border);border-radius:10px;padding:8px 10px;background:var(--sk-bg)}.sk-w34-kpi strong{display:block;font-size:.96rem;color:var(--sk-text);font-variant-numeric:tabular-nums}.sk-w34-kpi span{display:block;font-size:.7rem;color:var(--sk-muted);margin-top:2px}',
      '.sk-w34-svg{display:block;width:100%;max-width:640px;margin:0 auto;height:auto;border:1px solid var(--sk-border);border-radius:10px;background:var(--sk-bg)}.sk-w34-forecast{border:1px solid var(--sk-border);border-radius:12px;padding:10px 12px;background:var(--sk-bg);display:grid;gap:8px}.sk-w34-choices{display:grid;gap:6px}.sk-w34-choice{text-align:left;border:1px solid var(--sk-border);border-radius:9px;padding:8px 10px;background:var(--sk-panel);color:var(--sk-text);font-size:.78rem;font-weight:700;cursor:pointer}.sk-w34-choice[aria-pressed=true]{border:2px solid var(--sk-cyan);background:var(--sk-bg);color:var(--sk-text)}.sk-w34-primary{border:0;border-radius:10px;background:#f6b83f;color:#1c1000;font-weight:850;padding:8px 14px;cursor:pointer}.sk-w34-primary:disabled{opacity:.55;cursor:not-allowed}.sk-w34-verdict{margin:0;padding:9px 11px;border-radius:10px;border-left:3px solid var(--sk-cyan);background:var(--sk-panel);color:var(--sk-text);font-size:.78rem;line-height:1.45}.sk-w34-verdict.is-good{border-left-color:var(--sk-green)}.sk-w34-verdict.is-why{border-left-color:var(--sk-accent)}.sk-w34-chips{display:flex;flex-wrap:wrap;gap:6px}.sk-w34-chip{border:1px solid var(--sk-border);border-radius:999px;padding:5px 10px;background:var(--sk-bg);color:var(--sk-text);font-size:.74rem;font-weight:700;cursor:pointer}.sk-w34-chip[aria-pressed=true]{border:2px solid var(--sk-cyan)}.sk-w34-coach-out{margin:0;padding:9px 11px;border-radius:10px;border:1px solid var(--sk-border);background:var(--sk-bg);color:var(--sk-text);font-size:.8rem;line-height:1.48}',
      '.theme-contrast .skatelab-shell .sk-w34-primary{background:#ffff00!important;color:#000000!important;border:2px solid #ffff00!important}.theme-contrast .skatelab-shell .sk-w34-primary:disabled{background:#000000!important;color:#ffff00!important;border:2px dashed #ffff00!important;opacity:1!important}.theme-contrast .skatelab-shell .sk-w34-choice[aria-pressed=true],.theme-contrast .skatelab-shell .sk-w34-chip[aria-pressed=true]{border:2px solid #00ff00!important;background:#000000!important;color:#ffff00!important}',
      '@media(forced-colors:active){.sk-safety-banner,.sk-w34-kpi,.sk-w34-svg,.sk-w34-forecast,.sk-w34-choice,.sk-w34-chip,.sk-w34-verdict,.sk-w34-coach-out{border-color:CanvasText!important}.skatelab-shell :is([role="tab"][aria-selected="true"],button[aria-pressed="true"],[aria-current="page"]){background:Highlight!important;color:HighlightText!important;border-color:Highlight!important;outline:2px solid Highlight!important;outline-offset:1px!important;forced-color-adjust:none!important}.skatelab-shell :is([role="tab"][aria-selected="true"],button[aria-pressed="true"],[aria-current="page"]) *{color:HighlightText!important;forced-color-adjust:none!important}}'
    ].join('');
    document.head.appendChild(style);
  }

  installStyles();

  function _skClampedDpr() {
    var raw = (typeof window !== 'undefined' && Number.isFinite(window.devicePixelRatio)) ? window.devicePixelRatio : 1;
    return Math.max(1, Math.min(2.5, raw));
  }

  function computeTrackEnergyAndGForce(opts) {
    var cfg = (opts && typeof opts === 'object') ? opts : {};
    var massKg = Number.isFinite(Number(cfg.massKg)) ? Math.max(10, Math.min(250, Number(cfg.massKg))) : 60;
    var g = Number.isFinite(Number(cfg.gravity)) ? Math.max(0.5, Math.min(30, Number(cfg.gravity))) : 9.81;
    var startHeightM = Number.isFinite(Number(cfg.startHeightM)) ? Math.max(0, Math.min(80, Number(cfg.startHeightM))) : 4.0;
    var currentHeightM = Number.isFinite(Number(cfg.currentHeightM)) ? Math.max(0, Math.min(80, Number(cfg.currentHeightM))) : 0;
    var radiusM = Number.isFinite(Number(cfg.radiusOfCurvatureM)) ? Math.max(0.5, Math.min(100, Number(cfg.radiusOfCurvatureM))) : 3.0;
    var frictionMu = Number.isFinite(Number(cfg.frictionMu)) ? Math.max(0, Math.min(0.6, Number(cfg.frictionMu))) : 0;
    var arcLengthM = Number.isFinite(Number(cfg.arcLengthM)) ? Math.max(0, Math.min(1000, Number(cfg.arcLengthM))) : 0;
    var beta = Number.isFinite(Number(cfg.wheelInertiaFactor)) ? Math.max(0, Math.min(1.0, Number(cfg.wheelInertiaFactor))) : 0.05;

    var initialEnergyJ = massKg * g * startHeightM;
    var potentialEnergyJ = massKg * g * currentHeightM;
    var rawThermal = frictionMu * massKg * g * arcLengthM;
    var availableDrop = Math.max(0, initialEnergyJ - potentialEnergyJ);
    var thermalLossJ = Math.min(availableDrop, rawThermal);
    var totalKineticEnergyJ = Math.max(0, initialEnergyJ - potentialEnergyJ - thermalLossJ);
    var translationalKeJ = totalKineticEnergyJ / (1 + beta);
    var rotationalKeJ = totalKineticEnergyJ - translationalKeJ;
    var speedMs = Math.sqrt(Math.max(0, (2 * translationalKeJ) / massKg));

    var centripetalAccelMs2 = (speedMs * speedMs) / radiusM;
    var normalForceG = 1 + centripetalAccelMs2 / g;
    var normalForceN = normalForceG * massKg * g;
    var loopTopNormalG = centripetalAccelMs2 / g - 1;

    // Minimum entry height to clear a vertical circular loop of radius R:
    // At top (h = 2R): v_top^2 >= gR => E_k,top = 0.5*(1+beta)*m*g*R => h_min,ideal = ((5 + beta)/2)*R
    var hMinNoFrictionM = ((5 + beta) / 2) * radiusM;
    var hMinM = hMinNoFrictionM + frictionMu * Math.PI * radiusM;
    var clearsLoop = startHeightM >= hMinM - 1e-9;

    var totalAccountedEnergyJ = potentialEnergyJ + totalKineticEnergyJ + thermalLossJ;
    var energyResidualJ = currentHeightM <= startHeightM ? Math.abs(totalAccountedEnergyJ - initialEnergyJ) : 0;

    return {
      massKg: massKg,
      gravity: g,
      startHeightM: startHeightM,
      currentHeightM: currentHeightM,
      radiusOfCurvatureM: radiusM,
      frictionMu: frictionMu,
      arcLengthM: arcLengthM,
      wheelInertiaFactor: beta,
      initialEnergyJ: initialEnergyJ,
      potentialEnergyJ: potentialEnergyJ,
      totalKineticEnergyJ: totalKineticEnergyJ,
      translationalKeJ: translationalKeJ,
      rotationalKeJ: rotationalKeJ,
      thermalLossJ: thermalLossJ,
      totalAccountedEnergyJ: totalAccountedEnergyJ,
      energyResidualJ: energyResidualJ,
      speedMs: speedMs,
      centripetalAccelMs2: centripetalAccelMs2,
      normalForceN: normalForceN,
      normalForceG: normalForceG,
      loopTopNormalG: loopTopNormalG,
      hMinM: hMinM,
      hMinNoFrictionM: hMinNoFrictionM,
      clearsLoop: clearsLoop
    };
  }

  function _skTrackProfile(trackType) {
    var kind = String(trackType || 'halfpipe').toLowerCase().trim();
    if (kind === 'w-track' || kind === 'wtrack') {
      return {
        id: 'w-track',
        y: function (x) { return 0.015 * x * x * x * x - 0.18 * x * x + 0.54; },
        dy: function (x) { return 0.06 * x * x * x - 0.36 * x; },
        d2y: function (x) { return 0.18 * x * x - 0.36; },
        startXForHeight: function (h0) {
          var target = Math.max(0.6, h0);
          var lo = 2.45, hi = 12;
          for (var i = 0; i < 40; i++) {
            var mid = 0.5 * (lo + hi);
            var val = 0.015 * mid * mid * mid * mid - 0.18 * mid * mid + 0.54;
            if (val < target) lo = mid; else hi = mid;
          }
          return -0.5 * (lo + hi);
        }
      };
    }
    if (kind === 'ramp') {
      return {
        id: 'ramp',
        y: function (x) { return 0.08 * x * x + 0.003 * x * x * x * x; },
        dy: function (x) { return 0.16 * x + 0.012 * x * x * x; },
        d2y: function (x) { return 0.16 + 0.036 * x * x; },
        startXForHeight: function (h0) {
          var lo = 0, hi = 15;
          for (var i = 0; i < 40; i++) {
            var mid = 0.5 * (lo + hi);
            if (0.08 * mid * mid + 0.003 * mid * mid * mid * mid < h0) lo = mid; else hi = mid;
          }
          return -0.5 * (lo + hi);
        }
      };
    }
    // Smooth parabolic halfpipe bowl y(x) = x^2 / (2 * R0), R0 = 4 m
    var R0 = 4.0;
    return {
      id: kind === 'parabola' ? 'parabola' : 'halfpipe',
      y: function (x) { return (x * x) / (2 * R0); },
      dy: function (x) { return x / R0; },
      d2y: function () { return 1 / R0; },
      startXForHeight: function (h0) { return -Math.sqrt(Math.max(0, 2 * R0 * h0)); }
    };
  }

  function simulateHalfPipePass(opts) {
    var cfg = (opts && typeof opts === 'object') ? opts : {};
    var profile = _skTrackProfile(cfg.trackType);
    var startHeightM = Number.isFinite(Number(cfg.startHeightM)) ? Math.max(0.2, Math.min(20, Number(cfg.startHeightM))) : 3.2;
    var massKg = Number.isFinite(Number(cfg.massKg)) ? Math.max(10, Math.min(250, Number(cfg.massKg))) : 62;
    var frictionMu = Number.isFinite(Number(cfg.frictionMu)) ? Math.max(0, Math.min(0.4, Number(cfg.frictionMu))) : 0;
    var g = Number.isFinite(Number(cfg.gravity)) ? Math.max(0.5, Math.min(30, Number(cfg.gravity))) : 9.81;
    var durationSec = Number.isFinite(Number(cfg.durationSec)) ? Math.max(0.5, Math.min(20, Number(cfg.durationSec))) : 6.0;

    var x = profile.startXForHeight(startHeightM);
    var y0 = profile.y(x);
    var v = 0;
    var s = 0;
    var thermal = 0;
    var initialEnergyJ = massKg * g * y0;

    function geom(px) {
      var yp = profile.dy(px);
      var ypp = profile.d2y(px);
      var invNorm = 1 / Math.sqrt(1 + yp * yp);
      var sinT = yp * invNorm;
      var cosT = invNorm;
      var kappa = ypp * invNorm * invNorm * invNorm;
      return { sinT: sinT, cosT: cosT, kappa: kappa };
    }

    function deriv(px, pv, dirSign) {
      var gm = geom(px);
      var nPerKg = Math.max(0, g * gm.cosT + gm.kappa * pv * pv);
      var fricAccel = frictionMu * nPerKg * dirSign;
      var at = -g * gm.sinT - fricAccel;
      var dx = pv * gm.cosT;
      var ds = Math.abs(pv);
      var dEth = frictionMu * massKg * nPerKg * Math.abs(pv);
      return { dx: dx, dv: at, ds: ds, dEth: dEth };
    }

    function rk4Step(st, h, dirSign) {
      var k1 = deriv(st.x, st.v, dirSign);
      var k2 = deriv(st.x + 0.5 * h * k1.dx, st.v + 0.5 * h * k1.dv, dirSign);
      var k3 = deriv(st.x + 0.5 * h * k2.dx, st.v + 0.5 * h * k2.dv, dirSign);
      var k4 = deriv(st.x + h * k3.dx, st.v + h * k3.dv, dirSign);
      return {
        x: st.x + (h / 6) * (k1.dx + 2 * k2.dx + 2 * k3.dx + k4.dx),
        v: st.v + (h / 6) * (k1.dv + 2 * k2.dv + 2 * k3.dv + k4.dv),
        s: st.s + (h / 6) * (k1.ds + 2 * k2.ds + 2 * k3.ds + k4.ds),
        thermal: st.thermal + (h / 6) * (k1.dEth + 2 * k2.dEth + 2 * k3.dEth + k4.dEth)
      };
    }

    var dt = 0.004;
    var totalSteps = Math.round(durationSec / dt);
    var sampleStride = Math.max(1, Math.floor(totalSteps / 150));
    var samples = [];
    var maxDrift = 0;
    var peakSpeedMs = 0;
    var peakNormalForceG = 1;
    var stuck = false;

    function record(tNow) {
      var py = profile.y(x);
      var gm = geom(x);
      var ke = 0.5 * massKg * v * v;
      var pe = massKg * g * py;
      var totalE = ke + pe + thermal;
      var drift = Math.abs(totalE - initialEnergyJ);
      if (drift > maxDrift) maxDrift = drift;
      if (Math.abs(v) > peakSpeedMs) peakSpeedMs = Math.abs(v);
      var ng = Math.max(0, (g * gm.cosT + gm.kappa * v * v) / g);
      if (ng > peakNormalForceG) peakNormalForceG = ng;
      samples.push({
        t: Number(tNow.toFixed(4)),
        s: s,
        x: x,
        y: py,
        v: v,
        ke: ke,
        pe: pe,
        thermal: thermal,
        totalEnergy: totalE,
        normalForceG: ng
      });
    }

    record(0);
    for (var step = 1; step <= totalSteps; step++) {
      if (!stuck) {
        var cur = { x: x, v: v, s: s, thermal: thermal };
        var sign;
        if (Math.abs(v) > 1e-10) {
          sign = v > 0 ? 1 : -1;
        } else {
          var gm0 = geom(x);
          if (Math.abs(gm0.sinT) <= frictionMu * gm0.cosT + 1e-12) {
            stuck = true;
            v = 0;
          }
          sign = gm0.sinT > 0 ? -1 : 1;
        }
        if (!stuck) {
          var nxt = rk4Step(cur, dt, sign);
          // Handle exact turning point when velocity crosses zero under friction
          if (v !== 0 && ((v > 0 && nxt.v < 0) || (v < 0 && nxt.v > 0))) {
            var lo = 0, hi = dt;
            var midState = cur;
            for (var it = 0; it < 12; it++) {
              var mid = 0.5 * (lo + hi);
              var ms = rk4Step(cur, mid, sign);
              if ((v > 0 && ms.v > 0) || (v < 0 && ms.v < 0)) { lo = mid; midState = ms; }
              else { hi = mid; }
            }
            var hStop = 0.5 * (lo + hi);
            var atStop = rk4Step(cur, hStop, sign);
            atStop.v = 0;
            var rem = dt - hStop;
            var gmStop = geom(atStop.x);
            if (Math.abs(gmStop.sinT) <= frictionMu * gmStop.cosT + 1e-12) {
              x = atStop.x; v = 0; s = atStop.s; thermal = atStop.thermal;
              stuck = true;
            } else {
              var nextSign = gmStop.sinT > 0 ? -1 : 1;
              var after = rk4Step(atStop, rem, nextSign);
              x = after.x; v = after.v; s = after.s; thermal = after.thermal;
            }
          } else {
            x = nxt.x; v = nxt.v; s = nxt.s; thermal = nxt.thermal;
          }
        }
      }
      if (step % sampleStride === 0 || step === totalSteps) {
        record(step * dt);
      }
    }

    return {
      trackType: profile.id,
      startHeightM: y0,
      massKg: massKg,
      frictionMu: frictionMu,
      gravity: g,
      durationSec: durationSec,
      initialEnergyJ: initialEnergyJ,
      maxEnergyDriftJ: maxDrift,
      energyConserved: maxDrift < 1e-3,
      peakSpeedMs: peakSpeedMs,
      peakNormalForceG: peakNormalForceG,
      finalThermalJ: thermal,
      finalHeightM: profile.y(x),
      samples: samples
    };
  }

  function SkateEnergyPhaseCanvas(props) {
    var R = (props && props.React) || (typeof window !== 'undefined' && window.React);
    if (!R) return null;
    var el = R.createElement;
    var look = (props && props.look) || ((props && props.isContrast) ? 'contrast' : ((props && props.isDark === false) ? 'day' : 'night'));
    var isContrast = look === 'contrast';
    var isDay = look === 'day';

    var trackState = R.useState((props && props.initialTrackType) || 'halfpipe');
    var trackType = trackState[0], setTrackType = trackState[1];
    var hState = R.useState((props && props.initialStartHeightM != null) ? props.initialStartHeightM : 3.2);
    var startHeightM = hState[0], setStartHeightM = hState[1];
    var muState = R.useState((props && props.initialFrictionMu != null) ? props.initialFrictionMu : 0.02);
    var frictionMu = muState[0], setFrictionMu = muState[1];
    var playState = R.useState(true);
    var playing = playState[0], setPlaying = playState[1];
    var descOpenState = R.useState(false);
    var descOpen = descOpenState[0], setDescOpen = descOpenState[1];
    var sonifyState = R.useState(false);
    var sonifying = sonifyState[0], setSonifying = sonifyState[1];

    var canvasRef = R.useRef(null);
    var wrapRef = R.useRef(null);

    var pass = R.useMemo(function () {
      return simulateHalfPipePass({
        trackType: trackType,
        startHeightM: startHeightM,
        massKg: (props && props.massKg) || 62,
        frictionMu: frictionMu,
        gravity: (props && props.gravity) || 9.81,
        durationSec: 6.0
      });
    }, [trackType, startHeightM, frictionMu, props && props.massKg, props && props.gravity]);

    var loopCheck = R.useMemo(function () {
      return computeTrackEnergyAndGForce({
        massKg: pass.massKg,
        startHeightM: startHeightM,
        currentHeightM: 0,
        radiusOfCurvatureM: 1.5,
        frictionMu: frictionMu,
        arcLengthM: 0,
        wheelInertiaFactor: 0.05
      });
    }, [pass.massKg, startHeightM, frictionMu]);

    // Wire to window.__alloGraphAccess (describeGraph / sonifyPlan)
    var graphSeries = R.useMemo(function () {
      return pass.samples.map(function (pt) { return { x: pt.t, y: pt.normalForceG }; });
    }, [pass]);

    var graphAccess = (typeof window !== 'undefined' && ((window.StemLab && window.StemLab._graphAccess) || window.__alloGraphAccess)) || null;
    var graphDesc = R.useMemo(function () {
      if (graphAccess && typeof graphAccess.describeGraph === 'function' && graphSeries.length >= 2) {
        try {
          var d = graphAccess.describeGraph(graphSeries, { name: 'Normal force G-load over time' });
          if (d && d.text) return d.text;
        } catch (_) {}
      }
      return 'Peak normal force ' + pass.peakNormalForceG.toFixed(2) + ' g, peak speed ' + pass.peakSpeedMs.toFixed(2) + ' m/s, max energy drift ' + pass.maxEnergyDriftJ.toExponential(2) + ' J.';
    }, [graphAccess, graphSeries, pass]);

    R.useEffect(function () {
      return function () {
        try {
          var g = (typeof window !== 'undefined' && ((window.StemLab && window.StemLab._graphAccess) || window.__alloGraphAccess)) || null;
          if (g && g.isPlaying && g.isPlaying('sk-phase-g') && g.stop) g.stop();
        } catch (_) {}
      };
    }, []);

    var headingId = 'sk-energy-phase-heading';
    var summaryId = 'sk-energy-phase-summary';
    var heightId = 'sk-energy-phase-height';

    R.useEffect(function () {
      var cv = canvasRef.current;
      var wrap = wrapRef.current;
      if (!cv) return undefined;
      var rafId = null;
      var disposed = false;
      var animIdx = 0;
      var lastTs = 0;
      var reduced = !!(props && props.reduceMotion === true);
      if (!reduced) {
        try {
          if (cv && typeof cv.closest === 'function' && cv.closest('.reduce-motion')) reduced = true;
          else if (typeof document !== 'undefined' && document.querySelector && document.querySelector('.reduce-motion')) reduced = true;
        } catch (_) {}
      }
      if (!reduced) {
        try { reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (_) {}
      }

      function draw(cursorFrac) {
        var ctx2 = cv.getContext && cv.getContext('2d');
        if (!ctx2) return;
        var rectW = (wrap && wrap.clientWidth) ? wrap.clientWidth : (cv.clientWidth || 660);
        var W = Math.max(300, Math.min(920, Math.round(rectW)));
        var H = Math.round(Math.max(220, Math.min(285, W * 0.36)));
        var dpr = _skClampedDpr();
        var tw = Math.round(W * dpr), th = Math.round(H * dpr);
        if (cv.width !== tw || cv.height !== th) { cv.width = tw; cv.height = th; }
        cv.setAttribute('data-hidpi-dpr', String(dpr));
        if (typeof ctx2.setTransform === 'function') ctx2.setTransform(dpr, 0, 0, dpr, 0, 0);
        if (typeof ctx2.fillRect !== 'function' || typeof ctx2.beginPath !== 'function') return;
        var safeStrokeRect = function (rx, ry, rw, rh) {
          if (typeof ctx2.strokeRect === 'function') ctx2.strokeRect(rx, ry, rw, rh);
          else if (typeof ctx2.moveTo === 'function' && typeof ctx2.lineTo === 'function' && typeof ctx2.stroke === 'function') {
            ctx2.beginPath(); ctx2.moveTo(rx, ry); ctx2.lineTo(rx + rw, ry); ctx2.lineTo(rx + rw, ry + rh); ctx2.lineTo(rx, ry + rh);
            if (typeof ctx2.closePath === 'function') ctx2.closePath();
            ctx2.stroke();
          }
        };
        var safeFillText = function (txt, tx, ty) { if (typeof ctx2.fillText === 'function') ctx2.fillText(txt, tx, ty); };

        var ast = (typeof window !== 'undefined' && window.AlloStemTheme && typeof window.AlloStemTheme.palette === 'function')
          ? window.AlloStemTheme.palette(isContrast ? 'contrast' : (isDay ? 'light' : 'dark')) : null;
        var bg = isContrast ? '#000000' : (isDay ? ((ast && ast.canvas) || '#f8fafc') : ((ast && ast.canvas) || '#0b1220'));
        var panelBg = isContrast ? '#000000' : (isDay ? '#ffffff' : '#111b2e');
        var ink = isContrast ? '#ffffff' : (isDay ? '#0f172a' : '#f1f5f9');
        var muted = isContrast ? '#ffff00' : (isDay ? '#334155' : '#cbd5e1');
        var border = isContrast ? '#ffff00' : (isDay ? '#94a3b8' : '#334155');

        ctx2.clearRect(0, 0, W, H);
        ctx2.fillStyle = bg;
        ctx2.fillRect(0, 0, W, H);

        var gap = 10;
        var colW = Math.floor((W - gap * 4) / 3);
        var pT = 26, pH = H - 46;
        var samples = pass.samples;
        var curI = Math.min(samples.length - 1, Math.max(0, Math.floor(cursorFrac * (samples.length - 1))));
        var cur = samples[curI] || samples[0];
        var E0 = Math.max(1, pass.initialEnergyJ);

        // Panel 1: Energy Budget Bars (KE, PE, Thermal vs E0)
        var x1 = gap;
        ctx2.fillStyle = panelBg;
        ctx2.fillRect(x1, pT, colW, pH);
        ctx2.strokeStyle = border;
        safeStrokeRect(x1, pT, colW, pH);
        ctx2.fillStyle = ink;
        ctx2.font = '700 11px system-ui, sans-serif';
        safeFillText('Energy Budget (J)', x1 + 4, 17);

        var bars = [
          { label: 'KE', val: cur.ke, col: isContrast ? '#00ffff' : '#06b6d4' },
          { label: 'PE', val: cur.pe, col: isContrast ? '#ff66ff' : '#6366f1' },
          { label: 'Th', val: cur.thermal, col: isContrast ? '#ffff00' : '#f59e0b' },
          { label: 'Tot', val: cur.totalEnergy, col: isContrast ? '#00ff66' : '#10b981' }
        ];
        var bw = Math.max(12, Math.floor((colW - 24) / 4) - 6);
        bars.forEach(function (b, idx) {
          var bx = x1 + 12 + idx * (bw + 6);
          var bh = Math.max(2, Math.round((Math.min(E0 * 1.05, b.val) / (E0 * 1.05)) * (pH - 26)));
          ctx2.fillStyle = b.col;
          ctx2.fillRect(bx, pT + pH - 18 - bh, bw, bh);
          ctx2.fillStyle = muted;
          ctx2.font = '700 9.5px system-ui, sans-serif';
          safeFillText(b.label, bx, pT + pH - 5);
        });

        // Panel 2: Phase-Space Portrait (x vs v)
        var x2 = gap * 2 + colW;
        ctx2.fillStyle = panelBg;
        ctx2.fillRect(x2, pT, colW, pH);
        ctx2.strokeStyle = border;
        safeStrokeRect(x2, pT, colW, pH);
        ctx2.fillStyle = ink;
        ctx2.font = '700 11px system-ui, sans-serif';
        safeFillText('Phase Space (x vs v)', x2 + 4, 17);

        var maxX = 1, maxV = 1;
        samples.forEach(function (pt) {
          if (Math.abs(pt.x) > maxX) maxX = Math.abs(pt.x);
          if (Math.abs(pt.v) > maxV) maxV = Math.abs(pt.v);
        });
        var cx2 = x2 + colW / 2, cy2 = pT + pH / 2;
        ctx2.strokeStyle = isContrast ? 'rgba(255,255,0,0.4)' : 'rgba(148,163,184,0.35)';
        ctx2.beginPath();
        ctx2.moveTo(x2 + 6, cy2); ctx2.lineTo(x2 + colW - 6, cy2);
        ctx2.moveTo(cx2, pT + 6); ctx2.lineTo(cx2, pT + pH - 6);
        ctx2.stroke();

        ctx2.strokeStyle = isContrast ? '#00ffff' : '#38bdf8';
        ctx2.lineWidth = 1.8;
        ctx2.beginPath();
        samples.forEach(function (pt, idx) {
          var px = cx2 + (pt.x / (maxX * 1.15)) * (colW * 0.45);
          var py = cy2 - (pt.v / (maxV * 1.15)) * (pH * 0.42);
          if (idx === 0) ctx2.moveTo(px, py); else ctx2.lineTo(px, py);
        });
        ctx2.stroke();
        var curPx = cx2 + (cur.x / (maxX * 1.15)) * (colW * 0.45);
        var curPy = cy2 - (cur.v / (maxV * 1.15)) * (pH * 0.42);
        ctx2.beginPath();
        ctx2.arc(curPx, curPy, 4.5, 0, Math.PI * 2);
        ctx2.fillStyle = isContrast ? '#ffff00' : '#f43f5e';
        ctx2.fill();

        // Panel 3: Normal Force N/mg (G-Load) vs Time
        var x3 = gap * 3 + colW * 2;
        ctx2.fillStyle = panelBg;
        ctx2.fillRect(x3, pT, colW, pH);
        ctx2.strokeStyle = border;
        safeStrokeRect(x3, pT, colW, pH);
        ctx2.fillStyle = ink;
        ctx2.font = '700 11px system-ui, sans-serif';
        safeFillText('Normal Force N/mg (G)', x3 + 4, 17);

        var maxG = Math.max(2.5, pass.peakNormalForceG * 1.12);
        var y1g = pT + pH - 14 - (1 / maxG) * (pH - 26);
        ctx2.strokeStyle = isContrast ? 'rgba(255,255,0,0.45)' : 'rgba(148,163,184,0.45)';
        ctx2.beginPath();
        ctx2.moveTo(x3 + 6, y1g); ctx2.lineTo(x3 + colW - 6, y1g);
        ctx2.stroke();

        ctx2.strokeStyle = isContrast ? '#00ff66' : '#22c55e';
        ctx2.lineWidth = 2;
        ctx2.beginPath();
        samples.forEach(function (pt, idx) {
          var gx = x3 + 8 + (pt.t / Math.max(0.1, pass.durationSec)) * (colW - 16);
          var gy = pT + pH - 14 - (pt.normalForceG / maxG) * (pH - 26);
          if (idx === 0) ctx2.moveTo(gx, gy); else ctx2.lineTo(gx, gy);
        });
        ctx2.stroke();
        var cgx = x3 + 8 + (cur.t / Math.max(0.1, pass.durationSec)) * (colW - 16);
        var cgy = pT + pH - 14 - (cur.normalForceG / maxG) * (pH - 26);
        ctx2.beginPath();
        ctx2.arc(cgx, cgy, 4.5, 0, Math.PI * 2);
        ctx2.fillStyle = isContrast ? '#ffff00' : '#f59e0b';
        ctx2.fill();

        ctx2.fillStyle = muted;
        ctx2.font = '600 10px system-ui, sans-serif';
        safeFillText('t=' + cur.t.toFixed(2) + 's | N=' + cur.normalForceG.toFixed(2) + 'g | Drift=' + pass.maxEnergyDriftJ.toExponential(1) + 'J | Loop h_min=' + loopCheck.hMinM.toFixed(2) + 'm', gap, H - 5);
      }

      draw(0.35);

      function tick(ts) {
        if (disposed) return;
        if (typeof document !== 'undefined' && document.hidden) {
          lastTs = 0;
          rafId = requestAnimationFrame(tick);
          return;
        }
        if (!lastTs) lastTs = ts;
        var dtSec = Math.min(0.08, (ts - lastTs) / 1000);
        lastTs = ts;
        animIdx = (animIdx + dtSec * 0.16) % 1;
        draw(animIdx);
        rafId = requestAnimationFrame(tick);
      }

      if (playing && !reduced && typeof requestAnimationFrame === 'function') {
        rafId = requestAnimationFrame(tick);
      }

      function onVis() {
        if (typeof document !== 'undefined' && document.hidden) lastTs = 0;
      }
      if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
        document.addEventListener('visibilitychange', onVis);
      }

      var ro = null;
      if (typeof ResizeObserver === 'function') {
        ro = new ResizeObserver(function () { draw(animIdx || 0.35); });
        ro.observe(wrap || cv);
      } else if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
        var onR = function () { draw(animIdx || 0.35); };
        window.addEventListener('resize', onR);
      }

      return function () {
        disposed = true;
        if (rafId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId);
        if (typeof document !== 'undefined' && typeof document.removeEventListener === 'function') {
          document.removeEventListener('visibilitychange', onVis);
        }
        if (ro) ro.disconnect();
      };
    }, [pass, loopCheck, playing, look, isContrast, isDay, !!(props && props.reduceMotion)]);

    var toggleSonify = function () {
      var ga = (typeof window !== 'undefined' && ((window.StemLab && window.StemLab._graphAccess) || window.__alloGraphAccess)) || null;
      if (!ga || typeof ga.sonifyPlan !== 'function' || typeof ga.playPlan !== 'function') {
        setDescOpen(true);
        return;
      }
      if (ga.isPlaying && ga.isPlaying('sk-phase-g')) {
        if (ga.stop) ga.stop();
        setSonifying(false);
        return;
      }
      var plan = ga.sonifyPlan(graphSeries, {});
      if (plan) {
        setSonifying(true);
        var hd = ga.playPlan(plan, { key: 'sk-phase-g', onEnd: function () { setSonifying(false); } });
        if (!hd) setSonifying(false);
      }
    };

    // High-contrast accessible palette (>= 7:1 in day, night, and contrast)
    var cardBg = isContrast ? '#000000' : (isDay ? '#ffffff' : '#131d31');
    var cardBorder = isContrast ? '#ffff00' : (isDay ? '#64748b' : '#475569');
    var textCol = isContrast ? '#ffffff' : (isDay ? '#0f172a' : '#f1f5f9');
    var subCol = isContrast ? '#ffff00' : (isDay ? '#334155' : '#cbd5e1');
    var btnStyle = function (active) {
      return {
        minHeight: 44, padding: '6px 12px', borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: 'pointer',
        border: '1px solid ' + (isContrast ? '#ffff00' : (active ? '#0284c7' : '#64748b')),
        background: isContrast ? (active ? '#ffff00' : '#000000') : (active ? '#0369a1' : (isDay ? '#f1f5f9' : '#1e293b')),
        color: isContrast ? (active ? '#000000' : '#ffffff') : (active ? '#ffffff' : textCol)
      };
    };

    return el('section', {
      'data-skate-energy-phase-panel': 'true',
      'aria-labelledby': headingId,
      style: { borderRadius: 14, border: '1px solid ' + cardBorder, background: cardBg, color: textCol, padding: 14, marginTop: 14 }
    },
      el('div', { style: { display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 8 } },
        el('h3', { id: headingId, style: { margin: 0, fontSize: 15, fontWeight: 800, color: textCol } }, 'Energy Budget, Phase-Space & Normal-Force Telemetry'),
        el('span', { style: { fontSize: 12, fontWeight: 700, color: subCol } },
          'Peak ' + pass.peakNormalForceG.toFixed(2) + ' g · v_max ' + pass.peakSpeedMs.toFixed(2) + ' m/s · Loop h_min ' + loopCheck.hMinM.toFixed(2) + ' m')
      ),
      el('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 } },
        [{ id: 'halfpipe', label: 'Halfpipe' }, { id: 'w-track', label: 'W-Track' }, { id: 'ramp', label: 'Bowl Ramp' }].map(function (tr) {
          var on = trackType === tr.id;
          return el('button', { key: tr.id, type: 'button', 'aria-pressed': on ? 'true' : 'false', style: btnStyle(on), onClick: function () { setTrackType(tr.id); } }, tr.label);
        }),
        [{ mu: 0, label: 'Ice (μ=0)' }, { mu: 0.02, label: 'Wood (μ=0.02)' }, { mu: 0.08, label: 'Rough (μ=0.08)' }].map(function (fr) {
          var on = Math.abs(frictionMu - fr.mu) < 0.005;
          return el('button', { key: String(fr.mu), type: 'button', 'aria-pressed': on ? 'true' : 'false', style: btnStyle(on), onClick: function () { setFrictionMu(fr.mu); } }, fr.label);
        }),
        el('button', { type: 'button', style: btnStyle(playing), onClick: function () { setPlaying(function (p) { return !p; }); } }, playing ? 'Pause Strip' : 'Play Strip'),
        el('button', { type: 'button', 'aria-pressed': descOpen ? 'true' : 'false', style: btnStyle(descOpen), onClick: function () { setDescOpen(function (o) { return !o; }); } }, descOpen ? 'Hide Graph Summary' : 'Describe Graph'),
        el('button', { type: 'button', 'aria-pressed': sonifying ? 'true' : 'false', style: btnStyle(sonifying), onClick: toggleSonify }, sonifying ? 'Stop Audio Curve' : 'Sonify G-Load')
      ),
      el('div', { ref: wrapRef, style: { width: '100%' } },
        el('canvas', {
          ref: canvasRef,
          role: 'img',
          'aria-labelledby': headingId,
          'aria-describedby': summaryId,
          'data-skate-energy-phase-canvas': 'true',
          style: { width: '100%', height: 'auto', display: 'block', borderRadius: 10, border: '1px solid ' + cardBorder }
        })
      ),
      el('div', { style: { marginTop: 10 } },
        el('label', { htmlFor: heightId, style: { display: 'block', fontSize: 12, fontWeight: 700, color: textCol, marginBottom: 4 } }, 'Drop-In Start Height: ' + startHeightM.toFixed(1) + ' m'),
        el('input', { id: heightId, type: 'range', min: 0.8, max: 8.0, step: 0.2, value: startHeightM, onChange: function (e) { setStartHeightM(Number(e.target.value)); }, style: { width: '100%', minHeight: 32 } })
      ),
      el('p', { id: summaryId, style: { margin: '8px 0 0', fontSize: 12, lineHeight: 1.5, color: subCol } },
        'RK4 Conservation: max |Ek + Ep + Eth - E0| = ' + pass.maxEnergyDriftJ.toExponential(2) + ' J (< 1e-3 J). ' +
        'Rotational KE share: ' + (loopCheck.wheelInertiaFactor / (1 + loopCheck.wheelInertiaFactor) * 100).toFixed(1) + '%. ' +
        (descOpen ? ('Graph summary: ' + graphDesc) : '')
      )
    );
  }

  var __alloSkateLabPure = Object.freeze({
    computeTrackEnergyAndGForce: computeTrackEnergyAndGForce,
    simulateHalfPipePass: simulateHalfPipePass,
    SkateEnergyPhaseCanvas: SkateEnergyPhaseCanvas,
    clampedDpr: _skClampedDpr
  });
  if (typeof window !== 'undefined') {
    window.__alloSkateLabPure = __alloSkateLabPure;
  }

  function canvasFrame(canvas) {
    if (!canvas || typeof canvas.getContext !== 'function') return null;
    var rect = canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : null;
    var measuredWidth = Math.round((rect && rect.width) || 0);
    var measuredHeight = Math.round((rect && rect.height) || 0);
    var width = measuredWidth > 0 ? measuredWidth : 960;
    var height = measuredHeight > 0 ? measuredHeight : Math.round(width * 0.5625);
    var dpr = _skClampedDpr();
    if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    }
    if (typeof canvas.setAttribute === 'function') canvas.setAttribute('data-hidpi-dpr', String(dpr));
    var ctx = canvas.getContext('2d');
    if (!ctx) return null;
    if (typeof ctx.setTransform === 'function') ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx: ctx, width: width, height: height };
  }

  // ---- Scene look: night (the default and the dark theme), day (the app's light theme) or contrast ----
  // The host passes ctx.isDark / ctx.isContrast (and sometimes ctx.theme). A
  // mount that passes none of them keeps the night scene.
  function sceneLook(isDark, isContrast, theme) {
    if (isContrast === true || theme === 'contrast') return 'contrast';
    if (isDark === true || theme === 'dark') return 'night';
    return isDark === false ? 'day' : 'night';
  }
  // True only while drawScene paints a day frame. sc(night, day) picks a
  // surface color; accent inks go through sceneTone (see dayContext).
  var SK_DAY = false;
  function sc(night, day) { return SK_DAY ? day : night; }
  // Night ink (r,g,b) to the day ink of the same hue. Every day ink reads at
  // 4.5:1 or better on the day sky and on the white label chips (tested).
  var SK_DAY_TONES = {
    '78,215,232': '21,94,117', '114,220,232': '21,94,117', '155,231,242': '14,116,144',
    '94,224,146': '22,101,52', '251,113,133': '159,18,57', '246,184,63': '146,64,14',
    '196,181,253': '91,33,182', '122,167,255': '30,64,175',
    '216,229,244': '15,23,42', '247,250,252': '15,23,42', '241,245,249': '15,23,42',
    '169,186,208': '51,65,85', '159,178,202': '51,65,85', '211,224,240': '51,65,85', '184,199,217': '51,65,85',
    '115,136,163': '100,116,139', '179,194,212': '100,116,139', '91,125,160': '71,85,105', '186,214,242': '71,85,105',
    // Label chips and 3D solids: dark at night, light by day.
    '5,13,25': '255,255,255', '52,68,90': '208,215,224', '61,79,103': '214,221,230', '46,63,84': '196,205,216'
  };
  var SK_TONE_CACHE = {};
  function sceneTone(color, day) {
    if (!(day === undefined ? SK_DAY : day) || typeof color !== 'string') return color;
    if (Object.prototype.hasOwnProperty.call(SK_TONE_CACHE, color)) return SK_TONE_CACHE[color];
    var key = null;
    var alpha = null;
    var hex = /^#([0-9a-f]{6})$/i.exec(color);
    if (hex) {
      var n = parseInt(hex[1], 16);
      key = ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255);
    } else {
      var rgb = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)$/i.exec(color);
      if (rgb) {
        key = Number(rgb[1]) + ',' + Number(rgb[2]) + ',' + Number(rgb[3]);
        alpha = rgb[4] === undefined ? null : Number(rgb[4]);
      }
    }
    var mapped = key && SK_DAY_TONES[key];
    if (!mapped) return color;
    // Thin night glows are faint on a light scene, so day inks are a little more solid; chips stay opaque enough to read on.
    if (alpha !== null) alpha = key === '5,13,25' ? Math.max(alpha, 0.92) : Math.min(1, alpha * 1.35 + 0.05);
    var out = alpha === null ? 'rgb(' + mapped + ')' : 'rgba(' + mapped + ',' + (Math.round(alpha * 1000) / 1000) + ')';
    // Only fixed literals are remembered (computed alphas would grow the cache without end).
    if (Object.keys(SK_TONE_CACHE).length < 240) SK_TONE_CACHE[color] = out;
    return out;
  }
  // A day frame draws through this wrapper: every ink the scene code sets is
  // passed through sceneTone, so each helper keeps one set of color names.
  function dayContext(ctx) {
    if (typeof Proxy !== 'function' || !ctx) return null;
    var bound = {};
    return new Proxy(ctx, {
      get: function(target, prop) {
        var value = target[prop];
        if (typeof value !== 'function') return value;
        return bound[prop] || (bound[prop] = value.bind(target));
      },
      set: function(target, prop, value) {
        target[prop] = (prop === 'strokeStyle' || prop === 'fillStyle') ? sceneTone(value, true) : value;
        return true;
      }
    });
  }

  // Pre-allocated zero-allocation ribbon buffer shared across 2D/3D skate scenes.
  var SK_TRAIL_BUF = [];
  for (var _skbi = 0; _skbi < 20; _skbi++) {
    SK_TRAIL_BUF.push({ x: 0, y: 0, ke: 0, fade: 0 });
  }

  function skKeRibbonRGB(norm) {
    var t = clamp(finite(norm, 0), 0, 1);
    if (SK_DAY) {
      // The same ramp in deeper tones that show on a pale sky: cyan -> amber -> magenta.
      var d1 = t < 0.5 ? t * 2 : (t - 0.5) * 2;
      return t < 0.5
        ? [Math.round(8 + (217 - 8) * d1), Math.round(145 + (119 - 145) * d1), Math.round(178 + (6 - 178) * d1)]
        : [Math.round(217 + (190 - 217) * d1), Math.round(119 + (24 - 119) * d1), Math.round(6 + (93 - 6) * d1)];
    }
    // Speed-coupled kinetic energy ramp: cyan (#38dbf8) -> amber (#fbbf24) -> magenta (#ec4899)
    if (t < 0.5) {
      var u = t * 2;
      return [
        Math.round(56 + (251 - 56) * u),
        Math.round(219 + (191 - 219) * u),
        Math.round(248 + (36 - 248) * u)
      ];
    }
    var v = (t - 0.5) * 2;
    return [
      Math.round(251 + (236 - 251) * v),
      Math.round(191 + (72 - 191) * v),
      Math.round(36 + (153 - 36) * v)
    ];
  }

  function drawEnergyRibbon(ctx, pts, count, highContrast, reducedMotion) {
    if (count < 2) return;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (highContrast) {
      ctx.strokeStyle = '#ffff00';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (var hc = 1; hc < count; hc++) ctx.lineTo(pts[hc].x, pts[hc].y);
      ctx.stroke();
      ctx.restore();
      return;
    }
    for (var s = 1; s < count; s++) {
      var a = pts[s - 1], b = pts[s];
      var rgb = skKeRibbonRGB(a.ke);
      // Soft outer kinetic energy glow aura
      ctx.strokeStyle = 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + (sc(0.16, 0.2) * a.fade).toFixed(3) + ')';
      ctx.lineWidth = 5.4 + a.fade * 7.2;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      // Crisp inner speed-gradient ribbon core
      ctx.strokeStyle = 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + (sc(0.64, 0.85) * a.fade).toFixed(3) + ')';
      ctx.lineWidth = 2.0 + a.fade * 4.0;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      // Subtle hot leading specular filament at high KE
      if (!reducedMotion && !SK_DAY && s <= 4 && a.ke > 0.55) {
        ctx.strokeStyle = 'rgba(255,252,240,' + (0.48 * a.fade * a.ke).toFixed(3) + ')';
        ctx.lineWidth = 1.1 + a.fade * 0.9;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawThermalFrictionSparks(ctx, x, y, dirX, dirY, speed, rollingMu, phaseT, highContrast, reducedMotion) {
    if (highContrast || !(rollingMu > 0) || !(speed > 0.35)) return;
    var heatIntensity = clamp((rollingMu / 0.018) * clamp(speed / 7.5, 0, 1.35), 0.12, 1);
    var normLen = Math.max(0.0001, Math.sqrt(dirX * dirX + dirY * dirY));
    var tx = dirX / normLen, ty = dirY / normLen;
    var nx = ty, ny = -tx; // upward track normal in screen coords when moving right
    if (ny > 0) { nx = -nx; ny = -ny; }
    ctx.save();
    // Glowing heated track-contact sheen right along the wheel contact zone
    var sheenLen = 14 + heatIntensity * 18;
    if (typeof ctx.createRadialGradient === 'function') {
      var contactGlow = ctx.createRadialGradient(x - tx * 4, y + 2, 1, x - tx * 6, y + 2, sheenLen);
      contactGlow.addColorStop(0, 'rgba(255,236,179,' + (0.52 * heatIntensity).toFixed(3) + ')');
      contactGlow.addColorStop(0.42, 'rgba(251,146,60,' + (0.34 * heatIntensity).toFixed(3) + ')');
      contactGlow.addColorStop(1, 'rgba(239,68,68,0)');
      ctx.fillStyle = contactGlow;
      ctx.beginPath();
      if (typeof ctx.ellipse === 'function') {
        ctx.ellipse(x - tx * 5, y + 2, sheenLen, 4.5 + heatIntensity * 3, Math.atan2(ty, tx), 0, Math.PI * 2);
      } else {
        ctx.arc(x - tx * 5, y + 2, sheenLen * 0.6, 0, Math.PI * 2);
      }
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(251,146,60,' + (0.58 * heatIntensity).toFixed(3) + ')';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + tx * 4, y + 2);
    ctx.lineTo(x - tx * (10 + heatIntensity * 14), y + 2 - ty * (10 + heatIntensity * 14));
    ctx.stroke();

    // Deterministic phase-driven warm thermal wheel sparks (gated by reducedMotion)
    if (!reducedMotion) {
      var sparkCount = Math.min(7, Math.max(3, Math.round(3 + heatIntensity * 4)));
      var prevComp = ctx.globalCompositeOperation;
      // Additive sparks glow on the night scene; on the pale day scene they are painted normally in a deeper orange.
      try { if (!SK_DAY) ctx.globalCompositeOperation = 'lighter'; } catch (e) {}
      for (var k = 0; k < sparkCount; k++) {
        var frac = ((phaseT * (2.6 + k * 0.45) + k * 0.37) % 1 + 1) % 1;
        var dist = (4 + frac * (16 + heatIntensity * 16));
        var lift = (1 - frac * 0.55) * frac * (10 + (k % 3) * 4.5) - frac * frac * 5;
        var sx = x - tx * dist + nx * Math.max(-2, lift);
        var sy = y + 1 - ty * dist + ny * Math.max(-2, lift);
        var tail = 4.2 + (1 - frac) * 4.5;
        var alpha = (1 - frac) * (0.45 + 0.5 * heatIntensity);
        ctx.strokeStyle = frac < 0.35
          ? sc('rgba(255,248,214,', 'rgba(234,88,12,') + alpha.toFixed(3) + ')'
          : sc('rgba(251,146,60,', 'rgba(194,65,12,') + (alpha * 0.9).toFixed(3) + ')';
        ctx.lineWidth = 1.1 + (1 - frac) * 1.1;
        ctx.beginPath();
        ctx.moveTo(sx + tx * tail, sy + ty * tail);
        ctx.lineTo(sx, sy);
        ctx.stroke();
      }
      try { ctx.globalCompositeOperation = prevComp; } catch (e) {}
    }
    ctx.restore();
  }

  function drawAltitudeShadow2D(ctx, x, y, altitudeM, tiltDeg, highContrast) {
    var alt = Math.max(0, finite(altitudeM, 0));
    var scale = clamp(1 / (1 + alt * 0.42), 0.34, 1);
    var rx = 15.5 * scale + 2.5;
    var ry = 3.8 * scale + 0.9;
    var alpha = highContrast ? clamp(0.45 * scale, 0.14, 0.45) : clamp(0.44 * scale, 0.10, 0.44);
    ctx.save();
    ctx.translate(x, y + 3);
    if (tiltDeg) ctx.rotate(tiltDeg * Math.PI / 180);
    if (!highContrast && typeof ctx.createRadialGradient === 'function') {
      var shGrad = ctx.createRadialGradient(0, 0, 1, 0, 0, rx);
      shGrad.addColorStop(0, 'rgba(2,7,18,' + (alpha * 1.15).toFixed(3) + ')');
      shGrad.addColorStop(0.65, 'rgba(2,7,18,' + (alpha * 0.6).toFixed(3) + ')');
      shGrad.addColorStop(1, 'rgba(2,7,18,0)');
      ctx.fillStyle = shGrad;
    } else {
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#020712';
    }
    ctx.beginPath();
    if (typeof ctx.ellipse === 'function') {
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    } else {
      ctx.arc(0, 0, rx * 0.65, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.restore();
  }

  function drawArrow(ctx, x1, y1, x2, y2, color, label, highContrast) {
    var angle = Math.atan2(y2 - y1, x2 - x1);
    ctx.save();
    if (!highContrast) {
      ctx.save();
      ctx.globalAlpha = 0.24;
      ctx.strokeStyle = color;
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.restore();
    }
    // A casing under the shaft keeps the arrow readable where it crosses the rider's body.
    ctx.save();
    ctx.strokeStyle = arrowCasing();
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - 8 * Math.cos(angle - Math.PI / 6), y2 - 8 * Math.sin(angle - Math.PI / 6));
    ctx.lineTo(x2 - 8 * Math.cos(angle + Math.PI / 6), y2 - 8 * Math.sin(angle + Math.PI / 6));
    ctx.closePath();
    ctx.fill();
    if (label) arrowLabel(ctx, label, x2 + 6, y2 - 5, color);
    ctx.restore();
  }
  function arrowCasing() { return sc('rgba(4,10,20,.78)', 'rgba(255,255,255,.88)'); }
  // The 3D gap rider is far from the camera; on a phone it gets this floor height (px) so it can be read.
  var GAP3D_PHONE_RIDER_PX = 60;
  // Where to write arrow names so none sits on the rider's body or on another name.
  // names: [{ tipX, tipY, w }] (w = text width); box: the body's screen box. Returns [{ x, y, moved }]
  // with x, y the left end and baseline of 12 px text; moved = the name is away from its tip (draw a leader).
  function arrowNameSpots(names, box, width, height) {
    var placed = [];
    var pad = 3;
    var bodyBox = box && Number.isFinite(box.left) ? box : null;
    function rectOf(spot, w) { return { left: spot.x - 1, right: spot.x + w + 1, top: spot.y - 11, bottom: spot.y + 3 }; }
    function hits(a, b, gap) { return a.left < b.right + gap && b.left < a.right + gap && a.top < b.bottom + gap && b.top < a.bottom + gap; }
    function fits(r) { return r.left >= 2 && r.right <= width - 2 && r.top >= 2 && r.bottom <= height - 38; }
    return (names || []).map(function(name) {
      var w = Math.max(6, finite(name.w, String(name.text || '').length * 7));
      var candidates = [{ x: name.tipX + 6, y: name.tipY - 5 }];
      if (bodyBox) {
        var midY = clamp(name.tipY + 4, bodyBox.top + 11, bodyBox.bottom + 3);
        var rightFirst = name.tipX >= (bodyBox.left + bodyBox.right) / 2;
        var right = function(dy) { return { x: bodyBox.right + pad + 2, y: midY + dy }; };
        var left = function(dy) { return { x: bodyBox.left - pad - 2 - w, y: midY + dy }; };
        [0, -15, 15, -30, 30].forEach(function(dy) {
          candidates.push(rightFirst ? right(dy) : left(dy));
          candidates.push(rightFirst ? left(dy) : right(dy));
        });
        candidates.push({ x: clamp(name.tipX - w / 2, 2, width - 2 - w), y: bodyBox.top - pad - 4 });
        candidates.push({ x: clamp(name.tipX - w / 2, 2, width - 2 - w), y: bodyBox.bottom + pad + 13 });
      }
      var free = function(spot) {
        var r = rectOf(spot, w);
        if (bodyBox && hits(r, bodyBox, pad)) return false;
        return placed.every(function(other) { return !hits(r, other, 2); });
      };
      var pick = null;
      for (var i = 0; i < candidates.length && !pick; i++) {
        if (fits(rectOf(candidates[i], w)) && free(candidates[i])) pick = candidates[i];
      }
      if (!pick) pick = candidates[0];
      placed.push(rectOf(pick, w));
      return { x: pick.x, y: pick.y, moved: pick !== candidates[0] };
    });
  }
  // Arrow names are drawn with an outline in the scene's background tone, so
  // they stay readable over the rider, the ramp and the sky.
  function arrowLabel(ctx, label, x, y, color) {
    ctx.save();
    ctx.font = '700 12px ui-sans-serif, system-ui';
    if (typeof ctx.strokeText === 'function') {
      ctx.strokeStyle = arrowCasing();
      ctx.lineWidth = 3.5;
      ctx.lineJoin = 'round';
      ctx.strokeText(label, x, y);
    }
    ctx.fillStyle = color;
    ctx.fillText(label, x, y);
    ctx.restore();
  }

  // The day park (light theme): a pale sky with a sun and slow clouds, green
  // hills and trees on the horizon, a strip of grass and a light concrete pad.
  // SK_DAY_SKY and SK_DAY_GROUND are the lightest-to-darkest colors behind any
  // label, kept as constants so the contrast test reads the same values.
  var SK_DAY_SKY = ['#b9defa', '#dff0fc', '#f3f9fe'];
  var SK_DAY_GROUND = ['#dfe4ea', '#c2c9d2'];
  function drawDayBackdrop(ctx, width, height, title, subtitle, config, horizon, compact, reducedMotion) {
    var sky = ctx.createLinearGradient(0, 0, 0, horizon);
    sky.addColorStop(0, SK_DAY_SKY[0]);
    sky.addColorStop(0.62, SK_DAY_SKY[1]);
    sky.addColorStop(1, SK_DAY_SKY[2]);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, horizon + 1);

    ctx.save();
    // Sun: high and left of the energy bar, with a soft halo.
    var sunX = width * (compact ? 0.3 : 0.56);
    var sunY = compact ? 108 : Math.max(58, horizon * 0.24);
    var sunR = compact ? 13 : 19;
    if (typeof ctx.createRadialGradient === 'function') {
      var halo = ctx.createRadialGradient(sunX, sunY, sunR * 0.6, sunX, sunY, sunR * 4.2);
      halo.addColorStop(0, 'rgba(255,241,180,0.85)');
      halo.addColorStop(0.35, 'rgba(255,236,170,0.32)');
      halo.addColorStop(1, 'rgba(255,236,170,0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(sunX, sunY, sunR * 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffd95a';
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(245,158,11,0.75)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Clouds drift a few pixels over a run; they stay still with reduced motion.
    var drift = reducedMotion ? 0 : ((config && config.progress) || 0) * 16;
    var clouds = compact
      ? [[0.72, 0.42, 0.8], [0.14, 0.62, 0.62]]
      : [[0.2, 0.34, 1], [0.44, 0.52, 0.72], [0.9, 0.5, 0.85]];
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    clouds.forEach(function(cloud) {
      var cx = width * cloud[0] + drift;
      var cy = horizon * cloud[1];
      var size = cloud[2] * (compact ? 15 : 21);
      ctx.beginPath();
      if (typeof ctx.ellipse === 'function') {
        ctx.ellipse(cx, cy, size * 1.7, size * 0.55, 0, 0, Math.PI * 2);
        ctx.ellipse(cx - size * 0.7, cy - size * 0.36, size * 0.72, size * 0.5, 0, 0, Math.PI * 2);
        ctx.ellipse(cx + size * 0.45, cy - size * 0.48, size * 0.9, size * 0.62, 0, 0, Math.PI * 2);
      } else {
        ctx.arc(cx, cy, size, 0, Math.PI * 2);
      }
      ctx.fill();
    });

    // Far and near hills.
    ctx.fillStyle = 'rgba(151,201,176,0.7)';
    ctx.beginPath();
    ctx.moveTo(0, horizon);
    for (var far = 0; far <= 12; far++) {
      ctx.lineTo(width * (far / 12), horizon - 34 - Math.sin(far * 0.95 + 1.1) * 16 - Math.cos(far * 1.9) * 8);
    }
    ctx.lineTo(width, horizon);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(112,178,132,0.9)';
    ctx.beginPath();
    ctx.moveTo(0, horizon);
    for (var near = 0; near <= 14; near++) {
      ctx.lineTo(width * (near / 14), horizon - 15 - Math.sin(near * 1.15 + 0.4) * 9 - Math.cos(near * 2.4) * 5);
    }
    ctx.lineTo(width, horizon);
    ctx.closePath();
    ctx.fill();

    // A row of park trees along the horizon.
    var treeCount = compact ? 5 : 9;
    for (var tree = 0; tree < treeCount; tree++) {
      var treeX = width * ((tree + 0.5) / treeCount) + (((tree * 37 + 11) % 23) - 11);
      var crown = (compact ? 8 : 11) + ((tree * 13 + 5) % 5);
      ctx.fillStyle = '#8a6a4b';
      ctx.fillRect(treeX - 1.5, horizon - crown * 1.1, 3, crown * 1.1);
      ctx.fillStyle = tree % 2 === 0 ? '#4f9e63' : '#62b072';
      ctx.beginPath();
      ctx.arc(treeX, horizon - crown * 1.7, crown, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(190,232,180,0.5)';
      ctx.beginPath();
      ctx.arc(treeX - crown * 0.3, horizon - crown * 2, crown * 0.45, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Ground: grass at the horizon, then the concrete pad of the park.
    var ground = ctx.createLinearGradient(0, horizon, 0, height);
    ground.addColorStop(0, SK_DAY_GROUND[0]);
    ground.addColorStop(1, SK_DAY_GROUND[1]);
    ctx.fillStyle = ground;
    ctx.fillRect(0, horizon, width, height - horizon);
    ctx.fillStyle = '#9ccf95';
    ctx.fillRect(0, horizon, width, compact ? 8 : 12);
    ctx.fillStyle = '#6fae74';
    ctx.fillRect(0, horizon, width, 2);

    ctx.save();
    ctx.strokeStyle = 'rgba(100,116,139,0.26)';
    ctx.lineWidth = 1;
    var spacing = compact ? Math.max(64, Math.round(width / 6)) : Math.max(42, Math.round(width / 15));
    var padTop = horizon + (compact ? 8 : 12);
    for (var x = 0; x < width; x += spacing) {
      ctx.beginPath();
      ctx.moveTo(width / 2 + (x - width / 2) * 1.06, padTop);
      ctx.lineTo(width / 2 + (x - width / 2) * 1.8, height);
      ctx.stroke();
    }
    for (var gridY = padTop + 10; gridY < height; gridY += Math.max(22, (gridY - horizon) * 0.34 + 16)) {
      ctx.beginPath();
      ctx.moveTo(0, gridY);
      ctx.lineTo(width, gridY);
      ctx.stroke();
    }
    // The park light, switched off for the day.
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(width * 0.08, horizon);
    ctx.lineTo(width * 0.08, horizon - 78);
    ctx.lineTo(width * 0.13, horizon - 105);
    ctx.stroke();
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.arc(width * 0.13, horizon - 105, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#0f172a';
    ctx.font = '800 14px ui-sans-serif, system-ui';
    ctx.fillText(title, 18, 25);
    if (width >= 700) {
      ctx.fillStyle = '#334155';
      ctx.font = '500 12px ui-sans-serif, system-ui';
      ctx.fillText(subtitle, 18, 43);
    }
  }

  function drawBackdrop(ctx, width, height, title, subtitle, config) {
    var compact = width < 520;
    var highContrast = !!(config && config.highContrast);
    var reducedMotion = !!(config && config.reducedMotion);
    var horizon = Math.round(height * 0.56);
    if (highContrast) {
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, width, height);
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,0,0.28)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, horizon);
      ctx.lineTo(width, horizon);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = '#ffff00';
      ctx.font = '800 14px ui-sans-serif, system-ui';
      ctx.fillText(title, 18, 25);
      if (width >= 700) {
        ctx.fillStyle = '#ffffff';
        ctx.font = '500 12px ui-sans-serif, system-ui';
        ctx.fillText(subtitle, 18, 43);
      }
      return;
    }

    if (SK_DAY) {
      drawDayBackdrop(ctx, width, height, title, subtitle, config, horizon, compact, reducedMotion);
      return;
    }

    var sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, '#07142b');
    sky.addColorStop(0.28, '#132f54');
    sky.addColorStop(0.50, '#2c4c70');
    sky.addColorStop(0.58, '#46586e');
    sky.addColorStop(0.76, '#142338');
    sky.addColorStop(1, '#07101d');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    // Crisp sunlit golden-hour skatepark atmosphere bloom, aerial perspective & diagonal light shafts.
    ctx.save();
    var sunX = width * 0.74, sunY = horizon - Math.min(46, height * 0.11);
    if (typeof ctx.createRadialGradient === 'function') {
      var sunHalo = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, Math.max(width * 0.48, 210));
      sunHalo.addColorStop(0, 'rgba(254,240,178,0.34)');
      sunHalo.addColorStop(0.18, 'rgba(251,191,36,0.20)');
      sunHalo.addColorStop(0.48, 'rgba(249,115,22,0.08)');
      sunHalo.addColorStop(0.75, 'rgba(56,189,248,0.05)');
      sunHalo.addColorStop(1, 'rgba(8,17,31,0)');
      ctx.fillStyle = sunHalo;
      ctx.fillRect(0, 0, width, horizon + 28);
      // Warm solar disc behind atmospheric haze
      var sunCore = ctx.createRadialGradient(sunX, sunY, 1, sunX, sunY, compact ? 16 : 22);
      sunCore.addColorStop(0, 'rgba(255,252,230,0.72)');
      sunCore.addColorStop(0.5, 'rgba(253,224,130,0.28)');
      sunCore.addColorStop(1, 'rgba(251,191,36,0)');
      ctx.fillStyle = sunCore;
      ctx.beginPath();
      ctx.arc(sunX, sunY, compact ? 16 : 22, 0, Math.PI * 2);
      ctx.fill();
    }
    // Subtle sunlit diagonal atmosphere shafts across the skatepark sky
    var rayShift = reducedMotion ? 0 : Math.sin(((config && config.progress) || 0) * Math.PI * 4) * 6;
    for (var ray = 0; ray < 3; ray++) {
      var rxTop = sunX - 24 - ray * (compact ? 42 : 68) + rayShift;
      var rayGrad = ctx.createLinearGradient(rxTop, 0, rxTop - 90, horizon);
      rayGrad.addColorStop(0, 'rgba(254,243,199,0.075)');
      rayGrad.addColorStop(0.65, 'rgba(251,191,36,0.032)');
      rayGrad.addColorStop(1, 'rgba(251,191,36,0)');
      ctx.fillStyle = rayGrad;
      ctx.beginPath();
      ctx.moveTo(rxTop, 0);
      ctx.lineTo(rxTop + (compact ? 22 : 34), 0);
      ctx.lineTo(rxTop - 68, horizon);
      ctx.lineTo(rxTop - 104, horizon);
      ctx.closePath();
      ctx.fill();
    }
    // High-altitude twilight stars in the upper zenith only.
    ctx.fillStyle = 'rgba(226,240,255,0.34)';
    for (var st = 0; st < (compact ? 8 : 14); st++) {
      var stx = ((st * 137 + 41) % 97) / 97 * width;
      var sty = ((st * 73 + 19) % 53) / 53 * (horizon * 0.42);
      ctx.fillRect(stx, sty, st % 3 === 0 ? 1.6 : 1.0, st % 3 === 0 ? 1.6 : 1.0);
    }
    // Far aerial-perspective mountain ridge (hazy sunlit slate)
    ctx.fillStyle = 'rgba(30,52,78,0.52)';
    ctx.beginPath();
    ctx.moveTo(0, horizon);
    for (var frk = 0; frk <= 12; frk++) {
      var frx = width * (frk / 12);
      var fry = horizon - 38 - Math.sin(frk * 0.95 + 1.1) * 18 - Math.cos(frk * 1.9) * 9;
      ctx.lineTo(frx, fry);
    }
    ctx.lineTo(width, horizon);
    ctx.closePath();
    ctx.fill();
    // Mid distant ridge behind the urban skatepark skyline.
    ctx.fillStyle = 'rgba(12,27,48,0.72)';
    ctx.beginPath();
    ctx.moveTo(0, horizon);
    for (var rk = 0; rk <= 14; rk++) {
      var rx = width * (rk / 14);
      var ry = horizon - 26 - Math.sin(rk * 1.15 + 0.4) * 20 - Math.cos(rk * 2.4) * 10;
      ctx.lineTo(rx, ry);
    }
    ctx.lineTo(width, horizon);
    ctx.closePath();
    ctx.fill();
    // Subtle sunlit horizon mist band separating distant ridges from skatepark foreground
    var mistGrad = ctx.createLinearGradient(0, horizon - 20, 0, horizon + 8);
    mistGrad.addColorStop(0, 'rgba(253,224,148,0)');
    mistGrad.addColorStop(0.7, 'rgba(253,224,148,0.09)');
    mistGrad.addColorStop(1, 'rgba(12,24,42,0)');
    ctx.fillStyle = mistGrad;
    ctx.fillRect(0, horizon - 20, width, 28);
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = compact ? 0.48 : 0.76;
    ctx.fillStyle = '#0b1728';
    var blockWidth = Math.max(30, Math.round(width / 17));
    for (var building = -1; building < 19; building++) {
      var buildingX = building * blockWidth;
      var buildingH = 18 + ((building * 17 + 31) % 42);
      ctx.fillRect(buildingX, horizon - buildingH, blockWidth - 4, buildingH);
      // Warm sunlit rooftop rim highlight facing the sun
      ctx.fillStyle = 'rgba(253,224,148,0.22)';
      ctx.fillRect(buildingX, horizon - buildingH, blockWidth - 4, 1.5);
      ctx.fillStyle = 'rgba(246,184,63,.30)';
      if (building % 3 === 0) ctx.fillRect(buildingX + 8, horizon - buildingH + 10, 4, 3);
      if (building % 4 === 1) ctx.fillRect(buildingX + 16, horizon - buildingH + 18, 4, 3);
      ctx.fillStyle = '#0b1728';
    }
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = 0.34;
    ctx.strokeStyle = '#365273';
    ctx.lineWidth = 1;
    var spacing = compact ? Math.max(64, Math.round(width / 6)) : Math.max(42, Math.round(width / 15));
    for (var x = 0; x < width; x += spacing) {
      ctx.beginPath();
      ctx.moveTo(x, horizon);
      ctx.lineTo(width / 2 + (x - width / 2) * 1.8, height);
      ctx.stroke();
    }
    for (var gridY = horizon; gridY < height; gridY += Math.max(22, (gridY - horizon) * 0.34 + 16)) {
      ctx.beginPath();
      ctx.moveTo(0, gridY);
      ctx.lineTo(width, gridY);
      ctx.stroke();
    }
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = 'rgba(114,220,232,.34)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(width * 0.08, horizon);
    ctx.lineTo(width * 0.08, horizon - 78);
    ctx.lineTo(width * 0.13, horizon - 105);
    ctx.stroke();
    if (typeof ctx.createRadialGradient === 'function') {
      var lampCone = ctx.createRadialGradient(width * 0.13, horizon - 105, 2, width * 0.13, horizon - 105, 48);
      lampCone.addColorStop(0, 'rgba(165,243,252,.36)');
      lampCone.addColorStop(0.45, 'rgba(114,220,232,.10)');
      lampCone.addColorStop(1, 'rgba(114,220,232,0)');
      ctx.fillStyle = lampCone;
      ctx.beginPath();
      ctx.arc(width * 0.13, horizon - 105, 48, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(224,250,255,.82)';
    ctx.beginPath();
    ctx.arc(width * 0.13, horizon - 105, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = '#f7fafc';
    ctx.font = '800 14px ui-sans-serif, system-ui';
    ctx.fillText(title, 18, 25);
    if (width >= 700) {
      ctx.fillStyle = '#a9bad0';
      ctx.font = '500 12px ui-sans-serif, system-ui';
      ctx.fillText(subtitle, 18, 43);
    }
  }

  function drawGuideLabel(ctx, text, x, y, color, width) {
    ctx.save();
    ctx.font = '700 12px ui-monospace, monospace';
    var labelWidth = Math.max(48, ctx.measureText ? ctx.measureText(text).width + 12 : text.length * 6 + 12);
    if (Number.isFinite(width)) x = clamp(x, 8, Math.max(8, width - labelWidth - 8));
    ctx.fillStyle = 'rgba(5,13,25,.82)';
    ctx.fillRect(x - 5, y - 13, labelWidth, 18);
    chipEdge(ctx, x - 5, y - 13, labelWidth, 18);
    ctx.fillStyle = color || '#d8e5f4';
    ctx.fillText(text, x, y);
    ctx.restore();
  }
  // Day chips are white, so they get a thin edge to stand off the pale sky.
  function chipEdge(ctx, x, y, w, h) {
    if (!SK_DAY || typeof ctx.strokeRect !== 'function') return;
    ctx.save();
    ctx.strokeStyle = 'rgba(30,41,59,0.38)';
    ctx.lineWidth = 1;
    if (typeof ctx.setLineDash === 'function') ctx.setLineDash([]);
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    ctx.restore();
  }

  function outcomeMarkerStyle(sim) {
    if (sim.mode === 'flat') {
      return sim.moves
        ? { symbol: '■', label: __alloT('stem.skatelab.marker_flat_stopped', 'FRICTION STOPPED THE RIDER'), color: '#5ee092' }
        : { symbol: '!', label: __alloT('stem.skatelab.marker_flat_no_motion', 'PUSH SMALLER THAN FRICTION'), color: '#f6b83f' };
    }
    if (sim.mode === 'halfpipe') {
      if (sim.outcome === 'no-air') {
        return sim.endReason === 'time-limit'
          ? { symbol: '□', label: __alloT('stem.skatelab.marker_time_limit', 'MODEL TIME LIMIT — STILL ROLLING'), color: '#d8e5f4' }
          : { symbol: '•', label: __alloT('stem.skatelab.marker_no_air', 'NO AIR — ROCKED TO A STOP'), color: '#d8e5f4' };
      }
      if (sim.outcome === 'unsafe-contact') {
        return { symbol: 'X', label: __alloT('stem.skatelab.marker_unsafe', 'UNSAFE ANGLE — RUN STOPPED'), color: '#fb7185' };
      }
      if (sim.outcome === 'trick-missed') {
        return { symbol: '!', label: __alloT('stem.skatelab.marker_target_missed', 'SAFE CONTACT — TARGET MISSED'), color: '#f6b83f' };
      }
      return { symbol: '✓', label: __alloT('stem.skatelab.marker_target_met', 'SAFE CONTACT — TARGET MET'), color: '#5ee092' };
    }
    if (sim.outcome === 'solver-limit') {
      return { symbol: '□', label: __alloT('stem.skatelab.marker_model_limit', 'MODEL LIMIT'), color: '#d8e5f4' };
    }
    if (sim.outcome === 'platform-face') {
      return { symbol: 'X', label: __alloT('stem.skatelab.marker_platform_face', 'PLATFORM FACE IMPACT'), color: '#fb7185' };
    }
    if (sim.outcome === 'fell-short') {
      return { symbol: '↓', label: __alloT('stem.skatelab.marker_fell_short', 'FELL SHORT'), color: '#f6b83f' };
    }
    if (sim.outcome === 'fell-off-platform') {
      return { symbol: '↓', label: __alloT('stem.skatelab.marker_missed_platform', 'MISSED PLATFORM'), color: '#f6b83f' };
    }
    if (sim.outcome === 'off-lane') {
      return { symbol: 'X', label: __alloT('stem.skatelab.marker_off_lane', 'DECK CONTACT — OFF LANE'), color: '#fb7185' };
    }
    if (sim.outcome === 'overshot') {
      return { symbol: 'X', label: __alloT('stem.skatelab.marker_overshoot', 'DECK CONTACT — OVERSHOOT'), color: '#fb7185' };
    }
    return { symbol: '✓', label: __alloT('stem.skatelab.marker_landing_zone', 'LANDING ZONE'), color: '#5ee092' };
  }

  function drawOutcomeMarker(ctx, x, y, sim, width) {
    var style = outcomeMarkerStyle(sim);
    var labelWidth;
    ctx.save();
    ctx.font = '800 12px ui-monospace, monospace';
    if (width < 520) {
      // Narrow canvases: only a badge over the rider. The words go in the
      // footer strip (drawMotionFooter), clear of the rider and the arrows.
      var badgeX = clamp(x, 14, Math.max(14, width - 14));
      ctx.fillStyle = 'rgba(5,13,25,.9)';
      ctx.beginPath();
      ctx.arc(badgeX, y - 4, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = style.color;
      ctx.fillStyle = style.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(badgeX, y - 4, 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.fillText(style.symbol, badgeX, y);
      ctx.textAlign = 'left';
      ctx.restore();
      return;
    }
    labelWidth = Math.max(72, ctx.measureText ? ctx.measureText(style.label).width + 13 : style.label.length * 7);
    var labelX = clamp(x + 16, 8, Math.max(8, width - labelWidth - 8));
    var markerX = labelX - 10;
    ctx.fillStyle = 'rgba(5,13,25,.9)';
    ctx.fillRect(labelX - 5, y - 12, labelWidth, 18);
    chipEdge(ctx, labelX - 5, y - 12, labelWidth, 18);
    ctx.strokeStyle = style.color;
    ctx.fillStyle = style.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(markerX, y - 4, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillText(style.symbol, markerX, y);
    ctx.textAlign = 'left';
    ctx.fillText(style.label, labelX, y);
    ctx.restore();
  }

  function drawEnergyHud(ctx, sim, sample, width) {
    var compact = width < 520;
    var barWidth = compact ? Math.min(150, width * 0.46) : Math.min(260, width * 0.34);
    // Wide canvases: stop short of the fullscreen button (top right corner).
    var x = width - barWidth - (compact ? 18 : 66);
    var y = compact ? 58 : 18;
    var isGapEnergy = sim.mode === 'gap';

    if (isGapEnergy) {
      var signedMotionHeight = finite(
        sample.currentMechanicalEnergyJ,
        sample.keJ + sample.peJ
      );
      var deckPotential = finite(sample.peJ, 0);
      var motionHeightOutput = Math.max(0, finite(sample.keJ, 0)) +
        Math.max(0, deckPotential);
      var deckPotentialRelease = Math.max(0, -deckPotential);
      var movingAirWork = finite(sample.windWorkJ, 0);
      var airRelativeLoss = Math.max(0, finite(sample.aerodynamicDissipationJ, 0));
      var supportTransfer = Math.max(
        0,
        finite(sample.landingSupportWorkAbsorbedSoFarJ, 0)
      );
      var windExport = Math.max(0, -movingAirWork);
      var sourceEnergy = Math.max(
        1,
        finite(sim.energyInputJ, 0) + Math.max(0, movingAirWork) +
          deckPotentialRelease
      );
      var motionWidth = barWidth * clamp(motionHeightOutput / sourceEnergy, 0, 1);
      var lossWidth = barWidth * clamp(airRelativeLoss / sourceEnergy, 0, 1);
      var supportWidth = barWidth * clamp(supportTransfer / sourceEnergy, 0, 1);
      var windExportWidth = barWidth * clamp(windExport / sourceEnergy, 0, 1);
      var cursor = x;

      ctx.save();
      ctx.fillStyle = 'rgba(5,13,25,.72)';
      ctx.fillRect(x - 9, y - 9, barWidth + 18, 48);
      chipEdge(ctx, x - 9, y - 9, barWidth + 18, 48);
      ctx.font = '700 12px ui-sans-serif, system-ui';
      ctx.fillStyle = '#d8e5f4';
      ctx.fillText(__alloT('stem.skatelab.hud_energy_flow', 'LIVE ENERGY FLOW'), x, y);
      ctx.fillStyle = 'rgba(148,163,184,.28)';
      ctx.fillRect(x, y + 7, barWidth, 10);
      [
        { width: motionWidth, color: '#4ed7e8' },
        { width: lossWidth, color: '#f6b83f' },
        { width: supportWidth, color: '#5ee092' },
        { width: windExportWidth, color: '#c4b5fd' }
      ].forEach(function(segment) {
        if (segment.width <= 0) return;
        var drawableWidth = Math.max(
          0,
          Math.min(segment.width, x + barWidth - cursor)
        );
        if (drawableWidth <= 0) return;
        ctx.fillStyle = segment.color;
        ctx.fillRect(cursor, y + 7, drawableWidth, 10);
        cursor += drawableWidth;
      });
      ctx.fillStyle = '#a9bad0';
      ctx.font = '500 12px ui-monospace, monospace';
      var hudValues = {
        energy: Math.round(signedMotionHeight),
        support: Math.round(supportTransfer),
        air: signedDelta(sample.aerodynamicNetWorkJ, 0, ' J')
      };
      var fullEnergyLabel = fillTemplate(supportTransfer > 0
        ? __alloT('stem.skatelab.hud_gap_support', 'signed E {energy} J · support {support} J')
        : __alloT('stem.skatelab.hud_gap_air', 'motion+height {energy} J · net air {air}'), hudValues);
      var shortEnergyLabel = fillTemplate(supportTransfer > 0
        ? __alloT('stem.skatelab.hud_gap_support_short', 'Eref {energy} · support {support} J')
        : __alloT('stem.skatelab.hud_gap_air_short', 'Eref {energy} · air {air}'), hudValues);
      var fittedEnergyLabel = compact ? shortEnergyLabel : fullEnergyLabel;
      if (ctx.measureText &&
          ctx.measureText(fittedEnergyLabel).width > barWidth) {
        fittedEnergyLabel = shortEnergyLabel;
      }
      if (ctx.measureText &&
          ctx.measureText(fittedEnergyLabel).width > barWidth) {
        fittedEnergyLabel = fillTemplate(__alloT('stem.skatelab.hud_gap_tiny', 'Eref {energy} J'), hudValues);
      }
      ctx.fillText(fittedEnergyLabel, x, y + 31);
      ctx.restore();
      return;
    }

    // Halfpipe and flat ground: every joule comes from the starting height
    // (PE0) or from the rider's muscles (W), and ends as KE, PE, or heat.
    var kinetic = Math.max(0, finite(sample.keJ, 0));
    var potential = Math.max(0, finite(sample.peJ, 0));
    var thermal = Math.max(0, finite(sample.thermalJ, 0));
    var riderWork = finite(sample.riderWorkJ, 0);
    var total = Math.max(1, finite(sample.energyInputSoFarJ, kinetic + potential + thermal));

    ctx.save();
    ctx.fillStyle = 'rgba(5,13,25,.72)';
    ctx.fillRect(x - 9, y - 9, barWidth + 18, 48);
    chipEdge(ctx, x - 9, y - 9, barWidth + 18, 48);
    ctx.font = '700 12px ui-sans-serif, system-ui';
    ctx.fillStyle = '#d8e5f4';
    ctx.fillText(__alloT('stem.skatelab.hud_energy_title', 'LIVE ENERGY'), x, y);
    ctx.fillStyle = 'rgba(148,163,184,.28)';
    ctx.fillRect(x, y + 7, barWidth, 10);
    var hudCursor = x;
    [
      { value: kinetic, color: '#4ed7e8' },
      { value: potential, color: '#7aa7ff' },
      { value: thermal, color: '#f6b83f' }
    ].forEach(function(segment) {
      var segmentWidth = Math.max(0, Math.min(barWidth * segment.value / total, x + barWidth - hudCursor));
      if (segmentWidth <= 0) return;
      ctx.fillStyle = segment.color;
      ctx.fillRect(hudCursor, y + 7, segmentWidth, 10);
      hudCursor += segmentWidth;
    });
    ctx.fillStyle = '#a9bad0';
    ctx.font = '500 12px ui-monospace, monospace';
    var fullHudLabel = 'KE ' + Math.round(kinetic) + '  PE ' + Math.round(potential) +
      '  ' + __alloT('stem.skatelab.hud_heat', 'heat') + ' ' + Math.round(thermal) +
      '  W ' + Math.round(riderWork) + ' J';
    var shortHudLabel = 'KE ' + Math.round(kinetic) + ' PE ' + Math.round(potential) +
      ' Q ' + Math.round(thermal);
    var hudLabel = compact ? shortHudLabel : fullHudLabel;
    if (ctx.measureText && ctx.measureText(hudLabel).width > barWidth) hudLabel = shortHudLabel;
    ctx.fillText(hudLabel, x, y + 31);
    ctx.restore();
  }

  // One newtons-to-pixels scale per run, set by the largest force in that
  // run, so every force arrow in a frame can be compared by length.
  function forcePixelsPerNewton(sim, width) {
    var maxForce = Math.max(1, finite(sim && sim.forceScaleMaxN, 0), finite(sim && sim.weightN, 0));
    return (width < 520 ? 0.72 : 1) * FORCE_ARROW_MAX_PX / maxForce;
  }

  function drawForceArrow(ctx, x, y, forceX, forceY, pixelsPerNewton, color, label) {
    var dx = finite(forceX, 0) * pixelsPerNewton;
    var dy = -finite(forceY, 0) * pixelsPerNewton;
    var length = Math.sqrt(dx * dx + dy * dy);
    if (length < 0.0001) return;
    if (length >= 9) {
      drawArrow(ctx, x, y, x + dx, y + dy, color, label);
      return;
    }
    // Too short for an arrowhead at this scale: draw the true-length stroke
    // and keep the label so a small force is still visible and named.
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + dx, y + dy);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + dx, y + dy, 1.8, 0, Math.PI * 2);
    ctx.fill();
    if (label) arrowLabel(ctx, label, x + dx + 5, y + dy - 4, color);
    ctx.restore();
  }

  // outcome (optional): the outcome marker style, passed once the outcome is
  // showing. On a narrow canvas its words are written here, not beside the rider.
  function drawMotionFooter(ctx, sample, width, height, detail, predictionLocked, guessSaved, outcome) {
    ctx.save();
    ctx.font = '700 12px ui-monospace, monospace';
    var timeLabel = finite(sample.time, 0).toFixed(2) + ' s';
    var speedLabel = (finite(sample.speedMps, 0) * MPS2MPH).toFixed(1) + ' mph';
    var footerText = predictionLocked
      ? (guessSaved ? __alloT('stem.skatelab.footer_guess_saved', 'guess saved  |  run it to see the ride') : __alloT('stem.skatelab.footer_locked_v2', 'guess first  |  then watch the ride'))
      : phaseLabel(sample.phase) + '  |  ' + timeLabel + '  |  ' + speedLabel;
    var availableWidth = Math.max(80, width - 38);
    var outcomeInFooter = !predictionLocked && !!outcome && width < 520;
    if (outcomeInFooter) {
      // outcome.extra (optional): a short number moved off the rider, such as the lane drift.
      var outcomeHead = outcome.symbol + ' ' + outcome.label;
      var outcomeTries = outcome.extra
        ? [outcomeHead + '  |  ' + outcome.extra + '  |  ' + timeLabel, outcomeHead + '  |  ' + outcome.extra, outcomeHead + ' | ' + outcome.extra]
        : [outcomeHead + '  |  ' + timeLabel];
      footerText = outcomeHead;
      for (var tryIndex = 0; tryIndex < outcomeTries.length; tryIndex++) {
        if (!ctx.measureText || ctx.measureText(outcomeTries[tryIndex]).width <= availableWidth) { footerText = outcomeTries[tryIndex]; break; }
      }
    }
    if (!predictionLocked && !outcomeInFooter && ctx.measureText && ctx.measureText(footerText).width > availableWidth) {
      footerText = phaseLabel(sample.phase) + '  |  ' + timeLabel;
    }
    if (!predictionLocked && !outcomeInFooter && ctx.measureText && ctx.measureText(footerText).width > availableWidth) {
      var shortPhase = phaseLabel(sample.phase).slice(0, 18);
      if (shortPhase.length < phaseLabel(sample.phase).length) shortPhase += '…';
      footerText = shortPhase + '  |  ' + timeLabel;
    }
    ctx.fillStyle = 'rgba(5,13,25,.78)';
    ctx.fillRect(12, height - 35, Math.min(width - 24, 356), 24);
    chipEdge(ctx, 12, height - 35, Math.min(width - 24, 356), 24);
    ctx.fillStyle = outcomeInFooter ? outcome.color : '#d8e5f4';
    ctx.fillText(footerText, 19, height - 19);
    if (!predictionLocked && detail && width > 620) {
      ctx.fillStyle = '#9fb2ca';
      ctx.font = '600 12px ui-monospace, monospace';
      ctx.fillText(detail, width - Math.min(285, width * 0.37), height - 19);
    }
    ctx.restore();
  }

  // ---- The 2D rider ----
  // Height of the standing rider in drawSkater2D's own units (wheels to helmet top).
  var RIDER_DESIGN_HEIGHT = 56;
  // Rider size from the scene scale (pixels per metre): about 70 % of a 1.7 m
  // person where there is room, and never too small to read.
  function riderScaleFor(pixelsPerMeter, compact) {
    var px = clamp(1.7 * finite(pixelsPerMeter, 40) * 0.72, compact ? 38 : 48, 84);
    return px / RIDER_DESIGN_HEIGHT;
  }
  // The pose as numbers, so the picture can be checked without a canvas.
  // On a surface the knees bend with the model's support load (squat 0..1).
  // In the air the chosen body position sets the shape: tuck is small, open is wide.
  // legReach = hip height above the feet, torso = hip to shoulder, hand = offset
  // from the shoulder (x out to the side, y down), stance = half the foot spread.
  function riderPose(bodyPositionId, squat, airborne, pushing) {
    var s = clamp(finite(squat, 0), 0, 1);
    var pose;
    if (airborne && bodyPositionId === 'tuck') pose = { legReach: 9, torso: 11, handX: 8.5, handY: 17, stance: 6 };
    else if (airborne && bodyPositionId === 'open') pose = { legReach: 21, torso: 15, handX: 16, handY: -6, stance: 8.5 };
    else if (airborne) pose = { legReach: 16, torso: 14, handX: 12.5, handY: 2, stance: 7 };
    else pose = { legReach: lerp(21, 12, s), torso: lerp(15, 12.5, s), handX: lerp(11, 13, s), handY: lerp(8, 5, s), stance: 7 };
    pose.pushing = !!pushing && !airborne;
    // Widest reach of the body from its centre line: the shape that sets how fast a spin turns.
    pose.reach = Math.max(pose.handX, pose.stance);
    pose.height = pose.legReach + pose.torso;
    return pose;
  }

  // Rider inks for the scene being drawn: light figure with a dark outline at
  // night, dark figure with a white outline by day. The nose tip stays white.
  function riderTones(highContrast) {
    if (highContrast) return { ink: '#ffffff', under: '#000000', deck: '#ffff00', wheel: '#00ffff', helmet: '#ffff00', nose: '#ffffff', noseUnder: '#000000' };
    if (SK_DAY) return { ink: '#1e293b', under: 'rgba(255,255,255,.94)', deck: '#c2410c', wheel: '#0e7490', helmet: '#e11d48', nose: '#ffffff', noseUnder: '#0f172a' };
    return { ink: '#f2f7ff', under: 'rgba(4,10,20,.86)', deck: '#f8c55c', wheel: '#72dce8', helmet: '#fb7185', nose: '#ffffff', noseUnder: 'rgba(4,10,20,.86)' };
  }

  // opts: { airborne, pushing, highContrast }. Returns screen anchors for the
  // board contact point, the standing centre of mass and the current one.
  function drawSkater2D(ctx, x, y, rotationDeg, vehicleId, bodyPositionId, compression, visualScale, spinDeg, opts) {
    opts = opts || {};
    // A spin turns the rider about the long axis of the body, so in a side
    // view the board foreshortens by cos(spin) and mirrors after a half-turn.
    var spinScale = Math.cos(finite(spinDeg, 0) * Math.PI / 180);
    if (Math.abs(spinScale) < 0.2) spinScale = spinScale < 0 ? -0.2 : 0.2;
    var S = finite(visualScale, 1);
    var rotationRad = finite(rotationDeg, 0) * Math.PI / 180;
    var bmx = vehicleId === 'bmx';
    var hc = !!opts.highContrast;
    var pose = riderPose(bodyPositionId, compression, !!opts.airborne, !!opts.pushing);
    // Where the feet stand: the board deck, or the pedals of the bike.
    var footY = bmx ? -9 : -7.4;
    var hipY = footY - pose.legReach;
    var shoulderY = hipY - pose.torso;
    var headY = shoulderY - 6.2;
    var comReferenceLocalY = footY - 21 - 3;
    var comCurrentLocalY = hipY - 3;
    var tones = riderTones(hc);
    var ink = tones.ink;
    var under = tones.under;
    var deckColor = tones.deck;
    var wheelColor = tones.wheel;
    var helmetColor = tones.helmet;

    function localToScreen(localX, localY) {
      return {
        x: x + (Math.cos(rotationRad) * localX - Math.sin(rotationRad) * localY) * S,
        y: y + (Math.sin(rotationRad) * localX + Math.cos(rotationRad) * localY) * S
      };
    }
    var anchors = {
      board: { x: x, y: y },
      comReference: localToScreen(0, comReferenceLocalY),
      comCurrent: localToScreen(0, comCurrentLocalY),
      head: localToScreen(0, headY - 6)
    };

    // Rider units to pixels. Only x is squeezed by the spin, so the head stays round.
    function px(localX) { return localX * spinScale * S; }
    function py(localY) { return localY * S; }
    function line(points, widthUnits, color) {
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(1.6, widthUnits * S);
      ctx.beginPath();
      for (var i = 0; i < points.length; i++) {
        if (i === 0) ctx.moveTo(px(points[i][0]), py(points[i][1]));
        else ctx.lineTo(px(points[i][0]), py(points[i][1]));
      }
      ctx.stroke();
    }
    function limb(points, widthUnits, color) {
      line(points, widthUnits + 2.2, under);
      line(points, widthUnits, color);
    }
    function disc(localX, localY, radiusUnits, color, from, to) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(px(localX), py(localY), Math.max(1.4, radiusUnits * S), from == null ? 0 : from, to == null ? Math.PI * 2 : to);
      ctx.fill();
    }
    function ring(localX, localY, radiusUnits, widthUnits, color) {
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(1.4, widthUnits * S);
      ctx.beginPath();
      ctx.arc(px(localX), py(localY), Math.max(2, radiusUnits * S), 0, Math.PI * 2);
      ctx.stroke();
    }
    // Two-link leg: the knee sits where thigh and shin of equal length meet.
    function knee(foot, hip, outward) {
      var link = 11.2;
      var dx = hip[0] - foot[0];
      var dy = hip[1] - foot[1];
      var half = Math.sqrt(dx * dx + dy * dy) / 2;
      // Drawn a little straighter than the exact joint, so a crouch reads as bent knees and not a diamond.
      var bend = Math.sqrt(Math.max(0, link * link - half * half)) * 0.62;
      var length = Math.max(0.0001, half * 2);
      // Perpendicular to the leg line, pushed to the outward side.
      var nx = -dy / length;
      var ny = dx / length;
      if (nx * outward < 0) { nx = -nx; ny = -ny; }
      return [(foot[0] + hip[0]) / 2 + nx * bend, (foot[1] + hip[1]) / 2 + ny * bend];
    }

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotationRad);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (bmx) {
      // Side view of a rider standing on the pedals, facing the front wheel (+x).
      var rearAxle = [-14, -8.5];
      var frontAxle = [14, -8.5];
      var crank = [-1.5, -8];
      var seat = [-6, -20];
      var headTube = [9, -21];
      var bar = [10.5, -27];
      ring(rearAxle[0], rearAxle[1], 8, 3.6, under);
      ring(frontAxle[0], frontAxle[1], 8, 3.6, under);
      ring(rearAxle[0], rearAxle[1], 8, 1.7, wheelColor);
      ring(frontAxle[0], frontAxle[1], 8, 1.7, wheelColor);
      limb([rearAxle, crank, seat, rearAxle], 1.9, deckColor);
      limb([seat, headTube, crank], 1.9, deckColor);
      limb([headTube, frontAxle], 1.9, deckColor);
      limb([headTube, bar, [8, -27.6]], 1.7, ink);
      var bikeHip = [-4, footY - pose.legReach * 0.86 - 4];
      var bikeShoulder = [bikeHip[0] + 6.5, bikeHip[1] - pose.torso * 0.94];
      var pedalBack = [crank[0] - 3.4, crank[1] + 0.6];
      var pedalFront = [crank[0] + 3.4, crank[1] - 0.6];
      limb([pedalBack, knee(pedalBack, bikeHip, 1), bikeHip], 3, ink);
      limb([pedalFront, knee(pedalFront, bikeHip, 1), bikeHip], 3, ink);
      limb([bikeHip, bikeShoulder], 5.4, ink);
      var bikeHand = opts.airborne && bodyPositionId === 'open'
        ? [bikeShoulder[0] - 9, bikeShoulder[1] - 9]
        : bar;
      limb([bikeShoulder, [(bikeShoulder[0] + bar[0]) / 2 + 1, (bikeShoulder[1] + bar[1]) / 2 + 3.5], bar], 2.6, ink);
      if (bikeHand !== bar) limb([bikeShoulder, bikeHand], 2.6, ink);
      disc(bikeShoulder[0] + 2.4, bikeShoulder[1] - 6, 5.4, under);
      disc(bikeShoulder[0] + 2.4, bikeShoulder[1] - 6, 4.6, ink);
      disc(bikeShoulder[0] + 2.4, bikeShoulder[1] - 6.6, 5.2, helmetColor, Math.PI, Math.PI * 2);
    } else {
      // Skateboard: wheels on the surface, deck above them, and a white tip
      // on the nose so a forward or fakie (tail-first) landing can be seen.
      limb([[-15, -6.2], [15, -6.2]], 3, deckColor);
      limb([[-15, -6.2], [-17.6, -8.6]], 2.6, deckColor);
      line([[15, -6.2], [17.6, -8.6]], 2.6 + 2.2, tones.noseUnder);
      line([[15, -6.2], [17.6, -8.6]], 2.6, tones.nose);
      disc(-9.5, -2.7, 2.7, wheelColor);
      disc(9.5, -2.7, 2.7, wheelColor);
      var hipL = [-2.2, hipY];
      var hipR = [2.2, hipY];
      var footL = pose.pushing ? [-13.5, -0.8] : [-pose.stance, footY];
      var footR = [pose.stance, footY];
      limb([footL, knee(footL, hipL, -1), hipL], 3.6, ink);
      limb([footR, knee(footR, hipR, 1), hipR], 3.6, ink);
      limb([[0, hipY], [0, shoulderY]], 6, ink);
      limb([[-2.6, shoulderY + 1.5], [-pose.handX * 0.6, shoulderY + 1.5 + pose.handY * 0.45 + 2.4], [-pose.handX, shoulderY + 1.5 + pose.handY]], 3, ink);
      limb([[2.6, shoulderY + 1.5], [pose.handX * 0.6, shoulderY + 1.5 + pose.handY * 0.45 + 2.4], [pose.handX, shoulderY + 1.5 + pose.handY]], 3, ink);
      // Head and helmet are drawn without the spin squeeze so they stay round.
      ctx.fillStyle = under;
      ctx.beginPath();
      ctx.arc(0, py(headY), Math.max(2, 5.5 * S), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.arc(0, py(headY), Math.max(1.8, 4.7 * S), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = helmetColor;
      ctx.beginPath();
      ctx.arc(0, py(headY - 0.7), Math.max(2, 5.3 * S), Math.PI, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return anchors;
  }

  function drawComCompressionCue(ctx, anchors, sample, sim, width) {
    if (!anchors || !anchors.comCurrent || !anchors.comReference ||
        !isLandingContactPhase(sample.phase)) return;
    ctx.save();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(78,215,232,.86)';
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(anchors.comReference.x, anchors.comReference.y);
    ctx.lineTo(anchors.comCurrent.x, anchors.comCurrent.y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(216,229,244,.72)';
    ctx.fillStyle = '#06101e';
    ctx.beginPath();
    ctx.arc(anchors.comReference.x, anchors.comReference.y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#4ed7e8';
    ctx.beginPath();
    ctx.arc(anchors.comCurrent.x, anchors.comCurrent.y, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    if (width > 560) {
      var comText = fillTemplate(__alloT('stem.skatelab.canvas_com_drop', 'COM ↓ {now} / {total} m'), {
        now: rounded(sample.comCompressionM, 2),
        total: rounded(sim.landingCompressionM, 2)
      });
      // The label ends 22 px left of the board, clear of the rider and the landing dot.
      drawGuideLabel(ctx, comText, anchors.board.x - guideLabelBoxWidth(ctx, comText) - 22 + 5, anchors.board.y - 8, '#4ed7e8', width);
    }
  }

  function halfpipeHeightCeiling(sim) {
    var highest = sim.rampDepthM;
    (sim.airs || []).forEach(function(air) {
      highest = Math.max(highest, sim.rampDepthM + air.heightM);
    });
    return highest;
  }

  // Display only. A run that starts at the lip begins with the model's board on
  // a vertical wall, and a rider drawn square to that wall looks as if they have
  // fallen over. Until the run starts (config.readyPose, playhead at 0) the rider
  // is shown standing on the board with its tail on the coping, ready to drop in.
  // The model, the start height and the first frame of the run do not change.
  // alongUnits: how far the board centre sits past the lip, in rider units.
  function halfpipeReadyPose(sim, sample, config) {
    if (!config || !config.readyPose || !sim || sim.mode !== 'halfpipe' || !sample) return null;
    if (finite(config.progress, 0) > 0 || finite(sample.time, 0) > 0.000001 || sample.x > 0) return null;
    if (!(finite(sim.dropHeightM, 0) >= finite(sim.rampDepthM, 0) - 0.001)) return null;
    return {
      x: -HALFPIPE_HALF_WIDTH_M,
      y: sim.rampDepthM,
      rotation: 0,
      squat: 0.2,
      alongUnits: sim.vehicle && sim.vehicle.id === 'bmx' ? 4 : 11
    };
  }
  // Narrow halfpipe canvases: the air-height label's x (drawGuideLabel's x)
  // 64 px inside the wall, and where its dashed line starts.
  function guideLabelBoxWidth(ctx, text) {
    var textWidth = text.length * 7;
    if (ctx && typeof ctx.measureText === 'function') {
      ctx.save();
      ctx.font = '700 12px ui-monospace, monospace';
      textWidth = finite(ctx.measureText(text).width, textWidth);
      ctx.restore();
    }
    return Math.max(48, textWidth + 12);
  }
  // True when a guide label at x would not be pushed back by drawGuideLabel's edge clamp.
  function apexLabelFitsOutside(ctx, text, x, width) {
    return x >= 8 && x <= width - guideLabelBoxWidth(ctx, text) - 8;
  }
  function apexLabelInnerX(ctx, text, wallX, side) {
    var boxWidth = guideLabelBoxWidth(ctx, text);
    return side > 0
      ? { x: wallX - 64 - boxWidth + 5, lineX: wallX - 64 }
      : { x: wallX + 64 + 5, lineX: wallX + 64 };
  }
  // Where the "start 2.4 m" label goes (drawGuideLabel's x and baseline). It
  // sits above the drag handle; while the ready rider stands at the lip
  // (riderPx = its height) it moves left of the handle, or above the rider's
  // head where the deck is too narrow, so the rider never covers it.
  function readyStartLabelSpot(ctx, text, handleX, startY, riderPx) {
    var spot = { x: handleX - 34, y: startY - 30 };
    if (!(riderPx > 0)) return spot;
    var boxWidth = guideLabelBoxWidth(ctx, text);
    // The handle ring is about 22 px across its middle; keep 8 px clear of it.
    var leftX = handleX - 22 - 8 - boxWidth + 5;
    if (leftX - 5 >= 8) return { x: leftX, y: startY - 30 };
    return { x: handleX - 34, y: startY - riderPx - 12 };
  }

  function halfpipeOutcomeVisible(sim, sample) {
    return sim.hasAir
      ? sample.time >= sim.airLandingTime - 0.000001
      : sample.time >= sim.motionDuration - 0.000001;
  }

  // Unit directions use y-up world convention; the 3D view passes projected
  // screen directions so the same newton-to-pixel scale applies there.
  function drawHalfpipeForces(ctx, sample, originX, originY, pixelsPerNewton, directions) {
    drawForceArrow(ctx, originX, originY, 0, -sample.weightN, pixelsPerNewton, '#fb7185', 'mg');
    if (sample.hasSupport && sample.normalForceN > 0.000001) {
      var normalDirection = directions && directions.normal ? directions.normal : { x: sample.nx, y: sample.ny };
      drawForceArrow(ctx, originX, originY,
        normalDirection.x * sample.normalForceN, normalDirection.y * sample.normalForceN,
        pixelsPerNewton, '#5ee092', 'N');
    }
    if (sample.frictionForceN > 0.000001) {
      var frictionDirection = directions && directions.friction
        ? directions.friction
        : { x: sample.frictionX / sample.frictionForceN, y: sample.frictionY / sample.frictionForceN };
      drawForceArrow(ctx, originX, originY,
        frictionDirection.x * sample.frictionForceN, frictionDirection.y * sample.frictionForceN,
        pixelsPerNewton, '#f6b83f', 'f');
    }
  }
  // What-if ghost (after a reveal only): hollow white diamonds at each pass
  // peak of the ghost run and a dashed line at its highest one, with a tag.
  var GHOST_INK = '#f1f5f9';
  // The ghost is described everywhere as "white dashes". At night that is one
  // pale stroke; by day the white is drawn over a dark casing so it shows on the sky.
  function ghostInkPasses() {
    return SK_DAY
      ? [{ ink: '#0f172a', width: 4.5 }, { ink: '#ffffff', width: 2 }]
      : [{ ink: GHOST_INK, width: 2 }];
  }
  function ghostLabelX(ctx, text, endX, side) {
    ctx.save();
    ctx.font = '700 12px ui-monospace, monospace';
    var textWidth = ctx.measureText ? finite(ctx.measureText(text).width, text.length * 7) : text.length * 7;
    ctx.restore();
    return side > 0 ? endX - textWidth - 16 : endX + 8;
  }
  // The ghost's pass peaks drawn as diamonds: those inside the time the shown
  // run lasts (maxTime, seconds), plus its highest one. A long coasting ghost
  // would otherwise stack dozens of diamonds down both walls.
  function ghostPeaksToDraw(ghostSim, maxTime) {
    var peaks = (ghostSim && ghostSim.passPeaks) || [];
    var highest = null;
    peaks.forEach(function(peak) { if (!highest || peak.heightM > highest.heightM) highest = peak; });
    if (!(maxTime > 0)) return peaks.slice();
    return peaks.filter(function(peak) { return peak === highest || finite(peak.t, 0) <= maxTime + 0.000001; });
  }
  function drawGhostPeaks2D(ctx, ghostSim, map, tag, width, maxTime) {
    var top = null;
    var endX = 0;
    var shownPeaks = ghostPeaksToDraw(ghostSim, maxTime);
    ghostInkPasses().forEach(function(pass) {
      top = null;
      ctx.save();
      ctx.strokeStyle = pass.ink;
      ctx.lineWidth = pass.width;
      shownPeaks.forEach(function(peak) {
        var at = passPeakPoint(peak, ghostSim.rampDepthM);
        var screen = map(at.x, at.y);
        var cx = screen.x - peak.side * 25;
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.moveTo(cx, screen.y - 5);
        ctx.lineTo(cx + 5, screen.y);
        ctx.lineTo(cx, screen.y + 5);
        ctx.lineTo(cx - 5, screen.y);
        ctx.closePath();
        ctx.stroke();
        if (!top || peak.heightM > top.peak.heightM) top = { peak: peak, screen: screen };
      });
      if (top) {
        endX = top.screen.x - top.peak.side * (width < 520 ? 40 : 90);
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.moveTo(top.screen.x, top.screen.y);
        ctx.lineTo(endX, top.screen.y);
        ctx.stroke();
      }
      ctx.restore();
    });
    // Narrow canvases skip the tag (the ghost note below names the run).
    if (top && tag && width >= 520) drawGuideLabel(ctx, tag, ghostLabelX(ctx, tag, endX, top.peak.side), top.screen.y + 18, GHOST_INK, width);
  }
  function drawGhostPeaks3D(ctx, ghostSim, camera, width, height, tag) {
    var top = null;
    (ghostSim.passPeaks || []).forEach(function(peak) {
      if (!top || peak.heightM > top.heightM) top = peak;
    });
    if (!top) return;
    var at = passPeakPoint(top, ghostSim.rampDepthM);
    var lip = project3D({ x: at.x, y: Math.min(at.y, ghostSim.rampDepthM), z: 0 }, camera, width, height);
    var apex = project3D({ x: at.x, y: at.y, z: 0 }, camera, width, height);
    var cx = apex.x - top.side * 14;
    ghostInkPasses().forEach(function(pass) {
      ctx.save();
      ctx.strokeStyle = pass.ink;
      ctx.lineWidth = pass.width;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.moveTo(lip.x - top.side * 14, lip.y);
      ctx.lineTo(apex.x - top.side * 14, apex.y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(cx, apex.y - 5);
      ctx.lineTo(cx + 5, apex.y);
      ctx.lineTo(cx, apex.y + 5);
      ctx.lineTo(cx - 5, apex.y);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    });
    if (tag && width >= 520) drawGuideLabel(ctx, tag, ghostLabelX(ctx, tag, cx, top.side), apex.y - 10, GHOST_INK, width);
  }

  function drawHalfpipe2D(ctx, width, height, sim, sample, config) {
    drawBackdrop(ctx, width, height, __alloT('stem.skatelab.canvas_halfpipe_title', 'HALFPIPE | SIDE ELEVATION'),
      __alloT('stem.skatelab.canvas_halfpipe_subtitle', 'Drop in from rest: gravity, rolling friction, pumping, and flight'), config);
    var comparisonHalf2D = config.compareSim && config.compareSim.mode === 'halfpipe'
      ? config.compareSim
      : null;
    var ghostHalf2D = !config.predictionLocked && config.ghostSim && config.ghostSim.mode === 'halfpipe'
      ? config.ghostSim
      : null;
    var compactHalfpipe = width < 520;
    var marginX = Math.max(compactHalfpipe ? 24 : 52, width * 0.08);
    var baseY = height - (compactHalfpipe ? 48 : 60);
    var sx = (width - marginX * 2) / 9.3;
    var ceiling = config.predictionLocked
      ? Math.max(4.7, sim.rampDepthM + 2.4)
      : Math.max(halfpipeHeightCeiling(sim), comparisonHalf2D ? halfpipeHeightCeiling(comparisonHalf2D) : 0,
        ghostHalf2D ? halfpipeHeightCeiling(ghostHalf2D) : 0);
    // Narrow canvases are tall for their width, so the ramp is drawn deeper there to fill them.
    var sy = Math.min((height - (compactHalfpipe ? 110 : 140)) / Math.max(4.7, ceiling), sx * (compactHalfpipe ? 1.25 : 0.82));
    function map(x, y) { return { x: width / 2 + x * sx, y: baseY - y * sy }; }

    ctx.save();
    ctx.beginPath();
    for (var i = 0; i <= 80; i++) {
      var wx = -4 + (8 * i / 80);
      var wy = halfpipeY(wx, sim.rampDepthM);
      var point = map(wx, wy);
      if (i === 0) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
    }
    ctx.lineTo(map(4, -0.35).x, map(4, -0.35).y);
    ctx.lineTo(map(-4, -0.35).x, map(-4, -0.35).y);
    ctx.closePath();
    var concrete = ctx.createLinearGradient(0, baseY - sim.rampDepthM * sy, 0, baseY + 20);
    if (sim.surface.id === 'wood') {
      concrete.addColorStop(0, sc('#8a6746', '#d8b58c'));
      concrete.addColorStop(0.52, sc('#5a412d', '#bb9167'));
      concrete.addColorStop(1, sc('#2f2218', '#96704c'));
    } else {
      // Lighter than the night ground behind it, so the ramp reads as a solid.
      // By day: pale concrete that is a step darker than the pad behind it.
      concrete.addColorStop(0, sc('#6f839f', '#cdd5de'));
      concrete.addColorStop(0.52, sc('#465a75', '#b3bdc9'));
      concrete.addColorStop(1, sc('#25364c', '#98a4b3'));
    }
    ctx.fillStyle = concrete;
    ctx.fill();
    // Structural ramp framing studs & cross-bracing clipped inside the ramp body.
    if (typeof ctx.clip === 'function') {
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = sim.surface.id === 'wood' ? sc('rgba(245,215,175,0.16)', 'rgba(92,62,36,0.24)') : sc('rgba(186,214,242,0.12)', 'rgba(71,85,105,0.2)');
      ctx.lineWidth = 1.2;
      var deckBaseY = map(0, -0.35).y;
      for (var studX = -3.6; studX <= 3.6; studX += 0.9) {
        var stTop = map(studX, halfpipeY(studX, sim.rampDepthM));
        ctx.beginPath();
        ctx.moveTo(stTop.x, stTop.y + 4);
        ctx.lineTo(stTop.x, deckBaseY);
        ctx.stroke();
        if (Math.abs(studX) > 1.2) {
          var stAdj = map(studX + (studX < 0 ? 0.9 : -0.9), halfpipeY(studX + (studX < 0 ? 0.9 : -0.9), sim.rampDepthM));
          ctx.beginPath();
          ctx.moveTo(stTop.x, stTop.y + 8);
          ctx.lineTo(stAdj.x, deckBaseY);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
    // The riding surface. The stud loop above starts new paths, so the ramp
    // curve is traced again here (a bare stroke() drew the last cross-brace).
    ctx.strokeStyle = sim.surface.id === 'wax' ? '#9be7f2' : '#d3e0f0';
    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    for (var rim = 0; rim <= 80; rim++) {
      var rimX = -4 + (8 * rim / 80);
      var rimPoint = map(rimX, halfpipeY(rimX, sim.rampDepthM));
      if (rim === 0) ctx.moveTo(rimPoint.x, rimPoint.y);
      else ctx.lineTo(rimPoint.x, rimPoint.y);
    }
    ctx.stroke();

    ctx.globalAlpha = sim.surface.id === 'rough' ? 0.36 : 0.22;
    ctx.strokeStyle = sim.surface.id === 'wax' ? '#72dce8' : '#b3c2d4';
    ctx.lineWidth = 1;
    for (var texture = -3.5; texture <= 3.5; texture += 0.7) {
      var texturePoint = map(texture, halfpipeY(texture, sim.rampDepthM));
      ctx.beginPath();
      ctx.moveTo(texturePoint.x - 5, texturePoint.y + 5);
      ctx.lineTo(texturePoint.x + 7, texturePoint.y + 13);
      ctx.stroke();
    }
    ctx.restore();

    var leftLip = map(-4, sim.rampDepthM);
    var rightLip = map(4, sim.rampDepthM);
    ctx.strokeStyle = sc('#f6b83f', '#b45309');
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(leftLip.x - 18, leftLip.y);
    ctx.lineTo(leftLip.x + 6, leftLip.y);
    ctx.moveTo(rightLip.x - 5, rightLip.y);
    ctx.lineTo(rightLip.x + 19, rightLip.y);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,249,219,0.72)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(leftLip.x - 16, leftLip.y - 1.2);
    ctx.lineTo(leftLip.x + 4, leftLip.y - 1.2);
    ctx.moveTo(rightLip.x - 3, rightLip.y - 1.2);
    ctx.lineTo(rightLip.x + 17, rightLip.y - 1.2);
    ctx.stroke();

    // Starting height: the dashed line makes it easy to see each pass rise
    // above it (pumping) or fall below it (friction).
    var startPoint = halfpipeTrackPoint(-Math.acos(clamp(1 - sim.dropHeightM / sim.rampDepthM, -1, 1)), sim.rampDepthM);
    var startScreen = map(startPoint.x, startPoint.y);
    ctx.save();
    ctx.setLineDash([2, 5]);
    ctx.strokeStyle = 'rgba(216,229,244,.5)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(map(-4, sim.dropHeightM).x, startScreen.y);
    ctx.lineTo(map(4, sim.dropHeightM).x, startScreen.y);
    ctx.stroke();
    ctx.restore();
    // The label and the drag handle sit on the deck side of the wall, clear of the rider.
    var startHandleX = Math.max(22, startScreen.x - 30);
    var startText = __alloT('stem.skatelab.canvas_start_height', 'start') + ' ' + rounded(sim.dropHeightM, 1) + ' m';
    var startLabelAt = readyStartLabelSpot(ctx, startText, startHandleX, startScreen.y,
      halfpipeReadyPose(sim, sample, config) ? riderScaleFor(sy, compactHalfpipe) * RIDER_DESIGN_HEIGHT : 0);
    drawGuideLabel(ctx, startText, startLabelAt.x, startLabelAt.y, '#d8e5f4', width);
    ctx.save();
    ctx.strokeStyle = 'rgba(246,184,63,.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(startHandleX, startScreen.y);
    ctx.lineTo(startScreen.x, startScreen.y);
    ctx.stroke();
    ctx.restore();
    // The drag handle beside the start point reads this screen-to-metres scale.
    config.startMarker = { x: startHandleX, y: startScreen.y, baseY: baseY, sy: sy, width: width, height: height };

    if (!config.predictionLocked) {
      var peakLoadMarker = map(sim.peakLoadX, sim.peakLoadY);
      ctx.save();
      ctx.strokeStyle = '#fb7185';
      ctx.fillStyle = '#fb7185';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(peakLoadMarker.x, peakLoadMarker.y - 2);
      ctx.lineTo(peakLoadMarker.x, peakLoadMarker.y - 18);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(peakLoadMarker.x, peakLoadMarker.y, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      // Narrow canvases keep the dot; the number is in the timeline header just below.
      if (!compactHalfpipe) {
        drawGuideLabel(ctx, fillTemplate(__alloT('stem.skatelab.canvas_peak_load', 'peak {load} g'), { load: sim.peakNormalG.toFixed(1) }),
          clamp(peakLoadMarker.x + 8, 10, width - 98), peakLoadMarker.y - 22, '#fb7185', width);
      }

      // Highest point of each pass reached so far.
      ctx.save();
      (sim.passPeaks || []).forEach(function(peak) {
        if (peak.t > sample.time + 0.000001) return;
        var peakX = peak.air
          ? peak.side * HALFPIPE_HALF_WIDTH_M
          : peak.side * HALFPIPE_HALF_WIDTH_M * Math.sin(Math.acos(clamp(1 - peak.heightM / sim.rampDepthM, -1, 1)));
        var peakScreen = map(peakX, peak.heightM);
        ctx.fillStyle = peak.trick ? '#4ed7e8' : 'rgba(216,229,244,.78)';
        ctx.beginPath();
        ctx.arc(peakScreen.x - peak.side * 9, peakScreen.y, 2.6, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }

    if (!config.predictionLocked && sim.hasAir) {
      var trickX = sim.trickSide * 4;
      var trickLip = map(trickX, sim.rampDepthM);
      var apex = map(trickX, sim.rampDepthM + sim.hAir);
      var labelOffset = sim.trickSide > 0 ? 39 : -120;
      var apexText = fillTemplate(width < 520 ? '+{height} ft' : __alloT('stem.skatelab.canvas_air_apex', '+{height} ft apex'), { height: sim.hFt.toFixed(1) });
      // Where there is no room beside the wall (phones, narrow tablets) the label
      // sits inside the ramp, past the rider's body (which lies across the air line at the top).
      var apexInner = compactHalfpipe || !apexLabelFitsOutside(ctx, apexText, apex.x + labelOffset, width)
        ? apexLabelInnerX(ctx, apexText, trickLip.x, sim.trickSide) : null;
      ctx.save();
      ctx.setLineDash([4, 5]);
      ctx.strokeStyle = 'rgba(114,220,232,.58)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(apexInner ? apexInner.lineX : trickLip.x, apex.y);
      ctx.lineTo(apex.x + 55 * sim.trickSide, apex.y);
      ctx.stroke();
      ctx.restore();
      drawGuideLabel(ctx, apexText, apexInner ? apexInner.x : apex.x + labelOffset, apex.y - 4, '#72dce8', width);
    }

    if (!config.predictionLocked && comparisonHalf2D) {
      ctx.save();
      ctx.strokeStyle = '#c4b5fd';
      ctx.lineWidth = 2;
      (comparisonHalf2D.passPeaks || []).forEach(function(peak) {
        var previousX = peak.air
          ? peak.side * HALFPIPE_HALF_WIDTH_M
          : peak.side * HALFPIPE_HALF_WIDTH_M * Math.sin(Math.acos(clamp(1 - peak.heightM / comparisonHalf2D.rampDepthM, -1, 1)));
        var previousScreen = map(previousX, peak.heightM);
        ctx.beginPath();
        ctx.arc(previousScreen.x - peak.side * 17, previousScreen.y, 3.4, 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.restore();
    }

    if (ghostHalf2D) drawGhostPeaks2D(ctx, ghostHalf2D, map, config.ghostTag, width, sim.motionDuration);

    if (sample.airborne) {
      var liftoff = map(sample.x, sim.rampDepthM);
      var current = map(sample.x, sample.y);
      ctx.save();
      ctx.strokeStyle = '#4ed7e8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(liftoff.x, liftoff.y);
      ctx.lineTo(current.x, current.y);
      ctx.stroke();
      ctx.restore();
    }

    if (config.showTrail) {
      var trailCount = Math.min(SK_TRAIL_BUF.length, width < 520 ? 10 : 16);
      var trailStep = Math.min(0.014, 0.36 / Math.max(0.35, sim.motionDuration));
      for (var trail = 0; trail < trailCount; trail++) {
        var pp = Math.max(0, config.progress - trail * trailStep);
        var ghost = sampleHalfpipe(sim, pp);
        var gp = map(ghost.x, ghost.y);
        var keShare = ghost.energy && ghost.energy.total > 0.001
          ? clamp(ghost.energy.kinetic / ghost.energy.total, 0, 1)
          : clamp(1 - ghost.y / Math.max(0.5, sim.rampDepthM), 0, 1);
        var slot = SK_TRAIL_BUF[trail];
        slot.x = gp.x;
        slot.y = gp.y - 14;
        slot.ke = keShare;
        slot.fade = 1 - trail / trailCount;
      }
      drawEnergyRibbon(ctx, SK_TRAIL_BUF, trailCount, config.highContrast, config.reducedMotion);
    }

    var p = map(sample.x, sample.y);
    var halfpipeRiderScale = riderScaleFor(sy, compactHalfpipe);
    var readyPose2D = halfpipeReadyPose(sim, sample, config);
    var halfpipeRider;
    if (readyPose2D) {
      // Not started yet: standing on the board at the coping (see halfpipeReadyPose).
      var readyLip = map(readyPose2D.x, readyPose2D.y);
      var readyX = readyLip.x + readyPose2D.alongUnits * halfpipeRiderScale;
      drawAltitudeShadow2D(ctx, readyLip.x + 2, readyLip.y, 0, 0, config.highContrast);
      halfpipeRider = drawSkater2D(ctx, readyX, readyLip.y, readyPose2D.rotation, sim.vehicle.id, sim.bodyPosition.id,
        readyPose2D.squat, halfpipeRiderScale, 0, { highContrast: config.highContrast });
    } else {
      var surfaceY = Math.abs(sample.x) >= 3.98 ? sim.rampDepthM : halfpipeY(sample.x, sim.rampDepthM);
      var shadow = map(sample.x, surfaceY);
      var altM = Math.max(0, sample.y - surfaceY);
      drawAltitudeShadow2D(ctx, shadow.x, shadow.y, altM, sample.airborne ? 0 : sample.rotation, config.highContrast);

      // Warm thermal-friction wheel sparks & heated track-contact sheen when friction > 0 and on-surface
      if (!sample.airborne && sim.rollingMu > 0) {
        var speed2D = Math.sqrt(sample.vx * sample.vx + sample.vy * sample.vy);
        drawThermalFrictionSparks(ctx, p.x, p.y, sample.vx || 1, -(sample.vy || 0), speed2D, sim.rollingMu, sample.time || config.progress * 6, config.highContrast, config.reducedMotion);
      }

      halfpipeRider = drawSkater2D(ctx, p.x, p.y, sample.rotation, sim.vehicle.id, sim.bodyPosition.id,
        sample.loadSquat, halfpipeRiderScale, sample.spinDeg, { airborne: !!sample.airborne, highContrast: config.highContrast });
    }
    if (halfpipeOutcomeVisible(sim, sample)) {
      drawOutcomeMarker(ctx, p.x, Math.min(p.y, halfpipeRider.head.y) - 10, sim, width);
    }
    if (config.showVectors) {
      // Velocity and forces start at the rider's centre of mass.
      var halfpipeCom = halfpipeRider.comCurrent;
      drawArrow(ctx, halfpipeCom.x, halfpipeCom.y, halfpipeCom.x + clamp(sample.vx * 5, -52, 52), halfpipeCom.y - clamp(sample.vy * 5, -52, 52), '#4ed7e8', 'v', config.highContrast);
      drawHalfpipeForces(ctx, sample, halfpipeCom.x, halfpipeCom.y, forcePixelsPerNewton(sim, width));
    }
    if (config.showEnergy && !config.predictionLocked) drawEnergyHud(ctx, sim, sample, width);
    drawMotionFooter(ctx, sample, width, height,
      halfpipeOutcomeVisible(sim, sample)
        ? outcomeMarkerStyle(sim).label.toLowerCase()
        : fillTemplate(__alloT('stem.skatelab.canvas_body_surface', '{body} body | {surface} surface'), { body: bodyPositionLabel(sim.bodyPosition.id), surface: surfaceLabel(sim.surface.id) }),
      config.predictionLocked, config.guessSaved, halfpipeOutcomeVisible(sim, sample) ? outcomeMarkerStyle(sim) : null);
  }

  function drawLaneInset2D(ctx, sim, sample, width) {
    var compact = width < 520;
    var insetWidth = Math.min(170, width * (compact ? 0.44 : 0.28));
    var insetHeight = 58;
    var x = width - insetWidth - 18;
    var y = compact ? 116 : 68;
    var centerY = y + insetHeight / 2;
    var driftScale = (insetHeight * 0.38) / Math.max(sim.landingLaneHalfM, Math.abs(sim.crossDriftM), 0.5);

    ctx.save();
    ctx.fillStyle = 'rgba(5,13,25,.76)';
    ctx.fillRect(x, y, insetWidth, insetHeight);
    chipEdge(ctx, x, y, insetWidth, insetHeight);
    ctx.strokeStyle = 'rgba(159,178,202,.48)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + 9, centerY - sim.landingLaneHalfM * driftScale);
    ctx.lineTo(x + insetWidth - 9, centerY - sim.landingLaneHalfM * driftScale);
    ctx.moveTo(x + 9, centerY + sim.landingLaneHalfM * driftScale);
    ctx.lineTo(x + insetWidth - 9, centerY + sim.landingLaneHalfM * driftScale);
    ctx.stroke();
    ctx.strokeStyle = '#4ed7e8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 12, centerY);
    ctx.lineTo(x + insetWidth - 14, centerY - sim.crossDriftM * driftScale);
    ctx.stroke();
    if (sample && sample.airForceMagnitudeN > 0.01 &&
        Math.abs(sample.airForceZ) > 0.01) {
      var forceArrowX = x + insetWidth * 0.42;
      drawForceArrow(ctx, forceArrowX, centerY, 0, sample.airForceZ,
        forcePixelsPerNewton(sim, width), '#f6b83f', 'F_air,z');
    }
    ctx.fillStyle = sim.withinLane ? '#5ee092' : '#fb7185';
    ctx.beginPath();
    ctx.arc(x + insetWidth - 14, centerY - sim.crossDriftM * driftScale, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a9bad0';
    ctx.font = '600 12px ui-monospace, monospace';
    ctx.fillText(compact
      ? fillTemplate(__alloT('stem.skatelab.canvas_drift_short', 'DRIFT {drift} FT'), { drift: sim.crossDriftFt.toFixed(1) })
      : fillTemplate(__alloT('stem.skatelab.canvas_drift', 'TOP VIEW | drift {drift} ft'), { drift: sim.crossDriftFt.toFixed(1) }), x + 9, y + 12);
    ctx.restore();
  }

  // Horizontal frame of the 2D gap scene. The run-up (speed x approach time,
  // behind the lip at x = 0) is inside the frame at the same scale as the
  // jump, so the rider is on the canvas from the first frame.
  function gapSceneFrame(sim, width, maxWorldX) {
    var compact = width < 520;
    var edge = compact ? 22 : 30;
    var right = width - (compact ? 26 : 44);
    var approachM = Math.max(0, finite(sim && sim.speedMps, 0) * finite(sim && sim.approachTime, 0));
    var sx = Math.max(1, right - edge) / Math.max(1, finite(maxWorldX, 5) + approachM);
    return { left: edge + approachM * sx, right: right, sx: sx, approachM: approachM };
  }

  function drawGap2D(ctx, width, height, sim, sample, config) {
    drawBackdrop(ctx, width, height, __alloT('stem.skatelab.canvas_gap_title', 'GAP JUMP | SIDE ELEVATION'), sim.airDrag
      ? __alloT('stem.skatelab.canvas_gap_subtitle_drag', 'Quadratic drag, wind, and terrain-aware contact')
      : __alloT('stem.skatelab.canvas_gap_subtitle_ideal', 'Ideal flight with terrain-aware contact'), config);
    var comparisonGap2D = config.compareSim && config.compareSim.mode === 'gap'
      ? config.compareSim
      : null;
    var maxWorldX = config.predictionLocked
      ? Math.max(sim.gapM + sim.landingZoneM + 0.7, 5)
      : Math.max(
        sim.rangeM,
        sim.rangeIdealM,
        finite(sim.contactEndM, finite(sim.rolloutEndM, sim.rangeM)) + 0.25,
        sim.gapM + sim.landingZoneM + 0.7,
        comparisonGap2D ? comparisonGap2D.rangeM : 0,
        comparisonGap2D ? finite(comparisonGap2D.contactEndM, finite(comparisonGap2D.rolloutEndM, comparisonGap2D.rangeM)) + 0.25 : 0,
        comparisonGap2D ? comparisonGap2D.gapM + comparisonGap2D.landingZoneM + 0.7 : 0,
        5
      );
    var compactGap = width < 520;
    var gapFrame = gapSceneFrame(sim, width, maxWorldX);
    var left = gapFrame.left;
    var right = gapFrame.right;
    var baseY = height - (compactGap ? 54 : 72);
    var sx = gapFrame.sx;
    var gapHeightCeiling = config.predictionLocked
      ? 2.4
      : Math.max(sim.peakM, comparisonGap2D ? comparisonGap2D.peakM : 0);
    var sy = Math.min((height - (compactGap ? 118 : 152)) / Math.max(2.4, gapHeightCeiling * 1.24), sx);
    function map(x, y) { return { x: left + x * sx, y: baseY - y * sy }; }

    var pit = ctx.createLinearGradient(0, baseY - 4, 0, height);
    pit.addColorStop(0, sc('#111b2c', '#8b95a4'));
    pit.addColorStop(1, sc('#030711', '#5d6878'));
    ctx.fillStyle = pit;
    ctx.fillRect(left, baseY - 1, Math.max(0, map(sim.gapM, 0).x - left), height - baseY + 1);

    var launchDeck = ctx.createLinearGradient(0, baseY, 0, height);
    launchDeck.addColorStop(0, sc('#5b708c', '#cdd5de'));
    launchDeck.addColorStop(1, sc('#1f2e42', '#9fabb9'));
    ctx.fillStyle = launchDeck;
    // The model's run-up is level and ends at the lip, so the deck is level too.
    ctx.fillRect(0, baseY, left + 9, height - baseY);
    ctx.strokeStyle = '#d3e0f0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, baseY);
    ctx.lineTo(left, baseY);
    ctx.stroke();
    ctx.strokeStyle = sc('#f6b83f', '#b45309');
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(left - 8, baseY);
    ctx.lineTo(left + 9, baseY);
    ctx.stroke();
    // Launch direction at the lip: the ramp-angle setting, shown as a short dashed tick.
    var launchRad = clamp(finite(sim.angleDeg, 0), 0, 89) * Math.PI / 180;
    ctx.save();
    ctx.setLineDash([3, 4]);
    ctx.strokeStyle = 'rgba(246,184,63,.85)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(left, baseY);
    ctx.lineTo(left + Math.cos(launchRad) * 30, baseY - Math.sin(launchRad) * 30);
    ctx.stroke();
    ctx.restore();

    var landingX = map(sim.gapM, 0).x;
    var landingEndX = map(sim.gapM + sim.landingZoneM, 0).x;
    var platform = ctx.createLinearGradient(0, baseY, 0, height);
    platform.addColorStop(0, sc('#495d77', '#cdd5de'));
    platform.addColorStop(0.45, sc('#2b3b52', '#b3bdc9'));
    platform.addColorStop(1, sc('#162234', '#98a4b3'));
    ctx.fillStyle = platform;
    ctx.fillRect(landingX, baseY, width - landingX, height - baseY);
    // Concrete deck expansion joints & support pilings beneath the landing platform.
    ctx.save();
    ctx.strokeStyle = sc('rgba(186,214,242,0.14)', 'rgba(71,85,105,0.22)');
    ctx.lineWidth = 1.2;
    for (var pileX = landingX + 24; pileX < width - 12; pileX += 46) {
      ctx.beginPath(); ctx.moveTo(pileX, baseY + 2); ctx.lineTo(pileX, height); ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = 'rgba(94,224,146,.26)';
    ctx.fillRect(landingX, baseY - 10, Math.max(4, landingEndX - landingX), 10);
    ctx.strokeStyle = '#5ee092';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(landingX, baseY);
    ctx.lineTo(landingEndX, baseY);
    ctx.stroke();

    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = '#d8e5f4';
    ctx.lineWidth = 1;
    for (var stripe = landingX + 10; stripe < landingEndX; stripe += 18) {
      ctx.beginPath();
      ctx.moveTo(stripe, baseY - 9);
      ctx.lineTo(stripe + 8, baseY);
      ctx.stroke();
    }
    ctx.restore();

    if (!config.predictionLocked) {
      var apexPoint = trajectoryPointAt(sim.flightPath, sim.peakTime);
      var apex = map(apexPoint.x, apexPoint.y);
      ctx.save();
      ctx.setLineDash([4, 5]);
      ctx.strokeStyle = 'rgba(122,167,255,.52)';
      ctx.beginPath();
      ctx.moveTo(apex.x, apex.y);
      ctx.lineTo(apex.x, baseY);
      ctx.stroke();
      ctx.restore();
      drawGuideLabel(ctx, fillTemplate(width < 520 ? '{height} ft' : __alloT('stem.skatelab.canvas_gap_apex', '{height} ft apex'), { height: sim.peakFt.toFixed(1) }),
        apex.x + 7, apex.y - 5, '#7aa7ff', width);
    }

    if (!config.predictionLocked && sim.airDrag && sim.idealFlightPath && sim.idealFlightPath.length) {
      ctx.save();
      ctx.setLineDash([3, 6]);
      ctx.strokeStyle = 'rgba(246,184,63,.72)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (var idealIndex = 0; idealIndex < sim.idealFlightPath.length; idealIndex++) {
        var idealTrajectoryPoint = map(sim.idealFlightPath[idealIndex].x, sim.idealFlightPath[idealIndex].y);
        if (idealIndex === 0) ctx.moveTo(idealTrajectoryPoint.x, idealTrajectoryPoint.y);
        else ctx.lineTo(idealTrajectoryPoint.x, idealTrajectoryPoint.y);
      }
      ctx.stroke();
      ctx.restore();

      var idealLabelWorld = sim.idealFlightPath[Math.floor(sim.idealFlightPath.length * 0.7)];
      var idealLabelPoint = map(idealLabelWorld.x, idealLabelWorld.y);
      drawGuideLabel(ctx, width < 520 ? __alloT('stem.skatelab.canvas_no_drag', 'no drag') : __alloT('stem.skatelab.canvas_ideal_no_drag', 'ideal no-drag'),
        idealLabelPoint.x + 7, idealLabelPoint.y - 8, '#f6b83f', width);
    }

    if (!config.predictionLocked) {
      ctx.save();
      ctx.setLineDash([5, 6]);
      ctx.strokeStyle = 'rgba(114,220,232,.52)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (var i = 0; i < sim.flightPath.length; i++) {
        var trajectoryPoint = map(sim.flightPath[i].x, sim.flightPath[i].y);
        if (i === 0) ctx.moveTo(trajectoryPoint.x, trajectoryPoint.y);
        else ctx.lineTo(trajectoryPoint.x, trajectoryPoint.y);
      }
      ctx.stroke();
      ctx.restore();
    }

    if (!config.predictionLocked && comparisonGap2D) {
      ctx.save();
      ctx.setLineDash([3, 5]);
      ctx.strokeStyle = 'rgba(196,181,253,.76)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (var previousGapIndex = 0; previousGapIndex < comparisonGap2D.flightPath.length; previousGapIndex++) {
        var previousGapWorld = comparisonGap2D.flightPath[previousGapIndex];
        var previousGapPoint = map(previousGapWorld.x, previousGapWorld.y);
        if (previousGapIndex === 0) ctx.moveTo(previousGapPoint.x, previousGapPoint.y);
        else ctx.lineTo(previousGapPoint.x, previousGapPoint.y);
      }
      ctx.stroke();
      ctx.setLineDash([]);
      var previousGapLanding = map(comparisonGap2D.rangeM, 0);
      ctx.strokeStyle = '#c4b5fd';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(previousGapLanding.x, previousGapLanding.y, 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    var modeledLanding = map(sim.rangeM, 0);
    var contactEnd = map(Math.max(sim.rangeM, finite(sim.contactEndM, sim.rangeM)), 0);
    if (!config.predictionLocked && finite(sim.contactTravelM, 0) > 0.02) {
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = sim.runSuccessful ? 'rgba(94,224,146,.72)' : 'rgba(251,113,133,.76)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(modeledLanding.x, modeledLanding.y - 4);
      ctx.lineTo(contactEnd.x, contactEnd.y - 4);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(contactEnd.x, contactEnd.y - 4, 3.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      if (width > 560) {
        // Under the deck line: above it, the label met the landing rider and the COM cue.
        drawGuideLabel(ctx, fillTemplate(__alloT('stem.skatelab.canvas_contact_travel', 'contact travel {travel} ft'), { travel: (sim.contactTravelM * M2FT).toFixed(1) }),
          clamp((modeledLanding.x + contactEnd.x) * 0.5 - 42, 10, width - 132),
          modeledLanding.y + 24, sim.runSuccessful ? '#5ee092' : '#fb7185', width);
      }
    }
    if (!config.predictionLocked && sim.hasLandingContact) {
      ctx.save();
      ctx.fillStyle = sim.runSuccessful ? '#5ee092' : '#fb7185';
      ctx.beginPath();
      ctx.arc(modeledLanding.x, modeledLanding.y, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (sample.flightTime > 0) {
      ctx.save();
      ctx.strokeStyle = '#4ed7e8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (var done = 0; done <= 30; done++) {
        var doneTime = sample.flightTime * done / 30;
        var doneWorld = trajectoryPointAt(sim.flightPath, doneTime);
        var donePoint = map(doneWorld.x, doneWorld.y);
        if (done === 0) ctx.moveTo(donePoint.x, donePoint.y);
        else ctx.lineTo(donePoint.x, donePoint.y);
      }
      ctx.stroke();
      ctx.restore();
    }

    var p = map(sample.x, sample.y);
    if (config.showTrail) {
      var trailCount = Math.min(SK_TRAIL_BUF.length, width < 520 ? 8 : 14);
      var gapRefSpeed = Math.max(2, sim.launchSpeedMps || 8);
      for (var trail = 0; trail < trailCount; trail++) {
        var pp = Math.max(0, config.progress - trail * 0.016);
        var ghost = sampleGapJump(sim, pp);
        var gp = map(ghost.x, ghost.y);
        var gSpd = Math.sqrt(ghost.vx * ghost.vx + ghost.vy * ghost.vy);
        var gSlot = SK_TRAIL_BUF[trail];
        gSlot.x = gp.x;
        gSlot.y = gp.y - 13;
        gSlot.ke = clamp((gSpd * gSpd) / (gapRefSpeed * gapRefSpeed * 1.15), 0, 1);
        gSlot.fade = 1 - trail / trailCount;
      }
      drawEnergyRibbon(ctx, SK_TRAIL_BUF, trailCount, config.highContrast, config.reducedMotion);
    }

    var supportedShadow = sample.x <= 0.000001 ||
      (sample.x >= sim.gapM && Math.abs(sample.z) <= sim.platformHalfM && sample.y >= 0);
    if (supportedShadow) {
      var groundX = clamp(p.x, 10, width - 20);
      drawAltitudeShadow2D(ctx, groundX, baseY, Math.max(0, sample.y), 0, config.highContrast);
    }
    if (!config.predictionLocked && isLandingContactPhase(sample.phase) && (sim.rollingMu > 0 || sample.vx > 0.4)) {
      drawThermalFrictionSparks(ctx, p.x, baseY - 2, sample.vx || 1, 0, Math.abs(sample.vx || 0), Math.max(0.012, sim.rollingMu || 0.012), sample.time || config.progress * 6, config.highContrast, config.reducedMotion);
    }

    if (!config.predictionLocked && isLandingContactPhase(sample.phase)) {
      ctx.save();
      ctx.strokeStyle = '#5ee092';
      ctx.lineWidth = 3;
      ctx.globalAlpha = 0.72;
      ctx.beginPath();
      ctx.moveTo(p.x - 15, p.y + 5);
      ctx.lineTo(p.x + 15, p.y + 5);
      ctx.stroke();
      if (sample.phase === 'absorbing the landing') {
        ctx.globalAlpha = 0.28 + 0.5 * finite(sample.landingPulse, 0);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.x, p.y + 2, 8 + 10 * finite(sample.landingPulse, 0), 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
    var riderAnchors2D = drawSkater2D(ctx, p.x, p.y, sample.rotation, sim.vehicle.id, 'neutral',
      sample.landingSquat, riderScaleFor(sy, compactGap), 0,
      { airborne: sample.flightTime > 0 && !sample.hasSupport, highContrast: config.highContrast });
    if (sample.flightTime >= sim.airTime - 0.000001) {
      drawOutcomeMarker(ctx, p.x, Math.min(p.y, riderAnchors2D.head.y) - (isLandingContactPhase(sample.phase) ? 24 : 10), sim, width);
    }
    if (!config.predictionLocked) drawComCompressionCue(ctx, riderAnchors2D, sample, sim, width);
    if (config.showVectors) {
      // Velocity and forces start at the rider's centre of mass.
      var gapCom2D = riderAnchors2D.comCurrent;
      drawArrow(ctx, gapCom2D.x, gapCom2D.y, gapCom2D.x + clamp(sample.vx * 4.5, -55, 55), gapCom2D.y - clamp(sample.vy * 4.5, -55, 55), '#4ed7e8', 'v');
      // Weight is always drawn, and every force uses one newton-to-pixel scale.
      var gapForceScale2D = forcePixelsPerNewton(sim, width);
      drawForceArrow(ctx, gapCom2D.x, gapCom2D.y, 0, -sample.weightN, gapForceScale2D, '#fb7185', 'mg');
      if (sample.supportForceN > 0.000001) {
        drawForceArrow(ctx, gapCom2D.x, gapCom2D.y, 0, sample.supportForceN, gapForceScale2D, '#5ee092', 'N');
      }
      if (sample.airForceMagnitudeN > 0.01) {
        drawForceArrow(ctx, riderAnchors2D.head.x, riderAnchors2D.head.y, sample.airForceX, sample.airForceY,
          gapForceScale2D, '#f6b83f', 'F_air');
      }
    }
    if (config.showEnergy && !config.predictionLocked) drawEnergyHud(ctx, sim, sample, width);
    if (!config.predictionLocked && Math.abs(sim.crossDriftM) > 0.02) {
      drawLaneInset2D(ctx, sim, sample, width);
    }

    drawGuideLabel(ctx, fillTemplate(__alloT('stem.skatelab.canvas_gap_width', '{gap} ft gap'), { gap: sim.gapFt.toFixed(0) }),
      left + (landingX - left) * 0.38, baseY + 28, '#d8e5f4', width);
    drawMotionFooter(ctx, sample, width, height,
      sample.flightTime >= sim.airTime - 0.000001
        ? outcomeMarkerStyle(sim).label.toLowerCase()
        : (sample.flightTime > 0 && sim.airDrag
          ? fillTemplate(__alloT('stem.skatelab.canvas_footer_air', 'net air {net} | air-relative loss {loss} J'), {
            net: signedDelta(sample.aerodynamicNetWorkJ, 0, ' J'), loss: Math.round(sample.aerodynamicDissipationJ) })
          : fillTemplate(__alloT('stem.skatelab.canvas_footer_load_drift', 'load {load} g | peak {peak} g | drift {drift} ft'), {
            load: sample.normalG.toFixed(1), peak: getLandingPeakG(sim).toFixed(1), drift: sim.crossDriftFt.toFixed(1) })),
      config.predictionLocked, config.guessSaved, sample.flightTime >= sim.airTime - 0.000001 ? outcomeMarkerStyle(sim) : null);
  }

  // Set only while a halfpipe draws with a what-if ghost: the whole 3D scene shrinks about its base so the ghost's real
  // height stays on the canvas, the way the 2D view's height ceiling does. Everything is still drawn to one scale.
  var scene3DZoom = 1;
  function project3D(point, camera, width, height) {
    var azimuth = camera * Math.PI / 180;
    var cos = Math.cos(azimuth);
    var sin = Math.sin(azimuth);
    var rx = point.x * cos - point.z * sin;
    var rz = point.x * sin + point.z * cos;
    var pitch = 24 * Math.PI / 180;
    var ry = point.y * Math.cos(pitch) - rz * Math.sin(pitch);
    var depth = point.y * Math.sin(pitch) + rz * Math.cos(pitch);
    var perspective = 1 / (1 + clamp(depth * 0.035, -0.28, 0.5));
    var scale = Math.min(width / 12.5, height / 7.2) * perspective * scene3DZoom;
    return {
      x: width * 0.5 + rx * scale,
      y: height * 0.72 - ry * scale,
      depth: depth,
      scale: scale
    };
  }

  function path3D(ctx, points, camera, width, height, stroke, lineWidth, dash) {
    if (!points || points.length < 2) return;
    ctx.save();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth || 1;
    ctx.setLineDash(dash || []);
    ctx.beginPath();
    for (var i = 0; i < points.length; i++) {
      var p = project3D(points[i], camera, width, height);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
    ctx.restore();
  }

  function polygon3D(ctx, points, camera, width, height, fill, stroke) {
    ctx.save();
    ctx.beginPath();
    for (var i = 0; i < points.length; i++) {
      var p = project3D(points[i], camera, width, height);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.restore();
  }

  function mesh3D(ctx, faces, camera, width, height) {
    var sorted = faces.map(function(face) {
      var depth = 0;
      for (var i = 0; i < face.points.length; i++) {
        depth += project3D(face.points[i], camera, width, height).depth;
      }
      return { face: face, depth: depth / face.points.length };
    }).sort(function(a, b) { return b.depth - a.depth; });
    sorted.forEach(function(entry) {
      polygon3D(ctx, entry.face.points, camera, width, height, entry.face.fill, entry.face.stroke || 'rgba(159,178,202,.18)');
    });
  }

  function drawGround3D(ctx, width, height, camera) {
    // The far grid rises above the painted horizon; by day it stays faint (these
    // inks are not in SK_DAY_TONES, so the day wrapper leaves them as they are).
    var axisInk = sc('rgba(114,220,232,.34)', 'rgba(14,116,144,.22)');
    var gridInk = sc('rgba(91,125,160,.25)', 'rgba(100,116,139,.13)');
    for (var x = -7; x <= 7; x++) {
      path3D(
        ctx,
        [{ x: x, y: 0, z: -5 }, { x: x, y: 0, z: 5 }],
        camera,
        width,
        height,
        x === 0 ? axisInk : gridInk,
        x === 0 ? 1.5 : 1
      );
    }
    for (var z = -5; z <= 5; z++) {
      path3D(
        ctx,
        [{ x: -7, y: 0, z: z }, { x: 7, y: 0, z: z }],
        camera,
        width,
        height,
        z === 0 ? axisInk : gridInk,
        z === 0 ? 1.5 : 1
      );
    }
  }

  // Two-link leg in the rider's own side plane: where thigh and shin of equal length meet.
  function riderKnee(foot, hip, outward) {
    var link = 11.2;
    var dx = hip[0] - foot[0];
    var dy = hip[1] - foot[1];
    var half = Math.sqrt(dx * dx + dy * dy) / 2;
    var bend = Math.sqrt(Math.max(0, link * link - half * half)) * 0.62;
    var length = Math.max(0.0001, half * 2);
    var nx = -dy / length;
    var ny = dx / length;
    if (nx * outward < 0) { nx = -nx; ny = -ny; }
    return [(foot[0] + hip[0]) / 2 + nx * bend, (foot[1] + hip[1]) / 2 + ny * bend];
  }

  // The 3D rider as numbers (checked without a canvas): the same size rule and
  // the same pose as the 2D rider, so both views show one figure.
  // pixelsPerMeter is the 3D projection scale where the rider stands.
  // minHeightPx (optional): a floor for a far-away rider on a narrow canvas (the 3D gap view on a phone).
  function riderFigure3D(pixelsPerMeter, compact, vehicleId, bodyPositionId, squat, airborne, pushing, minHeightPx) {
    var unitPx = Math.max(riderScaleFor(pixelsPerMeter, compact), finite(minHeightPx, 0) / RIDER_DESIGN_HEIGHT);
    var pose = riderPose(bodyPositionId, squat, airborne, pushing);
    var bmx = vehicleId === 'bmx';
    var footY = bmx ? -9 : -7.4;
    var hipY = footY - pose.legReach;
    var shoulderY = hipY - pose.torso;
    return {
      unitPx: unitPx,
      heightPx: unitPx * RIDER_DESIGN_HEIGHT,
      pose: pose,
      bmx: bmx,
      footY: footY,
      hipY: hipY,
      shoulderY: shoulderY,
      headY: shoulderY - 6.2,
      // What the figure is drawn with (the same parts as the 2D rider).
      parts: bmx
        ? ['wheels', 'frame', 'legs', 'torso', 'arms', 'head', 'helmet']
        : ['wheels', 'deck', 'tail', 'nose', 'legs', 'torso', 'arms', 'head', 'helmet']
    };
  }

  // opts: { airborne, pushing, highContrast, alongUnits }. alongUnits shifts the
  // figure along the board (rider units), used by the ready pose only.
  // Returns screen anchors: board contact point, standing and current centre of mass, head.
  function drawSkater3D(ctx, width, height, camera, point, rotationDeg, vehicleId, bodyPositionId, compression, orientationPlane, spinDeg, opts) {
    opts = opts || {};
    var rad = finite(rotationDeg, 0) * Math.PI / 180;
    var followsSidePlane = orientationPlane === 'side';
    var boardAxis = followsSidePlane
      ? { x: Math.cos(rad), y: -Math.sin(rad), z: 0 }
      : { x: Math.cos(rad), y: 0, z: Math.sin(rad) };
    var bodyUp = followsSidePlane
      ? { x: Math.sin(rad), y: Math.cos(rad), z: 0 }
      : { x: 0, y: 1, z: 0 };
    // Spin about the body's long axis: rotate the board axis around bodyUp.
    var spinRad = finite(spinDeg, 0) * Math.PI / 180;
    if (spinRad !== 0) {
      var spinCos = Math.cos(spinRad);
      var spinSin = Math.sin(spinRad);
      var upCrossBoard = {
        x: bodyUp.y * boardAxis.z - bodyUp.z * boardAxis.y,
        y: bodyUp.z * boardAxis.x - bodyUp.x * boardAxis.z,
        z: bodyUp.x * boardAxis.y - bodyUp.y * boardAxis.x
      };
      boardAxis = {
        x: boardAxis.x * spinCos + upCrossBoard.x * spinSin,
        y: boardAxis.y * spinCos + upCrossBoard.y * spinSin,
        z: boardAxis.z * spinCos + upCrossBoard.z * spinSin
      };
    }
    // Across the board (toward the camera side before any spin).
    var sideAxis = {
      x: boardAxis.y * bodyUp.z - boardAxis.z * bodyUp.y,
      y: boardAxis.z * bodyUp.x - boardAxis.x * bodyUp.z,
      z: boardAxis.x * bodyUp.y - boardAxis.y * bodyUp.x
    };

    var contact = project3D(point, camera, width, height);
    var fig = riderFigure3D(contact.scale, width < 520, vehicleId, bodyPositionId, compression, !!opts.airborne, !!opts.pushing, opts.minHeightPx);
    var U = fig.unitPx;
    var metersPerUnit = U / Math.max(0.0001, contact.scale);
    var shift = finite(opts.alongUnits, 0);
    var pose = fig.pose;
    var tones = riderTones(!!opts.highContrast);
    // The screen box the figure covers, so arrow names can be kept off the body.
    var bodyBox = { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity };

    // Rider units (x along the board, y down, side across the board) to the screen.
    function at(unitX, unitY, unitSide) {
      var a = (unitX + shift) * metersPerUnit;
      var b = -unitY * metersPerUnit;
      var c = finite(unitSide, 0) * metersPerUnit;
      var p = project3D({
        x: point.x + boardAxis.x * a + bodyUp.x * b + sideAxis.x * c,
        y: point.y + boardAxis.y * a + bodyUp.y * b + sideAxis.y * c,
        z: point.z + boardAxis.z * a + bodyUp.z * b + sideAxis.z * c
      }, camera, width, height);
      if (p.x < bodyBox.left) bodyBox.left = p.x;
      if (p.x > bodyBox.right) bodyBox.right = p.x;
      if (p.y < bodyBox.top) bodyBox.top = p.y;
      if (p.y > bodyBox.bottom) bodyBox.bottom = p.y;
      return p;
    }
    function trace(points) {
      ctx.beginPath();
      for (var i = 0; i < points.length; i++) {
        var p = at(points[i][0], points[i][1], points[i][2]);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
    }
    function line(points, widthUnits, color) {
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(1.6, widthUnits * U);
      trace(points);
      ctx.stroke();
    }
    function limb(points, widthUnits, color) {
      line(points, widthUnits + 2.2, tones.under);
      line(points, widthUnits, color);
    }
    function disc(unitX, unitY, unitSide, radiusUnits, color) {
      var p = at(unitX, unitY, unitSide);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(1.4, radiusUnits * U), 0, Math.PI * 2);
      ctx.fill();
    }
    // A wheel standing in the rider's side plane, so it turns into an ellipse with the camera.
    function wheelRing(unitX, unitY, radiusUnits, widthUnits, color) {
      var ringPoints = [];
      for (var step = 0; step <= 18; step++) {
        var turn = step / 18 * Math.PI * 2;
        ringPoints.push([unitX + Math.cos(turn) * radiusUnits, unitY + Math.sin(turn) * radiusUnits, 0]);
      }
      line(ringPoints, widthUnits, color);
    }

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    var headAt;
    if (fig.bmx) {
      var rearAxle = [-14, -8.5];
      var frontAxle = [14, -8.5];
      var crank = [-1.5, -8];
      var seat = [-6, -20];
      var headTube = [9, -21];
      var bar = [10.5, -27];
      wheelRing(rearAxle[0], rearAxle[1], 8, 3.6, tones.under);
      wheelRing(frontAxle[0], frontAxle[1], 8, 3.6, tones.under);
      wheelRing(rearAxle[0], rearAxle[1], 8, 1.7, tones.wheel);
      wheelRing(frontAxle[0], frontAxle[1], 8, 1.7, tones.wheel);
      limb([rearAxle, crank, seat, rearAxle], 1.9, tones.deck);
      limb([seat, headTube, crank], 1.9, tones.deck);
      limb([headTube, frontAxle], 1.9, tones.deck);
      limb([[bar[0], bar[1], -3.4], [bar[0], bar[1], 3.4]], 1.7, tones.ink);
      limb([headTube, bar], 1.7, tones.ink);
      var bikeHip = [-4, fig.footY - pose.legReach * 0.86 - 4];
      var bikeShoulder = [bikeHip[0] + 6.5, bikeHip[1] - pose.torso * 0.94];
      var pedalBack = [crank[0] - 3.4, crank[1] + 0.6, -2.4];
      var pedalFront = [crank[0] + 3.4, crank[1] - 0.6, 2.4];
      limb([pedalBack, riderKnee(pedalBack, bikeHip, 1), bikeHip], 3, tones.ink);
      limb([pedalFront, riderKnee(pedalFront, bikeHip, 1), bikeHip], 3, tones.ink);
      limb([bikeHip, bikeShoulder], 5.4, tones.ink);
      limb([bikeShoulder, [(bikeShoulder[0] + bar[0]) / 2 + 1, (bikeShoulder[1] + bar[1]) / 2 + 3.5], bar], 2.6, tones.ink);
      if (opts.airborne && bodyPositionId === 'open') limb([bikeShoulder, [bikeShoulder[0] - 9, bikeShoulder[1] - 9, -3]], 2.6, tones.ink);
      headAt = [bikeShoulder[0] + 2.4, bikeShoulder[1] - 6];
    } else {
      // Skateboard: four wheels, a deck with real width, and the white nose tip.
      disc(-9.5, -2.7, -3.2, 2.5, tones.wheel);
      disc(9.5, -2.7, -3.2, 2.5, tones.wheel);
      ctx.fillStyle = tones.deck;
      ctx.strokeStyle = tones.under;
      ctx.lineWidth = Math.max(1.4, 1.5 * U);
      trace([[-15, -6.2, -3.6], [15, -6.2, -3.6], [15, -6.2, 3.6], [-15, -6.2, 3.6], [-15, -6.2, -3.6]]);
      ctx.fill();
      ctx.stroke();
      limb([[-15, -6.2], [-17.6, -8.6]], 2.6, tones.deck);
      line([[15, -6.2], [17.6, -8.6]], 2.6 + 2.2, tones.noseUnder);
      line([[15, -6.2], [17.6, -8.6]], 2.6, tones.nose);
      disc(-9.5, -2.7, 3.2, 2.7, tones.wheel);
      disc(9.5, -2.7, 3.2, 2.7, tones.wheel);
      var hipL = [-2.2, fig.hipY];
      var hipR = [2.2, fig.hipY];
      var footL = pose.pushing ? [-13.5, -0.8, 3.4] : [-pose.stance, fig.footY];
      var footR = [pose.stance, fig.footY];
      limb([footL, riderKnee(footL, hipL, -1), hipL], 3.6, tones.ink);
      limb([footR, riderKnee(footR, hipR, 1), hipR], 3.6, tones.ink);
      limb([[0, fig.hipY], [0, fig.shoulderY]], 6, tones.ink);
      var armY = fig.shoulderY + 1.5;
      limb([[-2.6, armY], [-pose.handX * 0.6, armY + pose.handY * 0.45 + 2.4, -1.2], [-pose.handX, armY + pose.handY, -2.4]], 3, tones.ink);
      limb([[2.6, armY], [pose.handX * 0.6, armY + pose.handY * 0.45 + 2.4, 1.2], [pose.handX, armY + pose.handY, 2.4]], 3, tones.ink);
      headAt = [0, fig.headY];
    }
    // Head and helmet stay round whatever the camera or the spin does.
    var headScreen = at(headAt[0], headAt[1], 0);
    var crownScreen = at(headAt[0], headAt[1] - 6, 0);
    var upAngle = Math.atan2(crownScreen.y - headScreen.y, crownScreen.x - headScreen.x);
    ctx.fillStyle = tones.under;
    ctx.beginPath();
    ctx.arc(headScreen.x, headScreen.y, Math.max(2, 5.5 * U), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = tones.ink;
    ctx.beginPath();
    ctx.arc(headScreen.x, headScreen.y, Math.max(1.8, 4.7 * U), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = tones.helmet;
    ctx.beginPath();
    ctx.arc(headScreen.x + Math.cos(upAngle) * 0.7 * U, headScreen.y + Math.sin(upAngle) * 0.7 * U, Math.max(2, 5.3 * U), upAngle - Math.PI / 2, upAngle + Math.PI / 2);
    ctx.fill();
    ctx.restore();
    var headPad = Math.max(2, 5.5 * U);
    var anchors = {
      board: at(0, 0, 0),
      comReference: at(0, fig.footY - 24, 0),
      comCurrent: at(0, fig.hipY - 3, 0),
      head: at(headAt[0], headAt[1] - 6, 0),
      heightPx: fig.heightPx
    };
    anchors.box = {
      left: Math.min(bodyBox.left, headScreen.x - headPad), right: Math.max(bodyBox.right, headScreen.x + headPad),
      top: Math.min(bodyBox.top, headScreen.y - headPad), bottom: Math.max(bodyBox.bottom, headScreen.y + headPad)
    };
    return anchors;
  }

  function drawShadow3D(ctx, width, height, camera, point, lift, highContrast) {
    var shadow = project3D(point, camera, width, height);
    var alt = Math.max(0, finite(lift, 0));
    var scale = clamp(1 / (1 + alt * 0.4), 0.36, 1);
    var rx = 14.5 * scale + 2;
    var ry = 5.2 * scale + 1.1;
    var alpha = clamp(0.42 * scale, 0.09, 0.42);
    ctx.save();
    if (!highContrast && typeof ctx.createRadialGradient === 'function') {
      var sh3 = ctx.createRadialGradient(shadow.x, shadow.y + 3, 1, shadow.x, shadow.y + 3, rx);
      sh3.addColorStop(0, 'rgba(2,7,18,' + (alpha * 1.1).toFixed(3) + ')');
      sh3.addColorStop(0.65, 'rgba(2,7,18,' + (alpha * 0.55).toFixed(3) + ')');
      sh3.addColorStop(1, 'rgba(2,7,18,0)');
      ctx.fillStyle = sh3;
    } else {
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#020712';
    }
    ctx.beginPath();
    if (typeof ctx.ellipse === 'function') {
      ctx.ellipse(shadow.x, shadow.y + 3, rx, ry, 0, 0, Math.PI * 2);
    } else {
      ctx.arc(shadow.x, shadow.y + 3, rx * 0.65, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.restore();
  }

  // After a reveal only: a locked prediction keeps the normal view, so the framing can not hint at the height.
  function halfpipe3DGhostZoom(sim, config, width, height) {
    if (config.predictionLocked || !config.ghostSim || config.ghostSim.mode !== 'halfpipe') return 1;
    var points = [];
    (config.ghostSim.passPeaks || []).forEach(function(peak) { points.push(passPeakPoint(peak, config.ghostSim.rampDepthM)); });
    if (sim.hasAir) points.push({ x: sim.trickSide * 4, y: sim.rampDepthM + sim.hAir });
    if (config.compareSim && config.compareSim.mode === 'halfpipe' && config.compareSim.hasAir) points.push({ x: config.compareSim.trickSide * 4, y: config.compareSim.rampDepthM + config.compareSim.hAir });
    var base = height * 0.72, top = width < 520 ? 48 : 72, zoom = 1;
    points.forEach(function(point) {
      var y = project3D({ x: point.x, y: point.y, z: 0 }, config.camera, width, height).y;
      if (y < top) zoom = Math.min(zoom, (base - top) / (base - y));
    });
    return zoom;
  }
  function drawHalfpipe3D(ctx, width, height, sim, sample, config) {
    drawBackdrop(ctx, width, height, __alloT('stem.skatelab.canvas_halfpipe_3d_title', 'HALFPIPE | 3D ORBIT'),
      __alloT('stem.skatelab.canvas_halfpipe_3d_subtitle', 'Board pitch follows terrain through supported motion, flight, and contact'), config);
    drawGround3D(ctx, width, height, config.camera);
    var comparisonHalf3D = config.compareSim && config.compareSim.mode === 'halfpipe'
      ? config.compareSim
      : null;

    var faces = [];
    var xSteps = 24;
    var zSteps = 5;
    for (var xi = 0; xi < xSteps; xi++) {
      var x0 = -4 + 8 * xi / xSteps;
      var x1 = -4 + 8 * (xi + 1) / xSteps;
      var y0 = halfpipeY(x0, sim.rampDepthM);
      var y1 = halfpipeY(x1, sim.rampDepthM);
      for (var zi = 0; zi < zSteps; zi++) {
        var z0 = -1.8 + 3.6 * zi / zSteps;
        var z1 = -1.8 + 3.6 * (zi + 1) / zSteps;
        faces.push({
          points: [
            { x: x0, y: y0, z: z0 },
            { x: x1, y: y1, z: z0 },
            { x: x1, y: y1, z: z1 },
            { x: x0, y: y0, z: z1 }
          ],
          fill: (xi + zi) % 2 === 0 ? 'rgba(61,79,103,.88)' : 'rgba(46,63,84,.90)'
        });
      }
    }
    mesh3D(ctx, faces, config.camera, width, height);

    var front = [];
    var back = [];
    for (var i = 0; i <= 48; i++) {
      var x = -4 + 8 * i / 48;
      var y = halfpipeY(x, sim.rampDepthM);
      front.push({ x: x, y: y, z: -1.8 });
      back.push({ x: x, y: y, z: 1.8 });
    }
    path3D(ctx, front, config.camera, width, height, '#b8c7d9', 3);
    path3D(ctx, back, config.camera, width, height, '#7388a3', 2);
    path3D(ctx, [{ x: -4, y: sim.rampDepthM, z: -1.95 }, { x: -4, y: sim.rampDepthM, z: 1.95 }], config.camera, width, height, '#f6b83f', 3);
    path3D(ctx, [{ x: 4, y: sim.rampDepthM, z: -1.95 }, { x: 4, y: sim.rampDepthM, z: 1.95 }], config.camera, width, height, '#f6b83f', 3);

    if (!config.predictionLocked) {
      var peakLoadMarker = project3D({ x: sim.peakLoadX, y: sim.peakLoadY + 0.06, z: -1.88 }, config.camera, width, height);
      ctx.save();
      ctx.strokeStyle = '#fb7185';
      ctx.fillStyle = '#fb7185';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(peakLoadMarker.x, peakLoadMarker.y - 2);
      ctx.lineTo(peakLoadMarker.x, peakLoadMarker.y - 15);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(peakLoadMarker.x, peakLoadMarker.y, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      // As in 2D, a narrow canvas keeps the dot; the number is in the timeline header below.
      if (width >= 520) {
        drawGuideLabel(ctx, fillTemplate(__alloT('stem.skatelab.canvas_peak_load', 'peak {load} g'), { load: sim.peakNormalG.toFixed(1) }),
          clamp(peakLoadMarker.x + 7, 10, width - 98), peakLoadMarker.y - 19, '#fb7185', width);
      }
    }

    // The rider rides on the surface, so only the flight is drawn as a path:
    // the trick air's full height (dashed) and the part flown so far (solid).
    if (!config.predictionLocked && sim.hasAir) {
      path3D(ctx, [
        { x: sim.trickSide * 4, y: sim.rampDepthM, z: 0 },
        { x: sim.trickSide * 4, y: sim.rampDepthM + sim.hAir, z: 0 }
      ], config.camera, width, height, 'rgba(114,220,232,.56)', 2, [6, 6]);
    }
    if (!config.predictionLocked && comparisonHalf3D && comparisonHalf3D.hasAir) {
      var previousApex3D = project3D({
        x: comparisonHalf3D.trickSide * 4,
        y: comparisonHalf3D.rampDepthM + comparisonHalf3D.hAir,
        z: 0
      }, config.camera, width, height);
      ctx.save();
      ctx.strokeStyle = '#c4b5fd';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(previousApex3D.x, previousApex3D.y, 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    if (!config.predictionLocked && config.ghostSim && config.ghostSim.mode === 'halfpipe') {
      drawGhostPeaks3D(ctx, config.ghostSim, config.camera, width, height, config.ghostTag);
    }
    if (sample.airborne) {
      path3D(ctx, [
        { x: sample.x, y: sim.rampDepthM, z: 0 },
        { x: sample.x, y: sample.y, z: 0 }
      ], config.camera, width, height, '#4ed7e8', 3);
    }

    if (config.showTrail) {
      var trailCount = Math.min(SK_TRAIL_BUF.length, width < 520 ? 8 : 14);
      var trailStep = Math.min(0.018, 0.35 / Math.max(0.35, sim.motionDuration));
      for (var trail = 0; trail < trailCount; trail++) {
        var ghostProgress = Math.max(0, config.progress - trail * trailStep);
        var ghostSample = sampleHalfpipe(sim, ghostProgress);
        var ghostProjection = project3D(ghostSample, config.camera, width, height);
        var keShare3D = ghostSample.energy && ghostSample.energy.total > 0.001
          ? clamp(ghostSample.energy.kinetic / ghostSample.energy.total, 0, 1)
          : clamp(1 - ghostSample.y / Math.max(0.5, sim.rampDepthM), 0, 1);
        var hSlot = SK_TRAIL_BUF[trail];
        hSlot.x = ghostProjection.x;
        hSlot.y = ghostProjection.y - 8;
        hSlot.ke = keShare3D;
        hSlot.fade = 1 - trail / trailCount;
      }
      drawEnergyRibbon(ctx, SK_TRAIL_BUF, trailCount, config.highContrast, config.reducedMotion);
    }

    var surfacePoint = {
      x: sample.x,
      y: Math.abs(sample.x) >= 3.98 ? sim.rampDepthM : halfpipeY(sample.x, sim.rampDepthM),
      z: 0
    };
    drawShadow3D(ctx, width, height, config.camera, surfacePoint, Math.max(0, sample.y - surfacePoint.y), config.highContrast);
    var readyPose3D = halfpipeReadyPose(sim, sample, config);
    var riderAnchors3D = readyPose3D
      ? drawSkater3D(ctx, width, height, config.camera, { x: readyPose3D.x, y: readyPose3D.y, z: 0 }, readyPose3D.rotation, sim.vehicle.id, sim.bodyPosition.id,
        readyPose3D.squat, 'side', 0, { highContrast: config.highContrast, alongUnits: readyPose3D.alongUnits })
      : drawSkater3D(ctx, width, height, config.camera, sample, sample.rotation, sim.vehicle.id, sim.bodyPosition.id, sample.loadSquat, 'side', sample.spinDeg,
        { airborne: !!sample.airborne, highContrast: config.highContrast });
    var center = riderAnchors3D.board;
    if (!sample.airborne && sim.rollingMu > 0) {
      var speed3D = Math.sqrt(sample.vx * sample.vx + sample.vy * sample.vy);
      var aheadProj = project3D({ x: sample.x + sample.vx * 0.08, y: sample.y + sample.vy * 0.08, z: 0 }, config.camera, width, height);
      drawThermalFrictionSparks(ctx, center.x, center.y + 3, aheadProj.x - center.x, aheadProj.y - center.y, speed3D, sim.rollingMu, sample.time || config.progress * 6, config.highContrast, config.reducedMotion);
    }
    if (halfpipeOutcomeVisible(sim, sample)) {
      drawOutcomeMarker(ctx, center.x, Math.min(center.y, riderAnchors3D.head.y) - 10, sim, width);
    }
    if (config.showVectors) {
      var halfpipeCom3D = riderAnchors3D.comCurrent;
      drawArrow(ctx, halfpipeCom3D.x, halfpipeCom3D.y, halfpipeCom3D.x + clamp(sample.vx * 4, -50, 50), halfpipeCom3D.y - clamp(sample.vy * 4, -50, 50), '#4ed7e8', 'v');
      // Project the normal and friction directions so the 3D arrows keep the
      // same newton-to-pixel scale as the 2D view.
      var forceOrigin = project3D({ x: sample.x, y: sample.y + 0.12, z: 0 }, config.camera, width, height);
      var normalTip = project3D({ x: sample.x + sample.nx * 0.3, y: sample.y + 0.12 + sample.ny * 0.3, z: 0 }, config.camera, width, height);
      var frictionSign = sample.frictionX * sample.tx + sample.frictionY * sample.ty < 0 ? -1 : 1;
      var frictionTip = project3D({ x: sample.x + frictionSign * sample.tx * 0.3, y: sample.y + 0.12 + frictionSign * sample.ty * 0.3, z: 0 }, config.camera, width, height);
      var screenUnit = function(tip) {
        var dx = tip.x - forceOrigin.x;
        var dy = forceOrigin.y - tip.y;
        var length = Math.max(0.000001, Math.sqrt(dx * dx + dy * dy));
        return { x: dx / length, y: dy / length };
      };
      drawHalfpipeForces(ctx, sample, halfpipeCom3D.x, halfpipeCom3D.y, forcePixelsPerNewton(sim, width), {
        normal: screenUnit(normalTip),
        friction: screenUnit(frictionTip)
      });
    }
    if (config.showEnergy && !config.predictionLocked) drawEnergyHud(ctx, sim, sample, width);
    drawMotionFooter(ctx, sample, width, height,
      halfpipeOutcomeVisible(sim, sample)
        ? outcomeMarkerStyle(sim).label.toLowerCase()
        : fillTemplate(__alloT('stem.skatelab.canvas_camera_body', 'camera {camera} deg | {body} body'), { camera: Math.round(config.camera), body: bodyPositionLabel(sim.bodyPosition.id) }),
      config.predictionLocked, config.guessSaved, halfpipeOutcomeVisible(sim, sample) ? outcomeMarkerStyle(sim) : null);
  }

  function drawGap3D(ctx, width, height, sim, sample, config) {
    drawBackdrop(ctx, width, height, __alloT('stem.skatelab.canvas_gap_3d_title', 'GAP JUMP | 3D ORBIT'),
      __alloT('stem.skatelab.canvas_gap_3d_subtitle', 'Depth, drift, terrain contact, and support-load response'), config);
    drawGround3D(ctx, width, height, config.camera);
    var comparisonGap3D = config.compareSim && config.compareSim.mode === 'gap'
      ? config.compareSim
      : null;
    var span = config.predictionLocked
      ? Math.max(sim.gapM + sim.landingZoneM, 5)
      : Math.max(
        sim.rangeM,
        sim.rangeIdealM,
        finite(sim.contactEndM, finite(sim.rolloutEndM, sim.rangeM)),
        sim.gapM + sim.landingZoneM,
        comparisonGap3D ? comparisonGap3D.rangeM : 0,
        comparisonGap3D ? finite(comparisonGap3D.contactEndM, finite(comparisonGap3D.rolloutEndM, comparisonGap3D.rangeM)) : 0,
        comparisonGap3D ? comparisonGap3D.gapM + comparisonGap3D.landingZoneM : 0,
        5
      );
    var k = 8 / span;
    var lipX = -4;
    // The run-up (x < 0 in the model) rides the drawn launch platform, from its
    // back edge up to the lip, so the rider is in the scene from the first frame.
    var approachM3D = Math.max(0.001, finite(sim.speedMps, 0) * finite(sim.approachTime, 0));
    function gapPoint3D(state) {
      if (state.x < 0) {
        var back = 1 - clamp(1 + state.x / approachM3D, 0, 1);
        return { x: lipX - 1.85 * back, y: 0.5 - 0.4625 * back, z: state.z };
      }
      return { x: lipX + state.x * k, y: 0.5 + state.y, z: state.z };
    }
    var landingX = lipX + sim.gapM * k;
    var landingEnd = lipX + (sim.gapM + sim.landingZoneM) * k;
    var laneHalf = sim.landingLaneHalfM;

    polygon3D(ctx, [
      { x: -6, y: 0, z: -2.2 }, { x: lipX, y: 0.5, z: -2.2 },
      { x: lipX, y: 0.5, z: 2.2 }, { x: -6, y: 0, z: 2.2 }
    ], config.camera, width, height, 'rgba(52,68,90,.94)', '#9fb2ca');
    polygon3D(ctx, [
      { x: landingX, y: 0.5, z: -2.2 }, { x: 6, y: 0.5, z: -2.2 },
      { x: 6, y: 0.5, z: 2.2 }, { x: landingX, y: 0.5, z: 2.2 }
    ], config.camera, width, height, 'rgba(52,68,90,.96)', '#9fb2ca');
    polygon3D(ctx, [
      { x: landingX, y: 0.525, z: -laneHalf }, { x: landingEnd, y: 0.525, z: -laneHalf },
      { x: landingEnd, y: 0.525, z: laneHalf }, { x: landingX, y: 0.525, z: laneHalf }
    ], config.camera, width, height, 'rgba(94,224,146,.28)', '#5ee092');

    path3D(ctx, [{ x: landingX, y: 0.54, z: -laneHalf }, { x: 6, y: 0.54, z: -laneHalf }], config.camera, width, height, 'rgba(216,229,244,.66)', 1.5);
    path3D(ctx, [{ x: landingX, y: 0.54, z: laneHalf }, { x: 6, y: 0.54, z: laneHalf }], config.camera, width, height, 'rgba(216,229,244,.66)', 1.5);

    if (!config.predictionLocked && finite(sim.contactTravelM, 0) > 0.02) {
      path3D(ctx, [
        { x: lipX + sim.rangeM * k, y: 0.545, z: sim.crossDriftM },
        {
          x: lipX + finite(sim.contactEndM, sim.rangeM) * k,
          y: 0.545,
          z: finite(sim.contactEndZ, sim.crossDriftM)
        }
      ], config.camera, width, height, sim.runSuccessful ? 'rgba(94,224,146,.76)' : 'rgba(251,113,133,.76)', 2, [4, 4]);
    }

    if (!config.predictionLocked && sim.airDrag && sim.idealFlightPath && sim.idealFlightPath.length) {
      var idealTrajectory = [];
      for (var idealIndex = 0; idealIndex < sim.idealFlightPath.length; idealIndex++) {
        var idealPoint = sim.idealFlightPath[idealIndex];
        idealTrajectory.push({ x: lipX + idealPoint.x * k, y: 0.5 + idealPoint.y, z: 0 });
      }
      path3D(ctx, idealTrajectory, config.camera, width, height, 'rgba(246,184,63,.72)', 1.5, [3, 6]);
    }

    if (!config.predictionLocked && comparisonGap3D) {
      var previousGapTrajectory3D = [];
      for (var previousGap3DIndex = 0; previousGap3DIndex < comparisonGap3D.flightPath.length; previousGap3DIndex++) {
        var previousGap3DPoint = comparisonGap3D.flightPath[previousGap3DIndex];
        previousGapTrajectory3D.push({
          x: lipX + previousGap3DPoint.x * k,
          y: 0.5 + previousGap3DPoint.y,
          z: previousGap3DPoint.z
        });
      }
      path3D(ctx, previousGapTrajectory3D, config.camera, width, height, '#c4b5fd', 2, [3, 5]);
    }

    var trajectory = [];
    var completedTrajectory = [];
    for (var i = 0; i < sim.flightPath.length; i++) {
      var flightPoint = sim.flightPath[i];
      var worldPoint = { x: lipX + flightPoint.x * k, y: 0.5 + flightPoint.y, z: flightPoint.z };
      trajectory.push(worldPoint);
      if (flightPoint.t <= sample.flightTime) completedTrajectory.push(worldPoint);
    }
    if (!config.predictionLocked) {
      path3D(ctx, trajectory, config.camera, width, height, 'rgba(114,220,232,.56)', 2, [6, 6]);
      path3D(ctx, completedTrajectory, config.camera, width, height, '#4ed7e8', 3);
    }

    if (config.showTrail) {
      var trailCount = width < 520 ? 5 : 9;
      var gapRef3D = Math.max(2, sim.launchSpeedMps || 8);
      for (var trail = 0; trail < trailCount; trail++) {
        var ghostProgress = Math.max(0, config.progress - trail * 0.016);
        var ghostSample = sampleGapJump(sim, ghostProgress);
        var ghostPoint = gapPoint3D(ghostSample);
        var ghostProjection = project3D(ghostPoint, config.camera, width, height);
        var gSpd3 = Math.sqrt(ghostSample.vx * ghostSample.vx + ghostSample.vy * ghostSample.vy);
        var gSlot3 = SK_TRAIL_BUF[trail];
        gSlot3.x = ghostProjection.x;
        gSlot3.y = ghostProjection.y - 7;
        gSlot3.ke = clamp((gSpd3 * gSpd3) / (gapRef3D * gapRef3D * 1.15), 0, 1);
        gSlot3.fade = 1 - trail / trailCount;
      }
      drawEnergyRibbon(ctx, SK_TRAIL_BUF, trailCount, config.highContrast, config.reducedMotion);
    }

    var skaterPoint = gapPoint3D(sample);
    var supportedShadow = sample.x <= 0.000001 ||
      (sample.x >= sim.gapM && Math.abs(sample.z) <= sim.platformHalfM && sample.y >= 0);
    if (supportedShadow) {
      drawShadow3D(ctx, width, height, config.camera,
        { x: skaterPoint.x, y: (sample.x < 0 ? skaterPoint.y : 0.5) + 0.02, z: skaterPoint.z }, Math.max(0, sample.y), config.highContrast);
    }
    if (!config.predictionLocked && isLandingContactPhase(sample.phase)) {
      var supportProjection = project3D({
        x: skaterPoint.x,
        y: 0.54,
        z: skaterPoint.z
      }, config.camera, width, height);
      ctx.save();
      ctx.strokeStyle = '#5ee092';
      ctx.lineWidth = 3;
      ctx.globalAlpha = 0.72;
      ctx.beginPath();
      ctx.moveTo(supportProjection.x - 15, supportProjection.y + 4);
      ctx.lineTo(supportProjection.x + 15, supportProjection.y + 4);
      ctx.stroke();
      if (sample.phase === 'absorbing the landing') {
        ctx.globalAlpha = 0.28 + 0.5 * finite(sample.landingPulse, 0);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(supportProjection.x, supportProjection.y + 1,
          8 + 10 * finite(sample.landingPulse, 0), 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
    var gapRiderAnchors3D = drawSkater3D(ctx, width, height, config.camera, skaterPoint, sample.rotation, sim.vehicle.id, 'neutral', sample.landingSquat, 'side', 0,
      { airborne: sample.flightTime > 0 && !sample.hasSupport, highContrast: config.highContrast, minHeightPx: width < 520 ? GAP3D_PHONE_RIDER_PX : 0 });
    var center = gapRiderAnchors3D.board;
    if (sample.flightTime >= sim.airTime - 0.000001) {
      drawOutcomeMarker(ctx, center.x, Math.min(center.y, gapRiderAnchors3D.head.y) - (isLandingContactPhase(sample.phase) ? 24 : 10), sim, width);
    }
    if (!config.predictionLocked) drawComCompressionCue(ctx, gapRiderAnchors3D, sample, sim, width);
    if (config.showVectors) {
      var gapCom3D = gapRiderAnchors3D.comCurrent;
      // Arrows are drawn without names first; the names are then placed off the rider's body (and off each other).
      var gapArrowNames3D = [];
      var gapNameArrow3D = function(label, color, x, y, tipX, tipY) {
        if (Math.abs(tipX - x) + Math.abs(tipY - y) > 0.0001) gapArrowNames3D.push({ text: label, color: color, tipX: tipX, tipY: tipY, fromX: x, fromY: y });
      };
      var gapVx3D = clamp(sample.vx * 4, -52, 52);
      var gapVy3D = clamp(sample.vy * 4, -52, 52);
      drawArrow(ctx, gapCom3D.x, gapCom3D.y, gapCom3D.x + gapVx3D, gapCom3D.y - gapVy3D, '#4ed7e8', null);
      gapNameArrow3D('v', '#4ed7e8', gapCom3D.x, gapCom3D.y, gapCom3D.x + gapVx3D, gapCom3D.y - gapVy3D);
      // Weight always shows; all forces share one newton-to-pixel scale.
      var gapForceScale3D = forcePixelsPerNewton(sim, width);
      drawForceArrow(ctx, gapCom3D.x, gapCom3D.y, 0, -sample.weightN, gapForceScale3D, '#fb7185', null);
      gapNameArrow3D('mg', '#fb7185', gapCom3D.x, gapCom3D.y, gapCom3D.x, gapCom3D.y + sample.weightN * gapForceScale3D);
      if (sample.supportForceN > 0.000001) {
        drawForceArrow(ctx, gapCom3D.x, gapCom3D.y, 0, sample.supportForceN, gapForceScale3D, '#5ee092', null);
        gapNameArrow3D('N', '#5ee092', gapCom3D.x, gapCom3D.y, gapCom3D.x, gapCom3D.y - sample.supportForceN * gapForceScale3D);
      }
      if (sample.airForceMagnitudeN > 0.01) {
        // Direction comes from projecting the world force direction; length
        // comes from the magnitude in newtons.
        var displayForceX = sample.airForceX * k;
        var displayForceY = sample.airForceY;
        var displayForceZ = sample.airForceZ;
        var displayForceMagnitude = Math.max(0.001, Math.sqrt(
          displayForceX * displayForceX +
          displayForceY * displayForceY +
          displayForceZ * displayForceZ
        ));
        var airForceStart3D = { x: skaterPoint.x, y: skaterPoint.y + 0.34, z: skaterPoint.z };
        var airForceStartProjection = project3D(airForceStart3D, config.camera, width, height);
        // Drawn from the rider's head, as in the 2D view (the direction still comes from the projection).
        var airForceOrigin3D = gapRiderAnchors3D.head;
        var airForceEndProjection = project3D({
          x: airForceStart3D.x + displayForceX / displayForceMagnitude * 0.5,
          y: airForceStart3D.y + displayForceY / displayForceMagnitude * 0.5,
          z: airForceStart3D.z + displayForceZ / displayForceMagnitude * 0.5
        }, config.camera, width, height);
        var screenDx = airForceEndProjection.x - airForceStartProjection.x;
        var screenDy = airForceStartProjection.y - airForceEndProjection.y;
        var screenLength = Math.max(0.000001, Math.sqrt(screenDx * screenDx + screenDy * screenDy));
        drawForceArrow(
          ctx,
          airForceOrigin3D.x,
          airForceOrigin3D.y,
          screenDx / screenLength * sample.airForceMagnitudeN,
          screenDy / screenLength * sample.airForceMagnitudeN,
          gapForceScale3D,
          '#f6b83f',
          null
        );
        gapNameArrow3D('F_air', '#f6b83f', airForceOrigin3D.x, airForceOrigin3D.y,
          airForceOrigin3D.x + screenDx / screenLength * sample.airForceMagnitudeN * gapForceScale3D,
          airForceOrigin3D.y - screenDy / screenLength * sample.airForceMagnitudeN * gapForceScale3D);
      }
      ctx.save();
      ctx.font = '700 12px ui-sans-serif, system-ui';
      gapArrowNames3D.forEach(function(name) { name.w = ctx.measureText ? ctx.measureText(name.text).width : name.text.length * 7; });
      ctx.restore();
      var gapNameSpots3D = arrowNameSpots(gapArrowNames3D, gapRiderAnchors3D.box, width, height);
      ctx.save();
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      gapArrowNames3D.forEach(function(name, nameIndex) {
        var spot = gapNameSpots3D[nameIndex];
        if (spot.moved) {
          // A thin leader from the arrow tip to its moved name.
          ctx.save();
          ctx.strokeStyle = name.color;
          ctx.globalAlpha = 0.85;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(name.tipX, name.tipY);
          ctx.lineTo(clamp(name.tipX, spot.x, spot.x + name.w), clamp(name.tipY, spot.y - 10, spot.y + 2));
          ctx.stroke();
          ctx.restore();
        }
        arrowLabel(ctx, name.text, spot.x, spot.y, name.color);
      });
      ctx.restore();
    }
    if (config.showEnergy && !config.predictionLocked) drawEnergyHud(ctx, sim, sample, width);

    if (!config.predictionLocked && sim.airDrag) {
      var idealLandingMarker = project3D({ x: lipX + sim.rangeIdealM * k, y: 0.54, z: 0 }, config.camera, width, height);
      ctx.save();
      ctx.strokeStyle = '#f6b83f';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(idealLandingMarker.x, idealLandingMarker.y, 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (!config.predictionLocked && comparisonGap3D) {
      var previousLandingMarker3D = project3D({
        x: lipX + comparisonGap3D.rangeM * k,
        y: 0.54,
        z: comparisonGap3D.crossDriftM
      }, config.camera, width, height);
      ctx.save();
      ctx.strokeStyle = '#c4b5fd';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(previousLandingMarker3D.x, previousLandingMarker3D.y, 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    var landingMarker = project3D({ x: lipX + sim.rangeM * k, y: 0.54, z: sim.crossDriftM }, config.camera, width, height);
    var laneText = fillTemplate(sim.withinLane
      ? __alloT('stem.skatelab.canvas_lane', 'lane {drift} ft')
      : __alloT('stem.skatelab.canvas_off_lane', 'off lane {drift} ft'), { drift: Math.abs(sim.crossDriftFt).toFixed(1) });
    var gapLanded3D = sample.flightTime >= sim.airTime - 0.000001;
    // Once the rider is down on the marker, a narrow canvas writes the lane in the footer instead.
    var laneInFooter3D = width < 520 && gapLanded3D;
    if (!config.predictionLocked && sim.hasLandingContact) {
      ctx.save();
      ctx.fillStyle = sim.runSuccessful ? '#5ee092' : '#fb7185';
      ctx.beginPath();
      ctx.arc(landingMarker.x, landingMarker.y, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      // Below the marker: the rider lands on it and the COM cue sits to its left.
      if (!laneInFooter3D) drawGuideLabel(ctx, laneText, landingMarker.x - 30, landingMarker.y + 26, sim.withinLane ? '#5ee092' : '#fb7185', width);
    }
    drawMotionFooter(ctx, sample, width, height,
      sample.flightTime >= sim.airTime - 0.000001
        ? outcomeMarkerStyle(sim).label.toLowerCase()
        : (sample.flightTime > 0 && sim.airDrag
          ? fillTemplate(__alloT('stem.skatelab.canvas_footer_air', 'net air {net} | air-relative loss {loss} J'), {
            net: signedDelta(sample.aerodynamicNetWorkJ, 0, ' J'), loss: Math.round(sample.aerodynamicDissipationJ) })
          : fillTemplate(__alloT('stem.skatelab.canvas_footer_load_ideal', 'load {load} g | peak {peak} g | ideal air'), {
            load: sample.normalG.toFixed(1), peak: getLandingPeakG(sim).toFixed(1) })),
      config.predictionLocked, config.guessSaved, gapLanded3D
        ? _safeMerge(outcomeMarkerStyle(sim), laneInFooter3D && sim.hasLandingContact ? { extra: laneText } : null)
        : null);
  }

  function niceTickStep(span, targetTicks) {
    var raw = Math.max(0.000001, span / Math.max(1, targetTicks));
    var power = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10));
    var steps = [1, 2, 5, 10];
    for (var index = 0; index < steps.length; index++) {
      if (steps[index] * power >= raw) return steps[index] * power;
    }
    return 10 * power;
  }

  function flatWorldSpan(sim, config) {
    var span = config.predictionLocked
      ? 6
      : Math.max(3, sim.stopDistanceM, config.compareSim && config.compareSim.mode === 'flat' ? config.compareSim.stopDistanceM : 0);
    return span * 1.08;
  }

  function drawFlatForces(ctx, sim, sample, originX, originY, pixelsPerNewton, forwardScreen) {
    var forward = forwardScreen || { x: 1, y: 0 };
    drawForceArrow(ctx, originX, originY, 0, -sample.weightN, pixelsPerNewton, '#fb7185', 'mg');
    drawForceArrow(ctx, originX + 6, originY, 0, sample.normalForceN, pixelsPerNewton, '#5ee092', 'N');
    if (sample.pushForceN > 0) {
      drawForceArrow(ctx, originX, originY - 10, forward.x * sample.pushForceN, forward.y * sample.pushForceN,
        pixelsPerNewton, '#4ed7e8', 'F_push');
    }
    if (sample.frictionForceN > 0) {
      drawForceArrow(ctx, originX, originY + 8, -forward.x * sample.frictionForceN, -forward.y * sample.frictionForceN,
        pixelsPerNewton, '#f6b83f', 'f');
    }
  }

  function drawFlat2D(ctx, width, height, sim, sample, config) {
    drawBackdrop(ctx, width, height,
      __alloT('stem.skatelab.canvas_flat_title', 'FLAT GROUND | SIDE ELEVATION'),
      __alloT('stem.skatelab.canvas_flat_subtitle', 'One push, then coasting: rolling friction is the force that stops you'), config);
    var compact = width < 520;
    var comparisonFlat = config.compareSim && config.compareSim.mode === 'flat' ? config.compareSim : null;
    var left = compact ? 30 : 48;
    var right = width - (compact ? 22 : 40);
    var baseY = height - (compact ? 58 : 74);
    var span = flatWorldSpan(sim, config);
    var sx = (right - left) / span;
    function mapX(x) { return left + x * sx; }

    ctx.save();
    ctx.fillStyle = sc('#28384d', '#c5ccd5');
    ctx.fillRect(0, baseY, width, height - baseY);
    ctx.strokeStyle = '#a9bad0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, baseY);
    ctx.lineTo(width, baseY);
    ctx.stroke();
    var tickStep = niceTickStep(span, compact ? 4 : 8);
    ctx.font = '600 12px ui-monospace, monospace';
    ctx.fillStyle = '#a9bad0';
    ctx.strokeStyle = 'rgba(216,229,244,.5)';
    ctx.lineWidth = 1;
    for (var tick = 0; tick <= span + 0.000001; tick += tickStep) {
      var tickX = mapX(tick);
      ctx.beginPath();
      ctx.moveTo(tickX, baseY);
      ctx.lineTo(tickX, baseY + 7);
      ctx.stroke();
      ctx.fillText(rounded(tick, tickStep < 1 ? 1 : 0) + ' m', tickX - 8, baseY + 20);
    }
    ctx.restore();

    if (!config.predictionLocked && sim.pushDistanceM > 0) {
      ctx.save();
      ctx.fillStyle = 'rgba(78,215,232,.18)';
      ctx.fillRect(mapX(0), baseY - 6, Math.max(2, sim.pushDistanceM * sx), 6);
      ctx.restore();
    }

    if (!config.predictionLocked && comparisonFlat) {
      var previousStopX = mapX(comparisonFlat.stopDistanceM);
      ctx.save();
      ctx.strokeStyle = '#c4b5fd';
      ctx.lineWidth = 2;
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      ctx.moveTo(previousStopX, baseY - 30);
      ctx.lineTo(previousStopX, baseY);
      ctx.stroke();
      ctx.restore();
    }

    if (!config.predictionLocked) {
      var stopX = mapX(sim.stopDistanceM);
      ctx.save();
      ctx.strokeStyle = 'rgba(94,224,146,.8)';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(stopX, baseY - 44);
      ctx.lineTo(stopX, baseY);
      ctx.stroke();
      ctx.restore();
      drawGuideLabel(ctx, fillTemplate(__alloT('stem.skatelab.canvas_flat_stop', 'stops at {distance} m'), {
        distance: rounded(sim.stopDistanceM, 1)
      }), stopX - 60, baseY - 50, '#5ee092', width);
    }

    // Newton's first law reference: with no friction the rider would keep
    // the push speed forever.
    if (!config.predictionLocked && config.showTrail && sample.phase !== 'pushing off' && sim.moves) {
      var ghostX = Math.min(mapX(sample.frictionlessX), right - 6);
      ctx.save();
      ctx.globalAlpha = 0.55;
      ctx.strokeStyle = '#c4b5fd';
      ctx.setLineDash([3, 4]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ghostX, baseY - 18, 7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      // Named once the reference has pulled clear of the rider.
      if (!compact && ghostX - mapX(sample.x) > 70) {
        drawGuideLabel(ctx, __alloT('stem.skatelab.canvas_flat_no_friction', 'no friction'),
          ghostX - 34, baseY - 32, '#c4b5fd', width);
      }
    }

    var riderX = mapX(sample.x);
    if (config.showTrail && sample.x > 0.05) {
      var flatTrailCount = Math.min(SK_TRAIL_BUF.length, compact ? 8 : 14);
      var flatTopSpeed = Math.max(1, sim.topSpeedMps || 4);
      for (var ft = 0; ft < flatTrailCount; ft++) {
        var fpp = Math.max(0, config.progress - ft * 0.018);
        var fGhost = sampleFlat(sim, fpp);
        var fSlot = SK_TRAIL_BUF[ft];
        fSlot.x = mapX(fGhost.x);
        fSlot.y = baseY - 18;
        fSlot.ke = clamp((fGhost.vx * fGhost.vx) / (flatTopSpeed * flatTopSpeed), 0, 1);
        fSlot.fade = 1 - ft / flatTrailCount;
      }
      drawEnergyRibbon(ctx, SK_TRAIL_BUF, flatTrailCount, config.highContrast, config.reducedMotion);
    }
    // Heated track-contact thermal ribbon along concrete surface showing rolling friction heat
    if (!config.highContrast && sim.rollingMu > 0 && sample.x > 0.05 && sample.phase !== 'not moving') {
      var heatSpanStart = mapX(Math.max(0, sample.x - Math.min(sample.x, 3.2)));
      ctx.save();
      var heatGrad = ctx.createLinearGradient(heatSpanStart, baseY, riderX, baseY);
      var heatAlpha = clamp((sim.rollingMu / 0.025) * 0.62, 0.16, 0.65);
      heatGrad.addColorStop(0, 'rgba(239,68,68,0)');
      heatGrad.addColorStop(0.65, 'rgba(251,146,60,' + (heatAlpha * 0.72).toFixed(3) + ')');
      heatGrad.addColorStop(1, 'rgba(254,240,138,' + heatAlpha.toFixed(3) + ')');
      ctx.strokeStyle = heatGrad;
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(heatSpanStart, baseY - 0.5);
      ctx.lineTo(riderX, baseY - 0.5);
      ctx.stroke();
      ctx.restore();
    }
    drawAltitudeShadow2D(ctx, riderX, baseY - 2, 0, 0, config.highContrast);
    if (sim.rollingMu > 0 && sample.vx > 0.3) {
      drawThermalFrictionSparks(ctx, riderX, baseY - 3, 1, 0, sample.vx, sim.rollingMu, sample.time || config.progress * 6, config.highContrast, config.reducedMotion);
    }
    var flatRider = drawSkater2D(ctx, riderX, baseY - 1, 0, sim.vehicle.id, 'neutral', sample.pushing ? 0.45 : 0.15,
      riderScaleFor(sx, compact), 0, { pushing: !!sample.pushing, highContrast: config.highContrast });
    if (sample.phase === 'stopped' || sample.phase === 'not moving') {
      drawOutcomeMarker(ctx, riderX, flatRider.head.y - 10, sim, width);
    }
    if (config.showVectors) {
      drawArrow(ctx, riderX, flatRider.head.y - 4, riderX + clamp(sample.vx * 12, 0, 60), flatRider.head.y - 4, '#4ed7e8', 'v', config.highContrast);
      drawFlatForces(ctx, sim, sample, flatRider.comCurrent.x, flatRider.comCurrent.y, forcePixelsPerNewton(sim, width));
      // Newton's third law partner: the foot pushes the ground backward.
      if (sample.pushForceN > 0) {
        drawForceArrow(ctx, riderX - 6, baseY + 2, -sample.pushForceN, 0, forcePixelsPerNewton(sim, width),
          '#c4b5fd', __alloT('stem.skatelab.canvas_flat_on_ground', 'on ground'));
      }
    }
    if (config.showEnergy && !config.predictionLocked) drawEnergyHud(ctx, sim, sample, width);
    drawMotionFooter(ctx, sample, width, height,
      sample.phase === 'coasting'
        ? fillTemplate(__alloT('stem.skatelab.canvas_flat_check', 'KE lost {lost} J | μmgd {friction} J'), {
          lost: Math.round(sample.coastKineticLostJ),
          friction: Math.round(sample.coastFrictionWorkSoFarJ)
        })
        : surfaceLabel(sim.surface.id) + ' · μ = ' + rounded(sim.rollingMu, 3),
      config.predictionLocked, config.guessSaved, sample.phase === 'stopped' || sample.phase === 'not moving' ? outcomeMarkerStyle(sim) : null);
  }

  function drawFlat3D(ctx, width, height, sim, sample, config) {
    drawBackdrop(ctx, width, height,
      __alloT('stem.skatelab.canvas_flat_title_3d', 'FLAT GROUND | 3D ORBIT'),
      __alloT('stem.skatelab.canvas_flat_subtitle', 'One push, then coasting: rolling friction is the force that stops you'), config);
    drawGround3D(ctx, width, height, config.camera);
    var comparisonFlat3D = config.compareSim && config.compareSim.mode === 'flat' ? config.compareSim : null;
    var span = flatWorldSpan(sim, config);
    var k = 12 / span;
    var startX = -6;
    polygon3D(ctx, [
      { x: startX, y: 0.01, z: -0.9 }, { x: 6, y: 0.01, z: -0.9 },
      { x: 6, y: 0.01, z: 0.9 }, { x: startX, y: 0.01, z: 0.9 }
    ], config.camera, width, height, 'rgba(52,68,90,.9)', '#9fb2ca');
    path3D(ctx, [{ x: startX, y: 0.02, z: -0.9 }, { x: startX, y: 0.02, z: 0.9 }], config.camera, width, height, '#4ed7e8', 2);
    if (!config.predictionLocked) {
      var stopWorldX = startX + sim.stopDistanceM * k;
      path3D(ctx, [{ x: stopWorldX, y: 0.02, z: -0.9 }, { x: stopWorldX, y: 0.02, z: 0.9 }], config.camera, width, height, '#5ee092', 2, [5, 5]);
      var stopLabel = project3D({ x: stopWorldX, y: 0.02, z: -0.9 }, config.camera, width, height);
      drawGuideLabel(ctx, fillTemplate(__alloT('stem.skatelab.canvas_flat_stop', 'stops at {distance} m'), {
        distance: rounded(sim.stopDistanceM, 1)
      }), stopLabel.x - 40, stopLabel.y + 18, '#5ee092', width);
    }
    if (!config.predictionLocked && comparisonFlat3D) {
      var previousStopWorldX = startX + comparisonFlat3D.stopDistanceM * k;
      path3D(ctx, [{ x: previousStopWorldX, y: 0.03, z: -0.9 }, { x: previousStopWorldX, y: 0.03, z: 0.9 }], config.camera, width, height, '#c4b5fd', 2, [3, 4]);
    }
    var riderPoint = { x: startX + sample.x * k, y: 0.02, z: 0 };
    drawShadow3D(ctx, width, height, config.camera, riderPoint, 0, config.highContrast);
    var anchors = drawSkater3D(ctx, width, height, config.camera, riderPoint, 0, sim.vehicle.id, 'neutral', sample.pushing ? 0.45 : 0.15, 'side', 0,
      { pushing: !!sample.pushing, highContrast: config.highContrast });
    var center = anchors.board;
    if (sim.rollingMu > 0 && sample.vx > 0.3) {
      var aheadFlat3D = project3D({ x: riderPoint.x + 0.4, y: riderPoint.y, z: 0 }, config.camera, width, height);
      drawThermalFrictionSparks(ctx, center.x, center.y + 3, aheadFlat3D.x - center.x, aheadFlat3D.y - center.y, sample.vx, sim.rollingMu, sample.time || config.progress * 6, config.highContrast, config.reducedMotion);
    }
    if (sample.phase === 'stopped' || sample.phase === 'not moving') {
      drawOutcomeMarker(ctx, center.x, anchors.head.y - 10, sim, width);
    }
    if (config.showVectors) {
      var forwardTip = project3D({ x: riderPoint.x + 0.5, y: riderPoint.y, z: 0 }, config.camera, width, height);
      var forwardDx = forwardTip.x - center.x;
      var forwardDy = center.y - forwardTip.y;
      var forwardLength = Math.max(0.000001, Math.sqrt(forwardDx * forwardDx + forwardDy * forwardDy));
      var forwardScreen = { x: forwardDx / forwardLength, y: forwardDy / forwardLength };
      drawArrow(ctx, center.x, anchors.head.y - 4, center.x + forwardScreen.x * clamp(sample.vx * 12, 0, 60),
        anchors.head.y - 4 - forwardScreen.y * clamp(sample.vx * 12, 0, 60), '#4ed7e8', 'v', config.highContrast);
      drawFlatForces(ctx, sim, sample, anchors.comCurrent.x, anchors.comCurrent.y, forcePixelsPerNewton(sim, width), forwardScreen);
    }
    if (config.showEnergy && !config.predictionLocked) drawEnergyHud(ctx, sim, sample, width);
    drawMotionFooter(ctx, sample, width, height,
      fillTemplate(__alloT('stem.skatelab.canvas_camera_surface', 'camera {camera} deg | {surface} · μ = {mu}'), { camera: Math.round(config.camera), surface: surfaceLabel(sim.surface.id), mu: rounded(sim.rollingMu, 3) }),
      config.predictionLocked, config.guessSaved, sample.phase === 'stopped' || sample.phase === 'not moving' ? outcomeMarkerStyle(sim) : null);
  }

  function drawScene(canvas, sim, progress, config) {
    var frame = canvasFrame(canvas);
    if (!frame) return;
    config = config || {};
    var isHC = false;
    var isRM = false;
    try {
      if (canvas && typeof canvas.closest === 'function') {
        isHC = !!canvas.closest('.theme-contrast');
        isRM = !!canvas.closest('.reduce-motion');
      }
      if (!isRM && typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
        isRM = !!window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      }
    } catch (e) {}
    config.highContrast = isHC;
    config.reducedMotion = isRM;
    progress = config.predictionLocked
      ? 0
      : clamp(finite(progress, 0), 0, 1);
    config.progress = progress;
    var sample = sim.mode === 'halfpipe'
      ? sampleHalfpipe(sim, progress)
      : (sim.mode === 'flat' ? sampleFlat(sim, progress) : sampleGapJump(sim, progress));
    // Day scene: the light theme only, never in high contrast. The inks are mapped by a wrapper kept on the canvas.
    var drawCtx = frame.ctx;
    var wantDay = config.look === 'day' && !isHC;
    if (wantDay) {
      var held = canvas.__skDayCtx;
      if (!held || held.ctx !== frame.ctx) {
        held = { ctx: frame.ctx, proxy: dayContext(frame.ctx) };
        try { canvas.__skDayCtx = held; } catch (err) {}
      }
      if (held.proxy) drawCtx = held.proxy; else wantDay = false;
    }
    config.day = wantDay;
    SK_DAY = wantDay;
    try {
      if (config.view === '3d') {
        if (sim.mode === 'halfpipe') {
          scene3DZoom = 1;
          scene3DZoom = halfpipe3DGhostZoom(sim, config, frame.width, frame.height);
          try { drawHalfpipe3D(drawCtx, frame.width, frame.height, sim, sample, config); } finally { scene3DZoom = 1; }
        }
        else if (sim.mode === 'flat') drawFlat3D(drawCtx, frame.width, frame.height, sim, sample, config);
        else drawGap3D(drawCtx, frame.width, frame.height, sim, sample, config);
      } else {
        if (sim.mode === 'halfpipe') drawHalfpipe2D(drawCtx, frame.width, frame.height, sim, sample, config);
        else if (sim.mode === 'flat') drawFlat2D(drawCtx, frame.width, frame.height, sim, sample, config);
        else drawGap2D(drawCtx, frame.width, frame.height, sim, sample, config);
      }
    } finally { SK_DAY = false; }
    try { canvas.__skStartMarker = config.startMarker || null; } catch (err) {}
  }

  // Stage and control labels by explanation level. The Simple level (grades 6-8)
  // gets plain words under new keys; Standard and Advanced keep the physics terms.
  function stageLabel(id, level) {
    var simple = level === 'simple';
    switch (id) {
      case 'trace_halfpipe': return simple
        ? __alloT('stem.skatelab.trace_halfpipe_label_simple', 'Ramp push on the rider (g)')
        : __alloT('stem.skatelab.trace_halfpipe_label', 'Transition normal load (g)');
      case 'trace_gap': return simple
        ? __alloT('stem.skatelab.trace_gap_label_simple', 'Ground push on the rider (g)')
        : __alloT('stem.skatelab.trace_gap_label', 'Support load (g)');
      case 'phase_evidence': return simple
        ? __alloT('stem.skatelab.phase_evidence_simple', 'What to look for: ')
        : __alloT('stem.skatelab.phase_evidence', 'Phase evidence: ');
      case 'insight_locked': return simple
        ? __alloT('stem.skatelab.insight_locked_simple', 'Run the model to see what happens at each step.')
        : __alloT('stem.skatelab.insight_locked', 'Run the model to unlock phase-by-phase evidence.');
      case 'spin_rate': return simple
        ? __alloT('stem.skatelab.control_spin_rate_simple', 'Spin speed at takeoff')
        : __alloT('stem.skatelab.control_spin_rate', 'Takeoff angular speed');
      case 'camera': return simple
        ? __alloT('stem.skatelab.control_camera_simple', 'Camera angle')
        : __alloT('stem.skatelab.control_camera', 'Camera azimuth');
      case 'telemetry_load': return simple
        ? __alloT('stem.skatelab.telemetry_load_simple', 'ramp push {load} g')
        : __alloT('stem.skatelab.telemetry_load', '{load} g load');
      default: return '';
    }
  }

  // ---------- Stage B text (every string has a stem.skatelab.* key) ----------

  function logColumnLabel(id) {
    switch (id) {
      case 'mass': return __alloT('stem.skatelab.col_mass', 'Total mass');
      case 'gravity': return __alloT('stem.skatelab.col_gravity', 'Gravity g');
      case 'dropHeight': return __alloT('stem.skatelab.col_drop_height', 'Drop height h');
      case 'pumps': return __alloT('stem.skatelab.col_pumps', 'Pumps');
      case 'mu': return __alloT('stem.skatelab.col_mu', 'Friction coefficient μ');
      case 'startPE': return __alloT('stem.skatelab.col_start_pe', 'Starting PE');
      case 'bottomSpeed': return __alloT('stem.skatelab.col_bottom_speed', 'Speed at the bottom v');
      case 'bottomSpeedSq': return __alloT('stem.skatelab.col_bottom_speed_sq', 'v² at the bottom');
      case 'bottomKE': return __alloT('stem.skatelab.col_bottom_ke', 'KE at the bottom');
      case 'firstPassHeat': return __alloT('stem.skatelab.col_first_pass_heat', 'Heat after one pass');
      case 'airHeight': return __alloT('stem.skatelab.col_air_height', 'Air above the lip');
      case 'riderWork': return __alloT('stem.skatelab.col_rider_work', 'Work by rider');
      case 'heat': return __alloT('stem.skatelab.col_heat', 'Total heat');
      case 'transitionLoad': return __alloT('stem.skatelab.col_transition_load', 'Peak ramp load');
      case 'inertia': return __alloT('stem.skatelab.col_inertia', 'Rotational inertia I');
      case 'inverseInertia': return __alloT('stem.skatelab.col_inverse_inertia', '1 ÷ I');
      case 'airSpin': return __alloT('stem.skatelab.col_air_spin', 'Spin rate ω in the air');
      case 'angMomentum': return __alloT('stem.skatelab.col_ang_momentum', 'Angular momentum L');
      case 'pushForce': return __alloT('stem.skatelab.col_push_force', 'Push force');
      case 'friction': return __alloT('stem.skatelab.col_friction', 'Friction force');
      case 'netForce': return __alloT('stem.skatelab.col_net_force', 'Net force during push');
      case 'pushAccel': return __alloT('stem.skatelab.col_push_accel', 'Acceleration during push');
      case 'topSpeed': return __alloT('stem.skatelab.col_top_speed', 'Top speed v');
      case 'topSpeedSq': return __alloT('stem.skatelab.col_top_speed_sq', 'v² at top speed');
      case 'topKE': return __alloT('stem.skatelab.col_top_ke', 'KE at top speed');
      case 'stopDistance': return __alloT('stem.skatelab.col_stop_distance', 'Stopping distance');
      case 'launchSpeed': return __alloT('stem.skatelab.col_launch_speed', 'Launch speed v');
      case 'launchSpeedSq': return __alloT('stem.skatelab.col_launch_speed_sq', 'v² at launch');
      case 'launchKE': return __alloT('stem.skatelab.col_launch_ke', 'KE at launch');
      case 'angle': return __alloT('stem.skatelab.col_angle', 'Launch angle');
      case 'dragOn': return __alloT('stem.skatelab.col_drag_on', 'Air drag (1 = on)');
      case 'range': return __alloT('stem.skatelab.col_range', 'Range');
      case 'peakHeight': return __alloT('stem.skatelab.col_peak_height', 'Peak height');
      case 'flightTime': return __alloT('stem.skatelab.col_flight_time', 'Flight time');
      case 'absorption': return __alloT('stem.skatelab.col_absorption', 'Landing absorption d');
      case 'landingLoad': return __alloT('stem.skatelab.col_landing_load', 'Peak landing load');
      case 'airLoss': return __alloT('stem.skatelab.col_air_loss', 'Heat from air drag');
      default: return String(id || '');
    }
  }

  function logColumn(id) {
    for (var index = 0; index < LOG_COLUMNS.length; index++) {
      if (LOG_COLUMNS[index].id === id) return LOG_COLUMNS[index];
    }
    return null;
  }

  function logColumnTitle(id) {
    var column = logColumn(id);
    return logColumnLabel(id) + (column && column.unit ? ' (' + column.unit + ')' : '');
  }

  function forceName(id) {
    switch (id) {
      case 'weight': return __alloT('stem.skatelab.force_weight', 'Weight (gravity), mg');
      case 'normal': return __alloT('stem.skatelab.force_normal', 'Normal force from the surface, N');
      case 'support': return __alloT('stem.skatelab.force_support', 'Support force from the deck, N');
      case 'push': return __alloT('stem.skatelab.force_push', 'Push from the ground, F_push');
      case 'friction': return __alloT('stem.skatelab.force_friction', 'Rolling friction, f');
      case 'staticFriction': return __alloT('stem.skatelab.force_static_friction', 'Static friction holding the rider still, f');
      case 'air': return __alloT('stem.skatelab.force_air', 'Air force (drag and wind), F_air');
      default: return String(id || '');
    }
  }

  function forceSymbol(id) {
    if (id === 'weight') return 'mg';
    if (id === 'normal' || id === 'support') return 'N';
    if (id === 'push') return 'F_push';
    if (id === 'air') return 'F_air';
    return 'f';
  }

  // Direction of a side-view vector in words (x right, y up).
  function directionText(x, y) {
    var magnitude = Math.sqrt(x * x + y * y);
    if (magnitude < 0.000001) return __alloT('stem.skatelab.dir_none', 'no direction (zero)');
    if (Math.abs(x) <= 0.02 * magnitude) {
      return y < 0 ? __alloT('stem.skatelab.dir_down', 'straight down') : __alloT('stem.skatelab.dir_up', 'straight up');
    }
    if (Math.abs(y) <= 0.02 * magnitude) {
      return x > 0 ? __alloT('stem.skatelab.dir_right', 'to the right') : __alloT('stem.skatelab.dir_left', 'to the left');
    }
    var angle = Math.round(Math.atan2(Math.abs(y), Math.abs(x)) * 180 / Math.PI);
    var template = y > 0
      ? (x > 0 ? __alloT('stem.skatelab.dir_up_right', '{angle}° above horizontal, to the right') : __alloT('stem.skatelab.dir_up_left', '{angle}° above horizontal, to the left'))
      : (x > 0 ? __alloT('stem.skatelab.dir_down_right', '{angle}° below horizontal, to the right') : __alloT('stem.skatelab.dir_down_left', '{angle}° below horizontal, to the left'));
    return fillTemplate(template, { angle: angle });
  }

  function surfaceName(id) {
    if (id === 'wax') return __alloT('stem.skatelab.surface_name_wax', 'waxed');
    if (id === 'rough') return __alloT('stem.skatelab.surface_name_rough', 'rough');
    return __alloT('stem.skatelab.surface_name_concrete', 'concrete');
  }

  function bodyName(id) {
    if (id === 'open') return __alloT('stem.skatelab.body_name_open', 'open');
    if (id === 'tuck') return __alloT('stem.skatelab.body_name_tuck', 'tucked');
    return __alloT('stem.skatelab.body_name_neutral', 'neutral');
  }

  function predictionMasses(sim) {
    var light = Math.min(finite(sim && sim.riderMassKg, RIDER_KG), 90);
    return { light: Math.round(light), heavy: Math.round(light + 20) };
  }

  function predictionQuestion(promptId, sim) {
    var masses = predictionMasses(sim);
    switch (promptId) {
      case 'hp_run':
        var runPumps = Math.round(finite(sim && sim.pumps, 0));
        return fillTemplate(runPumps === 0
          ? __alloT('stem.skatelab.predict_q_hp_run_none', 'Watch this run. The rider starts {drop} m up and does not pump. After the drop, the highest point the rider reaches will be…')
          : (runPumps === 1
            ? __alloT('stem.skatelab.predict_q_hp_run_one', 'Watch this run. The rider starts {drop} m up and pumps 1 time. After the drop, the highest point the rider reaches will be…')
            : __alloT('stem.skatelab.predict_q_hp_run_many', 'Watch this run. The rider starts {drop} m up and pumps {pumps} times. After the drop, the highest point the rider reaches will be…')), {
          drop: rounded(sim && sim.dropHeightM, 1),
          pumps: runPumps
        });
      case 'hp_mass': return fillTemplate(__alloT('stem.skatelab.predict_q_hp_mass', 'Compare a {light} kg rider with a {heavy} kg rider on this same drop. The heavier rider’s highest point will be…'), masses);
      case 'hp_moon': return __alloT('stem.skatelab.predict_q_hp_moon', 'Same drop and pumps, but on the Moon (g = 1.62 m/s²) instead of Earth. The highest point on the Moon will be…');
      case 'hp_friction': return fillTemplate(__alloT('stem.skatelab.predict_q_hp_friction', 'With no pumps on this {surface} surface (μ = {mu}), the rider rolls up the far wall to…'), {
        surface: surfaceName(sim && sim.surface && sim.surface.id),
        mu: rounded(sim && sim.rollingMu, 3)
      });
      case 'hp_spin': return __alloT('stem.skatelab.predict_q_hp_spin', 'Tucking makes a spin faster. Compared with an open body, the tucked rider’s highest point will be…');
      case 'gap_weight': return __alloT('stem.skatelab.predict_q_gap_weight', 'At the very top of the jump, which forces act on the rider?');
      case 'gap_45': return __alloT('stem.skatelab.predict_q_gap_45', 'With air drag on, the launch angle that gives the longest jump at this speed is…');
      case 'gap_safe': return fillTemplate(__alloT('stem.skatelab.predict_q_gap_safe', 'With {absorption} m of landing absorption, this jump will…'), {
        absorption: rounded(sim && sim.landingCompressionM, 2)
      });
      case 'gap_mass': return fillTemplate(__alloT('stem.skatelab.predict_q_gap_mass', 'Compare a {light} kg rider with a {heavy} kg rider at the same speed and angle. The heavier rider jumps…'), masses);
      case 'flat_stop': return fillTemplate(__alloT('stem.skatelab.predict_q_flat_stop', 'After the push ends on this {surface} surface, the rider will…'), {
        surface: surfaceName(sim && sim.surface && sim.surface.id)
      });
      case 'flat_mass': return fillTemplate(__alloT('stem.skatelab.predict_q_flat_mass', 'Same push and surface, but a {heavy} kg rider instead of a {light} kg rider. The heavier rider’s stopping distance will be…'), masses);
      case 'flat_double':
        var push = finite(sim && sim.pushForceN, 200);
        var base = push <= 200 ? push : push / 2;
        return fillTemplate(__alloT('stem.skatelab.predict_q_flat_double', 'Compare a {push} N push with a {double} N push (twice as hard). The stopping distance with the bigger push will be…'), {
          push: Math.round(base),
          double: Math.round(base * 2)
        });
      default: return '';
    }
  }

  function predictionOptionLabel(promptId, option) {
    switch (promptId + ':' + option) {
      case 'hp_run:higher': return __alloT('stem.skatelab.predict_o_hp_run_higher', 'Higher than the start');
      case 'hp_run:same': return __alloT('stem.skatelab.predict_o_hp_run_same', 'The same as the start');
      case 'hp_run:lower': return __alloT('stem.skatelab.predict_o_hp_run_lower', 'Lower than the start');
      case 'hp_mass:higher': return __alloT('stem.skatelab.predict_o_hp_mass_higher', 'Higher');
      case 'hp_mass:same': return __alloT('stem.skatelab.predict_o_hp_mass_same', 'About the same');
      case 'hp_mass:lower': return __alloT('stem.skatelab.predict_o_hp_mass_lower', 'Lower');
      case 'hp_moon:higher': return __alloT('stem.skatelab.predict_o_hp_moon_higher', 'Higher than on Earth');
      case 'hp_moon:same': return __alloT('stem.skatelab.predict_o_hp_moon_same', 'The same as on Earth');
      case 'hp_moon:lower': return __alloT('stem.skatelab.predict_o_hp_moon_lower', 'Lower than on Earth');
      case 'hp_friction:same': return __alloT('stem.skatelab.predict_o_hp_friction_same', 'Exactly the starting height');
      case 'hp_friction:lower': return __alloT('stem.skatelab.predict_o_hp_friction_lower', 'A little lower than the start');
      case 'hp_friction:higher': return __alloT('stem.skatelab.predict_o_hp_friction_higher', 'Higher than the start');
      case 'hp_spin:lower': return __alloT('stem.skatelab.predict_o_hp_spin_lower', 'Lower: the faster spin uses up energy');
      case 'hp_spin:same': return __alloT('stem.skatelab.predict_o_hp_spin_same', 'The same');
      case 'hp_spin:higher': return __alloT('stem.skatelab.predict_o_hp_spin_higher', 'Higher');
      case 'gap_weight:none': return __alloT('stem.skatelab.predict_o_gap_weight_none', 'None: the rider is weightless at the top');
      case 'gap_weight:weight': return __alloT('stem.skatelab.predict_o_gap_weight_weight', 'Weight (plus a small air force if drag is on)');
      case 'gap_weight:upward': return __alloT('stem.skatelab.predict_o_gap_weight_upward', 'Weight and an upward force that keeps the rider going');
      case 'gap_45:exact': return __alloT('stem.skatelab.predict_o_gap_45_exact', 'Exactly 45°, the same as with no drag');
      case 'gap_45:below': return __alloT('stem.skatelab.predict_o_gap_45_below', 'A little below 45°');
      case 'gap_45:above': return __alloT('stem.skatelab.predict_o_gap_45_above', 'Above 45°');
      case 'gap_safe:safe': return __alloT('stem.skatelab.predict_o_gap_safe_safe', 'Land on the deck with a peak load under 4 g');
      case 'gap_safe:hard': return __alloT('stem.skatelab.predict_o_gap_safe_hard', 'Land on the deck, but at 4 g or more');
      case 'gap_safe:miss': return __alloT('stem.skatelab.predict_o_gap_safe_miss', 'Not land on the platform deck');
      case 'gap_mass:farther': return __alloT('stem.skatelab.predict_o_gap_mass_farther', 'A little farther');
      case 'gap_mass:same': return __alloT('stem.skatelab.predict_o_gap_mass_same', 'The same distance');
      case 'gap_mass:shorter': return __alloT('stem.skatelab.predict_o_gap_mass_shorter', 'Shorter: heavier riders are pulled down faster');
      case 'flat_stop:forever': return __alloT('stem.skatelab.predict_o_flat_stop_forever', 'Keep rolling at the same speed: the surface is smooth');
      case 'flat_stop:slows': return __alloT('stem.skatelab.predict_o_flat_stop_slows', 'Slow down steadily and stop');
      case 'flat_stop:instant': return __alloT('stem.skatelab.predict_o_flat_stop_instant', 'Stop as soon as the push ends');
      case 'flat_stop:still': return __alloT('stem.skatelab.predict_o_flat_stop_still', 'Not move at all: the push is too small');
      case 'flat_mass:shorter': return __alloT('stem.skatelab.predict_o_flat_mass_shorter', 'Shorter');
      case 'flat_mass:same': return __alloT('stem.skatelab.predict_o_flat_mass_same', 'The same');
      case 'flat_mass:farther': return __alloT('stem.skatelab.predict_o_flat_mass_farther', 'Farther');
      case 'flat_double:double': return __alloT('stem.skatelab.predict_o_flat_double_double', 'About twice as far');
      case 'flat_double:more': return __alloT('stem.skatelab.predict_o_flat_double_more', 'More than twice as far');
      case 'flat_double:less': return __alloT('stem.skatelab.predict_o_flat_double_less', 'Less than twice as far');
      default: return String(option || '');
    }
  }

  // What the model found, in words, from the evaluation facts.
  function predictionModelText(promptId, facts) {
    facts = facts || {};
    var f = function(value, digits) { return rounded(value, digits); };
    switch (promptId) {
      case 'hp_run': return fillTemplate(facts.pumps > 0
        ? __alloT('stem.skatelab.predict_m_hp_run', 'Model: the rider started {drop} m up, and the highest point after the drop was {top} m. Pumping added {work} J of energy in this run.')
        : __alloT('stem.skatelab.predict_m_hp_run_none', 'Model: the rider started {drop} m up, and the highest point after the drop was {top} m. With no pumps, no energy was added.'), {
        drop: f(facts.drop, 2), top: f(facts.top, 2), work: Math.round(finite(facts.work, 0)) });
      case 'hp_mass': return fillTemplate(__alloT('stem.skatelab.predict_m_hp_mass', 'Model: the {light} kg rider’s highest point is {lightHeight} m and the {heavy} kg rider’s is {heavyHeight} m.'), {
        light: Math.round(facts.lightMass), heavy: Math.round(facts.heavyMass), lightHeight: f(facts.lightHeight, 2), heavyHeight: f(facts.heavyHeight, 2) });
      case 'hp_moon': return fillTemplate(__alloT('stem.skatelab.predict_m_hp_moon', 'Model: highest point {earth} m on Earth and {moon} m on the Moon.'), {
        earth: f(facts.earthHeight, 2), moon: f(facts.moonHeight, 2) }) +
        (facts.earthTime > 0 ? ' ' + fillTemplate(__alloT('stem.skatelab.predict_m_hp_moon_time', 'The Moon air lasts longer ({moonTime} s against {earthTime} s) but is not higher.'), {
          moonTime: f(facts.moonTime, 2), earthTime: f(facts.earthTime, 2) }) : '');
      case 'hp_friction': return fillTemplate(__alloT('stem.skatelab.predict_m_hp_friction', 'Model: dropped from {drop} m, the rider reaches {turn} m on the far wall; friction turned {heat} J into heat on the way.'), {
        drop: f(facts.drop, 2), turn: f(facts.turnHeight, 3), heat: Math.round(finite(facts.heat, 0)) });
      case 'hp_spin': return fillTemplate(__alloT('stem.skatelab.predict_m_hp_spin', 'Model: open body {openHeight} m at {openOmega}°/s; tucked {tuckHeight} m at {tuckOmega}°/s. Angular momentum L is {L} kg·m²/s in both.'), {
        openHeight: f(facts.openHeight, 2), openOmega: Math.round(finite(facts.openOmega, 0)), tuckHeight: f(facts.tuckHeight, 2),
        tuckOmega: Math.round(finite(facts.tuckOmega, 0)), L: f(facts.tuckL, 1) });
      case 'gap_weight': return fillTemplate(__alloT('stem.skatelab.predict_m_gap_weight', 'Model at the top: weight {weight} N downward, support force {support} N, air force {air} N.'), {
        weight: Math.round(finite(facts.weight, 0)), support: Math.round(finite(facts.support, 0)), air: f(facts.air, 1) });
      case 'gap_45': return fillTemplate(__alloT('stem.skatelab.predict_m_gap_45', 'Model: the longest jump is at {best}°, {gain} mm farther than at 45°.'), {
        best: f(facts.bestAngle, 1), gain: f((finite(facts.bestRange, 0) - finite(facts.range45, 0)) * 1000, 2) });
      case 'gap_safe': return facts.landed
        ? fillTemplate(__alloT('stem.skatelab.predict_m_gap_safe', 'Model: peak landing load {peak} g with {absorption} m of absorption.'), {
          peak: f(facts.peakG, 2), absorption: f(facts.absorption, 2) })
        : __alloT('stem.skatelab.predict_m_gap_safe_miss', 'Model: the rider does not land on the platform deck.');
      case 'gap_mass': return fillTemplate(__alloT('stem.skatelab.predict_m_gap_mass', 'Model: {light} kg rider {lightRange} m; {heavy} kg rider {heavyRange} m.'), {
        light: Math.round(facts.lightMass), heavy: Math.round(facts.heavyMass), lightRange: f(facts.lightRange, 3), heavyRange: f(facts.heavyRange, 3) });
      case 'flat_stop': return facts.topSpeed > 0
        ? fillTemplate(__alloT('stem.skatelab.predict_m_flat_stop', 'Model: top speed {speed} m/s, then friction ({friction} N) slows the rider steadily to a stop after {distance} m in total.'), {
          speed: f(facts.topSpeed, 2), friction: f(facts.friction, 1), distance: f(facts.stopDistance, 2) })
        : fillTemplate(__alloT('stem.skatelab.predict_m_flat_still', 'Model: the {push} N push is smaller than friction ({friction} N), so the rider never moves.'), {
          push: Math.round(finite(facts.push, 0)), friction: f(facts.friction, 1) });
      case 'flat_mass': return fillTemplate(__alloT('stem.skatelab.predict_m_flat_mass', 'Model: the {light} kg rider stops after {lightDistance} m and the {heavy} kg rider after {heavyDistance} m.'), {
        light: Math.round(facts.lightMass), heavy: Math.round(facts.heavyMass), lightDistance: f(facts.lightDistance, 2), heavyDistance: f(facts.heavyDistance, 2) });
      case 'flat_double': return fillTemplate(__alloT('stem.skatelab.predict_m_flat_double', 'Model: {push} N stops after {distance} m; {double} N stops after {doubleDistance} m.'), {
        push: Math.round(finite(facts.push, 0)), double: Math.round(finite(facts.doublePush, 0)), distance: f(facts.distance, 2), doubleDistance: f(facts.doubleDistance, 2) }) +
        (facts.ratio ? ' ' + fillTemplate(__alloT('stem.skatelab.predict_m_flat_ratio', 'That is {ratio} times as far.'), { ratio: f(facts.ratio, 2) }) : '');
      default: return '';
    }
  }

  // Why the model gives this answer, in one or two plain sentences. Shown with
  // every verdict, so a lucky guess and a wrong answer both get the reason.
  // "correct" is the answer the model gave for this setup.
  function predictionWhyText(promptId, correct) {
    switch (promptId + ':' + correct) {
      case 'hp_run:higher': return __alloT('stem.skatelab.predict_why_hp_run_higher', 'Each pump is work done by the rider’s legs, and work adds energy. In this run the pumps add more energy than friction turns into heat on the way up, so the rider climbs higher than the start.');
      case 'hp_run:lower': return __alloT('stem.skatelab.predict_why_hp_run_lower', 'Rolling friction turns some motion energy into heat on every pass. In this run the rider adds less energy than friction takes away, so the rider cannot get back to the starting height.');
      case 'hp_run:same': return __alloT('stem.skatelab.predict_why_hp_run_same', 'In this run the energy added by pumping and the energy friction turns into heat are equal at the highest point, so the rider gets back to the starting height.');
      case 'hp_mass:same': return __alloT('stem.skatelab.predict_why_hp_mass', 'A heavier rider stores more energy at the top, but also needs more energy to climb. Mass cancels out, so the height depends on speed and gravity, not on mass.');
      case 'hp_moon:same': return __alloT('stem.skatelab.predict_why_hp_moon', 'Weaker gravity gives less energy from the same drop, and it also takes less energy to climb. The two cancel, so the height is the same. The Moon ride is slower and the air lasts longer.');
      case 'hp_friction:lower': return __alloT('stem.skatelab.predict_why_hp_friction', 'Rolling friction turns some motion energy into heat on the way across. With no pump to put energy back, the rider cannot reach the starting height again.');
      case 'hp_spin:same': return __alloT('stem.skatelab.predict_why_hp_spin', 'Height comes from the take-off speed. Tucking only pulls the body closer to the spin axis, so the spin gets faster while the height stays the same.');
      case 'gap_weight:weight': return __alloT('stem.skatelab.predict_why_gap_weight', 'In the air nothing touches the rider, so there is no support force. Gravity still pulls down the whole time, which is why the path curves back to the ground.');
      case 'gap_45:below': return __alloT('stem.skatelab.predict_why_gap_45_below', 'Air drag takes more speed from a long, high path. A slightly lower launch spends less time in the air, so it goes a little farther than a 45° launch.');
      case 'gap_45:exact': return __alloT('stem.skatelab.predict_why_gap_45_exact', 'With no air drag and the same launch and landing height, a 45° launch gives the longest jump.');
      case 'gap_safe:safe': return __alloT('stem.skatelab.predict_why_gap_safe', 'The legs bend through the absorption distance, so the stop is spread over a longer time. A longer stop needs a smaller peak force.');
      case 'gap_safe:hard': return __alloT('stem.skatelab.predict_why_gap_hard', 'The downward speed has to be stopped in a short distance. A short stop needs a big force, so the peak load is high. More absorption distance lowers it.');
      case 'gap_safe:miss': return __alloT('stem.skatelab.predict_why_gap_miss', 'The jump is too short or too long for the platform. Range depends on take-off speed and angle, so change one of those.');
      case 'gap_mass:farther': return __alloT('stem.skatelab.predict_why_gap_mass_farther', 'Gravity speeds every mass up by the same amount. The air force is about the same size on both riders, but it slows the heavier rider less, so that rider goes a little farther.');
      case 'gap_mass:same': return __alloT('stem.skatelab.predict_why_gap_mass_same', 'With no air drag, gravity is the only force, and it gives every mass the same acceleration. Both riders land in the same place.');
      case 'flat_stop:slows': return __alloT('stem.skatelab.predict_why_flat_slows', 'After the push, friction is the only force along the ground. It stays the same size, so the rider loses speed at a steady rate until the stop.');
      case 'flat_stop:still': return __alloT('stem.skatelab.predict_why_flat_still', 'The push is smaller than the friction force, so there is no net force forward and the rider does not start to move.');
      case 'flat_mass:shorter': return __alloT('stem.skatelab.predict_why_flat_mass', 'The same push gives a heavier rider less acceleration, so less speed. Less speed means less distance before friction stops the rider.');
      case 'flat_double:more': return __alloT('stem.skatelab.predict_why_flat_double', 'Friction takes the same bite out of both pushes, so doubling the push more than doubles the speed. Stopping distance grows with speed squared, so it grows even more.');
      default: return '';
    }
  }

  function misconceptionLabel(id) {
    switch (id) {
      case 'heavier_higher': return __alloT('stem.skatelab.mis_heavier_higher', 'Heavier riders go higher.');
      case 'low_gravity_higher': return __alloT('stem.skatelab.mis_low_gravity_higher', 'Lower gravity means higher air from the same drop.');
      case 'friction_only_rough': return __alloT('stem.skatelab.mis_friction_only_rough', 'Friction only matters on rough surfaces.');
      case 'spin_needs_energy': return __alloT('stem.skatelab.mis_spin_needs_energy', 'Spinning faster needs extra energy.');
      case 'weight_disappears': return __alloT('stem.skatelab.mis_weight_disappears', 'Weight disappears in the air.');
      case 'drag_45_rule': return __alloT('stem.skatelab.mis_drag_45_rule', 'The 45° range rule always holds, even with drag.');
      case 'motion_needs_force': return __alloT('stem.skatelab.mis_motion_needs_force', 'A moving object needs a force to keep it moving.');
      case 'heavier_falls_faster': return __alloT('stem.skatelab.mis_heavier_falls_faster', 'Heavier riders fall faster.');
      case 'heavier_farther': return __alloT('stem.skatelab.mis_heavier_farther', 'A heavier rider coasts farther from the same push.');
      case 'double_push_double_distance': return __alloT('stem.skatelab.mis_double_push', 'Twice the push means twice the distance.');
      default: return String(id || '');
    }
  }

  function misconceptionWhy(id) {
    switch (id) {
      case 'heavier_higher': return __alloT('stem.skatelab.why_heavier_higher', 'Weight, friction and pump work all grow in step with mass, so mass cancels out of m·g·h = ½·m·v². How high the rider gets does not depend on mass.');
      case 'low_gravity_higher': return __alloT('stem.skatelab.why_low_gravity_higher', 'Weaker gravity gives less energy from the same drop (m·g·h), and it also pulls less on the way up. The two effects cancel, so the same drop gives the same height. Moon air is slower, not higher.');
      case 'friction_only_rough': return __alloT('stem.skatelab.why_friction_only_rough', 'Every surface here has some friction (μ is never zero). Even a waxed surface turns a little motion energy into heat on every pass, so the rider never comes back quite as high and always stops in the end.');
      case 'spin_needs_energy': return __alloT('stem.skatelab.why_spin_needs_energy', 'Tucking takes nothing from the jump. In the air angular momentum L = I·ω stays the same, so a smaller I gives a bigger ω. The height comes from the take-off speed, which tucking does not change.');
      case 'weight_disappears': return __alloT('stem.skatelab.why_weight_disappears', 'Gravity pulls on the rider through the whole jump. At the top the rider only feels weightless because nothing pushes back up: there is no support force.');
      case 'drag_45_rule': return __alloT('stem.skatelab.why_drag_45_rule', 'The 45° rule is for motion with no air drag and the same launch and landing height. Drag slows the rider more on a long, high path, so the best angle drops below 45°. At skate speeds the change is small, but it is there.');
      case 'motion_needs_force': return __alloT('stem.skatelab.why_motion_needs_force', 'Newton’s first law: a moving object keeps moving at the same speed unless a net force acts on it. Nothing pushes the rider forward after the push; the rider slows only because friction acts backward.');
      case 'heavier_falls_faster': return __alloT('stem.skatelab.why_heavier_falls_faster', 'Gravity gives every mass the same acceleration g. With drag, the same air force changes a heavier rider’s motion less, so a heavier rider goes slightly farther, not shorter.');
      case 'heavier_farther': return __alloT('stem.skatelab.why_heavier_farther', 'The same push gives a heavier rider less acceleration (a = F ÷ m), so less speed, and friction μ·m·g is bigger too. The heavier rider stops sooner.');
      case 'double_push_double_distance': return __alloT('stem.skatelab.why_double_push', 'Friction takes the same bite out of both pushes, so doubling the push more than doubles the speed, and stopping distance depends on v². The distance grows much faster than the push.');
      default: return '';
    }
  }

  // P4-2 Simple level: the same ideas in everyday words (grades 6-8).
  function misconceptionWhySimple(id) {
    switch (id) {
      case 'heavier_higher': return __alloT('stem.skatelab.why_simple_heavier_higher', 'A heavier rider has more stored energy, but gravity also pulls harder on them. The two balance out, so both riders reach the same height.');
      case 'low_gravity_higher': return __alloT('stem.skatelab.why_simple_low_gravity', 'On the Moon the drop gives less energy, and gravity also pulls less on the way up. These balance out: same height, but the rider floats for longer.');
      case 'friction_only_rough': return __alloT('stem.skatelab.why_simple_friction', 'Every surface has some friction. Even a waxed ramp turns a little energy of motion into heat on each pass.');
      case 'spin_needs_energy': return __alloT('stem.skatelab.why_simple_spin', 'Tucking in makes you spin faster without using any of your jump energy, like a skater pulling their arms in.');
      case 'weight_disappears': return __alloT('stem.skatelab.why_simple_weight', 'Gravity never switches off. At the top you only feel weightless because nothing is pushing up on you.');
      case 'drag_45_rule': return __alloT('stem.skatelab.why_simple_drag_45', 'The 45° rule only works with no air. Air slows long, high jumps the most, so the best angle is a little lower.');
      case 'motion_needs_force': return __alloT('stem.skatelab.why_simple_motion', 'Once you are moving you keep going on your own. You slow down only because friction pushes back on you.');
      case 'heavier_falls_faster': return __alloT('stem.skatelab.why_simple_falls', 'Gravity speeds up heavy and light riders by the same amount. Air slows a heavy rider a little less, so they go slightly farther.');
      case 'heavier_farther': return __alloT('stem.skatelab.why_simple_heavier_farther', 'The same push speeds up a heavier rider less, and friction is bigger for them too, so they stop sooner.');
      case 'double_push_double_distance': return __alloT('stem.skatelab.why_simple_double', 'A harder push gives more speed, and the distance to stop grows much faster than the speed does.');
      default: return '';
    }
  }

  function predictionVerdictText(outcome) {
    if (!outcome) return '';
    if (outcome.matched) return __alloT('stem.skatelab.predict_verdict_match', 'Your prediction matches the model.');
    return outcome.misconception
      ? fillTemplate(__alloT('stem.skatelab.predict_verdict_mis', 'The model disagrees with your prediction. An idea to rethink: {idea}'), {
        idea: misconceptionLabel(outcome.misconception)
      })
      : __alloT('stem.skatelab.predict_verdict_miss', 'The model disagrees with your prediction.');
  }

  // Offline self-check of a claim-evidence-reasoning answer. It looks for the
  // parts a strong answer has; it does not grade the science.
  // runs (optional): for each logged run of the investigation, the numbers
  // it showed. Then evidence numbers must match values from two different
  // runs (within 3 %), so blanks filled with made-up numbers do not pass.
  function checkCer(entry, keywords, runs) {
    entry = entry || {};
    var claim = String(entry.claim || '');
    var evidence = String(entry.evidence || '');
    var reasoning = String(entry.reasoning || '');
    var words = claim.trim() ? claim.trim().split(/\s+/).length : 0;
    var found = (evidence.match(/\d+(?:[.,]\d+)?/g) || []).map(function(text) { return Number(text.replace(',', '.')); });
    var numbersOk = found.length >= 2;
    if (Array.isArray(runs)) {
      var close = function(number, value) { return Math.abs(number - value) <= Math.max(0.005, 0.03 * Math.abs(value)); };
      var matchedRuns = runs.filter(function(values) {
        return (values || []).some(function(value) { return found.some(function(number) { return close(number, value); }); });
      }).length;
      var matchedNumbers = found.filter(function(number, index) {
        return found.indexOf(number) === index && runs.some(function(values) {
          return (values || []).some(function(value) { return close(number, value); });
        });
      }).length;
      numbersOk = matchedRuns >= 2 && matchedNumbers >= 2;
    }
    var lowerReasoning = reasoning.toLowerCase();
    return [
      { id: 'claim', ok: words >= 6 },
      { id: 'numbers', ok: numbersOk },
      { id: 'units', ok: /(\d\s*(J|N|kg|m\/s²|m\/s|m|s|g|°))|\b(joules?|newtons?|metres?|meters?|seconds?)\b/i.test(evidence) },
      { id: 'idea', ok: (keywords || []).some(function(word) { return lowerReasoning.indexOf(String(word).toLowerCase()) !== -1; }) },
      { id: 'blanks', ok: (claim + evidence + reasoning).indexOf('___') === -1 && !!(claim.trim() && evidence.trim() && reasoning.trim()) }
    ];
  }

  // The measured results each logged run of an investigation can supply as
  // evidence (its y columns; the frames already name the x values).
  function investigationRunNumbers(investigation, entries) {
    if (!investigation) return [];
    var rows = (entries || []).map(function(entry) { return entry && entry.values && typeof entry.values === 'object' ? entry.values : {}; });
    var columns = [investigation.y, investigation.altY].filter(Boolean);
    return rows.map(function(values) {
      return columns.map(function(id) { return values[id]; }).filter(function(value) { return Number.isFinite(value); });
    });
  }

  // The standard code shown on an investigation (two carry English words).
  // Source audit 2026-11-23 against nextgenscience.org: HS-PS2-1's assessment boundary is "limited to one-dimensional
  // motion", so the 2-D range investigation is labelled an extension; no NGSS performance expectation covers angular
  // momentum (L = Iω), so the spin investigation no longer claims HS-PS2. The other five codes match their PE text.
  function ngssLabel(investigation) {
    if (investigation && investigation.id === 'range_angle') return __alloT('stem.skatelab.inv_ngss_range_angle_v2', 'HS-PS2-1 extension · 2-D projectile');
    if (investigation && investigation.id === 'tuck_open') return __alloT('stem.skatelab.inv_ngss_tuck_open_v2', 'Beyond NGSS · L = Iω');
    return investigation ? String(investigation.ngss || '') : '';
  }

  function investigationText(id) {
    switch (id) {
      case 'ke_speed_mass': return {
        title: __alloT('stem.skatelab.inv_ke_title', 'Kinetic energy, speed and mass'),
        question: __alloT('stem.skatelab.inv_ke_question', 'How does a rider’s kinetic energy depend on speed, and on mass?'),
        iv: __alloT('stem.skatelab.inv_ke_iv', 'Launch speed, then rider mass'),
        dv: __alloT('stem.skatelab.inv_ke_dv', 'Kinetic energy at launch (J)'),
        controlled: __alloT('stem.skatelab.inv_ke_controlled', 'Launch angle, gap, gravity, board, wind'),
        claim: __alloT('stem.skatelab.inv_ke_claim', 'When the speed doubles, the kinetic energy ___. When the mass doubles, the kinetic energy ___.'),
        evidence: __alloT('stem.skatelab.inv_ke_evidence', 'At ___ m/s the KE was ___ J, and at ___ m/s it was ___ J. KE against v² makes a straight line with r² = ___.'),
        reasoning: __alloT('stem.skatelab.inv_ke_reasoning', 'KE = ½·m·v², so KE grows with the ___ of the speed but only ___ with mass.'),
        idea: __alloT('stem.skatelab.inv_ke_idea', 'KE = ½·m·v²: kinetic energy is proportional to mass and to the square of speed.'),
        note: __alloT('stem.skatelab.inv_ke_note', 'Plot KE against v² for the speed runs, then KE against mass for the mass runs.'),
        keywords: ['½', 'mv', 'v²', 'v^2', 'square']
      };
      case 'pe_height': return {
        title: __alloT('stem.skatelab.inv_pe_title', 'Height and stored energy'),
        question: __alloT('stem.skatelab.inv_pe_question', 'How does the drop-in height change the stored (potential) energy and the energy of motion at the bottom?'),
        iv: __alloT('stem.skatelab.inv_pe_iv', 'Drop-in height h'),
        dv: __alloT('stem.skatelab.inv_pe_dv', 'Starting PE (J) and KE at the bottom (J)'),
        controlled: __alloT('stem.skatelab.inv_pe_controlled', 'Mass, gravity, surface, ramp depth, no pumps'),
        claim: __alloT('stem.skatelab.inv_pe_claim', 'When the drop height doubles, the starting PE ___ and the KE at the bottom ___.'),
        evidence: __alloT('stem.skatelab.inv_pe_evidence', 'From ___ m the PE was ___ J; from ___ m it was ___ J. The slope of PE against h is ___ J per m, close to m·g.'),
        reasoning: __alloT('stem.skatelab.inv_pe_reasoning', 'PE = m·g·h, so ___. On the way down PE turns into KE, minus a little heat from friction, so ___.'),
        idea: __alloT('stem.skatelab.inv_pe_idea', 'PE = m·g·h, and on the way down PE turns into KE (minus a little heat).'),
        note: __alloT('stem.skatelab.inv_pe_note', 'Tip: these runs rock for a long time; 10× playback is set for you.'),
        keywords: ['mgh', 'm·g·h', 'PE', 'potential', 'height']
      };
      case 'energy_where': return {
        title: __alloT('stem.skatelab.inv_where_title', 'Where does the energy go?'),
        question: __alloT('stem.skatelab.inv_where_question', 'Each pass ends lower. Where does the rider’s energy go, and how does the surface change it?'),
        iv: __alloT('stem.skatelab.inv_where_iv', 'Surface (friction coefficient μ)'),
        dv: __alloT('stem.skatelab.inv_where_dv', 'Heat after one pass (J) and total heat (J)'),
        controlled: __alloT('stem.skatelab.inv_where_controlled', 'Drop height, mass, gravity, no pumps'),
        claim: __alloT('stem.skatelab.inv_where_claim', 'The energy the rider loses on each pass becomes ___. A bigger μ makes ___.'),
        evidence: __alloT('stem.skatelab.inv_where_evidence', 'After one pass the heat was ___ J on wax, ___ J on concrete and ___ J on rough. At the end the total heat was ___ J every time, the same as the starting PE.'),
        reasoning: __alloT('stem.skatelab.inv_where_reasoning', 'Friction f = μ·N acts over the whole path, and its work becomes ___. Energy is conserved, so ___.'),
        idea: __alloT('stem.skatelab.inv_where_idea', 'Energy is conserved: friction transfers motion and height energy into thermal energy (heat).'),
        note: __alloT('stem.skatelab.inv_where_note', 'Tip: a waxed run rocks for minutes of model time; 10× playback is set for you.'),
        keywords: ['heat', 'thermal', 'friction', 'μ', 'conserv', 'transfer']
      };
      case 'net_force': return {
        title: __alloT('stem.skatelab.inv_force_title', 'Net force and acceleration'),
        question: __alloT('stem.skatelab.inv_force_question', 'On flat ground, how does the acceleration during the push depend on the net force and on mass?'),
        iv: __alloT('stem.skatelab.inv_force_iv', 'Push force, then rider mass'),
        dv: __alloT('stem.skatelab.inv_force_dv', 'Acceleration during the push (m/s²)'),
        controlled: __alloT('stem.skatelab.inv_force_controlled', 'Surface, gravity, push time (0.5 s)'),
        claim: __alloT('stem.skatelab.inv_force_claim', 'When the net force doubles, the acceleration ___. A heavier rider with the same push ___.'),
        evidence: __alloT('stem.skatelab.inv_force_evidence', 'With a net force of ___ N the acceleration was ___ m/s². The best-fit slope is ___ per kg, close to 1 ÷ m.'),
        reasoning: __alloT('stem.skatelab.inv_force_reasoning', 'Newton’s second law says ΣF = m·a, so a = ___. Friction μ·m·g is taken away from the push, so ___.'),
        idea: __alloT('stem.skatelab.inv_force_idea', 'ΣF = m·a: acceleration is proportional to the net force and inversely proportional to mass.'),
        note: __alloT('stem.skatelab.inv_force_note', 'The last run uses a heavier rider with a 300 N push: compare it with the 300 N run.'),
        keywords: ['ΣF', 'm·a', 'ma', 'net force', 'second law', 'F = m']
      };
      case 'landing_design': return {
        title: __alloT('stem.skatelab.inv_landing_title', 'Design a safer landing'),
        question: __alloT('stem.skatelab.inv_landing_question', 'Design challenge: how much landing absorption (bending the knees) keeps the peak landing load under 4 g on a 20 ft gap?'),
        iv: __alloT('stem.skatelab.inv_landing_iv', 'Landing absorption distance d'),
        dv: __alloT('stem.skatelab.inv_landing_dv', 'Peak landing load (g)'),
        controlled: __alloT('stem.skatelab.inv_landing_controlled', '19 mph, 30° ramp, 20 ft gap, mass, gravity'),
        claim: __alloT('stem.skatelab.inv_landing_claim', 'To keep the peak load under 4 g the rider needs at least ___ m of absorption. More absorption ___ the peak load.'),
        evidence: __alloT('stem.skatelab.inv_landing_evidence', 'With d = ___ m the peak load was ___ g; with d = ___ m it was ___ g. The design that meets the 4 g limit is ___.'),
        reasoning: __alloT('stem.skatelab.inv_landing_reasoning', 'The landing must remove the same momentum (impulse = F·Δt = m·Δv). Spreading it over a longer distance and time needs ___ force. Trade-off: ___.'),
        idea: __alloT('stem.skatelab.inv_landing_idea', 'Impulse: the same change in momentum over a longer time or distance needs a smaller force.'),
        // "real knees can absorb only about 0.5-0.9 m" had no source (2026-11-23 audit) and was removed; the limit stays as plain guidance.
        note: __alloT('stem.skatelab.inv_landing_note_v2', 'Criteria: lands on the deck, peak load under 4 g. Constraint: real knees can bend only so far, so the absorption distance has a limit.'),
        keywords: ['impulse', 'momentum', 'Δt', 'time', 'distance', 'F·Δt']
      };
      case 'tuck_open': return {
        title: __alloT('stem.skatelab.inv_spin_title', 'Angular momentum: tuck or open'),
        question: __alloT('stem.skatelab.inv_spin_question', 'How does pulling into a tuck change how fast the rider spins, and what stays the same?'),
        iv: __alloT('stem.skatelab.inv_spin_iv', 'Body position (rotational inertia I)'),
        dv: __alloT('stem.skatelab.inv_spin_dv', 'Spin rate ω in the air (°/s) and angular momentum L'),
        controlled: __alloT('stem.skatelab.inv_spin_controlled', 'Take-off spin rate, pumps, drop height, mass, gravity'),
        claim: __alloT('stem.skatelab.inv_spin_claim', 'When the rotational inertia gets smaller, the spin rate ___ and the angular momentum ___.'),
        evidence: __alloT('stem.skatelab.inv_spin_evidence', 'Open: I = ___ kg·m², ω = ___ °/s. Tucked: I = ___ kg·m², ω = ___ °/s. L was ___ kg·m²/s in every run.'),
        reasoning: __alloT('stem.skatelab.inv_spin_reasoning', 'In the air nothing twists the rider (no torque), so L = I·ω is conserved. A smaller I therefore means ___.'),
        idea: __alloT('stem.skatelab.inv_spin_idea', 'Angular momentum L = I·ω is conserved in the air.'),
        note: __alloT('stem.skatelab.inv_spin_note', 'ω against 1 ÷ I is a straight line through the origin; its slope is L (in degrees). Some spins will not land: the data still count.'),
        keywords: ['I·ω', 'Iω', 'angular momentum', 'conserv', 'torque', 'inertia']
      };
      case 'range_angle': return {
        title: __alloT('stem.skatelab.inv_range_title', 'Range, angle and air drag'),
        question: __alloT('stem.skatelab.inv_range_question', 'Which launch angle gives the longest jump, with and without air drag?'),
        iv: __alloT('stem.skatelab.inv_range_iv', 'Launch angle (drag on, then off)'),
        dv: __alloT('stem.skatelab.inv_range_dv', 'Range (m)'),
        controlled: __alloT('stem.skatelab.inv_range_controlled', 'Launch speed 20 mph, gap, mass, gravity, calm air'),
        claim: __alloT('stem.skatelab.inv_range_claim', 'With no drag the longest jump is at ___°. Drag makes every jump ___ and moves the best angle ___.'),
        evidence: __alloT('stem.skatelab.inv_range_evidence', 'No drag: ___ m at 45°, ___ m at 25° and ___ m at 65°. With drag: ___ m at 45°.'),
        reasoning: __alloT('stem.skatelab.inv_range_reasoning', 'With no drag, R = v²·sin(2θ) ÷ g, which is largest at θ = 45°. Drag ___.'),
        idea: __alloT('stem.skatelab.inv_range_idea', 'R = v²·sin(2θ) ÷ g peaks at 45° with no drag; drag shortens the range and lowers the best angle slightly.'),
        note: __alloT('stem.skatelab.inv_range_note', 'A straight line does not fit this data: look for the peak, and group the points by drag.'),
        keywords: ['sin', '2θ', '45', 'drag', 'symmetr']
      };
      default: return null;
    }
  }

  function planStepLabel(step) {
    var value = step.value;
    switch (step.vary) {
      case 'speedMph': return fillTemplate(__alloT('stem.skatelab.step_speed', '{value} mph'), { value: value });
      case 'riderMassKg': return fillTemplate(__alloT('stem.skatelab.step_mass', '{value} kg rider'), { value: value });
      case 'dropHeightM': return fillTemplate(__alloT('stem.skatelab.step_drop', 'drop {value} m'), { value: value });
      case 'surfaceId': return surfaceName(value);
      case 'pushForceN': return fillTemplate(__alloT('stem.skatelab.step_push', '{value} N push'), { value: value });
      case 'landingCompressionM': return fillTemplate(__alloT('stem.skatelab.step_absorption', 'd = {value} m'), { value: value });
      case 'bodyPositionId': return bodyName(value);
      case 'angleDeg': return fillTemplate(step.patch.airDrag === false
        ? __alloT('stem.skatelab.step_angle_ideal', '{value}°, no drag')
        : __alloT('stem.skatelab.step_angle_drag', '{value}°, drag on'), { value: value });
      default: return String(value);
    }
  }

  // ---- Stage C text: missions, narration, plain summaries, vocabulary ----
  function missionText(id) {
    switch (id) {
      case 'spin_540': return {
        title: __alloT('stem.skatelab.mission_540_title', 'Land a 540'),
        goal: __alloT('stem.skatelab.mission_540_goal', 'On the halfpipe, land a 540° spin (one and a half turns) and ride away safely.'),
        hints: [
          __alloT('stem.skatelab.mission_540_hint1', 'A 540 needs more spin than a 180 or a 360. Try a faster take-off spin rate, or change your body position.'),
          __alloT('stem.skatelab.mission_540_hint2', 'The board must come down close to a half-turn. Change the spin rate in small steps and watch “Modeled rotation”.')
        ]
      };
      case 'tuck_360': return {
        title: __alloT('stem.skatelab.mission_tuck_title', 'Spin smart: a 360 with less spin'),
        goal: fillTemplate(__alloT('stem.skatelab.mission_tuck_goal', 'Land a 360° spin with a take-off spin rate of {max}°/s or less.'), { max: MISSION_TUCK_MAX_SPIN }),
        hints: [
          __alloT('stem.skatelab.mission_tuck_hint1', 'Your body position changes how fast you spin in the air, without adding any energy.'),
          __alloT('stem.skatelab.mission_tuck_hint2', 'A tucked body has a smaller rotational inertia I. Angular momentum L = I·ω stays the same in the air, so ω goes up.')
        ]
      };
      case 'fewest_pumps': return {
        title: __alloT('stem.skatelab.mission_pumps_title', 'Air with the fewest pumps'),
        goal: fillTemplate(__alloT('stem.skatelab.mission_pumps_goal', 'Get at least {air} m of air above the lip, using the fewest pumps that can do it from your drop.'), { air: MISSION_AIR_TARGET_M }),
        hints: [
          __alloT('stem.skatelab.mission_pumps_hint1', 'Each pump adds energy from the rider’s muscles. More pumps than you need is wasted work.'),
          __alloT('stem.skatelab.mission_pumps_hint2', 'Pump where the ramp pushes back hardest (the bottom), then take away one pump at a time until the air falls below the target.')
        ]
      };
      case 'small_drop_air': return {
        title: __alloT('stem.skatelab.mission_small_title', 'Big air from a small drop'),
        goal: fillTemplate(__alloT('stem.skatelab.mission_small_goal', 'Start from a drop of {drop} m or less and pump to at least {air} m of air above the lip.'), {
          drop: MISSION_SMALL_DROP_M, air: MISSION_SMALL_DROP_AIR_M }),
        hints: [
          __alloT('stem.skatelab.mission_small_hint1', 'From a small drop on a deep ramp the rider never reaches the lip. What could you change about the ramp?'),
          __alloT('stem.skatelab.mission_small_hint2', 'Open Advanced physics and make the ramp shallower, then add pumps at the bottom.')
        ]
      };
      case 'moon_hang': return {
        title: __alloT('stem.skatelab.mission_moon_title', 'Moon hang time'),
        goal: fillTemplate(__alloT('stem.skatelab.mission_moon_goal', 'On the Moon, predict the hang time (seconds in the air) before you run a new setup. Get within {pct}% of the model.'), {
          pct: MISSION_GUESS_TOLERANCE_PCT }),
        hints: [
          __alloT('stem.skatelab.mission_moon_hint1', 'On the Moon the same drop gives the same height as on Earth, but gravity is about 6 times weaker.'),
          __alloT('stem.skatelab.mission_moon_hint2', 'Time in the air is t = 2v ÷ g. Run the setup on Earth first: if g is about 6 times smaller, what happens to t?')
        ]
      };
      case 'flat_target': return {
        title: __alloT('stem.skatelab.mission_target_title', 'Stop on the mark'),
        goal: fillTemplate(__alloT('stem.skatelab.mission_target_goal', 'On flat ground, stop within 1 m of the {target} m mark.'), { target: MISSION_FLAT_TARGET_M }),
        hints: [
          __alloT('stem.skatelab.mission_target_hint1', 'A harder push makes you roll farther. Then friction slows you at a steady rate.'),
          __alloT('stem.skatelab.mission_target_hint2', 'Stopping distance grows with the square of the top speed, so change the push in small steps.')
        ]
      };
      case 'rough_stop': return {
        title: __alloT('stem.skatelab.mission_rough_title', 'Rough stop'),
        goal: fillTemplate(__alloT('stem.skatelab.mission_rough_goal', 'On rough concrete, push with at least {push} N and stop within {stop} m.'), {
          push: MISSION_ROUGH_MIN_PUSH_N, stop: MISSION_ROUGH_MAX_STOP_M }),
        hints: [
          __alloT('stem.skatelab.mission_rough_hint1', 'Rough concrete has the biggest friction coefficient μ of the three surfaces.'),
          __alloT('stem.skatelab.mission_rough_hint2', 'Any push above the minimum makes you roll farther, so look for the smallest push that still counts.')
        ]
      };
      case 'gap_drag': return {
        title: __alloT('stem.skatelab.mission_gap_title', 'Clear 20 ft in real air'),
        goal: fillTemplate(__alloT('stem.skatelab.mission_gap_goal', 'With air drag on, land a gap of {gap} ft or more in the landing zone.'), { gap: MISSION_GAP_FT }),
        hints: [
          __alloT('stem.skatelab.mission_gap_hint1', 'Drag takes away a little speed in the air, so you need slightly more than the no-drag answer.'),
          __alloT('stem.skatelab.mission_gap_hint2', 'Range depends on speed squared and on the angle. Try an angle near 35° to 40° and change the speed 1 mph at a time.')
        ]
      };
      case 'soft_landing': return {
        title: __alloT('stem.skatelab.mission_soft_title', 'Soft landing'),
        goal: fillTemplate(__alloT('stem.skatelab.mission_soft_goal', 'Land a {gap} ft gap with a peak landing load under {g} g by choosing how far you bend your knees (landing absorption).'), {
          gap: MISSION_GAP_FT, g: MISSION_MAX_LANDING_G }),
        hints: [
          __alloT('stem.skatelab.mission_soft_hint1', 'The landing must stop the same downward motion every time. What can you change about how it stops?'),
          __alloT('stem.skatelab.mission_soft_hint2', 'Open Advanced physics and increase Landing absorption: stopping over a longer distance needs a smaller force.')
        ]
      };
      case 'crosswind_lane': return {
        title: __alloT('stem.skatelab.mission_cross_title', 'Crosswind landing'),
        goal: __alloT('stem.skatelab.mission_cross_goal', 'With a crosswind and air drag on, land inside the landing lane.'),
        hints: [
          __alloT('stem.skatelab.mission_cross_hint1', 'A crosswind pushes the rider sideways for the whole time they are in the air.'),
          __alloT('stem.skatelab.mission_cross_hint2', 'Less time in the air means less sideways drift. Try a lower angle with enough speed to still reach the deck.')
        ]
      };
      default: return null;
    }
  }

  function missionValueText(id, value) {
    if (value == null || !Number.isFinite(Number(value))) return '';
    switch (id) {
      case 'spin_540': return fillTemplate(__alloT('stem.skatelab.mission_value_spin', '{value}° of spin'), { value: Math.round(value) });
      case 'tuck_360': return fillTemplate(__alloT('stem.skatelab.mission_value_rate', 'take-off spin {value}°/s'), { value: Math.round(value) });
      case 'fewest_pumps': return fillTemplate(__alloT('stem.skatelab.mission_value_pumps', '{value} pumps'), { value: Math.round(value) });
      case 'small_drop_air': return fillTemplate(__alloT('stem.skatelab.mission_value_air', '{value} m of air'), { value: rounded(value, 2) });
      case 'moon_hang': return fillTemplate(__alloT('stem.skatelab.mission_value_hang', 'hang time {value} s'), { value: rounded(value, 2) });
      case 'flat_target':
      case 'rough_stop': return fillTemplate(__alloT('stem.skatelab.mission_value_stop', 'stopped after {value} m'), { value: rounded(value, 2) });
      case 'gap_drag': return fillTemplate(__alloT('stem.skatelab.mission_value_range', 'range {value} ft'), { value: rounded(value, 1) });
      case 'soft_landing': return fillTemplate(__alloT('stem.skatelab.mission_value_load', 'peak landing load {value} g'), { value: rounded(value, 1) });
      case 'crosswind_lane': return fillTemplate(__alloT('stem.skatelab.mission_value_drift', 'sideways drift {value} ft'), { value: rounded(value, 1) });
      default: return '';
    }
  }

  // Feedback after a run, from checkMission's reason code. It never names the
  // setting that would solve the mission.
  function missionResultText(result) {
    if (!result) return '';
    var value = missionValueText(result.id, result.value);
    var lead;
    switch (result.reason) {
      case 'done': lead = __alloT('stem.skatelab.mission_done', 'Mission complete!'); break;
      case 'mode': return __alloT('stem.skatelab.mission_other_mode', 'That run was in a different experiment, so it does not count for this mission.');
      case 'too_fast': lead = fillTemplate(__alloT('stem.skatelab.mission_too_fast', 'You landed the 360, but the take-off spin was faster than {max}°/s.'), { max: MISSION_TUCK_MAX_SPIN }); break;
      case 'fewer_possible': lead = __alloT('stem.skatelab.mission_fewer', 'You got the air, but fewer pumps can do it from this drop.'); break;
      case 'not_moon': return __alloT('stem.skatelab.mission_not_moon', 'This run was not on the Moon. Set gravity to the Moon first.');
      case 'no_air': lead = __alloT('stem.skatelab.mission_no_air', 'No air this time, so there was no hang time to check.'); break;
      case 'no_guess': lead = __alloT('stem.skatelab.mission_no_guess', 'No prediction counted: type your hang-time prediction for a new setup before you run it.'); break;
      case 'guess_off': lead = fillTemplate(__alloT('stem.skatelab.mission_guess_off', 'Your prediction was {error}% away from the model. Try a new Moon setup and get within {pct}%.'), {
        error: rounded(result.guessErrorPct, 0), pct: MISSION_GUESS_TOLERANCE_PCT }); break;
      default: lead = __alloT('stem.skatelab.mission_not_yet', 'Not yet. Change one thing and try again.');
    }
    return value ? fillTemplate(__alloT('stem.skatelab.mission_last_try', '{lead} Last run: {value}.'), { lead: lead, value: value }) : lead;
  }

  // Spoken (or stepped) description of one moment, with the energy values.
  function narrationText(sim, sample) {
    if (!sim || !sample) return '';
    var text = fillTemplate(__alloT('stem.skatelab.narrate_phase', '{phase} at {time} seconds. Speed {speed} metres per second.'), {
      phase: phaseLabel(sample.phase),
      time: rounded(sample.time, 1),
      speed: rounded(sample.speedMps, 1)
    });
    if (sim.mode === 'gap') {
      text += ' ' + fillTemplate(__alloT('stem.skatelab.narrate_gap', 'Height {height} metres. Kinetic energy {ke} joules, potential energy {pe} joules, heat {heat} joules.'), {
        height: rounded(sample.y, 2),
        ke: Math.round(finite(sample.keJ, 0)),
        pe: Math.round(finite(sample.peJ, 0)),
        heat: Math.round(finite(sample.thermalJ, 0))
      });
    } else if (sim.mode === 'flat') {
      text += ' ' + fillTemplate(__alloT('stem.skatelab.narrate_flat', 'Distance {distance} metres. Kinetic energy {ke} joules, heat {heat} joules, work by the rider {work} joules.'), {
        distance: rounded(sample.x, 2),
        ke: Math.round(finite(sample.keJ, 0)),
        heat: Math.round(finite(sample.thermalJ, 0)),
        work: Math.round(finite(sample.riderWorkJ, 0))
      });
    } else {
      text += ' ' + fillTemplate(__alloT('stem.skatelab.narrate_halfpipe', 'Height {height} metres. Kinetic energy {ke} joules, potential energy {pe} joules, heat {heat} joules, work by the rider {work} joules.'), {
        height: rounded(sample.y, 2),
        ke: Math.round(finite(sample.keJ, 0)),
        pe: Math.round(finite(sample.peJ, 0)),
        heat: Math.round(finite(sample.thermalJ, 0)),
        work: Math.round(finite(sample.riderWorkJ, 0))
      });
    }
    return text;
  }

  // P4-2 Simple level: what happened, in everyday words, from the model.
  function plainSummary(sim) {
    if (!sim) return '';
    if (sim.mode === 'flat') {
      if (!sim.moves) {
        return fillTemplate(__alloT('stem.skatelab.plain_flat_still', 'The push ({push} N) was not stronger than friction ({friction} N), so the rider did not move.'), {
          push: Math.round(sim.pushForceN), friction: rounded(sim.frictionN, 1) });
      }
      return fillTemplate(__alloT('stem.skatelab.plain_flat', 'The push gave the rider {ke} J of energy of motion and a top speed of {speed} m/s. Then friction ({friction} N) slowed the rider steadily until it stopped after {distance} m. All of that energy became heat.'), {
        ke: Math.round(sim.topKineticJ), speed: rounded(sim.topSpeed, 2), friction: rounded(sim.frictionN, 1), distance: rounded(sim.stopDistanceM, 2) });
    }
    if (sim.mode === 'halfpipe') {
      var start = fillTemplate(__alloT('stem.skatelab.plain_halfpipe', 'The rider started {drop} m up the ramp with {pe} J of energy stored by height. Rolling down, that turned into energy of motion. {pumps} pumps added {work} J from the rider’s muscles, and friction turned {heat} J into heat.'), {
        drop: rounded(sim.dropHeightM, 1), pe: Math.round(sim.startPotentialJ), pumps: sim.pumps, work: Math.round(sim.riderWorkJ), heat: Math.round(sim.thermalJ) });
      return start + ' ' + (sim.hasAir
        ? fillTemplate(__alloT('stem.skatelab.plain_halfpipe_air', 'The rider flew {height} m above the edge for {time} s and spun {spin}°.'), {
          height: rounded(sim.hAir, 2), time: rounded(sim.airTime, 2), spin: Math.round(sim.completed) })
        : __alloT('stem.skatelab.plain_halfpipe_no_air', 'The rider never had enough energy to rise above the edge of the ramp.'));
    }
    var flight = fillTemplate(__alloT('stem.skatelab.plain_gap', 'The rider left the ramp at {speed} m/s and travelled {range} m through the air.'), {
      speed: rounded(sim.speedMps, 1), range: rounded(sim.rangeM, 2) });
    return flight + ' ' + (sim.hasLandingContact
      ? fillTemplate(__alloT('stem.skatelab.plain_gap_landing', 'Bending the knees over {absorption} m spread out the landing, so the biggest push from the deck was {g} times the rider’s weight.'), {
        absorption: rounded(sim.landingCompressionM, 2), g: rounded(getLandingPeakG(sim), 1) })
      : __alloT('stem.skatelab.plain_gap_miss', 'The rider did not land on the deck.'));
  }

  // Key terms for the vocabulary pop-overs: Simple gives everyday words,
  // Standard the equation, Extended adds the calculus form.
  var VOCAB_IDS = ['kinetic', 'potential', 'work', 'friction', 'normal', 'net', 'impulse', 'angular', 'inertia', 'drag'];
  function vocabularyList(level) {
    function entry(id, term, simple, standard, extended) {
      var text = level === 'simple' ? simple : (level === 'extended' ? standard + ' ' + extended : standard);
      return { id: id, term: term, text: text };
    }
    return VOCAB_IDS.map(function(id) {
      switch (id) {
        case 'kinetic': return entry(id, __alloT('stem.skatelab.vocab_kinetic', 'Kinetic energy (KE)'),
          __alloT('stem.skatelab.vocab_kinetic_simple', 'Energy of motion. The faster something moves, the more it has.'),
          __alloT('stem.skatelab.vocab_kinetic_standard', 'Energy of motion: KE = ½·m·v². Twice the speed gives four times the KE.'),
          __alloT('stem.skatelab.vocab_kinetic_extended', 'Work–energy theorem: ΔKE = ∫ΣF·ds along the path.'));
        case 'potential': return entry(id, __alloT('stem.skatelab.vocab_potential', 'Potential energy (PE)'),
          __alloT('stem.skatelab.vocab_potential_simple', 'Energy stored by height. The higher up, the more is stored.'),
          __alloT('stem.skatelab.vocab_potential_standard', 'Gravitational potential energy PE = m·g·h, measured from a chosen zero height.'),
          __alloT('stem.skatelab.vocab_potential_extended', 'Gravity is conservative: its work −ΔPE depends only on the change in height, not on the path.'));
        case 'work': return entry(id, __alloT('stem.skatelab.vocab_work', 'Work'),
          __alloT('stem.skatelab.vocab_work_simple', 'Energy moved by a force that pushes something along. Your muscles do work when you push or pump.'),
          __alloT('stem.skatelab.vocab_work_standard', 'Work W = F·d along the motion. The rider’s pushes and pumps put energy in.'),
          __alloT('stem.skatelab.vocab_work_extended', 'W = ∫F·ds; each pump does W = N·Δh against the normal force.'));
        case 'friction': return entry(id, __alloT('stem.skatelab.vocab_friction', 'Friction'),
          __alloT('stem.skatelab.vocab_friction_simple', 'A force from the surface that works against rolling or sliding. It turns energy of motion into heat.'),
          __alloT('stem.skatelab.vocab_friction_standard', 'Rolling friction f = μ·N acts along the surface, against the motion. Its work becomes thermal energy.'),
          __alloT('stem.skatelab.vocab_friction_extended', 'The heat is the path integral Q = ∫μ·N ds, so it depends on the distance travelled and on N along the way.'));
        case 'normal': return entry(id, __alloT('stem.skatelab.vocab_normal', 'Normal force (N)'),
          __alloT('stem.skatelab.vocab_normal_simple', 'The push of a surface on you, straight out from the surface.'),
          __alloT('stem.skatelab.vocab_normal_standard', 'The normal force N acts at right angles to the surface. On a curve, N − m·g·n_y = m·v²·κ.'),
          __alloT('stem.skatelab.vocab_normal_extended', 'In the path frame the normal direction carries the centripetal term ΣF_n = m·v²·κ, where κ is the ramp’s curvature.'));
        case 'net': return entry(id, __alloT('stem.skatelab.vocab_net', 'Net force (ΣF)'),
          __alloT('stem.skatelab.vocab_net_simple', 'All the forces added together. It is what changes your speed or direction.'),
          __alloT('stem.skatelab.vocab_net_standard', 'The vector sum of all the forces. Newton’s second law: ΣF = m·a.'),
          __alloT('stem.skatelab.vocab_net_extended', 'ΣF = dp/dt; with constant mass this is m·dv/dt = m·a.'));
        case 'impulse': return entry(id, __alloT('stem.skatelab.vocab_impulse', 'Impulse'),
          __alloT('stem.skatelab.vocab_impulse_simple', 'A push that lasts for some time. A longer, gentler push can stop you just as well as a short, hard one.'),
          __alloT('stem.skatelab.vocab_impulse_standard', 'Impulse J = F·Δt = Δp. The same change in momentum over a longer time needs a smaller force.'),
          __alloT('stem.skatelab.vocab_impulse_extended', 'J = ∫F dt = Δp; for the half-sine landing pulse the peak force is π/2 times the average.'));
        case 'angular': return entry(id, __alloT('stem.skatelab.vocab_angular', 'Angular momentum (L)'),
          __alloT('stem.skatelab.vocab_angular_simple', 'How much spin something has. Pulling in makes you spin faster without any extra energy.'),
          __alloT('stem.skatelab.vocab_angular_standard', 'L = I·ω. With no twisting force (torque) in the air, L stays the same.'),
          __alloT('stem.skatelab.vocab_angular_extended', 'τ = dL/dt; with τ = 0 in the air, I₁·ω₁ = I₂·ω₂.'));
        case 'inertia': return entry(id, __alloT('stem.skatelab.vocab_inertia', 'Rotational inertia (I)'),
          __alloT('stem.skatelab.vocab_inertia_simple', 'How hard it is to start or stop spinning. A tucked body is easier to spin.'),
          __alloT('stem.skatelab.vocab_inertia_standard', 'I = Σm·r²: mass far from the spin axis makes I bigger.'),
          __alloT('stem.skatelab.vocab_inertia_extended', 'This model uses I = m·r²·k, with k = 1.22 open, 1 neutral and 0.74 tucked.'));
        default: return entry(id, __alloT('stem.skatelab.vocab_drag', 'Air drag'),
          __alloT('stem.skatelab.vocab_drag_simple', 'The push of the air against a moving rider. It slows you down.'),
          __alloT('stem.skatelab.vocab_drag_standard', 'Quadratic drag F = ½·ρ·C_d·A·v², pointing against the motion through the air.'),
          __alloT('stem.skatelab.vocab_drag_extended', 'm·dv/dt = m·g − ½·ρ·C_d·A·|v_rel|·v_rel, solved step by step every 1/180 s.'));
      }
    });
  }

  function outcomeName(outcome) {
    switch (outcome) {
      case 'no-air': return __alloT('stem.skatelab.outcome_no_air', 'no air');
      case 'unsafe-contact': return __alloT('stem.skatelab.outcome_unsafe_contact', 'unsafe contact');
      case 'trick-missed': return __alloT('stem.skatelab.outcome_trick_missed', 'trick missed');
      case 'solver-limit': return __alloT('stem.skatelab.outcome_solver_limit', 'solver limit');
      case 'platform-face': return __alloT('stem.skatelab.outcome_platform_face', 'platform face');
      case 'fell-short': return __alloT('stem.skatelab.outcome_fell_short', 'fell short');
      case 'fell-off-platform': return __alloT('stem.skatelab.outcome_fell_off', 'fell off platform');
      case 'off-lane': return __alloT('stem.skatelab.outcome_off_lane', 'off lane');
      case 'overshot': return __alloT('stem.skatelab.outcome_overshot', 'overshot');
      default: return String(outcome || '').replace(/-/g, ' ');
    }
  }

  // The outcome word of one log row (shared by the table, CSV and report).
  function logEntryOutcome(entry) {
    entry = entry || {};
    if (entry.mode === 'flat') {
      return entry.runSuccessful
        ? __alloT('stem.skatelab.log_outcome_stopped', 'Stopped by friction')
        : __alloT('stem.skatelab.log_outcome_no_motion', 'No motion');
    }
    if (typeof entry.runSuccessful === 'boolean') {
      return entry.runSuccessful
        ? __alloT('stem.skatelab.log_outcome_met', 'Target met')
        : (entry.outcome ? outcomeName(entry.outcome) : __alloT('stem.skatelab.log_outcome_missed', 'Missed'));
    }
    return entry.landed ? __alloT('stem.skatelab.log_outcome_landed', 'Landed') : __alloT('stem.skatelab.log_outcome_missed', 'Missed');
  }

  function modeName(mode) {
    if (mode === 'flat') return __alloT('stem.skatelab.log_mode_flat', 'Flat');
    if (mode === 'gap') return __alloT('stem.skatelab.log_mode_gap', 'Gap');
    return __alloT('stem.skatelab.log_mode_halfpipe', 'Halfpipe');
  }

  // ---- Stage C P4-3 teacher locks and the class-style report ----
  var TEACHER_LOCK_KEYS = ['mode', 'vehicle', 'gravity', 'riderMassKg', 'surfaceId', 'airDrag', 'windId', 'estimateChallenge'];
  function lockLabel(key) {
    switch (key) {
      case 'mode': return __alloT('stem.skatelab.lock_mode', 'Experiment type');
      case 'vehicle': return __alloT('stem.skatelab.lock_vehicle', 'Ride (skateboard or BMX)');
      case 'gravity': return __alloT('stem.skatelab.lock_gravity', 'Gravity');
      case 'riderMassKg': return __alloT('stem.skatelab.lock_mass', 'Rider mass');
      case 'surfaceId': return __alloT('stem.skatelab.lock_surface', 'Surface');
      case 'airDrag': return __alloT('stem.skatelab.lock_drag', 'Air drag');
      case 'windId': return __alloT('stem.skatelab.lock_wind', 'Wind');
      case 'estimateChallenge': return __alloT('stem.skatelab.lock_predict', 'Predict before each run');
      default: return String(key);
    }
  }
  function lockValueText(key, value) {
    if (key === 'mode') return modeName(value);
    if (key === 'vehicle') return vehicleName(value);
    if (key === 'gravity') return rounded(value, 2) + ' m/s²';
    if (key === 'riderMassKg') return Math.round(finite(value, RIDER_KG)) + ' kg';
    if (key === 'surfaceId') return surfaceLabel(value);
    if (key === 'windId') return windName(value);
    if (key === 'airDrag' || key === 'estimateChallenge') {
      return value === false ? __alloT('stem.skatelab.value_off', 'off') : __alloT('stem.skatelab.value_on', 'on');
    }
    return String(value);
  }

  function vehicleName(id) {
    return id === 'bmx' ? __alloT('stem.skatelab.vehicle_bmx', 'BMX') : __alloT('stem.skatelab.vehicle_skate', 'Skateboard');
  }
  function surfaceLabel(id) {
    if (id === 'wax') return __alloT('stem.skatelab.surface_wax', 'Waxed');
    if (id === 'rough') return __alloT('stem.skatelab.surface_rough', 'Rough');
    return __alloT('stem.skatelab.surface_concrete', 'Concrete');
  }
  function bodyPositionLabel(id) {
    if (id === 'open') return __alloT('stem.skatelab.body_open', 'Open');
    if (id === 'tuck') return __alloT('stem.skatelab.body_tuck', 'Tucked');
    return __alloT('stem.skatelab.body_neutral', 'Neutral');
  }
  function bodyPositionNote(id) {
    if (id === 'open') return __alloT('stem.skatelab.body_note_open', 'larger rotational inertia');
    if (id === 'tuck') return __alloT('stem.skatelab.body_note_tuck', 'smaller rotational inertia');
    return __alloT('stem.skatelab.body_note_neutral', 'baseline rotational inertia');
  }
  function windName(id) {
    switch (id) {
      case 'head_strong': return __alloT('stem.skatelab.wind_head_strong', 'Strong headwind');
      case 'head': return __alloT('stem.skatelab.wind_head', 'Headwind');
      case 'tail': return __alloT('stem.skatelab.wind_tail', 'Tailwind');
      case 'tail_strong': return __alloT('stem.skatelab.wind_tail_strong', 'Strong tailwind');
      case 'cross_left': return __alloT('stem.skatelab.wind_cross_left', 'Crosswind left');
      case 'cross_right': return __alloT('stem.skatelab.wind_cross_right', 'Crosswind right');
      default: return __alloT('stem.skatelab.wind_calm', 'Calm');
    }
  }

  function htmlEscape(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function(ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  // Everything a teacher report needs, read from saved toolData only.
  // hideVerdicts: the learner's own copy while the teacher hides answers, so
  // the matched count and the named ideas (which give the verdict away) are left out.
  function reportData(state, hideVerdicts) {
    state = state || {};
    var experiments = logEntriesOf(state.experiments);
    var stats = state.predictionStats || { made: 0, matched: 0 };
    var tally = state.misconceptionTally || {};
    var progress = state.missions || {};
    var cer = state.cer && typeof state.cer === 'object' ? state.cer : {};
    return {
      runs: experiments.slice().sort(function(a, b) { return finite(a.n, 0) - finite(b.n, 0); }).map(function(entry, index) {
        return {
          n: entry.n || index + 1,
          mode: modeName(entry.mode),
          setup: String(entry.setup || ''),
          measured: Number.isFinite(entry.measured) ? Number(entry.measured.toPrecision(6)) : null,
          estimate: Number.isFinite(entry.estimate) ? entry.estimate : null,
          errorPct: Number.isFinite(entry.errorPct) ? Number(entry.errorPct.toPrecision(4)) : null,
          outcome: logEntryOutcome(entry),
          investigation: entry.inv ? (investigationText(entry.inv) || {}).title || entry.inv : ''
        };
      }),
      hideVerdicts: !!hideVerdicts,
      predictions: { made: finite(stats.made, 0), matched: hideVerdicts ? null : finite(stats.matched, 0) },
      ideas: hideVerdicts ? [] : MISCONCEPTION_IDS.filter(function(id) { return finite(tally[id], 0) > 0; }).map(function(id) {
        return { label: misconceptionLabel(id), count: finite(tally[id], 0) };
      }),
      missions: MISSIONS.map(function(mission) {
        var record = progress[mission.id] || {};
        return {
          title: missionText(mission.id).title,
          done: !!record.done,
          tries: finite(record.tries, 0),
          last: record.last ? missionValueText(mission.id, record.last) : ''
        };
      }),
      cer: INVESTIGATIONS.filter(function(investigation) {
        var item = cer[investigation.id];
        return item && (item.claim || item.evidence || item.reasoning);
      }).map(function(investigation) {
        var item = cer[investigation.id];
        return {
          title: investigationText(investigation.id).title,
          claim: String(item.claim || ''),
          evidence: String(item.evidence || ''),
          reasoning: String(item.reasoning || ''),
          checks: (item.checks || []).filter(Boolean).length
        };
      }),
      hypothesis: String(state.hypothesis || '')
    };
  }

  // Several CSV blocks, one per section, separated by a blank line.
  function buildReportCsv(state, hideVerdicts) {
    var data = reportData(state, hideVerdicts);
    var blocks = [];
    blocks.push(buildCsv(
      [{ label: __alloT('stem.skatelab.report_section_runs', 'Runs') }, { label: 'mode' }, { label: 'setup' }, { label: 'measured_ft' },
        { label: 'estimate_ft' }, { label: 'estimate_error_pct' }, { label: 'outcome' }, { label: 'investigation' }],
      data.runs.map(function(run) { return [run.n, run.mode, run.setup, run.measured, run.estimate, run.errorPct, run.outcome, run.investigation]; })));
    blocks.push(buildCsv(
      [{ label: __alloT('stem.skatelab.report_section_predictions', 'Predictions') }, { label: 'made' }, { label: 'matched_model' }],
      [['', data.predictions.made, data.predictions.matched]]));
    blocks.push(buildCsv(
      [{ label: __alloT('stem.skatelab.report_section_ideas', 'Ideas to rethink') }, { label: 'count' }],
      data.ideas.map(function(idea) { return [idea.label, idea.count]; })));
    blocks.push(buildCsv(
      [{ label: __alloT('stem.skatelab.report_section_missions', 'Missions') }, { label: 'complete' }, { label: 'runs_tried' }, { label: 'last_result' }],
      data.missions.map(function(mission) { return [mission.title, mission.done ? 1 : 0, mission.tries, mission.last]; })));
    blocks.push(buildCsv(
      [{ label: __alloT('stem.skatelab.report_section_cer', 'Claim, evidence, reasoning') }, { label: 'claim' }, { label: 'evidence' }, { label: 'reasoning' }, { label: 'rubric_lines_ticked' }],
      data.cer.map(function(item) { return [item.title, item.claim, item.evidence, item.reasoning, item.checks]; })));
    return blocks.join('\r\n\r\n');
  }

  // A self-contained printable page (opened with window.open, then printed
  // from that window, because window.print() on the app is ignored in Canvas).
  function buildReportHtml(state, meta) {
    meta = meta || {};
    var data = reportData(state, meta.hideVerdicts);
    var e = htmlEscape;
    // headingId: the section heading already names the table, so it labels it instead of a second, repeated caption.
    function table(caption, headers, rows, headingId) {
      if (!rows.length) return '<p>' + e(fillTemplate(__alloT('stem.skatelab.report_none', 'No {what} yet.'), { what: caption.toLowerCase() })) + '</p>';
      return (headingId ? '<table aria-labelledby="' + e(headingId) + '">' : '<table><caption>' + e(caption) + '</caption>') + '<thead><tr>' + headers.map(function(head) { return '<th scope="col">' + e(head) + '</th>'; }).join('') +
        '</tr></thead><tbody>' + rows.map(function(row) {
          return '<tr>' + row.map(function(cell) { return '<td>' + e(cell == null ? '—' : cell) + '</td>'; }).join('') + '</tr>';
        }).join('') + '</tbody></table>';
    }
    var title = __alloT('stem.skatelab.report_title', 'Skate Lab report');
    var learner = meta.learner ? fillTemplate(__alloT('stem.skatelab.report_learner', 'Learner: {name}'), { name: meta.learner }) : '';
    var dateText = meta.date ? fillTemplate(__alloT('stem.skatelab.report_date', 'Date: {date}'), { date: meta.date }) : '';
    var _skLang = e(meta.lang || (typeof document !== 'undefined' && document.documentElement && document.documentElement.lang) || 'en');
    var _skRtl = (typeof document !== 'undefined' && document.documentElement && document.documentElement.dir === 'rtl') || /^(?:ar|he|iw|fa|prs|ur|ps|sd|ug|yi|dv|ckb|ku)(?:-|$)/i.test(_skLang);
    var parts = [
      '<!doctype html><html lang="' + _skLang + '"' + (_skRtl ? ' dir="rtl"' : '') + '><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data: blob:; font-src data:; base-uri \'none\'; form-action \'none\'; object-src \'none\'"><meta name="referrer" content="no-referrer"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + e(title) + '</title>',
      '<style>body{font:14px/1.45 system-ui,sans-serif;color:#111;background:#fff;margin:24px;max-width:960px}h1{font-size:1.5rem;margin:0 0 4px}h2{font-size:1.1rem;margin:22px 0 6px;border-bottom:2px solid #333}table{border-collapse:collapse;width:100%;margin:6px 0}caption{text-align:start;font-weight:700;padding:4px 0}th,td{border:1px solid #777;padding:4px 6px;text-align:start;vertical-align:top}th{background:#eee}.meta{color:#333;margin:0}.print{margin:12px 0;padding:8px 14px;font:inherit;font-weight:700;border:2px solid #111;border-radius:6px;background:#fff;color:#111;cursor:pointer}blockquote{margin:4px 0 10px;padding:6px 10px;border-inline-start:4px solid #555;background:#f6f6f6}@media print{.print{display:none}body{margin:0}}</style></head><body>',
      '<h1>' + e(title) + '</h1>',
      learner ? '<p class="meta">' + e(learner) + '</p>' : '',
      dateText ? '<p class="meta">' + e(dateText) + '</p>' : '',
      '<button type="button" class="print" data-allo-print="1">' + e(__alloT('stem.skatelab.report_print', 'Print this report')) + '</button>',
      '<h2 id="sk-report-runs">' + e(__alloT('stem.skatelab.report_section_runs', 'Runs')) + '</h2>',
      table(__alloT('stem.skatelab.report_section_runs', 'Runs'), ['#', __alloT('stem.skatelab.sort_mode', 'Mode'), __alloT('stem.skatelab.log_col_setup', 'Setup'),
        __alloT('stem.skatelab.report_col_measured', 'Measured (ft)'), __alloT('stem.skatelab.report_col_estimate', 'Estimate (ft)'),
        __alloT('stem.skatelab.sort_error', 'Estimate error') + ' (%)', __alloT('stem.skatelab.sort_outcome', 'Outcome'), __alloT('stem.skatelab.report_col_investigation', 'Investigation')],
        // Printed numbers are rounded for reading (2 decimals in feet, 1 in percent); the CSV keeps full precision.
        data.runs.map(function(run) {
          return [run.n, run.mode, run.setup, run.measured == null ? null : rounded(run.measured, 2), run.estimate,
            run.errorPct == null ? null : rounded(run.errorPct, 1), run.outcome, run.investigation];
        }), 'sk-report-runs'),
      '<h2>' + e(__alloT('stem.skatelab.report_section_predictions', 'Predictions')) + '</h2>',
      '<p>' + e(data.hideVerdicts
        ? fillTemplate(__alloT('stem.skatelab.prediction_record_hidden', 'Predictions saved for your teacher: {made}.'), data.predictions)
        : fillTemplate(__alloT('stem.skatelab.prediction_record', 'Predictions checked: {made}. Matched the model: {matched}.'), data.predictions)) + '</p>',
      data.hideVerdicts ? '' : table(__alloT('stem.skatelab.report_section_ideas', 'Ideas to rethink'), [__alloT('stem.skatelab.report_col_idea', 'Idea'), __alloT('stem.skatelab.report_col_count', 'Times')],
        data.ideas.map(function(idea) { return [idea.label, idea.count]; })),
      '<h2 id="sk-report-missions">' + e(__alloT('stem.skatelab.report_section_missions', 'Missions')) + '</h2>',
      table(__alloT('stem.skatelab.report_section_missions', 'Missions'), [__alloT('stem.skatelab.report_col_mission', 'Mission'), __alloT('stem.skatelab.report_col_status', 'Status'),
        __alloT('stem.skatelab.report_col_tries', 'Runs tried'), __alloT('stem.skatelab.report_col_last', 'Last result')],
        data.missions.map(function(mission) {
          return [mission.title, mission.done ? __alloT('stem.skatelab.report_done', 'Complete') : __alloT('stem.skatelab.report_open', 'Not yet'), mission.tries, mission.last];
        }), 'sk-report-missions'),
      '<h2>' + e(__alloT('stem.skatelab.report_section_cer', 'Claim, evidence, reasoning')) + '</h2>',
      data.cer.length ? data.cer.map(function(item) {
        return '<h3>' + e(item.title) + '</h3>' +
          '<p><strong>' + e(__alloT('stem.skatelab.cer_claim', 'Claim')) + ':</strong></p><blockquote>' + e(item.claim || '—') + '</blockquote>' +
          '<p><strong>' + e(__alloT('stem.skatelab.cer_evidence', 'Evidence')) + ':</strong></p><blockquote>' + e(item.evidence || '—') + '</blockquote>' +
          '<p><strong>' + e(__alloT('stem.skatelab.cer_reasoning', 'Reasoning')) + ':</strong></p><blockquote>' + e(item.reasoning || '—') + '</blockquote>' +
          '<p>' + e(fillTemplate(__alloT('stem.skatelab.report_rubric', 'Rubric lines ticked: {n} of 5.'), { n: item.checks })) + '</p>';
      }).join('') : '<p>' + e(__alloT('stem.skatelab.report_no_cer', 'No claim, evidence and reasoning written yet.')) + '</p>',
      data.hypothesis ? '<h2>' + e(__alloT('stem.skatelab.report_hypothesis', 'Hypothesis')) + '</h2><blockquote>' + e(data.hypothesis) + '</blockquote>' : '',
      '</body></html>'
    ];
    return parts.join('');
  }

  // ---------- Sports-labs pass: the result card ----------
  // What happened, in large type, with the physics reason. Every number is
  // read from the finished model run. Returns null when there is nothing to say.
  function runResultCard(sim) {
    if (!sim) return null;
    var good = simulationSuccessful(sim);
    var title = '';
    var detail = '';
    var why = '';
    if (sim.mode === 'halfpipe') {
      var spinMath = fillTemplate(__alloT('stem.skatelab.card_why_spin', 'Spin = spin speed × time in the air: {omega}°/s × {time} s = {spin}°.'), {
        omega: Math.round(finite(sim.airSpinRate, 0)), time: rounded(sim.airTime, 2), spin: Math.round(finite(sim.completed, 0))
      });
      if (sim.outcome === 'no-air') {
        title = sim.endReason === 'time-limit'
          ? __alloT('stem.skatelab.card_title_time_limit', 'Still rolling when the model stopped')
          : __alloT('stem.skatelab.card_title_no_air', 'No air: the rider rocked to a stop');
        detail = fillTemplate(__alloT('stem.skatelab.card_detail_no_air', 'Highest point {top} m · the lip is at {depth} m'), {
          top: rounded(highestPassM(sim), 2), depth: rounded(sim.rampDepthM, 1)
        });
        why = fillTemplate(__alloT('stem.skatelab.card_why_no_air', 'To rise above the lip the rider needs more energy than friction leaves. Friction turned {heat} J into heat, and the pumps added {work} J.'), {
          heat: Math.round(finite(sim.thermalJ, 0)), work: Math.round(finite(sim.riderWorkJ, 0))
        });
      } else if (sim.outcome === 'unsafe-contact') {
        title = __alloT('stem.skatelab.card_title_bail', 'Bail! The board came down sideways');
        detail = fillTemplate(__alloT('stem.skatelab.card_detail_bail', '{spin}° of spin · {error}° away from a clean half-turn'), {
          spin: Math.round(finite(sim.completed, 0)), error: Math.round(finite(sim.contactAlignmentErrorDeg, 0))
        });
        why = spinMath + ' ' + __alloT('stem.skatelab.card_why_bail', 'A safe landing needs a whole number of half-turns: 0°, 180°, 360° and so on.');
      } else if (sim.outcome === 'trick-missed') {
        title = __alloT('stem.skatelab.card_title_trick_missed', 'Safe landing, but not the spin you aimed for');
        detail = fillTemplate(__alloT('stem.skatelab.card_detail_trick_missed', '{spin}° of spin · the target was {target}°'), {
          spin: Math.round(finite(sim.completed, 0)), target: Math.round(finite(sim.rotationTarget, 0))
        });
        why = spinMath + ' ' + __alloT('stem.skatelab.card_why_trick_missed', 'Change the spin speed, the body position or the time in the air to reach the target.');
      } else {
        title = finite(sim.rotationTarget, 0) === 0
          ? __alloT('stem.skatelab.card_title_clean_air', 'Clean air and a safe landing!')
          : __alloT('stem.skatelab.card_title_landed', 'Landed it!');
        detail = fillTemplate(__alloT('stem.skatelab.card_detail_landed', '{air} ft of air · {time} s in the air · {spin}° of spin'), {
          air: rounded(sim.hFt, 1), time: rounded(sim.airTime, 2), spin: Math.round(finite(sim.completed, 0))
        });
        why = fillTemplate(__alloT('stem.skatelab.card_why_landed', 'Energy in: {pe} J from the drop height plus {work} J from pumping. Friction turned {heat} J of it into heat by the end of the run.'), {
          pe: Math.round(finite(sim.startPotentialJ, 0)), work: Math.round(finite(sim.riderWorkJ, 0)), heat: Math.round(finite(sim.thermalJ, 0))
        });
      }
    } else if (sim.mode === 'flat') {
      if (sim.moves) {
        title = fillTemplate(__alloT('stem.skatelab.card_title_flat', 'Rolled {distance} m, then stopped'), { distance: rounded(sim.stopDistanceM, 1) });
        detail = fillTemplate(__alloT('stem.skatelab.card_detail_flat', 'Top speed {speed} mph · friction force {friction} N'), {
          speed: rounded(sim.topSpeedMph, 1), friction: rounded(sim.frictionN, 1)
        });
        why = fillTemplate(__alloT('stem.skatelab.card_why_flat', 'The push gave the rider {ke} J of motion energy. Friction turned all of it into heat, a little with every meter.'), {
          ke: Math.round(finite(sim.topKineticJ, 0))
        });
      } else {
        title = __alloT('stem.skatelab.card_title_flat_still', 'The rider did not move');
        detail = fillTemplate(__alloT('stem.skatelab.card_detail_flat_still', 'Push {push} N · friction can hold back {friction} N'), {
          push: Math.round(finite(sim.pushForceN, 0)), friction: rounded(sim.frictionN, 1)
        });
        why = __alloT('stem.skatelab.card_why_flat_still', 'The push was smaller than the friction force, so there was no net force forward.');
      }
    } else {
      var rangeAndGap = fillTemplate(__alloT('stem.skatelab.card_detail_gap', '{range} ft jump · {gap} ft gap'), {
        range: rounded(sim.rangeFt, 1), gap: rounded(sim.gapFt, 0)
      });
      if (sim.outcome === 'solver-limit') return null;
      if (sim.outcome === 'fell-short' || sim.outcome === 'platform-face') {
        title = sim.outcome === 'platform-face'
          ? __alloT('stem.skatelab.card_title_face', 'Hit the front of the platform')
          : __alloT('stem.skatelab.card_title_short', 'Fell short of the landing');
        detail = rangeAndGap;
        why = __alloT('stem.skatelab.card_why_short', 'The jump was shorter than the gap. Range grows quickly with take-off speed: close to speed times speed.');
      } else if (sim.outcome === 'overshot') {
        title = __alloT('stem.skatelab.card_title_overshot', 'Too far: past the landing zone');
        detail = rangeAndGap;
        why = fillTemplate(__alloT('stem.skatelab.card_why_overshot', 'The landing zone is {zone} ft long, starting at the far edge of the gap. Less take-off speed makes a shorter jump.'), {
          zone: rounded(finite(sim.landingZoneM, 0) * M2FT, 1)
        });
      } else if (sim.outcome === 'off-lane' || sim.outcome === 'fell-off-platform') {
        title = sim.outcome === 'off-lane'
          ? __alloT('stem.skatelab.card_title_off_lane', 'Pushed sideways out of the lane')
          : __alloT('stem.skatelab.card_title_off_platform', 'Missed the platform');
        detail = rangeAndGap + ' · ' + fillTemplate(__alloT('stem.skatelab.card_detail_drift', '{drift} ft of sideways drift'), { drift: rounded(Math.abs(finite(sim.crossDriftFt, 0)), 1) });
        why = __alloT('stem.skatelab.card_why_off_lane', 'A crosswind pushes on the rider for the whole flight, so more time in the air means more drift.');
      } else {
        title = __alloT('stem.skatelab.card_title_gap_landed', 'Cleared the gap!');
        detail = rangeAndGap + ' · ' + fillTemplate(__alloT('stem.skatelab.card_detail_gap_load', 'peak landing load {load} g'), { load: rounded(getLandingPeakG(sim), 1) });
        why = fillTemplate(__alloT('stem.skatelab.card_why_gap_landed', 'Take-off speed and angle set the range. Bending the legs over {absorption} m spreads the stop out, which keeps the landing force down.'), {
          absorption: rounded(sim.landingCompressionM, 2)
        });
      }
    }
    return { tone: good ? 'good' : 'miss', title: title, detail: detail, why: why };
  }

  // One-variable changes to try after this run. Each is a question for the
  // learner to predict and test, never a promise about the result.
  function nextStepIdeas(sim) {
    if (!sim) return [];
    var ideas = [];
    function add(id, label, patch) { ideas.push({ id: id, label: label, patch: patch }); }
    var mass = finite(sim.riderMassKg, RIDER_KG);
    var heavier = Math.min(110, Math.round(mass) + 20);
    var heavierLabel = fillTemplate(__alloT('stem.skatelab.idea_heavier', 'A {mass} kg rider'), { mass: heavier });
    if (sim.mode === 'halfpipe') {
      var pumps = finite(sim.pumps, 0);
      var surfaceId = sim.surface && sim.surface.id;
      var bodyId = sim.bodyPosition && sim.bodyPosition.id;
      if (sim.outcome === 'no-air') {
        if (pumps < 6) add('pump_more', __alloT('stem.skatelab.idea_pump_more', 'One more pump'), { pumps: pumps + 1 });
        if (sim.pumpTiming && sim.pumpTiming.id !== 'bottom' && pumps > 0) add('pump_bottom', __alloT('stem.skatelab.idea_pump_bottom', 'Pump at the bottom'), { pumpTimingId: 'bottom' });
        if (finite(sim.dropHeightM, 0) < finite(sim.rampDepthM, 0) - 0.05) add('drop_higher', __alloT('stem.skatelab.idea_drop_higher', 'Start at the top of the ramp'), { dropHeightM: Math.round(sim.rampDepthM * 10) / 10 });
        if (surfaceId !== 'wax') add('wax', __alloT('stem.skatelab.idea_wax', 'A waxed surface'), { surfaceId: 'wax' });
      } else if (sim.outcome === 'unsafe-contact' || sim.outcome === 'trick-missed') {
        var nearest = clamp(Math.round(finite(sim.completed, 0) / 180) * 180, 0, 720);
        if (sim.outcome === 'trick-missed' && nearest !== finite(sim.rotationTarget, 0)) {
          add('target_match', fillTemplate(__alloT('stem.skatelab.idea_target', 'Aim for a {target}° spin'), { target: nearest }), { rotationTarget: nearest });
        }
        if (finite(sim.completed, 0) < finite(sim.rotationTarget, 0)) {
          if (bodyId !== 'tuck') add('tuck', __alloT('stem.skatelab.idea_tuck', 'Tuck in'), { bodyPositionId: 'tuck' });
          if (pumps < 6) add('pump_more', __alloT('stem.skatelab.idea_pump_more', 'One more pump'), { pumps: pumps + 1 });
        } else {
          if (bodyId !== 'open') add('open', __alloT('stem.skatelab.idea_open', 'Open the body up'), { bodyPositionId: 'open' });
          if (pumps > 0) add('pump_less', __alloT('stem.skatelab.idea_pump_less', 'One pump fewer'), { pumps: pumps - 1 });
        }
      } else {
        if (Math.abs(finite(sim.gravity, G) - 1.62) > 0.01) add('moon', __alloT('stem.skatelab.idea_moon', 'The same ride on the Moon'), { gravity: 1.62 });
        if (pumps > 0) add('no_pumps', __alloT('stem.skatelab.idea_no_pumps', 'No pumps at all'), { pumps: 0 });
        if (surfaceId !== 'rough') add('rough', __alloT('stem.skatelab.idea_rough', 'A rough surface'), { surfaceId: 'rough' });
        if (heavier > mass) add('heavier', heavierLabel, { riderMassKg: heavier });
      }
    } else if (sim.mode === 'flat') {
      var flatSurface = sim.surface && sim.surface.id;
      if (flatSurface !== 'wax') add('wax', __alloT('stem.skatelab.idea_wax', 'A waxed surface'), { surfaceId: 'wax' });
      if (flatSurface !== 'rough') add('rough', __alloT('stem.skatelab.idea_rough', 'A rough surface'), { surfaceId: 'rough' });
      if (finite(sim.pushForceN, 0) <= 200) add('double_push', __alloT('stem.skatelab.idea_double_push', 'Push twice as hard'), { pushForceN: Math.round(sim.pushForceN) * 2 });
      if (heavier > mass) add('heavier', heavierLabel, { riderMassKg: heavier });
    } else {
      var speed = finite(sim.speedMph, 0);
      var angle = finite(sim.angleDeg, 0);
      var windId = sim.wind && sim.wind.id;
      if (sim.outcome === 'fell-short' || sim.outcome === 'platform-face') {
        if (speed <= 30) add('speed_up', __alloT('stem.skatelab.idea_speed_up', '2 mph faster'), { speedMph: speed + 2 });
        if (angle <= 35) add('angle_up', __alloT('stem.skatelab.idea_angle_up', 'A ramp 5° steeper'), { angleDeg: angle + 5 });
        else if (angle >= 55) add('angle_down', __alloT('stem.skatelab.idea_angle_down', 'A ramp 5° flatter'), { angleDeg: angle - 5 });
      } else if (sim.outcome === 'overshot') {
        if (speed >= 10) add('speed_down', __alloT('stem.skatelab.idea_speed_down', '2 mph slower'), { speedMph: speed - 2 });
        if (angle >= 15 && angle <= 45) add('angle_down', __alloT('stem.skatelab.idea_angle_down', 'A ramp 5° flatter'), { angleDeg: angle - 5 });
      } else if (sim.outcome === 'off-lane' || sim.outcome === 'fell-off-platform') {
        if (windId !== 'calm') add('calm', __alloT('stem.skatelab.idea_calm', 'Calm air'), { windId: 'calm' });
        if (speed >= 10) add('speed_down', __alloT('stem.skatelab.idea_speed_down', '2 mph slower'), { speedMph: speed - 2 });
      } else {
        add(sim.airDrag ? 'drag_off' : 'drag_on', sim.airDrag
          ? __alloT('stem.skatelab.idea_drag_off', 'No air drag')
          : __alloT('stem.skatelab.idea_drag_on', 'Air drag turned on'), { airDrag: !sim.airDrag });
        if (finite(sim.landingCompressionM, 0) < 0.75) add('soft', __alloT('stem.skatelab.idea_soft', 'Bend the legs more on landing'), { landingCompressionM: 0.8 });
        if (windId === 'calm' && sim.airDrag) add('crosswind', __alloT('stem.skatelab.idea_crosswind', 'A crosswind'), { windId: 'cross_right' });
        if (Math.abs(finite(sim.gravity, G) - 3.71) > 0.01) add('mars', __alloT('stem.skatelab.idea_mars', 'The same jump on Mars'), { gravity: 3.71 });
      }
    }
    return ideas;
  }

  // Missions in a path from the gentlest to the hardest, per mode.
  var MISSION_PATH = ['fewest_pumps', 'small_drop_air', 'moon_hang', 'tuck_360', 'spin_540',
    'flat_target', 'rough_stop', 'gap_drag', 'soft_landing', 'crosswind_lane'];
  // The next unfinished mission: this mode first, then any mode. skip(id) can rule a mission out.
  function nextMissionId(mode, missionState, skip) {
    missionState = missionState || {};
    var open = MISSION_PATH.filter(function(id) {
      return !!getMission(id) && !(missionState[id] && missionState[id].done) && !(typeof skip === 'function' && skip(id));
    });
    for (var i = 0; i < open.length; i++) if (getMission(open[i]).mode === mode) return open[i];
    return open.length ? open[0] : null;
  }

  // The part of a run worth watching slowly: the air on the halfpipe, the flight over the gap.
  function slowReplayWindow(sim) {
    if (!sim || !(finite(sim.motionDuration, 0) > 0)) return null;
    var duration = sim.motionDuration;
    if (sim.mode === 'halfpipe' && sim.hasAir) {
      return { from: clamp((sim.rollTime - 0.25) / duration, 0, 1), to: clamp((finite(sim.airLandingTime, sim.rollTime + sim.airTime) + 0.3) / duration, 0, 1) };
    }
    if (sim.mode === 'gap') {
      return { from: clamp((sim.approachTime - 0.15) / duration, 0, 1), to: 1 };
    }
    return null;
  }

  // Where "Skip to the air" jumps the playback to: a little before takeoff, on
  // a halfpipe run that has an air, and only when that skips a real wait (2 s
  // or more of model time). Null for every other run. Playback carries on from
  // there to the end, so the run finishes, logs and scores as an unskipped run does.
  function skipToAirProgress(sim) {
    if (!sim || sim.mode !== 'halfpipe' || !sim.hasAir) return null;
    var duration = finite(sim.motionDuration, 0);
    var lead = finite(sim.rollTime, 0) - 0.8;
    if (!(duration > 0) || lead < 2) return null;
    return clamp(lead / duration, 0, 1);
  }

  var DEFAULTS = {
    mode: 'halfpipe',
    viewMode: '2d',
    vehicle: 'skate',
    gravity: G,
    surfaceId: 'standard',
    windId: 'calm',
    riderMassKg: RIDER_KG,
    rampDepthM: 2.4,
    dropHeightM: 2.4,
    pumpTimingId: 'bottom',
    landingCompressionM: LANDING_COMPRESSION_M,
    bodyPositionId: 'neutral',
    airDrag: true,
    pumps: 3,
    rotationTarget: 180,
    spinRate: 210,
    speedMph: 17,
    angleDeg: 35,
    gapFt: 15,
    pushForceN: 200,
    cameraAzimuth: 38,
    playbackSpeed: 1,
    showVectors: true,
    showTrail: true,
    showEnergy: true,
    // Predict first is on by default (P3-1); one switch turns it off.
    estimateChallenge: true,
    estimateValue: '',
    // The setup signature the estimate was typed for: a new setup needs a new one.
    estimateSignature: '',
    hypothesis: '',
    prediction: null,
    predictionResult: null,
    predictionStats: { made: 0, matched: 0 },
    misconceptionTally: {},
    logView: { x: '', y: '', group: 'none', sort: 'id', dir: 'desc' },
    activeInvestigation: null,
    cer: {},
    // Stage C: mission progress { id: { done, tries, last } }, the hang-time
    // guess { value, signature }, Moon setups already revealed (hashes), the
    // explanation level, sound and narration switches, step mode, and the
    // teacher settings { locks, assign, hideAnswers }.
    missions: {},
    activeMission: null,
    missionGuess: null,
    moonSeen: [],
    scaffoldLevel: 'auto',
    narrate: false,
    sonify: false,
    stepMode: false,
    teacher: null,
    // Run records hold inputs and a summary only; paths are recomputed.
    lastResult: null,
    lastSim: null,
    previousSim: null,
    experiments: [],
    stats: { runs: 0, successful: 0, withinTen: 0 },
    // Quest evidence: only views and surfaces used in completed runs count.
    runViews: {},
    runSurfaces: {},
    estimateCredits: [],
    xpCredits: []
  };

  function rounded(value, digits) {
    return finite(value, 0).toFixed(digits == null ? 1 : digits);
  }

  // Accepts a live simulation, a slim run record, or a legacy saved object.
  function asSimulation(candidate) {
    return hydrateSim(candidate);
  }

  function isComparableSimulation(candidate) {
    var model = asSimulation(candidate);
    return !!model && Number.isFinite(model.motionDuration) && model.motionDuration > 0;
  }

  function simulationSignature(candidate) {
    var model = asSimulation(candidate);
    if (!model) return '';
    if (model.mode === 'halfpipe') {
      return [
        model.mode,
        rounded(model.pumps, 4),
        model.pumpTiming && model.pumpTiming.id,
        rounded(model.dropHeightM, 4),
        rounded(model.gravity, 4),
        rounded(model.riderMassKg, 4),
        rounded(model.rampDepthM, 4),
        rounded(model.rotationTarget, 4),
        rounded(model.spinRate, 4),
        model.vehicle && model.vehicle.id,
        model.surface && model.surface.id,
        model.bodyPosition && model.bodyPosition.id
      ].join('|');
    }
    if (model.mode === 'flat') {
      return [
        model.mode,
        rounded(model.pushForceN, 4),
        rounded(model.gravity, 4),
        rounded(model.riderMassKg, 4),
        model.vehicle && model.vehicle.id,
        model.surface && model.surface.id
      ].join('|');
    }
    return [
      model.mode,
      rounded(model.speedMph, 4),
      rounded(model.angleDeg, 4),
      rounded(model.gapFt, 4),
      rounded(model.gravity, 4),
      rounded(model.riderMassKg, 4),
      rounded(model.landingCompressionM, 4),
      model.airDrag ? 'drag' : 'ideal',
      model.vehicle && model.vehicle.id,
      model.wind && model.wind.id
    ].join('|');
  }

  // Short stable id for a setup, used to credit XP once per distinct setup.
  function signatureHash(text) {
    var hash = 2166136261;
    text = String(text || '');
    for (var index = 0; index < text.length; index++) {
      hash ^= text.charCodeAt(index);
      hash = Math.imul ? Math.imul(hash, 16777619) : (hash * 16777619) | 0;
    }
    return (hash >>> 0).toString(16);
  }

  function simulationSuccessful(candidate) {
    if (!candidate) return false;
    return typeof candidate.runSuccessful === 'boolean'
      ? candidate.runSuccessful
      : !!candidate.landed;
  }

  function signedDelta(value, digits, unit) {
    var threshold = Math.pow(10, -(digits == null ? 1 : digits)) * 0.5;
    var cleaned = Math.abs(finite(value, 0)) < threshold ? 0 : finite(value, 0);
    return (cleaned > 0 ? '+' : '') + rounded(cleaned, digits) + (unit || '');
  }

  function simulationInputChanges(current, previous) {
    current = asSimulation(current);
    previous = asSimulation(previous);
    if (!isComparableSimulation(current) || !isComparableSimulation(previous) ||
        current.mode !== previous.mode) return [];

    function objectText(key, value) {
      if (!value) return __alloT('stem.skatelab.change_unknown', 'unknown');
      if (key === 'vehicle') return vehicleName(value.id);
      if (key === 'surface') return surfaceLabel(value.id);
      if (key === 'bodyPosition') return bodyPositionLabel(value.id);
      if (key === 'wind') return windName(value.id);
      return String(value.label || value.id || value);
    }
    var gravityLabel = __alloT('stem.skatelab.change_gravity', 'Gravity');
    var massLabel = __alloT('stem.skatelab.change_mass', 'Rider mass');
    var rideLabel = __alloT('stem.skatelab.change_ride', 'Ride');
    var surfaceText = __alloT('stem.skatelab.change_surface', 'Surface');

    var definitions = current.mode === 'halfpipe' ? [
      { key: 'pumps', label: __alloT('stem.skatelab.change_pumps', 'Pumps'), digits: 0, unit: '', value: function(model) { return model.pumps; } },
      { key: 'pumpTiming', label: __alloT('stem.skatelab.change_pump_timing', 'Pump timing'), value: function(model) { return pumpTimingLabel(model.pumpTiming && model.pumpTiming.id); } },
      { key: 'dropHeightM', label: __alloT('stem.skatelab.change_drop_height', 'Drop-in height'), digits: 1, unit: ' m', value: function(model) { return model.dropHeightM; } },
      { key: 'gravity', label: gravityLabel, digits: 2, unit: ' m/s²', value: function(model) { return model.gravity; } },
      { key: 'riderMassKg', label: massLabel, digits: 0, unit: ' kg', value: function(model) { return model.riderMassKg; } },
      { key: 'rampDepthM', label: __alloT('stem.skatelab.change_ramp_depth', 'Ramp depth'), digits: 1, unit: ' m', value: function(model) { return model.rampDepthM; } },
      { key: 'rotationTarget', label: __alloT('stem.skatelab.change_rotation_target', 'Rotation target'), digits: 0, unit: '°', value: function(model) { return model.rotationTarget; } },
      { key: 'spinRate', label: __alloT('stem.skatelab.change_spin_rate', 'Spin rate'), digits: 0, unit: '°/s', value: function(model) { return model.spinRate; } },
      { key: 'vehicle', label: rideLabel, value: function(model) { return objectText('vehicle', model.vehicle); } },
      { key: 'surface', label: surfaceText, value: function(model) { return objectText('surface', model.surface); } },
      { key: 'bodyPosition', label: __alloT('stem.skatelab.change_body_position', 'Body position'), value: function(model) { return objectText('bodyPosition', model.bodyPosition); } }
    ] : (current.mode === 'flat' ? [
      { key: 'pushForceN', label: __alloT('stem.skatelab.change_push_force', 'Push force'), digits: 0, unit: ' N', value: function(model) { return model.pushForceN; } },
      { key: 'gravity', label: gravityLabel, digits: 2, unit: ' m/s²', value: function(model) { return model.gravity; } },
      { key: 'riderMassKg', label: massLabel, digits: 0, unit: ' kg', value: function(model) { return model.riderMassKg; } },
      { key: 'vehicle', label: rideLabel, value: function(model) { return objectText('vehicle', model.vehicle); } },
      { key: 'surface', label: surfaceText, value: function(model) { return objectText('surface', model.surface); } }
    ] : [
      { key: 'speedMph', label: __alloT('stem.skatelab.change_speed', 'Takeoff speed'), digits: 0, unit: ' mph', value: function(model) { return model.speedMph; } },
      { key: 'angleDeg', label: __alloT('stem.skatelab.change_angle', 'Ramp angle'), digits: 0, unit: '°', value: function(model) { return model.angleDeg; } },
      { key: 'gapFt', label: __alloT('stem.skatelab.change_gap', 'Gap distance'), digits: 0, unit: ' ft', value: function(model) { return model.gapFt; } },
      { key: 'gravity', label: gravityLabel, digits: 2, unit: ' m/s²', value: function(model) { return model.gravity; } },
      { key: 'riderMassKg', label: massLabel, digits: 0, unit: ' kg', value: function(model) { return model.riderMassKg; } },
      { key: 'landingCompressionM', label: __alloT('stem.skatelab.change_absorption', 'Landing absorption'), digits: 2, unit: ' m', value: function(model) { return model.landingCompressionM; } },
      { key: 'airDrag', label: __alloT('stem.skatelab.change_air_drag', 'Air drag'), value: function(model) {
        return model.airDrag ? __alloT('stem.skatelab.value_on', 'on') : __alloT('stem.skatelab.value_off', 'off');
      } },
      { key: 'vehicle', label: rideLabel, value: function(model) { return objectText('vehicle', model.vehicle); } },
      { key: 'wind', label: __alloT('stem.skatelab.change_wind', 'Wind'), value: function(model) { return objectText('wind', model.wind); } }
    ]);

    return definitions.reduce(function(changes, definition) {
      var currentValue = definition.value(current);
      var previousValue = definition.value(previous);
      var numeric = Number.isFinite(currentValue) && Number.isFinite(previousValue);
      var changed = numeric
        ? Math.abs(currentValue - previousValue) > 0.000001
        : currentValue !== previousValue;
      if (!changed) return changes;
      function format(value) {
        return numeric
          ? rounded(value, definition.digits == null ? 1 : definition.digits) + (definition.unit || '')
          : String(value);
      }
      changes.push({
        key: definition.key,
        label: definition.label,
        numeric: numeric,
        previousValue: previousValue,
        currentValue: currentValue,
        previousText: format(previousValue),
        currentText: format(currentValue)
      });
      return changes;
    }, []);
  }

  function describeSimulationChange(current, previous, isMeasured) {
    current = asSimulation(current);
    previous = asSimulation(previous);
    var changes = simulationInputChanges(current, previous);
    if (!changes.length) return '';
    var first = changes[0];
    var introduction;
    var values = {
      label: first.label,
      from: first.previousText,
      to: first.currentText
    };
    if (changes.length === 1) {
      if (first.numeric) {
        introduction = fillTemplate(first.currentValue > first.previousValue
          ? (isMeasured
            ? __alloT('stem.skatelab.change_one_up_result', 'One-variable result: {label} increased from {from} to {to}. ')
            : __alloT('stem.skatelab.change_one_up_prediction', 'One-variable prediction: {label} increased from {from} to {to}. '))
          : (isMeasured
            ? __alloT('stem.skatelab.change_one_down_result', 'One-variable result: {label} decreased from {from} to {to}. ')
            : __alloT('stem.skatelab.change_one_down_prediction', 'One-variable prediction: {label} decreased from {from} to {to}. ')), values);
      } else {
        introduction = fillTemplate(isMeasured
          ? __alloT('stem.skatelab.change_one_result', 'One-variable result: {label} changed from {from} to {to}. ')
          : __alloT('stem.skatelab.change_one_prediction', 'One-variable prediction: {label} changed from {from} to {to}. '), values);
      }
    } else {
      var labels = changes.slice(0, 3).map(function(change) { return change.label.toLowerCase(); });
      introduction = fillTemplate(isMeasured
        ? __alloT('stem.skatelab.change_many_result', 'Combined-input result: multiple inputs changed ({labels}{more}), so treat these as combined effects rather than a one-variable cause. ')
        : __alloT('stem.skatelab.change_many_prediction', 'Combined-input prediction: multiple inputs changed ({labels}{more}), so treat these as combined effects rather than a one-variable cause. '), {
        labels: labels.join(', '),
        more: changes.length > 3
          ? fillTemplate(__alloT('stem.skatelab.change_plus_more', ', plus {n} more'), { n: changes.length - 3 })
          : ''
      });
    }

    if (current.mode === 'halfpipe') {
      var rotationDelta = signedDelta(current.completed - previous.completed, 0, '°');
      var contactDelta = signedDelta(current.contactAlignmentErrorDeg - previous.contactAlignmentErrorDeg, 1, '°');
      if (changes.length === 1 && first.key === 'rotationTarget') {
        return introduction + fillTemplate(__alloT('stem.skatelab.change_target_only', 'The requested goal changes the success criterion, not the takeoff motion; modeled rotation changed {rotation} and contact-angle error changed {contact}.'), {
          rotation: rotationDelta, contact: contactDelta });
      }
      if (changes.length === 1 &&
          (first.key === 'bodyPosition' || first.key === 'spinRate')) {
        return introduction + fillTemplate(__alloT('stem.skatelab.change_spin', 'Modeled rotation changed {rotation}; air height changed {air}; contact-angle error changed {contact}.'), {
          rotation: rotationDelta, air: signedDelta(current.hFt - previous.hFt, 1, ' ft'), contact: contactDelta });
      }
      return introduction + fillTemplate(__alloT('stem.skatelab.change_halfpipe', 'Air height changed {air}; peak transition load changed {load}; modeled rotation changed {rotation}.'), {
        air: signedDelta(current.hFt - previous.hFt, 1, ' ft'),
        load: signedDelta(current.peakNormalG - previous.peakNormalG, 1, ' g'),
        rotation: rotationDelta
      }) +
        fillTemplate(__alloT('stem.skatelab.change_work_heat', ' Work by the rider changed {work}; heat from friction changed {heat}.'), {
          work: signedDelta(current.riderWorkJ - previous.riderWorkJ, 0, ' J'),
          heat: signedDelta(current.thermalJ - previous.thermalJ, 0, ' J')
        });
    }
    if (current.mode === 'flat') {
      return introduction + fillTemplate(__alloT('stem.skatelab.change_flat',
        'Top speed changed {speed}; stopping distance changed {distance}; friction force changed {friction}.'), {
        speed: signedDelta(current.topSpeedMph - previous.topSpeedMph, 1, ' mph'),
        distance: signedDelta(current.stopDistanceM - previous.stopDistanceM, 1, ' m'),
        friction: signedDelta(current.frictionN - previous.frictionN, 1, ' N')
      });
    }

    if (changes.length === 1 && first.key === 'landingCompressionM') {
      if (!current.hasLandingContact || !previous.hasLandingContact) {
        return introduction + __alloT('stem.skatelab.change_absorption_missed', 'At least one setup missed supported deck contact, so a landing-load comparison is not available.');
      }
      return introduction + fillTemplate(__alloT('stem.skatelab.change_absorption_load', 'Peak supported load changed {load}; contact-pulse duration changed {time}.'), {
        load: signedDelta(getLandingPeakG(current) - getLandingPeakG(previous), 1, ' g'),
        time: signedDelta(current.landingStopTimeS - previous.landingStopTimeS, 2, ' s')
      });
    }
    if (changes.length === 1 && first.key === 'gapFt') {
      return introduction + fillTemplate(__alloT('stem.skatelab.change_gap_width', 'The modeled trajectory range changed {range}, while platform clearance changed {clearance}. Outcome: {outcome}.'), {
        range: signedDelta(current.rangeFt - previous.rangeFt, 1, ' ft'),
        clearance: signedDelta((current.clearance - previous.clearance) * M2FT, 1, ' ft'),
        outcome: current.outcome ? outcomeName(current.outcome) : __alloT('stem.skatelab.change_unresolved', 'unresolved')
      });
    }
    if (changes.length === 1 && first.key === 'wind') {
      return introduction + fillTemplate(__alloT('stem.skatelab.change_wind_effect', 'Range changed {range}; lateral drift changed {drift}.'), {
        range: signedDelta(current.rangeFt - previous.rangeFt, 1, ' ft'),
        drift: signedDelta(Math.abs(current.crossDriftFt) - Math.abs(previous.crossDriftFt), 1, ' ft')
      });
    }
    var gapSummary = introduction + fillTemplate(__alloT('stem.skatelab.change_gap_summary', 'Range changed {range}; apex height changed {apex}.'), {
      range: signedDelta(current.rangeFt - previous.rangeFt, 1, ' ft'),
      apex: signedDelta(current.peakFt - previous.peakFt, 1, ' ft')
    });
    if (current.hasLandingContact && previous.hasLandingContact) {
      gapSummary += fillTemplate(__alloT('stem.skatelab.change_gap_load', ' Peak supported load changed {load}.'), {
        load: signedDelta(getLandingPeakG(current) - getLandingPeakG(previous), 1, ' g')
      });
    } else {
      gapSummary += __alloT('stem.skatelab.change_gap_no_load', ' A supported landing-load comparison is unavailable because at least one setup missed the deck.');
    }
    return gapSummary;
  }

  function phaseLearningText(sim, sample) {
    if (!sim || !sample) return '';
    var phase = String(sample.phase || '');
    if (sim.mode === 'flat') {
      if (phase === 'pushing off') {
        return fillTemplate(__alloT('stem.skatelab.learn_flat_push',
          'Newton’s third law: your foot pushes the ground backward with {push} N, so the ground pushes you forward with {push} N. Net force {net} N gives a = F/m = {accel} m/s².'), {
          push: Math.round(sample.pushForceN),
          net: rounded(sample.netForceN, 1),
          accel: rounded(sample.accelerationMps2, 2)
        });
      }
      if (phase === 'coasting') {
        return fillTemplate(__alloT('stem.skatelab.learn_flat_coast',
          'Newton’s first law: with no push, only friction ({friction} N) acts along the ground, so you slow at a constant rate. Kinetic energy lost so far {lost} J equals μ·m·g·d = {heat} J.'), {
          friction: rounded(sample.frictionForceN, 1),
          lost: Math.round(sample.coastKineticLostJ),
          heat: Math.round(sample.coastFrictionWorkSoFarJ)
        });
      }
      if (phase === 'not moving') {
        return fillTemplate(__alloT('stem.skatelab.learn_flat_no_motion',
          'The push ({push} N) is not larger than rolling friction ({friction} N), so the forces balance and the rider stays still.'), {
          push: Math.round(sim.pushForceN),
          friction: rounded(sim.frictionN, 1)
        });
      }
      return fillTemplate(__alloT('stem.skatelab.learn_flat_stopped',
        'Stopped after {distance} m. Every joule of push work ({work} J) became heat from rolling friction: μ·m·g·d = {heat} J.'), {
        distance: rounded(sim.stopDistanceM, 2),
        work: Math.round(sim.riderWorkJ),
        heat: Math.round(sim.thermalJ)
      });
    }
    if (sim.mode === 'halfpipe') {
      if (phase === 'rolling back down') {
        return __alloT('stem.skatelab.learn_rolling_back',
          'Gravity pulls the rider back down the wall. Rolling friction (μN) keeps turning a little motion energy into heat on every pass.');
      }
      if (phase === 'rocked to a stop') {
        return fillTemplate(__alloT('stem.skatelab.learn_rocked_stop',
          'Each pass ended a little lower until the rider stopped. All {start} J of starting height energy (plus {work} J of rider work) became heat.'), {
          start: Math.round(sim.startPotentialJ),
          work: Math.round(sim.riderWorkJ)
        });
      }
      if (phase === 'model time limit reached') {
        return __alloT('stem.skatelab.learn_time_limit',
          'The model stopped at its time limit while the rider was still rolling.');
      }
      if (phase === 'dropping in') {
        return __alloT('stem.skatelab.learn_dropping_in', 'Gravity converts height into speed; surface loss reduces the mechanical energy that reaches the bottom.');
      }
      if (phase === 'compressing at the bottom' || phase === 'compressing on the return') {
        return __alloT('stem.skatelab.learn_compressing', 'Speed and tight curvature combine here, so the surface-normal load reaches a local maximum.');
      }
      if (phase === 'driving up the wall' || phase === 'driving down the return wall') {
        return __alloT('stem.skatelab.learn_climbing', 'Kinetic energy is converting back into gravitational potential energy as the rider climbs.');
      }
      if (phase === 'rising' || phase === 'at the apex' || phase === 'falling' ||
          phase === 'approaching contact') {
        return phase === 'at the apex'
          ? __alloT('stem.skatelab.learn_halfpipe_apex', 'Vertical velocity is momentarily near zero, but gravity still accelerates the rider downward.')
          : __alloT('stem.skatelab.learn_halfpipe_flight', 'The rider is in free flight: support load is zero, while body position changes angular speed.');
      }
      if (phase === 'unsafe contact — simulation stopped') {
        return __alloT('stem.skatelab.learn_unsafe', 'Terrain contact occurred without safe tangent alignment, so no support impulse or return path is invented.');
      }
      if (phase === 're-entering the wall') {
        return __alloT('stem.skatelab.learn_reentry', 'Safe tangent alignment lets the wall begin redirecting the rider into the transition.');
      }
      return __alloT('stem.skatelab.learn_redirecting', 'The surface is redirecting the rider toward the bottom while normal load rises with speed and curvature.');
    }

    if (phase === 'approaching the ramp') {
      return __alloT('stem.skatelab.learn_approach', 'Takeoff speed and ramp angle set the horizontal and vertical launch-velocity components.');
    }
    var aerodynamicEvidence = sim.airDrag
      ? fillTemplate(__alloT('stem.skatelab.learn_aero', ' Net aerodynamic change so far is {net}: moving-air work {wind} minus {loss} J transferred to the wake and turbulence.'), {
        net: signedDelta(sample.aerodynamicNetWorkJ, 0, ' J'),
        wind: signedDelta(sample.windWorkJ, 0, ' J'),
        loss: Math.round(sample.aerodynamicDissipationJ)
      })
      : __alloT('stem.skatelab.learn_aero_ideal', ' In the ideal-air model, moving-air work and aerodynamic dissipation are both zero.');
    if (phase === 'rising') {
      return __alloT('stem.skatelab.learn_gap_rising', 'Gravity reduces vertical speed; aerodynamic force changes horizontal, vertical, and lateral motion.') +
        aerodynamicEvidence;
    }
    if (phase === 'at the apex') {
      return __alloT('stem.skatelab.learn_gap_apex', 'Vertical velocity is near zero at the apex, while horizontal and lateral motion continue.') +
        aerodynamicEvidence;
    }
    if (phase === 'falling') {
      return __alloT('stem.skatelab.learn_gap_falling', 'Gravity increases downward speed; the terrain event, not deck height alone, determines contact.') +
        aerodynamicEvidence;
    }
    if (phase === 'platform contact') {
      return fillTemplate(__alloT('stem.skatelab.learn_platform_contact', 'The board is supported at deck height while the rider’s center of mass still moves downward at {speed} m/s; the surface begins redirecting that vertical momentum. Flight ended with a net aerodynamic change of {net}.'), {
        speed: rounded(Math.abs(sample.comVerticalVelocityMps), 2),
        net: signedDelta(sample.aerodynamicNetWorkJ, 0, ' J')
      });
    }
    if (phase === 'absorbing the landing') {
      return fillTemplate(__alloT('stem.skatelab.learn_absorbing', 'The board stays on the deck while the rider’s center of mass has moved {moved} of {total} m downward; {speed} m/s remains under a {load} g support load.'), {
        moved: rounded(sample.comCompressionM, 2),
        total: rounded(sim.landingCompressionM, 2),
        speed: rounded(Math.abs(sample.comVerticalVelocityMps), 2),
        load: rounded(sample.normalG, 1)
      });
    }
    if (phase === 'contact pulse complete') {
      return fillTemplate(__alloT('stem.skatelab.learn_pulse_complete', 'The board remains supported and modeled COM compression has reached {moved} m; vertical speed is zero. Rebound, braking, and rolling resistance are outside this model.'), {
        moved: rounded(sample.comCompressionM, 2)
      });
    }
    if (phase === 'hit the platform face') {
      return __alloT('stem.skatelab.learn_platform_face', 'The platform face is terrain contact without deck support; its impact response is not modeled.');
    }
    if (phase === 'model limit reached') {
      return __alloT('stem.skatelab.learn_model_limit', 'The safety horizon ended before terrain contact could be resolved, so no landing claim is made.');
    }
    return __alloT('stem.skatelab.learn_missed', 'The trajectory missed supported terrain, so the model reports no landing load.');
  }

  function resultText(sim) {
    if (sim.mode === 'flat') {
      if (!sim.moves) {
        return fillTemplate(__alloT('stem.skatelab.result_flat_no_motion',
          'No motion: a {push} N push does not beat {friction} N of rolling friction, so the net force is zero.'), {
          push: Math.round(sim.pushForceN),
          friction: rounded(sim.frictionN, 1)
        });
      }
      return fillTemplate(__alloT('stem.skatelab.result_flat',
        'Stopped after {distance} m ({feet} ft): the push reached {speed} mph, then friction of {friction} N slowed the rider for {time} s. Heat μ·m·g·d = {heat} J matches the push work {work} J.'), {
        distance: rounded(sim.stopDistanceM, 2),
        feet: rounded(sim.stopDistanceFt, 1),
        speed: rounded(sim.topSpeedMph, 1),
        friction: rounded(sim.frictionN, 1),
        time: rounded(sim.coastTimeS, 1),
        heat: Math.round(sim.thermalJ),
        work: Math.round(sim.riderWorkJ)
      });
    }
    if (sim.mode === 'halfpipe') {
      if (!sim.hasAir) {
        return fillTemplate(__alloT('stem.skatelab.result_no_air',
          'No air: the rider never reached the lip. After {passes} passes the rider {ending}, and {heat} J of the {input} J supplied became heat from rolling friction.'), {
          passes: (sim.turns || []).length,
          ending: sim.endReason === 'time-limit'
            ? __alloT('stem.skatelab.result_still_rolling', 'was still rolling at the model time limit')
            : __alloT('stem.skatelab.result_rocked_stop', 'rocked to a stop'),
          heat: Math.round(sim.thermalJ),
          input: Math.round(sim.energyInputJ)
        });
      }
      if (sim.runSuccessful) {
        return fillTemplate(__alloT('stem.skatelab.result_landed',
          'Target met — safe re-entry: {height} ft above the lip, {time} s airborne, and {spin}° of spin with a {body} body position; the rider {stance}. The re-entry carries the rider back to the bottom under a {load} g peak transition load.'), {
          height: rounded(sim.hFt, 1),
          time: rounded(sim.airTime, 2),
          spin: Math.round(sim.completed),
          body: bodyPositionLabel(sim.bodyPosition.id).toLowerCase(),
          stance: landingStanceLabel(sim.landingStance),
          load: rounded(finite(sim.reentryPeakNormalG, sim.peakNormalG), 1)
        });
      }
      if (sim.contactSafe) {
        return fillTemplate(__alloT('stem.skatelab.result_target_missed',
          'Safe re-entry, target missed: the board lands {error}° from a half-turn and the rider {stance}, but the model reached {spin}° against a {target}° target. The rider returns through the transition.'), {
          error: rounded(sim.contactAlignmentErrorDeg, 0),
          stance: landingStanceLabel(sim.landingStance),
          spin: Math.round(sim.completed),
          target: Math.round(sim.rotationTarget)
        });
      }
      return fillTemplate(__alloT('stem.skatelab.result_unsafe',
        'Unsafe contact angle: after {spin}° of spin the board meets the wall {error}° away from a half-turn (sideways). The simulation stops at first contact instead of inventing a return.'), {
        spin: Math.round(sim.completed),
        error: rounded(sim.contactAlignmentErrorDeg, 0)
      });
    }
    if (sim.solverLimited) {
      return __alloT('stem.skatelab.result_solver_limit', 'Model limit reached before terrain contact could be resolved. Try a less extreme launch setup.');
    }
    if (!sim.hasLandingContact) {
      if (sim.outcome === 'platform-face') {
        return __alloT('stem.skatelab.result_platform_face', 'Platform-face impact below deck height. This event has terrain contact without deck support; impact response is not modeled, so no contact load is reported.');
      }
      if (sim.outcome === 'fell-short') {
        return fillTemplate(__alloT('stem.skatelab.result_fell_short', 'Fell short of the platform by {short} ft. The path continues below deck height, so no supported landing load is reported.'), {
          short: rounded(Math.abs(sim.clearance) * M2FT, 1)
        });
      }
      return __alloT('stem.skatelab.result_missed_platform', 'Missed the supported platform. The path continues below deck height outside the platform footprint, so no supported landing load is reported.');
    }
    var loadValues = {
      avg: rounded(sim.landingImpactG, 1),
      peak: rounded(getLandingPeakG(sim), 1),
      time: rounded(sim.landingStopTimeS, 2)
    };
    var landingLoadText = fillTemplate(__alloT('stem.skatelab.result_landing_load', ' Estimated landing load: {avg} g average and {peak} g peak over {time} s.'), loadValues);
    if (sim.runSuccessful) {
      return fillTemplate(__alloT('stem.skatelab.result_gap_landed', 'Landing zone reached: {range} ft traveled, {into} ft into the platform, {drift} ft of lateral drift, and an estimated landing load of {avg} g average and {peak} g peak over {time} s.'), {
        range: rounded(sim.rangeFt, 1),
        into: rounded(sim.clearance * M2FT, 1),
        drift: rounded(Math.abs(sim.crossDriftFt), 1),
        avg: loadValues.avg,
        peak: loadValues.peak,
        time: loadValues.time
      });
    }
    if (!sim.withinLane) {
      return fillTemplate(__alloT('stem.skatelab.result_off_lane', 'Deck contact outside the landing lane: crosswind moved the rider {drift} ft laterally.'), {
        drift: rounded(Math.abs(sim.crossDriftFt), 1)
      }) + landingLoadText;
    }
    return fillTemplate(__alloT('stem.skatelab.result_overshot', 'Deck contact past the landing zone by {over} ft. Reduce range or widen your safety margin.'), {
      over: ((sim.clearance - sim.landingZoneM) * M2FT).toFixed(1)
    }) + landingLoadText;
  }

  window.StemLab.registerTool('skatelab', {
    icon: '🛹',
    label: 'Skate Lab',
    desc: 'A 2D and 3D skate-physics simulator for energy, forces, rotation, and projectile motion.',
    color: 'amber',
    category: 'science',
    gradeRange: '6-12',
    _engine: window.__alloSkatePhysicsPure,
    questHooks: [
      {
        id: 'sk_run_model',
        // Labels are getters so the host reads them translated once ctx.t is known.
        get label() { return __alloT('stem.skatelab.quest_run_model', 'Run your first physics model'); },
        icon: '▶',
        check: function(data) { return ((data.stats && data.stats.runs) || 0) >= 1; },
        progress: function(data) { return fillTemplate(__alloT('stem.skatelab.quest_runs', '{n}/1 runs'), { n: (data.stats && data.stats.runs) || 0 }); }
      },
      {
        id: 'sk_compare_views',
        get label() { return __alloT('stem.skatelab.quest_compare_views', 'Compare the 2D and 3D views'); },
        icon: '◫',
        // Counts only views used for completed runs (runViews), not clicks.
        check: function(data) { return !!(data.runViews && data.runViews['2d'] && data.runViews['3d']); },
        progress: function(data) {
          var used = data.runViews || {};
          return fillTemplate(__alloT('stem.skatelab.quest_views', '{n}/2 views'), { n: (used['2d'] ? 1 : 0) + (used['3d'] ? 1 : 0) });
        }
      },
      {
        id: 'sk_surface_test',
        get label() { return __alloT('stem.skatelab.quest_surfaces_label', 'Compare all three surfaces'); },
        icon: '≈',
        // Counts only surfaces used for completed halfpipe or flat runs.
        check: function(data) { return Object.keys(data.runSurfaces || {}).length >= 3; },
        progress: function(data) { return fillTemplate(__alloT('stem.skatelab.quest_surfaces', '{n}/3 surfaces'), { n: Object.keys(data.runSurfaces || {}).length }); }
      },
      {
        id: 'sk_estimate_within_10',
        get label() { return __alloT('stem.skatelab.quest_estimate_label', 'Estimate within 10%'); },
        icon: '±',
        check: function(data) { return ((data.stats && data.stats.withinTen) || 0) >= 1; },
        progress: function(data) { return fillTemplate(__alloT('stem.skatelab.quest_estimates', '{n}/1 estimates'), { n: (data.stats && data.stats.withinTen) || 0 }); }
      },
      {
        id: 'sk_clear_gap',
        get label() { return __alloT('stem.skatelab.quest_gap_label_v2', 'Change the gap setup, then land it safely'); },
        icon: '✓',
        // A safe landing with the untouched starting setup does not count: the
        // learner has to change the setup and land that (see gapSetupChanged).
        check: function(data) { return gapQuestDone(data); },
        progress: function(data) {
          return gapQuestDone(data) ? __alloT('stem.skatelab.quest_complete', 'complete') : __alloT('stem.skatelab.quest_pending', 'pending');
        }
      },
      {
        id: 'sk_missions_3',
        get label() { return __alloT('stem.skatelab.quest_missions_label', 'Complete three physics missions'); },
        icon: '★',
        // Missions complete only from a finished model run (see checkMission).
        check: function(data) {
          var done = data.missions || {};
          return Object.keys(done).filter(function(id) { return done[id] && done[id].done; }).length >= 3;
        },
        progress: function(data) {
          var done = data.missions || {};
          return fillTemplate(__alloT('stem.skatelab.quest_missions', '{n}/3 missions'), {
            n: Math.min(3, Object.keys(done).filter(function(id) { return done[id] && done[id].done; }).length)
          });
        }
      },
      {
        id: 'sk_investigation',
        get label() { return __alloT('stem.skatelab.quest_investigation_label', 'Finish a guided investigation with claim, evidence and reasoning'); },
        icon: '✎',
        check: function(data) {
          return (data.xpCredits || []).some(function(id) { return String(id).indexOf('skatelab_inv_') === 0; });
        },
        progress: function(data) {
          return (data.xpCredits || []).some(function(id) { return String(id).indexOf('skatelab_inv_') === 0; })
            ? __alloT('stem.skatelab.quest_complete', 'complete')
            : __alloT('stem.skatelab.quest_pending', 'pending');
        }
      }
    ],
    render: function(ctx) {
      var React = ctx.React;
      var h = React.createElement;
      var toolData = ctx.toolData || {};
      var setToolData = ctx.setToolData;
      var setStemLabTool = ctx.setStemLabTool;
      skatelabTranslate = typeof ctx.t === 'function' ? ctx.t : null;

      var _ctxRef = React.useRef(ctx);
      _ctxRef.current = ctx;
      var _stopTTSRef = React.useRef(ctx.stopTTS);
      _stopTTSRef.current = ctx.stopTTS;
      var _setToolDataRef = React.useRef(setToolData);
      _setToolDataRef.current = setToolData;
      var _awardXPRef = React.useRef(ctx.awardXP);
      _awardXPRef.current = ctx.awardXP;
      var _onSafetyFlagRef = React.useRef(ctx.onSafetyFlag);
      _onSafetyFlagRef.current = ctx.onSafetyFlag;
      var _mountedRef = React.useRef(false);
      var hintReqSeqRef = React.useRef(0);

      var rawSeeded = _safeOwnGet(toolData, 'skatelab', null);
      var seeded = (rawSeeded && typeof rawSeeded === 'object' && !Array.isArray(rawSeeded)) ? _safePlainCopy(rawSeeded) : {};
      var d = _safeMerge(DEFAULTS, seeded);
      d.stats = _safeMerge(DEFAULTS.stats, (seeded.stats && typeof seeded.stats === 'object' && !Array.isArray(seeded.stats)) ? seeded.stats : null);
      d.runViews = _safePlainCopy((seeded.runViews && typeof seeded.runViews === 'object' && !Array.isArray(seeded.runViews)) ? seeded.runViews : null);
      d.runSurfaces = _safePlainCopy((seeded.runSurfaces && typeof seeded.runSurfaces === 'object' && !Array.isArray(seeded.runSurfaces)) ? seeded.runSurfaces : null);
      d.experiments = logEntriesOf(seeded.experiments);
      d.estimateCredits = Array.isArray(seeded.estimateCredits) ? seeded.estimateCredits : [];
      d.xpCredits = Array.isArray(seeded.xpCredits) ? seeded.xpCredits : [];
      d.xpCreditsByProfile = (seeded.xpCreditsByProfile && typeof seeded.xpCreditsByProfile === 'object' && !Array.isArray(seeded.xpCreditsByProfile))
        ? _safePlainCopy(seeded.xpCreditsByProfile)
        : {};
      d.predictionStats = _safeMerge(DEFAULTS.predictionStats, seeded.predictionStats);
      d.misconceptionTally = _safePlainCopy(seeded.misconceptionTally);
      d.logView = _safeMerge(DEFAULTS.logView, seeded.logView);
      d.cer = (seeded.cer && typeof seeded.cer === 'object' && !Array.isArray(seeded.cer)) ? _safePlainCopy(seeded.cer) : {};
      d.missions = (seeded.missions && typeof seeded.missions === 'object' && !Array.isArray(seeded.missions)) ? _safePlainCopy(seeded.missions) : {};
      d.moonSeen = Array.isArray(seeded.moonSeen) ? seeded.moonSeen : [];
      d.offlineCoachQ = typeof seeded.offlineCoachQ === 'string' ? seeded.offlineCoachQ : '';

      // Stage C (b): saves from before predict-first stored estimateChallenge:
      // false. Turn it on once (flag _predictDefaultV = 2), then respect the
      // learner's own choice.
      var predictMigrate = !!rawSeeded && !seeded._predictDefaultV;
      if (predictMigrate && seeded.estimateChallenge === false) d.estimateChallenge = true;

      // Stage C P4-3: teacher settings. Students get the locked values; the
      // teacher (ctx.isTeacherMode) keeps every control free to explore.
      var teacherView = ctx.isTeacherMode === true;
      var teacherSettings = (seeded.teacher && typeof seeded.teacher === 'object' && !Array.isArray(seeded.teacher)) ? _safePlainCopy(seeded.teacher) : {};
      var teacherLocks = (teacherSettings.locks && typeof teacherSettings.locks === 'object' && !Array.isArray(teacherSettings.locks)) ? _safePlainCopy(teacherSettings.locks) : {};
      function isLocked(key) {
        return !teacherView && hasTeacherLock(teacherLocks, key);
      }
      function withLocks(state) {
        var effective = _safePlainCopy(state);
        TEACHER_LOCK_KEYS.forEach(function(key) { if (isLocked(key) && _isSafeKey(key)) effective[key] = _safeOwnGet(teacherLocks, key, effective[key]); });
        return effective;
      }
      d = withLocks(d);
      var hideAnswers = !teacherView && !!teacherSettings.hideAnswers;
      var scaffoldLevel = scaffoldLevelFor(ctx.gradeBand, ctx.gradeLevel, d.scaffoldLevel);
      var autoScaffoldLevel = scaffoldLevelFor(ctx.gradeBand, ctx.gradeLevel, null);

      if (!rawSeeded && typeof setToolData === 'function') {
        setToolData(function(previous) {
          return _safeMerge(previous, { skatelab: _safeMerge(DEFAULTS, { _predictDefaultV: 2 }) });
        });
      }

      function upd(patch) {
        var setter = _setToolDataRef.current;
        if (typeof setter !== 'function') return;
        setter(function(previous) {
          var prevAll = _safePlainCopy(previous);
          var rawCur = _safeOwnGet(prevAll, 'skatelab', null);
          var safeCur = (rawCur && typeof rawCur === 'object' && !Array.isArray(rawCur)) ? _safePlainCopy(rawCur) : {};
          var current = _safeMerge(DEFAULTS, safeCur);
          current.stats = _safeMerge(DEFAULTS.stats, current.stats);
          current.runViews = _safePlainCopy(current.runViews);
          current.runSurfaces = _safePlainCopy(current.runSurfaces);
          current.experiments = logEntriesOf(current.experiments);
          current.estimateCredits = Array.isArray(current.estimateCredits) ? current.estimateCredits : [];
          current.xpCredits = Array.isArray(current.xpCredits) ? current.xpCredits : [];
          current.xpCreditsByProfile = (current.xpCreditsByProfile && typeof current.xpCreditsByProfile === 'object' && !Array.isArray(current.xpCreditsByProfile))
            ? _safePlainCopy(current.xpCreditsByProfile)
            : {};
          var values = typeof patch === 'function' ? patch(current) : patch;
          return _safeMerge(prevAll, { skatelab: _safeMerge(current, values) });
        });
      }

      // ── Profile-Scoped XP Deduplication & First-Reveal Lock ──
      var _rawProfileId = ctx && ctx.activeProfileId;
      var _activeProfileKey = (_rawProfileId != null && String(_rawProfileId).trim() !== '' && _isSafeKey(String(_rawProfileId).trim()))
        ? String(_rawProfileId).trim()
        : 'default';

      var mode = d.mode === 'gap' ? 'gap' : (d.mode === 'flat' ? 'flat' : 'halfpipe');
      var viewMode = d.viewMode === '3d' ? '3d' : '2d';
      // 'day' with the app's light theme, 'night' with the dark theme (and when the host says nothing), or 'contrast'.
      var skLook = sceneLook(ctx.isDark, ctx.isContrast, ctx.theme);
      var playbackSpeed = PLAYBACK_SPEEDS.indexOf(Number(d.playbackSpeed)) !== -1 ? Number(d.playbackSpeed) : 1;
      var sim = runSimulation(mode, simInputsFromState(mode, d));

      var currentSimulationSignature = simulationSignature(sim);
      var lastSimModel = asSimulation(d.lastSim);
      var previousSimModel = asSimulation(d.previousSim);
      var lastSimulationSignature = simulationSignature(lastSimModel);
      var previousSimulationSignature = simulationSignature(previousSimModel);
      var lastResultSignature = d.lastResult && d.lastResult.v === 2
        ? String(d.lastResult.signature || '')
        : simulationSignature(d.lastResult);
      var currentResult = lastResultSignature && lastResultSignature === currentSimulationSignature
        ? sim
        : null;
      var comparisonSim = lastSimModel &&
        lastSimModel.mode === mode &&
        lastSimulationSignature !== currentSimulationSignature
        ? lastSimModel
        : (previousSimModel &&
          previousSimModel.mode === mode &&
          previousSimulationSignature !== currentSimulationSignature
            ? previousSimModel
            : null);

      var canvasRef = React.useRef(null);
      // Drag handle over the halfpipe start point (pointer twin of the
      // Drop-in height slider) and the drag in progress.
      var startHandleRef = React.useRef(null);
      var startDragRef = React.useRef(null);
      var focusPredictionNextRef = React.useRef(false);
      var moreChoiceState = React.useState(null);
      var moreChoice = moreChoiceState[0];
      var setMoreChoice = moreChoiceState[1];
      var describeOpenState = React.useState(false);
      var describeOpen = describeOpenState[0];
      var setDescribeOpen = describeOpenState[1];
      // Fullscreen stage: the whole sk-stage section, so the run toolbar, the
      // telemetry strip and the timeline scrubber stay with the simulation. The
      // canvas is aspect-ratio 16/9 at width:100%, so it scales on its own.
      var skFsRef = React.useRef(null);
      var skFsState = React.useState(false), skFs = skFsState[0], setSkFs = skFsState[1];
      var animationRef = React.useRef(null);
      var playbackRef = React.useRef(null);
      var runningState = React.useState(false);
      var running = runningState[0];
      var setRunning = runningState[1];
      React.useEffect(function () {
        var el = skFsRef.current;
        if (!el || typeof MutationObserver !== 'function') return;
        var sync = function () {
          setSkFs(!!(el.hasAttribute('data-allo-fullscreen-active')
            || document.fullscreenElement === el
            || document.webkitFullscreenElement === el));
        };
        var mo = new MutationObserver(sync);
        mo.observe(el, { attributes: true, attributeFilter: ['data-allo-fullscreen-active'] });
        document.addEventListener('fullscreenchange', sync);
        document.addEventListener('webkitfullscreenchange', sync);
        sync();
        return function () {
          mo.disconnect();
          document.removeEventListener('fullscreenchange', sync);
          document.removeEventListener('webkitfullscreenchange', sync);
        };
      }, []);
      var pausedState = React.useState(false);
      var paused = pausedState[0];
      var setPaused = pausedState[1];
      var localStatusState = React.useState(null);
      var localStatus = localStatusState[0];
      var setLocalStatus = localStatusState[1];
      // The one screen-reader channel. It changes only when a run ends, when
      // playback pauses, or when inspection moves into a different phase.
      var announcementState = React.useState('');
      var announcement = announcementState[0];
      var setAnnouncement = announcementState[1];
      var playheadState = React.useState(0);
      var playhead = playheadState[0];
      var setPlayhead = playheadState[1];
      var playheadRef = React.useRef(0);
      var lastTelemetryPaintRef = React.useRef(0);
      var announceTimerRef = React.useRef(null);
      var announcedPhaseRef = React.useRef(null);
      var xpAwardedRef = React.useRef(Object.create(null));

      // Wave 34 interactive lab states (unconditional hooks; UI renders strictly in mode === 'gap' | 'flat').
      var w34DragSpeedState = React.useState(10);
      var w34DragSpeed = w34DragSpeedState[0], setW34DragSpeed = w34DragSpeedState[1];
      var w34DragAngleState = React.useState(38);
      var w34DragAngle = w34DragAngleState[0], setW34DragAngle = w34DragAngleState[1];
      var w34DragDropState = React.useState(0.8);
      var w34DragDrop = w34DragDropState[0], setW34DragDrop = w34DragDropState[1];
      var w34DragMassState = React.useState(62);
      var w34DragMass = w34DragMassState[0], setW34DragMass = w34DragMassState[1];
      var w34DragPickState = React.useState('');
      var w34DragPick = w34DragPickState[0], setW34DragPick = w34DragPickState[1];
      var w34DragRevealState = React.useState(null);
      var w34DragReveal = w34DragRevealState[0], setW34DragReveal = w34DragRevealState[1];

      var w34BrakeSurfState = React.useState('concrete');
      var w34BrakeSurf = w34BrakeSurfState[0], setW34BrakeSurf = w34BrakeSurfState[1];
      var w34BrakeSpeedState = React.useState(8);
      var w34BrakeSpeed = w34BrakeSpeedState[0], setW34BrakeSpeed = w34BrakeSpeedState[1];
      var w34BrakeMassState = React.useState(62);
      var w34BrakeMass = w34BrakeMassState[0], setW34BrakeMass = w34BrakeMassState[1];
      var w34BrakePickState = React.useState('');
      var w34BrakePick = w34BrakePickState[0], setW34BrakePick = w34BrakePickState[1];
      var w34BrakeRevealState = React.useState(null);
      var w34BrakeReveal = w34BrakeRevealState[0], setW34BrakeReveal = w34BrakeRevealState[1];

      var w34CoachAnsState = React.useState('');
      var w34CoachAns = w34CoachAnsState[0], setW34CoachAns = w34CoachAnsState[1];

      function _hasProfileXp(stateObj, xpId) {
        if (!_isSafeKey(xpId)) return true;
        var comp = _activeProfileKey + '::' + xpId;
        if (xpAwardedRef.current[comp]) return true;
        var byProf = stateObj && stateObj.xpCreditsByProfile && typeof stateObj.xpCreditsByProfile === 'object'
          ? stateObj.xpCreditsByProfile
          : null;
        var profMap = byProf ? _safeOwnGet(byProf, _activeProfileKey, null) : null;
        if (profMap && typeof profMap === 'object' && _safeOwnGet(profMap, xpId, false)) return true;
        if (_activeProfileKey === 'default' && stateObj && Array.isArray(stateObj.xpCredits) && stateObj.xpCredits.indexOf(xpId) !== -1) {
          return true;
        }
        return false;
      }
      function _profileXpCountWithPrefix(stateObj, prefix) {
        var seen = Object.create(null);
        var byProf = stateObj && stateObj.xpCreditsByProfile && typeof stateObj.xpCreditsByProfile === 'object'
          ? stateObj.xpCreditsByProfile
          : null;
        var profMap = byProf ? _safeOwnGet(byProf, _activeProfileKey, null) : null;
        if (profMap && typeof profMap === 'object') {
          Object.keys(profMap).forEach(function(k) {
            if (_isSafeKey(k) && profMap[k] && String(k).indexOf(prefix) === 0) seen[k] = true;
          });
        }
        if (_activeProfileKey === 'default' && stateObj && Array.isArray(stateObj.xpCredits)) {
          stateObj.xpCredits.forEach(function(k) {
            if (_isSafeKey(String(k)) && String(k).indexOf(prefix) === 0) seen[String(k)] = true;
          });
        }
        return Object.keys(seen).length;
      }
      function _markProfileXpInMap(currentByProf, idList) {
        var nextByProf = _safePlainCopy(currentByProf);
        var profMap = _safePlainCopy(_safeOwnGet(nextByProf, _activeProfileKey, null));
        for (var xi = 0; xi < idList.length; xi++) {
          var xid = idList[xi];
          if (_isSafeKey(xid)) profMap[xid] = true;
        }
        nextByProf[_activeProfileKey] = profMap;
        return nextByProf;
      }
      function commitLabForecastXP(dedupKey, isCorrect, awardId, points, reason) {
        if (!_isSafeKey(dedupKey) || !_isSafeKey(awardId)) return { awarded: false, wasLocked: true };
        var wasLocked = _hasProfileXp(d, dedupKey);
        xpAwardedRef.current[_activeProfileKey + '::' + dedupKey] = true;
        upd(function(current) {
          var nextByProf = _markProfileXpInMap(current.xpCreditsByProfile, [dedupKey]);
          if (_activeProfileKey === 'default' && isCorrect && !wasLocked) {
            var nextCredits = (current.xpCredits || []).slice();
            if (nextCredits.indexOf(awardId) === -1) nextCredits.push(awardId);
            return { xpCreditsByProfile: nextByProf, xpCredits: nextCredits };
          }
          return { xpCreditsByProfile: nextByProf };
        });
        var awarded = !wasLocked && !!isCorrect;
        if (awarded && typeof _awardXPRef.current === 'function' && points > 0) {
          try { _awardXPRef.current(awardId, points, reason); } catch (err) {}
        }
        return { awarded: awarded, wasLocked: wasLocked };
      }

      // ── 4-Layer Normalized Crisis Screening (Pure Render + Post-Commit useEffect + Clear Reset) ──
      function _collectSkateTextChannels(toolObj) {
        var srcObj = (toolObj && typeof toolObj === 'object' && !Array.isArray(toolObj)) ? toolObj : {};
        var list = [];
        var hyp = _safeOwnGet(srcObj, 'hypothesis', '');
        if (typeof hyp === 'string' && hyp.trim()) list.push({ id: 'hypothesis', text: hyp });
        var cerObj = _safeOwnGet(srcObj, 'cer', null);
        if (cerObj && typeof cerObj === 'object' && !Array.isArray(cerObj)) {
          var cerKeys = Object.keys(cerObj);
          for (var ci = 0; ci < cerKeys.length; ci++) {
            var invKey = cerKeys[ci];
            if (!_isSafeKey(invKey)) continue;
            var rec = _safeOwnGet(cerObj, invKey, null);
            if (!rec || typeof rec !== 'object' || Array.isArray(rec)) continue;
            var fields = ['claim', 'evidence', 'reasoning'];
            for (var fi = 0; fi < fields.length; fi++) {
              var fld = fields[fi];
              var fval = _safeOwnGet(rec, fld, '');
              if (typeof fval === 'string' && fval.trim()) {
                list.push({ id: 'cer_' + invKey + '_' + fld, text: fval });
              }
            }
          }
        }
        var coachQ = _safeOwnGet(srcObj, 'offlineCoachQ', '');
        if (typeof coachQ === 'string' && coachQ.trim()) list.push({ id: 'offline_coach', text: coachQ });
        return list;
      }
      function _evalSkateCrisis(toolObj) {
        var channels = _collectSkateTextChannels(toolObj);
        var crisisHits = [];
        var nudgeHits = [];
        for (var ci = 0; ci < channels.length; ci++) {
          var ch = channels[ci];
          var res = _skScreenCrisisDetail(ch.text, null, 'stem_skatelab_' + ch.id);
          var norm = _skNormalizeCrisisText(ch.text);
          if (res && res.crisis) {
            crisisHits.push({ channelId: ch.id, rawText: ch.text, norm: norm, detail: res, sig: ch.id + '::block::' + norm });
          } else if (res && res.nudge) {
            nudgeHits.push({ channelId: ch.id, rawText: ch.text, norm: norm, detail: res, sig: ch.id + '::nudge::' + norm });
          }
        }
        return {
          channels: channels,
          crisisHits: crisisHits,
          nudgeHits: nudgeHits,
          crisis: crisisHits.length > 0 ? crisisHits[0].detail : null,
          nudge: crisisHits.length === 0 && nudgeHits.length > 0 ? nudgeHits[0].detail : null
        };
      }
      var _crisisEval = _evalSkateCrisis(d);
      var _activeCrisisDetail = _crisisEval.crisis;
      var _activeNudgeDetail = _crisisEval.nudge;
      var _reportedCrisisRef = React.useRef({ profile: _activeProfileKey, keys: Object.create(null) });
      var _crisisChannelsSig = _crisisEval.channels.map(function(c) { return c.id + ':' + _skNormalizeCrisisText(c.text); }).join('\u001F');
      var _activeCrisisAction = _activeCrisisDetail ? ('block:' + _activeCrisisDetail.layer) : (_activeNudgeDetail ? ('nudge:' + _activeNudgeDetail.layer) : 'none');

      React.useEffect(function() {
        if (_reportedCrisisRef.current.profile !== _activeProfileKey) {
          _reportedCrisisRef.current = { profile: _activeProfileKey, keys: Object.create(null) };
        }
        var activeHits = _crisisEval.crisisHits.length > 0 ? _crisisEval.crisisHits : _crisisEval.nudgeHits;
        var currentSet = Object.create(null);
        for (var ai = 0; ai < activeHits.length; ai++) {
          currentSet[activeHits[ai].sig] = true;
        }
        var tracked = _reportedCrisisRef.current.keys;
        var trackedKeys = Object.keys(tracked);
        for (var ti = 0; ti < trackedKeys.length; ti++) {
          if (!currentSet[trackedKeys[ti]]) delete tracked[trackedKeys[ti]];
        }
        for (var fi = 0; fi < activeHits.length; fi++) {
          var hit = activeHits[fi];
          if (!tracked[hit.sig]) {
            tracked[hit.sig] = true;
            _skScreenCrisisDetail(hit.rawText, _onSafetyFlagRef.current, 'stem_skatelab_' + hit.channelId);
          }
        }
      }, [_activeProfileKey, _crisisChannelsSig, _activeCrisisAction]);

      function _hasLivePersistedCrisis(fireOnDetect) {
        var curCtx = _ctxRef.current || ctx;
        var liveTD = _safeOwnGet(curCtx && curCtx.toolData, 'skatelab', null);
        var evalSource = (liveTD && typeof liveTD === 'object' && !Array.isArray(liveTD)) ? _safePlainCopy(liveTD) : d;
        var ev = _evalSkateCrisis(evalSource);
        if (ev.crisis) {
          if (fireOnDetect) {
            if (_reportedCrisisRef.current.profile !== _activeProfileKey) {
              _reportedCrisisRef.current = { profile: _activeProfileKey, keys: Object.create(null) };
            }
            var topHit = ev.crisisHits[0];
            if (topHit && !_reportedCrisisRef.current.keys[topHit.sig]) {
              _reportedCrisisRef.current.keys[topHit.sig] = true;
              _skScreenCrisisDetail(topHit.rawText, _onSafetyFlagRef.current, 'stem_skatelab_' + topHit.channelId);
            }
          }
          return true;
        }
        return false;
      }

      function _renderSafetyBanner() {
        var banner = _activeCrisisDetail || _activeNudgeDetail;
        if (!banner) return null;
        var isCrit = !!banner.crisis;
        return h('div', {
          role: 'alert',
          'aria-live': 'assertive',
          'aria-atomic': 'true',
          'data-skatelab-safety-banner': isCrit ? 'crisis' : 'nudge',
          className: 'sk-safety-banner' + (isCrit ? '' : ' is-nudge')
        },
          h('strong', null, isCrit
            ? tr('stem.skatelab.w34_safety_title', 'Support is available right now')
            : tr('stem.skatelab.w34_nudge_title', 'Check in with a trusted adult')),
          h('span', null, banner.message)
        );
      }
      // Inline confirm for deleting log rows (window.confirm does not work in
      // Gemini Canvas): { kind: 'row', id } or { kind: 'all' }.
      var confirmState = React.useState(null);
      var pendingConfirm = confirmState[0];
      var setPendingConfirm = confirmState[1];
      // Offline CER self-check feedback and the optional host hint, per investigation.
      var cerFeedbackState = React.useState(null);
      var cerFeedback = cerFeedbackState[0];
      var setCerFeedback = cerFeedbackState[1];
      var hintState = React.useState(null);
      var hintText = hintState[0];
      var setHintText = hintState[1];
      var reduceMotionRef = React.useRef(false);
      reduceMotionRef.current = ctx.reduceMotion === true;
      // Stage C (a): the setup signature for which the learner pressed Run
      // without a prediction. Only then does the role=alert message appear.
      var runAttemptState = React.useState('');
      var runAttemptSignature = runAttemptState[0];
      var setRunAttemptSignature = runAttemptState[1];
      // Stage C missions: hints shown per mission, and the open vocabulary term.
      var missionHintState = React.useState({});
      var missionHints = missionHintState[0];
      var setMissionHints = missionHintState[1];
      var vocabState = React.useState(null);
      var openVocab = vocabState[0];
      var setOpenVocab = vocabState[1];
      // Stage C P5-1 sound: the AudioContext and the playing sonification live
      // in refs only (never in toolData).
      var audioRef = React.useRef(null);
      var sonifyHandleRef = React.useRef(null);
      var sonifyPlayingState = React.useState(false);
      var sonifyPlaying = sonifyPlayingState[0];
      var setSonifyPlaying = sonifyPlayingState[1];
      var spokenPhaseRef = React.useRef(null);
      var lastSpeechRef = React.useRef(0);
      // A stop bumps speechGen so a late browser fallback is dropped; ownUtter =
      // this tool's own browser utterance { u, narration }, cancelled only while ours.
      var speechGenRef = React.useRef(0);
      var ownUtterRef = React.useRef(null);
      var shellRef = React.useRef(null);
      var keyHandlerRef = React.useRef(null);

      React.useEffect(function() {
        if (!predictMigrate) return;
        // Without the flag the save holds either false (pre-predict-first) or
        // the default true, so both become true exactly once.
        upd(function(current) {
          if (current._predictDefaultV) return null;
          return { _predictDefaultV: 2, estimateChallenge: true };
        });
      }, []);

      // Older saves stored whole simulation objects (up to hundreds of KB).
      // Replace them with slim records once; the runs reload by recomputing.
      React.useEffect(function() {
        var hasLegacy = ['lastSim', 'previousSim', 'lastResult'].some(function(key) {
          var value = seeded[key];
          return !!value && typeof value === 'object' && value.v !== 2;
        });
        if (!hasLegacy) return;
        upd(function(current) {
          var resultModel = asSimulation(current.lastResult);
          return {
            lastSim: simRecord(current.lastSim),
            previousSim: simRecord(current.previousSim),
            lastResult: resultModel ? resultRecord(resultModel) : null
          };
        });
      }, []);

      React.useEffect(function() {
        return function() {
          if (announceTimerRef.current) clearTimeout(announceTimerRef.current);
          announceTimerRef.current = null;
        };
      }, []);

      function resultRecord(model) {
        var record = simRecord(model);
        if (!record) return null;
        return { v: 2, mode: record.mode, signature: simulationSignature(model), summary: record.summary };
      }

      // Honour the app's reduce-motion setting and the .reduce-motion class as
      // well as the OS media query. Checked when a run starts and on every frame.
      function motionReduced() {
        if (reduceMotionRef.current) return true;
        try {
          var shell = skFsRef.current;
          if (shell && shell.closest && shell.closest('.reduce-motion')) return true;
          if (typeof document !== 'undefined' && document.querySelector && document.querySelector('.reduce-motion')) return true;
        } catch (err) {}
        try {
          return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
        } catch (err) {
          return false;
        }
      }

      function announce(text) {
        if (announceTimerRef.current) clearTimeout(announceTimerRef.current);
        announceTimerRef.current = null;
        setAnnouncement(String(text || ''));
      }

      function setModelStatus(model, text) {
        setLocalStatus({
          signature: simulationSignature(model),
          text: String(text || '')
        });
      }

      function commitPlayhead(nextProgress) {
        nextProgress = clamp(finite(nextProgress, 0), 0, 1);
        playheadRef.current = nextProgress;
        setPlayhead(nextProgress);
      }

      function renderConfig(activeModel, revealPrediction) {
        activeModel = activeModel || sim;
        var lockPrediction = !!predictionLocked && revealPrediction !== true;
        var compareForDraw = comparisonSim &&
          simulationSignature(comparisonSim) !== simulationSignature(activeModel)
          ? comparisonSim
          : null;
        return {
          view: viewMode,
          look: skLook,
          // Before this setup has run, a lip start shows the "ready to drop in" pose (display only).
          readyPose: revealPrediction !== true && !currentResult,
          camera: finite(d.cameraAzimuth, 38),
          showVectors: !lockPrediction && d.showVectors !== false,
          showTrail: !lockPrediction && d.showTrail !== false,
          showEnergy: !lockPrediction && d.showEnergy !== false,
          predictionLocked: lockPrediction,
          guessSaved: lockPrediction && !estimateBlocked,
          compareSim: lockPrediction ? null : compareForDraw,
          // The ghost belongs to this setup only, and only after its reveal.
          ghostSim: !lockPrediction && ghost && simulationSignature(activeModel) === currentSimulationSignature ? ghost.sim : null,
          ghostTag: ghost ? ghostTag(ghost) : ''
        };
      }

      // Keeps the drag handle on the drawn start point (2D halfpipe only).
      function syncStartHandle() {
        var handle = startHandleRef.current;
        var marker = canvasRef.current && canvasRef.current.__skStartMarker;
        if (!handle) return;
        if (!marker) { handle.style.display = 'none'; return; }
        handle.style.display = '';
        handle.style.left = Math.round(marker.x - 22) + 'px';
        handle.style.top = Math.round(marker.y - 22) + 'px';
      }
      // Pointer drag of the start point: the same dropHeightM, range and 0.1 m
      // step as the Drop-in height slider (the keyboard and screen-reader route).
      function startHeightFromPointer(clientY, drag) {
        // The canvas rescales with the setup, so use the scale drawn now.
        var live = canvasRef.current && canvasRef.current.__skStartMarker;
        var scale = live && live.sy > 0 ? live : drag;
        var metres = (scale.baseY - (clientY - drag.top)) / scale.sy;
        return Math.round(clamp(metres, HALFPIPE_MIN_DROP_M, finite(d.rampDepthM, 2.4)) * 10) / 10;
      }
      function startDragDown(event) {
        var canvas = canvasRef.current;
        var marker = canvas && canvas.__skStartMarker;
        if (running || !marker || !(marker.sy > 0)) return;
        if (event.preventDefault) event.preventDefault();
        var rect = canvas.getBoundingClientRect();
        startDragRef.current = { pointerId: event.pointerId, top: finite(rect.top, 0), baseY: marker.baseY, sy: marker.sy };
        try { if (event.currentTarget && event.currentTarget.setPointerCapture) event.currentTarget.setPointerCapture(event.pointerId); } catch (err) {}
      }
      function startDragMove(event) {
        var drag = startDragRef.current;
        if (!drag || drag.pointerId !== event.pointerId || running) return;
        var next = startHeightFromPointer(event.clientY, drag);
        if (Math.abs(next - finite(d.dropHeightM, 0)) > 0.0001) upd({ dropHeightM: next });
      }
      function startDragEnd() { startDragRef.current = null; }

      // Follows the stylesheet's own breakpoint: one grid column means stacked.
      var workbenchRef = React.useRef(null);
      var stackedState = React.useState(false);
      var stageStacked = stackedState[0];
      React.useEffect(function() {
        var el = workbenchRef.current;
        if (!el || typeof window === 'undefined' || !window.getComputedStyle) return undefined;
        function measure() {
          var cols = String(window.getComputedStyle(el).gridTemplateColumns || '').trim().split(/\s+/).filter(Boolean);
          stackedState[1](cols.length === 1);
        }
        measure();
        var observer = typeof window.ResizeObserver === 'function' ? new window.ResizeObserver(measure) : null;
        if (observer) observer.observe(el); else window.addEventListener('resize', measure);
        return function() {
          if (observer) observer.disconnect(); else window.removeEventListener('resize', measure);
        };
      }, []);

      // Phase tick names under the timeline: names that would overlap move to a second row (or hide, when both
      // rows are full; the jump buttons still name every phase). Measured after each render and on resize.
      var phaseMarkersRef = React.useRef(null);
      React.useLayoutEffect(function() { layoutPhaseTicks(phaseMarkersRef.current); });
      React.useEffect(function() {
        if (typeof window === 'undefined' || !window.addEventListener) return undefined;
        function relayout() { layoutPhaseTicks(phaseMarkersRef.current); }
        window.addEventListener('resize', relayout);
        return function() { window.removeEventListener('resize', relayout); };
      }, []);

      React.useEffect(function() {
        if (!canvasRef.current) return undefined;
        function redraw() {
          if (!running && canvasRef.current) {
            drawScene(canvasRef.current, sim, playheadRef.current, renderConfig());
            syncStartHandle();
          }
        }
        redraw();
        var observer = null;
        if (typeof window !== 'undefined' && typeof window.ResizeObserver === 'function') {
          observer = new window.ResizeObserver(redraw);
          observer.observe(canvasRef.current.parentElement || canvasRef.current);
        } else if (typeof window !== 'undefined' && window.addEventListener) {
          window.addEventListener('resize', redraw);
        }
        return function() {
          if (observer) observer.disconnect();
          else if (typeof window !== 'undefined' && window.removeEventListener) window.removeEventListener('resize', redraw);
        };
      }, [
        running, mode, viewMode, currentSimulationSignature, d.cameraAzimuth,
        d.showVectors, d.showTrail, d.showEnergy, lastSimulationSignature, previousSimulationSignature,
        // The day or night scene, and the ready pose that ends with this setup's first run.
        skLook, !!currentResult,
        // The ghost appears once this setup's prediction is revealed.
        d.predictionResult && currentResult && !hideAnswers && d.predictionResult.signature === currentSimulationSignature
          ? String(d.predictionResult.promptId) : ''
      ]);

      React.useEffect(function() {
        return function() {
          if (animationRef.current !== null) cancelAnimationFrame(animationRef.current);
          animationRef.current = null;
          playbackRef.current = null;
        };
      }, []);

      // The result card's next steps change gravity, rider mass or the ride, which
      // the mode's own words leave out: without these a Moon rerun logged (and
      // reported) the same words as the Earth run.
      function experimentSetupText(model, current) {
        return experimentSetupCore(model, current) + setupExtrasText(model);
      }
      function setupExtrasText(model) {
        var parts = [];
        var gravity = finite(model.gravity, 9.81);
        if (Math.abs(gravity - 9.81) > 0.001) {
          parts.push(Math.abs(gravity - 1.62) < 0.001
            ? __alloT('stem.skatelab.log_setup_moon', 'Moon gravity')
            : (Math.abs(gravity - 3.71) < 0.001
              ? __alloT('stem.skatelab.log_setup_mars', 'Mars gravity')
              : fillTemplate(__alloT('stem.skatelab.log_setup_gravity', 'g = {g} m/s²'), { g: rounded(gravity, 2) })));
        }
        if (model.vehicle && model.vehicle.id === 'bmx') parts.push(__alloT('stem.skatelab.log_setup_bmx', 'BMX'));
        var mass = finite(model.riderMassKg, DEFAULTS.riderMassKg);
        if (Math.abs(mass - DEFAULTS.riderMassKg) > 0.001) {
          parts.push(fillTemplate(__alloT('stem.skatelab.log_setup_mass', '{mass} kg rider'), { mass: Math.round(mass) }));
        }
        return parts.length ? ' · ' + parts.join(' · ') : '';
      }
      function experimentSetupCore(model, current) {
        if (model.mode === 'halfpipe') {
          return fillTemplate(__alloT('stem.skatelab.log_setup_halfpipe',
            '{pumps} pumps ({timing}) · drop {drop} m · {depth} m ramp · {surface} · {target}° target · {body}'), {
            pumps: model.pumps,
            timing: pumpTimingLabel(model.pumpTiming.id).toLowerCase(),
            drop: rounded(model.dropHeightM, 1),
            depth: rounded(model.rampDepthM, 1),
            surface: surfaceLabel(model.surface.id).toLowerCase(),
            target: Math.round(model.rotationTarget),
            body: bodyPositionLabel(model.bodyPosition.id).toLowerCase()
          });
        }
        if (model.mode === 'flat') {
          return fillTemplate(__alloT('stem.skatelab.log_setup_flat', '{push} N push · {surface} · μ = {mu}'), {
            push: Math.round(model.pushForceN),
            surface: surfaceLabel(model.surface.id).toLowerCase(),
            mu: rounded(model.rollingMu, 3)
          });
        }
        // Read from the model run (not the saved controls) so teacher locks
        // and the logged run always agree.
        return fillTemplate(__alloT('stem.skatelab.log_setup_gap', '{speed} mph · {angle}° · {gap} ft gap · {absorption} m absorption · {wind} · {air}'), {
          speed: String(Number(rounded(model.speedMph, 2))),
          angle: String(Number(rounded(model.angleDeg, 2))),
          gap: String(Number(rounded(model.gapFt, 2))),
          absorption: String(Number(rounded(model.landingCompressionM, 3))),
          wind: windName(model.wind && model.wind.id).toLowerCase(),
          air: model.airDrag
            ? __alloT('stem.skatelab.log_setup_drag_on', 'drag on')
            : __alloT('stem.skatelab.log_setup_ideal_air', 'ideal air')
        });
      }

      function awardRunXp(finishedSim, finishedSignature, estimateCredited, predictionOutcome) {
        var awards = [];
        if (predictionOutcome) {
          var predictAwards = _profileXpCountWithPrefix(d, 'skatelab_predict_');
          if (predictAwards < 25) {
            awards.push({ id: 'skatelab_predict_' + signatureHash(finishedSignature + '|' + predictionOutcome.promptId), points: 2,
              reason: __alloT('stem.skatelab.xp_prediction', 'Skate Lab: made a prediction and checked it against the model') });
          }
        }
        var setupCredits = _profileXpCountWithPrefix(d, 'skatelab_setup_');
        if (setupCredits < 30) {
          awards.push({ id: 'skatelab_setup_' + signatureHash(finishedSignature), points: 2,
            reason: __alloT('stem.skatelab.xp_new_setup', 'Skate Lab: tested a new physics setup') });
        }
        // The untouched default (180° neutral, 3 pumps) lands on its own, so the
        // trick awards need the learner's own spin, body or pump change.
        if (finishedSim.mode === 'halfpipe' && finishedSim.runSuccessful && trickSetupChanged(finishedSim)) {
          awards.push({ id: 'skatelab_trick_landed', points: 10,
            reason: __alloT('stem.skatelab.xp_trick_landed', 'Skate Lab: landed a spin on target') });
          if (finishedSim.landingHalfTurns % 2 === 1) {
            awards.push({ id: 'skatelab_half_turn', points: 10,
              reason: __alloT('stem.skatelab.xp_half_turn', 'Skate Lab: landed a half-turn spin') });
          }
        }
        // The untouched Gap setup lands in the zone on its own, so this award
        // needs a setup the learner changed (the same rule as the trick awards).
        if (finishedSim.mode === 'gap' && finishedSim.runSuccessful && gapSetupChanged(finishedSim, withLocks(DEFAULTS))) {
          awards.push({ id: 'skatelab_gap_landing', points: 10,
            reason: __alloT('stem.skatelab.xp_gap_landing', 'Skate Lab: landed a gap jump in the zone') });
        }
        if (finishedSim.mode === 'flat' && finishedSim.moves) {
          awards.push({ id: 'skatelab_flat_stop', points: 5,
            reason: __alloT('stem.skatelab.xp_flat_stop', 'Skate Lab: measured a friction stop') });
        }
        if (estimateCredited) {
          var estimateAwards = _profileXpCountWithPrefix(d, 'skatelab_estimate_');
          if (estimateAwards < 20) {
            awards.push({ id: 'skatelab_estimate_' + signatureHash(finishedSignature), points: 5,
              reason: __alloT('stem.skatelab.xp_estimate', 'Skate Lab: estimate within 10%') });
          }
        }
        var fresh = awards.filter(function(award) {
          return !_hasProfileXp(d, award.id);
        });
        fresh.forEach(function(award) {
          xpAwardedRef.current[_activeProfileKey + '::' + award.id] = true;
          if (typeof _awardXPRef.current === 'function') {
            try { _awardXPRef.current(award.id, award.points, award.reason); } catch (err) {}
          }
        });
        return fresh.map(function(award) { return award.id; });
      }

      function finishRun(finishedSim, shouldLog, blind) {
        animationRef.current = null;
        playbackRef.current = null;
        commitPlayhead(1);
        setPaused(false);
        setRunning(false);
        announcedPhaseRef.current = null;
        var finishedText = resultText(finishedSim);
        if (shouldLog || simulationSignature(finishedSim) === currentSimulationSignature) {
          setModelStatus(finishedSim, finishedText);
        } else {
          setLocalStatus(null);
        }
        if (!shouldLog) {
          announce(finishedText);
          return;
        }

        var finishedSignature = simulationSignature(finishedSim);
        var finishedHash = signatureHash(finishedSignature);
        // Stage D: a prediction counts only if this setup's results were hidden
        // at Run; an estimate or hang-time guess also needs a setup that is not
        // already in the log (whose rows show the answer).
        var freshSetup = !!blind && !d.experiments.some(function(entry) { return entry.sig === finishedHash; });
        var actual = measuredValueFt(finishedSim);
        var estimate = Number(estimateText);
        var hasEstimate = estimateValid;
        var errorPct = hasEstimate ? Math.abs(estimate - actual) / Math.max(0.01, actual) * 100 : null;
        // Repeating the same estimate for the same setup earns credit once.
        var estimateKey = finishedSignature + '|' + (hasEstimate ? rounded(estimate, 2) : '');
        var estimateCredited = freshSetup && errorPct !== null && errorPct <= 10 &&
          d.estimateCredits.indexOf(estimateKey) === -1 &&
          d.moonSeen.indexOf(finishedHash) === -1;
        // P3-1: check the committed prediction by running the model.
        var predictionOutcome = null;
        if (blind && predictionChoice && activePromptId && finishedSignature === currentSimulationSignature) {
          var evaluation = null;
          try { evaluation = evaluatePrediction(activePromptId, finishedSim); } catch (err) { evaluation = null; }
          var judged = judgePrediction(activePromptId, predictionChoice, evaluation);
          if (judged) {
            predictionOutcome = {
              signature: finishedSignature,
              promptId: activePromptId,
              choice: predictionChoice,
              correct: evaluation.correct,
              matched: judged.matched,
              misconception: judged.misconception,
              facts: evaluation.facts,
              tryPatch: evaluation.tryPatch,
              tryProgress: evaluation.tryProgress
            };
          }
        }
        // Stage C P4-1: every mission is checked against this finished run.
        // A hang-time guess counts only if it was typed for this setup before
        // any Moon run of the same setup revealed the answer.
        var missionGuessValue = freshSetup && d.missionGuess && d.missionGuess.signature === finishedSignature &&
          d.moonSeen.indexOf(finishedHash) === -1 ? d.missionGuess.value : null;
        // Stage E: the log keeps the hang-time guess typed for this setup.
        var guessMissionNow = getMission(d.activeMission);
        var loggedGuess = guessMissionNow && guessMissionNow.guess && finishedSim.mode === 'halfpipe' && d.missionGuess &&
          d.missionGuess.signature === finishedSignature ? hangGuessOf(d.missionGuess.value) : null;
        var missionResults = MISSIONS.map(function(mission) {
          if (mission.mode !== finishedSim.mode) return null;
          try { return checkMission(mission.id, finishedSim, { guess: missionGuessValue }); } catch (err) { return null; }
        }).filter(Boolean);
        var missionXpIds = [];
        var newlyDone = [];
        missionResults.forEach(function(missionResult) {
          if (!missionResult.done) return;
          var xpId = 'skatelab_mission_' + missionResult.id;
          var curMRec = _safeOwnGet(d.missions, missionResult.id, null);
          if (!(curMRec && curMRec.done)) newlyDone.push(missionResult.id);
          if (_hasProfileXp(d, xpId)) return;
          xpAwardedRef.current[_activeProfileKey + '::' + xpId] = true;
          missionXpIds.push(xpId);
          if (typeof _awardXPRef.current === 'function') {
            try {
              _awardXPRef.current(xpId, getMission(missionResult.id).xp, fillTemplate(__alloT('stem.skatelab.xp_mission', 'Skate Lab mission complete: {title}'), {
                title: missionText(missionResult.id).title
              }));
            } catch (err) {}
          }
        });
        var activeMissionResult = null;
        missionResults.forEach(function(missionResult) { if (missionResult.id === d.activeMission) activeMissionResult = missionResult; });
        var missionAnnouncement = activeMissionResult
          ? ' ' + fillTemplate(__alloT('stem.skatelab.mission_announce', 'Mission “{title}”: {result}'), {
            title: missionText(activeMissionResult.id).title,
            result: missionResultText(activeMissionResult)
          })
          : '';
        newlyDone.forEach(function(id) {
          if (activeMissionResult && activeMissionResult.id === id) return;
          missionAnnouncement += ' ' + fillTemplate(__alloT('stem.skatelab.mission_announce_done', 'Mission complete: {title}.'), { title: missionText(id).title });
        });
        announce((predictionOutcome
          ? finishedText + ' ' + (hideAnswers
            ? __alloT('stem.skatelab.predict_saved_short', 'Your prediction is saved for your teacher.')
            : predictionVerdictText(predictionOutcome))
          : finishedText) + missionAnnouncement);
        var newXpIds = awardRunXp(finishedSim, finishedSignature, estimateCredited, predictionOutcome).concat(missionXpIds);
        var isMoonHalfpipe = finishedSim.mode === 'halfpipe' && Math.abs(finishedSim.gravity - 1.62) < 1e-6;
        var runView = viewMode;
        var runSurface = finishedSim.mode === 'gap' ? null : finishedSim.surface.id;
        var runRecord = simRecord(finishedSim);
        var runNumbers = runValues(finishedSim);

        upd(function(current) {
          var stats = _safeMerge(DEFAULTS.stats, current.stats);
          var alreadyCredited = (current.estimateCredits || []).indexOf(estimateKey) !== -1;
          var credit = estimateCredited && !alreadyCredited;
          stats.runs = (stats.runs || 0) + 1;
          stats.successful = (stats.successful || 0) + (simulationSuccessful(finishedSim) ? 1 : 0);
          stats.withinTen = (stats.withinTen || 0) + (credit ? 1 : 0);
          var runViews = _safePlainCopy(current.runViews);
          if (_isSafeKey(runView)) runViews[runView] = true;
          var runSurfaces = _safePlainCopy(current.runSurfaces);
          if (runSurface && _isSafeKey(runSurface)) runSurfaces[runSurface] = true;
          var xpCredits = (current.xpCredits || []).slice();
          if (_activeProfileKey === 'default') {
            newXpIds.forEach(function(id) { if (xpCredits.indexOf(id) === -1) xpCredits.push(id); });
          }
          var xpCreditsByProfile = _markProfileXpInMap(current.xpCreditsByProfile, newXpIds);
          var entryId = Date.now();
          while ((current.experiments || []).some(function(existing) { return existing.id === entryId; })) entryId += 1;
          var entry = {
            id: entryId,
            n: stats.runs,
            sig: finishedHash,
            mode: finishedSim.mode,
            view: current.viewMode,
            setup: experimentSetupText(finishedSim, current),
            measured: actual,
            unit: 'ft',
            estimate: hasEstimate ? estimate : null,
            errorPct: errorPct,
            landed: finishedSim.landed,
            contactSafe: !!finishedSim.contactSafe,
            trickGoalMet: finishedSim.mode === 'halfpipe' ? !!finishedSim.trickGoalMet : null,
            outcome: finishedSim.outcome,
            runSuccessful: simulationSuccessful(finishedSim),
            record: runRecord,
            values: runNumbers
          };
          if (loggedGuess !== null) {
            entry.hangGuess = loggedGuess;
            entry.hangErrPct = Math.abs(loggedGuess - finite(finishedSim.airTime, 0)) / Math.max(0.000001, finite(finishedSim.airTime, 0)) * 100;
          }
          var activeInvestigation = getInvestigation(current.activeInvestigation);
          var planStep = matchPlanStep(activeInvestigation, withLocks(current));
          if (planStep !== -1) {
            entry.inv = activeInvestigation.id;
            entry.step = planStep;
          }
          var missions = _safePlainCopy(current.missions);
          missionResults.forEach(function(missionResult) {
            if (!_isSafeKey(missionResult.id)) return;
            var isActive = current.activeMission === missionResult.id;
            if (!isActive && !missionResult.done) return;
            var next = _safeMerge({ done: false, tries: 0 }, _safeOwnGet(missions, missionResult.id, null));
            if (isActive) {
              next.tries = finite(next.tries, 0) + 1;
              next.last = missionResult.value != null && Number.isFinite(Number(missionResult.value))
                ? Number(Number(missionResult.value).toPrecision(4))
                : null;
              next.reason = missionResult.reason;
              next.err = Number.isFinite(missionResult.guessErrorPct) ? Math.round(missionResult.guessErrorPct) : null;
            }
            if (missionResult.done) next.done = true;
            missions[missionResult.id] = next;
          });
          var moonSeen = (current.moonSeen || []).slice();
          if (isMoonHalfpipe && moonSeen.indexOf(finishedHash) === -1) moonSeen = moonSeen.concat([finishedHash]).slice(-40);
          var predictionStats = _safeMerge(DEFAULTS.predictionStats, current.predictionStats);
          var tally = _safePlainCopy(current.misconceptionTally);
          if (predictionOutcome) {
            predictionStats.made += 1;
            predictionStats.matched += predictionOutcome.matched ? 1 : 0;
            if (predictionOutcome.misconception && _isSafeKey(predictionOutcome.misconception)) {
              tally[predictionOutcome.misconception] = (finite(_safeOwnGet(tally, predictionOutcome.misconception, 0), 0)) + 1;
            }
          }
          return {
            lastResult: resultRecord(finishedSim),
            lastSim: simRecord(finishedSim),
            previousSim: isComparableSimulation(current.lastSim) ? simRecord(current.lastSim) : null,
            experiments: [entry].concat(current.experiments || []).slice(0, 50),
            predictionResult: predictionOutcome || current.predictionResult || null,
            predictionStats: predictionStats,
            misconceptionTally: tally,
            missions: missions,
            moonSeen: moonSeen,
            stats: stats,
            runViews: runViews,
            runSurfaces: runSurfaces,
            estimateCredits: credit
              ? [estimateKey].concat(current.estimateCredits || []).slice(0, 40)
              : (current.estimateCredits || []),
            // Never trimmed: a dropped id would pay again. Every id family is
            // capped (predict 25, setup 30, estimate 20) or one-time.
            xpCredits: xpCredits,
            xpCreditsByProfile: xpCreditsByProfile
          };
        });
      }

      function runningStatusText(model) {
        if (model.mode === 'halfpipe') return __alloT('stem.skatelab.status_running_halfpipe', 'Running the energy model…');
        if (model.mode === 'flat') return __alloT('stem.skatelab.status_running_flat', 'Running the push-and-coast model…');
        return __alloT('stem.skatelab.status_running_gap', 'Solving the projectile path…');
      }

      // ---- Stage C P5-1 speech and sound ----
      // Fail-silent mute check covering __alloIsGlobalMuted() and all host mute flags.
      function globalMuted() {
        if (typeof window === 'undefined') return true;
        try {
          if (typeof window.__alloIsGlobalMuted === 'function' && window.__alloIsGlobalMuted()) return true;
        } catch (err) {
          return true;
        }
        try {
          if (window._alloGlobalMute || window.__alloGlobalMuted === true ||
              window.__alloFlowMuted === true || window.__alloSoundMuted === true) return true;
        } catch (err) {
          return true;
        }
        try {
          if (window.localStorage && (window.localStorage.getItem('alloflow-global-muted') === 'true' ||
              window.localStorage.getItem('allo_global_muted') === '1')) return true;
        } catch (err) {}
        return false;
      }
      // STEAM Lab header narration switch: 'off' silences the Narrate phases
      // ("Read the result aloud" still speaks); unset or unreadable = not off.
      function headerNarrationOff() {
        try { return window.localStorage.getItem('alloflow_canvas_narrate') === 'off'; } catch (err) { return false; }
      }
      function speakWithBrowser(text, narration) {
        try {
          if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function') {
            var u = new window.SpeechSynthesisUtterance(String(text));
            window.speechSynthesis.cancel();
            window.speechSynthesis.speak(u);
            ownUtterRef.current = { u: u, narration: !!narration };
            u.onend = u.onerror = function() { if (ownUtterRef.current && ownUtterRef.current.u === u) ownUtterRef.current = null; };
            return true;
          }
        } catch (err) {}
        return false;
      }
      function stopOwnSpeech(narrationOnly) {
        var own = ownUtterRef.current;
        if (!own || (narrationOnly && !own.narration)) return;
        ownUtterRef.current = null;
        try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (err) {}
      }
      // Narrate switched off: drop lines still coming, stop the host's audio
      // (ctx.stopTTS; older hosts lack it) and this tool's own browser voice.
      function stopNarration() {
        speechGenRef.current++;
        if (typeof _stopTTSRef.current === 'function') { try { _stopTTSRef.current(); } catch (err) {} }
        stopOwnSpeech(false);
      }
      // Speaks through the host voice (ctx.callTTS) or the browser voice.
      // Automatic narration is throttled so phases do not talk over each other.
      // narration: a Narrate line, which the header switch 'off' silences.
      function speak(text, userInitiated, narration) {
        if (!text || globalMuted() || (narration && headerNarrationOff())) return false;
        var now = Date.now();
        if (!userInitiated && now - lastSpeechRef.current < 1200) return false;
        lastSpeechRef.current = now;
        var gen = speechGenRef.current;
        function fallback() {
          if (gen !== speechGenRef.current || globalMuted() || (narration && headerNarrationOff())) return;
          speakWithBrowser(text, narration);
        }
        if (typeof ctx.callTTS === 'function') {
          try {
            var pending = ctx.callTTS(String(text), undefined, undefined, { force: true });
            if (pending && typeof pending.then === 'function') {
              pending.then(function(url) { if (!url) fallback(); }, fallback);
            }
            return true;
          } catch (err) {}
        }
        return speakWithBrowser(text, narration);
      }
      function audioContextForSound() {
        try {
          if (window.StemLab && typeof window.StemLab.audioContext === 'function') return window.StemLab.audioContext();
        } catch (err) {}
        if (audioRef.current && audioRef.current.state !== 'closed') return audioRef.current;
        var Ctor = typeof window !== 'undefined' ? (window.AudioContext || window.webkitAudioContext) : null;
        if (!Ctor) return null;
        try { audioRef.current = new Ctor(); } catch (err) { audioRef.current = null; }
        return audioRef.current;
      }
      function stopSonify() {
        var handle = sonifyHandleRef.current;
        sonifyHandleRef.current = null;
        if (handle) { try { handle.stop(); } catch (err) {} }
        setSonifyPlaying(false);
      }
      function startSonify(model, fromProgress, speed) {
        stopSonify();
        if (globalMuted()) {
          announce(__alloT('stem.skatelab.sound_muted', 'Sound is muted in the app, so the run cannot be played as sound.'));
          return false;
        }
        var plan = skateSonifyPlan(model, { speed: speed, fromProgress: fromProgress });
        var ac = plan ? audioContextForSound() : null;
        if (!plan || !ac) {
          if (!ac && plan) announce(__alloT('stem.skatelab.sound_unavailable', 'Sound is not available in this browser.'));
          return false;
        }
        try { if (ac.state === 'suspended' && typeof ac.resume === 'function') ac.resume(); } catch (err) {}
        var handle = null;
        handle = skateSonifyPlay(plan, ac, function() {
          if (sonifyHandleRef.current === handle) {
            sonifyHandleRef.current = null;
            setSonifyPlaying(false);
          }
        });
        if (!handle) return false;
        sonifyHandleRef.current = handle;
        setSonifyPlaying(true);
        return true;
      }
      // Narrates a phase change during playback when narration is on.
      function narrateProgress(model, progress) {
        if (!d.narrate) return;
        var sample = sampleModel(model, progress);
        if (spokenPhaseRef.current === sample.phase) return;
        spokenPhaseRef.current = sample.phase;
        speak(narrationText(model, sample), false, true);
      }
      // Narrate on = this tool talks by itself while the header switch is unset:
      // tell the host so its narration button shows on (older hosts lack it).
      React.useEffect(function() {
        if (typeof ctx.setToolVoice !== 'function') return undefined;
        ctx.setToolVoice(d.narrate === true);
        return function() { ctx.setToolVoice(false); };
      }, [d.narrate]);
      // Header switch pressed to 'off' (the host stops its own audio): stop ours too.
      React.useEffect(function() { if (headerNarrationOff()) stopOwnSpeech(true); });

      React.useEffect(function() {
        _mountedRef.current = true;
        function onGlobalMuteChanged() {
          if (!globalMuted()) return;
          speechGenRef.current++;
          var activeHandle = sonifyHandleRef.current;
          sonifyHandleRef.current = null;
          if (activeHandle) { try { activeHandle.stop(); } catch (err) {} }
          if (_mountedRef.current) setSonifyPlaying(false);
          if (typeof _stopTTSRef.current === 'function') { try { _stopTTSRef.current(); } catch (err) {} }
          ownUtterRef.current = null;
          try { if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel(); } catch (err) {}
        }
        if (typeof window !== 'undefined' && window.addEventListener) {
          window.addEventListener('alloflow-mute-changed', onGlobalMuteChanged);
        }
        return function() {
          _mountedRef.current = false;
          hintReqSeqRef.current++;
          if (typeof window !== 'undefined' && window.removeEventListener) {
            window.removeEventListener('alloflow-mute-changed', onGlobalMuteChanged);
          }
          speechGenRef.current++;
          var handle = sonifyHandleRef.current;
          sonifyHandleRef.current = null;
          if (handle) { try { handle.stop(); } catch (err) {} }
          if (audioRef.current && typeof audioRef.current.close === 'function') {
            try { audioRef.current.close(); } catch (err) {}
          }
          audioRef.current = null;
          if (typeof _stopTTSRef.current === 'function') { try { _stopTTSRef.current(); } catch (err) {} }
          stopOwnSpeech(false);
        };
      }, []);

      // When a disabled control drops focus to <body> mid-run, the shortcuts
      // still reach Skate Lab. Keys typed anywhere else are never handled here.
      React.useEffect(function() {
        if (typeof document === 'undefined' || !document.addEventListener) return undefined;
        function onDocumentKey(event) {
          var active = document.activeElement;
          if (active && active !== document.body && active !== document.documentElement) return;
          if (!shellRef.current || !shellRef.current.isConnected) return;
          if (keyHandlerRef.current) keyHandlerRef.current(event);
        }
        document.addEventListener('keydown', onDocumentKey);
        return function() { document.removeEventListener('keydown', onDocumentKey); };
      }, []);

      function playbackDurationMs(model, speed) {
        // One consistent time scale: at 1× one model second plays in one second.
        return Math.max(1, finite(model.motionDuration, 0) * 1000 / Math.max(0.01, speed));
      }

      // blind: the results of this setup were hidden when Run was pressed, so
      // a prediction, estimate or hang-time guess made for it can count.
      // clip (replays only): { from, to, speed } plays part of a finished run,
      // for example the air in slow motion. A clip never logs and never scores.
      function animateModel(model, shouldLog, blind, clip) {
        if (clip) { shouldLog = false; blind = false; }
        var clipFrom = clip ? clamp(finite(clip.from, 0), 0, 1) : 0;
        var clipTo = clip ? clamp(finite(clip.to, 1), clipFrom, 1) : 1;
        var runSpeed = clip && PLAYBACK_SPEEDS.indexOf(Number(clip.speed)) !== -1 ? Number(clip.speed) : playbackSpeed;
        if (animationRef.current !== null) cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
        playbackRef.current = null;
        commitPlayhead(clipFrom);
        lastTelemetryPaintRef.current = 0;
        setPaused(false);
        setRunning(true);
        setModelStatus(model, runningStatusText(model));
        spokenPhaseRef.current = null;
        stopSonify();
        if (motionReduced()) {
          commitPlayhead(1);
          drawScene(canvasRef.current, model, 1, renderConfig(model, true));
          finishRun(model, shouldLog, blind);
          return;
        }
        if (d.sonify) startSonify(model, clipFrom, runSpeed);
        narrateProgress(model, clipFrom);

        var session = {
          model: model,
          shouldLog: !!shouldLog,
          blind: !!blind,
          duration: playbackDurationMs(model, runSpeed),
          progress: clipFrom,
          anchorTime: null,
          paused: false,
          frame: null
        };
        function frame(time) {
          if (playbackRef.current !== session || session.paused) return;
          if (motionReduced()) {
            drawScene(canvasRef.current, model, 1, renderConfig(model, true));
            finishRun(model, session.shouldLog, session.blind);
            return;
          }
          if (session.anchorTime === null) {
            session.anchorTime = time - session.progress * session.duration;
          }
          var progress = clamp((time - session.anchorTime) / session.duration, 0, clipTo);
          session.progress = progress;
          playheadRef.current = progress;
          if (time - lastTelemetryPaintRef.current >= 90 || progress >= clipTo) {
            lastTelemetryPaintRef.current = time;
            setPlayhead(progress);
          }
          drawScene(canvasRef.current, model, progress, renderConfig(model, true));
          narrateProgress(model, progress);
          if (progress < clipTo) animationRef.current = requestAnimationFrame(frame);
          else {
            animationRef.current = null;
            if (playbackRef.current !== session) return;
            if (clip && clipTo < 1) {
              // A clip that stops before the end leaves the playhead there.
              playbackRef.current = null;
              commitPlayhead(clipTo);
              setPaused(false);
              setRunning(false);
              stopSonify();
              setModelStatus(model, resultText(model));
              return;
            }
            finishRun(model, session.shouldLog, session.blind);
          }
        }
        session.frame = frame;
        playbackRef.current = session;
        animationRef.current = requestAnimationFrame(session.frame);
      }

      function changePlaybackSpeed(nextSpeed) {
        nextSpeed = PLAYBACK_SPEEDS.indexOf(Number(nextSpeed)) !== -1 ? Number(nextSpeed) : 1;
        var session = playbackRef.current;
        if (session) {
          session.progress = playheadRef.current;
          session.duration = playbackDurationMs(session.model, nextSpeed);
          session.anchorTime = null;
          // Keep the sound in step with the new speed.
          if (sonifyHandleRef.current && !session.paused) startSonify(session.model, session.progress, nextSpeed);
        }
        upd({ playbackSpeed: nextSpeed });
      }

      function pausePlayback() {
        var session = playbackRef.current;
        if (!running || paused || !session) return;
        session.progress = playheadRef.current;
        session.anchorTime = null;
        session.paused = true;
        if (animationRef.current !== null) cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
        commitPlayhead(session.progress);
        setPaused(true);
        stopSonify();
        var pausedSample = sampleModel(session.model, session.progress);
        var pausedText = fillTemplate(__alloT('stem.skatelab.status_paused', 'Paused at {phase} · {time} seconds.'), {
          phase: phaseLabel(pausedSample.phase),
          time: rounded(pausedSample.time, 2)
        });
        setModelStatus(session.model, pausedText);
        announce(pausedText);
      }

      function resumePlayback() {
        var session = playbackRef.current;
        if (!running || !paused || !session) return;
        session.progress = playheadRef.current;
        session.anchorTime = null;
        session.paused = false;
        lastTelemetryPaintRef.current = 0;
        setPaused(false);
        if (d.sonify) startSonify(session.model, session.progress, playbackSpeed);
        setModelStatus(session.model, session.model.mode === 'halfpipe'
          ? __alloT('stem.skatelab.status_resuming_halfpipe', 'Resuming the energy model…')
          : (session.model.mode === 'flat'
            ? __alloT('stem.skatelab.status_resuming_flat', 'Resuming the push-and-coast model…')
            : __alloT('stem.skatelab.status_resuming_gap', 'Resuming the projectile path…')));
        animationRef.current = requestAnimationFrame(session.frame);
      }

      function togglePlayback() {
        if (paused) resumePlayback();
        else pausePlayback();
      }

      // "Skip to the air": moves the playback (never the model) to just before
      // takeoff. The run then plays on to its end, where finishRun logs and
      // scores it exactly as it would have without the skip.
      function skipToAir() {
        var session = playbackRef.current;
        if (!running || !session) return;
        var target = skipToAirProgress(session.model);
        if (target === null || playheadRef.current >= target) return;
        session.progress = target;
        session.anchorTime = null;
        lastTelemetryPaintRef.current = 0;
        commitPlayhead(target);
        if (canvasRef.current) drawScene(canvasRef.current, session.model, target, renderConfig(session.model, true));
        if (!session.paused && sonifyHandleRef.current) startSonify(session.model, target, playbackSpeed);
        announce(fillTemplate(__alloT('stem.skatelab.skip_to_air_done', 'Skipped ahead to {time} seconds, just before takeoff.'), {
          time: rounded(sampleModel(session.model, target).time, 2)
        }));
        // The button leaves the page once the air is near, so the focus moves to Pause.
        if (typeof document !== 'undefined') {
          setTimeout(function() {
            var active = document.activeElement;
            if (active && active !== document.body && active.isConnected !== false) return;
            var pause = document.querySelector('.skatelab-shell [data-skatelab-playback-toggle]');
            if (pause && typeof pause.focus === 'function') pause.focus();
          }, 0);
        }
      }

      function chooseView(nextView) {
        if (running) return;
        upd({ viewMode: nextView });
      }

      function chooseSurface(nextSurface) {
        if (running || isLocked('surfaceId')) return;
        upd({ surfaceId: nextSurface });
      }

      var MODE_ORDER = ['halfpipe', 'gap', 'flat'];

      function chooseMode(nextMode) {
        if (running || nextMode === mode || isLocked('mode')) return;
        commitPlayhead(0);
        setLocalStatus(null);
        announcedPhaseRef.current = null;
        upd({ mode: nextMode });
      }

      function modeKeyDown(event) {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight' &&
            event.key !== 'Home' && event.key !== 'End') return;
        event.preventDefault();
        var index = MODE_ORDER.indexOf(mode);
        var next;
        if (event.key === 'Home') next = MODE_ORDER[0];
        else if (event.key === 'End') next = MODE_ORDER[MODE_ORDER.length - 1];
        else next = MODE_ORDER[(index + (event.key === 'ArrowRight' ? 1 : MODE_ORDER.length - 1)) % MODE_ORDER.length];
        chooseMode(next);
        if (typeof document !== 'undefined') {
          setTimeout(function() {
            var target = document.getElementById('sk-mode-tab-' + next);
            if (target) target.focus();
          }, 0);
        }
      }

      // Scrubbing redraws freely but announces only a change of phase, and
      // slider drags wait until the playhead settles before announcing.
      function inspectPlayhead(nextProgress, announceNow) {
        if (running || predictionLocked) return;
        nextProgress = clamp(finite(nextProgress, 0), 0, 1);
        commitPlayhead(nextProgress);
        if (canvasRef.current) drawScene(canvasRef.current, sim, nextProgress, renderConfig());
        var inspected = sampleModel(sim, nextProgress);
        setModelStatus(sim, fillTemplate(__alloT('stem.skatelab.status_inspecting', 'Inspecting {phase} at {time} seconds.'), {
          phase: phaseLabel(inspected.phase),
          time: rounded(inspected.time, 2)
        }) + ' ' + phaseLearningText(sim, inspected));
        if (announcedPhaseRef.current === inspected.phase) return;
        announcedPhaseRef.current = inspected.phase;
        var phaseAnnouncement = fillTemplate(__alloT('stem.skatelab.announce_phase', 'Inspecting {phase}.'), {
          phase: phaseLabel(inspected.phase)
        });
        if (announceNow) {
          announce(phaseAnnouncement);
          return;
        }
        if (announceTimerRef.current) clearTimeout(announceTimerRef.current);
        announceTimerRef.current = setTimeout(function() {
          announceTimerRef.current = null;
          setAnnouncement(phaseAnnouncement);
        }, 450);
      }

      var lockedNoteText = __alloT('stem.skatelab.locked_by_teacher', 'Locked by your teacher.');
      function lockedNote(key) {
        return isLocked(key) ? h('p', { className: 'sk-help sk-locked-note' }, h('span', { 'aria-hidden': 'true' }, '🔒 '), lockedNoteText) : null;
      }

      function rangeControl(id, label, value, min, max, step, unit, onChange, help, lockKey) {
        var locked = !!lockKey && isLocked(lockKey);
        return h('div', { className: 'sk-control' },
          h('div', { className: 'sk-control-head' },
            h('label', { htmlFor: id }, label),
            h('output', { htmlFor: id }, value + unit)
          ),
          h('input', {
            id: id,
            type: 'range',
            min: min,
            max: max,
            step: step,
            value: value,
            disabled: running || locked,
            onChange: onChange
          }),
          help && h('p', { className: 'sk-help' }, help),
          locked && lockedNote(lockKey)
        );
      }

      function radioGrid(name, value, options, onChange, groupLabel, lockKey) {
        var locked = !!lockKey && isLocked(lockKey);
        return h('div', { className: 'sk-radio-grid', role: 'radiogroup', 'aria-label': groupLabel || name },
          options.map(function(option) {
            var id = 'sk-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + option.id;
            return h('label', { key: option.id, htmlFor: id },
              h('input', {
                id: id,
                type: 'radio',
                name: 'sk-' + name,
                value: option.id,
                checked: value === option.id,
                disabled: running || locked,
                onChange: function() { onChange(option.id); }
              }),
              h('span', null, option.label)
            );
          })
        );
      }

      // An estimate counts only for the setup it was typed for.
      var estimateFresh = !d.estimateSignature || d.estimateSignature === currentSimulationSignature;
      var estimateText = estimateFresh && d.estimateValue != null ? String(d.estimateValue) : '';
      var estimateNumber = Number(estimateText);
      var estimateValid = estimateText.trim() !== '' && Number.isFinite(estimateNumber) && estimateNumber >= 0;
      // P3-1: one choice question per new setup, rotating through this mode's prompts.
      var availablePrompts = predictionPromptsFor(mode, d.airDrag);
      var storedPrediction = d.prediction && d.prediction.signature === currentSimulationSignature ? d.prediction : null;
      var activePromptId = storedPrediction && availablePrompts.indexOf(storedPrediction.promptId) !== -1
        ? storedPrediction.promptId
        : (availablePrompts.length ? availablePrompts[(finite(d.predictionStats.made, 0)) % availablePrompts.length] : null);
      var predictionChoice = storedPrediction && storedPrediction.promptId === activePromptId &&
        _safeOwnGet(PREDICTION_PROMPTS, activePromptId, null) && _safeOwnGet(PREDICTION_PROMPTS, activePromptId, null).options.indexOf(storedPrediction.choice) !== -1
        ? storedPrediction.choice
        : null;
      var choiceMade = !!predictionChoice;
      // Stage E: on the hang-time mission a typed guess for this setup is a
      // prediction too (credit still needs a blind, fresh setup).
      var guessMission = getMission(d.activeMission);
      var guessShown = !!guessMission && !!guessMission.guess && mode === 'halfpipe';
      var guessMade = guessShown && !!d.missionGuess && d.missionGuess.signature === currentSimulationSignature &&
        hangGuessOf(d.missionGuess.value) !== null;
      var estimateBlocked = !!d.estimateChallenge && !estimateValid && !choiceMade && !guessMade;
      // (a) The alert appears only after Run was pressed without a prediction
      // for this setup; before that the same need is calm instruction text.
      var showPredictAlert = estimateBlocked && runAttemptSignature === currentSimulationSignature;
      var result = currentResult;
      var predictionLocked = !!d.estimateChallenge && !result && !running;
      // The run now playing, and where its "Skip to the air" button would jump to (null: no button).
      var skipAirTarget = running && playbackRef.current ? skipToAirProgress(playbackRef.current.model) : null;
      var motionReducedNow = motionReduced();
      var displayPlayhead = predictionLocked ? 0 : playhead;
      var currentSample = sampleModel(sim, displayPlayhead);
      var windEnergyOutJ = mode === 'gap' ? Math.max(0, -sim.windWorkJ) : 0;
      var deckPotentialReleaseJ = mode === 'gap'
        ? Math.max(0, -sim.flightPotentialEnergyJ)
        : 0;
      var energyLedgerSourceJ = mode === 'gap'
        ? sim.energyInputJ + Math.max(0, sim.windWorkJ) + deckPotentialReleaseJ
        : sim.energyInputJ;
      var energyLedgerMotionHeightJ = mode === 'gap'
        ? sim.flightKineticEnergyJ + Math.max(0, sim.flightPotentialEnergyJ)
        : (mode === 'flat' ? 0 : sim.mechanicalJ);
      var mechanicalPct = clamp(
        (energyLedgerMotionHeightJ / Math.max(1, energyLedgerSourceJ)) * 100,
        0,
        100
      );
      var thermalPct = mode === 'gap'
        ? clamp(
          sim.aerodynamicDissipationJ / Math.max(1, energyLedgerSourceJ) * 100,
          0,
          100
        )
        : clamp(sim.thermalJ / Math.max(1, energyLedgerSourceJ) * 100, 0, 100);
      var windEnergyOutPct = mode === 'gap'
        ? clamp(windEnergyOutJ / Math.max(1, energyLedgerSourceJ) * 100, 0, 100)
        : 0;
      var noAirText = __alloT('stem.skatelab.metric_no_air', 'No air');
      var metricData = mode === 'halfpipe' ? [
        { label: __alloT('stem.skatelab.metric_air', 'Air above lip'), value: sim.hasAir ? rounded(sim.hFt, 1) + ' ft' : noAirText },
        { label: __alloT('stem.skatelab.metric_hang', 'Hang time'), value: rounded(sim.airTime, 2) + ' s' },
        {
          label: __alloT('stem.skatelab.metric_rotation', 'Modeled rotation'),
          value: sim.hasAir
            ? Math.round(sim.completed) + '° · ' + (sim.landingStance === 'forward'
              ? __alloT('stem.skatelab.metric_stance_forward', 'forward')
              : __alloT('stem.skatelab.metric_stance_fakie', 'fakie'))
            : '—'
        },
        { label: __alloT('stem.skatelab.metric_rider_work', 'Work by rider'), value: Math.round(sim.riderWorkJ) + ' J' },
        { label: __alloT('stem.skatelab.metric_heat', 'Heat from friction'), value: Math.round(sim.thermalJ) + ' J' },
        { label: __alloT('stem.skatelab.metric_peak_load', 'Peak transition load'), value: rounded(sim.peakNormalG, 1) + ' g' }
      ] : (mode === 'flat' ? [
        { label: __alloT('stem.skatelab.metric_top_speed', 'Top speed'), value: rounded(sim.topSpeedMph, 1) + ' mph' },
        { label: __alloT('stem.skatelab.metric_stop_distance', 'Stopping distance'), value: rounded(sim.stopDistanceM, 2) + ' m' },
        { label: __alloT('stem.skatelab.metric_coast_time', 'Coasting time'), value: rounded(sim.coastTimeS, 1) + ' s' },
        { label: __alloT('stem.skatelab.metric_friction_force', 'Friction force'), value: rounded(sim.frictionN, 1) + ' N' },
        { label: __alloT('stem.skatelab.metric_push_work', 'Push work'), value: Math.round(sim.riderWorkJ) + ' J' },
        { label: __alloT('stem.skatelab.metric_heat_mumgd', 'Heat μ·m·g·d'), value: Math.round(sim.thermalJ) + ' J' }
      ] : [
        { label: __alloT('stem.skatelab.metric_range', 'Horizontal range'), value: rounded(sim.rangeFt, 1) + ' ft' },
        { label: __alloT('stem.skatelab.metric_peak_height', 'Peak height'), value: rounded(sim.peakFt, 1) + ' ft' },
        { label: __alloT('stem.skatelab.metric_flight_time', 'Flight time'), value: rounded(sim.airTime, 2) + ' s' },
        {
          label: sim.hasLandingContact
            ? __alloT('stem.skatelab.metric_landing_load', 'Landing load')
            : __alloT('stem.skatelab.metric_contact_load', 'Contact load'),
          value: sim.hasLandingContact
            ? fillTemplate(__alloT('stem.skatelab.metric_g_peak', '{value} g peak'), { value: rounded(getLandingPeakG(sim), 1) })
            : (sim.hasTerrainContact
              ? __alloT('stem.skatelab.metric_impact_not_modeled', 'Impact not modeled')
              : __alloT('stem.skatelab.metric_no_contact', 'No contact'))
        },
        {
          label: sim.hasLandingContact
            ? __alloT('stem.skatelab.metric_landing_angle', 'Landing angle')
            : __alloT('stem.skatelab.metric_terminal_angle', 'Terminal angle'),
          value: rounded(sim.landingAngleDeg, 0) + '°'
        },
        { label: __alloT('stem.skatelab.metric_drift', 'Lateral drift'), value: rounded(Math.abs(sim.crossDriftFt), 1) + ' ft' }
      ]);

      var phaseEvents;
      if (mode === 'halfpipe' && sim.hasAir) {
        phaseEvents = [
          { label: phaseEventName('start'), progress: 0, time: 0 },
          { label: phaseEventName('bottom'), progress: sim.bottomTime / sim.motionDuration, time: sim.bottomTime },
          { label: phaseEventName('lip'), progress: sim.rollTime / sim.motionDuration, time: sim.rollTime },
          { label: phaseEventName('apex'), progress: (sim.rollTime + sim.airTime * 0.5) / sim.motionDuration, time: sim.rollTime + sim.airTime * 0.5 },
          { label: phaseEventName(sim.reentryModeled ? 're-entry' : 'contact'), progress: sim.airLandingTime / sim.motionDuration, time: sim.airLandingTime },
          { label: phaseEventName(sim.reentryModeled ? 'return' : 'stop'), progress: 1, time: sim.motionDuration }
        ];
      } else if (mode === 'halfpipe') {
        phaseEvents = [
          { label: phaseEventName('start'), progress: 0, time: 0 },
          { label: phaseEventName('bottom'), progress: sim.bottomTime / sim.motionDuration, time: sim.bottomTime },
          { label: __alloT('stem.skatelab.event_far_wall', 'far wall'), progress: sim.firstTurnTime / sim.motionDuration, time: sim.firstTurnTime },
          { label: sim.endReason === 'time-limit' ? __alloT('stem.skatelab.event_time_limit', 'time limit') : __alloT('stem.skatelab.event_rest', 'at rest'), progress: 1, time: sim.motionDuration }
        ];
      } else if (mode === 'flat') {
        phaseEvents = [
          { label: phaseEventName('start'), progress: 0, time: 0 },
          { label: __alloT('stem.skatelab.event_push_end', 'push ends'), progress: Math.min(1, sim.pushTimeS / sim.motionDuration), time: Math.min(sim.pushTimeS, sim.motionDuration) },
          { label: phaseEventName('stop'), progress: 1, time: sim.motionDuration }
        ];
      } else {
        phaseEvents = [
          { label: phaseEventName('start'), progress: 0, time: 0 },
          { label: phaseEventName('ramp'), progress: sim.approachTime / sim.motionDuration, time: sim.approachTime },
          { label: phaseEventName('apex'), progress: (sim.approachTime + sim.peakTime) / sim.motionDuration, time: sim.approachTime + sim.peakTime },
          { label: phaseEventName(sim.hasLandingContact ? 'contact' : 'miss'), progress: (sim.approachTime + sim.airTime) / sim.motionDuration, time: sim.approachTime + sim.airTime },
          { label: phaseEventName(sim.hasLandingContact ? 'pulse end' : 'stop'), progress: 1, time: sim.motionDuration }
        ];
      }
      var phaseTimingText = predictionLocked ? __alloT('stem.skatelab.timing_hidden', 'Timing hidden until the model runs') : phaseEvents.map(function(event) {
        return fillTemplate(__alloT('stem.skatelab.timing_item', '{label} {time} seconds'), { label: event.label, time: rounded(event.time, 2) });
      }).join(', ');
      var activePhaseEventIndex = 0;
      var activePhaseDistance = Infinity;
      phaseEvents.forEach(function(event, index) {
        var distance = Math.abs(displayPlayhead - event.progress);
        if (distance <= activePhaseDistance) {
          activePhaseDistance = distance;
          activePhaseEventIndex = index;
        }
      });

      var traceProgressValues = [];
      function addTraceProgress(value) {
        var traceProgress = clamp(value, 0, 1);
        for (var traceSeen = 0; traceSeen < traceProgressValues.length; traceSeen++) {
          if (Math.abs(traceProgressValues[traceSeen] - traceProgress) < 0.0000001) return;
        }
        traceProgressValues.push(traceProgress);
      }
      function traceEventProgresses(model) {
        if (model.mode === 'halfpipe') {
          var modelAirLandingTime = finite(model.airLandingTime, model.rollTime + model.airTime);
          return [
            model.peakLoadTime / model.motionDuration,
            model.rollTime / model.motionDuration,
            modelAirLandingTime / model.motionDuration,
            finite(model.reentryPeakTime, modelAirLandingTime) / model.motionDuration
          ];
        }
        if (model.mode === 'flat') {
          return [model.pushTimeS / model.motionDuration];
        }
        return [
          model.approachTime / model.motionDuration,
          (model.approachTime + model.airTime) / model.motionDuration,
          (model.approachTime + model.airTime + model.landingStopTimeS) / model.motionDuration
        ];
      }
      function addTraceEvents(model) {
        traceEventProgresses(model).forEach(function(eventProgress) {
          addTraceProgress(eventProgress - 0.00001);
          addTraceProgress(eventProgress);
          addTraceProgress(eventProgress + 0.00001);
        });
      }
      // A long rocking run has many passes, so it needs a denser trace.
      var traceSteps = mode === 'halfpipe' ? 240 : 96;
      for (var traceStep = 0; traceStep <= traceSteps; traceStep++) {
        addTraceProgress(traceStep / traceSteps);
      }
      addTraceEvents(sim);
      if (comparisonSim) addTraceEvents(comparisonSim);
      traceProgressValues.sort(function(a, b) { return a - b; });

      // Flat ground plots speed (constant support load would be a flat line).
      function traceValue(traceSample) {
        return mode === 'flat'
          ? Math.max(0, finite(traceSample.speedMps, 0))
          : Math.max(0, finite(traceSample.normalG, 0));
      }
      function buildTraceSamples(model) {
        return traceProgressValues.map(function(traceProgress) {
          return { progress: traceProgress, loadG: traceValue(sampleModel(model, traceProgress)) };
        });
      }
      var traceSamples = buildTraceSamples(sim);
      var comparisonTraceSamples = comparisonSim ? buildTraceSamples(comparisonSim) : [];
      var traceMaxG = mode === 'flat' ? 0.1 : 1;
      traceSamples.concat(comparisonTraceSamples).forEach(function(traceSample) {
        traceMaxG = Math.max(traceMaxG, traceSample.loadG);
      });
      var traceTopY = 3;
      var traceBottomY = 27;
      function traceSvgX(traceProgress) {
        return 1 + clamp(traceProgress, 0, 1) * 98;
      }
      function traceSvgY(loadG) {
        return traceBottomY - clamp(loadG / traceMaxG, 0, 1) * (traceBottomY - traceTopY);
      }
      function buildTracePath(samples) {
        return samples.map(function(traceSample, traceIndex) {
          return (traceIndex === 0 ? 'M ' : 'L ') +
            rounded(traceSvgX(traceSample.progress), 2) + ' ' +
            rounded(traceSvgY(traceSample.loadG), 2);
        }).join(' ');
      }
      var tracePath = buildTracePath(traceSamples);
      var comparisonTracePath = comparisonTraceSamples.length ? buildTracePath(comparisonTraceSamples) : '';
      var tracePeakProgress = mode === 'halfpipe'
        ? sim.peakLoadTime / sim.motionDuration
        : (mode === 'flat'
          ? sim.pushTimeS / sim.motionDuration
          : (sim.approachTime + sim.airTime + sim.landingStopTimeS * 0.5) / sim.motionDuration);
      var traceReentryPeakProgress = mode === 'halfpipe'
        ? sim.reentryPeakTime / sim.motionDuration
        : null;
      function modelPeakValue(model) {
        if (model.mode === 'halfpipe') return model.peakNormalG;
        if (model.mode === 'flat') return model.topSpeed;
        return getLandingPeakG(model);
      }
      var tracePeakLoadG = modelPeakValue(sim);
      var comparisonPeakLoadG = comparisonSim ? modelPeakValue(comparisonSim) : 0;
      var traceCurrentLoadG = traceValue(currentSample);
      var traceCurrentX = traceSvgX(displayPlayhead);
      var traceCurrentY = traceSvgY(traceCurrentLoadG);
      var tracePeakX = traceSvgX(tracePeakProgress);
      var tracePeakY = traceSvgY(tracePeakLoadG);
      var traceReentryPeakX = mode === 'halfpipe' ? traceSvgX(traceReentryPeakProgress) : 0;
      var traceReentryPeakY = mode === 'halfpipe'
        ? traceSvgY(finite(sim.reentryPeakNormalG, sim.peakNormalG))
        : 0;
      var traceReferenceY = traceSvgY(mode === 'flat' ? 0 : 1);
      var traceHeaderLabel = mode === 'halfpipe'
        ? stageLabel('trace_halfpipe', scaffoldLevel)
        : (mode === 'flat' ? __alloT('stem.skatelab.trace_flat_label', 'Speed (m/s)') : stageLabel('trace_gap', scaffoldLevel));
      var traceHeaderDetail;
      if (mode === 'halfpipe') {
        traceHeaderDetail = fillTemplate(__alloT('stem.skatelab.trace_halfpipe_detail', 'now {now} g · peak {peak} g'), {
          now: rounded(traceCurrentLoadG, 1),
          peak: rounded(sim.peakNormalG, 1)
        });
      } else if (mode === 'flat') {
        traceHeaderDetail = fillTemplate(__alloT('stem.skatelab.trace_flat_detail', 'now {now} m/s · top {top} m/s · slope −μg = −{decel} m/s²'), {
          now: rounded(traceCurrentLoadG, 2),
          top: rounded(sim.topSpeed, 2),
          decel: rounded(sim.coastDecel, 3)
        });
      } else {
        traceHeaderDetail = sim.hasLandingContact
          ? fillTemplate(__alloT('stem.skatelab.trace_gap_detail', 'now {now} g · peak {peak} g · avg {avg} g for {time} s'), {
            now: rounded(traceCurrentLoadG, 1),
            peak: rounded(getLandingPeakG(sim), 1),
            avg: rounded(sim.landingImpactG, 1),
            time: rounded(sim.landingStopTimeS, 2)
          }) +
            (isLandingContactPhase(currentSample.phase)
              ? ' · ' + fillTemplate(__alloT('stem.skatelab.trace_com_drop', 'COM ↓ {value} m'), { value: rounded(currentSample.comCompressionM, 2) })
              : '')
          : fillTemplate(__alloT('stem.skatelab.trace_gap_no_contact', 'now {now} g · no supported landing contact'), {
            now: rounded(traceCurrentLoadG, 1)
          });
      }
      if (comparisonSim) {
        traceHeaderDetail += fillTemplate(__alloT('stem.skatelab.trace_vs_previous', ' · Δ {delta} vs previous'), {
          delta: mode === 'flat'
            ? signedDelta(tracePeakLoadG - comparisonPeakLoadG, 2, ' m/s')
            : signedDelta(tracePeakLoadG - comparisonPeakLoadG, 1, ' g')
        });
      }
      var traceNowSentence = fillTemplate(__alloT('stem.skatelab.trace_current_load', 'Current load at {time} seconds is {load} g.'), {
        time: rounded(currentSample.time, 2),
        load: rounded(traceCurrentLoadG, 1)
      });
      var traceSummary;
      if (mode === 'halfpipe') {
        traceSummary = fillTemplate(__alloT('stem.skatelab.trace_halfpipe_summary', 'Transition normal load trace over {duration} seconds: changing support through the drop-in and 0 g during flight. '), {
          duration: rounded(sim.motionDuration, 2)
        }) +
          (!sim.hasAir
            ? __alloT('stem.skatelab.trace_no_air', 'The rider never leaves the surface: the load peaks at each bottom crossing and fades as friction removes energy. ')
            : (sim.reentryModeled
              ? fillTemplate(__alloT('stem.skatelab.trace_reentry', 'After a tangent-matched wall re-entry the load peaks at {load} g before the return to the bottom. '), {
                load: rounded(sim.reentryPeakNormalG, 1)
              })
              : __alloT('stem.skatelab.trace_unsafe', 'The board reaches the wall outside the contact tolerance, so the model stops before assigning a support force or return path. '))) +
          traceNowSentence;
      } else if (mode === 'flat') {
        traceSummary = fillTemplate(__alloT('stem.skatelab.trace_flat_summary',
          'Speed trace over {duration} seconds: speed rises during the {push} s push, then falls in a straight line because friction is a constant force. Current speed at {time} seconds is {now} m/s.'), {
          duration: rounded(sim.motionDuration, 2),
          push: rounded(sim.pushTimeS, 1),
          time: rounded(currentSample.time, 2),
          now: rounded(traceCurrentLoadG, 2)
        });
      } else {
        traceSummary = fillTemplate(__alloT('stem.skatelab.trace_gap_summary', 'Support load trace over {duration} seconds: 1 g on approach and 0 g in free flight. '), {
          duration: rounded(sim.motionDuration, 2)
        }) +
          (sim.hasLandingContact
            ? fillTemplate(__alloT('stem.skatelab.trace_gap_pulse', 'Platform contact creates a smooth half-sine landing pulse with {avg} g average and {peak} g peak load over {time} seconds. The board stays at deck height while the rider COM compresses through {compression} meters; horizontal speed is held constant only during that contact window, and braking afterward is outside this model. '), {
              avg: rounded(sim.landingImpactG, 1),
              peak: rounded(getLandingPeakG(sim), 1),
              time: rounded(sim.landingStopTimeS, 2),
              compression: rounded(sim.landingCompressionM, 2)
            })
            : (sim.hasTerrainContact
              ? __alloT('stem.skatelab.trace_gap_face', 'The path hits the platform face without deck support; that impact response is not modeled. ')
              : __alloT('stem.skatelab.trace_gap_miss', 'The trajectory misses supported deck terrain, so there is no landing pulse or supported contact response. '))) +
          traceNowSentence +
          (isLandingContactPhase(currentSample.phase)
            ? fillTemplate(__alloT('stem.skatelab.trace_gap_compression', ' Current COM compression is {compression} meters, with {impulse} newton-seconds of net vertical impulse delivered.'), {
              compression: rounded(currentSample.comCompressionM, 2),
              impulse: Math.round(currentSample.landingNetImpulseDeliveredNs)
            })
            : '');
      }
      if (comparisonSim && mode !== 'flat') {
        traceSummary += fillTemplate((skLook === 'day' ? __alloT('stem.skatelab.trace_previous_day', ' The dashed purple line is the previous run, with a peak load of {peak} g over {duration} seconds. The current peak-load difference is {delta}.') : __alloT('stem.skatelab.trace_previous', ' The dashed lavender line is the previous run, with a peak load of {peak} g over {duration} seconds. The current peak-load difference is {delta}.')), {
          peak: rounded(comparisonPeakLoadG, 1),
          duration: rounded(comparisonSim.motionDuration, 2),
          delta: signedDelta(tracePeakLoadG - comparisonPeakLoadG, 1, ' g')
        });
      } else if (comparisonSim) {
        traceSummary += fillTemplate((skLook === 'day' ? __alloT('stem.skatelab.trace_flat_previous_day', ' The dashed purple line is the previous run, with a top speed of {top} m/s.') : __alloT('stem.skatelab.trace_flat_previous', ' The dashed lavender line is the previous run, with a top speed of {top} m/s.')), {
          top: rounded(comparisonPeakLoadG, 2)
        });
      }
      if (predictionLocked) {
        traceHeaderDetail = __alloT('stem.skatelab.trace_locked_detail', 'Run to reveal measured loads');
        traceSummary = fillTemplate(__alloT('stem.skatelab.trace_locked_summary', '{label} is hidden for the prediction challenge until this setup runs.'), {
          label: traceHeaderLabel
        });
      }

      var currentAirForceSummary = mode === 'gap' && sim.airDrag &&
        currentSample.airForceMagnitudeN > 0.01
        ? (Math.abs(currentSample.airForceZ) > 0.01
          ? fillTemplate(currentSample.airForceZ > 0
            ? __alloT('stem.skatelab.summary_air_force_right', ' At this phase F-air is {force} newtons, with a {side} newton lateral component toward the right.')
            : __alloT('stem.skatelab.summary_air_force_left', ' At this phase F-air is {force} newtons, with a {side} newton lateral component toward the left.'), {
            force: rounded(currentSample.airForceMagnitudeN, 1),
            side: rounded(Math.abs(currentSample.airForceZ), 1)
          })
          : fillTemplate(__alloT('stem.skatelab.summary_air_force', ' At this phase F-air is {force} newtons.'), {
            force: rounded(currentSample.airForceMagnitudeN, 1)
          }))
        : '';
      var forceScaleSentence = fillTemplate(__alloT('stem.skatelab.summary_force_scale',
        'Force arrows share one scale: the rose weight arrow (mg = {weight} N) always shows, and every other force is drawn in proportion to it.'), {
        weight: Math.round(sim.weightN)
      });
      var outcomeSentence = fillTemplate(__alloT('stem.skatelab.summary_outcome', ' Outcome: {outcome}.'), {
        outcome: outcomeMarkerStyle(sim).label.toLowerCase()
      });
      var rideWord = vehicleName(sim.vehicle && sim.vehicle.id).toLowerCase();
      var canvasSummary;
      if (mode === 'halfpipe') {
        canvasSummary = fillTemplate(__alloT('stem.skatelab.summary_halfpipe_intro', 'The {view} view shows a {ride} following the curved halfpipe transition through drop-in and flight. During supported motion, the board follows the local surface tangent. '), {
          view: viewMode.toUpperCase(),
          ride: rideWord
        }) +
          fillTemplate(__alloT('stem.skatelab.summary_halfpipe_start',
            'The rider starts at rest {drop} m up the wall (PE = {pe} J, KE = 0), pumps {pumps} times, and loses energy to rolling friction μ = {mu}. '), {
            drop: rounded(sim.dropHeightM, 1),
            pe: Math.round(sim.startPotentialJ),
            pumps: sim.pumps,
            mu: rounded(sim.rollingMu, 3)
          }) +
          (!sim.hasAir
            ? fillTemplate(__alloT('stem.skatelab.summary_no_air',
              'The rider never reaches the lip; each pass ends lower than the last until the rider {ending}. '), {
              ending: sim.endReason === 'time-limit'
                ? __alloT('stem.skatelab.result_still_rolling', 'was still rolling at the model time limit')
                : __alloT('stem.skatelab.result_rocked_stop', 'rocked to a stop')
            })
            : (sim.reentryModeled
              ? fillTemplate(__alloT('stem.skatelab.summary_reentry',
                'After the air the board lands {error} degrees from a half-turn, makes a tangent-matched wall re-entry, and the rider {stance} on the return to the bottom. '), {
                error: rounded(sim.contactAlignmentErrorDeg, 0),
                stance: landingStanceLabel(sim.landingStance)
              })
              : fillTemplate(__alloT('stem.skatelab.summary_unsafe', 'The board reaches the wall {error} degrees away from its tangent, so the simulation stops at first unsafe contact without inventing a return. '), {
                error: rounded(sim.contactAlignmentErrorDeg, 0)
              }))) +
          fillTemplate(__alloT('stem.skatelab.summary_halfpipe_numbers', 'A {body} body position changes rotational inertia in flight, while the rider compresses along the surface normal as support load rises. Current {depth}-meter ramp model: {air} feet above the lip, {bottom} g at the bottom, a {peak} g peak transition load, and {spin} degrees of rotation. '), {
            body: bodyPositionLabel(sim.bodyPosition.id).toLowerCase(),
            depth: rounded(sim.rampDepthM, 1),
            air: rounded(sim.hFt, 1),
            bottom: rounded(sim.bottomNormalG, 1),
            peak: rounded(sim.peakNormalG, 1),
            spin: Math.round(sim.completed)
          }) + forceScaleSentence + outcomeSentence;
      } else if (mode === 'flat') {
        canvasSummary = fillTemplate(__alloT('stem.skatelab.summary_flat',
          'The {view} view shows a {ride} on level ground. A {push} N push for {time} s gives a net force of {net} N and a top speed of {speed} mph. Then the only horizontal force is rolling friction, μ·m·g = {friction} N, so the rider slows steadily and stops after {distance} m. A dashed lavender ring shows where the rider would be with no friction (Newton’s first law).'), {
          view: viewMode.toUpperCase(),
          ride: rideWord,
          push: Math.round(sim.pushForceN),
          time: rounded(sim.pushTimeS, 1),
          net: rounded(sim.pushNetForceN, 1),
          speed: rounded(sim.topSpeedMph, 1),
          friction: rounded(sim.frictionN, 1),
          distance: rounded(sim.stopDistanceM, 2)
        }) + ' ' + forceScaleSentence + outcomeSentence;
      } else {
        canvasSummary = fillTemplate(sim.airDrag
          ? (skLook === 'day' ? __alloT('stem.skatelab.summary_gap_intro_drag_day', 'The {view} view shows a {ride} following a drag-adjusted projectile arc beside a brown ideal no-drag reference across a {gap} foot gap. Current model range is {range} feet and lateral drift at deck height is {drift} feet. ') : __alloT('stem.skatelab.summary_gap_intro_drag', 'The {view} view shows a {ride} following a drag-adjusted projectile arc beside an amber ideal no-drag reference across a {gap} foot gap. Current model range is {range} feet and lateral drift at deck height is {drift} feet. '))
          : __alloT('stem.skatelab.summary_gap_intro_ideal', 'The {view} view shows a {ride} following a no-drag projectile arc across a {gap} foot gap. Current model range is {range} feet and lateral drift at deck height is {drift} feet. '), {
          view: viewMode.toUpperCase(),
          ride: rideWord,
          gap: rounded(sim.gapFt, 0),
          range: rounded(sim.rangeFt, 1),
          drift: rounded(Math.abs(sim.crossDriftFt), 1)
        }) +
          (sim.airDrag
            ? fillTemplate((skLook === 'day' ? __alloT('stem.skatelab.summary_gap_air_day', 'The brown F-air arrow points opposite air-relative motion. Moving-air work is {wind}, air-relative dissipation is {loss} joules, and the resulting net aerodynamic energy change is {net}.') : __alloT('stem.skatelab.summary_gap_air', 'The amber F-air arrow points opposite air-relative motion. Moving-air work is {wind}, air-relative dissipation is {loss} joules, and the resulting net aerodynamic energy change is {net}.')), {
              wind: signedDelta(sim.windWorkJ, 0, ' joules'),
              loss: Math.round(sim.aerodynamicDissipationJ),
              net: signedDelta(sim.aerodynamicNetWorkJ, 0, ' joules')
            }) + currentAirForceSummary + ' '
            : __alloT('stem.skatelab.summary_gap_ideal', 'Ideal air sets aerodynamic force, moving-air work, and air-relative dissipation to zero. ')) +
          (sim.hasLandingContact
            ? fillTemplate((skLook === 'day' ? __alloT('stem.skatelab.summary_gap_landing_day', 'The platform supports contact at {angle} degrees. The landing pulse reaches {peak} g peak with a {avg} g average over {time} seconds. Once support begins, the board follows the flat deck while a teal COM marker moves downward through up to {compression} meters; green marks the moving board-support point. Current COM compression is {now} meters, with {speed} meters per second of downward speed remaining. During that contact pulse the rider travels {travel} feet along the deck plane; braking after the pulse is outside this model. ') : __alloT('stem.skatelab.summary_gap_landing', 'The platform supports contact at {angle} degrees. The landing pulse reaches {peak} g peak with a {avg} g average over {time} seconds. Once support begins, the board follows the flat deck while a cyan COM marker moves downward through up to {compression} meters; green marks the moving board-support point. Current COM compression is {now} meters, with {speed} meters per second of downward speed remaining. During that contact pulse the rider travels {travel} feet along the deck plane; braking after the pulse is outside this model. ')), {
              angle: rounded(sim.landingAngleDeg, 0),
              peak: rounded(getLandingPeakG(sim), 1),
              avg: rounded(sim.landingImpactG, 1),
              time: rounded(sim.landingStopTimeS, 2),
              compression: rounded(sim.landingCompressionM, 2),
              now: rounded(currentSample.comCompressionM, 2),
              speed: rounded(Math.abs(currentSample.comVerticalVelocityMps), 2),
              travel: rounded(sim.contactTravelM * M2FT, 1)
            })
            : (sim.hasTerrainContact
              ? __alloT('stem.skatelab.summary_gap_face', 'The path reaches the platform face below deck height. That unsupported impact is identified, but its force response is not modeled. ')
              : __alloT('stem.skatelab.summary_gap_miss', 'The path continues below deck height without supported contact or a landing pulse. '))) +
          forceScaleSentence + outcomeSentence;
      }

      var comparisonExplanation = !predictionLocked && comparisonSim
        ? describeSimulationChange(sim, comparisonSim, !!result)
        : '';
      var phaseInsight = predictionLocked
        ? stageLabel('insight_locked', scaffoldLevel)
        : phaseLearningText(sim, currentSample);

      if (predictionLocked) {
        canvasSummary = __alloT('stem.skatelab.summary_locked', 'Prediction challenge ready. The calculated trajectory and measured outcomes stay hidden until this setup runs.');
      }
      var localStatusText = localStatus &&
        localStatus.signature === currentSimulationSignature
        ? localStatus.text
        : '';
      var statusText = predictionLocked
        ? (estimateBlocked
          ? __alloT('stem.skatelab.status_guess_first', 'Make your guess, then run the model to see what really happens.')
          : __alloT('stem.skatelab.status_guess_saved', 'Guess saved. Run the model to see what really happens.'))
        : (localStatusText || (result
          ? resultText(result)
          : fillTemplate(__alloT('stem.skatelab.status_predicted', 'Predicted result: {result}'), { result: resultText(sim) })));

      var accuracyCheck = sim.numericalCheck;
      var gapAccuracyText = mode === 'gap' && accuracyCheck
        ? fillTemplate(__alloT('stem.skatelab.gap_half_step',
          'Half-step check: halving the 1/180 s time step moves the range by {range} mm and the apex by {peak} mm. '), {
          range: rounded(accuracyCheck.rangeDeltaM * 1000, 2),
          peak: rounded(accuracyCheck.peakDeltaM * 1000, 2)
        })
        : '';
      var gapEnergyEquation = mode === 'gap'
        ? (sim.airDrag
          ? fillTemplate(__alloT('stem.skatelab.equation_gap_aero', 'Aerodynamic flight balance: E-motion+height = E-launch + W-moving-air − D-air-relative = {launch} J {wind} − {loss} J = {mech} J. Net aerodynamic change W-moving-air − D-air-relative = {net}; terminal deck-reference potential = {pe}. '), {
            launch: Math.round(sim.energyInputJ),
            wind: signedDelta(sim.windWorkJ, 0, ' J'),
            loss: Math.round(sim.aerodynamicDissipationJ),
            mech: Math.round(sim.flightMechanicalEnergyJ),
            net: signedDelta(sim.aerodynamicNetWorkJ, 0, ' J'),
            pe: signedDelta(sim.flightPotentialEnergyJ, 0, ' J')
          }) + gapAccuracyText
          : fillTemplate(__alloT('stem.skatelab.equation_gap_ideal_air', 'Ideal-air flight balance: moving-air work = 0 J and air-relative loss = 0 J, so E-motion+height = E-launch = {launch} J. '), {
            launch: Math.round(sim.energyInputJ)
          }) + gapAccuracyText)
        : '';
      var equation;
      if (mode === 'halfpipe') {
        var pumpExtensions = (sim.pumpEvents || []).filter(function(event) { return event.kind === 'extend'; });
        var meanPumpLoadG = pumpExtensions.length
          ? pumpExtensions.reduce(function(sum, event) { return sum + event.normalG; }, 0) / pumpExtensions.length
          : 0;
        equation = fillTemplate(__alloT('stem.skatelab.equation_halfpipe',
          'Start at rest: PE = m·g·h = {mass} kg × {g} m/s² × {drop} m = {pe} J, KE = 0. Rolling friction: f = μN with μ = {mu}; heat = Σ μ·N·Δs = {heat} J. Pumping: W = N·Δh with Δh = {stroke} m; {pumpCount} extensions at an average {pumpLoad} g give {work} J of rider work. Ledger: {pe} J + {work} J = KE {ke} J + PE {peEnd} J + heat {heat} J. '), {
          mass: rounded(sim.massKg, 0),
          g: rounded(sim.gravity, 2),
          drop: rounded(sim.dropHeightM, 2),
          pe: Math.round(sim.startPotentialJ),
          mu: rounded(sim.rollingMu, 3),
          heat: Math.round(sim.thermalJ),
          stroke: rounded(sim.pumpStrokeM, 2),
          pumpCount: pumpExtensions.length,
          pumpLoad: rounded(meanPumpLoadG, 2),
          work: Math.round(sim.riderWorkJ),
          ke: Math.round(sim.finalKineticJ),
          peEnd: Math.round(sim.finalPotentialJ)
        }) +
          (sim.hasAir
            ? fillTemplate(__alloT('stem.skatelab.equation_halfpipe_air',
              'Takeoff: v = {speed} m/s, so h = v²/(2g) = {height} m and t = 2v/g = {time} s; θ = ωt = {omega}°/s × {time} s = {spin}°. Tucking changes I and therefore ω. A multiple of 180° is a safe landing: an even number of half-turns lands fakie, an odd number lands forward. '), {
              speed: rounded(sim.exitSpeed, 2),
              height: rounded(sim.hAir, 2),
              time: rounded(sim.airTime, 2),
              omega: rounded(sim.airSpinRate, 0),
              spin: Math.round(sim.completed)
            })
            : __alloT('stem.skatelab.equation_halfpipe_no_air', 'No air: the rider never had enough energy to rise above the lip, so θ = ωt is not used. ')) +
          fillTemplate(__alloT('stem.skatelab.equation_halfpipe_load', 'N/(mg) = v²/(rg) + n-y = {bottom} at the first bottom crossing; peak transition load = {peak} g. '), {
            bottom: rounded(sim.bottomNormalG, 2),
            peak: rounded(sim.peakNormalG, 2)
          }) +
          (accuracyCheck
            ? fillTemplate(__alloT('stem.skatelab.equation_halfpipe_accuracy',
              'Accuracy: energy residual KE + PE + heat − (PE₀ + W) = {residual} J; halving the {step} s time step changes the air height by {air} mm and the run length by {duration} s.'), {
              residual: rounded(sim.energyClosureResidualJ, 6),
              step: rounded(accuracyCheck.stepS, 4),
              air: rounded(accuracyCheck.airHeightDeltaM * 1000, 3),
              duration: rounded(accuracyCheck.durationDeltaS, 3)
            })
            : '');
      } else if (mode === 'flat') {
        equation = fillTemplate(__alloT('stem.skatelab.equation_flat',
          'Push: ΣF = F-push − μmg = {push} N − {friction} N = {net} N, so a = ΣF/m = {accel} m/s² and v = a·t = {speed} m/s after {time} s. Coast: ΣF = −μmg, so a = −μg = −{decel} m/s² and d = v²/(2μg) = {coast} m. Work by rider = F·d-push = {work} J; heat = μ·m·g·d-total = {friction} N × {distance} m = {heat} J. While coasting, KE lost ½mv² = {ke} J equals μ·m·g·d-coast = {coastHeat} J.'), {
          push: Math.round(sim.pushForceN),
          friction: rounded(sim.frictionN, 2),
          net: rounded(sim.pushNetForceN, 2),
          accel: rounded(sim.pushAccel, 3),
          speed: rounded(sim.topSpeed, 3),
          time: rounded(sim.pushTimeS, 1),
          decel: rounded(sim.coastDecel, 4),
          coast: rounded(sim.coastDistanceM, 3),
          work: rounded(sim.riderWorkJ, 1),
          distance: rounded(sim.stopDistanceM, 3),
          heat: rounded(sim.thermalJ, 1),
          ke: rounded(sim.topKineticJ, 1),
          coastHeat: rounded(sim.coastFrictionWorkJ, 1)
        });
      } else {
        var landingEquationValues = {
          avg: rounded(sim.landingImpactG, 2),
          peak: rounded(getLandingPeakG(sim), 2),
          stop: rounded(sim.landingStopTimeS, 3),
          keRemoved: Math.round(sim.landingVerticalKineticRemovedJ),
          gravityWork: Math.round(sim.landingGravityWorkJ),
          support: Math.round(sim.landingSupportWorkAbsorbedJ),
          impulse: Math.round(sim.landingNetImpulseNs),
          avgForce: rounded(sim.landingAverageForceN / 1000, 2),
          peakForce: rounded(sim.landingPeakForceN / 1000, 2),
          compression: rounded(sim.landingCompressionM, 2),
          range: rounded(sim.rangeM, 2),
          ideal: rounded(sim.rangeIdealM, 2),
          time: rounded(sim.airTime, 2),
          apex: rounded(sim.peakM, 2)
        };
        equation = !sim.hasLandingContact
          ? (sim.hasTerrainContact
            ? gapEnergyEquation + __alloT('stem.skatelab.equation_gap_face', 'Projectile motion is integrated every 1/180 s to a platform-face impact below deck height. The event is recorded as unsupported terrain contact; face-impact force and post-impact motion are not calculated.')
            : gapEnergyEquation + __alloT('stem.skatelab.equation_gap_miss', 'Projectile motion is integrated every 1/180 s until the path reaches actual terrain or the declared fall boundary. This run did not reach a supported platform top, so landing force and compression are not calculated.'))
          : (sim.airDrag
            ? gapEnergyEquation + fillTemplate(__alloT('stem.skatelab.equation_gap_drag', 'Quadratic drag: a = -½ρ(CdA/m)|v-relative|v-relative, integrated every 1/180 s. Range = {range} m versus {ideal} m for the ideal no-drag reference. Half-sine landing pulse: average N/(mg) ≈ 1 + v-y²/(2gd-stop) = {avg} g; peak = 1 + (π/2)(average - 1) = {peak} g. Stopping time: Δt ≈ 2d-stop/|v-y| = {stop} s; vertical kinetic energy removed = ½m(v-y)² = {keRemoved} J; gravity adds mgd = {gravityWork} J during COM compression, so the support-work magnitude is {support} J; net vertical impulse: Δp-y = m|v-y| = {impulse} N·s; mean contact force = {avgForce} kN; peak contact force = {peakForce} kN for a {compression} m compression.'), landingEquationValues)
            : gapEnergyEquation + fillTemplate(__alloT('stem.skatelab.equation_gap_ideal', 'Ideal reference: t = 2v·sin(θ)/g = {time} s; R = v²sin(2θ)/g = {ideal} m; h-max = v-y²/(2g) = {apex} m. Half-sine landing pulse: average load = {avg} g; peak load = {peak} g. Stopping time: Δt ≈ 2d-stop/|v-y| = {stop} s; vertical kinetic energy removed = ½m(v-y)² = {keRemoved} J; gravity adds mgd = {gravityWork} J during COM compression, so the support-work magnitude is {support} J; net vertical impulse: Δp-y = m|v-y| = {impulse} N·s; mean contact force = {avgForce} kN; peak contact force = {peakForce} kN for a {compression} m compression.'), landingEquationValues));
      }
      if (predictionLocked) {
        equation = __alloT('stem.skatelab.equation_locked', 'Enter a prediction, then run this setup to reveal its calculated trajectory, energy values, and measured outcome.');
      }

      var surfaceOptions = [
        { id: 'wax', label: surfaceLabel('wax') },
        { id: 'standard', label: surfaceLabel('standard') },
        { id: 'rough', label: surfaceLabel('rough') }
      ];
      var surfaceNote = fillTemplate(__alloT('stem.skatelab.surface_mu_note', 'μ = {mu} rolling friction'), {
        mu: rounded(getSurface(d.surfaceId).rollingMu, 3)
      });
      var surfaceControl = h('div', { className: 'sk-control' },
        h('div', { className: 'sk-control-head' }, h('span', null, __alloT('stem.skatelab.control_surface', 'Surface')), h('output', null, surfaceNote)),
        radioGrid('Surface', d.surfaceId, surfaceOptions, chooseSurface, __alloT('stem.skatelab.control_surface', 'Surface'), 'surfaceId'),
        lockedNote('surfaceId')
      );
      var rotationOptionLabels = {
        0: __alloT('stem.skatelab.rotation_option_0', 'No spin (lands fakie)'),
        180: __alloT('stem.skatelab.rotation_option_180', '180° (lands forward)'),
        360: __alloT('stem.skatelab.rotation_option_360', '360° (lands fakie)'),
        540: __alloT('stem.skatelab.rotation_option_540', '540° (lands forward)'),
        720: __alloT('stem.skatelab.rotation_option_720', '720° (lands fakie)')
      };
      var dropHeightShown = Math.min(finite(d.dropHeightM, d.rampDepthM), finite(d.rampDepthM, 2.4));

      // "controls" stay in view; "moreModeControls" go inside the More controls disclosure.
      var controls;
      var moreModeControls = null;
      if (mode === 'halfpipe') {
        controls = h('div', { className: 'sk-control-group' },
          rangeControl('sk-drop-height', __alloT('stem.skatelab.control_drop_height', 'Drop-in height'),
            rounded(dropHeightShown, 1), HALFPIPE_MIN_DROP_M, d.rampDepthM, 0.1, ' m', function(event) {
              upd({ dropHeightM: Number(event.target.value) });
            }, __alloT('stem.skatelab.help_drop_height', 'The rider starts at rest this high up the left wall: all energy starts as PE = m·g·h.')),
          rangeControl('sk-pumps', __alloT('stem.skatelab.control_pumps', 'Pumps'), d.pumps, 0, 6, 1, '', function(event) {
            upd({ pumps: Number(event.target.value) });
          }, __alloT('stem.skatelab.help_pumps', 'Each pump is a leg extension against the support force: the rider does work W = N × 0.3 m. The spin happens on the first air after the last pump.'))
        );
        moreModeControls = h(React.Fragment, null,
          h('div', { className: 'sk-control' },
            h('div', { className: 'sk-control-head' },
              h('span', null, __alloT('stem.skatelab.control_pump_timing', 'Pump timing')),
              h('output', null, pumpTimingLabel(d.pumpTimingId))
            ),
            radioGrid('Pump timing', getPumpTiming(d.pumpTimingId).id, [
              { id: 'bottom', label: pumpTimingLabel('bottom') },
              { id: 'wall', label: pumpTimingLabel('wall') },
              { id: 'lip', label: pumpTimingLabel('lip') }
            ], function(value) { upd({ pumpTimingId: value }); }, __alloT('stem.skatelab.control_pump_timing', 'Pump timing')),
            h('p', { className: 'sk-help' }, __alloT('stem.skatelab.help_pump_timing', 'The support force N is largest at the bottom, so extending there does the most work. Extending near the lip, where N is small, adds almost nothing.'))
          ),
          surfaceControl,
          h('div', { className: 'sk-control' },
            h('div', { className: 'sk-control-head' },
              h('label', { htmlFor: 'sk-rotation-target' }, __alloT('stem.skatelab.control_rotation_target', 'Rotation target')),
              h('output', { htmlFor: 'sk-rotation-target' }, d.rotationTarget + '°')),
            h('select', {
              id: 'sk-rotation-target',
              value: d.rotationTarget,
              disabled: running,
              onChange: function(event) { upd({ rotationTarget: Number(event.target.value) }); }
            },
              [0, 180, 360, 540, 720].map(function(value) {
                return h('option', { key: value, value: value }, rotationOptionLabels[value]);
              })
            ),
            h('p', { className: 'sk-help' }, __alloT('stem.skatelab.help_rotation', 'The spin is about the body’s long axis. On a vert wall a straight air comes back down tail first (fakie); each half-turn swaps that, so any multiple of 180° lands safely.'))
          ),
          rangeControl('sk-spin-rate', stageLabel('spin_rate', scaffoldLevel), d.spinRate, 0, 700, 10, '°/s', function(event) {
            upd({ spinRate: Number(event.target.value) });
          }, __alloT('stem.skatelab.help_spin_rate', 'The body-position model changes this rate through rotational inertia.')),
          h('div', { className: 'sk-control' },
            h('div', { className: 'sk-control-head' },
              h('span', null, __alloT('stem.skatelab.control_body_position', 'Body position')),
              h('output', null, bodyPositionNote(getBodyPosition(d.bodyPositionId).id))
            ),
            radioGrid('Body position', d.bodyPositionId, ['open', 'neutral', 'tuck'].map(function(id) {
              return { id: id, label: bodyPositionLabel(id) };
            }), function(value) { upd({ bodyPositionId: value }); }, __alloT('stem.skatelab.control_body_position', 'Body position'))
          )
        );
      } else if (mode === 'flat') {
        controls = h('div', { className: 'sk-control-group' },
          rangeControl('sk-push-force', __alloT('stem.skatelab.control_push_force', 'Push force'), d.pushForceN, 20, 400, 10, ' N', function(event) {
            upd({ pushForceN: Number(event.target.value) });
          }, __alloT('stem.skatelab.help_push_force', 'The foot pushes the ground backward for 0.5 s; the ground pushes the rider forward with the same force (Newton’s third law).')),
          surfaceControl
        );
      } else {
        controls = h('div', { className: 'sk-control-group' },
          rangeControl('sk-speed', __alloT('stem.skatelab.control_speed', 'Takeoff speed'), d.speedMph, 8, 32, 1, ' mph', function(event) {
            upd({ speedMph: Number(event.target.value) });
          }, __alloT('stem.skatelab.help_speed', 'Range grows approximately with the square of speed.')),
          rangeControl('sk-angle', __alloT('stem.skatelab.control_angle', 'Ramp angle'), d.angleDeg, 10, 70, 1, '°', function(event) {
            upd({ angleDeg: Number(event.target.value) });
          }, __alloT('stem.skatelab.help_angle', 'On level ground without wind or drag, range peaks at 45°.')),
          rangeControl('sk-gap', __alloT('stem.skatelab.control_gap', 'Gap distance'), d.gapFt, 8, 30, 1, ' ft', function(event) {
            upd({ gapFt: Number(event.target.value) });
          })
        );
        moreModeControls = h(React.Fragment, null,
          h('div', { className: 'sk-control' },
            h('div', { className: 'sk-control-head' }, h('span', null, __alloT('stem.skatelab.control_wind', 'Wind')), h('output', null, windName(d.windId))),
            radioGrid('Wind', d.windId, ['head', 'calm', 'tail', 'cross_left', 'cross_right'].map(function(id) {
              return { id: id, label: windName(id) };
            }), function(value) { upd({ windId: value }); }, __alloT('stem.skatelab.control_wind', 'Wind'), 'windId'),
            h('p', { className: 'sk-help' }, d.airDrag === false
              ? __alloT('stem.skatelab.help_wind_ideal', 'Wind has no effect in the ideal no-drag model.')
              : __alloT('stem.skatelab.help_wind', 'Wind changes relative airspeed; crosswind also changes lateral landing position.')),
            lockedNote('windId')
          ),
          h('label', { className: 'sk-switch', htmlFor: 'sk-air-drag' },
            h('input', {
              id: 'sk-air-drag',
              type: 'checkbox',
              checked: d.airDrag !== false,
              disabled: running || isLocked('airDrag'),
              onChange: function(event) { upd({ airDrag: event.target.checked }); }
            }),
            h('span', null, __alloT('stem.skatelab.control_air_drag', 'Quadratic air drag')),
            h('output', null, d.airDrag === false
              ? __alloT('stem.skatelab.air_ideal', 'Ideal')
              : __alloT('stem.skatelab.air_realistic', 'Realistic'))
          ),
          lockedNote('airDrag')
        );
      }

      var gapAerodynamicNote = mode === 'gap'
        ? (sim.airDrag
          ? fillTemplate(__alloT('stem.skatelab.note_gap_aero', 'Aerodynamic energy: moving-air work {wind} · air-relative loss {loss} J · net aerodynamic change {net} · terminal motion + height {mech} J. '), {
            wind: signedDelta(sim.windWorkJ, 0, ' J'),
            loss: Math.round(sim.aerodynamicDissipationJ),
            net: signedDelta(sim.aerodynamicNetWorkJ, 0, ' J'),
            mech: Math.round(sim.flightMechanicalEnergyJ)
          }) + gapAccuracyText
          : __alloT('stem.skatelab.note_gap_ideal', 'Ideal air: moving-air work, air-relative loss, and net aerodynamic change are all 0 J. ') + gapAccuracyText)
        : '';
      var outcomeWords = outcomeMarkerStyle(sim).label.toLowerCase();
      var advancedModelNote;
      if (predictionLocked) {
        advancedModelNote = __alloT('stem.skatelab.note_locked', 'Calculated loads, energy transfers, trajectory differences, and contact forces are hidden until this setup runs.');
      } else if (mode === 'halfpipe') {
        advancedModelNote = fillTemplate(__alloT('stem.skatelab.note_halfpipe_loads', 'Transition loads: {bottom} g at the bottom · {peak} g peak at x = {x} m. Effective rotational inertia: {inertia} kg·m² · angular momentum: {L} kg·m²/s. '), {
          bottom: rounded(sim.bottomNormalG, 1),
          peak: rounded(sim.peakNormalG, 1),
          x: rounded(sim.peakLoadX, 1),
          inertia: rounded(sim.effectiveInertia, 1),
          L: rounded(sim.angularMomentum, 1)
        }) +
          fillTemplate(__alloT('stem.skatelab.note_halfpipe_model',
            'Numerical model: RK4 along the transition every {step} s, with friction μN and each turning point, bottom crossing, pump, and take-off found exactly.'), {
            step: rounded(sim.solverStepS, 4)
          });
      } else if (mode === 'flat') {
        advancedModelNote = fillTemplate(__alloT('stem.skatelab.note_flat_model',
          'Level ground: N = mg = {weight} N, so friction μN = {friction} N is constant. Mass {mass} kg; the push lasts {time} s.'), {
          weight: Math.round(sim.weightN),
          friction: rounded(sim.frictionN, 2),
          mass: Math.round(sim.massKg),
          time: rounded(sim.pushTimeS, 1)
        });
      } else if (!sim.hasLandingContact) {
        advancedModelNote = gapAerodynamicNote + fillTemplate(sim.hasTerrainContact
          ? __alloT('stem.skatelab.note_gap_face', 'The trajectory reaches the platform face without deck support. The event is recorded, but face-impact force and post-impact motion are not modeled. Outcome: {outcome}.')
          : __alloT('stem.skatelab.note_gap_no_contact', 'No supported platform contact occurred, so landing absorption, stopping time, contact force, and impulse are not calculated. Outcome: {outcome}.'), {
          outcome: outcomeWords
        });
      } else {
        advancedModelNote = gapAerodynamicNote + fillTemplate(__alloT('stem.skatelab.note_gap_landing',
          'Ideal range reference: {ideal} ft · modeled range delta: {delta} ft · landing absorption: {absorption} m of rider-COM travel while the board stays on the deck · stopping time: {stop} s · vertical kinetic energy removed: {keRemoved} J · gravity work during compression: {gravityWork} J · support-work magnitude: {support} J · net vertical impulse: {impulse} N·s · mean contact force: {avgForce} kN · peak contact force: {peakForce} kN · average / peak load: {avgG} / {peakG} g · deck-plane contact travel: {travel} ft. Tangential braking after the contact pulse is not modeled.'), {
          ideal: rounded(sim.rangeIdealM * M2FT, 1),
          delta: (sim.rangeDeltaFt >= 0 ? '+' : '') + rounded(sim.rangeDeltaFt, 1),
          absorption: rounded(sim.landingCompressionM, 2),
          stop: rounded(sim.landingStopTimeS, 3),
          keRemoved: Math.round(sim.landingVerticalKineticRemovedJ),
          gravityWork: Math.round(sim.landingGravityWorkJ),
          support: Math.round(sim.landingSupportWorkAbsorbedJ),
          impulse: Math.round(sim.landingNetImpulseNs),
          avgForce: rounded(sim.landingAverageForceN / 1000, 2),
          peakForce: rounded(sim.landingPeakForceN / 1000, 2),
          avgG: rounded(sim.landingImpactG, 1),
          peakG: rounded(getLandingPeakG(sim), 1),
          travel: rounded(sim.contactTravelM * M2FT, 1)
        });
      }

      var advancedControls = h('div', { className: 'sk-advanced', role: 'group', 'aria-labelledby': 'sk-advanced-title' },
        h('h3', { id: 'sk-advanced-title', className: 'sk-advanced-title' }, __alloT('stem.skatelab.advanced_physics', 'Advanced physics')),
        h('div', { className: 'sk-advanced-body' },
          rangeControl('sk-rider-mass', __alloT('stem.skatelab.control_rider_mass', 'Rider mass'), d.riderMassKg, 35, 110, 1, ' kg', function(event) {
            upd({ riderMassKg: Number(event.target.value) });
          }, mode === 'halfpipe'
            ? __alloT('stem.skatelab.help_mass_halfpipe', 'Mass changes the joules in the ledger, while ideal height still follows speed and gravity.')
            : (mode === 'flat'
              ? __alloT('stem.skatelab.help_mass_flat', 'A heavier rider gets less speed from the same push, and friction μ·m·g grows with mass too.')
              : __alloT('stem.skatelab.help_mass_gap', 'With drag enabled, a larger mass has more inertia relative to the same frontal area.')), 'riderMassKg'),
          mode === 'halfpipe'
            ? rangeControl('sk-ramp-depth', __alloT('stem.skatelab.control_ramp_depth', 'Ramp depth'), d.rampDepthM, 1.2, 4.5, 0.1, ' m', function(event) {
                upd({ rampDepthM: Number(event.target.value) });
              }, __alloT('stem.skatelab.help_ramp_depth', 'A deeper transition gives more speed at the bottom and a gentler curve. The drop-in height cannot be higher than the ramp.'))
            : (mode === 'gap'
              ? rangeControl('sk-landing-compression', __alloT('stem.skatelab.control_landing_absorption', 'Landing absorption'), d.landingCompressionM, 0.1, 0.9, 0.05, ' m', function(event) {
                  upd({ landingCompressionM: Number(event.target.value) });
                }, __alloT('stem.skatelab.help_landing_absorption', 'More stopping distance lengthens the force pulse and lowers both average and peak contact load.'))
              : null),
          h('p', { className: 'sk-model-note' }, advancedModelNote)
        )
      );

      var ledgerPanel;
      if (mode === 'gap') {
        ledgerPanel = [
          h('div', {
            key: 'row',
            className: 'sk-ledger-row',
            role: 'img',
            'aria-label': predictionLocked
              ? __alloT('stem.skatelab.ledger_locked', 'Energy ledger values are hidden until this setup runs')
              : fillTemplate(__alloT('stem.skatelab.ledger_gap_aria', 'Gap flight energy balance: {launch} joules at launch plus {wind} of moving-air work equals {mech} joules of motion plus height and {loss} joules of air-relative dissipation.'), {
                launch: Math.round(sim.energyInputJ),
                wind: signedDelta(sim.windWorkJ, 0, ' joules'),
                mech: Math.round(sim.flightMechanicalEnergyJ),
                loss: Math.round(sim.aerodynamicDissipationJ)
              })
          },
            h('div', { className: 'sk-ledger-mechanical', style: { width: (predictionLocked ? 0 : mechanicalPct) + '%' } }),
            h('div', { className: 'sk-ledger-thermal', style: { width: (predictionLocked ? 0 : thermalPct) + '%' } }),
            h('div', {
              className: 'sk-ledger-wind',
              style: { width: (predictionLocked ? 0 : windEnergyOutPct) + '%' }
            })
          ),
          h('div', { key: 'labels', className: 'sk-ledger-labels' },
            h('span', { key: 'launch' }, predictionLocked ? __alloT('stem.skatelab.ledger_launch_locked', '— launch') : fillTemplate(__alloT('stem.skatelab.ledger_launch', '{value} J launch'), { value: Math.round(sim.energyInputJ) })),
            h('span', { key: 'wind' }, predictionLocked ? __alloT('stem.skatelab.ledger_wind_locked', '— wind work') : fillTemplate(__alloT('stem.skatelab.ledger_wind', '{value} moving-air work'), { value: signedDelta(sim.windWorkJ, 0, ' J') })),
            h('span', { key: 'air-loss' }, predictionLocked ? __alloT('stem.skatelab.ledger_air_loss_locked', '— air-relative loss') : fillTemplate(__alloT('stem.skatelab.ledger_air_loss', '{value} J air-relative loss'), { value: Math.round(sim.aerodynamicDissipationJ) })),
            h('span', { key: 'flight-mechanical' }, predictionLocked ? __alloT('stem.skatelab.ledger_motion_locked', '— motion + height') : fillTemplate(__alloT('stem.skatelab.ledger_motion', '{value} J signed motion + height'), { value: Math.round(sim.flightMechanicalEnergyJ) }))
          )
        ];
      } else {
        var ledgerItems = mode === 'halfpipe' ? [
          { label: __alloT('stem.skatelab.ledger_start_pe', 'Start: height energy PE = m·g·h (KE = 0)'), value: Math.round(sim.startPotentialJ) + ' J' },
          { label: __alloT('stem.skatelab.ledger_rider_work', '+ Work by the rider’s muscles (pumping)'), value: signedDelta(sim.riderWorkJ, 0, ' J') },
          { label: __alloT('stem.skatelab.ledger_heat', '− Heat from rolling friction (μN over the path)'), value: Math.round(sim.thermalJ) + ' J' },
          { label: __alloT('stem.skatelab.ledger_end_mechanical', '= End: kinetic + height energy'), value: Math.round(sim.finalKineticJ) + ' + ' + Math.round(sim.finalPotentialJ) + ' J' }
        ] : [
          { label: __alloT('stem.skatelab.ledger_push_work', '+ Work by the rider’s muscles (push)'), value: Math.round(sim.riderWorkJ) + ' J' },
          { label: __alloT('stem.skatelab.ledger_top_ke', 'Kinetic energy when the push ends'), value: Math.round(sim.topKineticJ) + ' J' },
          { label: __alloT('stem.skatelab.ledger_flat_heat', '− Heat from friction μ·m·g·d'), value: Math.round(sim.thermalJ) + ' J' },
          { label: __alloT('stem.skatelab.ledger_flat_end', '= End: kinetic energy (stopped)'), value: '0 J' }
        ];
        ledgerPanel = [
          h('div', {
            key: 'row',
            className: 'sk-ledger-row',
            role: 'img',
            'aria-label': predictionLocked
              ? __alloT('stem.skatelab.ledger_locked', 'Energy ledger values are hidden until this setup runs')
              : fillTemplate(__alloT('stem.skatelab.ledger_aria',
                '{input} joules supplied ({start} from the starting height and {work} from the rider): {mech} percent ended as mechanical energy and {heat} percent as thermal transfer.'), {
                input: Math.round(sim.energyInputJ),
                start: Math.round(finite(sim.startPotentialJ, 0)),
                work: Math.round(sim.riderWorkJ),
                mech: rounded(mechanicalPct, 0),
                heat: rounded(thermalPct, 0)
              })
          },
            h('div', { className: 'sk-ledger-mechanical', style: { width: (predictionLocked ? 0 : mechanicalPct) + '%' } }),
            h('div', { className: 'sk-ledger-thermal', style: { width: (predictionLocked ? 0 : thermalPct) + '%' } })
          ),
          h('div', { key: 'labels', className: 'sk-ledger-labels' },
            h('span', { key: 'mechanical' }, predictionLocked ? __alloT('stem.skatelab.ledger_mechanical_locked', '— mechanical') : fillTemplate(__alloT('stem.skatelab.ledger_label_mechanical', '{value} J mechanical'), { value: Math.round(sim.mechanicalJ) })),
            h('span', { key: 'thermal' }, predictionLocked ? __alloT('stem.skatelab.ledger_thermal_locked', '— thermal') : fillTemplate(__alloT('stem.skatelab.ledger_label_thermal', '{value} J thermal'), { value: Math.round(sim.thermalJ) })),
            h('span', { key: 'input' }, predictionLocked ? __alloT('stem.skatelab.ledger_input_locked', '— input') : fillTemplate(__alloT('stem.skatelab.ledger_label_input', '{value} J input'), { value: Math.round(sim.energyInputJ) }))
          ),
          !predictionLocked && h('ul', { key: 'list', className: 'sk-energy-list' },
            ledgerItems.map(function(item, index) {
              return h('li', { key: 'item-' + index }, item.label + ': ', h('strong', null, item.value));
            })
          ),
          !predictionLocked && mode === 'halfpipe' && (sim.passPeaks || []).length > 0 && h('p', { key: 'peaks', className: 'sk-pass-peaks' },
            __alloT('stem.skatelab.ledger_pass_peaks', 'Highest point of each pass (m): ') +
            sim.passPeaks.slice(0, 12).map(function(peak) { return rounded(peak.heightM, 2) + (peak.air ? '*' : ''); }).join(', ') +
            (sim.passPeaks.length > 12 ? ' …' : '') + ' ' +
            __alloT('stem.skatelab.ledger_pass_peaks_key', '(* = air above the lip)'))
        ];
      }

      var playbackLabel = fillTemplate(__alloT('stem.skatelab.playback_scale', '{speed}× · 1 s of motion takes {seconds} s'), {
        speed: playbackSpeed,
        seconds: rounded(1 / playbackSpeed, 2)
      });

      var telemetryAria;
      var telemetryLead = fillTemplate(__alloT('stem.skatelab.telemetry_lead', 'Live motion telemetry: {phase}, {time} seconds, {speed} miles per hour, '), {
        phase: phaseLabel(currentSample.phase),
        time: rounded(currentSample.time, 2),
        speed: rounded(currentSample.speedMps * MPS2MPH, 1)
      });
      if (predictionLocked) {
        telemetryAria = __alloT('stem.skatelab.telemetry_locked', 'Prediction challenge ready. Live motion telemetry is hidden until this setup runs.');
      } else if (mode === 'flat') {
        telemetryAria = telemetryLead +
          fillTemplate(__alloT('stem.skatelab.telemetry_flat',
            '{distance} meters travelled, net force {net} newtons, kinetic energy lost while coasting {lost} joules, friction work μ·m·g·d {heat} joules'), {
            distance: rounded(currentSample.x, 2),
            net: rounded(currentSample.netForceN, 1),
            lost: Math.round(currentSample.coastKineticLostJ),
            heat: Math.round(currentSample.coastFrictionWorkSoFarJ)
          });
      } else if (mode === 'halfpipe') {
        telemetryAria = telemetryLead +
          fillTemplate(currentSample.normalG > 0.05
            ? __alloT('stem.skatelab.telemetry_halfpipe', '{load} g normal load, {spin} degrees of trick rotation, {error} degrees from the local surface tangent')
            : __alloT('stem.skatelab.telemetry_halfpipe_air', '{load} g normal load, {spin} degrees of trick rotation, airborne'), {
            load: rounded(currentSample.normalG, 1),
            spin: Math.round(currentSample.trickRotation),
            error: rounded(currentSample.alignmentErrorDeg, 1)
          });
      } else {
        telemetryAria = telemetryLead +
          (isLandingContactPhase(currentSample.phase)
            ? fillTemplate(__alloT('stem.skatelab.telemetry_gap_landing', 'board supported at deck height, {now} of {total} meters of rider center-of-mass compression, {speed} meters per second of downward center-of-mass speed remaining, {load} g support load, and {impulse} newton-seconds of net vertical impulse delivered'), {
              now: rounded(currentSample.comCompressionM, 2),
              total: rounded(sim.landingCompressionM, 2),
              speed: rounded(Math.abs(currentSample.comVerticalVelocityMps), 2),
              load: rounded(currentSample.normalG, 1),
              impulse: Math.round(currentSample.landingNetImpulseDeliveredNs)
            })
            : fillTemplate(sim.airDrag
              ? __alloT('stem.skatelab.telemetry_gap_air', '{drift} feet lateral drift, {net} net aerodynamic change from {wind} of moving-air work and {loss} joules of air-relative dissipation')
              : __alloT('stem.skatelab.telemetry_gap_ideal', '{drift} feet lateral drift, ideal air with zero aerodynamic energy transfer'), {
              drift: rounded(Math.abs(currentSample.z) * M2FT, 1),
              net: signedDelta(currentSample.aerodynamicNetWorkJ, 0, ' joules'),
              wind: signedDelta(currentSample.windWorkJ, 0, ' joules'),
              loss: Math.round(currentSample.aerodynamicDissipationJ)
            }));
      }

      var telemetryDetail;
      var telemetryLast;
      if (mode === 'halfpipe') {
        telemetryDetail = fillTemplate(__alloT('stem.skatelab.telemetry_trick', '{spin}° trick'), { spin: Math.round(currentSample.trickRotation) });
        telemetryLast = currentSample.normalG > 0.05
          ? fillTemplate(stageLabel('telemetry_load', scaffoldLevel), { load: rounded(currentSample.normalG, 1) })
          : __alloT('stem.skatelab.telemetry_airborne', 'airborne');
      } else if (mode === 'flat') {
        telemetryDetail = rounded(currentSample.x, 2) + ' m';
        telemetryLast = currentSample.phase === 'coasting'
          ? fillTemplate(__alloT('stem.skatelab.telemetry_flat_check', 'ΔKE {lost} J = μmgd {heat} J'), {
            lost: Math.round(currentSample.coastKineticLostJ),
            heat: Math.round(currentSample.coastFrictionWorkSoFarJ)
          })
          : fillTemplate(__alloT('stem.skatelab.telemetry_flat_net', 'ΣF {net} N'), { net: rounded(currentSample.netForceN, 1) });
      } else {
        telemetryDetail = isLandingContactPhase(currentSample.phase)
          ? fillTemplate(__alloT('stem.skatelab.telemetry_com_speed', '{speed} m/s ↓ COM'), { speed: rounded(Math.abs(currentSample.comVerticalVelocityMps), 2) })
          : fillTemplate(__alloT('stem.skatelab.telemetry_high', '{height} ft high'), { height: rounded(Math.max(0, currentSample.y) * M2FT, 1) });
        telemetryLast = isLandingContactPhase(currentSample.phase)
          ? fillTemplate(__alloT('stem.skatelab.telemetry_com_drop', 'COM ↓ {drop} m · {load} g'), {
            drop: rounded(currentSample.comCompressionM, 2),
            load: rounded(currentSample.normalG, 1)
          })
          : (sim.airDrag && currentSample.flightTime > 0
            ? fillTemplate(__alloT('stem.skatelab.telemetry_net_air', 'net air {net}'), { net: signedDelta(currentSample.aerodynamicNetWorkJ, 0, ' J') })
            : fillTemplate(__alloT('stem.skatelab.telemetry_drift', '{drift} ft drift'), { drift: rounded(Math.abs(currentSample.z) * M2FT, 1) }));
      }

      var legendText;
      if (mode === 'gap') {
        legendText = (skLook === 'day' ? __alloT('stem.skatelab.legend_gap_day', ' · teal = modeled motion or rider COM · red = gravity or transition-load peaks · green = board support or landing lane · brown = ideal no-drag reference or F-air vector') : __alloT('stem.skatelab.legend_gap', ' · cyan = modeled motion or rider COM · rose = gravity or transition-load peaks · green = board support or landing lane · amber = ideal no-drag reference or F-air vector'));
      } else if (mode === 'flat') {
        legendText = (skLook === 'day' ? __alloT('stem.skatelab.legend_flat_day', ' · forces to one scale: red = weight mg · green = normal N · teal = push from the ground · brown = friction f · purple = foot on ground and no-friction reference') : __alloT('stem.skatelab.legend_flat', ' · forces to one scale: rose = weight mg · green = normal N · cyan = push from the ground · amber = friction f · lavender = foot on ground and no-friction reference'));
      } else {
        legendText = (skLook === 'day' ? __alloT('stem.skatelab.legend_halfpipe_day', ' · teal = motion · forces to one scale: red = weight mg · green = normal N · brown = friction f · dots = highest point of each pass') : __alloT('stem.skatelab.legend_halfpipe', ' · cyan = motion · forces to one scale: rose = weight mg · green = normal N · amber = friction f · dots = highest point of each pass'));
      }

      var canvasLabel = fillTemplate(mode === 'halfpipe'
        ? __alloT('stem.skatelab.canvas_label_halfpipe', 'Halfpipe physics simulation in {view} view')
        : (mode === 'flat'
          ? __alloT('stem.skatelab.canvas_label_flat', 'Flat-ground push and coast simulation in {view} view')
          : __alloT('stem.skatelab.canvas_label_gap', 'Gap-jump projectile simulation in {view} view')), { view: viewMode.toUpperCase() });

      var runLabel = mode === 'halfpipe'
        ? __alloT('stem.skatelab.run_halfpipe', 'Drop In!')
        : (mode === 'flat' ? __alloT('stem.skatelab.run_flat', 'Push Off!') : __alloT('stem.skatelab.run_gap', 'Launch Jump'));
      var estimateLabel = mode === 'halfpipe'
        ? __alloT('stem.skatelab.estimate_halfpipe', 'Estimate air height (ft)')
        : (mode === 'flat' ? __alloT('stem.skatelab.estimate_flat', 'Estimate stopping distance (ft)') : __alloT('stem.skatelab.estimate_gap', 'Estimate range (ft)'));

      var nextQuestion;
      var nextDetail;
      if (mode === 'halfpipe') {
        nextQuestion = __alloT('stem.skatelab.question_halfpipe',
          'Start with no pumps and watch each pass end lower. Then add pumps and change the pump timing: where does extending your legs add the most energy? Try the Moon: does the same drop give higher air? Finally hold the launch setup constant and vary ramp depth, or compare body positions for the same spin.');
        nextDetail = !sim.hasAir
          ? __alloT('stem.skatelab.question_no_air', 'The rider did not reach the lip. Try more pumps, pumping at the bottom, or a higher drop-in.')
          : fillTemplate(__alloT('stem.skatelab.question_halfpipe_detail', 'Trick error is {trick}°, contact alignment error is {contact}°, and effective inertia is {inertia} kg·m².'), {
            trick: rounded(sim.rotationError, 0),
            contact: rounded(sim.contactAlignmentErrorDeg, 0),
            inertia: rounded(sim.effectiveInertia, 1)
          });
      } else if (mode === 'flat') {
        nextQuestion = __alloT('stem.skatelab.question_flat',
          'Keep the push the same and try each surface: how does the stopping distance change with μ? Then double the push force: does the stopping distance double? Check that the kinetic energy lost always equals μ·m·g·d.');
        nextDetail = fillTemplate(__alloT('stem.skatelab.question_flat_detail',
          'Friction force is {friction} N, deceleration is {decel} m/s², and the rider coasts {coast} m after the push.'), {
          friction: rounded(sim.frictionN, 1),
          decel: rounded(sim.coastDecel, 3),
          coast: rounded(sim.coastDistanceM, 2)
        });
      } else {
        nextQuestion = (skLook === 'day' ? __alloT('stem.skatelab.question_gap_day', 'Compare the teal modeled path with the brown ideal path, then add a crosswind. Finally, hold the trajectory setup constant and change landing absorption. Which input changes range, load, or lateral drift?') : __alloT('stem.skatelab.question_gap', 'Compare the cyan modeled path with the amber ideal path, then add a crosswind. Finally, hold the trajectory setup constant and change landing absorption. Which input changes range, load, or lateral drift?'));
        nextDetail = sim.hasLandingContact
          ? fillTemplate(__alloT('stem.skatelab.question_gap_detail', 'The landing zone is {zone} ft long; modeled drift is {drift} ft; estimated landing load is {avg} g average and {peak} g peak.'), {
            zone: rounded(sim.landingZoneM * M2FT, 1),
            drift: rounded(Math.abs(sim.crossDriftFt), 1),
            avg: rounded(sim.landingImpactG, 1),
            peak: rounded(getLandingPeakG(sim), 1)
          })
          : fillTemplate(__alloT('stem.skatelab.question_gap_miss', 'The trajectory reaches {range} ft at deck height, then continues without a supported landing contact.'), {
            range: rounded(sim.rangeFt, 1)
          });
      }
      var hypothesisLabel = mode === 'halfpipe'
        ? __alloT('stem.skatelab.hypothesis_halfpipe', 'Your hypothesis: will ramp depth change air height, transition load, or both? Will the ideal drop-in and re-entry repeat the same peak load? How will tucking change rotation?')
        : (mode === 'flat'
          ? __alloT('stem.skatelab.hypothesis_flat', 'Your hypothesis: how will surface friction and push force change the stopping distance?')
          : __alloT('stem.skatelab.hypothesis_gap', 'Your hypothesis: which forces change range or landing position, and how will absorption distance change landing load and stopping time?'));

      // ---------- Stage B panels: P2 linked graphs, P3 inquiry ----------

      var CHART_W = 320;
      var CHART_L = 46;
      var CHART_R = 312;
      var CHART_T = 8;
      var CHART_B = 104;
      var CHART_H = 126;

      function formatNumber(value, digits) {
        if (value == null || !Number.isFinite(Number(value))) return '—';
        return rounded(value, digits == null ? 2 : digits).replace('-', '−');
      }

      function tickValues(min, max, target) {
        var span = Math.max(0.000001, max - min);
        var step = niceTickStep(span, target);
        var values = [];
        for (var value = Math.ceil(min / step) * step; value <= max + step * 0.001; value += step) {
          values.push(Math.abs(value) < step * 0.000001 ? 0 : value);
          if (values.length > 12) break;
        }
        return { step: step, values: values };
      }

      function tickLabel(value, step) {
        var digits = step >= 1 ? 0 : Math.min(3, Math.ceil(-Math.log(step) / Math.LN10));
        return formatNumber(value, digits);
      }

      // Path through time-ordered { t, v } points, keeping each pixel column's
      // first, lowest, highest and last values so long runs stay faithful.
      function chartPath(points, xOf, yOf) {
        var parts = [];
        var bucket = null;
        var penDown = false;
        function flush() {
          if (!bucket) return;
          var ordered = [bucket.first];
          var extremes = bucket.minIndex <= bucket.maxIndex ? [bucket.min, bucket.max] : [bucket.max, bucket.min];
          extremes.concat([bucket.last]).forEach(function(point) {
            if (ordered[ordered.length - 1] !== point) ordered.push(point);
          });
          ordered.forEach(function(point) {
            parts.push((penDown ? 'L ' : 'M ') + rounded(xOf(point.t), 2) + ' ' + rounded(yOf(point.v), 2));
            penDown = true;
          });
          bucket = null;
        }
        points.forEach(function(point, index) {
          if (point.v == null || !Number.isFinite(point.v)) {
            flush();
            penDown = false;
            return;
          }
          var column = Math.floor(xOf(point.t));
          if (bucket && bucket.column !== column) flush();
          if (!bucket) {
            bucket = { column: column, first: point, last: point, min: point, max: point, minIndex: index, maxIndex: index };
          } else {
            bucket.last = point;
            if (point.v < bucket.min.v) { bucket.min = point; bucket.minIndex = index; }
            if (point.v > bucket.max.v) { bucket.max = point; bucket.maxIndex = index; }
          }
        });
        flush();
        return parts.join(' ');
      }

      function seriesRange(lists, includeZero) {
        var low = includeZero ? 0 : Infinity;
        var high = includeZero ? 0 : -Infinity;
        lists.forEach(function(points) {
          points.forEach(function(point) {
            if (point.v == null || !Number.isFinite(point.v)) return;
            if (point.v < low) low = point.v;
            if (point.v > high) high = point.v;
          });
        });
        if (!Number.isFinite(low) || !Number.isFinite(high)) { low = 0; high = 1; }
        if (high - low < 0.000001) { high = low + 1; }
        var pad = (high - low) * 0.06;
        return { min: low < 0 ? low - pad : low, max: high + pad };
      }

      // { t, v } points for one field, built once per cached model series so
      // playback re-renders do not rebuild thousands of objects.
      function fieldPoints(series, field) {
        series.fieldCache = series.fieldCache || {};
        if (!series.fieldCache[field]) {
          series.fieldCache[field] = series.points.map(function(point) { return { t: point.t, v: point[field] }; });
        }
        return series.fieldCache[field];
      }
      function cachedRange(points) {
        if (!points.range) points.range = seriesRange([points], true);
        return points.range;
      }

      // One time chart: series [{ id, cls, points: [{t, v}], dashed }], a
      // cursor at cursorT with dots at cursorValues [{ cls, v }].
      function timeChart(key, series, tMax, cursorT, cursorValues, unitLabel) {
        var range = { min: 0, max: 1 };
        series.forEach(function(item, index) {
          var own = cachedRange(item.points);
          range = index === 0 ? { min: own.min, max: own.max } : { min: Math.min(range.min, own.min), max: Math.max(range.max, own.max) };
        });
        function xOf(timeVal) { return CHART_L + clamp(timeVal / Math.max(0.000001, tMax), 0, 1) * (CHART_R - CHART_L); }
        function yOf(v) { return CHART_B - (v - range.min) / (range.max - range.min) * (CHART_B - CHART_T); }
        var xTicks = tickValues(0, tMax, 5);
        var yTicks = tickValues(range.min, range.max, 3);
        var cursorX = xOf(cursorT);
        return h('svg', {
          key: key,
          className: 'sk-chart',
          viewBox: '0 0 ' + CHART_W + ' ' + CHART_H,
          'aria-hidden': 'true',
          focusable: 'false'
        },
          yTicks.values.map(function(value, index) {
            return h('g', { key: 'y' + index },
              h('line', { className: value === 0 ? 'sk-chart-zero' : 'sk-chart-grid', x1: CHART_L, x2: CHART_R, y1: rounded(yOf(value), 2), y2: rounded(yOf(value), 2) }),
              h('text', { className: 'sk-chart-tick', x: CHART_L - 4, y: rounded(yOf(value) + 4, 2), textAnchor: 'end' }, tickLabel(value, yTicks.step))
            );
          }),
          xTicks.values.map(function(value, index) {
            return h('text', { key: 'x' + index, className: 'sk-chart-tick', x: rounded(xOf(value), 2), y: CHART_B + 14, textAnchor: 'middle' }, tickLabel(value, xTicks.step));
          }),
          h('text', { className: 'sk-chart-tick', x: CHART_R, y: CHART_H - 2, textAnchor: 'end' }, __alloT('stem.skatelab.chart_time_axis', 'time (s)')),
          h('text', { className: 'sk-chart-tick', x: 2, y: 10, textAnchor: 'start' }, unitLabel),
          h('line', { className: 'sk-chart-axis', x1: CHART_L, x2: CHART_L, y1: CHART_T, y2: CHART_B }),
          series.map(function(item) {
            var pathKey = [tMax, range.min, range.max].join('|');
            item.points.pathCache = item.points.pathCache || {};
            if (item.points.pathCache[pathKey] == null) item.points.pathCache[pathKey] = chartPath(item.points, xOf, yOf);
            var pathData = item.points.pathCache[pathKey];
            return pathData ? h('path', { key: item.id, className: 'sk-chart-line ' + item.cls + (item.dashed ? ' is-dashed' : ''), d: pathData }) : null;
          }),
          h('line', { className: 'sk-chart-cursor', x1: rounded(cursorX, 2), x2: rounded(cursorX, 2), y1: CHART_T, y2: CHART_B }),
          (cursorValues || []).map(function(item, index) {
            if (item.v == null || !Number.isFinite(item.v)) return null;
            return h('circle', { key: 'dot' + index, className: 'sk-chart-dot ' + item.cls, cx: rounded(cursorX, 2), cy: rounded(yOf(item.v), 2), r: 3.5 });
          })
        );
      }

      function chartKeyDown(event) {
        if (running || predictionLocked) return;
        var step = 0.01;
        var next = null;
        if (event.key === 'ArrowRight' || event.key === 'ArrowUp') next = displayPlayhead + step;
        else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') next = displayPlayhead - step;
        else if (event.key === 'PageUp') next = displayPlayhead + 0.1;
        else if (event.key === 'PageDown') next = displayPlayhead - 0.1;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = 1;
        if (next === null) return;
        event.preventDefault();
        inspectPlayhead(clamp(Math.round(next * 1000) / 1000, 0, 1), true);
      }

      function chartClick(event, tMax) {
        if (running || predictionLocked) return;
        var svg = event.target && event.target.closest ? event.target.closest('svg') : null;
        var box = svg && svg.getBoundingClientRect ? svg.getBoundingClientRect() : null;
        if (!box || !(box.width > 0)) return;
        var units = (event.clientX - box.left) / box.width * CHART_W;
        var clickTime = (units - CHART_L) / (CHART_R - CHART_L) * tMax;
        inspectPlayhead(clamp(clickTime / Math.max(0.000001, sim.motionDuration), 0, 1), true);
      }

      function scrubProps(label, valueText, tMax) {
        return {
          className: 'sk-chart-scrub',
          role: 'slider',
          tabIndex: running ? -1 : 0,
          'aria-label': label,
          'aria-valuemin': 0,
          'aria-valuemax': 100,
          'aria-valuenow': Math.round(displayPlayhead * 100),
          'aria-valuetext': valueText,
          'aria-disabled': running ? 'true' : undefined,
          onKeyDown: chartKeyDown,
          onClick: function(event) { chartClick(event, tMax); }
        };
      }

      // A table that may scroll sideways at 320 px must be reachable by keyboard.
      function scrollRegionProps(label) {
        return { className: 'sk-table-wrap', tabIndex: 0, role: 'region', 'aria-label': label };
      }

      var lockedPanelText = __alloT('stem.skatelab.panel_locked', 'Hidden until this setup runs: make your prediction, then run it.');
      var modelSeries = predictionLocked ? null : modelTimeSeries(sim);
      var comparisonSeries = !predictionLocked && comparisonSim ? modelTimeSeries(comparisonSim) : null;
      var chartTMax = Math.max(sim.motionDuration, comparisonSeries ? comparisonSim.motionDuration : 0);
      var cursorT = currentSample.time;
      var timeAxisNote = fillTemplate(__alloT('stem.skatelab.chart_time_note', 'Time axis in model seconds. Playback runs at {speed}×. Use the arrow keys on a graph to move the time cursor.'), {
        speed: playbackSpeed
      });

      // Times for the "Show the numbers" tables: each phase event plus ten even steps.
      var numberTimes = (function() {
        var list = phaseEvents.map(function(event) { return clamp(event.progress, 0, 1); });
        for (var step = 0; step <= 10; step++) list.push(step / 10);
        list.push(displayPlayhead);
        list.sort(function(a, b) { return a - b; });
        var unique = [];
        list.forEach(function(value) {
          if (!unique.length || value - unique[unique.length - 1] > 0.002) unique.push(value);
          else if (Math.abs(value - displayPlayhead) < 0.0000001) unique[unique.length - 1] = value;
        });
        return unique;
      })();

      // ---- P2-1 energy bars and energy-time graph ----
      var energyDefs = [
        { id: 'ke', field: 'keJ', cls: 'sk-e-ke', label: __alloT('stem.skatelab.energy_ke', 'Kinetic energy (motion) KE') },
        { id: 'pe', field: 'peJ', cls: 'sk-e-pe', dashed: true, label: __alloT('stem.skatelab.energy_pe', 'Potential energy (height) PE') },
        { id: 'heat', field: 'thermalJ', cls: 'sk-e-heat', dashed: true, label: mode === 'gap'
          ? __alloT('stem.skatelab.energy_heat_gap', 'Heat (air drag and landing)')
          : __alloT('stem.skatelab.energy_heat', 'Heat from friction (thermal)') },
        { id: 'work', field: 'workJ', cls: 'sk-e-work', dashed: true, label: __alloT('stem.skatelab.energy_work', 'Work done by the rider (muscles)') },
        { id: 'wind', field: 'windJ', cls: 'sk-e-wind', dashed: true, label: __alloT('stem.skatelab.energy_wind', 'Work done by moving air (wind)') },
        { id: 'total', field: 'totalJ', cls: 'sk-e-total', label: __alloT('stem.skatelab.energy_total', 'Total: KE + PE + heat') }
      ].map(function(def) {
        def.short = def.id === 'ke' ? __alloT('stem.skatelab.legend_ke', 'Kinetic')
          : (def.id === 'pe' ? __alloT('stem.skatelab.legend_pe', 'Potential')
            : (def.id === 'heat' ? __alloT('stem.skatelab.legend_heat', 'Heat')
              : (def.id === 'work' ? __alloT('stem.skatelab.legend_work', 'Rider work')
                : (def.id === 'wind' ? __alloT('stem.skatelab.legend_wind', 'Wind work') : __alloT('stem.skatelab.legend_total', 'Total')))));
        return def;
      }).filter(function(def) {
        if (def.id === 'pe') return mode !== 'flat';
        if (def.id === 'work') return mode !== 'gap';
        if (def.id === 'wind') return mode === 'gap' && sim.airDrag;
        return true;
      });
      function sampleEnergy(sample, field) {
        if (field === 'keJ') return finite(sample.keJ, 0);
        if (field === 'peJ') return finite(sample.peJ, 0);
        if (field === 'thermalJ') return finite(sample.thermalJ, 0);
        if (field === 'workJ') return finite(sample.riderWorkJ, 0);
        if (field === 'windJ') return finite(sample.windWorkJ, 0);
        return finite(sample.keJ, 0) + finite(sample.peJ, 0) + finite(sample.thermalJ, 0);
      }
      var energyNow = energyDefs.map(function(def) {
        return { id: def.id, cls: def.cls, label: def.label, value: sampleEnergy(currentSample, def.field) };
      });
      var energyScale = 1;
      if (modelSeries) {
        modelSeries.points.forEach(function(point) {
          energyDefs.forEach(function(def) { energyScale = Math.max(energyScale, Math.abs(point[def.field])); });
        });
      }
      var energyValueText = fillTemplate(__alloT('stem.skatelab.energy_cursor_text', 'At {time} s: {values}.'), {
        time: formatNumber(cursorT, 2),
        values: energyNow.map(function(item) { return item.label + ' ' + Math.round(item.value) + ' J'; }).join(', ')
      });
      var energyNote = mode === 'gap'
        ? __alloT('stem.skatelab.energy_note_gap', 'Launch energy plus the work done by moving air equals KE + PE + heat at every moment. PE is measured from the deck, so it goes below zero under deck height.')
        : (mode === 'flat'
          ? __alloT('stem.skatelab.energy_note_flat', 'All the energy comes from the rider’s push. While coasting, KE falls and heat rises by the same amount.')
          : __alloT('stem.skatelab.energy_note_halfpipe', 'The starting PE plus the rider’s work equals KE + PE + heat at every moment. Each pump makes the total step up.'));

      var energyPanel = h('section', { className: 'sk-panel sk-linked-panel', 'aria-labelledby': 'sk-energy-graph-title', 'data-skatelab-energy-panel': 'true' },
        h('h3', { id: 'sk-energy-graph-title' }, __alloT('stem.skatelab.energy_panel_title', 'Energy now and over time')),
        predictionLocked
          ? h('p', { className: 'sk-help' }, lockedPanelText)
          : [
            h('ul', { key: 'bars', className: 'sk-ebars', 'aria-label': fillTemplate(__alloT('stem.skatelab.energy_bars_label', 'Energy at {time} s'), { time: formatNumber(cursorT, 2) }) },
              energyNow.map(function(item) {
                var pct = clamp(Math.abs(item.value) / energyScale * 100, 0, 100);
                return h('li', { key: item.id, className: 'sk-ebar' },
                  h('span', { className: 'sk-ebar-label' }, item.label),
                  h('span', { className: 'sk-ebar-track', 'aria-hidden': 'true' },
                    h('span', { className: 'sk-ebar-fill ' + item.cls + (item.value < -0.5 ? ' is-negative' : ''), style: { width: rounded(pct, 2) + '%' } })),
                  h('strong', { className: 'sk-ebar-value' }, formatNumber(item.value, 0) + ' J'));
              })
            ),
            h('div', _safeMerge({ key: 'chart' }, scrubProps(__alloT('stem.skatelab.energy_chart_label', 'Energy-time graph: time cursor'), energyValueText, chartTMax)),
              timeChart('energy-chart', energyDefs.map(function(def) {
                return {
                  id: def.id,
                  cls: def.cls,
                  dashed: def.dashed,
                  points: fieldPoints(modelSeries, def.field)
                };
              }), chartTMax, cursorT, energyNow.map(function(item) { return { cls: item.cls, v: item.value }; }), 'J')
            ),
            h('ul', { key: 'legend', className: 'sk-chart-legend', 'aria-hidden': 'true' },
              energyDefs.map(function(def) {
                return h('li', { key: def.id }, h('span', { className: 'sk-legend-swatch ' + def.cls + (def.dashed ? ' is-dashed' : '') }), def.short);
              })
            ),
            h('p', { key: 'note', className: 'sk-help' }, energyNote),
            h('details', { key: 'numbers', className: 'sk-numbers' },
              h('summary', null, __alloT('stem.skatelab.show_numbers', 'Show the numbers')),
              h('div', scrollRegionProps(__alloT('stem.skatelab.energy_table_caption', 'Energy (J) at points in the run')),
                h('table', { className: 'sk-num-table' },
                  h('caption', null, __alloT('stem.skatelab.energy_table_caption', 'Energy (J) at points in the run')),
                  h('thead', null, h('tr', null,
                    h('th', { scope: 'col' }, __alloT('stem.skatelab.col_time', 'Time (s)')),
                    energyDefs.map(function(def) { return h('th', { key: def.id, scope: 'col' }, def.label); })
                  )),
                  h('tbody', null, numberTimes.map(function(progress, index) {
                    var row = sampleModel(sim, progress);
                    var isNow = Math.abs(progress - displayPlayhead) < 0.0000001;
                    return h('tr', { key: 'e' + index, className: isNow ? 'is-now' : undefined },
                      h('th', { scope: 'row' }, formatNumber(row.time, 2) + (isNow ? ' ' + __alloT('stem.skatelab.row_now', '(cursor)') : '')),
                      energyDefs.map(function(def) { return h('td', { key: def.id }, formatNumber(sampleEnergy(row, def.field), 0)); })
                    );
                  }))
                )
              )
            )
          ]
      );

      // ---- P2-2 free-body diagram at the playhead ----
      var fbd = freeBodyDiagram(sim, currentSample);
      var fbdScale = fbd.pixelsPerNewton;
      var fbdArrows = fbd.forces.filter(function(force) { return force.drawn; }).map(function(force) {
        return { id: force.id, cls: 'sk-fbd-' + force.id, label: forceSymbol(force.id), dx: force.x * fbdScale, dy: -force.y * fbdScale };
      });
      if (fbd.netN > 0.01) {
        fbdArrows.push({ id: 'net', cls: 'sk-fbd-net', label: 'ΣF', dx: fbd.netX * fbdScale, dy: -fbd.netY * fbdScale, dashed: true });
      }
      var fbdReach = 0;
      fbdArrows.forEach(function(arrow) { fbdReach = Math.max(fbdReach, Math.sqrt(arrow.dx * arrow.dx + arrow.dy * arrow.dy)); });
      var fbdSize = Math.max(200, Math.ceil(2 * (fbdReach + 36)));
      var fbdCenter = fbdSize / 2;
      var fbdLabelSpots = fbdLabelLayout(fbdArrows, fbdCenter);
      function fbdArrow(arrow, arrowIndex) {
        var length = Math.sqrt(arrow.dx * arrow.dx + arrow.dy * arrow.dy);
        var tipX = fbdCenter + arrow.dx;
        var tipY = fbdCenter + arrow.dy;
        var ux = length > 0 ? arrow.dx / length : 0;
        var uy = length > 0 ? arrow.dy / length : 0;
        var labelX = fbdLabelSpots[arrowIndex].x;
        var labelY = fbdLabelSpots[arrowIndex].y;
        var head = length >= 6
          ? [tipX, tipY, tipX - ux * 8 - uy * 4.5, tipY - uy * 8 + ux * 4.5, tipX - ux * 8 + uy * 4.5, tipY - uy * 8 - ux * 4.5].map(function(value) { return rounded(value, 2); }).join(' ')
          : '';
        return h('g', { key: arrow.id, className: 'sk-fbd-force ' + arrow.cls },
          h('line', { className: 'sk-fbd-shaft' + (arrow.dashed ? ' is-dashed' : ''), x1: fbdCenter, y1: fbdCenter, x2: rounded(tipX, 2), y2: rounded(tipY, 2) }),
          head ? h('polygon', { className: 'sk-fbd-head', points: head }) : h('circle', { className: 'sk-fbd-head', cx: rounded(tipX, 2), cy: rounded(tipY, 2), r: 2.5 }),
          h('text', { className: 'sk-fbd-label', x: rounded(labelX, 2), y: rounded(labelY, 2), textAnchor: 'middle' }, arrow.label)
        );
      }
      var fbdForceItems = fbd.forces.map(function(force) {
        return fillTemplate(__alloT('stem.skatelab.fbd_item', '{name}: {value} N, {direction}'), {
          name: forceName(force.id),
          value: formatNumber(force.magnitudeN, 1),
          direction: directionText(force.x, force.y)
        }) + (Math.abs(force.z) > 0.01 ? fillTemplate(__alloT('stem.skatelab.fbd_item_side', ', plus {value} N sideways ({side})'), {
          value: formatNumber(Math.abs(force.z), 1),
          side: force.z > 0 ? __alloT('stem.skatelab.side_right', 'toward the right edge') : __alloT('stem.skatelab.side_left', 'toward the left edge')
        }) : '');
      });
      var fbdNetText = fillTemplate(__alloT('stem.skatelab.fbd_net_item', 'Net force ΣF: {value} N, {direction}'), {
        value: formatNumber(fbd.netN, 1),
        direction: directionText(fbd.netX, fbd.netY)
      });
      var fbdCheckRows = [
        { id: 'x', label: __alloT('stem.skatelab.fbd_row_x', 'Horizontal (x, + is right)'), net: fbd.netX, ma: fbd.maX },
        { id: 'y', label: __alloT('stem.skatelab.fbd_row_y', 'Vertical (y, + is up)'), net: fbd.netY, ma: fbd.maY }
      ];
      if (Math.abs(fbd.netZ) > 0.0005 || Math.abs(fbd.maZ) > 0.0005) {
        fbdCheckRows.push({ id: 'z', label: __alloT('stem.skatelab.fbd_row_z', 'Sideways (z)'), net: fbd.netZ, ma: fbd.maZ });
      }
      if (fbd.pathFrame) {
        fbdCheckRows.push({ id: 'along', label: __alloT('stem.skatelab.fbd_row_along', 'Along the ramp'), net: fbd.netAlongN, ma: fbd.maAlongN });
        fbdCheckRows.push({ id: 'toward', label: __alloT('stem.skatelab.fbd_row_toward', 'Toward the centre of the curve (m·v²·κ)'), net: fbd.netTowardN, ma: fbd.maTowardN });
      }
      var fbdVerdict = !fbd.applies
        ? __alloT('stem.skatelab.fbd_not_modeled', 'At this moment the model does not work out the contact force (unsafe contact or a missed landing), so there is no ΣF = m·a check here.')
        : fillTemplate(__alloT('stem.skatelab.fbd_check', '|ΣF| = {net} N and m·a = {mass} kg × {accel} m/s² = {ma} N. The forces add up to m·a (difference {diff} N).'), {
          net: formatNumber(fbd.netN, 2),
          mass: formatNumber(fbd.massKg, 0),
          accel: formatNumber(fbd.accelerationMps2, 3),
          ma: formatNumber(fbd.maN, 2),
          diff: formatNumber(fbd.residualN, 3)
        });
      var fbdPanel = h('section', { className: 'sk-panel sk-linked-panel', 'aria-labelledby': 'sk-fbd-title', 'data-skatelab-fbd-panel': 'true' },
        h('h3', { id: 'sk-fbd-title' }, __alloT('stem.skatelab.fbd_title', 'Forces on the rider (free-body diagram)')),
        predictionLocked
          ? h('p', { className: 'sk-help' }, lockedPanelText)
          : [
            h('p', { key: 'when', className: 'sk-help' }, fillTemplate(__alloT('stem.skatelab.fbd_when', 'At {time} s ({phase}). Weight is always drawn. All arrows use one scale: {scale} N per 10 units, the same proportions as the scene.'), {
              time: formatNumber(cursorT, 2),
              phase: phaseLabel(currentSample.phase),
              scale: Math.round(10 / Math.max(0.000001, fbdScale))
            })),
            h('svg', {
              key: 'svg',
              className: 'sk-fbd',
              viewBox: '0 0 ' + fbdSize + ' ' + fbdSize,
              role: 'img',
              'aria-labelledby': 'sk-fbd-svg-label',
              focusable: 'false'
            },
              h('title', { id: 'sk-fbd-svg-label' }, __alloT('stem.skatelab.fbd_svg_label', 'Free-body diagram. The forces are listed below.')),
              h('circle', { className: 'sk-fbd-body', cx: fbdCenter, cy: fbdCenter, r: 9 }),
              fbdArrows.map(fbdArrow)
            ),
            h('ul', { key: 'list', className: 'sk-fbd-list' },
              fbdForceItems.map(function(text, index) {
                var force = fbd.forces[index];
                return h('li', { key: force.id }, h('span', { className: 'sk-legend-swatch sk-fbd-swatch sk-fbd-' + force.id, 'aria-hidden': 'true' }), text);
              }),
              h('li', { key: 'net', className: 'sk-fbd-net-item' }, h('span', { className: 'sk-legend-swatch sk-fbd-swatch sk-fbd-net', 'aria-hidden': 'true' }), fbdNetText)
            ),
            h('div', _safeMerge({ key: 'check' }, scrollRegionProps(__alloT('stem.skatelab.fbd_check_caption', 'Check: ΣF = m·a'))),
              h('table', { className: 'sk-num-table sk-fbd-check' },
                h('caption', null, __alloT('stem.skatelab.fbd_check_caption', 'Check: ΣF = m·a')),
                h('thead', null, h('tr', null,
                  h('th', { scope: 'col' }, __alloT('stem.skatelab.fbd_col_direction', 'Direction')),
                  h('th', { scope: 'col' }, __alloT('stem.skatelab.fbd_col_net', 'ΣF (N)')),
                  h('th', { scope: 'col' }, __alloT('stem.skatelab.fbd_col_ma', 'm·a (N)'))
                )),
                h('tbody', null, fbdCheckRows.map(function(row) {
                  return h('tr', { key: row.id },
                    h('th', { scope: 'row' }, row.label),
                    h('td', null, formatNumber(row.net, 2)),
                    h('td', null, fbd.applies ? formatNumber(row.ma, 2) : '—'));
                }))
              )
            ),
            h('p', { key: 'verdict', className: 'sk-fbd-verdict' }, fbdVerdict)
          ]
      );

      // ---- P2-3 height (or distance), speed and acceleration over time ----
      var motionDefs = [
        { id: 'height', field: 'heightM', unit: 'm', cls: 'sk-m-height', label: mode === 'flat'
          ? __alloT('stem.skatelab.motion_distance', 'Distance travelled')
          : (mode === 'gap' ? __alloT('stem.skatelab.motion_height_gap', 'Height above the deck') : __alloT('stem.skatelab.motion_height', 'Height above the bottom')),
          now: mode === 'flat' ? currentSample.x : currentSample.y },
        { id: 'speed', field: 'speedMps', unit: 'm/s', cls: 'sk-m-speed', label: __alloT('stem.skatelab.motion_speed', 'Speed'), now: currentSample.speedMps },
        { id: 'accel', field: 'accelMps2', unit: 'm/s²', cls: 'sk-m-accel', label: mode === 'flat'
          ? __alloT('stem.skatelab.motion_accel_flat', 'Acceleration (+ forward)')
          : __alloT('stem.skatelab.motion_accel', 'Size of the acceleration'),
          now: fbd.applies ? (mode === 'flat' ? fbd.ax : fbd.accelerationMps2) : null }
      ];
      var motionValueText = fillTemplate(__alloT('stem.skatelab.motion_cursor_text', 'At {time} s: {values}.'), {
        time: formatNumber(cursorT, 2),
        values: motionDefs.map(function(def) { return def.label + ' ' + formatNumber(def.now, 2) + ' ' + def.unit; }).join(', ')
      });
      var motionPanel = h('section', { className: 'sk-panel sk-linked-panel sk-linked-wide', 'aria-labelledby': 'sk-motion-title', 'data-skatelab-motion-panel': 'true' },
        h('h3', { id: 'sk-motion-title' }, __alloT('stem.skatelab.motion_title', 'Motion graphs')),
        predictionLocked
          ? h('p', { className: 'sk-help' }, lockedPanelText)
          : [
            h('div', _safeMerge({ key: 'charts' }, scrubProps(__alloT('stem.skatelab.motion_chart_label', 'Motion graphs: time cursor'), motionValueText, chartTMax)),
              h('div', { className: 'sk-motion-grid' },
                motionDefs.map(function(def) {
                  var series = [{ id: 'now', cls: def.cls, points: fieldPoints(modelSeries, def.field) }];
                  if (comparisonSeries) {
                    series.unshift({ id: 'prev', cls: 'sk-m-prev', dashed: true, points: fieldPoints(comparisonSeries, def.field) });
                  }
                  return h('figure', { key: def.id, className: 'sk-motion-figure' },
                    h('figcaption', null, def.label + ': ', h('strong', null, formatNumber(def.now, 2) + ' ' + def.unit)),
                    timeChart('motion-' + def.id, series, chartTMax, cursorT, [{ cls: def.cls, v: def.now }], def.unit));
                })
              )
            ),
            h('p', { key: 'note', className: 'sk-help' }, timeAxisNote +
              (comparisonSeries ? ' ' + (skLook === 'day' ? __alloT('stem.skatelab.motion_previous_note_day', 'The dashed purple line is the previous run on the same time axis.') : __alloT('stem.skatelab.motion_previous_note', 'The dashed lavender line is the previous run on the same time axis.')) : '') +
              (mode === 'halfpipe' ? ' ' + __alloT('stem.skatelab.motion_pump_note', 'Each pump is modelled as a quick push, so speed jumps at that instant.') : '')),
            h('details', { key: 'numbers', className: 'sk-numbers' },
              h('summary', null, __alloT('stem.skatelab.show_numbers', 'Show the numbers')),
              h('div', scrollRegionProps(__alloT('stem.skatelab.motion_table_caption', 'Motion at points in the run')),
                h('table', { className: 'sk-num-table' },
                  h('caption', null, __alloT('stem.skatelab.motion_table_caption', 'Motion at points in the run')),
                  h('thead', null, h('tr', null,
                    h('th', { scope: 'col' }, __alloT('stem.skatelab.col_time', 'Time (s)')),
                    motionDefs.map(function(def) { return h('th', { key: def.id, scope: 'col' }, def.label + ' (' + def.unit + ')'); })
                  )),
                  h('tbody', null, numberTimes.map(function(progress, index) {
                    var point = seriesPoint(sim, progress);
                    var isNow = Math.abs(progress - displayPlayhead) < 0.0000001;
                    return h('tr', { key: 'm' + index, className: isNow ? 'is-now' : undefined },
                      h('th', { scope: 'row' }, formatNumber(point.t, 2) + (isNow ? ' ' + __alloT('stem.skatelab.row_now', '(cursor)') : '')),
                      motionDefs.map(function(def) { return h('td', { key: def.id }, formatNumber(point[def.field], 2)); })
                    );
                  }))
                )
              )
            )
          ]
      );

      // ---- P3-1 predict first ----
      function choosePrediction(option) {
        if (running || !activePromptId) return;
        upd({ prediction: { signature: currentSimulationSignature, promptId: activePromptId, choice: option } });
      }
      function nextPredictionPrompt() {
        if (running || availablePrompts.length < 2) return;
        var index = availablePrompts.indexOf(activePromptId);
        var nextId = availablePrompts[(index + 1) % availablePrompts.length];
        upd({ prediction: { signature: currentSimulationSignature, promptId: nextId, choice: null } });
      }
      function applySetupPatch(patch, extra) {
        if (running || !patch) return;
        commitPlayhead(0);
        setLocalStatus(null);
        announcedPhaseRef.current = null;
        upd(_safeMerge(patch, extra));
      }
      var predictionFeedback = d.predictionResult && result &&
        d.predictionResult.signature === currentSimulationSignature
        ? d.predictionResult
        : null;
      // What-if ghost: only after this setup's prediction was revealed, and
      // never while the teacher hides answers.
      var ghost = null;
      if (predictionFeedback && !predictionLocked && !hideAnswers && mode === 'halfpipe') {
        try { ghost = ghostSimFor(sim, predictionFeedback.promptId); } catch (err) { ghost = null; }
      }
      // The reveal shows that setup's height and hang time, so a later guess or
      // estimate for it is not a prediction (moonSeen holds short setup hashes).
      var ghostMoonHash = ghost ? signatureHash(simulationSignature(ghost.sim)) : '';
      React.useEffect(function() {
        if (!ghostMoonHash || d.moonSeen.indexOf(ghostMoonHash) !== -1) return;
        upd(function(current) {
          var seen = Array.isArray(current.moonSeen) ? current.moonSeen : [];
          return seen.indexOf(ghostMoonHash) !== -1 ? null : { moonSeen: seen.concat([ghostMoonHash]).slice(-40) };
        });
      }, [ghostMoonHash]);
      // The canvas footer says when a guess is in, and toggling Predict before each run updates predictionLocked.
      React.useEffect(function() {
        if (!running && canvasRef.current) drawScene(canvasRef.current, sim, playheadRef.current, renderConfig());
      }, [!!estimateBlocked, !!predictionLocked]);
      React.useEffect(function() {
        if (!focusPredictionNextRef.current) return;
        focusPredictionNextRef.current = false;
        focusPrediction();
      }, [currentSimulationSignature]);
      var ghostNote = null;
      if (ghost) {
        var ghostIntro;
        if (ghost.promptId === 'hp_moon') {
          ghostIntro = ghost.patch.gravity === 1.62
            ? __alloT('stem.skatelab.ghost_intro_moon', 'What-if ghost (white dashes): the same ride on the Moon.')
            : __alloT('stem.skatelab.ghost_intro_earth', 'What-if ghost (white dashes): the same ride on Earth.');
        } else if (ghost.promptId === 'hp_mass') {
          ghostIntro = fillTemplate(__alloT('stem.skatelab.ghost_intro_mass', 'What-if ghost (white dashes): the same ride with a {mass} kg rider.'), { mass: Math.round(ghost.patch.riderMassKg) });
        } else if (ghost.promptId === 'hp_friction' || (ghost.promptId === 'hp_run' && !(ghost.patch.pumps > 0))) {
          ghostIntro = __alloT('stem.skatelab.ghost_intro_pumps', 'What-if ghost (white dashes): the same ride with no pumps.');
        } else if (ghost.promptId === 'hp_run') {
          ghostIntro = fillTemplate(__alloT('stem.skatelab.ghost_intro_pumps_n', 'What-if ghost (white dashes): the same ride with {pumps} pumps.'), { pumps: ghost.patch.pumps });
        } else {
          ghostIntro = fillTemplate(__alloT('stem.skatelab.ghost_intro_body', 'What-if ghost (white dashes): the same ride with the “{body}” body position.'), { body: bodyPositionLabel(ghost.patch.bodyPositionId) });
        }
        ghostNote = ghostIntro + ' ' + fillTemplate(__alloT('stem.skatelab.ghost_numbers', 'Its highest pass reaches {ghostTop} m with {ghostAir} s in the air; this run reaches {top} m with {air} s.'), {
          ghostTop: rounded(highestPassM(ghost.sim), 2),
          ghostAir: rounded(finite(ghost.sim.airTime, 0), 2),
          top: rounded(highestPassM(sim), 2),
          air: rounded(finite(sim.airTime, 0), 2)
        });
      }
      var predictCard = null;
      if (d.estimateChallenge && !result && activePromptId) {
        predictCard = h('fieldset', { className: 'sk-predict', 'data-skatelab-predict': 'true' },
          h('legend', null, __alloT('stem.skatelab.predict_title', 'Predict first')),
          h('p', { id: 'sk-predict-question', className: 'sk-predict-question' }, predictionQuestion(activePromptId, sim)),
          h('div', { className: 'sk-predict-options', role: 'radiogroup', 'aria-labelledby': 'sk-predict-question' },
            predictionOptionOrder(activePromptId, currentSimulationSignature).map(function(option) {
              var optionId = 'sk-predict-' + activePromptId + '-' + option;
              return h('label', { key: option, htmlFor: optionId, className: 'sk-predict-option' },
                h('input', {
                  id: optionId,
                  type: 'radio',
                  name: 'sk-predict-choice',
                  value: option,
                  checked: predictionChoice === option,
                  disabled: running,
                  onChange: function() { choosePrediction(option); }
                }),
                h('span', null, predictionOptionLabel(activePromptId, option))
              );
            })
          ),
          availablePrompts.length > 1 && h('button', {
            type: 'button',
            className: 'sk-link-button',
            disabled: running,
            onClick: nextPredictionPrompt
          }, __alloT('stem.skatelab.predict_other', 'Ask me a different question')),
          h('p', { className: 'sk-help' }, __alloT('stem.skatelab.predict_or_estimate', 'Choose an answer, or type a number estimate below (or both). The results stay hidden until you run.'))
        );
      } else if (predictionFeedback && hideAnswers) {
        // P4-3: the teacher hides answers, so the learner sees the choice and
        // the results, but no verdict or misconception note.
        predictCard = h('div', { className: 'sk-predict sk-predict-feedback', 'data-skatelab-predict-feedback': 'hidden' },
          h('p', { className: 'sk-predict-question' },
            h('strong', null, __alloT('stem.skatelab.predict_you_said', 'You predicted:') + ' '),
            predictionOptionLabel(predictionFeedback.promptId, predictionFeedback.choice)),
          h('p', { className: 'sk-help' }, __alloT('stem.skatelab.predict_hidden', 'Your prediction is saved for your teacher. Compare it with the results below and decide for yourself whether the model agrees.'))
        );
      } else if (predictionFeedback) {
        var feedbackPatch = predictionFeedback.tryPatch;
        var feedbackProgress = predictionFeedback.tryProgress;
        predictCard = h('div', { className: 'sk-predict sk-predict-feedback', 'data-skatelab-predict-feedback': predictionFeedback.matched ? 'match' : 'miss' },
          h('p', { className: 'sk-predict-question' },
            h('strong', null, __alloT('stem.skatelab.predict_you_said', 'You predicted:') + ' '),
            predictionOptionLabel(predictionFeedback.promptId, predictionFeedback.choice)),
          h('p', null, predictionModelText(predictionFeedback.promptId, predictionFeedback.facts)),
          h('p', { className: predictionFeedback.matched ? 'sk-result-good' : 'sk-result-miss' }, predictionVerdictText(predictionFeedback)),
          predictionFeedback.misconception && h('p', { className: 'sk-help' },
            // The verdict line above already names the idea; repeating it in bold read as a fact.
            h('strong', null, __alloT('stem.skatelab.predict_why_label', 'Why:') + ' '),
            scaffoldLevel === 'simple'
              ? misconceptionWhySimple(predictionFeedback.misconception)
              : misconceptionWhy(predictionFeedback.misconception)),
          // A match, or a miss with no named misconception, still gets the reason.
          !predictionFeedback.misconception && predictionWhyText(predictionFeedback.promptId, predictionFeedback.correct) && h('p', { className: 'sk-help', 'data-skatelab-predict-why': 'true' },
            h('strong', null, __alloT('stem.skatelab.predict_why_label', 'Why:') + ' '),
            predictionWhyText(predictionFeedback.promptId, predictionFeedback.correct)),
          (feedbackPatch || feedbackProgress != null) && h('button', {
            type: 'button',
            className: 'sk-secondary',
            disabled: running,
            onClick: function() {
              if (feedbackPatch) {
                // This button goes away with the new setup, so focus moves on.
                focusPredictionNextRef.current = true;
                applySetupPatch(feedbackPatch);
              } else inspectPlayhead(feedbackProgress, true);
            }
          }, feedbackPatch
            ? __alloT('stem.skatelab.predict_try', 'Try this to see why: set up the comparison run')
            : __alloT('stem.skatelab.predict_show', 'Show me that moment'))
        );
      }

      // One column (phones): the controls sit far below the ride, so the verdict
      // moves to right under the canvas.
      var dockVerdict = !!(stageStacked && predictionFeedback && predictCard);

      // ---- P3-2 experiment log: sort, plot, export, delete ----
      var logEntries = d.experiments;
      var presentColumns = LOG_COLUMNS.filter(function(column) {
        return logEntries.some(function(entry) { return entry.values && Number.isFinite(entry.values[column.id]); });
      }).map(function(column) { return column.id; });
      var latestMode = logEntries.length ? logEntries[0].mode : mode;
      var defaultAxes = latestMode === 'gap' ? ['launchSpeedSq', 'launchKE'] : (latestMode === 'flat' ? ['netForce', 'pushAccel'] : ['dropHeight', 'startPE']);
      var logX = presentColumns.indexOf(d.logView.x) !== -1 ? d.logView.x : (presentColumns.indexOf(defaultAxes[0]) !== -1 ? defaultAxes[0] : presentColumns[0] || '');
      var logY = presentColumns.indexOf(d.logView.y) !== -1 ? d.logView.y : (presentColumns.indexOf(defaultAxes[1]) !== -1 ? defaultAxes[1] : presentColumns[1] || presentColumns[0] || '');
      var groupChoices = ['none', 'dragOn', 'gravity', 'mu', 'mass'].filter(function(id) { return id === 'none' || presentColumns.indexOf(id) !== -1; });
      var logGroup = groupChoices.indexOf(d.logView.group) !== -1 ? d.logView.group : 'none';
      var runNumbers = {};
      logEntries.forEach(function(entry, index) { runNumbers[entry.id] = entry.n || (logEntries.length - index); });
      function entryOutcomeText(entry) {
        return logEntryOutcome(entry);
      }
      function entrySortValue(entry, key) {
        if (key === 'id') return runNumbers[entry.id];
        if (key === 'mode') return String(entry.mode || '');
        if (key === 'measured') return finite(entry.measured, -Infinity);
        if (key === 'error') return entry.errorPct == null ? Infinity : entry.errorPct;
        if (key === 'outcome') return entryOutcomeText(entry);
        var value = entry.values ? entry.values[key] : null;
        return Number.isFinite(value) ? value : -Infinity;
      }
      var sortKey = ['id', 'mode', 'measured', 'error', 'outcome'].indexOf(d.logView.sort) !== -1 || presentColumns.indexOf(d.logView.sort) !== -1
        ? d.logView.sort
        : 'id';
      var sortDir = d.logView.dir === 'asc' ? 'asc' : 'desc';
      var sortedEntries = logEntries.slice().sort(function(a, b) {
        var left = entrySortValue(a, sortKey);
        var right = entrySortValue(b, sortKey);
        var order = typeof left === 'string' || typeof right === 'string'
          ? String(left).localeCompare(String(right))
          : (left < right ? -1 : (left > right ? 1 : 0));
        if (order === 0) order = runNumbers[a.id] - runNumbers[b.id];
        return sortDir === 'asc' ? order : -order;
      });
      function setLogView(patch) { upd(function(current) { return { logView: _safeMerge(DEFAULTS.logView, current.logView, patch) }; }); }
      function groupValueLabel(groupId, value) {
        if (groupId === 'dragOn') return value === 1 ? __alloT('stem.skatelab.group_drag_on', 'drag on') : __alloT('stem.skatelab.group_drag_off', 'no drag');
        return logColumnLabel(groupId) + ' = ' + formatNumber(value, 3).replace(/\.?0+$/, '');
      }

      // Scatter plot with a least-squares line per group.
      function scatterPlot(key, entries, xId, yId, groupId) {
        var groups = [];
        var byKey = {};
        entries.forEach(function(entry) {
          var values = entry.values || {};
          if (!Number.isFinite(values[xId]) || !Number.isFinite(values[yId])) return;
          var groupValue = groupId && groupId !== 'none' ? values[groupId] : null;
          var groupKey = groupId && groupId !== 'none' ? String(groupValue) : 'all';
          if (!byKey[groupKey]) {
            byKey[groupKey] = { key: groupKey, value: groupValue, points: [] };
            groups.push(byKey[groupKey]);
          }
          byKey[groupKey].points.push({ x: values[xId], y: values[yId], n: runNumbers[entry.id] });
        });
        groups = groups.slice(0, 4);
        var all = [];
        groups.forEach(function(group) { all = all.concat(group.points); group.fit = linearFit(group.points); });
        if (!all.length) {
          return h('p', { key: key, className: 'sk-help' }, __alloT('stem.skatelab.scatter_empty', 'No runs have both of these values yet. Log some runs, or choose other columns.'));
        }
        var xs = all.map(function(point) { return point.x; });
        var ys = all.map(function(point) { return point.y; });
        var xRange = seriesRange([xs.map(function(v) { return { v: v }; })], Math.min.apply(Math, xs) >= 0);
        var yRange = seriesRange([ys.map(function(v) { return { v: v }; })], Math.min.apply(Math, ys) >= 0);
        var L = 50;
        var R = 310;
        var T = 10;
        var B = 172;
        function px(v) { return L + (v - xRange.min) / (xRange.max - xRange.min) * (R - L); }
        function py(v) { return B - (v - yRange.min) / (yRange.max - yRange.min) * (B - T); }
        var xTicks = tickValues(xRange.min, xRange.max, 4);
        var yTicks = tickValues(yRange.min, yRange.max, 4);
        var fitTexts = groups.map(function(group, index) {
          var name = groupId && groupId !== 'none' ? groupValueLabel(groupId, group.value) : __alloT('stem.skatelab.scatter_all', 'all runs');
          if (!group.fit) {
            return { index: index, text: fillTemplate(__alloT('stem.skatelab.scatter_no_fit', '{group}: {n} point(s), not enough spread in x for a best-fit line.'), { group: name, n: group.points.length }) };
          }
          // A negative intercept is written "− 0.05", never "+ -0.05".
          var negativeIntercept = group.fit.intercept < 0 &&
            Number(rounded(group.fit.intercept, Math.abs(group.fit.intercept) >= 100 ? 1 : 3)) !== 0;
          return {
            index: index,
            text: fillTemplate(negativeIntercept
              ? __alloT('stem.skatelab.scatter_fit_minus', '{group}: best fit y = {slope}·x − {intercept}, r² = {r2} ({n} runs).')
              : __alloT('stem.skatelab.scatter_fit', '{group}: best fit y = {slope}·x + {intercept}, r² = {r2} ({n} runs).'), {
              group: name,
              slope: formatNumber(group.fit.slope, Math.abs(group.fit.slope) >= 100 ? 1 : 4),
              intercept: formatNumber(negativeIntercept ? -group.fit.intercept : group.fit.intercept, Math.abs(group.fit.intercept) >= 100 ? 1 : 3),
              r2: group.fit.r2 == null ? '—' : formatNumber(group.fit.r2, 4),
              n: group.fit.n
            })
          };
        });
        var summary = fillTemplate(__alloT('stem.skatelab.scatter_summary', 'Scatter plot of {y} against {x}, {n} points. {fits}'), {
          y: logColumnTitle(yId),
          x: logColumnTitle(xId),
          n: all.length,
          fits: fitTexts.map(function(item) { return item.text; }).join(' ')
        });
        function marker(group, point, index) {
          var cx = px(point.x);
          var cy = py(point.y);
          var cls = 'sk-scatter-point sk-grp-' + index;
          if (index === 1) return h('rect', { key: point.n + '-' + point.x, className: cls, x: rounded(cx - 3.5, 2), y: rounded(cy - 3.5, 2), width: 7, height: 7 });
          if (index === 2) return h('polygon', { key: point.n + '-' + point.x, className: cls, points: [cx, cy - 4.5, cx - 4.5, cy + 3.5, cx + 4.5, cy + 3.5].map(function(v) { return rounded(v, 2); }).join(' ') });
          if (index === 3) return h('polygon', { key: point.n + '-' + point.x, className: cls, points: [cx, cy - 5, cx + 5, cy, cx, cy + 5, cx - 5, cy].map(function(v) { return rounded(v, 2); }).join(' ') });
          return h('circle', { key: point.n + '-' + point.x, className: cls, cx: rounded(cx, 2), cy: rounded(cy, 2), r: 4 });
        }
        return h('figure', { key: key, className: 'sk-scatter-figure' },
          h('svg', { className: 'sk-scatter', viewBox: '0 0 320 210', role: 'img', 'aria-label': summary, focusable: 'false' },
            yTicks.values.map(function(value, index) {
              return h('g', { key: 'y' + index },
                h('line', { className: 'sk-chart-grid', x1: L, x2: R, y1: rounded(py(value), 2), y2: rounded(py(value), 2) }),
                h('text', { className: 'sk-chart-tick', x: L - 4, y: rounded(py(value) + 4, 2), textAnchor: 'end' }, tickLabel(value, yTicks.step)));
            }),
            xTicks.values.map(function(value, index) {
              return h('text', { key: 'x' + index, className: 'sk-chart-tick', x: rounded(px(value), 2), y: B + 14, textAnchor: 'middle' }, tickLabel(value, xTicks.step));
            }),
            h('line', { className: 'sk-chart-axis', x1: L, x2: L, y1: T, y2: B }),
            h('line', { className: 'sk-chart-axis', x1: L, x2: R, y1: B, y2: B }),
            h('text', { className: 'sk-chart-tick', x: (L + R) / 2, y: 206, textAnchor: 'middle' }, logColumnTitle(xId)),
            groups.map(function(group, index) {
              if (!group.fit) return null;
              var x1 = Math.min.apply(Math, group.points.map(function(point) { return point.x; }));
              var x2 = Math.max.apply(Math, group.points.map(function(point) { return point.x; }));
              return h('line', {
                key: 'fit' + index,
                className: 'sk-scatter-fit sk-grp-' + index,
                x1: rounded(px(x1), 2),
                y1: rounded(py(group.fit.slope * x1 + group.fit.intercept), 2),
                x2: rounded(px(x2), 2),
                y2: rounded(py(group.fit.slope * x2 + group.fit.intercept), 2)
              });
            }),
            groups.map(function(group, index) {
              return h('g', { key: 'pts' + index }, group.points.map(function(point) { return marker(group, point, index); }));
            })
          ),
          h('figcaption', null,
            h('span', { className: 'sk-scatter-axis' }, fillTemplate(__alloT('stem.skatelab.scatter_axes', 'y: {y} · x: {x}'), { y: logColumnTitle(yId), x: logColumnTitle(xId) })),
            h('ul', { className: 'sk-scatter-fits' }, fitTexts.map(function(item) {
              return h('li', { key: item.index }, h('span', { className: 'sk-legend-swatch sk-grp-' + item.index, 'aria-hidden': 'true' }), item.text);
            }))
          )
        );
      }

      function logCsv(entries) {
        var header = [
          { label: '#' }, { label: 'mode' }, { label: 'setup' }
        ].concat(presentColumns.map(function(id) { return { label: logColumnTitle(id) }; })).concat([
          { label: 'measured_ft' }, { label: 'estimate_ft' }, { label: 'estimate_error_pct' }, { label: 'outcome' }, { label: 'investigation' }
        ]);
        var rows = entries.map(function(entry) {
          return [runNumbers[entry.id], entry.mode, entry.setup]
            .concat(presentColumns.map(function(id) { return entry.values && Number.isFinite(entry.values[id]) ? entry.values[id] : null; }))
            .concat([
              Number.isFinite(entry.measured) ? Number(entry.measured.toPrecision(6)) : null,
              Number.isFinite(entry.estimate) ? entry.estimate : null,
              Number.isFinite(entry.errorPct) ? Number(entry.errorPct.toPrecision(4)) : null,
              entryOutcomeText(entry),
              entry.inv || ''
            ]);
        });
        return buildCsv(header, rows);
      }
      function copyLogCsv() {
        var text = logCsv(sortedEntries);
        var done = function() {
          announce(fillTemplate(__alloT('stem.skatelab.csv_copied', 'Copied {n} runs as CSV.'), { n: sortedEntries.length }));
        };
        var failed = function() {
          announce(__alloT('stem.skatelab.csv_copy_failed', 'Copy is not available here. Use Download CSV instead.'));
        };
        try {
          var writer = window.StemLab && typeof window.StemLab.writeClipboard === 'function'
            ? window.StemLab.writeClipboard
            : (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function'
              ? function(value) { return navigator.clipboard.writeText(value); }
              : null);
          if (!writer) { failed(); return; }
          Promise.resolve(writer(text)).then(done, failed);
        } catch (err) {
          failed();
        }
      }
      function downloadLogCsv() {
        try {
          var blob = new Blob([logCsv(sortedEntries)], { type: 'text/csv;charset=utf-8' });
          var url = URL.createObjectURL(blob);
          var link = document.createElement('a');
          link.href = url;
          link.download = 'skate-lab-runs.csv';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          setTimeout(function() { try { URL.revokeObjectURL(url); } catch (err) {} }, 1000);
          announce(fillTemplate(__alloT('stem.skatelab.csv_downloaded', 'Downloaded {n} runs as skate-lab-runs.csv.'), { n: sortedEntries.length }));
        } catch (err) {
          announce(__alloT('stem.skatelab.csv_download_failed', 'Download is not available here. Use Copy CSV instead.'));
        }
      }
      // Hand the log to Data Plot (Charts & Graphs, Regression mode) or to CODAP through Data Lab.
      // Both hooks live in lazily loaded modules, so fall back to their inboxes and open the tool.
      function openOtherTool(id) {
        try { if (typeof window.__alloEnsureStemPluginLoaded === 'function') window.__alloEnsureStemPluginLoaded(id); } catch (err) {}
        if (typeof setStemLabTool === 'function') setStemLabTool(id);
      }
      function sendLogToDataPlot() {
        var points = sortedEntries.filter(function(entry) {
          return entry.values && Number.isFinite(entry.values[logX]) && Number.isFinite(entry.values[logY]);
        }).map(function(entry) { return { x: entry.values[logX], y: entry.values[logY] }; });
        if (!points.length) {
          announce(__alloT('stem.skatelab.send_none', 'No runs have both of these values yet. Pick other axes or run more experiments.'));
          return;
        }
        var payload = { title: __alloT('stem.skatelab.send_title', 'Skate Lab runs'), xLabel: logColumnTitle(logX), yLabel: logColumnTitle(logY), source: 'Skate Lab', points: points };
        var SL = window.StemLab || {};
        if (typeof SL.dataPlotImport === 'function') {
          var res = SL.dataPlotImport(payload, ctx);
          if (!res || !res.ok) { announce(__alloT('stem.skatelab.send_failed', 'Those runs could not be sent. Try Copy CSV instead.')); return; }
        } else {
          SL._dataPlotInbox = payload;
          if (typeof setToolData === 'function') {
            setToolData(function(prev) {
              var ds = _safeMerge(prev && prev._dataStudio, { studioMode: 'regression' });
              return _safeMerge(prev, { _dataStudio: ds });
            });
          }
          openOtherTool('dataStudio');
        }
        announce(fillTemplate(__alloT('stem.skatelab.send_plot_done', 'Sent {n} runs to Data Plot.'), { n: points.length }));
      }
      function sendLogToCodap() {
        var attributes = [{ name: '#', type: 'numeric' }, { name: 'mode', type: 'categorical' }]
          .concat(presentColumns.map(function(id) { return { name: logColumnTitle(id), type: 'numeric' }; }))
          .concat([{ name: 'measured_ft', type: 'numeric' }, { name: 'estimate_ft', type: 'numeric' }, { name: 'outcome', type: 'categorical' }]);
        var rows = sortedEntries.map(function(entry) {
          return [runNumbers[entry.id], entry.mode]
            .concat(presentColumns.map(function(id) { return entry.values && Number.isFinite(entry.values[id]) ? entry.values[id] : ''; }))
            .concat([Number.isFinite(entry.measured) ? Number(entry.measured.toPrecision(6)) : '', Number.isFinite(entry.estimate) ? entry.estimate : '', entryOutcomeText(entry)]);
        });
        var dataset = { title: __alloT('stem.skatelab.send_title', 'Skate Lab runs'), attributes: attributes, rows: rows, source: 'Skate Lab' };
        var SL = window.StemLab || {};
        if (typeof SL.openInDataLab === 'function') {
          var res = SL.openInDataLab(dataset);
          if (res && res.error === 'desktop-app') {
            // The desktop app opens CODAP in the web browser; Data Lab's inbox offers the rows as a copyable table.
            if (!Array.isArray(window.__alloDataLabInbox)) window.__alloDataLabInbox = [];
            window.__alloDataLabInbox.push(dataset);
            openOtherTool('dataLab');
            announce(__alloT('stem.skatelab.send_codap_desktop', 'In the desktop app, CODAP opens in your web browser. Data Lab is open now: copy your runs as a table there and paste them into CODAP.'));
            return;
          }
          if (res && res.ok) announce(fillTemplate(__alloT('stem.skatelab.send_codap_done', 'Sent {n} runs to CODAP in a new window.'), { n: rows.length }));
          else if (res && res.error === 'popup-blocked') announce(__alloT('stem.skatelab.send_codap_blocked', 'The browser blocked the CODAP window. Allow pop-ups for this site, then try again.'));
          else announce(__alloT('stem.skatelab.send_failed', 'Those runs could not be sent. Try Copy CSV instead.'));
          return;
        }
        if (!Array.isArray(window.__alloDataLabInbox)) window.__alloDataLabInbox = [];
        window.__alloDataLabInbox.push(dataset);
        openOtherTool('dataLab');
        announce(__alloT('stem.skatelab.send_codap_inbox', 'Opening Data Lab. Press "Open it in CODAP" there to see your runs.'));
      }
      function focusSoon(id) {
        if (typeof document === 'undefined') return;
        setTimeout(function() {
          var target = document.getElementById(id);
          if (target) target.focus();
        }, 0);
      }
      function deleteRun(entryId) {
        upd(function(current) {
          return { experiments: (current.experiments || []).filter(function(entry) { return entry.id !== entryId; }) };
        });
        setPendingConfirm(null);
        announce(__alloT('stem.skatelab.log_deleted', 'Run deleted from the log.'));
        focusSoon('sk-log-title');
      }
      function clearLog() {
        upd({ experiments: [] });
        setPendingConfirm(null);
        announce(__alloT('stem.skatelab.log_cleared', 'Experiment log cleared.'));
        focusSoon('sk-log-title');
      }
      var columnOptions = presentColumns.map(function(id) { return h('option', { key: id, value: id }, logColumnTitle(id)); });
      var sortOptions = [
        { id: 'id', label: __alloT('stem.skatelab.sort_run', 'Run number') },
        { id: 'mode', label: __alloT('stem.skatelab.sort_mode', 'Mode') },
        { id: 'measured', label: __alloT('stem.skatelab.sort_measured', 'Measured') },
        { id: 'error', label: __alloT('stem.skatelab.sort_error', 'Estimate error') },
        { id: 'outcome', label: __alloT('stem.skatelab.sort_outcome', 'Outcome') }
      ].concat(presentColumns.map(function(id) { return { id: id, label: logColumnTitle(id) }; }));
      function ariaSortFor(key) {
        return sortKey === key ? (sortDir === 'asc' ? 'ascending' : 'descending') : undefined;
      }
      var logTools = logEntries.length > 0 && h('div', { className: 'sk-log-tools' },
        h('div', { className: 'sk-log-selects' },
          presentColumns.length > 0 && h('label', { htmlFor: 'sk-log-x' }, __alloT('stem.skatelab.log_x', 'x axis'),
            h('select', { id: 'sk-log-x', value: logX, onChange: function(event) { setLogView({ x: event.target.value }); } }, columnOptions)),
          presentColumns.length > 0 && h('label', { htmlFor: 'sk-log-y' }, __alloT('stem.skatelab.log_y', 'y axis'),
            h('select', { id: 'sk-log-y', value: logY, onChange: function(event) { setLogView({ y: event.target.value }); } }, columnOptions)),
          groupChoices.length > 1 && h('label', { htmlFor: 'sk-log-group' }, __alloT('stem.skatelab.log_group', 'Group points by'),
            h('select', { id: 'sk-log-group', value: logGroup, onChange: function(event) { setLogView({ group: event.target.value }); } },
              groupChoices.map(function(id) {
                return h('option', { key: id, value: id }, id === 'none' ? __alloT('stem.skatelab.log_group_none', 'No groups') : logColumnLabel(id));
              }))),
          h('label', { htmlFor: 'sk-log-sort' }, __alloT('stem.skatelab.log_sort', 'Sort by'),
            h('select', { id: 'sk-log-sort', value: sortKey, onChange: function(event) { setLogView({ sort: event.target.value }); } },
              sortOptions.map(function(option) { return h('option', { key: option.id, value: option.id }, option.label); }))),
          h('button', {
            type: 'button',
            className: 'sk-secondary',
            'aria-pressed': sortDir === 'asc' ? 'true' : 'false',
            onClick: function() { setLogView({ dir: sortDir === 'asc' ? 'desc' : 'asc' }); }
          }, sortDir === 'asc' ? __alloT('stem.skatelab.sort_ascending', 'Ascending ↑') : __alloT('stem.skatelab.sort_descending', 'Descending ↓'))
        ),
        presentColumns.length > 0 && scatterPlot('log-scatter', logEntries, logX, logY, logGroup),
        h('div', { className: 'sk-log-actions' },
          h('button', { type: 'button', className: 'sk-secondary', onClick: copyLogCsv }, __alloT('stem.skatelab.csv_copy', 'Copy CSV')),
          h('button', { type: 'button', className: 'sk-secondary', onClick: downloadLogCsv }, __alloT('stem.skatelab.csv_download', 'Download CSV')),
          presentColumns.length > 0 && !!logX && !!logY && h('button', { type: 'button', className: 'sk-secondary', onClick: sendLogToDataPlot }, __alloT('stem.skatelab.send_plot', 'Graph these axes in Data Plot')),
          h('button', { type: 'button', className: 'sk-secondary', onClick: sendLogToCodap }, __alloT('stem.skatelab.send_codap', 'Explore the log in CODAP')),
          pendingConfirm && pendingConfirm.kind === 'all'
            ? h('span', { className: 'sk-confirm', role: 'group', 'aria-label': __alloT('stem.skatelab.log_clear_confirm_label', 'Confirm clearing the log') },
              h('span', null, fillTemplate(__alloT('stem.skatelab.log_clear_confirm', 'Delete all {n} runs?'), { n: logEntries.length })),
              h('button', { id: 'sk-log-clear-yes', type: 'button', className: 'sk-danger', onClick: clearLog }, __alloT('stem.skatelab.log_clear_yes', 'Yes, delete all')),
              h('button', { type: 'button', className: 'sk-secondary', onClick: function() { setPendingConfirm(null); focusSoon('sk-log-clear'); } }, __alloT('stem.skatelab.log_keep', 'Keep')))
            : h('button', {
              id: 'sk-log-clear',
              type: 'button',
              className: 'sk-secondary',
              onClick: function() { setPendingConfirm({ kind: 'all' }); focusSoon('sk-log-clear-yes'); }
            }, __alloT('stem.skatelab.log_clear', 'Clear log'))
        )
      );
      var showXY = presentColumns.length > 0 && !!logX && !!logY;
      var logTable = logEntries.length === 0
        ? h('p', { className: 'sk-question' }, __alloT('stem.skatelab.log_empty', 'Run an experiment to add measured results here.'))
        : h('div', { className: 'sk-table-wrap' },
          h('table', { className: 'sk-table' },
            h('caption', { style: { position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' } }, __alloT('stem.skatelab.log_caption', 'Recent Skate Lab experiments')),
            h('thead', null,
              h('tr', null,
                h('th', { scope: 'col', 'aria-sort': ariaSortFor('id') }, '#'),
                h('th', { scope: 'col', 'aria-sort': ariaSortFor('mode') }, __alloT('stem.skatelab.log_col_mode', 'Mode')),
                h('th', { scope: 'col' }, __alloT('stem.skatelab.log_col_setup', 'Setup')),
                showXY && h('th', { scope: 'col', 'aria-sort': ariaSortFor(logX) }, logColumnTitle(logX)),
                showXY && logY !== logX && h('th', { scope: 'col', 'aria-sort': ariaSortFor(logY) }, logColumnTitle(logY)),
                h('th', { scope: 'col', 'aria-sort': ariaSortFor('measured') }, __alloT('stem.skatelab.log_col_measured', 'Measured')),
                h('th', { scope: 'col', 'aria-sort': ariaSortFor('error') }, __alloT('stem.skatelab.log_col_error', 'Estimate error')),
                h('th', { scope: 'col', 'aria-sort': ariaSortFor('outcome') }, __alloT('stem.skatelab.log_col_outcome', 'Outcome')),
                h('th', { scope: 'col' }, __alloT('stem.skatelab.log_actions', 'Actions'))
              )
            ),
            h('tbody', null,
              sortedEntries.map(function(entry) {
                var number = runNumbers[entry.id];
                var confirming = pendingConfirm && pendingConfirm.kind === 'row' && pendingConfirm.id === entry.id;
                var values = entry.values || {};
                return h('tr', { key: entry.id },
                  h('td', null, number),
                  h('td', null, modeName(entry.mode)),
                  h('td', null, entry.setup),
                  showXY && h('td', null, formatNumber(values[logX], 3)),
                  showXY && logY !== logX && h('td', null, formatNumber(values[logY], 3)),
                  h('td', null, Number.isFinite(entry.measured) ? rounded(entry.measured, 1) + ' ' + (entry.unit || 'ft') : '—'),
                  h('td', null,
                    entry.errorPct == null && !Number.isFinite(entry.hangErrPct) ? '—' : null,
                    entry.errorPct == null ? null : h('span', null, rounded(entry.errorPct, 1) + '%'),
                    Number.isFinite(entry.hangErrPct) && Number.isFinite(entry.hangGuess) && h('span', { className: 'sk-log-hang-guess', style: { display: 'block' } },
                      fillTemplate(__alloT('stem.skatelab.log_hang_guess', 'Hang-time guess {guess} s: {pct}% off'), {
                        guess: entry.hangGuess,
                        pct: rounded(entry.hangErrPct, 1)
                      }))),
                  h('td', {
                    className: (typeof entry.runSuccessful === 'boolean' ? entry.runSuccessful : entry.landed)
                      ? 'sk-result-good'
                      : 'sk-result-miss'
                  }, entryOutcomeText(entry)),
                  h('td', null, confirming
                    ? h('span', { className: 'sk-confirm', role: 'group', 'aria-label': fillTemplate(__alloT('stem.skatelab.log_delete_confirm_label', 'Confirm deleting run {n}'), { n: number }) },
                      h('button', { id: 'sk-log-delete-yes', type: 'button', className: 'sk-danger', onClick: function() { deleteRun(entry.id); } },
                        __alloT('stem.skatelab.log_delete_yes', 'Delete')),
                      h('button', { type: 'button', className: 'sk-secondary', onClick: function() { setPendingConfirm(null); focusSoon('sk-log-delete-' + entry.id); } },
                        __alloT('stem.skatelab.log_keep', 'Keep')))
                    : h('button', {
                      id: 'sk-log-delete-' + entry.id,
                      type: 'button',
                      className: 'sk-secondary sk-small',
                      'aria-label': fillTemplate(__alloT('stem.skatelab.log_delete_label', 'Delete run {n}'), { n: number }),
                      onClick: function() { setPendingConfirm({ kind: 'row', id: entry.id }); focusSoon('sk-log-delete-yes'); }
                    }, __alloT('stem.skatelab.log_delete', 'Delete')))
                );
              })
            )
          )
        );
      var tallyIds = MISCONCEPTION_IDS.filter(function(id) { return d.misconceptionTally[id] > 0; });
      // With answers hidden, the matched count and the named ideas would give
      // away the verdict, so only the number of saved predictions shows.
      var predictionRecord = d.predictionStats.made > 0 && h('div', { className: 'sk-prediction-record' },
        h('p', { className: 'sk-help' }, hideAnswers
          ? fillTemplate(__alloT('stem.skatelab.prediction_record_hidden', 'Predictions saved for your teacher: {made}.'), { made: d.predictionStats.made })
          : fillTemplate(__alloT('stem.skatelab.prediction_record', 'Predictions checked: {made}. Matched the model: {matched}.'), {
            made: d.predictionStats.made,
            matched: d.predictionStats.matched
          })),
        !hideAnswers && tallyIds.length > 0 && h('ul', { className: 'sk-help sk-tally', 'aria-label': __alloT('stem.skatelab.tally_label', 'Ideas to rethink, with how often they came up') },
          tallyIds.map(function(id) {
            return h('li', { key: id }, misconceptionLabel(id) + ' × ' + d.misconceptionTally[id]);
          }))
      );

      // ---- P3-3 guided investigations with claim, evidence, reasoning ----
      var activeInvestigation = getInvestigation(d.activeInvestigation);
      var activeInvestigationText = activeInvestigation ? investigationText(activeInvestigation.id) : null;
      var activeCer = activeInvestigation ? _safeMerge({ claim: '', evidence: '', reasoning: '', checks: [], checkCount: 0 }, _safeOwnGet(d.cer, activeInvestigation.id, null)) : null;
      var currentPlanStep = matchPlanStep(activeInvestigation, d);
      function updateCer(investigationId, patch) {
        if (!_isSafeKey(investigationId)) return;
        upd(function(current) {
          var all = _safePlainCopy(current.cer);
          all[investigationId] = _safeMerge(_safeOwnGet(all, investigationId, null), patch);
          return { cer: all };
        });
      }
      function rubricItems(text) {
        return [
          __alloT('stem.skatelab.rubric_claim', 'My claim answers the question in one clear sentence.'),
          __alloT('stem.skatelab.rubric_evidence', 'My evidence uses numbers, with units, from at least two logged runs.'),
          __alloT('stem.skatelab.rubric_fair', 'The runs I compare changed only one variable.'),
          fillTemplate(__alloT('stem.skatelab.rubric_idea', 'My reasoning uses the science idea: {idea}'), { idea: text.idea }),
          __alloT('stem.skatelab.rubric_pattern', 'I said what the graph shows (the pattern, the slope or r²).')
        ];
      }
      function cerCheckText(id) {
        switch (id) {
          case 'claim': return __alloT('stem.skatelab.cer_check_claim', 'Claim: write a full sentence (at least 6 words) that answers the question.');
          case 'numbers': return __alloT('stem.skatelab.cer_check_numbers', 'Evidence: include at least two numbers from your runs.');
          case 'units': return __alloT('stem.skatelab.cer_check_units', 'Evidence: give units (J, m, m/s, N, g, kg or °).');
          case 'idea': return __alloT('stem.skatelab.cer_check_idea', 'Reasoning: connect your evidence to the science idea or equation.');
          default: return __alloT('stem.skatelab.cer_check_blanks', 'Fill in every ___ blank and all three boxes.');
        }
      }
      function runCerCheck() {
        if (!activeInvestigation) return;
        var results = checkCer(activeCer, activeInvestigationText.keywords,
          investigationRunNumbers(activeInvestigation, investigationEntries(activeInvestigation.id)));
        var count = finite(activeCer.checkCount, 0) + 1;
        updateCer(activeInvestigation.id, { checkCount: count });
        var allOk = results.every(function(item) { return item.ok; });
        var plannedDone = investigationDone(activeInvestigation.id) >= activeInvestigation.steps.length;
        var ticked = rubricItems(activeInvestigationText).every(function(item, index) { return !!activeCer.checks[index]; });
        var lines = results.filter(function(item) { return !item.ok; }).map(function(item) { return cerCheckText(item.id); });
        if (allOk && !plannedDone) lines.push(__alloT('stem.skatelab.cer_check_runs', 'Log every planned run so your evidence covers the whole plan.'));
        if (allOk && plannedDone && !ticked) lines.push(__alloT('stem.skatelab.cer_check_rubric', 'Tick each rubric line you are sure you have met.'));
        var complete = allOk && plannedDone && ticked;
        if (complete) {
          lines.push(__alloT('stem.skatelab.cer_check_done', 'Strong work: your answer has every part. Compare it with a classmate’s or show your teacher.'));
          awardOnce('skatelab_inv_' + activeInvestigation.id, 15,
            __alloT('stem.skatelab.xp_investigation', 'Skate Lab: completed a guided investigation with claim, evidence and reasoning'));
        }
        setCerFeedback({ id: activeInvestigation.id, lines: lines, complete: complete });
        announce(complete
          ? __alloT('stem.skatelab.cer_check_done_short', 'Self-check complete: every part is there.')
          : fillTemplate(__alloT('stem.skatelab.cer_check_some', 'Self-check: {n} thing(s) to improve.'), { n: lines.length }));
      }
      function awardOnce(id, points, reason) {
        if (_hasProfileXp(d, id)) return false;
        xpAwardedRef.current[_activeProfileKey + '::' + id] = true;
        if (typeof _awardXPRef.current === 'function') {
          try { _awardXPRef.current(id, points, reason); } catch (err) {}
        }
        upd(function(current) {
          var credits = (current.xpCredits || []).slice();
          if (_activeProfileKey === 'default' && credits.indexOf(id) === -1) credits.push(id);
          return { xpCredits: credits, xpCreditsByProfile: _markProfileXpInMap(current.xpCreditsByProfile, [id]) };
        });
        return true;
      }
      function investigationEntries(id) {
        return logEntries.filter(function(entry) { return entry.inv === id; });
      }
      function investigationDone(id) {
        var seen = Object.create(null);
        investigationEntries(id).forEach(function(entry) { if (Number.isFinite(entry.step)) seen[entry.step] = true; });
        return Object.keys(seen).length;
      }
      function askHint() {
        if (!activeInvestigation || !activeInvestigationText) return;
        var curCtx = _ctxRef.current || ctx;
        if (!_skHintUsable(curCtx)) return;
        var invId = activeInvestigation.id;
        if (_hasLivePersistedCrisis(true)) {
          setHintText({ id: invId, text: tr('stem.skatelab.w34_hint_paused_safety', 'Hints are paused while support resources are displayed above.') });
          return;
        }
        var claimRaw = String((activeCer && activeCer.claim) || '');
        var evRaw = String((activeCer && activeCer.evidence) || '');
        var rsnRaw = String((activeCer && activeCer.reasoning) || '');
        var cerSafety = _skScreenCrisisDetail([claimRaw, evRaw, rsnRaw].join(' '), null, 'stem_skatelab_cer_hint');
        if (cerSafety && cerSafety.crisis) {
          setHintText({ id: invId, text: tr('stem.skatelab.w34_hint_paused_safety', 'Hints are paused while support resources are displayed above.') });
          return;
        }
        var hintFn = _safeOwnGet(curCtx, 'getHint', null);
        if (typeof hintFn !== 'function') return;
        var fencedClaim = claimRaw.trim() ? _skFenceStudentText(claimRaw) : '';
        var invQuestion = activeInvestigationText.question;
        var invIdea = activeInvestigationText.idea;
        var checkCount = finite(activeCer && activeCer.checkCount, 0);
        var reqId = ++hintReqSeqRef.current;
        var delivered = false;
        var deliver = function(rawText) {
          if (delivered || !_mountedRef.current || hintReqSeqRef.current !== reqId) return;
          delivered = true;
          var out = rawText == null ? '' : String(rawText);
          if (out) setHintText({ id: invId, text: out });
        };
        Promise.resolve().then(function() {
          if (!_mountedRef.current || hintReqSeqRef.current !== reqId) return null;
          return hintFn('skatelab', invQuestion, fencedClaim, invIdea, checkCount, deliver);
        }).then(function(maybeVal) {
          if (typeof maybeVal === 'string' && maybeVal) deliver(maybeVal);
        }, function() {});
      }
      var investigationsPanel = h('details', { className: 'sk-panel sk-details sk-inv', 'data-skatelab-investigations': 'true', open: activeInvestigation ? true : undefined },
        h('summary', null, __alloT('stem.skatelab.inv_summary', 'Guided investigations (NGSS)')),
        h('p', { className: 'sk-help' }, __alloT('stem.skatelab.inv_intro', 'Pick an investigation. Set up each planned run, run it, then write a claim, evidence and reasoning from your data.')),
        h('div', { className: 'sk-inv-list', role: 'group', 'aria-label': __alloT('stem.skatelab.inv_list_label', 'Investigations') },
          INVESTIGATIONS.map(function(investigation) {
            var text = investigationText(investigation.id);
            var done = investigationDone(investigation.id);
            var pressed = activeInvestigation && activeInvestigation.id === investigation.id;
            return h('button', {
              key: investigation.id,
              type: 'button',
              className: 'sk-inv-pick',
              'aria-pressed': pressed ? 'true' : 'false',
              disabled: running,
              onClick: function() { upd({ activeInvestigation: pressed ? null : investigation.id }); setCerFeedback(null); }
            },
              h('span', { className: 'sk-inv-ngss' }, ngssLabel(investigation)),
              h('span', { className: 'sk-inv-name' }, text.title),
              h('span', { className: 'sk-inv-progress' }, fillTemplate(__alloT('stem.skatelab.inv_progress', '{done}/{total} runs'), { done: done, total: investigation.steps.length })));
          })
        ),
        activeInvestigation && (function() {
          var text = activeInvestigationText;
          var id = activeInvestigation.id;
          var entries = investigationEntries(id);
          var done = investigationDone(id);
          var rubric = rubricItems(text);
          var feedback = cerFeedback && cerFeedback.id === id ? cerFeedback : null;
          var hint = hintText && hintText.id === id ? hintText.text : '';
          function cerBox(field, label, frame) {
            var boxId = 'sk-cer-' + id + '-' + field;
            return h('div', { key: field, className: 'sk-cer-box' },
              h('label', { htmlFor: boxId }, label),
              h('p', { id: boxId + '-frame', className: 'sk-frame' },
                h('span', null, __alloT('stem.skatelab.cer_frame', 'Sentence frame:') + ' '), frame),
              h('textarea', {
                id: boxId,
                rows: 3,
                value: activeCer[field] || '',
                'aria-describedby': boxId + '-frame',
                onChange: function(event) {
                  var patch = {};
                  patch[field] = String(event.target.value).slice(0, 2000);
                  updateCer(id, patch);
                }
              }),
              !activeCer[field] && h('button', {
                type: 'button',
                className: 'sk-link-button',
                onClick: function() {
                  var patch = {};
                  patch[field] = frame;
                  updateCer(id, patch);
                  focusSoon(boxId);
                }
              }, fillTemplate(__alloT('stem.skatelab.cer_use_frame', 'Start my {part} with the frame'), { part: label.toLowerCase() }))
            );
          }
          return h('div', { className: 'sk-inv-body', 'aria-labelledby': 'sk-inv-title', role: 'region' },
            h('h4', { id: 'sk-inv-title' }, text.title, ' ', h('span', { className: 'sk-inv-ngss' }, ngssLabel(activeInvestigation))),
            h('p', { className: 'sk-inv-question' }, h('strong', null, __alloT('stem.skatelab.inv_question_label', 'Question:') + ' '), text.question),
            h('dl', { className: 'sk-inv-vars' },
              h('dt', null, __alloT('stem.skatelab.inv_iv', 'Change (independent variable)')), h('dd', null, text.iv),
              h('dt', null, __alloT('stem.skatelab.inv_dv', 'Measure (dependent variable)')), h('dd', null, text.dv),
              h('dt', null, __alloT('stem.skatelab.inv_controlled', 'Keep the same (controlled)')), h('dd', null, text.controlled)
            ),
            h('p', { className: 'sk-help' }, text.note),
            h('h5', null, fillTemplate(__alloT('stem.skatelab.inv_plan', 'Run plan: {done} of {total} logged'), { done: done, total: activeInvestigation.steps.length })),
            h('ol', { className: 'sk-inv-plan' },
              activeInvestigation.steps.map(function(step, index) {
                var logged = entries.some(function(entry) { return entry.step === index; });
                var isCurrent = currentPlanStep === index;
                var label = planStepLabel(step);
                var stepBlockedBy = teacherView ? [] : planStepLockConflicts(step, teacherLocks);
                return h('li', { key: index, className: logged ? 'is-logged' : undefined },
                  h('span', { className: 'sk-inv-step' }, label),
                  h('span', { className: logged ? 'sk-result-good' : 'sk-help' }, logged
                    ? __alloT('stem.skatelab.inv_step_logged', '✓ logged')
                    : (stepBlockedBy.length
                      ? missionLockText(stepBlockedBy)
                      : (isCurrent ? __alloT('stem.skatelab.inv_step_ready', 'set up: press Run') : __alloT('stem.skatelab.inv_step_todo', 'not run yet')))),
                  h('button', {
                    type: 'button',
                    className: 'sk-secondary sk-small',
                    disabled: running || stepBlockedBy.length > 0,
                    'aria-label': fillTemplate(__alloT('stem.skatelab.inv_setup_label', 'Set up run {n}: {label}'), { n: index + 1, label: label }),
                    onClick: function() { applySetupPatch(step.patch, activeInvestigation.speed ? { playbackSpeed: activeInvestigation.speed } : null); }
                  }, __alloT('stem.skatelab.inv_setup', 'Set up'))
                );
              })
            ),
            entries.length > 0
              ? scatterPlot('inv-scatter', entries, activeInvestigation.x, activeInvestigation.y, activeInvestigation.group || 'none')
              : h('p', { className: 'sk-help' }, __alloT('stem.skatelab.inv_no_data', 'Your planned runs will appear here as a graph once they are logged.')),
            entries.length > 0 && h('div', { className: 'sk-inv-axes' },
              h('button', {
                type: 'button',
                className: 'sk-secondary sk-small',
                onClick: function() { setLogView({ x: activeInvestigation.x, y: activeInvestigation.y, group: activeInvestigation.group || 'none' }); }
              }, __alloT('stem.skatelab.inv_plot_log', 'Use these axes in the experiment log')),
              (activeInvestigation.altX || activeInvestigation.altY) && h('button', {
                type: 'button',
                className: 'sk-secondary sk-small',
                onClick: function() {
                  setLogView({ x: activeInvestigation.altX || activeInvestigation.x, y: activeInvestigation.altY || activeInvestigation.y, group: 'none' });
                }
              }, fillTemplate(__alloT('stem.skatelab.inv_plot_alt', 'Also try: {y} against {x}'), {
                y: logColumnLabel(activeInvestigation.altY || activeInvestigation.y),
                x: logColumnLabel(activeInvestigation.altX || activeInvestigation.x)
              }))
            ),
            h('h5', null, __alloT('stem.skatelab.cer_title', 'Claim, evidence, reasoning')),
            cerBox('claim', __alloT('stem.skatelab.cer_claim', 'Claim'), text.claim),
            cerBox('evidence', __alloT('stem.skatelab.cer_evidence', 'Evidence'), text.evidence),
            cerBox('reasoning', __alloT('stem.skatelab.cer_reasoning', 'Reasoning'), text.reasoning),
            h('fieldset', { className: 'sk-rubric' },
              h('legend', null, __alloT('stem.skatelab.rubric_title', 'Self-check rubric')),
              rubric.map(function(item, index) {
                var boxId = 'sk-rubric-' + id + '-' + index;
                return h('label', { key: index, className: 'sk-check', htmlFor: boxId },
                  h('input', {
                    id: boxId,
                    type: 'checkbox',
                    checked: !!activeCer.checks[index],
                    onChange: function(event) {
                      var checks = rubric.map(function(unused, at) { return at === index ? event.target.checked : !!activeCer.checks[at]; });
                      updateCer(id, { checks: checks });
                    }
                  }),
                  h('span', null, item));
              })
            ),
            h('div', { className: 'sk-log-actions' },
              h('button', { type: 'button', className: 'sk-secondary', onClick: runCerCheck }, __alloT('stem.skatelab.cer_check', 'Check my writing')),
              _skHintUsable(ctx) && h('button', {
                type: 'button',
                className: 'sk-secondary',
                onClick: askHint
              }, __alloT('stem.skatelab.cer_hint', 'Ask for a hint (optional)'))
            ),
            feedback && h('ul', { className: 'sk-cer-feedback' + (feedback.complete ? ' is-complete' : '') },
              feedback.lines.map(function(line, index) { return h('li', { key: index }, line); })),
            hint && h('p', { className: 'sk-help sk-hint' }, hint)
          );
        })()
      );

      // ---------- Stage C: run requests, shortcuts, step-through ----------
      function requestRun() {
        if (running) return;
        if (estimateBlocked) {
          setRunAttemptSignature(currentSimulationSignature);
          return;
        }
        animateModel(sim, true, predictionLocked);
        bringRideIntoView();
      }
      // The ride plays where the learner can see it: if the canvas is not
      // fully on screen, scroll it in (instantly under reduced motion). Focus
      // stays on the run button.
      function bringRideIntoView() {
        var canvas = canvasRef.current;
        if (!canvas || typeof canvas.scrollIntoView !== 'function' || typeof window === 'undefined') return;
        var rect = canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : null;
        var viewHeight = window.innerHeight || (document.documentElement && document.documentElement.clientHeight) || 0;
        if (!rect || !(viewHeight > 0) || !(rect.height > 0)) return;
        if (rect.top >= 0 && rect.bottom <= viewHeight) return;
        try {
          // Stacked: at the top, so the verdict docked under the ride shows with it.
          canvas.scrollIntoView({ block: stageStacked || rect.height > viewHeight ? 'start' : 'center', behavior: motionReduced() ? 'auto' : 'smooth' });
        } catch (err) {
          try { canvas.scrollIntoView(); } catch (ignore) {}
        }
      }
      function focusPrediction() {
        if (typeof document === 'undefined') return;
        var target = document.querySelector('.skatelab-shell [data-skatelab-predict] input:checked') ||
          document.querySelector('.skatelab-shell [data-skatelab-predict] input') ||
          document.getElementById('sk-estimate');
        if (target && typeof target.focus === 'function') target.focus();
      }
      function isTypingTarget(target) {
        if (!target || !target.tagName) return false;
        var tag = String(target.tagName).toLowerCase();
        if (tag === 'input' || tag === 'textarea' || tag === 'select' || target.isContentEditable) return true;
        var role = target.getAttribute ? target.getAttribute('role') : null;
        return ['slider', 'tab', 'radio', 'textbox', 'combobox', 'spinbutton', 'listbox', 'menuitem'].indexOf(role) !== -1;
      }
      // Space play/pause (or run), R replay, ← → scrub, P predict. Keys typed
      // into a field, or meant for a focused widget, are left alone.
      function handleShortcut(event) {
        if (!event || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
        var target = event.target;
        if (isTypingTarget(target)) return;
        var key = event.key;
        var onActivator = !!(target && target.tagName && /^(button|summary|a)$/i.test(target.tagName));
        if (key === ' ' || key === 'Spacebar') {
          // The run button keeps focus through a ride; its Space pauses there.
          var onRunningLaunch = running && !!(target && target.getAttribute && target.getAttribute('data-skatelab-launch') === 'true');
          if (onActivator && !onRunningLaunch) return;
          event.preventDefault();
          if (running) togglePlayback();
          else requestRun();
          return;
        }
        var lower = String(key || '').toLowerCase();
        if (lower === 'r' && !event.shiftKey) {
          if (running || predictionLocked || !(lastSimModel && lastSimModel.mode === mode)) return;
          event.preventDefault();
          animateModel(lastSimModel, false);
          return;
        }
        if (lower === 'p' && !event.shiftKey) {
          event.preventDefault();
          focusPrediction();
          return;
        }
        if (key === 'ArrowLeft' || key === 'ArrowRight') {
          if (running || predictionLocked) return;
          event.preventDefault();
          var stepSize = event.shiftKey ? 0.1 : 0.01;
          inspectPlayhead(clamp(Math.round((displayPlayhead + (key === 'ArrowRight' ? stepSize : -stepSize)) * 1000) / 1000, 0, 1), true);
        }
      }
      keyHandlerRef.current = handleShortcut;

      // Step-through: one phase at a time with a full description, for
      // reduced motion (shown automatically) or on request.
      var stepModeOn = !predictionLocked && (d.stepMode === true || motionReducedNow);
      function phaseStepDescription(index) {
        var event = phaseEvents[index];
        if (!event) return '';
        var sample = sampleModel(sim, clamp(event.progress, 0, 1));
        return fillTemplate(__alloT('stem.skatelab.step_position', 'Step {n} of {total}.'), { n: index + 1, total: phaseEvents.length }) + ' ' +
          narrationText(sim, sample) + ' ' + phaseLearningText(sim, sample);
      }
      function stepPhase(direction) {
        if (running || predictionLocked || !phaseEvents.length) return;
        var index = clamp(activePhaseEventIndex + direction, 0, phaseEvents.length - 1);
        inspectPlayhead(clamp(phaseEvents[index].progress, 0, 1), true);
        var description = phaseStepDescription(index);
        announce(description);
        if (d.narrate) speak(description, true, true);
      }
      var stepPanel = stepModeOn && h('div', { className: 'sk-step-panel', role: 'group', 'aria-label': __alloT('stem.skatelab.step_group', 'Step through the run') },
        h('div', { className: 'sk-step-buttons' },
          h('button', {
            type: 'button',
            className: 'sk-secondary sk-small',
            disabled: running || activePhaseEventIndex <= 0,
            onClick: function() { stepPhase(-1); }
          }, __alloT('stem.skatelab.step_previous', '← Previous phase')),
          h('button', {
            type: 'button',
            className: 'sk-secondary sk-small',
            disabled: running || activePhaseEventIndex >= phaseEvents.length - 1,
            onClick: function() { stepPhase(1); }
          }, __alloT('stem.skatelab.step_next', 'Next phase →'))
        ),
        h('p', { className: 'sk-step-text' }, phaseStepDescription(activePhaseEventIndex))
      );

      // ---------- Stage C P5-1 listening controls ----------
      function playRunSound() {
        if (running || predictionLocked) return;
        if (sonifyPlaying) {
          stopSonify();
          announce(__alloT('stem.skatelab.sound_stopped', 'Sound stopped.'));
          return;
        }
        // Long rocking runs are sped up so the sound lasts at most 20 seconds.
        var listenSpeed = Math.max(playbackSpeed, finite(sim.motionDuration, 0) / 20);
        if (startSonify(sim, 0, listenSpeed)) {
          announce(sim.mode === 'flat'
            ? __alloT('stem.skatelab.sound_playing_flat', 'Playing the run as sound: higher pitch means faster, left to right follows the rider, and a click marks the stop.')
            : __alloT('stem.skatelab.sound_playing', 'Playing the run as sound: higher pitch means higher up, left and right follow the rider, and a click marks each landing.'));
        }
      }
      function readResultAloud() {
        var text = result ? resultText(result) : '';
        if (!text) return;
        if (!speak(text, true)) {
          announce(globalMuted()
            ? __alloT('stem.skatelab.speech_muted', 'Speech is muted in the app.')
            : __alloT('stem.skatelab.speech_unavailable', 'Speech is not available in this browser.'));
        }
      }
      var shortcutItems = [
        { keys: __alloT('stem.skatelab.key_space', 'Space'), text: __alloT('stem.skatelab.key_space_text', 'Run, or pause and resume the playback') },
        { keys: 'R', text: __alloT('stem.skatelab.key_r_text', 'Replay the last run') },
        { keys: '← →', text: __alloT('stem.skatelab.key_arrows_text', 'Move the time cursor (hold Shift for bigger steps)') },
        { keys: 'P', text: __alloT('stem.skatelab.key_p_text', 'Go to the prediction') }
      ];
      var narrateHeaderOffText = __alloT('stem.skatelab.narrate_header_off', 'Narration is turned off in the STEAM Lab header, so the phases are not spoken. Use the header narration button to turn it back on.');
      var narrateHeaderOff = d.narrate === true && headerNarrationOff();
      var accessPanel = h('div', { className: 'sk-access', 'data-skatelab-access': 'true' },
        h('div', { className: 'sk-access-row' },
          h('label', { className: 'sk-check', htmlFor: 'sk-narrate' },
            h('input', {
              id: 'sk-narrate',
              type: 'checkbox',
              checked: d.narrate === true,
              'aria-describedby': narrateHeaderOff ? 'sk-narrate-header-off' : undefined,
              onChange: function(event) {
                var on = event.target.checked;
                if (!on) stopNarration();
                else if (headerNarrationOff()) announce(narrateHeaderOffText);
                upd({ narrate: on });
              }
            }),
            h('span', null, __alloT('stem.skatelab.narrate_toggle', 'Speak each phase aloud'))),
          h('label', { className: 'sk-check', htmlFor: 'sk-sonify' },
            h('input', {
              id: 'sk-sonify',
              type: 'checkbox',
              checked: d.sonify === true,
              onChange: function(event) {
                if (!event.target.checked) stopSonify();
                upd({ sonify: event.target.checked });
              }
            }),
            h('span', null, __alloT('stem.skatelab.sonify_toggle', 'Play sound during the run'))),
          h('label', { className: 'sk-check', htmlFor: 'sk-step-mode' },
            h('input', {
              id: 'sk-step-mode',
              type: 'checkbox',
              checked: d.stepMode === true || motionReducedNow,
              disabled: motionReducedNow,
              'aria-describedby': motionReducedNow ? 'sk-step-reduced-note' : undefined,
              onChange: function(event) { upd({ stepMode: event.target.checked }); }
            }),
            h('span', null, __alloT('stem.skatelab.step_toggle', 'Step through phases'))),
          motionReducedNow && h('span', { id: 'sk-step-reduced-note', className: 'sk-sr-only' },
            __alloT('stem.skatelab.step_reduced_note', 'Step-through is on because reduced motion is set.'))
        ),
        narrateHeaderOff && h('p', { id: 'sk-narrate-header-off', className: 'sk-help' }, narrateHeaderOffText),
        !predictionLocked && h('div', { className: 'sk-access-row' },
          h('button', {
            type: 'button',
            className: 'sk-secondary sk-small',
            'aria-pressed': sonifyPlaying ? 'true' : 'false',
            disabled: running,
            onClick: playRunSound
          }, sonifyPlaying
            ? __alloT('stem.skatelab.sound_stop', 'Stop the sound')
            : __alloT('stem.skatelab.sound_play', 'Hear this run as sound')),
          result && h('button', {
            type: 'button',
            className: 'sk-secondary sk-small',
            onClick: readResultAloud
          }, __alloT('stem.skatelab.read_result', 'Read the result aloud'))
        ),
        stepPanel,
        h('details', { className: 'sk-shortcuts' },
          h('summary', null, __alloT('stem.skatelab.shortcuts_title', 'Keyboard shortcuts')),
          h('p', { className: 'sk-help' }, __alloT('stem.skatelab.shortcuts_note', 'They work while focus is anywhere in Skate Lab, except when you are typing in a box or using a slider.')),
          h('dl', { className: 'sk-shortcut-list' },
            shortcutItems.map(function(item) {
              return [
                h('dt', { key: item.keys + '-k' }, h('kbd', null, item.keys)),
                h('dd', { key: item.keys + '-t' }, item.text)
              ];
            })
          )
        )
      );

      // ---------- Stage C P4-1 mission board ----------
      var activeMission = getMission(d.activeMission);
      var missionsDone = MISSIONS.filter(function(mission) { return d.missions[mission.id] && d.missions[mission.id].done; }).length;
      var currentSetupHash = signatureHash(currentSimulationSignature);
      var setupLogged = d.experiments.some(function(entry) { return entry.sig === currentSetupHash; });
      var moonSetupSeen = mode === 'halfpipe' && Math.abs(finite(d.gravity, G) - 1.62) < 1e-6 && d.moonSeen.indexOf(currentSetupHash) !== -1;
      var guessText = d.missionGuess && d.missionGuess.signature === currentSimulationSignature && d.missionGuess.value != null
        ? String(d.missionGuess.value)
        : '';
      // Stage D: missions the teacher's locks rule out (learners only).
      function lockNames(keys) { return keys.map(function(key) { return lockLabel(key); }).join(', '); }
      function missionBlockedBy(id) { return teacherView ? [] : missionLockConflicts(id, teacherLocks); }
      function missionLockText(keys) {
        return fillTemplate(__alloT('stem.skatelab.mission_locked', 'Not possible with the settings your teacher locked ({names}).'), { names: lockNames(keys) });
      }
      function startMission(id) {
        var mission = getMission(id);
        if (running || !mission) return;
        var blockedBy = missionBlockedBy(id);
        if (blockedBy.length) {
          announce(missionLockText(blockedBy));
          return;
        }
        applySetupPatch(mission.setup, { activeMission: id });
        announce(fillTemplate(__alloT('stem.skatelab.mission_started', 'Mission set up: {title}. {goal}'), {
          title: missionText(id).title,
          goal: missionText(id).goal
        }));
      }
      function missionStatusText(mission) {
        var record = d.missions[mission.id] || {};
        if (record.done) return __alloT('stem.skatelab.mission_status_done', '✓ Complete');
        if (!record.tries) return __alloT('stem.skatelab.mission_status_new', 'Not tried yet');
        return fillTemplate(__alloT('stem.skatelab.mission_status_tries', 'Runs tried: {n}.'), { n: record.tries }) + ' ' +
          missionResultText({ id: mission.id, reason: record.reason, value: record.last, guessErrorPct: record.err });
      }
      function guessInput(idSuffix) {
        var inputId = 'sk-mission-guess' + (idSuffix || '');
        return h('div', { className: 'sk-mission-guess' },
          h('label', { htmlFor: inputId }, __alloT('stem.skatelab.mission_guess_label', 'Your hang-time prediction (s)')),
          h('input', {
            id: inputId,
            type: 'number',
            min: 0,
            step: 0.01,
            value: guessText,
            disabled: running,
            'aria-describedby': inputId + '-help',
            onChange: function(event) {
              upd({ missionGuess: { value: String(event.target.value).slice(0, 12), signature: currentSimulationSignature } });
            }
          }),
          h('p', { id: inputId + '-help', className: 'sk-help' }, !d.estimateChallenge
            ? __alloT('stem.skatelab.mission_guess_open', 'Turn on “Predict before each run” so the hang time stays hidden. A guess typed while the answer is showing does not count.')
            : moonSetupSeen || setupLogged
            ? __alloT('stem.skatelab.mission_guess_seen', 'This Moon setup has already been run, so a prediction for it will not count. Change any setting to make a new setup.')
            : __alloT('stem.skatelab.mission_guess_help', 'Type it before you run. It counts only for this setup, and only before its first Moon run.'))
        );
      }
      var activeMissionBanner = activeMission && h('div', { className: 'sk-mission-banner', 'data-skatelab-active-mission': activeMission.id },
        h('p', null,
          h('strong', null, fillTemplate(__alloT('stem.skatelab.mission_banner', 'Mission: {title}.'), { title: missionText(activeMission.id).title }) + ' '),
          missionText(activeMission.id).goal),
        activeMission.guess && mode === 'halfpipe' && guessInput('-banner'),
        h('p', { className: 'sk-help' }, missionStatusText(activeMission))
      );
      var missionBoard = h('details', {
        className: 'sk-panel sk-details sk-missions',
        'data-skatelab-missions': 'true',
        open: activeMission ? true : undefined
      },
        h('summary', null, fillTemplate(__alloT('stem.skatelab.missions_summary', 'Missions ({done} of {total} complete)'), { done: missionsDone, total: MISSIONS.length })),
        h('p', { className: 'sk-help' }, __alloT('stem.skatelab.missions_intro', 'Each mission is checked by the physics model after a real run. “Set up the attempt” opens the right scene; finding the settings that work is up to you.')),
        h('div', { className: 'sk-mission-meter', 'aria-hidden': 'true' },
          h('span', { style: { width: rounded(missionsDone / MISSIONS.length * 100, 1) + '%' } })),
        h('ul', { className: 'sk-mission-list' },
          MISSIONS.map(function(mission) {
            var text = missionText(mission.id);
            var record = d.missions[mission.id] || {};
            var shown = finite(missionHints[mission.id], 0);
            var isActive = activeMission && activeMission.id === mission.id;
            var blockedBy = missionBlockedBy(mission.id);
            return h('li', {
              key: mission.id,
              className: 'sk-mission' + (record.done ? ' is-done' : '') + (isActive ? ' is-active' : ''),
              'data-skatelab-mission': mission.id
            },
              h('h4', { className: 'sk-mission-title' }, text.title,
                h('span', { className: 'sk-mission-xp' }, fillTemplate(__alloT('stem.skatelab.mission_xp', '{xp} XP'), { xp: mission.xp }))),
              h('p', { className: 'sk-mission-goal' }, text.goal),
              h('p', { className: record.done ? 'sk-result-good sk-mission-status' : 'sk-help sk-mission-status' }, missionStatusText(mission)),
              blockedBy.length > 0 && h('p', { className: 'sk-help sk-locked-note' }, missionLockText(blockedBy)),
              shown > 0 && h('ol', { className: 'sk-mission-hints' },
                text.hints.slice(0, shown).map(function(hint, index) { return h('li', { key: index }, hint); })),
              h('div', { className: 'sk-log-actions' },
                h('button', {
                  type: 'button',
                  className: 'sk-secondary sk-small',
                  disabled: running || blockedBy.length > 0,
                  'aria-label': fillTemplate(__alloT('stem.skatelab.mission_setup_label', 'Set up the attempt: {title}'), { title: text.title }),
                  onClick: function() { startMission(mission.id); }
                }, __alloT('stem.skatelab.mission_setup', 'Set up the attempt')),
                shown < text.hints.length && h('button', {
                  type: 'button',
                  className: 'sk-secondary sk-small',
                  'aria-label': fillTemplate(__alloT('stem.skatelab.mission_hint_label', 'Show hint {n} of {total} for {title}'), { n: shown + 1, total: text.hints.length, title: text.title }),
                  onClick: function() {
                    var next = _safePlainCopy(missionHints);
                    if (_isSafeKey(mission.id)) next[mission.id] = shown + 1;
                    setMissionHints(next);
                  }
                }, fillTemplate(__alloT('stem.skatelab.mission_hint', 'Hint {n} of {total}'), { n: shown + 1, total: text.hints.length })),
                isActive && h('button', {
                  type: 'button',
                  className: 'sk-link-button',
                  onClick: function() { upd({ activeMission: null }); }
                }, __alloT('stem.skatelab.mission_stop', 'Stop following this mission'))
              ),
              isActive && mission.guess && mode === 'halfpipe' && guessInput('')
            );
          })
        )
      );

      // ---------- Stage C P4-2 explanation level, plain summary, vocabulary ----------
      function levelName(level) {
        if (level === 'simple') return __alloT('stem.skatelab.level_simple', 'Simple (grades 6-8)');
        if (level === 'extended') return __alloT('stem.skatelab.level_extended', 'Extended (grades 11-12 / AP)');
        return __alloT('stem.skatelab.level_standard', 'Standard (grades 9-10)');
      }
      var vocabItems = vocabularyList(scaffoldLevel);
      function vocabKeyDown(event, id) {
        if (event.key === 'Escape' && openVocab === id) {
          event.preventDefault();
          setOpenVocab(null);
        }
      }
      var openVocabItem = null;
      vocabItems.forEach(function(item) { if (item.id === openVocab) openVocabItem = item; });
      var supportPanel = h('section', { className: 'sk-panel sk-support', 'aria-labelledby': 'sk-support-title', 'data-skatelab-support': scaffoldLevel },
        h('h3', { id: 'sk-support-title' }, __alloT('stem.skatelab.support_title', 'Explanations and key words')),
        h('div', { className: 'sk-level' },
          h('label', { htmlFor: 'sk-level' }, __alloT('stem.skatelab.level_label', 'Explanation level')),
          h('select', {
            id: 'sk-level',
            value: SCAFFOLD_LEVELS.indexOf(d.scaffoldLevel) !== -1 ? d.scaffoldLevel : 'auto',
            onChange: function(event) { upd({ scaffoldLevel: event.target.value }); }
          },
            h('option', { value: 'auto' }, fillTemplate(__alloT('stem.skatelab.level_auto', 'Match my grade: {level}'), { level: levelName(autoScaffoldLevel) })),
            SCAFFOLD_LEVELS.map(function(level) { return h('option', { key: level, value: level }, levelName(level)); })
          )
        ),
        scaffoldLevel === 'simple' && h('div', { className: 'sk-plain', 'data-skatelab-plain': 'true' },
          h('h4', null, __alloT('stem.skatelab.plain_title', 'What happened, in plain words')),
          h('p', null, predictionLocked
            ? __alloT('stem.skatelab.plain_locked', 'Make your prediction and run the model. Then this box explains what happened.')
            : plainSummary(sim))),
        h('div', { className: 'sk-vocab', role: 'group', 'aria-label': __alloT('stem.skatelab.vocab_label', 'Key words: choose one to see what it means') },
          vocabItems.map(function(item) {
            var expanded = openVocab === item.id;
            return h('button', {
              key: item.id,
              type: 'button',
              id: 'sk-vocab-' + item.id,
              className: 'sk-vocab-term',
              'aria-expanded': expanded ? 'true' : 'false',
              'aria-controls': 'sk-vocab-def',
              onKeyDown: function(event) { vocabKeyDown(event, item.id); },
              onClick: function() { setOpenVocab(expanded ? null : item.id); }
            }, item.term);
          })
        ),
        h('div', {
          id: 'sk-vocab-def',
          className: 'sk-vocab-def',
          role: 'region',
          'aria-label': openVocabItem ? openVocabItem.term : __alloT('stem.skatelab.vocab_def_label', 'Meaning of the chosen key word'),
          hidden: openVocabItem ? undefined : true
        }, openVocabItem && [
          h('p', { key: 'text' }, h('strong', null, openVocabItem.term + ': '), openVocabItem.text),
          h('button', {
            key: 'close',
            type: 'button',
            className: 'sk-link-button',
            onClick: function() {
              var id = openVocabItem.id;
              setOpenVocab(null);
              focusSoon('sk-vocab-' + id);
            }
          }, __alloT('stem.skatelab.vocab_close', 'Close'))
        ])
      );

      // P4-2 Extended level: vector components and calculus notes at the cursor.
      var extendedMaths = null;
      if (scaffoldLevel === 'extended' && !predictionLocked) {
        var extendedLines = [
          fillTemplate(__alloT('stem.skatelab.ext_velocity', 'Velocity components (v = dr/dt): vₓ = {vx} m/s, v_y = {vy} m/s, |v| = {speed} m/s at t = {time} s.'), {
            vx: formatNumber(currentSample.vx, 3), vy: formatNumber(currentSample.vy, 3), speed: formatNumber(currentSample.speedMps, 3), time: formatNumber(currentSample.time, 2)
          }),
          fbd.applies
            ? fillTemplate(__alloT('stem.skatelab.ext_accel', 'Acceleration from ΣF/m (a = dv/dt): aₓ = {ax} m/s², a_y = {ay} m/s², with m = {mass} kg.'), {
              ax: formatNumber(fbd.netX / Math.max(0.000001, fbd.massKg), 3), ay: formatNumber(fbd.netY / Math.max(0.000001, fbd.massKg), 3), mass: formatNumber(fbd.massKg, 0)
            })
            : __alloT('stem.skatelab.ext_accel_none', 'At this moment the model does not work out the contact force, so a = ΣF/m is not shown.')
        ];
        if (mode === 'halfpipe') {
          if (fbd.pathFrame && fbd.applies) {
            extendedLines.push(fillTemplate(__alloT('stem.skatelab.ext_path_frame', 'Path frame: a_t = {at} m/s² along the ramp and a_n = v²·κ = {an} m/s² toward the centre of the curve (κ = {kappa} 1/m).'), {
              at: formatNumber(fbd.maAlongN / Math.max(0.000001, fbd.massKg), 3),
              an: formatNumber(fbd.maTowardN / Math.max(0.000001, fbd.massKg), 3),
              kappa: formatNumber(currentSample.curvature, 3)
            }));
          }
          extendedLines.push(fillTemplate(__alloT('stem.skatelab.ext_work_halfpipe', 'Work–energy: heat so far Q = ∫μ·N ds = {heat} J and rider work W = Σ N·Δh = {work} J, so KE + PE = PE₀ + W − Q = {mech} J.'), {
            heat: Math.round(finite(currentSample.thermalJ, 0)),
            work: Math.round(finite(currentSample.riderWorkJ, 0)),
            mech: Math.round(finite(currentSample.keJ, 0) + finite(currentSample.peJ, 0))
          }));
          if (sim.hasAir) {
            extendedLines.push(fillTemplate(__alloT('stem.skatelab.ext_rotation', 'Rotation: in the air τ = dL/dt = 0, so L = I·ω = {L} kg·m²/s stays fixed; with I = {I} kg·m², ω = L/I = {omega}°/s.'), {
              L: formatNumber(sim.angularMomentum, 2), I: formatNumber(sim.effectiveInertia, 2), omega: formatNumber(sim.airSpinRate, 0)
            }));
          }
        } else if (mode === 'flat') {
          extendedLines.push(fillTemplate(__alloT('stem.skatelab.ext_flat', 'Integrating a(t): while pushing v(t) = {a}·t; while coasting v(t) = {top} − {decel}·(t − {push}), so the stopping distance d = ∫v dt = v²/(2μg) + ½·a·t² = {distance} m.'), {
            a: formatNumber(sim.pushAccel, 3), top: formatNumber(sim.topSpeed, 3), decel: formatNumber(sim.coastDecel, 4), push: formatNumber(sim.pushTimeS, 1), distance: formatNumber(sim.stopDistanceM, 3)
          }));
        } else {
          var launchRad = finite(sim.angleDeg, 0) * Math.PI / 180;
          extendedLines.push(fillTemplate(__alloT('stem.skatelab.ext_gap', 'Launch components: v₀ₓ = v₀·cos θ = {vx0} m/s, v₀_y = v₀·sin θ = {vy0} m/s. Without drag x(t) = v₀ₓ·t and y(t) = v₀_y·t − ½·g·t²; with drag m·dv/dt = m·g + F_air is integrated numerically.'), {
            vx0: formatNumber(sim.speedMps * Math.cos(launchRad), 3), vy0: formatNumber(sim.speedMps * Math.sin(launchRad), 3)
          }));
          if (sim.hasLandingContact) {
            extendedLines.push(fillTemplate(__alloT('stem.skatelab.ext_impulse', 'Landing impulse: J = ∫(N − m·g) dt = Δp_y = {impulse} N·s over {time} s; average contact force {avg} kN, peak {peak} kN.'), {
              impulse: Math.round(sim.landingNetImpulseNs), time: formatNumber(sim.landingStopTimeS, 3),
              avg: formatNumber(sim.landingAverageForceN / 1000, 2), peak: formatNumber(sim.landingPeakForceN / 1000, 2)
            }));
          }
        }
        extendedMaths = h('div', { className: 'sk-extended', 'data-skatelab-extended': 'true' },
          h('h4', null, __alloT('stem.skatelab.ext_title', 'Extended maths at the time cursor')),
          h('ul', null, extendedLines.map(function(line, index) { return h('li', { key: index }, line); })));
      }

      // ---------- Stage C P4-3 teacher controls and the class-style report ----------
      function updateTeacher(patch) {
        upd(function(current) {
          return { teacher: _safeMerge({ locks: {}, assign: null, hideAnswers: false }, current.teacher, patch) };
        });
      }
      function toggleLock(key, on) {
        if (!_isSafeKey(key)) return;
        var locks = _safePlainCopy(teacherLocks);
        if (on) locks[key] = d[key];
        else delete locks[key];
        updateTeacher({ locks: locks });
      }
      var assignment = teacherSettings.assign && typeof teacherSettings.assign === 'object' ? teacherSettings.assign : null;
      var assignedTitle = assignment
        ? (assignment.kind === 'mission'
          ? (getMission(assignment.id) ? missionText(assignment.id).title : '')
          : (getInvestigation(assignment.id) ? investigationText(assignment.id).title : ''))
        : '';
      var assignmentConflicts = !assignment ? [] : (assignment.kind === 'mission'
        ? missionLockConflicts(assignment.id, teacherLocks)
        : investigationLockConflicts(assignment.id, teacherLocks));
      function startAssignment() {
        if (!assignment || running) return;
        if (assignment.kind === 'mission') startMission(assignment.id);
        else if (getInvestigation(assignment.id)) {
          upd({ activeInvestigation: assignment.id });
          announce(fillTemplate(__alloT('stem.skatelab.assign_opened', 'Opened the investigation: {title}.'), { title: assignedTitle }));
        }
      }
      function reportMeta() {
        var date = '';
        try { date = new Date().toLocaleDateString(); } catch (err) {}
        var lang = 'en';
        try { lang = (document.documentElement && document.documentElement.lang) || 'en'; } catch (err) {}
        return { learner: ctx.studentNickname || '', date: date, lang: lang, hideVerdicts: hideAnswers };
      }
      function downloadText(text, name, type) {
        try {
          var blob = new Blob([text], { type: type });
          var url = URL.createObjectURL(blob);
          var link = document.createElement('a');
          link.href = url;
          link.download = name;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          setTimeout(function() { try { URL.revokeObjectURL(url); } catch (err) {} }, 1000);
          return true;
        } catch (err) {
          return false;
        }
      }
      function downloadReportCsv() {
        announce(downloadText(buildReportCsv(d, hideAnswers), 'skate-lab-report.csv', 'text/csv;charset=utf-8')
          ? __alloT('stem.skatelab.report_csv_done', 'Downloaded the report as skate-lab-report.csv.')
          : __alloT('stem.skatelab.csv_download_failed', 'Download is not available here. Use Copy CSV instead.'));
      }
      // Printing goes through a new window holding the report (window.print()
      // on the app page is ignored in Gemini Canvas).
      function openPrintableReport() {
        var html = buildReportHtml(d, reportMeta());
        var opened = null;
        try { opened = window.open('', '_blank'); } catch (err) { opened = null; }
        try { if (opened) opened.opener = null; } catch (_) {}
        if (opened && opened.document) {
          try {
            opened.document.open();
            opened.document.write(html);
            opened.document.close();
            if (window.StemLab && typeof window.StemLab.bindSafePrintControls === 'function') window.StemLab.bindSafePrintControls(opened);
            else { try { var _sb = opened.document.querySelector('[data-allo-print="1"]'); if (_sb) _sb.addEventListener('click', function () { try { opened.print(); } catch (_) {} }); } catch (_) {} }
            announce(__alloT('stem.skatelab.report_opened', 'The printable report opened in a new window. Use its Print button.'));
            return;
          } catch (err) {}
        }
        announce(downloadText(html, 'skate-lab-report.html', 'text/html;charset=utf-8')
          ? __alloT('stem.skatelab.report_html_saved', 'Pop-ups are blocked, so the printable report was saved as skate-lab-report.html.')
          : __alloT('stem.skatelab.report_failed', 'The report could not be opened or saved here.'));
      }
      var reportButtons = h('div', { className: 'sk-log-actions' },
        h('button', { type: 'button', className: 'sk-secondary', onClick: openPrintableReport }, __alloT('stem.skatelab.report_print_button', 'Printable report')),
        h('button', { type: 'button', className: 'sk-secondary', onClick: downloadReportCsv }, __alloT('stem.skatelab.report_csv_button', 'Report as CSV'))
      );
      var assignmentBanner = !teacherView && assignment && assignedTitle && h('div', { className: 'sk-assignment', 'data-skatelab-assignment': assignment.kind + ':' + assignment.id },
        h('p', null, h('strong', null, __alloT('stem.skatelab.assign_banner', 'Assigned by your teacher:') + ' '), assignedTitle),
        h('button', { type: 'button', className: 'sk-secondary sk-small', disabled: running, onClick: startAssignment },
          assignment.kind === 'mission'
            ? __alloT('stem.skatelab.assign_start_mission', 'Set up this mission')
            : __alloT('stem.skatelab.assign_start_inv', 'Open this investigation'))
      );
      var teacherPanel = teacherView && h('details', { className: 'sk-panel sk-details sk-teacher', 'data-skatelab-teacher': 'true', open: true },
        h('summary', null, __alloT('stem.skatelab.teacher_title', 'Teacher controls')),
        h('p', { className: 'sk-help' }, __alloT('stem.skatelab.teacher_intro', 'These settings are saved with this activity. Learners see the locked values and cannot change them; in teacher mode you can still change everything.')),
        h('fieldset', { className: 'sk-rubric sk-teacher-locks' },
          h('legend', null, __alloT('stem.skatelab.teacher_locks', 'Lock variables at their current values')),
          TEACHER_LOCK_KEYS.map(function(key) {
            var locked = Object.prototype.hasOwnProperty.call(teacherLocks, key);
            var boxId = 'sk-teacher-lock-' + key;
            return h('label', { key: key, className: 'sk-check', htmlFor: boxId },
              h('input', { id: boxId, type: 'checkbox', checked: locked, onChange: function(event) { toggleLock(key, event.target.checked); } }),
              h('span', null, fillTemplate(__alloT('stem.skatelab.teacher_lock_item', '{name}: {value}'), {
                name: lockLabel(key),
                value: lockValueText(key, locked ? teacherLocks[key] : d[key])
              })));
          })
        ),
        h('div', { className: 'sk-level' },
          h('label', { htmlFor: 'sk-teacher-assign' }, __alloT('stem.skatelab.teacher_assign', 'Assign')),
          h('select', {
            id: 'sk-teacher-assign',
            value: assignment ? assignment.kind + ':' + assignment.id : '',
            onChange: function(event) {
              var parts = String(event.target.value || '').split(':');
              updateTeacher({ assign: parts.length === 2 && parts[1] ? { kind: parts[0] === 'mission' ? 'mission' : 'investigation', id: parts[1] } : null });
            }
          },
            h('option', { value: '' }, __alloT('stem.skatelab.teacher_assign_none', 'Nothing assigned')),
            h('optgroup', { label: __alloT('stem.skatelab.teacher_assign_missions', 'Missions') },
              MISSIONS.map(function(mission) { return h('option', { key: mission.id, value: 'mission:' + mission.id }, missionText(mission.id).title); })),
            h('optgroup', { label: __alloT('stem.skatelab.teacher_assign_investigations', 'Guided investigations') },
              INVESTIGATIONS.map(function(investigation) {
                return h('option', { key: investigation.id, value: 'investigation:' + investigation.id }, investigationText(investigation.id).title);
              }))
          )
        ),
        assignmentConflicts.length > 0 && h('p', { className: 'sk-error', 'data-skatelab-assign-conflict': 'true' },
          fillTemplate(__alloT('stem.skatelab.teacher_assign_conflict', 'Learners cannot finish this assignment with the current locks. Unlock: {names}.'), {
            names: lockNames(assignmentConflicts)
          })),
        h('label', { className: 'sk-check', htmlFor: 'sk-teacher-hide' },
          h('input', {
            id: 'sk-teacher-hide',
            type: 'checkbox',
            checked: !!teacherSettings.hideAnswers,
            onChange: function(event) { updateTeacher({ hideAnswers: event.target.checked }); }
          }),
          h('span', null, __alloT('stem.skatelab.teacher_hide', 'Hide answers after predictions (learners see their choice and the results, not the verdict)'))),
        h('h4', null, __alloT('stem.skatelab.teacher_report', 'Report of this learner’s work')),
        h('p', { className: 'sk-help' }, __alloT('stem.skatelab.teacher_report_note', 'Runs, predictions, ideas to rethink, missions and claim-evidence-reasoning answers.')),
        reportButtons
      );

      function resetSetup() {
        commitPlayhead(0);
        setLocalStatus(null);
        announcedPhaseRef.current = null;
        if (mode === 'halfpipe') {
          upd({ pumps: 3, pumpTimingId: 'bottom', dropHeightM: 2.4, surfaceId: 'standard', rampDepthM: 2.4, rotationTarget: 180, spinRate: 210, bodyPositionId: 'neutral' });
        } else if (mode === 'flat') {
          upd({ pushForceN: 200, surfaceId: 'standard' });
        } else {
          upd({ speedMph: 17, angleDeg: 35, gapFt: 15, landingCompressionM: LANDING_COMPRESSION_M, windId: 'calm', airDrag: true });
        }
      }

      function modeTab(tabMode, label) {
        return h('button', {
          key: tabMode,
          type: 'button',
          id: 'sk-mode-tab-' + tabMode,
          role: 'tab',
          'aria-selected': mode === tabMode,
          'aria-controls': 'sk-mode-panel',
          tabIndex: mode === tabMode ? 0 : -1,
          disabled: running || (isLocked('mode') && mode !== tabMode),
          onKeyDown: modeKeyDown,
          onClick: function() { chooseMode(tabMode); }
        }, label);
      }

      function canvasSummaryBlock(props) {
        return h('p', props,
          comparisonExplanation && h('span', { className: 'sk-comparison-insight' },
            h('strong', null, __alloT('stem.skatelab.cause_effect', 'Cause-and-effect check:') + ' '),
            comparisonExplanation
          ),
          h('span', null, canvasSummary)
        );
      }

      var skEmblemSvg = h('svg', { width: 48, height: 48, viewBox: '0 0 64 64', style: { flexShrink: 0 }, 'aria-hidden': 'true', focusable: 'false' },
        h('rect', { x: 2, y: 2, width: 60, height: 60, rx: 14, fill: 'rgba(6,16,30,0.72)', stroke: 'rgba(78,215,232,0.52)', strokeWidth: 1.5 }),
        h('path', { d: 'M10 18 Q10 48 32 48 Q54 48 54 18', fill: 'none', stroke: '#4ed7e8', strokeWidth: 3.2, strokeLinecap: 'round' }),
        h('path', { d: 'M16 20 Q32 42 48 20', fill: 'none', stroke: '#f6b83f', strokeWidth: 1.8, strokeDasharray: '4 3' }),
        h('rect', { x: 22, y: 40, width: 20, height: 4, rx: 2, fill: '#f6b83f' }),
        h('circle', { cx: 26, cy: 46, r: 2.5, fill: '#5ee092' }),
        h('circle', { cx: 38, cy: 46, r: 2.5, fill: '#5ee092' })
      );
      var skActiveSurface = getSurface(d.surfaceId);
      var skActiveVehicle = getVehicle(d.vehicle);
      function applySkPreset(patch) {
        if (running) return;
        commitPlayhead(0);
        setLocalStatus(null);
        upd(withLocks(patch));
      }
      var skPresetDisabled = running || isLocked('mode') || isLocked('gravity') || isLocked('surfaceId');

      // "More controls": closed for a first run; open while a mission or an
      // investigation is being followed (they use those controls), for the
      // teacher, and whenever the learner opened it.
      var moreOpen = moreChoice !== null ? moreChoice : !!(activeMission || d.activeInvestigation || teacherView);
      var moreHint = mode === 'halfpipe'
        ? __alloT('stem.skatelab.more_hint_halfpipe', 'Rider, gravity, surface, pump timing, spin, display')
        : (mode === 'flat'
          ? __alloT('stem.skatelab.more_hint_flat', 'Rider, gravity, mass, display')
          : __alloT('stem.skatelab.more_hint_gap', 'Rider, gravity, wind, air drag, landing, display'));
      // ---------- Sports-labs pass: result card (what happened, why, what next) ----------
      // Stays up while a replay plays, so the button that started it keeps the focus.
      var resultCardData = result && !predictionLocked ? runResultCard(result) : null;
      var resultIdeas = resultCardData
        ? nextStepIdeas(result).filter(function(idea) {
          return !Object.keys(idea.patch).some(function(key) { return isLocked(key); });
        }).slice(0, 3)
        : [];
      var slowWindow = resultCardData && !motionReducedNow ? slowReplayWindow(result) : null;
      var suggestedMissionId = resultCardData && (!activeMission || (d.missions[activeMission.id] && d.missions[activeMission.id].done))
        ? nextMissionId(mode, d.missions, function(id) { return missionBlockedBy(id).length > 0 || (isLocked('mode') && getMission(id).mode !== mode); })
        : null;
      function keepFocusAfterCardAction() {
        focusPredictionNextRef.current = true;
        if (typeof document === 'undefined') return;
        setTimeout(function() {
          var active = document.activeElement;
          if (active && active !== document.body && active.isConnected !== false) return;
          var target = document.querySelector('.skatelab-shell [data-skatelab-predict] input') ||
            document.querySelector('.skatelab-shell [data-skatelab-launch]');
          if (target && typeof target.focus === 'function') target.focus();
        }, 80);
      }
      function tryIdea(idea) {
        if (running || !idea) return;
        // The card goes away with the new setup, so focus moves to the prediction.
        keepFocusAfterCardAction();
        applySetupPatch(idea.patch);
        announce(fillTemplate(__alloT('stem.skatelab.card_idea_applied', 'Changed one thing: {change}. Make your guess, then run it.'), { change: idea.label }));
      }
      var resultCard = resultCardData && h('section', {
        className: 'sk-result-card is-' + resultCardData.tone,
        'data-skatelab-result-card': resultCardData.tone,
        'aria-labelledby': 'sk-result-card-title'
      },
        h('div', { className: 'sk-result-card-head' },
          h('span', { className: 'sk-result-card-mark', 'aria-hidden': 'true' }, resultCardData.tone === 'good' ? '✓' : '!'),
          h('h3', { id: 'sk-result-card-title', className: 'sk-result-card-title' }, resultCardData.title),
          slowWindow && h('button', {
            type: 'button',
            className: 'sk-secondary sk-small',
            'data-skatelab-slow-replay': 'true',
            'aria-disabled': running ? 'true' : undefined,
            onClick: function() { if (!running) animateModel(result, false, false, { from: slowWindow.from, to: slowWindow.to, speed: 0.25 }); }
          }, mode === 'gap'
            ? __alloT('stem.skatelab.card_slow_gap', 'Watch the jump in slow motion')
            : __alloT('stem.skatelab.card_slow_air', 'Watch the air in slow motion'))
        ),
        h('p', { className: 'sk-result-card-detail' }, resultCardData.detail),
        h('p', { className: 'sk-result-card-why' },
          h('strong', null, __alloT('stem.skatelab.card_why_label', 'Why:') + ' '), resultCardData.why),
        resultIdeas.length > 0 && h('div', { className: 'sk-result-card-next', role: 'group', 'aria-labelledby': 'sk-result-card-next-label' },
          h('p', { id: 'sk-result-card-next-label', className: 'sk-result-card-next-label' },
            __alloT('stem.skatelab.card_next_label', 'Try next: change one thing, guess what will happen, then run it.')),
          h('div', { className: 'sk-result-card-chips' },
            resultIdeas.map(function(idea) {
              return h('button', {
                key: idea.id,
                type: 'button',
                className: 'sk-idea-chip',
                'data-skatelab-idea': idea.id,
                disabled: running,
                onClick: function() { tryIdea(idea); }
              }, idea.label);
            })
          )
        ),
        suggestedMissionId && h('p', { className: 'sk-result-card-mission' },
          h('span', null, fillTemplate(__alloT('stem.skatelab.card_mission_label', 'Ready for a mission? ({done} of {total} done)'), { done: missionsDone, total: MISSIONS.length }) + ' '),
          h('button', {
            type: 'button',
            className: 'sk-link-button',
            'data-skatelab-next-mission': suggestedMissionId,
            disabled: running,
            onClick: function() { keepFocusAfterCardAction(); startMission(suggestedMissionId); }
          }, missionText(suggestedMissionId).title + ' · ' + fillTemplate(__alloT('stem.skatelab.mission_xp', '{xp} XP'), { xp: getMission(suggestedMissionId).xp }))
        )
      );

      var quickstart = h('div', { className: 'sk-quickstart', 'data-skatelab-quickstart': 'true' },
            !dockVerdict && predictCard,
            h('div', { className: 'sk-estimate' },
              h('label', { htmlFor: 'sk-estimate' }, estimateLabel),
              h('input', {
                id: 'sk-estimate',
                type: 'number',
                min: 0,
                step: 0.1,
                value: estimateText,
                disabled: running,
                'aria-invalid': showPredictAlert ? 'true' : undefined,
                'aria-describedby': showPredictAlert ? 'sk-estimate-error' : (estimateBlocked ? 'sk-predict-needed' : undefined),
                onChange: function(event) { upd({ estimateValue: event.target.value, estimateSignature: currentSimulationSignature }); }
              })
            ),
            estimateValid && !d.estimateChallenge && h('p', { className: 'sk-help sk-estimate-note' },
              __alloT('stem.skatelab.estimate_no_credit_open', 'The results are showing, so an estimate earns no credit. Turn on “Predict before each run” to hide them first.')),
            estimateValid && predictionLocked && setupLogged && h('p', { className: 'sk-help sk-estimate-note' },
              __alloT('stem.skatelab.estimate_no_credit_logged', 'This setup is already in your experiment log, so an estimate for it earns no credit. Change any setting to make a new setup.')),
            estimateValid && predictionLocked && !setupLogged && d.moonSeen.indexOf(currentSetupHash) !== -1 && h('p', { className: 'sk-help sk-estimate-note' },
              __alloT('stem.skatelab.estimate_no_credit_ghost', 'A what-if ghost already showed this setup, so an estimate for it earns no credit. Change any setting to make a new setup.')),
            estimateBlocked && !showPredictAlert && h('p', { id: 'sk-predict-needed', className: 'sk-help sk-predict-needed' }, guessShown
              ? __alloT('stem.skatelab.predict_needed_hang', 'Before you run: type your hang-time prediction below, choose an answer above, or type an estimate (zero or more). Run starts once you have predicted.')
              : __alloT('stem.skatelab.predict_needed', 'Before you run: choose an answer above or type an estimate (zero or more). Run starts once you have predicted.')),
            showPredictAlert && h('p', { id: 'sk-estimate-error', className: 'sk-error', role: 'alert' }, guessShown
              ? __alloT('stem.skatelab.predict_required_hang', 'Make a prediction first: type a hang-time prediction above 0 s below, choose an answer above, or enter an estimate of zero or greater.')
              : __alloT('stem.skatelab.predict_required', 'Make a prediction first: choose an answer above or enter an estimate of zero or greater.')),
            activeMissionBanner,
            h('div', { className: 'sk-actions' },
              h('button', {
                type: 'button',
                className: 'sk-run',
                'data-skatelab-launch': 'true',
                'aria-disabled': estimateBlocked || running ? 'true' : undefined,
                'aria-describedby': estimateBlocked && !running ? (showPredictAlert ? 'sk-estimate-error' : 'sk-predict-needed') : undefined,
                'aria-keyshortcuts': 'Space',
                onClick: requestRun
              }, running
                ? (paused ? __alloT('stem.skatelab.run_paused', 'Paused') : __alloT('stem.skatelab.run_running', 'Running…'))
                : runLabel),
              h('button', {
                type: 'button',
                className: 'sk-secondary',
                disabled: running,
                onClick: resetSetup
              }, __alloT('stem.skatelab.reset_setup', 'Reset setup'))
            ),
            h('div', {
              className: 'sk-status',
              'data-result': result ? (simulationSuccessful(result) ? 'success' : 'miss') : ''
            }, statusText),
            h('div', {
              className: 'sk-sr-only',
              role: 'status',
              'aria-live': 'polite',
              'aria-atomic': 'true',
              'data-skatelab-announcer': 'true'
            }, announcement)
              );

      return h('div', {
        ref: shellRef,
        className: 'skatelab-shell',
        'data-skatelab-overhaul': 'physics-first',
        'data-skatelab-prediction-locked': predictionLocked ? 'true' : 'false',
        'data-skatelab-level': scaffoldLevel,
        'data-skatelab-look': skLook,
        onKeyDown: function(event) { if (keyHandlerRef.current) keyHandlerRef.current(event); }
      },
        h('header', { className: 'sk-header' },
          h('div', { className: 'sk-heading' },
            (!(ctx && ctx.hostOwnsBack) ? (h('button', {
              type: 'button',
              className: 'sk-back',
              onClick: function() { if (typeof setStemLabTool === 'function') setStemLabTool(null); },
              'aria-label': __alloT('stem.skatelab.back_to_stem_lab', 'Back to STEAM Lab')
            }, '←')) : null),
            skEmblemSvg,
            h('div', { style: { minWidth: 0 } },
              h('span', { className: 'sk-hero-badge' }, __alloT('stem.skatelab.hero_badge', 'Physics · Energy, Forces & Motion Workbench')),
              h('h2', { className: 'sk-title' }, __alloT('stem.skatelab.title', 'Skate Lab')),
              h('p', { className: 'sk-kicker' }, __alloT('stem.skatelab.subtitle', 'Build a setup. Run the model. Explain the motion.'))
            )
          ),
          h('div', { className: 'sk-view-switch', role: 'group', 'aria-label': __alloT('stem.skatelab.a11y_simulation_view', 'Simulation view') },
            h('button', {
              type: 'button',
              'aria-pressed': viewMode === '2d',
              disabled: running,
              onClick: function() { chooseView('2d'); }
            }, __alloT('stem.skatelab.view_2d', '2D side view')),
            h('button', {
              type: 'button',
              'aria-pressed': viewMode === '3d',
              disabled: running,
              onClick: function() { chooseView('3d'); }
            }, __alloT('stem.skatelab.view_3d', '3D orbit view'))
          ),
          h('div', { className: 'sk-hero-meta' },
            h('span', { className: 'sk-hero-pill' }, __alloT('stem.skatelab.pill_gravity', 'g'), ' ', h('strong', null, rounded(d.gravity, 2) + ' m/s²')),
            h('span', { className: 'sk-hero-pill' }, __alloT('stem.skatelab.pill_surface', 'Surface'), ' ', h('strong', null, skActiveSurface.label + ' (μ ' + skActiveSurface.rollingMu + ')')),
            h('span', { className: 'sk-hero-pill' }, __alloT('stem.skatelab.pill_rider', 'Rider'), ' ', h('strong', null, vehicleName(skActiveVehicle.id))),
            h('span', { className: 'sk-hero-pill' }, __alloT('stem.skatelab.pill_runs', 'Logged'), ' ', h('strong', null, logEntries.length)),
            h('div', { className: 'sk-preset-row', role: 'group', 'aria-label': __alloT('stem.skatelab.a11y_starter_presets', 'Starter physics setups') },
              h('span', { className: 'sk-preset-label' }, __alloT('stem.skatelab.presets_label', 'Presets:')),
              h('button', { type: 'button', className: 'sk-preset-chip', disabled: skPresetDisabled, onClick: function() { applySkPreset({ mode: 'halfpipe', gravity: 9.81, surfaceId: 'wax', pumps: 2 }); } }, '🛹 ' + __alloT('stem.skatelab.preset_earth_pipe', 'Earth Halfpipe')),
              h('button', { type: 'button', className: 'sk-preset-chip', disabled: skPresetDisabled, onClick: function() { applySkPreset({ mode: 'halfpipe', gravity: 1.62, surfaceId: 'standard', pumps: 1 }); } }, '🌙 ' + __alloT('stem.skatelab.preset_moon_pipe', 'Moon Low-G')),
              h('button', { type: 'button', className: 'sk-preset-chip', disabled: skPresetDisabled, onClick: function() { applySkPreset({ mode: 'gap', gravity: 3.71, surfaceId: 'standard' }); } }, '🔴 ' + __alloT('stem.skatelab.preset_mars_gap', 'Mars Gap')),
              h('button', { type: 'button', className: 'sk-preset-chip', disabled: skPresetDisabled, onClick: function() { applySkPreset({ mode: 'flat', gravity: 9.81, surfaceId: 'rough' }); } }, '🧱 ' + __alloT('stem.skatelab.preset_rough_coast', 'Rough Coast'))
            )
          )
        ),

        _renderSafetyBanner(),
        assignmentBanner,
        teacherPanel,

        h('div', { className: 'sk-workbench', ref: workbenchRef },
          h('section', { ref: skFsRef, 'data-allo-fs-stage': 'true', className: 'sk-stage', 'data-skatelab-run-focus': 'true', 'aria-label': __alloT('stem.skatelab.a11y_simulation_stage', 'Simulation stage'), style: { position: 'relative' } },
            h('button', {
              type: 'button',
              onClick: function () { if (typeof window.__alloStemFS === 'function') window.__alloStemFS(skFsRef.current); },
              'aria-pressed': skFs ? 'true' : 'false',
              'aria-label': skFs
                ? __alloT('stem.skatelab.exit_fullscreen', 'Exit fullscreen simulation (Escape)')
                : __alloT('stem.skatelab.enter_fullscreen', 'View the simulation fullscreen'),
              style: { position: 'absolute', top: 14, right: 14, zIndex: 20, width: 34, height: 34, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(6,16,30,0.9)', border: '1px solid rgba(148,163,184,0.45)', color: '#e2e8f0', fontSize: 16, fontWeight: 700, cursor: 'pointer' }
            }, h('span', { 'aria-hidden': 'true' }, skFs ? '✕' : '⛶')),
            h('div', { className: 'sk-canvas-frame' },
              h('canvas', {
                ref: canvasRef,
                className: 'sk-canvas',
                role: 'img',
                'data-a11y-static': 'true',
                'aria-label': (function() {
                  return canvasLabel;
                })(),
                'aria-describedby': 'sk-canvas-summary'
              }, __alloT('stem.skatelab.canvas_fallback', 'A visual simulation of skate physics. The full numeric description appears below.')),
              // Pointer twin of the Drop-in height slider, which keyboard and
              // screen-reader users use (so this handle is hidden from them).
              h('div', {
                ref: startHandleRef,
                className: 'sk-start-handle',
                'aria-hidden': 'true',
                'data-skatelab-start-handle': 'true',
                hidden: mode !== 'halfpipe' || viewMode !== '2d' || running ? true : undefined,
                title: __alloT('stem.skatelab.start_handle_title', 'Drag up or down to change the drop-in height'),
                style: { display: 'none' },
                onPointerDown: startDragDown,
                onPointerMove: startDragMove,
                onPointerUp: startDragEnd,
                onPointerCancel: startDragEnd,
                onLostPointerCapture: startDragEnd
              }, h('span', null, '↕'))
            ),
            dockVerdict && h('div', { 'data-skatelab-verdict-dock': 'true', style: { marginTop: 10 } }, predictCard),
            resultCard,
            stageStacked && h('div', { className: 'sk-quickstart-dock', 'data-skatelab-quickstart-dock': 'true' }, quickstart),
            h('div', { className: 'sk-stage-toolbar' },
              h('div', {
                className: 'sk-live-telemetry',
                'aria-label': telemetryAria
              },
                h('span', { className: 'sk-phase' }, predictionLocked
                  ? (estimateBlocked ? __alloT('stem.skatelab.telemetry_guess_first', 'Guess first') : __alloT('stem.skatelab.telemetry_guess_saved', 'Guess saved'))
                  : phaseLabel(currentSample.phase)),
                h('span', null, predictionLocked ? __alloT('stem.skatelab.telemetry_locked_short_v2', 'The numbers appear after your run') : rounded(currentSample.time, 2) + ' s'),
                !predictionLocked && h('span', { className: 'sk-telemetry-detail' },
                  rounded(currentSample.speedMps * MPS2MPH, 1) + ' mph'),
                !predictionLocked && h('span', { className: 'sk-telemetry-detail' }, telemetryDetail),
                !predictionLocked && h('span', null, telemetryLast)
              ),
              h('div', { className: 'sk-stage-actions' },
                h('label', { className: 'sk-playback', htmlFor: 'sk-playback-speed' },
                  h('span', null, __alloT('stem.skatelab.playback_label', 'Playback')),
                  h('select', {
                    id: 'sk-playback-speed',
                    value: String(playbackSpeed),
                    'aria-describedby': 'sk-playback-scale',
                    onChange: function(event) { changePlaybackSpeed(event.target.value); }
                  },
                    h('option', { value: '0.25' }, __alloT('stem.skatelab.playback_quarter', '¼× slow motion')),
                    h('option', { value: '0.5' }, __alloT('stem.skatelab.playback_half', '½× slow motion')),
                    h('option', { value: '1' }, __alloT('stem.skatelab.playback_real', '1× real time')),
                    h('option', { value: '4' }, __alloT('stem.skatelab.playback_fast', '4× fast')),
                    h('option', { value: '10' }, __alloT('stem.skatelab.playback_faster', '10× fast'))
                  ),
                  h('span', { id: 'sk-playback-scale', className: 'sk-sr-only' }, playbackLabel)
                ),
                // Only while a run with a long wait before its air is playing (see skipToAirProgress).
                skipAirTarget !== null && playhead < skipAirTarget - 0.002 && h('button', {
                  type: 'button',
                  className: 'sk-secondary',
                  'data-skatelab-skip-air': 'true',
                  onClick: skipToAir
                }, __alloT('stem.skatelab.skip_to_air', 'Skip to the air')),
                running && h('button', {
                  type: 'button',
                  className: 'sk-secondary',
                  'data-skatelab-playback-toggle': 'true',
                  'aria-pressed': paused,
                  onClick: togglePlayback
                }, paused ? __alloT('stem.skatelab.resume_motion', 'Resume motion') : __alloT('stem.skatelab.pause_motion', 'Pause motion')),
                !running && !predictionLocked && lastSimModel && lastSimModel.mode === mode && h('button', {
                  type: 'button',
                  className: 'sk-secondary',
                  'aria-keyshortcuts': 'R',
                  onClick: function() { animateModel(lastSimModel, false); }
                }, __alloT('stem.skatelab.replay', 'Replay'))
              )
            ),
            h('p', { id: 'sk-phase-insight', className: 'sk-phase-insight' },
              h('strong', null, predictionLocked ? stageLabel('phase_evidence', scaffoldLevel) : __alloT('stem.skatelab.focus_now', 'Focus now: ')),
              phaseInsight
            ),
            h('div', { className: 'sk-timeline' },
              h('label', { htmlFor: 'sk-playhead' },
                h('span', null, __alloT('stem.skatelab.motion_timeline', 'Motion timeline')),
                h('output', { htmlFor: 'sk-playhead' }, Math.round(displayPlayhead * 100) + '%')
              ),
              h('div', { className: 'sk-timeline-control' },
                h('div', { className: 'sk-trace-head', 'aria-hidden': 'true' },
                  h('span', null, traceHeaderLabel),
                  h('span', null, traceHeaderDetail)
                ),
                h('svg', {
                  className: 'sk-timeline-trace is-load',
                  viewBox: '0 0 100 30',
                  preserveAspectRatio: 'none',
                  role: 'img',
                  'aria-label': traceSummary,
                  focusable: 'false'
                },
                  h('title', null, traceHeaderLabel),
                  h('desc', null, traceSummary),
                  h('line', { className: 'sk-trace-axis', x1: 1, y1: traceBottomY, x2: 99, y2: traceBottomY }),
                  !predictionLocked && h('line', { className: 'sk-trace-reference', x1: 1, y1: traceReferenceY, x2: 99, y2: traceReferenceY }),
                  !predictionLocked && h('line', { className: 'sk-trace-peak', x1: tracePeakX, y1: tracePeakY, x2: tracePeakX, y2: traceBottomY }),
                  !predictionLocked && mode === 'halfpipe' && sim.reentryModeled && h('line', {
                    className: 'sk-trace-peak sk-trace-reentry-peak',
                    x1: traceReentryPeakX,
                    y1: traceReentryPeakY,
                    x2: traceReentryPeakX,
                    y2: traceBottomY
                  }),
                  !predictionLocked && comparisonTracePath && h('path', { className: 'sk-trace-previous', d: comparisonTracePath }),
                  !predictionLocked && h('path', { className: 'sk-trace-modeled', d: tracePath }),
                  !predictionLocked && h('line', { className: 'sk-trace-cursor', x1: traceCurrentX, y1: traceTopY, x2: traceCurrentX, y2: traceBottomY }),
                  !predictionLocked && h('line', {
                    className: 'sk-trace-current',
                    x1: traceCurrentX - 0.8,
                    y1: traceCurrentY,
                    x2: traceCurrentX + 0.8,
                    y2: traceCurrentY
                  })
                ),
                h('input', {
                  id: 'sk-playhead',
                  type: 'range',
                  min: 0,
                  max: 100,
                  step: 1,
                  value: Math.round(displayPlayhead * 100),
                  disabled: running || predictionLocked,
                  'aria-describedby': 'sk-phase-times sk-phase-insight',
                  onChange: function(event) {
                    inspectPlayhead(Number(event.target.value) / 100, false);
                  }
                }),
                !predictionLocked && h('div', { className: 'sk-phase-markers', 'aria-hidden': 'true', ref: phaseMarkersRef },
                  phaseEvents.map(function(event) {
                    return h('span', {
                      key: event.label,
                      className: 'sk-phase-marker',
                      style: { left: clamp(event.progress, 0, 1) * 100 + '%' }
                    },
                      h('i', null),
                      h('small', null, event.label)
                    );
                  })
                ),
                !predictionLocked && h('div', {
                  className: 'sk-phase-jumps',
                  role: 'group',
                  'aria-label': __alloT('stem.skatelab.a11y_jump_to_a_motion_phase', 'Jump to a motion phase')
                },
                  phaseEvents.map(function(event, index) {
                    return h('button', {
                      key: 'jump-' + event.label,
                      type: 'button',
                      className: 'sk-phase-jump',
                      disabled: running,
                      'aria-current': index === activePhaseEventIndex ? 'true' : undefined,
                      'aria-label': fillTemplate(__alloT('stem.skatelab.jump_to', 'Jump to {label} at {time} seconds'), {
                        label: event.label,
                        time: rounded(event.time, 2)
                      }),
                      onClick: function() { inspectPlayhead(event.progress, true); }
                    }, event.label);
                  })
                ),
                h('span', { id: 'sk-phase-times', className: 'sk-sr-only' },
                  fillTemplate(__alloT('stem.skatelab.phase_timing', 'Phase timing: {timing}.'), { timing: phaseTimingText }))
              )
            ),
            accessPanel,
            h('div', { className: 'sk-stage-legend' },
              h('b', null, viewMode === '3d'
                ? __alloT('stem.skatelab.legend_perspective', 'Perspective model')
                : __alloT('stem.skatelab.legend_side', 'Side elevation')),
              legendText,
              (comparisonSim ? (skLook === 'day' ? __alloT('stem.skatelab.legend_previous_day', ' · purple dashed = previous run') : __alloT('stem.skatelab.legend_previous', ' · lavender dashed = previous run')) : ''),
              (ghost ? __alloT('stem.skatelab.legend_ghost', ' · white dashes = what-if ghost') : ''),
              (viewMode === '2d' && d.vehicle !== 'bmx' ? __alloT('stem.skatelab.legend_nose', ' · white tip = front (nose) of the board') : '')
            ),
            ghostNote && h('p', { className: 'sk-ghost-note', 'data-skatelab-ghost': ghost.promptId }, ghostNote),
            // Simple level: the long description is one click away; the
            // canvas keeps it as its aria-describedby either way.
            scaffoldLevel === 'simple' && comparisonExplanation && !describeOpen && h('p', { className: 'sk-canvas-summary sk-comparison-line' },
              h('strong', null, __alloT('stem.skatelab.cause_effect', 'Cause-and-effect check:') + ' '),
              comparisonExplanation
            ),
            scaffoldLevel === 'simple'
              ? h('details', {
                className: 'sk-describe',
                'data-skatelab-describe': 'true',
                open: describeOpen,
                onToggle: function(event) { setDescribeOpen(!!(event.currentTarget && event.currentTarget.open)); }
              },
                h('summary', null, __alloT('stem.skatelab.describe_ride', 'Describe the ride')),
                canvasSummaryBlock({ className: 'sk-canvas-summary' }))
              : canvasSummaryBlock({ id: 'sk-canvas-summary', className: 'sk-canvas-summary' }),
            // A closed disclosure would silence aria-describedby.
            scaffoldLevel === 'simple' && canvasSummaryBlock({ id: 'sk-canvas-summary', hidden: true })
          ),

          h('aside', { className: 'sk-controls', 'aria-label': __alloT('stem.skatelab.a11y_physics_controls', 'Physics controls') },
            h('div', { className: 'sk-mode-tabs', role: 'tablist', 'aria-label': __alloT('stem.skatelab.a11y_experiment_type', 'Experiment type') },
              modeTab('halfpipe', __alloT('stem.skatelab.mode_halfpipe', 'Halfpipe energy')),
              modeTab('gap', __alloT('stem.skatelab.mode_gap', 'Gap projectile')),
              modeTab('flat', __alloT('stem.skatelab.mode_flat', 'Flat push & coast'))
            ),
            lockedNote('mode'),
            h('div', {
              id: 'sk-mode-panel',
              role: 'tabpanel',
              'aria-labelledby': 'sk-mode-tab-' + mode,
              className: 'sk-control-group'
            },
              // Predict and run come first, so the first minute is: guess, then go.
              // One column (phones): the same block sits right under the ride instead.
              !stageStacked && quickstart,
              controls,
              h('details', {
                className: 'sk-more',
                'data-skatelab-more-controls': 'true',
                open: moreOpen,
                onToggle: function(event) {
                  var isOpen = !!(event.currentTarget && event.currentTarget.open);
                  if (isOpen !== moreOpen) setMoreChoice(isOpen);
                }
              },
                h('summary', null,
                  h('span', { className: 'sk-more-title' }, __alloT('stem.skatelab.more_controls', 'More controls')),
                  h('span', { className: 'sk-more-hint' }, moreHint)),
                h('div', { className: 'sk-more-body' },
                  h('div', { className: 'sk-control' },
                    h('div', { className: 'sk-control-head' }, h('span', null, __alloT('stem.skatelab.control_rider_setup', 'Rider setup')), h('output', null, vehicleName(getVehicle(d.vehicle).id))),
                    radioGrid('Vehicle', d.vehicle, ['skate', 'bmx'].map(function(id) {
                      return { id: id, label: vehicleName(id) };
                    }), function(value) { upd({ vehicle: value }); }, __alloT('stem.skatelab.control_vehicle', 'Vehicle'), 'vehicle'),
                    lockedNote('vehicle')
                  ),
                  h('div', { className: 'sk-control' },
                    h('div', { className: 'sk-control-head' },
                      h('label', { htmlFor: 'sk-gravity' }, __alloT('stem.skatelab.control_gravity', 'Gravity')),
                      h('output', { htmlFor: 'sk-gravity' }, rounded(d.gravity, 2) + ' m/s²')),
                    h('select', {
                      id: 'sk-gravity',
                      value: d.gravity,
                      disabled: running || isLocked('gravity'),
                      onChange: function(event) { upd({ gravity: Number(event.target.value) }); }
                    },
                      h('option', { value: 9.81 }, __alloT('stem.skatelab.gravity_earth', 'Earth · 9.81 m/s²')),
                      h('option', { value: 3.71 }, __alloT('stem.skatelab.gravity_mars', 'Mars · 3.71 m/s²')),
                      h('option', { value: 1.62 }, __alloT('stem.skatelab.gravity_moon', 'Moon · 1.62 m/s²'))
                    ),
                    lockedNote('gravity')
                  ),
                  moreModeControls,
                  viewMode === '3d' && rangeControl('sk-camera', stageLabel('camera', scaffoldLevel), d.cameraAzimuth, -55, 55, 1, '°', function(event) {
                    upd({ cameraAzimuth: Number(event.target.value) });
                  }, __alloT('stem.skatelab.help_camera', 'Rotate the perspective without changing the physics.')),
                  h('div', { className: 'sk-checks' },
                    h('label', { className: 'sk-check' },
                      h('input', {
                        type: 'checkbox',
                        checked: d.showVectors !== false,
                        disabled: running,
                        onChange: function(event) { upd({ showVectors: event.target.checked }); }
                      }),
                      h('span', null, __alloT('stem.skatelab.check_vectors', 'Motion + force vectors'))
                    ),
                    h('label', { className: 'sk-check' },
                      h('input', {
                        type: 'checkbox',
                        checked: d.showTrail !== false,
                        disabled: running,
                        onChange: function(event) { upd({ showTrail: event.target.checked }); }
                      }),
                      h('span', null, __alloT('stem.skatelab.check_trail', 'Motion trail'))
                    ),
                    h('label', { className: 'sk-check' },
                      h('input', {
                        type: 'checkbox',
                        checked: d.showEnergy !== false,
                        disabled: running,
                        onChange: function(event) { upd({ showEnergy: event.target.checked }); }
                      }),
                      h('span', null, __alloT('stem.skatelab.check_energy_hud', 'Energy HUD'))
                    ),
                    h('label', { className: 'sk-check' },
                      h('input', {
                        type: 'checkbox',
                        checked: !!d.estimateChallenge,
                        disabled: running || isLocked('estimateChallenge'),
                        onChange: function(event) {
                          commitPlayhead(0);
                          setLocalStatus(null);
                          upd({ estimateChallenge: event.target.checked, _predictDefaultV: 2 });
                        }
                      }),
                      h('span', null, __alloT('stem.skatelab.predict_first_toggle', 'Predict before each run'))
                    )
                  ),
                  lockedNote('estimateChallenge'),
                  advancedControls
                )
              )
            )
          )
        ),

        h('section', { className: 'sk-metrics', 'aria-label': __alloT('stem.skatelab.a11y_live_model_outputs', 'Live model outputs') },
          metricData.map(function(metric) {
            return h('div', { className: 'sk-metric', key: metric.label },
              h('span', { className: 'sk-metric-value' }, predictionLocked ? '—' : metric.value),
              h('span', { className: 'sk-metric-label' }, metric.label)
            );
          })
        ),

        supportPanel,

        h('section', { className: 'sk-linked', 'aria-label': __alloT('stem.skatelab.linked_label', 'Linked graphs: energy, forces and motion at the time cursor') },
          energyPanel,
          fbdPanel,
          motionPanel
        ),

        h('div', { className: 'sk-below' },
          h('section', { className: 'sk-panel', 'aria-labelledby': 'sk-energy-title' },
            h('h3', { id: 'sk-energy-title' }, __alloT('stem.skatelab.ledger_title', 'Energy ledger')),
            ledgerPanel,
            // Simple level keeps the equations one click away ("Show the maths").
            scaffoldLevel === 'simple'
              ? h('details', { className: 'sk-maths', 'data-skatelab-maths': 'true' },
                h('summary', null, __alloT('stem.skatelab.show_maths', 'Show the maths')),
                h('code', { className: 'sk-equation' }, equation))
              : h('code', { className: 'sk-equation' }, equation),
            extendedMaths
          ),
          h('section', { className: 'sk-panel', 'aria-labelledby': 'sk-question-title' },
            h('h3', { id: 'sk-question-title' }, __alloT('stem.skatelab.question_title', 'What should you test next?')),
            h('p', { className: 'sk-question' }, nextQuestion),
            h('p', { className: 'sk-question' },
              predictionLocked
                ? __alloT('stem.skatelab.question_locked', 'Commit your estimate, run the model, and then explain which force or setup variable caused the revealed result.')
                : [
                    h('strong', { key: 'lead' }, mode === 'flat'
                      ? (sim.moves
                        ? __alloT('stem.skatelab.lead_flat_moves', 'The push beats friction, then friction wins. ')
                        : __alloT('stem.skatelab.lead_flat_still', 'The push does not beat friction. '))
                      : (mode === 'halfpipe' && !sim.hasAir
                        ? __alloT('stem.skatelab.lead_no_air', 'Current model never reaches the lip. ')
                        : (simulationSuccessful(sim)
                          ? __alloT('stem.skatelab.lead_target_met', 'Current model meets the target. ')
                          : (sim.landed
                            ? __alloT('stem.skatelab.lead_contact_miss', 'Current model makes physical contact but misses the target. ')
                            : __alloT('stem.skatelab.lead_no_contact', 'Current model misses supported contact. '))))),
                    h('span', { key: 'detail' }, nextDetail)
                  ]
            )
          )
        ),

        h('details', { className: 'sk-panel sk-details', 'data-skatelab-inquiry-panel': 'true' },
          h('summary', null, __alloT('stem.skatelab.inquiry_summary', 'Physics inquiry and experiment log')),
          h('div', { className: 'sk-notes' },
            h('label', { htmlFor: 'sk-hypothesis' }, hypothesisLabel),
            h('textarea', {
              id: 'sk-hypothesis',
              rows: 3,
              value: d.hypothesis,
              'aria-label': __alloT('stem.skatelab.hypothesis_input_v2', 'Skate physics investigation hypothesis'),
              placeholder: __alloT('stem.skatelab.hypothesis_placeholder', 'Write a claim you can test by changing one variable at a time…'),
              onChange: function(event) { upd({ hypothesis: event.target.value }); }
            }),
            predictionRecord,
            h('h4', { id: 'sk-log-title', className: 'sk-log-title', tabIndex: -1 }, fillTemplate(__alloT('stem.skatelab.log_title', 'Experiment log ({n} of 50 runs)'), { n: logEntries.length })),
            logTools,
            logTable,
            !teacherView && h('h4', { className: 'sk-log-title' }, __alloT('stem.skatelab.report_student_title', 'Report for your teacher')),
            !teacherView && reportButtons
          )
        ),

        investigationsPanel,
        missionBoard,

        (mode === 'gap' || mode === 'flat') && (function() {
          var dragAnalysis = mode === 'gap'
            ? analyzeDragProjectile({
              speedMps: w34DragSpeed,
              angleDeg: w34DragAngle,
              riderMassKg: w34DragMass,
              dropHeightM: w34DragDrop,
              dragCoeffArea: 0.38,
              gravity: d.gravity
            })
            : null;
          var brakeAnalysis = mode === 'flat'
            ? analyzeBrakingWorkEnergy({
              initialSpeedMps: w34BrakeSpeed,
              riderMassKg: w34BrakeMass,
              surfaceId: w34BrakeSurf,
              gravity: d.gravity
            })
            : null;

          // ── Gap Mode Lab: Drag-Modified Projectile Range & Optimal Launch Angle ──
          var dragLabSection = null;
          if (mode === 'gap' && dragAnalysis) {
            var maxX = Math.max(2, dragAnalysis.vacuumRangeM, dragAnalysis.dragRangeM) * 1.08;
            var maxY = Math.max(1, dragAnalysis.vacuumApexM, dragAnalysis.dragApexM) * 1.15;
            var minY = -Math.max(0.2, dragAnalysis.inputs.dropHeightM);
            var spanY = Math.max(1, maxY - minY);
            var svgW = 420, svgH = 200, padL = 36, padR = 16, padT = 30, padB = 26;
            var sx = function(xv) { return padL + clamp(xv / maxX, 0, 1) * (svgW - padL - padR); };
            var sy = function(yv) { return padT + (1 - clamp((yv - minY) / spanY, 0, 1)) * (svgH - padT - padB); };
            var vacD = dragAnalysis.vacuumPath.map(function(pt, idx) { return (idx === 0 ? 'M' : 'L') + rounded(sx(pt.x), 1) + ' ' + rounded(sy(pt.y), 1); }).join(' ');
            var drgD = dragAnalysis.dragPath.map(function(pt, idx) { return (idx === 0 ? 'M' : 'L') + rounded(sx(pt.x), 1) + ' ' + rounded(sy(pt.y), 1); }).join(' ');
            var deckY = sy(0);
            var floorY = sy(-dragAnalysis.inputs.dropHeightM);
            var dragChoices = [
              { id: 'farther', label: tr('stem.skatelab.w34_drag_opt_farther', 'A heavier skater always flies farther in vacuum.') },
              { id: 'same', label: tr('stem.skatelab.w34_drag_opt_same', 'Exact same vacuum range — mass cancels out under gravity.') },
              { id: 'shorter', label: tr('stem.skatelab.w34_drag_opt_shorter', 'A heavier skater drops faster and lands shorter in vacuum.') }
            ];
            var dragWhyText = '';
            if (w34DragReveal) {
              if (w34DragReveal.choice === 'same') {
                dragWhyText = fillTemplate(tr('stem.skatelab.w34_drag_why_same',
                  'Correct: in vacuum, gravity accelerates every mass equally (a_y = −g), so both {m1} kg and {m2} kg skaters travel exactly {rv} m. Turn air drag on and the story changes: quadratic drag deceleration a_d = −(½ρC_dA/m)v² is smaller for larger mass ({rd2} m vs {rd1} m), and drag plus drop Δy shifts the best angle down to {opt}° (below 45°).'), {
                  m1: Math.round(dragAnalysis.lightMassKg),
                  m2: Math.round(dragAnalysis.heavyMassKg),
                  rv: rounded(dragAnalysis.lightVacuumRangeM, 2),
                  rd1: rounded(dragAnalysis.lightDragRangeM, 2),
                  rd2: rounded(dragAnalysis.heavyDragRangeM, 2),
                  opt: rounded(dragAnalysis.optimalDragAngleDeg, 1)
                });
              } else if (w34DragReveal.choice === 'farther') {
                dragWhyText = fillTemplate(tr('stem.skatelab.w34_drag_why_farther',
                  'Why not: a heavier skater only carries farther when air drag is present (lower drag-to-mass ratio). In vacuum (no drag), mass cancels in F = mg = ma, so {m1} kg and {m2} kg give the exact same vacuum range ({rv} m). Under real drag and drop Δy = {dy} m, optimal launch angle drops below 45° to {opt}°.'), {
                  m1: Math.round(dragAnalysis.lightMassKg),
                  m2: Math.round(dragAnalysis.heavyMassKg),
                  rv: rounded(dragAnalysis.lightVacuumRangeM, 2),
                  dy: rounded(dragAnalysis.inputs.dropHeightM, 1),
                  opt: rounded(dragAnalysis.optimalDragAngleDeg, 1)
                });
              } else {
                dragWhyText = fillTemplate(tr('stem.skatelab.w34_drag_why_shorter',
                  'Why not: gravitational force mg is larger on a heavier skater, but inertia m is proportionally larger too, so a_y = −g is unchanged. Both {m1} kg and {m2} kg share the exact vacuum range {rv} m; with quadratic drag on, optimal launch angle shifts below 45° to {opt}°.'), {
                  m1: Math.round(dragAnalysis.lightMassKg),
                  m2: Math.round(dragAnalysis.heavyMassKg),
                  rv: rounded(dragAnalysis.lightVacuumRangeM, 2),
                  opt: rounded(dragAnalysis.optimalDragAngleDeg, 1)
                });
              }
            }
            dragLabSection = h('section', {
              className: 'sk-panel sk-w34-lab',
              'data-skatelab-drag-lab': 'true',
              'aria-labelledby': 'sk-w34-drag-title'
            },
              h('details', { 'data-sk-w34-drag-details': 'true' },
                h('summary', { style: { cursor: 'pointer', listStylePosition: 'inside' } },
                  h('h3', { id: 'sk-w34-drag-title', style: { display: 'inline', margin: 0 } }, tr('stem.skatelab.w34_drag_title', 'Drag-Modified Projectile Range & Optimal Launch Angle Lab'))),
                h('div', { style: { display: 'grid', gap: 10, marginTop: 8 } },
              h('p', { className: 'sk-help' }, tr('stem.skatelab.w34_drag_intro', 'Compare ideal vacuum range R₀ = v₀²sin(2θ)/g (peaking at 45°) against RK2-integrated quadratic air drag F_d = ½ρC_dAv² and takeoff elevation drop Δy.')),
              h('div', { className: 'sk-w34-grid' },
                h('div', { className: 'sk-control' },
                  h('div', { className: 'sk-control-head' },
                    h('label', { htmlFor: 'sk-w34-drag-speed' }, tr('stem.skatelab.w34_drag_speed_lbl', 'Launch speed v₀')),
                    h('output', { htmlFor: 'sk-w34-drag-speed' }, rounded(w34DragSpeed, 1) + ' m/s')),
                  h('input', {
                    id: 'sk-w34-drag-speed',
                    type: 'range',
                    min: 6,
                    max: 18,
                    step: 0.5,
                    value: w34DragSpeed,
                    'aria-valuetext': fillTemplate(tr('stem.skatelab.w34_drag_speed_vt', '{v} meters per second'), { v: rounded(w34DragSpeed, 1) }),
                    onChange: function(ev) { setW34DragSpeed(Number(ev.target.value)); }
                  })
                ),
                h('div', { className: 'sk-control' },
                  h('div', { className: 'sk-control-head' },
                    h('label', { htmlFor: 'sk-w34-drag-angle' }, tr('stem.skatelab.w34_drag_angle_lbl', 'Launch angle θ')),
                    h('output', { htmlFor: 'sk-w34-drag-angle' }, Math.round(w34DragAngle) + '°')),
                  h('input', {
                    id: 'sk-w34-drag-angle',
                    type: 'range',
                    min: 15,
                    max: 65,
                    step: 1,
                    value: w34DragAngle,
                    'aria-valuetext': fillTemplate(tr('stem.skatelab.w34_drag_angle_vt', '{deg} degrees'), { deg: Math.round(w34DragAngle) }),
                    onChange: function(ev) { setW34DragAngle(Number(ev.target.value)); }
                  })
                ),
                h('div', { className: 'sk-control' },
                  h('div', { className: 'sk-control-head' },
                    h('label', { htmlFor: 'sk-w34-drag-drop' }, tr('stem.skatelab.w34_drag_drop_lbl', 'Takeoff drop Δy')),
                    h('output', { htmlFor: 'sk-w34-drag-drop' }, rounded(w34DragDrop, 1) + ' m')),
                  h('input', {
                    id: 'sk-w34-drag-drop',
                    type: 'range',
                    min: 0,
                    max: 3,
                    step: 0.2,
                    value: w34DragDrop,
                    'aria-valuetext': fillTemplate(tr('stem.skatelab.w34_drag_drop_vt', '{m} meters drop height'), { m: rounded(w34DragDrop, 1) }),
                    onChange: function(ev) { setW34DragDrop(Number(ev.target.value)); }
                  })
                ),
                h('div', { className: 'sk-control' },
                  h('div', { className: 'sk-control-head' },
                    h('label', { htmlFor: 'sk-w34-drag-mass' }, tr('stem.skatelab.w34_drag_mass_lbl', 'Rider mass')),
                    h('output', { htmlFor: 'sk-w34-drag-mass' }, Math.round(w34DragMass) + ' kg')),
                  h('input', {
                    id: 'sk-w34-drag-mass',
                    type: 'range',
                    min: 35,
                    max: 110,
                    step: 5,
                    value: w34DragMass,
                    'aria-valuetext': fillTemplate(tr('stem.skatelab.w34_drag_mass_vt', '{kg} kilograms'), { kg: Math.round(w34DragMass) }),
                    onChange: function(ev) { setW34DragMass(Number(ev.target.value)); }
                  })
                )
              ),
              h('div', { className: 'sk-w34-kpis' },
                h('div', { className: 'sk-w34-kpi' }, h('strong', null, rounded(dragAnalysis.vacuumRangeM, 2) + ' m'), h('span', null, tr('stem.skatelab.w34_kpi_vac_range', 'Vacuum range'))),
                h('div', { className: 'sk-w34-kpi' }, h('strong', null, rounded(dragAnalysis.dragRangeM, 2) + ' m'), h('span', null, tr('stem.skatelab.w34_kpi_drag_range', 'Quadratic-drag range'))),
                h('div', { className: 'sk-w34-kpi' }, h('strong', null, rounded(dragAnalysis.optimalDragAngleDeg, 1) + '°'), h('span', null, tr('stem.skatelab.w34_kpi_opt_angle', 'Optimal angle (drag + Δy)'))),
                h('div', { className: 'sk-w34-kpi' }, h('strong', null, rounded(dragAnalysis.rangeLossPct, 1) + '% · ' + Math.round(dragAnalysis.dragEnergyLostJ) + ' J'), h('span', null, tr('stem.skatelab.w34_kpi_drag_loss', 'Drag loss & wake energy')))
              ),
              h('svg', {
                className: 'sk-w34-svg',
                viewBox: '0 0 ' + svgW + ' ' + svgH,
                role: 'img',
                focusable: 'false',
                'aria-label': fillTemplate(tr('stem.skatelab.w34_drag_svg_aria', 'Vacuum versus quadratic air-drag trajectory overlay: vacuum range {vr} meters, drag range {dr} meters, optimal launch angle with drag {opt} degrees.'), {
                  vr: rounded(dragAnalysis.vacuumRangeM, 2),
                  dr: rounded(dragAnalysis.dragRangeM, 2),
                  opt: rounded(dragAnalysis.optimalDragAngleDeg, 1)
                })
              },
                h('line', { x1: padL, x2: svgW - padR, y1: rounded(floorY, 1), y2: rounded(floorY, 1), stroke: 'var(--sk-border)', strokeWidth: 1.5 }),
                h('line', { x1: padL, x2: padL, y1: padT, y2: rounded(floorY, 1), stroke: 'var(--sk-border)', strokeWidth: 1.5 }),
                dragAnalysis.inputs.dropHeightM > 0 && h('line', { x1: padL, x2: sx(0.8), y1: rounded(deckY, 1), y2: rounded(deckY, 1), stroke: 'var(--sk-muted)', strokeDasharray: '3 3', strokeWidth: 1.2 }),
                h('path', { d: vacD, fill: 'none', stroke: 'var(--sk-compare)', strokeWidth: 2, strokeDasharray: '6 4' }),
                h('path', { d: drgD, fill: 'none', stroke: 'var(--sk-cyan)', strokeWidth: 2.8 }),
                h('circle', { cx: rounded(sx(dragAnalysis.vacuumRangeM), 1), cy: rounded(floorY, 1), r: 4, fill: 'var(--sk-compare)' }),
                h('circle', { cx: rounded(sx(dragAnalysis.dragRangeM), 1), cy: rounded(floorY, 1), r: 4.5, fill: 'var(--sk-cyan)' }),
                h('text', { x: padL, y: 17, fill: 'var(--sk-text)', fontSize: 10.5, fontWeight: 700 },
                  fillTemplate(tr('stem.skatelab.w34_drag_svg_legend', 'Dashed: Vacuum ({vr} m) · Solid: Air drag ({dr} m) · Peak θ* = {opt}°'), {
                    vr: rounded(dragAnalysis.vacuumRangeM, 1),
                    dr: rounded(dragAnalysis.dragRangeM, 1),
                    opt: rounded(dragAnalysis.optimalDragAngleDeg, 1)
                  })),
                h('text', { x: svgW - padR, y: svgH - 6, textAnchor: 'end', fill: 'var(--sk-muted)', fontSize: 10 },
                  tr('stem.skatelab.w34_drag_xaxis', 'Horizontal distance (m)'))
              ),
              h('div', { className: 'sr-only' },
                h('table', null,
                  h('caption', null, tr('stem.skatelab.w34_drag_tbl_cap', 'Launch angle sweep comparing vacuum range against quadratic air-drag range')),
                  h('thead', null, h('tr', null,
                    h('th', { scope: 'col' }, tr('stem.skatelab.w34_drag_col_angle', 'Angle (°)')),
                    h('th', { scope: 'col' }, tr('stem.skatelab.w34_drag_col_vac', 'Vacuum range (m)')),
                    h('th', { scope: 'col' }, tr('stem.skatelab.w34_drag_col_drag', 'Drag range (m)')),
                    h('th', { scope: 'col' }, tr('stem.skatelab.w34_drag_col_loss', 'Drag loss (%)'))
                  )),
                  h('tbody', null, dragAnalysis.sweepRows.map(function(row) {
                    return h('tr', { key: row.angleDeg },
                      h('td', null, row.angleDeg + '°'),
                      h('td', null, rounded(row.vacuumRangeM, 2)),
                      h('td', null, rounded(row.dragRangeM, 2)),
                      h('td', null, rounded(row.lossPct, 1) + '%'));
                  }))
                )
              ),
              h('div', { className: 'sk-w34-forecast', 'data-skatelab-drag-forecast': 'true' },
                h('h4', null, tr('stem.skatelab.w34_drag_fc_title', 'Forecast-before-Reveal Concept Check (+15 XP on correct first reveal)')),
                h('p', { className: 'sk-help' }, tr('stem.skatelab.w34_drag_fc_q', 'In vacuum (no air drag), if you double the skater’s mass at the same launch speed and angle, what happens to the horizontal range?')),
                h('div', { className: 'sk-w34-choices', role: 'group', 'aria-label': tr('stem.skatelab.w34_drag_fc_choices_aria', 'Vacuum mass-range forecast options') },
                  dragChoices.map(function(opt) {
                    return h('button', {
                      key: opt.id,
                      type: 'button',
                      className: 'sk-w34-choice',
                      'data-skatelab-drag-choice': opt.id,
                      'aria-pressed': w34DragPick === opt.id ? 'true' : 'false',
                      disabled: !!w34DragReveal,
                      onClick: function() { setW34DragPick(opt.id); }
                    }, opt.label);
                  })
                ),
                h('div', { className: 'sk-log-actions' },
                  h('button', {
                    type: 'button',
                    className: 'sk-w34-primary',
                    'data-skatelab-drag-reveal': 'true',
                    disabled: !w34DragPick || !!w34DragReveal,
                    onClick: function() {
                      if (!w34DragPick || w34DragReveal) return;
                      var ok = w34DragPick === 'same';
                      var xpRes = commitLabForecastXP('skatelab_w34_drag_forecast', ok, 'skatelab_w34_drag_forecast', 15,
                        tr('stem.skatelab.w34_drag_xp_reason', 'Skate Lab: mastered vacuum vs drag projectile range forecast'));
                      setW34DragReveal({ choice: w34DragPick, correct: ok, awarded: xpRes.awarded, wasLocked: xpRes.wasLocked });
                    }
                  }, tr('stem.skatelab.w34_btn_reveal', 'Reveal model check')),
                  w34DragReveal && h('button', {
                    type: 'button',
                    className: 'sk-secondary sk-small',
                    'data-skatelab-drag-reset': 'true',
                    onClick: function() { setW34DragPick(''); setW34DragReveal(null); }
                  }, tr('stem.skatelab.w34_btn_reset_fc', 'Reset forecast'))
                ),
                w34DragReveal && h('p', {
                  className: 'sk-w34-verdict ' + (w34DragReveal.correct ? 'is-good' : 'is-why')
                }, dragWhyText + (w34DragReveal.awarded
                  ? ' ' + tr('stem.skatelab.w34_xp_earned', '(+15 XP earned!)')
                  : (w34DragReveal.wasLocked ? ' ' + tr('stem.skatelab.w34_xp_locked', '(First-reveal XP already resolved for this profile.)') : '')))
              )
                )
              )
            );
          }

          // ── Flat Mode Lab: Work-Energy Braking & Rolling-Resistance Stopping ──
          var brakeLabSection = null;
          if (mode === 'flat' && brakeAnalysis) {
            var bSvgW = 420, bSvgH = 200, bPadL = 36, bPadR = 16, bPadT = 30, bPadB = 26;
            var bx = function(frac) { return bPadL + clamp(frac, 0, 1) * (bSvgW - bPadL - bPadR); };
            var by = function(frac) { return bPadT + (1 - clamp(frac, 0, 1)) * (bSvgH - bPadT - bPadB); };
            var vPath = brakeAnalysis.curvePoints.map(function(pt, idx) {
              return (idx === 0 ? 'M' : 'L') + rounded(bx(pt.frac), 1) + ' ' + rounded(by(pt.speedMps / Math.max(0.1, brakeAnalysis.inputs.initialSpeedMps)), 1);
            }).join(' ');
            var kePath = brakeAnalysis.curvePoints.map(function(pt, idx) {
              return (idx === 0 ? 'M' : 'L') + rounded(bx(pt.frac), 1) + ' ' + rounded(by(pt.keJ / Math.max(1, brakeAnalysis.initialKeJ)), 1);
            }).join(' ');
            var qPath = brakeAnalysis.curvePoints.map(function(pt, idx) {
              return (idx === 0 ? 'M' : 'L') + rounded(bx(pt.frac), 1) + ' ' + rounded(by(pt.thermalJ / Math.max(1, brakeAnalysis.initialKeJ)), 1);
            }).join(' ');
            var brakeChoices = [
              { id: 'double', label: tr('stem.skatelab.w34_brake_opt_double', 'Doubling skater mass doubles stopping distance on flat ground.') },
              { id: 'same', label: tr('stem.skatelab.w34_brake_opt_same', 'Exact same stopping distance — both KE and friction force double, so mass cancels.') },
              { id: 'half', label: tr('stem.skatelab.w34_brake_opt_half', 'Stopping distance drops by half because friction doubles.') }
            ];
            var brakeWhyText = '';
            if (w34BrakeReveal) {
              if (w34BrakeReveal.choice === 'same') {
                brakeWhyText = fillTemplate(tr('stem.skatelab.w34_brake_why_same',
                  'Correct: K₀ = ½mv₀² = {k1} J becomes thermal heat Q = μmgd, so d = v₀²/(2μg) = {d1} m. Doubling total mass to {m2} kg doubles both K₀ ({k2} J) and friction ({f2} N), keeping stopping distance identical ({d2} m, ratio {rat}×).'), {
                  k1: Math.round(brakeAnalysis.initialKeJ),
                  d1: rounded(brakeAnalysis.stoppingDistanceM, 2),
                  m2: Math.round(brakeAnalysis.doubleMassKg),
                  k2: Math.round(brakeAnalysis.doubleMassKeJ),
                  f2: rounded(brakeAnalysis.doubleMassFrictionN, 1),
                  d2: rounded(brakeAnalysis.doubleMassDistanceM, 2),
                  rat: rounded(brakeAnalysis.doubleMassDistanceRatio, 2)
                });
              } else if (w34BrakeReveal.choice === 'double') {
                brakeWhyText = fillTemplate(tr('stem.skatelab.w34_brake_why_double',
                  'Why not: doubling mass to {m2} kg does double kinetic energy ({k1} J → {k2} J), which feels harder to stop — but rolling friction f = μmg also doubles ({f1} N → {f2} N). Because deceleration a = −f/m = −μg = {a} m/s² is independent of mass, stopping distance stays {d1} m (not 2×).'), {
                  m2: Math.round(brakeAnalysis.doubleMassKg),
                  k1: Math.round(brakeAnalysis.initialKeJ),
                  k2: Math.round(brakeAnalysis.doubleMassKeJ),
                  f1: rounded(brakeAnalysis.frictionForceN, 1),
                  f2: rounded(brakeAnalysis.doubleMassFrictionN, 1),
                  a: rounded(brakeAnalysis.signedAccelMps2, 3),
                  d1: rounded(brakeAnalysis.stoppingDistanceM, 2)
                });
              } else {
                brakeWhyText = fillTemplate(tr('stem.skatelab.w34_brake_why_half',
                  'Why not: friction f = μmg doubles when mass doubles, yet the kinetic energy ½mv₀² that friction must remove doubles by the exact same factor. Therefore d = K₀/f = v₀²/(2μg) remains {d1} m regardless of mass.'), {
                  d1: rounded(brakeAnalysis.stoppingDistanceM, 2)
                });
              }
            }
            brakeLabSection = h('section', {
              className: 'sk-panel sk-w34-lab',
              'data-skatelab-braking-lab': 'true',
              'aria-labelledby': 'sk-w34-brake-title'
            },
              h('details', { 'data-sk-w34-brake-details': 'true' },
                h('summary', { style: { cursor: 'pointer', listStylePosition: 'inside' } },
                  h('h3', { id: 'sk-w34-brake-title', style: { display: 'inline', margin: 0 } }, tr('stem.skatelab.w34_brake_title', 'Work-Energy Braking & Rolling-Resistance Stopping Lab'))),
                h('div', { style: { display: 'grid', gap: 10, marginTop: 8 } },
              h('p', { className: 'sk-help' }, tr('stem.skatelab.w34_brake_intro', 'Track K = ½mv², deceleration a = −μg, thermal dissipation Q = μmgd, and stopping distance d = v₀²/(2μg) across wood, concrete, and wet surfaces.')),
              h('div', { className: 'sk-w34-chips', role: 'group', 'aria-label': tr('stem.skatelab.w34_brake_surface_aria', 'Braking surface selection') },
                brakeAnalysis.surfaceComparison.map(function(sRow) {
                  return h('button', {
                    key: sRow.id,
                    type: 'button',
                    className: 'sk-w34-chip',
                    'aria-pressed': w34BrakeSurf === sRow.id ? 'true' : 'false',
                    onClick: function() { setW34BrakeSurf(sRow.id); }
                  }, fillTemplate(tr('stem.skatelab.w34_brake_surf_chip', '{name} (μ = {mu})'), { name: sRow.label, mu: rounded(sRow.mu, 3) }));
                })
              ),
              h('div', { className: 'sk-w34-grid' },
                h('div', { className: 'sk-control' },
                  h('div', { className: 'sk-control-head' },
                    h('label', { htmlFor: 'sk-w34-brake-speed' }, tr('stem.skatelab.w34_brake_speed_lbl', 'Coast entry speed v₀')),
                    h('output', { htmlFor: 'sk-w34-brake-speed' }, rounded(w34BrakeSpeed, 1) + ' m/s')),
                  h('input', {
                    id: 'sk-w34-brake-speed',
                    type: 'range',
                    min: 2,
                    max: 16,
                    step: 0.5,
                    value: w34BrakeSpeed,
                    'aria-valuetext': fillTemplate(tr('stem.skatelab.w34_brake_speed_vt', '{v} meters per second'), { v: rounded(w34BrakeSpeed, 1) }),
                    onChange: function(ev) { setW34BrakeSpeed(Number(ev.target.value)); }
                  })
                ),
                h('div', { className: 'sk-control' },
                  h('div', { className: 'sk-control-head' },
                    h('label', { htmlFor: 'sk-w34-brake-mass' }, tr('stem.skatelab.w34_brake_mass_lbl', 'Rider mass')),
                    h('output', { htmlFor: 'sk-w34-brake-mass' }, Math.round(w34BrakeMass) + ' kg')),
                  h('input', {
                    id: 'sk-w34-brake-mass',
                    type: 'range',
                    min: 35,
                    max: 110,
                    step: 5,
                    value: w34BrakeMass,
                    'aria-valuetext': fillTemplate(tr('stem.skatelab.w34_brake_mass_vt', '{kg} kilograms'), { kg: Math.round(w34BrakeMass) }),
                    onChange: function(ev) { setW34BrakeMass(Number(ev.target.value)); }
                  })
                )
              ),
              h('div', { className: 'sk-w34-kpis' },
                h('div', { className: 'sk-w34-kpi' }, h('strong', null, Math.round(brakeAnalysis.initialKeJ) + ' J'), h('span', null, tr('stem.skatelab.w34_kpi_ke', 'Initial kinetic energy K₀'))),
                h('div', { className: 'sk-w34-kpi' }, h('strong', null, rounded(brakeAnalysis.signedAccelMps2, 3) + ' m/s²'), h('span', null, tr('stem.skatelab.w34_kpi_decel', 'Deceleration a = −μg'))),
                h('div', { className: 'sk-w34-kpi' }, h('strong', null, rounded(brakeAnalysis.stoppingDistanceM, 2) + ' m'), h('span', null, tr('stem.skatelab.w34_kpi_stop_d', 'Stopping distance d'))),
                h('div', { className: 'sk-w34-kpi' }, h('strong', null, Math.round(brakeAnalysis.thermalDissipatedJ) + ' J'), h('span', null, tr('stem.skatelab.w34_kpi_heat_q', 'Thermal heat Q = μmgd')))
              ),
              h('svg', {
                className: 'sk-w34-svg',
                viewBox: '0 0 ' + bSvgW + ' ' + bSvgH,
                role: 'img',
                focusable: 'false',
                'aria-label': fillTemplate(tr('stem.skatelab.w34_brake_svg_aria', 'Velocity-distance and energy-partition curve on {surface}: stopping distance {d} meters, initial kinetic energy {ke} joules fully converted to thermal heat.'), {
                  surface: brakeAnalysis.inputs.surfaceLabel,
                  d: rounded(brakeAnalysis.stoppingDistanceM, 2),
                  ke: Math.round(brakeAnalysis.initialKeJ)
                })
              },
                h('line', { x1: bPadL, x2: bSvgW - bPadR, y1: bSvgH - bPadB, y2: bSvgH - bPadB, stroke: 'var(--sk-border)', strokeWidth: 1.5 }),
                h('line', { x1: bPadL, x2: bPadL, y1: bPadT, y2: bSvgH - bPadB, stroke: 'var(--sk-border)', strokeWidth: 1.5 }),
                h('path', { d: kePath, fill: 'none', stroke: 'var(--sk-cyan)', strokeWidth: 2.2 }),
                h('path', { d: qPath, fill: 'none', stroke: 'var(--sk-accent)', strokeWidth: 2.2, strokeDasharray: '5 3' }),
                h('path', { d: vPath, fill: 'none', stroke: 'var(--sk-green)', strokeWidth: 2.6 }),
                h('text', { x: bPadL, y: 17, fill: 'var(--sk-text)', fontSize: 10.5, fontWeight: 700 },
                  fillTemplate(tr('stem.skatelab.w34_brake_svg_legend', 'Green: v(x) · Cyan: KE(x) · Amber dashed: Heat Q(x) · Stop d = {d} m'), { d: rounded(brakeAnalysis.stoppingDistanceM, 1) })),
                h('text', { x: bSvgW - bPadR, y: bSvgH - 6, textAnchor: 'end', fill: 'var(--sk-muted)', fontSize: 10 },
                  tr('stem.skatelab.w34_brake_xaxis', 'Stopping distance fraction (0 to d)'))
              ),
              h('div', { className: 'sr-only' },
                h('table', null,
                  h('caption', null, tr('stem.skatelab.w34_brake_tbl_cap', 'Surface rolling-resistance comparison for stopping distance and deceleration')),
                  h('thead', null, h('tr', null,
                    h('th', { scope: 'col' }, tr('stem.skatelab.w34_brake_col_surf', 'Surface')),
                    h('th', { scope: 'col' }, tr('stem.skatelab.w34_brake_col_mu', 'Friction μ')),
                    h('th', { scope: 'col' }, tr('stem.skatelab.w34_brake_col_decel', 'Deceleration (m/s²)')),
                    h('th', { scope: 'col' }, tr('stem.skatelab.w34_brake_col_dist', 'Stopping distance (m)'))
                  )),
                  h('tbody', null, brakeAnalysis.surfaceComparison.map(function(sRow) {
                    return h('tr', { key: sRow.id },
                      h('td', null, sRow.label),
                      h('td', null, rounded(sRow.mu, 3)),
                      h('td', null, rounded(sRow.decelMps2, 3)),
                      h('td', null, rounded(sRow.stoppingDistanceM, 2)));
                  }))
                )
              ),
              h('div', { className: 'sk-w34-forecast', 'data-skatelab-braking-forecast': 'true' },
                h('h4', null, tr('stem.skatelab.w34_brake_fc_title', 'Forecast-before-Reveal Concept Check (+15 XP on correct first reveal)')),
                h('p', { className: 'sk-help' }, tr('stem.skatelab.w34_brake_fc_q', 'Coasting at the same entry speed on flat ground, if you double the skater’s mass, what happens to the stopping distance d = v₀²/(2μg)?')),
                h('div', { className: 'sk-w34-choices', role: 'group', 'aria-label': tr('stem.skatelab.w34_brake_fc_choices_aria', 'Flat braking mass-distance forecast options') },
                  brakeChoices.map(function(opt) {
                    return h('button', {
                      key: opt.id,
                      type: 'button',
                      className: 'sk-w34-choice',
                      'data-skatelab-brake-choice': opt.id,
                      'aria-pressed': w34BrakePick === opt.id ? 'true' : 'false',
                      disabled: !!w34BrakeReveal,
                      onClick: function() { setW34BrakePick(opt.id); }
                    }, opt.label);
                  })
                ),
                h('div', { className: 'sk-log-actions' },
                  h('button', {
                    type: 'button',
                    className: 'sk-w34-primary',
                    'data-skatelab-brake-reveal': 'true',
                    disabled: !w34BrakePick || !!w34BrakeReveal,
                    onClick: function() {
                      if (!w34BrakePick || w34BrakeReveal) return;
                      var ok = w34BrakePick === 'same';
                      var xpRes = commitLabForecastXP('skatelab_w34_braking_forecast', ok, 'skatelab_w34_braking_forecast', 15,
                        tr('stem.skatelab.w34_brake_xp_reason', 'Skate Lab: mastered work-energy braking mass-invariance forecast'));
                      setW34BrakeReveal({ choice: w34BrakePick, correct: ok, awarded: xpRes.awarded, wasLocked: xpRes.wasLocked });
                    }
                  }, tr('stem.skatelab.w34_btn_reveal', 'Reveal model check')),
                  w34BrakeReveal && h('button', {
                    type: 'button',
                    className: 'sk-secondary sk-small',
                    'data-skatelab-brake-reset': 'true',
                    onClick: function() { setW34BrakePick(''); setW34BrakeReveal(null); }
                  }, tr('stem.skatelab.w34_btn_reset_fc', 'Reset forecast'))
                ),
                w34BrakeReveal && h('p', {
                  className: 'sk-w34-verdict ' + (w34BrakeReveal.correct ? 'is-good' : 'is-why')
                }, brakeWhyText + (w34BrakeReveal.awarded
                  ? ' ' + tr('stem.skatelab.w34_xp_earned', '(+15 XP earned!)')
                  : (w34BrakeReveal.wasLocked ? ' ' + tr('stem.skatelab.w34_xp_locked', '(First-reveal XP already resolved for this profile.)') : '')))
              )
                )
              )
            );
          }

          // ── Deterministic Offline Skate Physics Coach (shared in gap & flat) ──
          var liveCoachPreview = offlinePhysicsCoach({
            mode: mode,
            sim: sim,
            question: d.offlineCoachQ || '',
            dragAnalysis: dragAnalysis,
            brakingAnalysis: brakeAnalysis
          });
          var coachDisplay = _activeCrisisDetail
            ? tr('stem.skatelab.w34_coach_paused_safety', 'Offline coach feedback is paused while support resources are shown above.')
            : (w34CoachAns || liveCoachPreview.text);

          function askOfflineCoach(customQ) {
            var qVal = typeof customQ === 'string' ? customQ : String(d.offlineCoachQ || '');
            if (typeof customQ === 'string') upd({ offlineCoachQ: qVal });
            if (_hasLivePersistedCrisis(true)) {
              setW34CoachAns(tr('stem.skatelab.w34_coach_paused_safety', 'Offline coach feedback is paused while support resources are shown above.'));
              return;
            }
            var res = offlinePhysicsCoach({
              mode: mode,
              sim: sim,
              question: qVal,
              dragAnalysis: dragAnalysis,
              brakingAnalysis: brakeAnalysis
            });
            setW34CoachAns(res.text);
          }

          var coachSection = h('section', {
            className: 'sk-panel sk-w34-lab',
            'data-skatelab-offline-coach': 'true',
            'aria-labelledby': 'sk-w34-coach-title'
          },
            h('details', { 'data-sk-w34-coach-details': 'true' },
              h('summary', { style: { cursor: 'pointer', listStylePosition: 'inside' } },
                h('h3', { id: 'sk-w34-coach-title', style: { display: 'inline', margin: 0 } }, tr('stem.skatelab.w34_coach_title', 'Deterministic Offline Skate Physics Coach'))),
              h('div', { style: { display: 'grid', gap: 10, marginTop: 8 } },
            h('p', { className: 'sk-help' }, tr('stem.skatelab.w34_coach_intro', 'Reads your live simulation energy ledger, peak load, and landing verdict completely offline.')),
            h('div', { className: 'sk-w34-chips' },
              h('button', {
                type: 'button',
                className: 'sk-w34-chip',
                onClick: function() { askOfflineCoach(mode === 'gap' ? 'Why is the optimal angle below 45 degrees with drag?' : 'Why does doubling mass not change stopping distance?'); }
              }, mode === 'gap'
                ? tr('stem.skatelab.w34_coach_chip_angle', 'Why optimal angle < 45°?')
                : tr('stem.skatelab.w34_coach_chip_mass', 'Why does mass cancel?')),
              h('button', {
                type: 'button',
                className: 'sk-w34-chip',
                onClick: function() { askOfflineCoach('Explain my energy ledger and landing load.'); }
              }, tr('stem.skatelab.w34_coach_chip_ledger', 'Explain energy ledger & load'))
            ),
            h('label', { htmlFor: 'sk-w34-coach-q', className: 'sk-help' }, tr('stem.skatelab.w34_coach_q_lbl', 'Ask a physics question about your current run')),
            h('textarea', {
              id: 'sk-w34-coach-q',
              rows: 2,
              value: d.offlineCoachQ || '',
              placeholder: tr('stem.skatelab.w34_coach_placeholder', 'Ask about energy, drag, optimal angle, rolling friction, or landing force…'),
              onChange: function(ev) { upd({ offlineCoachQ: String(ev.target.value).slice(0, 1000) }); }
            }),
            h('div', { className: 'sk-log-actions' },
              h('button', { type: 'button', className: 'sk-secondary', onClick: function() { askOfflineCoach(); } },
                tr('stem.skatelab.w34_coach_btn_ask', 'Ask offline coach')),
              d.offlineCoachQ && h('button', {
                type: 'button',
                className: 'sk-secondary sk-small',
                onClick: function() { upd({ offlineCoachQ: '' }); setW34CoachAns(''); }
              }, tr('stem.skatelab.w34_coach_btn_clear', 'Clear coach note'))
            ),
            h('p', { className: 'sk-w34-coach-out', 'data-skatelab-coach-output': 'true' }, coachDisplay)
              )
            )
          );

          return h('div', { className: 'sk-w34-wrap' }, dragLabSection, brakeLabSection, coachSection);
        })(),

        // ── Conservation of Mechanical Energy Proof Bench (independent frictionless drops; zero spoiler for active Predict-first pumping run) ──
        (!activeMission && !(teacherLocks && teacherLocks.locked)) && (function() {
          var eb = (d._energyBench && typeof d._energyBench === 'object') ? d._energyBench : {};
          var DROPS = [
            { id: 'drop1', label: __alloT('stem.skatelab.eb_drop1', '1.0 m Earth Drop (60 kg)'), hM: 1.0, massKg: 60, g: 9.81 },
            { id: 'drop4', label: __alloT('stem.skatelab.eb_drop4', '4.0 m Earth Drop (60 kg)'), hM: 4.0, massKg: 60, g: 9.81 },
            { id: 'moon2', label: __alloT('stem.skatelab.eb_moon2', '2.0 m Moon Drop (g 1.62)'), hM: 2.0, massKg: 60, g: 1.62 },
            { id: 'mars2', label: __alloT('stem.skatelab.eb_mars2', '2.0 m Mars Drop (g 3.71)'), hM: 2.0, massKg: 60, g: 3.71 }
          ];
          var curD = DROPS.filter(function(dr) { return dr.id === eb.id; })[0] || DROPS[0];
          var hM = (typeof eb.hM === 'number' && eb.hM > 0 && eb.hM <= 20) ? eb.hM : curD.hM;
          var massKg = (typeof eb.massKg === 'number' && eb.massKg >= 20 && eb.massKg <= 240) ? eb.massKg : curD.massKg;
          var gVal = (typeof eb.g === 'number' && eb.g > 0 && eb.g <= 25) ? eb.g : curD.g;
          var base = (eb.baseline && typeof eb.baseline === 'object' && eb.baseline.hM > 0) ? eb.baseline : null;
          var epJ = massKg * gVal * hM;
          var vBot = Math.sqrt(2 * gVal * hM);
          var baseEp = base ? (base.massKg * base.g * base.hM) : null;
          var baseV = base ? Math.sqrt(2 * base.g * base.hM) : null;
          var maxV = Math.max(12, vBot, baseV || 0);
          var barW = Math.max(8, Math.min(336, (vBot / maxV) * 336));
          var baseX = baseV != null ? (108 + Math.max(4, Math.min(336, (baseV / maxV) * 336))) : null;
          var skLook = sceneLook(ctx && ctx.isDark, ctx && ctx.isContrast, ctx && ctx.theme);
          var skHC = skLook === 'contrast';
          var skDark = skLook === 'night';
          var boxBg = skHC ? '#000000' : (skDark ? '#0f172a' : '#f8fafc');
          var cardBg = skHC ? '#000000' : (skDark ? '#1e293b' : '#ffffff');
          var ink = skHC ? '#ffff00' : (skDark ? '#f8fafc' : '#0f172a');
          var subInk = skHC ? '#ffffff' : (skDark ? '#cbd5e1' : '#334155');
          var borderCol = skHC ? '#ffff00' : (skDark ? '#475569' : '#94a3b8');
          var commitEb = function(patch, msg) {
            var next = Object.assign({ id: curD.id, hM: hM, massKg: massKg, g: gVal, baseline: base }, patch);
            upd({ _energyBench: next });
            if (msg && typeof ctx.announceToSR === 'function') ctx.announceToSR(msg);
          };
          return h('section', {
            'data-skate-energy-bench': 'true',
            'aria-label': __alloT('stem.skatelab.eb_region_aria', 'Conservation of Mechanical Energy Ramp Drop Proof Bench'),
            style: { marginTop: 12, padding: 12, borderRadius: 14, background: boxBg, border: (skHC ? '2px solid ' : '1px solid ') + borderCol, color: ink, maxWidth: '100%', boxSizing: 'border-box', overflowX: 'clip', overflowWrap: 'anywhere' }
          },
            h('div', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', gap: 8, marginBottom: 6 } },
              h('h3', { style: { margin: 0, fontSize: 14, fontWeight: 900, color: skHC ? '#ffff00' : (skDark ? '#67e8f9' : '#0c4a6e') } }, __alloT('stem.skatelab.eb_title', 'Conservation of Energy Ramp Drop Proof Bench')),
              h('span', { style: { fontSize: 11.5, fontFamily: 'monospace', color: subInk, overflowWrap: 'anywhere' } }, __alloT('stem.skatelab.eb_formula', 'E_p = mgh = \u00bdmv\u00b2 \u00b7 v = \u221a(2gh) (frictionless)'))
            ),
            h('div', { role: 'group', 'aria-label': __alloT('stem.skatelab.eb_group_aria', 'Frictionless ramp drop trials'), style: { display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 } },
              DROPS.map(function(dr) {
                var on = curD.id === dr.id && Math.abs(hM - dr.hM) < 0.01 && Math.abs(massKg - dr.massKg) < 0.1 && Math.abs(gVal - dr.g) < 0.01;
                return h('button', {
                  key: dr.id, type: 'button', 'data-skate-energy-trial': dr.id, 'aria-pressed': on ? 'true' : 'false',
                  onClick: function() { commitEb({ id: dr.id, hM: dr.hM, massKg: dr.massKg, g: dr.g }, dr.label); },
                  style: { minHeight: 44, padding: '6px 10px', borderRadius: 8, fontSize: 12, fontWeight: 800, cursor: 'pointer', whiteSpace: 'normal', overflowWrap: 'anywhere', background: on ? (skHC ? '#ffff00' : '#0369a1') : cardBg, color: on ? (skHC ? '#000000' : '#ffffff') : ink, border: '1.5px solid ' + borderCol }
                }, dr.label);
              }),
              h('button', {
                type: 'button', 'data-skate-energy-trial': 'quad-height',
                onClick: function() { commitEb({ id: 'custom', hM: Math.min(16, hM * 4), baseline: base || { id: curD.id, hM: hM, massKg: massKg, g: gVal } }, __alloT('stem.skatelab.eb_sr_quad_h', 'Quadrupled drop height; speed doubled while energy quadrupled.')); },
                style: { minHeight: 44, padding: '6px 10px', borderRadius: 8, fontSize: 12, fontWeight: 800, cursor: 'pointer', whiteSpace: 'normal', overflowWrap: 'anywhere', background: skHC ? '#000000' : '#4338ca', color: skHC ? '#ffff00' : '#ffffff', border: '1.5px solid ' + (skHC ? '#ffff00' : '#818cf8') }
              }, __alloT('stem.skatelab.eb_quad_h', '4\u00d7 Drop Height (2\u00d7 v)')),
              h('button', {
                type: 'button', 'data-skate-energy-trial': 'double-mass',
                onClick: function() { commitEb({ id: 'custom', massKg: Math.min(240, massKg * 2), baseline: base || { id: curD.id, hM: hM, massKg: massKg, g: gVal } }, __alloT('stem.skatelab.eb_sr_double_m', 'Doubled rider mass; energy doubled while bottom speed stayed invariant.')); },
                style: { minHeight: 44, padding: '6px 10px', borderRadius: 8, fontSize: 12, fontWeight: 800, cursor: 'pointer', whiteSpace: 'normal', overflowWrap: 'anywhere', background: skHC ? '#000000' : '#047857', color: skHC ? '#ffff00' : '#ffffff', border: '1.5px solid ' + (skHC ? '#ffff00' : '#34d399') }
              }, __alloT('stem.skatelab.eb_double_m', '2\u00d7 Rider Mass (1\u00d7 v)')),
              h('button', {
                type: 'button', 'data-skate-energy-action': 'freeze',
                onClick: function() { commitEb({ baseline: { id: curD.id, hM: hM, massKg: massKg, g: gVal } }, __alloT('stem.skatelab.eb_sr_frozen', 'Ramp energy baseline frozen.')); },
                style: { minHeight: 44, padding: '6px 10px', borderRadius: 8, fontSize: 12, fontWeight: 800, cursor: 'pointer', whiteSpace: 'normal', overflowWrap: 'anywhere', background: cardBg, color: ink, border: '1.5px solid ' + borderCol }
              }, __alloT('stem.skatelab.eb_freeze', 'Freeze Baseline')),
              base && h('button', {
                type: 'button', 'data-skate-energy-action': 'restore',
                onClick: function() { commitEb({ id: base.id, hM: base.hM, massKg: base.massKg, g: base.g }, __alloT('stem.skatelab.eb_sr_restored', 'Ramp energy baseline restored.')); },
                style: { minHeight: 44, padding: '6px 10px', borderRadius: 8, fontSize: 12, fontWeight: 800, cursor: 'pointer', whiteSpace: 'normal', overflowWrap: 'anywhere', background: skHC ? '#000000' : '#fef3c7', color: skHC ? '#ffff00' : '#78350f', border: '1.5px solid ' + (skHC ? '#ffff00' : '#d97706') }
              }, __alloT('stem.skatelab.eb_restore', 'Restore Baseline')),
              base && h('button', {
                type: 'button', 'data-skate-energy-action': 'clear',
                onClick: function() { commitEb({ baseline: null }, __alloT('stem.skatelab.eb_sr_cleared', 'Ramp energy baseline cleared.')); },
                style: { minHeight: 44, padding: '6px 10px', borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: 'pointer', whiteSpace: 'normal', overflowWrap: 'anywhere', background: cardBg, color: subInk, border: '1px solid ' + borderCol }
              }, __alloT('stem.skatelab.eb_clear', 'Clear Baseline'))
            ),
            h('svg', { role: 'img', 'aria-label': __alloT('stem.skatelab.eb_svg_aria', 'Bottom-of-ramp speed bar in meters per second comparing current drop height and gravity against any frozen baseline.'), 'data-skate-energy-svg': 'true', viewBox: '0 0 460 66', style: { width: '100%', maxWidth: '100%', height: 'auto', display: 'block', overflow: 'hidden', borderRadius: 8, background: cardBg, border: '1px solid ' + borderCol, marginBottom: 8 } },
              h('text', { x: 10, y: 20, fill: ink, fontSize: 10, fontWeight: 800 }, 'SPEED (m/s)'),
              h('rect', { x: 108, y: 10, width: 336, height: 18, rx: 4, fill: skHC ? '#000000' : (skDark ? '#0b1220' : '#e2e8f0'), stroke: borderCol, strokeWidth: 1 }),
              h('rect', { x: 108, y: 10, width: barW, height: 18, rx: 4, fill: skHC ? '#ffff00' : '#0369a1' }),
              baseX !== null && h('line', { x1: baseX, y1: 6, x2: baseX, y2: 34, stroke: skHC ? '#00ff00' : '#d97706', strokeWidth: 2, strokeDasharray: '3 2' }),
              h('text', { x: 108, y: 46, fill: ink, fontSize: 10, fontWeight: 800 }, 'v = ' + vBot.toFixed(2) + ' m/s \u00b7 E_p = ' + Math.round(epJ).toLocaleString() + ' J \u00b7 h = ' + hM.toFixed(1) + ' m'),
              h('text', { x: 108, y: 60, fill: subInk, fontSize: 10, fontWeight: 700 }, base ? ('Baseline: ' + baseV.toFixed(2) + ' m/s \u00b7 v ' + (vBot / baseV).toFixed(2) + '\u00d7 \u00b7 E ' + (epJ / baseEp).toFixed(2) + '\u00d7') : __alloT('stem.skatelab.eb_hint', 'Freeze 1 m drop, then test 4\u00d7 Height (2.00\u00d7 v) or 2\u00d7 Mass (1.00\u00d7 v).'))
            ),
            h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 150px), 1fr))', gap: 8 } },
              [
                { id: 'speed', k: __alloT('stem.skatelab.eb_card_speed', 'Bottom Speed (v)'), v: vBot.toFixed(2) + ' m/s', sub: 'g = ' + gVal.toFixed(2) + ' m/s\u00b2 \u00b7 h = ' + hM.toFixed(1) + ' m' },
                { id: 'energy', k: __alloT('stem.skatelab.eb_card_energy', 'Mechanical Energy'), v: Math.round(epJ).toLocaleString() + ' J', sub: 'Mass m = ' + massKg + ' kg' },
                { id: 'ratio', k: __alloT('stem.skatelab.eb_card_ratio', 'Ratio vs Baseline'), v: base ? ('v ' + (vBot / baseV).toFixed(2) + '\u00d7 \u00b7 E ' + (epJ / baseEp).toFixed(2) + '\u00d7') : '\u2014', sub: base ? ('Base h ' + base.hM.toFixed(1) + ' m \u00b7 m ' + base.massKg + ' kg') : __alloT('stem.skatelab.eb_no_base', 'No baseline frozen') }
              ].map(function(card) {
                return h('div', { key: card.id, 'data-skate-energy-delta': card.id, style: { padding: '8px 10px', borderRadius: 10, background: cardBg, border: '1px solid ' + borderCol, minWidth: 0 } },
                  h('div', { style: { fontSize: 11, fontWeight: 700, color: subInk } }, card.k),
                  h('div', { style: { fontSize: 15, fontWeight: 900, color: ink, fontVariantNumeric: 'tabular-nums' } }, card.v),
                  h('div', { style: { fontSize: 11, color: subInk } }, card.sub)
                );
              })
            )
          );
        })(),

        h('p', { className: 'sk-footer-note' },
          fillTemplate(__alloT('stem.skatelab.footer_model', 'This is a simplified educational model: rigid surfaces, constant gravity, a point-mass rider, optional quadratic drag without aerodynamic lift, and an impulse-matched half-sine landing-force pulse estimated from the selected absorption distance (currently {absorption} m in gap mode). '), {
            absorption: rounded(d.landingCompressionM, 2)
          }) +
          __alloT('stem.skatelab.footer_rolling_model', 'Rolling friction is a constant coefficient μ times the normal force; each pump is a quick 0.3 m leg extension; halfpipe air is straight up and back down at the lip. ') +
          __alloT('stem.skatelab.footer_safety', 'Real skating needs supervision, protective gear, and a properly maintained park.')
        )
      );
    }
  });
})();
